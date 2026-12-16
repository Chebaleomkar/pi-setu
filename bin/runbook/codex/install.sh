#!/usr/bin/env bash
# ── Pi Setu API Gateway — Codex leftovers ────────────────────────────────
# Codex is launch-only: `pisetu codex` passes the provider and a temporary model
# catalog on the command line and writes nothing to ~/.codex/config.toml.
# Older versions merged compaction hooks into ~/.codex/hooks.json; install and
# uninstall both remove them and keep every other hook.
#
#   pisetu codex install     # remove old Pi Setu hooks
#   pisetu codex status
#   pisetu codex uninstall   # remove old Pi Setu hooks
# ─────────────────────────────────────────────────────────────────────────────

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# shellcheck source=legacy-hooks.sh
source "${SCRIPT_DIR}/legacy-hooks.sh"

COMMAND="install"

usage() {
  cat <<'EOF_USAGE'
Usage:
  pisetu codex install
  pisetu codex status
  pisetu codex uninstall

Codex needs no persistent setup. Launch it with pisetu codex.

install and uninstall remove the compaction hooks that older pisetu versions
merged into ~/.codex/hooks.json, with their hook script and env file. Your own
hooks stay. config.toml is never read or written.
EOF_USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    install|uninstall|status)
      COMMAND="$1"
      shift
      ;;
    --gateway-url|--api-key|--model)
      shift 2
      ;;
    -h|--help|help)
      usage
      exit 0
      ;;
    --)
      shift
      break
      ;;
    *)
      echo "unknown argument: $1 (launch options belong on pisetu codex, not pisetu codex install)" >&2
      usage >&2
      exit 1
      ;;
  esac
done

case "$COMMAND" in
  install|uninstall)
    codex_remove_legacy_hooks verbose
    echo "Codex needs no persistent setup; launch it with pisetu codex."
    ;;
  status)
    echo "scope: user"
    echo "codex dir: $CODEX_DIR"
    if codex_has_legacy_hooks; then
      echo "old Pi Setu hooks: present (remove with pisetu codex uninstall)"
    else
      echo "old Pi Setu hooks: none"
    fi
    if [[ -f "${CODEX_DIR}/config.toml" ]] && grep -q 'model_provider = "pisetu"' "${CODEX_DIR}/config.toml" 2>/dev/null; then
      echo "legacy config.toml: contains a Pi Setu provider (this CLI no longer manages that file)"
    fi
    ;;
esac
