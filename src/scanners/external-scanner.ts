import { readdirSync, existsSync, lstatSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import type { Scanner, ScannerResult, ScannedItem } from '../types';

export async function scanExternal(opts?: { homeDir?: string }): Promise<ScannerResult> {
  const homeDir = opts?.homeDir ?? homedir();
  const items: ScannedItem[] = [];
  const errors: string[] = [];

  const skillhubDir = join(homeDir, '.skillhub');
  const skillsDir = join(homeDir, 'skills');
  const lobehubDir = join(homeDir, '.lobehub-market');

  // Detect SkillHub
  if (existsSync(skillhubDir)) {
    items.push({
      id: 'external:skillhub',
      type: 'skill',
      name: 'SkillHub',
      source: { kind: 'skillhub' },
      status: 'healthy',
      warnings: [],
      errors: [],
      dependencies: [],
      location: skillhubDir,
    });

    // Scan ~/skills/ for managed skills
    if (existsSync(skillsDir)) {
      let entries: string[];
      try {
        entries = readdirSync(skillsDir);
      } catch (e) {
        errors.push(
          `Failed to read skills directory: ${e instanceof Error ? e.message : String(e)}`,
        );
        entries = [];
      }

      for (const name of entries) {
        // Skip hidden files
        if (name.startsWith('.')) continue;

        const entryPath = join(skillsDir, name);

        let stat;
        try {
          stat = lstatSync(entryPath);
        } catch {
          continue;
        }

        if (!stat.isDirectory()) continue;

        items.push({
          id: `skill:${name}`,
          type: 'skill',
          name,
          source: { kind: 'skillhub' },
          status: 'healthy',
          warnings: [],
          errors: [],
          dependencies: [],
          location: entryPath,
        });
      }
    }
  }

  // Detect LobeHub
  if (existsSync(lobehubDir)) {
    items.push({
      id: 'external:lobehub',
      type: 'skill',
      name: 'LobeHub',
      source: { kind: 'lobehub' },
      status: 'healthy',
      warnings: [],
      errors: [],
      dependencies: [],
      location: lobehubDir,
    });
  }

  return { items, errors };
}

export const externalScanner: Scanner = {
  name: 'external',
  scan: () => scanExternal(),
};
