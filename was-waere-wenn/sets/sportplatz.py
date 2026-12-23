"""Sportplatz der Schule. a = Totale von der Seitenlinie (Tor rechts), b = Blick aufs Tor (Ball fliegt auf Du), c = Trainerbank."""
from bl import *

reset(11)
GX = 4.6                      # Torlinie
GY0, GY1, GH = 3.0, 8.0, 2.05  # Pfosten
CX = -26.0                    # Mitte der Trainerzone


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


# ---------- Boden ----------
terrain(420, 420, mat('#6fb944', .95, noise=.22, noise_scale=1.2), z=-.03, res=4)
# Maehstreifen
g1, g2 = mat('#62b338', .95, color2='#4fa030', noise=.1, noise_scale=1.6), mat('#8ed14c', .95, color2='#78c23f', noise=.1, noise_scale=1.6)
for i in range(22):
    x0 = GX + .0 - 2.2 * i
    mesh([(x0 - 2.2, -9, 0), (x0, -9, 0), (x0, 17, 0), (x0 - 2.2, 17, 0)], [(0, 1, 2, 3)], g1 if i % 2 else g2)
line(GX, -9, GX, 17)
line(-44, 17, GX, 17)
line(1.4, .8, 1.4, 10.2); line(1.4, .8, GX, .8); line(1.4, 10.2, GX, 10.2)
line(-4.6, -3.2, -4.6, 14); line(-4.6, 14, GX, 14)
cyl(-1.9, 5.5, .0, .13, .013, '#f7f8ee')
# Laufbahn hinter dem Feld
box(-20, 20.4, -.03, 70, 5.2, .05, mat('#d9583a', .9, noise=.1, noise_scale=4), 0)
for i in range(5):
    box(-20, 18 + i * 1.2, .02, 70, .07, .006, '#fff3e6', 0)
lawn(-6.5, -4.2, 6.5, 1.0, 330, .045)
lawn(-6.5, 1.0, 6.5, 7.5, 170)
lawn(-3, 7.5, 9, 13, 60)

# ---------- Tor ----------
wh = mat('#ffffff', .35)
for y in (GY0, GY1):
    cyl(GX, y, 0, .06, GH, wh)
    tube([(GX, y, GH), (GX + .55, y, GH - .03), (GX + 1.55, y, .05), (GX, y, .05)], .025, mat('#dfe5f0', .4))
tube([(GX, GY0 - .06, GH), (GX, GY1 + .06, GH)], .06, wh)
tube([(GX + 1.55, GY0, .05), (GX + 1.55, GY1, .05)], .025, mat('#dfe5f0', .4))


for y in (GY0, GY1):
    ball(GX, y, GH, .064, wh)


def back(u, v):
    k = v
    if k < .25:
        x, z = GX + .55 * k / .25, GH - .03 * k / .25
    else:
        q = (k - .25) / .75
        x, z = GX + .55 + 1.0 * q, (GH - .03) * (1 - q) + .03
    sag = .13 * math.sin(math.pi * u) * math.sin(math.pi * v)
    return x + sag, GY0 + (GY1 - GY0) * u, z - sag * .4


netgrid(back, 34, 20)
for yy in (GY0, GY1):
    def side(u, v, yy=yy):
        z = v * GH
        xm = 1.55 - 1.0 * min(1, z / (GH - .03))
        return GX + u * xm, yy, z
    netgrid(side, 9, 14)
football(GX + .8, 6.9)

# ---------- Hinter dem Tor (Osten): Ballfangzaun, Hecke, Baeume, Haeuser ----------
NAH, FERN = made(hedge, 10.5, -4, 10.5, 16, 1.25, .8, '#3f8a33'), []
for y in range(-4, 17, 4):
    cyl(9.6, y, 0, .045, 3.2, '#3c7f5c')
netgrid(lambda u, v: (9.6, -4 + 20 * u, .1 + 3.05 * v), 100, 16, .005, '#4f9a72')
for y in (-4 + .0,):
    tube([(9.6, -4, 3.2), (9.6, 16, 3.2)], .03, '#3c7f5c')
for i, (x, y, h) in enumerate([(14.5, -3.5, 5.4), (15.5, 1.2, 4.6), (14.2, 9.6, 5.6), (17, 13.5, 6.4), (15, 18, 5.5), (19, 4.5, 5.2)]):
    FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=1.45)
longhouse(27, 8.5, 9, 7, 5.4, '#ffd98a', '#d1573a', 2, 3, -90, '#3f8f88')
longhouse(28, -5, 9, 7, 5.4, '#f7b59a', '#a9483a', 2, 3, -90, '#ffffff')
longhouse(30, 21, 9, 7, 5.6, '#bfe0d4', '#d1573a', 2, 3, -90, '#c65a3a')

# ---------- Hinter der Bahn (Norden): Banden, Hecke, Baeume, Schule ----------
bands = [('BÄCKEREI KRÜMEL', '#ffcf3f', '#7a2f16'), ('TSV BERGHEIM', '#2f6fd6', '#ffffff'), ('EIS & SCHNEE', '#ff8fae', '#ffffff'), ('RADHAUS', '#32a07a', '#fff2b8'), ('BUCH-ECKE', '#7a55c7', '#ffffff'),
         ('OPTIK BLICK', '#ff8a3a', '#ffffff')]
for i in range(16):
    s, c, c2 = bands[i % 6]
    x = 12 - i * 3.5
    box(x, 24, .12, 3.36, .1, .92, c, .03)
    text(s, x, 23.94, .58, .44 if len(s) < 13 else .38, c2, extrude=.003)
    for d in (-1.3, 1.3):
        box(x + d, 24.1, 0, .08, .08, .3, '#555c74', 0)
FERN += made(hedge, -44, 26.4, 14, 26.4, 1.7, 1.0, '#3f8a33')
for x, y, h in [(-37, 29, 6), (-31.5, 30, 5.2), (-22.5, 29.5, 5.6), (-19, 31, 6.4), (5.6, 29.5, 6.2), (9.5, 31, 5.4), (13, 28, 6.2), (1.9, 31.5, 4.6)]:
    FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#458f33']), s=1.6)
P = longhouse(-9, 42, 21, 8, 7.2, '#ffd58a', '#cf5638', 2, 8, 0, None, '#c9764a')
box(-9, 37.6, 0, 4.6, 1.2, 8.6, mat('#f2a65a', noise=.06), .04)
prism([(-2.7, 0), (2.7, 0), (0, 2.1)], 2.2, mat('#cf5638', noise=.25, noise_scale=6), (-9, 37.8, 8.6))
box(-9, 36.95, 4.0, 4.0, .12, .95, '#2f6fd6', .04)
text('SCHULE', -9, 36.86, 4.46, .85, '#ffffff')
cyl(-9, 37, 6.3, .95, .16, '#ffffff', rot=(90, 0, 0)).location.z = 6.9
cyl(-9, 36.92, 6.3, .8, .1, mat('#fff3cf'), rot=(90, 0, 0)).location.z = 6.9
box(-9, 36.83, 6.88, .09, .04, .62, '#2a2f4a', .0)
o = box(-8.8, 36.83, 6.86, .46, .04, .09, '#2a2f4a', 0)
box(-9.7, 36.95, 0, 1.3, .1, 2.6, mat('#3f8f88'), .03); box(-8.3, 36.95, 0, 1.3, .1, 2.6, mat('#3f8f88'), .03)
# Turnhalle rechts daneben
box(8, 43, 0, 9, 8, 4.4, mat('#8fc7d8', noise=.06), .06)
box(8, 43, 4.4, 9.5, 8.5, .4, '#e9f1f2', .08)
for i in range(4):
    box(4.9 + i * 2.05, 38.95, 2.3, 1.7, .1, 1.4, mat('#d9f0ff', .15, emit=.2), .03)
# Flutlicht und Fahnen
for x in (-16.2, 3.6):
    cyl(x, 24.8, 0, .13, 10, '#8b93a8', r2=.08)
    box(x, 24.7, 10, 2.0, .3, .9, '#59617a', .05)
    for i in range(3):
        cyl(x - .62 + i * .62, 24.5, 10.2, .23, .12, mat('#fff6d0', emit=.8), rot=(90, 0, 0))
for i, c in enumerate(['#ff5a4a', '#ffcf3f', '#2f6fd6']):
    x = -6.6 + i * 1.5
    cyl(x, 24.6, 0, .05, 5.4, '#f4f4f4')
    prism([(0, 0), (1.05, .06), (1.0, .7), (0, .8)], .04, c, (x + .05, 24.6, 4.5))

# ---------- Huegel, Berge, Wolken ----------
for ang, w, h in [(-30, 50, 15), (-8, 60, 17), (16, 52, 14), (42, 60, 19), (66, 56, 16), (88, 60, 20), (112, 60, 16), (136, 56, 18), (160, 60, 16)]:
    hill(ang, 125, w, h, random.choice(['#86c069', '#7ab765', '#92c871']), lump=.2)
for ang, w, h in [(-20, 54, 24), (4, 60, 28), (28, 56, 23), (55, 60, 27), (77, 54, 24), (100, 64, 29), (124, 60, 25), (148, 60, 28)]:
    hill(ang, 190, w * 1.2, h * 1.15, random.choice(['#8fb9b0', '#86b0b4', '#9cc0b4']), lump=.35)
for ang, dist, z, s in [(108, 170, 56, 5.5), (93, 170, 63, 5), (71, 170, 52, 6), (121, 170, 70, 5), (-9, 170, 66, 6), (12, 170, 74, 6), (20, 170, 54, 4), (84, 170, 50, 3.4)]:
    a = math.radians(ang)
    for i in range(7):
        k = i - 3
        ball(math.cos(a) * dist + k * math.sin(a) * s * .8, math.sin(a) * dist - k * math.cos(a) * s * .8, z + random.uniform(0, .3) * s,
             s * (1.05 - abs(k) * .17) * random.uniform(.85, 1.1), mat('#ffffff', 1, emit=.5), lumpy=.1, sub=4)

# ---------- Trainerzone ----------
line(CX - 9, 1.55, CX + 9, 1.55)
lawn(CX - 5.5, -3.2, CX + 5.5, 5, 260)
# Unterstand mit Bank
BX, BY = CX - 1.45, 3.0
sh = mat('#2f6fd6', .5)
box(BX, BY + .62, .12, 3.5, .08, 1.95, mat('#3f86ea', .4), .03)
for s in (-1, 1):
    prism([(-.55, .1), (.62, .1), (.62, 2.1), (-.35, 2.1)], .07, sh, (BX + s * 1.75, BY, 0), (0, 0, 90), .015)
o = box(BX, BY + .1, 2.06, 3.75, 1.35, .1, sh, .04)
box(BX, BY - .56, 1.98, 3.75, .06, .24, '#ffffff', .02)
text('HEIM', BX, BY - .615, 2.1, .23, '#2f6fd6')
box(BX, BY + .05, 0, 3.4, 1.3, .06, mat('#c9b28c', noise=.1), .02)
box(BX, BY + .575, 1.42, 3.44, .02, .1, '#ffffff', 0); box(BX, BY + .575, 1.3, 3.44, .02, .05, '#ffcf3f', 0)
prism([(-.3, .1), (0, -.18), (.3, .1), (.3, .5), (-.3, .5)], .03, '#ffffff', (BX, BY + .57, 1.32), bevel=.01)
prism([(-.25, .12), (0, -.12), (.25, .12), (.25, .45), (-.25, .45)], .035, '#e2453a', (BX, BY + .56, 1.32), bevel=.01)
football(BX, BY + .56, 1.54, .13)
bench(BX, BY + .16, c='#e0893f', w=3.0)
box(BX - 1.05, BY + .1, .5, .42, .3, .3, mat('#e2453a', .8), .09)            # Sporttasche
tube([(BX - 1.2, BY + .1, .78), (BX - 1.12, BY + .1, .92), (BX - .98, BY + .1, .92), (BX - .9, BY + .1, .78)], .014, '#7d1f22')
for i, c in enumerate(['#7fd0ff', '#ffcf3f', '#ff8fae']):
    cyl(BX + .55 + i * .17, BY + .05, .5, .042, .19, mat(c, .3), bevel=.01)
    cyl(BX + .55 + i * .17, BY + .05, .69, .02, .05, '#ffffff')
o = box(BX + 1.2, BY + .12, .5, .34, .3, .06, mat('#fff3cf'), .02, 10)
# Taktiktafel
TX, TY = CX + 1.35, 3.35
for s in (-1, 1):
    tube([(TX + s * .5, TY, 1.75), (TX + s * .62, TY - .12, 0)], .022, '#8a5a33')
tube([(TX, TY + .05, 1.7), (TX, TY + .6, 0)], .022, '#8a5a33')
box(TX, TY - .05, .85, 1.35, .05, .92, mat('#b5703a', wood=True), .02)
box(TX, TY - .085, .91, 1.23, .02, .8, mat('#3f9a55', noise=.06), 0)
for a in [(-.57, .37), (.57, .37)]:
    pass
box(TX, TY - .1, .91, .015, .006, .8, '#ffffff', 0)
lines3d([[(TX + math.cos(i / 24 * 6.284) * .16, TY - .102, 1.31 + math.sin(i / 24 * 6.284) * .16) for i in range(25)],
         [(TX - .6, TY - .102, 1.08), (TX - .4, TY - .102, 1.08), (TX - .4, TY - .102, 1.54), (TX - .6, TY - .102, 1.54)],
         [(TX + .6, TY - .102, 1.08), (TX + .4, TY - .102, 1.08), (TX + .4, TY - .102, 1.54), (TX + .6, TY - .102, 1.54)]], .007, '#ffffff')
for dx, z, c in [(-.3, 1.5, '#ff5a4a'), (-.2, 1.18, '#ff5a4a'), (-.5, 1.3, '#ff5a4a'), (.12, 1.5, '#ffd23e'), (.3, 1.2, '#ffd23e'), (.5, 1.34, '#ffd23e')]:
    cyl(TX + dx, TY - .105, z, .035, .02, c, rot=(90, 0, 0))
lines3d([[(TX - .16, TY - .103, 1.2), (TX - .02, TY - .103, 1.12), (TX + .2, TY - .103, 1.4), (TX + .27, TY - .103, 1.42)]], .01, '#fff2a0')
# Baelle im Netz
NX, NY = CX + 2.95, 3.1
cols = [('#fbfbf5', '#2a2f4a'), ('#ffd23e', '#2a2f4a'), ('#fbfbf5', '#2f6fd6'), ('#ff8a3a', '#fff'), ('#fbfbf5', '#d9382f'), ('#5fc7b8', '#ffffff')]
pos = [(-.24, 0, .115), (0, .05, .115), (.24, 0, .115), (-.12, -.19, .115), (.13, -.19, .115), (0, .27, .115), (-.12, -.05, .31), (.13, -.03, .31), (0, .14, .32), (.0, .0, .5)]
for i, (dx, dy, z) in enumerate(pos):
    c, c2 = cols[i % 6]
    football(NX + dx, NY + dy, z, .118, c, '#ffffff' if c2 == '#fff' else c2)


def sack(u, v):
    a = u * 2 * math.pi
    r = [.42, .45, .41, .35, .27, .18, .07, .05, .1]
    k = v * (len(r) - 1)
    i = min(int(k), len(r) - 2)
    rr = r[i] + (r[i + 1] - r[i]) * (k - i)
    return NX + math.cos(a) * rr, NY + .0 + math.sin(a) * rr * .95, .015 + v * .92


netgrid(sack, 22, 16, .0065, '#2f6fd6')
football(CX + 1.95, 2.2)
football(CX + .75, 2.4, c='#ffd23e')
# Huetchen-Slalom und Huerden, Fahne
for i in range(4):
    cone(CX + 2.35 + i * .3, .75 + i * .38, 1, '#ff7a1f' if i % 2 == 0 else '#ffcf1f')
for i in range(3):
    cone(CX - 2.95 - i * .2, .7 + i * .45, 1, '#ff7a1f' if i % 2 == 0 else '#ffcf1f')
for i in range(4):
    cyl(CX - .1, 1.9, .03 + i * .035, .12 - i * .012, .03, ['#ff5a4a', '#ffcf3f', '#5fc7b8', '#2f6fd6'][i], r2=.06)
cyl(CX + 4.15, 1.55, 0, .025, 1.6, '#ffffff')
prism([(0, 0), (.42, .16), (0, .34)], .02, '#ff5a4a', (CX + 4.17, 1.55, 1.24))
# Hecke, Zaun und Baeume dahinter
NAH += made(hedge, CX - 8, 5.6, CX + 8, 5.6, 1.35, .8, '#3f8a33')
flowers(CX - 6, 4.7, CX + 6, 5.0, 70)
for x, y, h, s in [(-6.2, 8.2, 5, 1.35), (-2.7, 9.5, 5.4, 1.5), (5.3, 8.8, 5.2, 1.4), (8.4, 10, 5.6, 1.5)]:
    NAH += made(tree, CX + x, y, h, random.choice(['#4f9e35', '#458f33']), s=s)
leafify(NAH, .1, 1.9)
leafify(FERN, .2, 1.8)
# Schatten eines Baumes neben der Kamera (nur fuer a), Kleinkram am Rand
SCH = made(tree, -7.6, -6.4, 6.2, '#4f9e35', s=1.7)
leafify(SCH, .2)
cone(-4.6, -.6); cone(-4.6, 1.6, c='#ffcf1f'); cone(-4.6, 4.6); cone(-4.6, 8.5, c='#ffcf1f')
football(2.9, 1.9)
football(-1.9, 5.5)
for x0, y0, x1, y1, n in [(-6, 9, 4, 16, 60), (6.4, -2, 9.2, 12, 160)]:
    flowers(x0, y0, x1, y1, n, h=.07, cols=('#ffffff', '#fff3a0'))
bench(-6.5, 7.6, 62, c='#e0893f', w=1.9)
box(-6.45, 7.0, .5, .3, .42, .3, mat('#e2453a', .8), .09, 62)
box(-5.75, 6.6, 0, .34, .5, .32, mat('#2f6fd6', .8), .1, 30)
box(-5.84, 6.44, .06, .24, .08, .17, mat('#ffcf3f', .8), .03, 30)
tube([(-5.86, 6.5, .3), (-5.8, 6.52, .44), (-5.7, 6.64, .44), (-5.64, 6.7, .3)], .018, '#1f4c9c')
tube([(-6.55, 6.86, .76), (-6.5, 6.92, .92), (-6.42, 7.08, .92), (-6.36, 7.14, .76)], .018, '#7d1f22')
football(-5.2, 7.2, c='#ffd23e'); football(-5.45, 7.75); football(-5.0, 7.7, c='#ff8a3a', c2='#ffffff')
# Banden am Fangzaun
for i in range(5):
    s, c, c2 = bands[(i * 2 + 1) % 6]
    box(9.3, -1.6 + i * 3.6, .1, 3.45, .09, .8, c, .03, 90)
    text(s, 9.24, -1.6 + i * 3.6, .5, .42 if len(s) < 13 else .34, c2, rot=(90, 0, -90), extrude=.003)

light_day(sun=(50, 0, -38), power=3.5, sky='#5db4f5', sky2='#cfeaff', ambient=.7, soft=1.5)

E_ = -.12
camera((0, -6, 1.5), (0.15, 2, 1.52), 28)
render('sportplatz', 'a', {
    'mitte': (0, 1.0, 0), 'links': (-2.6, 1.4, 0), 'rechts': (2.2, 1.5, 0), 'tor': (4.0, 5.6, 0), 'trainer': (-3.6, 3.4, 0),
    'weitweg': (-5.6, 12.5, 0), 'torwart': (3.7, 4.6, 0), 'vorne': (.4, -.6, 0)}, exposure=E_)
camera((-3.3, 4.75, 1.25), (4.6, 5.75, 1.38), 30)
render('sportplatz', 'b', {'du': (-.1, 5.1, 0), 'links': (.9, 7.0, 0), 'rechts': (.9, 3.8, 0), 'tor': (4.2, 5.5, 0), 'ball': (-1.4, 5.0, 0)}, exposure=E_)
camera((CX, -4.9, 1.35), (CX, 2, 1.27), 30)
render('sportplatz', 'c', {'trainer': (CX - .3, .5, 0), 'du': (CX + 1.45, .35, 0), 'links': (CX - 2.1, .7, 0), 'bank': (BX, BY - .1, 0), 'vorne': (CX + .4, -.6, 0)}, exposure=E_)
