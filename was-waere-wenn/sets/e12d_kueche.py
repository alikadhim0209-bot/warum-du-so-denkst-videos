"""Folge 12, Teil D: Kueche am Herbstabend (Kapitel 16). Umbau von 'e7_kueche' (beide Vorlagen bleiben unveraendert): draussen Nacht, warme Lampe ueber dem Tisch,
Abendbrot, leerer Platz fuer Papa, im leuchtenden Ofen ein Teller unter Folie, Ladeschale fuer das Handfunkgeraet, Gegenwand mit Regal.
Fahrten und Standorte: sets/fahrten/e12d_kueche.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *


def abend():
    """Abendkram, wird am Ende von e7_nacht() gebaut (dort gelten TX, TY, HX, YB)."""
    TX, TY, HX = 1.98, .62, -1.62
    point(TX, TY - .1, 1.84, 26, '#ffc98a', .14); area(.1, -1.2, 2.6, 2.6, 62, '#ffc88a'); area(-1.6, .2, 2.6, 1.6, 26, '#ffc488')
    # Ofen: warm erleuchtet, Teller unter Folie auf dem Rost
    glut = mat('#ffae45', .5, emit=1.5); box(HX, 1.884, .315, .43, .012, .19, glut, .01)
    for i in range(9): box(HX - .19 + i * .0475, 1.876, .352, .006, .006, .006, '#5b3a22', 0)
    box(HX, 1.876, .352, .42, .006, .006, mat('#6b4428', .5), 0)
    alu = mat('#e6e2dc', .28, .55, bump=.5, noise=.2, noise_scale=26)
    cyl(HX - .02, 1.872, .366, .135, .014, mat('#fff3dc', .4), bevel=.004).scale = (1, .06, 1)
    ball(HX - .02, 1.872, .378, .12, alu, scale=(1, .08, .72), lumpy=.12, sub=4)
    point(HX, 1.5, .45, 3.2, '#ff9c40', .1)
    # Tisch: DUs Abendbrot links, leerer Platz fuer Papa rechts
    z = .75; W, B = mat('#fff6e4', .35), mat('#5fb0d8', .35)
    for x, y, c in ((1.62, .36, B), (2.42, .62, W)):
        cyl(x, y, z, .13, .014, c, bevel=.005); cyl(x, y, z + .012, .095, .006, W, bevel=.002)
    ball(1.60, .37, z + .035, .062, mat('#c98a4b', .9, noise=.25, noise_scale=30), scale=(1.2, .8, .34), sub=3); ball(1.60, .37, z + .052, .054, mat('#ffd75e', .5), scale=(1.15, .75, .12), sub=3)
    for i in range(3): cyl(1.69 + .012 * i, .32 + .025 * i, z + .02, .02, .008, mat('#8ccb3e', .5), bevel=.002)
    for dx, c in ((-.18, 0), (.18, 1)): box(2.42 + dx * .92, .62, z, .014, .17, .006, mat('#ccd4dc', .25, .7), .002)
    cyl(2.36, .92, z, .042, .1, mat('#f0604d', .35), r2=.048, bevel=.006); cyl(1.78, .16, z, .04, .09, mat('#ffc24a', .35), r2=.046, bevel=.006)
    group(lambda: [ball(0, 0, .07, .085, mat('#ef8a2c', .6, noise=.15), scale=(1.1, 1.1, .8), lumpy=.1, sub=3), cyl(0, 0, .13, .014, .05, '#6f8f3a')], 1.98, .82, z)
    for i, c in enumerate(('#e0672c', '#d9a02e', '#b9472f', '#e0862c')): o = ball(1.86 + i * .085, .74 + .03 * (i % 2), z + .008, .042, mat(c, .8), scale=(1, .6, .08), sub=2); o.rotation_euler = (0, 0, i * 1.3)
    # Ladeschale, Topf, Schulheft
    box(1.02, 2.08, .92, .12, .1, .05, mat('#23262e', .5), .015); ball(1.06, 2.03, .955, .007, mat('#59e07a', emit=4), sub=2)
    cyl(HX + .16, 2.06, .925, .1, .11, mat('#4c78b8', .35), bevel=.01); cyl(HX + .16, 2.06, 1.035, .104, .012, mat('#4c78b8', .35), bevel=.004); ball(HX + .16, 2.06, 1.06, .018, '#23262e', sub=2)


ORT = os.path.dirname(os.path.abspath(__file__))
_t = open(os.path.join(ORT, 'e7_kueche.py')).read()
for _a, _b in (("render('e7_kueche', 'a'", "render('e12d_kueche', 'a'"), ("g1.uhr(.17, '#f0604d', 11, 30)", "g1.uhr(.17, '#f0604d', 9, 5)"), ("\n\n_s = open(", "    abend()\n\n\n_s = open("), ("point(TX, TY + .1, 1.86, 24, '#ffc478', .1)", ""), (".95, '#93a8ff', 3)", ".35, '#93a8ff', 3)"), ("3.2, 20, '#8fa2ff')", "3.2, 5, '#8fa2ff')"), ("'#4a60d0', .55)", "'#6a62b0', .42)")):
    assert _t.count(_a) == 1, (_t.count(_a), _a)
    _t = _t.replace(_a, _b)
exec(compile(_t, 'e7_kueche.py', 'exec'), globals())
