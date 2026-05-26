import { existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { execSync } from 'child_process';
import { runScan } from './scan';
import type { ScannedItem } from '../types';

interface CheckIssue {
  itemId: string;
  severity: 'warning' | 'error';
  message: string;
}

interface CheckOptions {
  json?: boolean;
  ping?: boolean;
}

export async function runCheck(opts: CheckOptions) {
  const scanResult = await runScan({ json: true });
  const items: ScannedItem[] = scanResult.items;
  const issues: CheckIssue[] = [];

  for (const item of items) {
    // Check 1: Symlink integrity for skills from builtin/symlink sources
    if (item.type === 'skill' && (item.source.kind === 'builtin' || item.source.kind === 'symlink')) {
      if (!existsSync(item.location)) {
        issues.push({
          itemId: item.id,
          severity: 'error',
          message: `Symlink target missing: ${item.location}`,
        });
      }
    }

    // Check 2: Known tool dependencies
    const knownTools = ['summarize', 'pandoc', 'qpdf', 'tectonic', 'tesseract'];
    for (const dep of item.dependencies) {
      if (knownTools.includes(dep.name) && !dep.installed) {
        issues.push({
          itemId: item.id,
          severity: 'warning',
          message: `Dependency "${dep.name}" may not be installed or in PATH`,
        });
      }
    }
  }

  // MCP connectivity check (only with --ping flag)
  if (opts.ping) {
    const mcpItems = items.filter(i => i.type === 'mcp');
    for (const mcp of mcpItems) {
      try {
        execSync(`claude mcp get ${mcp.name}`, { timeout: 10000, encoding: 'utf-8' });
      } catch {
        issues.push({
          itemId: mcp.id,
          severity: 'warning',
          message: `MCP server "${mcp.name}" may not be reachable`,
        });
      }
    }
  }

  // Add issues as warnings to corresponding items
  for (const issue of issues) {
    const item = items.find(i => i.id === issue.itemId);
    if (item) {
      if (issue.severity === 'error') {
        item.errors.push({ type: 'broken-install', message: issue.message });
        item.status = 'error';
      } else {
        item.warnings.push({ type: 'dep-missing', message: issue.message });
        if (item.status === 'healthy') item.status = 'warning';
      }
    }
  }

  const output = { items, issues };

  if (opts.json) {
    console.log(JSON.stringify(output, null, 2));
    return output;
  }

  if (issues.length === 0) {
    console.log('All checks passed.');
  } else {
    for (const issue of issues) {
      const prefix = issue.severity === 'error' ? '✗' : '⚠';
      console.log(`${prefix} ${issue.itemId}: ${issue.message}`);
    }
  }

  return output;
}
