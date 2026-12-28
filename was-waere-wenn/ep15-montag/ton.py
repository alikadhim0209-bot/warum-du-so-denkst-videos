#!/usr/bin/env python3
"""Folge 15: Geraeuschlisten beider Teile zusammenfuehren, Raumklang, Hall und Musik fuer Kapitel 01 bis 05 ergaenzen -> build/ep15-montag/events.json
  python3 ep15-montag/ton.py && python3 engine/mix11.py ep15-montag"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); U = R + '/uebergabe/ep15/'
D, E = (json.load(open(U + f'events_{x}.json')) for x in 'de'); G = next(s[1] for s in E['shots'] if s[0] == 'alarm#1') - .02
shots = [s for s in D['shots'] if s[1] < G] + [s for s in E['shots'] if s[1] >= G]
SCHON = ('r_regen', 'r_flut', 'r_uhr', 'r_sturmwind')   # kommt unten als Raumklang
sfx = [q for q in D['sfx'] if q['t'] < G and q['name'] not in SCHON] + [q for q in E['sfx'] if q['t'] >= G - .3 and q['name'] != 'raum' or q['name'] == 'raum']
for q in sfx:
    if q['name'] == 'raum': q['vol'] = min(1.3, q['vol'] * 3)
RAUM = {  # Kulisse: (Raumklaenge, Hall)
    'e11_zahnarzt_r': ([('r_wohnung', .5, 0), ('r_regen', .4, .5)], 'zimmer'), 'e15_stadt_flut': ([('r_flut', .9, 0)], 'aussen'), 'e15_stadt': ([('r_regen', .7, 0), ('r_stadt', .3, 0)], 'aussen'),
    'baeckerei_a': ([('r_wohnung', .5, 0)], 'zimmer'), 'e15_klein_aufzug': ([('r_flur', .5, 0)], 'flur'), 'e15_klein_cockpit': ([], 'trocken'), 'e5_klasse_t': ([('r_klasse', .5, 0), ('r_regen', .3, .5)], 'flur'),
    'e15_klein_geburtstagr': ([('r_wohnung', .5, 0), ('r_regen', .5, .4)], 'zimmer'), 'e15_klein_geburtstag': ([('r_wohnung', .5, 0)], 'zimmer'), 'e15_klein_feuerzimmer': ([('r_wohnung', .5, 0), ('r_regen', .35, .5)], 'zimmer'),
    'e15_klein_haustuer': ([('r_uhr', .6, 0), ('r_regen', .35, .5)], 'flur'), 'e15_wache': ([('r_regen', .5, .4)], 'flur'), 'friseur_r': ([('r_regen', .5, .45)], 'zimmer'), 'opazimmer_f': ([('r_wohnung', .5, 0), ('r_uhr', .4, 0)], 'zimmer'),
    'e15_klein_kino': ([], 'halle'), 'krankenhaus_a': ([('r_menge', .35, 0), ('r_regen', .35, .5)], 'flur'), 'e15_klein_rathaus': ([('r_regen', .6, .4)], 'flur'),
    'e15_klappe': (None, 'flur'), 'e15_damm': (None, 'aussen')}
ort = lambda s: RAUM[max((k for k in RAUM if s.startswith(k)), key=len)]
alt = None
for i, t, d, s in shots:
    r, h = ort(s)
    if i.startswith('feuerwehr#') and 27 <= int(i.split('#')[1]) <= 32: r = [('r_regen', .8, 0), ('r_flut', .45, 0)]   # Messstab
    if t < G:
        for w, v, du in r or [('keine', 0, 0)]: sfx.append(dict(name='raum', t=t, vol=v * 1.4, was=w, dumpf=du, id=i))
    if h != alt: sfx.append(dict(name='hall', t=t, vol=1, was=h, id=i)); alt = h
S = {s[0]: s[1] for s in shots}
mood = [[S[i], m, i] for i, m in [('zahnarzt#1', 'm_schleich'), ('zahnarzt#9', 'keine'), ('zahnarzt#11', 'm_spannung'), ('losung#1', 'm_ukulele'), ('losung#18', 'm_schleich'), ('zettel#1', 'm_warm'), ('zettel#8', 'keine'), ('zettel#12', 'm_schleich'),
        ('opa#1', 'm_verspielt'), ('feuerwehr#1', 'm_verspielt2'), ('feuerwehr#27', 'm_teppich'), ('feuerwehr#40', 'm_spannung'), ('feuerwehr#45', 'keine')]] + [m for m in E['mood'] if m[0] >= G]
for i, d in (('opa#7', 1.5), ('opa#9', 3.), ('feuerwehr#17', 2.2)): sfx.append(dict(name='stille', t=S[i], vol=1, dauer=d, id=i))   # die Vier, Schuldig
json.dump(dict(total=E['total'], sfx=sorted(sfx, key=lambda q: q['t']), mood=mood, freeze=[], shots=shots), open(R + '/build/ep15-montag/events.json', 'w'))
print(len(shots), 'Einstellungen', len(sfx), 'Klaenge', len(mood), 'Stimmungen')
