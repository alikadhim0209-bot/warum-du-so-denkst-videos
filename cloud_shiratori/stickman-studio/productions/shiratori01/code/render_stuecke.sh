#!/bin/bash
# shiratori01: Stil 3D-PLASTISCH, HIGH + scharf (ss=2), Stuecke zu 600 Bildern NUR ueber die Render-Warteschlange (max. 2 Renders PC-weit),
# Haengeschutz (timeout + 3 Versuche, Bildzahl-Pruefung).   bash code/render_stuecke.sh [von1 von2 ...]  -> ausgabe/stuecke/s_<von>.mp4
cd "$(dirname "$0")/.."
R=C:/Users/Alika/.claude/vorlagen/threejs/render/render.mjs
Q=C:/Users/Alika/.claude/vorlagen/render_warteschlange.mjs
PARAM="o=q:${QP:-HIGH};ss:2;v2:alle+kino;welt:plastisch;pst:1;fh:0.2"
N=$(python -c "import json;print(json.load(open('daten/film.json'))['info']['bilder'])")
mkdir -p ausgabe/stuecke
LISTE=${@:-$(seq 0 600 $((N-1)))}
for von in $LISTE; do
  n=$(( von+600 > N ? N-von : 600 ))
  sek=$(python -c "print($n/30)")
  f=ausgabe/stuecke/s_$(printf %04d $von).mp4
  s=$(date +%s)
  for versuch in 1 2 3; do
    timeout 1800 node $Q node $R . --von $von --sekunden $sek --param "$PARAM" --aus $f > ausgabe/stuecke/s_$von.log 2>&1
    k=$(ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 $f 2>/dev/null)
    [ "$k" = "$n" ] && break
    echo "Stueck $von Versuch $versuch: $k/$n Bilder"
  done
  echo "Stueck $von fertig: $k/$n Bilder in $(( $(date +%s)-s )) s"
done
