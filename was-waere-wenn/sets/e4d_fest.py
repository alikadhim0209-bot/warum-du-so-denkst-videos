"""Strassenfest (Folge 4, Kapitel 16 "streit"): die Wohnstrasse aus strasse.py, gesperrt, Donnerstagnachmittag, Sonne aus Suedwest.
Strasse laeuft in x-Richtung. Bank bei x = 0 (DU steht darauf und schaut nach -x), davor der Halbkreis, dahinter die Kuchentafel,
am letzten Platz der Suedseite (x = -11.45) sitzt Herr Petersen. Ansicht a = Totale vom Suedgehweg. Fahrten: sets/fahrten/e4d_fest.py
Haeuser, Garten und Boden kommen als Quelltext aus strasse.py (bis "Strassenmoebel"), ohne Hydrant, Blumenkuebel, Muelltonnen, Schilder."""
import os
import re

_q = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'strasse.py')).read()


def _tausch(a, b):
    global _q
    assert a in _q, 'strasse.py hat sich geaendert, es fehlt: ' + a[:60]
    _q = _q.replace(a, b)


_tausch(_q[_q.index('# Vordergrund rechts: Hydrant'):_q.index('for _ in range(900):')], '')
_tausch('paving(-7, 7, -5.2, -2.21', 'paving(-16, 10, -5.2, -2.21')
_tausch('paving(-13, 13, 3.01', 'paving(-17, 13, 3.01')
_tausch('NAH += made(hedge, -6.7, 5.2, -3.5, 5.2, .95, .6', 'NAH += made(hedge, -6.7, 5.25, -3.45, 5.25, 1.5, .62')     # die Hecke, in die Papa guckt
_tausch('NAH += made(hedge, -12.5, 5.2, -8.4, 5.2, .95', 'NAH += made(hedge, -12.5, 5.2, -8.4, 5.2, 1.15')
_tausch('range(900)', 'range(1500)')
_tausch('random.uniform(-5.5, 5), random.uniform(-1.85, 2.7)', 'random.uniform(-13, 5), random.uniform(-1.85, 2.7)')
exec(compile(_q[:_q.index('# ---------- Strassenmoebel')], 'strasse.py', 'exec'), globals())

R = random.uniform
random.seed(77)
BUNT = ('#ff5a5f', '#ffc930', '#3fb6e8', '#5cc76a', '#ff8fbf', '#ff9340', '#9a7ae0')


class neu:
    """with neu() as g: ...  -> g.o = die neuen Objekte"""
    def __enter__(self):
        self.a = set(bpy.data.objects); self.o = []; return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def gruppe(fn, x, y, z=0, rot=0, s=1):
    with neu() as c:
        fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler, e.scale = (x, y, z), (0, 0, math.radians(rot)), (s, s, s)
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o


# ---------- Strasse verlaengern, Suedseite (Bauart wie in fahrten/strasse.py, Kapitel pause) ----------
with neu() as G:
    for s in (-1, 1):
        box(s * 26, -3.7, .05, 28 if s < 0 else 32, 3.0, .09, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02)
        box(s * 27.5, 3.86, .05, 22, 1.7, .09, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02)
        box(s * 26, -2.13, -.05, 20, .16, .19, '#c3c1c4', .02); box(s * 26, 2.93, -.05, 20, .16, .19, '#c3c1c4', .02)
    for i in list(range(-24, -14)) + list(range(15, 25)):
        box(i * 1.9 - .5, .4, 0, 1.0, .11, .006, mat('#f3f0e2', .9, noise=.15, noise_scale=15), 0)
    lawn(-17, -8.4, 13, -5.3, 60)
    flowers(-16, -7.1, -1.2, -6.8, 80, h=.3); flowers(1.6, -7.1, 11, -6.8, 60, h=.3)

    def _haus(w, wall, roof, sh, h=5.6):
        house(0, 3, w, 6, h, wall, roof, 0, 2, 3, True, sh)
        for f in range(2):
            for c in range(3):
                if f or c != 1:
                    xx = (c - 1) * w / 3
                    box(xx, -.22, f * h / 2 + h / 2 * .32 - .3, .95, .2, .18, mat('#b5653a', wood=True), .03)
                    geranien(xx - .42, xx + .42, -.22, f * h / 2 + h / 2 * .32 - .1, 6, ('#ff7fa0', '#ffd23e', '#ffffff'))
    FASS = []
    for x, w, a in ((-9.6, 6.4, ('#bfe0a0', '#c65a3a', '#fff0d8')), (-.6, 6.6, ('#ffd9a0', '#b5533a', '#3f9f98')), (8.8, 6.2, ('#f7b0a0', '#a9483a', '#fff0d8')), (18.5, 6.4, ('#a8d4ea', '#cf5638', '#fff0d8')), (-19, 6.6, ('#ffe09a', '#a9483a', '#3f7fd1')), (-28, 6.6, ('#f7b0a0', '#cf5638', '#fff0d8'))):
        FASS += gruppe(lambda: _haus(w, *a), x, -12.6, 0, 180)
    nachbar(20.2, 6.6, '#f7c48c', '#a9483a', '#3f7fd1'); nachbar(-26.5, 6.6, '#9fd2c0', '#d1573a', '#fff0d8')
    L, W = [], []
    for a in ((-17, -11), (-9.4, -2.0), (.6, 6.6), (8.6, 13)):
        L += made(hedge, a[0], -7.5, a[1], -7.5, 1.0, .6, '#4a9a3c')
    for x, y, h, s in ((-4.9, -14, 6.2, 1.5), (4.2, -13.5, 6.4, 1.5), (13.6, -13, 6.2, 1.5), (-14.3, -13, 6.2, 1.5), (30, -9, 7, 2), (33, 1.5, 7, 2.3), (30, 10, 7, 2), (-33, -8, 7, 2), (-36, 1.5, 7, 2.3), (-33, 9, 7, 2)):
        (W if x < -30 else L).extend(made(tree, x, y, h, '#4f9e35', s=s))
    leafify(L, .19, 1.5)
    with neu() as LW:
        leafify(W, .19, 1.5)
    LAUBW = LW.o
    for x in range(-30, 34, 7):
        made(tree, x, -24, 7, '#458f33', s=2)
    for ang, w, h, c in [(-90, 60, 19, '#86c069'), (-62, 58, 18, '#92c871'), (-118, 58, 18, '#7ab765'), (0, 60, 17, '#86c069'), (-30, 58, 18, '#92c871'), (180, 60, 17, '#86c069'), (-150, 58, 18, '#92c871')]:
        hill(ang, 125, w, h, c, lump=.2)
for o in G.o:
    o.visible_shadow = o.visible_diffuse = False
bpy.context.view_layer.update()
co = bpy.data.collections.new('gegenseite'); bpy.context.scene.collection.children.link(co)      # Fassaden im Schatten: eigene Sonne nur fuer sie
for o in G.o:
    if o.type == 'MESH' and (o in FASS or o.matrix_world.translation.y < -7):
        co.objects.link(o)
d = bpy.data.lights.new('gegensonne', 'SUN'); d.energy, d.angle, d.color = 3.2, .03, rgb('#fff0d2')[:3]
o = bpy.data.objects.new('gegensonne', d); o.rotation_euler = (math.radians(-50), 0, math.radians(25)); bpy.context.scene.collection.objects.link(o)
o.light_linking.receiver_collection = co


# ---------- weisse Linie auf dem Bordstein (fuer die Schnecken) ----------
for yk in (-2.13, 2.93):
    x = -30.0
    while x < 30:                                         # von Hand gemalt: kleine Stuecke, leicht wackelig, durchgehend
        box(x + .5, yk + .008 * math.sin(x * 1.7), .132, 1.03, .075 + .008 * math.sin(x * 2.9), .0135, mat('#ffffff', .8, emit=.12), .003, .5 * math.sin(x * 2.3), seg=1)
        x += 1


# ---------- Laternen mit Schaumstoff-Pullis ----------
LAMP = []


def pulli(x, y, z0, z1, cols, r=.17):
    """Dicke Schaumstoffringe, Buendchen, zwei leere Aermel, Knoepfe."""
    n = round((z1 - z0) / .15)
    h = (z1 - z0) / n
    for i in range(n):
        cyl(x, y, z0 + i * h, r + .006 * (i % 2), h + .012, mat(cols[i % len(cols)], .95, noise=.1, noise_scale=22, bump=.35), bevel=.035)
    for z in (z0 - .05, z1 - .01):
        cyl(x, y, z, r * .82, .08, mat(cols[-1], .95, bump=.3, noise=.1, noise_scale=30), bevel=.025)


def laterne(x, y, cols, h=4.3):
    b = .14
    dk = mat('#2f3550', .5)
    cyl(x, y, b, .06, h, dk); cyl(x, y, b, .15, .22, dk, r2=.09, bevel=.01)
    cyl(x, y, b + h - .12, .1, .06, dk, bevel=.01)
    cyl(x, y, b + h, .13, .34, mat('#fff1c4', .4, emit=.55), r2=.19)
    for i in range(4):
        a = math.radians(45 + 90 * i)
        tube([(x + math.cos(a) * .135, y + math.sin(a) * .135, b + h), (x + math.cos(a) * .195, y + math.sin(a) * .195, b + h + .34)], .012, dk)
    cyl(x, y, b + h + .34, .25, .16, dk, r2=.05, bevel=.01); ball(x, y, b + h + .53, .045, dk, sub=3)
    pulli(x, y, b + .32, b + 2.12, cols)
    LAMP.append((x, y, b + h - .1))


PL = [('#ff5a5f', '#fff3dc'), ('#3fb6e8', '#ffc930'), ('#5cc76a', '#ff8fbf'), ('#ff9340', '#7a63d0'), ('#ffc930', '#ff5a5f', '#3fb6e8'), ('#ff8fbf', '#fff3dc')]
NORD = [(-16.4, 3.4), (-10.4, 3.4), (-4.55, 3.4), (2.9, 3.4), (9.0, 3.4), (15.5, 3.4)]
SUED = [(-13.6, -2.62), (-7.3, -2.62), (3.4, -2.62), (9.6, -2.62), (16.5, -2.62)]
for i, p in enumerate(NORD):
    laterne(*p, PL[(i + 4) % 6])
for i, p in enumerate(SUED):
    laterne(*p, PL[(i + 1) % 6])


# ---------- Wimpelketten ----------
WV = {c: ([], []) for c in BUNT}


def wimpel(a, b, sag=.75, n0=0):
    a, b = Vector(a), Vector(b)
    L = (b - a).length
    n = int(L / .3)
    p = lambda k: a.lerp(b, k) + Vector((0, 0, -sag * 4 * k * (1 - k)))
    tube([p(i / 40) for i in range(41)], .008, '#fff6e2')
    t = (b - a).normalized()
    q = Vector((-t.y, t.x, 0))
    for i in range(n):
        k = (i + .5) / n
        m = p(k)
        V, F = WV[BUNT[(i + n0) % 7]]
        j = len(V)
        w, s = .115, R(-.05, .07)
        l, r = p(k - w / L), p(k + w / L)
        V += [tuple(l), tuple(r), tuple(m + Vector((0, 0, -.3)) + q * s)]
        F.append((j, j + 1, j + 2))


N_, S_ = LAMP[:6], LAMP[6:]
for n0, (a, b, s) in enumerate([(N_[0], S_[0], .7), (S_[0], N_[1], .7), (N_[1], S_[1], .7), (S_[1], N_[2], .7), (N_[2], S_[2], 1.0), (S_[2], N_[3], .6), (N_[3], S_[3], .8), (S_[3], N_[4], .6), (N_[4], S_[4], .8),
                                 (N_[1], N_[2], .6), (N_[2], N_[3], .75), (N_[3], N_[4], .6), (N_[0], N_[1], .6), (S_[0], S_[1], .6), (S_[2], S_[3], .6)]):
    wimpel(a, b, s, n0 * 3)
for c, (V, F) in WV.items():
    mesh(V, F, mat(c, .8, emit=.1), 'wimpel')


# ---------- Ballons ----------
def ballon(x, y, z, c, fuss=None, r=.17):
    ball(x, y, z, r, mat(c, .22, emit=.06), (1, 1, 1.2), sub=4)
    cyl(x, y, z - r * 1.27, .03, .035, mat(c, .3), r2=.008, seg=10)
    if fuss:
        f = Vector(fuss); p = Vector((x, y, z - r * 1.25))
        tube([p.lerp(f, i / 8) + Vector((.05 * math.sin(i * .9), 0, 0)) * (1 - i / 8) for i in range(9)], .004, '#ffffff')


def traube(x, y, z, fuss, n=5, k=0):
    for i in range(n):
        a = i * 2.4 + k
        q = .12 + .1 * (i % 3)
        ballon(x + math.cos(a) * q * 1.35, y + math.sin(a) * q * 1.35, z + (i % 3) * .24 + .06 * math.sin(a), BUNT[(i * 3 + k) % 7], fuss)


# ---------- Tafel ----------
TX0, TX1, TY, TZ, TB = -11.9, -5.35, .25, .75, .96         # x-Bereich, Mitte y, Hoehe, Breite
HOLZ = mat('#c98748', wood=True)
box((TX0 + TX1) / 2, TY, TZ - .035, TX1 - TX0, TB, .03, HOLZ, .008)
for x in (TX0 + .35, -9.6, -7.5, TX1 - .35):                 # Klappboecke
    for s in (-1, 1):
        tube([(x - .22, TY + s * .4, 0), (x + .1, TY + s * .4, TZ - .04)], .018, '#4a5270'); tube([(x + .22, TY + s * .4, 0), (x - .1, TY + s * .4, TZ - .04)], .018, '#4a5270')
    tube([(x - .22, TY - .4, .02), (x - .22, TY + .4, .02)], .016, '#4a5270')
# Tischdecke: Karos rot-weiss, Ueberhang rundum mit Falten
KA = [mat('#fff7ea', .9), mat('#ff9a96', .9), mat('#ee4f52', .9)]
KQ = [([], []), ([], []), ([], [])]
q = .16


def _karo(i, j, pts):
    V, F = KQ[(i % 2) + (j % 2)]
    k = len(V); V += pts; F.append((k, k + 1, k + 2, k + 3))


nx, ny, nh = round((TX1 - TX0 + .02) / q), round((TB + .02) / q), 2
qx, qy = (TX1 - TX0 + .02) / nx, (TB + .02) / ny
fx = lambda i: TX0 - .01 + i * qx
fy = lambda j: TY - TB / 2 - .01 + j * qy
wel = lambda u, k: (.014 + .028 * k / nh * (1 + math.sin(u * 5.1 + 1.2 * math.sin(u * 1.7)))) if k else 0.0
for i in range(nx):
    for j in range(ny):
        _karo(i, j, [(fx(i), fy(j), TZ), (fx(i + 1), fy(j), TZ), (fx(i + 1), fy(j + 1), TZ), (fx(i), fy(j + 1), TZ)])
    for m in range(4):                                       # laengs, fein unterteilt fuer die Falten
        u0, u1 = fx(i) + qx * m / 4, fx(i) + qx * (m + 1) / 4
        for k in range(nh):
            for s, y0 in ((-1, fy(0)), (1, fy(ny))):
                _karo(i, k + 1 if s < 0 else ny + k, [(u0, y0 + s * wel(u0, k), TZ - k * q), (u1, y0 + s * wel(u1, k), TZ - k * q), (u1, y0 + s * wel(u1, k + 1), TZ - (k + 1) * q), (u0, y0 + s * wel(u0, k + 1), TZ - (k + 1) * q)][::1 if s < 0 else -1])
for j in range(ny):
    for m in range(4):
        u0, u1 = fy(j) + qy * m / 4, fy(j) + qy * (m + 1) / 4
        for k in range(nh):
            for s, x0 in ((-1, fx(0)), (1, fx(nx))):
                _karo(k + 1 if s < 0 else nx + k, j, [(x0 + s * wel(u0, k), u0, TZ - k * q), (x0 + s * wel(u1, k), u1, TZ - k * q), (x0 + s * wel(u1, k + 1), u1, TZ - (k + 1) * q), (x0 + s * wel(u0, k + 1), u0, TZ - (k + 1) * q)][::1 if s > 0 else -1])
for (V, F), m in zip(KQ, KA):
    mesh(V, F, m, 'decke')


# ---------- 14 Kuchen (jeder um 0,0 gebaut, z = 0 Tisch) ----------
SAHNE, SCHOKO, TEIG = '#fff4e0', mat('#6b3a22', .45), mat('#dc9a4e', .8, noise=.2, noise_scale=14)


def teller(r=.24, c='#ffffff', fuss=0):
    if fuss:
        cyl(0, 0, 0, .1, .015, c, bevel=.005); cyl(0, 0, .01, .03, fuss, c)
    cyl(0, 0, fuss + .004, r * .7, .02, c, r2=r, bevel=.004)
    return fuss + .024


def ring(n, r, z, fn, a0=0):
    for i in range(n):
        a = a0 + i / n * 6.2832
        fn(math.cos(a) * r, math.sin(a) * r, z, a)


def k_gugel():
    z = teller(.25, '#7fd0ee')
    for i in range(16):
        a = i / 16 * 6.283
        ball(math.cos(a) * .115, math.sin(a) * .115, z + .085, .088, TEIG, (1, 1, 1.05), sub=3)
    for i in range(16):
        a = i / 16 * 6.283
        ball(math.cos(a) * .105, math.sin(a) * .105, z + .135, .062, mat('#ffffff', .4), (1, 1, .8 + .2 * (i % 2)), sub=3)
        ball(math.cos(a) * .175, math.sin(a) * .175, z + .11 - .02 * (i % 3), .022, mat('#ffffff', .4), (1, 1, 1.8), sub=2)


def k_erdbeer():
    z = teller(.25, '#ffffff', .1)
    cyl(0, 0, z, .2, .06, TEIG, bevel=.01); cyl(0, 0, z + .06, .2, .04, SAHNE, bevel=.012); cyl(0, 0, z + .1, .2, .05, TEIG, bevel=.01); cyl(0, 0, z + .15, .205, .035, SAHNE, bevel=.014)
    rd = mat('#e8283c', .25)
    for n, r in ((11, .155), (6, .08), (1, 0)):
        for i in range(n):
            a = i / n * 6.283 + r * 9
            o = ball(math.cos(a) * r, math.sin(a) * r, z + .212, .036, rd, (1, 1, 1.2), sub=3)
            ball(math.cos(a) * r, math.sin(a) * r, z + .25, .014, '#5cc76a', (1.4, 1.4, .4), sub=2)


def k_kirsch():
    z = teller(.26, '#ffd9e4')
    cyl(0, 0, z, .21, .19, mat('#fff6ea', .7), bevel=.02)
    for i in range(60):
        a, h = R(0, 6.28), R(.02, .13)
        o = box(math.cos(a) * .21, math.sin(a) * .21, z + h, .035, .012, .012, SCHOKO, .002, math.degrees(a) + R(40, 130), seg=1)
    for _ in range(26):
        a, r = R(0, 6.28), R(0, .1)
        box(math.cos(a) * r, math.sin(a) * r, z + .19, .05, .012, .014, SCHOKO, .002, R(0, 180), seg=1)
    ring(9, .165, z + .205, lambda x, y, zz, a: (ball(x, y, zz, .035, '#ffffff', (1, 1, .7), sub=3), ball(x, y, zz + .032, .023, mat('#c4122c', .15), sub=3)))


def k_zitrone():
    box(0, 0, .0, .46, .2, .018, '#8fd6a0', .008)
    o = box(0, 0, .018, .37, .13, .12, mat('#f0b84a', .8, noise=.12, noise_scale=14), .035)
    box(0, 0, .118, .36, .125, .032, mat('#fffbe0', .3), .015)
    for i in range(5):
        ball(-.15 + i * .075, -.063 + .0 * i, .11 - .012 * (i % 2), .016, mat('#fffbe0', .3), (1, .5, 1.7), sub=2)
    for i in range(3):
        cyl(-.11 + i * .11, 0, .148, .042, .012, mat('#ffd21f', .4), seg=24); cyl(-.11 + i * .11, 0, .155, .032, .007, mat('#fff3a0', .4), seg=24)


def k_streusel():
    box(0, 0, 0, .56, .38, .03, '#8b93ad', .01)
    for i in range(4):
        for j in range(3):
            if (i, j) in ((3, 0),):
                continue
            x, y = -.195 + i * .13, -.115 + j * .115
            box(x, y, .03, .12, .105, .05, TEIG, .008)
            for _ in range(9):
                ball(x + R(-.045, .045), y + R(-.04, .04), .085, R(.012, .02), mat(random.choice(('#f2c469', '#e8b050')), .9), sub=2)
            for _ in range(3):
                ball(x + R(-.04, .04), y + R(-.035, .035), .09, .016, mat('#7a2a6a', .3), sub=2)


def k_smartie():
    z = teller(.25, '#ffe27a')
    cyl(0, 0, z, .205, .13, SCHOKO, bevel=.025)
    for n, r in ((12, .16), (7, .095), (1, 0)):
        for i in range(n):
            a = i / n * 6.283
            ball(math.cos(a) * r, math.sin(a) * r, z + .135, .024, mat(BUNT[(i * 3 + n) % 7], .2), (1, 1, .5), sub=3)
    for i in range(14):
        a = i / 14 * 6.283
        ball(math.cos(a) * .205, math.sin(a) * .205, z + .055, .022, mat(BUNT[(i * 2) % 7], .2), (1, 1, 1), sub=3)


def k_apfel():
    cyl(0, 0, 0, .19, .07, '#e2453a', r2=.24, bevel=.005)
    cyl(0, 0, .05, .21, .025, mat('#e8a63c', .4, noise=.3, noise_scale=20), r2=.222)
    for s in (0, 1):
        for i in range(-2, 3):
            l = 2 * math.sqrt(.215 ** 2 - (i * .078) ** 2)
            box(i * .078 if s else 0, 0 if s else i * .078, .073 + s * .007, .04 if s else l, l if s else .04, .014, mat('#efb768', .7), .005)
    ring(26, .222, .078, lambda x, y, z, a: ball(x, y, z, .029, TEIG, (1, 1, .75), sub=2))


def k_kaese():
    z = teller(.26, '#bfe0ff')
    n = 10
    for i in range(n - 1):                                   # ein Stueck fehlt
        a = i / n * 6.283 - .3
        pts = [(0, 0)] + [(math.cos(a + b * .0785) * .215, math.sin(a + b * .0785) * .215) for b in range(9)]
        for c, h0, h1 in ((mat('#c98748', .9), 0, .03), (mat('#ffe9a8', .6), .03, .125), (mat('#e9b04c', .6), .125, .137)):
            V = [(x, y, z + h0) for x, y in pts] + [(x, y, z + h1) for x, y in pts]
            mesh(V, [tuple(range(9, -1, -1)), tuple(range(10, 20))] + [(k, (k + 1) % 10, (k + 1) % 10 + 10, k + 10) for k in range(10)], c, 'stueck')


def k_muffin():
    for ze, r, n in ((0, .27, 9), (.17, .17, 5), (.34, .07, 1)):
        cyl(0, 0, ze, r, .012, '#ffffff', bevel=.004); cyl(0, 0, ze, .018, .17, '#dfe5ee')
        for i in range(n):
            a = i / n * 6.283 + ze * 5
            q = r - .062 if n > 1 else 0
            x, y = math.cos(a) * q, math.sin(a) * q
            c = ('#ff8fbf', '#7fd0ee', '#ffe27a')[(i + int(ze * 10)) % 3]
            cyl(x, y, ze + .012, .035, .05, '#b5653a', r2=.05, seg=18)
            ball(x, y, ze + .073, .052, mat(c, .6), (1, 1, .7), sub=3); ball(x, y, ze + .105, .032, mat(c, .6), (1, 1, .8), sub=3); ball(x, y, ze + .134, .013, '#e8283c', sub=2)


def torus(x, y, z, R0, r0, m, tilt=(0, 0, 0), sz=1):
    V, F, a, b = [], [], 28, 12
    for i in range(a):
        for j in range(b):
            u, v = i / a * 6.2832, j / b * 6.2832
            V.append(((R0 + r0 * math.cos(v)) * math.cos(u), (R0 + r0 * math.cos(v)) * math.sin(u), r0 * math.sin(v) * sz))
            F.append((i * b + j, ((i + 1) % a) * b + j, ((i + 1) % a) * b + (j + 1) % b, i * b + (j + 1) % b))
    o = mesh(V, F, m, 'torus')
    o.location, o.rotation_euler = (x, y, z), tilt
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def k_donut():
    z = teller(.27, '#ffffff')
    for i, (x, y, zz) in enumerate([(math.cos(a) * .145, math.sin(a) * .145, z + .035) for a in (0, 1.257, 2.513, 3.77, 5.027)] + [(math.cos(a) * .08, math.sin(a) * .08, z + .1) for a in (.6, 2.7, 4.8)] + [(0, 0, z + .165)]):
        t = (R(-.1, .1), R(-.1, .1), 0)
        torus(x, y, zz, .05, .034, TEIG, t)
        c = ('#ff8fbf', '#6b3a22', '#fff4e0', '#7fd0ee')[i % 4]
        torus(x, y, zz + .01, .05, .035, mat(c, .3), t, .85)
        for _ in range(9):
            a = R(0, 6.28)
            ball(x + math.cos(a) * .05, y + math.sin(a) * .05, zz + .042, .006, BUNT[_ % 7], sub=1)


def k_etage():
    z = teller(.27, '#ffc930', .07)
    for r, h, c in ((.21, .13, '#ff9cc4'), (.145, .12, '#fff4e0'), (.08, .1, '#8fdcc0')):
        cyl(0, 0, z, r, h, mat(c, .6), bevel=.014)
        n = int(r * 90)
        ring(n, r, z + h - .008, lambda x, y, zz, a: ball(x, y, zz, .017, '#ffffff', sub=2))
        ring(n, r, z + .008, lambda x, y, zz, a: ball(x, y, zz, .015, '#ffffff', sub=2))
        z += h
    ball(0, 0, z + .025, .032, mat('#e8283c', .2), sub=3); tube([(0, 0, z + .05), (.015, 0, z + .1), (.04, 0, z + .13)], .004, '#4d9a3a')


def k_blau():
    cyl(0, 0, 0, .2, .06, mat('#e6ad5c', .8), r2=.235, bevel=.004)
    ring(24, .228, .058, lambda x, y, z, a: ball(x, y, z, .022, TEIG, sub=2))
    cyl(0, 0, .045, .21, .015, SAHNE)
    for n, r in ((15, .185), (12, .14), (8, .092), (4, .04)):
        for i in range(n):
            a = i / n * 6.283 + r * 7
            ball(math.cos(a) * r, math.sin(a) * r, .075, .025, mat(('#4a5fc8', '#3b4aa8', '#5f78dc')[i % 3], .35), sub=3)
    for s in (0, 1):
        ball(.02 - s * .04, .0, .105, .025, '#5cc76a', (1.3, .6, .25), sub=2)


def k_schnecken():                                           # Schneckenkuchen: drei Biskuitrollen mit Haus aus Zimtschnecke
    box(0, 0, 0, .54, .3, .02, HOLZ, .01)
    for i, (x, y) in enumerate(((-.14, .05), (.12, .07), (0, -.07))):
        c = mat(('#ffd98a', '#ffe9b8', '#ffd98a')[i], .7)
        tube([(x - .1, y, .045), (x + .06, y, .045), (x + .105, y, .06), (x + .115, y, .1)], .024, c); ball(x + .118, y, .108, .03, c, sub=3); ball(x - .1, y, .043, .023, c, (1.8, 1, .9), sub=3)
        for s in (-1, 1):
            tube([(x + .125, y + s * .012, .125), (x + .14, y + s * .022, .165)], .004, SCHOKO); ball(x + .14, y + s * .022, .168, .008, SCHOKO, sub=2)
        m = [cyl(x - .015, y, .058, .068, .055, mat('#d98a3e', .7), rot=(90, 0, 0), bevel=.012)]
        m[0].location.z = .125
        for s in (-1, 1):
            tube([(x - .015 + math.cos(k * .5) * .0036 * (17 - k), y + s * .031, .125 + math.sin(k * .5) * .0036 * (17 - k)) for k in range(17)], .0055, mat('#fff4e0', .4))


def k_rolle():
    box(0, 0, 0, .5, .2, .016, '#ffffff', .008)
    o = cyl(0, 0, 0, .085, .42, mat('#e9a93e', .8, noise=.2, noise_scale=12), rot=(0, 90, 0), bevel=.01); o.location.z = .1
    for s in (-1, 1):
        tube([(s * .213, math.cos(k * .55) * .0036 * (20 - k), .1 + math.sin(k * .55) * .0036 * (20 - k)) for k in range(20)], .007, '#e8283c')
    for i in range(6):
        ball(-.17 + i * .068, 0, .186, .024, '#ffffff', (1, 1, .8), sub=3); ball(-.17 + i * .068, 0, .208, .013, mat('#e8283c', .2), sub=2)


KUCHEN = [k_etage, k_zitrone, k_erdbeer, k_gugel, k_streusel, k_smartie, k_muffin, k_kaese, k_schnecken, k_kirsch, k_apfel, k_donut, k_blau, k_rolle]
KPOS = []
random.seed(9)
for i, k in enumerate(KUCHEN):                               # Zickzack, erster Kuchen am Ende zur Bank
    x, y = TX1 - .42 - i * .408, TY + (-.21 if i % 2 else .2)
    gruppe(k, x, y, TZ + .001, R(-12, 12) if k in (k_zitrone, k_streusel, k_rolle, k_schnecken) else R(0, 360), 1.12 if k is not k_etage else 1.25)
    KPOS.append((x, y, TZ))


# ---------- Limo, Becher, Teller ----------
def krug(c='#ffd84a', s=1.0):
    cyl(0, 0, 0, .062 * s, .19 * s, mat(c, .15, emit=.12), r2=.072 * s, bevel=.006)
    cyl(0, 0, .19 * s, .073 * s, .035 * s, mat('#eaf7ff', .1, emit=.15), r2=.077 * s)
    tube([(.07 * s, 0, .19 * s), (.13 * s, 0, .17 * s), (.13 * s, 0, .08 * s), (.066 * s, 0, .05 * s)], .009, mat('#eaf7ff', .1, emit=.15))
    cyl(.01, -.063 * s, .07, .035 * s, .006, mat('#fff3a0', .3), rot=(90, 0, 0), seg=20)


def becher(x, y, z, c, limo=True):
    cyl(x, y, z, .026, .085, mat(c, .6), r2=.036, seg=24)
    if limo:
        cyl(x, y, z + .076, .033, .006, mat('#ffd84a', .2, emit=.1), seg=24)


for x, y, c in ((-6.72, TY - .37, '#ffd84a'), (-8.6, TY + .36, '#ff8f9c'), (-10.65, TY - .36, '#ffd84a')):
    gruppe(lambda: krug(c), x, y, TZ, 200)
for i, x in enumerate((-6.02, -6.54, -7.4, -8.35, -8.78, -9.4, -10.45, -10.9, -11.2)):
    becher(x + R(-.03, .03), TY + (-.41 if i % 2 else .42), TZ, BUNT[i % 7])
for x, y, n in ((-5.5, TY - .3, 9), (-5.52, TY + .33, 5), (-11.7, TY + .3, 6)):
    for i in range(n):
        cyl(x + R(-.006, .006), y + R(-.006, .006), TZ + i * .012, .075, .014, '#ffffff' if i % 2 else '#ffe9ee', r2=.115, bevel=.003)
cyl(-11.47, TY - .345, TZ, .072, .012, '#ffffff', r2=.11, bevel=.003); cyl(-11.68, TY - .3, TZ, .035, .085, mat('#3f7fd1', .5), r2=.04, seg=24)    # Petersens Teller und Tasse
o = tube([(-11.68 + .038 + .028 * math.sin(k * .52), TY - .3, TZ + .045 + .026 * math.cos(k * .52)) for k in range(7)], .007, mat('#3f7fd1', .5))
for x in (-5.36, -8.6):                                      # kleine Blumenvasen
    cyl(x + .1, TY, TZ, .035, .1, '#3fb6e8', r2=.026)
    for i in range(6):
        a = i * 1.05
        tube([(x + .1, TY, TZ + .08), (x + .1 + math.cos(a) * .06, TY + math.sin(a) * .06, TZ + .19 + .02 * (i % 2))], .004, '#4d9a3a')
        ball(x + .1 + math.cos(a) * .06, TY + math.sin(a) * .06, TZ + .2 + .02 * (i % 2), .026, BUNT[i % 5], (1, 1, .7), sub=2)


# ---------- Klappstuehle (Sitz .45, schaut nach -y) ----------
def klapp(c):
    m, dk = mat(c, .5), mat('#dfe5ee', .3, .5)
    for s in (-1, 1):
        tube([(s * .2, -.2, 0), (s * .2, .1, .47), (s * .2, .2, .86)], .013, dk); tube([(s * .18, .24, 0), (s * .18, -.16, .45)], .013, dk)
    for y in (-.2,):
        tube([(-.2, y + .04, .06), (.2, y + .04, .06)], .01, dk)
    tube([(-.18, .22, .04), (.18, .22, .04)], .01, dk)
    box(0, 0, .44, .42, .38, .03, m, .012)
    for z in (.62, .74):
        o = box(0, .165 + (z - .62) * .22, z, .42, .02, .085, m, .008)


for x, y, r, c in ((-6.5, TY + .86, 4, '#3fb6e8'), (-7.9, TY + .92, -9, '#ff5a5f'), (-9.35, TY + .85, 6, '#ffc930'), (-10.7, TY + .92, -4, '#5cc76a'), (-6.9, 4.1, 12, '#ff8fbf'), (5.2, 1.9, -35, '#5cc76a'), (6.3, 1.6, 15, '#ffc930')):
    gruppe(lambda: klapp(c), x, y, .14 if y > 3 else 0, r)


# ---------- Bank: Sitz z = .45, Lehne nach Osten, man steht darauf mit Blick nach -x ----------
BX, BY, BZ = 0.0, .5, .45


def bank():
    w = 1.75
    b1, b2 = mat('#d08a45', wood=True), mat('#c27a38', wood=True)
    for i in range(4):
        box(0, -.195 + i * .13, .405, w, .122, .045, b1 if i % 2 else b2, .012)
    for i in range(3):
        o = box(0, .29 + i * .022, .55 + i * .14, w, .035, .115, b1 if i % 2 else b2, .012); o.rotation_euler.x = math.radians(-9)
    for s in (-1, 1):
        x = s * (w / 2 - .2)
        for y in (-.19, .2):
            box(x, y, 0, .075, .075, .41, '#3f8f88', .015)
        box(x, 0, .35, .07, .46, .055, '#3f8f88', .012)
        o = box(x, .315, .4, .07, .045, .55, '#3f8f88', .012); o.rotation_euler.x = math.radians(-9)
        box(x, 0, .1, .05, .36, .05, '#3f8f88', .01)


gruppe(bank, BX, BY, 0, -90)

# ---------- Ostseite: Limostand, Sperre, Ballons (Gegenrichtung) ----------
def stand():
    for s in (-1, 1):
        for y in (-.4, .45):
            box(s * 1.0, y, 0, .07, .07, 2.15, '#fff3dc', .01)
    box(0, -.32, 0, 2.05, .06, .9, mat('#ffc930', .6), .02); box(0, 0, .9, 2.25, .85, .05, HOLZ, .012)
    for i in range(7):
        box(-.86 + i * .287, -.36, .06, .14, .02, .78, mat('#fff3dc', .6), .006)
    for i in range(9):                                       # Markise
        o = box(-1.12 + i * .28 + .0, 0, 2.13, .28, 1.2, .035, mat(('#ff5a5f', '#fff7ea')[i % 2], .8), .004); o.rotation_euler.x = math.radians(12)
        cyl(-1.12 + i * .28, -.585, 1.93, .14, .02, mat(('#ff5a5f', '#fff7ea')[i % 2], .8), rot=(90, 0, 0), seg=24).location.z = 2.01
    box(0, -.41, .3, 1.15, .03, .42, '#ffffff', .03); text('LIMO', 0, -.43, .51, .34, '#ff5a5f')
    for x, c in ((-.75, '#ffd84a'), (-.45, '#ff8f9c'), (.72, '#9be07a')):
        cyl(x, 0, .95, .1, .3, mat(c, .15, emit=.12), bevel=.01); cyl(x, 0, 1.25, .105, .03, '#dfe5ee'); cyl(x, -.11, 1.0, .018, .05, '#4a5270', rot=(90, 0, 0))
    for i in range(7):
        becher(-.2 + (i % 4) * .13, -.2 + .15 * (i // 4), .95, BUNT[i], i % 2 == 0)


gruppe(stand, 6.6, 3.95, .14, 22)


def sperre():
    for s in (-1, 1):
        box(s * 1.0, 0, 0, .09, .5, .06, '#4a5270', .01); box(s * 1.0, 0, 0, .06, .06, 1.05, '#4a5270', .01)
    for i in range(8):
        box(-1.05 + i * .3, -.045, .78, .302, .03, .26, mat(('#ee4638', '#ffffff')[i % 2], .5), .003)
    for s in (-1, 1):
        ball(s * 1.0, 0, 1.12, .07, mat('#ffb52e', .2, emit=.5), sub=3)


for x, r in ((13.2, 90), (-19.5, -90)):
    for y in (-.9, 1.7):
        gruppe(sperre, x, y, 0, r)
for x, y, z, f, n, k in ((2.75, 3.25, 2.75, (2.9, 3.3, 1.6), 6, 1), (-10.55, 3.2, 2.75, (-10.4, 3.3, 1.6), 5, 2), (5.55, 3.4, 2.8, (5.65, 3.6, 2.2), 5, 4), (9.5, -2.5, 2.85, (9.6, -2.6, 1.7), 5, 5), (-13.55, -2.5, 2.8, (-13.6, -2.6, 1.7), 5, 0), (12.9, 1.7, 2.0, (13.2, 1.7, 1.05), 4, 6), (1.35, 4.9, 2.25, (.75, 4.95, 1.5), 3, 2)):
    traube(x, y, z, f, n, k)
# Kreide auf der Strasse
for x, y, r, c in ((3.4, .9, .33, '#ffe27a'), (4.6, -.7, .28, '#ff9cc4'), (-3.9, -1.55, .24, '#9adcf5')):
    torus(x, y, .001, r, .016, mat(c, .95), sz=.12)
    for i in range(8):
        a = i * .785
        lines3d([[(x + math.cos(a) * r * 1.25, y + math.sin(a) * r * 1.25, .002), (x + math.cos(a) * r * 1.6, y + math.sin(a) * r * 1.6, .002)]], .009, mat(c, .95))
bike(3.9, 4.55, '#3f9f98')
box(-12.6, -5.55, .14, 1.7, .4, .44, HOLZ, .03)              # Bank am Suedgehweg
for _ in range(170):                                         # Konfetti
    x, y = R(-13, 5), R(-1.9, 2.75)
    cyl(x, y, .001, .022, .003, BUNT[_ % 7], seg=8)

# ---------- Wolken, Licht (Sonne wie strasse.py) ----------
for ang, dist, z, s in [(110, 170, 59, 5), (66, 170, 60, 5), (124, 170, 80, 5), (183, 170, 50, 5.5), (165, 170, 62, 5), (200, 170, 64, 5), (3, 170, 52, 5.5), (-14, 170, 64, 5), (20, 170, 66, 5), (-70, 170, 60, 5), (-105, 170, 62, 5)]:
    a = math.radians(ang)
    for i in range(7):
        k = i - 3
        ball(math.cos(a) * dist + k * math.sin(a) * s * .8, math.sin(a) * dist - k * math.cos(a) * s * .8, z + R(0, .3) * s, s * (1.05 - abs(k) * .17) * R(.85, 1.1), mat('#ffffff', 1, emit=.5), lumpy=.1, sub=4)
for ang, w, h, c in [(35, 60, 19, '#86c069'), (62, 56, 17, '#92c871'), (90, 60, 20, '#7ab765'), (118, 58, 17, '#92c871'), (145, 60, 19, '#86c069')]:
    hill(ang, 125, w, h, c, lump=.2)
for ang, w, h in [(50, 80, 30), (78, 70, 26), (104, 80, 32), (132, 80, 28), (168, 80, 30), (196, 80, 27), (12, 80, 30), (-16, 80, 27), (-60, 80, 30), (-100, 80, 28), (-130, 80, 30)]:
    hill(ang, 190, w, h, '#8fb9b0', lump=.35)
bpy.context.view_layer.update()
co = bpy.data.collections.new('westen'); bpy.context.scene.collection.children.link(co)          # Huegel und Baeume im Westen stehen im Gegenlicht: schattenloses Zusatzlicht nur fuer sie
for o in bpy.data.objects:
    if o.type == 'MESH' and o.matrix_world.translation.x < -30 and o.data.materials and o.data.materials[0].name != mat('#ffffff', 1, emit=.5).name:
        co.objects.link(o)
for o in LAUBW:
    co.objects.link(o)
d = bpy.data.lights.new('westlicht', 'SUN'); d.energy, d.color, d.use_shadow = 2.0, rgb('#fff0d2')[:3], False
o = bpy.data.objects.new('westlicht', d); o.rotation_euler = (0, math.radians(52), math.radians(-20)); bpy.context.scene.collection.objects.link(o)
o.light_linking.receiver_collection = co
light_day(sun=(50, 0, -38), power=3.4, sky='#4facf2', sky2='#cfeaff', ambient=.68, soft=1.5)

# ---------- Anker ----------
PX, PY = -11.45, TY - TB / 2
A = {'bank': (BX, BY, BZ), 'bankvorn': (BX - .6, BY, 0), 'tafel': (-8.5, TY - .95, 0), 'tafelhinten': (-8.6, TY + 1.0, 0), 'tafelost': (TX1 + .5, TY, 0), 'tafelende': (TX0 - .45, TY, 0),
     'petersen': (PX, PY - .5, 0), 'petersen_stuhl': (PX, PY - .5, 0), 'petersen_stuhl_dran': (PX, PY - .12, 0), 'petersen_steht': (PX + .05, PY - 1.2, 0), 'mengelinks': (-4.35, -3.1, .14), 'mengerechts': (-3.9, -1.2, 0),
     'hecke': (-4.7, 4.4, .14), 'papa_hecke': (-3.5, 3.95, .14), 'limo': (6.3, 3.0, 0), 'gehweg': (-3.0, -3.4, .14), 'gartentor': (1.6, 4.4, .14)}
# Halbkreis 1..14 von Suedwest nach Nord (nach Sueden offen, damit die Totale DU und die Gesichter sieht).
# Vordere Reihe (6 Leute): 2 4 6 9 11 13, hintere Reihe (8): 1 3 5 7 8 10 12 14
VR, HR_ = (2, 4, 6, 9, 11, 13), (1, 3, 5, 7, 8, 10, 12, 14)
for reihe, r, w0, w1 in ((VR, 2.5, 224, 108), (HR_, 3.75, 232, 98)):
    for i, n in enumerate(reihe):
        w = math.radians(w0 + (w1 - w0) * i / (len(reihe) - 1))
        x, y = BX + math.cos(w) * r, BY + math.sin(w) * r
        if 2.7 < y < 3.15:
            y = 3.15 if y > 2.9 else 2.7                     # nicht auf der Bordsteinkante stehen
        A['halbkreis%d' % n] = (round(x, 2), round(y, 2), .14 if y > 3 or y < -2.2 else 0)
A['zoellner'], A['mama'], A['papa'] = A['halbkreis4'], A['halbkreis8'], A['halbkreis10']

camera((-5.2, -7.2, 2.1), (-4.6, 1, 1.35), 24)
render('e4d_fest', 'a', A, exposure=-.15)
