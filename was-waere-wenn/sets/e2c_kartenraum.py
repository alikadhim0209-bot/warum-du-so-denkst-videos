"""Kartenraum einer Schule mit Flur davor (Folge 2, Kapitel "null").
Ansichten: a = Kartenraum innen (Tuer zu, vier Waende), b = Schnittbild Kartenraum | Wand mit Tuer | Schulflur, c = Tuer offen (Abend).
Raum: x -3.3..-.1, y -1.0..2.4, z 0..2.7. Trennwand x -.1..+.1. Flur: x .1..2.5, y -3.6..4.4. Tuer in der Trennwand: y 0..0.92, h 2.05,
Band hinten (y .92), Klinke vorn (y .10, nur Flurseite), geht in den Flur auf."""
from bl import *
import bl
from mathutils import Matrix

reset(11)
XL, XR, YV, YH, H = -3.3, -.1, -1.0, 2.4, 2.7
FX, FV, FH = 2.5, -3.6, 4.4
T0, T1, TH = 0.0, .92, 2.05
SCHNITT = -.07


# ---------- Helfer ----------
_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=0.02, rot=0, seg=3):
    """Wie bl.box, aber jede Kiste minimal anders gross (gegen Flimmern deckungsgleicher Flaechen)."""
    _nb[0] += 1
    k = (_nb[0] * 5 % 11) * .00016
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz, m, bevel, rot, seg)


bl.box = box


class cap:
    def __enter__(self):
        self.a = set(o.name for o in bpy.data.objects)
        self.o = []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o.name not in self.a]


def place(f, x=0, y=0, z=0, rot=0, s=1.0):
    """f() baut im Ursprung (Vorderseite -y), danach verschieben/drehen. rot 90 = schaut nach +x, -90 = nach -x, 180 = nach +y."""
    with cap() as c:
        f()
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o in c.o:
        o.matrix_basis = T @ o.matrix_basis
    return c.o


def licht_durch(o):
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return o


def geteilt(x, z, sx, sz, m, y0, y1, frei=False, bevel=0):
    """Langes Bauteil in y-Richtung, am Schnitt geteilt (fuer Ansicht b)."""
    for a, b in ((y0, SCHNITT), (SCHNITT, y1)):
        if b > a:
            o = _box0(x, (a + b) / 2, z, sx, b - a, sz, m, bevel)
            if frei:
                licht_durch(o)


def aus(L, zu=True):
    for o in L:
        o.hide_render = zu


def woodv(c, rough=.62):
    m = mat(c, rough + .001, wood=True)
    for n in m.node_tree.nodes:
        if n.type == 'MAPPING':
            n.inputs['Scale'].default_value = (9, 9, 1)
    return m


def fleck(cx, cz, rx, rz, seed, n=22, z=.22):
    """Kuestenlinie: unregelmaessiger Umriss."""
    return [(cx + rx * math.cos(a) * q, cz + rz * math.sin(a) * q) for a, q in
            ((i / n * 6.283, 1 + z * math.sin(3 * i / n * 6.283 + seed) + z * .6 * math.sin(5 * i / n * 6.283 + seed * 2.3) + z * .4 * math.sin(8 * i / n * 6.283 + seed * 4.1)) for i in range(n))]


PAPIER, PAPIER2, STAB = mat('#f3dfb0', .95, noise=.07, noise_scale=3), mat('#e6c98e', .95), mat('#5a3520', .5)
BRASS, BLECH = mat('#e2ab3c', .3, .7), mat('#c3ccd2', .35, .6)
HOLZ, HOLZ2, HOLZ3 = '#b8753c', '#96592c', '#d29550'
STAUB = mat('#d8cdb8', 1)


def karte(w, h, art, seed=1):
    """Haengende Karte, Mitte x=0, Oberkante z=0, haengt nach unten, Vorderseite -y. Ohne Schrift."""
    box(0, 0, -h, w, .008, h, PAPIER, 0)
    for z in (0, -h - .01):
        cyl(0, 0, z - (w + .1) / 2, .02, w + .1, STAB, rot=(0, 90, 0), seg=16)
        for s in (-1, 1):
            ball(s * (w / 2 + .06), 0, z, .03, BRASS, sub=2)
    tube([(-w * .3, 0, .01), (0, .005, .14), (w * .3, 0, .01)], .005, '#8a5a33')
    ball(0, -.005, .14, .018, BRASS, sub=2)
    b, k = .045, h - .09
    W_, H_ = w - 2 * b, k
    box(0, -.005, -h + .045, W_, .006, H_, mat('#8ecbe0', .95, noise=.08, noise_scale=3), 0)
    n = [0]

    def P(pts, c, t=.006):
        n[0] += 1
        prism([((u - .5) * W_, v * H_) for u, v in pts], t, mat(c, .95), (0, -.009 - n[0] * .0006, -h + .045))
    if art == 'europa':
        S = [('#f0b95a', [(.02, .10), (.05, .30), (.20, .33), (.27, .27), (.24, .12), (.13, .05)]),                                   # Halbinsel links unten
             ('#e87f5a', [(.20, .33), (.17, .43), (.24, .55), (.33, .60), (.43, .52), (.44, .38), (.36, .28), (.27, .27)]),
             ('#8dbf62', [(.33, .60), (.38, .70), (.42, .71), (.45, .67), (.58, .66), (.60, .52), (.56, .40), (.44, .38), (.43, .52)]),
             ('#f3d46a', [(.40, .39), (.47, .30), (.55, .16), (.52, .12), (.58, .08), (.62, .16), (.56, .28), (.55, .40)]),                     # Stiefel
             ('#c98ac0', [(.58, .66), (.60, .70), (.74, .70), (.77, .58), (.70, .48), (.60, .52)]),
             ('#ef9f8f', [(.56, .40), (.60, .52), (.70, .48), (.76, .38), (.70, .30), (.62, .30)]),
             ('#7fb7a0', [(.62, .30), (.70, .30), (.76, .38), (.84, .30), (.80, .20), (.72, .16), (.71, .06), (.67, .06), (.66, .17)]),
             ('#a5cf73', [(.74, .70), (.72, .82), (.78, .95), (.985, .97), (.985, .40), (.88, .36), (.76, .38), (.70, .48), (.77, .58)]),
             ('#f0b95a', [(.80, .20), (.84, .26), (.985, .28), (.985, .10), (.90, .08)]),
             ('#e87f5a', [(.40, .80), (.38, .87), (.46, .95), (.57, .985), (.62, .96), (.55, .90), (.50, .80), (.45, .76)]),                       # Norden
             ('#f3d46a', [(.50, .80), (.55, .90), (.62, .96), (.65, .90), (.60, .82), (.57, .72), (.52, .71)]),
             ('#c98ac0', [(.65, .90), (.62, .96), (.68, .985), (.75, .93), (.72, .84), (.66, .81)]),
             ('#8dbf62', [(.22, .60), (.20, .66), (.25, .72), (.23, .80), (.28, .82), (.30, .73), (.34, .65), (.30, .60)]),
             ('#f0b95a', [(.11, .64), (.11, .72), (.17, .75), (.19, .68), (.16, .63)])]
        def fein(p):
            """Grenzen kraeuseln; haengt nur vom Ort ab, damit Nachbarn zusammenpassen."""
            for t in (.016, .009):
                q = []
                for i in range(len(p)):
                    a_, b_ = p[i], p[(i + 1) % len(p)]
                    mx, my = (a_[0] + b_[0]) / 2, (a_[1] + b_[1]) / 2
                    q += [a_, (mx + t * math.sin(mx * 61 + my * 37), my + t * math.cos(mx * 43 - my * 71))]
                p = q
            return p
        for k_ in range(6):                                                               # dunkle Kueste ringsum
            for i_, (c, p) in enumerate(S):
                n[0] = (k_ * 14 + i_) * .07
                P([(u + .009 * math.cos(k_ * 1.047), v + .011 * math.sin(k_ * 1.047)) for u, v in fein(p)], '#8a5236', .001)
        n[0] = 7
        for c, p in S:
            P(fein(p), c)
            n[0] += .1
        for i, (u, v) in enumerate(((.10, .92), (.36, .16), (.44, .20), (.80, .13))):
            P(fleck(u, v, .02 + .008 * (i % 2), .018, i), ('#8dbf62', '#e87f5a', '#f0b95a', '#c98ac0')[i])
        for u, v in ((.30, .45), (.48, .56), (.12, .2), (.67, .6), (.86, .7), (.66, .42), (.53, .87), (.26, .68)):
            ball((u - .5) * W_, -.022, -h + .045 + v * H_, .011, '#c0392b', (1, .4, 1), sub=2)
    elif art == 'berge':
        for i, c in enumerate(('#8dbf62', '#b9cf6a', '#ecd070', '#e0a050', '#c0744a', '#8f5644', '#fbf3e6')):
            P(fleck(.44 + .012 * i, .52 + .01 * i, .42 - i * .06, .42 - i * .06, seed + i * .16), c)
        for i, c in enumerate(('#e0a050', '#c0744a', '#8f5644')):
            P(fleck(.70, .3, .13 - i * .04, .11 - i * .035, seed + 2), c)
        tube([((u - .5) * W_, -.022, -h + .045 + v * H_) for u, v in ((.36, .5), (.33, .42), (.37, .34), (.33, .26), (.35, .18), (.30, .08))], .006, '#4f9fd8')
    elif art == 'welt':
        for s in (.26, .74):
            P([(s + .225 * math.cos(i / 36 * 6.283), .55 + .225 * W_ / H_ * math.sin(i / 36 * 6.283)) for i in range(36)], '#5a3520')
            P([(s + .215 * math.cos(i / 36 * 6.283), .55 + .215 * W_ / H_ * math.sin(i / 36 * 6.283)) for i in range(36)], '#5fb0d8')
        for u, v, a, b_, c in ((.22, .66, .09, .11, '#8dbf62'), (.30, .42, .06, .13, '#f0b95a'), (.70, .56, .07, .17, '#e87f5a'), (.80, .66, .09, .09, '#c98ac0'), (.84, .42, .05, .06, '#f3d46a')):
            P(fleck(u, v, a, b_, u * 30 + seed), c)
    else:
        P(fleck(.5, .55, .34, .36, seed), '#e6c98e'); P(fleck(.5, .55, .31, .33, seed), '#8dbf62'); P(fleck(.55, .62, .14, .13, seed + 1), '#5fa050')
        P([(.36, .42), (.48, .42), (.42, .58)], '#8f5644'); P([(.44, .40), (.58, .40), (.51, .54)], '#b0714f')
    # Kompassrose
    cx, cz, r = (.5 - .11) * W_, -h + .045 + .12 * H_, min(w, h) * .055
    if art != 'europa':
        prism([(r * (1 if i % 2 == 0 else .3) * math.sin(i / 8 * 6.283), r * (1 if i % 2 == 0 else .3) * math.cos(i / 8 * 6.283)) for i in range(8)], .006, mat('#c0392b', .9), (cx, -.02, cz))


def rolle(L=1.0, r=.035, c='#f3dfb0', band='#c0392b'):
    """Stehende Kartenrolle (Fuss im Ursprung)."""
    cyl(0, 0, .03, r, L - .06, mat(c, .95), seg=20)
    cyl(0, 0, 0, .012, L, STAB, seg=10)
    cyl(0, 0, L * .5, r + .003, .025, mat(band, .8), seg=20)
    cyl(0, 0, L - .031, r * .62, .003, mat('#b98f58', .95), seg=16)


BAND = ('#c0392b', '#3f7fd1', '#4da85c', '#e8a33a', '#8a5fb0')
PCOL = ('#f3dfb0', '#ecd3a0', '#fbeccb', '#e2c288', '#d9e4d8')


def staender(n=8, r=.17, h=.42, c='#4f8fa8', seed=0):
    """Runder Staender voller Kartenrollen."""
    cyl(0, 0, 0, r * .92, h, mat(c, .5), r2=r, bevel=.01)
    for z in (.06, h - .07):
        cyl(0, 0, z, r * (.93 + .08 * z / h) + .004, .03, BRASS, r2=r * (.93 + .08 * (z + .03) / h) + .004)
    cyl(0, 0, h - .004, r * .9, .006, '#3a2a30')
    for i in range(n):
        a = i / n * 6.283 + seed
        q = r * (.55 if i % 3 else .2)
        L = .8 + .32 * ((i * 37 + seed * 11) % 10) / 10
        for o in place(lambda: rolle(L, .03 + .008 * (i % 3), PCOL[i % 5], BAND[(i + int(seed)) % 5]), 0, 0, 0):
            o.matrix_basis = Matrix.Translation((q * math.cos(a), q * math.sin(a), .06)) @ Matrix.Rotation(math.radians(7), 4, Vector((-math.sin(a), math.cos(a), 0))) @ o.matrix_basis


def faecher(w=.9, h=1.95, d=.46, nx=3, nz=6):
    """Regal mit Faechern, darin liegende Rollen (Stirnseiten nach -y). Mitte x=0, Rueckseite y=0."""
    hv, hh = woodv(HOLZ), mat(HOLZ, .6, wood=True)
    box(0, -.01, 0, w, .02, h, mat('#6b3f22', .8), 0)
    for i in range(nx + 1):
        box(-w / 2 + .015 + i * (w - .03) / nx, -d / 2, 0, .026, d, h, hv, .006)
    for j in range(nz + 1):
        box(0, -d / 2, .05 + j * (h - .08) / nz, w, d - .004, .026, hh, .006)
    box(0, -d / 2, h - .01, w + .05, d + .04, .035, mat(HOLZ2, .55, wood=True), .012)
    cw, ch = (w - .03) / nx, (h - .08) / nz
    for i in range(nx):
        for j in range(nz):
            x0, z0 = -w / 2 + .015 + (i + .5) * cw, .076 + j * ch
            q = (i * 7 + j * 5) % 6
            if q == 5:
                box(x0, -d / 2 - .02, z0, cw * .7, d * .8, ch * .5, mat(('#c98a4b', '#5f9fb0', '#d9663f')[j % 3], .8), .01)
                continue
            for a, (dx, dz) in enumerate(((-.27, 0), (.27, 0), (0, .3), (-.3, .52))[:(3, 2, 4, 3, 2)[q]]):
                r = min(cw, ch) * (.2 + .025 * ((a + i) % 2))
                L = d * (.86 + .16 * ((a * 3 + i + j) % 4) / 3)
                X, Z = x0 + dx * cw * .8, z0 + r + dz * ch * .75
                cyl(X, -L / 2 - .01, Z - L / 2, r, L, mat(PCOL[(a + i + j) % 5], .95), rot=(90, 0, 0), seg=20)
                cyl(X, -L - .011, Z - .002, r * .66, .004, mat('#c79c62', .95), rot=(90, 0, 0), seg=16)
                cyl(X, -L - .02, Z - .02, .012, .04, STAB, rot=(90, 0, 0), seg=10)


def weltkugel(r=.17, land='#8dbf62', meer='#4f9fd8', seed=3.0, fuss=.12):
    m = mat(land, .4, noise=.01, noise_scale=round(1.6 / r * .32 + seed * .013, 4), color2=meer)
    for n in m.node_tree.nodes:
        if n.type == 'VALTORGB':
            n.color_ramp.elements[0].position, n.color_ramp.elements[1].position = .505, .525
    cyl(0, 0, 0, r * .62, .03, mat(HOLZ2, .45), r2=r * .5, bevel=.008); cyl(0, 0, .02, .016, fuss, BRASS)
    o = ball(0, 0, fuss + r, r, m); o.rotation_euler = (.4, 0, seed)
    k = [(r * 1.12 * math.cos(a), 0, fuss + r + r * 1.12 * math.sin(a)) for a in [math.radians(-90 - 24 + i * 12) for i in range(18)]]
    tube([(x, 0, z) for x, y, z in k], .009, BRASS)
    for q in (k[0], k[-1]):
        ball(*q, .018, BRASS, sub=2)


def kiste(w=.5, d=.4, h=.32, c=HOLZ3, latten=True):
    """Staubige Holzkiste."""
    m = mat(c, .8, wood=True)
    box(0, 0, 0, w, d, h, mat('#7a4a28', .9), .008)
    n = 3
    for i in range(n):
        for s in (-1, 1):
            box(0, s * (d / 2 + .006), .01 + i * h / n, w + .02, .016, h / n - .014, m, .005)
            box(s * (w / 2 + .006), 0, .01 + i * h / n, .016, d + .02, h / n - .014, m, .005)
    if latten:
        for s in (-1, 1):
            for t in (-1, 1):
                box(s * (w / 2 - .04), t * (d / 2 + .02), .005, .05, .014, h - .01, mat(HOLZ2, .8), .004)
    box(0, 0, h - .012, w + .02, d + .02, .026, m, .006)
    o = cyl(0, 0, h + .014, 1, .006, STAUB, seg=20); o.scale = (w * .43, d * .4, 1)


# ---------- Modelle fuer das Regal ----------
def vulkan():
    box(0, 0, 0, .34, .26, .02, mat(HOLZ2, .6), .006)
    cyl(0, 0, .02, .13, .17, mat('#8a6a55', .95, noise=.25, noise_scale=14, bump=.5), r2=.04, seg=18)
    cyl(0, 0, .186, .034, .008, mat('#ff7a2e', .6, emit=.6))
    for a in (-1.9, -1.2, -.5):
        tube([(math.cos(a) * q, math.sin(a) * q, z) for q, z in ((.038, .192), (.07, .15), (.092, .1), (.115, .065))], .007, mat('#ff6a2e', .6, emit=.4))
    for x, y in ((-.13, -.08), (.13, -.06), (.12, .08)):
        ball(x, y, .035, .025, mat('#5aa050', .9), sub=2)


def leuchtturm():
    cyl(0, 0, 0, .1, .04, mat('#8a8f86', .95), r2=.08, seg=14)
    for i in range(5):
        cyl(0, 0, .04 + i * .06, .056 - i * .005, .06, mat('#d9483a' if i % 2 == 0 else '#fff3dc', .7), r2=.051 - i * .005)
    cyl(0, 0, .34, .045, .012, '#2f3550'); cyl(0, 0, .352, .026, .05, mat('#ffe28a', .4, emit=.7)); cyl(0, 0, .4, .04, .04, '#d9483a', r2=.004)


def schiff():
    for s in (-1, 1):
        prism([(s * .1 - .02, 0), (s * .1 + .02, 0), (s * .1 + .01, .06), (s * .1 - .01, .06)], .1, mat(HOLZ2, .6))
    prism([(-.15, .05), (.13, .05), (.21, .13), (.2, .14), (-.19, .14), (-.18, .1)], .1, mat('#a5522c', .6, wood=True), bevel=.012)
    box(0, 0, .09, .33, .106, .018, '#f3c24a', .004)
    for x, h, w in ((-.08, .3, .15), (.07, .36, .17)):
        cyl(x, 0, .14, .007, h, STAB, seg=8)
        prism([(-w / 2, 0), (w / 2, 0), (w * .42, h * .42), (-w * .42, h * .42)], .012, mat('#fbeccb', .95), (x, -.015, .18)); prism([(-w * .36, 0), (w * .36, 0), (w * .26, h * .3), (-w * .26, h * .3)], .012, mat('#fbeccb', .95), (x, -.015, .19 + h * .45))
    prism([(0, 0), (.07, .02), (0, .04)], .005, '#d9483a', (.07, 0, .48))


def planeten():
    cyl(0, 0, 0, .1, .025, mat(HOLZ2, .5), bevel=.006); cyl(0, 0, .02, .01, .2, BRASS)
    ball(0, 0, .25, .05, mat('#ffc23a', .5, emit=.35), sub=3)
    for r, a, c, q in ((.1, 2.4, '#d9663f', .02), (.15, .4, '#4f9fd8', .027), (.2, 3.6, '#c98ac0', .034), (.2, 5.6, '#8dbf62', .024)):
        tube([(0, 0, .13), (r * math.cos(a), r * math.sin(a) * .5, .13), (r * math.cos(a), r * math.sin(a) * .5, .2)], .005, BRASS)
        ball(r * math.cos(a), r * math.sin(a) * .5, .22, q, mat(c, .5), sub=3)


def bruecke():
    box(0, 0, 0, .44, .2, .02, mat('#5fb0d8', .3), .004)
    prism([(-.2, .1), (-.2, .02), (-.15, .02)] + [(-.15 + .3 * i / 10, .02 + .07 * math.sin(i / 10 * 3.1416)) for i in range(1, 10)] + [(.15, .02), (.2, .02), (.2, .1), (0, .145)], .1, mat('#c98a6a', .9, noise=.15, noise_scale=12))


def haeuser():
    box(0, 0, 0, .38, .22, .015, mat('#8dbf62', .95), .004)
    for x, y, h, c, d in ((-.11, .02, .1, '#fbe3c0', '#c65a3a'), (.02, .04, .13, '#e8a35a', '#8a3f2f'), (.13, .0, .09, '#a9c9d8', '#c65a3a')):
        box(x, y, .015, .09, .1, h, c, .004); prism([(-.056, 0), (.056, 0), (0, .06)], .11, mat(d, .8), (x, y, .015 + h))
    for x, y in ((-.04, -.07), (.08, -.08), (-.16, -.07)):
        ball(x, y, .045, .026, mat('#5aa050', .9), sub=2)


def karton(w=.3, d=.26, h=.2, c='#cf9a5e'):
    box(0, 0, 0, w, d, h, mat(c, .9, noise=.08), .008); box(0, 0, h - .05, w + .012, d + .012, .055, mat(c, .9), .006); box(0, -d / 2 - .009, h * .3, w * .34, .004, h * .22, '#fff3dc', 0)
    o = cyl(0, 0, h + .004, 1, .004, STAUB, seg=18); o.scale = (w * .42, d * .38, 1)


def regal(w=1.42, h=2.02, d=.36):
    hv, hh = woodv(HOLZ), mat(HOLZ, .6, wood=True)
    box(0, -.01, 0, w, .02, h, mat('#7a4a28', .85), 0)
    for x in (-w / 2 + .015, 0, w / 2 - .015):
        box(x, -d / 2, 0, .03, d, h, hv, .008)
    Z = (.07, .52, .95, 1.36, 1.72)
    for z in Z + (h - .01,):
        box(0, -d / 2, z - .03, w, d, .03, hh, .008)
    L, R, y = -w / 4, w / 4, -d / 2
    place(lambda: karton(.4, .28, .26), L - .1, y, Z[0], 3); place(lambda: karton(.2, .24, .16, '#b9835a'), L + .2, y, Z[0], -5)
    place(lambda: karton(.3, .28, .3, '#6f9fb0'), R - .14, y, Z[0], -3); place(lambda: karton(.26, .24, .2), R + .17, y, Z[0], 5)
    place(vulkan, L, y, Z[1], 5, 1.25); place(schiff, R, y - .02, Z[1], -6, .8)
    place(lambda: weltkugel(.13, seed=1.4, fuss=.07), L - .15, y, Z[2], 0, .95); place(leuchtturm, L + .17, y, Z[2], 0, .82)
    place(planeten, R, y, Z[2], 0, 1.18)
    place(haeuser, L, y, Z[3], 4, 1.2); place(bruecke, R, y, Z[3], -4, 1.3)
    place(lambda: karton(.34, .26, .17, '#d9663f'), L - .12, y, Z[4], 2); place(lambda: weltkugel(.09, '#e0a050', '#7fb7c8', 5.2, .04), L + .2, y, Z[4])
    for i in range(4):
        cyl(R - .2 + i * .1, y, Z[4] + .0 - .16 + .045 * 1, .043, .32, mat(PCOL[i], .95), rot=(90, 0, 0), seg=18); cyl(R - .2 + i * .1, y - .163, Z[4] + .043, .026, .004, mat('#c79c62', .95), rot=(90, 0, 0), seg=14)
    place(lambda: kiste(.5, .3, .22), L, y, h + .022, 3, .9); place(lambda: weltkugel(.16, '#f0c070', '#5f9fb8', 7.7, .06), R + .05, y, h + .022)


def schrank(w=1.5, h=.82, d=.5):
    """Flacher Kartenschrank mit vielen breiten Schubladen."""
    box(0, -d / 2, .06, w, d, h - .1, mat('#5f8f86', .6), .012); box(0, -d / 2 + .02, 0, w - .06, d - .08, .07, '#3f5f5c', 0)
    box(0, -d / 2 - .005, h - .045, w + .04, d + .03, .045, mat(HOLZ, .5, wood=True), .014)
    for j in range(6):
        for s in (-1, 1):
            z = .085 + j * .112
            box(s * w / 4, -d - .004, z, w / 2 - .035, .02, .1, mat('#79ab9f' if (j + (s > 0)) % 2 else '#86b8aa', .55), .008)
            box(s * w / 4, -d - .02, z + .035, .14, .014, .035, '#fff3dc', .003); box(s * w / 4, -d - .028, z + .03, .15, .012, .008, BRASS, .002)
            for t in (-1, 1):
                ball(s * w / 4 + t * .22, -d - .022, z + .05, .014, BRASS, sub=2)


# ---------- Bau: Raum ----------
WAND = mat('#7fb09c', .9, noise=.06, noise_scale=1.4)
SOCK = mat('#5f9384', .8, noise=.05)
DECK = mat('#ecd9b4', .95)
LEIST = mat('#e9d3a4', .7)
FWAND, FSOCK = mat('#f4d58c', .9, noise=.04, noise_scale=1.3), mat('#6fb0b4', .6, noise=.04)
WEISS = mat('#fff3dc', .6)

for i in range(20):                                                                        # Dielen quer (laufen auf die Tuer zu)
    y0 = SCHNITT + (i - 5) * .19
    c = random.choice(('#b87844', '#ad6e3d', '#c0804a', '#b27340'))
    if y0 + .19 > YV - .02 and y0 < YH - .01:
        _box0((XL + XR) / 2, y0 + .095, -.03, XR - XL + .1, .184, .03, mat(c, .72, wood=True), .003)
geteilt((XL + XR) / 2, -.05, XR - XL, .02, mat('#6b3f22'), YV - .2, YH)

with cap() as VORN:                                                                          # Wand y = -1 (mit allem davor)
    licht_durch(box((XL + XR) / 2, YV - .1, 0, XR - XL, .2, H, WAND, 0))
    licht_durch(box((XL + XR) / 2, YV + .012, 0, XR - XL, .024, .9, SOCK, 0)); licht_durch(box((XL + XR) / 2, YV + .02, .9, XR - XL, .05, .045, LEIST, .01)); licht_durch(box((XL + XR) / 2, YV + .02, 0, XR - XL, .05, .11, LEIST, .01))
    place(lambda: karte(1.12, 1.0, 'berge', 1.3), -1.55, YV + .05, 2.22, 180)
    place(lambda: karte(.62, .82, 'insel', 2.2), -2.72, YV + .05, 2.3, 180)
    place(lambda: kiste(.62, .42, .4), -2.93, YV + .3, 0, 182); place(lambda: kiste(.46, .36, .28, '#c08048'), -2.9, YV + .28, .42, 174); place(lambda: karton(.34, .28, .2), -2.94, YV + .28, .725, 168)
    place(lambda: kiste(.5, .4, .34, '#c98a4b'), -2.28, YV + .28, 0, 176); place(lambda: weltkugel(.16, '#e8a35a', '#6fb0c0', 2.6, .06), -2.28, YV + .28, .36, 200)
    place(lambda: staender(9, .18, .42, '#d9663f', 1), -.48, YV + .3, 0, 0)
    place(lambda: staender(6, .13, .5, '#4f8fa8', 4), -.95, YV + .22, 0, 0)
    for i in range(4):                                                                        # Rollen lehnen an der Wand
        for o in place(lambda: rolle(1.25 - i * .09, .034 + .004 * (i % 2), PCOL[i], BAND[i])):
            o.matrix_basis = Matrix.Translation((-1.85 + i * .13, YV + .24, 0)) @ Matrix.Rotation(math.radians(8.5), 4, 'X') @ o.matrix_basis
with cap() as LINKS:                                                                         # Wand x = -3.3
    geteilt(XL - .1, 0, .2, H, WAND, YV - .2, YH + .2, True)
    geteilt(XL + .012, 0, .024, .9, SOCK, YV, YH, True); geteilt(XL + .02, .9, .05, .045, LEIST, YV, YH, True); geteilt(XL + .02, 0, .05, .11, LEIST, YV, YH, True)
    place(regal, XL + .03, 1.05, 0, 90)
    place(lambda: staender(9, .18, .46, '#8a5fb0', 2), -2.98, 2.1, 0)
    # Leiter
    for y in (-.62, -.22):
        tube([(-2.84, y, .0), (-3.22, y + (.02 if y < -.4 else -.02), 2.25)], .024, woodv(HOLZ3))
    for i in range(7):
        k = .1 + i * .125
        tube([(-2.84 - .38 * k, -.63, 2.25 * k), (-2.84 - .38 * k, -.21, 2.25 * k)], .017, mat(HOLZ2, .6))
with cap() as HINTEN:                                                                        # Wand y = 2.4
    box((XL + XR) / 2, YH + .1, 0, XR - XL, .2, H, WAND, 0)
    box((XL + XR) / 2, YH - .012, 0, XR - XL, .024, .9, SOCK, 0); box((XL + XR) / 2, YH - .02, .9, XR - XL, .05, .045, LEIST, .01)
    place(schrank, -1.93, YH - .03, 0)
    place(lambda: karte(1.52, 1.22, 'europa'), -1.93, YH - .05, 2.44)
    place(lambda: weltkugel(.17, seed=3.0, fuss=.08), -2.46, YH - .27, .82, 10)
    for i in range(5):
        cyl(-1.72 + (i % 3) * .085 + (i // 3) * .04, YH - .27, .82 + .04 - .3 + (i // 3) * .068, .04, .6, mat(PCOL[i], .95), rot=(90, 0, 55), seg=18)
    place(lambda: karton(.3, .22, .1, '#d9663f'), -1.32, YH - .27, .82, 6)
    place(lambda: faecher(.86, 1.98, .46), XR - .47, YH - .03, 0)
    place(lambda: karton(.36, .3, .24), XR - .62, YH - .27, 2.01, 4); place(lambda: karton(.26, .24, .17, '#6f9fb0'), XR - .26, YH - .27, 2.01, -6)
    # Decke mit Balken
with cap() as DECKE:
    geteilt((XL + XR) / 2, H, XR - XL + .4, .06, DECK, YV - .2, YH + .2, True)
    for y in (.02, 1.24, -.98):
        licht_durch(box((XL + XR) / 2, y + .06, H - .1, XR - XL, .12, .1, mat(HOLZ2, .7, wood=True), .01))
# Deckenlampe
LX, LY = -1.75, .72
with cap() as LAMPE:
    cyl(LX, LY, H - .03, .05, .03, '#2f3550'); cyl(LX, LY, 2.38, .008, .32, '#2f3550', seg=8)
    cyl(LX, LY, 2.26, .21, .13, mat('#d9663f', .4), r2=.05); cyl(LX, LY, 2.255, .2, .006, mat('#fff0c0', .5, emit=1.0)); ball(LX, LY, 2.25, .05, mat('#fff3c8', .5, emit=2.2), sub=3)
    for o in bpy.data.objects:
        if o.name not in LAMPE.a:
            licht_durch(o)

# ---------- Trennwand mit Tuer ----------
MW = mat('#c9a878', .95)


def wandstueck(y0, y1, z0, z1):
    """Trennwand: Raumseite gruen, Flurseite gelb."""
    b, d = y1 - y0, z1 - z0
    _box0(-.05, (y0 + y1) / 2, z0, .1, b, d, WAND, 0); _box0(.05, (y0 + y1) / 2, z0, .1, b, d, FWAND, 0)


R0, R1 = T0 - .035, T1 + .035                                                                   # Rohbauoeffnung
with cap() as PFEILER:
    wandstueck(YV - .2, R0, 0, H)
    box(-.112, (YV - .2 + R0 - .06) / 2, 0, .024, R0 - YV + .14, .9, SOCK, 0); box(-.12, (YV - .2 + R0 - .06) / 2, .9, .05, R0 - YV + .14, .045, LEIST, .01)
    box(.112, (YV - .2 + R0) / 2 - .03, 0, .024, R0 - YV + .14, .95, FSOCK, 0); box(.12, (YV - .2 + R0) / 2 - .03, .95, .04, R0 - YV + .14, .05, WEISS, .01)
wandstueck(R0, R1, TH + .035, H)
wandstueck(R1, YH + .2, 0, H)
_box0(.0, (YH + .2 + FH) / 2, 0, .2, FH - YH - .2, H, FWAND, 0); _box0(0, (FV + YV - .2) / 2, 0, .2, YV - .2 - FV, H, FWAND, 0)
box(-.112, (R1 + .06 + YH) / 2, 0, .024, YH - R1 - .06, .9, SOCK, 0); box(-.12, (R1 + .06 + YH) / 2, .9, .05, YH - R1 - .06, .045, LEIST, .01)
box(.112, (R1 + .06 + FH) / 2, 0, .024, FH - R1 - .06, .95, FSOCK, 0); box(.12, (R1 + .06 + FH) / 2, .95, .04, FH - R1 - .06, .05, WEISS, .01)
box(.112, (FV + YV - .2) / 2, 0, .024, YV - .2 - FV, .95, FSOCK, 0); box(.12, (FV + YV - .2) / 2, .95, .04, YV - .2 - FV, .05, WEISS, .01)
# Zarge: Futter und Bekleidung
ZAR = mat('#fbe9c4', .55)
with cap() as ZARGE_V:
    box(0, T0 - .018, 0, .24, .034, TH + .03, ZAR, .006)
    for x in (-.118, .118):
        box(x, T0 - .055, 0, .03, .09, TH + .09, ZAR, .01)
box(0, T1 + .018, 0, .24, .034, TH + .03, ZAR, .006); box(0, (T0 + T1) / 2, TH, .24, T1 - T0 + .002, .034, ZAR, .006)
for x in (-.118, .118):
    box(x, T1 + .055, 0, .03, .09, TH + .09, ZAR, .01); box(x, (T0 + T1) / 2, TH + .01, .03, T1 - T0 + .02, .09, ZAR, .01)
box(-.02, T1 - .008, 0, .03, .016, TH, ZAR, .003); box(-.02, (T0 + T1) / 2, TH - .016, .03, T1 - T0, .016, ZAR, .003)      # Anschlag (Raumseite)
box(0, (T0 + T1) / 2, -.028, .24, T1 - T0, .033, BLECH, .003)                                                       # Schwelle

TUERROT = '#dd6240'
BANDX = .06


def tuerblatt():
    """Band im Ursprung, Blatt nach -y; Raumseite -x (glatt, nur Blechplatte), Flurseite +x (Klinke)."""
    b, d = T1 - T0 - .012, .046
    y = -b / 2 - .004
    box(-.0, y, .012, d, b, TH - .034, mat(TUERROT, .5, noise=.035, noise_scale=1.5), .005)
    # Flurseite: Felder, Klinke, Tuerschliesser
    for z, h in ((.2, .7), (1.2, .68)):
        box(d / 2 + .002, y, z, .012, b - .28, h, mat('#e8764f', .5), .005)
    yk = -b + .085
    box(d / 2 + .006, yk, .9, .012, .055, .26, BLECH, .004)
    cyl(d / 2 + .035, yk, 1.05 - .035, .014, .07, BLECH, rot=(0, 90, 0), seg=18, bevel=.003)
    tube([(d / 2 + .066, yk, 1.05), (d / 2 + .07, yk + .05, 1.052), (d / 2 + .068, yk + .16, 1.046)], .0145, BLECH); ball(d / 2 + .068, yk + .16, 1.046, .0155, BLECH, sub=3); ball(d / 2 + .066, yk, 1.05, .0155, BLECH, sub=3)
    cyl(d / 2 + .013, yk, .95 - .004, .009, .008, '#2f3550', rot=(0, 90, 0), seg=12)
    # Raumseite: nur ein kleines Blech, vier Schrauben
    box(-d / 2 - .004, yk + .005, .97, .008, .1, .17, BLECH, .004)
    for dy in (-.036, .036):
        for z in (.99, 1.12):
            ball(-d / 2 - .009, yk + .005 + dy, z, .0075, mat('#8f9aa3', .4, .5), (.5, 1, 1), sub=2)
    # Kante: Stulp mit Falle
    box(0, -b - .005, .93, .026, .006, .2, BRASS, .002); box(0, -b - .009, 1.02, .016, .012, .03, BLECH, .002)
    # Baender
    for z in (.25, 1.0, 1.75):
        cyl(d / 2 + .006, -.002, z, .013, .1, BRASS, seg=14)


def schliesser(zu=True):
    box(BANDX + .055, T1 - .22, 1.9, .05, .24, .06, mat('#8f9aa3', .4, .5), .012)


with cap() as TUER:
    tuerblatt()
_e = bpy.data.objects.new('tuer', None)
bpy.context.scene.collection.objects.link(_e)
_e.location = (BANDX, T1 - .004, 0)
for _o in TUER.o:
    _o.parent = _e


def tuer(grad):
    """0 = zu, 95 = offen in den Flur."""
    _e.rotation_euler = (0, 0, math.radians(grad))


# Tuerwand Raumseite: schmale Karte links der Tuer, Zeigestock + Bild rechts, Schalter
place(lambda: karte(.56, 1.02, 'insel', 4.4), XR - .05, 1.42, 2.28, -90)
with cap() as TUERWAND_V:
    place(lambda: picture(0, 0, 1.45, .42, .34, '#8ecbe0', '#fff0c8', '#96592c'), XR - .005, -.42, 0, -90)
    box(XR - .012, -.2, 1.08, .02, .085, .085, WEISS, .01); box(XR - .026, -.2, 1.1, .012, .035, .045, '#f3dfb0', .004)
    tube([(XR - .05, -.62, .95 + .3), (XR - .05, -.22, .95 + .32)], .009, mat(HOLZ2, .6))

# ---------- Schulflur ----------
LINO = mat('#86b3a6', .42, noise=.05, noise_scale=1.1)
geteilt((.1 + FX) / 2 - .0, -.03, FX - .1, .03, LINO, FV, FH)
_bm_cols = ('#a9cfc2', '#6d9c90', '#c4ddd0')


def sprenkel():
    for ci, c in enumerate(_bm_cols):
        for y0, y1 in ((FV, SCHNITT), (SCHNITT, FH)):
            me = bpy.data.meshes.new('sp'); bm = bmesh.new()
            for _ in range(int(90 * (y1 - y0))):
                x, y, r, a = random.uniform(.15, FX - .05), random.uniform(y0 + .02, y1 - .02), random.uniform(.004, .013), random.random() * 6
                bm.faces.new([bm.verts.new((x + r * 1.5 * math.cos(a + k * 1.571), y + r * math.sin(a + k * 1.571), .0012 + ci * .0002)) for k in range(4)])
            bm.to_mesh(me); bm.free()
            bl._link(bpy.data.objects.new('sp', me), mat(c, .5))


sprenkel()
geteilt(FX + .1, 0, .2, H, FWAND, FV, FH + .2, True)
geteilt(FX - .012, 0, .024, .95, FSOCK, FV, FH, True); geteilt(FX - .02, .95, .04, .05, WEISS, FV, FH, True); geteilt(FX - .02, 0, .05, .11, WEISS, FV, FH, True)
box((.1 + FX) / 2, FH + .1, 0, FX - .1, .2, H, FWAND, 0); box((.1 + FX) / 2, FH - .012, 0, FX - .1, .024, .95, FSOCK, 0); box((.1 + FX) / 2, FH - .02, .95, FX - .1, .04, .05, WEISS, .01)
licht_durch(box((.1 + FX) / 2, FV - .1, 0, FX - .1, .2, H, FWAND, 0)); box((.1 + FX) / 2, FV + .012, 0, FX - .1, .024, .95, FSOCK, 0)
for s in (-1, 1):                                                                                 # Doppeltuer am vorderen Flurende
    box((.1 + FX) / 2 + s * .48, FV + .03, 0, .94, .05, 2.08, mat('#4f8fb8', .5), .01); box((.1 + FX) / 2 + s * .48, FV + .06, 1.15, .6, .03, .7, mat('#cfe9f0', .3), .01)
geteilt((.2 + FX) / 2, H, FX + .2, .06, mat('#fbf0d8', .95), FV, FH + .2, True)
for y in (-2.2, 1.35, 3.3):
    licht_durch(cyl(1.35, y, H - .05, .24, .05, mat('#fff6dc', .5, emit=1.0))); licht_durch(cyl(1.35, y, H - .03, .27, .03, '#c3ccd2'))


def ausblick(w, h, nacht=False):
    """Fenster (Mitte x=0, Unterkante z=0, Vorderseite -y) mit Aussicht."""
    f = '#fffaf0'
    for dx in (-w / 2, w / 2):
        box(dx, -.03, -.03, .08, .12, h + .06, f, .015)
    for zz in (-.06, h - .03):
        box(0, -.034, zz, w + .09, .135, .08, f, .015)
    box(0, -.1, -.11, w + .2, .24, .06, f, .015)
    sky, h1, h2 = ('#26357e', '#1b2a62', '#131f4c') if nacht else ('#8fd2ff', '#8fcf6a', '#62b04e')
    e = .6 if nacht else .8
    box(0, -.03, 0, w, .01, h, mat(sky, emit=e), 0)
    for a, b, p, m, yy in ((.3, .06, w * 3, h1, -.038), (.15, .04, w * 5, h2, -.05)):
        prism([(-w / 2, 0), (w / 2, 0)] + [(w / 2 - w * i / 14, h * (a + b * math.sin(i / 14 * 5 + p))) for i in range(15)], .004, mat(m, emit=e * .7), (0, yy, 0))
    if nacht:
        ball(w * .22, -.04, h * .76, min(w, h) * .09, mat('#fff3c4', emit=1.3), (1, .04, 1), sub=3)
        for i in range(8):
            ball(((i * 37 % 19) / 19 - .5) * w * .85, -.037, (.5 + (i * 23 % 11) / 24) * h, .009, mat('#ffffff', emit=1.5), (1, .2, 1), sub=1)
    else:
        for i in range(4):
            ball(-w * .2 + i * w * .1, -.038, h * (.74 + .03 * (i % 2)), w * .075, mat('#ffffff', emit=e), (1, .03, 1), sub=3)
        for i in range(3):
            ball(-w * .34 + i * w * .33, -.044, h * (.3 - .03 * (i % 2)), w * .12, mat('#4f9e3e', emit=e * .55), (1, .03, 1.1), lumpy=.15, sub=3)
    box(0, -.06, 0, .05, .05, h, f, .01); box(0, -.06, h * .64, w, .05, .045, f, .01)


FEN = [(FX - .015, .95, 1.05, 1.3, 1.25, -90), (FX - .015, 3.55, 1.05, 1.1, 1.25, -90), (FX - .015, -1.4, 1.05, 1.4, 1.25, -90), (1.42, FH - .015, 1.05, 1.35, 1.25, 0)]
FLECK = []
with cap() as TAG:
    for x, y, z, w, h, r in FEN:
        place(lambda: ausblick(w, h), x, y, z, r)
    for y, w in ((.95, 1.2), (3.55, 1.0), (-1.4, 1.3)):                                             # Sonnenflecken auf dem Linoleum
        for s in (-1, 1):
            for a, b in ((.95, 1.32), (1.38, 1.95)):
                me = bpy.data.meshes.new('q'); bm = bmesh.new(); y0 = y + s * w / 4
                dy = .28
                bm.faces.new([bm.verts.new(p) for p in ((a, y0 - w * .22 - dy * (FX - a), .002), (b, y0 - w * .22 - dy * (FX - b), .002), (b, y0 + w * .22 - dy * (FX - b), .002), (a, y0 + w * .22 - dy * (FX - a), .002))])
                bm.to_mesh(me); bm.free(); FLECK.append(bl._link(bpy.data.objects.new('q', me), mat('#dff0c8', .6, emit=.12)))


def bord():
    """Kleines Wandbord (Oberseite z = 0), hier liegt das Handy."""
    box(0, -.105, -.028, .4, .21, .028, mat(HOLZ3, .5, wood=True), .008)
    for s in (-1, 1):
        prism([(0, 0), (0, -.13), (.13, 0)], .02, mat(HOLZ2, .6), (s * .14, -.0, -.028), (0, 0, -90))


BORD = (.21, 1.27, 1.12)                                                                           # Mitte der Ablage
place(bord, .1, BORD[1], BORD[2], 90)


def schaukasten(w=1.15, h=.85):
    box(0, -.04, 0, w, .08, h, mat(HOLZ2, .5, wood=True), .012); box(0, -.083, .05, w - .1, .01, h - .1, mat('#e8c98a', .95, noise=.12, noise_scale=30), 0)
    for i, (x, z, a, b, c, d) in enumerate(((-.36, .46, .2, .26, '#fff6e0', '#e8553c'), (-.1, .42, .24, .3, '#8fd0ff', '#ffd23e'), (.2, .5, .22, .2, '#ffd0a8', '#4da85c'), (.4, .14, .18, .26, '#fff6e0', '#3f7fd1'), (-.34, .12, .26, .22, '#c8e6b0', '#e8a33a'), (.05, .1, .3, .22, '#fff6e0', '#8a5fb0'))):
        o = box(x, -.092, z, a, .006, b, c, .002); o.rotation_euler = (0, math.radians((-4, 3, 5, -3, 2, -2)[i]), 0)
        ball(x, -.1, z + b * .55, min(a, b) * .26, d, (1, .08, 1), sub=2); ball(x, -.1, z + b - .02, .013, '#d9483a', sub=2)
    for x in (-w / 2 + .02, w / 2 - .02, 0):
        box(x, -.1, .02, .035, .03, h - .04, mat(HOLZ, .5), .006)
    for z in (0, h - .04):
        box(0, -.1, z, w, .032, .04, mat(HOLZ, .5), .006)


def garderobe(w=1.3, n=5, seed=0):
    box(0, -.015, 1.38, w, .03, .12, mat(HOLZ3, .5, wood=True), .01); box(0, -.12, 1.62, w, .24, .03, mat(HOLZ3, .5, wood=True), .008)
    for i in range(n):
        x = -w / 2 + (i + .5) * w / n
        tube([(x, -.03, 1.45), (x, -.09, 1.43), (x, -.1, 1.47)], .009, BLECH); ball(x, -.1, 1.475, .014, BLECH, sub=2)
        q = (i + seed) % 5
        c = ('#e8553c', '#3f7fd1', '#ffbf3a', '#4da85c', '#8a5fb0')[(i * 2 + seed) % 5]
        if q in (0, 3):                                                                            # Jacke
            o = cyl(x, -.1, .82, 1, .58, mat(c, .95, noise=.1), r2=.62, seg=24); o.scale = (.13, .065, 1)
            for s in (-1, 1):
                o = cyl(x + s * .125, -.1, .92, .036, .44, mat(c, .95), r2=.044, seg=14); o.rotation_euler = (0, math.radians(-s * 6), 0)
            ball(x, -.1, 1.39, .07, mat(c, .95), (1.2, .7, .6), sub=3)
        elif q == 1:                                                                                # Turnbeutel
            tube([(x - .03, -.1, 1.2), (x, -.1, 1.45), (x + .03, -.1, 1.2)], .006, '#fff3dc'); ball(x, -.12, 1.06, .12, mat(c, .95, noise=.1), (.9, .6, 1.15), sub=3)
        elif q == 2:                                                                                # Rucksack
            tube([(x, -.05, 1.4), (x, -.1, 1.45)], .01, c); box(x, -.13, .98, .24, .15, .36, mat(c, .9), .06, seg=5); box(x, -.22, 1.0, .18, .06, .16, mat('#ffd23e' if c != '#ffbf3a' else '#e8553c', .9), .025)
    for i in range(2):
        box(-w * .25 + i * w * .45, -.13, 1.655, .3, .2, .13, mat(('#4f8fb8', '#d9663f')[i], .8), .02)


def spinde(n=3, h=1.82, cols=('#e8763f', '#4f9fb8', '#f0bb45', '#5fae78')):
    w = .36
    for i in range(n):
        x = (i - (n - 1) / 2) * w; m = mat(cols[i % 4], .5)
        box(x, -.2, .06, w - .008, .4, h - .06, m, .012); box(x, -.402, .1, w - .05, .014, h - .16, mat(cols[i % 4], .42), .008)
        for j in range(4):
            box(x, -.411, h - .24 - j * .035, .17, .006, .012, '#3a3f5a', 0)
        box(x + .11, -.418, .92, .03, .02, .09, BLECH, .006); box(x, -.411, h - .42, .09, .005, .05, '#fff3dc', 0)
    box(0, -.2, 0, n * w - .04, .36, .07, '#3a3f5a', 0)


place(schaukasten, .1, 2.25, 1.18, 90)
place(lambda: garderobe(1.2, 5, 1), .1, 3.6, 0, 90)
place(lambda: garderobe(1.2, 5, 0), .1, -1.15, 0, 90)
place(spinde, FX - .0, 2.25, 0, -90)
place(lambda: karton(.5, .3, .2, '#5f9fb0'), FX - .22, 2.1, 1.82, -90)
# Flurende: Bank mit Turnschuhen, Pflanze
for dx in (-.5, .5):
    box(1.42 + dx, FH - .24, 0, .06, .3, .42, '#4a6fa5', .01)
box(1.42, FH - .24, .42, 1.3, .36, .05, mat(HOLZ3, .5, wood=True), .012)
for i, c in enumerate(('#e8553c', '#e8553c', '#3f7fd1', '#3f7fd1')):
    ball(1.05 + i * .11 + (i // 2) * .16, FH - .3, .045, .05, mat(c, .8), (.8, 1.7, .8), sub=3)
plant(.42, FH - .3, 1.0, '#d9663f')
place(lambda: plant(0, 0, .85, '#4f8fb8'), 2.24, -.5)


# ---------- Schnittflaechen (nur Ansicht b) ----------
ZIEGEL, FUGE, BETON = '#c8603f', '#f1dcb4', '#cbb99c'


def ziegel(x0, x1, z0, z1, bz=.085, bx=.2):
    """Aufgeschnittene Mauer: Ziegel mit Fugen, Vorderseite y = SCHNITT."""
    _box0((x0 + x1) / 2, SCHNITT - .001, z0, x1 - x0, .012, z1 - z0, mat(FUGE, .9), 0)
    j, z = 0, z0
    while z < z1 - .01:
        x = x0 - (bx / 2 if j % 2 else 0)
        while x < x1 - .005:
            a, b = max(x, x0) + .008, min(x + bx, x1) - .008
            if b - a > .015:
                box((a + b) / 2, SCHNITT - .008, z + .008, b - a, .02, min(bz, z1 - z) - .014, mat((ZIEGEL, '#b95436', '#d56e4a')[(j * 2 + int(x * 7)) % 3], .9), .006)
            x += bx
        z += bz; j += 1


def schnittflaechen():
    ziegel(-.1, .1, TH + .036, H)                                                                      # Sturz ueber der Tuer
    ziegel(XL - .2, XL, 0, H); ziegel(FX, FX + .2, 0, H)
    for z0, d in ((H, .3), (-.36, .33)):                                                               # Decke, Bodenplatte
        _box0((XL + FX) / 2, SCHNITT + .1, z0, FX - XL + .4, .22, d, mat(BETON, .95, noise=.08, noise_scale=6), 0)
        for i in range(70):
            ball(XL - .15 + (i * .6180339 % 1) * (FX - XL + .3), SCHNITT - .008, z0 + .04 + (i * .7548 % 1) * (d - .08), .012 + .02 * (i * .37 % 1), mat(('#a8947a', '#e2d4b8', '#957f6a')[i % 3], .95), (1.3, .3, 1), sub=2)
    ziegel(XL - 1.5, FX + 1.5, -1.4, -.36, .1, .26)
    ziegel(XL - 1.5, FX + 1.5, H + .3, H + 1.3, .1, .26)
    for a, b in ((XL - 1.5, XL - .2), (FX + .2, FX + 1.5)):                                              # Nachbarraeume: nur Mauerwerk
        ziegel(a, b, -.36, H + .3, .1, .26)
    box(0, SCHNITT - .004, -.03, .24, .014, .035, BLECH, .002)
    box((XL + XR) / 2, SCHNITT, -.031, XR - XL, .012, .03, mat('#a5653a', .7), 0); box((.1 + FX) / 2, SCHNITT, -.031, FX - .1, .012, .03, mat('#6d9c90', .6), 0)


def lampe(name, art, ort, watt, farbe, ziel=None, **k):
    d = bpy.data.lights.new(name, art)
    d.energy, d.color = watt, rgb(farbe)[:3]
    for a, v in k.items():
        setattr(d, a, v)
    o = bpy.data.objects.new(name, d)
    o.location = ort
    if ziel:
        o.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


# ---------- Licht ----------
bl._world('#fff1d8', '#fff1d8', .56)
L_LAMPE = lampe('deckenlampe', 'POINT', (LX, LY, 2.18), 62, '#ffdca0', shadow_soft_size=.16)
L_FUELL = lampe('raumfuell', 'AREA', (LX, LY, 2.62), 14, '#ffe6bc', size=2.2)
L_FLUR = [lampe('flur%d' % i, 'AREA', (1.35, y, 2.6), 26, '#fff4e0', size=1.4) for i, y in enumerate((-2.2, .8, 3.2))]
L_TAG = [lampe('tag%d' % i, 'AREA', (FX - .15, y, 1.75), 30, '#dff0ff', (.4, y - .3, .4), size=1.1) for i, y in enumerate((.95, 3.4, -1.4))]

A = {'mitte': (-1.65, .6, 0), 'tuer': (0, .46, 0), 'tuerinnen': (-.52, .42, 0), 'flur': (.95, .46, 0), 'hausmeister': (1.05, .4, 0), 'regal': (-2.6, 1.0, 0), 'karte': (-1.9, 1.5, 0),
     'schwelle': (.0, .46, 0), 'kisten': (-2.3, -.3, 0), 'hinten': (-1.2, 1.5, 0), 'flurhinten': (1.3, 2.6, 0), 'flurvorn': (1.2, -1.4, 0),
     'bord': BORD, 'klinke': (.15, .1, 1.05), 'blech': (.03, .1, 1.05)}

# a: im Raum, Blick zur Tuer (die Kamera steht vor der linken Wand)
camera((-3.05, -.55, 1.5), (-.1, .62, 1.0), 26)
render('e2c_kartenraum', 'a', A, exposure=.3)

# b: Schnittbild. Alles vor dem Schnitt weg, Schnittflaechen dazu
bpy.context.view_layer.update()
_weg = [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE') and max((o.matrix_world @ Vector(c)).y for c in o.bound_box) <= SCHNITT + .045 and not o.hide_render]
_weg += ZARGE_V.o
aus(_weg)
with cap() as SCHN:
    schnittflaechen()
L_LAMPE.data.energy = 86
bl._world('#fff1d8', '#fff1d8', .46)
render_b = dict(exposure=0)
camera((.12, -4.0, 1.38), (-.3, 1, 1.24), 28)
render('e2c_kartenraum', 'b', A, **render_b)

# c: Tuer offen, Abend: helles Flurlicht faellt in den Raum
aus(_weg, False); aus(SCHN.o); aus(TAG.o)
with cap() as NACHT:
    for x, y, z, w, h, r in FEN:
        place(lambda: ausblick(w, h, True), x, y, z, r)
tuer(106)
bl._world('#ffe9cc', '#ffe9cc', .38)
L_LAMPE.data.energy, L_FUELL.data.energy = 40, 10
for _l in L_TAG:
    _l.data.energy = 0
for _l in L_FLUR:
    _l.data.energy = 46
L_TUER = lampe('tuerlicht', 'SPOT', (2.3, -.1, 2.3), 1500, '#ffe2a4', (-.25, .5, .7), spot_size=math.radians(44), spot_blend=.4, shadow_soft_size=.04)
bpy.context.view_layer.update()                                                      # trifft nur, was im Raum steht (Flurwand und Tuerblatt blieben sonst ueberstrahlt)
_c = bpy.data.collections.new('raum')
for _o in bpy.context.scene.objects:
    if _o.type in ('MESH', 'CURVE') and max((_o.matrix_world @ Vector(c)).x for c in _o.bound_box) < .01:
        _c.objects.link(_o)
L_TUER.light_linking.receiver_collection = _c
camera((-3.0, -.4, 1.5), (0, .6, 1.05), 26)
render('e2c_kartenraum', 'c', A, exposure=.2)
