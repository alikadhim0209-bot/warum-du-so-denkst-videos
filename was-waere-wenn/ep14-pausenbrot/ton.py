#!/usr/bin/env python3
"""Folge 14: Geraeuschlisten beider Teile zusammenfuehren (B: Kapitel 01 bis 06, C: 07 bis 11) -> build/ep14-pausenbrot/events.json
Raumklaenge, die Teil B je Einstellung als einzelnes Geraeusch gesetzt hat, werden zu durchgehendem 'raum'.
  python3 ep14-pausenbrot/ton.py && GRENZE=0.78 python3 engine/mix11.py ep14-pausenbrot"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); U = R + '/uebergabe/ep14/'
B, C = (json.load(open(U + f'events_{x}.json')) for x in 'bc'); G = next(s[1] for s in C['shots'] if s[0] == 'sonntag#1') - .02
sfx = [q for q in B['sfx'] if q['t'] < G and not q['name'].startswith('r_') and q['name'] != 'raum'] + [q for q in C['sfx'] if q['t'] >= G]
stand = {}
for i, t0, d, _ in B['shots']:
    if t0 >= G: break
    r = [(q['t'], q['was'], q['vol'], q.get('dumpf') or 0) for q in B['sfx'] if q['id'] == i and q['name'] == 'raum'] + [(max(t0, q['t']), q['name'], min(1.4, q['vol'] * (3 if q['name'] == 'r_muellauto' else 2.2)), q.get('dumpf') or 0) for q in B['sfx'] if q['id'] == i and q['name'].startswith('r_')]
    if not r: continue
    stand = {}
    for t in sorted({round(x[0], 2) for x in r}):
        stand.update({w: (v, du) for a, w, v, du in r if round(a, 2) == t}); sfx += [dict(name='raum', t=t, vol=v, was=w, dumpf=du, id=i) for w, (v, du) in stand.items()]
sfx.append(dict(name='hall', t=0, vol=1, was='aussen', id='muellauto#1'))
S = {s[0]: s[1] for s in B['shots']}
for i, h in (('mathe#1', 'flur'), ('aufessen#1', 'aussen')): sfx.append(dict(name='hall', t=S[i] + .001, vol=1, was=h, id=i))
sfx = [q for q in sfx if not (q['name'] == 'hall' and q['id'].startswith('mathe#') and q['was'] == 'zimmer')]
for q in sfx:
    if q['name'] == 'hall' and q['was'] == 'draussen': q['was'] = 'aussen'
mood = [m for m in B['mood'] if m[0] < G] + [m for m in C['mood'] if m[0] >= G]; shots = [s for s in B['shots'] if s[1] < G] + [s for s in C['shots'] if s[1] >= G]
json.dump(dict(total=C['total'], sfx=sorted(sfx, key=lambda q: q['t']), mood=mood, freeze=[], shots=shots), open(R + '/build/ep14-pausenbrot/events.json', 'w'))
print(len(shots), 'Einstellungen', len(sfx), 'Klaenge', len(mood), 'Stimmungen')
