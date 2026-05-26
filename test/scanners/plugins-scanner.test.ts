import { describe, it, expect } from 'vitest';
import { scanPlugins } from '../../src/scanners/plugins-scanner';

describe('plugins-scanner', () => {
  it('extracts plugin versions, commit SHA and metadata', async () => {
    const result = await scanPlugins({ pluginsPath: 'test/fixtures/installed_plugins.json' });
    expect(result.items).toHaveLength(2);

    const sp = result.items.find(i => i.name === 'superpowers');
    expect(sp).toBeDefined();
    expect(sp!.type).toBe('plugin');
    expect(sp!.source.kind).toBe('plugin-marketplace');
    expect(sp!.source.version).toBe('5.1.0');
    expect(sp!.source.installedAt).toBe('2026-05-26T01:50:55.532Z');
    expect(sp!.source.repo).toContain('superpowers-marketplace');

    const hud = result.items.find(i => i.name === 'claude-hud');
    expect(hud).toBeDefined();
    expect(hud!.source.version).toBe('0.1.0');
  });

  it('handles missing file gracefully', async () => {
    const result = await scanPlugins({ pluginsPath: '/nonexistent/plugins.json' });
    expect(result.items).toHaveLength(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
