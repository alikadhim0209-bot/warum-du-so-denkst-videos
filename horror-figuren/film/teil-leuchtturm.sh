#!/bin/bash
# Rendert ein Drittel von "Das Logbuch" (13.804 Bilder) und macht daraus ein Stueck Film ohne Ton.
# Aufruf: bash film/teil-leuchtturm.sh <1|2|3> <Arbeitsordner>   Fortsetzbar: fertige Bilder bleiben liegen, einfach noch einmal starten.
set -e; cd "$(dirname "$0")"; export FILM=leuchtturm NODE_PATH=$(npm root -g); T=$1; B=$2; G=(0 4601 9202 13804); A=${G[T-1]}; E=${G[T]}
mkdir -p "$B/bilder"; cp leuchtturm-plan.json "$B/plan.json"; P=()
for k in 0 1 2 3; do a=$((A + (E-A)*k/4)); e=$((A + (E-A)*(k+1)/4)); node render.js "$B" $a $e > "$B/log$k.txt" 2>&1 & P+=($!); done
for p in "${P[@]}"; do wait $p; done
n=0; for ((i=A;i<E;i++)); do [ -s "$B/bilder/$(printf %05d $i).jpg" ] || { echo "fehlt $i"; n=$((n+1)); }; done; [ $n = 0 ]
ffmpeg -y -loglevel error -framerate 24 -start_number $A -i "$B/bilder/%05d.jpg" -frames:v $((E-A)) -c:v libx264 -preset slow -crf 18 -maxrate 3600k -bufsize 7200k -pix_fmt yuv420p -g 48 "$B/leuchtturm-teil$T.mp4"
ls -la "$B/leuchtturm-teil$T.mp4"
