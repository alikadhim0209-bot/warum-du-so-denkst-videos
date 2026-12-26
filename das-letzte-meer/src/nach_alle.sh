#!/bin/bash
# Nach kampf_rest.sh: Gesicht, Narben und Maul in die aelteren Bilder einsetzen, wichtigste Einstellungen zuerst, zwei Prozesse
cd "$(dirname "$0")"; PY=../v45/bin/python
while pgrep -f kampf_rest.sh > /dev/null; do sleep 4; done
for s in F11 F9 F2 F1 F5 F7 F6 F3 F4 F8 F10; do
  for k in 0 1; do ( for r in 1 2 3 4; do $PY gesicht_nach.py $s $k 2 > /tmp/gn_${s}_$k.log 2>&1; done ) & done; wait
  echo "$s: $(ls ../exr_k/m/${s}_*.json 2>/dev/null | wc -l) Ausschnitte $(date +%T)"
done
