#!/bin/bash
# Farben und Effekte: zuerst die Einstellungen von hinten (brauchen keine Ausschnitte), dann jede andere, sobald nach_alle.sh sie gemeldet hat ($1 = dessen Ausgabe)
cd "$(dirname "$0")"; PY=../v45/bin/python; AUS=$1
$PY kampf_post.py alle 0 1 F3 F4 F8 F10; echo "F3 F4 F8 F10 Farben fertig $(date +%T)"
for s in F11 F9 F2 F1 F5 F7 F6; do
  until grep -q "^$s:" "$AUS"; do sleep 5; done
  $PY kampf_post.py alle 0 1 $s; echo "$s Farben fertig $(date +%T) $(ls ../fr_k/${s}_*.jpg | wc -l)"
done
