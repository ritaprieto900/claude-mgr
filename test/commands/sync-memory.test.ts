import { describe, it, expect } from 'vitest';
import { generateMemoryContent } from '../../src/commands/sync-memory';
import type { ScannedItem } from '../../src/types';

describe('sync-memory', () => {
  const sampleItems: ScannedItem[] = [
    {
      id: 'plugin:superpowers', type: 'plugin', name: 'superpowers',
      source: { kind: 'plugin-marketplace', version: '5.1.0' },
      status: 'healthy', warnings: [], errors: [], dependencies: [], location: '/tmp',
    },
    {
      id: 'skill:summarize', type: 'skill', name: 'summarize',
      source: { kind: 'skillhub', version: '0.16.3' },
      status: 'warning', warnings: [{ type: 'dep-missing', message: 'test' }], errors: [], dependencies: [], location: '/tmp',
    },
    {
      id: 'mcp:codegraph', type: 'mcp', name: 'codegraph',
      source: { kind: 'npm-global' },
      status: 'healthy', warnings: [], errors: [], dependencies: [], location: '/tmp',
    },
  ];

  it('wraps content in managed block markers', () => {
    const content = generateMemoryContent(sampleItems);
    expect(content).toContain('<!-- claude-mgr:managed -->');
    expect(content).toContain('<!-- /claude-mgr:managed -->');
  });

  it('groups items by type into sections', () => {
    const content = generateMemoryContent(sampleItems);
    expect(content).toContain('### Plugins');
    expect(content).toContain('### Skills (Local)');
    expect(content).toContain('### MCP Servers');
  });

  it('includes item names and versions', () => {
    const content = generateMemoryContent(sampleItems);
    expect(content).toContain('superpowers');
    expect(content).toContain('5.1.0');
    expect(content).toContain('summarize');
    expect(content).toContain('codegraph');
  });

  it('uses status emoji indicators', () => {
    const content = generateMemoryContent(sampleItems);
    expect(content).toContain('✅');
    expect(content).toContain('⚠️');
  });
});
