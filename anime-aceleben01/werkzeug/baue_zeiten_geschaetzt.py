#!/usr/bin/env python3
"""Baut aus skript_v1.md eine GESCHAETZTE daten/zeiten.json fuer film/aceleben01 (bis die echte Stimme da ist).
Tempo: Woerter nach Laenge gewichtet, im Schnitt 3,3 Woerter/s, 0,35 s Pause je Satz, 1,0 s nach Satz 44 und 88.
Aufruf: python3 anime-aceleben01/werkzeug/baue_zeiten_geschaetzt.py"""
import json, re, pathlib
W = pathlib.Path(__file__).resolve().parents[2]
skript = (W / 'anime-aceleben01/skript_v1.md').read_text(encoding='utf8')
ziel = W / 'anime_tusche_plus/code/film/aceleben01/daten'
SPRECHER = {'Ace': 'ace', 'Mann': 'mann', 'Garp': 'garp', 'Ruffy': 'ruffy', 'Whitebeard': 'whitebeard', 'Marco': 'marco', 'Akainu': 'akainu'}
saetze, abschnitt = [], None
for z in skript.split('\n'):
    m = re.match(r'^### ([A-I]) – ', z)
    if m: abschnitt = m.group(1); continue
    if z.startswith('## Was es schon gibt'): break
    m = re.match(r'^(\d+)\. (?:\[([^\]]+)\] )?(.+)$', z)
    if m and abschnitt:
        saetze.append({'nr': int(m.group(1)), 'abschnitt': abschnitt, 'text': m.group(3).strip(), 'rolle': m.group(2)})
assert [s['nr'] for s in saetze] == list(range(1, 134)), len(saetze)
t, aus = 0.0, []
for s in saetze:
    ws = [w for w in s['text'].split() if re.sub(r'[^A-Za-z0-9äöüÄÖÜß]', '', w)]
    woerter, start = [], t
    for w in ws:
        kern = re.sub(r'[^A-Za-z0-9äöüÄÖÜß]', '', w)
        d = 0.13 + 0.034 * len(kern)                       # im Schnitt ca. 0,30 s je Wort
        woerter.append({'w': w, 's': round(t, 3), 'e': round(t + d - 0.02, 3)})
        t += d
        if w[-1] in ',;:–' : t += 0.12
        elif w[-1] in '.!?' and w is not ws[-1]: t += 0.28
    ende = t
    e = {'nr': s['nr'], 'abschnitt': s['abschnitt'], 'text': s['text'], 'start': round(start, 3), 'ende': round(ende, 3), 'woerter': woerter}
    if s['rolle']: e['sprecher'] = SPRECHER[s['rolle']]
    aus.append(e)
    t += 1.0 if s['nr'] in (44, 88) else 0.35
daten = {'dauer': round(t, 3), 'geschaetzt': True, 'saetze': aus}
ziel.mkdir(parents=True, exist_ok=True)
(ziel / 'zeiten.json').write_text(json.dumps(daten, ensure_ascii=False, indent=0), encoding='utf8')
(ziel / 'zeiten_geschaetzt.json').write_text(json.dumps(daten, ensure_ascii=False, indent=0), encoding='utf8')
teile = [aus[43]['ende'], aus[87]['ende'] - aus[44]['start'], aus[132]['ende'] - aus[88]['start']]
print('Saetze', len(aus), 'Dauer', daten['dauer'], 'Teile', [round(x, 1) for x in teile], 'Rollen', sorted({a.get('sprecher') for a in aus if a.get('sprecher')}))
