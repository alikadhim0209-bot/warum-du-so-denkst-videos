#!/bin/bash
# dt.sh name T,T,..  -> Testbilder „Die Tuer“ (halbe Groesse), dann Look; ../out/name.jpg
cd "$(dirname "$0")"; N=$1; A=$2; nice -n 5 ./dm.sh t_$N test $A
../v45/bin/python d_post.py test ../out/$N.jpg $A 2>&1 | tail -3; grep -hE "Error|line [0-9]" /dev/shm/t_$N.log | grep -v "EGL\|access\|INFO" | tail -5; grep -h "^R " /dev/shm/t_$N.log | awk '{print $4,$6,$8}' | tr '\n' ';'
