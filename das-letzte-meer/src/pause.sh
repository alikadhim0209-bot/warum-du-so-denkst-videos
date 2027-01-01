#!/bin/bash
# pause.sh befehl..  -> Tuer-Rechner anhalten (Speicher frei), Test laufen lassen, dann weiter
cd "$(dirname "$0")"; L=$(pgrep -f "rechnen_d.sh vor" | head -1); [ -n "$L" ] && kill -STOP $L; P=$(pgrep -f "d_film.py render vor"); [ -n "$P" ] && kill $P; sleep 1
"$@"; [ -n "$L" ] && kill -CONT $L
