#!/bin/bash
# nt.sh name T,T [freie Kamera] -> echte Bilder (halbe Groesse) ueber den Server, dann Look
cd "$(dirname "$0")"; rm -f ../exr_n/t/*; ./na.sh test "$1" "$2" $3; ../v45/bin/python n_post.py test ../out/$1.jpg $2 2>&1 | tail -3; grep "^R " /dev/shm/nserver.log | tail -2
