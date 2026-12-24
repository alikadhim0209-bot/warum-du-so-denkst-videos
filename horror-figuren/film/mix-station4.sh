#!/bin/bash
# <build>/roh.wav -> fertige Tonspur (gleiche Kette wie bau.sh): bash mix-station4.sh <build> <ziel.m4a>
set -e; K="acompressor=threshold=-18dB:ratio=2:attack=12:release=200"; I=$(ffmpeg -hide_banner -i $1/roh.wav -af "$K,ebur128" -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); V=$(python3 -c "print(round(-14.3 - ($I), 2))")
ffmpeg -v error -y -i $1/roh.wav -af "$K,volume=${V}dB,lowpass=f=16500,aresample=192000,alimiter=limit=0.62:attack=4:release=80:level=false" -ar 48000 $1/mix.wav; ffmpeg -v error -y -i $1/mix.wav -c:a aac -b:a 192k $2
ffmpeg -hide_banner -i $2 -af ebur128=peak=true -f null - 2>&1 | grep -A20 Summary | grep 'I:\|LRA:\|Peak:'
