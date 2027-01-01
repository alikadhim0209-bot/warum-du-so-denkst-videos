#!/bin/bash
# w.sh teil [teil..] -> Proben gleichzeitig rechnen (hoechstens zwei zugleich)
cd "$(dirname "$0")"; while [ $# -gt 0 ]; do P=""; for w in $1 $2; do LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache_$(grep -m1 flags /proc/cpuinfo | md5sum | cut -c1-6) timeout 110 ../v45/bin/python m_wprobe.py $w ../out/wp_$w.jpg > /dev/shm/wp_$w.log 2>&1 & P="$P $!"; done; wait $P; for w in $1 $2; do echo "== $w"; grep -vE "EGL|Read prefs|access|^$" /dev/shm/wp_$w.log | tail -5; done; shift; shift 2>/dev/null; done
