"""Untertitel der Folge suchtrupp: zwei feste Hoehen (1376 und 1600). Nach jedem Sprecherlauf aufrufen: python3 suchtrupp_untertitel.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'; W = json.load(open(D + 'suchtrupp.zeit.json'))['woerter']
r = lambda s: ''.join(c for c in s.lower() if c.isalnum()); L = [(r(x['w']), x['t']) for x in W]
def w(s):
    q = [r(x) for x in s.split()]
    return next(L[i][1] for i in range(len(L)) if [a for a, _ in L[i:i + len(q)]] == q)
# tief: Brunos grosses Gesicht beim Aufwachen, Fussspuren, schlafender Bruno mit Igel, Gertis grosses Gesicht, Flugblatt, Kaffeeschild, Umarmung
tief = [(w('Und weg'), w('Seine Frau')), (w('wacht Bruno'), w('Überall')), (w('Einer fehlt'), w('Bruno knipst')), (w('Ein Uhr'), w('Dann ruft')), (w('Ein Mann ist'), w('Klar')), (w('Er verteilt'), w('Stundenlang')), (w('Sie drückt'), w('Und dann gibt'))]
for n in ('suchtrupp.untertitel.json', 'suchtrupp.de.untertitel.json'):
    if not os.path.exists(D + n): continue
    K = json.load(open(D + n))
    for k in K: k['y'] = 1600 if any(a - .05 <= k['t'] + .02 < b - .05 for a, b in tief) else 1376
    json.dump(K, open(D + n, 'w'), ensure_ascii=False, indent=0)
