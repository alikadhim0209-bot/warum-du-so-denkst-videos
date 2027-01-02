#!/bin/bash
# ptest.sh T,T T,T ... : EEVEE-Testbilder in kleinen Gruppen (Speicher), dann nachbearbeitet nach out/pt.jpg
cd "$(dirname "$0")"; A=""
for g in "$@"; do for v in 1 2; do POOL=128 ZEILEN=4 ./s.sh pt p_film.py ${ART:-test} $g | grep "^R \|Error:.*Python\|Traceback"; n=$(grep -c "^R " /dev/shm/pt.log); [ $n -ge $(echo $g | tr ',' '\n' | wc -l) ] && break; done; A="$A,$g"; done
../v45/bin/python p_post.py test ../out/${ZIEL:-pt}.jpg ${A#,} 2>&1 | tail -5; echo PTEST ENDE
