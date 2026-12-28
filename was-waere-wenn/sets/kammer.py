"""Set kammer (Folge 2). a = Kartenraum der Schule, b = Buecherei-Ecke, c = Keller. Jeder Raum ist rundum geschlossen (Kamera darf ueberall hinschauen)."""
from bl import *
import bl
ANS = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
reset(11)
HOLZ, HOLZ2 = mat('#c98746', .7, wood=True), mat('#a5642f', .75, wood=True)


def raum(b, t, h, wand, unten, boden, bretter=True):
    """Raum x -b/2..b/2, y -t/2..t/2; Waende nur nach innen sichtbar genug, keine wirft Schatten."""
    W, U, L = mat(wand, .95, noise=.05, noise_scale=1.5), mat(unten, .85, noise=.05), mat('#fff3dc', .7)
    O = []
    for x, y, sx, sy in ((0, t / 2 + .1, b + .4, .2), (0, -t / 2 - .1, b + .4, .2), (-b / 2 - .1, 0, .2, t + .4), (b / 2 + .1, 0, .2, t + .4)):
        O.append(box(x, y, 0, sx, sy, h, W, 0))
        s = -1 if (x + y) > 0 else 1
        q = lambda z, hh, d, m: O.append(box(x + (s * (.1 + d / 2) if sy > sx else 0), y + (s * (.1 + d / 2) if sx > sy else 0), z, sx if sx > sy else d, sy if sy > sx else d, hh, m, 0))
        q(0, 1.0, .02, U); q(1.0, .06, .05, L); q(0, .13, .05, L)
    O.append(box(0, 0, h, b + .4, t + .4, .1, '#fff6e6', 0))
    box(0, 0, -.12, b + .4, t + .4, .05, '#5a3a28', 0)
    if bretter:
        for i in range(int(b / .24) + 1):
            box(-b / 2 + .12 + i * .24, 0, -.05, .234, t, .05, mat(boden, .7, noise=.12, noise_scale=2, wood=True) if i % 3 else mat(boden, .72, wood=True), .006)
    else:
        box(0, 0, -.05, b, t, .05, mat(boden, .9, noise=.2, noise_scale=1.2), 0)
    for o in O:
        o.visible_shadow = False
    return O


def tuer(x, y, rot, c, schild=None):
    a = math.radians(rot)
    G = lambda dx, dy: (x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a))
    for dx, w, z, h in ((-.56, .13, 0, 2.13), (.56, .13, 0, 2.13), (0, 1.29, 2.12, .13)):
        box(*G(dx, -.05), z, w, .12 if h > 1 else .15, h, mat('#fff3dc', .6), .015, rot)
    box(*G(0, -.03), 0, 1.0, .06, 2.12, mat(c, .6), .012, rot)
    for z, h in ((.2, .7), (1.1, .82)):
        box(*G(0, -.07), z, .7, .03, h, mat(c, .5), .02, rot)
    box(*G(0, -.3), 0, 1.1, .5, .012, mat('#8a5a3a', .95), .004, rot)
    if schild:
        box(*G(0, -.1), 1.5, .5, .02, .2, '#fff6e0', .01, rot)
        text(schild, *G(0, -.125), 1.6, .13, mat('#4a3a6a'), rot=(90, 0, rot), extrude=.003)


def rolle(x, y, z, l, r, c, rx=0, ry=90):
    cyl(x, y, z, r, l, mat('#f4e6c2', .9), rot=(rx, ry, 0), seg=20); cyl(x, y, z + (.02 if ry == 0 else 0), r * 1.12, l * .12, mat(c, .7), rot=(rx, ry, 0), seg=20)


def karte(x, y, z, w, h, rot, grund='#8fd0ea', land=('#8cc46a', '#f2c35a', '#e98f6a'), seed=1):
    """Landkarte an der Wand."""
    random.seed(seed); a = math.radians(rot)
    G = lambda dx, dy: (x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a))
    box(*G(0, -.012), z, w, .012, h, mat(grund, .9), 0, rot)
    for zz in (z - .03, z + h - .02):
        cyl(*G(0, -.03), zz + .02 - (w + .1) / 2, .028, w + .1, HOLZ2, rot=(0, 90, rot), seg=16)
    for i in range(7):
        cx, cz, r = random.uniform(-.34, .34) * w, z + h * random.uniform(.22, .8), h * random.uniform(.08, .2)
        p = [(cx + r * (1 + .3 * math.sin(k * 2.1 + i)) * math.cos(k / 14 * 6.283), r * (1 + .25 * math.cos(k * 1.7 + i)) * math.sin(k / 14 * 6.283)) for k in range(14)]
        o = prism([(q[0], q[1]) for q in p], .006, mat(land[i % 3], .9), (*G(0, -.022 - i * .005), cz), (0, 0, rot))


def regal(x, y, w, h, rot, n=4, tief=.36, m=None):
    a = math.radians(rot); m = m or HOLZ
    G = lambda dx, dy: (x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a))
    box(*G(0, .01), 0, w, .03, h, HOLZ2, 0, rot)
    for s in (-1, 1):
        box(*G(s * w / 2, -tief / 2), 0, .05, tief, h, m, .012, rot)
    for i in range(n + 1):
        box(*G(0, -tief / 2), .06 + i * (h - .1) / n, w, tief, .04, m, .01, rot)
    return G, [.1 + i * (h - .1) / n for i in range(n)], (h - .1) / n


BC = ('#e8553c', '#3f7fd1', '#ffbf3a', '#4da85c', '#8a5fd0', '#f4efe2', '#e98fb0', '#2f8f98', '#c8743a')


def buecher(G, z, w, hoch, tief=.36, rot=0):
    x = -w / 2 + .06
    while x < w / 2 - .08:
        b, hh = random.uniform(.03, .065), hoch * random.uniform(.62, .88)
        if random.random() < .1:
            x += random.uniform(.05, .15)
        box(*G(x + b / 2, -tief / 2 - .02), z, b - .004, tief * .68, hh, mat(random.choice(BC), .75), .005, rot); x += b


if ANS == 'a':          # ---------------- Kartenraum 4.4 x 3.6 ----------------
    raum(4.4, 3.6, 2.7, '#f0d79c', '#8fb39a', '#b87a46')
    tuer(.55, 1.8, 0, '#c8703a')
    karte(-.9, 1.79, 1.2, 1.15, .95, 0, seed=4); karte(-2.19, .55, 1.1, 1.3, 1.1, 90, '#a8dcea', seed=9); karte(-2.19, -.95, 1.2, 1.1, .9, 90, '#f3dfae', ('#d98a5a', '#8cc46a', '#c9a04a'), 12)
    karte(2.19, -.9, 1.15, 1.2, 1.0, -90, seed=21); karte(-.9, -1.79, 1.1, 1.5, 1.1, 180, seed=33); karte(1.0, -1.79, 1.2, 1.1, .9, 180, '#a8dcea', seed=40)
    G, zz, dz = regal(2.18, .75, 1.7, 2.1, -90, 5, .5)
    for i, z in enumerate(zz):
        for j in range(4):
            for q in range(2 if j % 2 else 1):
                x, y = G(-.6 + j * .4, -.27); o = cyl(x - .22, y + (q - .5) * .11 * (j % 2), z + .07 + q * .03, .055, .5, mat('#f4e6c2', .9), rot=(0, 90, 0), seg=18)
                o = cyl(x - .24, y + (q - .5) * .11 * (j % 2), z + .07 + q * .03, .058, .07, mat(BC[(i * 3 + j + q) % 9], .7), rot=(0, 90, 0), seg=18)
    cyl(-1.75, 1.35, 0, .22, .55, mat('#5f8fb8', .6), r2=.25, bevel=.02)
    for i in range(6):
        a = i * 1.05; tube([(-1.75 + .08 * math.cos(a), 1.35 + .08 * math.sin(a), .1), (-1.75 + .2 * math.cos(a), 1.35 + .16 * math.sin(a), 1.15 + .12 * (i % 3))], .05, mat('#f4e6c2', .9)); ball(-1.75 + .2 * math.cos(a), 1.35 + .16 * math.sin(a), 1.17 + .12 * (i % 3), .055, mat(BC[i], .7), sub=3)
    box(-1.55, -1.3, 0, .9, .6, .72, HOLZ, .02); cyl(-1.6, -1.3, .72, .1, .05, HOLZ2, bevel=.01); ball(-1.6, -1.3, 1.0, .22, mat('#5fb4dc', .5)); ball(-1.55, -1.38, 1.03, .17, mat('#8cc46a', .7), lumpy=.35)
    box(1.55, -1.35, 0, .6, .45, .4, mat('#d9a35e', .8), .02); box(1.5, -1.35, .4, .5, .4, .32, mat('#e0b070', .8), .02)
    cyl(0, 0, 2.52, .24, .1, mat('#fff3c4', emit=1.6), bevel=.03)
    bl._world('#fff4e2', '#fff4e2', .62); bl._sun((38, 0, 30), 1.3, '#ffe9c4', 5); area(0, 0, 2.5, 1.4, 34, '#fff0d0')
    A = {'tuer': (.55, 1.4, 0), 'mitte': (0, 0, 0), 'klinke': (.93, 1.7, 1.02)}
    camera((-1.5, -1.45, 1.5), (.5, 1.5, 1.05), 24)
elif ANS == 'b':        # ---------------- Buecherei ----------------
    raum(6.4, 5.0, 2.9, '#f3e2bd', '#7aa0b8', '#b87a46')
    for x in (-2.35, -.8, .75, 2.3):
        G, zz, dz = regal(x, 2.48, 1.5, 2.3, 0, 5)
        for z in zz:
            buecher(G, z, 1.44, dz)
    for y in (1.4, -.2):
        G, zz, dz = regal(3.18, y, 1.5, 2.3, -90, 5)
        for z in zz:
            buecher(G, z, 1.44, dz, rot=-90)
    for x, y in ((-1.1, .5), (1.2, .7)):
        box(x, y, .7, 1.5, .8, .05, HOLZ, .02)
        for sx in (-.65, .65):
            for sy in (-.32, .32):
                box(x + sx, y + sy, 0, .06, .06, .7, HOLZ2, .01)
        for i in range(3):
            box(x - .3 + i * .33, y + .1 * (i % 2), .75, .2, .27, .035 + .03 * (i % 2), mat(BC[(i * 2 + int(x)) % 9]), .006, i * 17)
        cyl(x + .55, y + .2, .75, .09, .02, mat('#3f7f78', .5)); tube([(x + .55, y + .2, .76), (x + .55, y + .2, 1.1)], .014, mat('#e2ab3c', .3, .6)); cyl(x + .55, y + .2, 1.06, .16, .12, mat('#5fae8a', .4), r2=.08, bevel=.01)
    window(-3.16, .9, .95, 1.5, 1.5, rot=90, lit=False); window(-3.16, -1.1, .95, 1.5, 1.5, rot=90)
    rug(0, -.9, 1.5, .8, '#c9566a', '#ffd9a0'); plant(-2.7, -1.9, 1.1)
    box(0, 2.3, 2.42, 2.2, .06, .3, mat('#c9566a', .7), .02); text('PSSST!', 0, 2.26, 2.57, .24, mat('#fff3d2', emit=.2), extrude=.01)
    bl._world('#fff4e2', '#fff4e2', .66); bl._sun((50, 0, 40), 2.0, '#ffe9c4', 4); area(0, 0, 2.7, 2.5, 50, '#fff0d0')
    A = {'tisch': (-1.1, -.1, 0), 'tisch2': (1.2, .1, 0), 'mitte': (0, -.6, 0)}
    camera((.6, -2.2, 1.5), (-.6, 1.6, 1.0), 26)
elif ANS == 'd':        # ---------------- Schulflur vor dem Kartenraum ----------------
    raum(9, 3.0, 2.8, '#f3e2bd', '#5fae8a', '#c9a27a', False)
    for i in range(9):
        for j in range(3):
            if (i + j) % 2:
                box(-4 + i, -1 + j, 0, .99, .99, .006, mat('#e2c49c', .8), .003)
    tuer(-.55, 1.5, 0, '#c8703a', 'KARTEN')
    ball(-.15, 1.36, 1.05, .035, mat('#e2ab3c', .3, .7), sub=3); tube([(-.15, 1.4, 1.05), (-.15, 1.34, 1.05), (-.27, 1.34, 1.05)], .018, mat('#e2ab3c', .3, .7))
    for i in range(6):
        x = 1.0 + i * .46
        box(x, 1.3, 0, .44, .36, 1.75, mat(('#3f8fb8', '#e8a83c')[i % 2], .5), .02)
        for z in (1.4, 1.46, 1.52):
            box(x, 1.115, z, .24, .01, .02, mat('#2c4a66'), 0)
        ball(x + .15, 1.11, .95, .02, mat('#dfe5ef', .3, .6), sub=3)
    for i in range(5):
        cyl(-3.6 + i * .42, 1.45, 1.35, .02, .1, mat('#a5642f'), rot=(90, 0, 0))
    box(-2.8, 1.47, 1.3, 2.3, .04, .12, HOLZ, .01); box(-2.8, 1.25, .42, 2.2, .34, .05, HOLZ, .02)
    for x in (-3.7, -1.9):
        box(x, 1.25, 0, .06, .3, .42, HOLZ2, .01)
    for i in range(4):
        box(-3.4 + i * .4, 1.485, 1.75, .3, .01, .38, mat(('#fff6e0', '#bfe4f5', '#ffd9a0', '#d9f0c0')[i]), 0); box(-3.4 + i * .4, 1.478, 1.85, .16, .006, .14, mat(BC[i]), 0)
    cyl(.55, 1.3, 0, .16, .4, mat('#3f8fd0', .5), r2=.19, bevel=.02)
    for x in (-2.5, 0, 2.5):
        cyl(x, 0, 2.72, .22, .08, mat('#fff3c4', emit=1.6), bevel=.03)
    bl._world('#fff4e2', '#fff4e2', .66); bl._sun((44, 0, 30), 1.6, '#ffe9c4', 4); area(0, -.2, 2.6, 3, 50, '#fff0d0')
    A = {'mitte': (0, 0, 0)}
    camera((-1.5, -1.35, 1.35), (.05, .9, 1.05), 24)
elif ANS == 'e':        # ---------------- Gartenhaus innen: Tante Irmis Stube ----------------
    raum(4.4, 3.6, 2.5, '#f2dcb0', '#4f8f8a', '#b87a46')
    window(.35, 1.74, .95, 1.1, 1.15, rot=0, lit=False)
    for s in (-1, 1):
        box(.35 + s * .68, 1.68, .85, .26, .07, 1.35, mat('#e2705a', .95), .03)
    rug(.1, -.05, 1.35, .85, '#c9566a', '#ffd9a0')
    # Sessel rechts, Sitzflaeche .44, schaut nach links (-x)
    sb = mat('#d08a3a', .95, noise=.06)
    box(1.1, .35, .1, .85, .86, .34, sb, .07); box(1.5, .35, .3, .22, .88, .85, sb, .09)
    for s in (-1, 1):
        box(1.12, .35 + s * .43, .1, .86, .17, .56, sb, .08)
    box(1.42, .35, .92, .1, .5, .3, mat('#fff3dc', .95), .03)
    # Fernseher links auf Kommode, Bild nach rechts
    box(-1.75, .45, 0, .55, 1.25, .55, HOLZ, .02)
    for i in range(2):
        box(-1.465, .15 + i * .6, .12, .02, .5, .34, HOLZ2, .01); ball(-1.44, .15 + i * .6, .3, .025, mat('#e2ab3c', .3, .7), sub=3)
    box(-1.75, .45, .55, .46, .98, .72, mat('#7a4a2a', .5), .05); box(-1.515, .4, .62, .02, .74, .56, mat('#4aa85a', .3, emit=.9), .02)
    box(-1.502, .4, .895, .004, .72, .01, mat('#ffffff', emit=1.2), 0); box(-1.502, .4, .64, .004, .01, .52, mat('#ffffff', emit=1.2), 0)
    for z in (.7, .85):
        cyl(-1.51, .855, z, .025, .03, mat('#e2ab3c', .3, .7), rot=(0, 90, 0), seg=16)
    for s in (-1, 1):
        tube([(-1.75, .45, 1.27), (-1.75, .45 + s * .28, 1.72)], .008, '#8f98ab')
    # Stehlampe, Tischchen, Vogelbilder, Regal
    cyl(1.75, 1.25, 0, .16, .04, HOLZ2, bevel=.01); tube([(1.75, 1.25, 0), (1.75, 1.25, 1.35)], .02, mat('#e2ab3c', .3, .7)); cyl(1.75, 1.25, 1.3, .24, .28, mat('#ffe2a0', emit=1.3), r2=.15, bevel=.01); point(1.75, 1.25, 1.42, 12, '#ffd08a', .1)
    cyl(.95, 1.18, 0, .03, .5, HOLZ2); cyl(.95, 1.18, .5, .26, .04, HOLZ, bevel=.01)
    for i, (x, z, c) in enumerate(((-1.0, 1.55, '#bfe4f5'), (-1.5, 1.7, '#d9f0c0'), (1.5, 1.72, '#ffd9a0'))):
        picture(x, 1.77, z, .4, .34, c, ('#7f8fa8', '#e8553c', '#5f8f4a')[i])
    G, zz, dz = regal(-.95, 1.78, .8, 1.15, 0, 2, .3)
    for z in zz:
        buecher(G, z, .74, dz, .3)
    plant(-1.85, -1.3, .9)
    bl._world('#fff0dc', '#fff0dc', .55); bl._sun((52, 0, 28), 1.5, '#ffd9a4', 5); area(0, -.3, 2.4, 1.6, 30, '#ffe6be')
    A = {'mitte': (0, 0, 0), 'sessel': (1.05, .35, 0)}
    camera((-.35, -1.6, 1.35), (.2, 1.0, .82), 22)
else:                   # ---------------- Keller ----------------
    raum(4.6, 3.8, 2.4, '#b9b2c4', '#9a93ab', '#8d8799', False)
    ziegel = mat('#a99fb8', .95, noise=.2, noise_scale=5)
    for j in range(11):
        for i in range(12):
            if (i * 7 + j * 5) % 4 < 2:
                box(-2.2 + i * .4 + (j % 2) * .2, 1.88, .1 + j * .2, .36, .04, .17, ziegel, .008)
    G, zz, dz = regal(1.55, 1.88, 1.3, 1.9, 0, 4)
    for z in zz:
        for i in range(6):
            x, y = G(-.5 + i * .2, -.2); cyl(x, y, z, .065, .17, mat(('#d98a3a', '#b8413a', '#8fae4a', '#e2c04a')[i % 4], .3), bevel=.012, seg=20); cyl(x, y, z + .17, .068, .03, mat('#f4f1e6', .5), seg=20)
    for z, c in ((2.1, '#c8743a'), (1.95, '#8f98ab')):
        tube([(-2.3, 1.75, z), (2.3, 1.75, z)], .04, mat(c, .4, .4))
    box(-1.75, 1.45, 0, .7, .65, .9, mat('#f4f4f8', .4), .03); cyl(-1.75, 1.1, .45, .22, .05, mat('#8fb8d8', .2), rot=(90, 0, 0)); box(-1.75, 1.45, .9, .7, .65, .03, mat('#dfe3ea', .4), .01)
    box(2.0, -.4, 0, .5, .7, .45, mat('#d9a35e', .8), .02); box(1.95, -.35, .45, .42, .5, .3, mat('#c98746', .8), .02)
    tube([(0, 0, 2.4), (0, 0, 2.0)], .008, '#3a3550'); ball(0, 0, 1.95, .07, mat('#fff0b0', emit=4), sub=3)
    bl._world('#c9ccf0', '#c9ccf0', .55); point(0, 0, 1.85, 34, '#ffdf9a', .1); area(0, -.5, 2.3, 2, 16, '#ffe9c4')
    A = {'mitte': (0, .2, 0), 'lager': (-.3, .4, 0)}
    camera((1.2, -1.5, 1.5), (-.3, .7, .5), 25)
render('kammer', ANS, A)
