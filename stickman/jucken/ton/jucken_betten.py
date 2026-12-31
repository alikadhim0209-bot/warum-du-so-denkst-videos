"""Setzt ../src/jucken.ton.json zusammen: Betten (aus den Woertern berechnet) + jucken_ton_1.json (Nr. 1 bis 13) + jucken_ton_2.json (Nr. 14 bis 26).
Nach jeder neuen jucken.zeit.json oder geaenderten Klangliste noch einmal laufen lassen, danach neue_folge.sh jucken ton."""
import json, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from mischen import wann, spur, huelle, np
S = os.path.join(HIER, '..', 'src'); lade = lambda n: json.load(open(os.path.join(S, n))); Z = lade('jucken.zeit.json'); W, D = Z['woerter'], Z['dauer']
an = lambda wort, d=0, nr=1, ende=False: round(wann({'wort': wort, 'nr': nr, 'ende': ende, 'versatz': d}, W), 3)
# Zeitpunkte wie in zeiten(plan) aus jucken_hilfe.js
aussen, paar, fahrer, floehe = an('Dann', -.08), an('Ehepaar', 0, ende=True), an('Sogar', -.08), an('Der', -.08, 2)
gruen = an('Fahrer', .74, ende=True); alles, hinten = an('Alles', -.08), an('hinten', .15, ende=True); starr, zurueck = hinten + 1.15, hinten + 2.15
haare, nichts, wackelt = an('Haare', -.08), an('nichts', 0, ende=True), an('nichts', 2.1, ende=True); alle, letzte, brezel = an('Alle', -.08), an('Nur', -.08), an('Eine', -.08)
warum, allein, ratsch, schild = an('Warum', -.08), an('Flohkönig', 0, ende=True), an('Ratsch', -.01), an('Nur', -.08, 2)
trotz, wach, labor, dich = an('Warum', -.08, 2), an('trotzdem', .25, ende=True), an('trotzdem', 4.3, ende=True), an('Juckt', -.2, 4)
b = lambda name, von, bis, laut, art=None, **o: {'name': name, 'von': von, 'bis': bis, 'laut': laut, **o, **({'optionen': {'art': art}} if art else {})}
MUSIK = 9  # Musik insgesamt lauter oder leiser
M = lambda von, bis, laut, art='verspielt', seed=0, **o: b('klangteppich', von, bis, laut + MUSIK, art, seed=seed, **{'ein': .08, 'aus': .12, **o})
BETTEN = [
    # Bus faehrt, haelt an der Ampel (Nr. 6), haelt an der Haltestelle (Nr. 8 bis 21), faehrt wieder; Anfang und Ende gleich laut
    b('fahrgeraeusch', 0, fahrer - .4, -24, seed=0, ein=.02, aus=.5), b('fahrgeraeusch', gruen + .7, alles + .7, -25, seed=1, ein=.4, aus=.6), b('fahrgeraeusch', trotz + .6, labor, -24, seed=2, ein=.8, aus=.05), b('fahrgeraeusch', dich, 'ende', -24, seed=0, ein=.05, aus=.02),
    b('motor', fahrer - .3, gruen + .5, -29, 'lkw', seed=0, ein=.3, aus=.3), b('motor', alles + .8, allein, -33, 'lkw', seed=1, ein=.5, aus=.5),
    b('stadtbett', aussen, paar, -22, ein=.04, aus=.06), b('stadtbett', fahrer, floehe, -26, seed=1, ein=.04, aus=.05), b('stadtbett', hinten, haare, -20, seed=2, ein=.05, aus=.05), b('stadtbett', wackelt, letzte, -22, seed=3, ein=.05, aus=.1),
    b('gemurmel', alles, hinten, -24, ein=.2, aus=.1), b('gemurmel', alle, brezel - .6, -27, seed=1, ein=.2, aus=.6), b('gemurmel', trotz, wach, -27, seed=2, ein=.3, aus=.3), b('raumton', labor, dich, -28, 'flur', ein=.05, aus=.05),
    # Musik
    M(0, floehe, -23, 'anfang', ein=.02, aus=.015), M(alles, starr, -24, 'treibend', aus=.02), M(zurueck, haare, -26, seed=1, ein=.1), M(haare, alle, -23, 'spannung', aus=.05),
    M(alle, warum, -24, seed=1, aus=.3), M(warum, ratsch - .02, -25, 'spannung', seed=0, ein=.2, aus=.02), M(schild, trotz, -21, 'froehlich', aus=.3), M(trotz, wach, -26, seed=2, ein=.3, aus=.3),
    M(labor, dich, -26, seed=1, ein=.15, aus=.1), M(dich, 'ende', -23, 'schluss', ein=.06, aus=.02),
]
T = lade('jucken_ton_1.json') + lade('jucken_ton_2.json'); zahl = {}
for e in T:
    n, t = e['name'], wann(e, W)
    if n == 'rascheln':
        if e.get('dauer', 1) <= .45 and not (allein < t < ratsch): e['name'] = 'kratzen'; e['laut'] += 1; e['dauer'] = min(e['dauer'], .28)
        else: e['name'] = 'wolle'
    if n == 'klebeband': e['name'] = 'naht'; e['laut'] = -4; e['vorn'] = True
    if n == 'motor:lkw' and t > ratsch: e['name'] = 'bus_an'; e['laut'] = -13
    if n == 'stuhl' and labor < t < dich: e['name'] = 'rollt'; e['dauer'] = 1.0
    if n in ('tuer_auf', 'tuer_zu:auto') and hinten - .5 < t < haare: e['name'] = 'tuer:bus'; e['laut'] = -13; e['dauer'] = .8
for e in T:  # feste Varianten, damit eine neue Zeile nicht alle anderen Klaenge vertauscht
    n = e['name']; e.setdefault('seed', zahl.get(n, 0)); zahl[n] = zahl.get(n, 0) + 1
# Spitzen zaehmen: gemessener 100-ms-Pegel; darueber zaehlt nur noch ein Teil. Tragende Stellen duerfen lauter bleiben als der Rest
gross = lambda t: abs(t - ratsch) < .05 or paar + 1.9 < t < floehe and abs(t - gruen - .33) < .06
for i, e in enumerate(T):
    if e['name'] == 'naht': continue  # der Riss ist die Pointe, er bleibt vorn
    if ratsch - 1.3 < wann(e, W) < ratsch - .03: e['laut'] -= 6  # leise davor, damit der Riss knallt
    t, x, *_ = spur(e, i, W, D); v = float(huelle(np.pad(x, ((0, 2400), (0, 0))), 100).max()) - 3.1; g = -31 if gross(wann(e, W)) else -39 if e['name'] == 'kratzen' else -35
    if v > g: e['laut'] = round(e['laut'] - (v - g) * .65, 1)
T.sort(key=lambda e: wann(e, W)); L = BETTEN + T
for e in L: assert wann(e, W) < D and (e.get('bis') in (None, 'ende') or e['bis'] > e['von']), e
if abs(D - dich - 2.981) > .03: print(f"ACHTUNG: Schluss jetzt {D - dich:.3f} s lang, in sammlung.py 'klangteppich:schluss' auf ({8.14 - (D - dich):.3f}, 8.14) stellen")
open(os.path.join(S, 'jucken.ton.json'), 'w').write('[\n' + ',\n'.join('  ' + json.dumps(e, ensure_ascii=False) for e in L) + '\n]\n')
print(len(BETTEN), 'Betten,', len(L), 'Klaenge', dict(aussen=aussen, paar=paar, fahrer=fahrer, gruen=gruen, floehe=floehe, alles=alles, hinten=hinten, haare=haare, nichts=nichts, alle=alle, letzte=letzte, warum=warum, allein=allein, ratsch=ratsch, schild=schild, trotz=trotz, wach=wach, labor=labor, dich=dich, D=D))
