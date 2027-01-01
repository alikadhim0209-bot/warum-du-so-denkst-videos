"""Schreibt ../src/orden.ton.json. Alles haengt an Woertern; nur die Enden der Betten sind Sekunden und werden hier aus zeit.json gerechnet.
Nach einer neuen Sprecheraufnahme einmal laufen lassen (in ton/): python3 orden_ton.py   danach: neue_folge.sh orden ton"""
import json, re
import numpy as np, sammlung
Z = json.load(open('../src/orden.zeit.json')); W = Z['woerter']; z = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); L = []; D = Z['dauer']
def an(w, nr=1, e=False): return [x for x in W if z(x['w']) == z(w)][nr - 1]['e' if e else 't']
OHNE = ('effekt-anstieg', 'effekt-whoosh_sanft', 'alltag-uhr_tickt')
def k(name, wort, v=0, laut=-10, nr=1, dauer=None, a=None, b=None, vorn=False, seed=0, ende=False, aus=0, **o):
    an(wort, nr); E = {'wort': wort, 'nr': nr, 'versatz': round(v, 3), 'name': name, 'laut': laut, 'seed': seed}
    if a is not None: o['a'] = a
    if b is not None: o['b'] = b
    if dauer: E['dauer'] = round(dauer, 2)
    if ende: E['ende'] = True
    if vorn: E['vorn'] = True
    if aus: E['aus'] = aus
    if o: E['optionen'] = o
    if name not in OHNE:
        x = np.abs(sammlung.klang(name, E.get('dauer'), seed, **o)).max(1); E['versatz'] = round(v - min(.7, float(np.argmax(x > x.max() * .25)) / sammlung.SR), 3)
    L.append(E)
def bett(name, von, bis, laut, ein=.08, aus=.2, fern=0, **o): L.append({'name': name, 'von': round(von, 2), 'bis': round(min(bis, D), 2), 'laut': laut, 'ein': ein, 'aus': aus, **({'fern': fern} if fern else {}), **({'optionen': o} if o else {})})
c = .1  # Schnitt kurz vor dem Wort
O = dict(zip(['buero','werk','aus','zeit','ruf','heim','ger','amt','flur','chef'], [an('Sag') - c, an('Und', 1) - c, an('Also') - c, an('Ein', 1) - c, an('Bis') - c, an('Paco', 5) - c, an('Vor') - c, an('Und', 4) - c, an('Der', 7) - c, an('Er', 5) - c])); g = O.get
# Orte
bett('raum-menge_murmelt', 0, an('Nur') - c, -27); bett('raum-klasse_still', an('Nur') - c, g('buero'), -28); bett('alltag-amb_buero', g('buero'), g('werk'), -28); bett('effekt-hiss', g('werk'), g('aus'), -30); bett('raum-voegel_garten', g('aus'), g('zeit'), -22); bett('alltag-amb_buero', g('zeit'), g('ruf'), -28); bett('raum-menge_murmelt', g('ruf'), an('greift'), -30); bett('raum-klasse_still', an('greift'), g('heim'), -29); bett('alltag-amb_wohnung', g('heim'), g('ger'), -28); bett('raum-klasse_still', g('ger'), g('amt'), -27); bett('alltag-amb_wohnung', g('amt'), g('flur'), -29); bett('alltag-amb_flur', g('flur'), g('chef'), -26); bett('effekt-wind', g('chef'), D, -31)
# Musik
bett('musik-blaskapelle_tusch', 0, an('Nur') - .15, -17, .02, .1); bett('musik-schleich', an('Nur'), g('werk'), -23); bett('musik-verspielt_1', g('werk'), g('zeit'), -22); bett('musik-spiel_energie', g('zeit'), g('ruf'), -21); bett('musik-spannung_1', g('ruf'), an('Stille') - .1, -22); bett('musik-spannung_1', an('Und', 3) - c, an('Noch') - .1, -22, a=6); bett('musik-warm_1', g('heim'), g('ger'), -21); bett('musik-schleich', g('ger'), an('Siebenundzwanzigtausend') - .15, -23, a=8); bett('musik-traurig_1', an('Ein', 2) - c, an('Bleibt') - c, -22); bett('musik-schleich', an('Bleibt') - c, an('Pacos') - c, -22, a=14); bett('musik-marsch', g('flur'), an('Er', 3) - c, -18, .04, .08); bett('musik-spannung_1', an('Er', 4) - c, an('reißt') + .1, -21, a=10); bett('musik-verspielt_1', an('großer') - .1, D, -16, .05, .3)
# 1 bis 3 Saal
k('effekt-tada', 'Der', .0, -11, dauer=1.6, aus=.4); k('effekt-ding', 'Orden', .0, -11, dauer=1.0, aus=.4); k('mensch-applaus_menge', 'Zwanzig', -.1, -9, dauer=an('Nur') - an('Zwanzig') + .05, aus=.15); k('effekt-plopp', 'Zwanzig', .0, -7, vorn=True); k('alltag-stuhl_knarrt', 'einer', .1, -11); k('effekt-plopp_2', 'Paco', .0, -6, vorn=True)
# 4 bis 8 Buero
k('alltag-tasse_ab', 'Sag', .15, -11); k('alltag-stuhl_rollt', 'Kollege', .0, -14, dauer=.7, aus=.2); k('alltag-papier_schwer', 'morgen', -.1, -6); k('alltag-papier_schwer', 'Übermorgen', -.1, -6, seed=1); k('effekt-whoosh_sanft', 'Wann', -.15, -14); k('effekt-ding', 'sagst', .0, -14, dauer=.8, aus=.3); k('alltag-schritte_stein', 'Im', -.1, -14, dauer=.6, aus=.1); k('alltag-stuhl_knarrt_2', 'eigentlich', .0, -14); k('effekt-whoosh_sanft', 'drüben', -.1, -8); k('effekt-boing', 'drüben', .15, -11)
# 9 bis 11 Wasserwerk, Balkone
k('alltag-rad_quietscht_1', 'Und', .0, -8, dauer=1.0, aus=.1); k('effekt-metal', 'Wasserwerk', .2, -11, nr=2, dauer=.7, aus=.2); k('effekt-whoosh_sanft', 'Der', -.05, -8, nr=2); k('effekt-boing', 'Der', .2, -11, nr=2, seed=1); k('effekt-boing', 'Also', .15, -7); k('effekt-plopp', 'keiner', .0, -9)
# 12 bis 14 Zeitraffer
k('effekt-anstieg', 'Ein', .0, -17, dauer=an('Sechs') - an('Ein') + .2)
for w, n in (('Ein', 1), ('Zwei', 1)): k('alltag-papier_schwer', w, .0, -5, nr=n)
for i in range(4): k('alltag-papier_leicht', 'Sechs', -.22 + i * .12, -6, seed=i)
k('effekt-wucht', 'Sechs', .25, -7, vorn=True, dauer=1.0, aus=.4); k('alltag-schritte_stein', 'seinem', .0, -11, dauer=1.6, aus=.3); k('effekt-creak', 'wächst', -.05, -7, dauer=an('Decke') - an('wächst'), aus=.1); k('effekt-plopp', 'wächst', .2, -9); k('effekt-wucht', 'Decke', .0, -9, dauer=.7, aus=.3); k('effekt-plopp_2', 'Decke', .3, -7)
pd = (g('ruf') - an('Und', 2) + c) / 4
for i in range(4):  # jeder Umschlag landet auf dem Stapel
    zt = an('Und', 2) - c + pd * (i + .55); j = max((x for x in W if x['t'] <= zt + .02), key=lambda x: x['t']); nr = [y for y in W if z(y['w']) == z(j['w'])].index(j) + 1; k('alltag-papier_schwer', j['w'], zt - j['t'], -6, nr=nr, seed=i)
k('effekt-kasse', 'Gehalt', .0, -9, dauer=1.0, aus=.3)
# 15 bis 20 Anruf
k('effekt-ding', 'Orden', .0, -13, nr=2, dauer=.9, aus=.3); k('alltag-holz_klopf', 'greift', .3, -9); k('110-freizeichen', 'Telefon', .0, -12, dauer=1.1, aus=.1); k('effekt-whoosh_sanft', 'Paco', -.2, -13, nr=4); k('effekt-wucht', 'Stille', .0, -10, dauer=.7, aus=.3); k('alltag-uhr_tickt', 'Noch', .0, -9, dauer=1.6, aus=.1); k('alltag-schritte_stein', 'Noch', .0, -13, dauer=.5, aus=.1)
# 21 bis 23 Dachstube
k('alltag-buchseite', 'sitzt', .2, -6); k('alltag-stuhl_knarrt_2', 'Sessel', .0, -11); k('effekt-whoosh_sanft', 'Um', .1, -12); k('alltag-buchseite', 'Dach', .0, -6, seed=1); k('effekt-plopp', 'habe', .1, -12); k('effekt-whoosh_sanft', 'gelesen', .15, -11); k('alltag-holz_klopf', 'gelesen', .54, -4, vorn=True); k('effekt-boing', 'gelesen', .58, -7)
# 24 bis 28 Gericht
k('alltag-rad_quietscht_1', 'Gericht', .1, -14, dauer=.6, aus=.2); k('alltag-holz_klopf', 'war', .0, -10); k('effekt-plopp_2', 'nichts', .0, -12); k('alltag-auktion_hammer', 'ihm', .2, -2, vorn=True); k('effekt-anstieg', 'Siebenundzwanzigtausend', -.75, -16, dauer=.9); k('effekt-wucht', 'Siebenundzwanzigtausend', .1, -5, vorn=True, dauer=1.2, aus=.4); k('effekt-kasse', 'zahlen', .0, -9, dauer=1.0, aus=.3); k('alltag-papier_schieben', 'ganzes', .0, -6); k('alltag-papier_schieben', 'Jahresgehalt', .3, -7, seed=1)
# 29 bis 31 Schublade
k('effekt-ding', 'Orden', .0, -14, nr=3, dauer=.9, aus=.3); k('alltag-schublade_auf', 'geht', -.1, -6); k('effekt-metal', 'zurück', .25, -10, dauer=.5, aus=.2); k('alltag-schublade_zu', 'Schublade', .3, -3, vorn=True); k('alltag-seufzer_mann', 'Bleibt', .1, -12); k('effekt-whoosh_sanft', 'hätte', -.2, -14); k('effekt-ding', 'Pacos', .05, -6, vorn=True, dauer=1.0, aus=.4)
# 32 bis 34 Flur
k('alltag-schritte_stein', 'Der', -.05, -6, nr=7, dauer=an('Er', 3) - an('Der', 7), aus=.1); k('alltag-klopf_innen', 'klopft', .0, -3, vorn=True); k('alltag-uhr_tickt', 'Nichts', .0, -14, nr=2, dauer=.7, aus=.1); k('alltag-faust_tuer', 'klopft', .0, -2, nr=2, vorn=True); k('effekt-anstieg', 'mal', -.3, -14, nr=2, dauer=an('reißt') - an('mal', 2) + .3)
# 35 bis 38 Chefzimmer
k('effekt-tuerkrach', 'reißt', .1, -3, vorn=True); k('alltag-stuhl_knarrt', 'leerer', .0, -7); k('effekt-creak', 'Stuhl', .0, -10, dauer=.9, aus=.3); k('alltag-metall_wischen', 'viel', .0, -11, dauer=.7, aus=.2); k('mensch-husten_kurz', 'Staub', .35, -9); k('effekt-whoosh_sanft', 'Und', .1, -10, nr=5); k('effekt-wucht', 'großer', .1, -8, dauer=1.0, aus=.4)
for i in range(4): k('effekt-plopp' if i % 2 else 'effekt-plopp_2', 'Kaktus', .08 + i * .1, -6, nr=2, seed=i)
k('effekt-boing', 'Kaktus', .6, -8, nr=2)
json.dump(L, open('../src/orden.ton.json', 'w'), ensure_ascii=False, indent=1); print(len(L), 'Klaenge')
