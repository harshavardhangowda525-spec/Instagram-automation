# Shared by the daily scripts.
cd "$(dirname "${BASH_SOURCE[0]}")/.."; T="${REEL_TOOLS:-$HOME/reel-tools}"; X="$PWD/out/daily"; mkdir -p "$X"
export VOICE_PYTHON="$T/py/bin/python" VOICE_MODELS="$T" REMOTION_GL=swangle VOICE_THREADS="${VOICE_THREADS:-2}"
export REMOTION_BROWSER="$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -1)"
