"""Schreibt ../src/pfaendung.ton.json. Alles haengt an Woertern; nur die Enden der Betten sind Sekunden und werden hier aus zeit.json gerechnet.
Nach einer neuen Sprecheraufnahme einmal laufen lassen (in ton/): python3 pfaendung_ton.py   danach: neue_folge.sh pfaendung ton"""
import json, re
import numpy as np, sammlung
Z = json.load(open('../src/pfaendung.zeit.json')); W = Z['woerter']; z = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); L = []; D = Z['dauer']
def an(w, nr=1, e=False): return [x for x in W if z(x['w']) == z(w)][nr - 1]['e' if e else 't']
OHNE = ('effekt-anstieg', 'effekt-whoosh_sanft', 'raum-muellauto_leerlauf', 'effekt-seil_ziehen', 'alltag-uhr_tickt')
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
anruf, warten, wieder, ups, ger, nichts, kein, dann, tag, walter, stunde, nur = an('Walter') - c, an('Bitte') - c, an('Er', 2) - c, an('Irgendwann') - c, an('Aber') - c, an('Und', 3) - c, an('Kein', 3) - c, an('Dann', 2) - c, an('Guten') - c, an('Und', 5) - c, an('Eine') - c, an('Nur') - c
# Orte
bett('raum-voegel_garten', 0, anruf, -27); bett('alltag-amb_wohnung', anruf, warten, -30); bett('alltag-amb_buero', warten, wieder, -28); bett('alltag-amb_wohnung', wieder, ups, -30); bett('alltag-amb_buero', ups, ger, -28); bett('raum-klasse_still', ger, nichts, -28); bett('alltag-amb_buero', nichts, kein, -28); bett('alltag-amb_wohnung', kein, dann, -30); bett('stadtbett', dann, tag, -26); bett('alltag-amb_buero', tag, nur, -27); bett('stadtbett', nur, D, -27)
# Musik. musik-verspielt_1 gehoert NUR der Warteschleife: Telefon (fern), spaeter Walters Summen, letztes Bild, immer derselbe Anfang
bett('musik-schleich', 0, an('Und') - c, -21); bett('musik-spannung_1', an('Und') - c, anruf, -22); bett('musik-schleich', anruf, an('Bitte') , -25, a=8)
MEL = dict(a=0.1); bett('musik-verspielt_1', an('warten', 1, True) + .05, wieder, -13, .02, .05, fern=.25, **MEL); bett('musik-verspielt_1', an('warten', 2, True) + .05, ups, -13, .02, .08, fern=.25, **MEL)
bett('musik-schleich', ups, an('Ups') - .1, -22, a=3); bett('musik-spannung_1', an('Kein', 2) - c, nichts, -24, a=8); bett('musik-schleich', nichts, an('Nichts') - .2, -23, a=12); bett('musik-warm_1', kein, dann, -25)
bett('musik-marsch', dann, an('Da', 2) - c, -20, .05, .1); bett('musik-spannung_1', an('Da', 2) - c, an('warten', 3) + .2, -23, a=4)
bett('musik-verspielt_1', an('summt'), stunde, -12, .1, .25, fern=.1, **MEL); bett('musik-warm_1', stunde, an('Zettel', 3), -23, a=6); bett('musik-verspielt_1', an('Bezahlt', 2) + .25, D, -11, .05, .3, fern=.1, **MEL)
# 1 bis 4 Haustuer
k('alltag-klebeband', 'Die', .0, -6, vorn=True); k('alltag-holz_klopf', 'Bank', .0, -8); k('alltag-holz_klopf', 'Walters', -.05, -8, seed=2); k('mensch-aufatmen_mann', 'Haus', .15, -12); k('effekt-plopp', 'keinen', .0, -9); k('effekt-whoosh_sanft', 'Stell', -.2, -14); k('alltag-schein', 'bar', -.1, -7); k('effekt-kasse', 'Komplett', .1, -9, dauer=1.2, aus=.3); k('alltag-papier_schwer', 'klebt', .0, -9)
k('effekt-anstieg', 'an', -.7, -16, dauer=an('Zwangsversteigerung') - an('an') + .65); k('effekt-wucht', 'Zwangsversteigerung', .0, -4, vorn=True, dauer=1.4, aus=.3); k('alltag-tasse_laut', 'Zwangsversteigerung', .5, -5)
# 5 bis 8 Telefon
k('110-freizeichen', 'ruft', -.2, -12, dauer=1.0, aus=.1); k('alltag-stuhl_knarrt', 'Kredit', .2, -14); k('effekt-plopp_2', 'warten', .2, -8); k('alltag-tasse_ab', 'Musik', .45, -13); k('110-freizeichen', 'Er', .3, -12, nr=2, dauer=.9, aus=.1); k('alltag-aufgelegt', 'Irgendwann', -.45, -12, dauer=.4, aus=.05)
k('effekt-plopp_2', 'warten', .2, -9, nr=2); k('alltag-stuhl_knarrt_2', 'kann', .0, -13); k('alltag-tasse_ab', 'auswendig', .1, -14)
# 9 bis 14
k('alltag-papier_leicht', 'merkt', .0, -11); k('alltag-papier_schieben', 'auch', .1, -13); k('effekt-boing', 'Ups', .0, -5, vorn=True); k('alltag-papier_schwer', 'Kein', -.05, -8); k('effekt-plopp', 'Schulden', .0, -10)
k('alltag-papier_schwer', 'viel', .0, -6, seed=1); k('alltag-papier_schieben', 'Geld', .25, -7); k('effekt-ding', 'gekostet', .15, -12, dauer=1.0, aus=.4)
k('alltag-auktion_hammer', 'zahlt', .0, -2, vorn=True, dauer=.34, aus=.05); k('alltag-auktion_hammer', 'Bank', .0, -1, nr=3, vorn=True)
k('alltag-papier_schwer', 'Nichts', -.65, -6); k('effekt-whoosh_sanft', 'Nichts', -.3, -13); k('effekt-plopp_2', 'Nichts', .28, -5, vorn=True)
t0, t1 = an('Kein', 4) - .1, an('lang') + .1
bett('alltag-uhr_tickt', kein, t0 + .2, -15)
for i in range(5):  # jedes fallende Kalenderblatt, Zeiten wie im Bild
    zt = t0 + (t1 - t0) * i / 4; j = max((x for x in W if x['t'] <= zt + .02), key=lambda x: x['t']); nr = [y for y in W if z(y['w']) == z(j['w'])].index(j) + 1; k('alltag-papier_leicht', j['w'], zt - j['t'], -7, nr=nr, seed=i)
# 15 bis 17
k('raum-muellauto_leerlauf', 'Dann', -.1, -11, nr=2, dauer=an('steigen') - dann, aus=.5); k('effekt-luftbremse', 'Möbelwagen', .55, -5, vorn=True); k('alltag-autotuer_zu', 'Polizisten', .0, -7); k('alltag-schritte_stein', 'steigen', -.1, -9, dauer=1.2, aus=.2); k('alltag-schritte_stein', 'Walters', -.1, -10, nr=3, dauer=.9, aus=.2, seed=2); k('alltag-papier_schwer', 'Mit', .05, -7)
# 18 bis 21
k('alltag-ladenglocke', 'Guten', -.05, -6); k('effekt-wucht', 'pfänden', .0, -6, vorn=True, dauer=1.2, aus=.4); k('alltag-stuhl_rollt', 'Stühle', -.1, -6, dauer=1.0, aus=.2); k('alltag-stuhl_knarrt', 'Schreibtische', .0, -7); k('alltag-holz_klopf', 'Schreibtische', .5, -8); k('alltag-geschirr_bebt', 'Sogar', .05, -6, dauer=1.5, aus=.2)
k('effekt-seil_ziehen', 'klammert', -.1, -8, dauer=1.6, aus=.3); k('alltag-stuhl_knarrt', 'Sessel', .0, -8, seed=1); k('effekt-plopp', 'anrufen', .0, -11); k('effekt-anstieg', 'Bitte', -.9, -15, nr=3, dauer=an('warten', 3) - an('Bitte', 3) + 1.1); k('effekt-wucht', 'warten', .15, -6, nr=3, vorn=True, dauer=1.1, aus=.5)
# 22 bis 24
k('alltag-tasse_ab', 'Musik', .0, -14, nr=3); k('alltag-stuhl_knarrt_2', 'kennt', .1, -14)
k('alltag-schritte_barfuss', 'Walter', -.05, -11, nr=2, dauer=.9, aus=.2); k('alltag-stuhl_knarrt', 'hin', -.1, -7); k('effekt-ding', 'Stunde', .0, -9, dauer=1.4, aus=.5); k('alltag-schritte_stein', 'Stunde', .0, -13, dauer=.7, aus=.1); k('alltag-schein', 'Scheck', .0, -5, vorn=True); k('effekt-kasse', 'Scheck', .1, -7, dauer=1.4, aus=.4); k('effekt-wucht', 'bleiben', .0, -9, dauer=.8, aus=.3); k('alltag-geschirr_bebt', 'bleiben', .05, -12, dauer=.5, aus=.2)
k('alltag-papier_schwer', 'Nur', .1, -10); k('alltag-klebeband', 'klebt', .05, -4, nr=2, vorn=True); k('alltag-holz_klopf', 'jetzt', .0, -8, nr=2); k('alltag-holz_klopf', 'Zettel', .0, -8, nr=3, seed=2); k('effekt-stempel', 'Bezahlt', .0, -3, nr=2, vorn=True)
json.dump(L, open('../src/pfaendung.ton.json', 'w'), ensure_ascii=False, indent=1); print(len(L), 'Klaenge')
