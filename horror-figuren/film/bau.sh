#!/bin/bash
# Baut "Kasse 1" komplett: bash bau.sh <build-ordner>   (vorher: cd ../web && npm i three@0.170.0)
set -e; H=$(cd "$(dirname "$0")" && pwd); B=$1; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
python3 $H/plan.py $B; N=$(python3 -c "import json;p=json.load(open('$B/plan.json'));print(int(p['dauer']*p['fps']))"); Q=$((N/4+1))
for k in 0 1 2 3; do E=$(((k+1)*Q)); node $H/render.js $B $((k*Q)) $((E<N?E:N)) & done; wait
python3 $H/ton.py $B; ffmpeg -v error -y -i $B/roh.wav -af "acompressor=threshold=-16dB:ratio=1.8:attack=15:release=220,loudnorm=I=-14.5:TP=-1.2:LRA=14" -ar 48000 $B/mix.wav
ffmpeg -v error -y -framerate 24 -i $B/bilder/%05d.jpg -i $B/mix.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset slow -crf 17 -c:a aac -b:a 192k -shortest -movflags +faststart $H/../kasse-1.mp4
