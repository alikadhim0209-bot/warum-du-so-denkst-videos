#!/bin/bash
# bash film/mama-ton.sh <build>: Ton des Mama-Films -> <build>/ton.m4a (braucht <build>/spur_*.wav aus film/plan-mama.py und die private Klangsammlung, KLAENGE=ordner:ordner). Tondateien nicht ins oeffentliche Repo legen
set -e; cd "$(dirname "$0")/.."; B=$1; [ "$NUR_MIX" ] || python3 film/ton-mama.py $B
D=$(python3 -c "import json;print(json.load(open('$B/plan.json'))['dauer'])")
python3 film/schreckton.py misch $B/roh.wav $B/schreck.wav $B/mix.wav
ffmpeg -v error -y -i $B/mix.wav -t $D -af afade=t=out:st=$(python3 -c "print($D-.4)"):d=0.4 -c:a aac -b:a 320k -movflags +faststart $B/ton.m4a
python3 film/schreckton.py pruefe $B/ton.m4a $(python3 -c "import json;print(*json.load(open('$B/schreck.json')))")
