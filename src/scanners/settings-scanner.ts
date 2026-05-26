import { readFileSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import type { Scanner, ScannerResult, ScannedItem, Dep } from '../types';

interface SettingsJson {
  enabledPlugins?: Record<string, boolean>;
  hooks?: Record<string, unknown[]>;
  env?: Record<string, string>;
  permissions?: { allow?: string[] };
}

export async function scanSettings(opts?: { settingsPath?: string }): Promise<ScannerResult> {
  const settingsPath = opts?.settingsPath ?? join(homedir(), '.claude', 'settings.json');
  const items: ScannedItem[] = [];
  const errors: string[] = [];

  let raw: SettingsJson;
  try {
    raw = JSON.parse(readFileSync(settingsPath, 'utf-8'));
  } catch (e) {
    errors.push(`Failed to read settings.json: ${e instanceof Error ? e.message : String(e)}`);
    return { items, errors };
  }

  // Plugins — only those with value === true
  if (raw.enabledPlugins) {
    for (const [key, enabled] of Object.entries(raw.enabledPlugins)) {
      if (!enabled) continue;
      const [name, marketplace] = key.split('@');
      items.push({
        id: `plugin:${name}`,
        type: 'plugin',
        name,
        source: {
          kind: 'plugin-marketplace',
          repo: marketplace ? `https://github.com/${marketplace}` : undefined,
        },
        status: 'healthy',
        warnings: [],
        errors: [],
        dependencies: [],
        location: settingsPath,
      });
    }
  }

  // Hooks
  if (raw.hooks) {
    for (const [hookName, hookDefs] of Object.entries(raw.hooks)) {
      items.push({
        id: `hook:${hookName}`,
        type: 'hook',
        name: hookName,
        source: { kind: 'manual' },
        status: 'healthy',
        warnings: [],
        errors: [],
        dependencies: [
          { name: `${(hookDefs as unknown[]).length} action(s)`, type: 'cli', installed: true },
        ],
        location: settingsPath,
      });
    }
  }

  // Env vars (count only, NEVER expose values)
  if (raw.env) {
    const envDeps: Dep[] = Object.keys(raw.env).map(k => ({
      name: k,
      type: 'cli' as const,
      installed: true,
    }));
    items.push({
      id: 'env:settings',
      type: 'hook',
      name: 'Environment Variables',
      source: { kind: 'manual' },
      status: 'healthy',
      warnings: [],
      errors: [],
      dependencies: envDeps,
      location: settingsPath,
    });
  }

  // Permissions
  if (raw.permissions?.allow) {
    const permDeps: Dep[] = raw.permissions.allow.map(p => ({
      name: p,
      type: 'cli' as const,
      installed: true,
    }));
    items.push({
      id: 'permissions:settings',
      type: 'hook',
      name: 'Permissions',
      source: { kind: 'manual' },
      status: 'healthy',
      warnings: [],
      errors: [],
      dependencies: permDeps,
      location: settingsPath,
    });
  }

  return { items, errors };
}

export const settingsScanner: Scanner = {
  name: 'settings',
  scan: () => scanSettings(),
};
