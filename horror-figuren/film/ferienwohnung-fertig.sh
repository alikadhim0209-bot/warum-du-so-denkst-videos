#!/bin/bash
# "Ferienwohnung, 2:10 Uhr: Jemand schließt dich ein.": Vorschau oder Endfassung mit Ton in einem Zug. Anleitung: was-waehlst-du/buecher/ferienwohnung-ablauf.md
# bash film/ferienwohnung-fertig.sh vorschau|ende <arbeitsordner> <Claude-AI-Klon> <klaenge> [ton]     "ton" am Ende: nur Plan, Ton und Pruefung, keine Bilder
set -eo pipefail; ART=$1; O=$2; PRIV=$3; KL=$4; cd "$(dirname "$0")/.."; BU=../was-waehlst-du/buecher; ST=$PRIV/zentrale/sounds/stimmen/ferienwohnung; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
case "$ART" in ende) FPS=30 CRF=17;; vorschau) FPS=15 CRF=24;; *) echo "vorschau oder ende"; exit 1;; esac
B=$O/build-$ART; mkdir -p $B; [ -f $ST/zeiten.json ] || { echo "Stimmen fehlen: $ST"; exit 1; }
# Aufnahmen nur neu vorbereiten und messen, wenn sich eine geaendert hat oder die vorbereiteten fehlen (sie liegen nur im Arbeitsordner, nie im Repo)
SU=$(cat $ST/*.mp3 film/ferienwohnung-zeiten.py | sha256sum | cut -c1-16); FS=$O/stimmen
if [ "$SU" != "$(cat $FS/stand 2>/dev/null)" ]; then python3 film/ferienwohnung-zeiten.py $ST $FS $BU/ferienwohnung-zeiten.json | tee $O/stimmen.txt; echo $SU > $FS/stand; fi
python3 $BU/ferienwohnung_plan.py --json $B/plan.json
[ $ART = vorschau ] && python3 -c "import json,sys; p=sys.argv[1]; d=json.load(open(p)); d['klein']=.5; json.dump(d,open(p,'w'))" $B/plan.json
python3 film/ton-ferienwohnung.py $B $FS $PRIV/zentrale/sounds $KL | tee $B/ton.txt; python3 film/schreckton.py pruefe $B/mix.wav $(cat $B/schreck.txt)
[ "$5" = ton ] && exit 0
# anderer Plan, Film oder andere Figur = anderer Bilderordner, nie alte und neue Bilder gemischt. Nach einem Abbruch geht es beim naechsten Bild weiter
BI=$B/bilder-$(cat $B/plan.json $(ls web/*.js | grep -v "/film-\|/ort-") web/film-ferienwohnung.js web/fahrten/ferienwohnung.json web/ort-*.js web/modelle/fw-*.glb | sha256sum | cut -c1-10)
node film/ferienwohnung-film.js $B $BI $FPS
N=$(ls $BI | wc -l); S=$(python3 -c "import json,sys; print(int(json.load(open(sys.argv[1]))['dauer']*int(sys.argv[2])))" $B/plan.json $FPS); [ "$N" = "$S" ] || { echo "Bilder fehlen: $N von $S"; exit 1; }
ffmpeg -v error -y -framerate $FPS -i $BI/%05d.jpg -i $B/mix.wav -c:v libx264 -preset slow -crf $CRF -pix_fmt yuv420p -af volume=-0.8dB -c:a aac -aac_coder fast -b:a 320k -ar 48000 -movflags +faststart $O/ferienwohnung-$ART.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_type,width,height,duration -of compact $O/ferienwohnung-$ART.mp4
python3 film/schreckton.py pruefe $O/ferienwohnung-$ART.mp4 $(cat $B/schreck.txt)
