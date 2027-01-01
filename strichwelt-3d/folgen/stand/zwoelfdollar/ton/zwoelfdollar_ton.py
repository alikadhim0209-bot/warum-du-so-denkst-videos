"""Schreibt ../src/zwoelfdollar.ton.json aus den Wortzeiten: Betten laufen von Wort bis Wort.
Nach dem Einbau der echten Aufnahme (enno) noch einmal laufen lassen:  cd arbeit/zwoelfdollar/ton; python3 zwoelfdollar_ton.py
"""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)) + '/../src/zwoelfdollar'
Z = json.load(open(H + '.zeit.json')); W = Z['woerter']; n = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); N = [n(w['w']) for w in W]; L = []
def finde(s, nr=1):
    q = [n(x) for x in s.split()]; T = [i for i in range(len(N)) if N[i:i + len(q)] == q]
    if len(T) < nr: raise SystemExit(f'Wortfolge nicht gefunden: {s} {nr}')
    return T[nr - 1]
def k(s, name, laut, versatz=0, nr=1, dauer=None, **mehr):
    i = finde(s, nr); E = dict(wort=W[i]['w'], nr=N[:i + 1].count(N[i]), versatz=versatz, name=name, laut=laut)
    if dauer: E['dauer'] = round(dauer, 2)
    L.append({**E, **mehr})
def bett(a, b, name, laut, **mehr):
    """von Wortfolge a bis Wortfolge b (None = Ende)"""
    A, B = a if isinstance(a, tuple) else (a, 1), b if isinstance(b, tuple) else (b, 1); s = W[finde(*A)]['t']; e = Z['dauer'] if b is None else W[finde(*B)]['t']
    k(A[0], name, laut, nr=A[1], dauer=e - s, **{'ein': 0.3, 'aus': 0.35, **mehr})
# Raum
bett('Sami kauft', 'Die halbe Welt', 'raum-grillen_nacht', -31); bett('Sami macht', 'Und Sami', 'raum-grillen_nacht', -31); bett('Und Sami', 'Er schenkt', 'raum-grillen_nacht', -31); bett('Er schenkt', 'Und was machst', 'raum-klasse_still', -27); bett('Und was machst', None, 'raum-grillen_nacht', -30)
# Musik
bett('Sami kauft', 'Eigentlich', 'musik-spiel_energie', -19); bett('Eigentlich', 'Aber heute', 'musik-verspielt_1', -23); bett('Aber heute', 'Ding', 'musik-schleich', -22); bett('Dann piept', 'Denk mal', 'musik-spiel_energie', -20); bett('Denk mal', 'Die halbe Welt', 'musik-schleich', -24); bett('Die halbe Welt', 'Sami macht', 'musik-segeln_triumph', -18)
bett('Sami macht', 'Plopp', 'musik-verspielt_2', -21, aus=0.03); bett('Die Firma', 'Aber sie schickt', 'musik-tuba', -23); bett('Aber sie schickt', 'Schau mal', 'musik-warm_2', -22); bett('Schau mal', 'Da steht Google', 'musik-spannung_1', -21); bett('Und Sami', 'Und was machst', 'musik-warm_1', -19); bett('Und was machst', None, 'musik-verspielt_1', -21)
# Der Kauf
k('google.com', 'alltag-knopf_gross', -3, -0.2, vorn=True); k('Für zwölf', 'effekt-kasse', -9, 0); k('Eigentlich', 'effekt-whoosh_sanft', -15, -0.3)
k('tippt', 'alltag-tippen_tastatur', -8, 0); k('berühmtesten', 'alltag-tippen_tastatur', -9, 0.35); k('Da steht immer', 'alltag-taste_klick', -8, 0); k('immer', 'alltag-taste_klick', -8, 0); k('vergeben', 'effekt-stempel', -7, 0)
k('Aber heute', 'effekt-anstieg', -16, 0, dauer=1.4); k('frei', 'effekt-ding', -6, 0); k('lacht', 'mensch-lachen_leise_mann', -8, 0.1, vorn=True); k('Er drückt', 'effekt-whoosh_sanft', -14, -0.2); k('Kaufen', 'alltag-knopf_gross', -3, 0.06, vorn=True); k('Ding', 'effekt-kasse', -6, 0); k('Ding', 'effekt-ding', -4, 0); k('Einkauf', 'mensch-erschrecken_mann', -9, 0.35)
# Die Nachrichten
for i in (1, 2, 3): k('piept', 'alltag-nachricht_ton', -3 + i, 0, nr=i, vorn=True)
k('piept', 'alltag-papier_leicht', -11, 0.05); k('piept', 'alltag-papier_leicht', -10, 0.05, nr=2); k('piept', 'effekt-flap', -9, 0.1, nr=3)
k('Nachrichten', 'alltag-papier_schieben', -8, 0); k('Nachrichten', 'alltag-nachricht_ton', -9, 0.3); k('für den Chef', 'alltag-nachricht_ton', -9, 0); k('für den Chef', 'effekt-flap', -9, 0.2); k('von Google', 'alltag-nachricht_ton', -10, 0); k('von Google', 'alltag-papier_schwer', -8, 0.1); k('Und der Chef', 'alltag-papier_schwer', -8, 0.2); k('Im Schlafanzug', 'effekt-boing', -10, 0.15)
# Tagtraum, Foto, Plopp
k('Die halbe Welt', 'effekt-glitzer', -9, -0.15); k('halbe', 'effekt-plopp', -10, 0); k('sucht', 'effekt-plopp_2', -10, 0); k('dieser', 'effekt-plopp', -10, 0); k('gehört', 'musik-fanfare', -12, 0, dauer=1.6, aus=0.4); k('dir', 'effekt-glitzer', -9, 0)
k('Foto', 'effekt-shutter', -3, 0, vorn=True); k('keiner', 'effekt-shutter', -3, 0, vorn=True); k('Und dann Plopp', 'effekt-anstieg', -15, 0, dauer=0.6); k('Plopp', 'effekt-plopp', 2, 0.06, vorn=True); k('Alles weg', 'alltag-papier_leicht', -13, 0.3); k('Eine einzige', 'alltag-uhr_tickt', -10, 0, dauer=1.5, aus=0.2); k('Minute', 'effekt-ding', -12, 0.2)
# Arm, Belohnung
k('Firma', 'effekt-squeak', -12, -0.1); k('storniert', 'effekt-wisch_schnell', -7, 0); k('den Kauf', 'effekt-stempel', -9, 0); k('schickt', 'effekt-squeak', -12, -0.3); k('Belohnung', 'effekt-glitzer', -7, 0)
k('Sechstausendsechs', 'effekt-wucht', -10, 0); k('Sechstausendsechs', 'effekt-kasse', -8, 0.1); k('Komische', 'effekt-creak', -15, 0); k('Schau mal', 'effekt-whoosh_sanft', -14, -0.1); k('genau hin', 'musik-trommelwirbel_stopp', -19, 0.1, dauer=0.6, aus=0.1)
# Ziffer fuer Ziffer
for s, i in (('Sechs', 1), ('null', 1), ('null', 2), ('Sechs', 2), ('eins', 1), ('drei', 1)): k(s, 'effekt-holz_treffer', -8, 0.02, nr=i); k(s, 'effekt-ding', -13, 0.14, nr=i)
k('Da steht Google', 'effekt-whoosh_sanft', -13, 0); k('Google', 'effekt-tada', -4, 0, nr=2); k('Google', 'effekt-wucht', -11, 0, nr=2)
# Kinder, Ende
k('Will das', 'effekt-whoosh_sanft', -16, 0); k('Kindern', 'mensch-kinder_jubeln_los', -9, 0); k('lernen', 'mensch-kinder_lachen', -15, 0.1, dauer=1.6, aus=0.5); k('legt', 'effekt-squeak', -12, 0); k('noch mal', 'effekt-wucht', -11, 0); k('noch mal', 'mensch-kinder_jubeln_los', -9, 0.1)
k('Genau', 'effekt-ding', -12, 0.1); k('Du tippst', 'alltag-tippen_tastatur', -9, 0.5); k('Man weiß', 'effekt-whoosh_sanft', -16, -0.1); k('ja nie', 'alltag-taste_klick', -6, 0.5)
json.dump(L, open(H + '.ton.json', 'w'), ensure_ascii=False, indent=1); print(len(L), 'Klaenge')
