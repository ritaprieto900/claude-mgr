# claude-mgr

Manage Claude Code skills, MCP servers, plugins, and hooks — all in one CLI.

## Install

```bash
git clone https://github.com/34964/claude-mgr.git
cd claude-mgr
npm install
npm link
claude-mgr init-skill
```

## Usage

```bash
# Scan everything
claude-mgr scan

# JSON output (for scripting / Skill consumption)
claude-mgr scan --json

# Filter by type
claude-mgr scan --type mcp

# Health check
claude-mgr check
claude-mgr check --ping      # include MCP connectivity test

# Sync to memory file
claude-mgr sync-memory        # dry-run
claude-mgr sync-memory --apply # write
```

## What it scans

| Source | Detects |
|--------|---------|
| `settings.json` | enabled plugins, hooks, env vars (count only), permissions |
| `installed_plugins.json` | plugin versions, commit SHAs, install paths |
| `~/.claude/skills/` | skill directories (with source kind detection) |
| `claude mcp list` | MCP server status |
| `~/.skillhub/` + `~/.lobehub-market/` | external skill managers |

## Tech

TypeScript, Node.js, commander, chalk, vitest.
