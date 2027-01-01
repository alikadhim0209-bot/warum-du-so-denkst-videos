"""Schreibt ../src/pfandflasche.ton.json. Alles haengt an Woertern; nur die Enden der Betten sind Sekunden und werden hier aus zeit.json gerechnet.
Nach einer neuen Sprecheraufnahme einmal laufen lassen (in ton/): python3 pfandflasche_ton.py   danach: neue_folge.sh pfandflasche ton"""
import json, re
import numpy as np, sammlung
Z = json.load(open('../src/pfandflasche.zeit.json')); W = Z['woerter']; z = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); L = []
def an(w, nr=1, e=False): return [x for x in W if z(x['w']) == z(w)][nr - 1]['e' if e else 't']
def k(name, wort, v=0, laut=-10, nr=1, dauer=None, a=None, b=None, ende=False, vorn=False, seed=0, **o):
    an(wort, nr); E = {'wort': wort, 'nr': nr, 'versatz': round(v, 3), 'name': name, 'laut': laut, 'seed': seed}
    if a is not None: o.update(a=a, b=b)
    if dauer: E['dauer'] = dauer
    if ende: E['ende'] = True
    if vorn: E['vorn'] = True
    if o: E['optionen'] = o
    if name not in ('effekt-anstieg', 'effekt-whoosh_sanft', 'alltag-viele_koffer_rollen', 'raum-stadion_jubel', 'effekt-kirchenglocke', 'raum-menge_murmelt', 'alltag-waschmaschine'):
        x = np.abs(sammlung.klang(name, E.get('dauer'), seed, **o)).max(1); E['versatz'] = round(v - min(.7, float(np.argmax(x > x.max() * .25)) / sammlung.SR), 3)  # Anlauf der Aufnahme abziehen: der Schlag sitzt auf dem Bild
    L.append(E)
def bett(name, von, bis, laut, **o): L.append({'name': name, 'von': round(von, 2), 'bis': round(bis, 2), 'laut': laut, 'ein': .08, 'aus': .2, **({'optionen': o} if o else {})})
def piep(wort, v=0, laut=-8, nr=1, seed=0, h=1): k('alltag-kasse_piept', wort, v, laut, nr, a=0, b=.3, seed=seed, hoehe=h)
D = Z['dauer']; laden2 = an('So') - .1; stra = an('Dann') - .1; ger = an('In') - .1; kue = an('Zu') - .1
# Orte
bett('raum-tischventilator', 0, laden2, -34); bett('raum-einkaufsstrasse', laden2, stra, -25); bett('raum-tischventilator', stra, ger, -34); bett('raum-klasse_still', ger, kue, -28); bett('raum-kuehlschrank_brummt', kue, D, -25)
# Musik wechselt mit der Geschichte
bett('musik-verspielt_1', 0, an('Nach') - .1, -23); bett('musik-spiel_energie', an('Nach') - .1, an('Die', 2) - .1, -22); bett('musik-tuba', an('Die', 2) - .1, stra, -23); bett('musik-schleich', stra, an('Rudi', 3) - .1, -22); bett('musik-verspielt_2', ger, kue - .1, -26); bett('musik-spannung_1', kue, an('Piep', 4) - .25, -24)
# 1 bis 4
k('effekt-swish', 'Rudi', 0, -9, a=.36, b=.9); k('alltag-flaeschchen', 'eine', 0, -12); k('effekt-swish', 'Nur', -.15, -11, a=.2, b=.8, hoehe=1.2); k('effekt-glitzer', 'Nur', .35, -13, dauer=1.0, a=.05, b=1.9)
k('effekt-anstieg', 'Und', -.1, -14, dauer=.5, a=3.0, b=4.0); k('eigene-goldregen', 'damit', -.1, -6, vorn=True); k('effekt-kasse', 'vierundvierzigtausend', .1, -9, a=.07, b=1.6); k('alltag-scheine_zaehlen', 'Euro', 0, -13)
k('alltag-ablegen_leicht', 'Flasche', .25, -9, 2); k('alltag-flaeschchen', 'rein', 0, -11); piep('Piep', 0, -5); k('alltag-muenze', 'Fünfundzwanzig', .05, -8, a=0, b=.5)
# 5 Presse, 6 basteln, 7 Flasche kullert
k('alltag-ruetteln', 'Normal', -.05, -13); k('effekt-muellpresse', 'zerquetscht', -.35, -7, dauer=1.4, a=.3, b=2.6); k('alltag-luftballon_quietscht_1', 'zerquetscht', .05, -11); k('mensch-erschrecken_mann', 'zerquetscht', .15, -13, a=0, b=.5)
for i in range(3): k('effekt-metal', 'Aber', .25 + .4 * i, -9, dauer=.4, a=0, b=.6, seed=i, hoehe=1.1 + .05 * i)
k('effekt-ding', 'gebastelt', .2, -12); k('alltag-ruetteln', 'Flasche', -.05, -12, 3, hoehe=.85); k('effekt-plopp', 'wieder', -.05, -6); k('alltag-zitrone_rollt', 'raus', -.25, -9); k('alltag-ablegen_weich', 'raus', -.03, -9, a=0, b=.2)
# 8 noch mal
k('effekt-swish', 'Also', 0, -12, a=.2, b=.8); piep('Piep', 0, -5, 2); k('effekt-plopp_2', 'Piep', .55, -11, 2); k('effekt-swish', 'noch', .05, -12, 2, a=.2, b=.8, hoehe=1.15); piep('Piep', 0, -5, 3, h=1.06); k('effekt-plopp_2', 'Piep', .6, -11, 3)
# 9 hundert, 10 tausend, 11 zehntausend
n = int((an('Nach', 2) - an('Nach')) * 2.1 - .2)
for i in range(n): piep('Nach', -.1 + (.4 + i) / 2.1, -11, h=1 + .02 * i)
k('alltag-muenzen_kasse', 'fünfundzwanzig', .1, -11, 2, dauer=1.2)
piep('Nach', .25, -11, 2, h=.95); piep('Nach', .95, -11, 2, h=.9); k('alltag-stuhl_knarrt', 'Arm', -.05, -10, dauer=.8); k('alltag-seufzer_mann', 'weh', -.05, -9, dauer=1.0)
piep('zehntausend', -.1, -12, h=.85); piep('zehntausend', .55, -12, h=.85); piep('piept', 0, -5, h=.78); piep('piept', .36, -6, h=.78); piep('selbst', .1, -6, h=.72)
# 12 Zeitraffer
m = int((an('Die', 2) - .1 - an('Hunderttausend') + .1) * 4.3)
for i in range(m): piep('Hunderttausend', -.1 + (.4 + i) / 4.3, -13, h=1 + .25 * i / max(1, m))
k('alltag-ruetteln', 'Hunderttausend', .1, -10); k('effekt-funken', 'Hunderttausend', .2, -11, dauer=.9); k('alltag-waschmaschine', 'Hunderttausend', -.05, -14, dauer=3.0); k('effekt-hiss', 'Hunderttausend', .9, -14, dauer=1.4, a=0, b=2); k('alltag-ruetteln', 'Hundertfünfzigtausend', .1, -8, hoehe=1.15); k('effekt-funken', 'Hundertfünfzigtausend', .5, -10, dauer=.9); k('effekt-wucht', 'Hundertfünfzigtausend', 0, -13, dauer=1.0); k('effekt-motor_aus', 'Die', -.25, -12, 2, dauer=.9)
# 13 Pflaster
k('alltag-luftballon_quietscht_2', 'hat', 0, -13, 4, dauer=.6); k('alltag-klebeband', 'Falten', -.1, -7)
# 14 bis 16
k('alltag-viele_koffer_rollen', 'Nur', -.1, -15, 2, dauer=1.1); k('mensch-frau_hm', 'wundert', .1, -7); k('alltag-rad_quietscht_1', 'So', 0, -15, dauer=.7); k('effekt-whoosh_sanft', 'mehr', -.25, -8, dauer=1.7); k('raum-stadion_jubel', 'ganzes', -.1, -8, dauer=2.0, a=0, b=6, vorn=False)
# 17 bis 20
k('alltag-stift_schreibt', 'Dann', .1, -9, dauer=1.4); k('mensch-mann_pfeift_unschuldig', 'rechnet', .1, -14, dauer=1.6); k('alltag-stoff_jacke', 'viele', -.2, -15, dauer=.5); k('alltag-eimer_abstellen', 'passen', -.15, -12, dauer=.6); k('alltag-ruetteln', 'gar', -.25, -8); k('alltag-ruetteln', 'gar', .2, -10, hoehe=1.1); k('effekt-plopp', 'nicht', .05, -11, hoehe=1.3); k('effekt-swish', 'Wo', 0, -12, a=.2, b=.8)
k('effekt-anstieg', 'Rudi', -.1, -9, 3, dauer=1.35, a=2.5, b=4.0); k('effekt-glitzer', 'hoch', .15, -11, dauer=.9, a=.05, b=1.9); k('effekt-treffer', 'Hier', -.02, -7, 2, dauer=.9); k('alltag-messbrett_klack', 'Hier', .52, -6, 2, dauer=.5)
# 21 bis 24
k('effekt-kirchenglocke', 'In', -.1, -13, dauer=1.8, a=.05, b=4); k('raum-menge_murmelt', 'wirklich', 0, -16, dauer=1.4, a=0, b=8); k('effekt-gasp', 'Hundertsiebenundsiebzigtausend', .2, -11, dauer=1.0); k('mensch-menge_stoehnt', 'dieselbe', .1, -13, dauer=1.0); k('alltag-auktion_hammer', 'Urteil', .03, -3, a=0, b=.4, vorn=True); k('alltag-auktion_hammer', 'Urteil', .4, -4, a=0, b=.5, vorn=True); k('effekt-squeak', 'zehn', .1, -13); k('mensch-aufatmen_mann', 'Bewährung', .25, -7, a=0, b=.88)
# 25, 26
k('alltag-schritte_barfuss', 'Zu', -.05, -12, dauer=.9); k('alltag-kuehlschrank_auf', 'Kühlschrank', .1, -5); k('alltag-flaeschchen', 'auf', .25, -12, 2); k('effekt-anstieg', 'Und', .0, -12, 4, dauer=1.0, a=3.0, b=4.0)
piep('Piep', 0, -2, 4); piep('Piep', .62, -7, 4); k('mensch-erschrecken_mann', 'Piep', .18, -9, 4, a=0, b=.5)
json.dump(L, open('../src/pfandflasche.ton.json', 'w'), ensure_ascii=False, indent=0); print(len(L), 'Klaenge')
