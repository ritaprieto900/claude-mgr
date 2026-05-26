#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const isWindows = process.platform === 'win32';

const tsxName = isWindows ? 'tsx.cmd' : 'tsx';
const tsxPath = join(__dirname, '..', 'node_modules', '.bin', tsxName);
const entryPath = join(__dirname, '..', 'src', 'index.ts');

const child = spawn(tsxPath, [entryPath, ...process.argv.slice(2)], {
  stdio: 'inherit',
  shell: true,
});

child.on('exit', (code) => {
  process.exit(code ?? 1);
});
