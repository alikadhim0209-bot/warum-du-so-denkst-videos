#!/bin/bash
# lokal.sh n|d ANZAHL : rechnet den Film hier mit zwei Programmen, bearbeitet fertige Bilder gleich nach und legt Rohbilder weg (Platz)
F=$1; N=$2; cd "$(dirname "$0")"; W=$PWD; S=$W/src_$F; [ "$F" = n ] && HA=n_haare.npy
export LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$W/hilf/cache_$(grep -m1 flags /proc/cpuinfo | md5sum | cut -c1-6)
lauf(){ while [ ! -f $W/exr_$F/HALT ] && [ "$(ls $W/exr_$F/*.json 2>/dev/null | wc -l)" -lt $N ]; do
  while [ "$(df --output=avail -BM / | tail -1 | tr -dc 0-9)" -lt 1800 ]; do sleep 20; done
  (cd $S; LD_PRELOAD=$W/hilf/cpu.so ../v45/bin/python ${F}_film.py render $1 60) >> /dev/shm/lok_${F}_$1.log 2>&1 || sleep 5; done; }
lauf vor & A=$!; sleep 25; lauf rueck & B=$!
while true; do
  L=$(kill -0 $A 2>/dev/null || kill -0 $B 2>/dev/null && echo ja)
  (cd $S; ../v45/bin/python ${F}_post.py alle 0 1) >> /dev/shm/lok_${F}_post.log 2>&1
  for j in $W/fr_$F/*.jpg; do e=$W/exr_$F/$(basename $j .jpg).exr; [ -s $j ] && [ -f $e ] && rm -f $e; done
  [ -z "$L" ] && break; sleep 15
done; echo "FERTIG $(ls $W/fr_$F | wc -l)"
