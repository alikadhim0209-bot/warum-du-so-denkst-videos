#!/bin/bash
# MEHR="385 386 ..." davor: weitere einzelne Bilder
# teil_neu.sh KURZ VON BIS [vorschau|fertig] : nach einer kleinen Aenderung (vorher ablegen) nur die Bilder VON bis BIS neu rechnen, alle anderen behalten. Nur nehmen, wenn die Aenderung sicher nur diese Stelle betrifft.
set -e; cd "$(dirname "$0")/.."; Z=$PWD; K=$1; ART=${4:-vorschau}; A=$Z/arbeit/$K.de_$ART; cp -r $Z/src $Z/ton $A/quelle/
for o in src ton; do find $Z/stand/$K/$o -maxdepth 1 -type f -name "$K*" -exec cp {} $A/quelle/$o/ \; 2>/dev/null; done
(cd $A/quelle && find src -type f -not -path '*/node_modules/*' | sort | xargs cat | sha1sum | cut -c1-12) > $A/fassung
for i in $(seq $2 $3) ${MEHR:-}; do rm -f $A/bilder/f_$(printf %05d $i).jpg; done
flock /tmp/psyche_render.lock werkzeug/render_folge.sh $K $ART de > arbeit/$K/render.log 2>&1; tail -2 arbeit/$K/render.log; grep ^Aussetzer filme/$K.de_$ART.pruefung.txt | head -1
