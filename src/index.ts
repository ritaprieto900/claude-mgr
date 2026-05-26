#!/usr/bin/env node
import { Command } from 'commander';
import { runScan } from './commands/scan';
import { runCheck } from './commands/check';
import { runSyncMemory } from './commands/sync-memory';
import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';

const program = new Command();

program
  .name('claude-mgr')
  .description('Manage Claude Code skills, MCPs, plugins, and hooks')
  .version('0.1.0');

program
  .command('scan')
  .description('Scan all installed skills, MCPs, plugins, and hooks')
  .option('--type <type>', 'Filter by type (plugin|skill|mcp|hook)')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    await runScan({ type: opts.type, json: opts.json });
  });

program
  .command('check')
  .description('Run health checks on all installed items')
  .option('--ping', 'Test MCP server connectivity (slower)')
  .option('--json', 'Output as JSON')
  .action(async (opts) => {
    await runCheck({ ping: opts.ping, json: opts.json });
  });

program
  .command('sync-memory')
  .description('Sync scan results to memory file')
  .option('--apply', 'Actually write to memory file (default: dry-run)')
  .option('--path <path>', 'Custom memory file path')
  .action(async (opts) => {
    await runSyncMemory({ apply: opts.apply, memoryPath: opts.path });
  });

program
  .command('init-skill')
  .description('Install the Claude Code Skill wrapper for claude-mgr')
  .action(() => {
    const skillDir = join(homedir(), '.claude', 'skills', 'claude-mgr');
    const skillContent = `---
name: claude-mgr
description: Manage all installed Claude Code skills, MCP servers, plugins, and hooks. Trigger when user asks to see, check, or sync their installed tools.
---

# Claude Mgr — 技能/MCP/插件管理

管理 Claude Code 所有已安装的 Skill、MCP 服务器、Plugin 和 Hook。

## 触发映射

| 用户说 | 执行 |
|--------|------|
| "看看我装了什么" / "技能列表" / "装了哪些插件" | \`claude-mgr scan --json\` |
| "检查过期" / "健康检查" / "有没有问题" | \`claude-mgr check --json\` |
| "同步到记忆" / "更新技能清单" / "sync memory" | \`claude-mgr sync-memory --apply\` |

## 回复规则

1. 拿到 JSON 后，用 healthSummary 给出一句话总结
2. error 和 warning 项重点展开，给出建议
3. healthy 项一笔带过，不逐条列举
4. 发现问题时主动提供下一步选项："要更新/修复吗？"

## 可用命令参考

- \`claude-mgr scan\` — 全量扫描
- \`claude-mgr scan --type skill\` — 只看技能
- \`claude-mgr scan --json\` — JSON 输出
- \`claude-mgr check\` — 健康检查
- \`claude-mgr check --ping\` — 含 MCP 连通性测试（较慢）
- \`claude-mgr sync-memory\` — dry-run 预览
- \`claude-mgr sync-memory --apply\` — 实际写入记忆文件
`;

    if (!existsSync(skillDir)) {
      mkdirSync(skillDir, { recursive: true });
    }
    writeFileSync(join(skillDir, 'SKILL.md'), skillContent, 'utf-8');
    console.log(`Skill installed to ${skillDir}/SKILL.md`);
  });

program.parse();
