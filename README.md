# claude-mgr

Manage Claude Code skills, MCP servers, plugins, and hooks — all in one CLI.

## Install

```bash
git clone https://github.com/ritaprieto900/claude-mgr.git
cd claude-mgr
npm install
npm link
claude-mgr init-skill
```

Requirements: Node.js >= 18, [Claude Code](https://claude.ai/code) installed.

## Usage

```bash
claude-mgr scan                   # full scan, color table
claude-mgr scan --json            # JSON output
claude-mgr scan --type mcp        # filter by type

claude-mgr check                  # health check
claude-mgr check --ping           # include MCP connectivity

claude-mgr sync-memory            # dry-run preview
claude-mgr sync-memory --apply    # write to memory file
```

After `init-skill`, you can also trigger from within Claude Code: "看看我装了什么"

## What it scans

| Source | Detects |
|--------|---------|
| `settings.json` | enabled plugins, hooks, env vars (count only), permissions |
| `installed_plugins.json` | plugin versions, commit SHAs, install paths |
| `~/.claude/skills/` | skill directories with source kind detection |
| `claude mcp list` | MCP server status |
| `~/.skillhub/` + `~/.lobehub-market/` | external skill managers |

## Tech

TypeScript, Node.js, commander, chalk, vitest.
