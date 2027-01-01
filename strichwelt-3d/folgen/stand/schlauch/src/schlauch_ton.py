#!/usr/bin/env python3
"""Baut schlauch.ton.json aus den Wortzeiten: nach der echten Stimme einmal neu laufen lassen (in src/: python3 schlauch_ton.py), dann neue_folge.sh schlauch ton"""
import json, re, os
H = os.path.dirname(os.path.abspath(__file__)); Z = json.load(open(f'{H}/schlauch.zeit.json')); rein = lambda s: re.sub(r"[^a-z0-9']", '', s.lower()); W = [(rein(w['w']), w['t'], w['e']) for w in Z['woerter']]; L = []
def suche(f, n=1):
    F = [rein(x) for x in f.split()]; k = 0
    for i in range(len(W) - len(F) + 1):
        if [w[0] for w in W[i:i + len(F)]] == F:
            k += 1
            if k == n: return W[i][1], W[i + len(F) - 1][2]
    raise SystemExit(f'{f} #{n} fehlt')
an = lambda f, n=1: suche(f, n)[0]; ende = lambda f, n=1: suche(f, n)[1]
def k(t, name, laut, art=None, dauer=None, **m):
    E = {'t': round(max(0, t), 3), 'name': name, 'laut': laut}; o = {}
    if art: o['art'] = art
    for s in ('hoehe', 'n'):
        if s in m: o[s] = m.pop(s)
    if dauer: E['dauer'] = round(dauer, 2)
    if o: E['optionen'] = o
    L.append({**E, **m})
def bett(a, b, name, laut, art=None, **m): L.append({'name': name, 'von': round(a, 3), 'bis': round(b, 3), 'laut': laut, **({'optionen': {'art': art}} if art else {}), **m})
E = Z['dauer']; nacht = an('In der Nacht') - .08; sack = an('Kalles', 2) if 0 else an('Kalles Sandsäcke') - .06; haelt = an('Auch bei Tom') - .06; stoss = an('ächzt') + .02; frei = an('keinen') - .1; wie = an('Kalle schiebt') - .06; texas = an('In Texas') - .06; morgen = an('Am Morgen') - .06
# ---- Flutrauschen aus film3d in die Kopie des Baukastens legen (nur arbeit/, nicht im Projekt)
import shutil
q = next((p for p in (os.path.join(H, *['..'] * u, 'film3d/fakten/sfx/wasser_flutet.mp3') for u in range(3, 8)) if os.path.exists(p)), None); ton = os.path.normpath(f'{H}/../ton'); P = f'{ton}/sammlung.py'; c = open(P).read()
if not q: raise SystemExit('film3d/fakten/sfx/wasser_flutet.mp3 fehlt')
os.makedirs(f'{ton}/sounds', exist_ok=True); shutil.copy(q, f'{ton}/sounds/film3d-wasser_flutet.mp3')
if "'flut'" not in c: open(P, 'w').write(c.replace(" 'klebeband':", " 'flut': [('film3d-wasser_flutet', .3, 14.3)], 'klebeband':", 1))
# ---- Betten und Musik
bett(0, nacht, 'regen', -27); bett(nacht, texas, 'regen', -23); bett(nacht, stoss + .1, 'wind', -29); bett(texas, E, 'vogelzwitschern', -32); bett(texas, E, 'raumton', -38)
bett(0, an('Wasser gegen') - .2, 'klangteppich', -24, 'verspielt', ein=.05); bett(an('Tom pumpt') - .05, nacht, 'klangteppich', -25, 'verspielt')
bett(nacht, stoss - .28, 'klangteppich', -22, 'spannung', ein=.3, aus=.15); bett(frei + .1, texas, 'klangteppich', -24, 'treibend', ein=.2); bett(texas, an('Da paddelt') - .1, 'klangteppich', -24, 'ruhig'); bett(an('Da paddelt') - .1, an('Der Zentimeter') - .1, 'klangteppich', -25, 'verspielt')
# ---- Tag: Pumpe im Takt 0,95 s (Hebel schlaegt unten an), Schlauch fuellt sich
t = .15
while t < an('einmal') - .1:
    v = 0 if t < 3.6 else -5; k(t + .02, 'knarzen', -17 + v, dauer=.34, seed=int(t * 3)); k(t + .4, 'metall', -12 + v, hoehe=.8); k(t + .42, 'glibber', -13 + v, 'giessen', .45, seed=1); t += .95
k(.0, 'platschen', -10, seed=1); k(an('Er pumpt') - .1, 'wusch', -13); k(an('Er pumpt') + .1, 'glibber', -10, 'druck', 2.2); k(an('einmal') - .08, 'wusch', -10, seed=3); k(an('einmal') + .15, 'glibber', -13, 'druck', 1.5, hoehe=.8)
h = an('Die halbe') - .08; k(h, 'gemurmel', -18, 'nah', an('Kalle') - h + 1); k(h + .1, 'kichern', -14); k(h + .7, 'kameraverschluss', -11); k(h + 1.15, 'kameraverschluss', -13); k(h + 1.0, 'lachen', -16, 'mann', 1.2, seed=2)
q = an('Kalle') - .08; k(q + .02, 'lachen', -9, 'mann', 1.5, seed=1); k(q + 1.3, 'lachen', -13, 'mann', 1.2, seed=0)
k(an('Der verkauft') - .1, 'wusch', -15, seed=1); k(an('zwanzig') + .02, 'hammer', -9); k(an('zwanzig') + .25, 'kasse', -11); k(an('Löschst') - .05, 'wusch', -16); k(an('Feuer', 2) + .1, 'glitzer', -11, dauer=1.1)
t = .15 + .95 * 20
k(t + .4 - .19 * 0, 'metall', -15, hoehe=.8); k(an('Tom pumpt') + .1, 'glibber', -13, 'giessen', 1.1, seed=1); k(an('Tom pumpt') + .9, 'metall', -14, hoehe=.8)
# ---- Nacht
k(nacht, 'donner', -7); k(nacht + .1, 'flut', -13, dauer=an('Dann Kalles') - nacht); m = an('Die Mülltonnen'); k(m - .08, 'platschen', -10); k(an('schwimmen') - .05, 'abstellen', -9); k(an('schwimmen') + .25, 'aufprall', -14, 'dumpf', .6); k(an('schwimmen') + .55, 'glibber', -12, seed=2)
k(an('Dann der Grill') - .03, 'metall', -9, hoehe=.7); k(an('Dann der Grill') + .25, 'platschen', -11, seed=1); k(an('Dann Kalles') - .05, 'glibber', -10, seed=2); k(an('Dann Kalles') + .1, 'hupe', -14, dauer=.5); k(an('Dann Kalles') + .45, 'platschen', -12)
k(an('Mitternacht') - .05, 'kirchenglocke', -12, dauer=2.2); d = an('Dann drückt') - .08; s = an('sich'); k(d, 'schreck', -9); k(d + .02, 'zischen', -14, dauer=1.0); k(s + .1, 'zischen', -13, dauer=.9, hoehe=1.15); k(s + .7, 'zischen', -12, dauer=.9, hoehe=1.25); k(d + .6, 'knarzen', -12, dauer=.7, hoehe=.8)
r = an('Ritze') - .02; k(r - .02, 'einschlag', -7, 'tief'); k(r, 'platschen', -5, seed=1); k(r + .03, 'aufprall', -8, 'dumpf', .7); k(r + .05, 'flut', -9, dauer=1.6, seed=0); k(r + .3, 'glibber', -11, seed=1)
k(haelt + .05, 'donner', -13, fern=.5); k(an('Knie') - .3, 'glibber', -12, 'giessen', 1.0, hoehe=.8); k(an('Knie') + .05, 'tropfen', -12); k(an('Hüfte') - .5, 'glibber', -11, 'giessen', 1.0); k(an('Hüfte') + .1, 'platschen', -13, seed=1)
b = an('Nur noch') - .08; k(b, 'herz', -11, dauer=stoss - b - .25); k(stoss - 1.15, 'knarzen', -11, dauer=.8, hoehe=.7)
# stärkster Moment: kurz fast still, dann dreilagig
k(stoss, 'einschlag', -3, 'tief'); k(stoss, 'aufprall', -4, 'dumpf', .9, hoehe=.85); k(stoss + .02, 'platschen', -5, seed=1); k(stoss + .05, 'holzbruch', -10, dauer=.7); k(stoss + .12, 'glibber', -8, 'druck', 1.3, hoehe=.7); k(stoss + .9, 'tropfen', -17); k(frei, 'glibber', -8, 'druck', .9, hoehe=1.15); k(frei + .02, 'platschen', -8); k(frei + .5, 'aufatmen', -9)
# ---- Kalle schiebt, rutscht dreimal weg
k(wie + .05, 'platschen', -12, seed=1); k(wie + .25, 'knarzen', -11, dauer=.8, hoehe=.7); N = an('Nichts') - .08; T3 = an('Schieb ruhig') - .06
for n, x in enumerate((wie + 1.15, N + .16, T3 + .5)): k(x, 'wischer', -13, hoehe=.8); k(x + .1, 'platschen', -7 if n == 2 else -9, seed=n % 2); k(x + .14, 'aufprall', -13, 'dumpf', .4)
k(N + .6, 'seufzer', -10); k(an('Über') + .3, 'glibber', -15, 'druck', 1.0, hoehe=.7)
# ---- Texas, Morgen
k(texas, 'wusch', -13); k(texas + .3, 'platschen', -17, seed=1); k(an('gerettet') + .1, 'ding', -14); k(an('sein Haus', 2) - .04, 'wusch', -16, seed=1)
k(morgen, 'glibber', -13, seed=2); k(morgen + 1.1, 'abstellen', -12); k(an('Nur Toms') - .04, 'stuhl', -12); k(an('trocken') + .1, 'aufatmen', -14); p = an('Da paddelt') - .06; t = p + .15
while t < an('Hast') - .3: k(t, 'platschen', -13, seed=int(t) % 2, hoehe=1.15); t += 1.208
k(an('Hast') - .1, 'abstellen', -12); k(an('Tom grinst') - .04, 'wusch', -17); k(an('Tom grinst') + .4, 'glitzer', -18, dauer=.6); k(an('Der Zentimeter') - .1, 'klick', -14); k(ende('Zentimeter', 2) + .02, 'boing', -9)
json.dump(sorted(L, key=lambda e: e.get('t', e.get('von'))), open(f'{H}/schlauch.ton.json', 'w'), ensure_ascii=False, indent=0); print(len(L), 'Klaenge')
