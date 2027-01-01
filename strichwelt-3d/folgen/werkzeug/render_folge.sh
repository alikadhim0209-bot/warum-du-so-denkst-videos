#!/bin/bash
# render_folge.sh FOLGE vorschau|fertig [de]   (FOLGE = Ordner in stand/; de = deutsche Fassung, Ergebnis FOLGE.de.mp4; vorschau = halbe Schaerfe)
# BIS=360 davor: nur die ersten 360 Bilder (12 s). Immer nur EIN Lauf gleichzeitig, er nutzt schon alle vier Kerne.
# Setzt die Quellen zusammen (src + stand/FOLGE), rendert alle Bilder in Paketen (setzt nach Abbruch fort), prueft und legt den Film mit Ton nach filme/.
# Mehrfach aufrufbar: schon gerenderte Bilder derselben Fassung bleiben. Fortschritt: arbeit/FOLGE_ART/stand.txt
set -u; K=$1; ART=${2:-vorschau}; L=${3:-}; KL=$K${L:+.$L}; [ -n "$L" ] && export Q="lang=$L"; Z=$(cd "$(dirname "$0")/.." && pwd); A=$Z/arbeit/${KL}_$ART; [ -e $Z/stand/$K/$KL.mix.m4a ] || { echo "stand/$K/$KL.mix.m4a fehlt. Zuerst: werkzeug/neue_folge.sh $K ton, dann ablegen"; exit 1; }; mkdir -p $A/quelle $A/bilder $Z/filme
cp -r $Z/src $Z/ton $A/quelle/; for o in src ton; do find $Z/stand/$K/$o -maxdepth 1 -type f -name "$K*" -exec cp {} $A/quelle/$o/ \; 2>/dev/null; done
neu=$(cd $A/quelle && find src -type f -not -path '*/node_modules/*' | sort | xargs cat | sha1sum | cut -c1-12); [ -f $A/fassung ] && [ "$(cat $A/fassung)" != "$neu" ] && rm -f $A/bilder/*.jpg; echo $neu > $A/fassung
cd $A/quelle/src; [ -d node_modules/three ] || npm install --no-audit --no-fund --silent
python3 -c "import numpy, PIL" 2>/dev/null || pip install -q numpy pillow --break-system-packages
command -v ffmpeg >/dev/null || { apt-get update -qq; apt-get install -y -qq ffmpeg; }
export W=1080 P=60 K A N; [ $ART = vorschau ] && W=540
grep -q '"quer": *1' $Z/stand/$K/src/$K.text.json 2>/dev/null && { export Q="${Q:+$Q&}quer=1"; W=1920; [ $ART = vorschau ] && W=960; } # Querformat fuer lange Filme
N=$(python3 -c "import json;print(round(json.load(open('${L:+$KL.json}' or '$K.zeit.json'))['dauer']*30))"); [ -n "${BIS:-}" ] && N=$BIS
paket() { v=$1; b=$((v+P)); [ $b -gt $N ] && b=$N; for versuch in 1 2 3; do f=$v; while [ $f -lt $b ] && [ -s $A/bilder/f_$(printf %05d $f).jpg ]; do f=$((f+1)); done; [ $f -ge $b ] && break; timeout 1200 node render.js $K $A/bilder $f $b </dev/null 2>&1 | grep -v '^$' | sed "s/^/[$v] /" >> $A/protokoll.txt; done; echo "$(ls $A/bilder | wc -l) von $N Bildern" > $A/stand.txt; }
export -f paket; T0=$SECONDS; seq 0 $P $((N-1)) | xargs -P 4 -I{} bash -c 'paket {}'
da=$(ls $A/bilder/f_*.jpg | wc -l); echo "$K $ART: $da von $N Bildern in $((SECONDS-T0)) s"; grep ERR $A/protokoll.txt | head -5; [ $da -ge $N ] || { echo UNVOLLSTAENDIG; exit 1; }
python3 $Z/werkzeug/film_pruefen.py $A/bilder | tee $Z/filme/${KL}_$ART.pruefung.txt
# vorschau: gute Fassung zum Ansehen nach arbeit/KURZ_gut.mp4 (nicht im Git), dazu eine kleine fuer das Repo nach filme/ (kurz unter 5 MB, lang unter 15 MB)
enc() { ffmpeg -v error -y -framerate 30 -i $A/bilder/f_%05d.jpg -i $Z/stand/$K/$KL.mix.m4a -map 0:v -map 1:a -frames:v $N -c:v libx264 -pix_fmt yuv420p -movflags +faststart "$@"; }
if [ $ART = vorschau ]; then AUS=$Z/filme/${KL}_vorschau.mp4; GUT=$Z/arbeit/${K}_gut.mp4
  enc -preset medium -crf 27 -maxrate 3M -bufsize 6M -c:a copy $GUT
  MB=4.6; [ $N -gt 3000 ] && MB=14; VB=$(python3 -c "print(max(150,int($MB*8000/($N/30)-100)))")
  ffmpeg -v error -y -i $GUT -vf "scale='if(gt(iw,ih),960,540)':-2" -c:v libx264 -preset slow -b:v ${VB}k -maxrate $((VB*2))k -bufsize $((VB*3))k -pix_fmt yuv420p -af volume=-1.5dB -c:a aac -b:a 96k -movflags +faststart $AUS
else AUS=$Z/filme/$KL.mp4; enc -preset medium -crf 17 -maxrate 10M -bufsize 20M -c:a copy $AUS; fi
[ -s $AUS ] && ffprobe -v error -show_entries format=duration,size:stream=width,height,nb_frames -of csv=p=0 $AUS && echo FERTIG
