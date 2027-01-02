#!/bin/bash
# "Licht aus im Hallenbad": Vorschau oder Endfassung mit Ton in einem Zug. Anleitung: was-waehlst-du/buecher/hallenbad-ablauf.md
# bash film/hallenbad-fertig.sh vorschau|ende <arbeitsordner> <Claude-AI-Klon> <klaenge> [nurton]
set -eo pipefail; ART=$1; [ "$ART" = ende ] || [ "$ART" = vorschau ] || { echo "vorschau oder ende?"; exit 1; }
mkdir -p "$2"; O=$(realpath "$2"); PRIV=$(realpath "$3"); KL=$(realpath "$4"); cd "$(dirname "$0")/.."; BU=../was-waehlst-du/buecher; ST=$PRIV/zentrale/sounds/stimmen/hallenbad; B=$O/build-$ART; mkdir -p "$B"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
[ "$ART" = ende ] && FPS=30 CRF=17 KLEIN=1 || FPS=15 CRF=24 KLEIN=.5
[ -f "$ST/du0.mp3" ] || { echo "Stimmen fehlen: $ST"; exit 1; }; [ -d "${MFA_ORDNER:-/tmp/mfa}/root" ] || { echo "Erst einmal: bash film/laute-einrichten.sh"; exit 1; }
# Wortzeiten nur neu messen, wenn sich eine Aufnahme geaendert hat
SU=$(cat "$ST"/*.mp3 | sha256sum | cut -c1-16)
if [ "$SU" != "$(cat $BU/hallenbad-zeiten.stand 2>/dev/null)" ]; then python3 film/hallenbad-stimmen.py zeiten "$ST" | tee "$O/stimmen.txt"; echo $SU > $BU/hallenbad-zeiten.stand; fi
python3 $BU/hallenbad_plan.py --json "$B/plan.neu"; python3 -c "import json,sys; p=sys.argv[1]; d=json.load(open(p)); d['klein']=float(sys.argv[2]); json.dump(d,open(p,'w'))" "$B/plan.neu" $KLEIN
# Laute fuer den Mund nur neu messen, wenn sich Plan oder Aufnahmen geaendert haben (die Messung schwankt um Hundertstel)
NEU="$(cat "$B/plan.neu"; echo $SU)"; if [ "$NEU" != "$(cat "$B/plan.basis" 2>/dev/null)" ]; then
  cp "$B/plan.neu" "$B/plan.json"; python3 film/hallenbad-stimmen.py spuren "$ST" "$B"; python3 film/laute.py "$B"; python3 film/lippenpruefe.py "$B" | tee "$B/lippen.txt" || true; echo "$NEU" > "$B/plan.basis"; fi
python3 film/ton-hallenbad.py "$B" "$ST" "$PRIV/zentrale/sounds" "$KL" | tee "$B/ton.txt"; python3 film/schreckton.py pruefe "$B/mix.wav" $(cat "$B/schreck.txt")
[ "$5" = nurton ] && exit 0
D=$B/bilder-$(cat "$B/plan.json" web/film-hallenbad.js web/fahrt.js web/fahrten/hallenbad.json web/ort-hallenbad.js web/wasser.js web/modelle/hb-*.glb | sha256sum | cut -c1-8)   # anderer Plan oder Film = anderer Ordner, nie alte Bilder gemischt
node film/hallenbad-film.js "$B" "$D" $FPS                                             # macht nach einem Abbruch weiter
N=$(ls "$D" | wc -l); S=$(python3 -c "import json,sys; print(int(json.load(open(sys.argv[1]))['dauer']*int(sys.argv[2])))" "$B/plan.json" $FPS); [ "$N" = "$S" ] || { echo "Bilder fehlen: $N von $S"; exit 1; }
ffmpeg -v error -y -framerate $FPS -i "$D/%05d.jpg" -i "$B/mix.wav" -c:v libx264 -preset slow -crf $CRF -pix_fmt yuv420p -af volume=-0.8dB -c:a aac -aac_coder fast -b:a 320k -ar 48000 -movflags +faststart "$O/hallenbad-$ART.mp4"
ffprobe -v error -show_entries format=duration,size:stream=codec_type,width,height,duration -of compact "$O/hallenbad-$ART.mp4"
python3 film/schreckton.py pruefe "$O/hallenbad-$ART.mp4" $(cat "$B/schreck.txt")
