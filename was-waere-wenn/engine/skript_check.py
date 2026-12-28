#!/usr/bin/env python3
"""Zahlen zum Skript: python3 engine/skript_check.py <folge>  (Woerter, Dauer, Satzlaengen, Dialoganteil, Kapitelzeiten, Formatfehler)"""
import sys, os, re, statistics as st
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); f = sys.argv[1]; f = f if os.path.isfile(f) else os.path.join(R, f, 'script.txt')
K, L, err = [], [], []
for i, ln in enumerate(open(f, encoding='utf8'), 1):
    ln = ln.strip()
    if ln.startswith('## '):
        if not re.match(r'## \d\d[a-z]? [a-z0-9]+$', ln): err.append(f'{i}: Kapitelname nur klein, ohne Umlaut/Leerzeichen: {ln}')
        K.append([ln[3:], 0, 0.])
    elif ln and ln[0] != '#':
        m = re.match(r'([A-Z]+): (.*?)(?:\s*\[p([\d.]+)\])?$', ln)
        if not m: err.append(f'{i}: Format: {ln[:60]}'); continue
        if re.search(r'\d', m[2]): err.append(f'{i}: Ziffer (ausschreiben): {ln[:70]}')
        if re.search(r'\[', m[2]): err.append(f'{i}: Klammer im Text: {ln[:70]}')
        w = len(m[2].split()); L.append((m[1], m[2], w)); K[-1][1] += w; K[-1][2] += w / 3.05 + .2 + float(m[3] or 0)
S = [len(s.split()) for _, t, _ in L for s in re.split(r'(?<=[.!?])\s+', t) if s.strip()]
W = sum(l[2] for l in L); D = sum(l[2] for l in L if l[0] != 'N'); sp = {}
for a, _, w in L: sp.setdefault(a, [0, 0]); sp[a][0] += 1; sp[a][1] += w
print(f'Woerter {W} (Ziel 2500-2900) | Dialog {100 * D / W:.0f} % (Ziel ~30) | Saetze {len(S)}, Median {st.median(S)} (7-8), bis 4 Woerter {100 * sum(s <= 4 for s in S) / len(S):.0f} % (~20), ab 16 Woerter {100 * sum(s >= 16 for s in S) / len(S):.0f} %')
print('Zeichen', sum(len(l[1]) for l in L), '| Sprecher:', ', '.join(f'{k} {v[0]}Z/{v[1]}W' for k, v in sorted(sp.items(), key=lambda x: -x[1][1]))); t = 0
for n, w, d in K: print(f'  {int(t // 60):2}:{int(t % 60):02}  {n:<16} {w:4} W  {d:5.1f} s'); t += d
print(f'  geschaetzte Laenge {int(t // 60)}:{int(t % 60):02}'); print('\n'.join(err) or 'Format in Ordnung')
