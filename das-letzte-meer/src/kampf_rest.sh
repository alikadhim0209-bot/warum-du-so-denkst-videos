#!/bin/bash
# nur die fehlenden Vollbilder rendern (zwei Prozesse, vor und rueck), ohne Look
cd "$(dirname "$0")"; PY=../v45/bin/python
for lauf in 1 2 3 4; do
  (for s in F3 F4 F5 F6 F7 F8 F9 F10; do $PY kampf_film.py einer $s vor > /tmp/ka_v_$s.log 2>&1; done) &
  (for s in F10 F9 F8 F7 F6 F5 F4 F3; do $PY kampf_film.py einer $s rueck > /tmp/ka_r_$s.log 2>&1; done) &
  wait; N=$(ls ../exr_k/F*_[0-9]*.json | wc -l); echo "Lauf $lauf: $N von 855"; [ "$N" -ge 855 ] && exit 0
done; exit 1
