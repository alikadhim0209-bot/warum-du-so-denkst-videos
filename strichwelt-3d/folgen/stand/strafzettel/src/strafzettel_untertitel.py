"""Untertitel der Folge strafzettel: zwei feste Hoehen (1376 und 1600), dazu das lange Zahlwort in vier Haeppchen. Nach jedem Sprecherlauf aufrufen: python3 strafzettel_untertitel.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'; W = json.load(open(D + 'strafzettel.zeit.json'))['woerter']; w = lambda s, n=1: [x['t'] for x in W if x['w'].strip('.,!?:„“"').lower() == s.lower()][n - 1]
tief = [(w('diesen') - .05, w('Henrik') - .1), (w('Zweiundachtzig') - .12, w('Sogar') - .12), (w('schreibt') - .4, w('Dann') - .05), (w('rattert', 2) - .3, w('rattert', 2) + .2), (w('Sein') - .05, w('zählt') - 1.0), (w('was', 2) - .05, w('Wer') - .1), (w('Genau') - .05, w('bekam') - .05), (w('dort') - .05, w('Den') - .05), (w('fährt') - .05, w('Hinter') - .05)]
for n in ('strafzettel.untertitel.json', 'strafzettel.de.untertitel.json'):
    if not os.path.exists(D + n): continue
    K = json.load(open(D + n)); N = []
    for k in K:
        if k['s'].lower().startswith('hunderteinundzwanzig'):
            a, b = k['t'], k['e']; u = [0, .2, .45, .73, 1]
            N += [{'s': s, 't': round(a + (b - a) * u[i], 3), 'e': round(a + (b - a) * u[i + 1], 3)} for i, s in enumerate(['Hundert', 'einund', 'zwanzig', 'tausend'])]
        else: N.append(k)
    for k in N: k['y'] = 1600 if any(a <= k['t'] + .02 < b for a, b in tief) else 1376
    json.dump(N, open(D + n, 'w'), ensure_ascii=False, indent=0)
