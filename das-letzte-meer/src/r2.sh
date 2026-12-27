#!/bin/bash
# schnelle, sichere Einstellung fuer den Rechner hier; Aufruf: r2.sh <log> <argumente fuer k2_film.py>
cd "$(dirname "$0")"; L=$1; shift; export MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server; exec ../v45/bin/python k2_film.py "$@" > /dev/shm/$L.log 2>&1
