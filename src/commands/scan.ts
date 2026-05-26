import type { ItemType } from '../types';
import { scanSettings } from '../scanners/settings-scanner';
import { scanPlugins } from '../scanners/plugins-scanner';
import { scanSkillsDir } from '../scanners/skills-dir-scanner';
import { scanMcp } from '../scanners/mcp-scanner';
import { scanExternal } from '../scanners/external-scanner';
import { formatTable } from '../formatters/table';

interface ScanOptions {
  json?: boolean;
  type?: ItemType;
}

export async function runScan(opts: ScanOptions) {
  const scanners = [
    scanSettings(),
    scanPlugins(),
    scanSkillsDir(),
    scanMcp(),
    scanExternal(),
  ];

  const results = await Promise.all(scanners);
  let allItems = results.flatMap(r => r.items);
  const allErrors = results.flatMap(r => r.errors);

  if (opts.type) {
    allItems = allItems.filter(i => i.type === opts.type);
  }

  const output = {
    scannedAt: new Date().toISOString(),
    totalItems: allItems.length,
    byType: {
      plugin: allItems.filter(i => i.type === 'plugin').length,
      skill: allItems.filter(i => i.type === 'skill').length,
      mcp: allItems.filter(i => i.type === 'mcp').length,
      hook: allItems.filter(i => i.type === 'hook').length,
    },
    healthSummary: {
      healthy: allItems.filter(i => i.status === 'healthy').length,
      warning: allItems.filter(i => i.status === 'warning').length,
      error: allItems.filter(i => i.status === 'error').length,
    },
    items: allItems,
    errors: allErrors,
  };

  if (opts.json) {
    console.log(JSON.stringify(output, null, 2));
    return output;
  }

  console.log(formatTable(allItems));
  return output;
}
