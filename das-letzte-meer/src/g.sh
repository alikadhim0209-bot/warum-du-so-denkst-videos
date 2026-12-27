#!/bin/bash
# g.sh name t0 t1 dt -> schneller Pruefbogen
cd "$(dirname "$0")"; LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache timeout 112 ../v45/bin/python k2_film.py grob ../out/$1.jpg $2 $3 $4 > /dev/shm/$1.log 2>&1; grep -E "GROB|Error|line [0-9]" /dev/shm/$1.log | grep -v "EGL\|access" | tail -4
