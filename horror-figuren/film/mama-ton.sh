#!/bin/bash
# bash film/mama-ton.sh <build>: Ton des Mama-Films -> <build>/ton.m4a (braucht <build>/spur_*.wav aus film/mama.py und die private Klangsammlung, KLAENGE=ordner:ordner). Tondateien nicht ins oeffentliche Repo legen
set -e; cd "$(dirname "$0")/.."; B=$1; cp film/mama-bau-plan.json $B/plan.json; [ "$NUR_MIX" ] || python3 film/ton-mama.py $B
K="acompressor=threshold=-18dB:ratio=2:attack=12:release=200"; LIM="lowpass=f=16500,aresample=192000,alimiter=limit=0.62:attack=4:release=80:level=false"
I=$(ffmpeg -hide_banner -i $B/roh.wav -af "$K,ebur128" -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); V=$(python3 -c "print(round(-14.3 - ($I), 2))")
ffmpeg -v error -y -i $B/roh.wav -af "$K,volume=${V}dB,$LIM" -ar 48000 $B/mix.wav; ffmpeg -v error -y -i $B/mix.wav -c:a aac -b:a 192k -movflags +faststart $B/ton.m4a
ffmpeg -hide_banner -i $B/ton.m4a -af ebur128=peak=true -f null - 2>&1 | tail -14 | grep -E "I:|LRA:|Peak:"; ffprobe -v error -show_entries format=duration,size -of csv=p=0 $B/ton.m4a
