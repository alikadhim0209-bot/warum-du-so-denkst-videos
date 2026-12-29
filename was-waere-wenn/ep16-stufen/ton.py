#!/usr/bin/env python3
"""Folge 16: Geraeuschlisten beider Teile zusammenfuehren (F: Kapitel 01 bis 06, G: 07 bis 12) -> build/ep16-stufen/events.json
Doppelte Klaenge (dieselbe Stufe in mehreren Einstellungen) fallen weg. Die Schallplatte laeuft als Raumklang: im Keller nah, oben dumpf.
  python3 ep16-stufen/ton.py && GRENZE=0.78 python3 engine/mix11.py ep16-stufen"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); U = R + '/uebergabe/ep16/'
F, C = (json.load(open(U + f'events_{x}.json')) for x in 'fg'); G = next(s[1] for s in C['shots'] if s[0] == 'elfte#1') - .02
shots = [s for s in F['shots'] if s[1] < G] + [s for s in C['shots'] if s[1] >= G]
alle = [q for q in F['sfx'] if q['t'] < G] + [q for q in C['sfx'] if q['t'] >= G]
mood = sorted([m for m in F['mood'] if m[0] < G] + [m for m in C['mood'] if m[0] >= G])
for q in alle:
    if q['name'] == 'wind': q.update(name='r_sturmwind', dauer=q.get('dauer') or 2.5)  # Dachluke
for q in alle:
    if q['name'].startswith('r_') and q['name'] != 'r_sturmwind': q.update(was=q['name'], name='raum', vol=q['vol'] * 1.3)  # Teil F: Raumklang als Geraeusch
kap = lambda i: i.split('#')[0]; nr = lambda i: int(i.split('#')[1])
# --- Doppelte weg, je Kapitel und Klang; Stufen beim Tragen steigen, beim Hinabgehen fallen sie
sfx, da = [], set()
for q in sorted((q for q in alle if q['name'] not in ('raum', 'hall') and not (q['name'] == 'stopp' and q.get('was') == 'schallplatte')), key=lambda q: q['t']):
    s = (q['name'], round(q['t'], 1)); s2 = (q['name'], round(q['t'] - .05, 1))
    if q['name'] in ('stufe', 'aelter', 'juenger') and (s in da or s2 in da): continue
    da.add(s); sfx.append(dict(q))
for k, n, d in (('hoch', 'aelter', 1), ('knie', 'juenger', -1)):
    r = [q for q in sfx if kap(q['id']) == k and q['name'] == n and not (k == 'knie' and q['t'] < 370)]
    for i, q in enumerate(r): q['halbton'] = d * i
for q in sfx:  # Herz bleibt im Hintergrund, solange Oma ihren Satz sagt
    if q['name'] == 'herz' and kap(q['id']) == 'knie' and q['t'] > 384: q['vol'] = .3
# --- Raum je Einstellung, dazu die Platte
stueck = lambda t: next((m[1] for m in reversed(mood) if m[0] <= t + .01), 'keine')
HALL = dict(r_flur='flur', r_treppenhaus='flur', r_kohlenkammer='flur', r_keller='zimmer', r_garten='aussen'); letzt = {}; hall = None; ab = next((q['t'] for q in alle if q['name'] == 'platte_ende'), 1e9)
gehen = {i: n for n, i in enumerate(f'knie#{x}' for x in range(12, 19))}
for i, t0, d, _ in shots:
    r = sorted((q['t'], q['was'], q['vol'], q.get('dumpf') or 0) for q in alle if q['id'] == i and q['name'] == 'raum'); gruppen = []
    for t, w, v, du in r:
        if not gruppen or t - gruppen[-1][0] > .03: gruppen.append((max(t, t0), dict(gruppen[-1][1]) if gruppen else {}))
        gruppen[-1][1][w] = (v, du)
    if not gruppen or gruppen[0][0] > t0 + .05: gruppen.insert(0, (t0, {k: v for k, v in letzt.items() if k not in ('schallplatte', 'r_garten', 'r_uhr')} or {'r_flur': (.3, 0)}))
    platte = stueck(t0) == 'schallplatte' or i == 'helfer#14'
    for t, g in gruppen:
        g = {k: v for k, v in g.items() if k not in ('keine', 'schallplatte')}
        if platte and t < ab:
            unten = any(w in g for w in ('r_keller', 'r_kohlenkammer')); oben = 1 if not unten else 0
            du, v = (.5, 1.7) if oben else (0, 2.3)
            if i in gehen: x = gehen[i] / 6; du, v = .5 * (1 - x), 1.5 + .8 * x
            if kap(i) == 'knie' and i not in gehen: du, v = .6, 1.2
            g['schallplatte'] = (v, du)
        for w, (v, du) in g.items() or [('keine', (1, 0))]: sfx.append(dict(name='raum', t=t, vol=v, was=w, dumpf=du, id=i))
        letzt = g
        h = next((HALL[w] for w in g if w in HALL), 'zimmer'); h = 'trocken' if kap(i) == 'knie' and nr(i) < 8 else h
        if h != hall: sfx.append(dict(name='hall', t=t, vol=1, was=h, id=i)); hall = h
if ab < 1e9:  # Platte zu Ende: ab da Stille, nur der Keller atmet leise
    sfx = [q for q in sfx if not (q['name'] == 'raum' and ab + .25 <= q['t'] < ab + 3)] + [dict(name='raum', t=ab + .25, vol=.2, was='r_keller', dumpf=0, id='unten#6')]
mood = [[t, 'keine' if n == 'schallplatte' else n, i] for t, n, i in mood]
json.dump(dict(total=C['total'], sfx=sorted(sfx, key=lambda q: q['t']), mood=mood, freeze=[], shots=shots), open(R + '/build/ep16-stufen/events.json', 'w'))
print(len(shots), 'Einstellungen', len(sfx), 'Klaenge', len(mood), 'Stimmungen')
