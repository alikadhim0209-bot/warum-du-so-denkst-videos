"""Set gehweg (Folge 1)."""
from bl import *
from mathutils import noise as _mn


# ---------- Zusatzteile (nur fuer dieses Set) ----------
import bl


def window(x, y, z, w=1.1, h=1.3, frame='#ffffff', glass='#bfe6ff', rot=0, lit=False, cross=True, sill=True):
    """Wie bl.window, aber mit gestaffelten Leistentiefen (keine deckungsgleichen Flaechen an den Ecken)."""
    a = math.radians(rot)

    def P(dx, dy):
        return x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a)
    g = mat('#ffd98a', emit=1.6) if lit else mat(glass, rough=.12, emit=.25)
    box(*P(0, 0), z, w, .05, h, g, 0, rot)
    for dx in (-w / 2, w / 2):
        box(*P(dx, -.03), z - .03, .09, .12, h + .06, frame, .015, rot)
    for zz in (z - .06, z + h - .03):
        box(*P(0, -.036), zz, w + .102, .142, .092, frame, .015, rot)
    if cross:
        box(*P(0, -.03), z, .05, .085, h, frame, .01, rot)
        box(*P(0, -.03), z + h * .55, w, .07, .05, frame, .01, rot)
    if sill:
        box(*P(0, -.11), z - .125, w + .24, .25, .07, frame, .015, rot)


bl.window = window      # house() nutzt damit ebenfalls die eigenen Fenster


def _mesh(verts, faces, mats, idx=None, smooth=False, loc=(0, 0, 0)):
    me = bpy.data.meshes.new('q')
    me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new('q', me)
    ob.location = loc
    bpy.context.scene.collection.objects.link(ob)
    for m in mats:
        me.materials.append(M(m))
    if idx:
        for p, i in zip(me.polygons, idx):
            p.material_index = i
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return ob


def paving(x0, y0, x1, y1, tw, td, cols, z=0.0, gap=.018, joint='#8d7a68', brick=True, jitter=0.0):
    """Pflaster: einzelne Platten mit Fugen, Oberkante = z."""
    V, F, I = [], [], []
    nx, ny = int(round((x1 - x0) / tw)), int(round((y1 - y0) / td))
    for j in range(ny):
        off = tw / 2 if brick and j % 2 else 0
        for i in range(-1 if off else 0, nx):
            a, b = x0 + i * tw + off + gap / 2, x0 + (i + 1) * tw + off - gap / 2
            a, b = max(a, x0), min(b, x1)
            if b - a < .02:
                continue
            c, d = y0 + j * td + gap / 2, y0 + (j + 1) * td - gap / 2
            h = z - random.random() * jitter
            n = len(V)
            e = min(.012, tw * .1)
            V += [(a, c, z - .05), (b, c, z - .05), (b, d, z - .05), (a, d, z - .05),
                  (a + e, c + e, h), (b - e, c + e, h), (b - e, d - e, h), (a + e, d - e, h)]
            F += [(n + 4, n + 5, n + 6, n + 7), (n, n + 1, n + 5, n + 4), (n + 1, n + 2, n + 6, n + 5), (n + 2, n + 3, n + 7, n + 6), (n + 3, n, n + 4, n + 7)]
            I += [random.randrange(len(cols))] * 5
    box((x0 + x1) / 2, (y0 + y1) / 2, z - .13, x1 - x0, y1 - y0, .115, mat(joint, .95), 0)
    return _mesh(V, F, [mat(c, .85, noise=.08, noise_scale=3) for c in cols], I)


def curb(x0, x1, y, c='#d9cdbb', w=.2, z=-.12, h=.14, L=.9):
    n = int((x1 - x0) / L)
    for i in range(n):
        box(x0 + (i + .5) * L, y, z, L - .02, w, h, mat(c, .85, noise=.1), .025)


def ridge(x0, x1, y, h, c, c2=None, depth=14, seed=0, scale=.05, base=.45, z=-.3, noise=.22, noise_scale=.35, rough=.95):
    """Huegelkette von x0 bis x1, vorne bei y beginnend."""
    nx, ny = 120, 14
    V, F = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx
            k = base + (1 - base) * (.5 + .5 * _mn.noise(Vector((x * scale, seed * 7.3, .5))) * 1.7) + .12 * _mn.noise(Vector((x * scale * 3.3, seed * 3.1, 2.5)))
            t = j / ny
            V.append((x, y + depth * t, z + h * max(k, .05) * math.sin(t * math.pi * .5) ** .8))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            F.append((a, a + 1, a + nx + 2, a + nx + 1))
    return _mesh(V, F, [mat(c, rough, noise=0 if c2 else noise, noise_scale=noise_scale, color2=c2)], smooth=True)


def woods(x0, x1, y, z, n, r=1.0, cols=('#4d9a3a', '#5aa83c', '#3f8a38'), dy=2.0):
    """Ferner Waldsaum aus runden Baumkronen."""
    for i in range(n):
        x = x0 + (x1 - x0) * (i + random.random() * .8) / n
        q = r * random.uniform(.7, 1.25)
        ball(x, y + random.uniform(-dy, dy), z + q * .55, q, mat(random.choice(cols), .95, noise=.3, noise_scale=1.5), scale=(1, .8, random.uniform(.95, 1.3)), lumpy=.22, sub=3)


def flowerbox(x, y, z, w, cols=('#ff5f7e', '#ffd23e', '#ffffff'), c='#9a5a30'):
    box(x, y, z, w, .2, .17, mat(c, wood=True), .02)
    for i in range(int(w / .11)):
        ball(x - w / 2 + .06 + i * .11, y + random.uniform(-.05, .05), z + .2 + random.uniform(0, .05), .075, mat('#5aa83c', .9, noise=.3), lumpy=.3, sub=2)
        ball(x - w / 2 + .06 + i * .11, y - .06 + random.uniform(-.04, .04), z + .25 + random.uniform(-.06, .06), .045, mat(random.choice(cols)), sub=2)


def awning(x, y, z, w, d=.95, drop=.42, c1='#e8553c', c2='#fff2dc'):
    """Gestreifte Markise, Wandkante bei y, nach vorne -y."""
    n = max(4, int(w / .28)) | 1
    s = w / n
    ang = math.degrees(math.atan2(drop, d))
    L = math.hypot(d, drop)
    for i in range(n):
        m = mat(c1 if i % 2 == 0 else c2, .9)
        o = box(x - w / 2 + (i + .5) * s, y - d / 2, 0, s, L, .03, m, .004)
        o.location.z = z - drop / 2
        o.rotation_euler = (math.radians(ang), 0, 0)
        box(x - w / 2 + (i + .5) * s, y - d, z - drop - .12, s, .025, .13, m, 0)
        cyl(x - w / 2 + (i + .5) * s, y - d, z - drop - .12 - .009, s / 2 * .97, .018, m, seg=20, rot=(90, 0, 0))


def striproof(x, y, z, w, d, rh, c, over=.35):
    """Dach mit Traufe zur Strasse, y = Vorderkante der Wand, Ziegelreihen."""
    L = math.hypot(d / 2 + over, rh * (d / 2 + over) / (d / 2))
    ang = math.degrees(math.atan2(rh, d / 2))
    m = [mat(c, .85, noise=.25, noise_scale=5), mat(c, .85, noise=.4, noise_scale=5)]
    n = 9
    for i in range(n):
        t = (i + .5) / n
        o = box(x, 0, 0, w, L / n * 1.12, .09, m[i % 2], .03)
        o.location = (x, y - over + math.cos(math.radians(ang)) * L * t, z - over * rh / (d / 2) + math.sin(math.radians(ang)) * L * t + .06)
        o.rotation_euler = (math.radians(ang - 5), 0, 0)
    for s in (-1, 1):
        prism([(0, 0), (d, 0), (d / 2, rh)], .1, mat('#efe0c4', noise=.06), (x + s * (w / 2 - .12), y, z), (0, 0, 90))
    cyl(x, y - over - .06, z - over * rh / (d / 2) - .02 - w / 2, .07, w, '#8a7f7a', rot=(0, 90, 0), seg=16).location.z = z - over * rh / (d / 2)


def shop(x, y, w, sign, goods, wall='#f3c98a', trim='#2f7f78', awn=('#e8553c', '#fff2dc'), roof='#c65a3a', h1=2.95, h2=2.55,
         shut=None, door='r', lit=0.0, fb=True, d=6, timber=False, rh=2.0, glass='#f7c877', glow=.22):
    """Ladenhaus, Vorderkante der Wand bei y, Blick nach -y."""
    h = h1 + h2
    box(x, y + d / 2, 0, w, d, h, mat(wall, noise=.07, noise_scale=1.5), .02)
    box(x, y - .02, 0, w, .12, .32, mat('#b7a28a', noise=.12), .015)
    s = 1 if door == 'r' else -1
    dx = x + s * (w / 2 - .85)
    ww = w - 2.2
    wx = x - s * (w / 2 - .4 - ww / 2)
    # Ladenfront
    box(x, y - .06, h1 - .52, w - .16, .22, .5, mat(trim, .6), .03)
    text(sign, x, y - .2, h1 - .28, .36, mat('#fff3d2', emit=.25), extrude=.03)
    box(wx, y - .015, .55, ww, .05, 1.85, mat(glass, emit=glow), 0)
    for zz in (.42, 2.38):
        box(wx, y - .17, zz, ww + .16, .36, .11, mat(trim, .6), .02)
    for q in (-1, 1):
        box(wx + q * (ww / 2 + .03), y - .16, .42, .1, .34, 2.05, mat(trim, .6), .02)
    box(wx, y - .3, .5, .05, .05, 1.9, mat(trim, .6), .01)
    box(wx, y - .1, .06, ww + .1, .2, .38, mat(trim, .7, noise=.1), .03)
    box(wx, y - .16, 1.32, ww, .24, .035, mat('#a5693a', wood=True), .005)
    G = goods
    for lv, z0 in ((0, .53), (1, 1.355)):
        n = int(ww / .27)
        for i in range(n):
            gx, gy = wx - ww / 2 + (i + .5) * ww / n, y - .16
            if G == 'brot':
                k = random.random()
                if k < .4:
                    ball(gx, gy, z0 + .09, .12, mat('#c67a35', .8, noise=.35), scale=(1, .7, .75), sub=3)
                elif k < .7:
                    cyl(gx, gy, z0, .03, .45, mat('#d99545', .8, noise=.3), rot=(0, 14, 0), r2=.03, seg=12)
                else:
                    cyl(gx, gy, z0, .1, .07, '#f7e6c8', seg=20)
                    ball(gx, gy, z0 + .11, .085, random.choice(['#ff8fae', '#8a4a2a', '#ffe08a']), scale=(1, 1, .7), sub=3)
            elif G == 'blumen':
                cyl(gx, gy, z0, .06, .15, random.choice(['#e07a3f', '#4f8fd0', '#f0e2c8']), r2=.09, seg=16)
                c = random.choice(['#ff5f7e', '#ffd23e', '#b06be0', '#ffffff', '#ff8a3a'])
                ball(gx, gy, z0 + .26, .11, mat('#4fa04a', noise=.3), lumpy=.3, sub=2)
                for _ in range(5):
                    ball(gx + random.uniform(-.1, .1), gy - .08, z0 + .28 + random.uniform(-.08, .12), .04, c, sub=2)
            elif G == 'buch':
                for q in range(3):
                    box(gx - .08 + q * .08, gy, z0, .065, .16, random.uniform(.26, .42), random.choice(['#e8553c', '#ffbf3a', '#3f7fd1', '#4da85c', '#8a5fd0', '#f4efe2']), .006)
            elif G == 'eis':
                cyl(gx, gy, z0, .02, .22, '#d99545', r2=.075, seg=16)
                ball(gx, gy, z0 + .27, .09, random.choice(['#ff9fbf', '#fff0c0', '#a7e0b0', '#8a4a2a']), sub=3)
            else:
                ball(gx, gy, z0 + .11, .1, random.choice(['#ff5a4a', '#ffb43a', '#8ac34a', '#ff8a3a']), sub=3)
    box(wx, y - .33, .53, ww, .012, 1.85, mat('#ffffff', .3, alpha=.05), 0)
    # Tuer
    box(dx, y - .03, 0, 1.05, .14, 2.32, mat(trim, .6), .02)
    box(dx, y - .09, .08, .85, .08, 2.14, mat('#8a4b2d', wood=True), .02)
    box(dx, y - .13, .85, .6, .03, 1.2, mat(glass, emit=glow), .01)
    box(dx, y - .148, 1.44, .6, .02, .035, mat('#8a4b2d'), 0)
    box(dx, y - .148, .85, .035, .02, 1.2, mat('#8a4b2d'), 0)
    box(dx, y - .165, 1.3, .36, .015, .2, '#ffffff', .01, 0)
    text('OFFEN', dx, y - .178, 1.4, .1, '#e8553c', extrude=.004)
    ball(dx - s * .34, y - .17, 1.05, .04, mat('#ffd23e', .3, .6), sub=2)
    box(dx, y - .3, 0, 1.15, .5, .1, mat('#c9b79f', noise=.1), .02)
    if awn:
        awning(wx, y - .1, h1 - .5, ww + .3, .95, .4, *awn)
    # Obergeschoss
    n = max(2, int(w / 1.75))
    for i in range(n):
        ux = x + (i - (n - 1) / 2) * w / n
        window(ux, y - .02, h1 + .62, .88, 1.25, lit=random.random() < lit)
        if shut:
            for q in (-1, 1):
                box(ux + q * .66, y - .05, h1 + .56, .34, .07, 1.36, mat(shut), .015)
                for k in range(5):
                    box(ux + q * .66, y - .09, h1 + .68 + k * .24, .26, .03, .1, mat(shut, .7, noise=.25), .005)
        if fb:
            flowerbox(ux, y - .26, h1 + .4, .95)
    box(x, y - .05, h1, w, .16, .12, '#fff3dc', .02)
    if timber:
        tm = mat('#6b3f22', wood=True)
        for i in range(n + 1):
            box(x + (i - n / 2) * (w - .16) / n, y - .02, h1 + .1, .15, .09, h2 - .1, tm, .01)
        box(x, y - .02, h - .17, w, .1, .17, tm, .01)
    if rh:
        striproof(x, y, h, w + .12, d, rh, roof)


def crate(x, y, z, c, n=14, w=.55, d=.4, wood='#c98d55'):
    box(x, y, z, w, d, .2, mat(wood, wood=True), .015)
    for i in range(n):
        ball(x + random.uniform(-w, w) * .4, y + random.uniform(-d, d) * .38, z + .2 + random.uniform(0, .05), .065, c, sub=2)


def pot(x, y, r=.24, h=.42, c='#d9714a', fl=('#ff5f7e', '#ffffff')):
    cyl(x, y, 0, r * .72, h, mat(c, noise=.1), r2=r, bevel=.015)
    cyl(x, y, h - .07, r * 1.1, .09, mat(c, noise=.1), bevel=.015)
    for _ in range(7):
        a = random.random() * 6.28
        ball(x + math.cos(a) * r * .55, y + math.sin(a) * r * .55, h + random.uniform(.06, .24), r * .6, mat('#4fa04a', .9, noise=.35, noise_scale=8), lumpy=.35, sub=3)
    for _ in range(16):
        a = random.random() * 6.28
        ball(x + math.cos(a) * r * 1.0, y - abs(math.sin(a)) * r * .9, h + random.uniform(.05, .36), .04, random.choice(fl), sub=2)


def cone_tree(x, y, h=2.2, c='#3f8a45', pt='#d9714a', r=.45):
    cyl(x, y, 0, .2, .4, pt, r2=.27, bevel=.015)
    cyl(x, y, .35, .05, .3, '#7a4f2e')
    for i in range(3):
        ball(x, y, .85 + i * h * .24, r * (1 - i * .24), mat(c, .9, noise=.35, noise_scale=6, bump=.5), scale=(1, 1, 1.05), lumpy=.14)


def bin_(x, y, c='#2f7f78'):
    cyl(x, y, .12, .2, .62, mat(c, .6), r2=.22, bevel=.02)
    cyl(x, y, .72, .24, .08, mat('#ffbf3a', .6), bevel=.02)
    cyl(x, y, .0, .05, .16, '#3b3f55')
    for i in range(10):
        a = i / 10 * 6.28
        cyl(x + math.cos(a) * .215, y + math.sin(a) * .215, .16, .012, .54, '#24605b', seg=8)


def bike(x, y, c='#e8553c', rot=0, s=1.0):
    """Fahrrad, steht entlang x."""
    a = math.radians(rot)

    def P(px, pz, py=0):
        return (x + (px * math.cos(a) - py * math.sin(a)) * s, y + (px * math.sin(a) + py * math.cos(a)) * s, pz * s)

    def ring(cx, cz, r, t, m):
        tube([P(cx + math.cos(i / 32 * 6.283) * r, cz + math.sin(i / 32 * 6.283) * r) for i in range(32)], t, m, True)
    for cx in (-.52, .52):
        ring(cx, .34, .32, .025 * s, mat('#2b2b38', .8))
        ring(cx, .34, .285, .01 * s, mat('#d8d8de', .3, .6))
        for i in range(8):
            q = i / 8 * 3.1416
            tube([P(cx + math.cos(q) * .28, .34 + math.sin(q) * .28), P(cx - math.cos(q) * .28, .34 - math.sin(q) * .28)], .003, mat('#d8d8de', .3, .6))
    m = mat(c, .35)
    for p, q in (((-.52, .34), (-.08, .32)), ((-.08, .32), (-.2, .82)), ((-.2, .76), (-.52, .34)), ((-.2, .76), (.36, .8)), ((-.08, .32), (.36, .74)), ((.33, .95), (.52, .34))):
        tube([P(*p), P(*q)], .022 * s, m)
    tube([P(.33, .95, -.24), P(.36, 1.0, -.1), P(.36, 1.0, .1), P(.33, .95, .24)], .016 * s, mat('#d8d8de', .3, .6))
    px, py, pz = P(-.21, .86)
    ball(px, py, pz, .11 * s, '#6b3f22', scale=(1.3, .8, .45), sub=3)
    tube([P(-.3, .72), P(-.8, .72)], .015 * s, mat('#d8d8de', .3, .6))
    px, py, pz = P(.5, .82)
    box(px, py, pz, .26 * s, .34 * s, .2 * s, mat('#c98d55', wood=True), .03, rot)


def sky(stops, k=.75, glow_dir=None, glow_c='#ffd27a', glow_p=40, glow_s=.6):
    """Himmel mit mehreren Farbstufen [(z 0..1, farbe)], optional weicher Schein um Richtung glow_dir."""
    w = bpy.data.worlds.new('w2')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    out, bg, tc, sp, r = N('ShaderNodeOutputWorld'), N('ShaderNodeBackground'), N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    while len(e) < len(stops):
        e.new(.5)
    for q, (p, c) in zip(e, stops):
        q.position = p
    for q, (p, c) in zip(e, stops):
        q.color = rgb(c)
    nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    nt.links.new(sp.outputs['Z'], r.inputs['Fac'])
    col = r.outputs['Color']
    if glow_dir:
        g = Vector(glow_dir).normalized()
        dt, pw, ml, mc = N('ShaderNodeVectorMath'), N('ShaderNodeMath'), N('ShaderNodeMath'), N('ShaderNodeMix')
        dt.operation = 'DOT_PRODUCT'
        dt.inputs[1].default_value = g
        nt.links.new(tc.outputs['Generated'], dt.inputs[0])
        pw.operation = 'POWER'
        pw.use_clamp = True
        nt.links.new(dt.outputs['Value'], pw.inputs[0])
        pw.inputs[1].default_value = glow_p
        ml.operation = 'MULTIPLY'
        ml.inputs[1].default_value = glow_s
        nt.links.new(pw.outputs[0], ml.inputs[0])
        mc.data_type = 'RGBA'
        nt.links.new(ml.outputs[0], mc.inputs[0])
        nt.links.new(col, mc.inputs[6])
        mc.inputs[7].default_value = rgb(glow_c)
        col = mc.outputs[2]
    nt.links.new(col, bg.inputs['Color'])
    lp, mx = N('ShaderNodeLightPath'), N('ShaderNodeMix')
    mx.data_type = 'FLOAT'
    mx.inputs[2].default_value = k
    mx.inputs[3].default_value = 1.0
    mxx = N('ShaderNodeMath')
    mxx.operation = 'MAXIMUM'
    nt.links.new(lp.outputs['Is Camera Ray'], mxx.inputs[0])
    nt.links.new(lp.outputs['Is Glossy Ray'], mxx.inputs[1])
    nt.links.new(mxx.outputs[0], mx.inputs[0])
    nt.links.new(mx.outputs[0], bg.inputs['Strength'])
    nt.links.new(bg.outputs[0], out.inputs[0])


def flat(o, shadow=False):
    """Objekt nur sichtbar, wirft keinen Schatten."""
    o.visible_shadow = shadow
    return o


def clouds(lst, c='#ffffff', emit=.35, dark=None):
    m = mat(c, 1, emit=emit)
    for x, y, z, s in lst:
        for i in range(8):
            t = (i - 3.5) / 3.5
            flat(ball(x + t * 1.9 * s, y + random.uniform(-.3, .3) * s, z + (1 - t * t) * .55 * s * random.uniform(.5, 1.2), (.42 + .5 * (1 - t * t)) * s * random.uniform(.8, 1.1), m, scale=(1.15, .8, .8), lumpy=.08, sub=3))


def cobble_road(x0, y0, x1, y1, c='#76717c', z=-.12):
    box((x0 + x1) / 2, (y0 + y1) / 2, z - .1, x1 - x0, y1 - y0, .1, mat(c, .9, noise=.1, noise_scale=1.2, bump=.05), 0)


# ---------- Szene ----------
V = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'ab'

if 'a' in V:   # ---------- Ladenstrasse am Nachmittag ----------
    reset(21)
    box(0, 40, -.2, 160, 80, .12, mat('#7cc24a', .95, noise=.25, noise_scale=.8), 0)
    box(0, -5.0, -.22, 90, 7.6, .1, mat('#77737f', .9, noise=.12, noise_scale=1.3, bump=.05), 0)
    box(0, -1.45, -.119, 60, .1, .006, '#f4efe2', 0)
    curb(-16, 16, -1.15)
    paving(-16, -1.05, 16, -.35, .35, .35, ['#c9a58a', '#bd967c', '#d4b196'], brick=False, jitter=.006)
    paving(-16, -.35, 16, 4.0, .66, .5, ['#e8cfae', '#dcc09c', '#eed9ba', '#d2b590'], jitter=.008)
    # Laeden
    shop(-8.6, 4.0, 4.6, 'Eisdiele', 'eis', '#ffc9b5', '#c9566f', ('#ff8fae', '#fff6e6'), '#b3533a', shut='#c9566f')
    shop(-3.55, 4.0, 5.1, 'Bäckerei', 'brot', '#ffdf9e', '#b5542f', ('#e8703a', '#fff2dc'), '#c65a3a', timber=True)
    shop(1.55, 4.0, 4.7, 'Blumen', 'blumen', '#a8d9c8', '#2f7f5f', ('#3f9f6a', '#fff6e0'), '#8f4a5a', shut='#f4efe2', h2=2.35, door='l')
    shop(8.45, 4.0, 5.2, 'Bücher', 'buch', '#f7b98a', '#2f5f9f', ('#3f7fd1', '#fff2dc'), '#b3533a', shut='#2f5f9f')
    shop(13.8, 4.0, 5.2, 'Obst', 'obst', '#ffe6a8', '#3f8f4c', ('#5aa83c', '#fff2dc'), '#c65a3a', timber=True)
    # Durchgang mit Baum, Mauer und fernen Haeusern zwischen Blumen und Buechern
    hedge(4.1, 6.2, 5.8, 6.2, 1.5)
    tree(4.9, 7.4, 4.6, '#5aa83a')
    house(5.0, 20, 5.5, 5, 4.4, '#ffe09a', '#a8482f', cols=3, timber=True)
    box(4.9, 5.6, 0, 2.4, .2, .8, mat('#d9c0a0', noise=.2, noise_scale=5), .03)
    # Auslagen vor den Laeden
    pot(2.6, 3.2, .24, .4, '#d9714a')
    pot(3.2, 3.3, .2, .34, '#4f8fd0', ('#ffd23e', '#ff8a3a'))
    pot(3.72, 3.1, .26, .3, '#f0e2c8', ('#b06be0', '#ffffff'))
    pot(1.65, 3.25, .2, .5, '#e0a040', ('#ff5f7e', '#ffd23e'))
    # Aufsteller vor der Baeckerei
    for q in (-1, 1):
        o = box(-5.55, 2.75 + q * .14, .02, .62, .04, .95, mat('#8a5a33', wood=True), .015)
        o.rotation_euler = (math.radians(q * 15 * -1 * -1), 0, 0)
    o = box(-5.55, 2.575, .1, .5, .02, .74, '#31443f', .005)
    o.rotation_euler = (math.radians(-15), 0, 0)
    for i, (tx, tz) in enumerate((('Brezel', .66), ('1 Euro', .45))):
        o = text(tx, -5.55, 2.610 if i == 0 else 2.555, tz, .15, mat('#ffe28a' if i == 0 else '#ffffff', emit=.2), extrude=.003, rot=(75, 0, 0))
    cone_tree(-.55, 3.45, 2.0)
    cone_tree(6.25, 3.45, 2.0)
    bench(-7.6, 3.0, 0, w=1.6)
    crate(12.6, 3.2, .5, '#ff5a4a')
    # Baeume in Baumscheiben + Laternen an der Bordsteinkante (hinter den Laufwegen)
    for tx, th, tc in ((-6.75, 4.7, '#6bb040'), (6.9, 4.8, '#5aa83a')):
        cyl(tx, 2.2, .002, .55, .03, mat('#6b4a2f', noise=.3, noise_scale=9), seg=32)
        tube([(tx + math.cos(i / 24 * 6.283) * .56, 2.2 + math.sin(i / 24 * 6.283) * .56, .03) for i in range(24)], .035, mat('#5b5866', .5, .4), True)
        tree(tx, 2.2, th, tc)
    lamp_post(-1.05, 2.9, 3.3)
    lamp_post(11.0, 2.4, 3.4)
    lamp_post(-10.2, 2.4, 3.4)
    bin_(-1.6, 3.15)
    bike(8.7, 3.05, '#3f9f8a', 3)
    # Wimpelkette
    for x0_, x1_ in ((-6.2, -1.1), (-1.1, 3.8)):
        P_ = [(x0_ + (x1_ - x0_) * i / 14, 2.75 + (1.12 * (i / 14) ** 3 if x0_ > -2 else 0), 3.7 - .5 * (1 - (i / 7 - 1) ** 2) + (.25 if x0_ < -2 and i < 1 else 0)) for i in range(15)]
        if x0_ > -2 or True:
            tube(P_, .008, '#fff6e0')
            for i in range(1, 14):
                prism([(-.11, 0), (.11, 0), (0, -.24)], .012, mat(['#e8553c', '#ffd23e', '#3f7fd1', '#4da85c', '#ff8fae'][i % 5]), P_[i])
    ridge(-70, 70, 40, 12, '#86c25a', seed=2, scale=.05)
    clouds([(6, 60, 19, 2.0), (-20, 60, 22, 2)])
    light_day(sun=(56, 0, 48), power=5.2, warm='#ffdfae')
    sky([(0, '#ffeed2'), (.15, '#b5e0f7'), (.5, '#4a9fe8')], .62)
    camera((0, -7.4, 1.55), (.12, 1, 1.52), 30)
    render('gehweg', 'a', {'mitte': (0, .2, 0), 'links': (-3.2, .2, 0), 'rechts': (3.2, .2, 0), 'baeckerei': (-2.0, 2.6, 0), 'strasse': (0, -2, -.12), 'linksaussen': (-4.6, .2, 0), 'rechtsaussen': (4.6, .2, 0)})

if 'b' in V:   # ---------- Landstrasse mit Bruecke am Ortsrand ----------
    reset(33)
    gm = mat('#7cc446', .95, noise=.3, noise_scale=.7)
    box(0, 34, -.14, 150, 66, .1, gm, 0)

    # Bach schlaengelt sich durch die Wiese auf die Bruecke zu
    def bc(y):
        return 1.2 + 3.4 * math.sin((y - 4) * .085)
    for hw, zz, mm in ((1.0, -.03, mat('#d9c08c', .95, noise=.2)), (.72, -.018, mat('#4fc0dd', .15, noise=.35, noise_scale=.9, color2='#2f94c4', bump=.1))):
        VV, FF = [], []
        for k in range(61):
            y = 1.5 + k * .74
            wdt = hw * (1.5 + .035 * y)
            VV += [(bc(y) - wdt, y, zz), (bc(y) + wdt, y, zz)]
            if k:
                FF.append((2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k))
        _mesh(VV, FF, [mm])
    for i in range(70):
        y = 6 + 34 * random.random()
        sd = random.choice([-1, 1])
        q = random.uniform(.14, .34)
        ball(bc(y) + sd * (.95 * (1.5 + .035 * y)) + random.uniform(-.2, .2), y, 0, q, mat(random.choice(['#b8ab9c', '#a39a92', '#cbbda8']), .9, noise=.2), scale=(1.2, 1, .75), lumpy=.3, sub=3)
    for i in range(60):
        y = 12 + 24 * random.random()
        x = bc(y) + random.choice([-1, 1]) * 1.25 * (1.5 + .035 * y) + random.uniform(-.2, .3)
        for q in range(4):
            tube([(x + q * .08, y, -.05), (x + q * .08 + random.uniform(-.12, .12), y, random.uniform(.5, 1.0))], .025, mat('#5f9f38', .9))
    # Strasse
    box(0, -1.6, -.2, 90, 5.2, .19, mat('#7d7986', .9, noise=.12, noise_scale=1.3, bump=.05), 0)
    for i in range(-9, 10):
        box(i * 2.3, -1.7, -.009, 1.15, .12, .006, '#f4efe2', 0)
    box(0, .8, -.009, 90, .1, .006, '#f4efe2', 0)
    paving(-16, 1.0, 16, 2.1, .42, .37, ['#d8bd9a', '#ccae8a', '#e2caa8'], z=.03, jitter=.012)
    # Bruecke: Steinbruestung
    st = ['#d9c3a2', '#c9b08c', '#e4d0b0', '#bfa583']
    x0_, x1_ = -1.9, 4.3
    for row in range(1):
        n = 9
        for i in range(n):
            w_ = (x1_ - x0_) / n
            xx = x0_ + (i + .5 + (.5 if row % 2 else 0)) * w_
            if xx > x1_:
                continue
            box(xx, 2.35, .03 + row * .25, w_ - .025, .36, .235, mat(random.choice(st), .9, noise=.12, noise_scale=4), .035)
    box((x0_ + x1_) / 2, 2.35, 0, x1_ - x0_, .28, .27, mat('#9a866c', .95), 0)
    for i in range(8):
        w_ = (x1_ - x0_ + .2) / 8
        box(x0_ - .1 + (i + .5) * w_, 2.35, .27, w_ - .02, .5, .11, mat('#ecdcc0', .85, noise=.1), .035)
    ir = mat('#2f6f78', .45)
    for zz, rr in ((.5, .022), (1.02, .035)):
        tube([(x0_, 2.35, zz), (x1_, 2.35, zz)], rr, ir)
    for i in range(41):
        xx = x0_ + (x1_ - x0_) * (i + .5) / 41
        tube([(xx, 2.35, .36), (xx, 2.35, 1.02)], .014, ir)
    for i in range(3):
        flowerbox(x0_ + (x1_ - x0_) * (i + .5) / 3, 2.16, .72, 1.15, c='#8a4b2d')
    for px in (x0_ - .1, x1_ + .1):
        box(px, 2.35, 0, .6, .6, 1.15, mat('#d3bb96', .9, noise=.15, noise_scale=3), .04)
        box(px, 2.35, 1.13, .74, .74, .13, mat('#ecdcc0', .85, noise=.1), .04)
        ball(px, 2.35, 1.42, .2, mat('#ecdcc0', .85, noise=.1), sub=3)
    # Holzzaun ausserhalb der Bruecke
    wd = mat('#a86f3f', .85, wood=True)
    for a_, b_ in ((-14.5, -2.6), (5.0, 15)):
        n = int((b_ - a_) / 1.6)
        for i in range(n + 1):
            fx = a_ + (b_ - a_) * i / n
            box(fx, 2.5, -.05, .13, .13, 1.0, wd, .025, 3)
        for zz in (.38, .74):
            box((a_ + b_) / 2, 2.44, zz, b_ - a_, .05, .12, wd, .015)
    grass(-15, 2.2, -2.4, 9, 1900, h=.2)
    grass(4.7, 2.2, 15, 9, 1700, h=.2)
    flowers(-12, 2.75, -2.5, 6, 130, h=.4)
    flowers(5, 2.75, 12, 6, 110, h=.4)
    # Ortsschild
    for q in (-.62, .62):
        cyl(-3.35 + q, 2.05 + .1, 0, .035, 1.75, mat('#c9ccd6', .4, .3))
    box(-3.35, 2.08, 1.02, 1.5, .05, .86, mat('#2b2b38', .5), .04)
    box(-3.35, 2.05, 1.05, 1.44, .05, .80, mat('#ffcf26', .5, emit=.05), .035)
    text('Unterberg', -3.35, 2.01, 1.55, .27, '#2b2b38', extrude=.004)
    text('Kreis Oberberg', -3.35, 2.01, 1.24, .13, '#2b2b38', extrude=.004)
    # Wegweiser rechts
    cyl(4.5, 1.95, 0, .05, 2.55, wd)
    for zz, tx, sg, cc in ((2.25, 'See 3 km', 1, '#fff3dc'), (1.88, 'Stadt', -1, '#fff3dc')):
        prism([(-.62, -.14), (.5, -.14), (.72, 0), (.5, .14), (-.62, .14)] if sg > 0 else [(.62, -.14), (-.5, -.14), (-.72, 0), (-.5, .14), (.62, .14)], .05, mat(cc, .7), (4.5 + sg * .1, 1.88, zz), bevel=.01)
        text(tx, 4.5 + sg * .08, 1.845, zz, .19, '#2f7f5f', extrude=.004)
    # Dorf links im Hintergrund, Baeume, Huegel
    house(-13.5, 21, 5, 5, 3.8, '#ffe09a', '#c65a3a', cols=3, timber=True)
    house(-19.5, 24, 5.6, 5, 3.9, '#f7b8a0', '#a8482f', cols=3, shutters='#fff3dc')
    house(-7.6, 26, 5.6, 5, 3.8, '#fbe3b8', '#b3533a', cols=3, shutters='#3f8f88')
    house(-12.6, 33, 5.2, 5, 4.6, '#a9d8d0', '#8f4a5a', cols=3)
    box(-9.6, 38, 0, 2.6, 2.6, 8.4, mat('#f3dcb0', noise=.08), .03)
    cyl(-9.6, 38, 8.4, 2.15, 4.6, mat('#a8482f', noise=.2), r2=.02, seg=4, rot=(0, 0, 45), smooth=False)
    cyl(-9.6, 36.65, 6.7, .75, .08, '#fff8e6', rot=(90, 0, 0))
    box(-9.6, 36.55, 6.74, .1, .04, .55, '#3b2b2b', 0)
    box(-9.4, 36.55, 6.7, .42, .04, .1, '#3b2b2b', 0)
    hedge(-20, 16, -5.5, 17, 1.0)
    tree(-8.2, 13, 4.2, '#58a83a')
    tree(-3.2, 17, 4.0, '#6bb040')
    tree(9.2, 8.5, 4.8, '#58a83a', s=1.15)
    tree(12.6, 12, 5, '#6bb040', s=1.2)
    tree(13.6, 24, 5, '#4f9e35', s=1.3)
    tree(-11.6, 6.5, 4.6, '#6bb040', s=1.1)
    bush(6.4, 5.2, .6)
    bush(-5.2, 5.6, .55)
        # Heuballen + Windmuehle rechts
    for x_, y_ in ((10.8, 19), (13.6, 21), (8.2, 27)):
        cyl(x_, y_, .0, .75, 1.1, mat('#e8bf5a', .95, noise=.3, noise_scale=8), rot=(90, 0, 25), bevel=.06)
    ridge(-80, 90, 46, 10, '#8fca52', '#7ab845', seed=3, scale=.05, noise_scale=.12)
    ridge(-90, 100, 62, 17, '#6fae5e', seed=8, scale=.045)
    ridge(-140, 140, 95, 40, '#8fa9c9', '#7f97bd', seed=4, scale=.05, base=.25, noise_scale=.08)
    woods(-40, 48, 45, .8, 30, 1.5)
    clouds([(-22, 92, 25, 2.7), (3, 92, 24, 3.2), (27, 92, 27, 2.6), (43, 92, 20, 2.5)])
    light_day(sun=(54, 0, 46), power=5.0, warm='#ffe3b8')
    sky([(0, '#fff0d8'), (.13, '#bfe6fb'), (.5, '#459cea')], .62)
    camera((.6, -6.9, 1.6), (.45, 1, 1.48), 30)
    render('gehweg', 'b', {'mitte': (.5, .1, 0), 'links': (-2.7, .1, 0), 'rechts': (3.7, .1, 0), 'bruecke': (1.7, 1.6, .03), 'linksaussen': (-3.9, .1, 0), 'rechtsaussen': (4.9, .1, 0)})
