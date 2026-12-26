#!/bin/bash
# kampf_alles.sh  -> rendert alle fehlenden Bilder: ein Prozess von vorn, einer von hinten (je bis 5 GB Speicher, darum nur zwei).
# Abgestuerzte Einstellungen werden neu gestartet. Danach Look, am Ende wird nachgezaehlt.
cd "$(dirname "$0")"; PY=../v45/bin/python; V="F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11"; R="F11 F10 F9 F8 F7 F6 F5 F4 F3 F2 F1"
GES=$($PY -c "import sys; sys.argv=['x']; import kampf_post as P; A=P.looks(); print(sum(A[f]().nr() for f in A))" 2>/dev/null | tail -1)
for lauf in 1 2 3 4; do
  (for s in $V; do $PY kampf_film.py einer $s vor > /tmp/ka_v_$s.log 2>&1; done) &
  (for s in $R; do $PY kampf_film.py einer $s rueck > /tmp/ka_r_$s.log 2>&1; done) &
  wait; N=$(ls ../exr_k/F*_[0-9]*.json | wc -l); echo "Lauf $lauf: $N von $GES Bildern"; [ "$N" -ge "$GES" ] && break
done
for lauf in 1 2 3; do
  for k in 0 1 2; do $PY kampf_post.py alle $k 3 $V > /tmp/kp_$k.log 2>&1 & done; wait
  M=$(ls ../fr_k/F*.jpg | wc -l); echo "Look $lauf: $M von $GES Bildern"; [ "$M" -ge "$GES" ] && exit 0
done; exit 1
