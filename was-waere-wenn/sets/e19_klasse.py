"""Folge 19: DUs Klasse. Laedt e14_klasse (bleibt unveraendert): in der Mitte ein DREIERTISCH, hinten Garderobe mit Namen, Haken 7 = BENNO.
Raum x -3.8..3.8, y -3.5..3.5. Tafel vorn (y 3.375, Mitte x -.45, z 1.07-2.33), Pult Mitte (-.35, 2.1), Platte z .77. FRAU PROBST hinter dem Pult (-.35, 2.78), Blick -90.
DREIERTISCH Mitte (0, -1.1), Platte 2.5 x .56, Oberkante z .705 (y -1.38..-.82). Alle schauen nach +y (Blick 90), Sitz z .455:
  ANTON (-.8, -1.72) · DU (0, -1.72) · der LEERE STUHL, Bennos (.8, -1.72), dunkelgruene Lehne. Von vorn gesehen: rechts Anton, links der leere Stuhl.
Bleistift und Spaene von DU liegen bei (.17, -1.0) (malt die Engine). Klasse: Plaetze in KLASSE unten (Tischmitte x +-.27, y -.48).
GARDEROBE an der Rueckwand (y -3.5, schaut nach +y): Haken i (0..6) Welt x = .96 - .62 i, y -3.35, z 1.65; Haken 7 BENNO: (-2.76, -3.35, 1.65).
Ansichten: a = Bennos gruene Jacke haengt am Haken (03, 07, 10 am Anfang)   b = Haken leer (10 Z8; 04 Z7, dort malt die Engine drei Groessen: Requisit a19_jacke).
Fahrten: sets/fahrten/e19_klasse.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle as _quelle
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
TISCHE19 = ((-2.6, 1.15), (-.95, 1.15), (.95, 1.15), (2.6, 1.15), (-2.85, 0), (-1.58, 0), (1.58, 0), (2.85, 0), (-2.55, -1.1), (2.55, -1.1), (-1.75, -2.3), (1.75, -2.3))
KLASSE = [(x + s * .27, y - .48) for x, y in TISCHE19 for s in (-1, 1)]
NAMEN = ('MILA', 'EMRE', 'LEA', 'TOM', 'ANTON', 'JULE', 'BENNO')


def dreiertisch():
    desk(2.5, stuff=False, top='#d2904c')
    for x, rot, c in ((.06, 4, '#5db04a'), (-.82, -7, '#ff9a3c')):                    # Hefte von DU und Anton
        box(x - .1, -.03, .705, .36, .26, .006, mat(c, .8), .002, rot)
        for s in (-1, 1):
            box(x - .1 + s * .088, -.03 + s * .007, .711, .17, .245, .006, '#fffaf0', .002, rot)
    book(-1.12, .06, .705, .17, .24, .03, '#8a5fd0', 11); pencils(-.5, .17, .705, '#ffd23e')
    for a, b, w, q in ((-.2, .24, .05, 20), (.32, -.24, .07, -8), (1.05, .2, .04, 50), (.7, -.2, .06, 12)):
        box(a, b, .7047, w, .003, .0008, '#8f5a2c', 0, q)


def jacke19(x):
    jm, jd, kn = mat('#2f6b4f', .95, noise=.12, noise_scale=12), mat('#265a42', .95), mat('#b5773f', .5, wood=True)
    prism([(-.17, 0), (.17, 0), (.155, .3), (.12, .4), (-.12, .4), (-.155, .3)], .12, jm, (x, -.13, 1.16), (0, 0, 0), .035)
    for s in (-1, 1):
        o = ball(x + s * .185, -.13, 1.33, .2, jm, scale=(.27, .32, 1.05), lumpy=.06, sub=3); o.rotation_euler = (0, s * -.16, 0)
    ball(x, -.13, 1.56, .085, jd, scale=(1.05, .8, .5), sub=3); box(x, -.194, 1.19, .012, .01, .35, jd, .003)
    for i in range(3):
        cyl(x + .025, -.2, 1.25 + i * .1, .014, .014, kn, rot=(90, 0, 0), bevel=.004); box(x, -.2, 1.252 + i * .1, .07, .008, .008, mat('#e9d9b4', .8), .002)


def namen():
    for i, n in enumerate(NAMEN):
        x = -1.86 + i * .62; box(x, -.05, 1.725, .34, .014, .1, mat('#fff8e8', .8), .004); text(n, x, -.062, 1.746, .075, mat('#2a2540', .7), rot=(90, 0, 0), extrude=.002)


_s = _quelle('e14_klasse', [
    ("text('Do', tx - 2.02", "text('Plan', tx - 2.02"),
    ("place(doppeltisch, 0, -1.1, 0)\n", "place(dreiertisch, 0, -1.1, 0)\n"), ("for x, c in ((.42, '#e8553c'), (-.42, '#3f8fd0')):\n", "for x, c in ((0, '#e8553c'), (-.8, '#ffb52e'), (.8, '#3f8a68')):\n"),
    ("        elif i == 3:\n", "        elif i == 6:\n            if VIEW == 'a': jacke19(x)\n        elif i == 3:\n"), ("geist(stelle(garderobe, -.9, G, 0, 180))", "geist(stelle(lambda: (garderobe(), namen()), -.9, G, 0, 180))"),
    ("render('e14_klasse', 'a', {", "render('e19_klasse', VIEW, {'anton': (-.8, -1.72, 0), 'leer': (.8, -1.72, 0), 'haken': (-2.76, -3.35, 1.65), "), ("'du': (.42, -1.72, 0), 'jule': (-.42, -1.72, 0)", "'du': (0, -1.72, 0)")])
import re
_s = re.sub(r"\nTISCHE = .*\n", "\nTISCHE = TISCHE19\n", _s)
exec(compile(_s, 'e14_klasse.py', 'exec'), globals())
