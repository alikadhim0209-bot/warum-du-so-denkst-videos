"""Folge 19: Kreuzung mit Verkehrspolizist (02). Laedt e3c_strasse (bleibt unveraendert), dazu Podest und vier Autos.
Podest Mitte (0, -1.5), Halbmesser .5, Oberkante z .42: POLIZIST (0, -1.5, .42). Laengsstrasse x -2.5..2.5, Querstrasse y -4..1.
Ansichten: a = die Autos warten in ihren Spuren   b = alle vier stehen Nase an Nase um das leere Podest."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle as _quelle
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'


def auto19(c, dach=None):
    """Kleinwagen, Front +x, 3.7 x 1.62 x 1.45 m, Ursprung Mitte am Boden."""
    la, gl_, du, ch, re = mat(c, .22, .15), mat('#8fc6de', .06, .2), mat('#2a2438', .7), mat('#dfe5ec', .25, .8), mat('#241f2c', .9)
    koerper = [(-1.82, .3), (1.8, .3), (1.86, .55), (1.78, .78), (1.02, .92), (.98, .95), (-1.0, .98), (-1.72, .9), (-1.86, .6)]
    kabine = [(-1.42, .9), (1.0, .9), (.46, 1.42), (-1.02, 1.45)]
    prism(koerper, 1.6, la, (0, 0, 0), (0, 0, 0), .07); prism(kabine, 1.36, mat(dach or c, .22, .15), (0, 0, 0), (0, 0, 0), .06)
    for s in (-1, 1):                                                      # Seitenscheiben
        for P_ in ([(-1.2, .96), (-.34, .96), (-.34, 1.34), (-.94, 1.36)], [(-.24, .96), (.74, .96), (.38, 1.32), (-.24, 1.34)]):
            prism(P_, .02, gl_, (0, s * .685, 0), (0, 0, 0), .006)
        box(.72, s * .83, .92, .12, .1, .1, la, .03); box(-.3, s * .803, .8, .13, .02, .03, ch, .008); box(-.62, s * .806, .42, 1.0, .01, .02, du, 0)
    for x0, z0, x1, z1 in ((1.02, .93, .5, 1.39), (-1.45, .96, -1.06, 1.41)):   # Front- und Heckscheibe
        o = box(0, 0, 0, .02, 1.2, math.hypot(x1 - x0, z1 - z0) * .86, gl_, .006); o.location = ((x0 + x1) / 2 + (.02 if x0 > 0 else -.02), 0, (z0 + z1) / 2 + .02); o.rotation_euler = (0, math.atan2(x1 - x0, z1 - z0), 0)
    for x in (-1.14, 1.16):
        for s in (-1, 1):
            cyl(x, s * .76, 0, .33, .2, re, rot=(90, 0, 0), bevel=.04).location.z = .33; cyl(x, s * .865, 0, .19, .02, ch, rot=(90, 0, 0), bevel=.005).location.z = .33; cyl(x, s * .8, 0, .37, .04, du, rot=(90, 0, 0)).location.z = .36
    for s in (-1, 1):
        ball(1.76, s * .55, .68, .13, mat('#fff6d8', .15, emit=.7), scale=(.5, 1, 1), sub=3); ball(-1.82, s * .6, .7, .1, mat('#d8322e', .2, emit=.35), scale=(.4, 1, 1.2), sub=3)
    box(1.86, 0, .36, .08, 1.5, .13, ch, .03); box(-1.86, 0, .36, .08, 1.5, .13, ch, .03); box(1.84, 0, .56, .03, .62, .12, du, .01); box(1.91, 0, .38, .01, .42, .09, mat('#fffdf4', .5), .003); box(-1.91, 0, .38, .01, .42, .09, mat('#fffdf4', .5), .003)


def verkehr():
    r_, w_ = mat('#d8362f', .45), mat('#fff6e8', .5)
    for i in range(3):
        cyl(0, -1.5, .14 * i, .52 - .02 * (i == 2), .14, (r_, w_, r_)[i], bevel=.012)
    L = ((-6.7, -2.75, 0, '#e8b52f'), (6.9, -.3, 180, '#4f9ad0'), (1.25, -8.6, 90, '#e8604a'), (-1.25, 5.2, -90, '#6cb06a')) if VIEW == 'a' else ((-2.75, -1.42, 3, '#e8b52f'), (2.8, -1.6, 182, '#4f9ad0'), (.06, -4.32, 88, '#e8604a'), (-.08, 1.35, -91, '#6cb06a'))
    for x, y, g, c in L:
        with At(x, y, .012, g):
            auto19(c, '#fff4e2' if c in ('#4f9ad0', '#e8604a') else None)
    if VIEW == 'b':                                                        # Bremsspuren
        du = mat('#3a3442', 1)
        for x, y, g, c in L:
            a = math.radians(g)
            for s in (-.62, .62):
                for q in (0, 1):
                    box(x - math.cos(a) * (2.6 + q * 1.0) - math.sin(a) * s, y - math.sin(a) * (2.6 + q * 1.0) + math.cos(a) * s, .013, .85, .13, .003, du, 0, g)


exec(compile(_quelle('e3c_strasse', [("camera((1.5, -7.6, 2.5)", "verkehr()\ncamera((1.5, -7.6, 2.5)"), ("render('e3c_strasse', 'a', {", "render('e19_kreuzung', VIEW, {'polizist': (0, -1.5, .42), ")]), 'e3c_strasse.py', 'exec'), globals())
