"""Opas Zimmer. Ansichten: a = Totale mit offenem Kleiderschrank, b = Blick in den Schrank."""
from bl import *

reset(21)


# ---------- kleine Helfer ----------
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


def wall(x0, x1, y, h, m, holes, t=.2):
    cx = x0
    for a, b, z0, z1 in sorted(holes):
        box((cx + a) / 2, y + t / 2, 0, a - cx, t, h, m, 0)
        if z0 > 0:
            box((a + b) / 2, y + t / 2, 0, b - a, t, z0, m, 0)
        box((a + b) / 2, y + t / 2, z1, b - a, t, h - z1, m, 0)
        cx = b
    box((cx + x1) / 2, y + t / 2, 0, x1 - cx, t, h, m, 0)


def copy(o, x, y, z, rot=None):
    c = o.copy()
    c.location = (x, y, z)
    if rot:
        c.rotation_euler = [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(c)
    return c


BRASS = mat('#e2ab3c', .3, .7)
W1, W2, W3 = '#a4602f', '#8a4b24', '#c27a3f'      # Schrankholz

# ---------- Raum ----------
RW, YB, H = 3.15, 2.2, 2.8
WALL = mat('#8dbfae', noise=.05, noise_scale=1.5)
WX, WW, WZ, WH = 1.98, 1.2, .98, 1.22
wall(-RW - .2, RW + .2, YB, H, WALL, [(WX - WW / 2, WX + WW / 2, WZ, WZ + WH)])
for s in (-1, 1):
    noshadow(box(s * (RW + .1), -.7, 0, .2, 6, H, WALL, 0))
noshadow(box(0, -.7, H, 6.7, 6.2, .1, '#f3e2bf', 0))
CR = mat('#f7ead0', .6)
box(0, YB - .035, H - .1, 2 * RW, .07, .1, CR, .015)
for s in (-1, 1):
    box(s * (RW - .03), -.7, H - .1, .06, 5.7, .1, CR, .015)

# Tapete: Blueten und Rauten im Versatz
pet, dot, dia = mat('#f6e3b4', .95), mat('#e88a5a', .95), mat('#6fa894', .95)
P0 = ball(0, 0, 0, .042, pet, (.55, .1, 1), sub=2)
D0 = cyl(0, 0, 0, .017, .012, dot, rot=(90, 0, 0), seg=12)
R0 = prism([(-.05, 0), (0, -.085), (.05, 0), (0, .085)], .008, dia)
for q in (P0, D0, R0):
    q.location = (0, 50, 0)


def motif(side, u, z, kind):
    def P(o, du, dz, a=0):
        if side == 0:
            c = copy(o, u + du, YB - .002, z + dz, (0, a, 0))
        else:
            c = copy(o, side * (RW - .002), u + du, z + dz, (0, a, 0))
            c.rotation_euler = (0, math.radians(a), math.radians(90))
        if o is D0:
            c.rotation_euler = (math.radians(90), 0, 0 if side == 0 else math.radians(90))
    if kind:
        P(R0, 0, 0)
    else:
        for k in range(5):
            a = k * 72
            P(P0, .045 * math.sin(math.radians(a)), .045 * math.cos(math.radians(a)), a)
        P(D0, 0, 0)


S = .27
for j in range(8):
    z = 1.0 + j * S * .86
    for i in range(int(2 * RW / S) + 1):
        u = -RW + .1 + (i + (j % 2) / 2) * S
        if u < RW - .05 and not (WX - WW / 2 - .1 < u < WX + WW / 2 + .1 and z > WZ - .05 and z < WZ + WH + .1):
            motif(0, u, z, (i + j // 2) % 2)
    for side in (-1, 1):
        for i in range(15):
            u = YB - .12 - (i + (j % 2) / 2) * S
            motif(side, u, z, (i + j // 2) % 2)
# Holztaefelung unten
PA, PB = mat('#b5743c', .55, wood=True), woodv('#c4834a')
box(0, YB - .012, 0, 2 * RW, .024, .84, PB, 0)
box(0, YB - .03, .84, 2 * RW, .07, .05, PA, .012)
box(0, YB - .03, 0, 2 * RW, .06, .14, PA, .012)
for i in range(22):
    box(-RW + .15 + i * .3, YB - .026, .14, .025, .02, .7, woodv('#a8683a'), .006)
for s in (-1, 1):
    box(s * (RW - .012), -.7, 0, .024, 5.8, .84, PB, 0)
    box(s * (RW - .03), -.7, .84, .07, 5.8, .05, PA, .012)
    box(s * (RW - .03), -.7, 0, .06, 5.8, .14, PA, .012)
    for i in range(12):
        box(s * (RW - .026), YB - .3 - i * .3, .14, .02, .025, .7, woodv('#a8683a'), .006)
# Dielen laengs
for i in range(24):
    c = random.choice(('#a9653a', '#9c5c34', '#b06d40', '#a26238'))
    box(-RW + .13 + i * .265, -.7, -.1, .258, 6, .1, woodv(c, .5), .004)
box(0, -.7, -.16, 6.4, 6, .08, '#4a2c1a', 0)

# ---------- Fenster ----------
box(WX, 6.6, -2, 14, .1, 9, mat('#86ccff', 1, emit=.75), 0)
for i in range(6):
    ball(WX - 2.0 + i * .8, 4.6 + (i % 2) * .4, .35 + random.random() * .35, .8, mat('#66b545', .9, noise=.35, noise_scale=3, emit=.22), lumpy=.25, sub=3)
for i in range(4):
    noshadow(ball(WX + .95 + i * .28, 6.2, 2.2 + (i % 2) * .1, .24, mat('#ffffff', 1, emit=.5), sub=3))
F = mat('#fbefd8', .5)
for sx in (-1, 1):
    box(WX + sx * WW / 2, YB, WZ - .02, .09, .16, WH + .06, F, .015)
box(WX, YB + .1, WZ, .06, .05, WH, F, .01)
box(WX, YB + .1, WZ + WH * .62, WW, .04, .04, F, .008)
for zz in (WZ - .03, WZ + WH - .03):
    box(WX, YB + .004, zz, WW + .07, .15, .08, F, .015)
box(WX, YB - .09, WZ - .06, WW + .22, .3, .05, F, .015)
tube([(WX - .92, YB - .12, 2.42), (WX + .92, YB - .12, 2.42)], .022, woodv('#8a4b24'))
VH = mat('#d9573f', .95, noise=.08)
for sx in (-1, 1):
    ball(WX + sx * .95, YB - .12, 2.42, .04, BRASS, sub=3)
    for i in range(6):
        cyl(WX + sx * (.88 - i * .07), YB - .12 - .02 * (i % 2), .52, .05, 1.9, VH if i % 2 else mat('#e86a4c', .95), r2=.042)
    box(WX + sx * .7, YB - .13, 1.2, .46, .14, .06, BRASS, .02)
# Geranie + Kaktus auf der Bank
for dx, pc in ((-.25, '#c9623a'), (.22, '#3f8fc9')):
    cyl(WX + dx, YB - .1, WZ - .01, .06, .12, pc, r2=.08, bevel=.008)
for i in range(16):
    a, q = random.random() * 6.28, random.uniform(0, .11)
    ball(WX - .25 + q * math.cos(a), YB - .1 + q * math.sin(a), WZ + .15 + random.random() * .14, .045, mat('#4fa04a', .8, noise=.3), sub=2, lumpy=.2)
for i in range(7):
    a = i * .9
    ball(WX - .25 + .08 * math.cos(a), YB - .16 + .05 * math.sin(a), WZ + .28 + .04 * (i % 3), .034, mat('#ff5a6a', .8), sub=2, lumpy=.15)
ball(WX + .22, YB - .1, WZ + .2, .08, mat('#5aa860', .8, noise=.2, noise_scale=20), (.8, .8, 1.3), sub=3)
ball(WX + .22, YB - .1, WZ + .315, .026, '#ffd23e', sub=2)

# ---------- Kleiderschrank ----------
SX, SW, SY, SD, SH, SB = -1.5, 1.75, 1.88, .6, 2.12, .16       # Mitte, Breite, Mitte y, Tiefe, Hoehe, Bodenhoehe
wv, wh, win = woodv(W1), mat(W1, .6, wood=True), woodv('#7a4526')
yf = SY - SD / 2
box(SX, SY + SD / 2 - .02, .08, SW, .03, SH - .08, woodv('#b06c3a'), 0)
for i in range(7):
    box(SX - SW / 2 + .14 + i * .245, SY + SD / 2 - .04, SB, .012, .012, SH - SB, '#6b3a1c', 0)
for sx in (-1, 1):
    box(SX + sx * (SW / 2 - .025), SY, .06, .05, SD, SH - .06, wv, .012)
    ball(SX + sx * (SW / 2 - .08), yf + .07, .045, .06, mat(W2, .5), sub=3)
box(SX, SY, .09, SW - .02, SD - .01, SB - .09, wh, .01)
box(SX, yf + .01, .07, SW + .02, .04, .1, mat(W2, .55, wood=True), .012)
box(SX, SY, SH - .05, SW, SD, .05, wh, .01)
box(SX, SY - .02, SH - .01, SW + .12, SD + .08, .07, mat(W2, .55, wood=True), .025)
prism([(-.8, 0), (.8, 0), (.62, .07), (.3, .1), (.12, .2), (-.12, .2), (-.3, .1), (-.62, .07)], .06, mat(W1, .55, wood=True), (SX, yf + .03, SH + .05), bevel=.012)
for r, a in ((.045, 0),):
    ball(SX, yf - .004, SH + .14, r, mat(W3, .5), (1, .4, 1), sub=3)
for sx in (-1, 1):
    ball(SX + sx * .14, yf - .002, SH + .1, .035, mat(W3, .5), (1.8, .3, .7), sub=3)
FACH = 1.78                                                     # Hutfach
box(SX, SY + .02, FACH, SW - .1, SD - .06, .03, wh, .006)
DIV = SX + .14                                                  # Trennwand: links Maentel, rechts frei
box(DIV, SY + .02, SB, .03, SD - .06, FACH - SB, wv, .006)
box((DIV + SX + SW / 2) / 2, SY + .02, 1.42, SX + SW / 2 - DIV - .05, SD - .08, .028, wh, .006)
tube([(SX - SW / 2 + .04, SY, 1.68), (DIV, SY, 1.68)], .016, BRASS)


def mantel(c, L=1.1, kragen='#6b3f22', w=.2):
    """Haengt an der Stange (z=0), schmal in x, von der Seite gesehen leicht gedreht."""
    m = mat(c, .95, noise=.12, noise_scale=9)
    tube([(0, 0, .02), (0, 0, -.15)], .007, mat('#c9d3dc', .3, .6))
    o = cyl(0, 0, -.12 - L, 1.08, L - .09, m, r2=.94, seg=28); o.scale = (w, .1, 1)
    ball(0, 0, -.215, 1, m, (w * 1.02, .095, .085), sub=4)
    for s in (-1, 1):
        a = cyl(s * w * 1.02, -.01, -.9, .054, .68, m, r2=.064, seg=24)
        a.rotation_euler = (0, math.radians(-s * 4), 0)
        ball(s * (w * 1.02 - .024), -.01, -.222, .0645, m, sub=3)
        a = cyl(s * (w * 1.02 + .024), -.01, -.93, .061, .06, mat(kragen, .9), seg=24, bevel=.006)
        a.rotation_euler = (0, math.radians(-s * 4), 0)
    k = mat(kragen, .95)
    for s in (-1, 1):
        prism([(0, 0), (s * .085, .03), (s * .06, .115), (s * .012, .125)], .03, k, (0, -.088, -.3), (-10, 0, 0), bevel=.006)
    box(0, -.108, -.1 - L, .012, .016, L - .24, mat(kragen, .9), .004)
    for i in range(4):
        ball(.03, -.112, -.42 - i * .15, .015, BRASS, sub=2)
    for s in (-1, 1):
        box(s * w * .5, -.105, -.78, .1, .02, .035, k, .008)


for i, (c, L, k) in enumerate((('#3f6fa8', 1.12, '#28497a'), ('#c9502f', .98, '#8a2f1c'), ('#c99a4e', 1.2, '#7a5224'), ('#4f8a5a', 1.04, '#2f5c3a'))):
    group(lambda: mantel(c, L, k, .165), SX - .665 + i * .19, SY + .09 - .17 * (i % 2), 1.69, (-8, 12, -6, 14)[i])
# Schal ueber dem gelben Mantel
for i in range(8):
    box(SX - .235 + (i % 2) * .0, SY - .05, 1.0 + i * .06, .09, .02, .06, mat('#f3c24a' if i % 2 else '#d9573f', .95), .006)
# unten links: Schuhe, Koffer
def schuh(c='#6b3a1c'):
    m = mat(c, .3)
    ball(0, -.05, .045, .06, m, (.75, 1.4, .75), sub=3)
    box(0, .07, .01, .085, .13, .1, m, .03)
    box(0, -.02, 0, .09, .25, .022, '#2f2018', .01)


for x, r in ((-.72, 6), (-.6, -4)):
    group(schuh, SX + x, SY - .08, SB, r)
box(SX - .24, SY + .05, SB, .52, .2, .3, mat('#b5703a', .6, noise=.1), .03)
for dx in (-.16, .16):
    box(SX - .24 + dx, SY + .05, SB, .035, .21, .305, mat('#7a4526', .6), .008)
tube([(SX - .31, SY + .02, SB + .3), (SX - .3, SY + .02, SB + .345), (SX - .18, SY + .02, SB + .345), (SX - .17, SY + .02, SB + .3)], .011, '#7a4526')
# Hutfach
def hut(c, band):
    m = mat(c, .95, noise=.1)
    cyl(0, 0, 0, .165, .014, m, bevel=.005)
    cyl(0, 0, .01, .105, .115, m, r2=.09, bevel=.02)
    cyl(0, 0, .014, .108, .032, mat(band, .9), r2=.105)


group(lambda: hut('#7d8f9c', '#2f3550'), SX - .6, SY - .06, FACH + .03, 0)
group(lambda: hut('#c99a4e', '#8a2f1c'), SX - .22, SY - .04, FACH + .03, 10)
cyl(SX + .2, SY, FACH + .03, .16, .16, mat('#e88a9a', .7), bevel=.008)
cyl(SX + .2, SY, FACH + .16, .168, .05, mat('#fbe3c0', .7), bevel=.008)
for i, c in enumerate(('#d9573f', '#f3c24a', '#4f8fc0')):
    box(SX + .6, SY, FACH + .03 + i * .06, .34 - i * .02, .32, .056, mat(c, .95, noise=.1, noise_scale=20), .022)
# rechtes Fach oben: gefaltete Pullover, Zigarrenkiste
for i, c in enumerate(('#4f8a5a', '#fbe3c0', '#c9502f')):
    box(DIV + .2, SY, 1.448 + i * .065, .28, .32, .06, mat(c, .95, noise=.1, noise_scale=20), .024)
box(DIV + .54, SY - .03, 1.448, .24, .22, .09, mat('#c98748', .5, wood=True), .01)
box(DIV + .54, SY - .145, 1.47, .1, .006, .045, '#f3c24a', 0)
cyl(DIV + .54, SY - .02, 1.538, .045, .1, mat('#4f8fc0', .3), r2=.05, bevel=.006)
# kleine Schrankleuchte, damit man hineinsieht
point(SX + .5, yf - .1, 1.36, 5, '#ffe2b0', .1)
point(SX - .3, yf - .25, 1.5, 5, '#ffe2b0', .1)


def tuerblatt(spiegel):
    """Band bei x=0, Blatt nach +x, sichtbar ist die Innenseite -y."""
    w = SW / 2 - .01
    box(w / 2, 0, .1, w, .04, SH - .14, wv, .012)
    box(w / 2, -.024, .2, w - .16, .012, SH - .36, woodv('#b87038'), .008)
    for z in (.3, 1.75):
        cyl(.0, -.01, z, .016, .12, BRASS, bevel=.004)
    if spiegel:
        o = cyl(w / 2, -.033, 1.12, 1, .012, BRASS, rot=(90, 0, 0), seg=48); o.scale = (.215, .47, 1)
        o = cyl(w / 2, -.042, 1.12, 1, .012, mat('#a9d3dd', .32, .3), rot=(90, 0, 0), seg=48); o.scale = (.185, .44, 1)
        tube([(.16, -.07, .56), (w - .16, -.07, .56)], .01, BRASS)
        for i, c in enumerate(('#d9573f', '#4f8fc0', '#f3c24a', '#4f8a5a')):
            prism([(-.028, 0), (.028, 0), (.036, -.27), (0, -.32), (-.036, -.27)], .014, mat(c, .9), (.22 + i * .135, -.075, .575))
    else:
        for i, (x, z, c1, c2, r) in enumerate(((.27, 1.52, '#86ccff', '#ffe28a', -5), (.6, 1.6, '#ffb38a', '#fff3d6', 4), (.42, 1.28, '#a9e0b0', '#ffffff', 3))):
            q = box(x, -.034, z, .26, .008, .185, '#fbefd8', .002); q.rotation_euler = (0, math.radians(r), 0)
            q = box(x, -.04, z + .02, .22, .006, .145, c1, 0); q.rotation_euler = (0, math.radians(r), 0)
            ball(x + .05, -.043, z + .115, .022, c2, (1, .1, 1), sub=2)
            prism([(-.1, 0), (.1, 0), (.02, .06), (-.03, .035)], .005, c2, (x, -.044, z + .024))
        ball(w / 2, -.05, 1.12, .022, BRASS, sub=2)       # Haken mit Schiebermuetze + Stock
        tube([(w / 2 + .0, -.06, .32), (w / 2, -.06, 1.06)] + [(w / 2 + .05 - .05 * math.cos(k * .4), -.06, 1.06 + .05 * math.sin(k * .4)) for k in range(1, 8)], .013, woodv('#6b3a1c'))
        ball(w / 2, -.06, .32, .02, '#2f2018', sub=2)


bl_l = group(lambda: tuerblatt(True), SX - SW / 2 + .02, yf - .02, 0, 62)
bl_l[0].parent.scale = (-1, 1, 1)                             # gespiegelt
bl_r = group(lambda: tuerblatt(False), 0, 0, 0, 0)
e = bl_r[0].parent
e.location = (SX + SW / 2 - .02, yf - .02, 0)
e.rotation_euler = (0, 0, math.radians(-62))
# Koffer + Schachteln auf dem Schrank
box(SX + .52, SY + .02, SH + .06, .6, .4, .22, mat('#c98a4b', .6, noise=.1), .035)
for dx in (-.18, .18):
    box(SX + .52 + dx, SY + .02, SH + .06, .04, .41, .225, mat('#7a4526', .6), .008)
box(SX - .52, SY, SH + .06, .42, .34, .16, mat('#4f8fc0', .8), .015); box(SX - .52, SY, SH + .2, .44, .36, .05, mat('#fbe3c0', .8), .01)

# ---------- Kommode mit Radio ----------
KX, KY = .42, 1.93
KM, KV = mat('#c27a3f', .55, wood=True), mat('#d18a4c', .55, wood=True)
box(KX, KY, .1, .98, .44, .72, KM, .02)
box(KX, KY - .01, .82, 1.06, .5, .045, mat(W2, .5, wood=True), .015)
for sx in (-1, 1):
    for sy in (-1, 1):
        cyl(KX + sx * .42, KY + sy * .16, 0, .022, .11, mat(W2, .5), r2=.035)
for j in range(3):
    box(KX, KY - .225, .13 + j * .23, .92, .03, .21, KV, .012)
    for sx in (-1, 1):
        ball(KX + sx * .26, KY - .255, .235 + j * .23, .024, BRASS, sub=3)
# Haekeldecke
o = cyl(KX, KY - .02, .866, 1, .005, mat('#fbefd8', .95), seg=40); o.scale = (.42, .23, 1)
for i in range(18):
    a = i / 18 * 6.283
    cyl(KX + .42 * math.cos(a), KY - .02 + .23 * math.sin(a), .866, .032, .005, mat('#fbefd8', .95), seg=14)


def radio():
    box(0, 0, .01, .5, .2, .31, mat('#a4532a', .35, wood=True), .055, seg=6)
    box(0, -.095, .035, .45, .02, .26, mat('#8a3f1e', .4), .008)
    box(-.09, -.106, .1, .24, .012, .18, mat('#f0cf8a', .95, noise=.2, noise_scale=60), .02)
    for i in range(7):
        box(-.185 + i * .032, -.114, .105, .007, .008, .17, mat('#8a4b24', .6), .002)
    box(.125, -.106, .17, .15, .012, .105, mat('#ffe2a0', .4, emit=.8), .01)
    for i in range(6):
        box(.07 + i * .022, -.114, .225, .003, .003, .03, '#6b3a1c', 0)
    box(.135, -.115, .18, .004, .004, .085, '#e0301f', 0)
    for dx in (-.0, .075, .15):
        cyl(.05 + dx, -.115, .055, .024, .025, mat('#f7e2b4', .4), rot=(90, 0, 0), bevel=.005)
    for sx in (-1, 1):
        box(sx * .19, 0, 0, .05, .16, .02, '#5a2f18', .005)
    tube([(.18, .06, .31), (.32, .08, .68)], .004, '#c9d3dc'); ball(.32, .08, .68, .01, '#c9d3dc', sub=2)


group(radio, KX - .1, KY, .868, 4)
# Foto + Tasse auf der Kommode
def stehfoto():
    box(0, 0, 0, .15, .02, .2, BRASS, .008)
    box(0, -.01, .02, .11, .008, .16, '#f3dcb0', 0)
    ball(0, -.014, .115, .024, '#ffffff', (1, .15, 1), sub=2)
    ball(0, -.014, .055, .034, '#3f6fa8', (1, .1, .9), sub=2)


group(stehfoto, KX + .33, KY + .02, .868, -14)
cyl(KX + .3, KY - .14, .868, .032, .07, mat('#4f8fc0', .3), r2=.038, bevel=.005)

# Bilderwand ueber der Kommode
def foto(x, z, w, h, leute, bg='#efd2a0', rahmen='#8a4b24'):
    box(x, YB - .02, z, w, .045, h, mat(rahmen, .45, wood=True), .014)
    box(x, YB - .042, z + .03, w - .06, .012, h - .06, '#fbefd8', 0)
    box(x, YB - .047, z + .055, w - .11, .012, h - .11, bg, 0)
    n = len(leute)
    for i, c in enumerate(leute):
        px = x + (i - (n - 1) / 2) * (w - .16) / max(n, 1.6)
        r = min(.034, h * .11)
        prism([(-r * 1.3, 0), (r * 1.3, 0), (r * .8, r * 2), (-r * .8, r * 2)], .006, c, (px, YB - .056, z + .058))
        ball(px, YB - .056, z + .058 + r * 2.8, r, '#fffaf0', (1, .12, 1), sub=2)


foto(KX - .24, 1.62, .46, .36, ('#3f6fa8', '#d9573f', '#4f8a5a'))
foto(KX + .24, 1.7, .3, .38, ('#2f3550',), '#d8c7a4', '#e2ab3c')
foto(KX - .34, 2.06, .28, .3, ('#c9502f', '#f3c24a'), '#c4dbe0', '#e2ab3c')
foto(KX + .05, 2.14, .34, .28, ('#4f8fc0', '#e88a9a'), '#efd2a0')
foto(KX + .42, 2.16, .24, .26, ('#4f8a5a',), '#f3d9c0', '#c27a3f')

# ---------- Ohrensessel ----------
def sessel():
    c, c2 = mat('#c24632', .95, noise=.1, noise_scale=10), mat('#d85a40', .95, noise=.08, noise_scale=10)
    box(0, .02, .14, .74, .72, .24, c, .06, seg=5)
    box(0, -.05, .36, .54, .62, .15, c2, .06, seg=5)
    o = box(0, .33, .3, .68, .2, .85, c, .09, seg=5); o.rotation_euler = (math.radians(-9), 0, 0)
    o = box(0, .23, .46, .5, .12, .6, c2, .055, seg=5); o.rotation_euler = (math.radians(-9), 0, 0)
    for sx in (-1, 1):
        box(sx * .35, -.02, .2, .16, .7, .42, c, .07, seg=5)
        cyl(sx * .35, -.35, .5, .085, .05, c2, rot=(90, 0, 0), bevel=.015)
        o = box(sx * .33, .25, .74, .1, .26, .38, c, .045, seg=5); o.rotation_euler = (math.radians(-9), 0, 0)
        for sy in (-.28, .3):
            cyl(sx * .29, sy, 0, .022, .15, mat(W2, .5), r2=.034)
    for i in range(3):
        for j in range(2):
            ball(-.14 + i * .14, .172 + j * .03 - .012, .72 + j * .16, .014, BRASS, sub=2)
    # Granny-Decke ueber der Lehne
    cols = ('#f3c24a', '#4f8fc0', '#fbefd8', '#4f8a5a', '#e88a9a', '#e88a5a')
    for j in range(4):
        for i in range(3):
            x, z = .02 + i * .11, 1.08 - j * .11
            k = cols[(i * 2 + j) % 6]
            o = box(x, .185 + (z - .75) * .16 - .02, z - .055, .108, .018, .108, mat(k, .98), .006); o.rotation_euler = (math.radians(-9), 0, 0)
            o = box(x, .173 + (z - .75) * .16 - .02, z - .025, .05, .012, .05, mat(cols[(i * 2 + j + 2) % 6], .98), .004); o.rotation_euler = (math.radians(-9), 0, 0)
    o = box(-.17, .06, .5, .32, .13, .3, mat('#f3c24a', .95, noise=.1), .06, 14, seg=5); o.rotation_euler = (math.radians(-18), 0, math.radians(12))


group(sessel, 2.08, 1.22, 0, -30, 1.12)
# Stehlampe + Beistelltisch
LX, LY = 2.82, 1.62
cyl(LX, LY, 0, .16, .035, mat(W2, .5), bevel=.01); cyl(LX, LY, 0, .02, 1.6, BRASS)
cyl(LX, LY, 1.5, .25, .3, mat('#ffd98a', .9, emit=.9), r2=.15)
for i in range(20):
    a = i / 20 * 6.283
    ball(LX + .25 * math.cos(a), LY + .25 * math.sin(a), 1.49, .018, '#d9573f', sub=1)
point(LX, LY - .05, 1.5, 9)
TX, TY = 1.28, 1.42
cyl(TX, TY, .5, .22, .03, mat('#c27a3f', .5, wood=True), bevel=.01); cyl(TX, TY, .04, .025, .47, mat(W2, .5)); cyl(TX, TY, 0, .15, .05, mat(W2, .5), r2=.06, bevel=.01)
cyl(TX + .06, TY - .06, .53, .07, .01, mat('#fbefd8', .3), r2=.08); cyl(TX + .06, TY - .06, .54, .032, .07, mat('#fbefd8', .3), r2=.045, bevel=.004); cyl(TX + .06, TY - .06, .605, .038, .003, '#5a2f18')
box(TX - .08, TY + .05, .53, .17, .12, .035, mat('#4f8a5a', .7), .006, 14); box(TX - .075, TY + .05, .565, .16, .11, .03, mat('#d9573f', .7), .006, -6)

# Teppich
rug(.35, .25, 1.75, .98, c='#b5402f', c2='#f0c878')
for i in range(26):
    a = i / 26 * 6.283
    ball(.35 + 1.57 * math.cos(a), .25 + .88 * math.sin(a), .026, .045, mat('#3f8f88', 1), (1, 1, .12), sub=2)
for i in range(12):
    a = i / 12 * 6.283
    ball(.35 + .75 * math.cos(a), .25 + .4 * math.sin(a), .031, .07, mat('#f0c878', 1), (1.2, .7, .08), sub=2)
o = cyl(.35, .25, .012, 1, .022, mat('#3f8f88', 1), seg=48); o.scale = (.42, .22, 1)
# Pantoffeln
def pantoffel():
    ball(0, -.02, .04, .075, mat('#4f8fc0', .95, noise=.15, noise_scale=20), (.75, 1.15, .62), sub=3)
    o = cyl(0, .06, 0, 1, .025, mat('#f0c878', .95), seg=24); o.scale = (.058, .12, 1)


group(pantoffel, 1.5, .72, .025, 62, 1.15); group(pantoffel, 1.56, .56, .025, 78, 1.15)
# Zeitungskorb rechts, Pflanze links
cyl(2.75, .75, 0, .16, .26, mat('#d9a25a', .9, noise=.3, noise_scale=30), r2=.2, bevel=.012)
for i in range(4):
    o = cyl(2.68 + i * .05, .75, .1, .03, .36, mat('#fbefd8' if i % 2 else '#e6d6b4', .9)); o.rotation_euler = (0, math.radians(-8 + i * 6), 0)

# ---------- Licht ----------
light_room(sun=(52, 0, 34), power=2.5, ambient=.44, fill=30, y=-.6, warm='#fff0d6')
area(WX, YB - .02, 1.65, 1.0, 16, '#e6f3ff', rot=(90, 0, 180))

FREI = (DIV + SX + SW / 2 - .05) / 2                      # Mitte des freien Fachs
camera((.0, -4.2, 1.48), (0, 1, 1.13), 30)
A = {'schrank': (SX + .1, 1.0, 0), 'opa': (.72, .55, 0), 'du': (-.4, .3, 0), 'links': (-1.75, .2, 0), 'rechts': (1.7, .1, 0), 'mitte': (.2, .2, 0),
     'sessel': (2.0, 1.0, 0), 'fenster': (WX - .55, 1.3, 0), 'kommode': (KX, 1.45, 0),
     'prothese': (FREI, SY - .08, SB), 'kruecken': (FREI, SY - .02, SB), 'schrankboden': (SX, SY - .1, SB)}
render('opazimmer', 'a', A)
camera((SX + .12, -1.3, 1.12), (SX + .1, 2, 1.0), 33)
render('opazimmer', 'b', {'schrankinnen': (SX, SY - .15, SB), 'prothese': (FREI, SY - .08, SB), 'kruecken': (FREI, SY - .02, SB),
                          'kruecken2': (FREI + .16, SY, SB), 'davor': (SX + .2, yf - .55, 0), 'links': (SX - .8, yf - .6, 0), 'rechts': (SX + 1.0, yf - .6, 0)})


# ==================== Folge 15 "Montag": Ansicht f = Fruehstueck an Opas Bett (nur mit --view f gebaut) ====================
# Bett laengs x, Kopfende rechts, kein Fussbrett: Opas Stiefel ragen links heraus bis fast an den Tisch. Opa, Decke, Geschirr in Bewegung kommen aus der Engine.
BX0, BX1, BY, BZF = -.22, 1.62, -.06, .56                            # Matratze x von/bis, Mitte y, Oberkante
FTX, FTY = -1.22, -.2                                                # Tischmitte, Platte .72, Radius .5
if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] == 'f':
    HB = mat('#9a5a30', .5, wood=True)
    for y in (BY - .5, BY + .5):
        box((BX0 + BX1) / 2, y, .2, BX1 - BX0, .05, .17, HB, .015)
        for x in (BX0 + .06, BX1 - .03):
            cyl(x, y, 0, .035, .24 if x < 0 else .3, HB, bevel=.006)
    box(BX1 + .03, BY, .1, .07, 1.08, .98, HB, .03); box(BX1 + .03, BY, 1.04, .1, 1.14, .07, mat('#7a4526', .5), .025)
    box((BX0 + BX1) / 2, BY, .33, BX1 - BX0, .98, BZF - .33, mat('#f2ecdc', .95, noise=.05, noise_scale=12), .07, seg=5)
    for i in range(6):
        box(BX0 - .001, BY - .38 + i * .15, .37, .012, .05, .16, mat('#86a6c4', .95), 0)
    o = box(BX1 - .3, BY, BZF - .03, .44, .74, .17, mat('#ffffff', .95, noise=.04, noise_scale=8), .08, seg=6); o.rotation_euler = (0, math.radians(-12), 0)
    # Tisch mit Decke und Fruehstueck
    cyl(FTX, FTY, .685, .5, .035, mat('#c27a3f', .5, wood=True), bevel=.01, seg=56); cyl(FTX, FTY, .06, .045, .63, mat(W2, .5)); cyl(FTX, FTY, 0, .26, .06, mat(W2, .5), r2=.08, bevel=.012)
    cyl(FTX, FTY, .716, .505, .008, mat('#fbefd8', .95, noise=.05), seg=56)
    for i in range(28):
        a = i / 28 * 6.283
        box(FTX + .505 * math.cos(a), FTY + .505 * math.sin(a), .62, .008, .112, .104, mat('#fbefd8' if i % 2 else '#d9573f', .95), .002, math.degrees(a))
    WE, BL = mat('#ffffff', .25), mat('#4f8fc0', .3)
    for x, y in ((FTX - .28, FTY - .04), (FTX + .02, FTY + .26)):         # Teller mit Brot
        cyl(x, y, .724, .07, .012, WE, r2=.11, seg=32); box(x, y, .738, .1, .09, .02, mat('#c98748', .9, noise=.3, noise_scale=20), .012, 20); box(x, y, .757, .085, .075, .008, mat('#c03a4a', .3), .004, 20)
    for x, y in ((FTX - .12, FTY + .24), (FTX + .24, FTY + .24)):         # Tassen
        cyl(x, y, .724, .032, .075, BL, r2=.04, seg=24, bevel=.004); tube([(x + .036, y, .785), (x + .066, y, .775), (x + .062, y, .745), (x + .034, y, .74)], .007, BL); cyl(x, y, .79, .034, .004, '#6b3a1c', seg=20)
    cyl(FTX - .02, FTY - .06, .724, .075, .15, BL, r2=.055, seg=30, bevel=.012); ball(FTX - .02, FTY - .06, .885, .02, BL, sub=2)             # Kanne
    tube([(FTX - .09, FTY - .06, .77), (FTX - .14, FTY - .06, .83), (FTX - .155, FTY - .06, .87)], .013, BL); tube([(FTX + .04, FTY - .06, .85), (FTX + .1, FTY - .06, .84), (FTX + .09, FTY - .06, .77), (FTX + .05, FTY - .06, .76)], .01, BL)
    cyl(FTX + .2, FTY - .22, .724, .1, .05, mat('#d9a25a', .9, noise=.3, noise_scale=30), r2=.14, seg=24)
    for i in range(5):
        ball(FTX + .2 + .06 * math.cos(i * 1.26), FTY - .22 + .06 * math.sin(i * 1.26), .785, .05, mat('#d08a45', .8, noise=.25, noise_scale=10), (1.2, .9, .75), sub=3)
    cyl(FTX - .2, FTY - .26, .724, .035, .07, mat('#b8303f', .2), seg=20); cyl(FTX - .2, FTY - .26, .792, .038, .018, mat('#f3c24a', .4), seg=20)
    for i, (x, y) in enumerate(((FTX - .84, FTY), (FTX + .5, FTY + .62))):      # Hocker, Sitz .45
        cyl(x, y, .41, .17, .04, mat('#c27a3f', .5, wood=True), bevel=.012)
        for a in (.8, 2.4, 3.9, 5.5):
            o = cyl(x + .12 * math.cos(a), y + .12 * math.sin(a), 0, .016, .42, mat(W2, .5)); o.scale = (1, 1, 1)
    # Morgenlicht, etwas heller als a
    import bl; bl._world('#fff7ea', '#fff4e2', .6)
    render('opazimmer', 'f', {'opa': (.18, BY, BZF), 'tisch': (FTX, FTY, .724), 'du': (FTX + .5, FTY + .62, 0), 'mama': (FTX - .84, FTY, 0)}, exposure=.2)
