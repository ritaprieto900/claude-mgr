import chalk from 'chalk';
import type { ScannedItem } from '../types';

const STATUS_ICON: Record<string, string> = {
  healthy: chalk.green('●'),
  warning: chalk.yellow('●'),
  error: chalk.red('●'),
};

const TYPE_LABEL: Record<string, (s: string) => string> = {
  plugin: chalk.cyan,
  skill: chalk.magenta,
  mcp: chalk.blue,
  hook: chalk.yellow,
};

export function formatTable(items: ScannedItem[]): string {
  if (items.length === 0) return chalk.dim('No items found.');

  const sorted = [...items].sort((a, b) => {
    if (a.type !== b.type) return a.type.localeCompare(b.type);
    const order: Record<string, number> = { error: 0, warning: 1, healthy: 2 };
    return (order[a.status] ?? 2) - (order[b.status] ?? 2);
  });

  const nameWidth = Math.max(20, ...sorted.map(i => i.name.length));
  const sourceWidth = Math.max(18, ...sorted.map(i => i.source.kind.length));
  const versionWidth = Math.max(10, ...sorted.map(i => (i.source.version ?? '-').length));

  const header =
    chalk.bold(
      'Status'.padEnd(8) +
      'Type'.padEnd(9) +
      'Name'.padEnd(nameWidth + 2) +
      'Source'.padEnd(sourceWidth + 2) +
      'Version'
    );

  const sep = chalk.dim('─'.repeat(8 + 9 + nameWidth + sourceWidth + versionWidth + 8));

  const rows = sorted.map(item => {
    const color = TYPE_LABEL[item.type] ?? chalk.white;
    return (
      `${STATUS_ICON[item.status] ?? ' '}  ` +
      color(item.type.padEnd(8)) +
      chalk.white(item.name.padEnd(nameWidth + 2)) +
      chalk.dim(item.source.kind.padEnd(sourceWidth + 2)) +
      chalk.dim(item.source.version ?? '-')
    );
  });

  let output = header + '\n' + sep + '\n' + rows.join('\n');

  const healthy = sorted.filter(i => i.status === 'healthy').length;
  const warnings = sorted.filter(i => i.status === 'warning').length;
  const errors = sorted.filter(i => i.status === 'error').length;

  output += '\n\n' + [
    chalk.green(`${healthy} healthy`),
    chalk.yellow(`${warnings} warnings`),
    chalk.red(`${errors} errors`),
  ].join('  ');

  return output;
}
