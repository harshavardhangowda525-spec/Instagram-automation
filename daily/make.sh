#!/usr/bin/env bash
# Speaks and renders one film into out/daily: make.sh <film> [sound]. It finds the film in video/promo or video/explain. Run at most two at once.
source "$(dirname "$0")/env.sh"; n=$1; kind=explain; grep -rqE "^export const $n\b" video/promo/days && kind=promo
node scripts/$kind.ts "$n" ${2:-} && npx remotion render video/index.ts $kind "$X/$n.mp4" --props="data/work/$n/props.json" --concurrency=${TABS:-2} --crf=18 --audio-bitrate=192k ${FAST:-} > "$X/$n.log" 2>&1 || { echo "FAIL $n"; tail -5 "$X/$n.log"; exit 1; }
echo "READY $n $(stat -c %s "$X/$n.mp4") bytes"
