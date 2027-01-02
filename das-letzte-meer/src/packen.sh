#!/bin/bash
# packen.sh bilderordner ton.wav ziel.mp4 [kbit]  – Endfassung unter 95 MB, -14 LUFS, Spitze hoechstens -1.5 dBTP
F=$1; T=$2; Z=$3; B=${4:-9400}; N=$(ls $F/*.jpg | wc -l); D=$(python3 -c "print($N/30)"); P=$(mktemp -d)
mess(){ ffmpeg -hide_banner -nostdin -i "$1" -af ebur128=peak=true -f null - 2>&1 | awk '/Summary/{s=1} s&&/I:/{i=$2} s&&/Peak:/{p=$2} END{print i,p}'; }
G=0
for r in 1 2 3; do
  ffmpeg -y -nostdin -loglevel error -i $T -af "aresample=192000,volume=${G}dB,alimiter=limit=0.76:attack=3:release=60:level=false,aresample=48000" -t $D -c:a aac -b:a 256k $P/t.m4a
  read I S <<<$(mess $P/t.m4a); echo "Runde $r Gewinn $G: $I LUFS Spitze $S"; G=$(python3 -c "print(round($G-14-($I),2))")
done
V="-c:v libx264 -preset slow -b:v ${B}k -maxrate 20M -bufsize 30M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=1080:1920:out_color_matrix=bt709:out_range=tv"
cd $P; ffmpeg -y -nostdin -loglevel error -framerate 30 -i $F/%04d.jpg $V -pass 1 -an -f null - && ffmpeg -y -nostdin -loglevel error -framerate 30 -i $F/%04d.jpg -i $P/t.m4a $V -pass 2 -frames:v $N -c:a copy -movflags +faststart $Z
ls -l $Z; echo "Ergebnis $(mess $Z)"; rm -r $P
