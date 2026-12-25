#!/bin/sh
# sh bild.sh <name> "<o>" [bild]  -> $ANIME_AUSGABE/ruffy_neu/pruefung/<name>.png (Standard: <paket>/ausgabe)
HIER="$(cd "$(dirname "$0")" && pwd)"; CODE="$(cd "$HIER/../.." && pwd)"; AUS="${ANIME_AUSGABE:-$CODE/ausgabe}"
cd "$CODE" && node render/render.mjs "$HIER" --bild ${3:-0} --param "o=$2" --aus "$AUS/ruffy_neu/pruefung/$1.png" 2>&1 | grep -v -i "deprecat\|trace-dep" | tail -4
