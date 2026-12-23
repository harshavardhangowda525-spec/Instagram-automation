#!/usr/bin/env bash
# Gets what a reel needs on a fresh cloud machine: packages, the voice and the listener. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")/.."; T="${REEL_TOOLS:-$HOME/reel-tools}"; mkdir -p "$T"
[ -d node_modules/remotion ] || npm ci --no-audit --no-fund
[ -x "$T/py/bin/python" ] || python3 -m venv "$T/py"
"$T/py/bin/python" -c 'import sherpa_onnx, soundfile, numpy' 2>/dev/null || "$T/py/bin/pip" -q install sherpa-onnx==2.0.4 soundfile==0.14.0 numpy==2.5.5
R=https://github.com/k2-fsa/sherpa-onnx/releases/download
get() { [ -f "$T/$2/.ok" ] && return; curl -fsSL --retry 3 "$R/$1/$2.tar.bz2" | tar xj -C "$T"; touch "$T/$2/.ok"; }
get tts-models sherpa-onnx-supertonic-3-tts-int8-2026-05-11 & a=$!
get asr-models sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8 & b=$!
wait $a; wait $b
command -v ffmpeg >/dev/null || { echo "ffmpeg is missing"; exit 1; }
echo ready
