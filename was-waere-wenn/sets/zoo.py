"""Flamingo-Gehege im Zoo. a = Totale ueber den Teich, b = Guenthers Ecke, c = Gegenschuss auf die Besucher, d = Weg von der Seite."""
from bl import *
from mathutils import noise as mn, Matrix

reset(7)
WZ = -.3                    # Wasserspiegel
PC, PR = (0, 6.9), (9.2, 5.3)


# ---------- Helfer ----------
def smooth(a, b, x):
    t = max(0, min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def pond(x, y):
    """<1 im Teich, >1 an Land (Umriss leicht gewellt)."""
    dx, dy = (x - PC[0]) / PR[0], (y - PC[1]) / PR[1]
    r = (abs(dx) ** 2.7 + abs(dy) ** 2.7) ** (1 / 2.7)
    a = math.atan2(dy, dx)
    return r / (1 + .045 * math.sin(3 * a + .6) + .035 * math.sin(7 * a + 1.3))


def gz(x, y):
    """Gelaendehoehe."""
    k = pond(x, y)
    z = -.75 + .75 * smooth(.9, 1.13, k)
    if y > 9:
        z += .28 * smooth(1.08, 1.4, k)
    if y < .7:
        z = max(z, -.02 - .25 * smooth(.3, .9, y))
    return z


def mixc(a, b, t):
    return tuple(a[i] * (1 - t) + b[i] * t for i in range(3)) + (1,)


def vmat(rough=.95, bump=.3, scale=7, k=.22):
    m = bpy.data.materials.new('vc')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rough
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'Col'
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 5
    nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65
    r.color_ramp.elements[0].color = (1 - k, 1 - k, 1 - k, 1); r.color_ramp.elements[1].color = (1 + k * .4,) * 3 + (1,)
    nt.links.new(n.outputs[0], r.inputs['Fac'])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'
    mx.inputs[0].default_value = 1
    nt.links.new(at.outputs['Color'], mx.inputs[6]); nt.links.new(r.outputs['Color'], mx.inputs[7])
    nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump
    nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def field(x0, x1, y0, y1, step, zf, cf, m):
    nx, ny = int((x1 - x0) / step), int((y1 - y0) / step)
    vs, cs = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x, y = x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny
            vs.append((x, y, zf(x, y))); cs.append(cf(x, y))
    fs = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    me = bpy.data.meshes.new('f'); me.from_pydata(vs, [], fs)
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', [c for q in cs for c in q])
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new('f', me)
    bpy.context.scene.collection.objects.link(ob); me.materials.append(m)
    return ob


def tris(vs, fs, m, sm=False):
    me = bpy.data.meshes.new('t'); me.from_pydata(vs, [], fs); me.materials.append(M(m))
    for p in me.polygons:
        p.use_smooth = sm
    ob = bpy.data.objects.new('t', me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def placed(fn, x, y, rot, z=0, s=1):
    """fn baut um den Ursprung, danach alles gemeinsam drehen/verschieben."""
    before = set(bpy.data.objects)
    fn()
    bpy.context.view_layer.update()
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        o.matrix_world = T @ o.matrix_world
    return new


def blades(pts, h, m, w=.02, bend=.25):
    """Halme: gebogene Blaetter mit 3 Segmenten."""
    vs, fs = [], []
    for x, y, z in pts:
        a, q = random.random() * 6.28, h * random.uniform(.6, 1.2)
        d = random.random() * 6.28
        bx, by = math.cos(d) * bend * q * random.random(), math.sin(d) * bend * q * random.random()
        dx, dy = math.cos(a) * w, math.sin(a) * w
        n = len(vs)
        for t in (0, .4, .75):
            k = 1 - t * .6
            vs += [(x + bx * t * t - dx * k, y + by * t * t - dy * k, z + q * t), (x + bx * t * t + dx * k, y + by * t * t + dy * k, z + q * t)]
        vs.append((x + bx, y + by, z + q))
        fs += [(n, n + 1, n + 3, n + 2), (n + 2, n + 3, n + 5, n + 4), (n + 4, n + 5, n + 6)]
    return tris(vs, fs, m)


def tufts(x0, y0, x1, y1, n, h=.13, cols=('#6fc23f', '#58ab38', '#8fd04a'), ok=lambda x, y: True):
    for c in cols:
        P = []
        for _ in range(n // len(cols)):
            x, y = random.uniform(x0, x1), random.uniform(y0, y1)
            if ok(x, y):
                for _ in range(5):
                    xx, yy = x + random.gauss(0, .035), y + random.gauss(0, .035)
                    P.append((xx, yy, gz(xx, yy) - .01))
        if P:
            blades(P, h, mat(c, .9), .012, .5)


def reeds(x, y, n=26, r=.4, h=1.1, tails=5):
    z = min(gz(x, y), WZ + .02)
    P = [(x + random.gauss(0, r * .5), y + random.gauss(0, r * .4), z) for _ in range(n)]
    blades(P[::2], h, mat('#5fae3c', .8), .022, .35); blades(P[1::2], h * .85, mat('#84c444', .8), .02, .45)
    for _ in range(tails):
        xx, yy, q = x + random.gauss(0, r * .45), y + random.gauss(0, r * .3), h * random.uniform(.95, 1.25)
        cyl(xx, yy, z, .009, q, '#6d9a3a', seg=6)
        cyl(xx, yy, z + q - .05, .032, .2, mat('#8a4f2a', .95), seg=12, bevel=.012)


def frondpart(vs, fs, o, az, L, up, droop, w=.3, n=16):
    ca, sa = math.cos(az), math.sin(az)

    def P(t):
        r = L * (t - .12 * t * t)
        return Vector((o[0] + ca * r, o[1] + sa * r, o[2] + L * (up * t - droop * t * t)))
    for i in range(n):
        t = (i + .6) / n
        p, q = P(t), P(min(1, t + .5 / n))
        f = (q - p).normalized()
        ln = w * L * math.sin(math.pi * (.12 + .85 * t)) * random.uniform(.9, 1.1)
        for s in (-1, 1):
            side = Vector((-sa * s, ca * s, -.38 - .25 * t))
            tip = p + side * ln + f * ln * .75
            mid = p + side * ln * .45 + f * ln * .5 + Vector((0, 0, .03 * L))
            b = f * (L / n * .62)
            k = len(vs)
            vs += [p - b * .5, p + b * .7, mid + b * .75, mid - b * .3, tip]
            fs += [(k, k + 1, k + 2, k + 3), (k + 3, k + 2, k + 4)]


def palm(x, y, h=3.2, L=1.7, lean=.35, n=11, c='#4fae3e', z=None):
    z = gz(x, y) if z is None else z
    a = random.random() * 6.28
    tm = [mat('#b3804a', .9, noise=.25), mat('#94653a', .9, noise=.25)]
    N = int(h / .17)
    for i in range(N):
        t = i / N
        cyl(x + math.cos(a) * lean * t * t, y + math.sin(a) * lean * t * t, z + h * t - .04, .115 - .035 * t, h / N + .05, tm[i % 2], r2=.145 - .04 * t, seg=14, bevel=.012)
    o = (x + math.cos(a) * lean, y + math.sin(a) * lean, z + h)
    for col, k0 in ((c, 0), ('#79c84c', 1)):
        vs, fs = [], []
        for i in range(k0, n, 2):
            frondpart(vs, fs, o, i / n * 6.28 + random.uniform(-.2, .2), L * random.uniform(.85, 1.1), random.uniform(.35, .75), random.uniform(.75, 1.0))
        for i in range(2):
            frondpart(vs, fs, o, random.random() * 6.28, L * .75, 1.0, .55)
        tris(vs, fs, mat(col, .7))
    for i in range(4):
        q = i * 1.57 + a
        ball(o[0] + math.cos(q) * .12, o[1] + math.sin(q) * .12, o[2] - .1, .085, '#a5652f', sub=2)


def banana(x, y, h=1.5, n=8, c='#54b344', c2='#86cf52', z=None):
    """Breitblaettrige Pflanze."""
    z = gz(x, y) if z is None else z
    for k0, col in ((0, c), (1, c2)):
        vs, fs = [], []
        for i in range(k0, n, 2):
            az = i / n * 6.28 + random.uniform(-.3, .3)
            ca, sa, L, up = math.cos(az), math.sin(az), h * random.uniform(.75, 1.1), random.uniform(1.0, 1.5)
            S = 9
            k = len(vs)
            for j in range(S + 1):
                t = j / S
                r, zz = L * .62 * t, L * (up * t - .75 * t * t)
                wd = .19 * L * max(0, math.sin(math.pi * max(0, (t - .22) / .78))) ** .6 + .012
                cx, cy = x + ca * (.05 + r), y + sa * (.05 + r)
                vs += [(cx - sa * wd, cy + ca * wd, z + zz + wd * .35), (cx, cy, z + zz), (cx + sa * wd, cy - ca * wd, z + zz + wd * .35)]
                if j:
                    q = k + j * 3
                    fs += [(q - 3, q - 2, q + 1, q), (q - 2, q - 1, q + 2, q + 1)]
        tris(vs, fs, mat(col, .5, noise=.18, noise_scale=3), True)


def rock(x, y, r=.4, c='#a89c90', z=None, flat=.65):
    z = min(gz(x, y), WZ + .1) if z is None else z
    o = ball(x, y, z + r * flat * .35, r, mat(c, .9, noise=.28, noise_scale=3, bump=.5), scale=(1.15, .9, flat), lumpy=.55, sub=4)
    o.rotation_euler = (0, 0, random.random() * 6)
    return o


def lily(x, y, r=.2, flower=None):
    pts = [(0, 0)] + [(math.cos(a) * r, math.sin(a) * r) for a in [.35 + i / 18 * 5.6 for i in range(19)]]
    o = prism(pts, .018, mat('#58b24a', .5, noise=.2), (x, y, WZ + .02), (90, 0, random.random() * 360))
    if flower:
        for i in range(8):
            a = i / 8 * 6.28
            q = ball(x + math.cos(a) * .06, y + math.sin(a) * .06, WZ + .08, .06, mat(flower), scale=(1, .5, .45), sub=2)
            q.rotation_euler = (0, -.6, a)
        ball(x, y, WZ + .1, .03, '#ffd23e', sub=2)


def blueten(balls, n, r, cols, top=-.2):
    """Blueten direkt auf die Oberflaeche von Laubkugeln setzen (Seite zur Kamera)."""
    k = 0
    while k < n:
        o = random.choice(balls)
        v = random.choice(o.data.vertices)
        p = Vector(o.location) + Vector([v.co[i] * o.scale[i] for i in range(3)])
        k += 1
        if v.normal.z > top and v.normal.y < .35 and all(q is o or sum(((p[i] - q.location[i]) / q.scale[i]) ** 2 for i in range(3)) > (q.dimensions[2] / q.scale[2] / 2.1) ** 2 for q in balls):
            ball(p.x, p.y, p.z, r, mat(random.choice(cols)), sub=2)


def shrub(x, y, r=.5, c='#5aa83c', n=4, fl=None):
    lm = mat(c, rough=.9, noise=.35, noise_scale=4, bump=.6)
    z = gz(x, y)
    B = []
    for i in range(n):
        o = ball(x + random.uniform(-r, r) * .8, y + random.uniform(-r, r) * .4, z + r * .5, r * random.uniform(.6, .85), lm, lumpy=.3); B.append(o)
    if fl:
        bpy.context.view_layer.update(); blueten(B, int(80 * r / .5), .042, [fl])


# ---------- Gelaende ----------
SAND, SAND2 = rgb('#f3d08c'), rgb('#c99a5c')
G1, G2 = rgb('#7cc644'), rgb('#5dae3a')


def gcol(x, y):
    k = pond(x, y)
    g = mixc(G2, G1, .5 + .5 * mn.noise(Vector((x * .5, y * .5, 2))))
    s = mixc(SAND2, SAND, smooth(.98, 1.03, k))
    return mixc(s, g, smooth(1.045, 1.13, k + .05 * mn.noise(Vector((x * 1.4, y * 1.4, 9)))))


field(-24, 24, -.1, 24, .15, gz, gcol, vmat())
field(-24, 24, -24, 0, .4, lambda x, y: -.04, lambda x, y: mixc(G2, G1, .5 + .5 * mn.noise(Vector((x * .4, y * .4, 2)))), vmat())


def water_mat():
    m = bpy.data.materials.new('wasser')
    m.use_nodes = True
    nt = m.node_tree
    L = nt.links
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .09
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'Col'
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.1; n.inputs['Detail'].default_value = 2
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1.5, 1)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    ad = nt.nodes.new('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'
    L.new(mp.outputs[0], n.inputs['Vector'])
    L.new(n.outputs[1], ad.inputs[0]); ad.inputs[1].default_value = (.5, .5, .5); L.new(mp.outputs[0], ad.inputs[2])
    v = nt.nodes.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = 1.9
    L.new(ad.outputs[0], v.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = .0; r.color_ramp.elements[1].position = .07
    r.color_ramp.elements[0].color = (1, 1, 1, 1); r.color_ramp.elements[1].color = (0, 0, 0, 1)
    L.new(v.outputs['Distance'], r.inputs['Fac'])
    mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .24
    L.new(r.outputs['Color'], mu.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    L.new(mu.outputs[0], mx.inputs[0]); L.new(at.outputs['Color'], mx.inputs[6]); mx.inputs[7].default_value = rgb('#c9fff2')
    L.new(mx.outputs[2], b.inputs['Base Color'])
    n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 3.2; n2.inputs['Detail'].default_value = 2
    L.new(mp.outputs[0], n2.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .16; bp.inputs['Distance'].default_value = .12
    L.new(n2.outputs[0], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


T1, T2, T3 = rgb('#9df0d8'), rgb('#2fc9c4'), rgb('#159fb8')


def wcol(x, y):
    k = pond(x, y) + .06 * mn.noise(Vector((x * .7, y * .7, 4)))
    return mixc(mixc(T3, T2, smooth(.25, .75, k)), T1, smooth(.8, 1.02, k))


field(-11, 11, .9, 13.2, .15, lambda x, y: WZ, wcol, water_mat())

# Weg: Platten + Randstein
for j in range(8):
    x = -17 + (j % 2) * .35
    while x < 17:
        w = random.choice([.55, .7, .85])
        c = random.choice(['#ecc78e', '#e3b878', '#f1d29c', '#dcae74', '#e8c088'])
        box(x + w / 2, -.28 - j * .54, -.06, w - .025, .515, .07 + random.uniform(0, .006), mat(c, .85, noise=.1), .018, seg=2)
        x += w
box(0, -2.1, -.1, 34, 4.4, .09, mat('#a9814f'), 0)
for x in [i * .62 - 17 for i in range(55)]:
    box(x, .13, -.12, .6, .24, .19, mat(random.choice(['#c9bcae', '#bdb0a4', '#d5c8b8']), .9, noise=.12), .03)
    box(x, -4.62, -.12, .6, .2, .17, mat(random.choice(['#c9bcae', '#bdb0a4', '#d5c8b8']), .9, noise=.12), .03)

# Gelaender (niedrig, Rundholz)
RAIL = []
wm = [mat('#b8743a', .8, noise=.3, noise_scale=5), mat('#a7652f', .8, noise=.3, noise_scale=5), mat('#c58144', .8, noise=.3, noise_scale=5)]
RY = .36
px = [-16 + i * 1.6 for i in range(21)]
for i, x in enumerate(px):
    RAIL.append(cyl(x, RY, -.03, .075, .65, wm[0], r2=.07, seg=18, bevel=.02))
    RAIL.append(cyl(x, RY, .595, .076, .035, mat('#e6b878', .8), r2=.06, seg=18, bevel=.01))
    if i < 20:
        for z, r in ((.5, .05), (.24, .042)):
            RAIL.append(cyl(x + .8, RY + random.uniform(-.015, .015), z - .8, r, 1.66, random.choice(wm), seg=14, rot=(0, 90 + random.uniform(-.6, .6), 0), bevel=.012))
    for z in (.5, .24):                       # Seilwicklung
        for k in range(3):
            RAIL.append(cyl(x, RY, z - .045 + k * .03, .084, .028, mat('#ecd6a0', .95), seg=18, bevel=.01))


# ---------- hinteres Ufer ----------
def wall(x0, x1, y, h=1.5, z=.2):
    cs = ['#b9a792', '#a89684', '#c8b7a0', '#9c8f86', '#bfa98c']
    box((x0 + x1) / 2, y + .12, z - .4, x1 - x0, .3, h + .3, mat('#7d6d5e'), 0)
    rows = int(h / .3)
    for j in range(rows):
        x = x0 - random.uniform(0, .3)
        while x < x1:
            w = random.uniform(.38, .72)
            box(x + w / 2, y + random.uniform(-.03, .02), z + j * .3, w - .035, .3, .275, mat(random.choice(cs), .95, noise=.15), .06)
            x += w
    x = x0
    while x < x1:
        box(x + .45, y, z + rows * .3, .88, .46, .12, mat(random.choice(['#d8c8b0', '#cdbda6']), .95, noise=.12), .04)
        x += .9


wall(-17, 17, 14.6)
for x in range(-16, 17, 2):                  # Blumen/Efeu ueber die Mauer
    if random.random() < .7:
        B = []
        for i in range(6):
            B.append(ball(x + random.uniform(-.45, .45), 14.42, 1.6 - random.random() * .55, random.uniform(.12, .24), mat('#4f9f3c', .9, noise=.35), scale=(1, .5, 1), lumpy=.3, sub=3))
        bpy.context.view_layer.update(); blueten(B, 26, .042, ['#ff7fb0', '#ffffff', '#ff5a8a'], -.6)


def hut():
    pl = ['#c98a4d', '#bb7b40', '#d59a5c']
    box(0, 0, 0, 2.3, 1.7, 1.55, mat('#8a5a30'), .02)
    for i in range(10):
        box(-1.12 + i * .249, -.88, 0, .235, .06, 1.6, mat(random.choice(pl), .8, wood=True), .012)
    for s in (-1, 1):
        for i in range(7):
            box(s * 1.18, -.75 + i * .25, 0, .06, .235, 1.6, mat(random.choice(pl), .8, wood=True), .012)
        cyl(s * 1.16, -.9, 0, .075, 1.62, mat('#8f5a2c', .8, noise=.3), seg=14)
    prism([(-1.15, 0), (1.15, 0), (0, .95)], 1.72, mat('#c48646', wood=True), (0, 0, 1.55))
    a = [(-.36, 0), (.36, 0), (.36, .75)] + [(math.cos(t) * .36, .75 + math.sin(t) * .36) for t in [i / 10 * 3.14 for i in range(1, 10)]] + [(-.36, .75)]
    prism([(p[0] * 1.24, p[1] * 1.07) for p in a], .06, mat('#fff0cf'), (0, -.92, 0))
    prism(a, .08, mat('#3d2716'), (0, -.93, 0))
    for i in range(5):                        # Strohdach in Lagen
        t = i / 5
        for s in (-1, 1):
            o = box(0, 0, 0, .58, 2.3 - .04 * i, .16, mat(['#e9b94e', '#dba63e'][i % 2], 1, noise=.35, noise_scale=14, bump=.8), .06)
            o.location = (s * (1.38 - t * 1.32), 0, 1.5 + t * 1.12)
            o.rotation_euler = (0, math.radians(s * 34), 0)
    cyl(0, 0, 1.55 + 1.12 - 1.18, .13, 2.36, mat('#c98f30', 1, noise=.3, bump=.6), seg=16, rot=(90, 0, 0), bevel=.03)


placed(lambda: (hut(), box(0, 0, -.5, 2.34, 1.72, .52, mat('#8f8478', .95, noise=.2), .05)), 7.0, 13.1, 14, z=.2)
placed(lambda: (box(0, 0, 0, .5, .3, .16, mat('#4aa3d8'), .03), box(0, 0, .1, .42, .22, .08, mat('#e7c98a', 1, noise=.3), .02)), 4.75, 12.95, 8, z=.05)

# Palmen & Gruen am Ufer
palm(-7.6, 12.9, 3.1, 1.9); palm(-9.2, 11.6, 2.4, 1.6); palm(8.9, 12.2, 3.3, 1.9); palm(-3.6, 13.6, 2.3, 1.45, lean=.2)
palm(10.6, 8.6, 2.6, 1.7); palm(-10.9, 8.3, 3.0, 1.8); palm(1.5, 13.75, 2.0, 1.25, lean=.15)
for x, y, h in ((-6.3, 12.75, 1.3), (-2.2, 13.2, 1.15), (-4.6, 12.9, 1.2), (3.6, 13.35, 1.2), (8.3, 11.6, 1.5), (9.7, 9.8, 1.4), (-9.7, 9.9, 1.5), (-10, 5.8, 1.3), (10.1, 5.6, 1.2)):
    banana(x, y, h)
for x, y, r, f in ((-8.4, 13.4, .6, '#ff7fb0'), (-1.0, 13.7, .45, '#ffd23e'), (.4, 13.5, .4, '#ff7fb0'), (2.6, 13.8, .5, None), (4.6, 13.9, .5, '#ff8f4a'), (10.2, 11, .7, None), (-5.4, 13.8, .55, None), (-11, 10.4, .8, '#ffd23e'), (11.4, 7.2, .8, None)):
    shrub(x, y, r, random.choice(['#5aa83c', '#4d9a3a', '#6cb83f']), 4, f)


def shore(ang, k=1.0):
    ca, sa = math.cos(ang), math.sin(ang)
    r = .3
    while pond(PC[0] + ca * r, PC[1] + sa * r) < k:
        r += .03
    return PC[0] + ca * r, PC[1] + sa * r


for i in range(46):                           # Steine rings ums Ufer
    a = i / 46 * 6.28 + random.uniform(-.05, .05)
    x, y = shore(a, 1.0 + random.uniform(-.015, .03))
    front = y < 3
    if front and random.random() < .3:
        continue
    rock(x, y, random.uniform(.13, .24) if front else random.uniform(.2, .46), random.choice(['#a89c90', '#b9ab9a', '#94908f', '#c2ae95']))
for a in (.55, .8, 1.1, 1.75, 2.1, 2.45, 2.75, 3.3, 3.7, 5.85, 6.2, .2):
    x, y = shore(a, .955)
    reeds(x, y, 30, .55, random.uniform(.9, 1.25))
for x, y, h in ((-5.6, 1.75, .75), (6.0, 1.8, .8), (-3.0, 1.55, .55), (3.4, 1.5, .5)):
    reeds(x, y, 20, .4, h, 0)
# Felsinsel und Seerosen am Rand (Mitte frei fuer Flamingos)
rock(-7.4, 7.9, .75, '#a89c90', WZ - .1); rock(-6.7, 7.6, .42, '#b9ab9a', WZ - .05); rock(-7.9, 7.35, .35, '#c2ae95', WZ - .05)
reeds(-7.6, 8.5, 26, .4, 1.1)
rock(7.9, 6.1, .55, '#b9ab9a', WZ - .1); rock(7.3, 5.8, .3, '#a89c90', WZ - .05)
for x, y, r, f in ((-7.6, 5.2, .26, '#ff9ac0'), (-7.1, 4.8, .2, None), (-7.9, 4.6, .22, None), (-6.8, 5.35, .17, None), (7.0, 9.5, .27, '#ffffff'), (7.5, 9.1, .2, None), (6.7, 9.0, .2, None), (7.4, 9.9, .2, '#ff9ac0'),
                   (-4.9, 2.4, .2, '#ffffff'), (-4.5, 2.2, .15, None), (5.0, 2.4, .19, '#ff9ac0'), (5.4, 2.2, .15, None), (6.6, 7.3, .2, None)):
    lily(x, y, r, f)
tufts(-14, .5, 14, 2.4, 900, .13, ok=lambda x, y: pond(x, y) > 1.06)
tufts(-14, 11.5, 14, 14.3, 900, .16, ok=lambda x, y: pond(x, y) > 1.09)
tufts(-14, 2, -8.8, 12, 400, .16, ok=lambda x, y: pond(x, y) > 1.09); tufts(8.8, 2, 14, 12, 400, .16, ok=lambda x, y: pond(x, y) > 1.09)


def blumen(x0, y0, x1, y1, n, cols=('#ffffff', '#ffd23e', '#ff6f91'), ok=lambda x, y: True):
    for _ in range(n):
        x, y = random.uniform(x0, x1), random.uniform(y0, y1)
        if ok(x, y):
            z, q = gz(x, y) if y > 0 else -.04, random.uniform(.12, .2)
            cyl(x, y, z, .008, q, '#4d9a3a', seg=6)
            c = mat(random.choice(cols))
            for i in range(5):
                a = i * 1.257
                ball(x + math.cos(a) * .028, y + math.sin(a) * .028, z + q, .022, c, scale=(1, 1, .5), sub=2)
            ball(x, y, z + q + .012, .016, '#ffb52e', sub=2)


blumen(-9, .6, 9, 1.6, 70, ok=lambda x, y: pond(x, y) > 1.07)
blumen(-10, 12.6, 10, 14.2, 60)

# hinter der Mauer: Baeume, Huegel, Zoo-Dach, Wimpel
for x, y, h, c in ((-15, 19, 5, '#4f9e35'), (-11, 17.5, 4.4, '#5fae3c'), (-7, 19.5, 5.4, '#4a9638'), (-2.6, 17.8, 4.0, '#68b840'), (.8, 20, 4.9, '#4f9e35'), (4.6, 18, 4.2, '#5fae3c'), (8.6, 19.5, 5.4, '#4a9638'), (12.3, 17.8, 4.7, '#68b840'), (16.5, 19, 5.2, '#4f9e35')):
    tree(x, y, h, c, s=1.25)
hm = mat('#7fbf5a', 1, noise=.25, noise_scale=.8)
for x, y, r in ((-24, 50, 16), (2, 58, 19), (27, 48, 15)):
    ball(x, y, -8, r, hm, scale=(1.5, 1, .85), sub=5)
for x, y, z, s in ((-17, 47, 13.5, 1.5), (-4, 52, 16.5, 1.3), (8, 50, 14.5, 1.8), (21, 46, 12, 1.5), (-30, 48, 14, 1.5)):
    cloud(x, y, z, s)


def waldhuegel(cx, cy, r, sc, n=22):
    """kleine Baumkugeln auf einen Huegel streuen (Kamera steht nahe dem Ursprung)."""
    for _ in range(n):
        a = math.atan2(-cy, -cx) + random.uniform(-1.25, 1.25)
        e = random.uniform(.62, 1.35)
        x, y = cx + math.cos(a) * math.cos(e) * r * sc[0], cy + math.sin(a) * math.cos(e) * r * sc[1]
        z, q = -8 + math.sin(e) * r * sc[2], random.uniform(.7, 1.3)
        cyl(x, y, z - .5, .14, 1.6, '#7a4f2e', seg=8)
        ball(x, y, z + 1.2 + q * .4, q, mat(random.choice(['#5fae3c', '#4f9e35', '#76bb48']), .9, noise=.3, noise_scale=2), lumpy=.25, sub=3)


for x, y, h, c in ((-13, 23, 5.6, '#5fae3c'), (-9.2, 23.5, 5.8, '#68b840'), (-1, 24, 5.6, '#5fae3c'), (2.8, 24, 6, '#68b840'), (6.6, 23, 5.4, '#4a9638'), (10.6, 23.5, 6, '#5fae3c'), (14.5, 23, 5.6, '#4f9e35'), (-18.5, 22, 6, '#4f9e35'), (20, 22, 6, '#68b840')):
    tree(x, y, h, c, s=1.4)
for q in ((-24, 50, 16), (2, 58, 19), (27, 48, 15)):
    waldhuegel(*q, (1.5, 1, .85))


def pavillon():
    cyl(0, 0, 0, 2.6, 3.6, mat('#f3b6a0', noise=.06), seg=48)
    for i in range(16):
        a = i / 16 * 6.28
        cyl(math.cos(a) * 2.62, math.sin(a) * 2.62, 0, .09, 3.6, '#fff0da', seg=10)
    cyl(0, 0, 3.5, 2.85, .25, '#fff0da', bevel=.05)
    ball(0, 0, 3.7, 2.7, mat('#2f9d97', .5, noise=.12), scale=(1, 1, .72))
    cyl(0, 0, 5.5, .06, 1.1, '#fff0da'); ball(0, 0, 6.65, .16, '#ffd23e')


placed(pavillon, -4.8, 26, 0, s=1.15)


def wimpel(p, q, n=16, sag=.6):
    pts = []
    for i in range(n + 1):
        t = i / n
        pts.append(tuple(p[k] + (q[k] - p[k]) * t for k in (0, 1)) + (p[2] + (q[2] - p[2]) * t - sag * 4 * t * (1 - t),))
    tube(pts, .012, '#fff6e2')
    a = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]))
    for i in range(n):
        m = [(pts[i][k] + pts[i + 1][k]) / 2 for k in range(3)]
        prism([(-.14, 0), (.14, 0), (0, -.32)], .015, mat(['#ff5f6d', '#ffc83a', '#3f9fe0', '#ff8fc0', '#5cc06a'][i % 5]), m, (0, 0, a))


def schild(txt, x, y, z, w=1.5, h=.42, c='#ff7fa6', rot=0):
    def f():
        for s in (-1, 1):
            cyl(s * w * .36, .05, 0, .045, z + h * .9, wm[1], seg=12, bevel=.01)
        box(0, 0, z, w, .07, h, mat('#fff3d9', .7), .04)
        box(0, -.03, z + .035, w - .08, .04, h - .07, mat(c, .7), .03)
        text(txt, 0, -.06, z + h * .5, h * .52, '#ffffff')
    return f


SCH = placed(schild('FLAMINGOS', 0, 0, .95, 1.55, .42), -3.55, .85, 4, z=-.1)

# ---------- Gegenseite (Ansicht c / d) ----------
VORNE = set(bpy.data.objects)
kx, ky = 3.3, -9.6            # Kiosk (im Gegenschuss links)


def awn(w, d, n, cols, z, tilt):
    for i in range(n):
        o = box(0, 0, 0, w / n - .004, d, .05, cols[i % 2], .02)
        o.location = (-w / 2 + (i + .5) * w / n, -d / 2 * math.cos(tilt), z - d / 2 * math.sin(tilt))
        o.rotation_euler = (tilt, 0, 0)
        cyl(-w / 2 + (i + .5) * w / n, -d * math.cos(tilt) - .0, z - d * math.sin(tilt) - .14 - .025, w / n / 2 - .004, .05, cols[i % 2], seg=20, rot=(90, 0, 0))


def kiosk():
    red, cr = mat('#ee5b52', .8), mat('#fff1d6', .8)
    box(0, 0, 0, 3.2, 2.0, .98, mat('#36b3a8', .7), .04)
    for i in range(9):
        box(-1.4 + i * .35, -1.02, .1, .3, .05, .78, mat('#4fc9bd', .7), .02)
    box(0, -1.05, .96, 3.4, .5, .08, mat('#d9974f', .6, wood=True), .02)
    box(0, .9, .98, 3.2, .2, 1.35, mat('#ffe0a0'), .02)
    for s in (-1, 1):
        box(s * 1.5, 0, .98, .2, 2.0, 1.35, mat('#ffe0a0'), .02)
        cyl(s * 1.5, -.98, .98, .07, 1.36, '#ffffff', seg=14)
    for z in (1.35, 1.75):
        box(0, .72, z, 2.7, .25, .04, '#c98a4d', .01)
        for i in range(10):
            cyl(-1.2 + i * .265, .7, z + .04, .06, random.uniform(.16, .24), mat(random.choice(['#ff6f91', '#ffd23e', '#5fb4ee', '#8fd45a', '#ff914d', '#b67be0']), .4), r2=.045, seg=14)
    box(0, 0, 2.3, 3.5, 2.3, .16, mat('#fff1d6'), .04)
    box(0, -.2, 2.44, 2.9, .3, .72, mat('#ff8fb6'), .08)
    box(0, -.36, 2.5, 2.74, .05, .6, mat('#ff6f9d'), .06)
    text('EIS & POMMES', 0, -.4, 2.8, .36, '#fff6e0', extrude=.02)
    awn(3.6, 1.15, 12, (red, cr), 2.38, .42)
    for i, (x, c) in enumerate(((-1.1, '#ff8fb6'), (-.85, '#fff0c4'), (-.6, '#9a6238'))):
        cyl(x, -1.05, 1.04, .02, .2, mat('#e2a552', .9), r2=.07, seg=16); ball(x, -1.05, 1.28, .085, mat(c, .8), sub=3)
    box(.9, -1.1, 1.04, .4, .06, .3, '#3b3f55', .02)
    # Rieseneis neben dem Kiosk
    cyl(2.15, -.7, 0, .3, .12, '#fff1d6', bevel=.03)
    cyl(2.15, -.7, .1, .06, 1.25, mat('#e2a552', .9, noise=.2), r2=.33, seg=24)
    for x, y, z, c in ((-.13, -.05, 1.48, '#ff8fb6'), (.15, -.05, 1.5, '#fff0c4'), (0, 0, 1.78, '#a86b3e')):
        ball(2.15 + x, -.7 + y, z, .27, mat(c, .7), lumpy=.06, sub=4)
    ball(2.17, -.75, 2.08, .08, '#e23b48', sub=3)


placed(kiosk, kx, ky, 180 - 8, z=-.02)
box(kx - .3, ky + 1.7, -.08, 8.4, 4.6, .07, mat('#e2bd88', .9, noise=.12), .02)
box(kx - .3, ky + 4.2, -.08, 2.4, 2.0, .065, mat('#e2bd88', .9, noise=.12), .02)


def schirm(cols):
    def f():
        cyl(0, 0, 0, .28, .08, '#8a8f9c', bevel=.02); cyl(0, 0, 0, .03, 2.35, '#fff6e2', seg=12)
        n, R, vs = 10, 1.35, []
        for k in range(2):
            v, fc = [], []
            for i in range(k, n, 2):
                a0, a1 = i / n * 6.283, (i + 1) / n * 6.283
                S = 5
                b = len(v)
                for t in range(S + 1):
                    rr, zz = R * t / S, 2.42 - .55 * (t / S) ** 1.7
                    v += [(math.cos(a0) * rr, math.sin(a0) * rr, zz), (math.cos((a0 + a1) / 2) * rr * .97, math.sin((a0 + a1) / 2) * rr * .97, zz - .015), (math.cos(a1) * rr, math.sin(a1) * rr, zz)]
                    if t:
                        q = b + t * 3
                        fc += [(q - 3, q, q + 1, q - 2), (q - 2, q + 1, q + 2, q - 1)]
                e = len(v)
                v += [(math.cos(a0) * R, math.sin(a0) * R, 1.72), (math.cos((a0 + a1) / 2) * R * .97, math.sin((a0 + a1) / 2) * R * .97, 1.68), (math.cos(a1) * R, math.sin(a1) * R, 1.72)]
                q = b + S * 3
                fc += [(q, e, e + 1, q + 1), (q + 1, e + 1, e + 2, q + 2)]
            tris(v, fc, mat(cols[k], .85), True)
        ball(0, 0, 2.45, .06, '#fff6e2', sub=3)
        cyl(0, 0, .72, .55, .05, mat('#fff1d6', .6), bevel=.02); cyl(0, 0, 0, .05, .72, '#c98a4d', seg=12)
        for a in (.6, 2.7, 4.8):
            x, y = math.cos(a) * .95, math.sin(a) * .95
            cyl(x, y, .42, .19, .06, mat('#ffb63e', .7), bevel=.02)
            for b in (0, 2.1, 4.2):
                cyl(x + math.cos(b) * .12, y + math.sin(b) * .12, 0, .016, .43, '#fff6e2', seg=8)
        cyl(.15, -.1, .77, .04, .13, '#ff6f91', r2=.05, seg=14); cyl(-.2, .1, .77, .04, .13, '#5fb4ee', r2=.05, seg=14)
    return f


placed(schirm(('#ff6f7d', '#fff1d6')), -.05, -7.5, 10); placed(schirm(('#ffc02e', '#fff1d6')), 5.6, -7.0, 0)

# Baeume, Hecke, Beete auf der Gegenseite
for x, y, h, c in ((-3.2, -13, 4.6, '#5fae3c'), (.4, -15.5, 5.2, '#4a9638'), (4.6, -15, 5.0, '#5fae3c'), (8.8, -13.5, 5.0, '#4f9e35'), (-6.6, -11, 4.6, '#4f9e35'), (-10.5, -13.5, 5.4, '#68b840'), (13, -12, 5, '#5fae3c'),
                   (-14, -7.8, 4.6, '#4f9e35'), (-9.6, -7.2, 4.0, '#68b840'), (-19, -6.6, 5.4, '#4a9638'), (12.5, -7.5, 4.4, '#68b840')):
    tree(x, y, h, c, s=1.2)
hedge(-16, -17.5, 16, -17.5, 1.8, 1.0)
for x, y, z, s in ((-14, -40, 12.5, 1.6), (3, -46, 14.5, 1.7), (19, -40, 12, 1.3)):
    cloud(x, y, z, s)
for x, y, r in ((-20, -50, 16), (12, -56, 18), (-56, -14, 17), (-60, 14, 19)):
    ball(x, y, -8, r, hm, scale=(1.3, 1.3, .85), sub=5); waldhuegel(x, y, r, (1.3, 1.3, .85))


for x, y, z, s in ((-42, -15, 13, 1.6), (-46, 4, 15, 1.5), (-44, 20, 11.5, 1.5)):
    placed(lambda: cloud(0, 0, 0, s), x, y, 90, z=z)


def beet(x0, x1, y, n=60):
    box((x0 + x1) / 2, y, -.06, x1 - x0, .85, .16, mat('#8a5836', 1, noise=.3, bump=.5), .06)
    for _ in range(int((x1 - x0) * 1.5)):
        ball(random.uniform(x0 + .2, x1 - .2), y + random.uniform(-.25, .25), .12, random.uniform(.13, .2), mat('#4f9f3c', .9, noise=.35), lumpy=.3, sub=3)
    for _ in range(n):
        x, yy, q = random.uniform(x0 + .1, x1 - .1), y + random.uniform(-.32, .32), random.uniform(.2, .38)
        cyl(x, yy, .05, .009, q, '#4d9a3a', seg=6)
        ball(x, yy, .05 + q, .055, mat(random.choice(['#ff5f8a', '#ffd23e', '#ffffff', '#ff8f3e', '#b77be8'])), scale=(1, 1, .7), sub=2)


beet(-7.2, -1.4, -5.3, 80); beet(6.6, 10, -5.3, 40); beet(-15, -8.6, -5.3, 70)
grass(-16, -12, -1.6, -5.8, 1400, '#6cc03f', .13); grass(-16, -5, 12, -4.75, 300, '#6cc03f', .12)
placed(lambda: bench(0, 0, 0, c='#d9843c'), -1.9, -3.95, 180)
placed(lambda: bench(0, 0, 0, c='#d9843c'), -7.2, -3.95, 180)


def muell():
    cyl(0, 0, 0, .2, .75, mat('#3aa66a', .7), r2=.23, bevel=.02); cyl(0, 0, .73, .25, .07, '#2c7f50', bevel=.02)
    box(0, -.21, .42, .2, .04, .14, '#fff1d6', .02)


placed(muell, -3.25, -4.0, 0)
lamp_post(-4.4, -4.3, 3.2, c='#2f6e68'); lamp_post(6.4, -4.9, 3.2, c='#2f6e68'); lamp_post(-11, -4.3, 3.2, c='#2f6e68')
wimpel((6.4, -4.9, 3.2), (-4.4, -4.3, 3.2), 26, .14)
wimpel((-4.4, -4.3, 3.2), (-11, -4.3, 3.2), 16, .35)


def wegweiser():
    cyl(0, 0, 0, .06, 2.5, wm[0], seg=14, bevel=.01); ball(0, 0, 2.55, .09, '#ffd23e', sub=3)
    for i, (t, c, s) in enumerate((('AFFEN', '#ff914d', 1), ('PINGUINE', '#3f9fe0', -1), ('KIOSK', '#5cb85c', 1))):
        z = 2.1 - i * .34
        w = 1.05
        p = [(-w / 2, 0), (w / 2, 0), (w / 2 + .16, .14), (w / 2, .28), (-w / 2, .28)]
        prism([(s * q[0] + s * .15, q[1]) for q in p], .05, mat(c, .7), (0, -.08, z), bevel=.012)
        text(t, s * .15, -.115, z + .135, .19, '#ffffff')


placed(wegweiser, -3.4, -5.0, 190)


# Zoo-Tor am Ende des Weges (Ansicht d)
def tor():
    for s in (-1, 1):
        box(s * 2.5, 0, 0, .8, .8, 3.0, mat('#f0a95c', noise=.08), .06); box(s * 2.5, 0, 3.0, 1.0, 1.0, .2, '#fff1d6', .05)
        ball(s * 2.5, 0, 3.5, .34, '#ff6f7d')
    pts = [(math.cos(t) * 2.5, 2.7 + math.sin(t) * 1.1) for t in [i / 16 * 3.1416 for i in range(17)]]
    prism(pts + [(p[0] * .92, p[1] - .62) for p in reversed(pts)], .16, mat('#2f9d97'), (0, 0, 0))
    text('ZOO', 0, -.14, 3.47, .78, '#ffe27a', extrude=.05)


placed(tor, -17.2, -2.1, 90)
hedge(-18, -8.5, -18, -4.8, 1.8, .9); hedge(-18, .6, -18, 3, 1.8, .9)
for y in (-9, 1.5, 5, 9, 13):
    tree(-21.5 + random.uniform(-1, 1), y, 5.2, random.choice(['#4f9e35', '#5fae3c', '#68b840']), s=1.4)


# ---------- Licht je Ansicht ----------
light_day(sun=(46, 0, 32), power=3.5, sky='#5bb8f5', sky2='#c4ecff', ambient=.72)
SUN = [o for o in bpy.data.objects if o.type == 'LIGHT'][0]
# links bleibt das Schild (x < 350 px) frei
F = [(-4.0, 9.4), (-3.6, 5.7), (-3.0, 7.6), (-2.6, 10.6), (-2.3, 6.3), (-1.2, 8.7), (.1, 6.7), (.35, 10.5), (1.6, 8.4), (2.3, 6.2), (3.9, 9.0), (4.5, 6.6), (5.7, 8.3), (-5.0, 10.7)]
an = {'mitte': (0, -1.1, 0), 'links': (-2.0, -1.0, 0), 'rechts': (1.75, -1.0, 0), 'mann': (2.7, -1.3, 0),
      'teich': (0, 7.3, WZ), 'teichhinten': (3.0, 11.2, WZ), 'guenther': (3.0, 11.2, WZ), 'teichlinks': (-4.1, 7.4, WZ), 'teichrechts': (4.5, 7.6, WZ)}
an.update({'f%d' % (i + 1): (x, y, WZ) for i, (x, y) in enumerate(F)})
HINTEN = [o for o in bpy.data.objects if o not in VORNE and o.type != 'LIGHT']
for o in HINTEN:
    o.hide_render = True
camera((0, -7.0, 1.8), (0, 0, 1.42), 30)
render('zoo', 'a', an)

camera((1.75, 6.6, .85), (3.25, 11.2, .55), 32)
render('zoo', 'b', {'guenther': (3.0, 11.2, WZ), 'teichlinks': (1.72, 10.35, WZ), 'teichrechts': (4.2, 9.9, WZ), 'vorne': (2.4, 9.2, WZ), 'hinten': (1.9, 11.6, WZ)})

for o in HINTEN:
    o.hide_render = False
for o in SCH:                                # Schild steht am Bildrand, wuerfe nur Schatten auf das Gelaender
    o.hide_render = True
SUN.rotation_euler = [math.radians(a) for a in (46, 0, 215)]
camera((0, 4.9, 1.3), (0, -1, 1.12), 30)
render('zoo', 'c', {'mitte': (0, -.45, 0), 'links': (1.75, -.5, 0), 'rechts': (-1.75, -.5, 0), 'hintenlinks': (2.6, -2.6, 0), 'hintenrechts': (-2.6, -2.8, 0), 'halblinks': (.9, -.5, 0), 'halbrechts': (-.9, -.5, 0)}, fg=RAIL)

for o in SCH:
    o.hide_render = False
SUN.rotation_euler = [math.radians(a) for a in (46, 0, 62)]
camera((5.0, -1.45, 1.4), (0, -1.15, 1.12), 30)
render('zoo', 'd', {'opa': (0, -.75, 0), 'du': (.1, -1.85, 0), 'links': (0, -2.75, 0), 'rechts': (0, -.1, 0), 'mitte': (0, -1.3, 0), 'bank': (-1.5, -3.6, 0), 'teich': (-3.0, 4.2, WZ), 'hinten': (-5, -1.6, 0)})
