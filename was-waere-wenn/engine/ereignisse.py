#!/usr/bin/env python3
"""Fuehrt die Geraeusch-Listen der Teile zusammen: uebergabe/<epNN>/events_*.json -> build/<folge>/events.json
Aufruf: python3 engine/ereignisse.py <folge> uebergabe/<epNN>
Prueft: jedes Geraeusch und jede Musik liegt vor, jeder Teil bleibt in seinen Kapiteln, kein Kapitel ohne Toene."""
import sys, os, json, glob, collections
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); EP, U = sys.argv[1], sys.argv[2]
T = json.load(open(f'{R}/{EP}/timeline.json')); L = T['lines']; start = {}
for l in L: start.setdefault(l['ch'], l['t0'])
K = sorted(start, key=start.get); G = [start[k] for k in K] + [T['total']]
aus = dict(total=T['total'], sfx=[], mood=[], freeze=[], shots=[]); fehlt = set(); warn = []; woher = {}
for f in sorted(glob.glob(os.path.join(U if os.path.isabs(U) else f'{R}/{U}', 'events_*.json'))):
    d = json.load(open(f)); n = os.path.basename(f)
    if abs(d['total'] - T['total']) > .05: warn.append(f'{n}: total {d["total"]} statt {T["total"]}')
    for k in ('sfx', 'mood', 'freeze', 'shots'): aus[k] += d.get(k, [])
    for k in {str(s.get('id', '')).split('#')[0] for s in d['sfx']} & set(K):
        if woher.setdefault(k, n) != n: warn.append(f'{k}: Toene doppelt aus {woher[k]} und {n}')
    print(n, len(d['sfx']), 'Geraeusche', len(d['mood']), 'Stimmungen')
aus['sfx'].sort(key=lambda s: s['t']); aus['mood'].sort(key=lambda m: m[0]); aus['freeze'].sort()
for s in aus['sfx']:
    if s['name'] != 'stopp' and not os.path.exists(f'{R}/audio/sfx/{s["name"]}.wav'): fehlt.add('sfx/' + s['name'])
    k = str(s.get('id', '')).split('#')[0]
    if k in start and not start[k] - 1.5 <= s['t'] <= G[K.index(k) + 1] + 1.5: warn.append(f'{s["name"]} {s["id"]} bei {s["t"]:.1f} ausserhalb des Kapitels')
for t, m, _ in aus['mood']:
    if m != 'keine' and not os.path.exists(f'{R}/audio/musik/{m}.wav'): fehlt.add('musik/' + m)
z = collections.Counter(str(s.get('id', '')).split('#')[0] for s in aus['sfx'])
print('Kapitel ohne Toene:', [k for k in K if not z[k]] or 'keine'); print('Dateien fehlen:', sorted(fehlt) or 'keine')
for w in warn: print('!', w)
os.makedirs(f'{R}/build/{EP}', exist_ok=True); json.dump(aus, open(f'{R}/build/{EP}/events.json', 'w'))
print('gesamt', len(aus['sfx']), 'Geraeusche', len(aus['mood']), 'Stimmungen')
