#!/bin/bash
# "40 Meter hoch: Der Retter klopft": Vorschau oder Endfassung mit Ton in einem Zug. Anleitung: was-waehlst-du/buecher/gondel-endfassung.md
# bash film/gondel-fertig.sh vorschau|ende <arbeitsordner> <Claude-AI-Klon> <klaenge>
set -e; ART=$1; O=$2; PRIV=$3; KL=$4; cd "$(dirname "$0")/.."; BU=../was-waehlst-du/buecher; ST=$PRIV/zentrale/sounds/stimmen/gondel; B=$O/build-$ART; mkdir -p $B; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
[ "$ART" = ende ] && FPS=30 CRF=17 || { ART=vorschau; FPS=15 CRF=24; }
[ -f $ST/zeiten.json ] || { echo "Stimmen fehlen: $ST"; exit 1; }
# Wortzeiten nur neu messen, wenn sich eine Aufnahme geaendert hat (die Messung schwankt um 0,01 bis 0,04 s, sonst fingen die Bilder nach jedem Abbruch von vorn an)
SU=$(cat $ST/*.mp3 | sha256sum | cut -c1-16)
if [ "$SU" != "$(cat $BU/gondel-zeiten.stand 2>/dev/null)" ]; then python3 film/stimmpruefe.py $ST $BU/gondel-zeiten.json | tee $O/stimmen.txt; echo $SU > $BU/gondel-zeiten.stand; fi
python3 $BU/gondel_plan.py --json $B/plan.neu
[ $ART = vorschau ] && python3 -c "import json,sys; p=sys.argv[1]; d=json.load(open(p)); d['klein']=.5; json.dump(d,open(p,'w'))" $B/plan.neu
KS=$(cat web/film-gondel.js web/fahrt.js web/fahrten/gondel.json | sha256sum | cut -c1-16)   # Film oder Kamera geaendert: auch neu
if ! cmp -s $B/plan.neu $B/plan.json || [ "$KS" != "$(cat $B/kamera.stand 2>/dev/null)" ]; then echo $KS > $B/kamera.stand; [ -d $B/bilder ] && mv $B/bilder $B/bilder-alt-$(date +%s); mv $B/plan.neu $B/plan.json; fi   # Zeiten geaendert: alle Bilder neu
python3 film/ton-gondel.py $B $ST $PRIV/zentrale/sounds $KL
node film/gondel-film.js $B $B/bilder $FPS                                            # macht nach einem Abbruch weiter
ffmpeg -v error -y -framerate $FPS -i $B/bilder/%05d.jpg -i $B/mix.wav -c:v libx264 -preset slow -crf $CRF -pix_fmt yuv420p -af volume=-0.8dB -c:a aac -aac_coder fast -b:a 320k -ar 48000 -movflags +faststart $O/gondel-$ART.mp4
ffprobe -v error -show_entries format=duration,size:stream=codec_type,width,height,duration -of compact $O/gondel-$ART.mp4
python3 film/schreckton.py pruefe $O/gondel-$ART.mp4 $(cut -d' ' -f2- $B/schreck.txt)   # der erste Schlag bei 0,0 s hat kein Davor und ist nicht messbar
