#!/usr/bin/env bash
# Renders one tale with real motion blur: five pictures are drawn for each finished one and four of them are blended. tale.sh <name> [cores]
source "$(dirname "$0")/env.sh"; set -e; O="$X/$1"
npx remotion render video/index.ts tale-blur "$O-150.mp4" --props="data/work/$1/props.json" --image-format=jpeg --jpeg-quality=95 --crf=10 --x264-preset=ultrafast --muted --concurrency=${2:-4} > "$O.log" 2>&1 || { tail -8 "$O.log"; exit 1; }
ffmpeg -v error -y -i "$O-150.mp4" -i "public/audio/$1.wav" -filter_complex "[0:v]tmix=frames=5:weights='0 1 1 1 1',select='eq(mod(n\,5)\,4)',setpts=N/30/TB,format=yuv420p[v]" -map "[v]" -map 1:a -r 30 -c:v libx264 -crf 17 -preset slow -c:a aac -b:a 192k -shortest -movflags +faststart "$O.mp4"
echo "READY $1 $(stat -c %s "$O.mp4") bytes"
rm -f "$O-150.mp4"
