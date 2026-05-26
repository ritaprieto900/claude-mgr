import { readdirSync, existsSync, lstatSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import type { Scanner, ScannerResult, ScannedItem, SourceKind } from '../types';

export async function scanSkillsDir(opts?: { skillsDir?: string }): Promise<ScannerResult> {
  const skillsDir = opts?.skillsDir ?? join(homedir(), '.claude', 'skills');
  const items: ScannedItem[] = [];
  const errors: string[] = [];

  if (!existsSync(skillsDir)) {
    errors.push(`Skills directory not found: ${skillsDir}`);
    return { items, errors };
  }

  let entries: string[];
  try {
    entries = readdirSync(skillsDir);
  } catch (e) {
    errors.push(`Failed to read skills directory: ${e instanceof Error ? e.message : String(e)}`);
    return { items, errors };
  }

  for (const name of entries) {
    const entryPath = join(skillsDir, name);

    let stat;
    try {
      stat = lstatSync(entryPath);
    } catch {
      continue; // skip unreadable entries
    }

    // Must be a directory (or symlink to directory)
    if (!stat.isDirectory()) continue;

    // Must have SKILL.md
    if (!existsSync(join(entryPath, 'SKILL.md'))) continue;

    // Detect source kind
    let sourceKind: SourceKind = 'manual';
    if (existsSync(join(entryPath, 'package.json'))) {
      sourceKind = 'npm-global';
    } else if (
      existsSync(join(entryPath, 'requirements.txt')) ||
      existsSync(join(entryPath, 'pyproject.toml'))
    ) {
      sourceKind = 'pip';
    }

    items.push({
      id: `skill:${name}`,
      type: 'skill',
      name,
      source: { kind: sourceKind },
      status: 'healthy',
      warnings: [],
      errors: [],
      dependencies: [],
      location: entryPath,
    });
  }

  return { items, errors };
}

export const skillsDirScanner: Scanner = {
  name: 'skills-dir',
  scan: () => scanSkillsDir(),
};
