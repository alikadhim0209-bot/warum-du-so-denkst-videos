#!/bin/sh
# sh lauf.sh <dir> <arbeiter>
for w in $(seq 0 $(($2-1)));do nice node render.mjs $1 $w $2 > $1/log$w.txt 2>&1 & sleep 3;done;wait;tail -n 2 $1/log*.txt
