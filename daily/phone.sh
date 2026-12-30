#!/usr/bin/env bash
# Shows a film as a tall phone shows it: the sides cut off, and Instagram's own buttons and caption laid on top. Nothing that matters may touch the red. phone.sh <film>... -> out/daily/phone-<film>.jpg
source "$(dirname "$0")/env.sh"
for f in "$@"; do D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$X/$f.mp4")
ffmpeg -v error -y -i "$X/$f.mp4" -vf "fps=20/$D,crop=864:1920,drawbox=0:0:864:150:red@0.35:fill,drawbox=0:1600:864:320:red@0.35:fill,drawbox=744:1010:120:590:red@0.35:fill,scale=216:-1,tile=10x2" -frames:v 1 "$X/phone-$f.jpg" && echo "$X/phone-$f.jpg"; done
