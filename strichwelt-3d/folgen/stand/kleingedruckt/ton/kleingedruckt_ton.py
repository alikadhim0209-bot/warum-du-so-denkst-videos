"""Schreibt src/kleingedruckt.ton.json. Alles haengt an Woertern; auch das Ende der Betten wird hier aus zeit.json gerechnet.
Nach einer neuen Stimme einmal laufen lassen: python3 kleingedruckt_ton.py, danach neue_folge.sh kleingedruckt ton"""
import json, os, re
S = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src'); Z = json.load(open(f'{S}/kleingedruckt.zeit.json')); W = Z.get('woerter') or Z.get('worte') or Z['w']
z = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
def an(w, nr=1):
    T = [x for x in W if z(x['w']) == z(w)]; assert len(T) >= nr, (w, nr, len(T)); return T[nr - 1]['t']
L = []
def e(w, nr, v, name, laut, **k): an(w, nr); L.append({'wort': w, 'nr': nr, 'versatz': v, 'name': name, 'laut': laut, **k})
def bett(a, b, name, laut, va=-.1, a0=None):
    """Bett von Wort a bis Wort b (None = Filmende), ueberlappt das naechste um 0,4 s"""
    d = {} if b is None else {'dauer': round(an(*b) + .3 - an(*a) - va, 2)}; o = {'optionen': {'a': a0}} if a0 is not None else {}
    e(*a, va, name, laut, **d, **({'bis': 'ende'} if b is None else {}), **o, ein=.3, aus=.5)
# Orte
bett(('Anton', 1), ('Und', 1), 'alltag-amb_wohnung', -30, 0); bett(('Und', 1), ('Du', 1), 'alltag-amb_buero', -28); bett(('Du', 1), ('Anton', 2), 'raum-voegel_garten', -27); bett(('Anton', 2), ('Dann', 1), 'alltag-amb_wohnung', -30); bett(('Dann', 1), ('In', 1), 'raum-einkaufsstrasse', -28); bett(('In', 1), ('Und', 3), 'alltag-amb_buero', -27); bett(('Und', 3), ('Dann', 2), 'alltag-amb_wohnung', -30); bett(('Dann', 2), ('Vor', 1), 'raum-einkaufsstrasse', -28, a0=8); bett(('Vor', 1), ('Später', 1), 'raum-klasse_still', -28); bett(('Später', 1), None, 'alltag-amb_wohnung', -30)
# Musik wechselt mit der Geschichte
bett(('Anton', 1), ('Du', 1), 'musik-schleich', -22, 0, .1); bett(('Du', 1), ('Anton', 2), 'musik-verspielt_1', -23); bett(('Anton', 2), ('In', 1), 'musik-schleich', -22, a0=8); bett(('In', 1), ('Dann', 2), 'musik-froehlich_ukulele', -22); bett(('Dann', 2), ('Anton', 4), 'musik-spannung_1', -22); bett(('Die', 5), ('Haben', 1), 'musik-schleich', -23, a0=14); bett(('Der', 5), ('Anton', 5), 'musik-spannung_1', -24, a0=12); bett(('Anton', 5), ('Weg', 1), 'musik-verspielt_1', -23, a0=10); bett(('Später', 1), None, 'musik-warm_1', -21)
# 1, 2: Vertrag, Stempel
e('Anton', 1, .03, 'alltag-papier_schieben', -7); e('heimlich', 1, .15, 'effekt-plopp', -13); e('Vertrag', 1, 0, 'alltag-papier_leicht', -11); e('Und', 1, .3, 'effekt-swish', -14); e('unterschreibt', 1, .12, 'effekt-stempel', -4, vorn=True); e('unterschreibt', 1, .12, 'effekt-thud', -12)
# 3 bis 5: Brief
e('Du', 1, -.05, 'alltag-tuerklingel', -12); e('Briefe', 1, 0, 'alltag-papier_schwer', -9); e('Kreditkarte', 1, 0, 'effekt-ding', -12); e('unterschreiben', 1, .1, 'alltag-papier_leicht', -12); e('Und', 2, -.05, 'effekt-whoosh2', -14); e('klein', 1, 0, 'effekt-squeak', -12); e('kostet', 1, .15, 'alltag-stoff_jacke', -9); e('kostet', 1, .45, 'effekt-plopp_2', -11); e('Eben', 1, .1, 'mensch-lachen_leise_mann', -11)
# 6 bis 9
e('Mit', 1, -.45, 'effekt-swish', -12); e('Lupe', 1, .05, 'effekt-glitzer', -13); e('tippt', 1, -.1, 'alltag-tippen_tastatur', -8); e('ab', 1, -.1, 'alltag-tippen_tastatur', -10); e('Gleiche', 1, 0, 'alltag-papier_leicht', -10); e('Größe', 1, .15, 'alltag-papier_schieben', -10); e('Nur', 2, .05, 'alltag-papier_schwer', -11); e('null', 1, 0, 'effekt-plopp', -9); e('Keine', 1, 0, 'effekt-plopp_2', -9); e('zurück', 1, .15, 'alltag-briefschlitz', -7)
# 11, 12
e('In', 1, 0, 'rascheln', -11); e('stempelt', 1, .15, 'effekt-stempel', -9); e('einer', 1, .15, 'effekt-stempel', -9)
for n in (1, 2, 3): e('Zack', n, .12, 'effekt-stempel', -3, vorn=True); e('Zack', n, .12, 'effekt-thud', -13); e('Zack', n, .3, 'alltag-papier_schieben', -13)
e('Ohne', 1, .2, 'mensch-schnarchen_zelt', -13, dauer=1.25, aus=.3); e('hinzusehen', 1, .3, 'effekt-stempel', -9)
# 13, 14
e('Und', 3, 0, 'effekt-swish', -13); e('Karte', 1, 0, 'effekt-glitzer', -8); e('geht', 1, .05, 'alltag-buchseite', -8, dauer=1.0, aus=.3); e('gut', 1, 0, 'mensch-mann_pfeift_unschuldig', -14)
# 15 bis 17
e('wirft', 1, -.1, 'alltag-tuer_auf', -6); e('wirft', 1, .08, 'effekt-whoosh2', -9); e('wirft', 1, .77, 'effekt-landung', -4, vorn=True)
for w, n in (('Zinsen', 2), ('Gebühren', 2), ('Strafe', 1)): e(w, n, .03, 'alltag-papier_schwer', -6); e(w, n, .05, 'effekt-thud', -11)
e('Geld', 1, 0, 'mensch-schlucken', -12); e('Fünfundvierzigtausend', 1, -.05, 'effekt-wucht', -8); e('Rubel', 1, 0, 'effekt-gasp', -12, dauer=1.0, aus=.3)
# 18, 19: Anstieg, Stille, Schlag
e('Gericht', 1, 0, 'mensch-klasse_murmelt', -18, dauer=2.0, aus=.5); e('Vor', 1, 0, 'alltag-auktion_hammer', -12); e('Er', 3, 0, 'alltag-papier_schwer', -11); e('unterschrieben', 1, .2, 'effekt-plopp_2', -12); e('holt', 1, -.1, 'alltag-stoff_jacke', -8); e('ganz', 3, .3, 'alltag-stoff_jacke', -9); e('Lupe', 2, .05, 'alltag-stoff_jacke', -9)
e('Anton', 4, 0, 'effekt-anstieg', -13, dauer=round(an('Sie', 2) - an('Anton', 4), 2), aus=.05); e('Sie', 2, 0, 'effekt-wucht', -6, vorn=True); e('auch', 2, .35, 'mensch-klasse_murmelt', -19, dauer=.9, aus=.4)
# 20 bis 23
e('Die', 5, .1, 'effekt-swish', -13); e('liest', 2, 0, 'mensch-frau_hm', -12); e('Null', 2, 0, 'effekt-ding', -12); e('Keine', 2, 0, 'effekt-ding', -12); e('Stempel', 1, 0, 'effekt-stempel', -7); e('Haben', 1, -.1, 'alltag-stuhl_knarrt', -11); e('immer', 1, -.1, 'alltag-luftballon_quietscht_1', -7); e('kleiner', 1, .1, 'effekt-squeak', -9); e('keiner', 1, .25, 'mensch-schlucken', -11)
# 24, 25
e('zahlen', 1, .1, 'alltag-geldstapel', -5); e('zahlen', 1, .25, 'effekt-kasse', -14, dauer=1.2, aus=.4); e('Neunzehntausend', 1, -.1, 'alltag-papier_schwer', -8); e('Zinsen', 3, 0, 'alltag-papier_leicht', -10); e('Strafe', 2, 0, 'alltag-papier_leicht', -10); e('Weg', 1, .06, 'alltag-auktion_hammer', -3, vorn=True); e('Weg', 1, .1, 'effekt-whoosh2', -9); e('Weg', 1, .2, 'rascheln', -10)
# 26 bis 29
e('Frieden', 1, 0, 'alltag-stoff_jacke', -12); e('neue', 1, .1, 'effekt-glitzer', -9); e('Aber', 1, .05, 'effekt-swish', -14); e('liest', 4, 0, 'mensch-mann_mhm', -14); e('Vertrag', 2, 0, 'alltag-papier_schieben', -10); e('Jede', 1, 0, 'alltag-papier_schieben', -12); e('Zeile', 1, .2, 'alltag-papier_schieben', -12); e('Antons', 1, 0, 'effekt-plopp', -12); e('Lupe', 3, .15, 'effekt-ding', -10)
json.dump(L, open(f'{S}/kleingedruckt.ton.json', 'w'), ensure_ascii=False, indent=0); print(len(L), 'Eintraege')
