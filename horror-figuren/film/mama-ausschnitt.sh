#!/bin/bash
# bash film/mama-ausschnitt.sh <build> <aus.mp4> <a-z> <a-z> ...: Filmbilder a bis z (30 je Sekunde) samt Ton aus mix.wav hintereinander, zum Pruefen
set -e; B=$1; AUS=$2; shift 2; IN=(); F=""; C=""; k=0
for q in "$@"; do A=${q%-*}; N=$((${q#*-}-A)); IN+=(-framerate 30 -start_number $A -t $(python3 -c "print($N/30)") -i $B/bilder/%05d.jpg -ss $(python3 -c "print($A/30)") -t $(python3 -c "print($N/30)") -i $B/mix.wav)
  F="$F[$((2*k)):v]trim=end_frame=$N,format=yuv420p,setsar=1,setpts=PTS-STARTPTS[v$k];[$((2*k+1)):a]afade=t=in:d=0.03,afade=t=out:st=$(python3 -c "print($N/30-.08)"):d=0.08[a$k];"; C="$C[v$k][a$k]"; k=$((k+1)); done
ffmpeg -v error -y "${IN[@]}" -filter_complex "$F${C}concat=n=$k:v=1:a=1[v][a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf 19 -c:a aac -b:a 320k -movflags +faststart $AUS; ls -la $AUS
