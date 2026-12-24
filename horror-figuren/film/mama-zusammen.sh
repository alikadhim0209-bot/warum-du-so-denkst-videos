#!/bin/bash
# bash film/mama-zusammen.sh <s0> <s1> <s2> <s3> <ton.m4a> <ersatzbilder/> <aus.mp4>: vier Stuecke ohne Ton + Ton -> fertiger Film unter 95 MB
# Ersatzbilder %05d.jpg (Filmnummern, beliebig viele lueckenlose Bereiche) werden ueber die Stuecke gelegt
set -e; E=$(realpath $6); AUS=$7; T=$(mktemp -d); for i in 1 2 3 4; do echo "file '$(realpath ${!i})'"; done > $T/l.txt
IN=(); TR=""; C=""; k=0; ab=0
while read A Z; do k=$((k+1)); IN+=(-framerate 24 -start_number $A -i $E/%05d.jpg)
  TR="$TR;[g$k]trim=start_frame=$ab:end_frame=$A,setpts=PTS-STARTPTS[t$k];[$k:v]trim=end_frame=$((Z-A+1)),format=yuv420p,setsar=1,setpts=PTS-STARTPTS[b$k]"; C="$C[t$k][b$k]"; ab=$((Z+1))
done < <(ls $E | awk '{n=$1+0; if(NR==1){a=n}else if(n!=p+1){print a,p; a=n} p=n} END{if(NR)print a,p}')
G=""; for q in $(seq $((k+1))); do G="$G[g$q]"; done
F="[0:v]fps=24,format=yuv420p,setsar=1,split=$((k+1))$G$TR;[g$((k+1))]trim=start_frame=$ab,setpts=PTS-STARTPTS[t$((k+1))];$C[t$((k+1))]concat=n=$((2*k+1)):v=1:a=0[v]"
for p in ${PASS:-1 2}; do ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt "${IN[@]}" -i $5 -filter_complex "$F" -map "[v]" $([ $p = 2 ] && echo "-map $((k+1)):a -c:a copy") -r 24 -frames:v ${N:-13376} -c:v libx264 -preset slow -b:v 1140k -maxrate 3M -bufsize 6M -aq-mode 3 -pass $p -passlogfile $T/p -movflags +faststart $([ $p = 1 ] && echo "-an -f null /dev/null" || echo $AUS); done; ls -la $AUS; rm -rf $T
