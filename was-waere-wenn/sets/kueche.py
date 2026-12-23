"""Familienkueche. Ansichten: a = Totale, b = am Herd, c = Sonntagskaffee mit offener Tuer, d = Boden vor der Tuer (Schuhe)."""
from bl import *

reset(11)


# ---------- kleine Helfer ----------
class cap:
    """Merkt sich alle im Block gebauten Objekte."""
    def __enter__(self):
        self.a = set(bpy.data.objects)
        self.o = []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def group(fn, x, y, z=0, rot=0, s=1.0):
    """Baut fn() um den Ursprung und stellt alles gedreht an (x,y,z)."""
    with cap() as c:
        fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler, e.scale = (x, y, z), (0, 0, math.radians(rot)), (s, s, s)
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o


def vis(objs, on):
    for o in objs:
        o.hide_render = not on


def noshadow(o):
    o.visible_shadow = False
    o.visible_diffuse = False
    return o


def woodv(c, rough=.62):
    """Holz mit senkrechter Maserung."""
    m = mat(c, rough + .001, wood=True)
    for n in m.node_tree.nodes:
        if n.type == 'MAPPING':
            n.inputs['Scale'].default_value = (9, 9, 1)
    return m


def wall(x0, x1, y, h, m, holes, t=.2):
    """Rueckwand mit Loechern (x0,x1,z0,z1), Vorderflaeche bei y."""
    cx = x0
    for a, b, z0, z1 in sorted(holes):
        box((cx + a) / 2, y + t / 2, 0, a - cx, t, h, m, 0)
        if z0 > 0:
            box((a + b) / 2, y + t / 2, 0, b - a, t, z0, m, 0)
        box((a + b) / 2, y + t / 2, z1, b - a, t, h - z1, m, 0)
        cx = b
    box((cx + x1) / 2, y + t / 2, 0, x1 - cx, t, h, m, 0)


def tilefloor(x0, x1, y0, y1, s, c1, c2):
    box((x0 + x1) / 2, (y0 + y1) / 2, -.12, x1 - x0, y1 - y0, .1, '#a9764f', 0)
    ma = [mat(c1, .38, noise=.10, noise_scale=3), mat(c2, .38, noise=.12, noise_scale=3)]
    for i in range(int((x1 - x0) / s)):
        for j in range(int((y1 - y0) / s)):
            box(x0 + (i + .5) * s, y0 + (j + .5) * s, -.03, s - .014, s - .014, .03, ma[(i + j) % 2], .008, seg=2)


def tiles(x0, x1, y, z0, z1, c, skip=(), w=.2, h=.1):
    """Kacheln im Verband auf der Rueckwand; einzelne bunt."""
    n = int(round((z1 - z0) / h))
    a0, a1, a2 = skip[0][:3]
    for a, b, za, zz in ((x0, a0 + .05, a2 + .05, z1), (a1 - .05, x1, a2 + .05, z1), (x0, x1, z0, a2 + .05)):
        box((a + b) / 2, y - .004, za, b - a, .008, zz - za, '#d9c9a6', 0)
    for j in range(n):
        x = x0 - (w / 2 if j % 2 else 0)
        while x < x1 - .01:
            a, b = max(x, x0), min(x + w, x1)
            cx, cz = (a + b) / 2, z0 + j * h
            if b - a > .03 and not any(p[0] < cx < p[1] and p[2] < cz + h / 2 < p[3] for p in skip):
                col = random.choice([c] * 9 + ['#ffe3a0', '#f6c86a', '#bfe0c8'])
                box(cx, y - .012, cz + .004, b - a - .008, .022, h - .008, mat(col, .28), .006, seg=2)
            x += w


GREEN, GREEN2, OAK = '#4c9a78', '#5fae8a', '#c98748'
BRASS = mat('#e2ab3c', .3, .7)


def cabdoor(x, y, z, w, h, c=GREEN2, knob=1):
    box(x, y, z, w - .02, .03, h, mat(c, .5), .012)
    box(x, y - .017, z + .05, w - .13, .012, h - .1, mat(GREEN, .5), .006)
    if knob:
        ball(x + knob * (w / 2 - .06), y - .045, z + (h - .1 if z < .5 else .1), .02, BRASS, sub=3)


def base(x0, x1, n, drawers=False):
    """Unterschraenke mit Holzplatte, Front bei y=1.92"""
    w = (x1 - x0) / n
    box((x0 + x1) / 2, 2.22, .09, x1 - x0, .56, .78, mat(GREEN, .55), .01)
    box((x0 + x1) / 2, 2.26, 0, x1 - x0, .5, .1, '#37584c', 0)
    for i in range(n):
        cx = x0 + (i + .5) * w
        if drawers and i == drawers - 1:
            for k in range(3):
                box(cx, 1.93, .12 + k * .25, w - .02, .03, .23, mat(GREEN2, .5), .012)
                box(cx, 1.9, .24 + k * .25, w * .4, .03, .02, BRASS, .008)
        else:
            cabdoor(cx, 1.93, .12, w, .73, knob=1 if i % 2 == 0 else -1)


def top(x0, x1):
    box((x0 + x1) / 2, 2.19, .87, x1 - x0, .64, .05, mat(OAK, .5, wood=True), .012)


def jar(x, y, z, c, lid='#c98748', h=.17, r=.055):
    cyl(x, y, z, r, h, mat(c, .4), bevel=.01)
    cyl(x, y, z + h, r * 1.05, .03, mat(lid, wood=True), bevel=.006)


def pot(x, y, z, c, leaf, r=.065, tall=.16):
    cyl(x, y, z, r * .75, .11, mat(c, .7), r2=r, bevel=.006)
    cyl(x, y, z + .09, r * 1.12, .03, mat(c, .7), bevel=.006)
    lm = mat(leaf, .8, noise=.3, noise_scale=12)
    for i in range(13):
        a, q = random.random() * 6.28, random.uniform(0, r * 1.1)
        ball(x + math.cos(a) * q, y + math.sin(a) * q, z + .13 + random.random() * tall, random.uniform(.026, .042), lm, sub=2, lumpy=.2)


def apple(x, y, z, c, r=.04):
    ball(x, y, z + r * .95, r, mat(c, .35), scale=(1, 1, .92), sub=3)
    cyl(x, y, z + r * 1.75, .004, .025, '#5a3a22', seg=6)


def chair(c='#d98b45'):
    m, mv = mat(c, .6, wood=True), woodv(c)
    box(0, 0, .43, .42, .42, .045, m, .02)
    box(0, 0, .472, .36, .36, .03, mat('#e8604c', .95), .014)
    for sx in (-1, 1):
        box(sx * .175, -.17, 0, .045, .045, .44, mv, .01)
        box(sx * .175, .18, 0, .045, .045, .92, mv, .01)
        box(sx * .06, .185, .5, .04, .025, .36, mv, .008)
    box(0, .18, .82, .42, .045, .1, m, .02)
    box(0, .18, .58, .36, .03, .05, m, .01)


def drawing(x, y, z, s, bg, kind):
    """Kinderzeichnung/Zettel an einer Flaeche (zeigt nach -y)."""
    box(x, y, z, .17 * s, .006, .22 * s, bg, 0, 0)
    if kind == 0:
        box(x, y - .005, z + .04 * s, .08 * s, .005, .07 * s, '#f0913c', 0)
        prism([(-.055 * s, 0), (.055 * s, 0), (0, .05 * s)], .006, '#d8432f', (x, y - .005, z + .11 * s))
        ball(x + .055 * s, y - .005, z + .19 * s, .016 * s, '#ffc21f', (1, .2, 1), sub=2)
    elif kind == 1:
        for i, c in enumerate(('#e8553c', '#3f7fd1', '#4da85c')):
            cyl(x + (i - 1) * .045 * s, y - .005, z + .03 * s, .004 * s, .07 * s, '#4d9a3a', seg=6)
            ball(x + (i - 1) * .045 * s, y - .006, z + (.11 + .02 * (i % 2)) * s, .02 * s, c, (1, .2, 1), sub=2)
    else:
        ball(x, y - .005, z + .12 * s, .045 * s, '#ff8fb0', (1, .1, 1), sub=2)
    ball(x, y - .008, z + .215 * s, .014, mat('#e8553c', .4), (1, .5, 1), sub=2)


# ---------- Raum ----------
H, YB = 2.85, 2.5
WALL = mat('#f4cd84', noise=.05, noise_scale=1.5)
DX, DW, DH = 1.9, .98, 2.1                      # Tuer
WX, WW, WZ, WH = .1, 1.36, 1.14, 1.1            # Fenster
wall(-3.7, 3.7, YB, H, WALL, [(WX - WW / 2, WX + WW / 2, WZ, WZ + WH), (DX - DW / 2, DX + DW / 2, 0, DH)])
for s in (-1, 1):
    noshadow(box(s * 3.6, -.6, 0, .2, 6.4, H, WALL, 0))
    box(s * 3.485, -.6, 0, .03, 6.2, .13, '#fff3dc', .01)
noshadow(box(0, -.6, H, 7.4, 6.6, .1, mat('#fbe6bd'), 0))
box(0, YB - .03, H - .1, 7, .07, .1, '#fff3dc', .015)
tilefloor(-3.6, 3.6, -3.42, 2.52, .36, '#f6dcae', '#dd8a5c')
box(1.24, YB - .012, 0, .2, .024, .13, '#fff3dc', .01)
box(2.98, YB - .012, 0, 1.04, .024, .13, '#fff3dc', .01)

# Draussen vor dem Fenster
o = box(WX - 1.2, 7.4, -1, 14, .1, 8, mat('#7fc9ff', 1, emit=.75), 0)
for i in range(7):
    ball(WX - 2.7 + i * .5, 4.6 + random.random() * .5, .9 + random.random() * .3, .75, mat('#66b545', .9, noise=.35, noise_scale=3, emit=.25), lumpy=.25, sub=3)
for i in range(4):
    noshadow(ball(WX - 1.0 + i * .3, 6.8, 2.45 + (i % 2) * .1, .24, mat('#ffffff', 1, emit=.6), sub=3))

# Kacheln
tiles(-2.78, 1.12, YB, .92, 1.72, '#f7efdc', skip=[(WX - WW / 2 - .04, WX + WW / 2 + .04, WZ - .08, 3)])
box(-1.85, YB - .02, 1.72, 1.86, .04, .035, '#e8a85c', .01)

# Fensterrahmen, Bank, Vorhaenge
F = mat('#fff6e4', .5)
for sx in (-1, 1):
    box(WX + sx * (WW / 2 + .03), YB, WZ - .02, .15, .16, WH + .06, F, .015)
    box(WX + sx * WW / 4, YB + .1, WZ + WH * .56, WW / 2, .04, .035, F, .008)
box(WX, YB + .1, WZ, .06, .05, WH, F, .01)
for zz in (WZ - .03, WZ + WH - .03):
    box(WX, YB + .004, zz, WW + .07, .15, .08, F, .015)
box(WX, YB - .08, WZ - .06, WW + .2, .28, .05, F, .015)
tube([(WX - .88, YB - .1, 2.36), (WX + .88, YB - .1, 2.36)], .016, BRASS)
for sx in (-1, 1):
    ball(WX + sx * .9, YB - .1, 2.36, .03, BRASS, sub=2)
for i in range(17):                             # Schabracke
    cx = WX - .8 + i * .1
    cyl(cx, YB - .1, 2.08 + .05 * math.cos(i * .8) ** 2, .056, .3, mat('#f0604d' if i % 2 else '#ffe9c4', .95), r2=.045)
for sx in (-1, 1):
    for i in range(3):
        cyl(WX + sx * (.8 - i * .07), YB - .1, 1.2, .045, 1.05, mat('#f0604d' if i % 2 else '#ffe9c4', .95), r2=.04)
for i, (c, l) in enumerate((('#e07a3f', '#4fae45'), ('#3f8fc9', '#7cc04a'), ('#ffc24a', '#3f9550'), ('#e07a3f', '#8ecb5a'))):
    pot(WX - .46 + i * .31, YB - .07, WZ - .01, c, l, tall=.12 + .06 * (i % 2))

# ---------- Kuechenzeile ----------
HX = -1.62                                      # Herd
base(-2.72, HX - .37, 1)
base(HX + .37, -.32, 2, drawers=1)
base(.52, 1.12, 1)
top(-2.74, HX - .37)
top(HX + .37, -.3)
top(.5, 1.14)
box(WX, 2.46, .87, .84, .1, .05, mat(OAK, .5, wood=True), .01)
# Spuele
base(-.32, .52, 2)
CER = mat('#fdf4e2', .22)
box(WX, 1.93, .66, .84, .06, .27, CER, .025)
box(WX, 2.37, .72, .84, .06, .205, CER, .015)
for sx in (-1, 1):
    box(WX + sx * .39, 2.15, .72, .06, .46, .205, CER, .015)
box(WX, 2.15, .7, .8, .42, .03, mat('#d8cfbe', .3), 0)
CH = mat('#c9d3dc', .18, .85)
cyl(WX, 2.4, .92, .035, .04, CH, bevel=.008)
pts = [(WX, 2.4, .94), (WX, 2.4, 1.16)]
for k in range(1, 10):
    a = math.pi * k / 9
    pts.append((WX, 2.4 - .1 * (1 - math.cos(a)), 1.16 + .1 * math.sin(a)))
pts.append((WX, 2.2, 1.12))
tube(pts, .018, CH)
cyl(WX, 2.2, 1.085, .024, .045, CH, bevel=.005)
HAHN = (WX, 2.2, 1.08)
for sx, c in ((-1, '#e8553c'), (1, '#3f7fd1')):
    cyl(WX + sx * .11, 2.4, .92, .018, .07, CH)
    box(WX + sx * .11, 2.4, .985, .09, .025, .022, CH, .008)
    ball(WX + sx * .11, 2.4, 1.015, .014, mat(c, .4), sub=2)
# Spueli, Schwamm, Abtropfgestell
cyl(.6, 2.36, .92, .032, .15, mat('#ffb21f', .3), bevel=.01); cyl(.6, 2.36, 1.07, .012, .05, '#e8553c')
box(.62, 2.12, .92, .11, .07, .035, mat('#ffd23e', .95), .012, 15); box(.62, 2.12, .952, .11, .07, .014, mat('#4da85c', .95), .005, 15)
for i in range(4):
    cyl(.8 + i * .055, 2.28, .94, .11, .014, mat(('#f0604d', '#fff1d2', '#5fb0d8', '#ffc24a')[i], .3), rot=(0, 80, 0), bevel=.004)
box(.88, 2.28, .92, .3, .24, .02, mat('#9c6236', wood=True), .008)
# Geschirrtuch an der Front
box(.82, 1.895, .5, .24, .02, .32, mat('#ffe1a6', .95), .008)
for k in range(3):
    box(.82, 1.888, .55 + k * .09, .24, .02, .03, mat('#f0604d', .95), .004)

# Herd
EN = mat('#fbe7c3', .35)
box(HX, 2.21, .04, .72, .58, .83, EN, .02)
box(HX, 2.2, .87, .73, .62, .03, mat('#fff3dc', .3), .012)
box(HX, 2.18, .895, .66, .54, .014, mat('#2b3045', .16), .006)
for dx, dy, r in ((-.16, -.12, .098), (.16, -.12, .085), (-.16, .13, .08), (.16, .13, .098)):
    cyl(HX + dx, 2.18 + dy, .905, r, .012, mat('#59617d', .5), bevel=.003)
    cyl(HX + dx, 2.18 + dy, .908, r * .78, .012, mat('#2f3550', .5))
    cyl(HX + dx, 2.18 + dy, .911, r * .55, .012, mat('#7a86a8', .5))
    cyl(HX + dx, 2.18 + dy, .914, r * .3, .012, mat('#2f3550', .5))
box(HX, 1.91, .74, .7, .03, .12, mat('#f0604d', .4), .012)
for i in range(5):
    cyl(HX - .26 + i * .13, 1.88, .775, .026, .035, mat('#fff3dc', .35), rot=(90, 0, 0), bevel=.006)
box(HX, 1.91, .2, .66, .03, .5, EN, .015)
box(HX, 1.895, .28, .48, .02, .27, mat('#2f3550', .15), .012)
box(HX, 1.89, .33, .42, .02, .15, mat('#ff9a3c', .5, emit=.55), .01)
tube([(HX - .26, 1.86, .64), (HX + .26, 1.86, .64)], .014, BRASS)
box(HX + .12, 1.848, .42, .18, .016, .24, mat('#5fb0d8', .95), .006)
box(HX + .12, 1.843, .47, .18, .016, .03, mat('#fff3dc', .95), .003)
box(HX, 1.9, .06, .66, .03, .12, EN, .012)
# Haube
prism([(-.4, 0), (.4, 0), (.4, .1), (.2, .52), (-.2, .52), (-.4, .1)], .5, mat('#f0604d', .4), (HX, 2.24, 1.72), bevel=.012)
box(HX, 2.24, 1.7, .86, .56, .06, mat('#c98748', wood=True), .012)
box(HX, 2.3, 2.2, .36, .36, .65, mat('#e4553f', .4), .012)
# Loeffel und Topflappen an der Stange unter der Haube
tube([(HX - .33, YB - .05, 1.56), (HX + .33, YB - .05, 1.56)], .01, BRASS)
for i in range(4):
    x = HX - .25 + i * .13
    if i < 3:
        cyl(x, YB - .06, 1.3, .009, .25, woodv('#b5703a'))
        ball(x, YB - .06, 1.29, .034, mat('#b5703a', wood=True), (1, .3, 1.25), sub=3)
    else:
        box(x + .06, YB - .06, 1.38, .15, .02, .15, mat('#ffc24a', .95), .01)
        ball(x + .06, YB - .075, 1.455, .035, mat('#f0604d', .95), (1, .15, 1), sub=2)

# Oberschraenke / Regale
for x0, w, n in ((-2.72, .68, 1), (-1.16, .42, 1)):
    box(x0 + w / 2, 2.32, 1.76, w, .34, .78, mat(GREEN, .55), .01)
    cabdoor(x0 + w / 2, 2.14, 1.78, w, .74, knob=1 if x0 < -2 else -1)
    box(x0 + w / 2, 2.3, 2.54, w + .05, .42, .05, mat(OAK, wood=True), .012)
for i, c in enumerate(('#ffc24a', '#f0604d', '#5fb0d8')):
    cyl(-2.55 + i * .19, 2.28, 2.59, .08 - i * .008, .12, mat(c, .4), r2=.09 - i * .008, bevel=.01)
box(1.03, 2.38, 1.84, .4, .2, .035, mat(OAK, wood=True), .01)
for i, c in enumerate(('#5fb0d8', '#ffc24a', '#f0604d')):
    cyl(.91 + i * .115, 2.38, 1.875, .04, .085, mat(c, .4), r2=.046, bevel=.006)
box(1.03, 2.38, 2.14, .4, .2, .035, mat(OAK, wood=True), .01)
pot(1.0, 2.38, 2.175, '#fff3dc', '#5cb04a', tall=.1)
# Arbeitsplatte: Glaeser, Brett, Messerblock, Toaster
for i, (c, h) in enumerate((('#ffb03a', .2), ('#e8d2a4', .17), ('#d8432f', .14))):
    jar(-2.62 + i * .125, 2.38, .92, c, h=h)
box(-2.2, 2.42, .92, .2, .03, .34, woodv('#d99a56'), .012)
apple(-2.35, 2.12, .92, '#e8432f'); apple(-2.24, 2.09, .92, '#8ccb3e'); apple(-2.29, 2.2, .92, '#ffc21f')
box(-.92, 2.3, .92, .32, .18, .2, mat('#5fb0d8', .3), .04)
for dy in (-.035, .035):
    box(-.92, 2.3 + dy, 1.1, .22, .022, .06, mat('#d99a56', .9), .01)
box(-.72, 2.3, 1.02, .02, .05, .025, '#2f3550', .006)
cyl(-.52, 2.33, .92, .06, .17, mat('#ffc24a', .4), r2=.066, bevel=.008)
for i, (c, dx) in enumerate((('#b5703a', -.025), ('#d99a56', .02), ('#e8553c', 0), ('#b5703a', .035))):
    cyl(-.52 + dx, 2.33 + (i % 2) * .02, 1.0, .008, .22, mat(c, .6), rot=(0, dx * 300, 0), seg=8)
    ball(-.52 + dx * 1.7, 2.33 + (i % 2) * .02, 1.22, .026, mat(c, .6), (1, .4, 1.3), sub=2)

# Kuehlschrank links mit Zetteln
FR = mat('#ffc24a', .32)
box(-3.12, 2.13, .06, .7, .66, 1.86, FR, .07, seg=5)
box(-3.12, 1.8, .12, .66, .04, 1.08, FR, .03)
box(-3.12, 1.8, 1.25, .66, .04, .6, FR, .03)
for z, h in ((.8, .32), (1.32, .22)):
    box(-2.85, 1.75, z, .03, .04, h, CH, .012)
drawing(-3.2, 1.775, 1.46, 1.1, '#fff6e4', 0)
drawing(-3.25, 1.775, .78, 1.1, '#d9f0ff', 1)
drawing(-3.02, 1.775, .62, .9, '#fff6e4', 2)
for i, (ch, c) in enumerate(zip('KIND', ('#e8432f', '#3f7fd1', '#3f9550', '#f0604d'))):
    text(ch, -3.3 + i * .1, 1.775, 1.36 + (i % 2) * .025, .1, mat(c, .4), extrude=.008)
box(-3.12, 2.15, 1.92, .5, .4, .22, mat('#c98a4b', .9, noise=.2, noise_scale=30), .03)
for i in range(4):                              # Brote
    o = ball(-3.28 + i * .11, 2.12, 2.17, .1, mat('#dd9440' if i % 2 else '#c97a35', .7, noise=.15), (.55, 1.1, .75), sub=3); o.rotation_euler = (math.radians(35), 0, math.radians(-12 + i * 8))

# ---------- Tuer + heller Flur dahinter ----------
with cap() as FLUR:
    FL = mat('#ffe7b0', noise=.04)
    for i in range(14):
        box(1.1 + i * .3, 4.0, -.13, .292, 2.7, .1, mat(random.choice(('#d99a5c', '#cf8f52', '#c98748')), .5, wood=True), .004)
    box(DX, YB + .1, -.05, DW, .22, .055, mat('#a8683a', wood=True), .01)
    box(DX + 1.1, 4.95, 0, 4.2, .1, H, FL, 0)
    box(.95, 3.85, 0, .1, 2.3, H, FL, 0)
    box(DX + 1.1, 4.88, 0, 4.2, .03, 1.0, mat('#3f8fb0', noise=.05), 0)
    box(DX + 1.1, 4.86, 1.0, 4.2, .05, .05, '#fff6e4', .01)
    box(DX + 1.1, 4.86, 0, 4.2, .05, .12, '#fff6e4', .01)
    noshadow(box(DX + 1.1, 3.8, H, 4.2, 2.4, .1, '#fff0cf', 0))
    picture(DX - .08, 4.88, 1.42, .52, .44, '#8fd0ff', '#ffe28a', frame='#c98748')
    box(DX + .32, 4.7, 0, .34, .3, .72, mat('#fbe3c0', .6), .02)
    box(DX + .32, 4.68, .72, .4, .36, .04, mat(OAK, wood=True), .01)
    cyl(DX + .32, 4.68, .76, .05, .16, mat('#5fb0d8', .3), r2=.035, bevel=.01)
    for i in range(7):
        a = i * .9
        ball(DX + .32 + .08 * math.cos(a), 4.68 + .05 * math.sin(a), 1.02 + .05 * (i % 3), .04, mat(('#ff7f9d', '#ffd23e', '#f0604d')[i % 3], .8), sub=2)
        tube([(DX + .32, 4.68, .9), (DX + .32 + .08 * math.cos(a), 4.68 + .05 * math.sin(a), 1.0 + .05 * (i % 3))], .006, '#4d9a3a')
    cyl(DX, 4.0, .0, 1, .015, mat('#d9573f', 1, noise=.1), seg=48).scale = (.42, .85, 1)
    box(DX + 1.1, 3.9, -.2, 4.4, 2.6, .08, '#7a4a28', 0)
with cap() as GARTEN2:                          # nur fuer Ansicht b (schraeger Blick aus dem Fenster)
    for i in range(6):
        ball(1.1 + i * .55, 4.9, .9 + random.random() * .3, .75, mat('#66b545', .9, noise=.35, noise_scale=3, emit=.25), lumpy=.25, sub=3)
# Rahmen
for sx in (-1, 1):
    box(DX + sx * (DW / 2 + .04), YB - .01, 0, .12, .06, DH + .1, F, .015)
    box(DX + sx * (DW / 2 - .01), YB + .1, 0, .03, .22, DH, F, .005)
box(DX, YB - .012, DH + .02, DW + .24, .08, .12, F, .015)
box(DX, YB + .1, DH - .02, DW, .22, .03, F, .005)


def leaf():
    """Tuerblatt, Band bei x=0, Blatt nach +x, Schauseite -y"""
    DC, D2 = mat('#3d97b8', .5), mat('#57b4d2', .5)
    box(.47, 0, .01, .94, .045, DH - .04, DC, .012)
    for z, h in ((.14, .72), (1.0, .9)):
        for dx in (.27, .68):
            box(dx, -.026, z, .32, .02, h, D2, .012)
    box(.87, -.03, .95, .05, .015, .2, BRASS, .006)
    cyl(.87, -.06, 1.05, .013, .06, BRASS, rot=(90, 0, 0))
    box(.82, -.085, 1.04, .13, .02, .024, BRASS, .008)


group(leaf, DX + DW / 2 + .01, YB - .05, 0, -52)

# Wand rechts, Uhr ueber der Tuer? -> rechts daneben
def uhr():
    cyl(0, 0, -.02, .17, .04, mat('#f0604d', .4), rot=(90, 0, 0), bevel=.01)
    cyl(0, -.012, -.02, .14, .04, mat('#fff6e4', .5), rot=(90, 0, 0))
    for i in range(12):
        a = i * math.pi / 6
        ball(.115 * math.sin(a), -.034, .115 * math.cos(a), .009, '#2f3550', sub=1)
    box(-.02, -.036, -.005, .075, .008, .014, '#2f3550', 0)
    box(0, -.04, -.01, .011, .008, .1, '#2f3550', 0)


group(uhr, 1.27, YB - .03, 2.42, 0, .85)
picture(2.98, YB, 1.55, .46, .56, '#8fd0ff', '#ffe28a')
plant(3.2, 2.15, 1.0, pot='#3f8fc9')
# rechte Wand: Hakenleiste mit Schuerze
box(3.475, 1.35, 1.62, .04, 1.0, .09, mat(OAK, wood=True), .01)
for i in range(4):
    ball(3.43, .98 + i * .25, 1.66, .026, BRASS, sub=2)
for w, z, h, d in ((.3, 1.32, .3, .026), (.42, .86, .5, .04)):               # Schuerze
    box(3.44, 1.23, z, d, w, h, mat('#f0604d', .95), .012)
box(3.415, 1.23, .98, .03, .22, .16, mat('#ffc24a', .95), .01)
tube([(3.44, 1.12, 1.6), (3.43, 1.23, 1.69), (3.44, 1.34, 1.6)], .008, mat('#ffc24a', .95))
box(3.44, 1.73, 1.3, .03, .2, .34, mat('#5fb0d8', .95), .012)  # Handtuch
box(3.435, 1.73, 1.36, .03, .2, .05, mat('#fff1d2', .95), .008)
box(3.4, 1.35, 2.0, .2, 1.15, .035, mat(OAK, wood=True), .01)  # Tellerbord
for i, c in enumerate(('#5fb0d8', '#ffc24a', '#f0604d', '#5fae8a')):
    cyl(3.43, .94 + i * .27, 2.13, .12, .015, mat(c, .3), rot=(0, 80, 0), bevel=.004)
    cyl(3.422, .94 + i * .27, 2.13, .08, .015, mat('#fff1d2', .3), rot=(0, 80, 0))
# Fleckerlteppich vor der Spuele
for i in range(9):
    box(WX - .56 + i * .14, 1.42, .0, .142, .62, .016, mat(('#3f8fc9', '#fbe9c8', '#5fb0d8')[i % 3], 1, noise=.12, noise_scale=30), .006)


# ---------- Lampe ----------
def lampe(x, y, z):
    tube([(x, y, z + .2), (x, y, H)], .009, '#2f3550')
    cyl(x, y, z, .23, .2, mat('#f0604d', .4), r2=.06)
    ball(x, y, z, .07, mat('#fff1c0', emit=3), sub=3)


with cap() as L1:
    lampe(2.0, .75, 1.98)

# ---------- Esstisch (Ansicht a) ----------
TX, TY = 1.98, .62
with cap() as TA:
    CL = mat('#fbe9c8', .95)
    cyl(TX, TY, .7, .52, .035, mat(OAK, wood=True), bevel=.01)
    cyl(TX, TY, .725, .54, .02, CL, bevel=.006)
    cyl(TX, TY, .6, .56, .135, CL, r2=.54)
    for i in range(26):
        a = i / 26 * 6.283
        ball(TX + .55 * math.cos(a), TY + .55 * math.sin(a), .615, .024, mat('#f0604d', .9), sub=2)
    for i in range(22):
        a, q = random.random() * 6.28, .5 * math.sqrt(random.random())
        if math.hypot(q * math.cos(a) - .05, q * math.sin(a) - .05) < .17:
            continue
        cyl(TX + q * math.cos(a), TY + q * math.sin(a), .743, .018, .004, mat(random.choice(('#f0604d', '#fff6e4', '#5fae8a')), .95), seg=12)
    cyl(TX, TY, 0, .05, .7, woodv('#b5703a'))
    cyl(TX, TY, 0, .26, .06, mat('#b5703a', wood=True), r2=.16, bevel=.012)
    cyl(TX + .05, TY + .05, .745, .09, .07, mat('#5fb0d8', .3), r2=.17, bevel=.008)
    for dx, dy, dz, c in ((-.03, .0, .05, '#e8432f'), (.09, .04, .05, '#8ccb3e'), (.12, .11, .05, '#ff9a2e'), (.02, .11, .05, '#ffc21f'), (.06, .05, .11, '#ff9a2e')):
        ball(TX + dx, TY + dy, .765 + dz, .052, mat(c, .4), sub=3)
    cyl(TX - .27, TY - .12, .745, .036, .09, mat('#f0604d', .3), r2=.042, bevel=.005)
with cap() as CA:
    group(chair, TX - .1, TY + .72, 0, 8)
    group(chair, TX + .74, TY - .02, 0, -82)

# ---------- Kaffeetafel (Ansicht c) ----------
def tasse(c, c2):
    cyl(0, 0, 0, .085, .012, mat(c2, .3), r2=.098, bevel=.004)
    cyl(0, 0, .012, .034, .075, mat(c, .3), r2=.052, bevel=.004)
    cyl(0, 0, .0865, .046, .003, mat('#6b3f22', .25))
    tube([(.045 + .03 * math.sin(k / 8 * math.pi), 0, .03 + .045 * k / 8) for k in range(9)], .007, mat(c, .3))
    box(-.02, -.075, .014, .1, .014, .006, CH, .002, 12)


def teller(c, rand):
    cyl(0, 0, 0, .1, .014, mat(rand, .3), r2=.135, bevel=.004)
    cyl(0, 0, .009, .1, .008, mat(c, .3))
    box(.18, 0, 0, .02, .2, .008, CH, .003)
    prism([(-.075, 0), (.075, 0), (0, .1)], .15, mat('#ff8f7a', .95), (-.21, 0, .003), (90, 0, 0)).scale = (1, .05, 1)


def torte():
    cyl(0, 0, 0, .1, .02, mat('#5fb0d8', .3), r2=.09, bevel=.005)
    cyl(0, 0, .02, .025, .08, mat('#5fb0d8', .3))
    cyl(0, 0, .1, .22, .018, mat('#7cc6ea', .3), bevel=.006)
    cyl(0, 0, .118, .175, .05, mat('#c97a3a', .9, noise=.2, noise_scale=20), bevel=.008)
    cyl(0, 0, .166, .178, .022, mat('#fff1d2', .8), bevel=.008)
    cyl(0, 0, .186, .175, .05, mat('#c97a3a', .9, noise=.2, noise_scale=20), bevel=.008)
    cyl(0, 0, .232, .182, .03, mat('#ff8fa8', .5), bevel=.012)
    for i in range(14):
        a = i / 14 * 6.283
        ball(.178 * math.cos(a), .178 * math.sin(a), .234 - .014 * (i % 3), .024, mat('#ff8fa8', .5), (1, 1, 1.5), sub=2)
        if i % 2 == 0:
            ball(.135 * math.cos(a), .135 * math.sin(a), .272, .026, mat('#fff1d2', .8), sub=2)
            ball(.135 * math.cos(a), .135 * math.sin(a), .305, .022, mat('#e0301f', .3), (1, 1, 1.2), sub=2)
    ball(0, 0, .29, .035, mat('#e0301f', .3), (1, 1, 1.2), sub=3)


def tafel(x0, x1, y0, y1, z=.75):
    cx, cy, w, d = (x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0
    C = mat('#7fbdd8', .95, noise=.05, noise_scale=8)
    box(cx, cy, z - .03, w, d, .03, C, .012)
    box(cx, y1, z - .3, w, .015, .29, C, .005)
    box(cx, y0, z - .3, w, .015, .29, C, .005)
    for s in (x0, x1):
        box(s, cy, z - .3, .015, d, .29, C, .005)
    for yy in (y0 + .07, y1 - .07):
        box(cx, yy, z - .001, w - .1, .035, .004, mat('#fff3dc', .95), 0)
    n = 0
    while n < 110:                              # Streublumen
        x, y = random.uniform(x0 + .1, x1 - .1), random.uniform(y0 + .15, y1 - .13)
        c = random.choice(('#f0604d', '#ffd23e', '#fff3dc', '#fff3dc'))
        for k in range(5):
            a = k * 1.2566
            cyl(x + .016 * math.cos(a), y + .016 * math.sin(a), z, .011, .0022, mat(c, .95), seg=10)
        cyl(x, y, z, .009, .003, mat('#ff9a3c', .95), seg=10)
        n += 1
    for sx in (x0 + .12, x1 - .12):
        for sy in (y0 + .1, y1 - .1):
            box(sx, sy, 0, .07, .07, z - .03, woodv('#b5703a'), .01)


with cap() as TC:
    tafel(-.75, 2.75, -2.75, -.55)
    group(torte, 1.0, -.98, .752, 0, 1.12)
    for x, y, r, c, c2 in ((.02, -.8, -25, '#5fb0d8', '#fff1d2'), (1.95, -.8, 20, '#f0604d', '#fff1d2'), (.42, -1.22, 200, '#ffb03a', '#fff1d2'), (1.62, -1.24, 0, '#5fae8a', '#fff1d2')):
        group(lambda: tasse(c, c2), x, y, .752, r)
    for x, y, c in ((-.33, -.95, '#5fb0d8'), (2.3, -.98, '#f0604d')):
        group(lambda: teller('#fff1d2', c), x, y, .752, 0)
    # Vase
    cyl(.55, -.78, .752, .035, .13, mat('#3f8fc9', .3), r2=.045, bevel=.008)
    for i in range(9):
        a = i * 2.4
        q = .025 + .009 * i
        hz = 1.02 - .01 * i + .03 * (i % 2)
        tube([(.55, -.78, .86), (.55 + q * math.cos(a), -.78 + q * math.sin(a), hz)], .004, '#4d9a3a')
        ball(.55 + q * math.cos(a), -.78 + q * math.sin(a), hz, .027, mat(('#ff7f9d', '#ffd23e', '#ff9a3c')[i % 3], .8), (1, 1, .7), sub=2)
    cyl(1.42, -.76, .752, .035, .06, mat('#fff1d2', .3), r2=.045, bevel=.006)          # Zuckerdose
    ball(1.42, -.76, .815, .04, mat('#f0604d', .3), (1, 1, .5), sub=3); ball(1.42, -.76, .84, .012, BRASS, sub=2)

# ---------- Licht ----------
light_room(sun=(54, 0, 38), power=2.6, ambient=.46, fill=34, warm='#fff0d8')
area(DX, 3.7, 2.7, 1.6, 48, '#fff0cf')
area(WX, 2.95, 1.75, 1.0, 14, '#dff1ff', rot=(90, 0, 180))
point(HX, 2.2, 1.66, 3, '#ffd08a')
point(2.0, .75, 1.85, 9)


def dof(cam, dist, f):
    cam.data.dof.use_dof = True
    cam.data.dof.focus_distance = dist
    cam.data.dof.aperture_fstop = f


vis(TC.o, False); vis(GARTEN2.o, False)
camera((0, -4.35, 1.5), (0, 1.2, 1.12), 30)
render('kueche', 'a', {
    'mitte': (.1, .2, 0), 'herd': (HX, 1.45, 0), 'herdplatte': (HX - .02, 2.12, .925), 'tisch': (1.15, .55, 0), 'hintertisch': (2.0, 1.25, 0),
    'tuer': (DX, 2.35, 0), 'links': (-1.7, .3, 0), 'rechts': (1.1, .1, 0), 'spuele': (WX, 1.5, 0), 'vorne': (0, -.9, 0)}, fg=TA.o)

vis(FLUR.o, False); vis(GARTEN2.o, True)
camera((HX + .3, -1.6, 1.5), (HX + .22, 2.2, 1.16), 32)
render('kueche', 'b', {
    'herd': (HX, 1.45, 0), 'herdplatte': (HX, 2.14, .925), 'rechts': (HX + .98, 1.4, 0), 'links': (HX - .72, 1.4, 0), 'boden': (HX, 1.5, 0)})

vis(FLUR.o, True); vis(GARTEN2.o, False)
vis(TA.o, False); vis(CA.o, False); vis(L1.o, False)
vis(TC.o, True)
camera((1.0, -4.2, 1.6), (1.0, 1, 1.12), 32)
render('kueche', 'c', {
    'tuer': (DX, 2.4, 0), 'mama': (2.72, .75, 0), 'du': (-.75, .7, 0), 'tisch': (1.0, .1, 0), 'mitte': (1.0, .9, 0), 'hahn': HAHN,
    'spuele': (WX, 1.5, 0), 'kanne': (1.42, -1.0, .752)}, fg=TC.o)

vis(TC.o, False)
cam = camera((DX - .05, -.55, .5), (DX, 1.75, .2), 38)
dof(cam, 1.95, .9)
render('kueche', 'd', {'boden': (DX, 1.35, 0), 'links': (DX - .3, 1.35, 0), 'rechts': (DX + .3, 1.35, 0), 'tuer': (DX, 2.35, 0)})
