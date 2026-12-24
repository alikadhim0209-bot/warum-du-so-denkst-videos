"""Loescht einmalig die Bilder der korrigierten Einstellungen (film/klassentreffen-neu.txt, Zeilen "von-bis", bis ausschliesslich), danach teil-klassentreffen.sh erneut starten.   python3 neu-klassentreffen.py <build> [2 = zweite Liste]"""
import sys, os
B = sys.argv[1]; L = sys.argv[2] if len(sys.argv) > 2 else ''; H = os.path.dirname(os.path.abspath(__file__)); m = B + '/neu-erledigt' + L
if os.path.exists(m): raise SystemExit('schon geloescht, einfach teil-klassentreffen.sh weiterlaufen lassen')
n = 0
for z in open(H + f'/klassentreffen-neu{L}.txt'):
    a, b = map(int, z.split('-'))
    for i in range(a, b):
        p = f'{B}/bilder/{i:05d}.jpg'
        if os.path.exists(p): os.remove(p); n += 1
open(m, 'w').write(str(n)); print(n, 'Bilder geloescht')
