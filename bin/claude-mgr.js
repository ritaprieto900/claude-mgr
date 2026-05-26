#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const isWindows = process.platform === 'win32';

const tsxPath = join(__dirname, '..', 'node_modules', '.bin', 'tsx');
const entryPath = join(__dirname, '..', 'src', 'index.ts');
const args = [entryPath, ...process.argv.slice(2)];

if (isWindows) {
  spawn('cmd.exe', ['/c', tsxPath, ...args], { stdio: 'inherit' });
} else {
  spawn(tsxPath, args, { stdio: 'inherit' });
}
