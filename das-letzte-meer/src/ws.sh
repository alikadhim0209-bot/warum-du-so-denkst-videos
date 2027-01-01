#!/bin/bash
# ns.sh -> Server neu starten, warten bis bereit
cd "$(dirname "$0")"; kill $(pgrep -f '^[^ ]*python w_server.py') 2>/dev/null; rm -f /dev/shm/wserver.log; sleep .5; (setsid nohup ./pause.sh ./mp.sh w_server.py wserver >/dev/null 2>&1 &)
for i in $(seq 100); do sleep 1; grep -q "^SERVER BEREIT" /dev/shm/wserver.log 2>/dev/null && { echo bereit $i; exit; }; grep -A14 "^Traceback" /dev/shm/wserver.log 2>/dev/null | tail -5 | cut -c1-300 | grep . && exit; done
