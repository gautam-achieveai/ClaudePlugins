# Claude Plugins Marketplace

A curated marketplace of plugins for Claude Code, extending capabilities with custom skills, agents, commands, and tool integrations.

## Quick Start

Add the marketplace to Claude Code:

```
/install-plugin https://github.com/gautam-achieveai/ClaudePlugins.git
```

For Kimi Code (CLI or Desktop), the same plugins ship a Kimi-format marketplace at
`.kimi-plugin/marketplace.json`:

```
/plugins marketplace <repo>/.kimi-plugin/marketplace.json
```

Install the plugins you want, then run `/plugins reload` or start a new session.

Alternatively, install everything at once straight from the repo URL — the root
`.kimi-plugin/plugin.json` umbrella manifest re-exports every plugin's skills, agents,
commands, and hooks as a single all-in-one plugin:

```
/plugins install https://github.com/gautam-achieveai/ClaudePlugins
```

Kimi notes: the `debugging` plugin's DuckDB MCP server does not auto-register on Kimi (Kimi does
not read plugin-level `.mcp.json`) — add it once to `~/.kimi-code/mcp.json` as described in
[debugging/README.md](debugging/README.md#mcp-server). The `development` enforcement hooks
(git-bypass guard and test stop-gate) run on Kimi through its Kimi manifest; all other plugins
need no extra steps.

## Available Plugins

### Research & Experimentation (v1.1.0)

Evidence-driven research over competing ideas, interacting designs and accumulated learning. Includes a method-selection rubric for compression, agent skills, historical strategy, long-term stock theses and product discovery; portable study records; a Node record utility; and external-memory guidance.

**Skills**: `evidence-research`, `research`, `research-learning` (automatic selection enabled). Six predefined agents cover investigation, experiment design/execution, review and shared learning.

Install ID: `experimentation@gb-plugins-marketplace`.

See [Research & Experimentation usage and storage](experimentation/README.md).

### hitl (v1.6.0)

Set up HITL MCP and connect Inbox or the tray client. Skills guide agents through private configuration reuse, cross-device questions, plan reviews, notifications, and durable progress. Session and turn hooks inject usage guidance; a tool hook sends the built-in chat question tool to HITL. Includes Claude Code and Codex manifests.

**Skills**: `setup-hitl`, `using-hitl`

See [HITL setup and usage](hitl/README.md).

### progress-tracking (v1.1.1)

Durable tracking for large work items and agent teams. Each refresh highlights verified progress, unchanged workstreams, blockers, and stale sources. Tracks worker nudges and generates Markdown, Mermaid, and accessible HTML reports. Integrates with `development:agile-development`.

**Skills**: `tracking-progress`, `accessible-progress-report` (compatibility route), `progress-evidence`, `progress-status-board`, `progress-system-picture`, `progress-accessible-style`, `progress-archive`

**Agents**: `progress-scout`, `progress-tracker`, `progress-architect`

### ado (v3.2.1)

Azure DevOps integration — work item management, PR publishing, iterative PR tending, autonomous work item implementation, and backlog processing.

**Skills**: `ado-work-on`, `ado-publish-pr`, `ado-babysit-pr`, `ado-work-my-backlog`, `ado-draft-work-item`, `ado-pr-tender`

### gh (v2.1.4)

GitHub integration — issue/project management, PR publishing, iterative PR tending, issue-driven implementation, and backlog processing.

**Skills**: `gh-work-on`, `gh-publish-pr`, `gh-babysit-pr`, `gh-work-my-backlog`, `gh-pr-tender`

### development (v2.1.1)

Development methodology toolkit — Agile team delivery for large features, thin end-to-end slices, durable long-horizon progress, design-first brainstorming, autonomous design, scenario-driven development as the default testing flow (manual testing from the first runnable slice → regression tests for observed bugs → behavioral tests for material acceptance contracts → coverage-guided tests after all scenarios pass; TDD as an explicit opt-in), manual and automated verification, parallel subagent execution, review gates, course-correction when fixes stack, compound-learning lessons read back at plan time, and provider-agnostic work-item implementation. Ships two hooks: a PreToolUse guard that blocks git hook and signing bypasses, and a Stop gate that blocks ending a turn when code changed after the last test run (`DEVELOPMENT_HOOKS=off` disables it).

**Skills**: `agile-development`, `brainstorming`, `autonomous-design`, `work-on`, `implement`, `scenario-driven-development`, `test-driven-development`, `subagent-driven-development`, `course-correction`, `compound-learning`, `verification-before-completion`, `receiving-code-review`, `draft-work-item`, `draft-feature`, `draft-bug`

**Agents**: `architect`, `manual-tester`, `developer`, `critic`, `blind-spot-detector`

### code-reviewer (v1.31.0)

Code review toolkit with specialized agents for duplicate detection, EUII leak scanning, exception handling review, test coverage review, design simplification, code simplification, over-engineering / scope-creep detection, architecture review, performance review, schema and wire-contract compatibility review (forward/backward compat, rollout sequencing, serializer asymmetry, DB migration footguns), feature-flag rollout review (blast-radius and reversibility), severity grading quality gate, log review, and PR work item context gathering. Includes review-pr command automation, structured PR comment publishing, and batch PR review orchestration with persistent tracking.

**Skills**: `pr-review`, `post-pr-review`, `pr-context`, `review-pending-prs`, `update-pr-tracking`, `codebase-search-discipline`, `over-engineering-review`, `schema-compatibility-review`

**Agents**: `code-reviewer` plus specialized architecture, quality, compatibility, performance, and risk reviewers

### developer-performance-review (v1.2.2)

Evidence-based developer performance reviews over weeks/months. Analyzes git history, PRs, ADO work item context, bug patterns, and code quality. Auto-detects primary branch, two-dataset model (all work vs landed work), 6-dimension assessment framework.

**Skills**: `developer-performance-review`

### orleans-dev (v1.0.2)

Microsoft Orleans patterns, best practices, and code review for virtual actor model applications — grain design, concurrency, cross-grain communication, streams, and serialization.

**Skills**: `orleans-patterns`, `orleans-code-review`

### clean-builds (v1.0.1)

Zero-warning builds through systematic warning elimination, code formatting (ReSharper, Roslynator, dotnet format), and NuGet package version validation.

**Skills**: `clean-builds`

### debugging (v1.6.0)

Log-first debugging methodology using structured JSONL logs queried with DuckDB. Includes logging enablement for codebases, logging compliance review with calibrated Trace-coverage recommendations for AI-assisted debugging, and systematic root-cause debugging.

**Skills**: `debug-with-logs`, `logging-enablement`, `systematic-debugging`

## Repository Structure

```
claude-plugins/
├── .claude-plugin/
│   └── marketplace.json          # Marketplace catalog
├── hitl/                         # Human-in-the-loop questions and notifications
├── ado/                          # Azure DevOps integration
├── gh/                           # GitHub integration
├── development/                  # Dev methodology (brainstorming, scenario-driven testing, etc.)
├── progress-tracking/             # Durable team progress, reports, and worker nudges
├── code-reviewer/                # PR code review toolkit
├── developer-performance-review/ # Developer performance reviews
├── orleans-dev/                  # Orleans patterns & review
├── clean-builds/                 # Zero-warning builds
├── debugging/                    # Log-first debugging
├── scratchpad/                   # Research and development notes
└── README.md                     # This file
```

Each plugin follows the standard structure:

```
plugin-name/
├── .claude-plugin/
│   └── plugin.json        # Plugin manifest (name, version, description)
├── skills/
│   └── skill-name/
│       ├── SKILL.md        # Skill entrypoint
│       ├── references/     # On-demand reference docs
│       └── scripts/        # Automation scripts
├── agents/                 # Subagent definitions (optional)
├── commands/               # Slash commands (optional)
└── README.md
```

## Adding a Plugin

1. Create your plugin directory at the repo root
2. Add `.claude-plugin/plugin.json` with name, description, version
3. Add an entry to `.claude-plugin/marketplace.json`
4. Commit and push

## License

This marketplace is MIT licensed. Individual plugins may have their own licenses.
