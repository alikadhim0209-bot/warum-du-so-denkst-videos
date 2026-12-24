#!/bin/bash
# bash film/mama-stueck.sh <build> <k 0..3>: rechnet Viertel k des Mama-Films (3 Prozesse, mehr sprengen den Speicher, setzt nach Abbruch fort) und baut stueck-k.mp4 ohne Ton
cd "$(dirname "$0")/.."; B=$1; K=$2; export FILM=mama NODE_PATH=$(npm root -g); mkdir -p $B/bilder; cp film/mama-bau-plan.json $B/plan.json
A=$((K*3344)); Z=$((A+3344)); for r in 1 2 3; do for j in 0 1 2; do node film/render.js $B $((A+j*3344/3)) $((A+(j+1)*3344/3)) & done; wait; done
ls $B/bilder | awk -v a=$A -v z=$Z '{n=$1+0; if(n>=a&&n<z)c++} END{print c" von "z-a" Bildern"}'
ffmpeg -v error -y -framerate 24 -start_number $A -i $B/bilder/%05d.jpg -frames:v 3344 -c:v libx264 -preset medium -crf 18 -maxrate 5M -bufsize 8M -pix_fmt yuv420p $B/stueck-$K.mp4; ls -la $B/stueck-$K.mp4
