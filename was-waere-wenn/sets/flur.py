"""Flur der Familie. Ansichten: a = Totale mit Tuerrahmen und Blick ins Wohnzimmer, b = Tuerrahmen nah (Messstriche)."""
from bl import *

reset(33)


class cap:
    def __enter__(self):
        self.a = set(bpy.data.objects)
        self.o = []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def group(fn, x, y, z=0, rot=0, s=1.0):
    with cap() as c:
        fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler, e.scale = (x, y, z), (0, 0, math.radians(rot)), (s, s, s)
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o


def noshadow(o):
    o.visible_shadow = False
    o.visible_diffuse = False
    return o


def woodv(c, rough=.62):
    m = mat(c, rough + .001, wood=True)
    for n in m.node_tree.nodes:
        if n.type == 'MAPPING':
            n.inputs['Scale'].default_value = (9, 9, 1)
    return m


BRASS = mat('#e2ab3c', .3, .7)
OAK = '#c98748'
CR = mat('#fff3dc', .5)
H, YB, RW = 2.75, 1.7, 3.2
DX, DW, DH = .75, 1.12, 2.12
WALL = mat('#f6cf8c', noise=.05, noise_scale=1.5)
BL, BL2 = mat('#3f8fb0', .6, noise=.05), mat('#4fa0c2', .6)

# ---------- Waende ----------
T = .2
x0, x1 = DX - DW / 2, DX + DW / 2
box((-RW - .2 + x0) / 2, YB + T / 2, 0, x0 + RW + .2, T, H, WALL, 0)
box((RW + .2 + x1) / 2, YB + T / 2, 0, RW + .2 - x1, T, H, WALL, 0)
box(DX, YB + T / 2, DH, DW, T, H - DH, WALL, 0)
for s in (-1, 1):
    noshadow(box(s * (RW + .1), -1.2, 0, .2, 6, H, WALL, 0))
    box(s * (RW - .012), -1.2, 0, .024, 5.8, .92, BL, 0)
    box(s * (RW - .03), -1.2, .92, .06, 5.8, .06, CR, .012)
    box(s * (RW - .03), -1.2, 0, .06, 5.8, .14, CR, .012)
noshadow(box(0, -1.2, H, 6.8, 6.2, .1, '#fbe9c8', 0))
box(0, YB - .035, H - .1, 2 * RW, .07, .1, CR, .015)
RB = .26                                             # Breite des Rahmens
for a, b in ((-RW, x0 - RB), (x1 + RB, RW)):         # Vertaefelung
    box((a + b) / 2, YB - .012, 0, b - a, .024, .92, BL, 0)
    box((a + b) / 2, YB - .032, .92, b - a, .064, .06, CR, .012)
    box((a + b) / 2, YB - .028, 0, b - a, .056, .14, CR, .012)
    n = max(1, round((b - a) / .46))
    w = (b - a) / n
    for i in range(n):
        box(a + (i + .5) * w, YB - .028, .22, w - .12, .02, .62, BL2, .01)
# Tapetenstreifen oben, zart
for i in range(22):
    u = -RW + .15 + i * .3
    if not (x0 - RB - .06 < u < x1 + RB + .06):
        box(u, YB - .002, .98, .075, .006, H - 1.06, mat('#fadfa9', .9), 0)
    elif u:
        box(u, YB - .002, DH + .2, .075, .006, H - DH - .28, mat('#fadfa9', .9), 0)
# Dielen laengs + Laeufer
for i in range(26):
    box(-RW + .12 + i * .256, -1.25, -.1, .25, 6.1, .1, woodv(random.choice(('#c98a52', '#bd7e48', '#d0935c', '#c2844d')), .5), .004)
box(0, -1.2, -.16, 6.6, 6, .08, '#5a3a22', 0)


def laeufer(cx, cy, w, d, c1='#d9573f', c2='#f6d08a', c3='#3f8f88'):
    box(cx, cy, 0, w, d, .016, mat(c1, 1, noise=.1, noise_scale=20), .006)
    box(cx, cy, .003, w - .16, d - .16, .016, mat(c2, 1), .004)
    box(cx, cy, .006, w - .22, d - .22, .016, mat(c1, 1, noise=.1, noise_scale=20), .004)
    n = int((w - .3) / .34)
    for i in range(n):
        x = cx - (w - .3) / 2 + (i + .5) * (w - .3) / n
        o = box(x, cy, .009, .2, .2, .016, mat(c3 if i % 2 else c2, 1), .003); o.rotation_euler = (0, 0, math.radians(45))
        o = box(x, cy, .012, .09, .09, .016, mat(c2 if i % 2 else c1, 1), .003); o.rotation_euler = (0, 0, math.radians(45))
    for sx in (-1, 1):
        for j in range(int(d / .05)):
            box(cx + sx * (w / 2 + .025), cy - d / 2 + .03 + j * .05, 0, .05, .02, .008, mat(c2, 1), .003)


laeufer(-.1, .25, 4.3, .95)

# ---------- Tuerrahmen ----------
FR = mat('#fff8ea', .45)
for s in (-1, 1):
    box(DX + s * (DW / 2 + RB / 2 - .01), YB - .03, 0, RB, .08, DH + .02, FR, .016)
    box(DX + s * (DW / 2 - .012), YB + .1, 0, .026, .26, DH, FR, .006)
    box(DX + s * (DW / 2 + RB / 2 - .01), YB - .038, 0, RB + .03, .1, .2, FR, .016)      # Sockel
box(DX, YB - .032, DH + .005, DW + 2 * RB + .02, .09, .19, FR, .016)
box(DX, YB - .042, DH + .185, DW + 2 * RB + .1, .13, .05, FR, .016)
box(DX, YB + .1, DH - .014, DW, .26, .026, FR, .006)
box(DX, YB + .1, -.04, DW, .28, .052, mat('#a8683a', .5, wood=True), .012)

# Messstriche: Du (blau) waechst dem Kalender davon, Jule (rot) ganz normal
FY = YB - .0705
JX = DX - DW / 2 - RB / 2 + .01                       # Mitte des linken Rahmens
PB, PR, PG = mat('#2456c4', .8), mat('#dc3f2e', .8), mat('#5a6070', .8)


def strich(x, z, L, m, tilt=0.0, d=.01):
    o = box(x, FY, z - d / 2, L, .004, d, m, 0)
    o.rotation_euler = (0, math.radians(tilt), 0)


def zahl(s, x, z, m, size=.036, tilt=0):
    o = text(s, x, FY - .001, z, size, m, extrude=.001, font='Baloo2-ExtraBold.ttf')
    o.rotation_euler = (math.radians(90), math.radians(tilt), 0)


jule = [(2, .86), (3, .945), (4, 1.02), (5, 1.085), (6, 1.15), (7, 1.21), (8, 1.268), (9, 1.325), (10, 1.375)]
du = [(2, .87), (3, .95), (4, 1.035), (5, 1.105), (6, 1.175), (7, 1.245), (8, 1.315), (9, 1.395), (10, 1.475)]
for a, z in jule:
    strich(JX + .078, z, .08, PR, random.uniform(-3, 3))
    zahl(str(a), JX + .07, z + .026, PR, .043, random.uniform(-6, 6))
for a, z in du:
    strich(JX - .07, z, .1, PB, random.uniform(-3, 3))
    zahl(str(a), JX - .06, z + .027, PB, .046, random.uniform(-6, 6))
for z in (1.54, 1.561, 1.584, 1.604, 1.632):          # "in den Ferien schon wieder"
    strich(JX - .066 + random.uniform(-.006, .006), z, random.uniform(.065, .11), PB, random.uniform(-4, 4))
zahl('DU', JX - .065, .795, PB, .066, -4)
zahl('JULE', JX + .06, .79, PR, .052, 5)
strich(JX - .065, .756, .09, PB, -3); strich(JX + .062, .754, .1, PR, 3)
# Massband-Punkte + Herzchen
for i in range(3):
    ball(JX + .075, FY, 1.45 + i * .034, .007, PR, (1, .3, 1), sub=1)
# Bleistift an der Schnur
PX = x0 - RB - .1
tube([(PX + .01, YB - .02, 1.72), (PX - .004, YB - .022, 1.6), (PX, YB - .022, 1.5)], .003, mat('#d9573f', .9))
o = cyl(PX, YB - .024, 1.34, .011, .16, mat('#f3b92e', .5), seg=6)
cyl(PX, YB - .024, 1.31, .001, .03, mat('#f0d2a0', .7), r2=.011, seg=6)
cyl(PX, YB - .024, 1.5, .0115, .018, mat('#e88a9a', .6), seg=10)
ball(PX + .01, YB - .015, 1.72, .012, BRASS, sub=2)
# rechter Rahmen: ein paar alte Striche (Mama frueher, Hund)
RX = DX + DW / 2 + RB / 2 - .01
for z, m, s in ((.52, PG, 'Hund'), (.98, PG, ''), (1.12, PG, ''), (1.3, PG, ''), (1.62, PG, 'Mama'), (1.84, PG, 'Papa')):
    strich(RX, z, .14, m, random.uniform(-3, 3))
    if s:
        zahl(s, RX, z + .03, m, .052, random.uniform(-4, 4))

# ---------- Garderobe links ----------
GX = -1.62
box(GX, YB - .03, 1.56, 1.9, .05, .16, mat(OAK, .55, wood=True), .014)
box(GX, YB - .13, 1.86, 1.96, .26, .04, mat(OAK, .55, wood=True), .014)
for dx in (-.85, .85):
    prism([(0, 0), (.2, .14), (.2, .16), (0, .16)], .03, mat(OAK, .55, wood=True), (GX + dx, YB - .01, 1.7), (0, 0, -90))
HK = [GX - .78 + i * .312 for i in range(6)]
for x in HK:
    cyl(x, YB - .1, 1.625, .012, .09, BRASS, rot=(90, 0, 0))
    ball(x, YB - .15, 1.645, .024, BRASS, sub=3)


def jacke(c, c2, L=.62, w=.17, kap=True):
    m, k = mat(c, .9, noise=.1, noise_scale=9), mat(c2, .9)
    o = cyl(0, 0, -.1 - L, 1.12, L, m, r2=.95, seg=28); o.scale = (w, .085, 1)
    ball(0, 0, -.115, 1, m, (w * 1.03, .083, .07), sub=4)
    ball(0, -.0, -.1 - L, 1, m, (w * 1.1, .084, .02), sub=3)
    for s in (-1, 1):
        a = cyl(s * w * 1.03, -.01, -.1 - L * .84, .048, L * .74, m, r2=.058, seg=20); a.rotation_euler = (0, math.radians(-s * 5), 0)
        ball(s * (w * 1.03 - L * .032), -.01, -.1 - L * .1, .0585, m, sub=3)
        a = cyl(s * (w * 1.03 + L * .032), -.01, -.1 - L * .87, .054, .05, k, seg=20, bevel=.006); a.rotation_euler = (0, math.radians(-s * 5), 0)
        box(s * w * .52, -.094, -.1 - L * .74, .085, .02, .075, k, .008)
    if kap:
        ball(0, -.04, -.1, 1, k, (w * .62, .062, .075), sub=4)
    box(0, -.095, -.1 - L + .01, .016, .016, L - .12, k, .004)


group(lambda: jacke('#3f6fd1', '#29499c', .6), HK[0] + .02, YB - .13, 1.64, 5)
group(lambda: jacke('#f3b92e', '#c98a1c', .5, .15), HK[1] + .06, YB - .13, 1.64, -4)
group(lambda: jacke('#4f8a5a', '#2f5c3a', .86, .19), HK[3] - .02, YB - .13, 1.64, 4)
group(lambda: jacke('#d9573f', '#8a2f1c', .78, .17), HK[4] + .1, YB - .13, 1.64, -5)
# Schal + Rucksack
for s, c in ((-.03, 0), (.035, 1)):
    for i in range(9 - c * 2):
        box(HK[2] + .035 + s, YB - .13 - .02 * c, 1.6 - i * .055, .062, .025, .056, mat(('#e88a9a', '#fff3dc')[i % 2], .95), .007)
# Ablage: Huete, Korb, Helm
def hut(c, band):
    m = mat(c, .95, noise=.12)
    cyl(0, 0, 0, .17, .014, m, bevel=.005); cyl(0, 0, .01, .1, .1, m, r2=.085, bevel=.02); cyl(0, 0, .014, .103, .03, mat(band, .9), r2=.1)


group(lambda: hut('#f0cf8a', '#d9573f'), GX - .68, YB - .14, 1.9)
box(GX - .24, YB - .14, 1.9, .36, .22, .18, mat('#d9a25a', .9, noise=.35, noise_scale=30), .03)
for i, c in enumerate(('#d9573f', '#4f8fc0', '#f3c24a')):
    ball(GX - .34 + i * .1, YB - .14, 2.09, .065, mat(c, .95), (1, 1, .7), sub=3)
ball(GX + .22, YB - .14, 1.99, .125, mat('#4fb0a0', .35), (.95, 1, .74), sub=4); box(GX + .22, YB - .14, 1.9, .22, .22, .03, '#26606a', .012)
for k in (-1, 0, 1):
    box(GX + .22 + k * .055, YB - .235 + abs(k) * .006, 2.0, .018, .06, .045, '#26606a', .006)
for i, (c, w) in enumerate((('#8a5fd0', .3), ('#f3b92e', .26), ('#4f8a5a', .28))):
    box(GX + .66, YB - .14, 1.9 + i * .05, w, .2, .046, mat(c, .7), .008, i * 5 - 4)

# Schuhbank
BX = GX
BM = mat('#d18a4c', .55, wood=True)
box(BX, YB - .24, .4, 1.8, .4, .05, BM, .016)
box(BX, YB - .24, .13, 1.7, .36, .03, BM, .008)
for dx in (-.87, 0, .87):
    box(BX + dx, YB - .24, 0, .045, .38, .41, woodv('#b5703a'), .01)
box(BX - .42, YB - .24, .45, .84, .37, .07, mat('#d9573f', .95, noise=.08), .03)
for i in range(6):
    for j in range(3):
        cyl(BX - .77 + i * .14, YB - .36 + j * .12, .519, .016, .004, mat('#fff3dc', .95), seg=12)
box(BX + .52, YB - .2, .45, .32, .22, .3, mat('#5fae8a', .9), .07, 8, 5)                # Schulranzen
box(BX + .515, YB - .32, .47, .24, .05, .15, mat('#f3b92e', .9), .03, 8); box(BX + .52, YB - .315, .66, .28, .04, .09, mat('#4c9a78', .9), .02, 8)


def schuh(c, sohle='#fff3dc'):
    m = mat(c, .7)
    ball(0, -.055, .045, .055, m, (.8, 1.45, .8), sub=3); box(0, .06, .012, .085, .13, .085, m, .03); box(0, -.015, 0, .088, .24, .024, mat(sohle, .8), .01)
    for i in range(3):
        box(0, -.045 + i * .032, .082 + i * .008, .045, .01, .008, '#fff3dc', .003)


def stiefel(c):
    m = mat(c, .25)
    ball(0, -.055, .05, .06, m, (.8, 1.45, .85), sub=3); cyl(0, .045, .02, .052, .25, m, r2=.062, bevel=.01); cyl(0, .045, .25, .066, .03, mat('#fff3dc', .4), bevel=.008); box(0, -.015, 0, .092, .25, .024, '#8a5a1c', .01)


for x, c, r in ((-.72, '#3f6fd1', 5), (-.59, '#3f6fd1', -6), (-.36, '#d9573f', 3), (-.23, '#d9573f', 9), (.17, '#6b3a1c', 0), (.31, '#6b3a1c', -5), (.55, '#e88a9a', 4), (.68, '#e88a9a', -8)):
    group(lambda: schuh(c), BX + x, YB - .25, .16, r, 1.0)
group(lambda: stiefel('#f3b92e'), BX + 1.04, YB - .2, 0, 10, 1.1); group(lambda: stiefel('#f3b92e'), BX + 1.2, YB - .24, 0, -14, 1.1)

# ---------- rechts: Konsole mit Telefon, Bilder, Schirmstaender ----------
KX = 2.28
box(KX, YB - .19, .76, 1.0, .34, .04, mat(OAK, .5, wood=True), .012)
box(KX, YB - .18, .6, .9, .3, .16, mat('#fbe3c0', .55), .01)
for dx in (-.22, .22):
    box(KX + dx, YB - .335, .62, .4, .02, .12, mat('#fff3dc', .5), .01); ball(KX + dx, YB - .355, .68, .018, BRASS, sub=2)
for sx in (-1, 1):
    for dy in (-.3, -.07):
        box(KX + sx * .42, YB + dy, 0, .05, .05, .62, mat('#fbe3c0', .55), .01)
box(KX, YB - .18, .2, .86, .28, .03, mat(OAK, .5, wood=True), .008)
box(KX - .2, YB - .18, .23, .34, .24, .22, mat('#d9a25a', .9, noise=.35, noise_scale=30), .03)
ball(KX + .2, YB - .18, .335, .105, mat('#f28a3c', .7), sub=4)


def telefon():
    m = mat('#d9402f', .3)
    prism([(-.13, 0), (.13, 0), (.09, .1), (-.09, .1)], .18, m, (0, 0, 0), bevel=.014)
    cyl(0, -.095, .042, .042, .02, mat('#fff3dc', .4), rot=(90, 0, 0), bevel=.004)
    cyl(0, -.105, .042, .018, .02, m, rot=(90, 0, 0), bevel=.004)
    tube([(-.14, 0, .135), (-.09, 0, .16), (.09, 0, .16), (.14, 0, .135)], .02, m)
    for sx in (-1, 1):
        ball(sx * .135, 0, .125, .036, m, (1, 1, .8), sub=3)


group(telefon, KX - .22, YB - .2, .8, 6, 1.05)
cyl(KX + .28, YB - .17, .8, .05, .15, mat('#4fa0c2', .3), r2=.065, bevel=.012)
for i in range(11):
    a = i * 2.4
    q = .03 + .012 * i
    hz = 1.22 - .014 * i + .04 * (i % 2)
    px, py = KX + .28 + q * math.cos(a), YB - .17 + q * .7 * math.sin(a)
    tube([(KX + .28, YB - .17, .92), (px, py, hz)], .005, '#4d9a3a')
    ball(px, py, hz, .036, mat(('#ff7f9d', '#ffd23e', '#ff9a3c')[i % 3], .8), (1, 1, .75), sub=2)
picture(KX - .3, YB - .003, 1.5, .46, .58, '#8fd0ff', '#ffe28a')
picture(KX + .2, YB - .003, 1.72, .38, .36, '#ffb38a', '#fff3d6', frame='#fff3dc')
picture(KX + .2, YB - .003, 1.38, .38, .28, '#a9e0b0', '#ffffff', frame='#c98748')
# Schirmstaender
SXX = 1.62
cyl(SXX + .02, YB - .22, 0, .11, .42, mat('#5fae8a', .4), r2=.13, bevel=.014)
for dx, c, r in ((-.04, '#d9573f', -6), (.05, '#3f6fd1', 7)):
    o = cyl(SXX + .02 + dx, YB - .22, .1, .012, .62, mat(c, .8), r2=.05); o.rotation_euler = (0, math.radians(r), 0)
    xx = SXX + .02 + dx * 1.9
    tube([(xx, YB - .22, .7), (xx + r * .003, YB - .22, .82)] + [(xx + r * .003 + (.035 - .035 * math.cos(k * .5)) * (1 if r > 0 else -1), YB - .22, .82 + .035 * math.sin(k * .5)) for k in range(1, 7)], .01, woodv('#8a4b24'))

# Lampe
LXX = -.55
tube([(LXX, .75, 2.32), (LXX, .75, H)], .01, BRASS)
cyl(LXX, .75, 2.12, .24, .2, mat('#ffd98a', .9, emit=.7), r2=.17, bevel=.004)

# ---------- Wohnzimmer hinter der Tuer ----------
WZ = mat('#f0b978', noise=.05)
Y2 = 5.6
box(.8, Y2 + .1, 0, 7, .2, H, WZ, 0)
box(.8, Y2 - .012, 0, 7, .024, .95, mat('#e0955a', noise=.05), 0); box(.8, Y2 - .03, .95, 7, .06, .06, CR, .01); box(.8, Y2 - .03, 0, 7, .06, .12, CR, .01)
box(-2.8, 3.7, 0, .2, 3.9, H, WZ, 0); box(4.4, 3.7, 0, .2, 3.9, H, WZ, 0)
noshadow(box(.8, 3.7, H, 7.4, 4, .1, '#fbe9c8', 0))
for i in range(24):
    box(-2.6 + i * .3, 3.8, -.1, .29, 3.9, .1, woodv(random.choice(('#c98a52', '#bd7e48', '#d0935c')), .5), .004)
sc = mat('#3f8f88', .95, noise=.12, noise_scale=12); sc2 = mat('#4da89f', .95, noise=.1)
SX = 1.05
box(SX, 4.95, .12, 2.1, .9, .34, sc, .1); box(SX, 5.3, .4, 2.1, .3, .62, sc, .13)
for s in (-1, 1):
    box(SX + s * 1.02, 4.92, .12, .28, .95, .58, sc, .12); box(SX + s * .47, 4.88, .44, .9, .76, .16, sc2, .07)
box(SX - .62, 5.05, .62, .42, .16, .4, mat('#ffb03a', .95), .07, 12); box(SX + .55, 5.05, .62, .42, .16, .4, mat('#f26a5a', .95), .07, -10)
box(.55, Y2 - .02, 1.25, 1.0, .05, 1.1, mat('#8fd3ff', .3, emit=.35), 0)      # Fenster
ball(.3, Y2 - .05, 1.95, .16, mat('#ffffff', .8, emit=.3), (1.5, .05, .6), sub=3); ball(.45, Y2 - .052, 2.02, .13, mat('#ffffff', .8, emit=.3), (1.2, .05, .7), sub=3)
for i in range(4):
    ball(.12 + i * .28, Y2 - .05, 1.39, .18, mat('#66b545', .9, emit=.15), (1.1, .06, 1), sub=3)
for dx in (-.5, .5):
    box(.55 + dx, Y2 - .06, 1.2, .09, .12, 1.18, CR, .012)
for zz in (1.2, 2.31):
    box(.55, Y2 - .06, zz, 1.06, .1, .08, CR, .012)
box(.55, Y2 - .062, 1.25, .05, .07, 1.08, CR, .008); box(.55, Y2 - .065, 1.82, .98, .05, .045, CR, .008)
box(.55, Y2 - .13, 1.14, 1.2, .24, .06, CR, .012)
tube([(-.25, Y2 - .14, 2.45), (1.35, Y2 - .14, 2.45)], .02, mat('#8a5a33'))
for s in (-1, 1):
    for i in range(4):
        cyl(.55 + s * (.58 + i * .065), Y2 - .14, 1.02, .045, 1.42, mat('#e2557a' if i % 2 else '#ee7590', .95), r2=.038)
picture(1.5, Y2, 1.5, .62, .5, '#a9e0b0', '#ffffff')
rug(.9, 3.6, 1.1, .7)
cyl(.55, 3.75, .36, .3, .035, mat(OAK, wood=True), bevel=.01); cyl(.55, 3.75, .02, .03, .35, mat('#b5703a', wood=True)); cyl(.55, 3.75, .02, .2, .03, mat('#b5703a', wood=True))
cyl(.55, 3.75, .395, .12, .015, mat('#fff3dc', .3), r2=.15)
for i in range(5):
    cyl(.55 + .055 * math.cos(i * 1.25), 3.75 + .055 * math.sin(i * 1.25), .41, .035, .016, mat('#b87038', .9), bevel=.004)
plant(2.35, 5.1, 1.1)

# ---------- Licht ----------
light_room(sun=(50, 0, 33), power=2.4, ambient=.45, fill=26, y=-.9, h=2.65, warm='#fff0d8')
area(.7, 3.7, 2.65, 2.0, 70, '#fff0d0')
point(LXX, .75, 2.0, 6)

camera((.0, -3.9, 1.45), (.0, 1, 1.12), 30)
render('flur', 'a', {'tuerrahmen': (JX - .02, 1.3, 0), 'links': (-1.55, .3, 0), 'rechts': (1.7, .3, 0), 'mitte': (.1, .3, 0), 'tuer': (DX, 1.75, 0),
                     'wohnzimmer': (DX, 3.0, 0), 'vor_rahmen': (JX - .55, 1.0, 0)})
cam = camera((JX - .1, -.85, 1.3), (JX - .08, 1.7, 1.22), 35)
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = 2.55
cam.data.dof.aperture_fstop = 2.2
render('flur', 'b', {'tuerrahmen': (JX, 1.38, 0), 'links': (JX - .72, 1.0, 0), 'rechts': (JX + .72, 1.0, 0), 'marke_du': (JX - .05, FY, 1.475), 'marke_jule': (JX + .06, FY, 1.375),
                         'marke_neu': (JX - .05, FY, 1.632)})
