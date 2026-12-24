#!/bin/bash
# bash film/mama-zusammen.sh <s0> <s1> <s2> <s3> <ton.m4a> <ersatzbilder/> <aus.mp4>: vier Stuecke ohne Ton + Ton -> fertiger Film unter 95 MB
# Ersatzbilder %05d.jpg (Filmnummern, beliebig viele lueckenlose Bereiche) werden ueber die Stuecke gelegt
set -e; E=$(realpath $6); AUS=$7; T=$(mktemp -d); for i in 1 2 3 4; do echo "file '$(realpath ${!i})'"; done > $T/l.txt
IN=(); F="[0:v]setpts=N/24/TB[v0]"; k=0
while read A Z; do k=$((k+1)); IN+=(-framerate 24 -start_number $A -t $(echo "scale=6;($Z-$A+1)/24" | bc) -i $E/%05d.jpg)
  F="$F;[$k:v]format=yuv420p,setpts=(N+$A)/24/TB[b$k];[v$((k-1))][b$k]overlay=eof_action=pass:enable='between(n,$A,$Z)'[v$k]"
done < <(ls $E | awk '{n=$1+0; if(NR==1){a=n}else if(n!=p+1){print a,p; a=n} p=n} END{if(NR)print a,p}')
F="$F;[v$k]format=yuv420p[v]"
for p in 1 2; do ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt "${IN[@]}" -i $5 -filter_complex "$F" -map "[v]" $([ $p = 2 ] && echo "-map $((k+1)):a -c:a copy") -r 24 -frames:v 13376 -c:v libx264 -preset slow -b:v 1140k -maxrate 3M -bufsize 6M -aq-mode 3 -pass $p -passlogfile $T/p -movflags +faststart $([ $p = 1 ] && echo "-an -f null /dev/null" || echo $AUS); done; ls -la $AUS; rm -rf $T
