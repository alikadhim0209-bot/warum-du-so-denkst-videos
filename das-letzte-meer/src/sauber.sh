#!/bin/bash
# sauber.sh bilderordner ziel.mp4 – Fassung ohne Text und Ton, knapp unter 95 MB (fuer die spaetere Stimme)
F=$1; Z=$2; N=$(ls $F/*.jpg | wc -l); B=$(python3 -c "print(int(92e6*8/($N/30)/1000))"); P=$(mktemp -d); cd $P
V="-c:v libx264 -preset slow -b:v ${B}k -maxrate 24M -bufsize 36M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=1080:1920:flags=lanczos:out_color_matrix=bt709:out_range=tv"
ffmpeg -y -nostdin -loglevel error -framerate 30 -i $F/%04d.jpg $V -pass 1 -an -f null - && ffmpeg -y -nostdin -loglevel error -framerate 30 -i $F/%04d.jpg $V -pass 2 -an -movflags +faststart $Z
rm -r $P; ls -l $Z; ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames -of csv=p=0 $Z; echo FERTIG
