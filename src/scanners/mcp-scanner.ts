import { execSync } from 'child_process';
import type { Scanner, ScannerResult, ScannedItem } from '../types';

export async function scanMcp(): Promise<ScannerResult> {
  const items: ScannedItem[] = [];
  const errors: string[] = [];

  try {
    const output = execSync('claude mcp list', { encoding: 'utf-8', timeout: 15000 });
    const lines = output.split('\n').filter((l) => l.trim());

    for (const line of lines) {
      // Skip header, separators, empty lines
      if (line.includes('───') || line.includes('Name') || !line.trim()) continue;

      // Columns are separated by 2+ spaces
      const parts = line.trim().split(/\s{2,}/);
      if (parts.length < 3) continue;

      const name = parts[0]?.trim();
      const mcpType = parts[1]?.trim(); // "stdio" or "http"
      const mcpStatus = parts[2]?.trim(); // "connected" or "disconnected"

      if (!name) continue;

      items.push({
        id: `mcp:${name}`,
        type: 'mcp',
        name,
        source: {
          kind: mcpType?.toLowerCase() === 'http' ? 'manual' : 'npm-global',
        },
        status: mcpStatus === 'connected' ? 'healthy' : 'error',
        warnings: [],
        errors:
          mcpStatus !== 'connected'
            ? [{ type: 'broken-install', message: 'MCP server not connected' }]
            : [],
        dependencies: [],
        location: `mcp:${name}`,
      });
    }
  } catch (e) {
    errors.push(`Failed to run claude mcp list: ${e instanceof Error ? e.message : String(e)}`);
  }

  return { items, errors };
}

export const mcpScanner: Scanner = {
  name: 'mcp',
  scan: scanMcp,
};
