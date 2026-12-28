"""Folge 8: Bushaltestelle im November (Umbau von bushalt b, dort nur gelesen). Ansichten: t milder Nachmittag | d Daemmerung, Laterne und Wartehaus leuchten.
Bank 2.9 m breit, Sitzpunkte (1.15 | 2.1 | 3.05, 1.7), Sitzhoehe .49. Gehweg y -.9..2.7 (z 0), Fahrbahn z -.12. Fahrplan nur aus Farbbalken, kein lesbarer Text.
Hinten das Mietshaus mit einem echten Loch als offenem Kuechenfenster im dritten Stock: x -4.15..-2.65, z 7.6..8.9, Wand y 10.4, Zimmer dahinter 2.6 m tief, Fussboden z 6.9 (Anker stock).
Der Bus ist ein Requisit: laengs bei y -2.0, Schnauze x 3.4; Fahrbahn bis x -44 und 40 gebaut."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bl
from bl import *
from e8_g1hilfe import *
import e8_g1hilfe as g1

WANT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
MAUER = '#e9b98a'


def mietshaus(an):
    """Vier Stockwerke zu 2.3 m, x -6.75..-.75, Front y 10.4"""
    m, w = mat(MAUER, .92, noise=.06, noise_scale=1.4), mat('#fff3dc', .8)
    x0, x1, y = -6.75, -.75, 10.4
    X = (-5.8, -3.4, -1.55)
    L = []
    for f in range(4):
        z = f * 2.3 + .7
        for i, x in enumerate(X):
            b = .75 if i == 1 else .5
            if f == 0 and i == 1:
                L.append((x - .55, x + .55, .12, 2.2))
            else:
                L.append((x - b, x + b, z, z + (1.3 if f == 3 and i == 1 else 1.25)))
    for f in range(4):                                                        # je Stockwerk ein Wandstreifen mit seinen drei Loechern
        z0, z1, F_ = f * 2.3, (f + 1) * 2.3 if f < 3 else 9.6, sorted(L[f * 3:f * 3 + 3])
        u = x0
        for a, b, c, d in F_ + [(x1, x1, 0, 0)]:
            box((u + a) / 2, y + .12, z0, a - u, .24, z1 - z0, m, 0)
            if b > a:
                box((a + b) / 2, y + .12, z0, b - a, .24, c - z0, m, 0); box((a + b) / 2, y + .12, d, b - a, .24, z1 - d, m, 0)
            u = b
    # Leibungen, Scheiben, Rahmen
    for k, (a, b, c, d) in enumerate(L):
        offen, tuer = k == 10, k == 1
        for s in (a, b):
            box(s, y + .1, c, .07, .3, d - c, w, .008)
        box((a + b) / 2, y + .1, d, b - a + .14, .3, .07, w, .008)
        if not tuer:
            box((a + b) / 2, y - .1, c - .09, b - a + .24, .46, .09, w, .015)
        if offen:
            continue
        if tuer:
            box((a + b) / 2, y + .12, .12, 1.0, .08, 2.04, mat('#7a4a34', .7, wood=True), .015); box((a + b) / 2, y + .07, 1.2, .5, .03, .7, mat('#bfe0ee', .2, emit=.9 if an else .15), .01)
            box((a + b) / 2, y - .35, 0, 1.6, .8, .12, mat('#c9b79f', .9), .02); ball(b - .22, y + .05, 1.1, .045, mat('#d9a441', .3, .6), sub=2)
            continue
        hell = an and k in (0, 4, 5, 8, 11)
        box((a + b) / 2, y + .16, c, b - a, .02, d - c, mat('#ffd98a', emit=1.5) if hell else mat('#a9cfe6' if not an else '#5a6aa8', .15, emit=.18), 0)
        for s in (-1, 1):
            netz([((a if s < 0 else b), y + .14, d), ((a + b) / 2 + s * .12, y + .14, d), ((a if s < 0 else b) - s * .16, y + .14, c)], [(0, 1, 2)], mat('#fff6ea', .9, emit=.5 if hell else .1), 'gardine')
        box((a + b) / 2, y + .1, c, .05, .05, d - c, w, .006); box((a + b) / 2, y + .1, c + (d - c) * .62, b - a, .05, .05, w, .006)
        if k % 3 == 0 or k == 7:
            bl_fl((a + b) / 2, y - .22, c - .0, b - a)
    box((x0 + x1) / 2, y - .03, 2.4, x1 - x0 + .06, .12, .12, w, .015)
    for z in (4.68, 6.98):
        box((x0 + x1) / 2, y - .02, z, x1 - x0, .09, .07, w, .01)
    # Seiten, Rueckseite, Dach
    for x in (x0 + .1, x1 - .1):
        box(x, y + 2.9, 0, .2, 5.7, 9.6, m, 0)
    box((x0 + x1) / 2, y + 5.7, 0, x1 - x0, .2, 9.6, m, 0)
    box((x0 + x1) / 2, y - .1, 9.5, x1 - x0 + .5, .5, .16, w, .03)
    prism([(-.45, 0), (6.1, 0), (2.85, 1.9)], x1 - x0 + .5, mat('#9a4a3a', .9, noise=.2, noise_scale=3), ((x0 + x1) / 2, y, 9.62), (0, 0, 90))
    for x in (-5.4, -2.1):
        box(x, y + 2.4, 10.4, .6, .6, 1.6, mat('#b5654a', .9, noise=.2), .02); box(x, y + 2.4, 12.0, .72, .72, .12, '#8a4a36', .02)
    cyl(x1 - .08, y - .1, 0, .06, 9.5, mat('#8b93a8', .5, .3), seg=14)
    # die Kueche hinter dem offenen Fenster
    zf = 6.92
    g, cr = mat('#ffd98a', .9), mat('#fff6e2', .8)
    box(-3.4, y + 1.45, zf - .06, 3.2, 2.6, .06, mat('#c98d55', wood=True), 0)
    box(-3.4, y + 1.45, 9.22, 3.2, 2.6, .06, cr, 0)
    for x in (-5.0, -1.8):
        box(x, y + 1.45, zf, .06, 2.6, 2.3, g, 0)
    box(-3.4, y + 2.78, zf, 3.2, .06, 2.3, g, 0)
    box(-3.9, y + 2.62, 8.05, 1.5, .3, .75, mat('#3f9f98', .6), .02); box(-3.9, y + 2.46, 8.1, .03, .02, .65, cr, .003)
    for s in (-.12, .12):
        ball(-3.9 + s, y + 2.45, 8.2, .025, mat('#d9a441', .3, .6), sub=2)
    box(-2.55, y + 2.6, 8.35, .95, .24, .04, mat('#c98d55', wood=True), .005)
    for i, c in enumerate(('#e2453a', '#fff3dc', '#2f8fd0', '#ffb52e')):
        cyl(-2.88 + i * .22, y + 2.6, 8.39, .06, .16, mat(c, .5), seg=14)
    box(-3.4, y + 2.45, zf, 3.0, .6, .9, cr, .02); box(-3.4, y + 2.43, zf + .9, 3.06, .66, .05, mat('#c98d55', wood=True), .01)
    tube([(-3.4, y + 1.3, 9.22), (-3.4, y + 1.3, 8.95)], .012, '#6a5a5a'); cyl(-3.4, y + 1.3, 8.72, .26, .24, mat('#e2553f', .5), r2=.08, seg=24)
    ball(-3.4, y + 1.3, 8.72, .1, mat('#fff1c0', emit=6), sub=2)
    point(-3.4, y + 1.1, 8.55, 30 if not an else 55, '#ffdca0', .15)
    # Fensterfluegel nach innen offen, Vorhang, Topf auf dem Sims
    for s in (-1, 1):
        def fl():
            for q in (0, .7):
                box(q, 0, 0, .05, .045, 1.24, w, .006)
            for q in (0, 1.19):
                box(.35, 0, q, .7, .045, .05, w, .006)
            box(.35, 0, .6, .7, .035, .035, w, .004)
        o = bau(fl, -3.4 - s * .74, y + .24, 7.62, 90 - s * 14)
    cyl(-2.86, y - .18, 7.6, .08, .15, mat('#d9714a', .8), r2=.105, seg=16); ball(-2.86, y - .18, 7.83, .13, mat('#8a6a9a', .95, noise=.3), lumpy=.35, sub=3)


def bl_fl(x, y, z, w):
    """Blumenkasten im November: Heide"""
    box(x, y, z, w, .2, .16, mat('#9a5a30', wood=True), .02)
    for i in range(int(w / .1)):
        ball(x - w / 2 + .05 + i * .1, y + random.uniform(-.04, .04), z + .2, random.uniform(.05, .075), mat(random.choice(('#b0708f', '#8f7a4a', '#c99aa8')), .95), lumpy=.35, sub=2)


TAUSCH = [
    ("mat('#7cc24a', .95, noise=.25, noise_scale=.8)", "mat('#a8a45c', .95, noise=.2, noise_scale=.8)"),
    ("bench(sx + .15, sy + .22, 0, w=2.3, c='#c97a3a')", "bench(sx + .15, sy + .22, 0, w=2.9, c='#c97a3a')"),
    ("text('FAHRPLAN', bx, yy - .05, 1.88, .1, '#1f6f8f', extrude=.003)", "box(bx, yy - .045, 1.83, .5, .008, .08, '#1f6f8f', 0)"),
    ("text('STADTFEST', qx, yy - .07, 1.84, .13, '#ffffff', extrude=.004)", ''),
    ("prism([(-.36, 0), (.36, 0), (.36, .16), (.12, .34), (-.08, .16), (-.22, .26), (-.36, .1)], .01, mat('#2f8f6a'), (qx, yy - .055, 1.0))", 'plakat(qx, yy - .05)'),
    ("ball(qx, yy - .04, 1.5, .24, '#ffe28a', scale=(1, .06, 1), sub=3)", ''),
    ("mat('#fff8e6'), .005)\n", "mat('#fff8e6'), .005)\n") if False else ("'#ff9d3c', .005)", "'#6a5fc0', .005)"),
    ("text('Linie 7', hx, hy - .085, 2.07, .16, '#1f6f8f', extrude=.004)", "box(hx, hy - .08, 2.03, .46, .01, .08, '#1f6f8f', .003)"),
    ("house(-3.6, 13.2, 5.0, 5, 4.5, '#ffe09a', '#c65a3a', cols=3, timber=True, floors=2)", ''),
    ("for x_ in (-10.5, -2.6, 3.4, 9.3):", "for x_ in (-10.5, 3.4, 9.3):"),
    ("for hx_, hy_ in ((-3.6, 10.7), (2.1, 10.1), (7.9, 10.5)):", "for hx_, hy_ in ((2.1, 10.1), (7.9, 10.5)):"),
    ("'#86c25a', seed=2", "HUEGEL[0], seed=2"), ("'#7fb39a', seed=5", "HUEGEL[1], seed=5"),
    ("woods(-34, 34, 33, 1.5, 34, 1.7)", "woods(-34, 34, 33, 1.5, 34, 1.7, WALD)"),
    ("clouds([(-13.5", "clouds(c=WOLKE, lst=[(-13.5"),
    ("lamp_post(-4.6, 2.3, 3.5)", "lamp_post(-4.6, 2.3, 3.5, on=AN)"),
    ("reset(11)", "reset(11)\nhouse, hedge, tree, bush, grass, flowers, pot, flowerbox = _haus, _hecke, _baum, _busch, _ohne, _ohne, _topf, _kasten"),
]
_src = quelle('bushalt', TAUSCH, 'light_day(sun=(50, 0, 50), power=5.2)')
N_ = [0]


def _ohne(*a, **k):
    pass


def _hecke(x1, y1, x2, y2, h=1.0, t=.6, c=''):
    bl.hedge(x1, y1, x2, y2, h, t, '#a07a44')


def _baum(x, y, h=4.0, c='', trunk='', s=1.0):
    N_[0] += 1
    kahlbaum(x, y, h * 1.25, s, 40 + N_[0], '#8a6650', (90, 260, 40, 60, 30)[(N_[0] - 1) % 5], r=.1)


def _busch(x, y, r=.4, *a, **k):
    bl.bush(x, y, r, '#a8843e')


def _topf(x, y, r=.24, h=.42, c='#d9714a', fl=()):
    cyl(x, y, 0, r * .72, h, mat(c, noise=.1), r2=r, bevel=.015); cyl(x, y, h - .07, r * 1.1, .09, mat(c, noise=.1), bevel=.015)
    ball(x, y, h + .16, r * .95, mat('#a8708a', .95, noise=.3), lumpy=.35, sub=3)


def _kasten(x, y, z, w, **k):
    bl_fl(x, y, z, w)


def plakat(x, y):
    """Bildplakat: Riesenrad, ohne Schrift"""
    linien([[(x + math.cos(i / 32 * 6.283) * r_, y, 1.52 + math.sin(i / 32 * 6.283) * r_) for i in range(32)] for r_ in (.25, .2)], .009, mat('#fff3dc'), 1, True)
    linien([[(x, y, 1.52), (x + math.cos(i / 12 * 6.283) * .25, y, 1.52 + math.sin(i / 12 * 6.283) * .25)] for i in range(12)] + [[(x - .17, y, 1.04), (x, y, 1.52), (x + .17, y, 1.04)]], .007, mat('#fff3dc'))
    for i in range(12):
        ball(x + math.cos(i / 12 * 6.283) * .27, y - .005, 1.5 + math.sin(i / 12 * 6.283) * .27, .033, mat(('#f2b632', '#e2453a', '#3fa56a', '#ff8a3c')[i % 4], .5), scale=(1, .3, 1), sub=2)
    prism([(-.36, 0), (.36, 0), (.36, .06), (-.36, .1)], .01, mat('#2f8f6a'), (x, y - .005, 1.0))
    for i in range(5):
        box(x - .28 + i * .14, y - .008, 1.88, .09, .006, .035, mat(('#ffd23e', '#ff8a3c')[i % 2]), 0)


for v in 'td':
    if WANT and v != WANT:
        continue
    AN = v == 'd'
    N_[0] = 0
    HUEGEL = ('#b59a62', '#a08a86') if not AN else ('#7a6a94', '#6a6098')
    WALD = ('#a8803e', '#94703e', '#b8904a') if not AN else ('#6a5a80', '#5f5278', '#74608a')
    WOLKE = '#fff3e4' if not AN else '#e89ab0'

    def _haus(x, y, w=6, d=5, h=5.2, wall='#f6dfb2', roof='#c65a3a', rot=0, floors=2, cols=3, lit=0, **k):
        bl.house(x, y, w, d, h, wall, roof, rot, floors=floors, cols=cols, lit=.45 if AN else 0, **k)
    exec(compile(_src, 'bushalt', 'exec'), globals())
    # Strasse und Haeuser nach links und rechts weiter
    box(0, -4.8, -.225, 200, 7.4, .1, mat('#77737f', .9, noise=.12, noise_scale=1.3, bump=.05), 0)
    for s0, s1 in ((-50, -14), (14, 46)):
        box((s0 + s1) / 2, .9, -.12, s1 - s0, 3.7, .118, mat('#dcc6a4', .9, noise=.1, noise_scale=1.5), 0); curb(s0, s1, -1.0)
        n = int((s1 - s0) / 1.2)
        for i in range(n):
            box(s0 + i * 1.2, .9, -.01, .03, 3.6, .012, mat('#b39f84', .95), 0)
        for i in range(9):
            box(s0 + 2 + i * 4, -3.9, -.119, 1.3, .13, .006, '#f4efe2', 0)
        bl.hedge(s0, 3.35, s1, 3.35, .85, .6, '#a07a44')
    for i, (x, w, h, c, d_, tr) in enumerate(((-16.6, 6.4, 5.0, '#d9c49a', '#a8482f', 1), (-23.8, 6.2, 5.6, '#a9c4b4', '#94483a', 0), (-31, 6.4, 5.0, '#eec29a', '#b3533a', 1), (-38.4, 6.6, 5.4, '#d9a088', '#a4503c', 0), (20.8, 6.2, 5.4, '#cfd6c2', '#a8482f', 1), (28, 6.4, 5.0, '#f0cf9a', '#94483a', 0), (35.4, 6.4, 5.6, '#d9a890', '#b3533a', 1))):
        fernhaus(x, 13, w, 5.4, h, c, d_, 0, '#9cc4dc' if not AN else '#5a6aa8', .5 if AN else 0, 2, 3, True)
    for x, s_ in ((-19.8, 1.1), (-27.5, 1.0), (-35, 1.15), (17.6, 1.0), (24.6, 1.1), (-10.4, .9), (32, 1.0)):
        kahlbaum(x, 7.8, 5.6 * s_, s_, int(abs(x) * 3), '#8a6650', 50, r=.1)
    for x in (-16, -29, 15.5):
        lamp_post(x, 2.3, 3.5, on=AN)
        if AN:
            point(x, 2.2, 3.4, 90, '#ffcf8a', .25)
    # Gehweg gegenueber (unter und hinter der Kamera)
    box(0, -10.6, -.12, 200, 4.2, .12, mat('#dcc6a4', .9, noise=.1, noise_scale=1.5), 0); curb(-14, 14, -8.45)
    mietshaus(AN)
    halme(-14, 2.75, 14, 8.6, 5200, h=.15, frei=lambda x, y: abs(y - 3.3) < .12)
    # Laub
    for x, y, r_, n in ((4.4, .9, .35, 90), (-2.6, 2.3, .5, 120), (-6.5, 1.9, .6, 120), (.0, 2.35, .4, 80), (6.4, 2.2, .6, 120), (-.6, -1.35, .7, 90), (3.4, -1.4, .7, 90), (-9, -1.4, .8, 110)):
        laubecke(x, y, r_, n, z=.006 if y > -1 else -.11)
    laubflaeche(-13, -.8, 13, 2.6, 260); laubflaeche(-13, 3.6, 13, 9, 520, s=.1, z=.03)
    laub([(random.uniform(-14, 14), random.uniform(-8, -1.3)) for _ in range(160)], z=-.112)
    A = {'edda': (2.6, .6, 0), 'du': (2.9, -.7, 0), 'schild': (-1.75, .15, 0), 'sitz1': (1.15, 1.7, .49), 'sitz2': (2.1, 1.7, .49), 'sitz3': (3.05, 1.7, .49), 'bus': (3.4, -2.0, -.12), 'stock': (-3.4, 10.9, 6.92), 'fenster': (-3.4, 10.35, 7.6), 'laterne': (-4.6, 2.3, 3.5)}
    if not AN:
        himmel([(0, '#ffe6c2'), (.08, '#f8e4cc'), (.2, '#d3e2e8'), (.45, '#9ccaee'), (.8, '#68a8e2')], .72, (-.7, .6, .25), '#ffe9b8', 12, .5)
        sonne((.72, .55, -.6), 3.5, '#ffe0ac', 1.6)
        sonne((-.5, .4, -.7), .5, '#dce6ff', 25, False)
    else:
        himmel([(0, '#ff9a5a'), (.06, '#ffb07c'), (.15, '#ec94a4'), (.3, '#a57cc4'), (.6, '#6a5cb4'), (1, '#4a469c')], .84, (-.8, .5, .05), '#ffc26a', 10, .5)
        sonne((.7, .35, -.6), .9, '#ffb083', 14)
        sonne((-.3, .7, -.6), .9, '#c9bdf4', 25, False)
        point(-4.6, 2.2, 3.4, 120, '#ffcf8a', .25)
        for x in (1.0, 2.9):
            box(x, 1.5, 2.29, 1.2, .14, .035, mat('#ffedc0', emit=8), .01)
        point(1.2, 1.1, 2.12, 20, '#ffdca0', .3); point(2.8, 1.1, 2.12, 20, '#ffdca0', .3)
    camera((1.0, -2.3, 1.35), (2.15, 1.5, .98), 28)
    render('e8_bushalt', v, A, exposure=-.05 if not AN else .12)
