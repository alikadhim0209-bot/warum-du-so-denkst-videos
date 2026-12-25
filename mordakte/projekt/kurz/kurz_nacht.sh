# rendert alle aus kurz/reihe.txt nacheinander, ueberspringt fertige
for k in $(cat kurz/reihe.txt); do [ -f kurz/$k/$k.mp4 ] && continue
 python3 kurz_ton.py $k 2>&1 | tail -1; sh kurz_bau.sh $k 2>&1 | tail -4; done; echo ALLES
