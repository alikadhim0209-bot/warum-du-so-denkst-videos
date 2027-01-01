#!/bin/bash
# mg.sh name T,T,.. -> Pruefbogen an diesen Stellen (Workbench)
cd "$(dirname "$0")"; LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache_$(grep -m1 flags /proc/cpuinfo | md5sum | cut -c1-6) timeout 400 ../v45/bin/python d_film.py grobl ../out/$1.jpg $2 > /dev/shm/$1.log 2>&1; grep -E "GROB|GEBAUT|Leute|Schwerter|Boden|Error|line [0-9]|KLINGE" /dev/shm/$1.log | grep -v "EGL\|access" | tail -9
