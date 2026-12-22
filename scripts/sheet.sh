#!/usr/bin/env bash
# Contact sheet: scripts/sheet.sh <composition> <sheet.jpg> <samples> <scale3d> <width> <frame,frame,...>
set -euo pipefail
comp=$1 out=$2 samples=$3 scale=$4 w=$5 frames=$6; dir=$(mktemp -d)/f; mkdir -p "$dir"
npx remotion render "$comp" "$dir" --frames="$frames" --image-format=jpeg --concurrency="${CONC:-2}" --log=error --props="{\"samples\":$samples,\"scale3d\":$scale}"
n=$(ls "$dir" | wc -l); cols=${COLS:-6}; rows=$(( (n + cols - 1) / cols ))
i=0; for f in $(ls "$dir"/*.jpeg | sort -V); do mv "$f" "$dir/s$(printf %03d $i).jpeg"; i=$((i+1)); done
mkdir -p "$(dirname "$out")"
ffmpeg -v error -y -i "$dir/s%03d.jpeg" -vf "scale=$w:-2,tile=${cols}x${rows}:padding=6" -frames:v 1 "$out"; rm -rf "$dir"
