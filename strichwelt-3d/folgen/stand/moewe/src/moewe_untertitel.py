"""Zwei feste Hoehen der Untertitel (nie ueber Mund oder Schild). Nach jeder neuen Stimme: python3 moewe_untertitel.py"""
import json
Z = json.load(open('moewe.zeit.json'))['woerter']
def W(s, x): return next(w['t'] for w in Z if w['s'] == s and x in w['w'].lower())
O, U = 1376, 1610
L = [(0, U), (W(0, 'dieb') - .05, O), (W(1, 'perücke') - .22, U), (W(2, 'ralf'), O), (W(3, 'da') - .1, U), (W(3, 'bank') + .5, O), (W(6, 'zehn') - .12, U), (W(7, 'hinschaut') - .6, U), (W(7, 'im') - .05, O), (W(8, 'starrt') - .4, U), (W(8, 'und') - .05, O), (W(8, 'der') - .05, U)]
for f in ('moewe.untertitel.json', 'moewe.de.untertitel.json'):
    D = json.load(open(f)); K = D if isinstance(D, list) else next(v for v in D.values() if isinstance(v, list))
    for k in K: k['y'] = [y for t, y in L if t <= k['t'] + .02][-1]
    json.dump(D, open(f, 'w'), ensure_ascii=False)
