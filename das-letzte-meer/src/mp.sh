#!/bin/bash
# mp.sh programm.py log [umgebung BILD=..]  -> beliebiges Blender-Programm mit Grafik-Umweg
cd "$(dirname "$0")"; LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache_$(grep -m1 flags /proc/cpuinfo | md5sum | cut -c1-6) ../v45/bin/python $1 > /dev/shm/$2.log 2>&1
