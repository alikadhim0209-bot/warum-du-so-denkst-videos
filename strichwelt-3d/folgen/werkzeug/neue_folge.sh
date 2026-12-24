#!/bin/bash
# neue_folge.sh KURZ            neue Folge anlegen: arbeit/KURZ mit Baukasten und Startvorlage, fehlende Programme installieren
# neue_folge.sh KURZ stimme     src/KURZ.text.json -> Sprecher, Wortzeiten, Untertitel (nach jeder Textaenderung)
# neue_folge.sh KURZ hoeren     Gegenprobe mit Spracherkennung: ist jedes Wort verstaendlich? (nur deutsche Stimme)
# neue_folge.sh KURZ kamera     misst Schnitte, Einstellungslaengen, Kopfgroesse gegen die Zielwerte (rendert nichts)
# neue_folge.sh KURZ bild ZEITEN [BREITE]   Testbogen arbeit/KURZ/bogen.jpg, z. B. 0.5,1,1.5 oder 0:6:0.5 (hoechstens 14 Bilder je Aufruf)
# neue_folge.sh KURZ ton        Sprecher und Geraeusche mischen (src/KURZ.ton.json)
# neue_folge.sh KURZ ablegen    alles nach stand/KURZ, danach: werkzeug/render_folge.sh KURZ vorschau|fertig [de]
# arbeit/ wird nicht committet: erst ablegen, dann stand/KURZ committen. Eigene Hilfsdateien muessen mit KURZ anfangen (KURZ_1.js, KURZ_hilfe.js), nur die kommen in den Film.
# KURZ = kurzer Name, nur Kleinbuchstaben und Ziffern. Deutsche Stimme (de-...) = deutsche Fassung, sonst Englisch.
set -eu; K=$1; W=${2:-anlegen}; Z=$(cd "$(dirname "$0")/.." && pwd); A=$Z/arbeit/$K
[[ $K =~ ^[a-z][a-z0-9]*$ ]] || { echo "Name nur aus Kleinbuchstaben und Ziffern"; exit 1; }
sprache() { grep -q '"stimme": *"de-' $A/src/$K.text.json && echo de || true; }
case $W in
anlegen)
  [ -e $A/src/$K.js ] && { echo "$A gibt es schon"; exit 1; }
  mkdir -p $A; cp -r $Z/src $Z/ton $A/; rm -f $A/ton/*.m4a
  if [ -d $Z/stand/$K/src ]; then cp $Z/stand/$K/src/$K* $A/src/; else for e in js text.json ton.json; do cp $Z/src/vorlage.$e $A/src/$K.$e; done; fi
  python3 -c "import numpy, PIL, scipy, soundfile, edge_tts, certifi" 2>/dev/null || pip install -q numpy pillow scipy soundfile edge-tts certifi --break-system-packages
  command -v ffmpeg >/dev/null || { apt-get update -qq; apt-get install -y -qq ffmpeg; }
  cd $A/src; [ -d node_modules/three ] || npm install --no-audit --no-fund --silent
  echo "bereit: $A   weiter: src/$K.text.json schreiben, dann  neue_folge.sh $K stimme" ;;
stimme) cd $A/ton; python3 stimme.py ../src/$K.text.json </dev/null ;;
hoeren) python3 -c 'import faster_whisper' 2>/dev/null || pip install -q faster-whisper --break-system-packages; cd $A/ton; timeout 170 python3 $Z/deutsch/hoer_de.py $K </dev/null ;;
kamera) cd $A/src; timeout 170 python3 kamera_pruefen.py $K </dev/null ;;
bild) [ -e $A/src/$K.zeit.json ] || { echo "zuerst: neue_folge.sh $K stimme"; exit 1; }; cd $A/src; L=$(sprache); timeout 170 python3 bild.py . $K "$3" ../bogen.jpg --w ${4:-360} ${L:+--q lang=$L} </dev/null; echo $A/bogen.jpg ;;
ton) cd $A/ton; L=$(sprache); python3 mischen.py $K ${L:+--sprache $L} --bild </dev/null ;;
ablegen)
  L=$(sprache); KL=$K${L:+.$L}; mkdir -p $Z/stand/$K/src $Z/stand/$K/ton; cp $A/src/$K* $Z/stand/$K/src/
  [ -e $A/ton/$KL.mix.wav ] || { echo "Szenen abgelegt, Ton fehlt noch: neue_folge.sh $K ton"; exit 0; }
  ffmpeg -v error -y -i $A/ton/$KL.mix.wav -c:a aac -b:a 224k $Z/stand/$K/$KL.mix.m4a </dev/null
  echo "abgelegt. Sichern: git add stand/$K && git commit, dann: werkzeug/render_folge.sh $K vorschau ${L}" ;;
*) echo "unbekannt: $W"; exit 1 ;;
esac
