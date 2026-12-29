"""Folge 19: Turnhalle mit Buehne und 300 Stuehlen. Meter, x rechts, y nach hinten (zur Buehne), z hoch. Ansicht a = Freitag 18 Uhr, Abendsonne von links.
HALLE x -8..8, y -13..12, Decke 6,6. BUEHNE y 8..12, x -5,6..5,6, z 0,90, Kante y 8. Mikrofon mikro (0, 8,55), DU du (0, 8,95, 0,9), Blick -90.
STUEHLE: 15 Reihen r 1..15 (1 = vorn), y 5,3 - (r-1)*1,0; je 20 Plaetze p 1..20: links 1..10 x -5,94..-0,90, rechts 11..20 x 0,90..5,94, alle 0,56. Sitz z 0,46. Anker r<r>p<p>. Zuschauer schauen nach +y (Blick 90).
Alle Polster sind eingedrueckt (es sitzt immer jemand darauf). VOSSENS r1p11 und r1p13, dazwischen BENNO r1p12 (1,46, 5,3).
BANNER ueber der Buehne: o (-2,9, 7,72, 5,55) r (5,8, 0, 0) u (0, 0, -1,15), leer, die Engine malt die Schrift. HALLENUHR leer: Mitte uhr (7,86, 1,0, 4,2), Normale (-1, 0, 0), Halbmesser 0,42."""
from e17_klhilfe import *
XW, Y0, Y1, H = 8.0, -13.0, 12.0, 6.6
REIHE, PLATZ = lambda r: 5.3 - (r - 1) * 1.0, lambda p: -5.94 + (p - 1) * .56 if p < 11 else .90 + (p - 11) * .56
start(19)


def dielen():
    """Parkett mit bunten Spielfeldlinien"""
    k = K('parkett'); p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0]); X, Y = p.outputs[0], p.outputs[1]
    r = k.r('FLOOR', k.r('MULTIPLY', X, 9.)); q = k.n('TexWhiteNoise'); q.noise_dimensions = '2D'; c = k.n('CombineXYZ'); k.l(r, c.inputs[0]); k.l(k.r('FLOOR', k.r('ADD', k.r('MULTIPLY', Y, .7), k.r('MULTIPLY', r, .37))), c.inputs[1]); k.l(c.outputs[0], q.inputs['Vector'])
    f = k.mix(q.outputs['Value'], rgb('#c98a4e'), rgb('#dfa668'))
    k.l(f, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .32; k.b.inputs['Coat Weight'].default_value = .25; k.b.inputs['Coat Roughness'].default_value = .2
    return k.m


kiste(0, (Y0 + Y1) / 2, -.2, 2 * XW, Y1 - Y0, .2, dielen(), 0)
def strich(x0, y0, x1, y1, c, w=.06):
    L = math.dist((x0, y0), (x1, y1)); box((x0 + x1) / 2, (y0 + y1) / 2, .001, L, w, .003, mat(c, .5), 0, math.degrees(math.atan2(y1 - y0, x1 - x0)))
for c, a, b, d, e in (('#f4f1ea', -6.9, -12, 6.9, 7.4), ('#3f7fd1', -5.2, -10.6, 5.2, 6.4), ('#e0503c', -6.2, -8, 6.2, 4.2)):
    strich(a, b, d, b, c); strich(a, e, d, e, c); strich(a, b, a, e, c); strich(d, b, d, e, c)
strich(-6.9, -2.3, 6.9, -2.3, '#f4f1ea'); tube([(1.8 * math.cos(i / 40 * 6.283), -2.3 + 1.8 * math.sin(i / 40 * 6.283), .002) for i in range(41)], .02, mat('#f4f1ea', .5))

# ---------- Waende ----------
wt, un, lei = mat('#f6e3ba', .92, noise=.05, noise_scale=1.3, bump=.1), holz_('#dba068', 'z', .5), anstrich('#e9c48e', .4)
stahl, dach = anstrich('#3f7f8f', .4, .3), mat('#e6d3b0', .9, noise=.05)
kiste(XW + .1, (Y0 + Y1) / 2, 0, .2, Y1 - Y0, H, wt, 0)
for x0, x1, y in ((-XW, XW, Y1 + .1), (-XW, XW, Y0 - .1)):
    o = neu(lambda: kiste(0, y, 0, 2 * XW, .2, H, wt, 0))
FE = [-10.4, -7.0, -3.6, -.2, 3.2, 6.4]                                       # hohe Fenster links: Loecher frei lassen
kiste(-XW - .1, (Y0 + Y1) / 2, 0, .2, Y1 - Y0, 2.9, wt, 0); kiste(-XW - .1, (Y0 + Y1) / 2, 5.5, .2, Y1 - Y0, H - 5.5, wt, 0)
g = sorted([Y0] + [q for y in FE for q in (y - 1.25, y + 1.25)] + [Y1])
for a, b in zip(g[::2], g[1::2]):
    kiste(-XW - .1, (a + b) / 2, 2.9, .2, b - a, 2.6, wt, 0)
for y in FE:
    for q in (-1.25, -.42, .42, 1.25):
        box(-XW - .08, y + q, 2.9, .12, .07, 2.6, stahl, .01)
    for z in (2.9, 4.2, 5.44):
        box(-XW - .08, y, z, .12, 2.5, .07, stahl, .01)
    box(-XW + .06, y, 2.84, .3, 2.7, .07, lei, .015)
for s in (-1, 1):                                                               # Holzverkleidung unten, Leisten
    n = int((Y1 - Y0) / .5)
    for i in range(n):
        box(s * (XW - .02), Y0 + (i + .5) * .5, .12, .04, .485, 1.75, un, .008)
    box(s * (XW - .04), (Y0 + Y1) / 2, 0, .06, Y1 - Y0, .13, lei, .01); box(s * (XW - .04), (Y0 + Y1) / 2, 1.88, .09, Y1 - Y0, .07, lei, .015)
for i in range(32):
    box(-XW + .25 + i * .5, Y0 + .02, .12, .485, .04, 1.75, un, .008)
kiste(0, (Y0 + Y1) / 2, H, 2 * XW, Y1 - Y0, .1, dach, 0)
for y in (-11, -7.4, -3.8, -.2, 3.4, 7.0):                                      # Leimbinder und Lampen
    box(0, y, H - .55, 2 * XW, .22, .5, holz_('#b87a44', 'x', .5), .03)
    for x in (-4.4, 0, 4.4):
        box(x, y + 1.7, H - .3, 1.5, .3, .1, anstrich('#e8edf2', .3), .02); box(x, y + 1.7, H - .32, 1.4, .22, .03, mat('#fff6df', .5, emit=1.4), .005)


def sprossen():
    for x in (-.47, .47):
        box(x, -.08, 0, .06, .13, 2.75, un, .01)
    for i in range(15):
        o = cyl(0, 0, 0, .021, .92, mat('#dca05f', .5, wood=True), rot=(0, 90, 0), seg=12); o.location = (0, -.1, .16 + i * .175)
for y in (-11.6, -10.6, -9.6, -5.4, -4.4, 0.6, 1.6, 4.6, 5.6):
    bau(sprossen, XW - .04, y, 0, -90)
def korb(x, y, r):
    def f():
        box(0, -.5, 3.0, 1.7, .05, 1.05, anstrich('#fbfaf4', .3), .02)
        for a in ((-.28, 3.18, .56, .03), (-.28, 3.6, .56, .03), (-.28, 3.18, .03, .45), (.25, 3.18, .03, .45)):
            box(a[0] + a[2] / 2, -.53, a[1], a[2], .01, a[3], mat('#e0503c', .5), 0)
        tube([(0, -.53, 3.05), (0, -.72, 3.05)], .02, mat('#e0503c', .4)); P_ = [(.23 * math.cos(i / 28 * 6.283), -.95 + .23 * math.sin(i / 28 * 6.283), 3.05) for i in range(29)]; tube(P_, .014, mat('#ef6a2f', .4))
        for i in range(12):
            a = i / 12 * 6.283; tube([(.23 * math.cos(a), -.95 + .23 * math.sin(a), 3.05), (.17 * math.cos(a + .3), -.95 + .17 * math.sin(a + .3), 2.8), (.12 * math.cos(a), -.95 + .12 * math.sin(a), 2.62)], .004, mat('#fbfaf4', .9))
        for s in (-.5, .5):
            tube([(s, -.48, 3.5), (s, 0, 3.9)], .03, stahl); tube([(s, -.48, 3.15), (s, 0, 3.15)], .03, stahl)
    bau(f, x, y, 0, r)
korb(0, Y0 + .05, 180)
def rueckwand():                                                                # Doppeltuer, Matten, Kasten
    for s in (-1, 1):
        box(s * .56, -.05, 0, 1.08, .07, 2.3, anstrich('#3f7f8f', .5), .015); box(s * .56, -.1, 1.25, .5, .02, .75, mat('#ffe9b0', .3, emit=.5), .01); tube([(s * .12, -.1, 1.0), (s * .12, -.17, 1.0), (s * .12, -.17, 1.25), (s * .12, -.1, 1.25)], .016, messing(.3))
    box(0, -.04, 2.34, 2.5, .1, .1, lei, .02); box(0, -.06, 2.5, .8, .05, .28, mat('#3faa58', .5, emit=.5), .02)
bau(rueckwand, 0, Y0, 0, 180)
for i, c in enumerate(('#3f6fb8', '#4a7ac4', '#3a68ae')):                       # Mattenstapel und Kasten hinten
    box(-5.9, -11.9, i * .3, 2.0, 1.2, .28, K_stoff(c), .07, 2 * i - 2)
for i in range(4):
    box(5.6, -11.9, i * .26, 1.45 - .06 * i, .62 - .05 * i, .25, holz_('#d9a264', 'x', .5), .015)
box(5.6, -11.9, 1.04, 1.25, .46, .12, mat('#c98a52', .8, noise=.1), .04)
for i, x in enumerate((-2.9, -2.35, 2.5, 2.9, 3.4)):
    ball(x, -12.5 + .1 * (i % 2), .13, .125, mat(('#ef7d3a', '#f4f1ea', '#e0503c', '#ffcf3a', '#ef7d3a')[i], .6), sub=3)
for i in range(3):                                                                # Kletterseile, zur Seite gebunden
    tube([(6.9, -8 + i * .5, H - .5), (6.95 + .1 * math.sin(i), -8 + i * .5, 3), (7.4, -8.2 + i * .3, 1.4), (7.35, -8.2 + i * .3, .5)], .022, mat('#d9b98a', .95))

# ---------- Buehne ----------
bh = holz_('#8a5a34', 'x', .45)
for i in range(28):
    box(-5.4 + i * .4, 10, .8, .392, 4.0, .1, bh, .006)
for i in range(14):
    box(-5.2 + i * .8, 8.04, 0, .78, .05, .8, K_stoff(('#9c2b33', '#a8323a')[i % 2]), .01)
box(0, 8.0, .84, 11.3, .06, .07, lei, .015)
rot = samt_ = mat('#b02a34', .95, noise=.06); rot2 = mat('#8f2029', .95)
for a, b, s in ((-5.7, -3.5, 1), (3.5, 5.7, -1)):
    tuch(lambda u, q, a=a, b=b: (a + (b - a) * u, 8.55 + .1 * math.sin(u * 6.283 * 7), .92 + q * 4.75), 120, 6, rot)
tuch(lambda u, q: (-5.7 + 11.4 * u, 11.6 + .08 * math.sin(u * 6.283 * 26), .92 + q * 4.75), 340, 4, mat('#3b4f86', .95, noise=.05))
for i in range(12):
    a = -5.7 + i * .95; tuch(lambda u, q, a=a: (a + .95 * u, 8.42 + .05 * math.sin(u * 20), 5.72 - q * (.42 + .22 * math.sin(u * 3.1416))), 18, 8, rot if i % 2 else rot2)
box(0, 8.5, 5.68, 11.8, .3, .12, lei, .02); kiste(0, 8.6, 5.8, 2 * XW, .12, H - 5.8, wt, 0)
for s in (-1, 1):
    kiste(s * (5.7 + (XW - 5.7) / 2), 8.6, 0, XW - 5.7, .12, H, wt, 0); box(s * 6.85, 8.5, .12, 2.2, .05, 1.75, un, .01); box(s * 5.72, 8.5, 0, .16, .2, 5.8, lei, .02)
    for i in range(4):
        box(s * 4.7, 7.86 - i * .28, 0, 1.1, .28, .72 - i * .18, bh, .012)
kiste(0, 7.75, 4.4, 5.8, .015, 1.15, K_stoff('#f8f1dc'), .003)                    # leeres Banner
for s in (-1, 1):
    tube([(s * 2.9, 7.75, 5.55), (s * 3.3, 8.4, 6.0)], .012, mat('#8a5a33'))
MI = anstrich('#2f3038', .3, .6)                                                # Mikrofonstaender
cyl(0, 8.45, .9, .15, .025, MI, bevel=.008); cyl(0, 8.45, .92, .013, 1.12, MI); tube([(0, 8.45, 2.02), (0, 8.52, 2.08)], .012, MI); ball(0, 8.555, 2.1, .042, mat('#8b93a8', .35, .7, noise=.3, noise_scale=90), sub=3)
for i, s in enumerate((-1, 1)):                                                     # Blumen an der Buehne
    cyl(s * 3.0, 7.7, 0, .19, .36, mat('#e07a3f', .7), r2=.25, bevel=.02)
    for j in range(16):
        a = j * 2.4; r_ = .06 + .018 * j; tube([(s * 3, 7.7, .34), (s * 3 + r_ * math.cos(a), 7.7 + r_ * math.sin(a), .62 + .02 * (j % 5))], .008, mat('#4f9e35')); ball(s * 3 + r_ * math.cos(a), 7.7 + r_ * math.sin(a), .66 + .02 * (j % 5), .05, mat(('#ffcf3a', '#ff7a5a', '#ffffff')[j % 3], .8), sub=2)


# ---------- 300 Stuehle ----------
def stuhl(c, sd):
    """schaut nach +y, Polster eingedrueckt, Mitte der Sitzflaeche im Ursprung, Boden z 0"""
    rr_ = random.Random(sd); st = anstrich('#5c6478', .35, .7); p = K_stoff(c)
    for s in (-1, 1):
        tube([(s * .2, .2, 0), (s * .2, .17, .41), (s * .2, -.2, .43), (s * .2, -.24, .86)], .0125, st); tube([(s * .2, -.24, 0), (s * .2, -.12, .42)], .0125, st)
    tube([(-.2, .19, .2), (.2, .19, .2)], .009, st)
    d = .024 + .008 * rr_.random(); m = .016 * (rr_.random() - .5)
    def f(u, v):
        x, y = -.215 + .43 * u, -.2 + .41 * v; r = min(u, 1 - u, v, 1 - v); rand_ = min(1, r / .12) ** .5
        mul = math.exp(-((abs(x - m) - .085) / .066) ** 2 - ((y + .03) / .15) ** 2) + .8 * math.exp(-((x - m) / .15) ** 2 - ((y + .09) / .1) ** 2)
        return x, y, .425 + .05 * rand_ - d * min(1.15, mul)
    tuch(f, 22, 22, p); box(0, .005, .4, .43, .41, .035, p, .015)
    o = box(0, -.225, .6, .41, .035, .24, p, .016); o.rotation_euler.x = math.radians(5)
FARB, M_ = ('#c9483f', '#d0564a', '#bf4038'), []
for i in range(6):
    L = neu(lambda: stuhl(FARB[i % 3], i)); M_.append(L)
bpy.context.view_layer.update()
R_ = random.Random(4)
for r in range(1, 16):
    for p in range(1, 21):
        x, y = PLATZ(p), REIHE(r); ANK['r%dp%d' % (r, p)] = (round(x, 3), round(y, 3), 0)
        w = math.radians(R_.uniform(-3, 3)); T_ = Matrix.Translation((x + R_.uniform(-.012, .012), y + R_.uniform(-.03, .03), 0)) @ Matrix.Rotation(w, 4, 'Z')
        for o in M_[R_.randrange(6)]:
            q = o.copy(); q.matrix_world = T_ @ o.matrix_world; bpy.context.scene.collection.objects.link(q)
for L in M_:
    for o in L:
        bpy.data.objects.remove(o)
def uhr():
    cyl(0, 0, 0, .47, .09, anstrich('#3f7f8f', .4), rot=(90, 0, 0), bevel=.02, seg=56).location = (0, -.04, 0); cyl(0, 0, 0, .42, .03, mat('#fffaf0', .6), rot=(90, 0, 0), seg=56).location = (0, -.09, 0)
    for i in range(12):
        a = i * math.pi / 6; L = .085 if i % 3 == 0 else .045; o = box(0, 0, 0, .028, .008, L, '#2b2440', 0); o.location = (math.sin(a) * .35, -.108, math.cos(a) * .35); o.rotation_euler = (0, a, 0)
bau(uhr, XW, 1.0, 4.2, -90)
P_ = [(-7.9 + i * .4, 3.4 , 5.55 - .5 * math.sin((i % 13) / 13 * 3.14)) for i in range(40)]                              # Wimpel quer
tube(P_, .008, '#8a5a33')
for i, p in enumerate(P_[:-1]):
    prism([(-.13, 0), (.13, 0), (0, -.28)], .008, mat(('#ff6f5a', '#ffd23e', '#59b8e6', '#7cc65c', '#f08aa8')[i % 5], .9), (p[0] + .2, p[1], p[2] - .02))

# ---------- Licht ----------
bl._world('#cfe0ef', '#fff0d6', 1.0)
ANK.update({'du': (0, 8.95, .9), 'mikro': (0, 8.555, 2.1), 'uhr': (7.88, 1.0, 4.2), 'uhr_n': (-1, 0, 0), 'banner_o': (-2.9, 7.735, 5.55), 'banner_r': (2.9, 7.735, 5.55), 'banner_u': (-2.9, 7.735, 4.4)})
bl._sun((64, 0, -108), 6.5, '#ffd08a', .5)
for y in (-9, -3, 3):
    area(0, y, H - .7, 6, 300, '#fff0da')
area(0, 7.2, 5.6, 2.4, 150, '#ffe6bf', rot=(-28, 0, 0)); area(0, 9.0, 5.3, 2.4, 60, '#fff0d8')
fertig('e19_halle', 'a', ((0, -11, 2.4), (0, 8, 1.6), 24), .0)
