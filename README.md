# pi-setu-cli

Pi Setu — log in to the Paytm inference platform, then run Claude Code, Codex, OpenCode, DeepSeek Harness, Copilot, and Pi against it.

## Quick start

`pisetu` runs on Node.js. Node 22.20 or later is required; older versions still connect, but without post-quantum key exchange.

Install with npm:

```bash
npm install -g pi-setu-cli
```

Or install on macOS or Linux without npm:

```bash
curl -fsSL https://raw.githubusercontent.com/paytm/pi-setu/main/scripts/install.sh | bash
```

Then log in and launch an agent:

```bash
pisetu login
pisetu opencode
pisetu claude
```

The curl installer downloads the `pi-setu-cli` tarball from the npm
registry, checks it against the registry's integrity hash, and installs it in
`~/.local/share/pi-setu-cli` with a `pisetu` link in `~/.local/bin`. It does
not need npm, so a registry policy that blocks `npm install -g` does not stop
it. Node.js 22.20 or newer must already be installed, because `pisetu` runs on it.
If `~/.local/bin` is not on your `PATH`, the installer prints the line to add.
Run it again to reinstall or update. These variables change its defaults:

| Variable | Default |
| --- | --- |
| `PISETU_VERSION` | `latest` (a version such as `6.1.0`, or a dist-tag) |
| `PISETU_INSTALL_DIR` | `~/.local/share/pi-setu-cli` |
| `PISETU_BIN_DIR` | `~/.local/bin` |
| `PISETU_REGISTRY` | `https://registry.npmjs.org` |

On Windows, use npm (see [Native Windows support](#native-windows-support)).

pisetu does not install the coding agents. Install each agent you use from its
vendor. If an agent is missing, `pisetu <agent>` prints its install command and
official install page, then exits with status 127.

Every interactive `pisetu` command checks npm for a newer CLI release. When an
update is available, a notice shows the installed and latest versions and lets
you select **Update now** or **Skip for now** with the arrow keys and Enter.
Each option describes what it will do, and the active option is highlighted.
Update runs `npm install -g pi-setu-cli@latest`, or the curl installer
again if that is how pisetu was installed; Skip continues the requested command.
Non-interactive commands automatically skip, and registry errors and timeouts
never block the requested command. Set `PISETU_DISABLE_UPDATE_CHECK=1` to suppress
the check in offline automation.

Login creates both the saved credential and a ready-to-use `default` profile,
so OpenCode, Claude Code, Codex, and DeepSeek Harness can launch immediately.
Persistent editor and Pi integrations are installed per agent:

```bash
pisetu copilot install
pisetu pi
pisetu <agent> uninstall
```

Running `pisetu` with no arguments in a terminal opens the native Go TUI immediately. The npm update check runs in the background. If a newer release is found, `pisetu` leaves the menu and shows the same update prompt as any other command. Skip for now returns to the menu. Use
the arrow keys and Enter to launch agents or manage the active profile, `p` to
switch profiles, and `q` to quit. The menu includes dedicated **Usage**,
**Create profile**, **Coding sessions**, **Set default model**, **Set subagent model**,
**Update base URL**, and **Update platform URL** actions.
Model and URL changes are validated and saved to the active profile without
leaving the TUI.
`pisetu help` and `pisetu --help` continue to print script-friendly command help.
Non-interactive `pisetu` also prints regular help.

Print the installed CLI version without performing an update or gateway check:

```bash
pisetu --version
pisetu -v
```

Every command accepts `help` as a subcommand. These only read the selected
profile; they do not authenticate, install, configure, or launch anything:

```bash
pisetu opencode help
pisetu claude help
pisetu codex help
pisetu copilot help
pisetu config help
pisetu login help
```

Agent help includes launch/install behavior, supported integration options, and
every relevant profile setting with API keys redacted.

`pisetu claude` launches the normal `claude` executable with the Pi Setu
gateway environment applied for that process. Arguments pass through as usual:

```bash
pisetu claude --continue
pisetu codex exec "write a test"
pisetu opencode
pisetu pi
pisetu dsh
```

## Native Windows support

Windows has its own implementation in `bin/windows/`, selected only when
Node runs on Windows. macOS/Linux continue to use the existing, unchanged shell
runbooks. WSL continues to use the Linux implementation.

Use Node.js 22.20 or newer and Windows PowerShell 5.1+ (included with Windows), from either
PowerShell or Command Prompt. The Windows CLI integrations do not require Bash,
`jq`, `curl`, or WSL. The agents themselves must support your Windows version;
their own dependencies still apply.

```powershell
npm.cmd install -g pi-setu-cli@latest
pisetu.cmd login
pisetu.cmd claude
pisetu codex
pisetu opencode
pisetu dsh
pisetu copilot install
pisetu pi
pisetu config edit notepad
```

Native Windows support is included in the stable CLI starting with 4.1.0.
Update with `npm.cmd install -g pi-setu-cli@latest` or `pisetu.cmd upgrade --latest`.

If PowerShell's execution policy blocks npm-generated `.ps1` entry points, use
`npm.cmd` and `pisetu.cmd` or run the same commands in Command Prompt. No policy
change is required. pisetu does not install the agents on Windows either. If an
agent is missing, pisetu prints its install command and official install page,
then exits with status 127.

Native executables and standard npm `.cmd` shims are supported. The launcher
invokes the underlying executable or Node entry point directly, preserving
JSON, quotes, Unicode, and multiline arguments. It checks the user's `.local\bin`,
npm globals, WinGet links, and the system-profile `.local\bin` location reported
by some elevated Claude installations. It does not change your global PATH.
Custom batch wrappers are rejected with guidance to use a native executable or
standard npm package.

Login, saved profiles, model discovery, session browsing/resume, self-update,
and the native TUI use Windows paths and processes. Profile editing defaults to
Notepad, honors `VISUAL`/`EDITOR`, and supports `code`/`code-insiders` with `--wait`.
The existing profile location remains `%USERPROFILE%\.pisetu`.

Copilot and Pi setup use native JSON merges, and Copilot gets a Node prompt
hook. Other providers and hooks are preserved; malformed configuration is left
unchanged. Copilot's hook credentials are stored in
`%USERPROFILE%\.copilot\pisetu-windows.json`; treat that file as a secret. Copilot's model provider still uses
VS Code's secret store and prompts for its key. Its configuration goes under
`%APPDATA%\Code\User` (or Code - Insiders/VSCodium). Rerun install after moving
your Node installation, because the hook records the absolute Node executable path.

Run `npm run test:windows` from the repository root for the separate Windows suite. The
Windows CI job also builds/tests the Go TUI. Existing Unix tests and runbooks
remain separate and unchanged.

## Supported agents

The packaged integrations live in `bin/runbook`.

| Command | Behavior |
| --- | --- |
| `pisetu opencode` | Launch OpenCode with the runbook provider, the plugin for the image window and size-based compaction, and context/output limits |
| `pisetu claude` | Launch Claude Code with the runbook environment, context limits, and subagent limits |
| `pisetu codex` | Launch Codex with the runbook provider and a temporary model catalog |
| `pisetu pi` | Refresh the Pi provider from the live catalog, then launch |
| `pisetu copilot install` | Install/update the VS Code custom endpoint and the Copilot prompt hook |
| `pisetu dsh` | Launch the DeepSeek Harness Web UI with a temporary provider populated from the live catalog |

### `pisetu opencode`

- The OpenCode key setting in a profile is now `PISETU_OPENCODE_API_KEY`. pisetu does not use an old `OPENCODE_API_KEY` line as the key, and never exports it to OpenCode. Plain launches of the other agents still pass every profile line to their env, so remove the old line.
- An `OPENCODE_API_KEY` exported in your shell no longer reaches OpenCode. OpenCode uses that name for its own opencode.ai key.
- OpenCode lists only Pi Setu models, because the launch config sets `enabled_providers` to the Pi Setu provider.

## T3 Code

`pisetu t3 install` adds three providers to T3 Code: Pi Setu (Codex), Pi Setu (Claude), and Pi Setu (OpenCode). Each one runs that CLI on your hosted Pi Setu models. The Claude and OpenCode providers are in beta. `pisetu t3` supports macOS and Linux, and the default profile only.

```bash
pisetu t3 install                   # every provider whose CLI is found
pisetu t3 install --provider claude # one provider; repeat --provider for more
pisetu t3 status                    # needs no network and no key
pisetu t3 uninstall
```

Install checks each CLI, the default profile's saved key, and the live key-scoped model catalog before it changes anything. Without `--provider`, it skips a provider whose CLI is missing or refused, such as an old CLI, and installs the others. With `--provider`, every named provider must pass.

For each provider, install writes a launcher, such as `~/.pisetu/bin/pisetu-t3-codex`, and one entry, such as `pisetu-codex`, in `~/.t3/userdata/settings.json` (or `$T3CODE_HOME/userdata/settings.json`). It backs up the settings file to `~/.pisetu/t3/backups/` first. It refuses malformed or symlinked settings, the old `providers` format, a managed policy, and an entry with pisetu's ID that pisetu did not write. For Codex, install and uninstall also remove the compaction hooks that older pisetu versions left in `~/.codex`, and keep your own hooks. T3 Code reloads its settings by itself.

Each launcher pins this Node, this pisetu package, and the CLI that install found. Every launch reads the default profile again. If the key-scoped catalog cannot be read, the CLI does not start. Each provider uses the same folders as the matching pisetu command, such as `~/.codex`, `~/.claude`, and `~/.config/opencode`, and pisetu writes nothing there. Status shows each entry, launcher, and home, and exits 1 only when it cannot read the T3 Code settings. Uninstall removes the entries and the launchers, and keeps your threads.

| Provider | Commands that get the Pi Setu launch | Key carrier |
| --- | --- | --- |
| Codex | `app-server` and `exec`. `--version`, help, `mcp list`, and `mcp get` run the real Codex. Apps and plugins stay off unless the profile sets `CODEX_EXTERNAL_TOOLS=true`. | `PISETU_API_KEY` |
| Claude Code 2.1.280+ | A command with `--input-format`, `--output-format`, `-p`, or `--print`. `--version`, help, and `update` run the real Claude Code. | `ANTHROPIC_AUTH_TOKEN` |
| OpenCode 2.0.18+ | `opencode serve`, which T3 Code runs as one helper for all threads. `--version` and `--help` run the real OpenCode. | `PISETU_API_KEY` |

Claude Code notes:

- Use T3 Code 0.1.11 or newer. Older versions list only the built-in Claude models on this provider, and install warns about that.
- T3 Code also lists its built-in Claude models on this provider. A model outside your catalog runs as the default profile's model, and T3 Code shows no notice of that.

OpenCode notes:

- A new key or model applies after the helper restarts: restart T3 Code, or wait until its OpenCode threads have been idle for 30 minutes.
- Keep the provider's Server URL and Server password empty, because T3 Code skips the launcher when a Server URL is set.
- If T3 Code is force-killed, its helper keeps running with the key until T3 Code starts again and stops it.

T3 Code writes thread titles and commit messages with its own text generation setting, which defaults to its built-in Codex provider. To use Pi Setu there, pick a Pi Setu provider in T3 Code's settings.

The launcher's first line, `#!/usr/bin/env -S bash -p`, needs bash and an `env` that supports `-S`: macOS, or GNU coreutils 8.30 or newer.

## Headless runs

`pisetu <agent> headless PROMPT [args...]` runs one task without a terminal UI and exits with the agent's status. It works for `claude`, `codex`, `opencode`, `pi`, and `dsh`, and uses the same setup as an interactive launch. It never prompts: there is no update check, a missing agent fails with its install command, stdin is read only for the dash-prompt form described below, and stdout carries only the agent's own output. Remaining arguments go to the agent, for example `pisetu claude headless "fix the failing test" --output-format stream-json --verbose`. pisetu reads `-p`/`--profile` and `--model` itself; put agent options with those names after `--`.

The agents keep their own permission defaults, so a run that should edit files usually needs the agent's permission flags in `[args...]`. For example, `codex exec` uses a read-only sandbox and requires a git repository unless given `--skip-git-repo-check`.

Model, endpoint, and key resolve as for any launch, so a logged-in user needs nothing extra. To point a run somewhere else:

| Input | How to set it |
| --- | --- |
| Model | `--model`, or `PISETU_MODEL` |
| Endpoint | `PISETU_BASE_URL`. In a headless run every agent uses it, including Claude Code (`CLAUDE_GATEWAY_URL` is ignored). |
| Key | `PISETU_API_KEY`, otherwise the `pisetu login` key |

```bash
PISETU_BASE_URL=https://gateway.example PISETU_API_KEY=... \
  pisetu codex headless "fix the failing test" --model pisetu/deepseek-v4.1-flash-marathon
```

The endpoint must speak the same APIs as the Pi Setu gateway: Anthropic Messages for Claude Code, OpenAI Responses for Codex, and OpenAI Chat Completions for the others.

| Agent | Runs |
| --- | --- |
| `claude` | `claude -p`, with the prompt on stdin |
| `codex` | `codex exec -- PROMPT` |
| `opencode` | `opencode run`, with the prompt on stdin |
| `pi` | `pi --print`, with the prompt on stdin |
| `dsh` | `dsh --profile headless`, with the prompt on stdin |

The prompt is always the argument after `headless`, including for `dsh`, which no longer reads a task piped into pisetu. On macOS and Linux, a prompt of `-` is the exception: pisetu then reads the prompt from its own stdin, so the task text is not in pisetu's command line either. Where the table says stdin, pisetu passes the prompt that way. It then reaches the agent unchanged even when it starts with `-` or `@`, and it is not in the agent's command line, where a process list shows it. An agent that takes its prompt as an argument — only `codex` today — cannot accept `-`, because the task would be exposed in its command line again; such a run is refused. On Windows only `dsh` supports headless runs. Pass the prompt as an argument there. Windows treats `-` as a literal one-character prompt.

The exit status is the agent's own. Pi 1.0.1 exits 1 when the model request fails in its default text output, but 0 with `--mode json`, so check its JSON output for errors. Pi also trims whitespace around a prompt it reads from stdin.

On macOS and Linux, a blank prompt, a `-` prompt with nothing on stdin, a `-` prompt for an agent that takes its prompt as an argument, and `-h` or `--help` anywhere in a headless run, are refused so a scripted run never reports success without doing the task.

Stopping pisetu with SIGTERM or SIGHUP stops the agent too. SIGKILL cannot be forwarded, so a runner that may kill pisetu should start it in its own process group and kill the group.

## Harness manifest

`pisetu harness-manifest` prints how this version of pisetu installs, configures, and launches each agent above, so other tools can copy the setup exactly instead of re-implementing it.

```bash
pisetu harness-manifest --json   # full manifest
pisetu harness-manifest          # summary table in a terminal, JSON when piped
```

The manifest is built when the command runs, from the agent files pisetu ships (`bin/runbook/<id>/agent.json`). Those files are what the launcher itself executes: launch and headless argv, flags, input defaults, env, and Codex `-c` overrides come from them, so the manifest describes what runs on macOS and Linux. Windows builds its own Codex catalog and `-c` list. The command adds `cli_version` from `package.json`.

| Field | Meaning |
| --- | --- |
| `schema_version` | Raised when a field is renamed, removed, or changes meaning. New fields do not raise it. |
| `cli_version` | The installed `pi-setu-cli` version. |
| `tokens` | Placeholders used in values (listed below). |
| `runbook_env` | What pisetu passes to every launch: `order` of the layers, `inherited` sources (profile values, then `process.env`), `fixed` values set last, `runbook_scripts` extras, and `per_harness` extras (Claude's model picker and `PISETU_CLAUDE_SETTINGS`). |
| `harnesses.<id>` | One entry per agent. |

Each `harnesses.<id>` entry has:

| Field | Meaning |
| --- | --- |
| `install` | `method`, `package` or `repository`, `version` or `channel`, `minimum_version`, release `targets`, the per-OS `commands`, and `url`, the vendor's official install page. pisetu shows `commands` and `url` and never runs them. |
| `prerequisites` | Commands the runbook needs, such as `jq`, with what needs them and whether they are required. `a\|b` means either one. |
| `binary` | Executable name, or `null` for IDE integrations. |
| `launch` | `argv` template, `headless_argv` for `pisetu <agent> headless` (absent when unsupported), `headless_stdin` when the prompt is passed on stdin instead, `headless_platforms` (`darwin`, `linux`, `win32`) where it works, `resume` and `handoff` argv for `pisetu sessions`, Codex's `config_flag`, and whether a launch also writes persistent files. |
| `inputs` | Profile or environment variables pisetu reads for the agent, with `default`, `flag`, `aliases`, and profile metadata. `export: true` inputs are also passed to the agent and listed in `env`. |
| `env` | Variables the agent receives: `value`, what it is (`description`), and the `override` variables that win when set. |
| `config` | Files, directories, `-c` overrides (with `condition`), flags, and JSON-in-env. |
| `capabilities.compaction` | `default`, plus `on`, `off`, and `threshold`, each with the exact knob and whether pisetu sets it (`set_by_pisetu`). |
| `capabilities.mcp` | Whether pisetu configures MCP, and which transports. |
| `capabilities.headers` | Headers sent and on which requests. |
| `capabilities.hooks` | Hook events installed, what each posts, and where. |

A compaction knob has `kind`, `name`, `value`, and `override`. When `kind` is `config-field` or `model-catalog-field`, `config` names the `config` entry (its `path` or `name`) that holds it. `threshold.semantics` says what the number means: `window` is the context size the agent compacts against (Claude Code, OpenCode, Pi, DeepSeek Harness, Copilot); `trigger` is the token count that starts compaction (Codex).

Enumerated values:

| Field | Values |
| --- | --- |
| `install.method` | `npm`, `user`, `null` |
| `compaction.default` | `on`, `unknown` |
| knob `kind` | `env`, `cli-config`, `config-field`, `model-catalog-field`, `null` |
| `threshold.semantics` | `window`, `trigger` |
| `config[].kind` | `file`, `dir`, `cli-flag`, `cli-config`, `env-json` |
| `config[].lifetime` | `launch` (removed or not written to disk), `persistent`, `legacy` (left by older setups) |

Placeholders:

| Token | Meaning |
| --- | --- |
| `{baseUrl}`, `{baseUrlV1}` | Gateway origin, and the origin followed by `/v1` |
| `{apiKey}`, `{model}` | The agent's API key (its own key input, else `API_KEY`) and the launch model |
| `${NAME}` | The value of env var `NAME` at launch; left in place only where it has no default |
| `{catalog}`, `{catalog[N]}` | All live catalog models (newline-separated), or the one at index N (clamped to the last) |
| `{args}`, `{config}` | Passed-through arguments, and Codex's `-c` overrides |
| `{prompt}` | The task given to `pisetu <agent> headless` |
| `{sessionId}`, `{sessionFile}` | A local session's ID or file, for `launch.resume` |
| `{tempFile}`, `{tmp}` | A temporary file the runbook writes (its `config` entry says whether it is removed), the system temp directory |
| `{opencodeConfig}`, `{claudeSettings}` | Documents shown in the matching `config` entries |
| `{target}` | A release target triple from `install.targets` or `install.windows_targets` |
| `{binDir}`, `{PATH}`, `<install dirs>` | Parts of the `PATH` pisetu builds |
| `<agent key>` | The agent-specific API key input, such as `CODEX_API_KEY` |
| `<id>`, `models[]` | Any catalog model ID, and every element of a models array |
| `<runbook>` | The installed `bin/runbook` directory |
| `<VS Code user dir>` | The VS Code user settings directory |

`verified: false` means pisetu does not set the value, or cannot prove its effect; a `note` says which. Entries describing files a runbook writes (the Codex catalog, Pi's `models.json`, the DeepSeek overlay, Copilot's provider, hooks) are descriptions of that script; values they take from inputs are filled in from the input defaults.

## Long screenshot sessions

Coding agents resend every screenshot on every turn, so a long computer-use or screenshot session grows until the gateway refuses it. The gateway answers a request body over 48 MiB with HTTP 413 `request_too_large`. It does not trim screenshots and does not add text around them, so the client owns both. For vision models, pisetu applies one rule in Pi and OpenCode before a request leaves the machine:

- Put the text `image` before every screenshot, on every request that has a screenshot.
- Keep the newest screenshots, up to 30 and about 25 MiB in total.
- Remove each older screenshot and leave its `image` text.
- Remove at most one more screenshot per request than the request before it.

Pi Setu Cache reuses the conversation across one removed span per request. The `image` text is already in place, so removing a screenshot removes only the screenshot's own tokens, and each turn only reads what is new. A turn that adds several screenshots still removes only one. A session that adds screenshots faster than one per request therefore keeps more than 30 screenshots or 25 MiB until the window catches up. Only a request that would pass 30 MiB drops straight back under 25 MiB and 30 screenshots. That request loses its cache hit instead of failing.

pisetu does not trim screenshots for Claude Code, Codex, Copilot, or DeepSeek Harness. A long screenshot session in one of them can reach the 48 MiB limit unless the agent compacts its own history first.

| Agent | How pisetu applies it |
| --- | --- |
| OpenCode | A plugin loaded from the launch config (`bin/runbook/opencode/plugin/server.ts`) that rewrites each request body before upload. |
| Pi | An extension installed with the provider (`bin/runbook/image-window/index.ts`, on `before_provider_request`). |

The rule is in `bin/runbook/image-window/window.js`. `PISETU_IMAGE_WINDOW_SOFT_MIB` and `PISETU_IMAGE_WINDOW_HARD_MIB` change the two limits (defaults 25 and 30). Text-only models are left alone, and a request the integrations do not recognize is sent unchanged.

### Size-based compaction in OpenCode

Pi Setu compresses context on the server, so the token counts OpenCode sees stay low and its own auto compaction rarely starts. The OpenCode plugin therefore also watches request size. When a main-session request to a Pi Setu model is larger than 32 MiB after the image window, the plugin asks OpenCode to compact the session. OpenCode runs the compaction after the current step. The compaction request itself never counts, so a compaction never starts another one.

`PISETU_COMPACT_AT_MIB` changes the threshold (default 32). The compaction request carries the full history, so it is larger than the request that started it. Keep the threshold well under the gateway limit. If the compaction request is refused with a 413, OpenCode retries the compaction with a text-only summary. The rule is in `bin/runbook/opencode/size-compaction.js`.

### Compressed uploads in OpenCode

The OpenCode plugin compresses each request body larger than 16 KiB before upload, and sets `Content-Encoding` to match. It uses zstd when OpenCode's runtime has it, and gzip otherwise. Code-heavy conversations shrink to about a quarter of their size. Smaller requests, such as session titles, are sent uncompressed. Size-based compaction still uses the uncompressed size, because the gateway's 48 MiB limit applies to the decompressed body.

A gateway that cannot read the compressed body answers 400 or 415. The plugin then sends the same request again uncompressed, so the turn still completes. If that uncompressed request succeeds, every later request in that OpenCode process is sent uncompressed. Once the gateway has accepted a compressed request, the plugin resends only on 415: a later 400 is about the request itself, such as a context-length error, and OpenCode gets it without a second upload.

`PISETU_COMPRESS_REQUESTS` in the environment of `pisetu opencode` controls compression:

| Value | Effect |
| --- | --- |
| Unset, or any value not listed below | zstd, or gzip when zstd is not available (default) |
| `0`, `off`, `false`, `no`, `none`, `identity`, `disable`, or `disabled` | Send every request uncompressed |
| `gzip` | gzip only |
| `zstd` | zstd, or gzip when zstd is not available |

The rule is in `bin/runbook/opencode/request-compression.js`.

## Sessions and cross-harness handoff

Run `pisetu` and choose **Coding sessions**, or list the same local catalog from
the shell:

```bash
pisetu sessions
pisetu sessions resume claude:SESSION_ID
pisetu sessions resume claude:SESSION_ID --harness codex
pisetu sessions resume codex:SESSION_ID --harness opencode
```

The catalog discovers recent sessions written locally by Claude Code, Codex,
OpenCode, and Pi. It shows each session's originating
harness, title, last activity, project directory, and model when the harness
records one. Selecting the original harness uses its native resume mechanism.

Selecting Claude Code, Codex, OpenCode, or Pi as a different destination starts
a new session in the original project directory with a portable handoff. The
handoff is limited to the newest 24 user/assistant text messages and 24,000
characters. Tool payloads, tool results, system prompts, and hidden reasoning
are not copied. Source transcripts remain owned by their original harness and
are never rewritten.

GitHub Copilot sessions are not listed because its IDE-owned
conversation store does not expose a stable local resume interface. A session
whose local transcript is missing remains available for native resume but does
not offer cross-harness destinations.

pisetu never installs OpenCode, Claude Code, Codex, DeepSeek Harness, or Pi. If
one is missing, pisetu prints its install command and official install page, then
exits with status 127, in interactive and headless runs alike. Pi refreshes its Pi Setu provider on every
`pisetu pi` launch while preserving all other providers in `models.json`; its
executable must already be installed.

`pisetu codex` disables Codex apps and plugin tools for that launch by default so
requests remain below the gateway's 128-tool limit. Core coding tools remain
available. Use `pisetu codex --external-tools` to opt back in when targeting a
gateway with a larger tool limit. It also defaults reasoning effort to `max`,
which is the highest effort accepted by the Pi Setu models; override it
with `pisetu codex --reasoning-effort high` when desired.

Persistent writes are merge/unmerge only. They never replace a user's
`config.toml`, `opencode.json`, `models.json`, `hooks.json`, or VS Code
provider list. Remove Pi Setu files with the matching uninstall command:

```bash
pisetu copilot uninstall
pisetu pi uninstall
pisetu codex uninstall
pisetu claude uninstall
pisetu opencode uninstall
```

`pisetu claude uninstall` and `pisetu opencode uninstall` only clean leftover files
from older overwrite-style setup. `pisetu claude` writes nothing persistent: it
passes routing, credentials and the model picker through the launch env and
`--settings`, and sessions use your own Claude config (~/.claude, or your
CLAUDE_CONFIG_DIR). Launch those agents with `pisetu claude` / `pisetu opencode`;
they do not need install.

Inspect a persistent integration with `pisetu <agent> status`. A one-off
`--api-key` passed to install takes precedence for that command but is not
saved to the selected profile.

Copilot requires entering the custom endpoint key once through VS Code's
Manage Language Models UI. The install scripts print the relevant next steps.
Its Custom Endpoint provider uses the Messages API at `/v1/messages` by
default; rerun `pisetu copilot install` to migrate an older Chat Completions entry.

The runbook scripts require Bash. Copilot and Pi setup also require `jq`, and
the Copilot hook also requires `curl`.

### Removing hooks from older versions

Older versions also installed compaction reporting: Codex `PreCompact` and
`PostCompact` hooks in `~/.codex/hooks.json`, a Copilot `PreCompact` hook, and
a Pi compaction extension, each with its own env file. pisetu no longer installs
them. `pisetu codex install`, `pisetu codex uninstall`, and every `pisetu codex`
launch strip only the Pi Setu entries from `hooks.json` and delete the
hook script, its env file, and its log directory. `pisetu copilot install`
rewrites the Copilot hooks file without `PreCompact` and deletes
`~/.copilot/pisetu-compact-pending`. `pisetu pi install`, which every
`pisetu pi` launch runs, deletes `pisetu-compaction.ts` and
`pisetu.env`. The Windows setup does the same with its own files.

`pisetu dsh` defaults to the DeepSeek Harness Web UI. It injects an ephemeral
Cordis overlay containing the active gateway URL, selected model, token limits,
client header, and every model from the live catalog (`/v1/models/available`
when a profile key is present, otherwise public `/v1/models`); the API key remains in
the process environment and is never written into the overlay. The temporary
file is removed when Harness exits, and existing `$DSH_HOME` settings are not
rewritten. Run a one-shot task with `pisetu dsh headless "PROMPT"`.

## Runbook profiles

`pisetu login` automatically creates:

```text
~/.pisetu/profiles/default.env
```

The file is mode `600` and contains the shared gateway URL, API key, model,
optional per-agent key overrides, and all Claude/Codex/OpenCode/Pi/Copilot/
DeepSeek Harness context and output settings used by the packaged runbook scripts.

```bash
pisetu config                         # list every profile and its file path
pisetu -p staging config create      # create a profile with default settings
pisetu -p staging config              # print that path and env file
pisetu -p staging config --model pisetu/glm-5.3-marathon
pisetu -p staging config --model UNSET
pisetu -p staging config --subagent-model pisetu/deepseek-v4-flash-marathon
pisetu -p staging config --subagent-model UNSET
pisetu config --gateway-url https://gateway.example
pisetu config path
pisetu config edit                    # open the selected profile in $VISUAL, $EDITOR, vim, or nano
pisetu -p staging config edit vim
pisetu config edit nano
```

`pisetu config` lists each profile next to its `.env` path. `pisetu -p NAME config`
prints that path, then the file (API keys and other secrets redacted). Extra
`KEY=value` lines in the file are passed through to launches and override
Pi Setu-injected defaults; resolved login identity (`GATEWAY_URL`,
`API_KEY`, `MODEL`) still comes from login, `--model`, and the matching flags.
In scripts and CI, keep using `pisetu config --gateway-url`, `--api-key`,
`--model`, and `--subagent-model`.

Use `UNSET` to clear the profile default so launches use the first model in
the live catalog (gateway priority order).

The subagent setting controls `CLAUDE_CODE_SUBAGENT_MODEL` for Claude Code.
Use `UNSET` to clear the override so subagents automatically follow the
profile's default model.

Each agent section can hold its own API key. An agent-specific key takes
precedence over the shared profile key and can be used on its own, so profiles
do not need an `API_KEY` when every configured agent has an explicit key.

Named profiles work like AWS CLI profiles:

```bash
pisetu -p staging config \
  --gateway-url https://staging.example \
  --api-key sk-staging-... \
  --model pisetu/glm-5.3-marathon

pisetu -p staging claude
pisetu -p staging copilot install
```

You can also select one with `PISETU_PROFILE=staging`. Explicit shell variables
such as `PISETU_API_KEY`, `PISETU_BASE_URL`,
`PISETU_MODEL`, and agent-specific tuning variables override profile
values. A command-line `--model` override has the highest model precedence.

## Models and endpoint overrides

List the available models with `pisetu models`. When the selected profile has an
API key, the command fetches the key-scoped `/v1/models/available` catalog. If
that request fails, it falls back to the public `/v1/models` fleet list, then
to the models packaged with the CLI:

```text
pisetu/deepseek-v4.1-flash-1214-marathon (default)
pisetu/deepseek-v4.1-flash-1017
pisetu/glm-5.3-marathon
pisetu/glm-5.2
pisetu/tim-qwen3.6-27b
pisetu/deepseek-v4-flash-marathon
pisetu/deepseek-v4.1-flash-marathon
```

Select a model per run, save it in the current profile, or override it through
the environment:

```bash
pisetu codex --model pisetu/glm-5.3-marathon
pisetu config --model pisetu/deepseek-v4-flash-marathon
pisetu config --subagent-model pisetu/tim-qwen3.6-27b
export PISETU_MODEL=pisetu/glm-5.3-marathon
```

Every launch and install fetches the same live catalog without caching. Codex,
OpenCode, Pi, Copilot, and DeepSeek Harness receive the complete model
list. The selected profile model is listed first only while the gateway still
advertises it.
OpenCode rebuilds its isolated runtime provider on every `pisetu opencode` launch,
so models left in older OpenCode configuration files do not leak into the list.
If a saved profile default is UNSET or has been removed, launches use the first
live model; an explicit `--model` or `PISETU_MODEL` override is always
preserved.
Claude Code exposes four native Opus/Sonnet/Haiku/Fable picker slots plus one
custom model option. The CLI remaps those aliases to the live catalog, then
replaces the built-in `/model` lineup (`modelPicker.replaceBuiltInOptions`) and
allowlists only those models (`availableModels`) so Anthropic Fable and
ungranted slugs do not appear. Any other model can still be selected with
`pisetu claude --model MODEL`.

The default gateway is `https://api.inference.paytm.com`. Profiles containing
the former exact default (`https://api.inference.paytm.com`) migrate automatically;
custom gateway URLs are preserved. Override the active gateway with
`PISETU_BASE_URL`:

```bash
PISETU_BASE_URL=http://localhost:9999 pisetu claude
```

Agent-specific runbook tuning variables are also honored, including
`CLAUDE_CODE_AUTO_COMPACT_WINDOW`, `CODEX_CONTEXT_WINDOW`,
`OPENCODE_CONTEXT_LIMIT`, `PI_CONTEXT_WINDOW`, and the corresponding output or
max-context settings. Extra `KEY=value` lines in the profile env file are
passed through the same way and override Pi Setu-injected defaults.

## Authentication

`pisetu login` opens a browser to a one-time login link, waits for you to sign in, and saves the API key to the selected runbook profile with mode `600`. For the default profile it also maintains `~/.pisetu/config.json`. The same flow works on a laptop, over SSH, and inside a VM: the browser does not need to be on the machine running the CLI.

If a window does not open, open the login URL printed in the terminal. That URL includes your code. You can also open the printed `/cli/device` link and type the code. To skip the browser, copy an API key from the dashboard and run `pisetu update-key`.

```bash
pisetu login
pisetu update-key sk-new-key-...
pisetu update-url https://api.inference.paytm.com
pisetu update-platform-url https://console.inference.paytm.com
pisetu usage
pisetu usage --json
pisetu whoami
pisetu logout
```

`pisetu update-key <api-key>` replaces the shared key in the selected profile.
For `default`, it also synchronizes `~/.pisetu/config.json`:

```bash
pisetu update-key sk-new-default-key-...
pisetu --profile staging update-key sk-new-staging-key-...
```

Because command arguments may be retained in shell history, `pisetu login` is
preferred when obtaining a new key interactively. If `PISETU_API_KEY` is
set, it continues to override the updated saved key.

`pisetu update-url <gateway-url>` validates the URL and automatically updates
`GATEWAY_URL` in the default profile. No `--profile` option or separate config
command is needed:

```bash
pisetu update-url https://api.inference.paytm.com
```

If `PISETU_PROFILE` already selects a named profile, that active profile is
updated automatically as well.

`PISETU_BASE_URL` continues to take precedence when set. A configured
`CLAUDE_GATEWAY_URL` remains a Claude-specific override.

`pisetu update-platform-url <platform-url>` validates the URL and saves
`PLATFORM_URL` in the active profile. Login, `whoami`, and `usage` call this
host. Production defaults to `https://console.inference.paytm.com`:

```bash
pisetu update-platform-url https://console.inference.paytm.com
pisetu config --platform-url http://localhost:3000
```

`PISETU_URL` overrides the saved profile value for local development.

`pisetu usage` fetches billing mode, daily token allowance, credit balance,
overage, and per-model consumption from `GET /api/v1/usage` on the resolved
platform host. Pass `--json` for machine-readable output.

`PISETU_API_KEY` takes precedence over profile and saved config keys,
which is useful for CI and temporary sessions. `pisetu logout` clears the
selected profile's shared key while preserving its non-secret runbook settings;
logging out of `default` also clears the backwards-compatible saved key.

Existing credentials and profiles under `~/.pisetu-legacy` are copied into
`~/.pisetu` automatically on first use. The legacy files are left in
place so migration is recoverable.

Set `PISETU_CONFIG_DIR` to keep the saved key and profiles in another directory
instead of `~/.pisetu`. Legacy `~/.pisetu-legacy` files are not migrated when it
is set.

`pisetu feedback` sends a message to the Pi Setu support team from the
terminal, using the active profile's API key. Pass `-s`/`--subject`,
`-m`/`--message`, and `--image <path>` (JPEG or PNG, repeatable), or run it
without `--message` in a terminal to be prompted:

```bash
pisetu feedback -s "Bug" -m "Playground won't load"
```

## Contributing

Setup, commit message rules, and local checks are in [CONTRIBUTING.md](CONTRIBUTING.md). `npm install` installs the commit-message hook. Version bumps and release notes come from the release automation when its release pull request merges to `main`.
