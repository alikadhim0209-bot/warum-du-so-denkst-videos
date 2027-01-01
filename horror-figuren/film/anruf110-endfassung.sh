#!/bin/bash
# Alles in einem: bash film/anruf110-endfassung.sh <stimmen> <zentrale/sounds> <klaenge> <build> [groesse 1] [bilder je sekunde 30] [neu]
# "neu" nur, wenn andere Aufnahmen im Stimmen-Ordner liegen (misst die Wortzeiten zuerst frisch). Bricht es ab, denselben Befehl ohne "neu" noch einmal: fertige Bilder bleiben.
set -eo pipefail; cd "$(dirname "$0")/.."; V=$(realpath "$1"); SND=$(realpath "$2"); KL=$(realpath "$3"); mkdir -p "$4"; B=$(realpath "$4"); G=${5:-1}; F=${6:-30}; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
if [ "$7" = neu ]; then python3 film/anruf110-stimmen.py zeiten "$V"; fi
python3 film/anruf110-stimmen.py pruefe "$V" > "$B/stimmen.txt"; bash film/anruf110-plan.sh "$V" "$B" "$G"
FILM=anruf110 node film/laufpruefe.js "$B" | tee "$B/laufpruefe.txt" || true; [ -s "$B/schritte.json" ]   # bekannte Meldungen stehen in anruf110-ablauf.md
python3 film/ton-anruf110.py "$B" "$SND" "$KL"; python3 film/schreckton.py pruefe "$B/mix.wav" $(cat "$B/schreckzeiten.txt"); python3 film/tonpruefe.py "$B/fx.wav" "$B/ereignisse.json"
O=$B/bilder-$(cat "$B/plan.json" web/film-anruf110.js web/ort-hausflur.js web/modelle/an-*.glb | md5sum | cut -c1-8)-$F   # anderer Plan = anderer Ordner, nie alte Bilder gemischt
node film/anruf110-film.js "$B" "$O" "$F"
N=$(ls "$O" | wc -l); S=$(python3 -c "import json,sys; print(int(json.load(open(sys.argv[1]))['dauer']*int(sys.argv[2])))" "$B/plan.json" "$F"); [ "$N" = "$S" ] || { echo "Bilder fehlen: $N von $S"; exit 1; }
ffmpeg -y -loglevel error -framerate "$F" -i "$O/%05d.jpg" -i "$B/mix.wav" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -cutoff 16000 -movflags +faststart -shortest "$B/anruf110.mp4"
python3 film/schreckton.py pruefe "$B/anruf110.mp4" $(cat "$B/schreckzeiten.txt"); ffprobe -v error -show_entries format=duration,size "$B/anruf110.mp4"; echo "fertig: $B/anruf110.mp4"
