#!/bin/bash
# "dolmetscherin" in einem frischen Container neu aufbauen: bash bau/dolmetscherin-neu.sh <ordner fuer die freien Koerperdaten>
# Holt Koerperdaten (CC0), three.js und die freien Texturen (CC0, vom Branch claude/langfilm-holmichab) und baut die vier Figuren.
# Danach (vorher: export NODE_PATH=$(npm root -g)):
#   Buch und Texte   (cd bau/dolmetscherin-buch && python3 -B schreib.py)      Aufnahmeliste  python3 film/dolmetscherin-aufnahme.py
#   Zeitplan         python3 film/dolmetscherin.py                             Titelbild      node film/dolmetscherin-titel.js
#   Standbilder      SEITE=dolmetscherin-probe node film/dolmetscherin-bogen.js <spec.json> <aus.jpg> <spalten>   spec: [{"n":"F83","t":2,"w":432,"h":768,"text":"83"}]
#   Bewegung         node film/dolmetscherin-probe.js <aus.mp4> "F32 F64" 360 2
#   Vorschau         node film/dolmetscherin-vorschau.js <ordner> 270 8 4      Messung        node film/dolmetscherin-messen.js [von] [bis]
#   Durchstossen     node film/dolmetscherin-pruefe.js [schritt] [von] [bis]
# Modelle, Texturen und node_modules nie pushen.
set -e; H="$(cd "$(dirname "$0")/.." && pwd)"; Z=${1:-/tmp/mhdata}; cd "$H"
python3 -c "import scipy, PIL" 2>/dev/null || pip install scipy pillow
bash bau/hol_daten.sh "$Z"; export MH_DATA="$Z"
[ -d web/node_modules/three ] || (cd web && npm install --prefix . --no-save three@0.170.0)
R=alikadhim0209-bot/warum-du-so-denkst-videos; Q=horror-figuren/web/cc0/flaechen; mkdir -p web/cc0/flaechen
for n in $(gh api "repos/$R/contents/$Q?ref=claude/langfilm-holmichab" -q '.[].name'); do [ -s "web/cc0/flaechen/$n" ] || gh api -H 'Accept: application/vnd.github.raw' "repos/$R/contents/$Q/$n?ref=claude/langfilm-holmichab" > "web/cc0/flaechen/$n"; done
mkdir -p web/modelle; python3 bau/dolmetscherin.py
