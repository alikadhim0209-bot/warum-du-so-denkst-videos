#!/bin/bash
# Endschnitt und Pruefung: alle Bilder da? -> Untertitel/Namen, Film, Messwerte
cd "$(dirname "$0")"; PY=../v45/bin/python; Z=../abgabe6/3_kampf.mp4
n=$(ls ../fr_k/F*_*.jpg | wc -l); [ "$n" = 855 ] || { echo "nur $n Bilder"; exit 1; }
rm -f ../fertig_k/*.jpg; for k in 0 1 2 3; do $PY kampf_schnitt.py teil $k 4 & done; wait; echo "fertige Bilder $(ls ../fertig_k/*.jpg | wc -l)"
$PY kampf_schnitt.py film && cp ../kampf-mond-und-sonne.mp4 $Z
ffprobe -v error -count_frames -select_streams v -show_entries stream=width,height,r_frame_rate,nb_read_frames,bit_rate -of default=nw=1 $Z; ffprobe -v error -show_entries format=duration,size -of default=nw=1 $Z
echo "Standbilder:"; ffmpeg -hide_banner -i $Z -vf freezedetect=n=-60dB:d=0.4,blackdetect=d=0.2 -an -f null - 2>&1 | grep -E "freeze_|black_start"; echo "Ton:"; ffmpeg -hide_banner -i $Z -af ebur128=peak=true,silencedetect=n=-45dB:d=0.4 -vn -f null - 2>&1 | grep -E "silence_|^ +I:|LRA:|Peak:" | tail -6
