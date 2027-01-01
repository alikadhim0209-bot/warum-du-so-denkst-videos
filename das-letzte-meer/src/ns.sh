#!/bin/bash
# ns.sh -> Server neu starten, warten bis bereit
cd "$(dirname "$0")"; kill $(pgrep -f '^[^ ]*python n_server.py') 2>/dev/null; rm -f /dev/shm/nserver.log; sleep .5; (setsid nohup ./pause.sh ./mp.sh n_server.py nserver >/dev/null 2>&1 &)
for i in $(seq 100); do sleep 1; grep -q "^SERVER BEREIT" /dev/shm/nserver.log 2>/dev/null && { echo bereit $i; exit; }; grep -A14 "^Traceback" /dev/shm/nserver.log 2>/dev/null | tail -5 | cut -c1-300 | grep . && exit; done
