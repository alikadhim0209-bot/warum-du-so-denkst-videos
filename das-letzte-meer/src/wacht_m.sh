#!/bin/bash
# haelt „Im Maul“ am Laufen: startet fehlende Programme neu; endet, wenn alles fertig ist oder nach MIN Minuten
W=/tmp/claude-0/s/312061031910/scratchpad/anime; cd $W/src_m; MIN=${1:-110}; E=$(( $(date +%s)+MIN*60 ))
lauf(){ pgrep -f "^[^ ]*bash [^ ]*rechnen.sh $1" >/dev/null; }
while [ $(date +%s) -lt $E ]; do
  J=$(ls ../exr_m/*.json | wc -l); B=$(ls ../fr_m/*.jpg | wc -l)
  [ $B -ge 2232 ] && { echo FERTIG; break; }
  if [ $J -lt 2232 ]; then for r in vor rueck; do lauf $r || { setsid nohup bash $W/src_m/rechnen.sh $r >/dev/null 2>&1 & sleep 45; }; done; fi
  pgrep -f '^[^ ]*python klein.py ../exr_m' >/dev/null || setsid nohup nice -n 5 ../v45/bin/python klein.py ../exr_m endlos >/dev/null 2>&1 &
  pgrep -f '^[^ ]*python m_post.py' >/dev/null || setsid nohup ../v45/bin/python m_post.py alle 0 1 >> /dev/shm/mpost.log 2>&1 &
  sleep 60
done
date -u +%H:%M; echo "roh $(ls ../exr_m/*.json | wc -l) fertig $(ls ../fr_m/*.jpg | wc -l) von 2232"; free -m | sed -n 2p; df -h /tmp | tail -1
