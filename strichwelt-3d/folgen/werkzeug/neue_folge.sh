#!/bin/bash
# neue_folge.sh KURZ            neue Folge anlegen: arbeit/KURZ mit Baukasten und Startvorlage, fehlende Programme installieren
#   liegt in neue_geschichten/ (im Projekt oder daneben) eine KURZ.text.json, wird sie samt Aussehen der Hauptfigur uebernommen
# neue_folge.sh KURZ figuren [NAMEN]  Bogen der Besetzung dieser Folge -> arbeit/KURZ/figuren.jpg (Aussehen steht in KURZ.text.json unter held.besetzung)
# neue_folge.sh KURZ stimme     Platzhalter-Sprecher (kostenlos) aus src/KURZ.text.json -> Tonspur, Wortzeiten, Untertitel: zum Bauen und Kuerzen, NICHT fuer den fertigen Film
# neue_folge.sh KURZ sprechtext zeigt den Text mit Regie-Woertern fuer ElevenLabs (Stimme Enno) und prueft ihn
# neue_folge.sh KURZ enno AUFNAHME.mp3 [SEKUNDEN]   echte Sprecheraufnahme einbauen (schneiden, straffen, Wortzeiten, Untertitel), Ziellaenge 67 s; danach ton und ablegen
#   (laesst sich faster-whisper nicht laden: WOERTER=zeiten.json davorsetzen, Format siehe ton/stimme_el.py)
# neue_folge.sh KURZ hoeren     Gegenprobe mit Spracherkennung: ist jedes Wort verstaendlich? (nur deutsche Stimme)
# neue_folge.sh KURZ kamera [BIS]   misst Schnitte, Einstellungslaengen, Kopfgroesse gegen die Zielwerte (rendert nichts); BIS = letzte gebaute Sekunde, solange die Folge halb fertig ist
# neue_folge.sh KURZ bild ZEITEN [BREITE]   Testbogen arbeit/KURZ/bogen.jpg, z. B. 0.5,1,1.5 oder 0:6:0.5 (hoechstens 14 Bilder je Aufruf)
# neue_folge.sh KURZ ton        Sprecher und Geraeusche mischen (src/KURZ.ton.json)
# neue_folge.sh KURZ ablegen    alles samt Stimmspur und KAMERAPLAN.md nach stand/KURZ, danach: werkzeug/render_folge.sh KURZ vorschau|fertig [de]
# arbeit/ ist nur der Arbeitsplatz: sichern heisst ablegen und stand/KURZ aufheben (ZIP in den Chat oder eigenes Projekt). Eigene Hilfsdateien muessen mit KURZ anfangen (KURZ_1.js, KURZ_hilfe.js), nur die kommen in den Film.
# KURZ = kurzer Name, nur Kleinbuchstaben und Ziffern. Deutsche Stimme (de-...) = deutsche Fassung, sonst Englisch.
set -eu; K=$1; W=${2:-anlegen}; Z=$(cd "$(dirname "$0")/.." && pwd); A=$Z/arbeit/$K
[[ $K =~ ^[a-z][a-z0-9]*$ ]] || { echo "Name nur aus Kleinbuchstaben und Ziffern"; exit 1; }
sprache() { grep -q '"stimme": *"de-' $A/src/$K.text.json && echo de || true; }
case $W in
anlegen)
  [ -e $A/src/$K.js ] && { echo "$A gibt es schon"; exit 1; }
  [ $K = probe ] || [ -d $Z/stand/$K ] || ! { compgen -G "$Z/src/$K*" || compgen -G "$Z/ton/$K*"; } >/dev/null || { echo "Der Name $K gehoert schon zu einer Datei des Baukastens. Bitte einen anderen nehmen."; exit 1; }
  python3 -c "import numpy, PIL, scipy, soundfile, edge_tts, certifi" 2>/dev/null || pip install -q numpy pillow scipy soundfile edge-tts certifi --break-system-packages
  command -v ffmpeg >/dev/null || { apt-get update -qq; apt-get install -y -qq ffmpeg; }
  mkdir -p $A; cp -r $Z/src $Z/ton $A/; rm -f $A/ton/*.m4a
  if [ -d $Z/stand/$K/src ]; then cp $Z/stand/$K/src/$K* $A/src/; [ -d $Z/stand/$K/ton ] && find $Z/stand/$K/ton -maxdepth 1 -type f -name "$K*" -exec cp {} $A/ton/ \;
    for F in $A/ton/$K*.stimme.flac; do [ -e $F ] && python3 -c "import soundfile as s,sys; d,r=s.read(sys.argv[1]); s.write(sys.argv[1][:-5]+'.wav',d,r,subtype='PCM_24')" $F && rm $F; done
    [ -e $Z/stand/$K/KAMERAPLAN.md ] && cp $Z/stand/$K/KAMERAPLAN.md $A/; echo "Arbeitsstand aus stand/$K uebernommen"
  elif [ $K = probe ]; then for e in js text.json ton.json; do cp $Z/src/vorlage.$e $A/src/$K.$e; done
  else cp $Z/src/vorlage_leer.js $A/src/$K.js; cp $Z/src/vorlage.text.json $A/src/$K.text.json; echo '[]' > $A/src/$K.ton.json
    for G in $Z/neue_geschichten $Z/../neue_geschichten; do [ -e $G/$K.text.json ] && { cp $G/$K.text.json $A/src/; echo "fertige Geschichte uebernommen: $G/$K.text.json"; break; }; done; fi
  cd $A/src; [ -d node_modules/three ] || npm install --no-audit --no-fund --silent
  echo "bereit: $A   weiter: src/$K.text.json schreiben oder pruefen, dann  neue_folge.sh $K stimme" ;;
sprechtext) cd $A/ton; python3 stimme_el.py ../src/$K.text.json --text </dev/null ;;
enno) M=$(realpath "$3"); WOERTER=${WOERTER:+$(realpath "$WOERTER")}; [ -n "$WOERTER" ] || python3 -c 'import faster_whisper' 2>/dev/null || pip install -q faster-whisper --break-system-packages; [ "$M" -ef $A/ton/$K.enno.mp3 ] || cp "$M" $A/ton/$K.enno.mp3; cd $A/ton; timeout 280 python3 stimme_el.py ../src/$K.text.json $K.enno.mp3 --ziel ${4:-67} ${WOERTER:+--woerter "$WOERTER"} </dev/null; mkdir -p $Z/stand/$K/ton; cp $K.enno.mp3 $Z/stand/$K/ton/ ;;
stimme) grep -qs '"elevenlabs"' $A/src/$K.zeit.json && [ "${3:-}" != ueberschreiben ] && { echo "Diese Folge hat schon die echte Aufnahme. Nur mit: neue_folge.sh $K stimme ueberschreiben"; exit 1; }; cd $A/ton; python3 stimme.py ../src/$K.text.json </dev/null ;;
hoeren) python3 -c 'import faster_whisper' 2>/dev/null || pip install -q faster-whisper --break-system-packages; cd $A/ton; timeout 170 python3 $Z/deutsch/hoer_de.py $K </dev/null ;;
kamera) cd $A/src; timeout 170 python3 kamera_pruefen.py $K ${3:+--bis $3} </dev/null ;;
figuren) cd $A/src; timeout 170 python3 bild.py . figur_probe 0 ../figuren.jpg --w 1080 --hoch 1200 --q "s=raster&nur=${3:-dale,daleBrille,dalePelz,polizist,passant1,passant2,passant3,passant4}&besetzung=$K" </dev/null; echo $A/figuren.jpg ;;
bild) [ -e $A/src/$K.zeit.json ] || { echo "zuerst: neue_folge.sh $K stimme"; exit 1; }; cd $A/src; L=$(sprache); timeout 170 python3 bild.py . $K "$3" ../bogen.jpg --w ${4:-360} ${L:+--q lang=$L} </dev/null; echo $A/bogen.jpg ;;
ton) cd $A/ton; L=$(sprache); python3 mischen.py $K ${L:+--sprache $L} --bild </dev/null ;;
ablegen)
  [ -e $A/src/$K.kamera.json ] && python3 $Z/werkzeug/kamera31.py $K # Regel 31: Kamerazeiten passen sich dem (neuen) Sprecher an
  L=$(sprache); KL=$K${L:+.$L}; mkdir -p $Z/stand/$K/src $Z/stand/$K/ton; cp $A/src/$K* $Z/stand/$K/src/
  find $A/ton -maxdepth 1 -name "$K*.py" -exec cp {} $Z/stand/$K/ton/ \;; [ -e $A/KAMERAPLAN.md ] && cp $A/KAMERAPLAN.md $Z/stand/$K/
  for F in $A/ton/$K*.stimme.wav; do [ -e $F ] && python3 -c "import soundfile as s,sys; d,r=s.read(sys.argv[1]); s.write(sys.argv[2],d,r,format='FLAC',subtype='PCM_16')" $F $Z/stand/$K/ton/$(basename $F .wav).flac; done
  [ -e $A/ton/$KL.mix.wav ] || { echo "Szenen abgelegt, Ton fehlt noch: neue_folge.sh $K ton"; exit 0; }
  grep -qs '"elevenlabs"' $A/src/$K.zeit.json || echo "ACHTUNG: noch der Platzhalter-Sprecher. Fuer den fertigen Film zuerst: neue_folge.sh $K enno AUFNAHME.mp3"
  # nach dem Packen messen: lauteste Spitze hoechstens -1, sonst um den Unterschied leiser
  for DB in 0 -0.2 -0.4 -0.7 -1 -1.4 -1.8 -2.4; do ffmpeg -v error -y -i $A/ton/$KL.mix.wav -af volume=${DB}dB -c:a aac -b:a 256k $Z/stand/$K/$KL.mix.m4a </dev/null
    SP=$(ffmpeg -hide_banner -i $Z/stand/$K/$KL.mix.m4a -af ebur128=peak=true -f null - 2>&1 </dev/null | awk '/Peak:/{p=$2} END{print p}')
    awk -v p=$SP 'BEGIN{exit !(p<=-1.0)}' && break; done; echo "Tonspitze gepackt: $SP (Absenkung $DB dB)"
  echo "abgelegt. Sichern: (cd stand && zip -qr ../${K}_stand.zip $K) und die ZIP in den Chat schicken. Weiter: werkzeug/render_folge.sh $K vorschau ${L}" ;;
*) echo "unbekannt: $W"; exit 1 ;;
esac
