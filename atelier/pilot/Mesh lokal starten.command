#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
unset NODE_PATH
umask 077

case "${1:-}" in
  "") mode=--open ;;
  --no-open) mode=--no-open ;;
  *) echo 'Aufruf: Mesh lokal starten.command [--no-open]' >&2; exit 2 ;;
esac
if [[ -n "${PILOT_DB:-}${PILOT_ORIGIN:-}${PILOT_QWEN_SOCKET:-}" ]]; then
  echo 'Bitte ein Terminal ohne PILOT_DB, PILOT_ORIGIN und PILOT_QWEN_SOCKET verwenden.' >&2
  exit 1
fi
if ! command -v npm >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 20 ? 0 : 1)' 2>/dev/null; then
  echo 'Bitte Node.js ab Version 20 mit npm installieren und erneut starten.' >&2
  exit 1
fi
if ! python3 -c 'import sys; sys.exit(sys.version_info < (3, 9))' 2>/dev/null; then
  echo 'Bitte Python ab Version 3.9 installieren und erneut starten.' >&2
  exit 1
fi

echo 'Mesh · Lokale Probe mit drei Personen und einem Team'
if [[ -x .venv/bin/python ]]; then
  export PATH="$PWD/.venv/bin:$PATH"
fi
if ! python3 -B -c 'from importlib.metadata import version; import flask; assert version("flask").startswith("3.1.")' 2>/dev/null; then
  if [[ ! -x .venv/bin/python ]]; then
    python3 -m venv .venv
    export PATH="$PWD/.venv/bin:$PATH"
  fi
  .venv/bin/python -m pip install --disable-pip-version-check "$(grep '^Flask==' requirements.txt)"
fi
if [[ ! -x node_modules/.bin/esbuild ]] || ! cmp -s package-lock.json node_modules/.mesh-lock; then
  npm ci --prefer-offline --ignore-scripts --no-audit --no-fund
  cp package-lock.json node_modules/.mesh-lock
fi
npm run build
exec python3 -B local_trial.py "$mode"
