"""Folge 11: die Familienkueche, Umbau von sets/kueche.py (bleibt unveraendert). Ansichten: a Dienstagabend (Kap. 04, 05: a oder t), t Vormittag mit Buegelbrett und Stuhl fuer die Kluft (Kap. 05, 14, 15).
Tuer zum Flur offen (Mitte Schwelle (1.9, 2.5, 0), Blatt fest, wie im e11_flur), dahinter ein Stueck desselben Flurs mit der Abstellkammer gegenueber. Waschmaschine rechts (3.08, 2.17), Kuehlschrank links (-3.12, 2.13).
Tisch (1.98, .62), Platte z .745. Buegelbrett (nur t) Mitte (-.55, .35), laengs x, Oberkante z .9. Fahrten: sets/fahrten/e11_kueche.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_haus import *

ALLE = ('a', 't')


def flurstueck(v):
    """Hinter der Kuechentuer: Tapete, Vertaefelung, Dielen und die Abstellkammertuer wie im Flur."""
    y0, y1 = 2.7, 4.8
    tp = mat(TAPETE, .9, noise=.04, noise_scale=1.3)
    dielen(1.12, 5.2, y0 - .2, y1, '#c78a50', .15, 0, 5); laeufer(1.2, 5.0, 3.33, 4.17, '#2f6f86', '#f3d9a4', '#d9795c')
    L = [(DX + .1, 1.0)]
    lochwand('x', 1.12, 5.2, y1, -1, FH, tp, L); streifen('x', 1.12, 5.2, y1, -1, FH, TAP2, loecher=L); vertaefelung('x', 1.12, 5.2, y1, -1, L)
    bau(lambda: tuer('latten', '#c9a86a', '#d9bc84'), DX + .1, y1)
    bau(lambda: bild(0, 0, 0, .46, .36, 1), DX - .62, y1, 1.4); bau(lambda: fotokinder(.36, .3, 0), DX + 1.05, y1, 1.42)
    for x in (1.07, 5.25):
        box(x, 3.75, 0, .1, 2.2, FH, tp, 0)
    licht_durch([box(3.15, 3.75, FH, 4.2, 2.2, .05, mat('#fbeed3', .9), 0)])
    point(2.3, 3.7, 2.2, 34 if v == 'a' else 30, '#ffd9a6' if v == 'a' else '#fff2dc', .15)


def waschmaschine():
    w = mat('#f4f1ea', .35)
    box(0, 0, .02, .6, .58, .84, w, .025); box(0, -.292, .72, .56, .012, .11, mat('#dfe5ea', .4), .005); box(-.17, -.3, .745, .16, .012, .06, mat('#8fb8d0', .4), .004)
    cyl(.12, -.305, .777 - .008, .03, .016, mat('#c4ccd6', .4, .6), rot=(90, 0, 0)); ball(.22, -.3, .777, .01, mat('#7fd08a', .4, emit=.6), sub=2)
    for r_, y, m in ((.2, -.3, mat('#c4ccd6', .35, .7)), (.16, -.312, mat('#39506a', .12)), (.105, -.318, mat('#6f93ad', .1))):
        o = cyl(0, y, .40, r_, .022, m, rot=(90, 0, 0), bevel=.005); o.location.z = .4
    box(-.2, -.325, .37, .03, .022, .07, mat('#c4ccd6', .35, .7), .006)
    box(.05, .02, .862, .44, .4, .16, mat('#c99a5c', .95, noise=.3, noise_scale=26), .03)
    for i, c in enumerate(('#5f8fb0', '#f3e6cc', '#d9624a', '#f2b63c')):
        ball(-.08 + i * .09, .02 + .05 * (i % 2), 1.03, .085, mat(c, .95), scale=(1.1, 1.3, .55), lumpy=.2, sub=3)


def buegelbrett(auf=True):
    """Aufgestellt laengs x (Spitze nach -x), Oberkante z .9; sonst zusammengeklappt an der Wand."""
    st = mat('#c4ccd6', .4, .7)

    def platte():
        P_ = [(.68, -.17), (.68, .17), (-.2, .19), (-.55, .1), (-.68, .0), (-.55, -.1), (-.2, -.19)]
        o = prism(P_, .03, mat('#d9dfe4', .5, .4), (0, 0, 0), (0, 0, 0), .008); o.rotation_euler = (math.radians(90), 0, 0)
        o = prism([(x * 1.012, z * 1.03) for x, z in P_], .025, mat('#7fa8cf', .95, noise=.06, noise_scale=20), (0, 0, .024), (0, 0, 0), .01); o.rotation_euler = (math.radians(90), 0, 0)
        for i in range(22):
            r = random.Random(i); ball(-.42 + (i % 8) * .14 + r.uniform(-.03, .03), -.1 + i // 8 * .1, .037, .012, mat(('#fff6e6', '#f2c46a')[i % 2], .95), scale=(1, 1, .15), sub=1)
    if auf:
        bau(platte, 0, 0, .863)
        for y in (-.13, .13):
            tube([(-.45, y, .012), (.42, y * .7, .85)], .013, st); tube([(.45, y, .012), (-.35, y * .7, .85)], .013, st)
        for x in (-.45, .45):
            tube([(x, -.2, .014), (x, .2, .014)], .015, mat('#4a5568', .6))
        bau(lambda: (prism([(-.12, 0), (.1, 0), (.1, .05), (-.02, .075)], .1, mat('#d9624a', .4), (0, 0, .0), bevel=.012), tube([(-.02, 0, .07), (.0, 0, .125), (.09, 0, .125), (.09, 0, .05)], .014, mat('#fff6e6', .5)), box(0, 0, -.008, .23, .105, .01, st, .002)), .53, .02, .92, 90)
        tube([(.55, .1, 1.0), (.66, .2, .8), (.75, .25, .3), (.95, .4, .02)], .006, '#4a4a55')
    else:
        bau(lambda: (platte(), [tube([(-.45, y, -.02), (.5, y, -.02)], .012, st) for y in (-.09, .09)]), 0, 0, .72, 0, kipp=(0, 0))


for v in ALLE:
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    G.clear()
    ANS = v
    s = quelle('kueche', [
        ("DX, DW, DH = 1.9, .98, 2.1", "DX, DW, DH = 1.9, 1.0, 2.07"),
        ("from bl import *\n\nreset(11)", "reset(11); bl.box = kiste"),
        ("group(leaf, DX + DW / 2 + .01, YB - .05, 0, -52)", "bau(lambda: tuer('fenster', '#5fae8a', '#7cc0a0', offen=-82), DX, YB - .012)"),
        ("plant(3.2, 2.15, 1.0, pot='#3f8fc9')", "bau(waschmaschine, 3.08, 2.17)"),
        ("picture(2.98, YB, 1.55, .46, .56, '#8fd0ff', '#ffe28a')", "bau(lambda: fotokinder(.46, .4, 2), 3.05, YB, 1.5)"),
        ("lampe(2.0, .75, 1.98)", "lampe(1.98, .62, 1.9)"),
        ("    group(chair, TX - .1, TY + .72, 0, 8)\n    group(chair, TX + .74, TY - .02, 0, -82)", "    group(chair, TX - .1, TY + .72, 0, 8); group(chair, TX + .74, TY - .02, 0, -82); group(chair, TX - .76, TY + .02, 0, 86)")],
        bis='# ---------- Kaffeetafel (Ansicht c) ----------')
    i, j = s.index('# Draussen vor dem Fenster'), s.index('# Kacheln\n'); s = s[:i] + "bau(lambda: aussicht(-5.5, 1.0, 3.1, -.4, 5, 'a' if ANS == 'a' else 't'))\n" + s[j:]
    i, j = s.index('with cap() as FLUR:'), s.index('def leaf():'); s = s[:i] + "with cap() as FLUR:\n    flurstueck(ANS)\nfor sx in (-1, 1):\n    kiste(DX + sx * .515, YB + .15, 0, .03, .1, 2.07, F, 0)\n\n\n" + s[j:]
    exec(compile(s, 'kueche.py', 'exec'), globals())
    bl.box = box
    globals().update(leihen(globals(), 'e6_kueche', ['ringsum']))
    ringsum()
    with grp('brett'):
        if v == 't':
            bau(buegelbrett, -.55, .35)
    if v == 't':
        light_room(sun=(54, 0, 38), power=2.8, ambient=.44, fill=28, warm='#fff0d8')
        area(WX, 2.95, 1.75, 1.0, 14, '#dff1ff', rot=(90, 0, 180))
    else:
        bl._world('#f0d4c4', '#f0d4c4', .36)
        flaechenlicht(0, 0, 2.7, 5, 4, 26, '#ffdcae', (0, 0, 0)); flaechenlicht(0, -3.0, 2.2, 4, 1.2, 12, '#ffdcb4', (0, 2, 1))
        point(1.98, .62, 1.82, 34, '#ffd096', .1); spot(1.98, .62, 1.9, (1.98, .62, 0), 90, '#ffd49c', 115, .7, .1)
        flaechenlicht(-1.62, 2.0, 1.66, .5, .3, 5, '#ffd8a0', (-1.62, 2.1, 0)); flaechenlicht(WX, 2.42, 1.7, 1.2, 1.0, 5, '#c9a0d8', (WX, 0, .8))
    ANK = {'tuer': (DX, YB, 0), 'tisch': (TX, TY, .745), 'du': (.95, .2, 0), 'mama': (.1, 1.35, 0), 'kuehlschrank': (-3.12, 1.4, 0), 'waschmaschine': (3.08, 1.5, 0), 'brett': (-.55, .35, .9), 'stuhl': (TX - .76, TY + .02, .5), 'herd': (HX, 1.45, 0)}
    camera((-.6, -2.9, 1.55), (.5, 1.6, 1.02), 24)
    render('e11_kueche', v, ANK, exposure=.0 if v == 't' else .05)
