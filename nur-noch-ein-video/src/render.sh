#!/bin/bash
# Rendert den Film in 4 parallelen Teilen und legt den Ton darunter.
# Aufruf: bash render.sh <build-ordner> <ziel.mp4>   (VERT=1 fuer Hochformat)
set -e
B=$1; OUT=$2
SRC=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$B"
if [ "$VERT" = "1" ]; then SIZE=1080x1920; else SIZE=1920x1080; fi
TOTAL=5400; P=4; STEP=$((TOTAL / P))
python3 "$SRC/audio.py" "$B"
for i in $(seq 0 $((P - 1))); do
  a=$((i * STEP)); b=$(((i + 1) * STEP))
  python3 "$SRC/film.py" $a $b | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s $SIZE -r 30 -i - \
    -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p "$B/part$i.mp4" &
done
wait
: > "$B/list.txt"
for i in $(seq 0 $((P - 1))); do echo "file '$B/part$i.mp4'" >> "$B/list.txt"; done
ffmpeg -v error -y -f concat -safe 0 -i "$B/list.txt" -i "$B/audio.wav" -c:v copy -c:a aac -b:a 192k \
  -shortest -movflags +faststart "$OUT"
echo fertig: "$OUT"
