#!/usr/bin/env bash
# Sends files to the live board: bash board/send.sh <pass> [board.json ...]. The pass lasts ten minutes, see board/README.md.
set -euo pipefail
cd "$(dirname "$0")"; pass=${1:?A pass is needed}; shift; [ $# -gt 0 ] || set -- board.json
for f in "$@"; do printf '%s ' "$f"; gzip -9nc "$f" | curl -sS --fail-with-body --retry 3 -X PUT -H "Authorization: Pass $pass" -H 'Content-Type: application/octet-stream' --data-binary @- "https://instagram-board.infinitywebandapps.workers.dev/in/$f"; echo; done
