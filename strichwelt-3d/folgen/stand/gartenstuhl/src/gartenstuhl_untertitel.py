"""Untertitel der Folge gartenstuhl: zwei feste Hoehen (1376 und 1600). Nach jedem Sprecherlauf aufrufen: python3 gartenstuhl_untertitel.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'; W = json.load(open(D + 'gartenstuhl.zeit.json'))['woerter']
r = lambda s: ''.join(c for c in s.lower() if c.isalnum()); L = [(r(x['w']), x['t']) for x in W]
def w(s, n=1):
    q = [r(x) for x in s.split()]
    return [L[i][1] for i in range(len(L)) if [a for a, _ in L[i:i + len(q)]] == q][n - 1]
# tief: Gesicht am Fenster oben und im Ballonhaufen, Gabel und Peng, Zeitungsausschnitt, Schluss wie Bild 1
tief = [(0, w('ein Mann') - .3), (w('Mit einem'), w('Zwei Stunden')), (w('Zehn', 2), w('Inge schaut')), (w('Dann nimmt'), w('Es geht')), (w('1982'), w('Und Horst')), (w('Man kann'), 999)]
for n in ('gartenstuhl.untertitel.json', 'gartenstuhl.de.untertitel.json'):
    if not os.path.exists(D + n): continue
    K = json.load(open(D + n))
    for k in K: k['y'] = 1600 if any(a - .05 <= k['t'] + .02 < b - .05 for a, b in tief) else 1376
    json.dump(K, open(D + n, 'w'), ensure_ascii=False, indent=0)
