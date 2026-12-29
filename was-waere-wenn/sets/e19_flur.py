"""Folge 19: unser Flur am Morgen (01). Laedt e6_flur a (bleibt unveraendert): Tageslicht im Tuerfenster, helleres Licht, eine FUSSMATTE vor der Haustuer: Mitte (-2.2, .38), 1.15 x .66, Oberkante z .024, vor dem Schuhregal; PAPA sitzt auf dem Kissen (-2.2, .92), Sitz z .53.
Haustuer Mitte (-3.15, 1.2), Schuhregal (-1.72, .98), Lauf frei x -3.6...6, y -2..0.6. Fahrten: sets/fahrten/e19_flur.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle as _quelle
_s = _quelle('e6_flur', [
    ("SCHWARZ = '#0b0a14'", "SCHWARZ = '#dff1fb'"), ("mat(SCHWARZ, 1)", "mat(SCHWARZ, 1, emit=.8)"),
    ("        bl._world('#ffe6c4', '#ffe6c4', .46)\n        area(0, -1.5, 4.4, 3, 58, '#ffe2b4')", "        bl._world('#eaf2ff', '#fff4e4', .72); area(0, -1.5, 4.4, 3, 74, '#fff4e2'); matte()"),
    ("point(-1.75, -.1, 2.95, 42, '#ffd9a0')", "point(-1.75, -.1, 2.95, 26, '#fff0d8')"), ("point(-2.6, -1.3, 2.4, 9, '#ffd9a0', .3)", "point(-2.6, -1.3, 2.4, 9, '#fff0d8', .3)"),
    ("render('e6_flur', ANS", "render('e19_flur', ANS")])


def matte():
    r = random.Random(2); c = [mat(q, 1) for q in ('#8a6a3f', '#97764a', '#7d5f38')]
    box(-2.2, .38, 0, 1.15, .66, .018, mat('#86663c', 1, noise=.3, noise_scale=60, bump=.5), .006)
    for i in range(1500):
        prism([(-.009, 0), (.009, 0), (r.uniform(-.006, .006), .01)], .012, c[i % 3], (-2.2 + r.uniform(-.56, .56), .38 + r.uniform(-.315, .315), .016), (0, 0, r.uniform(0, 180)))
    for q in (-.27, .27):
        box(-2.2, .38 + q, .018, 1.08, .045, .009, mat('#c9503c', 1), .003)


exec(compile(_s, 'e6_flur.py', 'exec'), globals())
