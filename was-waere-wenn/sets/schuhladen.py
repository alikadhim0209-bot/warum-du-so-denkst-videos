"""Schuhladen. a = Halbtotale: Schuhregale, Kartonwand mit Leiter, Fenster, Spiegel, Anprobehocker."""
from bl import *
from mathutils import Matrix

reset(11)
W, D, H = 7.4, 5, 3.0


# ---------- Helfer ----------
def placed(fn, x, y, rot, z=0, s=1):
    before = set(bpy.data.objects)
    fn()
    bpy.context.view_layer.update()
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        o.matrix_world = T @ o.matrix_world
    return new


def spw(v, p):
    return math.copysign(abs(v) ** p, v)


SH = {}


def loft(wf, hf, z0, m, n=22, k=13):
    """Schuhschaft: Laengsachse x (Spitze bei +x), Querschnitt als halbe Superellipse."""
    vs, fs = [], []
    for i in range(n + 1):
        u = .5 - .5 * math.cos(math.pi * i / n)
        for j in range(k + 1):
            a = math.pi * j / k
            vs.append(((u - .5) * .28, spw(math.cos(a), .75) * wf(u), z0 + spw(math.sin(a), .62) * hf(u)))
            if i and j:
                q = i * (k + 1) + j
                fs.append((q - 1, q, q - k - 1, q - k - 2))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); me.materials.append(M(m))
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new('l', me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def half(u, a=1.0):
    r = max(0, 1 - abs(2 * u - 1) ** 3.2) ** .5
    return a * r * (.043 + .013 * math.sin(math.pi * max(0, u - .25) / .75) - .004 * math.sin(math.pi * u))


def interp(P):
    def f(u):
        for (a, x), (b, y) in zip(P, P[1:]):
            if u <= b:
                t = (u - a) / (b - a)
                t = t * t * (3 - 2 * t)
                return x + (y - x) * t
        return P[-1][1]
    return f


def sole(m, t=.024, a=1.1):
    pts = []
    for i in range(37):
        u = .5 - .5 * math.cos(math.pi * i / 36)
        pts.append(((u - .5) * .295, half(u, a)))
    pts += [(p[0], -p[1]) for p in reversed(pts[1:-1])]
    return prism(pts, t, m, (0, 0, t / 2), (90, 0, 0), bevel=.004)


def shoe_parts(kind, c, c2):
    m, m2 = mat(c, .6), mat(c2, .6)
    dk = mat('#3a2a3a', .9)
    if kind == 'sneaker':
        sole(mat('#fffaf0', .6), .03)
        loft(lambda u: half(u, 1.0), interp([(0, .03), (.05, .078), (.32, .075), (.62, .052), (.88, .036), (1, .002)]), .026, m)
        ball(-.072, 0, .101, .045, dk, scale=(1.15, .72, .2), sub=3)
        tube([(-.072 + math.cos(a) * .053, math.sin(a) * .034, .103 + .006 * math.cos(a) * -1) for a in [i / 20 * 6.283 for i in range(20)]], .0085, m2, True)
        for i in range(4):
            u = .0 + i * .021
            tube([(u - .003, -.024, .094 - i * .0085), (u + .002, 0, .103 - i * .0085), (u + .007, .024, .094 - i * .0085)], .0048, '#fffaf0')
        for s in (-1, 1):
            for q in (-.012, .012):
                o = box(0, 0, 0, .012, .006, .05, m2, .002)
                o.location = (q - .01, s * .047, .056); o.rotation_euler = (s * .18, .5, 0)
        ball(.105, 0, .036, .04, m2, scale=(.85, 1.02, .62), sub=3)
    elif kind == 'boot':
        sole(mat('#5a3a24', .8), .03)
        loft(lambda u: half(u, 1.0), interp([(0, .05), (.05, .09), (.4, .085), (.65, .055), (.88, .042), (1, .002)]), .026, m)
        cyl(-.07, 0, .06, .046, .13, m, r2=.052, seg=28)
        cyl(-.07, 0, .178, .058, .032, m2, bevel=.01, seg=28)
        cyl(-.07, 0, .2, .046, .012, dk, seg=28)
        for i in range(4):
            tube([(-.022 + i * .004, -.026, .175 - i * .026), (-.014 + i * .006, 0, .175 - i * .026), (-.022 + i * .004, .026, .175 - i * .026)], .005, '#ffe9b8')
    elif kind == 'gummi':
        sole(m2, .03)
        loft(lambda u: half(u, 1.0), interp([(0, .05), (.05, .09), (.4, .08), (.65, .058), (.88, .046), (1, .002)]), .026, m)
        cyl(-.07, 0, .06, .046, .2, m, r2=.06, seg=28)
        cyl(-.07, 0, .25, .064, .02, m2, bevel=.008, seg=28); cyl(-.07, 0, .262, .052, .01, dk, seg=28)
    else:                                   # Ballerina
        sole(mat('#7a4a2e', .8), .014)
        loft(lambda u: half(u, 1.0), interp([(0, .02), (.05, .048), (.3, .036), (.6, .036), (.88, .034), (1, .002)]), .012, m)
        ball(-.03, 0, .05, .07, dk, scale=(1.15, .52, .1), sub=3)
        for s in (-1, 1):
            ball(.058, s * .016, .055, .016, m2, scale=(.7, 1.1, .7), sub=2)
        ball(.058, 0, .056, .008, m2, sub=2)


def shoe(x, y, z, rot=0, kind='sneaker', c='#e8553c', c2='#ffd23e', s=1.25):
    k = (kind, c, c2)
    if k not in SH:
        before = set(bpy.data.objects)
        shoe_parts(*k)
        bpy.context.view_layer.update()
        SH[k] = [(o, o.matrix_world.copy()) for o in bpy.data.objects if o not in before]
        for o, _ in SH[k]:
            o.hide_render = True
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o, w in SH[k]:
        q = o.copy(); q.hide_render = False
        bpy.context.scene.collection.objects.link(q)
        q.matrix_world = T @ w


def pair(x, y, z, rot=-60, kind='sneaker', c='#e8553c', c2='#ffd23e', s=1.25):
    a = math.radians(rot)
    for q in (-1, 1):
        shoe(x - math.sin(a) * q * .066 * s, y + math.cos(a) * q * .066 * s, z, rot + q * 3, kind, c, c2, s)


COL = [('#e8463c', '#ffd23e'), ('#2f7fe0', '#ffb03a'), ('#34b37a', '#fff3d6'), ('#ff8a2b', '#3a5fd0'), ('#8f5ad8', '#ffd23e'), ('#ff6fa3', '#fff3d6'), ('#1fb0b8', '#ff7a5a'), ('#f7c22e', '#e8463c')]
BC = [('#9a5a30', '#e2b071'), ('#5b6b3a', '#d8c07a'), ('#b5462f', '#f2c98a')]
GC = [('#ffcf2e', '#f29a1f'), ('#e8463c', '#a92a2a'), ('#3aa8e8', '#2466b8'), ('#5cc06a', '#2f8a4a')]
FC = [('#ff5f8f', '#ffd23e'), ('#d63b4a', '#fff3d6'), ('#3a5fd0', '#ffd23e')]


def rnd(kind=None):
    kind = kind or random.choice(['sneaker'] * 5 + ['boot'] * 2 + ['ballerina'] * 2)
    return (kind,) + random.choice({'sneaker': COL, 'boot': BC, 'gummi': GC, 'ballerina': FC}[kind])


def karton(x, y, z, w, d, h, c, lc, rot=0):
    def f():
        box(0, 0, 0, w, d, h * .72, mat(c, .85), .008)
        box(0, 0, h * .66, w + .02, d + .02, h * .34, mat(lc, .85), .01)
        box(-w * .22, -d / 2 - .002, h * .12, w * .34, .008, h * .42, mat('#fff6e2', .9), .002)
        box(-w * .26, -d / 2 - .008, h * .36, w * .18, .006, h * .1, mat('#3b3f55', .9), 0)
        ball(w * .27, -d / 2 - .004, h * .34, h * .13, mat(lc, .8), scale=(1, .12, 1), sub=2)
    placed(f, x, y, rot, z)


# ---------- Raum ----------
room(W, D, H, wall='#f7cf8a', floor='#c98a52', wall2='#e58f6a', skirting='#fff3df')
for i in range(24):                          # Tapete: zarte Streifen
    if i % 2:
        box(-W / 2 + (i + .5) * W / 24, D / 2 - .004, H * .36 + .06, W / 24, .012, H * .64 - .06, mat('#f2bf73', .9), 0)
box(0, D / 2 - .05, H - .14, W, .12, .14, '#fff3df', .03)
for s in (-1, 1):
    box(s * (W / 2 - .05), 0, H - .14, .12, D, .14, '#fff3df', .03)
box(0, 0, H, W + .4, D + .4, .1, '#fff3df', 0).visible_shadow = False


def regal(w, h, rows, cols, d=.36, c='#b8743c', back='#fbe3b4'):
    wd = mat(c, .7, wood=True)
    box(0, d / 2 - .01, 0, w, .03, h, mat(back, .9), 0)
    for s in (-1, 1):
        box(s * (w / 2 - .025), 0, 0, .06, d, h, wd, .012)
    for j in range(1, cols):
        box(-w / 2 + j * w / cols, .01, .1, .035, d - .02, h - .12, wd, .006)
    box(0, 0, h - .02, w + .08, d + .06, .07, wd, .02)
    box(0, .02, 0, w, d - .04, .1, wd, .01)
    zs = [.1 + (h - .12) * i / rows for i in range(rows)]
    for z in zs[1:]:
        box(0, 0, z - .035, w - .06, d, .035, wd, .008)
    return zs


# grosses Schuhregal links an der Rueckwand
RX, RW, RH, RR, RC = -2.02, 2.75, 2.2, 4, 4
Y = D / 2 - .23
zs = []
placed(lambda: zs.extend(regal(RW, RH, RR, RC)), RX, Y, 0)
for r, z in enumerate(zs):
    for c in range(RC):
        cx = RX - RW / 2 + (c + .5) * RW / RC
        k = [('boot',) + BC[0], ('gummi',) + GC[0], ('gummi',) + GC[1], ('boot',) + BC[2],
             ('sneaker',) + COL[1], ('ballerina',) + FC[0], ('sneaker',) + COL[2], ('sneaker',) + COL[3],
             ('ballerina',) + FC[2], ('sneaker',) + COL[0], ('sneaker',) + COL[4], ('ballerina',) + FC[1],
             ('sneaker',) + COL[7], ('sneaker',) + COL[6], ('boot',) + BC[1], ('sneaker',) + COL[5]][r * 4 + c]
        if r == 0:
            pair(cx, Y - .02, z, -45, *k, s=1.6)
        else:
            pair(cx, Y - .03, z, random.choice([-38, -44, -140]), *k, s=1.85)
        box(cx, Y - .185, z - .034, .11, .012, .055, '#fff6e2', .004)
        box(cx, Y - .193, z - .014, .06, .006, .014, '#e8463c', 0)
# Schild
box(RX, D / 2 - .06, 2.36, 2.0, .08, .42, mat('#2f8f8a', .7), .05)
box(RX, D / 2 - .1, 2.4, 1.9, .03, .34, mat('#37a89f', .7), .03)
text('SCHUHE', RX, D / 2 - .125, 2.575, .3, '#ffe9a8', extrude=.02)

# Kartonwand mit Regal in der Mitte
KX, KW, KH = .52, 1.95, 2.42
kz = []
placed(lambda: kz.extend(regal(KW, KH, 6, 2, d=.4, c='#a9683a')), KX, Y, 0)
kc = [('#ff9b54', '#ffd9a0'), ('#4aa8d8', '#c6ecff'), ('#e8605a', '#ffd0c2'), ('#5fb97a', '#d2f2cf'), ('#f4c542', '#fff0bd'), ('#a27be0', '#e4d6ff')]
for r, z in enumerate(kz):
    top = kz[r + 1] - .05 if r + 1 < len(kz) else KH - .04
    for c in range(2):
        x0 = KX - KW / 2 + .06 + c * KW / 2
        for i in range(2):
            n = random.choice([2, 2, 1]) if r else 2
            for q in range(n):
                a, b = random.choice(kc)
                karton(x0 + .215 + i * .435, Y - .03 + random.uniform(-.02, .01), z + q * .165, .4, .3, .155, a, b, random.uniform(-3, 3))
            if n == 1:
                pair(x0 + .215 + i * .435, Y - .03, z + .16, -90, *rnd('sneaker'), s=.9)
for i, (dx, a) in enumerate(((-.6, 4), (-.12, -5), (.55, 3))):
    p, q = kc[i]
    karton(KX + dx, Y - .02, KH + .05, .44, .32, .17, p, q, a)
karton(KX - .55, Y - .02, KH + .22, .4, .3, .16, kc[4][0], kc[4][1], -9)


def leiter():
    m = mat('#e0a052', .7, wood=True)
    for s in (-1, 1):
        cyl(s * .21, 0, 0, .028, 2.45, m, seg=14, bevel=.008)
    for i in range(7):
        cyl(0, 0, .3 + i * .32 - .21, .02, .42, m, seg=12, rot=(0, 90, 0))


for o in placed(leiter, 0, 0, 0, s=1.0):
    o.matrix_world = Matrix.Translation((1.72, 1.82, .0)) @ Matrix.Rotation(math.radians(-10), 4, 'X') @ o.matrix_world


# Schaufenster rechts mit Blick nach draussen
def ausblick(w, h, frame='#fff3df', blumen=True):
    """Fenster als flaches Relief: Himmel, Huegel, Haeuser, Baeume; Rahmen davor. z=0 ist die Unterkante."""
    n = 6
    for i in range(n):
        t = i / (n - 1)
        a, b = (0xd8, 0xf3, 0xff), (0x7c, 0xc8, 0xf5)
        box(0, .0, i * h / n, w, .02, h / n + .002, mat('#%02x%02x%02x' % tuple(int(a[k] + (b[k] - a[k]) * t) for k in range(3)), 1, emit=.55), 0)

    def E(c):
        return mat(c, 1, emit=.28)
    for cx, rx, hh, yy, c in ((-.2, .5, .26, -.012, '#8fcf62'), (.3, .45, .22, -.016, '#74bd50')):
        P = [(max(-w / 2, min(w / 2, w * (cx + rx * math.cos(t)))), h * hh * math.sin(t)) for t in [i / 24 * math.pi for i in range(25)]]
        prism([P[0]] + [q for a, q in zip(P, P[1:]) if abs(q[0] - a[0]) + abs(q[1] - a[1]) > 1e-4], .006, E(c), (0, yy, 0))
    for x, ww, hh, c, r in ((-.27, .24, .3, '#ffe0a8', '#d9603f'), (.02, .2, .38, '#f7b8a0', '#a8503a'), (.29, .25, .28, '#cfe3f2', '#5a74b8')):
        box(x * w, -.025, 0, ww * w, .015, hh * h, E(c), 0)
        prism([(-ww * w * .6, 0), (ww * w * .6, 0), (0, h * .15)], .015, E(r), (x * w, -.03, hh * h))
        for q in (-1, 1):
            box((x + q * ww * .24) * w, -.036, hh * h * .5, ww * w * .22, .01, hh * h * .28, E('#6fb4dc'), 0)
    for x, r in ((-.44, .11), (-.12, .09), (.16, .1), (.45, .12)):
        box(x * w, -.04, 0, .02 * w + .01, .01, h * .2, E('#8a5a33'), 0)
        ball(x * w, -.045, h * .24, r * w, E('#4fa53e'), scale=(1, .02, 1.05), lumpy=.18, sub=3)
    ball(-w * .22, -.02, h * .8, w * .08, E('#ffffff'), scale=(1.7, .02, .8), lumpy=.2, sub=3); ball(w * .25, -.02, h * .7, w * .06, E('#ffffff'), scale=(1.9, .02, .8), lumpy=.2, sub=3)
    for s in (-1, 1):
        box(s * w / 2, -.057, -.04, .1, .15, h + .06, frame, .02)
    for z in (-.05, h - .05):
        box(0, -.06, z, w + .1, .15, .1, frame, .02)
    box(0, -.055, 0, .05, .08, h, frame, .012); box(0, -.055, h * .66, w, .08, .05, frame, .012)
    for i in range(2):
        o = box(0, 0, 0, .05 + .05 * i, .006, h * .5, mat('#ffffff', .3, emit=.4, alpha=.28), 0)
        o.location = (-w * .3 + i * .1, -.05, h * .4); o.rotation_euler = (0, .5, 0)
    box(0, -.17, -.12, w + .34, .36, .08, frame, .02)


FX = 2.86
placed(lambda: ausblick(1.45, 1.35), FX, D / 2 - .01, 0, z=1.02)
tube([(FX - 1.0, D / 2 - .16, 2.52), (FX + .95, D / 2 - .16, 2.52)], .022, mat('#8a5a33'))
for s in (-1, 1):
    for i in range(4):
        cyl(FX + s * (.72 + i * .062), D / 2 - .16, .95, .05, 1.56, mat(['#e2557a', '#d8486e'][i % 2], .95), r2=.042, seg=18)
    ball(FX + s * .82, D / 2 - .2, 1.42, .05, '#ffd23e', scale=(1.5, 1, .7), sub=3)
pair(FX - .35, D / 2 - .22, .99, -60, 'sneaker', '#e8463c', '#ffd23e', 1.2)
pair(FX + .32, D / 2 - .22, .99, -120, 'ballerina', '#3a5fd0', '#ffd23e', 1.25)


# Standspiegel rechts
def spiegel():
    wd = mat('#a55f34', .6, wood=True)
    P = [(math.cos(t) * .34, .95 + math.sin(t) * .34 + (0)) for t in [i / 14 * 3.1416 for i in range(15)]]
    a = [(-.34, .0), (.34, .0)] + P
    prism([(p[0] * 1.16, (p[1] - .6) * 1.09 + .6) for p in a], .07, wd, (0, 0, .28), bevel=.012)
    prism(a, .03, mat('#a9d8ea', .1, .35, emit=.12), (0, -.035, .28))
    for i, w in enumerate((.09, .035)):
        o = box(0, 0, 0, w, .004, .75, mat('#ffffff', .4, emit=.35, alpha=.5), 0)
        o.location = (-.08 + i * .13, -.054, .98); o.rotation_euler = (0, .5, 0)
    for s in (-1, 1):
        cyl(s * .45, .02, .05, .026, 1.35, wd, seg=14, bevel=.008); ball(s * .45, .02, 1.42, .045, '#ffd23e', sub=3)
        box(s * .45, .02, 0, .07, .5, .06, wd, .02)
        cyl(s * .41, .02, .92, .02, .1, '#ffd23e', seg=12, rot=(0, 90, 0))
    box(0, .02, .1, .9, .04, .05, wd, .01)


placed(spiegel, 3.1, 1.0, -30, s=1.12)


# Anprobehocker (mit schraeger Fussstuetze) und Sitzbank
def hocker():
    r = mat('#e2453f', .85, noise=.08); g = mat('#c98f3c', .5, .2)
    box(0, 0, .3, .52, .42, .15, r, .065)
    for s in (-1, 1):
        for q in (-1, 1):
            cyl(s * .19, q * .14, 0, .02, .31, '#8a5230', r2=.03, seg=12)
    o = box(0, 0, 0, .3, .46, .045, r, .02); o.location = (0, -.4, .2); o.rotation_euler = (.62, 0, 0)
    box(0, -.5, 0, .26, .06, .1, '#8a5230', .015); box(0, -.23, .1, .26, .06, .2, '#8a5230', .015)
    for q in (-1, 1):
        ball(q * .18, -.2, .375, .014, '#ffd23e', sub=2); ball(q * .06, -.2, .375, .014, '#ffd23e', sub=2)


def pouf():
    m = mat('#2f9f97', .9, noise=.1)
    cyl(0, 0, .1, .42, .32, m, bevel=.09); cyl(0, 0, .06, .4, .07, '#8a5230')
    cyl(0, 0, .3, .427, .03, '#ffd23e', bevel=.012); ball(0, 0, .43, .035, '#ffd23e', scale=(1, 1, .5), sub=3)
    for i in range(5):
        a = i * 1.257
        cyl(math.cos(a) * .32, math.sin(a) * .32, 0, .025, .1, '#5a3520', seg=10)


rug(.15, -.25, 2.05, 1.0, '#3f9fb0', '#ffe2ac')
for i in range(28):                          # Teppichmuster
    a = i / 28 * 6.283
    cyl(.15 + math.cos(a) * 2.05 * .9, -.25 + math.sin(a) * .9, .02, .045, .006, mat('#ffe2ac', 1), seg=20)
placed(hocker, .78, .25, 35)
placed(pouf, -2.75, .55, 0, s=1.05)
pair(-2.3, -.05, 0, -70, 'sneaker', '#2f7fe0', '#ffb03a', 1.2)
# offener Karton + Schuhe am Boden rechts
karton(2.42, .75, 0, .46, .32, .19, '#ff9b54', '#ffd9a0', 14); karton(2.45, .77, .19, .44, .31, .18, '#4aa8d8', '#c6ecff', -6); karton(2.4, .75, .37, .42, .3, .17, '#f4c542', '#fff0bd', 20)
pair(2.42, .74, .54, -60, 'sneaker', '#ff6fa3', '#fff3d6', 1.15)
karton(-3.2, 1.4, 0, .46, .34, .2, '#5fb97a', '#d2f2cf', 40)


# Fussmessgeraet
def messen():
    box(0, 0, 0, .2, .42, .03, mat('#3a5fd0', .5), .012); box(0, 0, .028, .12, .36, .008, '#fff6e2', 0)
    for i in range(7):
        box(.0, -.15 + i * .05, .034, .08 if i % 2 else .11, .006, .004, '#3b3f55', 0)
    box(0, .2, .02, .2, .03, .09, '#ffd23e', .01); box(0, -.02, .034, .22, .035, .035, '#ffd23e', .01)


placed(messen, 1.45, -.28, 25)

# linke Seitenwand: Taschen/Bord, Plakat; rechte Seitenwand: Plakat, Pflanze
box(-W / 2 + .16, .9, 1.35, .3, 1.7, .05, mat('#b8743c', .7, wood=True), .012)
for i, y in enumerate((.25, .68, 1.1, 1.52)):
    pair(-W / 2 + .19, y, 1.4, 12, *rnd('sneaker'), s=1.25)
box(-W / 2 + .16, .9, 1.85, .3, 1.7, .05, mat('#b8743c', .7, wood=True), .012)
for i, y in enumerate((.3, .8, 1.35)):
    p, q = kc[i + 2]
    karton(-W / 2 + .19, y, 1.9, .42, .3, .17, p, q, 90); 
    if i != 1:
        karton(-W / 2 + .19, y, 2.07, .4, .3, .16, q, p, 86)


def plakat(c, c2, t, k):
    def f():
        box(0, 0, 0, .8, .04, 1.05, mat('#fff3df'), .015); box(0, -.02, .05, .7, .02, .95, mat(c), 0)
        ball(0, -.03, .55, .27, mat(c2), scale=(1, .03, 1), sub=4); text(t, 0, -.045, .17, .15, '#fffaf0')
        shoe(0, -.05, .47, 0, *k, s=1.6)
    return f


placed(plakat('#e8605a', '#ffd23e', 'NEU!', ('sneaker', '#2f7fe0', '#ffb03a')), W / 2 - .03, .55, -90, z=1.25)
plant(3.3, .25, .95, pot='#2f9f97')

# Haengelampen
for x, c in ((-1.9, '#2f9f97'), (.15, '#e8605a'), (2.2, '#f4b942')):
    cyl(x, .55, 2.62, .008, .4, '#3b3f55', seg=8)
    cyl(x, .55, 2.42, .23, .22, mat(c, .5), r2=.05, seg=36)
    ball(x, .55, 2.43, .08, mat('#fff1b8', emit=3), sub=3)
    point(x, .55, 2.3, 9)

light_room(sun=(50, 0, 32), power=2.3, ambient=.68, fill=40, h=2.85)
camera((.05, -4.45, 1.42), (.05, 1, 1.2), 28)
render('schuhladen', 'a', {'mitte': (.0, .0, 0), 'links': (-1.35, .1, 0), 'rechts': (1.95, .1, 0), 'verkaeufer': (1.45, .3, 0), 'hocker': (.78, .25, .45), 'sitz': (-2.75, .55, .45), 'vorne': (0, -.8, 0)})
