#!/bin/bash
# stand_sichern.sh FILM ZIELORDNER [crf]  -> packt alle fertigen Filmbilder aus fr_FILM als Video-Teile (je 400 Bilder) + bilder.txt (Bildnummer je Videobild)
# zurueckholen: stand_holen.sh FILM ORDNER
F=$1; Z=$2; C=${3:-15}; cd "$(dirname "$0")"; W=$PWD; mkdir -p "$Z"; T=$(mktemp -d /dev/shm/stand.XXXX); i=0; : > "$Z/bilder.txt"
for f in $(ls fr_$F | grep -E '^[0-9]+\.jpg$' | sort -n); do printf -v n %05d $i; ln -s "$W/fr_$F/$f" $T/$n.jpg; echo "${f%.jpg}" >> "$Z/bilder.txt"; i=$((i+1)); done
k=0; for ((a=0;a<i;a+=400)); do k=$((k+1)); printf -v t %02d $k
  ffmpeg -y -loglevel error -framerate 30 -start_number $a -i $T/%05d.jpg -frames:v 400 -c:v libx264 -preset medium -crf $C -pix_fmt yuvj420p -an "$Z/teil_$t.mp4"; done
rm -rf $T; echo "$i Bilder, $k Teile"; ls -la "$Z" | awk '{print $5,$9}'
