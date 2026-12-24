"""Strand (Folge 6), Nullpunkt = Tuerschwelle. Das Meer liegt VORN: Wasserlinie y -9, Wasser bis zum Horizont, Kameras der Totalen stehen ueber dem Wasser.
Rechts und links vom Haus 40 Strandkoerbe in glaenzender Folie (alle mit Blick aufs Meer), hinten Duenen mit Strandhafer.
Zwei tiefe Reifenspuren (Mitte x 1.6 und 3.6) beginnen eine Handbreit vor der Hauswand und laufen ins Wasser. Bus, Frau Stoll, Ziegel, Kinder sind Requisiten.
Dachflaeche vorn frei: Anker dach1 bis dach28 aus e6_haus_bau. Ansicht: t."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from mathutils import noise as mn
import e6_haus_bau as H
from e6_haus_bau import mesh, tint, neu
from e6_g2hilfe import ansichten

WASSER = -.13


def glatt(a, b, v):
    t = max(0., min(1., (v - a) / (b - a))); return t * t * (3 - 2 * t)


def hoehe(x, y):
    """Gelaende: vor dem Haus eben, ab y -7.4 sanft ins Wasser, hinten Duenen."""
    v = -.95 * glatt(-7.2 + .25 * math.sin(x * .3 + 1), -14.5 + .25 * math.sin(x * .3 + 1), y) if y < 0 else 0
    d = max(glatt(9.5, 20, y), glatt(17, 27, abs(x - .6)) * glatt(-7, 0, y)) 
    n = .5 + .5 * mn.noise(Vector((x * .085, y * .11, 4))) + .22 * mn.noise(Vector((x * .22, y * .25, 9)))
    v += d * (.7 + 3.6 * max(0, n)) * glatt(-12, -4, y)
    fern = max(abs(x - .6) - 7, -y - 8.5, y - 9, 0)
    return v + .05 * mn.noise(Vector((x * .6, y * .6, 2))) * min(1, fern / 3)


def sand():
    m = mat('#f2d8a4', .95, noise=.1, noise_scale=1.3, color2='#ebcb92', bump=.12)
    nx, ny, x0, x1, y0, y1 = 300, 190, -75, 76, -16, 60

    def k(u):                                                                      # in der Mitte feiner
        return .5 + (u - .5) * (.28 + .72 * abs(2 * u - 1) ** 1.6)
    X = [x0 + (x1 - x0) * k(i / nx) for i in range(nx + 1)]
    Y = [y0 + (y1 - y0) * (j / ny) ** 1.35 for j in range(ny + 1)]
    V = [(x, y, hoehe(x, y)) for y in Y for x in X]
    F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    o = mesh(V, F, m, 'sand')
    for p in o.data.polygons:
        p.use_smooth = True
    # nasser Saum
    n = 160
    V, F = [], []
    for i in range(n + 1):
        x = -60 + 120 * i / n
        w = .28 * math.sin(x * .33 + 1) + .14 * math.sin(x * .9)
        for y in (-7.75 + w, -8.4 + w, -9.6 + w):
            V.append((x, y, hoehe(x, y) + .006))
        if i:
            a = 3 * i
            F += [(a - 3, a - 2, a + 1, a), (a - 2, a - 1, a + 2, a + 1)]
    o = mesh(V, F, mat('#dfbf88', .6, noise=.1, noise_scale=2), 'nass'); o.visible_shadow = False


def meer():
    w = mat('#2fa3cf', .16, noise=.25, color2='#57c4e2', noise_scale=.16, bump=.18, emit=.06)
    box(0, -258.9, WASSER - .3, 900, 500, .3, w, 0)
    fl = mat('#8fe0e6', .16, noise=.15, noise_scale=.5, alpha=.55)
    schaum = mat('#ffffff', .7, emit=.12)
    n = 260
    for q, (y0, b) in enumerate(((-8.95, .16), (-10.3, .1), (-12.6, .12), (-16.5, .16), (-23, .22), (-33, .3))):
        V, F = [], []
        for i in range(n + 1):
            x = -70 + 140 * i / n
            w_ = .28 * math.sin(x * .33 + 1 + q) + .14 * math.sin(x * .9 + q * 2) + .1 * mn.noise(Vector((x * .8, q, 1)))
            d = b * (.55 + 1.1 * abs(mn.noise(Vector((x * .45, q * 7, 3))))) * (1 if q == 0 else max(0, min(1, 2.4 * mn.noise(Vector((x * .13, q * 5, 8))) + .5)))
            V += [(x, y0 + w_, WASSER + .012), (x, y0 + w_ - d - .001, WASSER + .012)]
            if i:
                a = 2 * i
                F.append((a - 2, a - 1, a + 1, a))
        mesh(V, F, schaum, 'schaum')
    for i in range(420):                                                           # Glitzern
        y = -11 - 150 * random.random() ** 2.2
        o = ball(random.uniform(-1, 1) * (12 - y), y, WASSER + .012, .05 + .004 * -y, mat('#eafcff', .4, emit=.45), scale=(random.uniform(2, 5), .5, .06), sub=2)
        o.visible_shadow = False


def korb(streifen):
    """Strandkorb, Front -y, in glaenzender Schutzfolie. 1.25 breit, 1.65 hoch."""
    fl, w = mat('#e2b878', .85, noise=.25, noise_scale=22, bump=.5), mat('#fff6e4', .7)
    st = mat(streifen, .85)
    box(0, .05, .06, 1.16, .74, .38, fl, .04)
    box(0, -.02, .44, 1.0, .62, .1, st, .04)
    box(0, .36, .3, 1.16, .1, 1.05, fl, .04); box(0, .29, .52, .98, .08, .74, st, .03)
    for i in range(3):
        box(-.32 + i * .32, .246, .54, .1, .01, .7, w, .003); box(-.32 + i * .32, -.02, .538, .1, .6, .012, w, .003)
    for s in (-1, 1):
        box(s * .55, .05, .06, .09, .74, 1.02, fl, .04); box(s * .55, -.02, 1.05, .11, .6, .04, mat('#c98746', .6, wood=True), .012)
    prism([(-.42, 0), (.42, 0), (.42, .16), (.3, .34), (-.42, .34)], 1.2, fl, (0, .0, 1.22), (0, 0, -90), .03)
    box(0, -.36, 1.2, 1.18, .04, .09, w, .012)
    for i in range(6):
        box(-.5 + i * .2, -.385, 1.14, .1, .012, .1, st if i % 2 else w, .004)
    # Folie: etwas groesser, knittrig, glaenzend, oben gebunden
    f = mat('#f2faff', .06, alpha=.36, noise=.2, noise_scale=3, bump=1.0)
    nx, nz = 40, 14
    V, F = [], []
    for j in range(nz + 1):
        z = 1.7 * j / nz
        for i in range(nx):
            a = i / nx * 6.283
            r = (abs(math.cos(a)) ** 3.2 + abs(math.sin(a)) ** 3.2) ** (-1 / 3.2)
            e = 1 if j < nz - 3 else (.94, .72, .3)[j - nz + 2] if j > nz - 3 else .99
            k = 1 + .035 * mn.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, z * 2.6))) + (.05 if j == 0 else 0)
            V.append((math.cos(a) * r * .7 * e * k, .03 + math.sin(a) * r * .52 * e * k, .015 + z + (.03 if j == nz else 0)))
        if j:
            a0 = (j - 1) * nx
            F += [(a0 + i, a0 + (i + 1) % nx, a0 + nx + (i + 1) % nx, a0 + nx + i) for i in range(nx)]
    F.append(tuple(range(nz * nx, (nz + 1) * nx)))
    o = mesh(V, F, f, 'folie')
    o.visible_shadow = False
    ball(0, .03, 1.76, .06, mat('#eef8ff', .1, alpha=.7), scale=(1, 1, 1.3), lumpy=.3, sub=2); cyl(0, .03, 1.715, .05, .025, mat('#ff6f5a', .5))
    def glanz(x, z, h, b):                                                         # Glanzstreifen, folgen der Folie
        V, F = [], []
        for k in range(9):
            zz = z + h * k / 8
            for q in (-1, 1):
                xx = x + .10 * k / 8 + q * b / 2 * math.sin(math.pi * (k + .7) / 9.4) ** .5
                y = .03 - .55 * max(.0, 1 - abs(xx / .72) ** 3.2) ** (1 / 3.2)
                V.append((xx, y, zz))
            if k:
                F.append((2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k))
        o = mesh(V, F, mat('#ffffff', .3, emit=.55), 'glanz'); o.visible_shadow = False
    glanz(-.56, .35, .95, .075); glanz(-.43, .55, .55, .035); glanz(.36, .22, .6, .06)


def koerbe():
    """20 links, 20 rechts, jeder verlinkt kopiert."""
    vor = []
    for c in ('#3f7fd1', '#e8553c', '#3f9f98', '#ffb52e'):
        vor.append(neu(korb, c))
    P = []
    for j, y in enumerate((-1.2, 2.0, 5.2)):
        P += [(-7.0 - i * 2.05 - .5 * (j % 2), y) for i in range(7 if j < 2 else 6)]
    for j, y in enumerate((-3.4, -.4, 2.6)):
        P += [(9.0 + i * 2.05 + .5 * (j % 2), y) for i in range(7 if j < 2 else 6)]
    bpy.context.view_layer.update()
    T0 = [[(o, o.matrix_basis.copy()) for o in L] for L in vor]
    from mathutils import Matrix
    for n, (x, y) in enumerate(P):
        T = Matrix.Translation((x + random.uniform(-.12, .12), y + random.uniform(-.15, .15), hoehe(x, y) - .01)) @ Matrix.Rotation(math.radians(random.uniform(-7, 7)), 4, 'Z')
        for o, M0 in T0[n % 4]:
            q = o.copy(); q.matrix_basis = T @ M0; bpy.context.scene.collection.objects.link(q); q.visible_shadow = o.visible_shadow
    for L in vor:
        for o in L:
            bpy.data.objects.remove(o)
    print('Koerbe:', len(P))
    return P


def halme(n, wo):
    """Strandhafer als ein Netz: wo() liefert (x, y)."""
    for c in ('#a9b85a', '#8fa84c', '#c9c46a'):
        V, F = [], []
        for _ in range(n // 3):
            x, y = wo()
            z = hoehe(x, y)
            for k in range(7):
                a, h = random.random() * 6.28, random.uniform(.35, .75)
                dx, dy = math.cos(a) * .22, math.sin(a) * .22
                px, py = x + dx * .3, y + dy * .3
                i = len(V)
                V += [(px - .012, py, z - .03), (px + .012, py, z - .03), (px + dx * .55 + .008, py + dy * .55, z + h * .7), (px + dx * .55 - .008, py + dy * .55, z + h * .7), (px + dx * 1.2, py + dy * 1.2, z + h)]
                F += [(i, i + 1, i + 2, i + 3), (i + 3, i + 2, i + 4)]
        mesh(V, F, mat(c, .9), 'laub')


def spuren():
    """Reifenspuren aus e6_haus_bau, dem Hang zum Wasser angepasst."""
    L = neu(lambda: H.spur([(2.6, -.12), (2.6, -9.3)], boden='#d2ac70', rand='#eccb92', tief=.07, b=.4))
    bpy.context.view_layer.update()
    for o in L:
        if o.type == 'MESH':
            for v in o.data.vertices:
                p = o.matrix_world @ v.co
                k = glatt(-9.1, -7.8, p.y)
                v.co.z = v.co.z * (.25 + .75 * k) + hoehe(p.x, p.y) + .012 * (1 - k)


def beiwerk(P):
    # Muscheln, Flaggen, Kiosk, Duenenzaun
    for _ in range(90):
        x, y = random.uniform(-16, 18), random.uniform(-8.3, -4.0)
        if 1.1 < x < 5.2 or -4.4 < x < -2.6 or any(abs(x - a) < 1 and abs(y - b) < 1 for a, b in P):
            continue
        ball(x, y, hoehe(x, y) + .008, random.uniform(.025, .05), mat(random.choice(('#fff3e4', '#ffc9b0', '#f2a98f', '#e9e2f4')), .5), scale=(1, .8, .4), sub=2)
    for x, y, h in ((-6.2, -6.4, 3.4), (12.5, -6.6, 3.4)):                        # Flaggen
        cyl(x, y, hoehe(x, y) - .1, .035, h, mat('#ffffff', .5)); ball(x, y, h - .08, .06, mat('#ffd23e', .5), sub=3)
        c = mat('#e8453c' if x < 0 else '#ffb52e', .8)
        V, F = [], []
        for i in range(13):
            u = i / 12
            for k in (0, 1):
                V.append((x + .04 + u * .9, y + .06 * math.sin(u * 9), h - .75 + k * .55 - .1 * u * (1 - 2 * k) * .6))
            if i:
                F.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
        mesh(V, F, c, 'flagge')

    def kiosk():                                                                   # geschlossener Eiskiosk in den Duenen
        box(0, 0, 0, 3.4, 2.4, 2.3, mat('#8fd3f0', .8, noise=.04), .04)
        for i in range(8):
            box(-1.49 + i * .425, -1.21, .05, .2, .03, 2.2, mat('#ffffff', .8), .01)
        box(0, -1.24, 1.0, 2.2, .05, .9, mat('#3f7fd1', .6), .02); box(0, -1.4, .92, 2.4, .4, .06, mat('#fff3dc', .6), .015)
        prism([(-2.0, 0), (2.0, 0), (1.5, .7), (-1.5, .7)], 3.0, mat('#ff8a5c', .8), (0, 0, 2.3), bevel=.03)
        text('EIS', 0, -1.45, 2.38, .5, mat('#ffffff', .6), extrude=.03)
    H.gruppe(kiosk, -13.5, 12.5, hoehe(-13.5, 11.3) - .1, 12)
    for a, b in ((-24, -10.5), (7.5, 24)):                                        # Duenenzaun aus Latten
        n = int((b - a) / .16)
        for i in range(n):
            x = a + i * .16; y = 9.4 + .3 * math.sin(x * .5)
            box(x, y, hoehe(x, y) - .05, .07, .02, random.uniform(.75, .95), mat('#d9b98a', .9), .004)
        for z in (.25, .65):
            tube([(a + (b - a) * k / 30, 9.4 + .3 * math.sin((a + (b - a) * k / 30) * .5), hoehe(a + (b - a) * k / 30, 9.4) + z) for k in range(31)], .012, mat('#8a7a5a', .7))


A = {'wasserlinie': (.6, -9, WASSER), 'matti': (4.3, -7.9, round(hoehe(4.3, -7.9), 3)), 'sandm': (2.3, -6.2, 0), 'sandd': (2.95, -6.3, 0), 'stoll': (-3.4, -4.2, 0), 'ziegel': (-1.2, -1.0, 0), 'bus': (-13, -3.6, 0),
     'spurl': (1.6, -6.2, 0), 'spurr': (3.6, -6.2, 0), 'spuranfang': (2.6, -.12, 0), 'horizont': (0, -400, 0)}
for ANS in ansichten('t'):
    reset(21)
    sand(); meer(); spuren()
    P = koerbe()

    def duene():
        while True:
            x, y = random.uniform(-45, 46), random.uniform(9.8, 34)
            if hoehe(x, y) > .8:
                return x, y

    def seite():
        x = random.choice((-1, 1)) * random.uniform(21.5, 34) + .6
        return x, random.uniform(-2, 12)
    halme(1500, duene); halme(420, seite)
    beiwerk(P)
    H.haus(kueche='offen', matti='offen')
    H.wolken([(112, 190, 60, 6), (64, 190, 66, 6), (88, 200, 92, 5), (-70, 200, 40, 6), (-112, 200, 46, 7), (-38, 200, 38, 5)])
    light_day(sun=(50, 0, -40), power=3.6, sky='#5db8f5', sky2='#d8f0ff', ambient=.74, warm='#fff0d2', soft=1.4)
    bl._sun((58, 0, 150), .6, '#fff0dc', 6)
    camera(*H.KAM['tot'][0])
    render('e6_strand', ANS, {**H.ANKER, **A}, exposure=-.12)
