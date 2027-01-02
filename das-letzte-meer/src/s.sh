#!/bin/bash
# s.sh LOGNAME programm.py argumente...   (Blender mit passender CPU-Einstellung)
cd "$(dirname "$0")"; L=$1; shift; LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache_$(grep -m1 flags /proc/cpuinfo | md5sum | cut -c1-6) ../v45/bin/python "$@" > /dev/shm/$L.log 2>&1; r=$?; grep -vE "EGL|Read prefs|access|^$|INFO|Saved|Fra:|^ Time" /dev/shm/$L.log | tail -${ZEILEN:-12}; exit $r
