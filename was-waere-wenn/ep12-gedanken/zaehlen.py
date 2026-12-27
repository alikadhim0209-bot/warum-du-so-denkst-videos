#!/usr/bin/env python3
"""Zaehlt die gesprochenen Zeichen je Stimme. Aufruf: python3 zaehlen.py [script.txt]
Gezaehlt wird nur der Text, der an ElevenLabs geht: ohne Sprechernamen, [p..], Kapitel und #-Zeilen."""
import re, sys, collections, pathlib
f = sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).with_name('script.txt')
z, w, n, pause, kap = collections.Counter(), collections.Counter(), collections.Counter(), 0, 0
for l in open(f, encoding='utf-8'):
    l = l.strip()
    if l.startswith('## '): kap += 1
    if not l or l.startswith('#'): continue
    m = re.match(r'([A-Z_0-9]+):\s*(.*)$', l)
    if not m: sys.exit('Unklare Zeile: ' + l)
    pause += sum(float(p) for p in re.findall(r'\[p([\d.]+)\]', m[2]))
    t = re.sub(r'\s*\[p[\d.]+\]', '', m[2]).strip()
    z[m[1]] += len(t); w[m[1]] += len(t.split()); n[m[1]] += 1
for s, c in z.most_common(): print(f'{s:15}{n[s]:4} Zeilen {w[s]:5} Woerter {c:6} Zeichen')
W, Z = sum(w.values()), sum(z.values())
print(f'GESAMT         {sum(n.values()):4} Zeilen {W:5} Woerter {Z:6} Zeichen | {kap} Kapitel | Pausen {pause:.0f} s')
for v in (165, 185): print(f'  bei {v} Woertern/min + Pausen + 0,12 s je Zeile: {(W / v * 60 + pause + .12 * sum(n.values())) / 60:.1f} min')
