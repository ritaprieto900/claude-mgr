import { describe, it, expect } from 'vitest';
import { runScan } from '../../src/commands/scan';

describe('scan command', () => {
  it('returns valid structure from all scanners', async () => {
    const result = await runScan({ json: true });
    expect(result).toHaveProperty('totalItems');
    expect(result).toHaveProperty('items');
    expect(result).toHaveProperty('byType');
    expect(result).toHaveProperty('healthSummary');
    expect(Array.isArray(result.items)).toBe(true);
  });

  it('filters by type when specified', async () => {
    const result = await runScan({ json: true, type: 'plugin' });
    for (const item of result.items) {
      expect(item.type).toBe('plugin');
    }
  });

  it('byType counts match actual items', async () => {
    const result = await runScan({ json: true });
    expect(result.byType.plugin).toBe(result.items.filter((i: any) => i.type === 'plugin').length);
    expect(result.byType.skill).toBe(result.items.filter((i: any) => i.type === 'skill').length);
    expect(result.byType.mcp).toBe(result.items.filter((i: any) => i.type === 'mcp').length);
    expect(result.byType.hook).toBe(result.items.filter((i: any) => i.type === 'hook').length);
  });
});
