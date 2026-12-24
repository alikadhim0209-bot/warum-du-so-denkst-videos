"""Bauteile von Herrn Petersens Haus (Folge 4). Nur Funktionen, nichts passiert beim Import; auch fuer andere Kulissen:
    from e4d_petersen_teile import petersen_front, petersen_garten, kuechenstuhl
    reset(1); petersen_front(lampe='an', tuer='zu', ort=(12, 9, 0, 0)); petersen_garten(ort=(12, 9, 0, 0))
Eigene Koordinaten: x rechts, y nach hinten, Boden z=0. Hauswand y=4, Tuer x=0, Podest y 2.95..4 (z .54), Zaun y=-1.2.
ort = (x, y, z, Grad um z) verschiebt/dreht alles gemeinsam. Rueckgabe: Liste der Objekte."""
from bl import *
from bl import _link
import numpy as np

WAND, WEISS, DBLAU, ROT, MESSING = '#8accf2', '#fff4e0', '#21407f', '#cf4630', '#e0a63a'
HOLZ, SITZ, KWAND, FWAND, TAEFEL, DIELE = '#c98f52', '#3f6fa8', '#f3dfa6', '#b9d0d6', '#5f8fae', '#b9814d'   # innen, wie Teil B
FB = .54                       # Fussboden im Haus = Podest
SCHARNIER = (-.5, 4.1)         # Tuerband (x, y)
TUERWINKEL = 80
LAMPE = (0, 3.6, 2.95)


# ---------- Helfer ----------
class sammeln:
    def __enter__(self):
        self.a = set(bpy.data.objects)
        self.o = []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def gruppe(fn, x=0, y=0, z=0, rot=(0, 0, 0)):
    """fn() baut am Ursprung; danach gemeinsam verschieben/drehen (Grad x, y, z). Letztes Objekt der Liste = Leerobjekt."""
    with sammeln() as c:
        fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler = (x, y, z), [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o + [e]


def ortf(fn, ort):
    if not ort or not any(ort):
        with sammeln() as c:
            fn()
        return c.o
    o = tuple(ort) + (0,) * (4 - len(ort))
    return gruppe(fn, o[0], o[1], o[2], (0, 0, o[3]))


def ton(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


def netz(verts, faces, m):
    me = bpy.data.meshes.new('n')
    me.from_pydata(verts, [], faces)
    return _link(bpy.data.objects.new('n', me), m)


def laubkugeln(fn, *a, **k):
    with sammeln() as c:
        fn(*a, **k)
    return [o for o in c.o if o.type == 'MESH' and len(o.data.vertices) in (162, 642, 2562)]


def blaetter(objs, size=.09, per=1.0, cols=('#5fb53a', '#8ed04b', '#3d8f34'), seed=5):
    """Blaetter auf knubbelige Laubkugeln (macht aus Knete Laub)."""
    rng = np.random.default_rng(seed)
    VV = [[], [], []]
    for o in objs:
        me = o.data
        n = len(me.vertices)
        co = np.empty(n * 3); me.vertices.foreach_get('co', co)
        no = np.empty(n * 3); me.vertices.foreach_get('normal', no)
        co, no = co.reshape(-1, 3) * np.array(o.scale) + np.array(o.location), no.reshape(-1, 3)
        ext = co.max(0) - co.min(0)
        k = int(3.14 * (ext[0] * ext[1] + ext[0] * ext[2] + ext[1] * ext[2]) / 3 / (size * size) * .62 * per)
        idx = rng.integers(0, n, k)
        jit = rng.normal(0, ext.mean() * (.075 if n < 200 else .035), (k, 3))
        jit -= no[idx] * (jit * no[idx]).sum(1, keepdims=True) * .8
        p = co[idx] + jit + no[idx] * size * rng.uniform(.1, .5, (k, 1))
        nn = no[idx] + rng.normal(0, .42, (k, 3)); nn /= np.linalg.norm(nn, axis=1, keepdims=True)
        t = np.cross(nn, rng.normal(0, 1, (k, 3))); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
        b = np.cross(nn, t)
        s = size * rng.uniform(.6, 1.15, (k, 1))
        q = np.stack([p - t * s * .75, p + b * s * .36 + nn * s * .1, p + t * s * .75, p - b * s * .36 + nn * s * .1], 1)
        c = rng.choice(3, k, p=[.5, .27, .23])
        for j in range(3):
            VV[j].append(q[c == j])
    for j in range(3):
        v = np.concatenate(VV[j]).reshape(-1, 3)
        m = len(v) // 4
        me = bpy.data.meshes.new('laub')
        me.vertices.add(m * 4); me.vertices.foreach_set('co', v.ravel())
        me.loops.add(m * 4); me.loops.foreach_set('vertex_index', np.arange(m * 4))
        me.polygons.add(m); me.polygons.foreach_set('loop_start', np.arange(0, m * 4, 4))
        me.update(calc_edges=True)
        _link(bpy.data.objects.new('laub', me), mat(cols[j], .7))


def rasen(x0, y0, x1, y1, per=110, h=.06, z=0, cols=('#6cbd38', '#97d64c', '#4fa233')):
    n = int((x1 - x0) * (y1 - y0) * per)
    for c in cols:
        V, F = [], []
        for _ in range(n):
            a, q = random.random() * 6.28, random.uniform(.5, 1.3) * h
            dx, dy = math.cos(a) * .012, math.sin(a) * .012
            ox, oy = random.uniform(x0, x1), random.uniform(y0, y1)
            i = len(V)
            V += [(ox - dx, oy - dy, z), (ox + dx, oy + dy, z), (ox + random.uniform(-.04, .04), oy + random.uniform(-.04, .04), z + q)]
            F.append((i, i + 1, i + 2))
        netz(V, F, mat(c, .9))


def platten(x0, x1, y0, y1, z=0, s=.5, c='#dcc6a4', d=.06, unter='#8f7d66'):
    """Steinplatten im Verband, Oberkante z."""
    ms = [mat(ton(c, k), .9, noise=.07, noise_scale=9) for k in (.9, .95, 1, 1.04)]
    ny = max(1, round((y1 - y0) / s))
    sy = (y1 - y0) / ny
    for j in range(ny):
        x = x0 - (j % 2) * s * .5
        while x < x1 - .02:
            a, b = max(x, x0), min(x + s, x1)
            if b - a > .06:
                box((a + b) / 2, y0 + (j + .5) * sy, z - d, b - a - .016, sy - .016, d + random.uniform(-.003, .002), random.choice(ms), .012, seg=2)
            x += s
    box((x0 + x1) / 2, (y0 + y1) / 2, z - d - .02, x1 - x0, y1 - y0, d, unter, 0)


def zaun(x0, x1, y, h=.92, c=WEISS):
    m = mat(c, .7)
    n = max(1, round((x1 - x0) / .19))
    for i in range(n + 1):
        prism([(-.055, 0), (.055, 0), (.055, h - .07), (0, h), (-.055, h - .07)], .035, m, (x0 + (x1 - x0) * i / n, y, .05), bevel=.006)
    for zz in (.24, h * .74):
        box((x0 + x1) / 2, y + .035, zz, x1 - x0 + .1, .035, .08, m, .008)


def blumen(x0, x1, y0, y1, z=0, n=26, cols=('#f0405a', '#ff8fae', '#ffffff'), h=(.16, .4)):
    """Buschiges Blumenbeet: Blaetter unten, Bluetenballen oben."""
    lm = [mat('#4fa03a', .7), mat('#6fbf45', .7), mat('#3d8733', .7)]
    for _ in range(int(n * 5)):
        q = random.uniform(.03, h[0] * 1.2)
        o = ball(random.uniform(x0, x1), random.uniform(y0, y1), z + q, random.uniform(.04, .075), random.choice(lm), scale=(1, .8, .3), sub=2)
        o.rotation_euler = (random.uniform(-.9, .9), random.uniform(-.7, .7), 0)
    for i in range(n):
        x, y, q = random.uniform(x0, x1), random.uniform(y0, y1), random.uniform(*h)
        c = mat(cols[int((x - x0) / (x1 - x0) * 6.999) % len(cols)], .6)
        cyl(x, y, z, .007, q, lm[2], seg=6)
        for _ in range(8):
            a, b = random.random() * 6.28, random.uniform(-.4, 1.2)
            ball(x + math.cos(a) * .042 * math.cos(b), y + math.sin(a) * .042 * math.cos(b), z + q + .035 * math.sin(b), .026, c, sub=2)


def fenster(x, y, z, w=1.1, h=1.3, frame=WEISS, glass='#bfe6ff', rot=0, lit=False, cross=True, sill=True, glanz=.22, vorhang=None):
    """Fenster nach -y (bzw. rot), ohne deckungsgleiche Flaechen. lit: warm erleuchtet (True oder Staerke)."""
    def bau():
        fm = mat(frame, .5)
        box(0, 0, 0, w, .05, h, mat('#ffcf74', .5, emit=1.0 if lit is True else lit) if lit else mat(glass, .12, emit=glanz), 0)
        if not lit:
            prism([(-.05, 0), (.12, 0), (.42, h * .9), (.25, h * .9)], .004, mat(ton(glass, 1.12), .2, emit=glanz * 1.35), (-w * .3, -.028, .05))
        if vorhang:
            for s in (-1, 1):
                for i in range(3):
                    cyl(s * (w / 2 - .07 - i * .055), -.022, .02, .032, h - .04, mat(vorhang, .9, emit=.35 if lit else 0), seg=12).scale = (1, .35, 1)
        for dx in (-w / 2, w / 2):
            box(dx, -.03, -.03, .09, .12, h + .06, fm, .015)
        for zz in (-.06, h - .03):
            box(0, -.034, zz, w + .1, .135, .09, fm, .015)
        if cross:
            box(0, -.03, 0, .05, .08, h, fm, .01)
            box(0, -.034, h * .55, w, .09, .05, fm, .01)
        if sill:
            box(0, -.1, -.12, w + .24, .24, .07, fm, .015)
    return gruppe(bau, x, y, z, (0, 0, rot))


def laden(x, y, z, w, h, c=DBLAU):
    m = mat(c, .6)
    box(x, y, z, w, .05, h, m, .012)
    for k in (0, 1):
        z0, hh = z + .07 + k * (h / 2 - .01), h / 2 - .12
        box(x, y - .025, z0, w - .1, .02, hh, mat(ton(c, .7), .7), 0)
        for i in range(8):
            o = box(x, y - .04, z0 + (i + .08) * hh / 8, w - .11, .02, hh / 8 * .95, mat(ton(c, 1.12), .6), .004)
            o.rotation_euler = (math.radians(-22), 0, 0)


# ---------- Moebel und Kleinkram ----------
def kuechenstuhl(x=0, y=0, z=0, rot=0, liegt=False):
    """Kuechenstuhl: Holz hellbraun, Sitz blau (z .46), Lehne mit drei senkrechten Sprossen. Lehne zeigt bei rot=0 nach +y. liegt: auf die Seite gekippt."""
    H, B = mat(HOLZ, .6, wood=True), mat(SITZ, .75)

    def bau():
        def lehne(q):                                         # y der Lehne in Hoehe q
            return .19 + (q - .44) * .13
        for sx in (-.19, .19):
            tube([(sx * 1.08, -.2, 0), (sx, -.185, .42)], .022, H)
            tube([(sx * 1.08, .215, 0), (sx, .19, .44), (sx * .98, lehne(.93), .93)], .022, H)
            ball(sx * .98, lehne(.93), .93, .027, H, sub=3)
            tube([(sx * 1.04, -.193, .2), (sx * 1.04, .203, .2)], .013, H)
        tube([(-.2, -.194, .27), (.2, -.194, .27)], .013, H)
        box(0, 0, .39, .45, .43, .04, H, .014)
        box(0, -.005, .42, .4, .38, .04, B, .018)
        for zz, hh in ((.53, .045), (.82, .085)):
            o = box(0, lehne(zz + hh / 2), zz, .385, .026, hh, H, .009)
            o.rotation_euler = (math.radians(-7.4), 0, 0)
        for sx in (-.095, 0, .095):
            tube([(sx, lehne(.55), .55), (sx, lehne(.84), .84)], .0125, H)
    if not liegt:
        return gruppe(bau, x, y, z, (0, 0, rot))
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler = (x, y, z), (0, 0, math.radians(rot))
    bpy.context.scene.collection.objects.link(e)
    T = gruppe(bau, -.45, 0, .226, (0, 90, 0))                # liegt auf der Seite, Beine nach -x, Lehne nach +x; Mitte am Ort
    T[-1].parent = e
    return T + [e]


def birne_kaputt(x, y, z=0, rot=0, s=1.35):
    """Zerbrochene Gluehbirne: Schraubsockel, halber Glaskolben mit Zackenrand, wenige Scherben."""
    def bau():
        me_, gl = mat('#c9ced8', .3, .6), mat('#c4e0f2', .1, emit=.1)

        def kolben():
            cyl(0, 0, -.008, .012, .01, '#2a2f4a', seg=16); cyl(0, 0, 0, .021, .042, me_, seg=24)
            for i in range(4):
                cyl(0, 0, .004 + i * .01, .0235, .005, mat('#aeb4c2', .35, .6), seg=24)
            n, V, F = 20, [], []
            for r, h in ((.02, .042), (.024, .056), (.036, .073), (.046, .09), (.05, .106)):
                V += [(math.cos(i / n * 6.283) * r, math.sin(i / n * 6.283) * r, h) for i in range(n)]
            V += [(math.cos(i / n * 6.283) * .049, math.sin(i / n * 6.283) * .049, .112 + (.022 if i % 2 else -.004) * (1 + .6 * math.sin(i * 1.9))) for i in range(n)]
            for q in range(5):
                F += [(q * n + i, q * n + (i + 1) % n, (q + 1) * n + (i + 1) % n, (q + 1) * n + i) for i in range(n)]
            for f in netz(V, F, gl).data.polygons:
                f.use_smooth = True
            tube([(-.007, 0, .04), (-.014, 0, .085), (-.005, 0, .096), (.004, 0, .088), (.013, 0, .095)], .0022, '#e0a63a')
        gruppe(kolben, 0, 0, .05, (0, 80, 0))
        for i in range(7):
            a, d, q = -1.3 + i * .43, .17 + .05 * ((i * 5) % 4) / 3, .013 + .01 * ((i * 3) % 4) / 3
            pts = [(-q, -.5 * q), (.8 * q, -.7 * q), (q, .6 * q), (-.3 * q, q)][:3 + i % 2]
            prism(pts, .003, gl, (math.cos(a) * d, math.sin(a) * d, .006), (90 + 8 * (i % 3 - 1), 9 * ((i % 4) - 1.5), i * 47))
    T = gruppe(bau, x, y, z, (0, 0, rot))
    T[-1].scale = (s, s, s)
    return T


def ententasse(x, y, z, rot=0, s=1.0):
    """Weisser Emaille-Becher mit blauem Rand; gelbe Ente mit orangem Schnabel zeigt nach -y."""
    def bau():
        w, bl_, g, o_ = mat('#fffaf0', .25), mat('#2f5fa8', .35), mat('#ffcb28', .4), mat('#ff8426', .4)
        cyl(0, 0, 0, .042, .095, w, r2=.047, bevel=.004)
        tube([(math.cos(i / 24 * 6.283) * .047, math.sin(i / 24 * 6.283) * .047, .095) for i in range(24)], .0048, bl_, True)
        cyl(0, 0, .0885, .042, .007, '#6b3a22')
        ball(-.004, -.043, .034, .023, g, (1.15, .32, .72), sub=3); ball(.014, -.045, .056, .013, g, (1, .4, 1), sub=3)
        ball(.029, -.044, .055, .007, o_, (1.2, .5, .5), sub=2); ball(.017, -.0505, .059, .002, '#1f1a3a', sub=1)
        tube([(-.044, .008, .078), (-.076, .012, .072), (-.08, .012, .04), (-.043, .008, .025)], .006, w)
    T = gruppe(bau, x, y, z, (0, 0, rot))
    T[-1].scale = (s, s, s)
    return T


def muschel(x, y, z=0, s=.06, rot=0, c='#ffe3d0'):
    n = 9
    V = [(0, -.5 * s, .1 * s)]
    for i in range(n * 2 + 1):
        a = math.radians(-65 + i * 130 / (n * 2))
        r = s * (1.05 if i % 2 else .95)
        V.append((math.sin(a) * r, math.cos(a) * r - .5 * s, (.42 if i % 2 else .3) * s * math.cos(a * .8)))
    o = netz(V, [(0, i + 1, i) for i in range(1, n * 2 + 1)], mat(c, .6))
    o.location, o.rotation_euler = (x, y, z + .012), (math.radians(14), 0, math.radians(rot))
    ball(x, y, z + .008, s * .55, mat(ton(c, .86), .7), (1, 1, .4), sub=2)


def leuchtturm(x, y, h=1.25):
    """Kleiner Holzleuchtturm fuers Beet."""
    k = h / 1.25

    def bau():
        cyl(0, 0, 0, .23, .1, mat('#9aa4b4', .9, noise=.15), bevel=.02)
        r0, r1 = .185, .115
        for i in range(5):
            a, b = r0 + (r1 - r0) * i / 5, r0 + (r1 - r0) * (i + 1) / 5
            cyl(0, 0, .1 + i * .15, a, .15, mat(('#d8432f', '#fff4e0')[i % 2], .7), r2=b)
        cyl(0, 0, .85, .165, .03, '#fff4e0', bevel=.008)
        for i in range(8):
            a = i / 8 * 6.283
            cyl(math.cos(a) * .15, math.sin(a) * .15, .88, .007, .09, DBLAU, seg=8)
        tube([(math.cos(i / 24 * 6.283) * .15, math.sin(i / 24 * 6.283) * .15, .97) for i in range(24)], .008, DBLAU, True)
        cyl(0, 0, .88, .08, .17, mat('#ffe9a8', .3, emit=.12))
        for i in range(4):
            a = i / 4 * 6.283 + .4
            cyl(math.cos(a) * .08, math.sin(a) * .08, .88, .009, .17, DBLAU, seg=8)
        cyl(0, 0, 1.05, .125, .12, '#d8432f', r2=.02); ball(0, 0, 1.19, .025, mat(MESSING, .3, .6), sub=3)
        box(0, -.165, .1, .09, .05, .16, DBLAU, .015)
        for zz in (.42, .68):
            box(0, -.143 + (zz - .42) * .07, zz, .05, .03, .07, DBLAU, .01)
    T = gruppe(bau, x, y, 0, (0, 0, 8))
    T[-1].scale = (k, k, k)
    return T


def rettungsring(x, y, z, r=.27):
    w, rt = mat('#fff4e0', .6), mat('#dd4a32', .6)
    n = 48
    P = [(x + math.cos(i / n * 6.283) * r, y, z + math.sin(i / n * 6.283) * r) for i in range(n)]
    tube(P, .062, w, True)
    for q in range(4):
        i0 = q * 12 + 3
        tube(P[i0:i0 + 7], .066, rt)


def schiffslaterne(x, y, z, an=False, wand=4.0):
    """Schiffslaterne an einem Arm; (x, y, z) = Mitte des Glases (Fassung)."""
    me_, bl_ = mat(MESSING, .32, .55), mat('#2b4a8c', .45)
    zt = z + .33
    box(x, wand - .02, zt - .11, .13, .05, .24, bl_, .02)
    tube([(x, wand - .04, zt - .02)] + [(x, wand - .04 - (wand - y - .04) * i / 8, zt + .1 * math.sin(i / 8 * 3.14)) for i in range(1, 8)] + [(x, y, zt)], .019, bl_)
    tube([(x, wand - .04, zt - .1), (x, wand - .2, zt + .055)], .012, bl_)
    tube([(x + math.cos(i / 16 * 6.283) * .035, y, zt - .035 + math.sin(i / 16 * 6.283) * .035) for i in range(16)], .008, me_, True)
    cyl(x, y, z + .125, .165, .1, bl_, r2=.055, bevel=.006)       # Hut
    cyl(x, y, z + .21, .055, .045, me_, r2=.04)
    cyl(x, y, z + .108, .165, .024, me_, bevel=.006)
    U = [cyl(x, y, z - .19, .13, .06, bl_, bevel=.012), cyl(x, y, z - .135, .145, .024, me_, bevel=.006), ball(x, y, z - .2, .03, me_, sub=3)]
    if an:
        g = cyl(x, y, z - .115, .1, .23, mat('#ffdf8a', .3, emit=2.6), bevel=.012)
        g.visible_shadow = False
    else:
        cyl(x, y, z - .115, .1, .23, mat('#dfeef2', .12, emit=.1), bevel=.012)
        for a, w in ((-2.05, .022), (-1.75, .009)):               # Glanzstreifen
            cyl(x + math.cos(a) * .097, y + math.sin(a) * .097, z - .09, w / 2, .18, mat('#ffffff', .2, emit=.45), seg=10)
    K = []
    for i in range(6):                                            # Kaefig
        a = i / 6 * 6.283 + .52
        K.append(tube([(x + math.cos(a) * .128, y + math.sin(a) * .128, z - .13), (x + math.cos(a) * .14, y + math.sin(a) * .14, z), (x + math.cos(a) * .128, y + math.sin(a) * .128, z + .12)], .0085, me_))
    for q in (-.045, .045):
        K.append(tube([(x + math.cos(i / 32 * 6.283) * .14, y + math.sin(i / 32 * 6.283) * .14, z + q) for i in range(32)], .0075, me_, True))
    if an:
        for o in K + U:                                           # Schein faellt ungehindert auf Podest und Treppe
            o.visible_shadow = False
        point(x, y - .02, z - .02, 210, '#ffa544', .12)


def klinke_ort(tuer='zu'):
    """Weltort der Klinke (Mitte des Griffs, daran haengt das Gloeckchen), ohne ort-Versatz."""
    a = math.radians(TUERWINKEL if tuer == 'offen' else 0)
    lx, ly = .80, -.118
    return (SCHARNIER[0] + lx * math.cos(a) - ly * math.sin(a), SCHARNIER[1] + lx * math.sin(a) + ly * math.cos(a), FB + 1.047)


def haustuer(tuer='zu'):
    """Dunkelblaues Tuerblatt mit Bullauge und grosser Messingklinke, dreht um SCHARNIER nach innen."""
    def bau():
        for i in range(5):
            box(.1 + i * .2, 0, .01, .194, .055, 2.07, mat(ton('#2a52a0', (.95, 1.05, 1, .92, 1.03)[i]), .55, wood=True), .01)
        for zz in (.12, .72, 1.88):
            box(.5, -.034, zz, .94, .025, .12, mat('#1f3f80', .55), .01)
        me_ = mat(MESSING, .3, .55)
        cyl(.5, 0, 0, .2, .1, me_, rot=(90, 0, 0), bevel=.015).location = (.5, 0, 1.52)
        cyl(.5, 0, 0, .155, .112, mat('#8fb9dc', .15, emit=.12), rot=(90, 0, 0)).location = (.5, 0, 1.52)
        for i in range(8):
            a = i / 8 * 6.283
            ball(.5 + math.cos(a) * .178, -.052, 1.52 + math.sin(a) * .178, .011, ton(MESSING, .7), sub=2)
        for s in (-1, 1):                                     # Klinke aussen und innen
            box(.9, s * .036, .9, .062, .018, .27, me_, .008)
            tube([(.9, s * .04, 1.05), (.9, s * .1, 1.05), (.893, s * .114, 1.05), (.88, s * .118, 1.05), (.745, s * .118, 1.045)], .0165, me_)
            ball(.742, s * .118, 1.045, .023, me_, sub=3)
            ball(.9, s * .046, .955, .01, '#1f2340', (.6, .6, 1.2), sub=2)
        box(.42, -.045, .77, .3, .02, .07, me_, .008); box(.42, -.057, .79, .24, .01, .02, ton(MESSING, .55), 0)
    return gruppe(bau, SCHARNIER[0], SCHARNIER[1], FB, (0, 0, TUERWINKEL if tuer == 'offen' else 0))


# ---------- Haus ----------
def petersen_innen(licht='warm', koffer=True, stuhl=True, tasse=True):
    """Flur (y 4.25..7) und Kueche (y 7.1..10), nur das, was man durch die Haustuer sieht. licht: 'warm' oder None."""
    def bretter(x0, x1, y0, y1):
        n = round((x1 - x0) / .16)
        for i in range(n):
            box(x0 + (i + .5) * (x1 - x0) / n, (y0 + y1) / 2, FB - .08, (x1 - x0) / n - .006, y1 - y0, .08, mat(ton(DIELE, random.choice((.92, .98, 1.02, 1.07))), .5, wood=True), .004)

    def taefel(x0, x1, y0, y1, dx=0, dy=0):                   # seeblaue Vertaefelung (Bretter) mit Leiste, .02 vor der Wand
        n = max(1, round(math.hypot(x1 - x0, y1 - y0) / .14))
        for i in range(n):
            u = (i + .5) / n
            box(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, FB, (abs(x1 - x0) / n - .008) or .03, (abs(y1 - y0) / n - .008) or .03, 1.0, mat(ton(TAEFEL, (.97, 1.03)[i % 2]), .7), .004)
        box((x0 + x1) / 2, (y0 + y1) / 2, FB + 1.0, abs(x1 - x0) or .07, abs(y1 - y0) or .07, .05, WEISS, .01)
    H = 3.05
    fw, kw = mat(FWAND, .9, noise=.05), mat(KWAND, .9, noise=.05)
    bretter(-1.0, 1.0, 4.0, 7.15); bretter(-2.3, 2.3, 7.15, 10.0)
    box(0, 7, FB - .2, 4.8, 6.2, .1, '#5a3a22', 0)
    for s in (-1, 1):
        box(s * 1.05, 5.6, FB, .1, 3.0, H - FB, fw, 0)
        taefel(s * .985, s * .985, 4.3, 7.0)
        box(s * 1.52, 7.07, FB, 1.65, .14, H - FB, kw, 0)     # Wand zur Kueche, Oeffnung x -.7...7
        box(s * .73, 7.05, FB, .09, .24, 2.12, WEISS, .012)
        box(s * 2.35, 8.6, FB, .1, 3.0, H - FB, kw, 0)
    box(0, 7.07, FB + 2.12, 1.4, .14, H - FB - 2.12, fw, 0); box(0, 7.05, FB + 2.08, 1.56, .24, .1, WEISS, .012)
    box(0, 5.6, H, 2.3, 3.1, .1, '#fff2d8', 0); box(0, 8.6, H, 4.9, 3.1, .1, '#fff2d8', 0)
    box(0, 10.05, FB, 4.8, .1, H - FB, kw, 0)
    taefel(-2.3, 2.3, 9.985, 9.985)
    # Flur: Laeufer, Mantel, staubiger Koffer
    for w, l, h, c in ((.75, 2.1, .012, '#b5493a'), (.6, 1.95, .017, '#e8c27a'), (.52, 1.87, .021, '#b5493a')):
        box(.08, 5.75, FB, w, l, h, mat(c, .95, noise=.1), .004)
    box(.96, 5.95, FB + 1.62, .03, .8, .09, mat(HOLZ, wood=True), .008)
    for y, c, h in ((5.72, '#ffc928', .95), (6.2, '#2f4f8f', .8)):        # Regenmantel und Jacke am Haken
        m = mat(c, .55)
        cyl(.885, y, FB + 1.6 - h, .21, h, m, r2=.085, bevel=.02).scale = (.42, 1, 1)
        ball(.87, y, FB + 1.6, .1, m, (.6, 1.05, .75), sub=3)
        for q in (-1, 1):
            tube([(.86, y + q * .08, FB + 1.55), (.85, y + q * .17, FB + 1.42), (.85, y + q * .22, FB + 1.02)], .045, m)
        box(.795, y, FB + 1.62 - h, .012, .012, h - .12, ton(c, .75), .002)
    if koffer:
        def kof():
            box(0, 0, .02, .24, .66, .46, mat('#94684a', .9, noise=.18, noise_scale=9), .04)
            for q in (-.2, .2):
                box(0, q, .015, .255, .05, .475, '#6f4a32', .012)
            box(0, 0, .478, .2, .6, .008, mat('#c9bba6', 1, noise=.2, noise_scale=20), .003)
            tube([(0, -.09, .47), (0, -.07, .54), (0, .07, .54), (0, .09, .47)], .014, '#6f4a32')
            for q in (-.13, .13):
                box(-.122, q, .36, .012, .05, .06, mat(MESSING, .3, .6), .004)
        gruppe(kof, .79, 5.0, FB)
    # Kueche: Zeile mit Herd, Fenster, Bord, Tisch
    box(0, 9.7, FB, 3.9, .56, .84, mat('#f0e2c0', .6), .015); box(0, 9.68, FB + .84, 4.0, .62, .05, mat(HOLZ, .5, wood=True), .01)
    for i in range(6):
        box(-1.62 + i * .65, 9.41, FB + .1, .6, .02, .66, mat('#fbf0d4', .6), .01); ball(-1.4 + i * .65, 9.39, FB + .62, .018, mat(MESSING, .3, .6), sub=2)
    box(-1.0, 9.4, FB + .1, .62, .04, .7, '#e8edf2', .02); box(-1.0, 9.37, FB + .2, .46, .02, .36, '#2b3150', .01)
    cyl(-.95, 9.64, FB + .89, .13, .15, mat('#d8432f', .35), bevel=.012); tube([(-.83, 9.6, FB + 1.0), (-.6, 9.48, FB + 1.02)], .014, '#2b3150')
    fenster(.15, 9.99, FB + 1.25, 1.0, .9, glass='#6f7fc0', glanz=.3, vorhang='#d8432f')
    box(-1.35, 9.86, FB + 1.55, 1.1, .24, .035, mat(HOLZ, wood=True), .008)
    for i, c in enumerate(('#d8432f', '#fff4e0', '#4f9aa6', '#ffc928', '#2f4f8f')):
        cyl(-1.75 + i * .2, 9.84, FB + 1.585, .055, .13 + .04 * (i % 2), mat(c, .4), bevel=.008)
    H_ = mat(HOLZ, .5, wood=True)
    box(.36, 8.5, FB + .72, 1.05, .74, .045, H_, .014); box(.36, 8.5, FB + .64, .92, .6, .08, H_, .006)
    for a in (-1, 1):
        for b in (-1, 1):
            box(.36 + a * .45, 8.5 + b * .29, FB, .06, .06, .66, H_, .01)
    if tasse:
        ententasse(.12, 8.3, FB + .765, 8, 1.35)
    if stuhl:
        kuechenstuhl(-.3, 7.8, FB, 158)
    kuechenstuhl(.54, 9.08, FB, 6)
    cyl(.36, 8.5, 2.42, .008, .65, '#2b3150', seg=8)
    hut = cyl(.36, 8.5, 2.2, .24, .2, mat('#d8432f', .5, emit=.12 if licht else 0), r2=.07)
    kb = ball(.36, 8.5, 2.2, .075, mat('#fff0b8', .4, emit=5 if licht else .1), sub=3)
    if licht:
        hut.visible_shadow = kb.visible_shadow = False
        point(.36, 8.5, 2.12, 62, '#ffd49a', .22)
        point(0, 5.3, 2.75, 17, '#ffdcae', .2)


def petersen_front(lampe='aus', tuer='zu', licht_innen=None, innen=None, ort=None, koffer=True, fenster_licht=0, glas='#7fb0d8', glanz=.22, fein=True):
    """Haus mit Tuer, Schiffslaterne, 3 Stufen, Podest.
    lampe 'an'|'aus'; tuer 'offen'|'zu'; licht_innen True/False (Voreinstellung: an, wenn die Tuer offen ist);
    innen: Flur+Kueche bauen (Voreinstellung: nur bei offener Tuer); fenster_licht: 0 dunkel, >0 Leuchtstaerke; fein=False: weniger Ziegel (Fernsicht)."""
    offen = tuer == 'offen'
    licht_innen = offen if licht_innen is None else licht_innen
    innen = offen if innen is None else innen

    def bau():
        L, R, HT, HB = -4.3, 4.3, 3.75, 10.4
        wm = mat(WAND, .9, noise=.05, noise_scale=2.2, bump=.05)
        ws = mat(WEISS, .7)
        # Vorderwand mit Tueroeffnung x -.55...55, z .54..2.64
        for s in (-1, 1):
            box(s * (R + .55) / 2, 4.14, 0, R - .55, .28, HT, wm, 0)
        box(0, 4.14, 2.66, 1.1, .28, HT - 2.66, wm, 0); box(0, 4.14, 0, 1.1, .28, FB - .02, wm, 0)
        for s in (-1, 1):
            box(s * (R - .14), (4.28 + HB) / 2, 0, .28, HB - 4.28, HT, wm, 0)
            for k in range(8):                                               # Eckquader
                w = .4 if k % 2 else .27
                box(s * (R - w / 2 + .02), 3.985, .5 + k * .405, w, .07, .375, ws, .02)
            box(s * (R + .62) / 2, 3.97, 0, R - .55, .1, .46, mat('#8c9bb0', .9, noise=.14, noise_scale=5), .02)   # Sockel
        box(0, HB - .14, 0, R - L, .28, HT, wm, 0)
        # Zwerchgiebel mit Bullauge
        G = 1.5
        box(0, 5.5, HT - .02, 2 * G, 3.0, .75, wm, 0)
        prism([(-G, 0), (G, 0), (0, 1.35)], 3.0, wm, (0, 5.5, HT + .72))
        cyl(0, 0, 0, .34, .1, ws, rot=(90, 0, 0), bevel=.02).location = (0, 3.98, 4.62)
        cyl(0, 0, 0, .25, .12, mat('#ffcf74', .4, emit=fenster_licht) if fenster_licht else mat(glas, .12, emit=glanz), rot=(90, 0, 0)).location = (0, 3.975, 4.62)
        box(0, 3.93, 4.37, .035, .05, .5, ws, .008); box(0, 3.927, 4.6, .5, .05, .035, ws, .008)
        # Dach: Ziegelreihen vorn, Giebeldach quer
        zs = [mat(ton(ROT, k), .85) for k in (.86, .95, 1.03, 1.1)]
        rm = mat(ROT, .85, noise=.2, noise_scale=7)
        D, RH = (HB - 4) / 2 + .5, 2.9
        for s in (-1, 1):
            prism([(-D, 0), (D, 0), (0, RH)], R + .35 - G, rm, (s * (R + .35 + G) / 2, (4 + HB) / 2, HT), (0, 0, 90))
        prism([(1.4 - D, 0), (D, 0), (0, RH), (1.4 - D, 1.4 * RH / D)], 2 * G, rm, (0, (4 + HB) / 2, HT), (0, 0, 90))      # hinter dem Zwerchgiebel
        sl = math.atan2(RH, D)
        dz = .3 if fein else .6
        n = 38 if fein else 19
        for r in range(int(math.hypot(D, RH) / dz)):
            for i in range(n):
                k, x = (r + .5) * dz, L - .32 + (i + .5) * (R - L + .64) / n + (r % 2) * .1
                y = 3.5 + k * math.cos(sl)
                if abs(x) < G + .06 and y < 5.0:
                    continue
                o = box(x, y, 0, (R - L + .64) / n - .01, dz * 1.1, .05, random.choice(zs), .018, seg=2)
                o.location.z = HT + k * math.sin(sl) + .045
                o.rotation_euler = (sl + .06, 0, 0)
        for s in (-1, 1):                                                    # Traufe, Rinne neben dem Giebel
            box(s * (R + .3 + G + .1) / 2, 3.72, HT - .1, R + .3 - G - .1, .5, .1, ws, .02)
            cyl(0, 0, 0, .075, R + .3 - G - .1, mat('#5f7fa8', .4, .3), rot=(0, 90, 0)).location = (s * (R + .3 + G + .1) / 2, 3.44, HT)
        gs = math.atan2(1.35, G)
        gl = math.hypot(G + .28, (G + .28) * 1.35 / G)
        m = 12 if fein else 6
        for s in (-1, 1):                                                    # Giebeldach
            for r in range(6):
                for j in range(m):
                    k = (r + .5) * gl / 6
                    q = G + .28 - k * math.cos(gs)
                    o = box(s * q, 3.7 + (j + .5) * 3.5 / m, 0, gl / 6 * 1.12, 3.5 / m - .01, .05, random.choice(zs), .016, seg=2)
                    o.location.z = HT + .72 + 1.35 - q * 1.35 / G + .07
                    o.rotation_euler = (0, s * (gs + .05), 0)
            o = box(s * (G + .28) / 2, 3.74, 0, gl, .1, .14, ws, .02)
            o.location.z = HT + .72 + 1.35 - (G + .28) / 2 * 1.35 / G - .02
            o.rotation_euler = (0, s * gs, 0)
        box(2.6, 7.4, HT + 1.6, .62, .62, 1.9, mat('#c9764a', noise=.15), .03); box(2.6, 7.4, HT + 3.5, .74, .74, .1, ws, .02)
        # Tuerrahmen, Tuer, Lampe
        for s in (-1, 1):
            box(s * .6, 3.99, FB, .13, .13, 2.18, ws, .015); box(s * .535, 4.12, FB, .035, .28, 2.12, ws, .005)
        box(0, 3.985, 2.65, 1.42, .16, .15, ws, .02); box(0, 4.12, 2.635, 1.1, .28, .03, ws, .004)
        box(0, 4.06, FB - .02, 1.08, .36, .03, mat('#9aa4b4', .8), .008)
        haustuer(tuer)
        schiffslaterne(*LAMPE, an=lampe == 'an')
        # Fenster unten, Laeden, Blumenkaesten
        for x in (-2.55, 2.55):
            fenster(x, 3.99, 1.42, 1.2, 1.25, glass=glas, glanz=glanz, lit=fenster_licht, vorhang='#fff4e0')
            for s in (-1, 1):
                laden(x + s * .84, 3.965, 1.38, .4, 1.33)
            box(x, 3.76, 1.08, 1.24, .24, .2, mat('#b5723c', wood=True), .02)
            blumen(x - .54, x + .54, 3.68, 3.86, 1.24, 12, ('#f0405a', '#ffffff', '#f0405a'), h=(.05, .17))
        # Schild, Ring
        box(-1.07, 3.975, 2.02, .56, .035, .2, mat('#b5723c', .6, wood=True), .012); text('Petersen', -1.07, 3.95, 2.115, .125, WEISS, extrude=.004)
        rettungsring(1.12, 3.93, 2.12, .22)
        # Podest (3 m breit: Platz fuer Stuhl und zwei Figuren) und Stufen
        st, st2 = mat('#b9c3d0', .9, noise=.1, noise_scale=6), mat('#a3afc0', .9, noise=.12, noise_scale=6)
        for w, y0, h in ((3.0, 2.95, .54), (2.0, 2.53, .36), (2.0, 2.11, .18)):
            y1 = 3.98 if h > .5 else y0 + .5
            box(0, (y0 + y1) / 2 + .02, 0, w - .04, y1 - y0 - .02, h - .05, st2, .01)
            box(0, (y0 + y1) / 2, h - .055, w, y1 - y0, .055, st, .016)
        box(0, 3.72, FB, .74, .4, .02, mat('#a87a48', .98, noise=.2, noise_scale=30), .006); box(0, 3.72, FB, .6, .28, .024, mat('#c79a5e', .98, noise=.2, noise_scale=30), .006)
        # Tau-Gelaender rechts
        pf = mat('#fff4e0', .7)
        P = [(.93, 2.28, .18), (.93, 3.03, .54), (1.42, 3.03, .54), (1.42, 3.88, .54)]
        for x, y, z in P:
            box(x, y, z, .08, .08, .86, pf, .015); ball(x, y, z + .9, .055, mat('#2b4a8c', .5), sub=3)
        for a, b in zip(P, P[1:]):
            tube([(a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10, a[2] + .8 + (b[2] - a[2]) * i / 10 - .1 * math.sin(i / 10 * 3.14)) for i in range(11)], .02, mat('#e3c48a', .95, noise=.3, noise_scale=40))
        # Eimer mit Muscheln links auf dem Podest, Gummistiefel rechts
        cyl(-1.3, 3.74, FB, .1, .2, mat('#4f9aa6', .5), r2=.13, bevel=.006)
        for i in range(6):
            muschel(-1.3 + .05 * math.cos(i * 2.1), 3.74 + .05 * math.sin(i * 2.1), FB + .185, .055, i * 60, ('#ffe3d0', '#fff6ea', '#ffc9b8')[i % 3])
        for i in range(2):
            x, y = 1.08 + i * .14, 3.8 + i * .02
            cyl(x, y, FB, .052, .27, mat('#ffc928', .4), r2=.06, bevel=.008); ball(x, y - .07, FB + .045, .055, mat('#ffc928', .4), (.95, 1.7, .8), sub=3)
        if innen:
            petersen_innen('warm' if licht_innen else None, koffer)
        else:
            box(0, 4.9, FB, 1.6, .05, 2.4, '#20264a', 0)
    return ortf(bau, ort)


# ---------- Garten ----------
def petersen_garten(ort=None, tor='offen', breite=4.4, laub=1.0):
    """Weg, Vorplatz, Zaun mit offenem Tor, Beete, Rasen. Vorplatz x -1.5..1.5, y .3..2.1 bleibt frei."""
    B = breite

    def bau():
        box(0, 1.4, -.12, 2 * B, 5.2, .1, mat('#64aa3c', .95, noise=.2, noise_scale=1.4), 0)
        platten(-.6, .6, -1.22, .3, 0, .4, '#d8c6ab'); platten(-1.5, 1.5, .3, 2.13, 0, .46, '#d8c6ab')
        for x0, x1 in ((-B, -.62), (.62, B)):
            rasen(x0, -1.05, x1, .28, 85, .055, -.02)
        for x0, x1 in ((-B, -1.52), (1.52, B)):
            rasen(x0, .28, x1, 2.2, 85, .055, -.02)
        for x0, x1 in ((-1.54, -1.02), (1.02, 1.54)):
            rasen(x0, 2.14, x1, 2.94, 130, .08, -.02)
        # Beete am Haus mit Muschelrand
        for s in (-1, 1):
            x0, x1 = sorted((s * 1.54, s * (B - .1)))
            box((x0 + x1) / 2, 3.1, -.06, x1 - x0, 1.75, .1, mat('#7a5236', .95, noise=.25, noise_scale=8), .02)
            blumen(x0 + .12, x1 - .1, 2.95, 3.8, .03, int(40 * laub), ('#ff8fae', '#ffffff', '#ffd23e', '#b06fe0'), h=(.2, .5))
            blumen(x0 + .12, x1 - .1, 2.45, 2.95, .03, int(28 * laub), ('#ffd23e', '#6f8ff0', '#ffffff'), h=(.1, .24))
            for i in range(16):
                x = x0 + .08 + i * (x1 - x0 - .16) / 15
                if i % 3 == 1:
                    muschel(x, 2.24, .05, .1, random.uniform(-40, 40), random.choice(('#ffe3d0', '#fff6ea', '#ffc9b8')))
                else:
                    ball(x, 2.24, .05, random.uniform(.07, .1), mat(random.choice(('#dfe5ea', '#c3ccd8', '#efe6d6')), .9), (1.15, .9, .7), lumpy=.15, sub=3)
        leuchtturm(2.1, 2.62, 1.3)
        L = laubkugeln(bush, -3.5, 3.25, .5, '#3f8a33') + laubkugeln(bush, 3.75, 3.2, .45, '#3f8a33')
        L += laubkugeln(hedge, -B - .15, -1.0, -B - .15, 3.6, 1.1, .5, '#3f8a33') + laubkugeln(hedge, B + .15, -1.0, B + .15, 3.6, 1.1, .5, '#3f8a33')
        blaetter(L, .1, 1.6 * laub)
        # Zaun, Tor (nach innen offen, haengt rechts)
        for s in (-1, 1):
            x0, x1 = sorted((s * .9, s * (B - .02)))
            zaun(x0, x1, -1.2)
            box(s * .74, -1.2, 0, .14, .14, 1.12, mat('#2b4a8c', .6), .015); box(s * .74, -1.2, 1.12, .2, .2, .05, WEISS, .012); ball(s * .74, -1.2, 1.22, .07, WEISS, sub=3)
            blumen(x0, x1, -1.0, -.72, -.02, int(20 * laub), ('#ffffff', '#ff8fae', '#ffd23e'), h=(.12, .34))

        def fluegel():
            m = mat('#2f5597', .6)
            for i in range(6):
                q = .84 + .1 * math.sin((i + .5) / 6 * 3.14)
                prism([(-.055, 0), (.055, 0), (.055, q - .05), (0, q), (-.055, q - .05)], .035, m, (-.1 - i * .2, 0, .08), bevel=.006)
            for zz in (.24, .72):
                box(-.6, .035, zz, 1.2, .035, .08, m, .008)
            o = box(-.6, .04, .48, 1.22, .03, .07, m, .008); o.rotation_euler = (0, math.radians(20), 0)
        gruppe(fluegel, .66, -1.13, 0, (0, 0, -98 if tor == 'offen' else 0))
        # Briefkasten am linken Pfosten
        box(-1.12, -1.3, .62, .34, .2, .26, mat('#fff4e0', .5), .03); box(-1.12, -1.41, .79, .22, .02, .025, '#2b3150', .004); box(-1.12, -1.3, .88, .38, .24, .04, mat('#cf4630', .5), .012)
    return ortf(bau, ort)
