"""Folge 5: Sommergarten im Juli (nur Ansicht a, ein Zustand, Fahrten g*). Baut die Versteckecke (garten c) um: dicker Baum nach (2.25,1.75) geschoben,
Waescheleine Pfosten (-1.0,1.35) -> Baum z 1.85, Holzkohlegrill (-2.1,.1), Gartentisch (2.7,-.28), Liege (2.5,.52), Hauswand mit Terrassentuer y -5.5, Lattenzaun zum Nachbarn x 7.2.
Faltachse y -.7 (x -1.3..2.1) ist frei. Laken, Wuerstchen und Rauch sind Requisiten der Folge."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'garten.py')).read()
_kopf = _s[:_s.index('# ============ a: Geburtstagsfeier')]
_c = _s[_s.index("if WILL in (None, 'c'):"):]
_c = _c[:_c.index('    kam = camera((0, -5.6, 1.4)')]
for _a, _b in (
        ("if WILL in (None, 'c'):", "if True:"),
        ("rasen(-14, -8, 14, 18)", "rasen(-26, -18, 26, 18)"),
        ("bx, by, R = 2.35, .55, .46", "bx, by, R = 2.25, 1.75, .46"),
        ("gx, gy = .75, 1.55", "gx, gy = .62, 2.05"),
        ("vorn += busch(-2.35, -.35, .62, n=7, bl=('#ffffff', '#ffd0df'), h=1.05)", "vorn += busch(-4.3, -.9, .62, n=7, bl=('#ffffff', '#ffd0df'), h=1.05)"),
        ("busch(3.9, 2.2, .8,", "busch(4.7, 2.6, .8,"), ("busch(1.6, 3.4, .5,", "busch(3.6, 3.5, .5,"),
        ("steine([(-1.3, 1.75), (-1.0, 1.15), (-.55, .5), (-.15, -.2), (.2, -.95), (.5, -1.7)])", "steine([(-1.35, 1.9), (-1.75, 1.2), (.75, -2.3), (1.0, -3.0), (1.25, -3.65)])"),
        ("blumenwiese(-5, -2.4, 5, 3.6, 130, frei=((0, 0, 1.1), (-2.3, .5, .8), (1.4, .8, .5), (sx, sy, 1.4)))",
         "blumenwiese(-5.5, -4.8, 6.6, 3.8, 210, frei=((.4, -.7, 2.1), (-1.6, 0, 1.2), (2.5, .1, 1.5), (.6, 1.0, 1.2), (sx, sy, 1.4), (1.2, -3.2, 2.6), (.6, -4.4, 2.6)))"),
        ("ball(1.15, .9, .16, .16, mat('#ffffff', .5)); b = cyl(1.15, .9, .145", "ball(4.4, -2.4, .16, .16, mat('#ffffff', .5)); b = cyl(4.4, -2.4, .145")):
    assert _c.count(_a) == 1, (_c.count(_a), _a)
    _c = _c.replace(_a, _b)
exec(compile(_kopf + _c, 'garten.py', 'exec'), globals())
from e5_teile import zustand
zustand('g', 'g')
CREME, TUERK, ROT, GELB = '#fff2dc', '#3f8f88', '#e8503f', '#ffc23e'

halme(-5, -5.3, -1.5, -3.5, 700); halme(-1.5, -3.75, 5.2, -3.4, 260); halme(5, -5.3, 9.5, 4, 2400)

# ---------- Waescheleine ----------
pf = mat('#c98a4e', **HOLZ)
cyl(-1.0, 1.35, 0, .05, 2.02, pf, seg=20); box(-1.0, 1.35, 1.86, .07, .5, .07, pf, .015); cyl(-1.0, 1.35, 2.02, .06, .05, mat(ROT, .6), bevel=.015)
LA, LB = Vector((-1.0, 1.35, 1.85)), Vector((1.8, 1.62, 1.88))


def leine(t):
    p = LA.lerp(LB, t); p.z -= .1 * 4 * t * (1 - t); return p


tube([leine(i / 30) for i in range(31)], .008, mat('#fff6e6', .8))
tube([(bx + math.cos(a / 30 * 6.283) * .475 + .05, by + math.sin(a / 30 * 6.283) * .475, 1.88) for a in range(30)], .012, mat('#fff6e6', .8), True)
for i, t in enumerate((.1, .17, .3, .36, .5, .57, .7, .83, .9)):             # Klammern
    p = leine(t); box(p.x, p.y, p.z - .06, .022, .03, .09, mat((GELB, ROT, '#2f8fdc', '#37a86b')[i % 4], .6), .005, 5)
o = cyl(-.72, 1.72, .0, .19, .26, mat('#e2b36a', .9, noise=.2, noise_scale=20), r2=.24, bevel=.02)                                # Korb mit Klammern
for i in range(16):
    ball(-.72 + random.uniform(-.14, .14), 1.72 + random.uniform(-.14, .14), .25, .03, mat((GELB, ROT, '#2f8fdc', '#37a86b')[i % 4], .6), (1.6, .7, .7), sub=2)

# ---------- Holzkohlegrill ----------
GX, GY = -2.1, .1
kl = mat('#33384d', .35)
for k in range(3):
    a = k * 2.094 + .5; stab((GX + math.cos(a) * .17, GY + math.sin(a) * .17, .62), (GX + math.cos(a) * .33, GY + math.sin(a) * .33, 0), .018, mat('#c9d3dc', .25, .8))
cyl(GX, GY, .3, .24, .015, mat('#c9d3dc', .3, .7))
schale = ball(GX, GY, .84, .34, kl, (1, 1, .8)); kn = box(GX, GY, .84, 1, 1, .6, kl, 0)
md = schale.modifiers.new('b', 'BOOLEAN'); md.object, md.operation = kn, 'DIFFERENCE'; kn.hide_render = True; kn.visible_camera = False
cyl(GX, GY, .74, .3, .05, mat('#54586e', .95)); cyl(GX, GY, .82, .345, .03, mat('#c9d3dc', .25, .8), bevel=.01).scale = (1, 1, 1)
cyl(GX, GY, .822, .322, .029, mat('#3a3f55', .9))
for i in range(46):                             # Glut unter dem Rost
    a, q = random.random() * 6.28, .28 * math.sqrt(random.random())
    ball(GX + math.cos(a) * q, GY + math.sin(a) * q, .842, .035, mat('#ff7a2a', .9, emit=1.4) if i % 3 else mat('#8d8f9c', .95), (1, 1, .5), lumpy=.3, sub=2)
for i in range(13):
    x = -.3 + i * .05; L = 2 * math.sqrt(.33 ** 2 - x * x); tube([(GX + x, GY - L / 2, .873), (GX + x, GY + L / 2, .873)], .006, mat('#dfe5ea', .25, .7))
tube([(GX + math.cos(a / 30 * 6.283) * .33, GY + math.sin(a / 30 * 6.283) * .33, .873) for a in range(30)], .01, mat('#dfe5ea', .25, .7), True)
box(GX - .54, GY + .02, .78, .38, .36, .035, mat('#d99a5c', **HOLZ), .01); cyl(GX - .6, GY + .08, .815, .045, .16, mat(ROT, .4), r2=.038, bevel=.01); cyl(GX - .6, GY + .08, .975, .012, .06, mat(CREME)); cyl(GX - .47, GY + .1, .815, .04, .14, mat(GELB, .4), r2=.034, bevel=.01); cyl(GX - .47, GY + .1, .955, .012, .05, mat(CREME))
dk = ball(GX - .06, GY + .47, .98, .345, mat('#d9483b', .3), (1, .42, 1)); kn2 = box(GX - .06, GY + .1, .5, 1, .7, 1, kl, 0); dk.rotation_euler.x = math.radians(-14)      # Deckel lehnt hinten
md = dk.modifiers.new('b', 'BOOLEAN'); md.object, md.operation = kn2, 'DIFFERENCE'; kn2.hide_render = True; kn2.visible_camera = False
box(GX - .06, GY + .63, .93, .16, .05, .035, mat('#c98a4e', **HOLZ), .01)
box(-2.95, .35, 0, .36, .26, .44, mat('#e8d2a4', .9, noise=.12), .05); box(-2.95, .215, .1, .24, .012, .2, mat(ROT, .8), .004)                 # Kohlensack
for i in range(7):
    ball(-2.95 + random.uniform(-.1, .1), .35 + random.uniform(-.06, .06), .45, .05, '#3a3d52', lumpy=.4, sub=2)

# ---------- Gartentisch, Liege, Schlauch ----------
TX, TY = 2.7, -.28
tm = mat('#f7f1e2', .5)
cyl(TX, TY, .7, .45, .035, tm, bevel=.01); cyl(TX, TY, .735, .46, .008, mat('#a9d8ee', .9)); cyl(TX, TY, 0, .035, .7, tm); cyl(TX, TY, 0, .24, .05, tm, r2=.14, bevel=.012)
for i in range(18):
    a = i * .349; ball(TX + math.cos(a) * .455, TY + math.sin(a) * .455, .715, .03, mat(CREME if i % 2 else '#7fc0dc', .9), (1, 1, .9), sub=2)
cyl(TX - .1, TY + .14, .743, .09, .08, mat('#5fb0d8', .3), r2=.15, bevel=.008)
for i in range(16):
    ball(TX - .1 + random.uniform(-.1, .1), TY + .14 + random.uniform(-.1, .1), .84 + random.uniform(0, .03), .04, mat(random.choice(('#6fbf45', '#8fd45a', '#e8432f')), .7), lumpy=.35, sub=2)
o = cyl(TX + .2, TY + .05, .743, .065, .2, mat('#ffe27a', .1), r2=.075, bevel=.01, seg=24); tube([(TX + .27, TY + .05, .91), (TX + .34, TY + .05, .88), (TX + .33, TY + .05, .8), (TX + .265, TY + .05, .78)], .01, mat('#dff1ff', .1))
for x, y, c in ((-.28, -.12, ROT), (-.08, -.25, '#2f8fdc'), (.16, -.2, '#37a86b'), (.33, -.1, GELB)):
    cyl(TX + x, TY + y, .743, .034, .1, mat(c, .4), r2=.042, bevel=.005, seg=20)
gartenstuhl(3.5, -.2, '#2f8fdc', -80); gartenstuhl(3.15, .95, '#ffc23e', -30) if 0 else None
LX, LY = 2.5, .52
wm = mat(CREME, .5)
for y in (-.27, .27):
    box(LX, LY + y, .25, 1.62, .045, .06, wm, .015)
    for x in (-.7, .62):
        box(LX + x, LY + y, 0, .05, .045, .27, wm, .01)
for i in range(9):
    box(LX - .74 + i * .165, LY, .3, .155, .54, .06, mat((TUERK, CREME)[i % 2] if 0 else ('#4fb0b8', '#fff2dc')[i % 2], .95), .025)
o = box(0, 0, 0, .34, .5, .1, mat(GELB, .95), .045); o.location = (LX + .72, LY, .41); o.rotation_euler = (0, -.25, 0)
for r in (.3, .25, .2, .27, .22):               # Schlauch, ordentlich
    tube([(-3.35 + math.cos(i / 36 * 6.283) * r, -1.75 + math.sin(i / 36 * 6.283) * r, .03 + (.3 - r) * .7) for i in range(36)], .022, mat('#37a86b', .5), True)
tube([(-3.05, -1.75, .03), (-3.02, -1.45, .03), (-3.1, -1.2, .03)], .022, mat('#37a86b', .5)); cyl(-3.1, -1.2, .008, .03, .05, mat(GELB, .4), seg=16)

# ---------- Haus und Terrasse (Gegenrichtung) ----------
HY = -5.5
haus = set(bpy.data.objects)
WAND = mat('#f7dca4', .85, noise=.06, noise_scale=2)
box(.6, HY - .15, 0, 10.2, .3, 5.4, WAND, .02); box(.6, HY - .13, 0, 10.26, .34, .42, mat('#a86a50', .9, noise=.2, noise_scale=8), .02)
box(.6, HY + .06, 2.72, 10.24, .1, .13, CREME, .015)
o = box(0, 0, 0, 11.0, 1.1, .16, mat('#c65a3a', .8, noise=.25, noise_scale=9, bump=.4), .03); o.location = (.6, HY + .05, 5.5); o.rotation_euler.x = math.radians(-30)
tube([(-4.8, HY + .55, 5.28), (6.0, HY + .55, 5.28)], .07, mat('#8a5a48', .5)); tube([(5.55, HY + .5, 5.25), (5.55, HY + .08, 5.0), (5.55, HY + .08, .1)], .045, mat('#8a5a48', .5))
for i in range(12):
    box(5.7 - (.17 if i % 2 else .12), HY + .02, .44 + i * .42, .34 if i % 2 else .24, .07, .36, mat('#e8bd84', .9, noise=.08), .02)
RB = mat('#fffaf0', .5)


def fen(x, z, w, h, laden=True, kasten=True):
    box(x, HY + .01, z, w, .04, h, mat('#a9d8ee', .1, emit=.12), 0)
    for s in (-1, 1):
        box(x + s * w / 2, HY + .04, z - .04, .1, .12, h + .08, RB, .018)
        prism([(s * w * .48, 0), (s * w * .48, h), (s * w * .12, h), (s * w * .3, h * .55), (s * w * .36, 0)][::s], .012, mat(CREME, .9), (x, HY + .036, z))
        if laden:
            box(x + s * (w / 2 + .27), HY + .04, z - .05, .38, .06, h + .1, mat(TUERK, .7), .02)
            for k in range(8):
                box(x + s * (w / 2 + .27), HY + .078, z + .04 + k * (h - .06) / 8, .28, .03, .06, mat('#58aaa2', .7), .01)
    for zz in (z - .06, z + h - .04, z + h * .62):
        box(x, HY + .04, zz, w + .08, .11 if zz != z + h * .62 else .07, .09 if zz != z + h * .62 else .045, RB, .015)
    box(x, HY + .04, z, .05, .07, h, RB, .01); box(x, HY + .1, z - .12, w + .26, .26, .07, RB, .015)
    if kasten:
        box(x, HY + .16, z - .05, w * .95, .2, .17, mat('#b5703a', **HOLZ), .012)
        ms = [bluetenmesh(c, r=.055) for c in ('#ff5f7f', '#ffffff', '#ff9a3e')]
        for i in range(int(w * 26)):
            q = x + random.uniform(-w * .46, w * .46); ball(q, HY + .17, z + .13, .06, mat('#5fae42', .9), lumpy=.3, sub=2)
            _instanz(ms[i % 3], q, HY + .24 + random.uniform(-.05, .05), z + .19 + random.uniform(-.06, .07), 1, 0, -1.0)


fen(-1.9, .95, 1.2, 1.25); fen(4.25, .95, 1.1, 1.25)
for x in (-2.6, -.2, 2.2, 4.4):
    fen(x, 3.35, .95, 1.15, kasten=x in (-.2, 4.4))
DX = 1.75                                       # Terrassentuer: zwei Fluegel
box(DX, HY + .0, .06, 1.7, .05, 2.16, mat('#b9e0ee', .08, emit=.12), 0)
for x, w in ((-.87, .12), (0, .13), (.87, .12)):
    box(DX + x, HY + .04, .04, w, .12, 2.24, RB, .02)
for z, h in ((.04, .3), (2.18, .13), (1.2, .06)):
    box(DX, HY + .04, z, 1.8, .11, h, RB, .018)
for s in (-1, 1):
    box(DX + s * .1, HY + .12, 1.05, .03, .06, .15, mat('#e2ab3c', .3, .7), .008)
    prism([(s * .8, 0), (s * .8, 1.9), (s * .2, 1.9), (s * .5, 1.0), (s * .62, 0)][::s], .012, mat('#ffd98a', .9), (DX, HY + .03, .3))
for k in range(9):                              # Markise, eingerollt gestreift
    box(DX - 1.12 + k * .28, HY + .28, 2.42, .275, .5, .09, mat((ROT, CREME)[k % 2], .9), .02)
box(DX - 1.35, HY + .1, 1.85, .14, .16, .24, mat('#fff0c0', .4, emit=.3), .03); cyl(DX - 1.35, HY + .1, 2.09, .11, .08, '#2f3550', r2=.02)
rk = [ball(3.02 + math.sin(i * 1.3) * .2, HY + .12, .3 + i * .22, .24, mat('#5aa83e', .9, noise=.3, noise_scale=5), lumpy=.3, sub=3) for i in range(12)]              # Kletterrose
for i in range(60):
    k = random.choice(rk); a = random.random() * 6.28; _instanz(bluetenmesh(('#ff7fab', '#ffd0df', '#f2527d')[i % 3], r=.055), k.location.x + math.cos(a) * .17, HY + .33, k.location.z + math.sin(a) * .17, 1, 0, -1.3)
TE = [mat(c, .9, noise=.12) for c in ('#dcc3a0', '#d0b48e', '#e4cfae')]
for i in range(11):
    for j in range(4):
        box(-1.3 + i * .58 + (j % 2) * .1, HY + .28 + j * .5, -.05, .56, .48, .075, TE[(i * 2 + j) % 3], .015)
for x, c, bl_ in ((.35, '#e07a3f', ('#ff5f7f', '#ffffff')), (4.95, '#2f8fdc', ('#ffd23e', '#ff9a3e')), (-3.4, '#e07a3f', ('#b98cf0', '#ffffff'))):                          # Kuebel an der Wand
    cyl(x, HY + .36, .02, .2, .36, mat(c, .7), r2=.26, bevel=.02)
    with_ = busch(x, HY + .36, .3, n=5, bl=bl_)
    for o in with_:
        o.location.z += .42
bench(5.0 if 0 else -2.0, HY + .55, 180, '#b5703a', '#3b3f55', 1.5)
for o in bpy.data.objects:
    if o not in haus:
        o.visible_shadow = False
# ---------- Nachbar rechts, Hecken aussen ----------
ZM = mat(CREME, .7, noise=.05)
n = 58
for i in range(n + 1):
    prism([(-.058, 0), (.058, 0), (.058, .91), (0, 1.0), (-.058, .91)], .03, ZM, (7.2, -5.6 + 9.9 * i / n, .03), (0, 0, 90), bevel=.008)
for z in (.24, .7):
    box(7.235, -.65, z, .035, 9.9, .09, ZM, .01)
hedge(-8.3, -8, -8.3, 4.2, 1.4, .8, '#4a9a3a'); hedge(6.0, -8.2, 24, -8.6, 1.5, .8, '#4a9a3a'); hedge(8.4, 4.8, 24, 4.8, 1.4, .8, '#4f9f3a')
baum(11.5, -6.6, 4.8, 1.4, blatt=420); baum(15.5, 2.8, 5.2, 1.5, c='#4f9e35', blatt=240); baum(-11.6, -2.5, 5.2, 1.5, blatt=420); baum(-11.2, 3.2, 4.8, 1.4, c='#4f9e35', blatt=420)
house(18.5, -3.2, 7, 5, 4.4, wall='#f2b98a', roof='#b9503a', rot=-90, cols=3, shutters='#5f7fb0')
house(-17, .5, 6.5, 5, 4.4, wall='#a9cfc0', roof='#cf5f3c', rot=90, cols=3, door=False)
busch(9.6, -5.4, .8, bl=('#ff7fab', '#ffd0df')); busch(12.8, -1.2, .6, bl=('#ffffff', '#ffd23e'))
blumenwiese(7.6, -5, 15, 4, 70)

camera((2.9, -4.9, 1.7), (-.3, .5, 1.15), 28)
render('e5_garten', 'a', {
    'grill': (-1.6, 0, 0), 'rost': (GX, GY, .88), 'becker': (-.35, -.15, 0), 'falt_papa': (-1.2, -.7, 0), 'falt_du': (2.0, -.7, 0), 'falt_mitte': (.4, -.7, 0), 'leine': (.4, 1.1, 0),
    'leine_l': tuple(LA), 'leine_r': tuple(LB), 'mama': (2.4, .5, 0), 'liege': (LX, LY, .36), 'huhn': (1.35, .3, 0), 'tisch': (TX, TY, .745), 'nachbarn': (8.2, -2.6, 0), 'schuppen': (sx, 1.85, 0)}, exposure=.28)
