#!/bin/bash
# Mischung fuer den Schacht: Stimme und Umgebung aus roh.wav, die beiden Schreckmomente und das Essen aus schreck.wav, gemischt mit film/schreckton.py
set -e; H=$(cd "$(dirname "$0")" && pwd); B=$1; python3 $H/schreckton.py misch $B/roh.wav $B/schreck.wav $B/mix.wav
[ "$2" = nurton ] || ffmpeg -v error -y -framerate 24 -i $B/bilder/%05d.jpg -i $B/mix.wav -vf "hqdn3d=1.5:1.5:4:4,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 22 -maxrate 5M -bufsize 10M -c:a aac -b:a 320k -shortest -movflags +faststart $H/../schacht.mp4
