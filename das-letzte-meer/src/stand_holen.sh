#!/bin/bash
# stand_holen.sh FILM ORDNER -> legt die gesicherten Filmbilder wieder in fr_FILM ab (und leere Merker in exr_FILM, damit sie nicht neu gerechnet werden)
F=$1; Q=$2; cd "$(dirname "$0")"; mkdir -p fr_$F exr_$F; T=$(mktemp -d /dev/shm/stand.XXXX)
mapfile -t N < "$Q/bilder.txt"; a=0
for t in "$Q"/teil_*.mp4; do ffmpeg -y -loglevel error -i "$t" -start_number $a -q:v 1 $T/%05d.jpg; a=$(ls $T | wc -l); done
for k in "${!N[@]}"; do printf -v n %05d $k; mv $T/$n.jpg fr_$F/${N[$k]}.jpg; [ -f exr_$F/${N[$k]}.json ] || echo '{}' > exr_$F/${N[$k]}.json; done; rm -rf $T; echo "${#N[@]} Bilder zurueck"
