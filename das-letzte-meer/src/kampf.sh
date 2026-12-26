#!/bin/bash
# kampf.sh "nummern" [hand|gross] : Kampfbilder, 3 gleichzeitig
cd "$(dirname "$0")"; echo $1 | tr ' ' '\n' | xargs -P 3 -I{} sh -c 'timeout 200 ../v45/bin/python t_kampf.py {} '"$2"' > /tmp/k{}'"$2"'.log 2>&1'; echo "FERTIG $2" >> /tmp/kampf.log
