#!/bin/bash
# mt.sh name T,T,..|T,T,.. -> Testbilder (halbe Groesse) in zwei Prozessen, dann Look; ../out/name.jpg
cd "$(dirname "$0")"; N=$1; A=$2; B=$3; ./mm.sh t_$N.a test $A gross & [ -n "$B" ] && ./mm.sh t_$N.b test $B gross & wait
../v45/bin/python m_post.py test ../out/$N.jpg $A${B:+,$B} 2>&1 | tail -3; grep -hE "Error|line [0-9]|PASST" /dev/shm/t_$N.*.log | grep -v "EGL\|access" | tail -5; grep -h "^R " /dev/shm/t_$N.*.log | awk '{print $4,$6}' | tr '\n' ';'
