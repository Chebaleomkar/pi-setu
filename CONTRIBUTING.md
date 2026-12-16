# Contributing

This repository is the `pisetu` CLI, published as `pi-setu-cli`.

## Prerequisites

- Node.js 22.20 or newer. CI uses Node 22.
- Go, because `npm run test:tui` and `prepack` build the native TUI.

## Setup

From the repository root:

```bash
npm install
```

`npm install` runs the `prepare` script, which installs the git `commit-msg` hook. If a checkout skipped lifecycle scripts, install the hook yourself:

```bash
npm run prepare
```

## Commit messages

Every commit subject must be a [conventional commit](https://www.conventionalcommits.org/):

```text
<type>: <subject>
<type>(<scope>): <subject>
```

Allowed types: `feat`, `fix`, `perf`, `revert`, `refactor`, `docs`, `test`, `build`, `ci`, and `chore`. A scope is optional, as in `fix(cli): accept arrow keys in the base URL prompt`. The type does not set the release version. See [Publishing](#publishing).

The hook rejects any other subject. The same rules run in CI on every commit in the pull request, so `--no-verify` still fails in review.

## Do not edit by hand

- `version` in `package.json` and `package-lock.json`

The release automation sets the version in the release pull request. GitHub Releases are the changelog.

## Agents

Each agent's data lives only in `bin/runbook/<id>/agent.json`, and the code reads it at runtime. To change a default, flag, env value, argv, or help text, edit that file. The exception is a file a runbook writes, such as the Codex model catalog or the DeepSeek Harness overlay: its contents live in the runbook, and on Windows in `bin/windows/launch.js` and `bin/windows/setup.js`. See [bin/runbook/README.md](bin/runbook/README.md).

## Checks before a pull request

```bash
npm test
npm run test:tui
npm run lint
npm run typecheck
```

Windows verification is described in [WINDOWS_TESTING.md](WINDOWS_TESTING.md). Run `npm run test:windows` there.

Open one pull request per change. Do not bump the version yourself.

## Publishing

The repository has no GitHub workflows, so run the checks above locally before you push. The package is not published to npm, and `npm publish` is refused by `scripts/require-publish-script.js`.
