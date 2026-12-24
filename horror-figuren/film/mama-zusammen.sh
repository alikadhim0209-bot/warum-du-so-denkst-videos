#!/bin/bash
# bash film/mama-zusammen.sh <s0> <s1> <s2> <s3> <ton.m4a> <ersatzbilder/> <aus.mp4>: vier Stuecke ohne Ton + Ton -> fertiger Film unter 95 MB
# Ersatzbilder %05d.jpg (Filmnummern, ein lueckenloser Bereich) werden ueber die Stuecke gelegt
set -e; E=$6; AUS=$7; T=$(mktemp -d); for i in 1 2 3 4; do echo "file '$(realpath ${!i})'"; done > $T/l.txt
A=$(ls $E | head -1); A=$((10#${A%.jpg})); N=$(ls $E | wc -l)
F="[0:v]setpts=N/24/TB[a];[1:v]setpts=(N+$A)/24/TB,format=yuv420p[b];[a][b]overlay=eof_action=pass:enable='between(n,$A,$((A+N-1)))',format=yuv420p[v]"
for p in 1 2; do ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -framerate 24 -start_number $A -i $E/%05d.jpg -i $5 -filter_complex "$F" -map "[v]" $([ $p = 2 ] && echo "-map 2:a -c:a aac -b:a 160k") -r 24 -frames:v 13376 -c:v libx264 -preset slow -b:v 1165k -maxrate 3M -bufsize 6M -aq-mode 3 -pass $p -passlogfile $T/p -movflags +faststart $([ $p = 1 ] && echo "-an -f null /dev/null" || echo $AUS); done; ls -la $AUS; rm -rf $T
