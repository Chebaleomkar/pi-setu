# CLAUDE.md

This repository is the `pisetu` CLI, published to npm as `pi-setu-cli`.

- `bin/` — the `pisetu` entry point, profiles, and coding-agent integrations. `pisetu login` creates the default profile. Persistent integrations use `pisetu <agent> install` / `pisetu <agent> uninstall`.
- `bin/runbook/<id>/agent.json` — the one source of truth for each coding agent: routing, install, help, profile settings, flags, defaults, env, launch and headless argv, resume, config, and capabilities. The launcher executes from it and `pisetu harness-manifest` serializes it. `bin/runbook/shared.json` holds the agent order, packaged models, and model capabilities. There are no generated copies. `bin/runbook/README.md` explains the file and how to add or change an agent.
- `bin/t3.js`, `bin/t3-providers.js`, `bin/t3-settings.js`, `bin/t3-launch.js`, `bin/t3-plan.js`, `bin/t3-codex.js`, `bin/t3-claude.js`, `bin/t3-opencode.js`: `pisetu t3`, which adds Codex, Claude Code, and OpenCode providers to T3 Code. `bin/t3-providers.js` holds one descriptor per provider, and each `bin/t3-<agent>.js` is the adapter that provider's launcher runs. T3 Code is a host for these agents, not an agent, so it has no agent file and no harness-manifest entry.
- `tui/` — the native menu opened when `pisetu` runs with no arguments.
- Releases are owned by the release automation (`.github/workflows/release-automation.yml` and `scripts/release-*.sh`), described under Publishing in `CONTRIBUTING.md`. Do not hand-edit the `version` in `package.json` or `package-lock.json`. Commit subjects must be conventional (`feat:`, `fix:`, `perf:`, and the other prefixes in `CONTRIBUTING.md`).
