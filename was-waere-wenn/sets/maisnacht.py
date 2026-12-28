"""Maisfeld bei Nacht mit Maehdrescher (Folge 12). Bausteine: sets/mais.py. Bewegte Fassung der Ansicht a: sets/maisfahrt.py
  python3 sets/maisnacht.py [--view a|b] [--final]   -> build/plates/maisnacht_<view>.jpg
a = in der Gasse, der Maehdrescher kommt auf die Kamera zu (Fahrer als Figur im Anker 'fahrer', davor die Vordergrundebene)
c = wie a, aber die Maschine steht (Spitzen der Abteiler bei y = -1,05), hell vom Gedankenbild ueber DU, sparsame Geometrie: nur fuer Kamerafahrten (sets/fahrten/maisnacht.py, Kapitel 26 und 28)
b = Totale ueber das Feld, Ort und Erntefest hinten, Anker 'baer': der Eisbaer steht IM Mais, die Reihen davor liegen in der Vordergrundebene
Masse: Reihenabstand 0,75 m, 8 Reihen = 6 m Schneidwerk, Mais 2,2 bis 2,65 m hoch."""
from mais import *
import mais

FIN = '--final' in sys.argv
ansicht = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'ab'

if 'a' in ansicht:
    reset(12); mais.neu()
    rnd = random.Random(5); erde = mais._erde()
    acker(-5, -7.4, 5, 5, .022, erde); acker(-30, 5, 30, 40, .12, erde); acker(-30, -7.4, -5, 5, .07, erde); acker(5, -7.4, 30, 5, .07, erde)
    schollen(-4, -7.2, 4, 1.5, 3000, rnd, .06, erde); schollen(-2.6, -6.9, 2.6, -3, 1200, rnd, .035, erde)
    H = [mais_mesh('h%d' % i, [(0, 0)], 40 + i, 12, True, 9) for i in range(14)]
    for j in range(-26, 27):
        x0 = j * .75 + .375; y = -7.2 + rnd.random() * .1
        while y < 16:
            y += .17 * rnd.uniform(.8, 1.2)
            if abs(x0) < 3.05 or rnd.random() < .04: continue
            x = x0 + rnd.uniform(-.035, .035)
            setz(rnd.choice(H), x, y, bz(x, y) - .02, (rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(0, 6.28)), rnd.uniform(.9, 1.08))
    for i in range(30):                                                         # umgedrueckte Pflanzen in der Gasse
        x, y = rnd.uniform(-2.7, 2.7), rnd.uniform(-5.6, -1.2)
        setz(rnd.choice(H), x, y, bz(x, y) + .03, (math.radians(rnd.uniform(84, 91)), 0, rnd.gauss(0, .9)), (.95, .42, .9))
    reste(-3.4, -7, 3.4, -.6, 700, rnd); stoppeln(range(-4, 4), -7, -1.4, rnd, .24)
    M_ = Maschine(); M_.stell(0, 0, 3.1)
    baeume(-46, 46, 40, 40, rnd); sterne()
    area(-3.0, -6.6, 4.2, 3.0, 240, '#b9ceff', (48, 0, -22)); area(0, -4.5, 7.5, 4.5, 420, '#cfe2ff', (8, 0, 0))
    nacht(.42, .32)
    camera((.75, -7.4, 1.05), (.1, 0, 1.95), 25)
    render('maisnacht', 'a', {'du': (-1.0, -4.3, 0), 'gasse': (0, -3.6, 0), 'papa': (.95, -4.2, 0), 'fahrer': M_.sitz, **{'lampe%d' % i: p for i, p in enumerate(M_.lampen)}}, fg=M_.vorn, samples=48 if FIN else 10, exposure=.42)

if 'c' in ansicht:
    reset(12); mais.neu()
    rnd = random.Random(5); erde = mais._erde()
    acker(-3.6, -7.4, 3.6, 1.5, .03, erde); acker(-30, 1.5, 30, 40, .3, erde); acker(-30, -7.4, -3.6, 1.5, .09, erde); acker(3.6, -7.4, 30, 1.5, .09, erde)
    schollen(-3.4, -7.2, 3.4, 1.0, 1100, rnd, .06, erde)
    H = [mais_mesh('h%d' % i, [(0, 0)], 40 + i, 12, True, 9) for i in range(14)]
    HF = [mais_mesh('f%d' % i, [(0, 0)], 70 + i, 9, True, 5) for i in range(8)]
    for j in range(-20, 21):
        x0 = j * .75 + .375; y = -7.2 + rnd.random() * .1
        while y < 13:
            y += .17 * rnd.uniform(.8, 1.2)
            if abs(x0) < 3.05 or rnd.random() < .04: continue
            x = x0 + rnd.uniform(-.035, .035)
            setz(rnd.choice(H if abs(x0) < 5.5 and y < 5 else HF), x, y, bz(x, y) - .02, (rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(0, 6.28)), rnd.uniform(.9, 1.08))
    def frei(x, y): return -1.9 < x < 1.3 and -3.7 < y < -1.2                    # hier sitzen und knien die Figuren
    for i in range(34):                                                         # umgedrueckte Pflanzen, der Platz der Figuren bleibt frei
        x, y = rnd.uniform(-2.7, 2.7), rnd.uniform(-6.4, -1.2)
        if -2.6 < x < 1.9 and y > -4.4: continue
        setz(rnd.choice(H), x, y, bz(x, y) + .03, (math.radians(rnd.uniform(84, 91)), 0, rnd.gauss(0, .9)), (.95, .42, .9))
    reste(-3.4, -7, 3.4, -.6, 620, rnd); stoppeln([j for j in range(-4, 4) if j not in (-2, -1, 0)], -7, -1.4, rnd, .24)
    M_ = Maschine(); M_.stell(0, 0, 3.1)
    baeume(-46, 46, 40, 40, rnd); sterne(420, zmin=.03)
    area(-3.0, -6.6, 4.2, 3.0, 330, '#c3d6ff', (48, 0, -22)); area(0, -4.0, 7.5, 5.0, 820, '#d6e6ff', (8, 0, 0))
    nacht(.46, .32)
    camera((.6, -6.6, 1.35), (-.1, -1, 1.1), 27)
    render('maisnacht', 'c', {'du': (-.95, -2.9, 0), 'papa': (.35, -2.65, 0), 'papasitzt': (-.12, -2.95, 0), 'leiter': (1.28, .95, 0), 'fahrer': M_.sitz, 'baer': (-.95, 24, 0), 'spitze': (-.75, -1.05, .1), **{'lampe%d' % i: p for i, p in enumerate(M_.lampen)}}, samples=48 if FIN else 10, exposure=.42)

if 'b' in ansicht:
    reset(13); mais.neu()
    rnd = random.Random(8)
    erde = mais._erde()
    acker(-60, -40, 60, 112, .3, erde); acker(-200, 112, 200, 240, 2.0, erde); acker(60, -40, 200, 112, 1.5, erde); acker(-200, -40, -60, 112, 1.5, erde)
    flick = [mais_mesh('f%d' % q, [(i * .75 + .375 - 3 + rnd.uniform(-.04, .04), k * .2 - 3 + rnd.uniform(-.04, .04)) for i in range(8) for k in range(30)], 90 + q, 8, True, 4) for q in range(6)]
    vorn = []
    for a in range(-14, 15):                                                    # Bahnen von 6 m; bei x = -24 hinter der Maschine und links davon ist abgeerntet
        for b in range(-3, 24):
            x, y = a * 6, -34 + b * 6
            if (x == -24 and y > 47) or x < -26: continue
            o = setz(rnd.choice(flick), x, y, 0, (0, 0, rnd.choice((0, math.pi))), (1, 1, rnd.uniform(.95, 1.06)))
            if y <= 8: vorn.append(o)
    # Pflanzenreste auf dem abgeernteten Teil: Schwaden in Fahrtrichtung
    for x in range(-60, -24, 6):
        for i in range(260):
            y = rnd.uniform(-30, 100); bb = x + rnd.gauss(0, .7)
            o = setz(flick[0], 0, 0) if False else ball(bb, y, .05, rnd.uniform(.12, .3), maismats()[1], scale=(1, 1.8, .35), lumpy=.5, sub=2)
    M_ = Maschine(3.0); M_.stell(-24, 50, 2)
    # Ort: Haeuser, Kirche, Buehne, Lichterketten
    for i in range(17):
        x = -78 + i * 10.5 + rnd.uniform(-2, 2)
        if abs(x - 46) < 9: continue
        house(x, 128 + rnd.uniform(-4, 9), rnd.uniform(6, 8), 6, rnd.uniform(4.5, 6), rnd.choice(('#e8c890', '#d9a98a', '#cbb6d9', '#e6d3a8')), rnd.choice(('#8a3f3a', '#6b3a4a', '#a04a3a')), lit=.75, door=False)
    box(46, 134, 0, 7, 9, 9, mat('#d9cfb8', noise=.1), .05); box(46, 128, 0, 5, 5, 18, mat('#d9cfb8', noise=.1), .05)
    cyl(46, 128, 18, 3.9, 11, '#4a3a5a', r2=.05, seg=4, rot=(0, 0, 45), smooth=False); cyl(46, 125.4, 14.2, 1.2, .2, mat('#fff3c0', emit=1.5), rot=(90, 0, 0))
    box(12, 116, 0, 16, 6, 1.2, '#7a4a2e', .05); box(12, 119.4, 1, 16, .4, 6.5, mat('#a8323a', emit=.25), .05)
    for s in (-8, 8): cyl(12 + s, 115, 0, .2, 8, '#2b2d48')
    lm = [mat(c, emit=5) for c in ('#ffe0a0', '#ffd27a', '#fff0c8')]
    for r, (y, x0, x1) in enumerate(((112, -16, 40), (109, -20, 44), (114, -10, 34))):
        for i in range(46):
            u = i / 45; ball(x0 + (x1 - x0) * u, y, 7.4 - 1.5 * abs(math.sin(u * math.pi * 4)), .16, lm[i % 3], sub=2)
    for i in range(7): box(-18 + i * 4.2 + (30 if i > 3 else 0), 113, 0, 3, 2.6, 2.6, mat(rnd.choice(('#ffb85a', '#e8553c', '#4db4a5')), emit=.4), .05)
    for x in (-14, 0, 14, 28, 40): point(x, 108, 6, 2600, '#ffc070', 1)
    baeume(-160, 160, 166, 90, rnd, 6); sterne(340, r=420, zmin=.02)
    # Licht des Baeren faellt auf das Feld: heller Fleck unter ihm, wird nach aussen dunkel
    area(-24, 10, 30, 12, 62000, '#cfe6ff', (0, 0, 0)); area(-24, -10, 16, 12, 11000, '#cfe6ff', (62, 0, 0))
    nacht(.6, .55)
    camera((20, -52, 10.5), (-12.5, 30, 14.5), 24)
    render('maisnacht', 'b', {'baer': (-24, 10, 0), 'masch': (-24, 50, 0), 'fest': (12, 110, 0)}, fg=vorn, samples=40 if FIN else 8, exposure=.3)
