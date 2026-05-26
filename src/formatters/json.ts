import type { ScannerResult } from '../types';

export function formatJson(results: ScannerResult[]): string {
  const allItems = results.flatMap(r => r.items);
  const allErrors = results.flatMap(r => r.errors);

  return JSON.stringify({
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
  }, null, 2);
}
