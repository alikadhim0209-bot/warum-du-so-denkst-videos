#!/bin/bash
# Station vier zusammenfuegen: bash fertig-station4.sh <build>   (Bilder und roh.wav liegen dort; Zielgroesse unter 95 MB, darum zwei Durchgaenge)
set -e; H=$(cd "$(dirname "$0")" && pwd); B=$1; K="acompressor=threshold=-18dB:ratio=2:attack=12:release=200"; LIM="lowpass=f=16500,aresample=192000,alimiter=limit=0.66:attack=4:release=80:level=false"
I=$(ffmpeg -hide_banner -i $B/roh.wav -af "$K,ebur128" -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); V=$(python3 -c "print(round(-14.3 - ($I), 2))")
ffmpeg -v error -y -i $B/roh.wav -af "$K,volume=${V}dB,$LIM" -ar 48000 $B/mix.wav
BILD=(-framerate 24 -i $B/bilder/%05d.jpg); F="hqdn3d=1.5:1.5:4:4,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"; X=(-c:v libx264 -preset medium -b:v 1010k -maxrate 5M -bufsize 10M -colorspace bt709 -color_primaries bt709 -color_trc bt709 -passlogfile $B/zwei)
[ -f $B/stumm.mp4 ] && [ -z "$NEU" ] || { ffmpeg -v error -y "${BILD[@]}" -vf "$F" "${X[@]}" -pass 1 -an -f null /dev/null; ffmpeg -v error -y "${BILD[@]}" -vf "$F" "${X[@]}" -pass 2 -an $B/stumm.mp4; }
ffmpeg -v error -y -i $B/stumm.mp4 -i $B/mix.wav -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart $H/../station4.mp4; ls -la $H/../station4.mp4
