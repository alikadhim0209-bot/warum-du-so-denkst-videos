#!/bin/sh
# flick.sh <film> <teil...>: wartet auf das Ende des Renderns, erneuert dann nur die genannten Teile (nach Bildtausch)
f=$1; shift; cd /home/user/doku; while pgrep -f "^sh lauf.sh $f " >/dev/null; do sleep 10; done
for n in "$@"; do rm -f $f/teile/$n.mp4 $f/teile/$n.mp4.lock; done; sh lauf.sh $f 1 >/dev/null; ls $f/teile/???.mp4 | wc -l
