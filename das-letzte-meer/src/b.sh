#!/bin/bash
# b.sh log skript [..] -> irgendein Blender-Skript mit dem Prozessor-Trick im Hintergrund
cd "$(dirname "$0")"; L=$1; shift; LD_PRELOAD=$PWD/../hilf/cpu.so LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$PWD/../hilf/cache nohup ../v45/bin/python "$@" > /dev/shm/$L.log 2>&1 &
