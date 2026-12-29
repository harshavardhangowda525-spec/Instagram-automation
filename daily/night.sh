#!/usr/bin/env bash
# Renders "Your shop sleeps" with real motion blur: five pictures are drawn for each finished one and four of them are blended. night.sh [cores]
source "$(dirname "$0")/env.sh"; set -e; O="$X/night"
npx remotion render video/index.ts night-blur "$O-150.mp4" --image-format=jpeg --jpeg-quality=95 --crf=10 --x264-preset=ultrafast --muted --concurrency=${1:-4} > "$O.log" 2>&1 || { tail -8 "$O.log"; exit 1; }
ffmpeg -v error -y -i "$O-150.mp4" -i public/audio/night.wav -filter_complex "[0:v]tmix=frames=5:weights='0 1 1 1 1',select='eq(mod(n\,5)\,4)',setpts=N/30/TB,format=yuv420p[v]" -map "[v]" -map 1:a -r 30 -c:v libx264 -crf 17 -preset slow -c:a aac -b:a 192k -shortest -movflags +faststart "$O.mp4"
echo "READY night $(stat -c %s "$O.mp4") bytes"
