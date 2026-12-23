#!/usr/bin/env bash
# Speaks and renders one film from video/explain/films.ts into out/daily: make.sh <film> [sound]. Run at most two at once.
source "$(dirname "$0")/env.sh"; n=$1
node scripts/explain.ts "$n" ${2:-} && npx remotion render video/index.ts explain "$X/$n.mp4" --props="data/work/$n/props.json" --concurrency=2 --crf=18 --audio-bitrate=192k > "$X/$n.log" 2>&1 || { echo "FAIL $n"; tail -5 "$X/$n.log"; exit 1; }
echo "READY $n $(stat -c %s "$X/$n.mp4") bytes"
