#!/bin/bash
# titelbild.sh FOLGE ZIEL.jpg [SEKUNDE] [BREITE]   Titelbild eines kurzen Films (hoch) aus stand/FOLGE/src/FOLGE_titel.js, deutsche Schilder, 1080 x 1920, ohne Zahl im Bild
# Fehlende Begleitdateien (Wortzeiten, deutsche Schilder, leere Untertitel) nimmt es vom Film. Sechs Filme haben schon ein fertiges titelbild.jpg in stand/FOLGE, dann ist das hier nicht noetig. Lange Filme (quer): siehe TEXTE.md des Films.
set -eu; K=$1; ZIEL=$(realpath -m "$2"); T=${3:-1}; Z=$(cd "$(dirname "$0")/.." && pwd); A=$Z/arbeit/${K}_titelbild; rm -rf $A; mkdir -p $A/bild
cp -r $Z/src $A/; cp $Z/stand/$K/src/$K* $A/src/; cd $A/src; [ -e ${K}_titel.js ] || { echo "keine Titelszene fuer $K"; exit 1; }
[ -e ${K}_titel.zeit.json ] || cp $K.zeit.json ${K}_titel.zeit.json; [ -e ${K}_titel.de.json ] || { [ -e $K.de.json ] && cp $K.de.json ${K}_titel.de.json || echo '{}' > ${K}_titel.de.json; }
echo '[]' > ${K}_titel.untertitel.json; echo '[]' > ${K}_titel.de.untertitel.json; [ -d node_modules/three ] || npm install --no-audit --no-fund --silent
N=$(python3 -c "print(round($T*30))"); Q=lang=de W=${4:-1080} node render.js ${K}_titel $A/bild $N $((N+1)) 2>&1 | grep ERR || true
cp $A/bild/f_$(printf %05d $N).jpg "$ZIEL"; cd $Z; rm -rf $A; echo "fertig: $ZIEL"
