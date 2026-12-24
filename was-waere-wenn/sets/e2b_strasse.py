"""Lindenweg vor dem Haus der Familie (Folge 2, Teil B). Ansichten tag, nacht, morgen (alle Scheiben zerbrochen, Fruehlicht).
Gehweg und Vorplatz liegen auf z = 0, die Fahrbahn auf z = -.14. Freie Flaeche vor der Haustuer: x -5..5, y -1..5.8.
Links Frau Sommer (sonnengelb, Katzenklappe), Mitte Familie (himbeerrot), rechts Herr Quast (graublau, Fenster im 1. Stock begehbar).
Gegenseite der Strasse ist ausgestattet: Blicke nach -y sind erlaubt."""
from bl import *
import bl

VIEW = 'tag'
KAPUTT = NACHT = False
FY = 7.5                      # Hausfront aller drei Haeuser
SX, QX = -10.6, 10.3          # Mitte Haus Sommer / Quast
QFX, QF0, QF1, QFL = 8.1, 3.45, 4.95, 2.65     # Quasts Fenster: Mitte x, Unterkante, Oberkante, Fussboden innen
CREME = '#fff0d2'


# ---------- Helfer (aus sets/strasse.py) ----------
def mesh(verts, faces, m, name='m'):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(M(m))
    return ob


def leafify(objs, size=.09, per=1.0, cols=('#5fb53a', '#8ed04b', '#3d8f34')):
    """Kleine Blaetter auf die Oberflaeche knubbeliger Laubkugeln setzen (macht aus Knete Laub)."""
    import numpy as np
    bpy.context.view_layer.update()
    rng = np.random.default_rng(5)
    VV = [[], [], []]
    for o in objs:
        me = o.data
        n = len(me.vertices)
        co = np.empty(n * 3); me.vertices.foreach_get('co', co)
        no = np.empty(n * 3); me.vertices.foreach_get('normal', no)
        co, no = co.reshape(-1, 3), no.reshape(-1, 3)
        mw = np.array(o.matrix_world)
        co = co @ mw[:3, :3].T + mw[:3, 3]
        no = no @ np.linalg.inv(mw[:3, :3])
        no /= np.linalg.norm(no, axis=1, keepdims=True) + 1e-9
        ext = co.max(0) - co.min(0)
        area = 3.14 * (ext[0] * ext[1] + ext[0] * ext[2] + ext[1] * ext[2]) / 3
        k = int(area / (size * size) * .62 * per)
        idx = rng.integers(0, n, k)
        jit = rng.normal(0, ext.mean() * (.075 if n < 200 else .035), (k, 3))
        jit -= no[idx] * (jit * no[idx]).sum(1, keepdims=True) * .8
        p = co[idx] + jit + no[idx] * size * rng.uniform(.1, .5, (k, 1))
        nn = no[idx] + rng.normal(0, .42, (k, 3))
        nn /= np.linalg.norm(nn, axis=1, keepdims=True)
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


def _link(ob, m):
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(M(m))
    return ob


def made(fn, *a, **k):
    """Laubkugeln zurueckgeben, die fn erzeugt."""
    old = set(bpy.data.objects.keys())
    fn(*a, **k)
    return [o for o in bpy.data.objects if o.name not in old and o.type == 'MESH' and len(o.data.vertices) in (162, 642)]


def lines3d(polys, r, m):
    cu = bpy.data.curves.new('net', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 1
    for pts in polys:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            sp.points[i].co = (*p, 1)
    ob = bpy.data.objects.new('net', cu)
    bpy.context.scene.collection.objects.link(ob)
    cu.materials.append(M(m))
    return ob


def hill(ang, dist, w, h, c, z=-2.0, lump=.12, c2=None):
    a = math.radians(ang)
    o = ball(math.cos(a) * dist, math.sin(a) * dist, z, 1, mat(c, 1, noise=.2, noise_scale=5, color2=c2), lumpy=lump)
    o.scale = (w, w * .55, h)
    o.rotation_euler = (0, 0, a - math.pi / 2)


def lawn(x0, y0, x1, y1, per=110, h=.07, cols=('#6cbd38', '#97d64c', '#4fa233')):
    n = int((x1 - x0) * (y1 - y0) * per / len(cols))
    for c in cols:
        V, F = [], []
        for _ in range(n * 3):
            a = random.random() * 6.28
            q = random.uniform(.5, 1.3) * h
            dx, dy = math.cos(a) * .012, math.sin(a) * .012
            ox, oy = random.uniform(x0, x1), random.uniform(y0, y1)
            i = len(V)
            V += [(ox - dx, oy - dy, 0), (ox + dx, oy + dy, 0), (ox + random.uniform(-.04, .04), oy + random.uniform(-.04, .04), q)]
            F.append((i, i + 1, i + 2))
        mesh(V, F, mat(c, .9), 'lawn')


def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


def paving(x0, x1, y0, y1, z, s=.5, c='#dcc6a4'):
    """Gehwegplatten im Verband."""
    ms = [mat(tint(c, k), .9, noise=.07, noise_scale=9) for k in (.9, .95, 1, 1.04)]
    ny = max(1, round((y1 - y0) / s))
    sy = (y1 - y0) / ny
    for j in range(ny):
        x = x0 - (j % 2) * s * .5
        while x < x1:
            box(x + s / 2, y0 + (j + .5) * sy, z - .06, s - .016, sy - .016, .06 + random.uniform(-.003, .003), random.choice(ms), .012, seg=2)
            x += s
    box((x0 + x1) / 2, (y0 + y1) / 2, z - .09, x1 - x0 + 1, y1 - y0, .07, '#8f7d66', 0)


def picket(x0, x1, y, z=.4, h=.85, c='#fff4de'):
    m = mat(c, .7)
    n = int((x1 - x0) / .2)
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        prism([(-.055, 0), (.055, 0), (.055, h - .07), (0, h), (-.055, h - .07)], .035, m, (x, y, z + .05), bevel=.006)
    for zz in (z + .2, z + h * .72):
        box((x0 + x1) / 2, y + .035, zz, x1 - x0 + .1, .035, .08, m, .008)


def geranien(x0, x1, y, z, n=26, cols=('#f0405a', '#ff6f91', '#ffffff')):
    lm = [mat('#4fa03a', .7), mat('#6fbf45', .7), mat('#3d8733', .7)]
    for i in range(n * 6):
        o = ball(random.uniform(x0, x1), y + random.uniform(-.13, .1), z + random.uniform(-.08, .13), random.uniform(.035, .06), random.choice(lm), scale=(1, 1, .35), sub=2)
        o.rotation_euler = (random.uniform(-.9, .9), random.uniform(-.7, .7), 0)
    for i in range(n):
        x, yy, zz = random.uniform(x0, x1), y + random.uniform(-.14, .06), z + random.uniform(.06, .22)
        c = mat(cols[int((x - x0) / (x1 - x0) * 5.999) % 3], .6)
        cyl(x, yy, z, .006, zz - z, lm[2], seg=6)
        for _ in range(9):
            a, b = random.random() * 6.28, random.uniform(-.4, 1.2)
            ball(x + math.cos(a) * .04 * math.cos(b), yy + math.sin(a) * .04 * math.cos(b), zz + .035 * math.sin(b), .024, c, sub=2)


def bike(x, y, c='#e2453a'):
    r = .3
    for dx in (-.48, .48):
        tube([(x + dx + math.cos(i / 30 * 6.283) * r, y, r + math.sin(i / 30 * 6.283) * r) for i in range(30)], .022, '#2f3550', True)
        lines3d([[(x + dx, y, r), (x + dx + math.cos(i / 10 * 6.283) * r, y, r + math.sin(i / 10 * 6.283) * r)] for i in range(10)], .004, '#dfe5f0')
        cyl(x + dx, y - .03, r - .03, .035, .06, '#dfe5f0', rot=(90, 0, 0))
    m = mat(c, .35)
    A, B, C, D, E_ = (x - .48, y, .3), (x - .08, y, .27), (x - .2, y, .68), (x + .33, y, .72), (x + .48, y, .3)
    for p in ([A, B, C, A], [B, D, C], [D, E_]):
        tube(p, .02, m)
    tube([C, (x - .23, y, .82)], .013, '#dfe5f0'); tube([D, (x + .3, y, .9)], .013, '#dfe5f0')
    box(x - .24, y, .8, .24, .12, .06, '#8a4b2d', .025)
    tube([(x + .3, y, .9), (x + .22, y - .2, .92)], .014, '#2f3550'); tube([(x + .3, y, .9), (x + .22, y + .2, .92)], .014, '#2f3550')
    box(x + .5, y, .62, .24, .28, .2, mat('#c98a4a', wood=True), .03)
    cyl(x - .08, y - .05, .2, .08, .03, '#39415c', rot=(90, 0, 0)).location.z = .27


def tonne(x, y, c, rot=0):
    box(x, y, .06, .5, .52, .86, mat(c, .55), .06, rot)
    box(x, y - .02, .92, .56, .6, .09, mat(tint(c, .85), .5), .035, rot)
    for d in (-.2, .2):
        cyl(x + d, y + .24, .0, .08, .06, '#2a2f4a', rot=(0, 90, 0)).location.z = .08


class cap:
    def __enter__(self):
        self.a = set(bpy.data.objects); self.o = []; return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def group(fn, x, y, z=0, rot=(0, 0, 0)):
    """fn baut um den Ursprung, danach verschieben und drehen."""
    with cap() as c:
        fn()
    e = bpy.data.objects.new('e', None); e.location, e.rotation_euler = (x, y, z), [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o


def scherben(x0, x1, y0, y1, n, z=.004, gr=(.05, .17)):
    """Glasscherben flach auf dem Boden, leicht verkippt."""
    V, F = [], []
    for _ in range(n):
        x, y, r, a = random.uniform(x0, x1), random.uniform(y0, y1), random.uniform(*gr), random.random() * 6.28
        i, k = len(V), random.choice((3, 3, 4))
        t1, t2 = random.uniform(-.25, .25), random.uniform(-.25, .25)
        for j in range(k):
            b, q = a + j * 6.28 / k + random.uniform(-.5, .5), r * random.uniform(.55, 1.1)
            dx, dy = math.cos(b) * q, math.sin(b) * q
            V.append((x + dx, y + dy, z + r * .25 + dx * t1 + dy * t2))
        F.append(tuple(range(i, i + k)))
    m = mat('#d8f3ff', .08, emit=.35)
    o = mesh(V, F, m, 'scherben')
    return o


def shutter(x, y, z, w, h, c, kipp=0):
    """Fensterladen; kipp = Grad, um die er an der oberen Angel schief haengt."""
    m, m2 = mat(c, .6), mat(tint(c, .88), .6)
    s = 1 if kipp >= 0 else -1

    def bau():
        ox = -s * w / 2
        box(ox, 0, -h, w, .06, h, m, .015)
        for k in (0, 1):
            n, z0, hh = 6, -h + .08 + k * (h / 2 - .02), h / 2 - .14
            box(ox, -.03, z0, w - .14, .02, hh, mat(tint(c, .7), .7), 0)
            for i in range(n):
                o = box(ox, -.045, z0 + (i + .08) * hh / n, w - .15, .02, hh / n * .9, m2, .005, seg=1)
                o.rotation_euler = (math.radians(-22), 0, 0)
        for zz in (-h + .2, -.26):
            box(ox, -.05, zz, w * .55, .02, .05, '#39415c', .006)
    group(bau, x + s * w / 2, y - (.03 if kipp else 0), z + h, (0, kipp, 0))


def window(x, y, z, w=1.1, h=1.3, frame='#ffffff', glass='#7fbbe0', rot=0, lit=False, cross=True, sill=True):
    """Fenster ohne deckungsgleiche Flaechen; KAPUTT: Scheibe weg, Zacken im Rahmen, Vorhang haengt heraus."""
    fm = mat('#fffaf0', .5)
    if KAPUTT:
        box(x, y + .01, z, w, .05, h, mat('#3a3f6e', .9), 0)
        for s in (-1, 1):
            box(x + s * w * .4, y - .021, z + .03, w * .18, .012, h - .06, mat(('#f2a63c', '#8fd0c4', '#f7b9c6')[int(abs(x) * 7) % 3], .95), 0)
        V, F = [], []

        def zack(a, b, inn, n):
            for i in range(n):
                if random.random() < .16:
                    continue
                q0, q1, t = i / n, (i + 1) / n, random.uniform(.1, .42) * min(w, h) * .62
                qm = random.uniform(q0, q1)
                P = lambda q, d: (a[0] + (b[0] - a[0]) * q + inn[0] * d, y - .03, a[1] + (b[1] - a[1]) * q + inn[1] * d)
                j = len(V); V.extend([P(q0, 0), P(q1, 0), P(qm, t)]); F.append((j, j + 1, j + 2))
        l, r, u, o = x - w / 2 + .03, x + w / 2 - .03, z + .02, z + h - .02
        zack((l, u), (r, u), (0, 1), 6); zack((l, o), (r, o), (0, -1), 6); zack((l, u), (l, o), (1, 0), 6); zack((r, u), (r, o), (-1, 0), 6)
        mesh(V, F, mat('#c4ecff', .1, emit=.45), 'zacken')
    else:
        box(x, y, z, w, .05, h, mat('#ffd98a', emit=1.25) if lit else mat('#6f8fd0' if NACHT else glass, .12, emit=.22), 0)
        if lit:
            for s in (-1, 1):
                box(x + s * w * .39, y - .027, z, w * .2, .01, h, mat('#f2a63c', .9, emit=.35), 0)
        else:
            prism([(-.05, 0), (.12, 0), (.42, h * .9), (.25, h * .9)], .004, mat('#d6f0ff', .2, emit=.12 if NACHT else .4), (x - w * .3, y - .028, z + .05))
    for dx in (-w / 2, w / 2):
        box(x + dx, y - .03, z - .03, .09, .12, h + .06, fm, .015)
    for zz in (z - .06, z + h - .03):
        box(x, y - .034, zz, w + .1, .135, .09, fm, .015)
    if not KAPUTT or random.random() < .6:
        box(x, y - .03, z, .05, .08, h, fm, .01)
    if not KAPUTT:
        box(x, y - .034, z + h * .55, w, .09, .05, fm, .01)
    else:
        o = box(x + w * .1, y - .04, z + h * .5, w * .75, .05, .05, fm, .01); o.rotation_euler = (0, math.radians(random.uniform(-22, 22)), 0)
    box(x, y - .1, z - .12, w + .24, .24, .07, fm, .015)


bl.window = window


def laeden(x, z, w, h, c, lw=.42, y=FY - .05):
    for s in (-1, 1):
        k = 0
        if KAPUTT and random.random() < .75:
            k = s * random.choice((7, 12, 19, 27))
        shutter(x + s * (w / 2 + .08 + lw / 2), y, z - .04, lw, h + .06, c, k)


def kasten(x, z, w, cols, y=FY):
    k = random.uniform(-9, 9) if KAPUTT else 0
    o = box(x, y - .26, z - .32, w, .24, .2, mat('#b5653a', wood=True), .03); o.rotation_euler = (0, math.radians(k * .3), 0)
    geranien(x - w * .46, x + w * .46, y - .27, z - .1, 12, cols)


def dach(l, r, y0, y1, z, rh, c, ueber=.4):
    """Satteldach, First laengs der Strasse, vorn und hinten Ziegelreihen."""
    d = (y1 - y0) / 2 + .55
    prism([(-d, 0), (d, 0), (0, rh)], r - l + 2 * ueber, mat(c, .85, noise=.2, noise_scale=7), ((l + r) / 2, (y0 + y1) / 2, z), (0, 0, 90))
    ms = [mat(tint(c, k), .85) for k in (.88, .96, 1.04, 1.12)]
    sl = math.atan2(rh, d); L = math.hypot(d, rh)
    nr, nx = int(L / .46), int((r - l + 2 * ueber) / .32)
    st = (r - l + 2 * ueber) / nx
    for q in range(nr):
        for i in range(nx):
            if KAPUTT and random.random() < .05:
                continue
            k = (q + .5) * L / nr
            o = box(l - ueber + (i + .5) * st, y0 - .55 + k * math.cos(sl), 0, st - .012, .5, .05, random.choice(ms), .02, seg=1)
            o.location.z = z + k * math.sin(sl) + .05
            o.rotation_euler = (sl + .06, 0, 0)
    box((l + r) / 2, y0 - .3, z - .12, r - l + 2 * ueber - .1, .5, .1, CREME, .02)
    o = cyl((l + r) / 2, y0 - .62, 0, .09, r - l + 2 * ueber + .1, mat('#a8653f', .4, .3), rot=(0, 90, 0)); o.location.z = z + .02


def ecken(l, r, h, c=CREME, y=FY):
    for s, x in ((-1, l), (1, r)):
        for i in range(int((h - .6) / .435)):
            w = .42 if i % 2 else .28
            box(x - s * w / 2 + s * .03, y - .01, .56 + i * .435, w, .08, .4, c, .025, seg=2)


def haustuer(x, z, c, w=1.0, h=2.05, rahmen=CREME, fenster=True):
    """Tuerblatt vorn bei FY - .14, Schwelle z."""
    box(x, FY - .05, z, w + .2, .12, h + .13, rahmen, .03)
    box(x, FY - .1, z + .02, w, .08, h, mat(c, .5), .03)
    ball(x + w * .39, FY - .18, z + 1.0, .045, mat('#ffd23e', .3, .6))
    box(x + w * .39, FY - .15, z + .84, .07, .02, .26, mat('#e2ab3c', .3, .6), .01)
    if fenster:
        box(x, FY - .15, z + 1.4, w * .58, .03, .42, mat('#3a3f6e' if KAPUTT else '#ffe2a0', .3, emit=0 if KAPUTT else .35), .02)
        for dx in (-w * .3, 0, w * .3):
            box(x + dx, FY - .165, z + 1.38, .035, .03, .46, rahmen, .008)
        for zz in (z + 1.37, z + 1.81):
            box(x, FY - .165, zz, w * .66, .035, .045, rahmen, .008)


def laterne(x, z, y=FY - .16):
    box(x, y + .06, z + .1, .05, .16, .05, '#39415c', .01)
    cyl(x, y, z, .055, .17, mat('#ffe6a0', .4, emit=4 if NACHT else .5), r2=.075, seg=16); cyl(x, y, z + .17, .11, .07, '#39415c', r2=.02, seg=16)
    if NACHT:
        point(x, y - .25, z + .05, 22, '#ffc070')


def lampe(x, y):
    lamp_post(x, y, 4.2, on=NACHT)
    if NACHT:
        point(x, y, 3.95, 260, '#ffc87e', .25)


def topf(x, y, h=.4, cols=('#ffd23e', '#ff6f91', '#ffffff'), c='#d9693a', um=False):
    if um:
        o = cyl(x, y, 0, h * .55, h, mat(c, .8), r2=h * .72, bevel=.02); o.rotation_euler = (math.radians(82), 0, .7); o.location.z = h * .62
        for _ in range(14):
            ball(x + random.uniform(-.1, .5), y - .3 + random.uniform(-.3, .1), .02, random.uniform(.03, .08), '#6b4630', scale=(1, 1, .5), sub=2)
        return
    cyl(x, y, 0, h * .55, h, mat(c, .8, noise=.08), r2=h * .72, bevel=.02); cyl(x, y, h - .05, h * .76, .07, mat(tint(c, .9), .8), bevel=.015)
    geranien(x - h * .55, x + h * .55, y, h + .08, 12, cols)


# ---------- Die drei Haeuser ----------
def familie():
    l, r, h, W = -4.4, 4.4, 5.6, mat('#ea3a6c', .85, noise=.06, noise_scale=2.2, bump=.05)
    box(0, (FY + 14) / 2, 0, r - l, 14 - FY, h, W, .02)
    box(0, FY - .03, 0, r - l + .08, .1, .5, mat('#8f5a6a', .9, noise=.12, noise_scale=5), .03)
    box(0, FY - .02, 2.72, r - l + .06, .09, .14, CREME, .02)
    ecken(l, r, h)
    C = CREME
    for x, z, w, hh, lit in ((-2.7, .95, 1.5, 1.4, 0), (2.7, .95, 1.5, 1.4, 1), (-2.7, 3.5, 1.35, 1.4, 1), (0, 3.5, 1.1, 1.4, 0), (2.7, 3.5, 1.35, 1.4, 0)):
        window(x, FY - .02, z, w, hh, lit=bool(lit) and NACHT)
        laeden(x, z, w, hh, '#fff0d2')
        kasten(x, z, w, ('#ffffff', '#ffd23e', '#ff9fb8'))
    # Tuer, zwei Stufen, Vordach
    box(0, FY - .6, 0, 2.6, 1.3, .15, mat('#d9c2a4', .9, noise=.08), .03); box(0, FY - .4, .15, 2.0, .85, .15, mat('#e8d5b8', .9, noise=.08), .03)
    haustuer(0, .3, '#2f9a94')
    for z in (.45, 1.0):
        box(0, FY - .15, z, .64, .03, .42, mat('#25807b', .5), .02)
    o = box(0, FY - .5, 2.72, 2.2, 1.1, .1, mat('#5b608c', .8, noise=.2, noise_scale=8), .03); o.rotation_euler = (math.radians(13), math.radians(-5) if KAPUTT else 0, 0)
    for s in (-1, 1):
        tube([(s * .95, FY, 2.1), (s * .95, FY - .8, 2.55)], .035, mat(C))
    box(.98, FY - .04, 1.95, .3, .05, .26, '#2f6fd6', .02); text('7', .98, FY - .08, 2.08, .2, '#ffffff')
    laterne(-.95, 1.85)
    box(0, FY - .55, .3, .85, .42, .02, mat('#b5703a', 1, noise=.2, noise_scale=20), .008)
    dach(l, r, FY, 14, h, 2.7, '#5b608c')
    box(-2.6, 10.6, 6.6, .8, .7, 2.0, mat('#d98a72', noise=.15), .04); box(-2.6, 10.6, 8.6, .95, .85, .12, CREME, .03)
    # Kram an der Hauswand (hinter der freien Flaeche)
    topf(-1.65, FY - .55, .42, um=KAPUTT); topf(1.65, FY - .55, .42)
    bench(-3.0, FY - .55, 0, '#fff0d2', '#39415c', 1.5) if not KAPUTT else None
    with cap() as c:
        bike(0, 0, '#ffb52e')
    e = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(e); e.location = (3.1, FY - .4, 0)
    if KAPUTT:
        e.location, e.rotation_euler = (3.0, FY - .5, .06), (math.radians(72), 0, math.radians(12))
        shutter(-3.1, 6.62, .01, .5, 1.45, '#fff0d2'); L = 0
    for o in c.o:
        o.parent = e


def sommer():
    l, r, h, W = SX - 3.4, SX + 3.4, 5.3, mat('#ffd640', .85, noise=.05, noise_scale=2.2, bump=.05)
    box(SX, (FY + 13.6) / 2, 0, r - l, 13.6 - FY, h, W, .02)
    box(SX, FY - .03, 0, r - l + .08, .1, .45, mat('#e8965a', .9, noise=.12, noise_scale=5), .03)
    ecken(l, r, h, '#fff6e2')
    B = '#3f8fd1'
    for i, (dx, z, w, hh) in enumerate(((-2.15, .95, 1.25, 1.35), (2.15, .95, 1.25, 1.35), (-2.15, 3.3, 1.15, 1.35), (0, 3.3, 1.15, 1.35), (2.15, 3.3, 1.15, 1.35))):
        window(SX + dx, FY - .02, z, w, hh, lit=NACHT and i in (1, 3))
        laeden(SX + dx, z, w, hh, B, .38)
        kasten(SX + dx, z, w, ('#ff6f91', '#ffffff', '#b06fe0'))
    # Stufe, Tuer mit Katzenklappe
    box(SX, FY - .5, 0, 2.3, 1.05, .15, mat('#ecd3b0', .9, noise=.08), .03)
    haustuer(SX, .15, B, 1.05, 2.05)
    dk, st = mat('#2f73ae', .5), mat('#dfe5ee', .25, .6)
    for dx in (-.24, .24):
        box(SX + dx, FY - .15, .82, .38, .03, .62, dk, .02)
    bogen = lambda w, q: [(-w, 0), (w, 0), (w, q)] + [(math.cos(a / 8 * math.pi) * w, q + math.sin(a / 8 * math.pi) * w * .7) for a in range(1, 8)] + [(-w, q)]
    prism(bogen(.23, .29), .05, mat('#fff6e2', .4), (SX, FY - .165, .24), bevel=.012)
    prism(bogen(.175, .27), .03, mat('#33385c', .8), (SX, FY - .185, .27))
    o = prism([(x, z - .38) for x, z in bogen(.165, .26)], .025, mat('#ff8a5c', .4), (SX, FY - .2, .27 + .38), bevel=.006); o.rotation_euler = (math.radians(-9), 0, 0)
    with cap() as c:                                      # Pfotenabdruck auf der Klappe
        for dx, z, q in ((0, .42, .05), (-.062, .485, .023), (-.022, .51, .024), (.022, .51, .024), (.062, .485, .023)):
            ball(SX + dx, FY - .245, z, q, '#fff6e2', scale=(1, .2, .9), sub=3)
    # Vordach: gestreifte Markise mit Bogenkante
    for i in range(9):
        c = mat('#ff7f5c' if i % 2 else '#fff6e2', .8)
        x = SX - 1.2 + i * .3
        o = box(x, FY - .52, 2.62, .298, 1.15, .05, c, .01); o.rotation_euler = (math.radians(20), math.radians(4) if KAPUTT else 0, 0)
        o = cyl(x, FY - 1.06, 0, .149, .03, c, rot=(90, 0, 0), seg=24); o.location.z = 2.43 - (x - SX) * (.07 if KAPUTT else 0)
    laterne(SX + .92, 1.75)
    box(SX - .845, FY - .05, 1.62, .4, .04, .18, '#fff6e2', .02); text('Sommer', SX - .845, FY - .073, 1.71, .1, '#2a4a7a', extrude=.002)
    text('9', SX - .845, FY - .06, 1.98, .26, '#2a4a7a')
    # Fussmatte, Futternapf, Milchschale, Kratzbaum
    box(SX - .1, FY - .52, .15, .8, .45, .02, mat('#d9693a', 1, noise=.2, noise_scale=20), .008)
    nx, ny = SX + .78, FY - .72
    cyl(nx, ny, .15, .17, .09, mat('#ff6f91', .35), r2=.14, bevel=.015); cyl(nx, ny, .232, .115, .012, '#8a4b2d')
    for i in range(16):
        a, q = random.random() * 6.28, random.uniform(0, .085)
        ball(nx + math.cos(a) * q, ny + math.sin(a) * q, .25, .026, random.choice(('#a8602f', '#c47a3c', '#8a4b2d')), sub=2)
    text('MIMI', nx, ny - .165, .195, .07, '#ffffff', rot=(80, 0, 0), extrude=.006)
    cyl(nx - .33, ny - .1, .15, .1, .05, '#6fb7e8', r2=.13, bevel=.01); cyl(nx - .33, ny - .1, .196, .112, .008, mat('#ffffff', .2, emit=.15))
    kx, ky = SX - 1.62, FY - .52
    cyl(kx, ky, 0, .3, .06, '#c9a0dc', bevel=.02); cyl(kx, ky, .06, .065, 1.0, mat('#e3c08a', 1, noise=.25, noise_scale=30))
    for i in range(11):
        cyl(kx, ky, .1 + i * .085, .072, .03, '#cfa568', bevel=.012, seg=20)
    cyl(kx, ky, 1.06, .27, .08, '#c9a0dc', bevel=.03); tube([(kx + .22, ky - .1, 1.06), (kx + .22, ky - .1, .82)], .006, '#39415c'); ball(kx + .22, ky - .1, .78, .05, '#ff6f91', sub=3)
    topf(SX + 1.55, FY - .5, .4, ('#ffffff', '#ff8a5c', '#ffd23e'), '#3f8fd1', um=KAPUTT)
    for x0, x1 in ((l + .15, SX - 2.05), (SX + 2.0, r - .1)):
        box((x0 + x1) / 2, FY - .32, -.02, x1 - x0, .5, .1, mat('#7a5236', 1, noise=.2), .03)
        flowers(x0 + .08, FY - .5, x1 - .08, FY - .18, 34, h=.36, cols=('#ff6f91', '#ffffff', '#b06fe0', '#ff8a3a'))
    dach(l, r, FY, 13.6, h, 2.5, '#d9583a')
    box(SX + 1.9, 10.4, 6.2, .75, .7, 2.0, mat('#e8a06a', noise=.15), .04)


def quast():
    l, r, h, W = QX - 3.5, QX + 3.5, 5.5, mat('#7f9cc0', .85, noise=.04, noise_scale=2.2)
    a, b = QFX - .75, QFX + .75
    for x0, x1, z0, z1 in ((l, a, 0, h), (b, r, 0, h), (a, b, 0, QF0), (a, b, QF1, h)):
        box((x0 + x1) / 2, FY + .15, z0, x1 - x0, .3, z1 - z0, W, 0)
    for x in (l + .15, r - .15):
        box(x, (FY + .3 + 14) / 2, 0, .3, 13.7 - FY, h, W, 0)
    box(QX, FY - .03, 0, r - l + .08, .1, .5, mat('#5a6a88', .9), .03); box(QX, FY - .02, 2.62, r - l + .06, .09, .1, '#eef3fa', .02)
    ecken(l, r, h, '#eef3fa')
    N = '#34476e'
    for i, (dx, z, w, hh) in enumerate(((-2.2, .95, 1.3, 1.35), (2.2, .95, 1.3, 1.35), (0, 3.45, 1.1, 1.45), (2.2, 3.45, 1.3, 1.45))):
        window(QX + dx, FY - .02, z, w, hh)
        laeden(QX + dx, z, w, hh, N, .36)
    # Quasts Fenster: echte Oeffnung mit Zimmer, Fluegel nach innen offen
    fr = mat('#fffaf0', .5)
    for x in (a + .04, b - .04):
        box(x, FY + .02, QF0, .09, .16, QF1 - QF0, fr, .015)
    for z, q in ((QF0 - .02, .09), (QF1 - .07, .09)):
        box(QFX, FY + .016, z, b - a + .02, .17, q, fr, .015)
    box(QFX, FY - .1, QF0 - .1, b - a + .24, .28, .08, fr, .015)
    laeden(QFX, QF0, 1.5, 1.5, N, .36)
    rl, rr, rb, hz = l + .3, QX + .4, 10.8, 5.3
    T = mat('#a9c3a0', .95)
    box((rl + rr) / 2, rb, QFL, rr - rl, .1, hz - QFL, T, 0); box(rl + .03, (FY + .3 + rb) / 2, QFL, .06, rb - FY - .3, hz - QFL, T, 0); box(rr, (FY + .3 + rb) / 2, QFL, .1, rb - FY - .3, hz - QFL, T, 0)
    box((rl + rr) / 2, (FY + .3 + rb) / 2, QFL - .1, rr - rl, rb - FY - .3, .1, mat('#9a6238', wood=True), 0); box((rl + rr) / 2, (FY + .3 + rb) / 2, hz, rr - rl, rb - FY - .3, .1, '#dfe6ea', 0)
    for i in range(9):
        box(rl + .2 + i * .42, rb - .056, QFL, .13, .012, hz - QFL, mat('#98b590', .95), 0)
    for i in range(4):                                    # Aktenordner, alle gleich, alle beschriftet
        box(QFX + 1.0 + i * .2, rb - .24, 4.05, .17, .26, .34, ('#34476e', '#34476e', '#34476e', '#d9583a')[i], .01); box(QFX + 1.0 + i * .2, rb - .375, 4.2, .1, .01, .12, '#ffffff', 0)
    box(QFX + 1.3, rb - .22, 3.99, 1.0, .34, .05, mat('#8a5230', wood=True), .01)
    cyl(QFX - .38, rb - .12, 0, .2, .04, '#fffaf0', rot=(90, 0, 0)).location.z = 4.62                       # Wanduhr, 23:16 bzw. frueh
    for a1, q in ((112, .1), (-6, .16)) if NACHT else ((110, .1), (90, .15)):
        tube([(QFX - .38, rb - .15, 4.62), (QFX - .38 + math.cos(math.radians(a1)) * q, rb - .15, 4.62 + math.sin(math.radians(a1)) * q)], .01, '#2a2f4a')
    cyl(QFX - .55, FY + .9, 4.95, .24, .2, mat('#ffcf7a', emit=1.3 if NACHT else .3), r2=.1); tube([(QFX - .55, FY + .9, 5.15), (QFX - .55, FY + .9, 5.3)], .01, '#39415c')
    if NACHT:
        point(QFX - .2, FY + .75, 4.72, 70, '#ffcf8a')
    else:
        area(QFX, FY + 1.6, 5.25, 1.2, 30, '#ffffff')
    for s in (-1, 1):
        for i in range(3):
            cyl(QFX + s * (.62 + i * .07), FY + .4, QFL + .1, .045, 2.4, mat('#d9583a', .95), r2=.04, seg=16)
    if KAPUTT:
        V, F = [], []
        for i in range(26):
            q, t = random.random(), random.uniform(.1, .32)
            e = i % 4
            x, z, ux, uz = ((a + .1 + q * 1.3, QF0 + .06, 0, 1), (a + .1 + q * 1.3, QF1 - .06, 0, -1), (a + .08, QF0 + .1 + q * 1.3, 1, 0), (b - .08, QF0 + .1 + q * 1.3, -1, 0))[e]
            j = len(V); V += [(x - uz * .09, FY + .02, z - ux * .09), (x + uz * .09, FY + .02, z + ux * .09), (x + ux * t, FY + .02, z + uz * t)]; F.append((j, j + 1, j + 2))
        mesh(V, F, mat('#c4ecff', .1, emit=.45))
    # Tuer, Stufe
    box(QX, FY - .45, 0, 1.9, .95, .15, '#cfd6e0', .03)
    haustuer(QX, .15, N, .98, 2.0, '#eef3fa')
    for z in (.35, .85):
        box(QX, FY - .15, z, .6, .03, .4, mat('#2a3a5c', .5), .02)
    box(QX, FY - .4, 2.42, 1.8, .8, .1, '#eef3fa', .02)
    box(QX + .85, FY - .05, 1.55, .46, .04, .2, '#eef3fa', .02); text('E. Quast', QX + .85, FY - .073, 1.65, .1, '#2a3a5c', extrude=.002); text('5', QX + .85, FY - .06, 1.92, .26, '#2a3a5c')
    laterne(QX - .85, 1.75)
    dach(l, r, FY, 14, h, 2.6, '#a9503f')
    box(QX + 1.8, 10.8, 6.6, .75, .7, 1.8, mat('#b98a7a', noise=.1), .04)


# ---------- Welt ----------
def boden():
    g = mat('#6fb944', .95, noise=.2, noise_scale=1.2)
    terrain(420, 210, g, y=-1.5 + 105, z=-.03, res=4); terrain(420, 210, g, y=-6.55 - 105, z=-.03, res=4)
    box(0, -4.0, -.24, 200, 5.3, .1, mat('#737a92', .95, color2='#656b83', noise=.1, noise_scale=1.4, bump=.12), 0)
    for i in range(-24, 25):
        box(i * 1.9 - .5, -4.0, -.14, 1.0, .11, .006, mat('#f3f0e2', .9, noise=.15, noise_scale=15), 0)
    for sgn, yk in ((1, -1.5), (-1, -6.5)):
        for i in range(-22, 22):
            box(i + .5, yk, -.2, .985, .16, .205, mat(tint('#c3c1c4', random.choice([.93, 1, 1.05])), .9, noise=.08), .025, seg=2)
        box(0, yk - sgn * .2, -.2, 44, .2, .068, mat('#8b8ea1', .9), .01)
        for s in (-1, 1):
            box(s * 41, yk, -.2, 38, .16, .205, '#c3c1c4', .02)
    paving(-16.5, 16.5, -1.42, 1.1, 0, .62, '#dcc3a0')                       # Gehweg
    paving(-5.6, 5.4, 1.1, 7.45, 0, .55, '#e3a782')                          # Vorplatz Familie, warmer Klinker
    paving(-16.5, -5.6, 1.1, 7.45, 0, .62, '#ecd9b0')                        # breiter Platz vor Frau Sommer
    paving(-16.5, 16.5, -8.4, -6.58, 0, .62, '#dcc3a0')
    for s in (-1, 1):
        box(s * 30, -.15, -.1, 27, 2.55, .1, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02); box(s * 30, -7.5, -.1, 27, 1.85, .1, mat('#dcc3a0', .9, noise=.1, noise_scale=3), .02)
    paving(-5.6, -4.45, 7.45, 12.5, 0, .55, '#e0c7a2')                       # Weg neben dem Haus in den Garten
    cyl(1.6, -3.1, -.14, .34, .008, '#4d5268', bevel=.003); cyl(1.6, -3.1, -.14, .27, .012, mat('#6a6f86', .6, .3))
    for _ in range(60):                                                        # Laub
        o = ball(random.uniform(-15, 8), random.choice((random.uniform(-1.3, 1.5), random.uniform(5.6, 7), random.uniform(-8, -6.7))), .012, .04, random.choice(['#8ed04b', '#ffc24a', '#5fb53a']), scale=(1, .55, .15), sub=2)
        o.rotation_euler = (0, 0, random.random() * 6)


def gegenseite():
    def _haus(w, wall, roof, sh, h=5.6):
        house(0, 3, w, 6, h, wall, roof, 0, 2, 3, True, sh, lit=.5 if NACHT else 0)
        for f in range(2):
            for c in range(3):
                if f or c != 1:
                    kasten((c - 1) * w / 3, f * h / 2 + h / 2 * .32, .95, ('#ff7fa0', '#ffd23e', '#ffffff'), 0)
    L = []
    with cap() as G:
        for x, w, a in ((-17.6, 6.4, ('#bfe0a0', '#c65a3a', '#fff0d8')), (-8.8, 6.4, ('#a8d4ea', '#cf5638', '#fff0d8')), (.2, 6.6, ('#ffd9a0', '#b5533a', '#3f9f98')), (9.4, 6.4, ('#c9b3e6', '#a9483a', '#fff0d8')), (18.4, 6.4, ('#f7b0a0', '#a9483a', '#fff0d8'))):
            group(lambda: _haus(w, *a), x, -11.8, 0, (0, 0, 180))
        for s in (-1, 1):
            for x, a in ((20.5, ('#f7a48c', '#a9483a', '#fff0d8')), (29.5, ('#9fd2c0', '#d1573a', '#fff0d8'))):
                if s > 0:
                    a = (('#ffe09a', '#cf5638', '#3f7fd1'), ('#f7c48c', '#a9483a', '#3f7fd1'))[x > 25]
                group(lambda: _haus(6.6, *a), s * x, 8.2)
        lawn(-17, -11.6, 17, -8.6, 24)
        for x0, x1 in ((-16.5, -9.6), (-8, -.6), (1, 8.6), (10.2, 16.5)):
            L += made(hedge, x0, -8.9, x1, -8.9, .85, .55, '#4a9a3c')
            flowers(x0, -9.9, x1, -9.5, 22, h=.35)
    for o in G.o:
        o.visible_diffuse = False
    return [o for o in G.o if o.type == 'MESH' and (o.parent and o.parent.location.y < -7 or not o.parent and o.location.y < -8)], L


def gruen():
    N, FE = [], []
    # Quasts Vorgarten: Hecke mit Lineal, Rasen, Weg
    N += made(hedge, 6.05, 1.75, 6.05, 11.5, 1.25, .6, '#3f8a33'); N += made(hedge, 6.5, 1.7, 9.2, 1.7, .8, .5, '#3f8a33'); N += made(hedge, 11.4, 1.7, 14.6, 1.7, .8, .5, '#3f8a33')
    lawn(6.4, 2.0, 9.5, 7.3, 100, .05); lawn(11.1, 2.0, 14.6, 7.3, 100, .05)
    paving(9.55, 11.05, 1.1, 7.05, .02, .72, '#cfd6e0')
    for x in (7.0, 8.0, 9.0, 11.6, 12.6, 13.6):
        cyl(x, 6.75, 0, .03, .5, '#7a4f2e'); N += [ball(x, 6.75, .62, .3, mat('#4a9a3c', .9), sub=3)]
    for x in (9.4, 11.2):
        box(x, 1.7, 0, .26, .26, 1.05, '#eef3fa', .02); ball(x, 1.7, 1.13, .13, '#eef3fa')
    box(8.0, 1.24, .42, .04, .04, .1, '#5a6078', 0); cyl(8.0, 1.2, 0, .025, .8, '#5a6078')
    box(8.0, 1.17, .62, .82, .03, .36, '#fffaf0', .02); text('Bitte leise!', 8.0, 1.152, .8, .155, '#d9402f', extrude=.002)
    # Weg in den Garten zwischen Sommer und Familie
    picket(-7.0, -5.75, 8.3, 0, .95); N += made(bush, -6.4, 9.4, .55, '#3f8a33'); N += made(hedge, -7, 12.8, -4.4, 12.8, 1.7, .6, '#3f8a33')
    for i in range(5):
        prism([(-.055, 0), (.055, 0), (.055, .8), (0, .87), (-.055, .8)], .035, mat('#fff4de', .7), (-5.62 + .02 * i, 8.35 + i * .2, .06), (0, 0, 80), bevel=.006)
    for x, y, h, s in ((-6.0, 15.5, 6.6, 1.5), (5.9, 15.2, 6.4, 1.4), (-16.2, 9.5, 6.2, 1.5), (16, 9.5, 6.4, 1.5), (-4.4, -13.5, 6.4, 1.4), (4.8, -13.6, 6.4, 1.4), (13.9, -13, 6.2, 1.4), (-13.2, -13, 6.2, 1.4), (-25, 9, 6.6, 1.6), (25, 9, 6.6, 1.6),
                       (-27, -11, 7, 2), (-38, 7, 8, 2.4), (-46, -10, 8, 2.4), (27, -11, 7, 2), (38, 7, 8, 2.4), (46, -10, 8, 2.4), (-62, 5, 9, 3), (62, 5, 9, 3)):
        FE += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=s)
    for x in range(-32, 36, 8):
        made(tree, x + random.uniform(-1, 1), 22 + random.uniform(-2, 2), random.uniform(6, 8), '#458f33', s=2); made(tree, x, -24, 7, '#458f33', s=2)
    FE += made(tree, -15.4, -.3, 4.6, '#6fb33a', s=.85)                      # kleine Linde am Gehweg
    return N, FE


def moebel():
    lampe(-5.2, -1.05); lampe(7.4, -1.05); lampe(-18.5, -1.05); lampe(5.0, -8.1); lampe(-12.2, -8.1)
    x = 5.75                                              # Strassenschild
    cyl(x, -.95, 0, .035, 2.75, '#b9c0cf')
    box(x, -.99, 2.42, 1.15, .04, .28, mat('#2f6fd6', .5), .02); box(x, -1.0, 2.445, 1.1, .035, .23, mat('#ffffff', .5), .01); box(x, -1.005, 2.46, 1.07, .035, .2, mat('#2f6fd6', .5, emit=.25 if NACHT else 0), .01)
    text('Lindenweg', x, -1.0255, 2.56, .185, mat('#ffffff', .5, emit=.5 if NACHT else 0), extrude=.002)
    bx = 5.45                                             # Briefkasten der Familie
    box(bx, 6.6, 0, .1, .1, .95, '#5a6078', .01); box(bx, 6.58, .95, .46, .34, .5, mat('#2f9a94', .45), .06); box(bx, 6.4, 1.3, .34, .03, .045, '#25807b', .01)
    tonne(-6.35, 7.0, '#3f7fd1', 3); tonne(-7.02 + .02, 7.0, '#4f9a45', -4)
    if VIEW == 'tag':                                     # Suchzettel an der Laterne
        px, py = -5.2, -1.13
        o = box(px, py, 1.25, .42, .012, .56, '#fffdf2', 0)
        text('VERMISST', px, py - .009, 1.74, .085, '#d9402f', extrude=.002); text('MIMI', px, py - .009, 1.31, .1, '#2a2f4a', extrude=.002)
        k = mat('#f29a3c', .8)
        cyl(px, py - .008, 0, .1, .01, k, rot=(90, 0, 0)).location.z = 1.53
        for s in (-1, 1):
            prism([(-.045, 0), (.045, 0), (s * .03, .085)], .01, k, (px + s * .058, py - .0085, 1.565))
            cyl(px + s * .038, py - .016, 0, .013, .006, '#2a2f4a', rot=(90, 0, 0), seg=12).location.z = 1.545


def licht(fass):
    m = {'tag': ((50, 0, -38), 3.3, '#fff0d2', 1.5), 'nacht': ((46, 0, -32), 1.15, '#9db4ff', 3), 'morgen': ((66, 0, -52), 3.5, '#ffd2a0', 1.8)}[VIEW]
    bl._sun(*m)
    w = {'tag': ('#5db4f5', '#cfeaff', .68), 'nacht': ('#1c2768', '#4a5cb8', 1.0), 'morgen': ('#8cc3ee', '#ffd3a6', .72)}[VIEW]
    bl._world(*w)
    # Gegenseite liegt im Schatten: eigene Sonne nur fuer sie
    co = bpy.data.collections.new('gegenseite'); bpy.context.scene.collection.children.link(co)
    for o in fass:
        co.objects.link(o)
    d = bpy.data.lights.new('gegensonne', 'SUN'); d.energy, d.angle, d.color = {'tag': 2.6, 'nacht': .7, 'morgen': 1.7}[VIEW], .03, rgb({'tag': '#fff0d2', 'nacht': '#9db4ff', 'morgen': '#ffc9b0'}[VIEW])[:3]
    o = bpy.data.objects.new('gegensonne', d); o.rotation_euler = (math.radians(-50), 0, math.radians(25)); bpy.context.scene.collection.objects.link(o)
    o.light_linking.receiver_collection = co


def himmel():
    f = ('#4c6fa8', '#56799f', '#46689c') if NACHT else ('#86c069', '#92c871', '#7ab765')
    for i, a in enumerate(range(0, 360, 28)):
        hill(a, 125, 60, 17 + (i * 7) % 4, f[i % 3], lump=.2)
    for i, a in enumerate(range(15, 360, 45)):
        hill(a, 190, 80, 27 + (i * 5) % 6, '#4a5fa0' if NACHT else '#e3b9a8' if KAPUTT else '#8fb9b0', lump=.35)
    if NACHT:
        V, F = [], []
        for _ in range(190):
            a, e = random.random() * 6.283, random.uniform(.12, .9)
            c = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))) * 290
            u = c.cross(Vector((0, 0, 1))).normalized(); v = u.cross(c).normalized(); q = random.uniform(.35, .9)
            j = len(V); V += [tuple(c + u * q), tuple(c + v * q), tuple(c - u * q), tuple(c - v * q)]; F.append((j, j + 1, j + 2, j + 3))
        o = mesh(V, F, mat('#fff6d8', emit=1.6)); o.visible_shadow = o.visible_diffuse = False
        o = ball(-70, 230, 105, 11, mat('#fff3cf', emit=1.1)); o.visible_shadow = o.visible_diffuse = False
        return
    for ang, z, s in ((110, 62, 5), (66, 66, 5), (128, 82, 5), (165, 60, 5), (200, 70, 5), (262, 60, 5), (290, 74, 5), (20, 62, 5)):
        a = math.radians(ang)
        for i in range(7):
            k = i - 3
            ball(math.cos(a) * 170 + k * math.sin(a) * s * .8, math.sin(a) * 170 - k * math.cos(a) * s * .8, z + random.uniform(0, .3) * s, s * (1.05 - abs(k) * .17) * random.uniform(.85, 1.1), mat('#ffe3cc' if KAPUTT else '#ffffff', 1, emit=.5), lumpy=.1, sub=3)


def bau(view):
    global VIEW, KAPUTT, NACHT
    VIEW, KAPUTT, NACHT = view, view == 'morgen', view == 'nacht'
    reset(21)
    boden(); familie(); sommer(); quast()
    fass, L = gegenseite()
    N, FE = gruen()
    leafify(N, .1, 1.7); leafify(FE + L, .19, 1.4)
    moebel(); himmel()
    if KAPUTT:                                            # Scherben: dicht vor den Haeusern, duenn auf dem Platz
        scherben(-4.3, 4.3, 6.2, 7.3, 150); scherben(-14, -7.3, 5.9, 7.2, 110); scherben(6.9, 13.7, 5.9, 7.2, 90, .03)
        scherben(-15, 6, -1.3, 6.2, 90, gr=(.04, .11)); scherben(-15, 15, -10.9, -7, 110)
        for x, y, r in ((-3.4, 5.9, 20), (3.7, 6.0, 70), (4.9, 4.9, 130), (-8.0, 5.6, 40), (-12.9, 5.2, 95)):      # Dachziegel
            box(x, y, .005, .32, .46, .05, mat('#5b608c' if x > -5 else '#d9583a', .85), .02, r)
    licht(fass)
    s = bpy.context.scene
    A = {'platz': (0, 2.5, 0), 'vorne': (0, -.6, 0), 'links': (-3.5, 2.5, 0), 'rechts': (3.5, 2.5, 0), 'stufe': (0, 6.45, .15), 'tuer': (0, 6.85, .3),
         'gehweg': (0, -.2, 0), 'strasse': (0, -4, -.14), 'gegenueber': (0, -7.4, 0), 'gartenweg': (-5.05, 8.2, 0), 'schild': (5.75, -.95, 0), 'laterne': (-5.2, -1.05, 0),
         'sommertuer': (SX, 6.85, .15), 'sommer': (SX + .3, 5.6, 0), 'katzen': (SX, 2.6, 0), 'katzenlinks': (-14.5, 2, 0), 'katzenrechts': (-6.6, 2, 0), 'napf': (SX + .78, 6.78, .15), 'klappe': (SX, 7.3, .27),
         'quasttor': (QX, 1.0, 0), 'quasttuer': (QX, 6.9, .15), 'quastfenster': (QFX, FY + .55, QFL)}
    ex = {'tag': -.12, 'nacht': .12, 'morgen': -.08}[view]
    camera((-.2, -8.7, 2.0), (-.2, 3, 2.05), 23)
    render('e2b_strasse', view, A, exposure=ex)


for _v in ('tag', 'nacht', 'morgen'):
    if '--view' not in sys.argv or sys.argv[sys.argv.index('--view') + 1] == _v:
        bau(_v)
