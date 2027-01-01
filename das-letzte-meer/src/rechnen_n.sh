#!/bin/bash
# rechnen_n.sh vor|rueck  -> rechnet, bis alle Bilder da sind; startet neu, wenn der Speicher voll laeuft
cd "$(dirname "$0")"; export LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache_$(grep -m1 flags /proc/cpuinfo | md5sum | cut -c1-6)
for n in $(seq 1 200); do
  [ -f ../exr_n/HALT ] && break
  [ "$(ls ../exr_n/*.json 2>/dev/null | wc -l)" -ge 1905 ] && break
  ../v45/bin/python n_film.py render $1 9999 >> /dev/shm/rn_$1.log 2>&1 || sleep 5
done
echo ENDE >> /dev/shm/rn_$1.log
