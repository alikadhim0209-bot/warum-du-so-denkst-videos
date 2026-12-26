#!/bin/bash
# alle.sh "nummern" [weitere Argumente] : Buesten rendern, 4 gleichzeitig
cd "$(dirname "$0")"; N="$1"; shift
echo $N | tr ' ' '\n' | xargs -P 4 -I{} sh -c 'timeout 115 ../v45/bin/python t_bueste.py {} '"$*"' > /tmp/f{}.log 2>&1'
for n in $N; do grep -hE "Error:|File \"/tmp|ENDE" /tmp/f$n.log | sed "s/^/$n: /"; done
