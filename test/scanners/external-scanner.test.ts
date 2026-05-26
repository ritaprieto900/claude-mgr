import { describe, it, expect } from 'vitest';
import { scanExternal } from '../../src/scanners/external-scanner';
import { mkdirSync, writeFileSync, rmSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

describe('external-scanner', () => {
  it('detects SkillHub when .skillhub exists', async () => {
    const tmp = join(tmpdir(), 'claude-mgr-test-' + Date.now());
    mkdirSync(join(tmp, '.skillhub'), { recursive: true });
    writeFileSync(
      join(tmp, '.skillhub', 'config.json'),
      JSON.stringify({ skills: ['summarize', 'humanizer'] }),
    );

    const result = await scanExternal({ homeDir: tmp });
    const sh = result.items.find((i) => i.id === 'external:skillhub');
    expect(sh).toBeDefined();
    expect(sh!.type).toBe('skill');
    expect(sh!.source.kind).toBe('skillhub');
    expect(sh!.status).toBe('healthy');

    rmSync(tmp, { recursive: true, force: true });
  });

  it('detects LobeHub when .lobehub-market exists', async () => {
    const tmp = join(tmpdir(), 'claude-mgr-test-lh-' + Date.now());
    mkdirSync(join(tmp, '.lobehub-market'), { recursive: true });

    const result = await scanExternal({ homeDir: tmp });
    const lh = result.items.find((i) => i.id === 'external:lobehub');
    expect(lh).toBeDefined();
    expect(lh!.source.kind).toBe('lobehub');

    rmSync(tmp, { recursive: true, force: true });
  });

  it('returns empty when no external tools found', async () => {
    const tmp = join(tmpdir(), 'claude-mgr-test-empty-' + Date.now());
    mkdirSync(tmp, { recursive: true });

    const result = await scanExternal({ homeDir: tmp });
    expect(result.items).toHaveLength(0);

    rmSync(tmp, { recursive: true, force: true });
  });

  it('lists skills managed by SkillHub from ~/skills dir', async () => {
    const tmp = join(tmpdir(), 'claude-mgr-test-shskills-' + Date.now());
    mkdirSync(join(tmp, '.skillhub'), { recursive: true });
    mkdirSync(join(tmp, 'skills', 'summarize'), { recursive: true });
    mkdirSync(join(tmp, 'skills', 'humanizer'), { recursive: true });

    const result = await scanExternal({ homeDir: tmp });
    const summarize = result.items.find((i) => i.id === 'skill:summarize');
    expect(summarize).toBeDefined();
    expect(summarize!.source.kind).toBe('skillhub');

    const humanizer = result.items.find((i) => i.id === 'skill:humanizer');
    expect(humanizer).toBeDefined();

    // Should have 3 items: skillhub tool + 2 skills
    expect(result.items.length).toBe(3);

    rmSync(tmp, { recursive: true, force: true });
  });
});
