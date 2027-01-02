#!/bin/bash
# "Zwei Gefesselte im Keller": Vorschau oder Endfassung mit Ton in einem Zug. Anleitung: was-waehlst-du/buecher/keller-ablauf.md
# bash film/keller-fertig.sh vorschau|ende <arbeitsordner> <Claude-AI-Klon> <klaenge>
set -eo pipefail; ART=$1; O=$2; PRIV=$3; KL=$4; cd "$(dirname "$0")/.."; BU=../was-waehlst-du/buecher; ST=$PRIV/zentrale/sounds/stimmen/keller; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
case $ART in ende) FPS=30 CRF=17;; vorschau) FPS=15 CRF=24;; *) echo "vorschau oder ende?"; exit 1;; esac; B=$O/build-$ART; mkdir -p $B
[ -f $ST/zeiten.json ] || { echo "Stimmen fehlen: $ST"; exit 1; }; for n in du frau mann fremder; do [ -f web/modelle/kl-$n.glb ] || { echo "Figur fehlt: erst python3 bau/keller.py $n"; exit 1; }; done
# Wortzeiten nur neu messen, wenn sich eine Aufnahme geaendert hat (die Messung schwankt um 0,01 bis 0,04 s)
SU=$(cat $ST/*.mp3 | sha256sum | cut -c1-16)
if [ "$SU" != "$(cat $BU/keller-zeiten.stand 2>/dev/null)" ]; then python3 film/keller-zeiten.py $ST $BU/keller-zeiten.json | tee $O/stimmen.txt; echo $SU > $BU/keller-zeiten.stand; fi
python3 $BU/keller_plan.py --json $B/plan.neu
[ $ART = vorschau ] && python3 -c "import json,sys; p=sys.argv[1]; d=json.load(open(p)); d['klein']=.5; json.dump(d,open(p,'w'))" $B/plan.neu
mv $B/plan.neu $B/plan.json; D=$B/bilder-$(cat $B/plan.json web/film-keller.js web/fahrt.js web/fahrten/keller.json web/ort-keller.js web/modelle/kl-*.glb | md5sum | cut -c1-8)   # anderer Plan, Film oder Figur = anderer Ordner, nie alte Bilder gemischt
node film/keller-schritte.js $B
python3 film/ton-keller.py $B $ST $PRIV/zentrale/sounds $KL
node film/keller-film.js $B $D $FPS                                            # macht nach einem Abbruch weiter
N=$(ls $D | wc -l); S=$(python3 -c "import json,sys; print(int(json.load(open(sys.argv[1]))['dauer']*int(sys.argv[2])))" $B/plan.json $FPS); [ "$N" = "$S" ] || { echo "Bilder fehlen: $N von $S"; exit 1; }
ffmpeg -v error -y -framerate $FPS -i $D/%05d.jpg -i $B/mix.wav -c:v libx264 -preset slow -crf $CRF -pix_fmt yuv420p -af volume=-0.8dB -c:a aac -aac_coder fast -b:a 320k -ar 48000 -movflags +faststart $O/keller-$ART.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_type,width,height,duration -of compact $O/keller-$ART.mp4
python3 film/schreckton.py pruefe $O/keller-$ART.mp4 $(cat $B/schreck.txt)
