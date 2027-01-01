#!/bin/bash
# Titelbild aus dem Film, ohne Untertitel, mit der Haken-Schrift der ersten zwei Sekunden: titelbild.sh KURZ SEKUNDE
set -e; cd "$(dirname "$0")/.."; K=$1; T=$2; Z=$(mktemp -d); cp -r arbeit/$K/src $Z/src
python3 - "$Z/src" "$K" <<'P'
import json,sys,glob
for p in glob.glob(f'{sys.argv[1]}/{sys.argv[2]}*.untertitel.json'):
    d=json.load(open(p)); leer=lambda x: [] if isinstance(x,list) else {k:([] if isinstance(v,list) else v) for k,v in x.items()}
    json.dump(leer(d),open(p,'w'))
P
ls arbeit/$K | head -20 >/dev/null; for f in arbeit/$K/*; do [ -e "$Z/$(basename $f)" ] || ln -s "$PWD/$f" "$Z/"; done; ln -sfn "$PWD/node_modules" $Z/node_modules 2>/dev/null || true
(cd $Z/src && Q=lang=de W=1080 TIMES=$T node render.js $K $Z/bild) | tail -2
B=$(find $Z/bild -name '*.[jp][pn]g' | head -1); ffmpeg -v error -y -i "$B" -vf scale=1080:1920 -q:v 2 filme/$K.titelbild.jpg; rm -rf $Z; echo filme/$K.titelbild.jpg
