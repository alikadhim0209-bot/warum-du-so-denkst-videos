#!/bin/sh
# schlange.sh <film>: wartet, bis dessen Rendern vorbei ist, rendert danach alle freigegebenen Filme (Datei <film>/bereit)
cd /home/user/doku; while pgrep -f "lauf.sh $1 " >/dev/null; do sleep 20; done
leer=0; while [ $leer -lt 900 ]; do los=0
 for d in geiseln rafah somerton zodiac hauser; do if [ -f $d/bereit ] && mkdir $d/.belegt 2>/dev/null; then los=1; leer=0; echo "$(date -u +%T) start $d"; mkdir -p $d/teile; sh lauf.sh $d 2 > $d/lauf.log 2>&1; echo "$(date -u +%T) ende $d"; break; fi; done
 [ $los = 0 ] && { leer=$((leer+1)); sleep 20; }; done
