#!/bin/bash
# shiratori01: Stuecke -> Rohbild; CINEMATIC NATURAL 2.0; Untertitel v7 (ausgabe/ut_v7.mov, falls da); Ton ton/mix.wav (falls da).
#   FASSUNG=v1 bash code/zusammen.sh   -> fertig/shiratori01_<fassung>.mp4 (+ _handy, _kontakt)
cd "$(dirname "$0")/.."
FS=${FASSUNG:-v1}; PN=shiratori01
mkdir -p fertig
ls ausgabe/stuecke/s_*.mp4 | sort | sed "s/^/file '..\/..\//;s/$/'/" > ausgabe/stuecke/liste.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i ausgabe/stuecke/liste.txt -c copy ausgabe/${PN}_${FS}_roh.mp4
K=$(python -c "import sys;sys.path.insert(0,'C:/Users/Alika/stickman-studio/productions/barber01/voll');import cinematic_natural as c;print(c.kette('2.0'))")
K=${K%,format=yuv420p\[v\]}
EIN=(-i ausgabe/${PN}_${FS}_roh.mp4); FIL="$K,format=yuv420p,scale=1080:1920:flags=lanczos,fps=30[g]"; MAPA=(); NR=1
if [ -f ausgabe/ut_v7.mov ]; then EIN+=(-i ausgabe/ut_v7.mov); FIL="$FIL;[g][1:v]overlay=0:0:format=auto,format=yuv420p[v]"; NR=2; else FIL="$FIL;[g]null[v]"; fi
if [ -f ton/mix.wav ]; then EIN+=(-i ton/mix.wav); MAPA=(-map $NR:a -c:a aac -b:a 192k -shortest); fi
ffmpeg -y -loglevel error "${EIN[@]}" -filter_complex "$FIL" -map "[v]" "${MAPA[@]}" \
  -c:v libx264 -preset slow -b:v 20M -maxrate 28M -bufsize 40M -profile:v high -movflags +faststart fertig/${PN}_${FS}.mp4
ffmpeg -y -loglevel error -i fertig/${PN}_${FS}.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slow -crf 25 -c:a aac -b:a 128k -movflags +faststart fertig/${PN}_${FS}_handy.mp4
ffmpeg -y -loglevel error -i fertig/${PN}_${FS}.mp4 -vf "select='not(mod(n,15))',scale=180:320,tile=12x14" -frames:v 1 fertig/${PN}_${FS}_kontakt.jpg
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,bit_rate,nb_frames -of compact fertig/${PN}_${FS}.mp4
