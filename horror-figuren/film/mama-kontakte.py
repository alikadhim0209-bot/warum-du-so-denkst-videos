"""Bodenkontakte aus spuren.json (film/mama-spuren.js): jeder Aufsatz von Fuss oder Hand, der im Bild geschieht, mit Zeit, Figur, Glied, Szene, Entfernung, Richtung.
python3 film/mama-kontakte.py <bau> -> <bau>/kontakte.json = [[Filmsekunde, Figur, Glied, Szene, Entfernung m, Richtung -1..1, Wucht 0..1], ...]"""
import json, sys, numpy as np
GL = ['LF', 'RF', 'LH', 'RH', 'Kopf', 'bLF', 'bRF', 'bLH', 'bRH', 'bKopf']; WUND = {}
def kontakte(B):
    S = json.load(open(B + '/spuren.json')); R = []; F = {}
    for n, sz, c, f in S:
        for nm, g in f.items():
            if nm == 'k' or c is None: continue
            F.setdefault(nm, []).append((n, sz, c, g))
    for nm, L in F.items():
        # zusammenhaengende Stuecke
        st = [[L[0]]]
        for a, b in zip(L, L[1:]):
            if b[0] - a[0] > 1: st.append([])
            st[-1].append(b)
        for Q in st:
            if len(Q) < 5: continue
            glieder = [i for i in range(len(Q[0][3])) if i not in (4, 9) and (i in (0, 1) or nm == 'doppel' and i in (2, 3, 5, 6, 7, 8)) and Q[0][3][i]]
            P = {i: np.array([q[3][i] for q in Q]) for i in glieder}; fuss = np.min([P[i][:, 1] for i in glieder if i in (0, 1, 5, 6)], axis=0)
            for i in glieder:
                y = P[i][:, 1]; y = np.convolve(np.pad(y, 1, 'edge'), [.25, .5, .25], 'valid'); letzt = -99; hand = i in (2, 3, 7, 8)
                for k in range(3, len(y) - 2):
                    a = max(0, k - 14); hub = y[a:k + 1].max() - y[k]
                    if hub < (.030 if not hand else .05) or k - letzt < 5: continue
                    faellt = y[k - 1] - y[k] > .0045 or y[k - 2] - y[k] > .010; ruht = abs(y[min(k + 1, len(y) - 1)] - y[k]) < .006 and abs(y[min(k + 2, len(y) - 1)] - y[k]) < .012
                    galopp = hub > .10 and y[k] <= y[k - 1] and y[k] < y[k + 1] and y[k] <= y[max(0, k - 24):k + 25].min() + .07   # schneller Lauf: der Fuss ist nur einen Augenblick am Boden
                    if not (faellt and ruht or galopp): continue
                    if hand and y[k] - fuss[k] > .16: continue
                    if not hand and y[k] - np.min(fuss[max(0, k - 3):k + 4]) > .30: continue
                    letzt = k; n, sz, c, g = Q[k]; d = P[i][k] - np.array(c[:3]); weit = float(np.linalg.norm(d)); re = float(d[0]*c[3] + d[2]*c[4]); v = (y[a:k + 1].max() - y[k])
                    R.append([round(n/30, 3), nm, GL[i], sz, round(weit, 2), round(float(np.clip(re/max(weit, .6), -1, 1)), 2), round(float(min(1, .35 + 2.2*v)), 2)])
    R.sort(); json.dump(R, open(B + '/kontakte.json', 'w')); return R
if __name__ == '__main__':
    R = kontakte(sys.argv[1]); from collections import Counter
    for (s, f), n in Counter((r[3], r[1]) for r in R).items(): print(s, f, n, ' '.join(f'{r[0]:.2f}{r[2]}' for r in R if r[3] == s and r[1] == f)[:150])
