"""Lage der Untertitel je Abschnitt (nie ueber Haenden, Schildern, Gesichtern). Nach jeder neuen Stimme: python3 schlagloch_untertitel.py"""
import json
Z = json.load(open('schlagloch.zeit.json'))['woerter']; A = lambda s: min(w['t'] for w in Z if w['s'] == s)
def W(x, n=1, ab=0): return [w['t'] for w in Z if w['w'].strip('.,!?:„“"').lower() == x and w['t'] >= ab][n - 1]
O, U = 1180, 1600  # nur zwei feste Hoehen im ganzen Film
zug = W('zählt'); eng = W('england')
L = [(0, U), (W('zeit') - .05 if any(w['w'].lower().startswith('zeit') for w in Z) else A(2), U), (W('heraus') - .05, O), (W('protz', ab=W('chef')) - .05, U), (zug + .6, O), (eng - .4, U)]
for f in ('schlagloch.untertitel.json', 'schlagloch.de.untertitel.json'):
    T = json.load(open(f)); K = T if isinstance(T, list) else next(v for v in T.values() if isinstance(v, list))
    for k in K: k['y'] = [y for t, y in L if t <= k['t'] + .02][-1]
    json.dump(T, open(f, 'w'), ensure_ascii=False)
