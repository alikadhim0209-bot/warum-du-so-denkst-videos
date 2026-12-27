#!/bin/bash
# f.sh log zeiten -> feine Einzelbilder
cd "$(dirname "$0")"; LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache timeout ${ZEIT:-900} ../v45/bin/python k2_film.py fein $2 > /dev/shm/$1.log 2>&1; grep -hE "^R |STOFF|Error" /dev/shm/$1.log | grep -v EGL
