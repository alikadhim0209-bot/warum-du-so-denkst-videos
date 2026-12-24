#!/bin/bash
# Setzt "Das Logbuch" zusammen: bash film/fertig-leuchtturm.sh <Ordner mit leuchtturm-teil1..3.mp4> <build mit roh.wav> -> ../leuchtturm.mp4 (unter 95 MB)
set -e; H=$(cd "$(dirname "$0")" && pwd); T=$1; B=$2; Z=$H/../leuchtturm.mp4
if [ -d "$T/bilder" ]; then [ "$(ls "$T/bilder" | wc -l)" = 13804 ] || { echo "Einzelbilder unvollstaendig"; exit 1; }; EIN=(-framerate 24 -i "$T/bilder/%05d.jpg"); else EIN=(-f concat -safe 0 -i "$B/liste.txt")   # Einzelbilder (nach Nachbesserungen) gehen vor
for i in 1 2 3; do n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 "$T/leuchtturm-teil$i.mp4"); S=(0 4601 4601 4602); [ "$n" = "${S[i]}" ] || { echo "Teil $i hat $n Bilder statt ${S[i]}"; exit 1; }; echo "file '$T/leuchtturm-teil$i.mp4'"; done > "$B/liste.txt" || { cat "$B/liste.txt"; exit 1; }; fi
K="acompressor=threshold=-18dB:ratio=2:attack=12:release=200"; I=$(ffmpeg -hide_banner -i "$B/roh.wav" -af "$K,ebur128" -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); V=$(python3 -c "print(round(-14.8 - ($I), 2))")
ffmpeg -v error -y -i "$B/roh.wav" -af "$K,volume=${V}dB,lowpass=f=16500,aresample=192000,alimiter=limit=0.72:attack=4:release=80:level=false" -ar 48000 "$B/mix.wav"
F="hqdn3d=1.2:1.2:4:4,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"; O="-c:v libx264 -preset medium -b:v 1080k -maxrate 4M -bufsize 8M -colorspace bt709 -color_primaries bt709 -color_trc bt709"
ffmpeg -v error -y "${EIN[@]}" -vf "$F" $O -pass 1 -passlogfile "$B/p" -an -f null /dev/null
ffmpeg -v error -y "${EIN[@]}" -i "$B/mix.wav" -vf "$F" -map 0:v -map 1:a $O -pass 2 -passlogfile "$B/p" -c:a aac -b:a 192k -shortest -movflags +faststart "$Z"
ls -la "$Z"; ffprobe -v error -show_entries format=duration,size "$Z"
