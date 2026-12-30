#!/usr/bin/env python3
"""Folge 18: Geraeuschliste fertig machen -> build/ep18-schritte/events_ton.json
  V2=1 node engine/cli.js events ep18-schritte && python3 ep18-schritte/ton.py && EVENTS=build/ep18-schritte/events_ton.json GRENZE=0.78 python3 engine/mix11.py ep18-schritte
Doppelte kurze Klaenge weg, Hall nur beim Ortswechsel, Zaehlerklaenge etwas vorn."""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); B = R + '/build/ep18-schritte/'; E = json.load(open(B + 'events_v2.json')); ART = {k: v['art'] for k, v in json.load(open(R + '/audio/elevenlabs/klang11/klang.json')).items()}
sfx, da, hall, weg = [], set(), None, 0
for q in sorted(E['sfx'], key=lambda q: q['t']):
    if q['name'] == 'hall':
        if q['was'] == hall: continue
        hall = q['was']
    elif q['name'] != 'raum' and ART.get(q['name']) == 'k' and q['name'] not in ('stufe', 'schuh_gras', 'tick', 'herz'):
        k = (q['name'], round(q['t'], 1))
        if k in da: weg += 1; continue
        da.add(k)
    if q['name'] == 'raum' and q.get('was') in ('r_nacht', 'r_bach', 'r_wohnung', 'r_garten'): q['vol'] *= 1.7  # lange Strecken ohne Musik: die Nacht soll hoerbar bleiben
    if q['name'] in ('zaehler_null', 'zaehler_voll'): q['vol'] *= 1.15
    sfx.append(q)
json.dump({**E, 'sfx': sfx}, open(B + 'events_ton.json', 'w'))
print(len(E['shots']), 'Einstellungen', len(sfx), 'Klaenge,', sum(q['name'] == 'hall' for q in sfx), 'Ortswechsel,', weg, 'doppelt')
