#!/bin/bash
# mm.sh log args.. -> m_film.py im Vordergrund mit Grafik-Umweg
cd "$(dirname "$0")"; L=$1; shift; LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache_$(grep -m1 flags /proc/cpuinfo | md5sum | cut -c1-6) ../v45/bin/python m_film.py "$@" > /dev/shm/$L.log 2>&1
