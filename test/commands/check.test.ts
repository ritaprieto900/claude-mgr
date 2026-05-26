import { describe, it, expect } from 'vitest';
import { runCheck } from '../../src/commands/check';

describe('check command', () => {
  it('returns check results without crashing', async () => {
    const result = await runCheck({ json: true });
    expect(result).toHaveProperty('items');
    expect(result).toHaveProperty('issues');
    expect(Array.isArray(result.issues)).toBe(true);
  });

  it('each issue references a valid item', async () => {
    const result = await runCheck({ json: true });
    const itemIds = new Set(result.items.map((i: any) => i.id));
    for (const issue of result.issues) {
      expect(itemIds.has(issue.itemId)).toBe(true);
    }
  });

  it('status is updated for items with issues', async () => {
    const result = await runCheck({ json: true });
    for (const issue of result.issues) {
      const item = result.items.find((i: any) => i.id === issue.itemId);
      if (issue.severity === 'error') {
        expect(item.status).toBe('error');
      }
    }
  });
});
