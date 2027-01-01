"""Untertitel der Folge schild: zwei feste Hoehen (1376 und 1600). Nach jedem Sprecherlauf aufrufen: python3 schild_untertitel.py"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)) + '/'; W = [(x['t'], x['w'].strip('.,!?:„“"').lower()) for x in json.load(open(D + 'schild.zeit.json'))['woerter']]
w = lambda s, ab=0: [t for t, y in W if y == s.lower() and t >= ab - .01][0]
pl = w('plötzlich'); vp = w('Dann', pl); acht = w('acht')
# tief: Schaf und Zeigehand, Werkstatt (Schild, Pinsel), Freund und Zeitung, Maenner vom Amt am Boden, Chef mit Handschlag
tief = [(w('Die', w('Ausfahrt') - .6) - .05, w('Kennst') - .05), (w('Dann') - .05, w('Helm') - .05), (vp - .05, w('Sie', w('messen') - .4) - .05), (w('Das', acht) - .05, w('Rudi', acht) - .05)]
for n in ('schild.untertitel.json', 'schild.de.untertitel.json'):
    if not os.path.exists(D + n): continue
    K = json.load(open(D + n))
    for k in K: k['y'] = 1600 if any(a <= k['t'] + .02 < b for a, b in tief) else 1376
    json.dump(K, open(D + n, 'w'), ensure_ascii=False, indent=0)
print([(round(a, 2), round(b, 2)) for a, b in tief])
