#!/bin/bash
# standbild_pruefen.sh FILM.mp4 ...   meldet jede Stelle, an der das Bild 0,4 s oder laenger steht
for f in "$@"; do r=$(ffmpeg -nostats -i "$f" -vf freezedetect=n=-60dB:d=0.4 -an -f null - 2>&1 | grep -o 'freeze_\(start\|end\|duration\).*'); [ -z "$r" ] && echo "$f: keine Standbilder" || { echo "$f: STANDBILDER"; echo "$r"; }; done
