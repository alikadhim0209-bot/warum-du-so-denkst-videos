"""Folge 19: das Bad am Morgen, 7:10 (01, 05, 10). Laedt e4d_bad (bleibt unveraendert): Morgenhimmel im Fenster, helles Licht, statt des Leuchtturmbilds eine UHR mit Zeigern auf 7:10.
Masse, Anker, Spiegelregel wie e4d_bad: Raum x -2.1..1.5, y -2.9..0, Spiegelebene y 0, Spiegel x -.6..1.35, z .9..1.95. DU am Becken (-.2, -.62), Spiegelbild (-.2, .62). Uhr Mitte (-1.36, -.06, 1.68), Halbmesser .19.
Becken Mitte (-.2, -.28), Rand z .82, Hahn: Wasser kommt bei (-.2, -.205, .84) heraus. Tuer rechts (x 1.5, y -2.1..-1.05).
Helfer fuer Figur und Spiegelbild: shots3d/_teil_a.js, A.spiegel(...). Fahrten: sets/fahrten/e19_bad.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle as _quelle
_s = _quelle('e4d_bad', [
    ("enumerate(('#f7a35c', '#ee8565', '#cf6d80', '#9a5f98', '#6a57a2', '#4a4c9c', '#384390'))", "enumerate(('#fff0c8', '#ffe6b8', '#ffe0bc', '#e6ecf0', '#c4e2f4', '#a8d4f0', '#94c8ec'))"),
    ("NAH1, NAH2 = mat('#3a3a6e', 1, emit=.22), mat('#2f3164', 1, emit=.2)", "NAH1, NAH2 = mat('#f0c9a0', 1, emit=.5), mat('#c9705a', 1, emit=.45)"),
    ("mat('#ffd27a', 1, emit=2), 0))\n", "mat('#8fb6d0', 1, emit=.5), 0))\n"),
    ("still(ball(1.02, YV - 1.6, 2.02", "0 and still(ball(1.02, YV - 1.6, 2.02"), ("; still(ball(.42, YV - 1.6, 2.2", "; 0 and still(ball(.42, YV - 1.6, 2.2"),
    ("box(-1.3, -.05, 1.42, .4, .035, .48, HOLZ2, .012); box(-1.3, -.07, 1.455, .33, .006, .41, '#7fb9cf', 0)\n", "uhr710()\n"),
    ("box(-1.3, -.074, 1.455, .33, .006, .12, '#2f6f9f', 0); box(-1.24, -.078, 1.55, .035, .006, .15, '#f8f0e0', 0); box(-1.24, -.082, 1.6, .035, .004, .035, '#e8453c', 0); ball(-1.24, -.08, 1.72, .02, mat('#ffd23e', 1, emit=1), (1, .2, 1), sub=2)\n", "\n"),
    ("mat('#ffe3a6', 1, emit=2.2)", "mat('#fff2d2', 1, emit=1.2)"),
    ("_world('#ffe2bd', '#ffe6c8', .34)", "_world('#e4efff', '#fff0dc', .62)"),
    ("point(VX + i * .45, -.3, 2.05, 9, '#ffd39a', .1)", "point(VX + i * .45, -.3, 2.05, 9, '#ffe6c2', .1)"),
    ("area(-.05, -1.5, 2.44, 1.3, 26, '#ffe0b0')", "area(-.05, -1.5, 2.44, 1.5, 34, '#fff2dc')"),
    ("mat('#ffe9bd', 1, emit=1.3)", "mat('#fff4dc', 1, emit=1.1)"),
    ("render('e4d_bad', 'a', A)", "render('e19_bad', 'a', A)"),
])


def uhr710():
    X, Z, R = -1.36, 1.68, .19

    def scheibe(y, r, h, m, bv=0):
        cyl(X, y, Z, r, h, m, rot=(90, 0, 0), bevel=bv).location.z = Z

    def strich(g, r0, r1, b, y, m):
        a = math.radians(g); q = (r0 + r1) / 2; o = box(0, 0, 0, b, .004, r1 - r0, m, .001); o.location = (X + q * math.sin(a), y, Z + q * math.cos(a)); o.rotation_euler = (0, a, 0)
    scheibe(-.028, R + .03, .05, mat('#d9553f', .4), .012); scheibe(-.045, R, .03, mat('#fffaf0', .5))
    for i in range(12):
        strich(i * 30, R - (.034 if i % 3 else .05), R - .012, .010 if i % 3 else .018, -.0605, mat('#2a2050', .6))
    strich(215, -.025, .098, .024, -.066, mat('#2a2050', .6)); strich(60, -.03, .148, .016, -.071, mat('#2a2050', .6)); scheibe(-.07, .017, .016, mat('#d9553f', .4))


exec(compile(_s, 'e4d_bad.py', 'exec'), globals())
