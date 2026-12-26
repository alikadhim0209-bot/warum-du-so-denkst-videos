#!/bin/bash
# waffen.sh "nummern" [gross] : Waffenbilder rendern, 4 gleichzeitig
cd "$(dirname "$0")"; N="$1"; shift; P="${P:-waffen.py}"; L="${L:-w}"
echo $N | tr ' ' '\n' | xargs -P 4 -I{} sh -c 'timeout 100 ../v45/bin/python '"$P"' {} '"$*"' > /tmp/'"$L"'{}.log 2>&1'
for n in $N; do grep -hE "Error|File \"/tmp|ENDE" /tmp/$L$n.log | grep -v EGL | sed "s/^/$n: /"; done
