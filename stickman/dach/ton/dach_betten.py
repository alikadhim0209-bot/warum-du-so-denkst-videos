"""Setzt ../src/dach.ton.json zusammen: Betten (aus den Woertern berechnet) + dach_ton_1.json (Nr. 1 bis 12) + dach_ton_2.json (Nr. 13 bis 24).
Nach jeder neuen dach.zeit.json oder geaenderten Klangliste noch einmal laufen lassen, danach neue_folge.sh dach ton."""
import json, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from mischen import wann, spur, huelle, db, np
S = os.path.join(HIER, '..', 'src'); lade = lambda n: json.load(open(os.path.join(S, n))); Z = lade('dach.zeit.json'); W, D = Z['woerter'], Z['dauer']
an = lambda wort, d=0, nr=1, ende=False: round(wann({'wort': wort, 'nr': nr, 'ende': ende, 'versatz': d}, W), 3)
# Zeitpunkte wie in zeiten(plan) aus dach_hilfe.js
dach, niemand, knall, hupe1, nein = an('Auf', -.08), an('Niemand', -.06), an('Dekan', -.12, ende=True), an('Dekan', .26, ende=True), an('Oh', -.08)
polizei, ab, landet, stand, schaut, ahnt = an('Polizei', -.08), an('Runter', -.16), an('Mütze', .55, 2, True), an('Das', -.08, 2), an('Der', -.08, 3), an('Er', -.08)
tage, fliegen, nacht, keiner, kiste, sekt, draussen = an('Drei', -.08), an('Fliegen', -.08), an('Nachts', -.08), an('Keiner', -.08, 2), an('Nur', -.08, 2), an('Champagner', -.08), an('Draußen', -.08)
b = lambda name, von, bis, laut, art=None, **o: {'name': name, 'von': von, 'bis': bis, 'laut': laut, **o, **({'optionen': {'art': art}} if art else {})}
M = lambda von, bis, laut, art='verspielt', seed=0, **o: b('klangteppich', von, bis, laut, art, seed=seed, **{'ein': .08, 'aus': .12, **o}) | {'laut': laut + MUSIK}
MUSIK = 9  # Musik insgesamt lauter oder leiser
BETTEN = [
    # Wind oben auf dem Dach; Anfang und Ende gleich laut, damit der Neustart nicht springt
    b('wind', 0, ab, -23, seed=0, ein=.02, aus=.3), b('wind', ab - .1, landet, -15, seed=2, ein=.3, aus=.12), b('wind', landet + .1, ahnt, -27, seed=1, ein=.5, aus=.3), b('wind', tage, fliegen, -24, seed=3, ein=.15, aus=.15), b('wind', draussen, 'ende', -23, seed=0, ein=.2, aus=.02),
    b('raumton', ahnt, tage, -30, 'flur', ein=.2, aus=.2), b('raumton', fliegen, nacht, -30, 'flur', ein=.2, aus=.2), b('raumton', keiner, draussen, -28, 'flur', ein=.3, aus=.2),
    b('vogelzwitschern', draussen, 'ende', -22, ein=.2, aus=.02), b('vogelzwitschern', 0, dach, -24, ein=.02, aus=.8),
    b('gemurmel', dach, niemand, -25, ein=.3, aus=.4), b('gemurmel', polizei, ab + .4, -28, seed=1, ein=.3, aus=.4), b('gemurmel', draussen + .5, D - .4, -30, seed=2, ein=.3, aus=.4),
    # Musik
    M(0, knall, -23, 'anfang', ein=.02, aus=.015), M(hupe1 + .14, nein, -28, seed=1, ein=.2), M(nein, an('oben', .4, ende=True), -23, 'spannung', aus=.4),
    M(polizei, ab, -26, 'treibend', aus=.03), M(stand, schaut, -22, 'ruhig', ein=.3), M(schaut, ahnt, -20, 'spannung', aus=.15), M(ahnt, nacht, -28, seed=2, ein=.2, aus=.25),
    M(keiner, sekt, -25, 'spannung', ein=.4, aus=.02), M(sekt, draussen, -21, 'froehlich', aus=.06), M(draussen, 'ende', -23, 'schluss', ein=.06, aus=.02),
]
T = lade('dach_ton_1.json') + lade('dach_ton_2.json')
T = [e for e in T if e['name'] not in ('vogelzwitschern', 'wind', 'gemurmel')]  # die drei Betten der Nr. 24 stehen oben
T = [e for e in T if not (e['name'] == 'schritte:hart' and e['wort'] == 'Treppe' and e['versatz'] < .6)]  # laege nur 0,1 s nach dem letzten Schritt aus Nr. 16 und klaenge wie Stolpern
def ist(e, *w): return e['wort'] in w
treppe = lambda e: nacht <= wann(e, W) < keiner - 2.4
neu, zahl = [], {}
for e in T:
    n, t = e['name'], wann(e, W)
    if n == 'hupe' and t > 5: e['name'] = 'hupe:auto'                      # die Taube drueckt immer dieselbe Autohupe
    if n == 'flattern' and ist(e, 'Universität', 'Feuerwehr', 'Tage') or n == 'flattern' and hupe1 - .5 < t < hupe1: e['name'] = 'flattern:taube'
    if n in ('grillen', 'raumton:flur') and nacht - .2 <= t < keiner - 1: e['laut'] -= 7            # nachts soll zwischen den Schritten wirklich Stille sein
    if n == 'malen': e['name'] = 'malen:kreide'
    if n == 'herz' and treppe(e): e['name'] = 'herz:laut'
    if n == 'knarzen' and nacht <= t < sekt: e['name'] = 'knarzen:diele'
    if n == 'lachen:mann': e['seed'] = 1; assert t >= 61.2, e                 # Lachen des Dekans erst bei der Aufloesung
    if n == 'pinsel_glas' and ist(e, 'Champagner'): e['name'] = 'glas:klirrt'
    if n == 'schritte:hart' and ist(e, 'Feuerwehr'): e['name'] = 'schritte:metall'
    if n == 'schritte:hart' and treppe(e): neu.append({**e, 'name': 'schritte:treppe', 'laut': round(e['laut'] - 7, 1), 'seed': zahl.get('st', 0)}); zahl['st'] = zahl.get('st', 0) + 1
T += neu + [
    {'wort': 'Feuerwehr', 'versatz': .02, 'name': 'leiter', 'laut': -11},
    {'wort': 'Feuerwehr', 'ende': True, 'versatz': .47, 'name': 'aechzen', 'laut': -15, 'pan': .1, 'optionen': {'hoehe': .72}},
    {'wort': 'Feuerwehr', 'ende': True, 'versatz': 2.88, 'name': 'aechzen', 'laut': -14, 'pan': .1, 'optionen': {'hoehe': .68}},
    {'wort': 'Champagner', 'versatz': .1, 'name': 'jubel:studenten', 'laut': -15, 'dauer': .7, 'aus': .2},
]
for e in T:  # feste Varianten, damit eine neue Zeile nicht alle anderen Klaenge vertauscht
    n = e['name']; e.setdefault('seed', zahl.get(n, 0)); zahl[n] = zahl.get(n, 0) + 1
# Spitzen zaehmen: gemessener 100-ms-Pegel; darueber zaehlt nur noch ein Teil. Tragende Stellen duerfen lauter bleiben als der Rest
gross = lambda t: abs(t - knall) < .05 or abs(t - landet) < .05 or an('Treppe', .38, ende=True) < t < an('Treppe', 1, ende=True) or an('Glückwunsch', 0) < t < an('Glückwunsch', .3)
for i, e in enumerate(T):
    t, x, *_ = spur(e, i, W, D); v = float(huelle(np.pad(x, ((0, 2400), (0, 0))), 100).max()) - 3.1; g = -33 if gross(wann(e, W)) else -35
    if v > g: e['laut'] = round(e['laut'] - (v - g) * .65, 1)
T.sort(key=lambda e: wann(e, W)); L = BETTEN + T
for e in L: assert wann(e, W) < D and (e.get('bis') in (None, 'ende') or e['bis'] > e['von']), e
for e in BETTEN: assert e['name'] != 'klangteppich' or e['bis'] == 'ende' or e['bis'] <= nacht or e['von'] >= keiner, e  # nachts auf der Treppe keine Musik
if abs(D - draussen - 3.334) > .03: print(f"ACHTUNG: Schluss jetzt {D - draussen:.3f} s lang, in sammlung.py 'klangteppich:schluss' auf ({8.14 - (D - draussen):.3f}, 8.14) stellen")
open(os.path.join(S, 'dach.ton.json'), 'w').write('[\n' + ',\n'.join('  ' + json.dumps(e, ensure_ascii=False) for e in L) + '\n]\n')
print(len(BETTEN), 'Betten,', len(L), 'Klaenge', dict(dach=dach, niemand=niemand, knall=knall, hupe1=hupe1, nein=nein, polizei=polizei, ab=ab, landet=landet, stand=stand, schaut=schaut, ahnt=ahnt, tage=tage, fliegen=fliegen, nacht=nacht, keiner=keiner, kiste=kiste, sekt=sekt, draussen=draussen))
