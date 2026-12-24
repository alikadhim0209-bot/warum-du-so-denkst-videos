#!/bin/bash
# Rendert ein Drittel von "Klassentreffen" als Video ohne Ton: bash teil-klassentreffen.sh <1|2|3> <build-ordner>
# Vorher einmal: cd ../web && npm i --no-save three@0.170.0. Ein Neustart macht dort weiter, wo abgebrochen wurde (fertige Bilder bleiben liegen).
set -e; H=$(cd "$(dirname "$0")" && pwd); T=$1; B=$2; export FILM=klassentreffen WARTE=120000 NODE_PATH=${NODE_PATH:-$(npm root -g)}; mkdir -p $B/bilder; cp $H/klassentreffen-plan.json $B/plan.json
N=$(python3 -c "import json;p=json.load(open('$B/plan.json'));print(int(p['dauer']*p['fps']))"); A=$(( (T-1)*N/3 )); E=$(( T*N/3 )); Q=$(( (E-A+3)/4 ))
for k in 0 1 2 3; do X=$((A+k*Q)); Y=$((X+Q)); node $H/render.js $B $X $((Y<E?Y:E)) > $B/lauf$k.txt 2>&1 & done; wait
F=$(for ((i=A;i<E;i++)); do [ -s $B/bilder/$(printf %05d $i).jpg ] || echo $i; done | wc -l); [ $F = 0 ] || { echo "Es fehlen $F Bilder, bitte noch einmal starten"; tail -n 3 $B/lauf*.txt; exit 1; }
ffmpeg -v error -y -framerate 24 -start_number $A -i $B/bilder/%05d.jpg -frames:v $((E-A)) -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 17 -maxrate 3600k -bufsize 7200k $H/../klassentreffen-teil$T.mp4
ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $H/../klassentreffen-teil$T.mp4; echo "Bilder $A bis $((E-1)) fertig"; ls -la $H/../klassentreffen-teil$T.mp4
