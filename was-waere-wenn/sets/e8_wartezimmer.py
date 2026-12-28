"""Folge 8: Wartezimmer der Kinderaerztin, Montag vormittags. Neubau im Stil von e3b_zahnarzt. Nur Ansicht a.
Raum x -4..4, y -4.6..3 (vorn offen), Decke 2.9. Fussboden leer: die zwoelf Stuehle sind Requisiten (STUEHLE in sets/fahrten/e8_wartezimmer.py).
Fest: rote Kinderbank Mitte (0, 1.95), 1,75 m breit, Sitz z .44. Tuer zum Sprechzimmer in der rechten Wand, Oeffnung y 1.4..2.4, dahinter helles Zimmer. Spieltisch (3.42, -.62).
Rueckwand: Fenster Mitte -2.0 mit kahlem Baum, Uhr (-.42, 2.22), Plakat mit Zahn und Pflaster (.9, 1.72), Prospekte und Garderobe 2.1..3.6."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e7_g1hilfe as g1
import e8_g2hilfe as g8
from bl import *
import bl

reset(8)
g1.fein()
box = g1.box
B, H, RX = 3.0, 2.9, 4.0
WAND = mat('#f8dfa6', .9, noise=.05, noise_scale=1.5); SOCKEL = mat('#6fb9ad', .7, noise=.05); LEISTE = mat('#fff4dc', .5); HOLZ = mat('#c98a4e', wood=True); LACK = mat('#fff6e6', .45); CHROM = mat('#cfd6e0', .3, .6)

# ---------- Boden: helles Linoleum mit Sprenkeln ----------
box(0, -.8, -.1, 8.0, 7.8, .1, mat('#e6dcc4', .5, noise=.05, noise_scale=3), 0)
for i in range(4):                                                           # Bahnen
    box(-3 + i * 2, -.8, 0, .012, 7.6, .0012, mat('#cfc3a8', .7), 0)
N = g8.Netz()
for i in range(1500):
    x, y, r = random.uniform(-3.95, 3.95), random.uniform(-4.6, 2.95), random.uniform(.012, .026)
    a = random.random() * 3
    N.poly([(x + math.cos(a + k * 2.09) * r, y + math.sin(a + k * 2.09) * r, .0018) for k in range(3)], mat(('#c9b894', '#a9c9bd', '#e8b48e', '#fff8e8')[i % 4], .6))
N.fertig()

# ---------- Waende ----------
FX, FW, FZ, FH = -2.0, 1.7, 1.02, 1.32
g1.wand(-4.2, 4.2, B, H, WAND, [(FX - FW / 2, FX + FW / 2, FZ, FZ + FH)])
g1.wand(-4.8, B + .2, RX, H, WAND, [(1.4, 2.4, 0, 2.1)], achse='y'); g1.wand(-4.8, B + .2, -RX, H, WAND, [], t=-.2, achse='y')
for x0, x1 in ((-4, 4),):
    box((x0 + x1) / 2, B - .012, 0, x1 - x0, .024, .92, SOCKEL, 0); box((x0 + x1) / 2, B - .025, .92, x1 - x0, .05, .06, LEISTE, .012); box((x0 + x1) / 2, B - .022, 0, x1 - x0, .044, .1, LEISTE, .012)
for y0, y1 in ((-4.7, 1.34), (2.46, 3.0)):
    box(RX - .012, (y0 + y1) / 2, 0, .024, y1 - y0, .92, SOCKEL, 0); box(RX - .025, (y0 + y1) / 2, .92, .05, y1 - y0, .06, LEISTE, .012); box(RX - .022, (y0 + y1) / 2, 0, .044, y1 - y0, .1, LEISTE, .012)
box(-RX + .012, -.8, 0, .024, 7.6, .92, SOCKEL, 0); box(-RX + .025, -.8, .92, .05, 7.6, .06, LEISTE, .012); box(-RX + .022, -.8, 0, .044, 7.6, .1, LEISTE, .012)
box(0, -.8, H, 8.4, 8, .1, mat('#fff3dc'), 0); box(0, B - .05, H - .1, 8, .1, .1, LEISTE, .03); box(RX - .05, -.8, H - .1, .1, 7.6, .1, LEISTE, .03)
for i in range(26):                                                          # bunte Punkte als Fries
    ball(-3.85 + i * .308, B - .006, 2.62, .05, mat(('#e2503f', '#f2b632', '#3f9fd0', '#5fae5a')[i % 4], .8), (1, .1, 1), sub=2)
for i in range(18):
    ball(RX - .006, 2.8 - i * .308, 2.62, .05, mat(('#e2503f', '#f2b632', '#3f9fd0', '#5fae5a')[i % 4], .8), (.1, 1, 1), sub=2)

# ---------- Fenster, draussen November ----------
def draussen():
    g1.himmel(FX, 26, 40, 16, [(.15, '#fbf0dc'), (.35, '#e4ecf0'), (.6, '#bfdcee'), (.9, '#a4cdea')], 1.0, -2)
    L = lambda c, **k: mat(c, .9, emit=.28, **k)
    box(FX, 12, -.2, 40, 17, .1, L('#a9a85c', noise=.2, noise_scale=1.5), 0)
    for x, y, r, h_, c in ((-7, 23, 8, 3.2, '#b9ac66'), (5, 24, 10, 3.8, '#a89a5c')):
        ball(FX + x, y, -.4, 1, L(c), (r, 3, h_))
    for x, w, c, d in ((-5.6, 4, '#eec0a0', '#a8503c'), (2.6, 4.2, '#dfe3cf', '#c9553a'), (8.6, 4, '#f3dcae', '#8f4a3c')):
        box(FX + x, 16, 0, w, 3, 2.6, L(c), .02); prism([(-w / 2 - .3, 0), (w / 2 + .3, 0), (0, w * .42)], 3.4, L(d), (FX + x, 16, 2.6))
        for i in (-1, 0, 1):
            box(FX + x + i * w * .3, 14.47, 1.0, .6, .04, .85, L('#8fb4cc'), .01)
    g8.kahl(FX - .1, 6.6, 4.2, .13, '#8a6238', blatt=26, seed=12, tiefe=5, blattr=.06, farben=('#f0c84a', '#e2952e'))
    for i in range(40):
        prism([(-.07, 0), (.07, 0), (.07, .92), (0, 1.02), (-.07, .92)], .035, L('#fff6e4'), (FX - 6 + i * .3, 9.0, 0))
    box(FX, 9.04, .5, 12, .035, .09, L('#fff6e4'), .01); g8.laub(FX - 5, 5, FX + 5, 9, 260, .07, seed=2)


g1.licht_egal(g1.neu(draussen))
for x in (FX - FW / 2 + .03, FX, FX + FW / 2 - .03):
    box(x, B + .06, FZ, .07 if x != FX else .055, .09, FH, LACK, .014)
for z in (FZ, FZ + FH - .07, FZ + FH * .66):
    box(FX, B + .06, z, FW, .085, .07 if z != FZ + FH * .66 else .045, LACK, .012)
box(FX, B - .1, FZ - .06, FW + .3, .3, .06, HOLZ, .015)
for s in (-1, 1):
    m = mat('#ff9a5c' if s < 0 else '#ff9a5c', .95)
    g1.tuch(lambda u, v, s=s: (FX + s * (FW / 2 + .22 - u * .42), B - .07 - .03 * math.sin(u * 22), FZ - .12 + v * (FH + .32)), 40, 4, m)
tube([(FX - FW / 2 - .32, B - .08, FZ + FH + .2), (FX + FW / 2 + .32, B - .08, FZ + FH + .2)], .018, HOLZ)
for i, (dx, c) in enumerate(((-.55, '#e07a3f'), (.5, '#3f8fc9'))):                           # Kaktus und Topfpflanze
    cyl(FX + dx, B - .1, FZ, .075, .13, mat(c, .6), r2=.095, bevel=.008)
    if i:
        for k in range(9):
            a = k * .7; o = ball(FX + dx + math.cos(a) * .07, B - .1 + math.sin(a) * .05, FZ + .2 + (k % 3) * .05, .05, mat('#5fae5a', .8), (1.2, .7, .6), sub=2)
    else:
        ball(FX + dx, B - .1, FZ + .22, .07, mat('#5fae5a', .8), (1, 1, 1.5), sub=3); ball(FX + dx + .07, B - .1, FZ + .24, .035, mat('#5fae5a', .8), (1, 1, 1.5), sub=2); ball(FX + dx, B - .1, FZ + .33, .025, '#ff7fa8', sub=2)

# ---------- Uhr, Plakat, Bilder ----------
g1.bau(lambda: g1.uhr(.2, '#e2503f', 11, 5), -.42, B, 2.22)


def plakat():
    box(0, -.014, -.5, .92, .02, 1.02, mat('#3f8fc0', .8), .004); box(0, -.027, -.455, .84, .006, .93, mat('#8fd0ea', .8), 0)
    w = mat('#fff8ea', .55)
    P = [(-.5, .62), (-.44, .93), (-.2, 1.0), (0, .92), (.2, 1.0), (.44, .93), (.5, .62), (.4, .36), (.33, .06), (.2, 0), (.1, .3), (0, .4), (-.1, .3), (-.2, 0), (-.33, .06), (-.4, .36)]
    prism([(x * .5, z * .56) for x, z in P][::-1], .014, w, (-.14, -.038, -.14), bevel=.004)
    for s in (-1, 1):
        ball(-.14 + s * .08, -.05, .23, .021, '#2b2f55', (1, .25, 1.4), sub=2)
    tube([(-.14 + math.sin(t) * .07, -.05, .185 - math.cos(t) * .045) for t in [(-1 + i / 5) * 1.2 for i in range(11)]], .008, '#2b2f55')
    for r in (45, -45):                                                      # Pflaster
        o = box(.22, -.036 - (.004 if r > 0 else 0), -.3, .34, .012, .11, mat('#f2b98c', .8), .035); o.location = (.22, -.036 - (.004 if r > 0 else 0), -.2); o.rotation_euler.y = math.radians(r)
    o = box(.22, -.05, -.26, .1, .012, .1, mat('#ffe3c8', .8), .012); o.location = (.22, -.048, -.2); o.rotation_euler.y = math.radians(45)
    for i in range(5):
        ball(-.3 + i * .15, -.034, -.4, .03, mat(('#e2503f', '#f2b632', '#5fae5a', '#ff8fb0', '#8a5fd0')[i], .8), (1, .15, 1), sub=2)


g1.bau(plakat, .92, B, 1.72)


def bild(b, h_, c, was):
    box(0, -.014, -h_ / 2, b, .028, h_, HOLZ, .01); box(0, -.03, -h_ / 2 + .04, b - .08, .006, h_ - .08, mat(c, .85), 0)
    if was == 'sonne':
        ball(0, -.034, .02, .1, mat('#ffc23e'), (1, .06, 1), sub=3)
        for k in range(8):
            a = k * .785; tube([(math.cos(a) * .13, -.036, .02 + math.sin(a) * .13), (math.cos(a) * .18, -.036, .02 + math.sin(a) * .18)], .009, '#ff9a3c')
    elif was == 'haus':
        box(0, -.036, -.14, .22, .006, .16, '#e2694a', 0); prism([(-.15, 0), (.15, 0), (0, .13)], .006, '#3f8fc0', (0, -.036, .02)); box(0, -.041, -.14, .05, .006, .09, '#fff4dc', 0)
    elif was == 'fisch':
        ball(-.02, -.034, 0, .1, mat('#ff8a3c'), (1.3, .06, .8), sub=3); prism([(.1, 0), (.2, .08), (.2, -.08)][::-1], .006, '#ff8a3c', (0, -.036, 0)); ball(-.08, -.042, .02, .015, '#2b2f55', sub=2)
    else:
        for k in range(6):
            a = k * 1.047; ball(math.cos(a) * .07, -.034, .05 + math.sin(a) * .07, .045, mat('#ff7fa8'), (1, .08, 1), sub=2)
        ball(0, -.038, .05, .04, mat('#ffd23e'), (1, .12, 1), sub=2); tube([(0, -.034, -.02), (.02, -.034, -.17)], .009, '#4f9a45')


g1.bau(lambda: bild(.42, .34, '#cfe8f2', 'fisch'), -3.35, B, 1.95); g1.bau(lambda: bild(.42, .34, '#fff3d6', 'sonne'), -3.4, B, 1.45)
g1.bau(lambda: bild(.46, .4, '#d9ecd0', 'haus'), -.42, B, 1.62)
g1.bau(lambda: bild(.5, .42, '#fff3d6', 'blume'), RX, .75, 1.62, -90); g1.bau(lambda: bild(.46, .4, '#cfe8f2', 'sonne'), RX, .05, 1.78, -90); g1.bau(lambda: bild(.46, .4, '#ffe0c8', 'fisch'), RX, -.62, 1.6, -90)
g1.bau(lambda: bild(.5, .42, '#fff3d6', 'haus'), -RX, 1.2, 1.6, 90); g1.bau(lambda: bild(.6, .8, '#cfe8f2', 'blume'), -RX, -.4, 1.7, 90)

# ---------- Prospektstaender und Garderobe ----------
for i in range(3):
    z = 1.16 + i * .3
    box(2.05, B - .03, z - .02, .62, .06, .02, HOLZ, .004); box(2.05, B - .07, z - .02, .62, .015, .12, HOLZ, .004)
    for k in range(4):
        o = box(1.83 + k * .148, B - .05, z, .115, .012, .22, mat(('#e2503f', '#3f9fd0', '#f2b632', '#5fae5a', '#ff8fb0')[(i * 2 + k) % 5], .7), .003); box(1.83 + k * .148, B - .0585, z + .13, .08, .004, .05, '#fff8ea', 0)
box(3.15, B - .02, 1.62, 1.0, .04, .13, HOLZ, .012)
for i in range(4):
    ball(2.78 + i * .25, B - .07, 1.66, .026, CHROM, sub=2)
for x, c, w in ((2.78, '#3f7fc0', .15), (3.28, '#e2503f', .13)):
    o = cyl(x, B - .11, .86 if w > .14 else 1.02, w, .8 if w > .14 else .64, mat(c, .95, noise=.1), r2=.07, seg=24); o.scale = (1, .45, 1)
tube([(3.53, B - .08, 1.66), (3.49, B - .09, 1.3), (3.53, B - .1, .98)], .03, mat('#ffc23e', .95)); tube([(3.53, B - .08, 1.66), (3.58, B - .09, 1.35), (3.56, B - .1, 1.12)], .03, mat('#ffc23e', .95))
cyl(3.72, 2.72, 0, .12, .42, mat('#3f8fc0', .5), r2=.135, bevel=.01); tube([(3.7, 2.7, .1), (3.74, 2.72, .78), (3.79, 2.72, .82), (3.82, 2.72, .77)], .012, '#8a4b3a'); cyl(3.69, 2.71, .3, .035, .4, '#e2503f', r2=.015)

# ---------- rote Kinderbank ----------
R1, R2 = mat('#e2453a', .5), mat('#c9382f', .5)
box(0, 1.95, .38, 1.75, .46, .06, R1, .022, seg=4); box(0, 1.97, .3, 1.64, .36, .08, R2, .012)
box(0, 2.2, .56, 1.75, .05, .26, R1, .022, seg=4)
for s in (-1, 1):
    box(s * .74, 1.95, 0, .08, .4, .32, HOLZ, .015); box(s * .74, 2.2, .3, .08, .055, .3, HOLZ, .012); ball(s * .74, 2.2, .85, .045, HOLZ, sub=3)
for i in range(3):
    ball((i - 1) * .5, 2.172, .69, .055, mat('#ffd23e', .6), (1, .12, 1), sub=3)

# ---------- Spieltisch rechts vorn ----------
SX, SY = 3.42, -.62
cyl(SX, SY, .4, .42, .05, mat('#ffc23e', .55), bevel=.015); cyl(SX, SY, .45, .36, .006, mat('#7fc8e8', .7))
for i in range(4):
    a = .785 + i * 1.571; cyl(SX + math.cos(a) * .28, SY + math.sin(a) * .28, 0, .035, .4, mat(('#e2503f', '#3f9fd0')[i % 2], .55), seg=20)
box(SX, SY + .05, .456, .5, .2, .03, HOLZ, .01)                                # Motorikschleife
for c, P in (('#e2503f', [(-.2, .49), (-.2, .72), (-.05, .82), (.05, .66), (.2, .76), (.2, .49)]), ('#3f9fd0', [(-.12, .49), (-.14, .62), (0, .92), (.14, .62), (.12, .49)]), ('#5fae5a', [(-.22, .49), (-.1, .66), (.1, .58), (.22, .66), (.16, .49)])):
    dy = {'#e2503f': .1, '#3f9fd0': .05, '#5fae5a': 0}[c]
    tube([(SX + x, SY + dy, z) for x, z in P], .009, mat(c, .4))
    for k in (1, 2, 3):
        x, z = P[k]; ball(SX + x, SY + dy, z, .032, mat(('#ffd23e', '#ff8fb0', '#8a5fd0')[k % 3], .5), sub=3)
for i, c in enumerate(('#e2503f', '#3f9fd0', '#5fae5a')):
    box(SX - .2 + i * .1, SY - .22, .456, .085, .085, .085, mat(c, .6), .012, i * 14)
box(SX - .1, SY - .22, .541, .085, .085, .085, mat('#ffc23e', .6), .012, 22)
rug_ = [cyl(SX, SY, .001, .62, .012, mat('#8a5fd0', .95), bevel=.004), cyl(SX, SY, .012, .52, .004, mat('#c9b0ea', .95))]
box(3.72, .22, 0, .4, .5, .34, mat('#3f9fd0', .6), .03); box(3.72, .22, .34, .42, .52, .03, mat('#fff4dc', .6), .012)             # Kiste mit Baer
bm_ = mat('#b5743c', .95, noise=.1, noise_scale=20)
ball(3.72, .24, .5, .12, bm_, (1, .9, 1.1), sub=3); ball(3.7, .22, .7, .095, bm_, sub=3)
for s in (-1, 1):
    ball(3.7 + .02, .22 + s * .075, .78, .036, bm_, sub=2); ball(3.61, .24 + s * .08, .42, .045, bm_, sub=2); ball(3.625, .22 + s * .035, .72, .012, '#2b2f55', sub=2)
ball(3.615, .22, .68, .033, '#f0d0a0', sub=2)
place_ = g1.bau(lambda: plant(0, 0, 1.25, '#e07a3f'), -3.62, 2.62)

# ---------- Tuer und Sprechzimmer ----------
for y in (1.36, 2.44):
    box(RX + .02, y, 0, .3, .1, 2.18, LACK, .015)
box(RX + .02, 1.9, 2.1, .3, 1.18, .1, LACK, .015)
box(RX - .02, 1.9, 2.24, .03, .34, .16, mat('#3f9fd0', .6), .01); ball(RX - .045, 1.83, 2.32, .035, mat('#fff8ea'), (.15, 1, 1), sub=2); ball(RX - .045, 1.95, 2.32, .035, mat('#ffc23e'), (.15, 1, 1), sub=2)
box(5.6, 1.9, -.1, 3.2, 3.4, .1, mat('#d9cfb4', .6), 0)
S_ = mat('#a9d8e4', .9); box(7.2, 1.9, 0, .1, 3.4, H, S_, 0); box(5.6, 3.65, 0, 3.2, .1, H, S_, 0); box(5.6, .15, 0, 3.2, .1, H, S_, 0); box(5.6, 1.9, H, 3.2, 3.4, .1, '#fff3dc', 0)
box(5.7, 3.25, .42, 1.5, .6, .14, mat('#f2b632', .7), .05); box(5.7, 3.25, 0, 1.3, .5, .42, LACK, .02); box(5.15, 3.25, .55, .34, .5, .1, mat('#fff8ea', .9), .04)          # Liege
box(5.75, 3.58, 1.25, .5, .03, .75, LACK, .01)                                              # Sehtafel mit Formen
for j in range(4):
    for k in range(j + 1):
        ball(5.75 + (k - j / 2) * .1, 3.56, 1.86 - j * .15, .034 - j * .004, '#2b2f55', (1, .15, 1), sub=2)
box(7.0, 2.3, 0, .36, .9, 1.3, mat('#7ab8cc', .5), .02)
for i, c in enumerate(('#e2503f', '#ffc23e', '#5fae5a', '#ff8fb0', '#3f9fd0')):
    cyl(6.95, 1.98 + i * .15, 1.3, .045, .16, mat(c, .4), bevel=.006)
for i, c in enumerate(('#e2503f', '#ffd23e', '#5fae5a')):                                     # Ballons an der Schranktuer
    ball(6.9, 1.5 + i * .13, 1.95 + (i % 2) * .16, .13, mat(c, .3), (1, 1, 1.2), sub=4); tube([(6.9, 1.5 + i * .13, 1.8 + (i % 2) * .16), (6.92, 1.63, 1.2)], .004, '#fff4dc')

# ---------- Decke, Licht ----------
for x in (-1.9, 1.9):
    cyl(x, .4, H - .1, .34, .1, mat('#fff4d8', emit=1.1), bevel=.02)
light_room(sun=(48, 0, -30), power=2.0, ambient=.56, fill=46, h=2.75, y=-.6, warm='#fff0d6')
area(FX, B - .1, 1.75, 1.3, 16, '#eaf4ff', rot=(90, 0, 180)); area(2.4, -1.0, 2.75, 1.6, 26, '#fff2dc')
area(5.6, 1.8, 2.8, 1.4, 70, '#fff4e0'); point(4.7, 1.9, 1.7, 9, '#fff0d0', .3)
for q in bpy.context.scene.objects:
    if q.type == 'LIGHT':
        q.visible_camera = False
camera((-3.1, -4.2, 2.0), (.5, 1.5, .85), 26)
render('e8_wartezimmer', 'a', {'du': (-.45, 1.7, 0), 'edda': (.45, 1.7, 0), 'bank': (0, 1.95, .44), 'aerztin': (3.0, 1.5, 0), 'tuer': (3.2, 1.9, 0), 'eddatuer': (2.35, 1.3, 0), 'spieltisch': (SX, SY, .456), 'uhr': (-.42, B - .06, 2.22)}, exposure=0.24)
