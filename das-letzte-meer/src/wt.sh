#!/bin/bash
# nt.sh name T,T [freie Kamera] -> echte Bilder (halbe Groesse) ueber den Server, dann Look
cd "$(dirname "$0")"; rm -f ../exr_w/t/*; ./wa.sh test "$1" "$2" $3; ../v45/bin/python w_post.py test ../out/$1.jpg $2 2>&1 | tail -3; grep "^R " /dev/shm/wserver.log | tail -2
