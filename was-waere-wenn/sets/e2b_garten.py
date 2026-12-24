"""Garten hinter dem Haus der Familie (Folge 2, Teil B; Teil C nutzt mit). Ansichten: tag, nacht, morgen (morgen = alle Scheiben zerbrochen, Gartenhaustuer offen).
Gartenhaus von Tante Irmi um (-2.6, 3.4), Hecke zu Herrn Quast y = 4.6 (x 1.4 bis 9, 1.25 hoch), Haus Quast Front y = 6 mit offenem, begehbarem
Schlafzimmer im 1. Stock (Boden z 2.5, Fensterbrett z 3.15), Haus der Familie links (Front x = -8 nach +x, Fenster von DU im 1. Stock)."""
from bl import *
from bl import _sun, _world
import bl
from mathutils import Matrix

_ball_roh = bl.ball


def ball(x, y, z, r, *a, **k):
    o = _ball_roh(x, y, z, r, *a, **k)
    o['r'] = r
    return o


WILL = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
HOLZ = dict(rough=.8, wood=True)


# ---------- Helfer aus garten.py und strasse.py ----------
def stab(p, q, r, m, r2=None, seg=16):
    p, q = Vector(p), Vector(q)
    o = cyl(0, 0, 0, r, (q - p).length, m, r2=r2, seg=seg)
    o.location = (p + q) / 2
    o.rotation_euler = (q - p).to_track_quat('Z', 'Y').to_euler()
    return o


def _instanz(me, x, y, z, s=1.0, rz=0, rx=0):
    ob = bpy.data.objects.new('i', me)
    ob.location = (x, y, z)
    ob.scale = (s, s, s)
    ob.rotation_euler = (rx, 0, rz)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def bluetenmesh(c, mitte='#ffc93a', r=.05, n=6):
    """Bluete, Gesicht nach +z."""
    me = bpy.data.meshes.new('bl')
    bm = bmesh.new()
    for i in range(n):
        a = i * 2 * math.pi / n
        M_ = Matrix.Translation((math.cos(a) * r * .62, math.sin(a) * r * .62, 0)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Diagonal((.52, .36, .14, 1))
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=M_)
    k = len(bm.faces)
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r * .34, matrix=Matrix.Translation((0, 0, r * .08)))
    bm.faces.ensure_lookup_table()
    for f in bm.faces[k:]:
        f.material_index = 1
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat(c, .8))
    me.materials.append(mat(mitte, .8))
    return me


def blumenwiese(x0, y0, x1, y1, n=80, cols=('#ffffff', '#ffd23e', '#ff7fab', '#b98cf0'), h=.17, frei=()):
    ms = [bluetenmesh(c, '#ff9a2e' if c == '#ffd23e' else '#ffc93a', .042) for c in cols]
    st = bpy.data.meshes.new('st')
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, segments=6, radius1=.007, radius2=.005, depth=1)
    bm.to_mesh(st)
    bm.free()
    st.materials.append(mat('#4d9a3a'))
    for _ in range(n):
        x, y = random.uniform(x0, x1), random.uniform(y0, y1)
        if any(math.hypot(x - a, y - b) < r for a, b, r in frei):
            continue
        q = h * random.uniform(.6, 1.3)
        s = _instanz(st, x, y, q / 2)
        s.scale = (1, 1, q)
        _instanz(random.choice(ms), x, y, q, random.uniform(.8, 1.25), random.random() * 6, random.uniform(.5, 1.1))


def laub(ks, n, cols=('#7fcb4e', '#5fae3d', '#458f33'), r=.075, bl=None):
    """Blattbueschel auf der Oberflaeche der Laubkugeln ks verteilen (nur sichtbare Seite)."""
    ms = bl or []
    for c in (() if bl else cols):
        me = bpy.data.meshes.new('lb')
        bm = bmesh.new()
        for i in range(5):
            a = i * 1.257
            T = Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((r * .75, 0, r * .12)) @ Matrix.Rotation(-.45, 4, 'Y') @ Matrix.Diagonal((1, .48, .1, 1))
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r, matrix=T)
        bm.to_mesh(me)
        bm.free()
        for p in me.polygons:
            p.use_smooth = True
        me.materials.append(mat(c, .85))
        ms.append(me)
    ob = []
    gr = [o['r'] ** 2 for o in ks]
    tries = 0
    while len(ob) < n and tries < n * 6:
        tries += 1
        b = random.choices(ks, gr)[0]
        v = random.choice(b.data.vertices)
        nn = v.normal
        if nn.y > (-.15 if bl else .25) or nn.z < -.75:
            continue
        p = b.location + Vector(v.co[k] * b.scale[k] for k in range(3))
        if any(q is not b and (Vector((p - q.location)[k] / q.scale[k] for k in range(3))).length < q['r'] * .93 for q in ks):
            continue
        o = _instanz(random.choice(ms), *p, random.uniform(.7, 1.35))
        o.rotation_euler = (nn + Vector((random.uniform(-.4, .4), random.uniform(-.4, .4), 0 if bl else .3))).to_track_quat('Z', 'Y').to_euler()
        ob.append(o)
    return ob


def hecke(x0, x1, y, h=1.15, t=.45, n=700, c='#4a9a3a'):
    ks = []
    k = int((x1 - x0) / .36)
    for i in range(k + 1):
        for z in (h * .25, h * .66):
            ks.append((x0 + i * (x1 - x0) / k, y, z, t * random.uniform(.9, 1.1)))
    ms = [mat(c, .9, noise=.35, noise_scale=5, bump=.7), mat('#5aa83e', .9, noise=.35, noise_scale=5, bump=.7)]
    laub([ball(a, b, z, r, ms[i % 5 == 1], lumpy=.25, sub=3) for i, (a, b, z, r) in enumerate(ks)], n, r=.06)


def baum(x, y, h=4.6, s=1.3, c='#58aa3a', r=.2, bl=None, zweige=True, blatt=950):
    """Runder Laubbaum mit Wurzelansatz, optional Blueten im Laub."""
    st = mat('#8a5a36', .9, noise=.35, noise_scale=9, bump=.5)
    cyl(x, y, 0, r, h * .62, st, r2=r * .62, seg=24)
    cyl(x, y, 0, r * 1.65, .28, st, r2=r * .95, seg=24)
    for i in range(6):
        a = i * 1.047 + .3
        stab((x + math.cos(a) * r * .6, y + math.sin(a) * r * .6, .2), (x + math.cos(a) * r * 2.5, y + math.sin(a) * r * 2.5, -.03), r * .32, st, r * .12)
    if zweige:
        for a in (.4, 2.6):
            stab((x, y, h * .42), (x + math.cos(a) * s * .8, y - .1, h * .66), r * .42, st, r * .22)
    ms = [mat(c, .9, noise=.32, noise_scale=3, bump=.6), mat('#6fbf45', .9, noise=.3, noise_scale=3, bump=.6)]
    ks = [(0, 0, h * .84, 1.0 * s)]
    for i in range(9):
        a = i * .698 + random.uniform(-.2, .2)
        ks.append((math.cos(a) * s * .95, math.sin(a) * s * .7, h * (.66 if i % 2 else .8) + random.uniform(-.1, .1), random.uniform(.58, .75) * s))
    ks.append((0, 0, h * .84 + s * .55, .7 * s))
    kugeln = [ball(x + dx, y + dy, z, rr, ms[i % 3 == 2], lumpy=.3) for i, (dx, dy, z, rr) in enumerate(ks)]
    laub(kugeln, blatt, r=.072 * s)
    if bl:
        laub(kugeln, 170, bl=[bluetenmesh(k, r=.075) for k in bl])


def busch(x, y, r=.6, c='#4f9f3a', n=6, bl=None, h=1.0):
    ob = []
    ms = [mat(c, .9, noise=.35, noise_scale=4, bump=.6), mat('#66b545', .9, noise=.35, noise_scale=4, bump=.6)]
    ks = [(x, y, r * .65 * h, r * .85)]
    for i in range(n):
        a = i / n * 6.28 + .4
        ks.append((x + math.cos(a) * r * .7, y + math.sin(a) * r * .4, r * random.uniform(.38, .62) * h, r * random.uniform(.5, .66)))
    for i, (bx, by, bz, br) in enumerate(ks):
        ob.append(ball(bx, by, bz, br, ms[i % 3 == 1], lumpy=.32, scale=(1, 1, h)))
    alt = list(ob)
    ob += laub(alt, int(260 * r), r=.05)
    if bl:
        ob += laub(alt, int(60 * r), bl=[bluetenmesh(k, r=.06) for k in bl])
    return ob


def steine(pts):
    for i, (x, y) in enumerate(pts):
        o = cyl(x, y, -.01, .27, .085, mat(['#d9c3a0', '#cdb48e', '#e2cfae'][i % 3], .9, noise=.15), seg=9, bevel=.015)
        o.scale = (1.15, .8, 1)
        o.rotation_euler.z = random.random() * 3


def wolke(x, y, z, s=1.0):
    m = mat('#ffffff', rough=1, emit=.3)
    for dx, dz, r in ((-1.5, 0, .55), (-.8, .25, .8), (.1, .5, 1.0), (.95, .22, .8), (1.65, 0, .55), (.2, -.05, .7), (-.6, -.05, .6)):
        ball(x + dx * s, y + random.uniform(-.2, .2), z + dz * s, r * s, m, scale=(1.1, .8, .85), sub=5)


def mesh(verts, faces, m, name='m'):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    me.materials.append(M(m))
    return ob


def lawn(x0, y0, x1, y1, per=110, h=.07, cols=('#6cbd38', '#97d64c', '#4fa233')):
    n = int((x1 - x0) * (y1 - y0) * per / len(cols))
    for c in cols:
        V, F = [], []
        for _ in range(n * 3):
            a = random.random() * 6.28
            q = random.uniform(.5, 1.3) * h
            dx, dy = math.cos(a) * .019, math.sin(a) * .019
            ox, oy = random.uniform(x0, x1), random.uniform(y0, y1)
            i = len(V)
            V += [(ox - dx, oy - dy, 0), (ox + dx, oy + dy, 0), (ox + random.uniform(-.04, .04), oy + random.uniform(-.04, .04), q)]
            F.append((i, i + 1, i + 2))
        mesh(V, F, mat(c, .9), 'lawn')


def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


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


def shutter(x, y, z, w, h, c):
    m, m2 = mat(c, .6), mat(tint(c, .86), .6)
    box(x, y, z, w, .06, h, m, .015)
    for k in (0, 1):
        n = 9
        z0 = z + .08 + k * (h / 2 - .02)
        hh = h / 2 - .14
        box(x, y - .03, z0, w - .16, .02, hh, mat(tint(c, .7), .7), 0)
        for i in range(n):
            o = box(x, y - .045, z0 + (i + .08) * hh / n, w - .17, .02, hh / n * .95, m2, .005)
            o.rotation_euler = (math.radians(-22), 0, 0)
    for zz in (z + .2, z + h - .26):
        box(x, y - .05, zz, w * .55, .02, .05, '#39415c', .006)

# ---------- eigene Teile ----------
class neu:
    """Sammelt alle Objekte, die im Block entstehen."""
    def __enter__(self):
        self.a, self.o = set(bpy.data.objects), []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def gruppe(objs, x, y, rot):
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler = (x, y, 0), (0, 0, math.radians(rot))
    bpy.context.scene.collection.objects.link(e)
    for o in objs:
        if o.parent is None:
            o.parent = e


def wand(x0, x1, y, d, z0, z1, m, loch=()):
    """Wand entlang x, Aussenflaeche bei y, Dicke d nach hinten, mit rechteckigen Loechern (x0, x1, z0, z1)."""
    x = x0
    for a, b, c, e in sorted(loch):
        if a > x:
            box((x + a) / 2, y + d / 2, z0, a - x, d, z1 - z0, m, 0)
        if c > z0:
            box((a + b) / 2, y + d / 2, z0, b - a, d, c - z0, m, 0)
        if e < z1:
            box((a + b) / 2, y + d / 2, e, b - a, d, z1 - e, m, 0)
        x = b
    if x < x1:
        box((x + x1) / 2, y + d / 2, z0, x1 - x, d, z1 - z0, m, 0)


def zacken(x, y, z, w, h, seed=0, m=None):
    """Glasreste, die ringsum im Rahmen stecken; Mitte offen."""
    r = random.Random(seed)
    n = 30
    V, F = [], []
    for i in range(n):
        a = i / n * 2 * math.pi + r.uniform(-.06, .06)
        c, s = math.cos(a), math.sin(a)
        k = min(w / 2 / max(abs(c), 1e-6), h / 2 / max(abs(s), 1e-6))
        q = r.uniform(.5, .66) if i % 2 else r.uniform(.84, .95)
        if i % 7 == 3:
            q = .97
        V += [(x + c * k, y, z + h / 2 + s * k), (x + c * k * q, y, z + h / 2 + s * k * q)]
    for i in range(n):
        a, b = i * 2, (i + 1) % n * 2
        F.append((a, b, b + 1, a + 1))
    o = mesh(V, F, m or mat('#d8f3ff', .15, emit=.32), 'zacken')
    s = o.modifiers.new('s', 'SOLIDIFY')
    s.thickness = .008
    return o


def scherben(x0, y0, x1, y1, z, n, r=.09):
    ms = [mat('#e2f7ff', .12, emit=.4), mat('#a9dcf4', .12, emit=.25)]
    for i in range(n):
        x, y, q = random.uniform(x0, x1), random.uniform(y0, y1), r * random.uniform(.45, 1.2)
        a = random.random() * 6.28
        P = [(math.cos(a + b) * q * k, math.sin(a + b) * q * k) for b, k in ((0, 1.2), (2.2, .7), (3.9, .8))]
        o = prism([(0, 0), (P[1][0] - P[0][0], P[1][1] - P[0][1]), (P[2][0] - P[0][0], P[2][1] - P[0][1])], .012, ms[i % 2], (x, y, z + .035))
        o.rotation_euler = (math.pi / 2 + random.uniform(-.5, .5), random.uniform(-.4, .4), a)


def fenster(x, y, z, w, h, V, licht=None, laden=None, kasten=None, seed=0, rahmen='#fffaf0', vorhang=None):
    """Fenster vor geschlossener Wand (Aussenseite -y). V = Ansicht: nachts leuchtet es, morgens stecken nur noch Zacken im Rahmen."""
    fm = mat(rahmen, .5)
    if V == 'morgen':
        box(x, y, z, w, .05, h, mat('#33415f', .9), 0)
        for i in (-1, 1):
            zacken(x + i * w / 4, y - .04, z + .02, w / 2 - .06, h - .06, seed * 7 + i)
    else:
        g = mat(licht or '#ffd27a', .6, emit=1.25 if licht is None else .5) if V == 'nacht' else mat('#86c4e4', .12, emit=.2)
        box(x, y, z, w, .05, h, g, 0)
        if V == 'tag':
            prism([(-.05, 0), (.12, 0), (.42, h * .9), (.25, h * .9)], .004, mat('#d6f0ff', .2, emit=.4), (x - w * .3, y - .028, z + .05))
    if vorhang or V == 'nacht':
        c = mat(vorhang or '#f2a63c', .95, emit=.35 if V == 'nacht' and licht is None else 0)
        for s in (-1, 1):
            prism([(-s * .02, 0), (s * w * .2, 0), (s * w * .1, h * .45), (s * w * .27, h), (-s * .02, h)][::s], .01, c, (x - s * w / 2, y - .034, z))
    for dx in (-w / 2, w / 2):
        box(x + dx, y - .05, z - .03, .09, .14, h + .06, fm, .015)
    for zz in (z - .06, z + h - .03):
        box(x, y - .054, zz, w + .1, .155, .09, fm, .015)
    box(x, y - .05, z, .05, .1, h, fm, .01)
    if V != 'morgen':
        box(x, y - .054, z + h * .62, w, .1, .045, fm, .01)
    box(x, y - .12, z - .12, w + .24, .26, .07, fm, .015)
    if laden:
        for s in (-1, 1):
            q = min(.46, w * .4)
            box(x + s * (w / 2 + q / 2 + .07), y - .05, z - .04, q, .07, h + .08, mat(laden, .6), .02)
            for i in range(6):
                box(x + s * (w / 2 + q / 2 + .07), y - .09, z + .05 + i * (h - .06) / 6, q - .1, .02, (h - .06) / 6 * .72, mat(tint(laden, .84), .6), .006)
    if kasten:
        box(x, y - .3, z - .3, w + .04, .26, .21, mat('#b5653a', **HOLZ), .03)
        geranien(x - w * .46, x + w * .46, y - .31, z - .06, int(w * 11), kasten)
    if V == 'morgen':
        scherben(x - w * .5, y - .22, x + w * .5, y - .04, z - .06, 5, .07)


def dachflaeche(x0, x1, y, tief, z, rise, c, ueber=.45, reihen=9):
    """Satteldach, Traufe nach -y, aus runden Ziegelreihen; Giebel in Wandfarbe macht der Aufrufer."""
    D = tief / 2 + ueber
    sl = math.atan2(rise, tief / 2)
    L = D / math.cos(sl)
    ms = [mat(tint(c, k), .85, noise=.12, noise_scale=6) for k in (.9, 1.0, 1.08)]
    for r in range(reihen):
        t = (r + .5) / reihen * L
        n = int((x1 - x0) / .34)
        for i in range(n):
            o = box(x0 + (i + .5 + (.25 if r % 2 else -.25)) * (x1 - x0) / n, y - ueber + t * math.cos(sl), 0, (x1 - x0) / n - .012, L / reihen * 1.14, .07, random.choice(ms), .025, seg=2)
            o.location.z = z - ueber * math.tan(sl) + t * math.sin(sl) + .1
            o.rotation_euler = (sl - .07, 0, 0)
    o = box((x0 + x1) / 2, 0, 0, x1 - x0, L, .1, ms[0], .02)                                # hintere Haelfte
    o.location = ((x0 + x1) / 2, y + tief + ueber - D / 2, z - ueber * math.tan(sl) + L / 2 * math.sin(sl) + .06)
    o.rotation_euler = (-sl, 0, 0)
    f = cyl((x0 + x1) / 2, y + tief / 2, 0, .11, x1 - x0 + .06, ms[1], rot=(0, 90, 0), seg=16)
    f.location.z = z + rise + .12
    q = cyl((x0 + x1) / 2, y - ueber - .06, 0, .08, x1 - x0 + .1, mat('#a8653f', .4, .3), rot=(0, 90, 0), seg=16)
    q.location.z = z - ueber * math.tan(sl) + .02


# ---------- Gartenhaus von Tante Irmi ----------
GX0, GX1, GY0, GY1 = -4.0, -1.2, 2.3, 4.5         # Aussenmasse
GB, GH, GD = .16, 2.5, .34                        # Bodenhoehe, Wandhoehe, Wanddicke
TX0, TX1, TZ = -3.6, -2.6, 2.14                   # Tuer
FX0, FX1, FZ0, FZ1 = -2.4, -1.6, 1.08, 1.86       # Fenster


def gartenhaus(V):
    nacht, morgen = V == 'nacht', V == 'morgen'
    kern, creme = mat('#c94b38', .9), mat('#fff0d6', .7)
    rot = [mat(c, **HOLZ) for c in ('#e2583f', '#d84f39', '#ea634a')]
    mx = (GX0 + GX1) / 2
    B, T = GX1 - GX0, GY1 - GY0
    # dicke Waende, Boden, Decke
    L = ((TX0, TX1, GB, TZ), (FX0, FX1, FZ0, FZ1))
    wand(GX0 + .03, GX1 - .03, GY0 + .03, GD, .1, GH, kern, L)
    box(mx, GY1 - GD / 2, .1, B - .06, GD, GH - .1, mat('#ffd59a', .9), 0)
    for s, x in ((1, GX0 + .03 + GD / 2), (-1, GX1 - .03 - GD / 2)):
        box(x, (GY0 + GY1) / 2, .1, GD, T - .06, GH - .1, kern, 0)
        box(x + s * (GD / 2 + .01), (GY0 + GY1) / 2, .1, .02, T - .5, GH - .1, mat('#ffd59a', .9), 0)
    box(mx, (GY0 + GY1) / 2, 0, B - .1, T - .1, GB, mat('#b5703a', **HOLZ), 0)
    box(mx, (GY0 + GY1) / 2, GH - .02, B - .1, T - .1, .04, mat('#e8b070', **HOLZ), 0)
    # Bretter vorn (mit Aussparungen) und seitlich
    n = 14
    for i in range(n):
        a = GX0 + i * B / n
        c = a + B / n / 2
        st = [(.3, GH)]
        for l0, l1, z0, z1 in L:
            if l0 < c < l1:
                st = ([] if z0 <= .3 else [(.3, z0)]) + [(z1, GH)]
        for z0, z1 in st:
            box(c, GY0, z0, B / n - .008, .07, z1 - z0, rot[i % 3], .014)
    for x in (GX0, GX1):
        for i in range(11):
            box(x, GY0 + .1 + (i + .5) * (T - .1) / 11, .3, .07, (T - .1) / 11 - .008, GH - .3, rot[i % 3], .014)
    # Steinsockel
    for i in range(9):
        a = GX0 + i * B / 9 + B / 18
        if not TX0 - .1 < a < TX1 + .1:
            box(a, GY0 - .03, 0, B / 9 - .015, .16, .32, mat(tint('#c9b39a', random.choice([.9, 1, 1.08])), .9, noise=.12, noise_scale=8), .05)
    for x in (GX0, GX1):
        for i in range(5):
            box(x, GY0 + .2 + i * .46, 0, .16, .44, .32, mat(tint('#c9b39a', random.choice([.9, 1, 1.08])), .9, noise=.12, noise_scale=8), .05)
    # Giebel
    rh = 1.05
    prism([(-B / 2, 0), (B / 2, 0), (0, rh)], T - .02, kern, (mx, (GY0 + GY1) / 2, GH))
    for i in range(n):
        a, b = -B / 2 + i * B / n + .004, -B / 2 + (i + 1) * B / n - .004
        za, zb = rh * (1 - abs(a) / (B / 2)), rh * (1 - abs(b) / (B / 2))
        prism([(a, 0), (b, 0), (b, max(zb, .002)), (a, max(za, .002))], .07, rot[i % 3], (mx, GY0, GH))
    box(mx, GY0 - .03, GH - .07, B + .06, .09, .13, creme, .02)
    hz = [(.17 * math.sin(t) ** 3, .0106 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in [i / 28 * 6.2832 for i in range(28)]]
    prism([(p * 1.32, q * 1.32) for p, q in hz], .03, creme, (mx, GY0 - .045, GH + .44))
    prism(hz, .03, mat('#ffcf6a', emit=1.5) if nacht else mat('#5a3140'), (mx, GY0 - .06, GH + .44))
    # Dach
    ang = math.atan2(rh, B / 2)
    X = B / 2 + .34
    Ls = X / math.cos(ang)
    tm = [mat(tint('#2f8a8c', k), .8, noise=.1) for k in (.9, 1, 1.1)]
    for s in (-1, 1):
        for k in range(7):
            q = (k + .5) / 7
            for j in range(9):
                o = box(0, 0, 0, Ls / 7 * 1.16, (T + .7) / 9 - .01, .07, random.choice(tm), .025, seg=2)
                o.location = (mx + s * X * q, GY0 - .35 + (j + .5) * (T + .7) / 9, GH + rh - math.tan(ang) * X * q + .1)
                o.rotation_euler = (0, s * (ang - .07), 0)
        o = box(0, 0, 0, Ls + .06, .07, .16, creme, .02)                                       # Ortgang
        o.location = (mx + s * X / 2, GY0 - .36, GH + rh - math.tan(ang) * X / 2 + .02)
        o.rotation_euler = (0, s * ang, 0)
    f = cyl(mx, (GY0 + GY1) / 2, 0, .09, T + .74, tm[1], rot=(90, 0, 0), seg=16)
    f.location.z = GH + rh + .12
    # Schornstein
    kx, ky = mx + .82, 3.6
    for i in range(9):
        for j in (0, 1):
            box(kx + (j - .5) * .21 + (.05 if i % 2 else -.05), ky, 2.75 + i * .135, .2, .4, .125, mat(tint('#c9694a', random.choice([.9, 1, 1.1])), .9, noise=.1), .02)
    box(kx, ky, 3.96, .56, .52, .09, mat('#efdcc0', .9), .025)
    cyl(kx, ky, 4.05, .13, .22, mat('#d9804f', .8), r2=.11, bevel=.015)
    # Tuerrahmen, Tritt, Tuer
    for x in (TX0 - .03, TX1 + .03):
        box(x, GY0 - .03, GB, .13, .16, TZ - GB + .1, creme, .02)
    box((TX0 + TX1) / 2, GY0 - .04, TZ + .0, TX1 - TX0 + .3, .18, .14, creme, .025)
    tx = (TX0 + TX1) / 2
    box(tx, GY0 - .24, 0, 1.36, .5, GB, mat('#d9c3a4', .9, noise=.12, noise_scale=5), .04)
    box(tx, GY0 + .16, GB - .02, TX1 - TX0, .4, .025, mat('#8a5230', **HOLZ), .005)
    gelb, gelb2 = mat('#ffbf3a', .55, wood=True), mat('#f0a92a', .55)
    with neu() as t:                                                                        # Tuerblatt: Angel links bei x = 0
        w, h = TX1 - TX0 - .05, TZ - GB - .03
        for i in range(5):
            box((i + .5) * w / 5, 0, .02, w / 5 - .008, .06, h, gelb, .012)
        for sy in (-1, 1):
            for z in (.2, h - .32):
                box(w / 2, sy * .04, z, w - .06, .03, .13, gelb2, .01)
        box(w / 2, -.045, 1.12, .38, .03, .42, creme, .015)                                   # Guckfensterchen
        if morgen:
            box(w / 2, -.055, 1.17, .28, .03, .32, mat('#33415f'), 0)
            zacken(w / 2, -.075, 1.17, .28, .32, 5)
        else:
            box(w / 2, -.055, 1.17, .28, .03, .32, mat('#ffd27a', emit=1.25) if nacht else mat('#86c4e4', .15, emit=.2), 0)
        ball(w - .1, -.075, .98, .04, mat('#8a4b2d', .4), sub=3); ball(w - .1, .075, .98, .04, mat('#8a4b2d', .4), sub=3)
        for z in (.26, h - .26):
            box(.12, -.062, z, .24, .015, .05, '#5a3420', .005)
    gruppe(t.o, TX0 + .025, GY0 + .02, -118 if morgen else 0)
    for o in t.o:
        o.parent.location.z = GB
    # Fenster: tiefe Laibung, innen Vorhaenge
    fx = (FX0 + FX1) / 2
    for x in (FX0 - .03, FX1 + .03):
        box(x, GY0 - .03, FZ0 - .04, .12, .15, FZ1 - FZ0 + .08, creme, .02)
    box(fx, GY0 - .035, FZ1, FX1 - FX0 + .24, .16, .13, creme, .025)
    box(fx, GY0 - .09, FZ0 - .1, FX1 - FX0 + .3, .3, .09, creme, .025)
    box(fx, GY0 + .2, FZ0 - .01, FX1 - FX0, .3, .02, creme, 0)
    gy = GY0 + .2
    fr = mat('#fffaf0', .5)
    for x in (FX0 + .03, FX1 - .03, fx):
        box(x, gy, FZ0, .055, .06, FZ1 - FZ0, fr, .01)
    for z in (FZ0 + .01, FZ1 - .06):
        box(fx, gy - .004, z, FX1 - FX0, .066, .05, fr, .01)
    if morgen:
        for s in (-1, 1):
            zacken(fx + s * .19, gy, FZ0 + .05, .34, FZ1 - FZ0 - .1, 11 + s)
        scherben(FX0 - .2, GY0 - .85, FX1 + .25, GY0 - .3, 0, 26, .085)
        scherben(FX0, GY0 - .15, FX1, GY0 + .1, FZ0 - .01, 7, .06)
    else:
        box(fx, gy, FZ0 + .38, FX1 - FX0, .05, .035, fr, .006)
        if nacht:
            box(fx, gy + .03, FZ0, FX1 - FX0, .01, FZ1 - FZ0, mat('#ffcf74', emit=1.1), 0)
        else:
            box(fx, gy + .03, FZ0, FX1 - FX0, .01, FZ1 - FZ0, mat('#7fbfe0', .12, emit=.15), 0)
            prism([(-.05, 0), (.08, 0), (.3, .68), (.17, .68)], .004, mat('#d6f0ff', .2, emit=.4), (fx - .24, gy + .015, FZ0 + .05))
    vh = mat('#f4f0ff' if not nacht else '#ffb65a', .95, emit=.5 if nacht else .05)
    for s in (-1, 1):
        prism([(0, 0), (s * .15, 0), (s * .08, .33), (s * .3, .78), (0, .78)][::s], .012, vh, (fx - s * .4, gy + (.015 if not morgen else .06), FZ0))
    box(fx, GY0 - .3, FZ0 - .3, FX1 - FX0 + .16, .28, .24, mat('#2f8a8c', **HOLZ), .03)               # Blumenkasten
    geranien(FX0 - .02, FX1 + .02, GY0 - .31, FZ0 - .03, 20, ('#ffd23e', '#ffffff', '#ff7fa0'))
    # Laterne rechts neben der Tuer
    lx, ly, lz = -2.47, GY0 - .3, 2.12
    st = '#39415c'
    tube([(lx, GY0 - .03, lz + .05), (lx, GY0 - .06, lz + .2), (lx, ly, lz + .22), (lx, ly, lz + .13)], .017, st)
    cyl(lx, ly, lz + .06, .1, .08, st, r2=.02, seg=6, smooth=False)
    cyl(lx, ly, lz - .15, .062, .21, mat('#ffe09a', emit=4 if nacht else .5), r2=.078, seg=16)
    cyl(lx, ly, lz - .18, .085, .035, st, seg=6, smooth=False)
    if nacht:
        point(lx, ly - .1, lz - .28, 26, '#ffb964', .12)
        point(-2.0, GY0 - .55, 1.5, 7, '#ffc46e', .25)
    # Stube: Lampe, Regal, Bett, Bild (morgens durch die offene Tuer zu sehen)
    if not morgen:
        return
    iy = GY1 - GD - .02
    box(-3.0, iy - .12, 1.5, 1.05, .22, .05, mat('#8a5230', **HOLZ), .01)
    for i, c in enumerate(('#2f8fdc', '#ffc23e', '#f2473f', '#37a86b', '#fff0dc')):
        cyl(-3.4 + i * .19, iy - .13, 1.55, .055, .13, mat(c, .4), r2=.065, bevel=.006, seg=20)
    box(-3.0, iy - .3, GB, 1.2, .6, .42, mat('#8a5230', **HOLZ), .03)
    box(-3.0, iy - .3, .56, 1.18, .62, .16, mat('#9a5fd6', .95), .06)
    for i in range(4):
        box(-3.42 + i * .28, iy - .3, .69, .13, .63, .04, mat(['#ffd23e', '#ff7fab'][i % 2], .95), .015)
    cyl(-2.1, 3.55, GB, .16, .5, mat('#ffc23e', .6), bevel=.02); cyl(-2.1, 3.55, .66, .025, .2, '#8a4b2d'); cyl(-2.1, 3.55, .84, .17, .2, mat('#ffe2a0', emit=1.2), r2=.1)
    rug(tx, 3.1, .42, .28, '#2f8a8c', '#ffd9a0')
    for o in bpy.context.scene.objects[-3:]:
        o.location.z += GB
    point(tx, 3.2, 2.2, 17, '#ffd08a', .2)


def gartenbank(x, y, rot):
    with neu() as b:
        bench(0, 0, 0, c='#3f9f98', leg='#fff0d6', w=1.45)
        for s in (-.36, .36):
            box(s, .19, .5, .36, .1, .32, mat('#ffc23e' if s < 0 else '#ff7fab', .95), .05)
    gruppe(b.o, x, y, rot)


# ---------- Haus Quast ----------
QX0, QX1, QY, QH = 2.0, 8.8, 6.0, 5.45
W0, W1, Z0, Z1 = 3.8, 5.4, 3.15, 4.65           # Schlafzimmerfenster (offen)
QBODEN = 2.5                                     # Zimmerboden dahinter (Kopf und Brust ueber dem Brett)
PODEST = .42                                     # Holzpodest hinter der Hecke, auf dem Herr Quast steht


def haus_quast(V):
    nacht, morgen = V == 'nacht', V == 'morgen'
    WALL = mat('#7f9cc0', .9, noise=.05, noise_scale=2.2, bump=.05)
    creme, fr = mat('#fff0d8', .7), mat('#fffaf0', .5)
    wx, mx, T = (W0 + W1) / 2, (QX0 + QX1) / 2, 6.0
    wand(QX0, QX1, QY, .3, 0, QH, WALL, ((W0, W1, Z0, Z1),))
    for x in (QX0 + .15, QX1 - .15):
        box(x, QY + T / 2 + .15, 0, .3, T - .3, QH, WALL, 0)
    box(mx, QY + T, 0, QX1 - QX0, .2, QH, WALL, 0)
    prism([(-T / 2, 0), (T / 2, 0), (0, 2.3)], QX1 - QX0 - .02, WALL, (mx, QY + T / 2, QH - .02), (0, 0, 90))
    dachflaeche(QX0 - .3, QX1 + .3, QY, T, QH, 2.3, '#a34a4c')
    box(QX1 - 1.4, QY + 3.6, QH + 1.4, .6, .6, 1.7, mat('#c9764a', noise=.15), .04); box(QX1 - 1.4, QY + 3.6, QH + 3.1, .74, .74, .1, creme, .02)
    box(mx, QY - .03, 0, QX1 - QX0 + .08, .1, .5, mat('#5a6a88', .9, noise=.1), .03)
    box(mx, QY - .02, 2.36, QX1 - QX0 + .06, .1, .13, creme, .02)
    for s, x in ((-1, QX0), (1, QX1)):
        for i in range(11):
            w = .4 if i % 2 else .27
            box(x - s * w / 2 + s * .03, QY - .01, .52 + i * .445, w, .08, .41, creme, .025)
    # das offene Fenster
    for x in (W0 + .035, W1 - .035):
        box(x, QY + .06, Z0, .07, .14, Z1 - Z0, fr, .012)
    for z, h in ((Z0, .05), (Z1 - .08, .08)):
        box(wx, QY + .063, z, W1 - W0, .13, h, fr, .012)
    box(wx, QY - .04, Z1, W1 - W0 + .4, .16, .17, creme, .025)
    box(wx, QY - .1, Z0 - .1, W1 - W0 + .36, .36, .1, creme, .025)
    box(wx, QY + .24, Z0 - .035, W1 - W0 + .2, .3, .045, mat('#b5703a', **HOLZ), .012)               # Innenbrett
    for s, x in ((1, W0), (-1, W1)):                                                            # Fluegel, nach aussen aufgeschlagen
        with neu() as f:
            w, h = .76, Z1 - Z0 - .1
            for a in (.035, w - .035):
                box(a, 0, 0, .07, .05, h, fr, .01)
            for z in (0, h - .07, h * .62):
                if z != h * .62 or not morgen:
                    box(w / 2, 0, z, w, .054, .07, fr, .01)
            if morgen:
                zacken(w / 2, 0, .06, w - .12, h - .12, 21 + s)
            else:
                box(w / 2, 0, .06, w - .12, .012, h - .12, mat('#a6dcf5' if not nacht else '#5c7fd0', .12, emit=.25, alpha=.95), 0)
                gl = mat('#c9ecfb', .2, emit=.35) if not nacht else mat('#7f9fe4', .2, emit=.35)
                for a, c in ((.2, .11), (.36, .035)):
                    prism([(0, 0), (c, 0), (c + .2, h - .2), (.2, h - .2)], .02, gl, (w * a, 0, .1))
        gruppe(f.o, x, QY - .05, -158 if s == 1 else 0)
        if s == -1:                                                                             # rechts: spiegelbildlich
            for o in f.o:
                o.parent.rotation_euler.z = math.radians(-22)
        for o in f.o:
            o.parent.location.z = Z0 + .05
    # Zimmer dahinter
    RL, RR, RB, RD = QX0 + .3, 7.3, 10.0, 5.2
    iw = mat('#e2a45c' if not nacht else '#e8a65a', .95, noise=.04)
    yy, ty = (QY + .3 + RB) / 2, RB - QY - .3
    box((RL + RR) / 2, RB + .05, QBODEN, RR - RL, .1, RD - QBODEN, iw, 0)
    for x in (RL - .04, RR + .05):
        box(x, yy, QBODEN, .1, ty, RD - QBODEN, iw, 0)
    box((RL + RR) / 2, yy, QBODEN - .1, RR - RL, ty, .1, mat('#9a6238', **HOLZ), 0)
    box((RL + RR) / 2, yy, RD, RR - RL, ty, .08, mat('#f3dfc0', .9), 0)
    for i in range(16):
        box(RL + .16 + i * .32, RB - .01, QBODEN, .1, .012, RD - QBODEN, mat('#d6924b', .95), 0)
    # Regal voller gleicher Hefte: das Laermprotokoll seit neun Jahren
    sx = 4.05
    box(sx, RB - .2, QBODEN, 1.9, .34, .06, mat('#7a4326', **HOLZ), .01)
    for x in (sx - .95, sx, sx + .95):
        box(x, RB - .2, QBODEN, .05, .36, 2.5, mat('#7a4326', **HOLZ), .01)
    for lv in range(6):
        z = QBODEN + .06 + lv * .4
        box(sx, RB - .2, z + .34, 1.9, .35, .05, mat('#7a4326', **HOLZ), .008)
        for i in range(20):
            if (lv, i) not in ((3, 13), (3, 14), (4, 6)):
                x = sx - .87 + i * .0915 + (.02 if i > 9 else -.02)
                box(x, RB - .24, z, .076, .24, .285, mat('#2f6fd6' if lv % 2 else '#d9483a', .7), .006)
                box(x, RB - .363, z + .17, .045, .008, .07, '#fff6e6', 0)
    # Wanduhr (nachts 23:16), Bild, Bett, Stehlampe
    ux, uz = 5.62, 4.35
    cyl(ux, RB - .05, uz, .26, .06, mat('#7a4326', .5), rot=(90, 0, 0)).location.z = uz
    cyl(ux, RB - .09, uz, .22, .03, mat('#fff8e8', emit=.15), rot=(90, 0, 0)).location.z = uz
    hh, mm = (23, 16) if nacht else (7, 2)
    for a, l, r in ((hh % 12 * 30 + mm * .5, .11, .013), (mm * 6, .17, .009)):
        a = math.radians(a)
        tube([(ux, RB - .115, uz), (ux + math.sin(a) * l, RB - .115, uz + math.cos(a) * l)], r, '#2f3550')
    box(6.4, 9.1, QBODEN, 1.4, 1.7, .4, mat('#7a4326', **HOLZ), .04); box(6.4, RB - .1, QBODEN, 1.5, .1, 1.1, mat('#7a4326', **HOLZ), .05)
    box(6.4, 9.0, 2.65, 1.34, 1.66, .2, mat('#4f7fbf', .95), .07); box(6.4, 9.62, 2.8, .9, .4, .16, mat('#fff6e6', .95), .07)
    # Schreibtischlampe auf dem Innenbrett rechts
    lx, ly, m = 5.24, QY + .28, mat('#2f9a5a', .35)
    cyl(lx, ly, Z0 + .01, .1, .03, m, bevel=.008)
    tube([(lx, ly, Z0 + .03), (lx + .1, ly, Z0 + .27), (lx - .1, ly, Z0 + .52)], .014, mat('#d9b04a', .3, .6))
    o = cyl(lx - .15, ly, Z0 + .43, .13, .16, m, r2=.045, bevel=.006); o.rotation_euler = (0, math.radians(28), 0)
    ball(lx - .19, ly, Z0 + .44, .055, mat('#fff0b8', emit=6 if nacht else .6), sub=3)
    kx = W1 - .1                                                                              # ein einziger, sehr aufrechter Kaktus
    cyl(kx, QY - .08, Z0 + .01, .07, .11, mat('#d9693a', .8), r2=.09, bevel=.008); ball(kx, QY - .08, Z0 + .22, .075, mat('#3f9a4a', .8, noise=.3, noise_scale=20), scale=(1, 1, 1.5), sub=3)
    ball(kx, QY - .08, Z0 + .34, .025, '#ff7fab', sub=2)
    for s in (-1, 1):                                                                           # Vorhaenge
        for i in range(4):
            cyl(wx + s * (.72 + i * .07), QY + .5 + (i % 2) * .03, QBODEN + .1, .05, 2.62, mat('#3f6fb0', .95), r2=.04, seg=16)
    q = tube([(wx - 1.1, QY + .5, 4.98), (wx + 1.1, QY + .5, 4.98)], .025, '#8a5a33')
    if nacht:
        point(lx - .3, ly + .25, Z0 + .5, 13, '#ffca78', .1)
        area(wx, 8.0, 5.1, 1.6, 42, '#ffd9a0')
    else:
        area(wx, 7.9, 5.1, 1.6, 34, '#fff0d8')
    # uebrige Fenster und Tuer
    fenster(7.35, QY - .02, Z0 + .1, 1.0, 1.3, V, '#4a66b0', '#a34a4c', seed=2)
    fenster(2.72, QY - .02, .82, .8, 1.2, V, '#4a66b0', seed=3); fenster(4.9, QY - .02, .82, 1.3, 1.2, V, None, '#a34a4c', seed=4)
    dx = 7.4
    box(dx, QY - .05, .1, 1.1, .12, 2.12, creme, .03); box(dx, QY - .1, .12, .9, .08, 2.0, mat('#7a4326', .5, wood=True), .03)
    box(dx, QY - .15, 1.35, .5, .03, .5, mat('#ffd27a', emit=1.2) if nacht else mat('#33415f' if morgen else '#86c4e4', .2, emit=0 if morgen else .2), .02)
    if morgen:
        zacken(dx, QY - .175, 1.35, .5, .5, 41)
    box(dx, QY - .35, 0, 1.4, .7, .12, '#d9c3a4', .03)
    cyl(QX1 - .5, QY - .14, 0, .05, QH - .3, mat('#a8653f', .4, .3))
    # Podest aus Latten, damit er ueber die Hecke sehen kann
    for i in range(5):
        box(3.4, 5.13 + i * .125, PODEST - .05, 1.5, .115, .05, mat(('#c98a4a', '#b97a3e')[i % 2], **HOLZ), .012)
    for a in (2.75, 4.05):
        for b in (5.14, 5.6):
            box(a, b, 0, .09, .09, PODEST - .05, mat('#8a5230', **HOLZ), .012)
    # Schild ueber der Hecke
    box(6.15, 5.42, 0, .07, .07, 1.85, mat('#8a5230', **HOLZ), .01)
    box(6.15, 5.36, 1.42, .86, .05, .46, mat('#fff6e0', .6), .04); box(6.15, 5.345, 1.45, .8, .035, .4, mat('#d9483a', .6), .035); box(6.15, 5.335, 1.475, .75, .03, .35, mat('#fff6e0', .6), .03)
    text('BITTE', 6.15, 5.315, 1.735, .15, '#2f3550', extrude=.004); text('LEISE!', 6.15, 5.315, 1.58, .17, '#d9483a', extrude=.004)
    if morgen:
        scherben(W0 - .4, QY - .24, W1 + .4, QY + .04, Z0, 9, .08); scherben(2.4, 5.2, 8.4, 5.85, 0, 30, .1)


# ---------- Haus der Familie: vor Ort Front nach -y gebaut, dann nach +x gedreht (Welt-y = 4 + x) ----------
FY, FZ_DU = 4.0, 3.2


def haus_familie(V):
    nacht, morgen = V == 'nacht', V == 'morgen'
    with neu() as g:
        B, T, H = 7.0, 5.0, 5.4
        WALL, creme = mat('#ea3a6c', .9, noise=.05, noise_scale=2.2, bump=.05), mat('#fff0d8', .7)
        box(0, T / 2, 0, B, T, H, WALL, .02)
        prism([(-T / 2, 0), (T / 2, 0), (0, 2.2)], B - .02, WALL, (0, T / 2, H - .02), (0, 0, 90))
        dachflaeche(-B / 2 - .3, B / 2 + .3, 0, T, H, 2.2, '#5b608c')
        box(1.9, 3.3, H + 1.3, .7, .6, 1.7, mat('#c9764a', noise=.15), .04)
        box(0, -.03, 0, B + .08, .1, .5, mat('#8f5a6a', .9, noise=.12, noise_scale=5), .03)
        box(0, -.02, 2.66, B + .06, .09, .14, creme, .02)
        for s in (-1, 1):
            for i in range(11):
                w = .42 if i % 2 else .28
                box(s * (B / 2 - w / 2 + .03), -.01, .52 + i * .44, w, .08, .4, creme, .025)
        kb = ('#f0405a', '#ffffff', '#ff7fa0')
        fenster(0, -.02, FZ_DU, 1.3, 1.45, V, '#6c8ee0', '#fff0d2', ('#ffd23e', '#ffffff', '#ff8a3a'), 31, vorhang='#e2453a' if not nacht else None)     # DU
        fenster(-2.35, -.02, 3.2, 1.1, 1.4, V, None, '#fff0d2', kb, 32); fenster(2.35, -.02, 3.2, 1.1, 1.4, V, '#4a66b0', '#fff0d2', kb, 33)
        fenster(-2.35, -.02, .95, 1.2, 1.3, V, None, '#fff0d2', None, 34); fenster(2.35, -.02, .95, 1.2, 1.3, V, None, '#fff0d2', None, 35)
        # Gartentuer mit Stufe und Vordach
        box(0, -.05, .14, 1.12, .12, 2.15, creme, .03); box(0, -.1, .16, .94, .08, 2.02, mat('#2f9a94', .5), .03)
        if morgen:
            box(0, -.15, 1.1, .6, .03, .85, mat('#33415f'), 0); zacken(0, -.175, 1.1, .6, .85, 36)
        else:
            box(0, -.15, 1.1, .6, .03, .85, mat('#ffd27a', emit=1.25) if nacht else mat('#86c4e4', .15, emit=.2), .02)
        ball(.36, -.18, 1.0, .045, mat('#ffd23e', .3, .6))
        box(0, -.4, 0, 1.6, .8, .14, '#d9b48c', .03)
        o = box(0, -.45, 2.42, 1.7, 1.0, .1, mat('#5b608c', noise=.2, noise_scale=8), .03); o.rotation_euler = (math.radians(14), 0, 0)
        cyl(B / 2 - .55, -.16, 0, .05, H, mat('#a8653f', .4, .3))
        if morgen:
            for x in (0, -2.35, 2.35):
                scherben(x - .8, -1.0, x + .8, -.2, 0, 14, .1)
    gruppe(g.o, -8.0, FY, 90)
    if nacht:
        point(-7.3, FY, 2.2, 14, '#ffbe6e', .2)


# ---------- Himmel ----------
def richtung(az, el, d=150):
    """Punkt am Himmel, az in Grad (0 = +y, + = rechts), von der Kamera der Totale aus."""
    a, e = math.radians(az), math.radians(el)
    return (math.sin(a) * math.cos(e) * d, -8 + math.cos(a) * math.cos(e) * d, math.sin(e) * d)


def nur_kamera(o):
    o.visible_diffuse = o.visible_glossy = o.visible_shadow = False
    return o


def nachthimmel():
    _sun((48, 0, 32), 1.35, '#a9bcff', 3)
    _world('#16205e', '#4a5cb8', 1.05)
    mx, my, mz = richtung(-3.5, 19.5)
    nur_kamera(ball(mx, my, mz, 5.6, mat('#fff3c4', 1, emit=1.0), sub=5))
    for dx, dz, r in ((-1.9, 1.5, 1.1), (1.5, -.6, .8), (-.4, -2.6, .9), (2.4, 2.2, .55), (-3.2, -1.0, .5)):
        nur_kamera(ball(mx + dx, my - 5.2 + (dx * dx + dz * dz) * .1, mz + dz, r, mat('#efd99a', 1, emit=.75), scale=(1, .25, 1), sub=3))
    for r_, a_ in ((8.2, .16), (11.5, .09)):                                                     # Hof
        o = nur_kamera(cyl(0, 0, 0, r_, .02, mat('#fff0c0', 1, emit=.9, alpha=a_), seg=64))
        o.location = richtung(-3.5, 19.5, 158 + r_)
        o.rotation_euler = (Vector(o.location) - Vector((0, -8, 0))).to_track_quat('Z', 'Y').to_euler()
    sm = [mat('#ffffff', 1, emit=1.0), mat('#ffeeb8', 1, emit=1.0)]
    r = random.Random(4)
    for i in range(260):
        az, el = r.uniform(-62, 66), r.uniform(6, 48)
        if math.hypot((az + 3.5) * .93, el - 19.5) < 5.5:
            continue
        nur_kamera(ball(*richtung(az, el, 170), r.choice((.2, .26, .32, .4, .55)), sm[i % 3 == 0], sub=2))


def bauen(V):
    nacht, morgen = V == 'nacht', V == 'morgen'
    reset(23)
    terrain(240, 200, mat('#76c04a', .95, color2='#5fae3b', noise_scale=1.1, bump=.2), 0, 60, 0, 0, .2, 8)
    lawn(-8, -4.5, 9.5, 5.2, 70, .085, ('#86d050', '#6abb42', '#579f38'))
    haus_familie(V); gartenhaus(V); haus_quast(V)
    # Hecken
    hecke(1.4, 9.0, 4.6, 1.16, .42, 1900)
    hecke(9.4, 13, 4.9, 1.25, .42, 200)
    hecke(-7.6, 1.2, 5.55, 1.5, .5, 620, '#458f3a')
    # Trittsteine: Gartentuer der Familie -> Gartenhaus, Abzweig zur Hecke
    steine([(-6.5, 3.2), (-5.75, 2.5), (-5.0, 1.85), (-4.2, 1.4), (-3.3, 1.35), (-2.3, 1.0), (-1.4, 1.35), (-.5, 1.95), (.4, 2.6), (1.25, 3.2)])
    # Baeume, Buesche
    for x, y, h, s, c in ((-5.4, 8.2, 5.4, 1.55, '#58aa3a'), (.2, 8.4, 5.0, 1.3, '#4f9e35'), (11.2, 6.4, 5.6, 1.6, '#58aa3a')):
        baum(x, y, h, s, c, zweige=False, blatt=620)
    baum(8.7, 1.9, 4.5, 1.2, '#4f9e35', r=.2, blatt=700)
    for i in range(12):                                                                         # Aepfel
        a = i * .55 + 3.1
        ball(8.7 + math.cos(a) * 1.75, 1.9 - abs(math.sin(a)) * 1.45, 3.1 + (i % 4) * .3, .1, mat('#e8352c', .4), sub=3)
    busch(-6.9, 5.0, .6, bl=('#ffffff', '#ffd0df')); busch(-.75, 4.85, .55, bl=('#ff7fab', '#f2527d')); busch(9.2, 3.6, .55, bl=('#ffd23e', '#fff0b0')); busch(-7.3, .3, .5, bl=('#b98cf0', '#e0c8ff'))
    gartenbank(-.25, 3.35, -14)
    # Regentonne, Giesskanne, Vogelhaus, Gemuesebeet
    rx, ry = -4.42, 2.75
    cyl(rx, ry, 0, .24, .74, mat('#3f7fd1', .6), r2=.27, bevel=.02)
    for z in (.12, .54):
        cyl(rx, ry, z, .268, .04, '#2c5a9a')
    gx, gy, gm = -1.45, 1.75, mat('#ffc23e', .45)
    cyl(gx, gy, 0, .12, .22, gm, r2=.105, bevel=.012); stab((gx + .09, gy, .07), (gx + .31, gy, .28), .02, gm); stab((gx + .29, gy, .26), (gx + .34, gy, .31), .022, gm, .05)
    tube([(gx - .1, gy, .19), (gx - .19, gy, .26), (gx - .11, gy, .34), (gx + .05, gy, .28), (gx + .06, gy, .21)], .013, gm)
    vx, vy = .95, 4.35
    cyl(vx, vy, 0, .04, 1.55, mat('#8a5230', **HOLZ)); box(vx, vy, 1.55, .5, .4, .04, mat('#b5703a', **HOLZ), .01)
    for s in (-1, 1):
        box(vx + s * .2, vy, 1.59, .03, .3, .24, mat('#fff0d6'), .006)
        o = box(vx + s * .14, vy, 1.86, .36, .46, .035, mat('#d9482f', .7), .01); o.rotation_euler = (0, s * math.radians(36), 0)
    box(-5.9, 4.35, 0, 1.7, .8, .22, mat('#a8693c', **HOLZ), .03); box(-5.9, 4.35, .2, 1.56, .66, .05, mat('#6b4028', .95, noise=.3), .02)
    for i in range(6):
        for j in range(2):
            x, y = -6.55 + i * .26, 4.2 + j * .3
            if i % 3 == 2:
                ball(x, y, .33, .1, mat('#e8453c', .5), sub=3); ball(x, y, .43, .06, mat('#5fae42', .9), lumpy=.3, sub=2)
            else:
                ball(x, y, .33, .13, mat('#8ed04b' if i % 3 else '#4fa03a', .85, noise=.3, noise_scale=9), lumpy=.35, sub=3)
    # Blumen
    blumenwiese(4.5, 3.9, 8.6, 4.15, 60, ('#ff5f7f', '#ffd23e', '#ffffff', '#b98cf0'), .3)
    blumenwiese(-1.1, 2.4, -.95, 2.6, 8, h=.3)
    blumenwiese(-7, -3.8, 8.5, 3.5, 110, frei=((-3.1, 1.2, .8), (3.2, 3.3, 1.2), (.3, .5, 1.0)))
    # rechter Rand: Lattenzaun, Buesche, Nachbarhaus gegenueber
    with neu() as z:
        n, m = 62, mat('#fff2dc', .7)
        for i in range(n + 1):
            prism([(-.058, 0), (.058, 0), (.058, .86), (0, .95), (-.058, .86)], .03, m, (-6.3 + i * .18, 0, .03), bevel=.008)
        for q in (.24, .66):
            box(-.7, .035, q, 11.3, .035, .09, m, .01)
    gruppe(z.o, 10.6, -.6, -90)
    for x, y, q, b in ((10.0, 2.6, .5, ('#ff7fab', '#ffd0df')), (10.1, -1.2, .6, ('#ffffff', '#fff0b0')), (12.4, .6, 1.0, None), (12.6, -3.4, 1.1, None), (13.0, 3.2, .9, None)):
        busch(x, y, q, bl=b)
    house(21.5, -1.5, 6.4, 5, 5.0, '#ffb98a', '#b3533a', -90, 2, 3, False, '#3f8f88', lit=.8 if nacht else 0)
    if morgen:
        with neu() as g:
            for f in range(2):
                for c in range(3):
                    x, zz = (c - 1) * 6.4 / 3, f * 2.5 + .8
                    box(x, -2.6, zz, .9, .06, 1.1, mat('#33415f'), 0); zacken(x, -2.66, zz, .92, 1.12, 50 + f * 3 + c)
        gruppe(g.o, 21.5, -1.5, -90)
    tree(15.6, 4.6, 5.4, '#4f9e35', s=1.4); tree(16.2, -7.4, 5.2, '#58aa3a', s=1.4)
    # Nachbarn und Huegel
    for x, y, wc, rc, sh in ((-3.4, 19, '#f7a48c', '#a9483a', '#fff0d8'), (13.6, 15, '#ffe09a', '#cf5638', '#3f7fd1'), (-13.5, 20, '#9fd2c0', '#d1573a', '#fff0d8')):
        house(x, y, 6.2, 5, 5.0, wc, rc, 0, 2, 3, False, sh)
        for f in range(2):
            for c in range(3):
                fx, fz = x + (c - 1) * 6.2 / 3, f * 2.5 + .8
                if nacht and (f + c + int(x)) % 4:
                    box(fx, y - 2.62, fz, .9, .06, 1.1, mat('#ffd27a', emit=1.2), 0)
                if morgen:
                    box(fx, y - 2.6, fz, .9, .06, 1.1, mat('#33415f'), 0); zacken(fx, y - 2.66, fz, .92, 1.12, int(x) + f * 3 + c)
    for hx, dy, a, b, c in ((-24, 6, 24, 7.0, '#7cc36a'), (6, 12, 30, 8.6, '#69b56e'), (36, 4, 22, 6.4, '#86c95f'), (62, -26, 18, 7.0, '#7cc36a'), (66, -52, 20, 7.6, '#69b56e')):
        ball(hx, 44 + dy, -1.5, 1, mat(c, 1, noise=.15, noise_scale=2), scale=(a, 8, b), sub=5)
    r = random.Random(3)
    for i in range(14):
        ball(-34 + i * 5.4 + r.uniform(-1, 1), 33 + r.uniform(-2, 2), 1.2, r.uniform(1.5, 2.3), mat('#4f9e4a', .95, noise=.3), lumpy=.3, sub=3)
    # Licht
    if nacht:
        nachthimmel()
    elif morgen:
        _sun((60, 0, 42), 3.9, '#ffc583', 2)
        _world('#6fb8ee', '#ffd9a8', .74)
        for x, z, s in ((-20, 30, 2.2), (26, 27, 2.0), (3, 43, 2.0)):
            wolke(x, 100, z, s)
    else:
        light_day(sun=(48, 0, 34), power=3.4, ambient=.72, sky='#4fa8f0', sky2='#cdeaff', soft=1.5)
        for x, z, s in ((-20, 31, 2.4), (22, 36, 2.6), (0, 46, 2.0)):
            wolke(x, 100, z, s)
    camera((.6, -9.3, 2.0), (.1, 4, 2.35), 25)
    render('e2b_garten', V, {
        'mitte': (.4, .6, 0), 'links': (-4.6, .4, 0), 'rechts': (3.2, .6, 0), 'vorne': (.4, -2.0, 0),
        'hausvorn': (-6.6, 1.2, 0), 'haustuer': (-7.5, 4.0, .14), 'dufenster': (-8.0, 4.0, FZ_DU),
        'tuer': (-3.1, 2.5, GB), 'stufe': (-3.1, 2.05, GB), 'tuervorn': (-3.05, 1.35, 0), 'gartenhausfenster': (-2.0, 1.75, 0), 'bank': (-.25, 3.2, .49), 'bankvorn': (-.1, 2.6, 0),
        'hecke_du': (3.2, 3.7, 0), 'hecke_quast': (3.4, 5.3, PODEST), 'heckerechts': (5.2, 3.7, 0),
        'quast': (4.65, 6.55, QBODEN), 'quastfenster': (4.6, 6.0, Z0)}, exposure=.42 if nacht else (-.1 if morgen else .02))


for _v in ('tag', 'nacht', 'morgen'):
    if WILL in (None, _v):
        bauen(_v)
