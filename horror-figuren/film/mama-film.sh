#!/bin/bash
# bash film/mama-film.sh <bilder/> <ton.m4a> <aus.mp4> <meister.mp4>: alle Einzelbilder + Ton -> Film unter 95 MB (zwei Durchgaenge) und ein Meister in hoher Guete, aus dem die Teile geschnitten werden
set -e; N=$(ls $1 | wc -l); T=$(mktemp -d)
AR=$(ffprobe -v error -show_entries stream=bit_rate -of csv=p=0 $2 | head -1); V=$(python3 -c "print(int(93.0*8*1048576/($N/30)-$AR-12000))"); echo "Bilder $N, Bild $V bit/s, Ton $AR"
E="-framerate 30 -start_number 0 -i $1/%05d.jpg"; F="-vf format=yuv420p,setsar=1 -r 30"
ffmpeg -v error -y $E -i $2 -map 0:v -map 1:a $F -c:v libx264 -preset veryfast -crf 16 -c:a copy -movflags +faststart $4
ffmpeg -v error -y $E $F -c:v libx264 -preset slow -b:v $V -maxrate 4M -bufsize 8M -aq-mode 3 -pass 1 -passlogfile $T/p -an -f null /dev/null
ffmpeg -v error -y $E -i $2 -map 0:v -map 1:a -c:a copy $F -c:v libx264 -preset slow -b:v $V -maxrate 4M -bufsize 8M -aq-mode 3 -pass 2 -passlogfile $T/p -movflags +faststart $3
rm -rf $T; ls -la $3 $4
