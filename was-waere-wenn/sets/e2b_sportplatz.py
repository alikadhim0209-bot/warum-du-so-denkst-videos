"""Laufbahn beim Schulsportfest (Folge 2, Teil B). Ansicht tag: Startlinie x = 0, Laufrichtung +x, acht Bahnen y = 0 .. 8.8 (Mitte .55 + 1.1 * i).
Podest mit Startfahne-Platz bei PX, PY (Oberkante PZ). Norden (+y): Wimpel, Baenke, Zelt, Schule. Westen: Hecke, Turnhalle. Osten: Zielbogen.
Frei fuer Laeufer in alle Richtungen: x -10 .. 20, y -8 .. 12."""
from bl import *

reset(21)
B = 1.1                              # Bahnbreite
PX, PY, PZ = -1.75, 4.4, .75         # Podest


# ---------- Helfer ----------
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


LINES = []


def line(x0, y0, x1, y1, w=.1):
    """Kreidelinie auf dem Rasen."""
    a, b, c, d = min(x0, x1) - w / 2, max(x0, x1) + w / 2, min(y0, y1) - w / 2, max(y0, y1) + w / 2
    LINES.append((a, b, c, d))
    z = .008 + len(LINES) * .0007
    mesh([(a, c, z), (b, c, z), (b, d, z), (a, d, z)], [(0, 1, 2, 3)], mat('#f7f8ee', .9, noise=.1, noise_scale=20))


def lawn(x0, y0, x1, y1, per=130, h=.05, cols=('#6cbd38', '#97d64c', '#4fa233')):
    """Kurzer Rasen aus einzelnen Halmen, Linien bleiben frei."""
    n = int((x1 - x0) * (y1 - y0) * per / len(cols))
    for c in cols:
        V, F = [], []
        for _ in range(n):
            x, y = random.uniform(x0, x1), random.uniform(y0, y1)
            if any(a - .02 < x < b + .02 and p - .02 < y < q + .02 for a, b, p, q in LINES):
                continue
            for _ in range(3):
                a = random.random() * 6.28
                q = random.uniform(.5, 1.3) * h
                dx, dy = math.cos(a) * .009, math.sin(a) * .009
                ox, oy = x + random.uniform(-.04, .04), y + random.uniform(-.04, .04)
                i = len(V)
                V += [(ox - dx, oy - dy, 0), (ox + dx, oy + dy, 0), (ox + random.uniform(-.03, .03), oy + random.uniform(-.03, .03), q)]
                F.append((i, i + 1, i + 2))
        mesh(V, F, mat(c, .9), 'lawn')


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


def netgrid(f, nu, nv, r=.007, m='#f4f6ff'):
    """Netz ueber einer Flaeche f(u,v), u,v in 0..1."""
    P = [[f(i / nu, j / nv) for j in range(nv + 1)] for i in range(nu + 1)]
    lines3d(P + [[P[i][j] for i in range(nu + 1)] for j in range(nv + 1)], r, m)


_g = (1 + 5 ** .5) / 2
ICO = [Vector(v).normalized() for v in [(-1, _g, 0), (1, _g, 0), (-1, -_g, 0), (1, -_g, 0), (0, -1, _g), (0, 1, _g), (0, -1, -_g), (0, 1, -_g), (_g, 0, -1), (_g, 0, 1), (-_g, 0, -1), (-_g, 0, 1)]]


def football(x, y, z=.115, r=.115, c='#fbfbf5', c2='#2a2f4a'):
    ball(x, y, z, r, mat(c, .45))
    e = (random.random() * 6, random.random() * 6, random.random() * 6)
    from mathutils import Euler
    R = Euler(e).to_matrix()
    for v in ICO:
        d = R @ v
        o = cyl(0, 0, 0, r * .36, r * .06, mat(c2, .45), seg=5, smooth=False)
        o.location = Vector((x, y, z)) + d * r * .955
        o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()


def cone(x, y, s=1.0, c='#ff7a1f'):
    box(x, y, 0, .3 * s, .3 * s, .03, c, .01, random.uniform(-20, 20))
    cyl(x, y, .03, .11 * s, .34 * s, mat(c, .5), r2=.025 * s)
    cyl(x, y, .03 + .13 * s, .078 * s, .08 * s, mat('#ffffff', .5), r2=.058 * s)


def hill(ang, dist, w, h, c, z=-2.0, lump=.12, c2=None):
    a = math.radians(ang)
    o = ball(math.cos(a) * dist, math.sin(a) * dist, z, 1, mat(c, 1, noise=.2, noise_scale=5, color2=c2), lumpy=lump)
    o.scale = (w, w * .55, h)
    o.rotation_euler = (0, 0, a - math.pi / 2)


def mountain(ang, dist, w, h, c='#93a4bd'):
    a = math.radians(ang)
    n = 7
    pts = [(-w / 2, -3)]
    for i in range(1, n):
        k = i / n
        pts.append((-w / 2 + w * k, h * (1 - abs(2 * k - 1)) ** .85 * random.uniform(.82, 1.0) + .5))
    pts.append((w / 2, -3))
    prism(pts, 4, mat(c, 1, noise=.18, noise_scale=.08), (math.cos(a) * dist, math.sin(a) * dist, 0), (0, 0, ang - 90))


def longhouse(x, y, w, d, h, wall, roof, floors, cols, rot=0, shutters=None, band=None):
    """Haus mit First parallel zur Front (Traufseite nach vorn)."""
    a = math.radians(rot)

    def P(dx, dy):
        return x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a)
    wm = mat(wall, noise=.06, noise_scale=1.5)
    box(x, y, 0, w, d, h, wm, .03, rot)
    if band:
        px, py = P(0, -d / 2 - .02)
        box(px, py, 0, w + .06, .1, .7, band, .02, rot)
        for f in range(1, floors):
            box(px, py, f * h / floors - .1, w + .06, .1, .16, '#fff6e2', .02, rot)
    rh = d * .42
    rm = mat(roof, noise=.25, noise_scale=6, bump=.4)
    prism([(-d / 2 - .45, 0), (d / 2 + .45, 0), (0, rh)], w + .8, rm, (x, y, h), (0, 0, rot + 90), .06)
    px, py = P(0, -d / 2 - .45)
    box(px, py, h - .1, w + .8, .14, .16, '#fff6e2', .03, rot)
    fh = h / floors
    for f in range(floors):
        for c in range(cols):
            wx = (c - (cols - 1) / 2) * w / cols
            px, py = P(wx, -d / 2 - .03)
            window(px, py, f * fh + fh * .33, min(1.5, w / cols * .62), fh * .46, rot=rot, glass='#8fcdf0')
            if shutters:
                for s in (-1, 1):
                    qx, qy = P(wx + s * (min(1.5, w / cols * .62) / 2 + .27), -d / 2 - .06)
                    box(qx, qy, f * fh + fh * .31, .36, .07, fh * .5, shutters, .02, rot)
    return P


def wimpel(p0, p1, sag=.45, n=None, cols=('#ff5a4a', '#ffcf3f', '#2f8fe0', '#4fb848', '#ffffff', '#ff8a3a')):
    """Wimpelkette zwischen zwei Punkten."""
    a, b = Vector(p0), Vector(p1)
    n = n or max(4, int((b - a).length / .42))
    P = [a.lerp(b, i / n) - Vector((0, 0, sag * 4 * (i / n) * (1 - i / n))) for i in range(n + 1)]
    lines3d([P], .012, '#fff6e2')
    for j, c in enumerate(cols):
        V, F = [], []
        for i in range(j, n, len(cols)):
            q0, q1 = P[i].lerp(P[i + 1], .08), P[i].lerp(P[i + 1], .92)
            k = len(V)
            V += [q0, q1, (q0 + q1) / 2 - Vector((0, 0, .36))]
            F.append((k, k + 1, k + 2))
        if F:
            mesh(V, F, mat(c, .8, emit=.12), 'wimpel')


def pfosten(x, y, h, c='#fff6e2'):
    cyl(x, y, 0, .05, h, c, seg=16)
    ball(x, y, h + .04, .085, '#ff5a4a', sub=3)


def flasche(x, y, z, c):
    cyl(x, y, z, .04, .18, mat(c, .3), seg=14)
    cyl(x, y, z + .18, .018, .05, '#ffffff', seg=10)


# ---------- Boden ----------
terrain(420, 420, mat('#6fb944', .95, noise=.22, noise_scale=1.2), z=-.05, res=4)
g1, g2 = mat('#66b83b', .95, color2='#55a633', noise=.1, noise_scale=1.6), mat('#8ed14c', .95, color2='#7ac440', noise=.1, noise_scale=1.6)
for i in range(30):
    x0 = -20 + 2.2 * i
    mesh([(x0, -14, -.02), (x0 + 2.2, -14, -.02), (x0 + 2.2, 19, -.02), (x0, 19, -.02)], [(0, 1, 2, 3)], g1 if i % 2 else g2)
# Tartan: Oberkante z = 0
X0, X1 = -15.0, 31.0
box((X0 + X1) / 2, 4.4, -.06, X1 - X0, 9.3, .06, mat('#dd5638', .95, color2='#cf4a30', noise=.1, noise_scale=1.1), 0)
ws = mat('#fff7ea', .8)


def streifen(x0, y0, x1, y1, z=.004, m=ws):
    mesh([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m)


for i in range(9):
    streifen(X0, i * B - .03, X1, i * B + .03)
streifen(-.06, 0, .06, 8 * B, .006)                                             # Startlinie
for x in (24.0,):                                                             # Ziel: Schachbrett
    for i in range(44):
        for k in range(3):
            streifen(x + k * .2, i * .2, x + k * .2 + .2, i * .2 + .2, .008, ws if (i + k) % 2 else mat('#2a2f4a', .8))
for i in range(8):
    y = (i + .5) * B
    for x in (1.35, 22.6):
        o = text(str(i + 1), x, y, .008, .95, ws, rot=(0, 0, 0), extrude=.001)
for s in (-.22, 8 * B + .22):                                                   # helle Einfassung
    box((X0 + X1) / 2, s, -.05, X1 - X0, .08, .075, '#fff1dc', .015)
lawn(-9, -5.2, 9, -.3, 150, .055)
lawn(-9, 9.1, 9, 12.4, 100, .055)
flowers(-14, 9.6, 20, 12.2, 70, h=.07, cols=('#ffffff', '#fff3a0'))
flowers(-9, -5, 12, -.9, 60, h=.07, cols=('#ffffff', '#fff3a0'))

# ---------- Podest fuer den Start ----------
box(PX, PY, 0, .92, .92, PZ - .05, mat('#2f8fe0', .6), .03)
box(PX, PY, PZ - .05, 1.0, 1.0, .05, mat('#ffcf3f', .6), .018)
for a, dx, dy in ((0, 0, -.462), (90, .462, 0), (180, 0, .462)):
    text('START', PX + dx, PY + dy, .36, .3, '#ffffff', rot=(90, 0, a), extrude=.006)
box(PX - .64, PY, 0, .36, .7, .5, mat('#ff5a4a', .6), .025)                     # zwei Stufen
box(PX - .98, PY, 0, .36, .7, .25, mat('#ffcf3f', .6), .025)

# ---------- Norden: Wimpel, Zuschauerbaenke, Zelt, Schild ----------
YW = 13.4
wx = [-15, -10.2, -5.4, -.6, 4.2, 9.0, 13.8, 18.6]
for x in wx:
    pfosten(x, YW, 2.5)
for a, b in zip(wx, wx[1:]):
    wimpel((a, YW, 2.45), (b, YW, 2.45))
for x, c in ((-3.7, '#e0893f'), (-1.2, '#3f9fd6'), (1.3, '#e0893f'), (6.6, '#3f9fd6'), (9.4, '#e0893f'), (12, '#3f9fd6')):
    bench(x, 14.5, 0, c=c, w=2.1)
for x, z, c in ((-4.3, 0, '#e2453a'), (-.6, 0, '#7a55c7'), (6.0, 0, '#ff8fae'), (10.1, 0, '#32a07a')):   # Rucksaecke davor
    box(x, 14.0, 0, .36, .26, .42, mat(c, .8), .1, random.uniform(-15, 15))
    box(x, 13.86, .06, .24, .06, .17, '#ffcf3f', .025)
for x, c in ((-3.2, '#ffcf3f'), (1.7, '#ff5a4a'), (12.4, '#ffcf3f')):               # Jacke / Handtuch auf der Lehne
    box(x, 14.74, .62, .5, .13, .42, mat(c, .95), .04)
# grosses Schild
SX, SY = 4.0, 15.9
for s in (-1, 1):
    cyl(SX + s * 2.75, SY, 0, .08, 4.3, mat('#b5703a', wood=True))
    ball(SX + s * 2.75, SY, 4.34, .13, '#ffcf3f', sub=3)
box(SX, SY - .05, 2.75, 5.3, .1, 1.35, mat('#fff3d6', .7), .06)
box(SX, SY - .02, 2.67, 5.46, .1, 1.51, mat('#ff5a4a', .7), .08)
text('SPORTFEST', SX, SY - .12, 3.46, .98, '#2f6fd6', extrude=.02)
for i, c in enumerate(['#ff5a4a', '#ffcf3f', '#4fb848', '#2f8fe0', '#ff8a3a']):
    cyl(SX - 1.6 + i * .8, SY - .11, 0, .1, .03, c, rot=(90, 0, 0), seg=20).location.z = 2.95
# Zelt mit Kuchentisch
TX, TY = -9.6, 15.7
for dx in (-1.7, 1.7):
    for dy in (-1.4, 1.4):
        cyl(TX + dx, TY + dy, 0, .045, 2.25, '#ffffff', seg=14)
for k in range(8):                                                             # Dach in Streifen, vier Seiten je zwei Farben
    c = [(-1.9, -1.6), (0, -1.6), (1.9, -1.6), (1.9, 0), (1.9, 1.6), (0, 1.6), (-1.9, 1.6), (-1.9, 0), (-1.9, -1.6)]
    m = mat('#ff5a4a' if k % 2 else '#fff6e2', .8)
    p, q = c[k], c[k + 1]
    mesh([(TX + p[0], TY + p[1], 2.25), (TX + q[0], TY + q[1], 2.25), (TX, TY, 3.45)], [(0, 1, 2)], m)
    mesh([(TX + p[0], TY + p[1], 1.95), (TX + q[0], TY + q[1], 1.95), (TX + q[0], TY + q[1], 2.25), (TX + p[0], TY + p[1], 2.25)], [(0, 1, 2, 3)], m)
ball(TX, TY, 3.5, .1, '#ffcf3f', sub=3)
box(TX, TY - .5, 0, 3.0, .8, .78, mat('#7ed0e8', .9), .03)
box(TX, TY - .5, .78, 3.1, .9, .04, '#fff6e2', .015)
text('KUCHEN', TX - .25, TY - .92, .42, .42, '#ffffff')
for dx, c, c2 in ((-1.1, '#8a4b2d', '#ff8fae'), (-.45, '#ffd98a', '#e2453a'), (1.1, '#8a4b2d', '#fff6e2')):
    cyl(TX + dx, TY - .5, .82, .25, .02, '#ffffff', seg=24)
    cyl(TX + dx, TY - .5, .84, .2, .13, c, seg=24, bevel=.02)
    cyl(TX + dx, TY - .5, .95, .205, .05, c2, seg=24, bevel=.02)
    ball(TX + dx, TY - .5, 1.03, .04, '#e2453a', sub=2)
for i, c in enumerate(['#7fd0ff', '#ffcf3f', '#ff8fae', '#8ed14c']):
    flasche(TX + .1 + i * .15, TY - .45, .82, c)
# Anzeigetafel links
AX, AY = -14.0, 10.6
for s in (-1, 1):
    a = math.radians(50)
    cyl(AX + s * .9 * math.cos(a), AY + s * .9 * math.sin(a), 0, .06, 2.7, '#8b93a8', seg=14)
box(AX, AY, 1.25, 2.5, .14, 1.4, mat('#2f5f55', .8), .05, 50)
for r, s in enumerate(['100 METER', '8 BAHNEN', '1 SIEGER']):
    text(s, AX + .085 * math.sin(math.radians(50)), AY - .085 * math.cos(math.radians(50)), 2.35 - r * .42, .34, ['#ffcf3f', '#ffffff', '#ffffff'][r], rot=(90, 0, 50), extrude=.003)
# Siegertreppchen
for dx, h, s, c in ((0, .6, '1', '#ffcf3f'), (-.85, .42, '2', '#cfd6e4'), (.85, .28, '3', '#e0893f')):
    box(16.6 + dx, 14.6, 0, .84, .8, h, mat(c, .6), .03)
    text(s, 16.6 + dx, 14.19, h * .5, h * .75, '#ffffff', extrude=.008)
# Kleinkram am Rand
for x, y, c in ((-6.2, 9.5, '#ff7a1f'), (-3.1, 9.5, '#ffcf1f'), (0, 9.5, '#ff7a1f'), (3.1, 9.5, '#ffcf1f'), (6.2, 9.5, '#ff7a1f'), (9.3, 9.5, '#ffcf1f'), (-2.6, -.62, '#ff7a1f'), (6.2, -.62, '#ffcf1f'), (-6.2, -.62, '#ffcf1f')):
    cone(x, y, 1, c)
for x, y, c in ((-6.4, 13.0, '#ff5a4a'), (-6.0, 13.25, '#ffcf3f'), (3.0, 13.1, '#2f8fe0')):                         # Reifen
    tube([(x + math.cos(i / 24 * 6.283) * .42, y + math.sin(i / 24 * 6.283) * .42, .03) for i in range(24)], .022, c, cyclic=True)
football(-7.3, 12.9); football(5.3, 13.0, c='#ffd23e')
box(3.95, 14.4, 0, .62, .42, .36, mat('#2f8fe0', .5), .04); box(3.95, 14.4, .36, .66, .46, .07, '#ffffff', .03)       # Kuehlbox
for i, c in enumerate(['#ff8fae', '#8ed14c', '#ffcf3f']):
    flasche(3.8 + i * .15, 14.4, .43, c)

# ---------- Hecke, Baeume, Schule (Norden) ----------
NAH, FERN = made(hedge, -17, 19, 24, 19, 1.35, .9, '#3f8a33'), []
for x, y, h in [(-16.5, 22, 5.6), (-12.8, 24.5, 5.2), (4.4, 25, 5.4), (8.8, 23, 5.8), (13, 25, 5.4), (17.5, 22.5, 6.0), (22, 24, 5.4)]:
    FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=1.55)
QX, QY = -5.0, 36
longhouse(QX, QY, 22, 8, 7.2, '#ffd58a', '#cf5638', 2, 8, 0, None, '#c9764a')
box(QX, QY - 4.4, 0, 4.6, 1.2, 8.6, mat('#f2a65a', noise=.06), .04)
prism([(-2.7, 0), (2.7, 0), (0, 2.1)], 2.2, mat('#cf5638', noise=.25, noise_scale=6), (QX, QY - 4.2, 8.6))
box(QX, QY - 5.05, 4.0, 4.0, .12, .95, '#2f6fd6', .04)
text('SCHULE', QX, QY - 5.14, 4.46, .85, '#ffffff')
cyl(QX, QY - 5.0, 6.3, .95, .16, '#ffffff', rot=(90, 0, 0)).location.z = 6.9
cyl(QX, QY - 5.08, 6.3, .8, .1, mat('#fff3cf'), rot=(90, 0, 0)).location.z = 6.9
box(QX, QY - 5.17, 6.88, .09, .04, .62, '#2a2f4a', 0)
box(QX + .2, QY - 5.17, 6.86, .46, .04, .09, '#2a2f4a', 0)
wimpel((QX - 10.5, QY - 4.5, 6.6), (QX - 2.4, QY - 5.1, 7.6), .8, 24)
wimpel((QX + 2.4, QY - 5.1, 7.6), (QX + 10.5, QY - 4.5, 6.6), .8, 24)

# ---------- Westen: Hecke, Turnhalle, Haeuser ----------
NAH += made(hedge, -18.5, -13, -18.5, 18.5, 1.35, .9, '#3f8a33')
for i, y in enumerate([-9.6, -4.8, 0, 4.8, 9.6]):
    pfosten(-16.6, y, 2.5)
for a, b in zip([-9.6, -4.8, 0, 4.8], [-4.8, 0, 4.8, 9.6]):
    wimpel((-16.6, a, 2.45), (-16.6, b, 2.45))
wimpel((-16.6, 9.6, 2.45), (-15, YW, 2.45))
box(-28, 6, 0, 9, 15, 4.6, mat('#7fbfd4', noise=.06), .06)                          # Turnhalle
box(-28, 6, 4.6, 9.6, 15.6, .4, '#e9f1f2', .08)
for i in range(5):
    box(-23.45, .4 + i * 2.8, 2.4, .1, 2.2, 1.4, mat('#d9f0ff', .15, emit=.2), .03)
text('TURNHALLE', -23.42, 6, 4.15, .7, '#ffffff', rot=(90, 0, 90))
for x, y, h in [(-21.6, -3.5, 5.2), (-22, 16.5, 5.8), (-22.5, -9, 5.6)]:
    FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=1.5)
longhouse(-34, 24, 9, 7, 5.4, '#f7b59a', '#a9483a', 2, 3, 60, '#ffffff')
longhouse(-34, -13, 9, 7, 5.4, '#ffd98a', '#d1573a', 2, 3, 90, '#3f8f88')

# ---------- Osten: Zielbogen, Hecke, Haeuser ----------
for y in (-.7, 9.5):
    box(24.3, y, 0, .5, .5, 3.7, mat('#ff5a4a', .6), .06)
    for z in (.5, 1.5, 2.5):
        box(24.3, y, z, .52, .52, .45, '#fff6e2', .06)
box(24.3, 4.4, 3.2, .4, 10.8, 1.25, mat('#2f8fe0', .6), .08)
text('ZIEL', 24.08, 4.4, 3.82, 1.05, '#ffffff', rot=(90, 0, -90), extrude=.02)
for y in (1.5, 7.3):
    for i in range(4):
        for k in range(3):
            box(24.09, y - .45 + i * .3, 3.38 + k * .3, .02, .3, .3, '#ffffff' if (i + k) % 2 else '#2a2f4a', 0)
NAH += made(hedge, 33, -14, 33, 19, 1.4, .9, '#3f8a33')
for x, y, h in [(36.5, -8, 5.6), (37, -1.5, 5.0), (36.5, 11, 5.6), (37.5, 17, 6.0), (30, 23, 5.6)]:
    FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=1.55)
longhouse(46, 5, 10, 7, 5.6, '#ffd98a', '#d1573a', 2, 3, -90, '#3f8f88')
longhouse(46, -10, 10, 7, 5.6, '#f7b59a', '#a9483a', 2, 3, -90, '#ffffff')
longhouse(45, 21, 10, 7, 5.6, '#bfe0d4', '#d1573a', 2, 3, -90, '#c65a3a')
# Suedosten (nur fuer den Blick zum Ziel)
NAH += made(hedge, 10, -14.5, 33, -14.5, 1.35, .9, '#4d9a3a')
for x, y, h in [(14, -18, 5.6), (20.5, -17.5, 5.2), (27, -18, 5.8), (33, -17, 5.4)]:
    FERN += made(tree, x, y, h, '#55a83a', s=1.5)
leafify(NAH, .13, 1.5)
leafify(FERN, .22, 1.5)

# ---------- Huegel und Wolken ----------
for ang, w, h in [(-34, 56, 16), (-12, 60, 17), (12, 56, 14), (38, 60, 18), (62, 56, 16), (86, 60, 19), (110, 60, 16), (134, 58, 18), (158, 60, 16), (182, 58, 18), (204, 56, 15)]:
    hill(ang, 130, w, h, random.choice(['#86c069', '#7ab765', '#92c871']), lump=.2)
for ang, w, h in [(-20, 58, 25), (6, 60, 28), (34, 58, 24), (62, 60, 27), (90, 58, 25), (118, 62, 29), (146, 60, 26), (174, 60, 28), (200, 58, 24)]:
    hill(ang, 195, w * 1.2, h * 1.15, random.choice(['#8fb9b0', '#86b0b4', '#9cc0b4']), lump=.35)
for ang, z, s in [(150, 58, 5.5), (128, 68, 6), (106, 56, 5.5), (84, 66, 6), (66, 54, 5), (172, 66, 5.5), (14, 62, 6), (-8, 56, 5), (-24, 66, 5.5), (38, 64, 5)]:
    a = math.radians(ang)
    for i in range(7):
        k = i - 3
        ball(math.cos(a) * 170 + k * math.sin(a) * s * .8, math.sin(a) * 170 - k * math.cos(a) * s * .8, z + random.uniform(0, .3) * s,
             s * (1.05 - abs(k) * .17) * random.uniform(.85, 1.1), mat('#ffffff', 1, emit=.5), lumpy=.1, sub=4)

light_day(sun=(48, 0, -36), power=3.4, sky='#5db4f5', sky2='#cfeaff', ambient=.75, soft=1.5)

ANKER_TAG = {'du': (PX, PY, PZ), 'mitte': (0, 4.4, 0), 'vorne': (1.5, -1.6, 0), 'bank': (.1, 14.1, 0), 'zelt': (TX, 13.6, 0), 'schild': (SX, 14.9, 0), 'ziel': (24, 4.4, 0)}
for i in range(8):
    ANKER_TAG['l%d' % (i + 1)] = (-.55, (i + .5) * B, 0)
camera((5.4, -5.2, 2.0), (-.9, 4.6, 1.1), 28)
render('e2b_sportplatz', 'tag', ANKER_TAG, exposure=-.1)
