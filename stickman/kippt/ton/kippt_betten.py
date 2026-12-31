"""Setzt ../src/kippt.ton.json zusammen: Betten (aus den Woertern berechnet) + kippt_ton_1.json (Nr. 1 bis 13) + kippt_ton_2.json (Nr. 14 bis 26).
Nach jeder neuen Stimme / neuen kippt.zeit.json noch einmal laufen lassen, danach mischen.py:  python3 kippt_betten.py && python3 mischen.py kippt --sprache de --bild"""
import json, os, sys
HIER = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HIER)
from mischen import wann
S = os.path.join(HIER, '..', 'src'); lade = lambda n: json.load(open(os.path.join(S, n))); Z = lade('kippt.zeit.json'); W, D = Z['woerter'], Z['dauer']
an = lambda wort, d=0, nr=1, ende=False: round(wann({'wort': wort, 'nr': nr, 'ende': ende, 'versatz': d}, W), 3)
tuer, ziegel, sucht, krach, links = an('vorn', .77, ende=True), an('Also', -.06, 2), an('Und', -.06), an('Klavier', .66, ende=True), an('Links', -.06)
raffer, dach0, versuch, welchen, saal, triangel = an('drauf', .16, ende=True), an('drauf', 3.36, ende=True), an('In', -.06), an('Welchen'), an('Eine', -.06), an('Nur', -.06)
pling, knall, immer, keil, nochmal = an('Triangel', 0, ende=True), an('Triangel', 2.6, ende=True), an('Immer', -.06), an('Türkeil', .4), an('König', -.32, 2)
b = lambda name, von, bis, laut, art=None, **o: {'name': name, 'von': von, 'bis': bis, 'laut': laut, **o, **({'optionen': {'art': art}} if art else {})}
M = lambda von, bis, laut, seed=0, art='verspielt', **o: b('klangteppich', von, bis, laut, art, seed=seed, **{'ein': .08, 'aus': .12, **o})
BETTEN = [
    # Saalton bis zum Pling, danach zweieinhalb Sekunden nur Nachhall, zurueck erst mit dem Knall der Tuba
    b('raumton', 0, pling, -30, 'flur', ein=.03, aus=.02), b('raumton', knall, 'ende', -30, 'flur', ein=.1, aus=.03),
    b('gemurmel', tuer + .4, ziegel, -30, ein=.4, aus=.3), b('gemurmel', saal, triangel, -29, ein=.2, aus=.1), b('gemurmel', immer, keil, -33, ein=.3, aus=.3),
    M(0, tuer, -23, ein=.03, aus=.03), M(tuer + .7, ziegel, -28, 0, 'spannung', ein=.4), M(ziegel, sucht, -24, 1), M(sucht, krach, -27, 0, 'spannung', aus=.03), M(links, raffer, -25, 2),
    M(raffer, dach0, -22, 0, 'treibend', aus=.08), M(dach0, versuch, -25, 1, aus=.2), M(versuch, welchen - .05, -28, 0, 'ruhig', ein=.3, aus=.05), M(welchen + .5, saal, -29, 0, 'spannung', ein=.3),
    M(saal, triangel, -25, 2), M(triangel, pling, -26, 0, 'spannung', aus=.02),
    M(immer, keil, -25, 1, aus=.04), M(keil + .35, nochmal, -23, 0, 'froehlich', aus=.05), M(nochmal, 'ende', -23, 0, ein=.03, aus=.03),
]
T = lade('kippt_ton_1.json') + lade('kippt_ton_2.json')
for e in T:  # der Turmsturz ist der lauteste Moment, davor bleibt alles darunter
    if not knall - .1 <= wann(e, W) <= knall + 2.6 and e['laut'] > -9: e['laut'] = round(-9 + (e['laut'] + 9) * .5, 1)
L = BETTEN + T
for e in L: assert wann(e, W) < D and (e.get('bis') in (None, 'ende') or e['bis'] > e['von']), e
for e in T:  # Stille nach dem Pling: nichts zwischen Pling und Ausatmen
    assert not pling + .1 < wann(e, W) < pling + 1.0 and not (wann(e, W) < pling and wann(e, W) + e.get('dauer', .3) > pling + .05), e
L.append({'stille': [pling, knall]})
open(os.path.join(S, 'kippt.ton.json'), 'w').write('[\n' + ',\n'.join('  ' + json.dumps(e, ensure_ascii=False) for e in L) + '\n]\n')
print(len(BETTEN), 'Betten,', len(L), 'Klaenge zusammen', dict(tuer=tuer, ziegel=ziegel, sucht=sucht, krach=krach, links=links, raffer=raffer, dach0=dach0, versuch=versuch, welchen=welchen, saal=saal, triangel=triangel, pling=pling, knall=knall, immer=immer, keil=keil, nochmal=nochmal))
