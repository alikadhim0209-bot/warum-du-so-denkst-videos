#!/bin/bash
# kf.sh test "F1:0,20,40 F4:..."  -> parallel (3) kleine Probebilder, dann Bogen out/kb.jpg ; kf.sh sim "F2 F3 .."
cd "$(dirname "$0")"; PY=../v45/bin/python; rm -f /tmp/kf.log
if [ "$1" = sim ]; then echo $2 | tr ' ' '\n' | xargs -P 4 -I{} sh -c "$PY kampf_film.py sim {} > /tmp/sim_{}.log 2>&1"; echo FERTIG sim >> /tmp/kf.log; fi
if [ "$1" = test ]; then echo $2 | tr ' ' '\n' | xargs -P 3 -I{} sh -c 'a={}; ../v45/bin/python kampf_film.py test ${a%%:*} ${a##*:} '"$4"' > /tmp/t_${a%%:*}.log 2>&1'; $PY kampf_post.py test ../out/${3:-kb}.jpg $2 >> /tmp/kf_post.log 2>&1; echo FERTIG test >> /tmp/kf.log; fi
