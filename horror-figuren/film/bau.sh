#!/bin/bash
# Baut den Film komplett: bash bau.sh <build-ordner> [hawaii|schaffner|kasse]   (vorher: cd ../web && npm i three@0.170.0)
set -e; H=$(cd "$(dirname "$0")" && pwd); B=$1; export FILM=${2:-hawaii}; TON=ton; ZIEL=einmal-hawaii; LIM="alimiter=limit=0.76:attack=4:release=80:level=false"; AB=192k; [ $FILM = hawaii ] || { TON=ton-$FILM; ZIEL=$FILM; LIM="lowpass=f=16500,aresample=192000,alimiter=limit=0.62:attack=4:release=80:level=false"; AB=320k; }; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
python3 $H/plan.py $B $FILM; python3 $H/laute.py $B; python3 $H/lippenpruefe.py $B   # jeden Laut in der Stimme messen (vorher einmal laute-einrichten.sh)
N=$(python3 -c "import json;p=json.load(open('$B/plan.json'));print(int(p['dauer']*p['fps']))"); Q=$((N/4+1))
for k in 0 1 2 3; do E=$(((k+1)*Q)); node $H/render.js $B $((k*Q)) $((E<N?E:N)) & done; wait
python3 $H/$TON.py $B; K="acompressor=threshold=-18dB:ratio=2:attack=12:release=200"   # fester Pegel statt automatischem Nachregeln, damit leise Stellen leise bleiben
I=$(ffmpeg -hide_banner -i $B/roh.wav -af "$K,ebur128" -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); V=$(python3 -c "print(round(-14.3 - ($I), 2))")
ffmpeg -v error -y -i $B/roh.wav -af "$K,volume=${V}dB,$LIM" -ar 48000 $B/mix.wav
ffmpeg -v error -y -framerate $(python3 -c "import json;print(json.load(open('$B/plan.json'))['fps'])") -i $B/bilder/%05d.jpg -i $B/mix.wav -vf "hqdn3d=1.5:1.5:4:4,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 22 -maxrate 5M -bufsize 10M -c:a aac -b:a $AB -shortest -movflags +faststart $H/../$ZIEL.mp4
