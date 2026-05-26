import { describe, it, expect } from 'vitest';
import { scanSkillsDir } from '../../src/scanners/skills-dir-scanner';

describe('skills-dir-scanner', () => {
  const fixturesDir = 'test/fixtures/skills-dir';

  it('detects directories with SKILL.md as skills', async () => {
    const result = await scanSkillsDir({ skillsDir: fixturesDir });
    expect(result.items.length).toBeGreaterThanOrEqual(2);

    const normal = result.items.find(i => i.name === 'normal-skill');
    expect(normal).toBeDefined();
    expect(normal!.type).toBe('skill');
    expect(normal!.status).toBe('healthy');
  });

  it('identifies npm-based skills by package.json presence', async () => {
    const result = await scanSkillsDir({ skillsDir: fixturesDir });
    const npm = result.items.find(i => i.name === 'npm-skill');
    expect(npm).toBeDefined();
    expect(npm!.source.kind).toBe('npm-global');
  });

  it('identifies plain skills as manual source', async () => {
    const result = await scanSkillsDir({ skillsDir: fixturesDir });
    const normal = result.items.find(i => i.name === 'normal-skill');
    expect(normal!.source.kind).toBe('manual');
  });

  it('handles non-existent directory', async () => {
    const result = await scanSkillsDir({ skillsDir: '/nonexistent/dir' });
    expect(result.items).toHaveLength(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});
