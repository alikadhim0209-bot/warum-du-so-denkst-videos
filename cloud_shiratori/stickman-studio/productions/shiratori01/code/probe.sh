#!/bin/bash
# shiratori01: Probebilder (PNG) aus daten/film_probe.json ueber die Warteschlange.  QP=PREVIEW|HIGH  bash code/probe.sh [bild ...]
cd "$(dirname "$0")/.."
R=C:/Users/Alika/.claude/vorlagen/threejs/render/render.mjs
Q=C:/Users/Alika/.claude/vorlagen/render_warteschlange.mjs
mkdir -p ausgabe/probe
LISTE=${@:-$(python -c "import json;print(' '.join(str(i) for i in range(len(json.load(open('daten/film_probe.json'))['bilder']))))")}
for i in $LISTE; do
  node $Q node $R . --bild $i --param "o=q:${QP:-PREVIEW};ss:2;v2:alle+kino;welt:plastisch;pst:1;fh:0.2;film:probe" --aus ausgabe/probe/p_$i.png > ausgabe/probe/p_$i.log 2>&1
done
ls -la ausgabe/probe/*.png
