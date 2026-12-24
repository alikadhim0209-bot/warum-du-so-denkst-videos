"""Folge 2, Teil B: gemuetlicher Keller bei Nacht (Kapitel katzen: DU schlaeft unter drei Matratzen).
nacht = Rueckwand y = 2,3, Raum x -3,2..3,2. Matratzenstapel quer (x -1,05..1,05, y -0,05..0,92, Oberkante links 0,98).
Links (Kopfende) liegt der Stapel 0,33 m hoch auf DU, rechts haengt er zum Boden durch. Kopf auf dem Kissen links davor, Anker "kopf" (-1,4, 0,1, 0,1);
eine Bettdecke (x -0,88..0,54, Vorderkante y = -0,09) verdeckt den Koerper, wenn die Tafel bei y = 0,1 liegt. Helfer aus strasse.py."""
from bl import *


# ---------- Helfer ----------
def mesh(verts, faces, m, name='m'):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(M(m))
    return ob


def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


def scheibe(x, y, z, r, m, d=.02, seg=40):
    return cyl(x, y, z - d / 2, r, d, m, seg=seg, rot=(90, 0, 0))


def matratze(z0, hoehe, dicke, y0, y1, c1, c2, naht, x0=-1.05, x1=1.05, dx=0, n=66, streif=3, knoepfe=True):
    """Weiche Matratze, die sich ueber DU woelbt: hoehe(x) hebt sie an, z0 = Lage auf dem Stapel."""
    r = min(dicke * .42, .075)
    P = []                                                   # Querschnitt (y, z) mit runden Kanten
    for cy, cz, a0 in ((y1 - r, dicke - r, 0), (y0 + r, dicke - r, 90), (y0 + r, r, 180), (y1 - r, r, 270)):
        P += [(cy + math.cos(math.radians(a0 + a)) * r, cz + math.sin(math.radians(a0 + a)) * r) for a in (0, 22, 45, 68, 90)]
    k = len(P); V = []; ym, zm = (y0 + y1) / 2, dicke / 2
    ST = [(0, .8), (.012, .9), (.035, .97), (.07, 1)]
    X = [x0 + a for a, _ in ST] + [x0 + .07 + (x1 - x0 - .14) * i / n for i in range(1, n)] + [x1 - a for a, _ in ST[::-1]]
    S = [b for _, b in ST] + [1] * (n - 1) + [b for _, b in ST[::-1]]
    for x, s in zip(X, S):
        h = hoehe(x)
        t = math.atan2(hoehe(x + .01) - hoehe(x - .01), .02)
        for y, z in P:
            zz = zm + (z - zm) * s
            V.append((dx + x - math.sin(t) * zz, ym + (y - ym) * (1 - (1 - s) * .25), z0 + h + math.cos(t) * zz))
    F = [[], []]
    for i in range(len(X) - 1):
        for j in range(k):
            F[(i // streif) % 2].append((i * k + j, (i + 1) * k + j, (i + 1) * k + (j + 1) % k, i * k + (j + 1) % k))
    F[0].append(tuple(range(k))[::-1]); F[0].append(tuple((len(X) - 1) * k + j for j in range(k)))
    for f, c in zip(F, (c1, c2)):
        for p in mesh(V, f, mat(c, .95), 'matratze').data.polygons:
            p.use_smooth = len(p.vertices) == 4
    for i in (3, len(X) - 4):                                # Kedernaht um die Stirnseiten
        tube([V[i * k + j] for j in range(k)], .011, mat(naht, .8), True)
    for j in (7, 12):                                        # Kedernaht oben und unten an der Vorderkante
        tube([(V[i * k + j][0], V[i * k + j][1] - .004, V[i * k + j][2]) for i in range(len(X))], .012, mat(naht, .8))
    if knoepfe:
        for i in range(7, len(X) - 5, 9):
            a = V[i * k + 7]; b = V[i * k + 12]
            ball((a[0] + b[0]) / 2, y0 - .002, (a[2] + b[2]) / 2, .016, mat(naht, .6), scale=(1, .5, 1), sub=2)


def glas(x, y, z, r, h, inhalt, deckel, art=0):
    """Einmachglas: Inhalt, Glasmantel als heller Streif, Deckel mit Stoffhaube oder Blech, Etikett."""
    cyl(x, y, z + .008, r, h - .03, mat(inhalt, .25, noise=.25, noise_scale=22, emit=.05), seg=20, bevel=.012)
    cyl(x, y, z + h - .03, r * .9, .03, mat('#dfeef0', .15), seg=20)
    if art % 3 == 0:
        cyl(x, y, z + h - .012, r * 1.18, .035, mat(deckel, .95), r2=r * .95, seg=14); cyl(x, y, z + h + .02, r * .95, .012, mat(tint(deckel, 1.1), .95), seg=14)
        cyl(x, y, z + h - .004, r * 1.04, .012, '#fff3dc', seg=14)
    else:
        cyl(x, y, z + h, r * .98, .03, mat(deckel, .35, .4), seg=20, bevel=.005)
    box(x, y - r - .001, z + h * .28, r * 1.05, .012, h * .34, '#fff3dc', .002)
    box(x, y - r - .008, z + h * .43, r * .7, .006, .009, '#8a5a33', 0)
    box(x - r * .62, y - r * .74, z + .03, .009, .009, h - .075, mat('#ffffff', .2, emit=.5), .003)


reset(17)
W, D, HR = 6.4, 4.6, 2.45
Y = D / 2
room(W, D, HR, wall='#d8a878', floor='#b98a63', planks=False, skirting='#8a5c40')
# ---------- Waende: Backstein unten, Putz mit freien Steinen oben ----------
for r in range(9):
    for i in range(24):
        x = -W / 2 + (i + (r % 2) * .5) * .272
        if x < W / 2 - .1:
            box(x + .13, Y - .012, .12 + r * .118, .258, .035, .106, mat(tint('#c4694a', random.choice([.86, .94, 1, 1.08])), .92), .012, seg=2)
box(0, Y - .02, 1.19, W, .07, .06, mat('#8a5230', wood=True), .012)
for s in (-1, 1):
    for r in range(9):
        for i in range(17):
            y = -D / 2 + (i + (r % 2) * .5) * .272
            box(s * (W / 2 - .012), y + .13, .12 + r * .118, .035, .258, .106, mat(tint('#c4694a', random.choice([.86, .94, 1, 1.08])), .92), .012, seg=2)
for i in range(14):                                          # freie Steine im Putz
    x, z = random.choice([-2.9, -.9, .0, 1.3, 2.9]) + random.uniform(-.25, .25), random.uniform(1.4, 2.2)
    box(x, Y - .004, z, .24, .02, .1, mat(tint('#c4694a', random.choice([.95, 1.05])), .92), .01, seg=2)
for i in range(11):                                          # Bodenplatten
    for j in range(8):
        box(-W / 2 + .3 + i * .59, -D / 2 + .3 + j * .59, -.03, .572, .572, .034 + random.uniform(-.002, .002), mat(tint('#c49a72', random.choice([.9, .96, 1.02])), .85, noise=.1, noise_scale=7), .012, seg=2)
# Decke und Balken: werfen keinen Schatten, damit das Umgebungslicht hereinkommt
DECKE = [box(0, 0, HR, W + .4, D + .4, .1, mat('#b98a63', .95), 0)] + [box(x, 0, HR - .17, .17, D, .19, mat('#7d4a2b', wood=True), .02) for x in (-2.35, -.8, .8, 2.35)]
for o in DECKE:
    o.visible_shadow = o.visible_diffuse = False

# ---------- Regal mit Einmachglaesern (links) ----------
rx, rw = -2.05, 1.9
hz = mat('#b5703a', .6, wood=True)
for s in (-1, 1):
    box(rx + s * rw / 2, Y - .24, 0, .06, .4, 2.12, hz, .012)
box(rx, Y - .06, .1, rw, .02, 2.0, '#7a4426', 0)
F_ = [('#d8432f', '#e2453a'), ('#f2a02e', '#ffcf3f'), ('#7fae3a', '#3f8f88'), ('#8e3a86', '#7a55c7'), ('#f2c94a', '#ffffff'), ('#c42f55', '#ff8fae'), ('#e8762e', '#3f7fd1')]
n = 0
for k, z in enumerate((.12, .6, 1.06, 1.5, 1.92)):
    box(rx, Y - .24, z, rw, .42, .045, hz, .01)
    if k in (1, 2, 3):
        x = rx - rw / 2 + .15
        while x < rx + rw / 2 - .1:
            r = random.uniform(.068, .09); c, d = F_[(n * 3 + k) % 7]; n += 1
            glas(x, Y - .33, z + .045, r, random.uniform(.2, .3), c, d, n)
            if n % 2:
                glas(x + .02, Y - .15, z + .045, r * .95, random.uniform(.27, .33), F_[(n + 3) % 7][0], F_[(n + 1) % 7][1], n + 1)
            x += r * 2 + .045
for x, c in ((-2.68, '#3f8f88'), (-2.05, '#d9693a')):         # Kisten unten, Schachteln oben
    box(x, Y - .26, .165, .52, .36, .34, mat(c, .85), .025); box(x, Y - .45, .27, .26, .015, .12, '#fff3dc', .005)
box(-1.42, Y - .26, .165, .5, .36, .26, mat('#c98a4a', .8, wood=True), .02)
for i in range(7):
    ball(-1.58 + (i % 4) * .11, Y - .33 + (i // 4) * .13, .45, .065, mat('#c9955a', .9, noise=.2), scale=(1.2, .9, .9), sub=3)
box(-2.6, Y - .24, 1.965, .5, .34, .24, mat('#c98a52', .9), .015); box(-2.6, Y - .415, 2.0, .08, .012, .2, '#e8c08a', 0)
cyl(-2.0, Y - .24, 1.965, .15, .2, mat('#8fb0c8', .35, .4), seg=30); tube([(-2.15, Y - .24, 2.13), (-2.0, Y - .24, 2.3), (-1.85, Y - .24, 2.13)], .01, '#5a6078')
box(-1.5, Y - .24, 1.965, .4, .3, .13, mat('#d9482f', .8), .02)

# ---------- Oberlicht mit Mondschein ----------
fx, fz = -.05, 1.62
box(fx, Y - .03, fz - .07, 1.22, .1, .68, mat('#fff0d8', .8), .02)
box(fx, Y - .075, fz, 1.08, .02, .54, mat('#2f56b0', .4, emit=.75), 0)
scheibe(fx + .3, Y - .088, fz + .37, .085, mat('#fff6c8', .5, emit=1.3), .008)
for x, z in ((-.42, .42), (-.2, .47), (-.32, .27), (.05, .4), (.44, .2)):
    scheibe(fx + x, Y - .088, fz + z, .011, mat('#ffffff', .5, emit=1.6), .006, 10)
V, Fq = [], []
for i in range(60):                                          # Gras vor dem Fenster
    x = fx - .53 + i * .018; h = random.uniform(.06, .2); b = len(V)
    V += [(x - .012, Y - .092, fz), (x + .012, Y - .092, fz), (x + random.uniform(-.04, .04), Y - .092, fz + h)]; Fq.append((b, b + 1, b + 2))
mesh(V, Fq, mat('#1f5a4a', .9, emit=.2), 'gras')
box(fx, Y - .1, fz, .04, .05, .54, '#fff0d8', .008)
box(fx, Y - .1, fz - .1, 1.34, .2, .06, '#fff0d8', .015)
cyl(fx - .42, Y - .13, fz - .04, .045, .09, '#d9693a', r2=.06); _ = [ball(fx - .42 + math.cos(i) * .04, Y - .13, fz + .09 + (i % 3) * .02, .035, '#6fbf45', scale=(1, .6, 1.3), sub=2) for i in range(6)]

# ---------- Waschmaschine (Mitte rechts), darauf Korb ----------
wx = 1.12
wm = mat('#f1ead9', .45)
box(wx, Y - .36, .03, .72, .62, .86, wm, .035)
box(wx, Y - .685, .74, .68, .02, .12, mat('#9ccbd6', .5), .008)
box(wx - .2, Y - .7, .765, .2, .015, .07, '#fff6e2', .006); scheibe(wx + .1, Y - .7, .8, .034, mat('#ff8a3a', .5), .03)
for i in range(3):
    scheibe(wx + .19 + i * .05, Y - .7, .8, .014, mat(('#e2453a', '#ffcf3f', '#4db85a')[i], .4, emit=.5), .02, 16)
scheibe(wx, Y - .69, .4, .245, mat('#b9c2cf', .35, .3), .04, 48); scheibe(wx, Y - .715, .4, .2, mat('#5a6a88', .4), .03, 48); scheibe(wx, Y - .728, .4, .175, mat('#3a5a94', .15, emit=.1), .02, 48)
for i in range(7):
    a = i * .9; ball(wx + math.cos(a) * .09, Y - .74, .36 + math.sin(a) * .06, .05, mat(('#ff8fae', '#ffd23e', '#ffffff', '#7ec8f2')[i % 4], .9), scale=(1, .25, .8), sub=2)
prism([(-.1, .1), (-.06, .1), (.0, -.08), (-.04, -.08)], .004, mat('#dff0ff', .3, emit=.5), (wx - .06, Y - .76, .45))
box(wx, Y - .36, .89, .6, .42, .03, mat('#d9a25a', wood=True), .012)
for i in range(4):                                           # Waeschekorb
    box(wx, Y - .36, .92 + i * .052, .54 + i * .012, .36 + i * .01, .045, mat(tint('#e0ac62', .92 + .05 * (i % 2)), .9), .015)
for i, c in enumerate(('#ff8fae', '#ffffff', '#5aa9e6', '#ffd23e')):
    ball(wx - .17 + i * .115, Y - .38, 1.15, .1, mat(c, .95), scale=(1.1, 1, .7), lumpy=.25, sub=3)
box(wx + .47, Y - .3, .03, .16, .3, .3, mat('#2f6fd6', .6), .02); box(wx + .47, Y - .455, .12, .11, .01, .12, '#ffffff', 0)

# ---------- Heizkessel mit Rohren (rechts) ----------
kx, ky = 2.45, 1.6
kr = mat('#d9693a', .5, noise=.06)
cyl(kx, ky, .1, .4, 1.32, kr, seg=56, bevel=.05)
for z in (.24, .72, 1.24):
    cyl(kx, ky, z, .415, .05, mat('#8f3f24', .5), seg=56)
ball(kx, ky, 1.42, .39, kr, scale=(1, 1, .36))
for i in range(3):
    a = math.radians(210 + i * 60); cyl(kx + math.cos(a) * .3, ky + math.sin(a) * .3, 0, .04, .12, '#4a3a44')
scheibe(kx - .02, ky - .41, .47, .155, mat('#4a3a44', .5), .06); scheibe(kx - .02, ky - .445, .47, .112, mat('#ff9a2e', .5, emit=1.7), .02)
for i in range(4):
    box(kx - .08 + i * .04, ky - .46, .37, .012, .015, .2, '#4a3a44', 0)
scheibe(kx - .02, ky - .41, 1.0, .1, mat('#e9d8a8', .4), .05); scheibe(kx - .02, ky - .438, 1.0, .08, mat('#fffaf0', .5), .01)
prism([(-.008, 0), (.008, 0), (0, .066)], .006, mat('#e2453a'), (kx - .02, ky - .448, 1.0), (0, 38, 0))
ku = mat('#c9824a', .35, .4)
tube([(kx, ky, 1.5), (kx, ky, 2.12), (kx, Y - .1, 2.12)], .075, ku)
for z0 in (2.02, 2.2):
    y0 = Y - .1
    tube([(kx - .1, y0, z0), (.9, y0, z0)], .035, ku)
tube([(.9, Y - .1, 2.02), (.9, Y - .1, 1.0)], .035, ku); tube([(.9, Y - .1, 2.2), (-3.1, Y - .1, 2.2)], .035, ku)
for x in (2.0, 1.4, .3, -.75):
    box(x, Y - .08, 2.16, .05, .12, .08, '#5a6078', .008)
o = tube([(1.6 + math.cos(t / 14 * 6.283) * .07, Y - .16, 2.02 + math.sin(t / 14 * 6.283) * .07) for t in range(14)], .013, '#e2453a', True)

# ---------- Seiten: Werkzeugbrett links, Regenschirm, Schlitten, Farbeimer rechts ----------
box(-W / 2 + .05, .5, 1.32, .05, 1.3, .75, mat('#e0a45e', wood=True), .012)
for y, c, h in ((.05, '#e2453a', .42), (.35, '#3f7fd1', .34), (.65, '#ffcf3f', .46), (.95, '#4f9a45', .38)):
    box(-W / 2 + .1, y, 1.9 - h, .03, .05, h * .62, mat('#8a5230', wood=True), .012); box(-W / 2 + .1, y, 1.9 - h * .4, .035, .15, .1, mat(c, .5), .02)
for i, c in enumerate(('#fff0d8', '#5aa9e6')):              # Farbeimer
    cyl(2.95 - i * .02, 1.0 - i * .3, 0, .13, .26, mat('#cfd3dc', .4, .3), bevel=.008); cyl(2.95 - i * .02, 1.0 - i * .3, .1, .133, .1, mat(c, .7)); cyl(2.95 - i * .02, 1.0 - i * .3, .26, .134, .02, mat(c, .6))
for i in range(3):                                           # Treppe von der Tuer in der rechten Wand
    box(2.45 + i * .3, -.25, 0, .3, 1.05, .18 * (i + 1) - .04, mat('#b8876a', .9, noise=.08), .015)
    box(2.435 + i * .3, -.25, .18 * (i + 1) - .04, .33, 1.1, .045, hz, .012)
tx = W / 2 - .03
box(tx, -.25, .54, .06, 1.02, 1.8, mat('#8a5230', wood=True), .012); box(tx - .03, -.25, .54, .03, .86, 1.72, mat('#ffc878', .6, emit=.9), 0)
o = box(tx - .16, -.05, .56, .05, .84, 1.68, mat('#3f8f88', .6), .015, 24)               # angelehnte Kellertuer, Licht vom Flur
ball(tx - .37, -.36, 1.35, .035, mat('#f2c14a', .3, .5), sub=3)
tube([(2.25, .36, .0), (2.25, .36, .95), (3.1, .36, 1.5)], .024, hz)
tube([(-2.95, 1.15, .02), (-2.98, 1.35, .85), (-2.95, 1.38, .93), (-2.88, 1.36, .9)], .014, '#5a3420'); cyl(-2.955, 1.2, .15, .02, .55, mat('#3f7fd1', .8), r2=.065, rot=(-13, 0, 0))

# ---------- Mitte: Teppich, Kissen, drei Matratzen ----------
cyl(0, .1, .003, 1, .014, mat('#3f8f88', 1, noise=.12), seg=72).scale = (1.95, 1.25, 1)
cyl(0, .1, .005, 1, .015, mat('#ffd9a0', 1), seg=72).scale = (1.8, 1.12, 1); cyl(0, .1, .007, 1, .016, mat('#c9573f', 1, noise=.12), seg=72).scale = (1.7, 1.03, 1)


def lage(h, rechts, delle=.02):
    """Liegt links (Kopfende) offen auf DU auf, haengt rechts (Fussende) zum Boden durch."""
    def f(x):
        k = max(0, min(1, (x - .3) / .78)); k = k * k * (3 - 2 * k)
        return h - (h - rechts) * k - delle * math.sin((x + 1.05) * 1.9) ** 2
    return f


y0, y1 = -.05, .92
matratze(.026, lage(.34, .0), .19, y0, y1, '#f7efe0', '#5a8fd8', '#2f5fae')
matratze(.226, lage(.335, .015), .19, y0 + .03, y1, '#ffd9e0', '#f08aa4', '#c4486a', dx=.05, x0=-1.03, x1=1.03)
matratze(.426, lage(.33, .03), .2, y0 - .02, y1 - .03, '#ffe6a0', '#f2b53a', '#c97a1f', dx=-.04)
# Bettdecke um DU: verdeckt den Koerper (Tafel bei y = 0,1), der Kopf links bleibt frei
dk, dk2 = mat('#3f9f98', .95, noise=.06), mat('#ffe2a0', .95)
box(-.17, .4, .02, 1.42, .98, .325, dk, .13, seg=6)
ball(.52, .4, .15, .15, dk, scale=(3.0, 3.25, 1), sub=4)
for x in (-.7, -.44, -.18, .08, .34):
    for z in (.11, .235):
        scheibe(x + (z > .2) * .12, -.092, z, .03, dk2, .012, 20)
ball(-1.4, .12, .06, .36, mat('#dfe9ff', .95), scale=(1.05, .95, .17), sub=4)          # flaches Kissen am Kopfende: Koepfe sind .6 m gross, liegen also VOR dem Ende
# neben dem Stapel: Pantoffeln, Wasserglas, Buch, Taschenlampe
for i, dx in enumerate((-1.52, -1.33)):
    ball(dx, -.62 + i * .05, .045, .1, mat('#e2453a', .9), scale=(.62, 1.3, .5), sub=3); ball(dx, -.54 + i * .05, .062, .045, mat('#fff0d8', .95), scale=(1.1, .8, .5), sub=3)
box(1.45, .25, .0, .42, .36, .4, mat('#c98a4a', wood=True), .02); box(1.45, .06, .12, .3, .012, .06, '#7a4426', .004)
box(1.4, .24, .4, .24, .17, .035, '#2f6fd6', .008, 14); box(1.41, .24, .435, .22, .16, .03, '#e2453a', .008, -8)
cyl(1.36, .25, .465, .035, .1, mat('#9fd0ea', .15, emit=.12), r2=.042); cyl(1.36, .25, .565, .043, .012, mat('#e6f6ff', .1, emit=.3), r2=.044)           # Wasserglas
# kleiner Zettel an der Waschmaschine
o = box(wx - .22, Y - .69, .6, .13, .006, .1, '#ffe28a', 0); o.rotation_euler.y = .08

# ---------- Licht: Gluehbirne warm, Mond blau ----------
bx, by, bz = .55, .15, 1.92
tube([(bx, by, HR), (bx, by, bz + .1)], .009, '#3a2f45'); cyl(bx, by, bz + .05, .03, .08, '#5a4a44')
cyl(bx, by, bz + .06, .17, .1, mat('#3f8f88', .5), r2=.05).visible_shadow = False
b = ball(bx, by, bz, .062, mat('#ffe3a0', emit=5), sub=3); b.visible_shadow = False
point(bx, by - .1, bz - .06, 62, '#ffc47a', .12)
point(kx - .1, ky - .75, .5, 5, '#ff9a4a', .1)
area(fx, Y - .25, fz + .35, .8, 24, '#8fb0ff', (-52, 0, 0))
area(-.6, -3.4, 2.3, 3, 60, '#9db4ff', (62, 0, -8))          # kuehles Licht von vorn, haelt Gesicht und Formen lesbar
import bl
bl._world('#3a4c94', '#4a5fae', .62)

camera((-.1, -4.35, 1.2), (0, 1, .98), 29)
render('e2b_keller', 'nacht', {
    'mitte': (0, -.5, .02), 'kopf': (-1.4, .1, .1), 'treppe': (2.1, -.25, 0), 'tuer': (2.95, -.25, .545), 'obenauf': (-.4, .35, .97), 'stapel': (0, .4, 0), 'links': (-1.7, -.2, 0), 'rechts': (1.9, -.2, 0), 'vorne': (0, -1.3, 0), 'regal': (-2.05, 1.3, 0), 'maschine': (1.1, 1.1, 0)}, exposure=.1)
