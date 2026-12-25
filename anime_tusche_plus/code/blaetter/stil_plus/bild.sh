#!/bin/sh
# sh bild.sh <name>  -> $ANIME_AUSGABE/anime_stil_plus/pruefung/<name>.png (links alt, rechts neu)
HIER="$(cd "$(dirname "$0")" && pwd)"; CODE="$(cd "$HIER/../.." && pwd)"; AUS="${ANIME_AUSGABE:-$CODE/ausgabe}"
cd "$CODE" && node render/render.mjs "$HIER" --bild ${2:-0} --aus "$AUS/anime_stil_plus/pruefung/$1.png" 2>&1 | tail -6
