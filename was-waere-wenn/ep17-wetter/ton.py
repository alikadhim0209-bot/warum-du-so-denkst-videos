#!/usr/bin/env python3
"""Folge 17: Geraeuschliste fertig machen -> build/ep17-wetter/events_ton.json
  V2=1 node engine/cli.js events ep17-wetter && python3 ep17-wetter/ton.py && EVENTS=build/ep17-wetter/events_ton.json GRENZE=0.78 python3 engine/mix11.py ep17-wetter
Doppelte weg, Hall nach Ort, die Abschiedsmusik in Kapitel 11 laeuft sehr leise als Raumklang unter dem Regen."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = R + '/build/ep17-wetter/'; E = json.load(open(B + 'events_v2.json')); ART = {k: v['art'] for k, v in json.load(open(R + '/audio/elevenlabs/klang11/klang.json')).items()}
HALL = dict(r_wohnung='zimmer', r_klasse='zimmer', r_garten='aussen', r_menge='aussen', r_sturmwind='aussen', r_regen='aussen', r_stadt='aussen', r_meer='aussen', r_grillen='aussen', r_nacht='zimmer')
AB = [m for m in E['mood'] if m[1] == 'm_abschied']; a0 = AB[0][0]; a1 = next(m[0] for m in E['mood'] if m[0] > AB[-1][0]); LEISE = 2.6
sfx, da = [], set()
for q in sorted(E['sfx'], key=lambda q: q['t']):
    if q['name'] == 'klick': q['name'] = 'klack'
    if q['name'] != 'raum':
        s = lambda d: (q['name'], round(q['t'] + d, 1))
        if ART.get(q['name']) == 'k' and (s(0) in da) : continue
        da.add(s(0))
    sfx.append(q)
zeiten = {}
for q in sfx:
    if q['name'] == 'raum' and not any(abs(q['t'] - t) < .03 for t in zeiten): zeiten[q['t']] = q
for t, id_ in [(a0, AB[0][2])] + [(t, q['id']) for t, q in zeiten.items() if a0 + .03 < t < a1 - .03]: sfx.append(dict(name='raum', t=t, vol=LEISE, was='m_abschied', id=id_))
if not any(abs(t - a0) < .03 for t in zeiten):  # der laufende Raumklang darf dort nicht abreissen
    v = max((t for t in zeiten if t < a0), default=None); sfx += [{**q, 't': a0} for q in list(sfx) if q['name'] == 'raum' and v is not None and abs(q['t'] - v) < .03]
for q in sfx:  # hundert Tage Regen auf einmal: deutlich lauter als im Entwurf
    if q['name'] == 'raum' and q['id'].startswith('regen#') and q['was'] == 'r_regen': q['vol'] *= 1.9
for t, q in list(zeiten.items()):  # unter dem Baum: nie digitale Stille, ein Hauch Wind bleibt
    if q['id'].startswith('apfelbaum#') and sum(x['vol'] for x in sfx if x['name'] == 'raum' and abs(x['t'] - t) < .03 and x['was'] != 'keine') < .25: sfx.append(dict(name='raum', t=t, vol=.3, was='r_garten', dumpf=.45, id=q['id']))
hall = None
for t in sorted(zeiten):
    was = [q['was'] for q in sfx if q['name'] == 'raum' and abs(q['t'] - t) < .03]; h = next((HALL[w] for w in was if w in HALL and w != 'r_nacht'), 'zimmer')
    if h != hall: sfx.append(dict(name='hall', t=t, vol=1, was=h, id='hall')); hall = h
mood = [[t, 'keine' if n == 'm_abschied' else n, i] for t, n, i in E['mood']]
json.dump({**E, 'sfx': sorted(sfx, key=lambda q: q['t']), 'mood': mood}, open(B + 'events_ton.json', 'w'))
print(len(E['shots']), 'Einstellungen', len(sfx), 'Klaenge,', sum(q['name'] == 'hall' for q in sfx), 'Ortswechsel')
