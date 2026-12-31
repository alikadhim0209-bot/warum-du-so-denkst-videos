"""Setzt ../src/bruecke.ton.json zusammen: Betten (feste Sekunden, hier aus den Woertern berechnet) + bruecke_ton_1.json (Nacht) + bruecke_ton_2.json (Tag, Saal).
Nach jeder neuen Stimme / neuen bruecke.zeit.json noch einmal laufen lassen, danach mischen.py:  python3 bruecke_betten.py && python3 mischen.py bruecke --bild"""
import json, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from mischen import wann
S = os.path.join(HIER, '..', 'src'); lade = lambda n: json.load(open(os.path.join(S, n))); Z = lade('bruecke.zeit.json'); W, D = Z['woerter'], Z['dauer']
an = lambda wort, d=0, nr=1, ende=False: round(wann({'wort': wort, 'nr': nr, 'ende': ende, 'versatz': d}, W), 3)
weit, haelt, schlaf, trag, legt, zahl = an('ganze', -.05), an('Hält', -.06), an('Nein', .24), an('Egal', .08), an('eben', 3.33, ende=True), an('Dreihundertvierundsechzig', -.06)
halt, los, tag = an('vier', .1), an('vier', .9), an('Jahrzehnte', -.06)  # Einfrieren beim Zahlbild: dazwischen kein Bett
ruhe, polizei, damit, saal, sauer, chef = an('Ärger', -.06), an('Da', -.06), an('Damit', -.06), an('Und', -.06, 2), an('sauer', 0, ende=True), an('Präsident', -.4)
still, knall = an('Lineal', -.3, 2), an('Lineal', .02, 2)  # kurz fast still vor dem lautesten Wort
b = lambda name, von, bis, laut, art=None, **o: {'name': name, 'von': von, 'bis': bis, 'laut': laut, **o, **({'optionen': {'art': art}} if art else {})}
BETTEN = [
    b('wind', 0, weit, -30), b('wind', weit, haelt, -23, ein=.3, aus=.3), b('wind', haelt, halt, -30, aus=.04), b('wind', los, tag, -30, ein=.1),
    b('bugwelle', 0, halt, -27, aus=.04), b('bugwelle', los, tag, -27, ein=.1),
    b('klangteppich', 0, weit, -23, 'verspielt', ein=.05, aus=.15), b('klangteppich', haelt, schlaf, -24, 'verspielt', ein=.1, aus=.2), b('klangteppich', trag, legt, -24, 'ruhig', ein=.3, aus=.2), b('klangteppich', zahl, halt, -23, 'verspielt', ein=.05, aus=.03),
    b('stadtbett', tag, saal, -27, ein=.05, aus=.1), b('wind', tag, saal, -30), b('motor', tag, ruhe, -19, 'lkw', ein=.15, aus=.2), b('motor', ruhe, damit, -26, 'lkw', ein=.2, aus=.2),
    b('gemurmel', saal, sauer, -24, ein=.6, aus=.12), b('klangteppich', round(saal + .2, 3), sauer, -27, 'spannung', aus=.1), b('gemurmel', chef, still, -26, ein=.2, aus=.05), b('gemurmel', knall, 'ende', -20, ein=.05, aus=.15),
]
T = lade('bruecke_ton_1.json') + lade('bruecke_ton_2.json')
for e in T:  # Reihenfolge der Lautheit: Lineal! in Nr. 23 ist der lauteste Moment, alles andere bleibt darunter
    if abs(wann(e, W) - an('Lineal', .1, 2)) > .16 and e['laut'] > -10: e['laut'] = round(-10 + (e['laut'] + 10) * .45, 1)
L = BETTEN + T
for e in L: assert wann(e, W) < D and (e.get('bis') in (None, 'ende') or e['bis'] > e['von']), e
open(os.path.join(S, 'bruecke.ton.json'), 'w').write('[\n' + ',\n'.join('  ' + json.dumps(e, ensure_ascii=False) for e in L) + '\n]\n'); print(len(BETTEN), 'Betten,', len(L), 'Klaenge zusammen')
