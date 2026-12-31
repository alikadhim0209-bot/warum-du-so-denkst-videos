#!/bin/bash
# "zahnarzt" in einem frischen Container neu aufbauen: bash bau/zahnarzt-neu.sh <ordner fuer die freien Koerperdaten>
# Holt Koerperdaten (CC0), three.js und die freien Texturen (CC0, vom Branch claude/langfilm-holmichab) und baut die vier Figuren.
# Danach: Buch neu schreiben mit  python3 bau/zahnarzt-buch/schreib.py
#         Standbilder  SEITE=zahnarzt-probe node film/zahnarzt-bogen.js <spec.json> <aus.jpg> <spalten>   spec: [{"n":"p106","t":3.5,"w":432,"h":768,"text":"106"}]
#         Figuren      SEITE=zahnarzt-schau node film/zahnarzt-bogen.js ...                              spec: [{"f":"kolbe","sicht":"kopf","text":"Kolbe"}]
#         Bewegung     node film/zahnarzt-probe.js <aus.mp4> "p1 p53 p106" 270 4
#         Zeitplan     python3 film/zahnarzt.py ; Vorschau  UNTER=1 node film/zahnarzt-vorschau.js <ordner> 270 8 4 ; Messung  node film/zahnarzt-messen.js
#         Titelbild    node film/zahnarzt-titel.js ; Durchstossen  node film/zahnarzt-pruefe.js .1 ; Aufnahmeliste  python3 film/zahnarzt-aufnahme.py
#         vorher       export NODE_PATH=$(npm root -g)
# Modelle, Texturen und node_modules nie pushen.
set -e; H="$(cd "$(dirname "$0")/.." && pwd)"; Z=${1:-/tmp/mhdata}; cd "$H"
python3 -c "import scipy, PIL" 2>/dev/null || pip install scipy pillow
bash bau/hol_daten.sh "$Z"; export MH_DATA="$Z"
[ -d web/node_modules/three ] || (cd web && npm install --prefix . --no-save three@0.170.0)
R=alikadhim0209-bot/warum-du-so-denkst-videos; Q=horror-figuren/web/cc0/flaechen; mkdir -p web/cc0/flaechen
for n in $(gh api "repos/$R/contents/$Q?ref=claude/langfilm-holmichab" -q '.[].name'); do [ -s "web/cc0/flaechen/$n" ] || gh api -H 'Accept: application/vnd.github.raw' "repos/$R/contents/$Q/$n?ref=claude/langfilm-holmichab" > "web/cc0/flaechen/$n"; done
mkdir -p web/modelle; python3 bau/zahnarzt.py
