#!/bin/bash
# kette.sh : Kamera-Regel, rechnet hier nacheinander „Narben“ (alle Bilder), „Im Maul“ (nur drei Stellen), „Tuer“ (alle Bilder)
cd "$(dirname "$0")"; W=$PWD
export LP_CPU=icelake-server MESA_SHADER_CACHE_DIR=$W/hilf/cache_$(grep -m1 flags /proc/cpuinfo | md5sum | cut -c1-6)
bash lokal.sh n 1905 > /dev/shm/lokal_n.log 2>&1
if [ ! -d exr_m/frueher ]; then
  cp m_kamera.npz m_kamera_alt.npz; (cd src_m; LD_PRELOAD=$W/hilf/cpu.so ../v45/bin/python m_film.py plan) > /dev/shm/m_plan.log 2>&1
  mkdir -p exr_m/frueher fr_m_alt; for i in $(seq 0 78) $(seq 1315 1436) $(seq 2188 2231); do n=$(printf %04d $i); mv exr_m/$n.* exr_m/frueher/ 2>/dev/null; mv fr_m/$n.jpg fr_m_alt/ 2>/dev/null; done
fi
bash lokal_m.sh > /dev/shm/lokal_m.log 2>&1
bash lokal.sh d 1938 > /dev/shm/lokal_d.log 2>&1
echo KETTE ENDE > /dev/shm/kette.ende
