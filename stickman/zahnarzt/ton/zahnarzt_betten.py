"""Setzt ../src/zahnarzt.ton.json zusammen: Betten (aus den Woertern berechnet) + zahnarzt_ton_1.json (Nr. 1 bis 13) + zahnarzt_ton_2.json (Nr. 14 bis 25).
Nach jeder neuen Stimme / neuen zahnarzt.zeit.json noch einmal laufen lassen, danach mischen.py:  python3 zahnarzt_betten.py && python3 mischen.py zahnarzt --bild"""
import json, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from mischen import wann
S = os.path.join(HIER, '..', 'src'); lade = lambda n: json.load(open(os.path.join(S, n))); Z = lade('zahnarzt.zeit.json'); W, D = Z['woerter'], Z['dauer']
an = lambda wort, d=0, nr=1, ende=False: round(wann({'wort': wort, 'nr': nr, 'ende': ende, 'versatz': d}, W), 3)
spalt, nie, strasse, plumps = an('Sitzt', .1, 2, True), an('Die', -.06), an('Ein', -.06), an('Mia', 1.7, 3, True)
tanz, stapf, drin, halt, los = an('Mia', 2.9, 3, True), an('Mia', 5.55, 3, True), an('Drinnen', -.06), an('Ole', -.04, 3), an('Ole', .75, 3)
versuch, lange, leer, satz = an('Forscher', -.06), an('Wie', -.06), an('Er', -.06, 1 if an('Er') > 50 else 2), an('den', -.04, 1 if an('den') > 58 else 2)
still, kitzel, knall = an('Mias', -.1), an('Kitzelpinsel', .0), an('Kitzelpinsel', .55, ende=True)  # vor dem lautesten Wort fast still
b = lambda name, von, bis, laut, art=None, **o: {'name': name, 'von': von, 'bis': bis, 'laut': laut, **o, **({'optionen': {'art': art}} if art else {})}
M = lambda von, bis, laut, seed=0, art='froehlich', **o: b('klangteppich', von, bis, laut, art, seed=seed, **{'ein': .08, 'aus': .12, **o})
BETTEN = [
    b('raumton', 0, strasse, -30, 'flur', ein=.03, aus=.08), b('raumton', drin, still, -30, 'flur', ein=.05, aus=.3), b('raumton', kitzel, 'ende', -30, 'flur', ein=.05, aus=.03),
    b('regen', strasse, stapf, -21, ein=.05, aus=.08), b('stadtbett', strasse, stapf, -27, ein=.05, aus=.08), b('regen', stapf, drin, -32, ein=.05, aus=.08), b('raumton', stapf, drin, -30, 'flur', ein=.05, aus=.05),
    M(0, spalt, -23, ein=.03), M(spalt, nie, -27, 0, 'spannung'), M(nie, strasse, -25, 1), M(strasse, plumps, -23, 2, aus=.04), M(tanz, stapf, -24, 1), M(stapf, drin, -25, 2),
    M(drin, halt, -24, 0, aus=.03), M(los, versuch, -24, 1), M(versuch, lange, -26, 0, 'ruhig'), M(lange, leer, -25, 2), M(leer, satz, -27, 0, 'spannung', aus=.04), M(knall, 'ende', -22, 0, aus=.03),
]
T = lade('zahnarzt_ton_1.json') + lade('zahnarzt_ton_2.json')
for e in T:  # Reihenfolge der Lautheit: Kitzelpinsel mit Mias Lachen ist der lauteste Moment, alles andere bleibt darunter
    if not kitzel - .1 <= wann(e, W) <= kitzel + .3 and e['laut'] > -9: e['laut'] = round(-9 + (e['laut'] + 9) * .45, 1)
L = BETTEN + T
for e in L: assert wann(e, W) < D and (e.get('bis') in (None, 'ende') or e['bis'] > e['von']), e
open(os.path.join(S, 'zahnarzt.ton.json'), 'w').write('[\n' + ',\n'.join('  ' + json.dumps(e, ensure_ascii=False) for e in L) + '\n]\n'); print(len(BETTEN), 'Betten,', len(L), 'Klaenge zusammen', dict(spalt=spalt, nie=nie, strasse=strasse, plumps=plumps, tanz=tanz, stapf=stapf, drin=drin, halt=halt, los=los, versuch=versuch, lange=lange, leer=leer, satz=satz, still=still, kitzel=kitzel, knall=knall))
