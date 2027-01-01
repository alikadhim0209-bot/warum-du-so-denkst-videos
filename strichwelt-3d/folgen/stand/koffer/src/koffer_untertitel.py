"""Lage der Untertitel je Abschnitt (damit sie nie Haende oder Schilder verdecken). Nach jeder neuen Stimme: python3 koffer_untertitel.py"""
import json
Z = json.load(open('koffer.zeit.json'))['woerter']; A = lambda s: min(w['t'] for w in Z if w['s'] == s)
def W(s, x): return next(w['t'] for w in Z if w['s'] == s and x in w['w'].lower())
L = [(0, 1120), (W(0, 'fremden') - .3, 1570), (A(1), 1376), (W(1, 'seinem') - .3, 1570), (A(2), 1376), (W(4, 'oma') - .3, 1590), (A(5), 1376), (W(5, 'sagst') - .3, 1590), (A(6), 1120), (A(7), 1060), (A(8), 1650), (W(8, 'schaffner'), 1376), (W(8, 'koffer'), 1180), (W(8, 'und'), 1376), (A(9), 1160), (A(10), 1376), (W(10, 'flüstert'), 1500), (A(11), 1180)]
for f in ('koffer.untertitel.json', 'koffer.de.untertitel.json'):
    U = json.load(open(f)); K = U if isinstance(U, list) else next(v for v in U.values() if isinstance(v, list))
    for k in K: k['y'] = [y for t, y in L if t <= k['t'] + .02][-1]
    json.dump(U, open(f, 'w'), ensure_ascii=False)
