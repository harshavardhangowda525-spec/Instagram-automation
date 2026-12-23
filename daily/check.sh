#!/usr/bin/env bash
# A separate reviewer scores each finished film, and the listener writes down what is really said: check.sh <film>...
source "$(dirname "$0")/env.sh"
judge() {
  d="$X/j-$1"; rm -rf "$d"; mkdir -p "$d"
  ffmpeg -v error -y -i "$X/$1.mp4" -vf "fps=2,scale=360:-1,tile=6x3" "$d/sheet%d.jpg"
  ffmpeg -v error -y -ss 20 -i "$X/$1.mp4" -frames:v 1 "$d/full.png"
  node -e "const p=JSON.parse(require('fs').readFileSync(process.argv[1]));console.log(p.film.beats.map(b=>b.say).join('\n'))" "data/work/$1/props.json" > "$d/script.txt"
  (cd "$d" && claude -p "$(cat ../../../daily/reviewer.txt)" --allowedTools "Read" > verdict.txt 2>&1 < /dev/null || true); echo "## $1"; cat "$d/verdict.txt"
}
for n in "$@"; do ffmpeg -v error -y -i "$X/$n.mp4" -ac 1 "$X/$n.wav"; judge "$n" & done
"$VOICE_PYTHON" daily/hear.py "$T" $(for n in "$@"; do echo "$X/$n.wav"; done) 2>/dev/null & wait
