"""python3 film/tonpruefe.py <nur Effekte>.wav <ereignisse>.json   Prueft, ob jedes Geraeusch genau auf seiner Bewegung sitzt.
ereignisse = [[t im Bild, Name], ...]: alle Schritte (gibt Schritte.setze zurueck) und jede Handlung (Tuer zu, Schalter, Abstellen, Klopfen, Aufprall ...). Erlaubt sind 42 ms (ein Bild). Die Tonspur dafuer ohne Stimme und Musik ausgeben."""
import json, sys, numpy as np
from schritte import lade, huelle
x = lade(sys.argv[1]); h = np.convolve(huelle(x), np.ones(4)/4, 'same'); E = json.load(open(sys.argv[2])); schlecht = 0; D = []
Z = sorted(q[0] for q in E)
for t, n, *_ in E:
    i = int(t*1000); vo = max([q for q in Z if q < t - .001], default=-9); na = min([q for q in Z if q > t + .001], default=1e9); a, b = max(1, i - min(130, int((t - vo)*650))), min(len(h) - 1, i + min(131, int((na - t)*650)))
    if b - a < 20: continue
    st = np.array([h[min(len(h) - 1, j + 8)] - h[max(0, j - 14):max(1, j - 2)].mean() for j in range(a, b)]); gr = max(st.max(), 0)   # Anstieg der Lautstaerke; nur kraeftige Anschlaege zaehlen, kein Nachklappern
    K = [j for j in range(1, len(st) - 1) if st[j] >= st[j - 1] and st[j] > st[j + 1] and st[j] > .55*gr and st[j] > .004*h.max()]
    if not K: print(f'FEHLT   {t:7.2f}  {n}: kein Anschlag im Ton'); schlecht += 1; continue
    d = min((a + j + 4 - i for j in K), key=abs); D.append(d)
    if abs(d) > 42: print(f'VERSATZ {t:7.2f}  {n}: {d:+d} ms'); schlecht += 1
print(f'{len(E)} Ereignisse, {len(D)} gefunden, mittlerer Versatz {np.mean(np.abs(D)) if D else 0:.0f} ms, groesster {max(map(abs, D)) if D else 0} ms:', 'bestanden' if not schlecht else f'{schlecht} FEHLER'); sys.exit(1 if schlecht else 0)
