"""Folge 2, Teil B: Schultor am Lindenweg (Kapitel startschuss).
tag = vor dem Schultor am Morgen: Gehweg z = 0, frei x -5..5, y -2..3, Tor bei y = 4, Schulhof und Schule dahinter, Fahrbahn (z -0,14) ab y < -2,4.
weg = Gehweg mit Hecken und Haeusern fuer die Handwagenfahrt: Laufspur y = 0, x -7..7 frei, Fahrbahn ab y < -1,5.
Helfer aus strasse.py und sportplatz.py."""
from bl import *

WILL = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None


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


def lowwall(x0, x1, y, h=.42):
    x = x0
    while x < x1 - .05:
        w = min(random.uniform(.38, .62), x1 - x)
        for k in range(2):
            box(x + w / 2, y, k * h / 2, w - .012, .26, h / 2 - .01, mat(tint('#c9a988', random.choice([.9, 1, 1.08])), .9, noise=.12, noise_scale=8), .03)
        x += w
    box((x0 + x1) / 2, y, h, x1 - x0 + .04, .34, .07, '#e9d6b8', .02)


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


def fenster(x, y, z, w=1.1, h=1.3, frame='#ffffff', glass='#bfe6ff', rot=0, lit=False, cross=True, sill=True):
    """Wie bl.window, aber ohne deckungsgleiche Flaechen (keine schwarzen Punkte an den Rahmenecken)."""
    fm = mat('#fffaf0', .5)
    box(x, y, z, w, .05, h, mat(glass, .12, emit=.22), 0)
    prism([(-.05, 0), (.12, 0), (.42, h * .9), (.25, h * .9)], .004, mat('#d6f0ff', .2, emit=.4), (x - w * .3, y - .028, z + .05))
    for dx in (-w / 2, w / 2):
        box(x + dx, y - .03, z - .03, .09, .12, h + .06, fm, .015)
    for zz in (z - .06, z + h - .03):
        box(x, y - .034, zz, w + .1, .135, .09, fm, .015)
    box(x, y - .03, z, .05, .08, h, fm, .01)
    box(x, y - .034, z + h * .55, w, .09, .05, fm, .01)
    box(x, y - .1, z - .12, w + .24, .24, .07, fm, .015)


def blueten(P, r=.045, cols=('#ff6f91', '#ffd23e', '#ffffff'), laub=5, h=.1, breit=.09):
    """Viele kleine Blumen als EIN Netz: P = [(x, y, z), ...] Koepfe. laub = Blaetter je Kopf."""
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1)
    v0 = [v.co.copy() for v in bm.verts]; f0 = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    T = [mat(c, .7) for c in cols] + [mat(c, .8) for c in ('#4fa03a', '#6fbf45', '#3d8733')]
    G = [([], []) for _ in T]

    def ku(j, x, y, z, sx, sy, sz):
        V, F = G[j]; b = len(V)
        V += [(x + v.x * sx, y + v.y * sy, z + v.z * sz) for v in v0]; F += [[b + i for i in f] for f in f0]
    for x, y, z in P:
        j = random.randrange(len(cols)); q = r * random.uniform(.8, 1.25)
        for a in range(5):
            w = a * 1.257
            ku(j, x + math.cos(w) * q * .75, y - .01, z + math.sin(w) * q * .75, q * .62, q * .4, q * .62)
        ku((j + 1) % len(cols), x, y - q * .4, z, q * .4, q * .3, q * .4)
        for _ in range(laub):
            s = random.uniform(.03, .055)
            ku(len(cols) + random.randrange(3), x + random.uniform(-breit, breit), y + random.uniform(-.05, .08), z - random.uniform(.02, h), s, s * .8, s * .5)
    for (V, F), m in zip(G, T):
        if V:
            for p in mesh(V, F, m, 'blueten').data.polygons:
                p.use_smooth = True


def kasten(x, y, z, w, cols=('#f0405a', '#ff7fa0', '#ffffff')):
    box(x, y, z, w, .22, .2, mat('#b5653a', wood=True), .03)
    blueten([(x + random.uniform(-w * .46, w * .46), y + random.uniform(-.1, .04), z + random.uniform(.24, .4)) for _ in range(int(w * 14))], .045, cols, h=.18)


def beet(x0, x1, y0, y1, n, z=(.2, .5), cols=('#ff6f91', '#ffd23e', '#ffffff', '#b06fe0')):
    blueten([(random.uniform(x0, x1), random.uniform(y0, y1), random.uniform(*z)) for _ in range(n)], .05, cols, laub=7, h=z[1] * .8)


def ziegel(x, y, z, w, d, h, c='#c4583a', fuge='#e9cfae', lw=.27, lh=.105):
    """Backsteinkoerper: Fugenkern plus einzelne Steine auf allen vier Seiten (ein Netz je Farbton)."""
    box(x, y, z, w - .02, d - .02, h, mat(fuge, .95), 0)
    G = [([], []) for _ in range(4)]
    n = max(1, round(h / lh)); hh = h / n
    for r in range(n):
        for s, L, off in ((0, w, d / 2), (2, w, d / 2), (1, d, w / 2), (3, d, w / 2)):
            m = max(1, round(L / lw)); e = L / m
            q = -L / 2 - (e / 2 if (r + s) % 2 else 0)
            while q < L / 2 - .001:
                a, b = max(-L / 2, q) + .007, min(L / 2, q + e) - .007
                q += e
                if b - a < .02:
                    continue
                V, F = random.choice(G); i = len(V); z0, z1 = z + r * hh + .007, z + (r + 1) * hh - .007; t = .012
                for dep, k in ((0, 0), (t, .008)):
                    for u, zz in ((a + k, z0 + k), (b - k, z0 + k), (b - k, z1 - k), (a + k, z1 - k)):
                        o = off - .01 + dep
                        V.append({0: (x + u, y - o, zz), 2: (x - u, y + o, zz), 1: (x + o, y + u, zz), 3: (x - o, y - u, zz)}[s])
                F += [(i + 4, i + 5, i + 6, i + 7)] + [(i + j, i + (j + 1) % 4, i + 4 + (j + 1) % 4, i + 4 + j) for j in range(4)]
    for (V, F), k in zip(G, (.86, .95, 1.04, 1.13)):
        if V:
            mesh(V, F, mat(tint(c, k), .9), 'ziegel')


def eisengitter(x0, x1, y, z, h, c='#27635c', schritt=.17):
    m = mat(c, .45, .2)
    n = max(2, round((x1 - x0) / schritt))
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        cyl(x, y, z, .014, h, m, seg=8)
        cyl(x, y, z + h, .03, .1, m, r2=.002, seg=8)
    for zz in (z + .1, z + h - .12):
        box((x0 + x1) / 2, y, zz, x1 - x0, .035, .045, m, .006)


def torfluegel(x, y, rot, b=1.35, h=2.0, c='#27635c'):
    """Offener Eisenfluegel, Angel bei (x, y); rot = Richtung in Grad (90 = nach hinten)."""
    a = math.radians(rot); m = mat(c, .4, .2)
    def P(d, z):
        return x + math.cos(a) * d, y + math.sin(a) * d, z
    def ob(d):
        return h - .32 + .32 * math.sin(d / b * math.pi / 2)
    n = 8
    for i in range(n + 1):
        d = b * i / n
        tube([P(d, .08), P(d, ob(d) + (.1 if 0 < i < n else 0))], .028 if i in (0, n) else .015, m)
        if 0 < i < n:
            ball(*P(d, ob(d) + .12), .03, mat('#f2c14a', .35, .3), sub=2)
    for f in (lambda d: .1, lambda d: .62, ob):
        tube([P(b * i / 12, f(b * i / 12)) for i in range(13)], .024, m)
    for i in range(n // 2):                                  # Kringel unten
        d = b * (2 * i + 1) / n
        tube([P(d + math.cos(t / 14 * 6.283) * .125, .36 + math.sin(t / 14 * 6.283) * .2) for t in range(14)], .013, m, True)


def strasse(y, x0=-16, x1=16, b=6.0):
    """Fahrbahn vor dem Gehweg: Bordstein bei y, Fahrbahn z = -0,14 nach -y."""
    box(0, y - .1 - b / 2, -.24, 140, b, .1, mat('#737a92', .95, color2='#656b83', noise=.1, noise_scale=1.4, bump=.12), 0)
    x = x0
    while x < x1:
        box(x + .5, y, -.2, .985, .2, .205, mat(tint('#cfccca', random.choice([.93, 1, 1.05])), .9, noise=.08), .03)
        x += 1
    for i in range(int(x0 * 2), int(x1 * 2)):
        box(i * .5 + .25, y - .2, -.2, .485, .2, .068, mat(tint('#8b8ea1', random.choice([.92, 1, 1.07])), .9), .01, seg=2)
    for i in range(-9, 10):
        box(i * 1.9, y - .1 - b / 2, -.14, 1.0, .11, .006, mat('#f3f0e2', .9, noise=.15, noise_scale=15), 0)


def blaetter(x0, x1, y0, y1, n):
    V, F = [[], [], []], [[], [], []]
    for _ in range(n):
        j = random.randrange(3); x, y, a, s = random.uniform(x0, x1), random.uniform(y0, y1), random.random() * 6.28, random.uniform(.03, .05)
        i = len(V[j])
        V[j] += [(x + math.cos(a + k) * s * q, y + math.sin(a + k) * s * q, .008 + .012 * (k == 0)) for k, q in ((0, 1), (1.57, .5), (3.14, 1), (4.71, .5))]
        F[j].append((i, i + 1, i + 2, i + 3))
    for v, f, c in zip(V, F, ('#8ed04b', '#ffc24a', '#e98b3a')):
        if v:
            mesh(v, f, mat(c, .8), 'blatt')


def wolken(liste):
    for ang, dist, z, s in liste:
        a = math.radians(ang)
        for i in range(7):
            k = i - 3
            ball(math.cos(a) * dist + k * math.sin(a) * s * .8, math.sin(a) * dist - k * math.cos(a) * s * .8, z + random.uniform(0, .3) * s,
                 s * (1.05 - abs(k) * .17) * random.uniform(.85, 1.1), mat('#ffffff', 1, emit=.5), lumpy=.1, sub=3)


def huegel():
    for ang, w, h, c in [(35, 60, 19, '#86c069'), (62, 56, 17, '#92c871'), (90, 60, 20, '#7ab765'), (118, 58, 17, '#92c871'), (145, 60, 19, '#86c069')]:
        hill(ang, 125, w, h, c, lump=.2)
    for ang, w, h in [(50, 80, 30), (78, 70, 26), (104, 80, 32), (132, 80, 28)]:
        hill(ang, 190, w, h, '#8fb9b0', lump=.35)


def langhaus(x, yf, w, d, h, wall, roof, floors, cols, laden=None, sockel=None, tuer=None, blumen=False, tuerfarbe='#d9482f'):
    """Haus mit First parallel zur Front, Front bei y = yf (Blick nach -y). tuer = Spalte der Haustuer."""
    y = yf + d / 2
    box(x, y, 0, w, d, h, mat(wall, noise=.05, noise_scale=1.5), .03)
    if sockel:
        box(x, yf - .02, 0, w + .06, .1, .6, sockel, .02)
    for f in range(1, floors):
        box(x, yf - .02, f * h / floors - .1, w + .06, .09, .14, '#fff6e2', .02)
    rh = d * .42
    prism([(-d / 2 - .45, 0), (d / 2 + .45, 0), (0, rh)], w + .8, mat(roof, noise=.25, noise_scale=6, bump=.4), (x, y, h), (0, 0, 90), .06)
    sl = math.atan2(rh, d / 2 + .45)
    for r in range(1, int(math.hypot(rh, d / 2 + .45) / .5)):       # Ziegelreihen als Schattenkanten
        o = box(x, yf - .45 + r * .5 * math.cos(sl), 0, w + .82, .1, .05, mat(tint(roof, .86), .9), .015)
        o.location.z = h + r * .5 * math.sin(sl) + .01; o.rotation_euler.x = sl
    box(x, yf - .45, h - .1, w + .8, .14, .16, '#fff6e2', .03)
    fenster_reihe(x, yf, w, h, floors, cols, laden, tuer, blumen, tuerfarbe)


def fenster_reihe(x, yf, w, h, floors, cols, laden, tuer, blumen, tuerfarbe):
    fh = h / floors; fw = min(1.4, w / cols * .56)
    for f in range(floors):
        for c in range(cols):
            wx = x + (c - (cols - 1) / 2) * w / cols
            if f == 0 and c == tuer:
                box(wx, yf - .05, .1, 1.2, .12, 2.2, '#fff0d8', .03); box(wx, yf - .1, .12, .98, .08, 2.05, mat(tuerfarbe, .5), .03)
                for z in (.35, .95):
                    box(wx, yf - .15, z, .66, .03, .46, mat(tint(tuerfarbe, .86), .5), .02)
                box(wx, yf - .15, 1.55, .56, .03, .42, mat('#ffe2a0', .2, emit=.3), .02)
                ball(wx + .38, yf - .18, 1.05, .045, mat('#ffd23e', .3, .6), sub=3)
                box(wx, yf - .3, 0, 1.5, .7, .12, '#d9b48c', .03)
                o = box(wx, yf - .4, 2.42, 1.6, .9, .1, mat('#cf5638', noise=.2, noise_scale=8), .03); o.rotation_euler = (math.radians(13), 0, 0)
                continue
            fenster(wx, yf - .02, f * fh + fh * .32, fw, fh * .48, glass='#7fbbe0')
            if laden:
                for s in (-1, 1):
                    sx = wx + s * (fw / 2 + .24)
                    box(sx, yf - .05, f * fh + fh * .30, .34, .07, fh * .52, mat(laden, .6), .02)
                    for k in range(7):
                        box(sx, yf - .09, f * fh + fh * (.335 + k * .066), .25, .02, .03, mat(tint(laden, .82), .6), 0)
            if blumen:
                kasten(wx, yf - .24, f * fh + fh * .32 - .26, fw, random.choice([('#ff7fa0', '#ffffff', '#ffd23e'), ('#f0405a', '#ff8a3a', '#ffffff')]))


def giebelhaus(x, yf, w, d, h, wall, roof, cols=3, laden=None, tuer=1, tuerfarbe='#3f7fd1'):
    """Haus mit Giebel zur Strasse."""
    house(x, yf + d / 2, w, d, h, wall, roof, 0, 2, 0)
    box(x, yf - .02, 0, w + .06, .1, .55, '#c98a5c', .02)
    fenster_reihe(x, yf, w, h, 2, cols, laden, tuer, True, tuerfarbe)
    cyl(x, yf - .03, 0, .42, .06, '#fff6e2', rot=(90, 0, 0)).location.z = h + .75
    cyl(x, yf - .06, 0, .33, .06, mat('#7fbbe0', .2, emit=.2), rot=(90, 0, 0)).location.z = h + .75


def strassenschild(s, x, y, w=1.3):
    cyl(x, y, 0, .035, 2.6, '#b9c0cf'); ball(x, y, 2.62, .045, '#b9c0cf', sub=3)
    box(x, y - .05, 2.24, w, .04, .29, '#ffffff', .02); box(x, y - .064, 2.265, w - .05, .03, .24, mat('#2f6fd6', .5), .015)
    text(s, x, y - .085, 2.385, .19, '#ffffff', extrude=.003)


def morgen():
    light_day(sun=(54, 0, -40), power=3.5, sky='#5fb4f2', sky2='#ffe9cf', ambient=.72, warm='#ffe6bd', soft=1.6)


# ================================================================ Ansicht "tag": Schultor
def bau_tag():
    reset(31)
    TX, TY = 1.75, 4.0                                       # Pfeilermitte links/rechts, Tor
    terrain(420, 420, mat('#6fb944', .95, noise=.2, noise_scale=1.2), z=-.27, res=4)
    strasse(-2.42)
    paving(-15, 15, -2.3, 3.85, 0, .62, '#e0c8a6')
    # gelbe Schulweg-Fuesse, zeigen zum Tor
    for i in range(5):
        s = -1 if i % 2 else 1
        for dy, r, k in ((0, .07, 1.5), (.17, .085, 1.15)):
            cyl(.35 + s * .13 + i * -.07, -1.7 + i * .5 + dy, 0, r, .012 + dy * .015, mat('#ffcf3f', .85), seg=20).scale = (.8, k, 1)
    # Zebrastreifen auf der Fahrbahn
    for i in range(5):
        box(-2.2 + i * .95, -5.2, -.14, .5, 5.0, .008, mat('#f3f0e2', .9, noise=.13, noise_scale=12), 0)
    # ---------- Pfeiler, Schild, Tor ----------
    for s in (-1, 1):
        ziegel(s * TX, TY, 0, .66, .66, 2.45)
        box(s * TX, TY, 0, .78, .78, .2, mat('#d9c3a2', .9, noise=.08), .03)
        box(s * TX, TY, 2.45, .82, .82, .12, mat('#f3e2c4', .9), .03); box(s * TX, TY, 2.57, .6, .6, .1, mat('#f3e2c4', .9), .04)
        ball(s * TX, TY, 2.84, .2, mat('#f3e2c4', .85))
        ziegel(s * 2.62, TY, 0, .9, .5, 1.05); box(s * 2.62, TY, 1.05, 1.0, .6, .09, mat('#f3e2c4', .9), .025)
    m = mat('#27635c', .45, .2)
    def bg(x, k=0):
        return 3.0 + k + .42 * math.cos(x / 1.75 * math.pi / 2)
    X = [-1.75 + 3.5 * i / 24 for i in range(25)]
    for k in (0, .56):
        tube([(x, TY, bg(x, k)) for x in X], .035, m)
    V = [(x, TY - .03, bg(x, k)) for k in (.03, .53) for x in X]                      # gebogenes Schild
    mesh(V, [(i, i + 1, i + 26, i + 25) for i in range(24)], mat('#2f6fd6', .55, emit=.04), 'schild')
    mesh([(x, y + .05, z) for x, y, z in V], [(i + 25, i + 26, i + 1, i) for i in range(24)], mat('#2459b0', .55), 'schild')
    T = 'SCHULE AM LINDENWEG'
    B = {'I': .5, ' ': .5, 'M': 1.25, 'W': 1.35, 'L': .8, 'E': .82}
    g = [B.get(c, 1) for c in T]; f = 3.1 / sum(g); q = -1.55
    for c, b in zip(T, g):
        xm = q + b * f / 2; q += b * f
        if c != ' ':
            text(c, xm, TY - .045, bg(xm, .275), .31, '#fff6dc', (90, math.degrees(math.atan(.42 * math.pi / 3.5 * math.sin(xm / 1.75 * math.pi / 2))), 0), .006)
    for s in (-1, 1):
        cyl(s * TX, TY, 2.9, .035, .72, m); ball(s * TX, TY, 3.66, .07, mat('#f2c14a', .35, .3), sub=3)
        torfluegel(s * 1.4, TY + .1, 90 + s * 32, 1.33)
        x0, x1 = sorted((s * 3.07, s * 15))
        ziegel((x0 + x1) / 2, TY, 0, x1 - x0, .36, .55)
        box((x0 + x1) / 2, TY, .55, x1 - x0, .46, .08, mat('#f3e2c4', .9), .025)
        eisengitter(x0, x1, TY, .63, .95)
        for x in (6.7, 10.4):
            ziegel(s * x, TY, 0, .46, .46, 1.75); box(s * x, TY, 1.75, .56, .56, .1, mat('#f3e2c4', .9), .025)
    # Schaukasten am Zaun rechts, Briefkasten, Hausnummer
    box(4.7, TY - .28, .75, 1.35, .1, .95, mat('#8a5230', wood=True), .03); box(4.7, TY - .34, .82, 1.2, .02, .8, '#f3dcae', 0)
    for dx, dz, w, h, c in ((-.4, .32, .3, .4, '#ffffff'), (0, .28, .3, .44, '#ffd23e'), (.4, .4, .28, .3, '#ff8fae'), (.38, .1, .3, .22, '#8fd0f2'), (-.38, .08, .32, .18, '#9ddc7a')):
        o = box(4.7 + dx, TY - .357, .85 + dz * .9, w, .012, h * .95, c, 0); o.rotation_euler.y = random.uniform(-.07, .07)
    text('SPORTFEST', 4.7, TY - .37, 1.33, .055, '#c4482f', extrude=.002)
    ziegel_nr = box(-TX, TY - .35, 1.62, .3, .04, .3, mat('#2f6fd6', .5), .02); text('12', -TX, TY - .38, 1.77, .2, '#ffffff', extrude=.004)
    # Schulhof
    box(0, 13, -.11, 34, 18.2, .1, mat('#c9b7a0', .95, noise=.08, noise_scale=1.2), 0)
    paving(-1.6, 1.6, 4.2, 17.6, 0, .8, '#e6cfa8')
    NAH, FERN = [], []
    for s in (-1, 1):
        NAH += made(hedge, s * 3.3, 4.95, s * 15, 4.95, .95, .5, '#3f8a33')
    for x, y, h in [(-6.6, 8.6, 5.6), (6.4, 9.0, 5.9), (-11.5, 9.5, 6.2), (11.6, 10, 6.0), (-13.5, 15, 6.5), (14, 16, 6.6)]:
        FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#5aa83c']), s=1.45)
        cyl(x, y, -.03, .75, .1, '#b98a5c', seg=30)
    # Himmel-und-Huelle, Tischtennis, Bank, Korb, Fahrraeder
    for i in range(6):
        for dx in ((0,) if i % 2 == 0 else (-.3, .3)):
            c = ('#ff8fae', '#ffd23e', '#7ec8f2', '#9ddc7a')[i % 4]
            box(-3.4 + dx, 6.6 + i * .62, -.02, .54, .56, .012, mat(c, .9), 0)
            text(str(1 + i + (dx > 0)), -3.4 + dx, 6.6 + i * .62, -.004, .34, '#ffffff', (0, 0, 0), .002)
    box(4.4, 11, .72, 2.7, 1.5, .08, mat('#2f8a7c', .6), .02); box(4.4, 11, .8, .03, 1.6, .16, '#ffffff', 0); box(4.4, 11, .801, 2.6, .04, .004, '#ffffff', 0)
    for s in (-1, 1):
        box(4.4 + s * .9, 11, 0, .16, 1.1, .72, '#b9b2a6', .03)
    bench(-5.6, 12.5, 0); bench(8.4, 12.6, 0, '#d9693a')
    cyl(-8.9, 14.5, 0, .07, 3.2, '#5a6078'); box(-8.9, 14.35, 2.7, 1.5, .08, 1.0, '#fff6e2', .03); box(-8.9, 14.29, 2.85, .5, .03, .4, '#e2453a', 0); box(-8.9, 14.27, 2.9, .4, .03, .3, '#fff6e2', 0)
    tube([(-8.9 + math.cos(t / 16 * 6.283) * .23, 14.02 + math.sin(t / 16 * 6.283) * .23, 2.75) for t in range(16)], .02, '#ff7a2e', True)
    for x, c in ((-9.2, '#e2453a'), (-7.7, '#3f7fd1')):
        bike(x, 6.0, c)
    # ---------- Schule ----------
    langhaus(0, 18, 25, 8, 7.0, '#ffd58a', '#cf5638', 2, 9, None, '#c9764a')
    box(0, 17.6, 0, 4.8, 1.2, 9.6, mat('#f2a65a', noise=.05), .04)
    prism([(-2.8, 0), (2.8, 0), (0, 2.1)], 2.2, mat('#cf5638', noise=.25, noise_scale=6), (0, 17.8, 9.6))
    for r, d, y, c in ((.98, .16, 16.98, '#ffffff'), (.84, .1, 16.9, '#fff3cf')):
        cyl(0, y, 0, r, d, c, rot=(90, 0, 0)).location.z = 8.2
    for i in range(12):
        a = i * math.pi / 6; box(math.sin(a) * .7, 16.84, 8.15 + math.cos(a) * .7, .07, .02, .1, '#2a2f4a', 0)
    o = box(0, 16.82, 6.93, .55, .04, .1, '#2a2f4a', 0); o.location = (-.19, 16.82, 8.08); o.rotation_euler.y = math.radians(-33)          # kurz vor acht
    o = box(0, 16.8, 6.93, .07, .04, .72, '#2a2f4a', 0); o.location = (-.17, 16.8, 8.5); o.rotation_euler.y = math.radians(-28)
    ball(0, 16.8, 8.2, .08, '#e2453a', sub=3)
    for s in (-1, 1):
        fenster(s * 1.25, 16.98, 4.05, 1.1, 1.45, glass='#7fbbe0')
        box(s * .72, 16.95, .3, 1.36, .1, 2.5, mat('#3f8f88', .6), .03); box(s * .72, 16.89, 1.35, .9, .03, 1.2, mat('#bfe6ff', .2, emit=.25), .02); ball(s * .16, 16.86, 1.35, .06, '#ffd23e', sub=3)
        cyl(s * 2.1, 16.2, 0, .12, 3.0, '#fff0d8')
    box(0, 16.4, 3.0, 5.0, 1.6, .22, '#fff0d8', .04)
    for i in range(3):
        box(0, 16.5 - i * .36, -.02, 4.6, 1.0, .3 - i * .1, '#e0c09a', .03)
    for i in range(9):                                       # bunte Fensterbilder
        if i in (0, 2, 6, 8):
            x = (i - 4) * 25 / 9
            for k in range(3):
                cyl(x - .4 + k * .4, 17.93, 0, .15, .02, ('#ff8fae', '#ffd23e', '#9ddc7a', '#ff8a3a')[(i + k) % 4], rot=(90, 0, 0), seg=16).location.z = 1.75 + (k % 2) * .35
    NAH += made(hedge, -12.3, 17.2, -3.2, 17.2, .8, .4, '#3f8a33'); NAH += made(hedge, 3.2, 17.2, 12.3, 17.2, .8, .4, '#3f8a33')
    langhaus(-20.5, 24, 9, 7, 5.6, '#f7b59a', '#a9483a', 2, 3, '#ffffff'); langhaus(21, 24, 9, 7, 5.6, '#bfe0d4', '#d1573a', 2, 3, '#c65a3a')
    for x in (-24, -16.5, 16.8, 26):
        FERN += made(tree, x, 20 + random.uniform(-1, 1), random.uniform(6, 7.4), '#458f33', s=1.7)
    # ---------- am Gehweg (Raender) ----------
    lamp_post(-5.6, 3.1, 4.0)
    strassenschild('Lindenweg', 6.1, 2.9)
    x = -7.2; box(x, 3.3, 0, .12, .12, .8, '#5a6078', .01); box(x, 3.28, .72, .52, .36, .66, mat('#ffcf1f', .45), .05); box(x, 3.08, 1.18, .4, .03, .05, '#3a3f55', .01); text('POST', x, 3.09, .98, .15, '#2a2f4a')
    for i in range(18):                                      # Papierkorb links neben dem Tor (DU schielt hin)
        a = i / 18 * 6.283; box(-2.0 + math.cos(a) * .19, 3.32 + math.sin(a) * .19, .08, .05, .018, .56, mat('#3f9f88', .5), .006, math.degrees(a) + 90)
    cyl(-2.0, 3.32, .06, .165, .5, mat('#2c5f58', .8)); cyl(-2.0, 3.32, .6, .215, .05, mat('#ffcf3f', .5), bevel=.012); cyl(-2.0, 3.32, .652, .165, .004, '#2a3a44'); cyl(-2.0, 3.32, 0, .2, .06, '#2c5f58')
    for x in (-2.75, 2.62):                                  # Blumenkuebel neben dem Tor
        s = x / 2.62
        cyl(s * 2.62, 3.4, 0, .25, .4, mat('#d9693a', .8, noise=.08), r2=.32, bevel=.02); cyl(s * 2.62, 3.4, .36, .34, .08, mat('#c95a2f', .8), bevel=.015)
        blueten([(s * 2.62 + random.uniform(-.27, .27), 3.36 + random.uniform(-.18, .14), random.uniform(.55, .82)) for _ in range(26)], .055, ('#ffd23e', '#ff6f91', '#ffffff'), 7, .28)
    beet(3.4, 14, 3.68, 3.78, 60, (.1, .3)); beet(-14, -3.4, 3.68, 3.78, 60, (.1, .3))
    blaetter(-7, 7, -2.2, 3.6, 70)
    # ---------- Gegenseite (nur fuer Blicke zurueck nach -y) ----------
    box(0, -9.9, -.2, 60, 2.6, .2, '#dcc3a0', .02)
    NAH += made(hedge, -15, -11.6, 15, -11.6, 1.25, .7, '#4d9a3a')
    for x, w, wall, roof, sh in ((-12, 8, '#f7b59a', '#a9483a', '#ffffff'), (-1, 8, '#bfe0d4', '#d1573a', '#c65a3a'), (10, 8, '#ffe09a', '#cf5638', '#3f7fd1')):
        house(x, -20, w, 6, 5.4, wall, roof, 180, 2, 3, True, sh)
    for x in (-6.4, 4.6, 15.5):
        FERN += made(tree, x, -16, 5.6, '#4f9e35', s=1.4)
    leafify(NAH, .085, 1.7); leafify(FERN, .17, 1.7)
    huegel(); wolken([(108, 170, 50, 5), (68, 170, 54, 5), (128, 170, 70, 5), (84, 170, 74, 4.5)])
    morgen()
    camera((-.9, -6.4, 1.5), (.1, 3, 1.75), 27)
    render('e2b_schultor', 'tag', {
        'mitte': (0, 1.0, 0), 'du': (-.45, 1.0, 0), 'irmi': (.5, 1.05, 0), 'pelin': (-1.75, .9, 0), 'links': (-3.0, 1.2, 0), 'rechts': (3.0, 1.2, 0),
        'vorne': (0, -1.2, 0), 'tor': (0, 4.0, 0), 'hof': (0, 8.5, 0), 'schuletuer': (0, 15.0, 0), 'ankunft': (-5.0, .9, 0), 'papierkorb': (-2.0, 3.32, 0)}, exposure=-.12)


# ================================================================ Ansicht "weg": Gehweg mit Hecke und Haeusern
def bau_weg():
    reset(47)
    terrain(420, 420, mat('#6fb944', .95, noise=.2, noise_scale=1.2), z=-.27, res=4)
    box(0, 11, -.13, 60, 19, .1, mat('#74bf45', .95, noise=.15, noise_scale=1.6), 0)
    strasse(-1.5, -18, 18)
    paving(-17, 17, -1.38, 1.5, 0, .58, '#e0c8a6')
    NAH, FERN = [], []
    # Vorgaerten: Mauer + Zaun, Hecken, Beete (Grenze zum Gehweg y = 1,7)
    def zaun(x0, x1, c):
        lowwall(x0, x1, 1.75, .32); picket(x0 + .12, x1 - .12, 1.75, .36, .8, c)
    def pfosten(x):
        box(x, 1.75, 0, .32, .34, 1.35, mat('#d9b48c', .9, noise=.08), .03); box(x, 1.75, 1.35, .42, .44, .09, '#fff0d8', .02); ball(x, 1.75, 1.53, .12, '#fff0d8')
    def pforte(x, c):
        for i in range(6):
            prism([(-.055, 0), (.055, 0), (.055, .82 + .12 * math.sin(i / 5 * 3.14)), (-.055, .82 + .12 * math.sin(i / 5 * 3.14))], .035, mat(c), (x - .45 + i * .18, 1.75, .1), bevel=.006)
        for z in (.3, .75):
            box(x, 1.79, z, 1.05, .035, .08, mat(c), .008)
        for i in range(6):
            box(x, 2.3 + i * .52, -.03, .95, .46, .05, mat(tint('#e0c7a2', random.choice([.93, 1])), .9), .03)
    # Haus 1 (gelb, weisser Zaun), Haus 2 (Hecke, Giebel), Haus 3 (blauer Zaun), Haus 4 (Hecke), dazu Randhaeuser
    H = [(-17.2, 'l', 7, '#bfe0d4', '#d1573a', '#ffffff'), (-9.4, 'g', 6.4, '#ffcf78', '#cf5638', '#3f9f98'), (-1.2, 'l', 7.4, '#f7a48c', '#a9483a', '#fff0d8'),
         (6.9, 'g', 6.2, '#a9d8e6', '#d1573a', '#e8705a'), (14.8, 'l', 7, '#ffe09a', '#b8503a', '#4f9a45')]
    for i, (x, art, w, wall, roof, sh) in enumerate(H):
        if art == 'l':
            langhaus(x, 5.6, w, 6, 5.4, wall, roof, 2, 3, sh, '#c98a5c', 1, True, ('#3f8f88', '#3f8f88', '#2f6fd6', '#d9482f', '#7a55c7')[i])
            box(x + w * .28, 8.2, 6.6, .7, .7, 1.9, mat('#c9764a', noise=.15), .04)
        else:
            giebelhaus(x, 5.6, w, 7, 5.4, wall, roof, 3, sh, 1, ('#d9482f', '#ffb52e')[i // 3])
        for s in (-1, 1):
            NAH += made(bush, x + s * w * .36, 5.0, .42, '#3f8a33')
        beet(x - w * .48, x - .9, 2.2, 2.7, 34, (.2, .6)); beet(x + .9, x + w * .48, 2.2, 2.7, 34, (.2, .6))
    # x = Gartentore bei den Haustueren
    tor = [h[0] for h in H]
    for x in tor:
        pfosten(x - .72); pfosten(x + .72)
    pforte(tor[0], '#3f8f88'); pforte(tor[1], '#e2453a'); pforte(tor[2], '#3f8f88'); pforte(tor[3], '#fff4de'); pforte(tor[4], '#2f6fd6')
    zaun(-13.2, tor[1] - .9, '#fff4de'); zaun(tor[1] + .9, -5.5, '#fff4de')
    for x0, x1, h in ((-16.3, -13.6, 1.1), (-5.1, tor[2] - 1.1, 1.15), (tor[2] + 1.1, 2.75, 1.15), (tor[3] + 1.15, 10.7, 1.0)):
        NAH += made(hedge, x0, 1.95, x1, 1.95, h, .5, '#4d9a3a')
    zaun(3.2, tor[3] - .9, '#8fd0e8'); zaun(11.0, tor[4] - .9, '#ffe2a0')
    # bluehende Hecke bei Haus 3
    blueten([(random.choice([random.uniform(-4.9, -2.35), random.uniform(.0, 2.6), random.uniform(.0, 2.6)]), 1.62 + random.uniform(-.06, .05), random.uniform(.3, 1.35)) for _ in range(95) ] , .05, ('#ff8fae', '#ffffff', '#ffd9e4'), 3, .1)
    for x in (-13.4, -5.3, 2.95, 10.85):                       # Hecken zwischen den Grundstuecken
        NAH += made(hedge, x, 2.6, x, 8.5, 1.3, .5, '#3f8a33')
    for x, y, h, s in [(-13.3, 7.5, 6.0, 1.35), (-5.3, 8.4, 6.6, 1.4), (2.9, 8.2, 6.2, 1.4), (10.8, 8.0, 6.4, 1.4), (-4.6, 3.6, 3.2, .62), (9.9, 3.8, 3.4, .66)]:
        FERN += made(tree, x, y, h, random.choice(['#4f9e35', '#5aa83c', '#458f33']), s=s)
    for i in range(16):                                        # Aepfel im kleinen Baum
        a = random.uniform(3.4, 6.0); ball(-4.6 + math.cos(a) * .85, 3.6 + math.sin(a) * .85, random.uniform(2.1, 3.0), .07, '#e2453a', sub=2)
    for x in range(-30, 34, 7):
        FERN += made(tree, x + random.uniform(-1, 1), 19 + random.uniform(-2, 2), random.uniform(6, 8), '#458f33', s=1.8)
    lawn(-17, 2.2, 17, 5.2, 45)
    # Strassenmoebel hinter der Laufspur (y 1,1..1,5), Vordergrund nur niedrig am Bordstein
    lamp_post(-6.6, 1.2, 4.0); lamp_post(9.0, 1.2, 4.0)
    strassenschild('Lindenweg', 3.35, 1.3)
    tonne(-3.9, 1.22, '#3f7fd1', 4); tonne(-3.28, 1.22, '#4f9a45', -3); tonne(-2.66, 1.22, '#ffcf1f', 2)
    bike(4.6, 1.32, '#e2453a')
    x = 1.4; box(x, 1.3, 0, .12, .12, .8, '#5a6078', .01); box(x, 1.28, .72, .5, .34, .64, mat('#ffcf1f', .45), .05); box(x, 1.09, 1.16, .38, .03, .05, '#3a3f55', .01); text('POST', x, 1.1, .97, .15, '#2a2f4a')
    for x, cs in ((-4.6, ('#ffd23e', '#ff6f91', '#ffffff')), (2.3, ('#ff8a3a', '#ffffff', '#ffd23e')), (8.2, ('#b06fe0', '#ffffff', '#ff8fae'))):
        cyl(x, -1.12, 0, .15, .2, mat('#d9693a', .8, noise=.08), r2=.2, bevel=.015); blueten([(x + random.uniform(-.17, .17), -1.13 + random.uniform(-.1, .1), random.uniform(.27, .42)) for _ in range(14)], .04, cs, 6, .16)
    HX, HY = -1.2, -1.12; rd = mat('#e2453a', .4)               # kleiner Hydrant
    cyl(HX, HY, 0, .11, .04, '#8f2a26'); cyl(HX, HY, .04, .075, .36, rd); cyl(HX, HY, .36, .1, .04, rd, bevel=.01); ball(HX, HY, .41, .08, rd, scale=(1, 1, .75)); cyl(HX, HY - .08, 0, .045, .06, '#ffcf3f', rot=(90, 0, 0)).location.z = .28
    # Waescheleine im Garten von Haus 3
    for x in (.9, 2.4):
        cyl(x, 4.2, 0, .035, 1.9, '#fff0d8')
    tube([(.9 + 1.5 * k / 10, 4.2, 1.86 - .1 * math.sin(k / 10 * 3.14)) for k in range(11)], .008, '#5a6078')
    for x, c, w, h in ((1.2, '#ffffff', .4, .55), (1.68, '#ff8a3a', .34, .42), (2.1, '#5aa9e6', .36, .5)):
        box(x, 4.2, 1.78 - h, w, .02, h, mat(c, .95), .008)
    ball(.1, .5, .012, .055, mat('#9a93a0', .9), scale=(1.2, .9, .75), lumpy=.2, sub=3)        # der Stein, ueber den der Wagen holpert
    blaetter(-12, 12, -1.3, 1.4, 90)
    leafify(NAH, .08, 1.7); leafify(FERN, .16, 1.6)
    huegel(); wolken([(106, 170, 62, 5), (70, 170, 60, 5), (126, 170, 74, 5), (86, 170, 78, 4.5)])
    morgen()
    camera((0, -5.4, 1.4), (0, 1, 1.3), 27)
    render('e2b_schultor', 'weg', {
        'start': (-7, 0, 0), 'ende': (7, 0, 0), 'mitte': (0, 0, 0), 'links': (-3, 0, 0), 'rechts': (3, 0, 0), 'hinten': (0, .7, 0), 'vorne': (0, -.8, 0), 'stein': (.1, .5, 0)}, exposure=-.12)


if WILL in (None, 'tag'):
    bau_tag()
if WILL in (None, 'weg'):
    bau_weg()
