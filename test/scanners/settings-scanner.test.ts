import { describe, it, expect } from 'vitest';
import { scanSettings } from '../../src/scanners/settings-scanner';

describe('settings-scanner', () => {
  it('extracts enabled plugins (only true ones)', async () => {
    const result = await scanSettings({ settingsPath: 'test/fixtures/settings.json' });
    const plugins = result.items.filter(i => i.type === 'plugin');
    expect(plugins).toHaveLength(1); // superpowers is true, claude-hud is false
    expect(plugins[0].name).toBe('superpowers');
    expect(plugins[0].source.kind).toBe('plugin-marketplace');
    expect(plugins[0].id).toBe('plugin:superpowers');
  });

  it('extracts hooks', async () => {
    const result = await scanSettings({ settingsPath: 'test/fixtures/settings.json' });
    const hooks = result.items.filter(i => i.type === 'hook');
    expect(hooks.length).toBeGreaterThanOrEqual(1);
    const postToolHook = hooks.find(i => i.name === 'PostToolUse');
    expect(postToolHook).toBeDefined();
  });

  it('counts env vars without exposing values', async () => {
    const result = await scanSettings({ settingsPath: 'test/fixtures/settings.json' });
    const envItem = result.items.find(i => i.id === 'env:settings');
    expect(envItem).toBeDefined();
    // Should have 2 deps (ANTHROPIC_MODEL, GITHUB_TOKEN) but NOT their values
    expect(envItem!.dependencies).toHaveLength(2);
    const depNames = envItem!.dependencies.map(d => d.name);
    expect(depNames).toContain('ANTHROPIC_MODEL');
    // Make sure values are NOT leaked
    expect(JSON.stringify(envItem)).not.toContain('deepseek');
    expect(JSON.stringify(envItem)).not.toContain('ghp_secret');
  });

  it('counts permissions', async () => {
    const result = await scanSettings({ settingsPath: 'test/fixtures/settings.json' });
    const permItem = result.items.find(i => i.id === 'permissions:settings');
    expect(permItem).toBeDefined();
    expect(permItem!.dependencies).toHaveLength(2);
  });

  it('handles missing file gracefully', async () => {
    const result = await scanSettings({ settingsPath: '/nonexistent/settings.json' });
    expect(result.items).toHaveLength(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
