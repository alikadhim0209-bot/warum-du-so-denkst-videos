#!/bin/bash
# Setzt "Klassentreffen" aus drei Teilen und dem fertigen Ton zusammen: bash zusammen-klassentreffen.sh <ordner mit klassentreffen-teil1..3.mp4> <ton.m4a>
# Der Ton wird unveraendert uebernommen. Zwei Durchgaenge, damit die Datei unter 95 MB bleibt.
set -e; H=$(cd "$(dirname "$0")" && pwd); D=$(cd "$1" && pwd); T=$(realpath "$2"); Z=$H/../klassentreffen.mp4; Y=$(mktemp -d)/fertig.mp4; SOLL=(4581 4582 4582); W=$(mktemp -d)
for i in 1 2 3; do n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $D/klassentreffen-teil$i.mp4); [ "$n" = "${SOLL[$((i-1))]}" ] || { echo "Teil $i hat $n Bilder statt ${SOLL[$((i-1))]}"; exit 1; }; echo "file '$D/klassentreffen-teil$i.mp4'" >> $W/l.txt; done
V="-vf hqdn3d=1.2:1.2:3:3,format=yuv420p -r 24 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:v libx264 -preset slow -b:v 1080k -maxrate 3500k -bufsize 7000k -aq-mode 3 -passlogfile $W/p"
ffmpeg -v error -y -f concat -safe 0 -i $W/l.txt $V -pass 1 -an -f null -
ffmpeg -v error -y -f concat -safe 0 -i $W/l.txt -i "$T" -map 0:v -map 1:a $V -pass 2 -c:a copy -movflags +faststart $Y; mv $Y $Z
rm -r $W; ls -la $Z; ffprobe -v error -count_packets -show_entries stream=codec_type,nb_read_packets,width,height,duration -show_entries format=duration,bit_rate -of default=nw=1 $Z
