"""Lage der Untertitel je Abschnitt (damit sie nie Haende oder Schilder verdecken). Nach jeder neuen Stimme: python3 koffer_untertitel.py"""
import json
Z = json.load(open('koffer.zeit.json'))['woerter']; A = lambda s: min(w['t'] for w in Z if w['s'] == s)
def W(s, x): return next(w['t'] for w in Z if w['s'] == s and x in w['w'].lower())
O, U2 = 1180, 1600  # nur zwei feste Hoehen im ganzen Film
L = [(0, O), (W(0, 'fremden') - .3, U2), (A(1), O), (W(1, 'seinem') - .3, U2), (A(2), O), (W(3, 'bewegt') - .3, U2), (W(4, 'oma') - .05, O), (A(7), U2), (W(8, 'schaffner'), O), (W(8, 'koffer') - .5, U2), (W(8, 'und'), O), (W(10, 'flüstert') - .2, U2)]
for f in ('koffer.untertitel.json', 'koffer.de.untertitel.json'):
    U = json.load(open(f)); K = U if isinstance(U, list) else next(v for v in U.values() if isinstance(v, list))
    for k in K: k['y'] = [y for t, y in L if t <= k['t'] + .02][-1]
    json.dump(U, open(f, 'w'), ensure_ascii=False)
