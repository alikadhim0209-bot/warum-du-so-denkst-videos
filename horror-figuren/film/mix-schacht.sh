#!/bin/bash
# Mischung fuer den Schacht: Stimme und Umgebung wie in bau.sh, das Essen im Schwarz (essen.wav) laeuft getrennt und deutlich lauter dazu. Spitze am Ende hoechstens -1 dB.
set -e; H=$(cd "$(dirname "$0")" && pwd); B=$1; K="acompressor=threshold=-18dB:ratio=2:attack=12:release=200"
I=$(ffmpeg -hide_banner -i $B/roh.wav -af "$K,ebur128" -f null - 2>&1 | grep "I:" | tail -1 | awk '{print $2}'); V=$(python3 -c "print(round(-15.3 - ($I), 2))")
ffmpeg -v error -y -i $B/roh.wav -i $B/essen.wav -filter_complex "[0]$K,volume=${V}dB,lowpass=f=16500,aresample=192000,alimiter=limit=0.55:attack=4:release=80:level=false[a];[1]lowpass=f=16500,aresample=192000,alimiter=limit=0.80:attack=2:release=60:level=false[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.80:attack=2:release=60:level=false" -ar 48000 $B/mix.wav
[ "$2" = nurton ] || ffmpeg -v error -y -framerate 24 -i $B/bilder/%05d.jpg -i $B/mix.wav -vf "hqdn3d=1.5:1.5:4:4,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 22 -maxrate 5M -bufsize 10M -c:a aac -b:a 320k -shortest -movflags +faststart $H/../schacht.mp4
