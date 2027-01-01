#!/bin/bash
# lt.sh programm.py log ausgabe.jpg -> Test losgeloest mit Pause der Tuer, wartet hoechstens 100 s
cd "$(dirname "$0")"; rm -f "$3"; (setsid nohup ./pause.sh ./mp.sh $1 $2 >/dev/null 2>&1 &); for i in $(seq 100); do sleep 1; [ -f "$3" ] && { sleep .5; echo da $i; exit; }; grep -A14 "^Traceback" /dev/shm/$2.log 2>/dev/null | tail -4 | cut -c1-300 | grep . && exit; done; echo laeuft noch
