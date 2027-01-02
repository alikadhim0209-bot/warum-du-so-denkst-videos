#!/bin/bash
# nur die 245 neuen Bilder von „Im Maul“, ein Rechner (braucht mehr Speicher), danach Nachbearbeitung; alte Rohbilder bleiben liegen
cd "$(dirname "$0")"; W=$PWD; export LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$W/hilf/cache_$(grep -m1 flags /proc/cpuinfo | md5sum | cut -c1-6)
for k in $(seq 1 60); do [ "$(ls exr_m/*.json | wc -l)" -ge 2232 ] && break; (cd src_m; LD_PRELOAD=$W/hilf/cpu.so ../v45/bin/python m_film.py render vor 60) >> /dev/shm/lok_m.log 2>&1 || sleep 5; done
for k in 1 2 3; do [ "$(ls fr_m/*.jpg | wc -l)" -ge 2232 ] && break; (cd src_m; ../v45/bin/python m_post.py alle 0 1) >> /dev/shm/lok_m_post.log 2>&1; done; echo "FERTIG $(ls fr_m | wc -l)"
