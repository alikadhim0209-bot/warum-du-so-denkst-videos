"""Tante Irmis Stube im Gartenhaus, Abend. Ansicht a = alles, vier Waende eingerichtet.
Raum: x -2.1..2.1, y -1.8..1.8, z 0..2.45. Fernseher links (schaut nach +x), Ohrensessel rechts (schaut nach -x), Tuer hinten, Fenster hinten rechts und links vorn.
VORN = alles an der vierten Wand (y = -1.8): wirft keinen Schatten und laesst sich mit vorn(False) ausblenden, dann darf die Kamera davor stehen."""
from bl import *
import bl
from mathutils import Matrix

reset(31)


# ---------- Helfer ----------
def place(f, x=0, y=0, z=0, rot=0, s=1.0):
    """f() baut im Ursprung (Vorderseite -y); danach alles gemeinsam verschieben/drehen."""
    old = set(bpy.data.objects)
    f()
    bpy.context.view_layer.update()
    new = [o for o in bpy.data.objects if o not in old]
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o in new:
        o.matrix_basis = T @ o.matrix_basis
    return new


def noshadow(o):
    o.visible_shadow = o.visible_diffuse = False
    return o


def woodv(c, rough=.62):
    m = mat(c, rough + .001, wood=True)
    for n in m.node_tree.nodes:
        if n.type == 'MAPPING':
            n.inputs['Scale'].default_value = (9, 9, 1)
    return m


def tilt(o, x=0, y=0, z=0):
    o.rotation_euler = [math.radians(a) for a in (x, y, z)]
    return o


def scheibe(x, y, z, r, m, t=.01, sx=1, sz=1, seg=36):
    o = cyl(x, y, z - t / 2, r, t, m, rot=(90, 0, 0), seg=seg)
    o.scale = (sx, sz, 1)
    return o


RX, RY, H = 2.1, 1.8, 2.45
BRASS = mat('#e2ab3c', .3, .7)
BRETT = ('#e2ac6c', '#dba363', '#e8b577', '#d59b5c')                   # Wandbretter, honigfarben
WEISS, ROT, PETROL, CREME = '#fbefd8', '#d9513f', '#2f8f96', '#fff3dc'
DX, DW, DH = -.5, .9, 2.0                                              # Tuer: Mitte x, Breite, Hoehe der Oeffnung
FX, FW, FZ, FH = 1.2, .92, 1.0, 1.02                                   # Fenster hinten
GY, GW = -.72, .74                                                     # Fenster in der linken Wand (Mitte y, Breite)


def wand(L, holes=()):
    """Bretterwand, Oberflaeche in y=0, Blick nach -y. holes = (u0, u1, z0, z1)"""
    R, n = .175, 14
    for a, b, z0, z1 in ([(-L / 2, L / 2, 0, H)] if not holes else []):
        box(0, .13, 0, L + .3, .14, H, '#8a5a30', 0)
    cx = -L / 2 - .15
    for a, b, z0, z1 in sorted(holes):
        box((cx + a) / 2, .13, 0, a - cx, .14, H, '#8a5a30', 0)
        if z0 > 0:
            box((a + b) / 2, .13, 0, b - a, .14, z0, '#8a5a30', 0)
        box((a + b) / 2, .13, z1, b - a, .14, H - z1, '#8a5a30', 0)
        cx = b
    if holes:
        box((cx + L / 2 + .15) / 2, .13, 0, L / 2 + .15 - cx, .14, H, '#8a5a30', 0)
    for j in range(n):
        z = j * R
        seg = [(-L / 2, L / 2)]
        for a, b, z0, z1 in holes:
            if z + R > z0 + .02 and z < z1 - .02:
                seg = [q for s in seg for q in ((s[0], min(s[1], a)), (max(s[0], b), s[1])) if q[1] - q[0] > .02]
        for a, b in seg:
            box((a + b) / 2, .03, z + .002, b - a, .06, R - .004, mat(random.choice(BRETT), .7, wood=True), .012)
    # Fussleiste, Deckenleiste
    x = -L / 2
    for a, b, z0, z1 in sorted(holes):
        if z0 == 0:
            box((x + a - .07) / 2, -.015, 0, a - .07 - x, .04, .11, mat(WEISS, .6), .01)
            x = b + .07
    box((x + L / 2) / 2, -.015, 0, L / 2 - x, .04, .11, mat(WEISS, .6), .01)
    box(0, -.03, H - .1, L, .07, .1, mat('#a8683a', .6, wood=True), .015)


# ---------- Raum ----------
place(lambda: wand(2 * RX, [(DX - DW / 2, DX + DW / 2, 0, DH), (FX - FW / 2, FX + FW / 2, FZ, FZ + FH)]), 0, RY)
LI = place(lambda: wand(2 * RY, [(GY - GW / 2, GY + GW / 2, 1.12, 1.98)]), -RX, 0, 0, 90)
RE = place(lambda: wand(2 * RY), RX, 0, 0, -90)
for o in LI + RE:
    o.visible_shadow = False
VORN = place(lambda: wand(2 * RX), 0, -RY, 0, 180)
# Dielen
for i in range(17):
    box(-RX + .12 + i * .247, 0, -.1, .24, 2 * RY + .1, .1, woodv(random.choice(('#b5723f', '#aa6838', '#bd7a46', '#b06d3c')), .7), .004)
box(0, 0, -.18, 4.6, 4.0, .08, '#5a3a22', 0)
# Decke: Bretter und Balken, lassen Licht durch
noshadow(box(0, 0, H, 4.6, 4.0, .08, mat('#e6bd80', .8, wood=True), 0))
for y in (-1.1, 0, 1.1):
    noshadow(box(0, y, H - .13, 4.2, .13, .14, mat('#a8683a', .65, wood=True), .02))

# ---------- Draussen: blaue Daemmerung ----------
sky = mat('#3c5fb4', 1, emit=.62)
box(0, 17, -3, 50, .1, 16, sky, 0)
box(-15, 4, -3, .1, 30, 14, sky, 0)
for i, (c, z, h) in enumerate((('#5a74c4', .8, 1.6), ('#8a86cc', .3, 1.2), ('#c98fb8', -.2, 1.0))):
    box(0, 16.9 - i * .05, z, 50, .05, h, mat(c, 1, emit=.6), 0)
    box(-14.9 + i * .05, 4, z, .05, 30, h, mat(c, 1, emit=.6), 0)
box(0, 11, -.22, 44, 18.0, .06, mat('#2f6a5e', .95, noise=.3, noise_scale=1.5, emit=.05), 0)
box(-9, 0, -.22, 13.5, 20, .061, mat('#2f6a5e', .95, noise=.3, noise_scale=1.5, emit=.05), 0)
lm = mat('#3a7a62', .95, noise=.35, noise_scale=4, emit=.1)
for i in range(11):
    ball(-7 + i * 1.35, 7.5 + (i % 3) * .5, .25, 1.0 + .25 * (i % 2), lm, lumpy=.25, sub=3)
for i in range(8):
    ball(-7.5 - (i % 2) * .5, -5 + i * 1.4, .3, 1.05, lm, lumpy=.25, sub=3)


def haupthaus():                                                      # das Haus der Familie, ein paar Fenster leuchten
    w = mat('#6f6f9c', .9, emit=.1)
    box(0, 0, 0, 5.6, .3, 3.6, w, 0)
    prism([(-3.1, 0), (3.1, 0), (0, 2.0)], .4, mat('#5a3f66', .9, emit=.08), (0, 0, 3.6))
    for x, z, an in ((-1.8, .6, 1), (0, .6, 1), (1.8, .6, 0), (-1.8, 2.2, 0), (0, 2.2, 1), (1.8, 2.2, 1)):
        box(x, -.17, z, .95, .05, 1.0, mat('#ffd98a', emit=1.5) if an else mat('#39457c', emit=.3), 0)
        box(x, -.21, z, .06, .04, 1.0, '#e6e2f0', 0); box(x, -.21, z + .5, .95, .04, .06, '#e6e2f0', 0)


place(haupthaus, -2.3, 10.6, -.2)
for x, y, z in ((-3.4, 9, 6.2), (-1.0, 9, 6.7), (1.6, 9, 5.7), (.2, 9, 4.9), (3.4, 9, 5.2)):
    ball(x, y + 6, z, .035, mat('#ffffff', emit=2), sub=1)
box(DX, RY + .55, -.12, 1.5, .8, .1, mat('#a8794c', .8, wood=True), .01)     # Stufe vor der Tuer
for i in range(5):
    o = cyl(DX - .12 - i * .3, 2.85 + i * .72, -.17, .27, .04, mat('#8f93b5', .9)); o.scale = (1, .8, 1)
for i in range(7):                                                     # Lichterkette im Garten
    ball(-3.4 + i * .75, 5.2, 2.0 - .3 * math.sin(i / 6 * math.pi), .05, mat('#ffd98a', emit=3), sub=2)
tube([(-3.4 + i * .375, 5.2, 2.05 - .3 * math.sin(i / 12 * math.pi)) for i in range(13)], .009, '#2f3550')
noshadow(ball(RX - .28, 8, 3.4, .42, mat('#fff3c4', 1, emit=1.1), sub=3))       # Mond

# ---------- Tuer ----------
R0 = mat(WEISS, .55)
for x in (DX - DW / 2 - .045, DX + DW / 2 + .045):
    box(x, RY + .06, 0, .1, .22, DH + .04, R0, .012)
box(DX, RY + .06, DH, DW + .19, .22, .1, R0, .012)
box(DX, RY + .08, -.01, DW, .24, .03, mat('#8a5a30', .6, wood=True), .006)


def tuerblatt():
    """Angel bei x=0, Blatt nach +x, Innenseite -y"""
    w = DW - .02
    m = mat(PETROL, .6)
    box(w / 2, 0, .02, w, .045, DH - .04, m, .01)
    for s in (-1, 1):
        for i in range(4):
            box(.11 + i * .22, s * .026, .06, .2, .012, .92, mat('#3aa0a6', .6), .006)
        box(w / 2, s * .026, 1.08, .56, .012, .72, mat('#ffd98a' if s > 0 else '#7f95d8', .3, emit=.45), 0)
        box(w / 2, s * .036, 1.08, .035, .014, .72, R0, .004); box(w / 2, s * .036, 1.42, .56, .014, .035, R0, .004)
        for x in (w / 2 - .29, w / 2 + .29):
            box(x, s * .034, 1.05, .045, .018, .78, R0, .006)
        for z in (1.05, 1.79):
            box(w / 2, s * .034, z, .62, .018, .045, R0, .006)
        ball(w - .07, s * .06, 1.0, .032, BRASS, sub=3)


place(tuerblatt, DX - DW / 2 + .01, RY + .15, 0, 97)                      # geht nach draussen auf
# Tuerglocke mit kleiner Lampe ueber der Tuer
box(DX, RY - .015, DH + .155, .3, .035, .15, mat('#8a4b24', .55, wood=True), .012)
o = scheibe(DX - .075, RY - .045, DH + .23, .052, BRASS, .03); ball(DX - .075, RY - .062, DH + .23, .016, mat('#8a5a20', .4, .5), sub=2)
cyl(DX + .075, RY - .06, DH + .175, .036, .02, BRASS, bevel=.004)
ball(DX + .075, RY - .06, DH + .222, .036, mat('#ff9a3c', .25, emit=1.5), (1, 1, 1.25), sub=3)
tube([(DX + .15, RY - .012, DH + .2), (DX + DW / 2 + .125, RY - .012, DH + .2), (DX + DW / 2 + .125, RY - .012, 1.2)], .006, '#6b3f22')
box(DX + DW / 2 + .125, RY - .02, 1.12, .05, .03, .09, mat(CREME, .5), .008)
# Fussmatte
box(DX, RY - .33, .001, .72, .42, .02, mat('#5a8f5a', 1, noise=.25, noise_scale=40), .008)
box(DX, RY - .33, .004, .58, .28, .02, mat('#7fb36a', 1, noise=.25, noise_scale=40), .008)


# ---------- Sprossenfenster ----------
def fenster(w, h, tiefe=.12, vor='#e86a4c'):
    """Oeffnung ist in der Wand; Mitte x=0, Unterkante z=0"""
    for s in (-1, 1):
        box(s * w / 2, .02, -.02, .08, .14, h + .06, R0, .012)
    for zz in (-.05, h - .03):
        box(0, .015, zz, w + .08, .15, .08, R0, .012)
    for x in (-w / 6, w / 6):
        box(x, .07, 0, .032, .04, h, R0, .006)
    for q in (1, 2):
        box(0, .07, h * q / 3 - .016, w, .038, .032, R0, .006)
    box(0, -.06, -.08, w + .18, .24, .045, R0, .012)
    tube([(-w / 2 - .24, -.08, h + .13), (w / 2 + .24, -.08, h + .13)], .014, woodv('#8a4b24'))
    a, b = mat(vor, .95, noise=.08), mat('#f08a68', .95)
    for s in (-1, 1):
        ball(s * (w / 2 + .25), -.08, h + .13, .03, BRASS, sub=3)
        for i in range(4):
            cyl(s * (w / 2 + .17 - i * .055), -.075 - .018 * (i % 2), -.24, .04, h + .38, a if i % 2 else b, r2=.033, seg=20)
        box(s * (w / 2 + .09), -.08, h * .3, .25, .11, .045, BRASS, .015)
    for i in range(9):                                                 # gehaekelte Scheibengardine
        x = (i - 4) * w / 9
        box(x, -.02, h - .2, w / 9 - .006, .01, .15, mat(CREME, .95), .004); scheibe(x, -.02, h - .2, w / 19, mat(CREME, .95), .009, seg=16)


place(lambda: fenster(FW, FH), FX, RY, FZ)
place(lambda: fenster(GW, .86), -RX, GY, 1.12, 90)


def blume(c, pot, n=6):
    cyl(0, 0, 0, .05, .1, mat(pot, .6), r2=.068, bevel=.008)
    for i in range(12):
        a, q = random.random() * 6.28, random.uniform(0, .09)
        ball(q * math.cos(a), q * math.sin(a), .13 + random.random() * .11, .04, mat('#4fa04a', .8, noise=.3), sub=2, lumpy=.2)
    for i in range(n):
        a = i * 1.05
        ball(.07 * math.cos(a), .06 * math.sin(a), .23 + .035 * (i % 3), .03, mat(c, .8), sub=2, lumpy=.15)


place(lambda: blume('#ff6f8a', '#3f8fc9'), FX - .24, RY - .1, FZ - .035)
place(lambda: blume('#ffd23e', '#e07a3f', 5), FX + .2, RY - .1, FZ - .035, 0, .85)
place(lambda: blume('#ffffff', '#5db0a0', 5), -RX + .1, GY + .2, 1.085, 0, .8)


# ---------- Fernseher auf Kommode ----------
TY, TVX = .3, -RX + .27                                                 # Mitte y; Mitte x der Kommode
KZ = .6
BILD = {'mitte': (-1.5905, TY - .07, .89), 'breite': .44, 'hoehe': .33}      # Bildschirm: Ebene x = const, schaut nach +x


def rrect(w, h, r, n=6):
    P = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        P += [(cx + r * math.cos(math.radians(a0 + q * 90 / n)), cz + r * math.sin(math.radians(a0 + q * 90 / n))) for q in range(n + 1)]
    return P


def kommode():
    m, v = mat('#3f8fb5', .6), mat('#59a9cb', .6)
    box(0, 0, .08, 1.0, .42, KZ - .11, m, .018)
    box(0, -.01, KZ - .04, 1.06, .48, .04, mat('#a8683a', .55, wood=True), .012)
    for sx in (-1, 1):
        for sy in (-.15, .15):
            cyl(sx * .43, sy, 0, .02, .09, mat('#8a4b24', .5), r2=.032)
        for j in range(2):
            box(sx * .245, -.212, .11 + j * .215, .46, .025, .2, v, .012); ball(sx * .245, -.235, .21 + j * .215, .02, BRASS, sub=3)
    # Haekeldecke unter dem Fernseher
    box(0, -.02, KZ, .84, .44, .006, mat(CREME, .95), 0)
    for i in range(11):
        o = scheibe((i - 5) * .076, -.246, KZ - .005, .038, mat(CREME, .95), .006, seg=14)


def tv():
    """Gehaeuse .74 x .4 x .52, Bild links, rechts zwei Drehknoepfe"""
    hz, hz2 = mat('#9a5a30', .4, wood=True), mat('#7a4526', .45)
    box(0, .02, .03, .74, .36, .5, hz, .05, seg=5)
    box(0, .2, .1, .5, .12, .36, mat('#4a3426', .7), .05)
    prism(rrect(.7, .46, .05), .02, hz2, (0, -.165, .28), bevel=.004)
    prism(rrect(.51, .4, .07), .016, mat('#f3e2bf', .5), (-.07, -.176, .285), bevel=.004)
    prism(rrect(.47, .36, .06), .006, mat('#2b2f45', .4), (-.07, -.1855, .285))
    prism(rrect(BILD['breite'], BILD['hoehe'], .05), .003, mat('#3fae4b', .9, emit=.5), (-.07, -.189, .285))
    for i in range(3):                                                 # gemaehte Bahnen
        box(-.07 + (i - 1) * .146, -.1908, .125, .073, .0006, .32, mat('#55c260', .9, emit=.5), 0)
    for z, r in ((.41, .042), (.3, .034)):
        scheibe(.262, -.188, z, r, mat(CREME, .4), .03); box(.262, -.208, z - r * .8, .009, .01, r * 1.6, '#8a4b24', .002)
    for i, c in enumerate(('#d9513f', '#ffd23e', '#3aa0a6')):
        ball(.225 + i * .037, -.18, .17, .012, mat(c, .4), sub=2)
    for sx in (-1, 1):
        cyl(sx * .28, .02, 0, .02, .05, hz2, r2=.028)
    ball(0, .03, .535, .05, mat('#4a3426', .5), (1.3, 1, .6), sub=3)
    for s in (-1, 1):
        tube([(s * .02, .03, .54), (s * .26, .06, .98)], .005, mat('#dfe5ee', .3, .6)); ball(s * .26, .06, .98, .012, '#dfe5ee', sub=2)


place(kommode, TVX, TY, 0, 90)
place(tv, -1.782, TY, KZ + .005, 90)
place(lambda: (box(0, 0, 0, .13, .018, .17, BRASS, .006), box(0, -.01, .015, .1, .006, .14, '#bfe0ea', 0), ball(0, -.013, .1, .02, '#fffaf0', (1, .15, 1), sub=2), ball(0, -.013, .045, .03, ROT, (1, .1, .9), sub=2)), -1.74, TY + .46, KZ, 70)

# ---------- Ohrensessel (Sitzhoehe .45) ----------
SX, SY = 1.08, .3


def sessel():
    c, c2 = mat('#2c8088', .95, noise=.1, noise_scale=10), mat('#3a9aa0', .95, noise=.08, noise_scale=10)
    holz = mat('#8a4b24', .5)
    box(0, .02, .13, .8, .76, .2, c, .06, seg=5)
    box(0, -.05, .3, .56, .66, .15, c2, .055, seg=5)
    tilt(box(0, .36, .28, .72, .2, .92, c, .09, seg=5), -9)
    tilt(box(0, .255, .42, .52, .12, .68, c2, .055, seg=5), -9)
    for sx in (-1, 1):
        box(sx * .37, -.01, .18, .16, .74, .4, c, .07, seg=5)
        cyl(sx * .37, -.36, .47, .085, .05, c2, rot=(90, 0, 0), bevel=.015)
        tilt(box(sx * .345, .27, .7, .11, .28, .44, c, .05, seg=5), -9)
        for sy in (-.3, .32):
            cyl(sx * .31, sy, 0, .022, .14, holz, r2=.034)
        o = box(sx * .37, -.05, .575, .19, .34, .012, mat(CREME, .95), .004)      # Haekeldeckchen auf den Armlehnen
        for i in range(5):
            cyl(sx * .37 + sx * .095, -.19 + i * .07, .535, .034, .01, mat(CREME, .95), rot=(0, 90, 0), seg=12)
    for i in range(3):
        for j in range(2):
            ball(-.15 + i * .15, .155 + j * .03, .76 + j * .16, .014, BRASS, sub=2)
    cols = ('#f3c24a', '#e8604c', '#fbefd8', '#7fb36a', '#e88a9a', '#f08a4a')
    for j in range(3):                                                 # Granny-Decke haengt hinten ueber die Lehne
        for i in range(5):
            x, z = -.26 + i * .13, 1.07 - j * .13
            k = cols[(i * 2 + j) % 6]
            y = .47 + (z - .28) * .158 + .0
            tilt(box(x, y, z - .065, .128, .018, .128, mat(k, .98), .006), -9)
            tilt(box(x, y + .012, z - .03, .06, .014, .06, mat(cols[(i * 2 + j + 2) % 6], .98), .004), -9)
            if j == 0:
                box(x, .41 + (z - .28) * .158, 1.185, .128, .19, .018, mat(cols[(i * 2 + 5) % 6], .98), .006)


place(sessel, SX, SY, 0, -90)

# ---------- Tischchen, Stehlampe ----------
TIX, TIY, TIZ = .74, 1.0, .53                                        # Tischplatte: Mitte und Oberkante
cyl(TIX, TIY, TIZ - .03, .25, .03, mat('#c27a3f', .5, wood=True), bevel=.01); cyl(TIX, TIY, .04, .025, TIZ - .07, mat('#8a4b24', .5)); cyl(TIX, TIY, 0, .16, .05, mat('#8a4b24', .5), r2=.06, bevel=.01)
o = cyl(TIX, TIY, TIZ, .19, .004, mat(CREME, .95), seg=32)
for i in range(16):
    a = i / 16 * 6.283
    cyl(TIX + .19 * math.cos(a), TIY + .19 * math.sin(a), TIZ, .034, .0035, mat(CREME, .95), seg=12)
LX, LY = 1.76, 1.42
cyl(LX, LY, 0, .16, .035, mat('#8a4b24', .5), bevel=.01); cyl(LX, LY, 0, .018, 1.6, BRASS)
cyl(LX, LY, 1.46, .23, .3, mat('#ffcf7a', .9, emit=.95), r2=.14)
for i in range(20):
    a = i / 20 * 6.283
    ball(LX + .23 * math.cos(a), LY + .23 * math.sin(a), 1.45, .017, ROT, sub=1)


# ---------- Vogelbilder ----------
def rahmen(w, h, bg, c='#8a4b24'):
    box(0, -.02, 0, w, .04, h, mat(c, .5, wood=True), .012)
    box(0, -.04, .03, w - .06, .01, h - .06, mat(CREME, .9), 0)
    box(0, -.045, .055, w - .11, .01, h - .11, mat(bg, .9), 0)


def flach(pts, c, y=-.053, t=.004):
    return prism(pts, t, mat(c, .9), (0, y, 0))


def reiher():
    """schlichtes Bild: grauer Reiher im Schilf, .56 x .74"""
    rahmen(.56, .74, '#a9d5dc')
    flach([(-.225, .058), (.225, .058), (.225, .2), (-.225, .22)], '#5fa9b8')
    flach([(-.225, .058), (.225, .058), (.225, .1), (0, .13), (-.225, .1)], '#7fb36a', -.056)
    ball(.13, -.05, .6, .045, mat('#ffe28a', .9), (1, .1, 1), sub=2)
    g, d = '#7f8fae', '#3f4a70'
    for x in (-.01, .03):
        box(x, -.058, .1, .009, .004, .2, d, 0)
    ball(0, -.057, .345, .1, mat(g, .9), (1.05, .05, .62), sub=3)
    flach([(-.17, .27), (-.02, .33), (-.02, .4), (-.09, .37)], d, -.063)
    tube([(.07, -.062, .37), (.115, -.062, .42), (.075, -.062, .48), (.06, -.062, .53), (.09, -.062, .57)], .017, mat(g, .9))
    ball(.1, -.062, .575, .03, mat('#f4f1ea', .9), (1.2, .2, .85), sub=2)
    flach([(.12, .565), (.215, .555), (.12, .585)], '#f0a03c', -.064)
    flach([(.0, .585), (.115, .59), (.09, .603)], d, -.066)
    ball(.112, -.07, .58, .006, d, (1, .4, 1), sub=1)
    for x, h, k in ((-.19, .3, -.02), (-.165, .38, .01), (-.14, .26, .02), (.18, .32, -.015), (.2, .24, .01)):
        flach([(x - .006, .07), (x + .006, .07), (x + k, h)], '#4a8a4f', -.066)
        ball(x + k, -.066, h, .012, '#8a5a30', (.7, .3, 2.2), sub=1)


def vogel(bg, c, bauch, w=.32, h=.3, r='#a8683a', k=0):
    """kleiner Singvogel auf einem Zweig"""
    rahmen(w, h, bg, r)
    s = 1 if k == 0 else -1
    q = min(w, h) / .3
    tube([(-w * .32, -.055, h * .3), (w * .32, -.055, h * .34)], .006, '#7a4a28')
    for x in (-.2, .22):
        ball(w * x, -.056, h * .38, .018 * q, mat('#5fa04a', .9), (1.4, .15, .8), sub=2)
    ball(0, -.056, h * .5, .052 * q, mat(c, .9), (1.15, .08, 1), sub=3)
    ball(s * .012 * q, -.059, h * .47, .036 * q, mat(bauch, .9), (1, .08, 1), sub=3)
    ball(s * .042 * q, -.059, h * .64, .033 * q, mat(c, .9), (1, .1, 1), sub=3)
    flach([(s * .072 * q, h * .62), (s * .1 * q, h * .635), (s * .072 * q, h * .66)][::s], '#f0a03c', -.062)
    flach([(-s * .04 * q, h * .5), (-s * .13 * q, h * .41), (-s * .115 * q, h * .53)][::-s], c, -.058)
    ball(s * .05 * q, -.064, h * .66, .006 * q, '#2b2f45', (1, .4, 1), sub=1)


place(reiher, -RX, TY + .0, 1.55, 90)
place(lambda: vogel('#ffe0a0', '#4f8fc0', '#ffd23e'), -RX, TY + .62, 1.72, 90)
place(lambda: vogel('#cfe6c4', '#c9502f', '#ffe9c0', .26, .26, '#e2ab3c', 1), -RX, TY + .66, 1.38, 90)
for y, z, a in ((.72, 1.42, ('#ffd9b0', '#5b6fb0', '#f4f1ea', .4, .36, '#8a4b24', 0)), (.28, 1.62, ('#bfe0ea', '#d9513f', '#ffe9c0', .34, .4, '#e2ab3c', 1)), (-.12, 1.46, ('#d6e8b8', '#e09a3c', '#fff3dc', .34, .3, '#8a4b24', 0)),
                (.74, 1.88, ('#fff0c9', '#5fa04a', '#ffe28a', .3, .28, '#c27a3f', 1)), (-.12, 1.84, ('#ffd0c4', '#3f4a70', '#e88a5a', .28, .32, '#c27a3f', 0))):
    place(lambda: vogel(*a), RX, y, z, -90)


# ---------- Fernglas am Haken, Hut, Tasche zwischen Tuer und Fenster ----------
def haken():
    box(0, -.012, 1.66, .5, .03, .09, mat('#8a4b24', .55, wood=True), .01)
    for x in (-.17, 0, .17):
        tube([(x, -.03, 1.7), (x, -.075, 1.69), (x, -.085, 1.725)], .008, BRASS); ball(x, -.085, 1.73, .013, BRASS, sub=2)
    # Fernglas haengt am Riemen
    d, l = mat('#2f3a4f', .45), mat('#6b3f22', .7)
    tube([(-.17, -.08, 1.7), (-.215, -.07, 1.55), (-.235, -.07, 1.42)], .007, l); tube([(-.17, -.08, 1.7), (-.125, -.07, 1.55), (-.105, -.07, 1.42)], .007, l)
    for s in (-1, 1):
        x = -.17 + s * .042
        cyl(x, -.07, 1.31, .026, .13, d, bevel=.006); cyl(x, -.07, 1.24, .039, .085, d, r2=.03, bevel=.006); cyl(x, -.07, 1.43, .029, .025, mat('#1f2738', .5), bevel=.004)
        cyl(x, -.07, 1.262, .0405, .012, BRASS, r2=.0385)
    box(-.17, -.07, 1.35, .05, .03, .035, d, .008); cyl(-.17, -.07, 1.385, .014, .035, BRASS)
    # Sonnenhut
    m = mat('#efcf86', .95, noise=.12, noise_scale=30)
    scheibe(.12, -.075, 1.56, .155, m, .014); o = scheibe(.12, -.115, 1.56, .09, m, .08); scheibe(.12, -.092, 1.56, .094, mat(ROT, .9), .028)


place(haken, .32, RY)


# ---------- Regal an der rechten Wand ----------
def buecher(x, y, z, n, cols=('#d9513f', '#f3c24a', '#3f8fb5', '#5fa04a', '#fbefd8', '#8a6fc0', '#e88a5a')):
    for i in range(n):
        w = random.uniform(.028, .048)
        o = box(x + w / 2, y, z, w * .95, .16, random.uniform(.17, .23), mat(random.choice(cols), .8), .005)
        x += w
    return x


def knaeuel(x, y, z, r, c):
    m, m2 = mat(c, .95), mat(c, .95, noise=.3, noise_scale=20)
    ball(x, y, z + r, r, m2, sub=3)
    for k in range(4):
        T = Matrix.Translation((x, y, z + r)) @ Matrix.Rotation(k * .8, 4, 'Z') @ Matrix.Rotation(.5 + k * .7, 4, 'X')
        tube([tuple(T @ Vector((math.cos(q / 14 * 6.283) * r, math.sin(q / 14 * 6.283) * r, 0))) for q in range(14)], r * .09, m, True)


def regal(w=1.0, h=1.92, voll=0):
    wd = mat('#b5713c', .6, wood=True)
    for s in (-1, 1):
        box(s * (w / 2 - .02), -.15, 0, .04, .3, h, woodv('#b5713c'), .01)
    box(0, -.01, 0, w, .02, h, mat('#e8c48a', .8), 0)
    Z = [.06, .5, .9, 1.28, 1.62]
    for z in Z:
        box(0, -.15, z, w - .06, .28, .03, wd, .006)
    box(0, -.155, h, w + .06, .34, .04, wd, .012)
    # unten Koerbe mit Wolle
    for x, c in ((-.23, '#d9a25a'), (.23, '#c98a4b')):
        cyl(x, -.15, .09, .15, .2, mat(c, .95, noise=.3, noise_scale=40), r2=.18, bevel=.01)
    for x, y, c in ((-.29, -.13, '#e8604c'), (-.17, -.19, '#f3c24a'), (-.2, -.08, '#7fb36a'), (.16, -.14, '#59b0c4'), (.29, -.17, '#e88a9a'), (.24, -.08, '#fbefd8')):
        knaeuel(x, y, .25, .07, c)
    x = buecher(-w / 2 + .06, -.13, .53, 8); buecher(.18, -.13, .53, 6)
    place(lambda: blume('#ff8a4a', '#fbefd8', 5), .06, -.15, .53, 0, .8)
    # gefaltete Haekeldecken
    for j, c in enumerate(('#e88a9a', '#fbefd8', '#59b0c4', '#f3c24a')):
        box(-.22, -.15, .93 + j * .062, .38 - .01 * j, .24, .058, mat(c, .98, noise=.12, noise_scale=30), .024)
    buecher(.1, -.13, .93, 8)
    # Vogelhaus und Tassen
    box(-.27, -.15, 1.31, .15, .14, .15, mat('#e8604c', .7), .008); prism([(-.12, 0), (.12, 0), (0, .1)], .19, mat('#3f8fb5', .7), (-.27, -.15, 1.46), bevel=.004); scheibe(-.27, -.222, 1.4, .028, '#3a2418', .008); cyl(-.27, -.235, 1.345, .006, .04, '#8a4b24', rot=(90, 0, 0))
    for i, c in enumerate(('#3aa0a6', '#f3c24a', '#d9513f')):
        cyl(0 + i * .15, -.15, 1.31, .035, .08, mat(c, .4), r2=.045, bevel=.006)
    buecher(-w / 2 + .06, -.13, 1.65, 5)
    cyl(.1, -.15, 1.65, .07, .14, mat('#7fb36a', .5), r2=.05, bevel=.01); cyl(.32, -.15, 1.65, .06, .18, mat('#e88a5a', .5), r2=.075, bevel=.01)
    box(-.2, -.15, h + .04, .42, .26, .15, mat('#d9a25a', .9, noise=.25, noise_scale=40), .02); ball(.25, -.15, h + .13, .1, mat('#59b0c4', .9), sub=3)


REGAL = place(regal, RX - .0, -1.12, 0, -90)


# ---------- Ofen links vorn (kleiner Kanonenofen) ----------
def ofen():
    d = mat('#454b63', .5, .2)
    cyl(0, 0, .12, .2, .52, d, bevel=.02); cyl(0, 0, .62, .23, .04, d, bevel=.01); cyl(0, 0, .1, .22, .04, d, bevel=.01)
    for i in range(3):
        a = i * 2.09 + .5
        cyl(.14 * math.cos(a), .14 * math.sin(a), 0, .02, .12, d)
    box(0, -.19, .24, .22, .05, .22, mat('#3a3f55', .5), .012); box(0, -.217, .27, .16, .012, .15, mat('#ff9a3c', .5, emit=2.2), 0)
    for x in (-.04, .04):
        box(x, -.226, .27, .012, .01, .15, '#3a3f55', 0)
    ball(.09, -.23, .35, .016, BRASS, sub=2)
    cyl(0, .02, .66, .065, H - .66, d); cyl(0, .02, 1.7, .075, .03, BRASS)
    cyl(-.02, -.05, .66, .1, .09, mat(ROT, .3), r2=.085, bevel=.02); ball(-.02, -.05, .76, .02, '#2b2f45', sub=2)     # Kessel
    tube([(-.11, -.05, .72), (-.09, -.05, .84), (.05, -.05, .84), (.07, -.05, .72)], .009, '#2b2f45'); tube([(.07, -.05, .69), (.14, -.05, .75)], .017, mat(ROT, .3))


place(ofen, -1.74, -1.42, 0, 60)
box(-1.74, -1.42, .001, .62, .62, .025, mat('#8f93a8', .7), .008)
cyl(-1.28, -1.6, 0, .13, .24, mat('#c98a4b', .95, noise=.3, noise_scale=30), r2=.16, bevel=.01)
for i in range(5):
    cyl(-1.34 + (i % 3) * .06, -1.62 + (i // 3) * .07, .12, .032, .24, mat('#b5713c', .8, wood=True), rot=(6 - i * 3, i * 5 - 9, 0), seg=14)

# ---------- Teppich, Hocker, Pantoffeln, Wollkorb ----------
rug(-.12, .22, 1.12, .78, '#c94a3f', '#f3d9a4')
for i in range(22):
    a = i / 22 * 6.283
    ball(-.12 + 1.0 * math.cos(a), .22 + .7 * math.sin(a), .025, .04, mat('#3a9aa0', 1), (1, 1, .12), sub=2)
o = cyl(-.12, .22, .011, 1, .022, mat('#3a9aa0', 1), seg=48); o.scale = (.4, .27, 1)
o = cyl(-.12, .22, .014, 1, .022, mat('#f3c24a', 1), seg=48); o.scale = (.2, .13, 1)


def hocker():
    for i in range(3):
        a = i * 2.094 + .4
        cyl(.13 * math.cos(a), .13 * math.sin(a), 0, .016, .22, mat('#8a4b24', .5), r2=.022)
    cyl(0, 0, .2, .2, .13, mat('#e8604c', .95, noise=.1, noise_scale=20), bevel=.04)
    for i in range(12):
        a = i / 12 * 6.283
        ball(.2 * math.cos(a), .2 * math.sin(a), .265, .014, BRASS, sub=1)


place(hocker, -.05, -1.25)
place(lambda: (ball(0, 0, 0, .1, mat('#7fb36a', .95), (1, 1, .55), sub=3)), -.05, -1.25, .36)


def pantoffel():
    ball(0, -.02, .04, .075, mat('#e88a9a', .95, noise=.15, noise_scale=20), (.75, 1.15, .62), sub=3)
    o = cyl(0, .06, 0, 1, .025, mat('#fbefd8', .95), seg=24); o.scale = (.058, .12, 1)


place(pantoffel, .72, -.42, .002, -60); place(pantoffel, .8, -.54, .002, -75)
cyl(1.62, -.42, 0, .16, .2, mat('#d9a25a', .95, noise=.3, noise_scale=40), r2=.2, bevel=.012)
for x, y, c in ((1.55, -.4, '#e8604c'), (1.7, -.45, '#59b0c4'), (1.62, -.34, '#f3c24a')):
    knaeuel(x, y, .16, .085, c)
for s in (-1, 1):
    cyl(1.62 + s * .03, -.42, .2, .005, .32, mat('#dfe5ee', .3, .5), rot=(s * 14, s * 18, 0), seg=8)


# ---------- vierte Wand ----------
def vorderwand():
    """Blick nach -y; hier: Mitte 0, x nach rechts im Bild. Eckbank, Uhr, Bilder, Mantelhaken, kleines Fenster-Bild"""
    wd = mat('#b5713c', .55, wood=True)
    for s in (-1, 1):
        box(-.95 + s * .6, -.24, 0, .05, .4, .44, wd, .01)
    box(-.95, -.24, .42, 1.3, .44, .05, wd, .015)
    box(-.95, -.24, .47, 1.24, .4, .08, mat('#e8604c', .95, noise=.1, noise_scale=14), .035)
    for i in range(6):
        box(-1.47 + i * .21, -.03, .6, .16, .03, .42, wd, .01)
    box(-.95, -.035, 1.0, 1.3, .05, .06, wd, .012)
    for x, c, r in ((-1.35, '#f3c24a', 8), (-.6, '#59b0c4', -8)):
        tilt(box(x, -.14, .56, .34, .13, .32, mat(c, .95, noise=.12, noise_scale=20), .06, seg=5), -14, r)
    # Wanduhr mit Pendel
    box(.35, -.06, 1.3, .3, .12, .72, wd, .02); prism([(-.2, 0), (.2, 0), (0, .14)], .14, mat('#8a4b24', .55, wood=True), (.35, -.065, 2.02), bevel=.006)
    scheibe(.35, -.125, 1.83, .115, mat(CREME, .5), .012); tube([(.35 + .117 * math.cos(i / 24 * 6.283), -.128, 1.83 + .117 * math.sin(i / 24 * 6.283)) for i in range(24)], .008, BRASS, True)
    for i in range(12):
        ball(.35 + .095 * math.sin(i * .5236), -.134, 1.83 + .095 * math.cos(i * .5236), .006, '#2b2f45', sub=1)
    box(.35, -.137, 1.83, .008, .005, .08, '#2b2f45', 0); tilt(box(.325, -.139, 1.81, .055, .005, .009, '#2b2f45', 0), 0, 20)
    box(.35, -.122, 1.36, .2, .006, .3, mat('#5a3a22', .4), 0); box(.35, -.13, 1.44, .008, .006, .22, BRASS, 0); scheibe(.35, -.132, 1.44, .042, BRASS, .01)
    # Bilder
    place(lambda: vogel('#cfe6f0', '#e8604c', '#fff3dc', .42, .4), -1.3, 0, 1.3)
    place(lambda: vogel('#ffe0a0', '#3a9aa0', '#ffd9b0', .34, .34, '#e2ab3c', 1), -.8, 0, 1.42)
    place(lambda: vogel('#d6e8b8', '#6f6fb0', '#fff3dc', .28, .28, '#c27a3f'), -.4, 0, 1.3)
    # Garderobe
    box(1.25, -.012, 1.72, .8, .03, .1, mat('#8a4b24', .55, wood=True), .01)
    for x in (.95, 1.25, 1.55):
        ball(x, -.06, 1.76, .022, BRASS, sub=2)
    m = mat('#f3c24a', .7)
    o = cyl(1.0, -.12, .85, .2, .75, m, r2=.09, seg=24); o.scale = (1, .45, 1); ball(1.0, -.12, 1.6, .1, m, (1, .6, .7), sub=3)
    o = cyl(1.5, -.11, .95, .15, .66, mat('#e88a9a', .95, noise=.1), r2=.07, seg=24); o.scale = (1, .45, 1); ball(1.5, -.11, 1.62, .075, mat('#e88a9a', .95), (1, .7, .8), sub=3)


VORN += place(vorderwand, 0, -RY, 0, 180)
for o in VORN:
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def vorn(an):
    for o in VORN:
        o.visible_camera = an


# ---------- Licht ----------
bl._world('#ffe6c8', '#ffe6c8', .52)
area(0, -.3, 2.36, 2.4, 34, '#ffdfb4')
point(LX, LY - .02, 1.42, 20, '#ffc677', .14)
point(LX, LY - .02, 1.85, 8, '#ffc677', .14)
area(-1.5, TY - .07, .9, .42, 6, '#8dffa0', rot=(90, 0, -90))            # Schein des Fernsehers
point(-1.5, -1.28, .36, 2.5, '#ff9a4a', .08)
area(DX, RY + .9, 1.3, 1.0, 9, '#7f9cff', rot=(-90, 0, 0))             # Daemmerung durch die Tuer
area(FX, RY + .4, 1.5, .8, 6, '#7f9cff', rot=(-90, 0, 0))

A = {'sessel': (SX - .04, SY, 0), 'tv': (-1.35, TY - .07, 0), 'tisch': (TIX, TIY, TIZ), 'tuer': (DX, RY - .15, 0), 'neben': (.0, .98, 0),
     'draussen': (DX, RY + .5, 0), 'mitte': (-.15, .2, 0), 'bildschirm': BILD['mitte'], 'glocke': (DX + .075, RY - .06, DH + .222), 'vorne': (0, -1.0, 0)}
vorn(False)
camera((.05, -4.1, 1.4), (.0, .6, 1.12), 32)
render('e2c_gartenhaus', 'a', A, exposure=.3)
