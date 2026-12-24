"""Schreibt ../src/tacho.ton.json: Geraeusche auf den Woertern (Zeiten aus tacho.zeit.json, Versatz wie in den Szenen)."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)) + '/../src/'
Z = json.load(open(H + 'tacho.zeit.json')); W = Z['woerter']
n = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
T = [(n(w.get('wort', w.get('w', ''))) if isinstance(w, dict) else n(w[0]), (w.get('von', w.get('t', w.get('a'))) if isinstance(w, dict) else w[1])) for w in W]
def an(s, nr=1):
    q = [n(x) for x in s.split()]
    for i in range(len(T)):
        if [x[0] for x in T[i:i + len(q)]] == q:
            nr -= 1
            if not nr: return T[i][1]
    raise SystemExit('nicht gefunden: ' + s)
L = []
def g(t, name, dauer=None, laut=None, pan=None, vorn=False, spitze=False, **o):
    d = dict(t=round(max(0, t), 3), name=name)
    if dauer: d['dauer'] = dauer
    if laut is not None: d['laut'] = laut
    if pan is not None: d['pan'] = pan
    if vorn: d['vorn'] = True
    if spitze: d['auf'] = 'spitze'
    if o: d['optionen'] = o
    L.append(d)
def bett(name, von, bis, laut=None, **o):
    d = dict(name=name, von=round(von, 2), bis=bis if isinstance(bis, str) else round(bis, 2))
    if laut is not None: d['laut'] = laut
    if o: d['optionen'] = o
    L.append(d)
s = lambda x, k=1: an(x, k) - 2 / 30
# Betten
bett('vogelzwitschern', 0, s('He loves')); bett('grillen', s('He loves'), s('He buys')); bett('gemurmel', s('He loves'), s('He even rents'))
bett('grillen', s('He buys'), s('Then the DMV')); bett('gemurmel', s('Then the DMV'), s("She's"), leute=6); bett('grillen', s("She's"), s('But the only'))
bett('regen', s('On a wet'), s('He copies')); bett('regen', s('He copies'), s('and feeds'), art='autodach'); bett('regen', s('and feeds'), s('Out comes')); bett('wind', s('The numbers'), s('Apparently')); bett('regen', s('Apparently'), s("And that's")); bett('fahrgeraeusch', s("And that's"), 'ende'); bett('regen', s("And that's"), s("And that's") + 1.5, art='autodach')
# 1 Zaehler rast rueckwaerts, Schluesselwurf
g(.12, 'stoppuhr', 1.5, -5, rate=16); g(an('sells') + .02, 'wusch', .3, -9); g(an('sells') + .36, 'kette', .35, -6, .3)
# 2 Motor faellt heraus
g(s('and the engine'), 'wusch'); g(s('and the engine') + .1, 'vorbeifahrt', 1.0, -8, v=16); g(an('falls') + .1, 'aufprall', 1.0, 0, vorn=True, art='schwer', glas=.2); g(an('falls') + .3, 'dampf', 1.0, -12); g(an('corner'), 'blechtonne', .5, -10, n=1)
# 3 und 4 Lenkrad, Klopfen, Zahl, Buchstabe, Koffer
g(an('storms') - .3, 'schritte', 1.1, -8, n=5, tempo=4.6, boden='asphalt'); g(an('taps'), 'klick', .12, -5); g(an('taps') + .22, 'klick', .12, -5); g(an('it says'), 'stoppuhr', .8, -8, rate=18); g(an('nine') + .02, 'klingeln', .7, -9, f=1500, n=1); g(an('thousand') + .02, 'klingeln', .7, -12, f=2000, n=1)
g(an('tell you'), 'kofferraum', .5, -7, art='auf'); g(an('tell you') + .22, 'papier', .45, -5, art='reissen'); g(an('been') - .02, 'aufprall', .5, -8, .4, art='dumpf')
# 5 Kasse
g(s('She pays'), 'wusch'); [g(an(*q), 'kasse', .7, -4) for q in (('for the car',), ('the tow',), ('a fine',))]; [g(an(*q) - .2, 'wusch', .22, -13) for q in (('the tow',), ('a fine',))]; g(an('for leaving'), 'papier', .3, -8, art='auf_tisch'); g(an('road') - .12, 'geldrascheln', 1.0, -4, art='schwall'); [g(an('road') + .16 + i * .12, 'papier', .2, -8, art='auf_tisch') for i in range(3)]
# 6 Rasen, Farbe, Schild
g(s('By Friday'), 'wusch'); [g(s('By Friday') + .16 + i * .13, 'bremsen', .4, -12, [.6, 0, -.5][i]) for i in range(3)]; g(an('painted') - .1, 'wasserstrahl', 1.1, -11, [.6, -.6]); [g(an('painted') + i * .17, 'platschen', .3, -12) for i in range(5)]; g(an('hung') + .1, 'wusch', .3, -10); g(an('a sign') + .02, 'hammer', .6, -4, n=2); g(an('only drove'), 'kette', .4, -9); g(an('only drove') + .16, 'aufprall', .5, -8, art='dumpf'); g(an('church') + .02, 'kirchenglocke', 1.6, -7, vorn=True)
# 7 Kundschaft
g(an('nurses') - .02, 'kette', .35, -8, -.2); g(an('new dads'), 'stempel', .3, -8); g(an('kick') + .02, 'aufprall', .6, -3, art='dumpf'); g(an('kick') + .1, 'zischen', .9, -10); g(an('kick') + .28, 'blechtonne', .7, -11, .3, n=1)
# 8 Mietoma
g(an('rents'), 'geldrascheln', .5, -8, art='zaehlen'); g(an('kiss') - .5, 'stoppuhr', 1.2, -12, rate=9); g(an('kiss') + .02, 'kuss', .4, -2, vorn=True); g(an('guilty') - .12, 'wusch', .3, -8); g(an('guilty') + .12, 'geige', 1.0, -10, f=330)
# 9 Neuwagen
g(an('sports') - .42, 'wusch', .4, -8); g(an('sports') + .02, 'tuer_zu', .4, -6); g(an('sports') + .22, 'tada', 1.0, -9); g(an('and out') - .06, 'tuer_zu', .4, -8); g(an('and out') + .45, 'stoppuhr', 1.7, -7, rate=7); tz = an('zero') - .03; [g(tz + d, 'aufprall', .4, -6 - i, p, art='dumpf') for i, (d, p) in enumerate(((-.05, -.4), (.04, .4), (.12, 0)))]; g(tz + .24, 'aufprall', .6, -2, vorn=True, art='schwer'); g(tz + .5, 'holzbruch', .5, -6)
# 10 Amt
g(s('Then the DMV') + .02, 'telefon', .75, -6, art='amt'); g(an('calls') + .1, 'klick', .15, -6); g(an('forty') + .08, 'stempel', .3, -4); g(an('the same') + .4, 'holzbruch', .5, -13); g(s("She's") - .14, 'wusch', .4, -8)
# 11 Kartentisch
g(an('religious') + .02, 'wusch', .35, -7); g(an('religious') + .16, 'klingeln', 1.1, -8, f=1900, n=1)
# 12 Verhoer
g(s('But the only') + .02, 'klick', .15, -6); g(s('But the only') + .1, 'hubbrummen', 2.9, -19, hoch=2); g(an('dashboard', 2) - .5, 'stoppuhr', 1.0, -12, rate=22); g(an('works for') - .26, 'boing', .5, -10); g(an('works for') + .12, 'papier', .3, -8, art='auf_tisch'); g(an('works for') + .44, 'plopp', .15, -8)
# 13 Regen, Kombi
g(s('On a wet') - .02, 'garagentor', .85, -7); g(an('Monday') + .1, 'vorbeifahrt', 1.5, -9, v=12); g(an('wagon'), 'platschen', .6, -8); g(an('pulls up') + .1, 'bremsen', .5, -9); g(an('gets out') - .42, 'tuer_auf', .4, -7); g(an('gets out') + .14, 'wusch', .25, -9); g(an('gets out') + .3, 'plopp', .15, -11); g(an('gets out') + .52, 'tuer_zu', .35, -8)
# 14 Oma, Mann geht vorbei
g(an('kisses') + .02, 'kuss', .4, -3); g(an('kisses') + .5, 'schritte', .6, -12, n=2, boden='nass'); g(an('The man') - .1, 'schritte', 1.2, -7, [.5, -.4], n=4, tempo=3.2, boden='nass'); g(an('mileage') + .3, 'donner', 1.6, -10, fern=.6)
# 15 Seriennummer, Fax
g(s('He copies'), 'wischer', 1.3, -9); g(an('serial') - .1, 'papier', .7, -14, art='blatt'); g(s('and feeds'), 'kofferraum', .5, -7, art='auf'); g(an('fax') - .05, 'faxgeraet', 1.5, -7); g(an('trunk') + .05, 'tropfen', .5, -10); g(s('Out comes'), 'wusch')
# 16 Stempel
tS = [an("car's") + .02, an('because') + .06, an('inspection') + .04, an('inspection') + .62, an('miles', 2) + .02]
[g(t, 'stempel', .4, [-1, -3, -3, -3, 0][i], vorn=i in (0, 4)) for i, t in enumerate(tS)]; [g(t + .16, 'wusch', .3, -15) for t in tS[:4]]; g(an('clerk') - .3, 'motor', 1.0, -15, art='alt'); g(an('wrote') - .1, 'papier', .4, -11, art='blatt')
# 17 Klettern, Klippe
tK, tB = an('fall off') + .14, an('cliff') + .24
g(s('The numbers'), 'motor', 1.9, -9, art='alt', drehzahl=[[0, 1400], [1.7, 4600], [1.9, 1500]]); g(s('The numbers') + .1, 'stoppuhr', 1.7, -13, rate=20); g(an('this lawn') - .02, 'platschen', .4, -8); g(an('this lawn') + .1, 'wasserstrahl', .4, -14); g(tK - .2, 'holzbruch', .3, -11); g(tK, 'sturzpfeifen', round(tB - tK, 2), -6); g(tB, 'aufprall', .9, 1, vorn=True, art='blech', glas=.5)
# 18 Abrechnung
g(s('Apparently') + .02, 'drucker', .6, -7); g(an('grandma', 5) - .15, 'wusch', .35, -8); g(an('three') - .1, 'papier', .5, -8, art='flattern'); g(an('hundred') + .1, 'stoppuhr', 1.2, -11, rate=14); g(an('airport') + .1, 'aufprall', .4, -3, .4, art='dumpf'); g(an('airport') + .2, 'boing', .5, -9)
# 19 Schluss
g(s("And that's"), 'wischer', .9, -11); g(an('report') - .32, 'wusch', .28, -11); g(an('report') - .04, 'papier', .35, -6, art='auf_tisch'); g(an('invented') + .52, 'klingeln', .5, -9, f=1500, n=1)
L = [x for x in L if x]; json.dump(L, open(H + 'tacho.ton.json', 'w'), ensure_ascii=False, indent=0); print(len(L), 'Eintraege, davon Betten', sum('von' in x for x in L))
