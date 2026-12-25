#!/bin/sh
# sh reihe.sh <arbeiter> <film>... : rendert Filme nacheinander, raeumt Sperren toter Prozesse weg, wiederholt, bis alle Teile da sind
N=$1;shift
for d in "$@";do for v in 1 2 3 4;do
 for l in $d/teile/*.lock;do [ -e "$l" ]||continue;p=$(tr -dc 0-9 <"$l");kill -0 "$p" 2>/dev/null||rm -f "$l" "${l%.lock}.tmp.mp4";done
 S=$(python3 -c "import json,math;p=json.load(open('$d/plan.json'));print(math.ceil(p['total']*p['FPS']/300))");H=$(ls $d/teile 2>/dev/null|grep -c '^[0-9]*\.mp4$')
 echo "$(date +%H:%M) $d $H/$S";[ "$H" -ge "$S" ]&&break
 sh lauf.sh $d $N;done;done
