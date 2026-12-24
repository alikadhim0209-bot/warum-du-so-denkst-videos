"""Folge 8: euer Haus im November (h = Abend, e = Nachmittag) und die Kreuzung am Tag (k).
h/e: Umbau der Wohnstrasse 'strasse' (Datei bleibt unveraendert). Haustuer Mitte (1.6, 7.5), davor zwei breite Stufen: obere x .35..2.85, y 6.7..7.45, z .36, untere y 6.25..6.7, z .18. Zaun y 5.0 (Oberkante z .98), offenes Tor x .9..2.3, Gartenweg x 1.1..2.1, Gehweg y 3..4.72 (z .14), Fahrbahn y -1.9..2.85.
k: Umbau von 'e3c_strasse' (bleibt unveraendert), ganze Welt um 3,4 m nach hinten geschoben: Querstrasse y -.6..4.4 (Autos kommen von links, Fahrspuren y .9 und 2.9), Laengsstrasse x -2.5..2.5, rundes Podest Mitte (0, 1.5), z .12, Wasserturm klein am Ende der Laengsstrasse.
Fahrten: sets/fahrten/e8_strasse.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e8_g2hilfe as g8
from bl import *
import bl
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'e'
GRAS = ('#b3b254', '#9da648', '#c4b55c')
HERBST = ['#c98a34', '#b5662c', '#a8743c', '#d9a23e', '#8f8a3c']

# =====================================================================================================  h, e
_HE = '''
_made, _leafify, _lawn, _hill, _geranien = made, leafify, lawn, hill, geranien


def made(fn, *a, **k):
    if fn is tree:
        g8.kahl(a[0], a[1], a[2], .13 * a[2] / 5, blatt=70 if a[1] < 15 else 24, blattr=.1, tiefe=5 if a[1] < 15 else 4); return []
    if fn in (hedge, bush):
        a = a[:-1] + (random.choice(('#a8743c', '#8f7a38', '#b0803a')),)
    return _made(fn, *a, **k)


def leafify(objs, size=.09, per=1.0, cols=None):
    if objs:
        _leafify(objs, size, per, ('#c98a34', '#b5662c', '#8f8a3c'))


def lawn(*a, **k):
    _lawn(*a, **dict(k, cols=GRAS))


def hill(ang, dist, w, h, c, **k):
    _hill(ang, dist, w, h, g8.misch(c, '#c0a052', .72), **k)


def geranien(x0, x1, y, z, n=26, cols=None):
    _geranien(x0, x1, y, z, n, ('#b06fc8', '#ffffff', '#d98ac0'))


def flowers(*a, **k):
    pass


'''
_ERS = [
    ("# ---------- Boden, Strasse, Gehwege ----------\n", _HE + "# ---------- Boden, Strasse, Gehwege ----------\n"),
    ("mat('#6fb944', .95, noise=.2, noise_scale=1.2)", "mat('#a9ab50', .95, noise=.2, noise_scale=1.2)"),
    ("    while x < 16: ", "    while x < 44: "), ("    for i in range(-60, 60):\n", "    for i in range(-60, 170):\n"), ("for i in range(-14, 15): ", "for i in range(-14, 34): "),
    ("box(0, .4, -.1, 120, 5.0, .1,", "box(30, .4, -.1, 180, 5.0, .1,"),
    ("paving(-13, 13, 3.01, 4.72, .14, .5, '#dcc3a0')", "paving(-13, 40, 3.01, 4.72, .14, .5, '#dcc3a0')"),
    ("    picket(x0 + .15, x1 - .15, 5.0, .47)", "    picket(x0 + .15, x1 - .15, 5.0, .47, .5)"),
    ("for x in (.75, 2.45):                                     # Torpfosten\n    box(x, 5.0, 0, .3, .32, 1.45, mat('#d9b48c', .9, noise=.08), .03)\n    box(x, 5.0, 1.45, .4, .42, .09, '#fff0d8', .02)\n    ball(x, 5.0, 1.63, .12, '#fff0d8')",
     "for x in (.75, 2.45):                                     # Torpfosten\n    box(x, 5.0, 0, .3, .32, 1.02, mat('#d9b48c', .9, noise=.08), .03)\n    box(x, 5.0, 1.02, .4, .42, .08, '#fff0d8', .02)\n    ball(x, 5.0, 1.19, .11, '#fff0d8')"),
    ("(.98 + i * .205, 5.0, .16), bevel=.006) for i in range(7)]", "(2.3, 5.12 + i * .16, .16), (0, 0, 90), bevel=.006) for i in range(7)]"),
    ("(-.05, .8 + .12 * math.sin(i / 6 * 3.14))]", "(-.05, .62 + .1 * math.sin(i / 6 * 3.14))]"), ("(.05, .8 + .12 * math.sin(i / 6 * 3.14))", "(.05, .62 + .1 * math.sin(i / 6 * 3.14))"),
    ("for zz in (.35, .8):\n    box(1.6, 5.03, zz, 1.36, .035, .08,", "for zz in (.32, .64):\n    box(2.27, 5.6, zz, .035, 1.1, .08,"),
    ("for i in range(4):\n    box(1.6, 5.45 + i * .52", "for i in range(3):\n    box(1.6, 5.2 + i * .5"),
    ("[(-2.2, .45), (-.1, .38), (2.95, .42), (5.3, .46)]", "[(-2.3, .36), (3.5, .42), (5.2, .46)]"),
    # Haustuer nach (1.6, 7.5), auf Stufenhoehe; zwei breite Stufen
    ("DX = 1.02\n", "DX = 1.6\n"), ("box(DX, WY - .05, .3, 1.12, .12, 2.15,", "box(DX, WY - .05, .36, 1.12, .12, 2.13,"), ("box(DX, WY - .1, .32, .94, .08, 2.02,", "box(DX, WY - .1, .37, .94, .08, 2.02,"),
    ("for z in (.5, 1.1):\n    box(DX", "for z in (.55, 1.15):\n    box(DX"), ("box(DX, WY - .15, 1.72, .56", "box(DX, WY - .15, 1.78, .56"), ("WY - .18, 1.22, .045", "WY - .18, 1.28, .045"),
    ("box(DX, WY - .3, 0, 1.5, .7, .15, '#d9b48c', .03); box(DX, WY - .2, .15, 1.3, .45, .15, '#e0c09a', .03)",
     "box(DX, 6.86, 0, 2.8, 1.22, .18, mat('#d3ae88', .9, noise=.1), .03); box(DX, 7.09, .18, 2.5, .78, .18, mat('#e0c09a', .9, noise=.1), .03); box(DX, 7.0, .36, .86, .42, .02, mat('#8a6a4a', .95, noise=.2, noise_scale=30), .006)"),
    ("o = box(DX, WY - .45, 2.55,", "o = box(DX, WY - .45, 2.68,"), ("(DX + s * .7, WY, 2.05), (DX + s * .7, WY - .75, 2.42)", "(DX + s * .7, WY, 2.2), (DX + s * .7, WY - .75, 2.55)"),
    ("box(DX + .85, WY - .04, 1.75, .28, .05, .24, '#2f6fd6', .02); text('7', DX + .85, WY - .08, 1.87, .19, '#ffffff')", "box(.72, WY - .04, 1.75, .28, .05, .24, '#2f6fd6', .02); text('7', .72, WY - .08, 1.87, .19, '#ffffff')"),
    ("VX = 1.86\n", "VX = .5\n"), ("for i in range(250):\n    z = random.uniform(.2, 5.1)", "for i in range(60):\n    z = random.uniform(.2, 5.1)"), ("random.choice(['#4fa03a', '#6fbf45', '#3d8733']), scale=(1, .35, .8)", "random.choice(['#c98a34', '#b5662c', '#8f8a3c']), scale=(1, .35, .8)"),
    ("for i in range(34):\n    z = random.uniform(.8, 5.1)", "for i in range(0):\n    z = random.uniform(.8, 5.1)"),
    ("random.choice(['#4fa03a', '#6fbf45', '#3d8733']), scale=(1, .4, 1)", "random.choice(['#8f8a3c', '#a8743c', '#6f8a3a']), scale=(1, .4, 1)"),
    ("random.choice(['#8ed04b', '#ffc24a', '#5fb53a']), scale=(1, .55, .15)", "random.choice(HERBST), scale=(1, .55, .15)"),
    ("house(x, y + 3, w, 6, h, wall, roof, 0, 2, 3, True, sh)", "house(x, y + 3, w, 6, h, wall, roof, 0, 2, 3, True, sh)"),
    ("nachbar(-17, 7, '#ffe09a', '#cf5638', '#3f7fd1')\n", "nachbar(-17, 7, '#ffe09a', '#cf5638', '#3f7fd1'); nachbar(19.6, 6.6, '#ffd9a0', '#a9483a', '#3f7fd1'); nachbar(28.4, 6.8, '#f7b0a0', '#c65a3a', '#fff0d8'); nachbar(37.4, 6.8, '#bfe0a0', '#a9483a', '#fff0d8'); nachbar(46.6, 7, '#ffe09a', '#cf5638', '#3f8f88')\n"),
    ("lawn(6.7, 5.2, 14, 8.0, 60)", "lawn(6.7, 5.2, 34, 8.0, 40)"), ("made(hedge, 6.8, 5.2, 14, 5.2, .95, .6, '#3f8a33')", "made(hedge, 6.8, 5.2, 14.6, 5.2, .95, .6, '#3f8a33') + made(hedge, 16.4, 5.2, 23, 5.2, .95, .6, '#3f8a33') + made(hedge, 25, 5.2, 42, 5.2, .95, .6, '#3f8a33')"),
    ("(16, 9, 6, 1.5)]", "(15.6, 9.4, 6, 1.5), (24, 9, 6.2, 1.5), (33, 9, 6, 1.5)]"),
    ("for x in range(-30, 34, 6):\n    FERN", "for x in range(-30, 60, 6):\n    FERN"),
    ("SCH = made(tree, -7.4, -9.2, 6.4, '#4f9e35', s=1.7)", "SCH = []"),
    ("lamp_post(-4.5, 3.35, 4.2)", "[lamp_post(a, 3.35, 4.2, on=VIEW == 'h') for a in (-4.5, 9.6, 21, 32)]"),
    ("cyl(6.35, 3.3, .14, .035, 2.5, '#b9c0cf'); cyl(6.35, 3.25, 2.3, .33, .04, '#e2453a', rot=(90, 0, 0)); cyl(6.35, 3.22, 2.3, .26, .04, '#ffffff', rot=(90, 0, 0))", "0"), ("text('30', 6.35, 3.19, 2.33, .27, '#2a2f4a')", "0"),
    ("tonne(5.35, 4.42, '#3f7fd1', 3); tonne(4.75, 4.42, '#4f9a45', -4)", "tonne(-6.6, 4.42, '#3f7fd1', 3); tonne(-7.3, 4.42, '#4f9a45', -4)"),            # Gehweg rechts bleibt fuer die Schlange frei
    ("bike(-1.75, 4.62)\n", ""),
]


def glas(farben):
    for k, m in bl._mats.items():
        if len(k) == 10 and k[3] and k[0] in farben:
            c, e = farben[k[0]]; b = m.node_tree.nodes.get('Principled BSDF')
            b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb(c); b.inputs['Emission Strength'].default_value = e


def haus(v):
    exec(compile(g8.quelle('strasse', _ERS, bis="light_day(sun=(50, 0, -38)"), 'strasse.py', 'exec'), globals())
    for o in NURA:
        o.hide_render = True
    # Laub auf Strasse, Gehweg, Rasen; Klappstuhl-Ecke bleibt frei
    g8.laub(-9, 3.05, 26, 4.7, 340, .055, z=.15, seed=2, frei=((1.6, 4, .8),)); g8.laub(-9, 2.2, 26, 2.85, 420, .055, z=.02, seed=3); g8.laub(-9, -1.8, 20, 2.2, 160, .055, z=.012, seed=4)
    g8.laub(-2.4, 5.3, 5.6, 6.6, 420, .058, z=.06, seed=5, frei=((1.6, 5.4, .55), (1.6, 6.1, .6))); g8.laub(.3, 6.75, 2.9, 7.4, 14, .05, z=.37, seed=6); g8.laub(.2, 6.3, 3.0, 6.65, 12, .05, z=.19, seed=8)
    g8.kahl(-3.0, 6.7, 3.7, .075, '#8a6238', blatt=80, seed=4, blattr=.06, farben=('#f0c84a', '#d9862e'))
    g8.kahl(4.6, 6.2, 4.4, .1, '#8a6238', blatt=90, seed=14, blattr=.07)
    for x, c in ((.62, '#d9693a'), (2.62, '#3f8fc9')):                       # Toepfe neben der Tuer auf der oberen Stufe
        cyl(x, 7.24, .36, .13, .24, mat(c, .7), r2=.17, bevel=.015)
        for i in range(26):
            a = i * 2.4; q = .13 * math.sqrt(i / 26); ball(x + math.cos(a) * q, 7.24 + math.sin(a) * q, .64 + (.13 - q) * .8, .04, mat(('#b06fc8', '#d98ac0', '#8f8a3c')[i % 3], .9), lumpy=.3, sub=2)
    lat = mat('#fff0c0', .3, emit=5 if v == 'h' else .3)                     # Wandlaterne an der Tuer
    cyl(2.42, 7.32, 2.02, .07, .2, lat, r2=.09, seg=8); cyl(2.42, 7.32, 2.22, .13, .09, '#2f3550', r2=.02, seg=8); box(2.42, 7.4, 2.06, .04, .16, .04, '#2f3550', .008)
    if v == 'e':
        light_day(sun=(57, 0, -38), power=3.3, sky='#86bdec', sky2='#f1e8d4', ambient=.74, soft=1.8, warm='#ffe4ba')
        ex = -.08
    else:
        g8.himmel([(0, '#ffb890'), (.06, '#f7a3a4'), (.17, '#b592d6'), (.4, '#7686dc'), (.8, '#5468c4')], .74)
        bl._sun((52, 0, -36), 1.5, '#c9c4ff', 4); bl._sun((74, 0, -70), .8, '#ffb08a', 5)
        glas({'#7fbbe0': ('#ffbf62', .95), '#bfe6ff': ('#8f9be0', .3), '#8fc8ea': ('#8f9be0', .3)})
        for x, y, z, q, c in ((2.42, 7.1, 2.1, 26, '#ffc870'), (1.0, 6.7, 2.3, 20, '#ffc870'), (-4.5, 3.35, 4.0, 90, '#ffd08a'), (9.6, 3.35, 4.0, 90, '#ffd08a'), (21, 3.35, 4.0, 80, '#ffd08a')):
            point(x, y, z, q, c, .15)
        area(-1.1, 7.2, 1.65, 1.4, 26, '#ffcf80', rot=(-90, 0, 0)); area(3.9, 7.2, 1.65, 1.5, 30, '#ffcf80', rot=(-90, 0, 0))
        rnd = random.Random(4)                                               # ein paar helle Fenster bei den Nachbarn
        for x, w in ((11.2, 6.4), (19.6, 6.6), (28.4, 6.8), (-7.6, 6.2), (-17, 7), (37.4, 6.8)):
            for f, c in rnd.sample([(0, -1), (0, 1), (1, -1), (1, 0), (1, 1)], 3):
                fh = 2.8; box(x + c * w / 3, 8.2 - .055, f * fh + fh * .34, w / 3 * .4, .012, fh * .42, mat('#ffbf62', .4, emit=.95), 0)
        ex = .1
    camera((-4.6, -5.8, 1.9), (2.6, 5, 1.3), 26)
    render('e8_strasse', v, {'tuer': (1.6, 6.9, .36), 'schlange': (1.1, 5.9, .03), 'stufe': (.95, 6.85, .36), 'edda': (-1.4, 5.25, 0), 'tor': (1.6, 4.4, .14), 'garten': (.3, 5.7, 0), 'gehweg': (5, 3.9, .14)}, exposure=ex)


# =====================================================================================================  k
_K = '''

def baum(x, y, z=0, h=5.0, s=1.0, cols=None, trunk='#7d4d2e', dens=75, leaf=.15):
    alt = set(bpy.data.objects)
    g8.kahl(x, y, h * 1.15, .17 * s, '#8a6238', blatt=130, z=z, tiefe=5, blattr=.11, seed=int(h * 10))
    if _stack:
        _stack[-1].extend(o for o in bpy.data.objects if o not in alt)


'''
_EK = [
    ("def heckenblock(", _K + "def heckenblock("),
    ("GRN = ['#5fb23c', '#4c9c34', '#74c247', '#3f8a30', '#8ccf4e']", "GRN = HERBST"), ("HGR = ['#4f9f38', '#3f8c33', '#63b344', '#357a2e', '#78c04c']", "HGR = ['#a8803c', '#8f7a38', '#b98a3c', '#7f7a3a', '#c98a34']"),
    ("m = mat('#2f7030', 1, noise=.3, noise_scale=4)", "m = mat('#7a5a2c', 1, noise=.3, noise_scale=4)"), ("mat('#4f9a3c', .9, noise=.3), lumpy=.1", "mat('#7f8a3c', .9, noise=.3), lumpy=.1"),
    ("cols=('#6cbd38', '#97d64c', '#4fa233'), b=.016", "cols=GRAS, b=.016"), ("lin(['#6fb740'])", "lin(['#a6a94c'])"), ("lin(['#86c94e'])", "lin(['#bcb258'])"), ("mat('#7ac047', .95)", "mat('#b3ae54', .95)"),
    ("['#8ed04b', '#ffc24a', '#5fb53a', '#ff9a4a']", "HERBST"), ("('#5aa444', '#4a9340', '#6fb54c')", "('#b5762f', '#a8803c', '#c08f3a')"),
    ("mat('#5f9f38', 1, noise=.3, noise_scale=3), scale=(1, 1, .62)", "mat('#b39a42', 1, noise=.3, noise_scale=3), scale=(1, 1, .62)"),
    ("    a = math.radians(a); huegel(math.cos(a) * dist, math.sin(a) * dist + 10, r, h, c)", "    a = math.radians(a); huegel(math.cos(a) * dist, math.sin(a) * dist + 10, r, h, g8.misch(c, '#c0a052', .7))"),
    ("; hier(-31.2, -1.5, 90, w=7, d=5.6, fl=1, wall='#ffe09a', roof=ROT, sh='#3f7fd1', tc='#3f9f98', gable=True, tile=.36)", ""),
    ("    if abs(x) < 14 and y < -20:\n        continue", "    if abs(x) < 14 and y < -20 or x < 0 and abs(y + 1.5) < 8.5 or abs(x - 8) < 9 and y > 40:\n        continue"),
    ("a = math.radians(a); huegel", "a = math.radians(a); huegel"), ("(180, 125, 45, 20, '#86bf5a')", "(180, 175, 60, 15, '#86bf5a')"),
    ("ws = mat('#f3f0e2', .9, noise=.13, noise_scale=12)\n", "ws = mat('#f3f0e2', .9, noise=.13, noise_scale=12)\nbox(-76, -1.5, -.1, 92, 5, .1, ASP, 0)\n"),
]


def kreuzung():
    s = g8.quelle('e3c_strasse', [(a, b) for a, b in _EK if a != b], bis="# ------------------------------------------------------------------ Licht\n")
    exec(compile(s, 'e3c_strasse.py', 'exec'), globals())
    bl._link = _link0
    ws_ = mat('#f3f0e2', .9, noise=.13, noise_scale=12)
    for i in range(24):                                                      # Querstrasse weiter nach links bis zum Horizont
        box(-30.2 - i * 3.2, -1.5, 0, 1.5, .11, .006, ws_, 0)
    for yy, w in ((1.85, 1.5), (-4.85, 1.5)):
        box(-76, yy, -.05, 90, w, .16, mat('#dcc3a0', .9, noise=.12, noise_scale=3), .01)
    for y in (1.05, -4.05):
        box(-76, y, -.05, 90, .16, .18, '#c9c5ca', .02)
    HA = [(-33, 1, '#ffd0b0', '#b8452f', '#3f9f98'), (-42, 1, '#bfe0d8', '#c24b33', '#c4503c'), (-52, 1, '#fff0c4', '#a8553a', '#4f8f5a'), (-63, 1, '#f7b0a0', '#d2573a', '#fff0d8'), (-31, -1, '#ffe09a', '#d2573a', '#3f7fd1'), (-40.5, -1, '#e8b8d8', '#98492f', '#fff0d8'), (-50, -1, '#c9e2b8', '#c24b33', '#3f7fd1'), (-61, -1, '#ffd9a0', '#a8553a', '#3f8f88')]
    for x, t, wa, da, la in HA:
        house(x, 6.0 if t > 0 else -9.0, 6.4, 5.6, 5.4, wa, da, 0 if t > 0 else 180, 2, 3, True, la)
    for i, x in enumerate((-37.4, -47, -57.6, -69, -78, -88)):
        g8.kahl(x, 4.6, 5.4, .15, '#8a6238', blatt=70, seed=40 + i, blattr=.1); g8.kahl(x + 1.6, -7.4, 5.2, .15, '#8a6238', blatt=50, seed=50 + i, blattr=.1)
    g8.wasserturm(9, 168)
    for x, y, r, hh in ((-24, 175, 40, 14), (40, 185, 46, 16)):
        ball(x, y, -2, 1, mat('#b5a658', 1, noise=.16, noise_scale=1.1), scale=(r, 24, hh), sub=5, lumpy=.1)
    # Laub auf der Kreuzung
    g8.laub(-14, -4, 12, 1, 260, .055, z=.012, seed=2, frei=((0, -1.9, .7),)); [g8.laub(xa, ya, xb, yb, 110, .055, z=.135, seed=sd) for xa, xb, ya, yb, sd in ((-12, -3.2, 1.25, 2.6, 3), (3.2, 12, 1.25, 2.6, 7), (-12, -3.2, -5.6, -4.25, 5), (3.2, 12, -5.6, -4.25, 9))]; g8.laub(-2.4, 3, 2.4, 30, 160, .055, z=.012, seed=6)
    bpy.context.view_layer.update()
    for o in bpy.data.objects:                                               # Welt so schieben, dass die Kreuzungsmitte bei (0, 1.5) liegt
        if o.parent is None:
            o.matrix_world = Matrix.Translation((0, 3.4, 0)) @ o.matrix_world
    # rundes Podest, rot-weiss
    cyl(0, 1.5, 0, .52, .1, mat('#fff4e2', .6), bevel=.015, seg=48); cyl(0, 1.5, .1, .5, .02, mat('#e2453a', .6), bevel=.006, seg=48)
    for i in range(16):
        if i % 2:
            a = i * .3927; o = box(math.cos(a) * .512, 1.5 + math.sin(a) * .512, .012, .02, .205, .076, mat('#e2453a', .6), .004); o.rotation_euler.z = a
    g8.himmel([(0, '#f7ecd8'), (.08, '#e2e8ea'), (.3, '#a9d0ee'), (.8, '#79b4e8')], .78)
    bl._sun((54, 0, 34), 3.2, '#ffe6c0', 1.6)
    fuell_(1.0, (62, 0, 200)); fuell_(.6, (62, 0, -60))
    camera((-4.2, -6.2, 1.9), (-.6, 1.6, 1.0), 26)
    render('e8_strasse', 'k', {'polizist': (0, 1.5, .12), 'spur1': (-1.0, .9, 0), 'spur2': (-1.0, 2.9, 0), 'stuhl1': (-1.2, -.1, 0), 'stuhl2': (-.6, .1, 0), 'du': (1.15, 1.3, 0), 'turm': (9, 171.4, 34)}, exposure=-.02)


def fuell_(p, rot, c='#ffe6c8'):
    l = bpy.data.lights.new('fuell', 'SUN'); l.use_shadow = False; l.energy, l.color = p, rgb(c)[:3]
    o = bpy.data.objects.new('fuell', l); o.visible_glossy = False; o.rotation_euler = [math.radians(v) for v in rot]; bpy.context.scene.collection.objects.link(o)


kreuzung() if VIEW == 'k' else haus(VIEW)
