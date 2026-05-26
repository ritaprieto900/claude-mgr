import { readFileSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import type { Scanner, ScannerResult, ScannedItem } from '../types';

interface PluginEntry {
  scope: string;
  installPath: string;
  version: string;
  installedAt: string;
  lastUpdated: string;
  gitCommitSha: string;
}

interface InstalledPluginsJson {
  version: number;
  plugins: Record<string, PluginEntry[]>;
}

export async function scanPlugins(opts?: { pluginsPath?: string }): Promise<ScannerResult> {
  const pluginsPath =
    opts?.pluginsPath ?? join(homedir(), '.claude', 'plugins', 'installed_plugins.json');
  const items: ScannedItem[] = [];
  const errors: string[] = [];

  let raw: InstalledPluginsJson;
  try {
    raw = JSON.parse(readFileSync(pluginsPath, 'utf-8'));
  } catch (e) {
    errors.push(
      `Failed to read installed_plugins.json: ${e instanceof Error ? e.message : String(e)}`,
    );
    return { items, errors };
  }

  for (const [key, installs] of Object.entries(raw.plugins)) {
    if (!Array.isArray(installs) || installs.length === 0) continue;
    const entry = installs[0]; // latest install
    const [name, marketplace] = key.split('@');

    items.push({
      id: `plugin:${name}`,
      type: 'plugin',
      name,
      source: {
        kind: 'plugin-marketplace',
        repo: marketplace ? `https://github.com/${marketplace}` : undefined,
        version: entry.version,
        installedAt: entry.installedAt,
      },
      status: 'healthy',
      warnings: [],
      errors: [],
      dependencies: [],
      location: entry.installPath,
    });
  }

  return { items, errors };
}

export const pluginsScanner: Scanner = {
  name: 'plugins',
  scan: () => scanPlugins(),
};
