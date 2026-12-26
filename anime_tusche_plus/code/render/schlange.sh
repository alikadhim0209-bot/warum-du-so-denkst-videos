#!/bin/bash
# schlange.sh – mehrere Renderstücke nacheinander abarbeiten, höchstens 4 gleichzeitig (4 Kerne, 16 GB).
# Eingabe (stdin), je Zeile:  <ziel ohne .mp4> <erstes Bild> <letztes Bild> <o-Parameter>     oder:  warte <pid>
# Aufruf aus dem Code-Ordner:  bash render/schlange.sh film/aceleben01 [gleichzeitig] < liste.txt
FILM=$1; export FILM
stueck() {
  if [ "$1" = warte ]; then while kill -0 "$2" 2>/dev/null; do sleep 2; done; return; fi
  mkdir -p "$(dirname "$1")"
  node render/render.mjs "$FILM" --von "$2" --sekunden "$(python3 -c "print(f'{($3-$2+1)/30:.6f}')")" --param "$4" --aus "$1.mp4" > "$1.log" 2>&1 && echo "ok $1" || echo "FEHLER $1"
}
export -f stueck
xargs -P "${2:-4}" -L 1 bash -c 'stueck "$@"' _
