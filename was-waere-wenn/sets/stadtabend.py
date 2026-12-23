"""Set stadtabend (Folge 1)."""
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


def sunball(x, y, z, r, c='#fff0b0', e=1.6):
    o = flat(ball(x, y, z, r, mat(c, 1, emit=e), sub=5))
    o.visible_diffuse = False
    return o


def spot_sun(az, el, power, c, soft=1.2):
    """Sonne, die aus Richtung Azimut az (Grad, 0 = hinten im Bild, + = rechts) und Hoehe el scheint."""
    _sun_dir = Vector((math.sin(math.radians(az)) * math.cos(math.radians(el)), math.cos(math.radians(az)) * math.cos(math.radians(el)), math.sin(math.radians(el))))
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy = power
    l.color = rgb(c)[:3]
    l.angle = math.radians(soft)
    o = bpy.data.objects.new('sun', l)
    o.rotation_euler = (-_sun_dir).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return _sun_dir


EVE = [(0, '#ffd074'), (.10, '#ffa95c'), (.24, '#ff8a6a'), (.42, '#c878a0'), (.75, '#6f6fbf')]

if 'a' in V:   # ---------- Kleinstadtgasse, Sonne tief ueber den Daechern ----------
    reset(41)
    # Strasse: Kopfsteinpflaster, laeuft nach hinten
    paving(-2.9, -9, 2.9, 24, .34, .30, ['#b98f7a', '#c79c80', '#a98272', '#d0a888'], z=-.02, jitter=.018, joint='#6b5148')
    for s in (-1, 1):
        paving(min(s * 3.1, s * 5.2), -9, max(s * 3.1, s * 5.2), 24, .52, .6, ['#dcb894', '#cfa983', '#e4c39f'], z=.04, jitter=.008)
        for j in range(36):
            box(s * 3.0, -8.5 + j * .92, -.05, .2, .9, .12, mat('#d8c0a4', .85, noise=.12), .025)
    box(0, 34, -.16, 120, 20.4, .1, mat('#c79c80', noise=.1), 0)
    # Haeuser links (Front nach +x) und rechts (Front nach -x)
    L = [(1.0, 5.4, 5.0, '#f7b08c', '#a8482f', None, True), (6.8, 5.6, 4.6, '#ffd98f', '#c65a3a', '#c9566f', False), (12.6, 5.4, 5.2, '#a9cfc4', '#8f4a5a', None, True), (18.4, 5.6, 4.7, '#f3a878', '#b3533a', '#fff3dc', False)]
    R = [(-.6, 5.6, 4.8, '#ffdf9e', '#b3533a', '#2f7f78', False), (5.2, 5.4, 5.2, '#e9a0a0', '#8f4a5a', None, True), (11.0, 5.6, 4.5, '#fbe3b8', '#c65a3a', '#3f7fa8', False), (16.8, 5.4, 5.0, '#b9d49a', '#a8482f', None, True)]
    for sgn, row in ((-1, L), (1, R)):
        for (yy, w, h, wc, rc, sh, tb) in row:
            house(sgn * 8.0, yy, w, 5.4, h, wc, rc, rot=90 if sgn < 0 else -90, cols=3, shutters=sh, timber=tb, lit=.62)
            fx = sgn * (8.0 - 2.7 - .2)
            for q in (-1, 1):
                for zz in (h / 2 * .32 - .2, h / 2 * 1.32 - .2):
                    for i in range(8):
                        ball(fx, yy + q * w / 3 - .4 + i * .115, zz + .1 + random.uniform(-.03, .05), .09, mat(random.choice(['#5aa83c', '#5aa83c', '#ff5f7e', '#ffd23e', '#ffffff']), .9), lumpy=.3, sub=2)
                    box(fx, yy + q * w / 3, zz - .1, .2, 1.0, .17, mat('#9a5a30', wood=True), .02)
            box(sgn * 8.3, yy + 1, h + .8, .5, .5, 1.4, mat('#a85a44', noise=.2), .02)
    # Abschluss hinten: niedrige Haeuser, Kirchturm, Huegel
    house(-5.6, 32, 5.2, 5, 3.2, '#d98f7a', '#8f4a4a', cols=3, lit=.8)
    house(5.9, 33, 5.4, 5, 3.4, '#d9a07a', '#7f4050', cols=3, lit=.8)
    house(.3, 37, 5.0, 5, 2.4, '#c98a80', '#7f4458', cols=3, lit=.8)
    box(4.6, 44, 0, 2.8, 2.8, 8.6, mat('#c98f80', noise=.08), .03)
    cyl(4.6, 44, 8.6, 2.3, 5.2, mat('#7a4a66', noise=.2), r2=.02, seg=4, rot=(0, 0, 45), smooth=False)
    ridge(-80, 80, 62, 6.5, '#a8627a', seed=3, scale=.05, noise=.08)
    ridge(-120, 120, 90, 11, '#d08488', seed=6, scale=.04, noise=.08)
    # Brunnen auf der Gasse
    bx, by = -.2, 10.5
    sm = mat('#d9bfa0', .85, noise=.15, noise_scale=3)
    cyl(bx, by, -.02, 1.55, .16, sm, seg=8, bevel=.03, smooth=False)
    cyl(bx, by, .12, 1.25, .55, sm, seg=8, bevel=.03, smooth=False)
    cyl(bx, by, .62, 1.38, .1, mat('#ecd4b4', .8), seg=8, bevel=.03, smooth=False)
    cyl(bx, by, .70, 1.12, .04, mat('#4fb0c9', .08, emit=.1), seg=32)
    cyl(bx, by, .6, .2, 1.1, sm, r2=.13)
    cyl(bx, by, 1.6, .28, .22, sm, r2=.68)
    cyl(bx, by, 1.8, .62, .03, mat('#4fb0c9', .08, emit=.1))
    cyl(bx, by, 1.8, .09, .4, sm)
    ball(bx, by, 2.3, .17, mat('#e8b84a', .35, .6))
    for i in range(8):
        a = i / 8 * 6.283
        tube([(bx + math.cos(a) * (.64 + .32 * t), by + math.sin(a) * (.64 + .32 * t), 1.84 + .12 * t - 1.2 * t * t) for t in [k / 7 for k in range(8)]], .016, mat('#c9f0ff', .1, emit=.5))
    # Baeume, Laternen, Blumen, Baenke auf den Gehwegen
    for x_, y_, h_, c_ in ((-4.15, 4.0, 3.9, '#7fae3a'), (4.15, 8.0, 4.0, '#8ab03a'), (-4.1, 14.5, 4, '#7fae3a'), (4.1, 18, 4, '#8ab03a')):
        tree(x_, y_, h_, c_, s=.78)
        cyl(x_, y_, .03, .42, .035, mat('#5b3a26', noise=.3, noise_scale=9))
    for x_, y_ in ((3.5, 2.6), (-3.5, 8.6), (3.5, 13), (-3.5, 18.5)):
        lamp_post(x_, y_, 3.1, on=True)
        point(x_, y_, 2.9, 22, '#ffb765', .2)
    bench(-4.7, .9, 90, w=1.5)
    for x_, y_ in ((-4.75, -.7), (4.8, 1.2), (4.8, -.9), (4.75, 5.6), (-4.75, 6.4)):
        pot(x_, y_, .24, .4)
    cone_tree(4.75, 3.7, 1.7, r=.38)
    cone_tree(-4.75, 2.55, 1.7, r=.38)
    bike(-4.35, -1.9, '#3f8fd0', 86)
    # Wimpelketten quer ueber die Gasse
    for y_, z_ in ((6.0, 4.6), (12.5, 4.9)):
        P_ = [(-5.2 + 10.4 * i / 22, y_, z_ - .75 * (1 - (i / 11 - 1) ** 2)) for i in range(23)]
        tube(P_, .01, '#fff6e0')
        for i in range(1, 22):
            flat(ball(P_[i][0], y_, P_[i][2] - .08, .065, mat('#ffdc8a', emit=2.2), sub=2))
    d = spot_sun(-7, 11, 7.0, '#ffa04e', 1.0)
    spot_sun(-150, 32, .55, '#ffb6a8', 40)
    sunball(-10.5, 120, 19.0, 5.6, '#fff3b8', 1.0)
    clouds([(-34, 110, 38, 3.6), (18, 112, 36, 3.6), (32, 115, 26, 3), (-3, 118, 52, 3)], '#ffb08a', .55)
    sky(EVE, .95, (-10.8, 126, 18), '#fff0a0', 60, .9)
    camera((.35, -7.6, 1.55), (.1, 5, 1.62), 30)
    render('stadtabend', 'a', {'mitte': (.1, 0, -.02), 'links': (-1.9, .1, -.02), 'rechts': (2.2, .1, -.02), 'brunnen': (-.2, 8.2, -.02), 'hinten': (1.7, 5, -.02)})

if 'b' in V:   # ---------- Wiesenweg zum See bei Sonnenuntergang ----------
    reset(52)

    def gz(x, y):
        return -.055 * max(0, y - 3) + .10 * _mn.noise(Vector((x * .25, y * .25, 1.0))) * min(1, max(0, abs(x - px(y)) - .9))

    def px(y):
        return 1.1 * math.sin(y * .16 + .1) - .25 * math.sin(.1)
    # Gelaende faellt sanft zum See ab, Weg schlaengelt sich hinein
    nx, ny = 150, 130
    VV, FF, II = [], [], []
    for j in range(ny + 1):
        y = -8 + 45 * j / ny
        for i in range(nx + 1):
            t = i / nx * 2 - 1
            x = px(y) + (t * .25 + .75 * t ** 3) * 46
            e = abs(x - px(y))
            VV.append((x, y, gz(x, y) - (.05 if e < .85 else 0)))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            FF.append((a, a + 1, a + nx + 2, a + nx + 1))
            xm = (VV[a][0] + VV[a + 1][0]) / 2
            II.append(1 if abs(xm - px(VV[a][1])) < .86 else 0)
    _mesh(VV, FF, [mat('#8fc23e', .95, noise=.3, noise_scale=.8), mat('#e0b070', .95, noise=.2, noise_scale=2.5, bump=.15)], II, smooth=True)
    # Grasbueschel, Blumen, Steine am Wegrand

    def tuft(cols, n, x0, x1, y0, y1, h, wd=.02):
        for c in cols:
            v, f = [], []
            for _ in range(n):
                x, y = random.uniform(x0, x1), y0 + (y1 - y0) * random.random() ** 1.5
                if abs(x - px(y)) < .92:
                    continue
                z = gz(x, y) - .02
                for _ in range(4):
                    a = random.random() * 6.28
                    ox, oy = random.uniform(-.06, .06), random.uniform(-.06, .06)
                    q = h * random.uniform(.6, 1.3)
                    k = len(v)
                    v += [(x + ox - math.cos(a) * wd, y + oy - math.sin(a) * wd, z), (x + ox + math.cos(a) * wd, y + oy + math.sin(a) * wd, z), (x + ox + random.uniform(-.08, .08), y + oy, z + q)]
                    f.append((k, k + 1, k + 2))
            _mesh(v, f, [mat(c, .9)])
    tuft(['#a9d048', '#8fc040', '#c4d650'], 3600, -11, 11, -5, 18, .2)
    tuft(['#86b83e', '#c9d058'], 420, -9, 9, -3, 12, .42, .014)
    for _ in range(330):
        y = -4 + 20 * random.random() ** 1.4
        x = random.uniform(-9, 9)
        if abs(x - px(y)) < 1.0:
            continue
        q = random.uniform(.2, .42)
        z = gz(x, y)
        cyl(x, y, z, .009, q, '#6d9a35', seg=6)
        ball(x, y, z + q, .055, mat(random.choice(['#ff5a4a', '#ff5a4a', '#ffffff', '#ffd23e', '#b06be0', '#ff8fb0']), .8, emit=.08), scale=(1, 1, .6), sub=2)
    for i in range(34):
        y = -4 + i * .8 + random.uniform(-.2, .2)
        x = px(y) + random.choice([-1, 1]) * random.uniform(.88, 1.02)
        ball(x, y, gz(x, y) + .02, random.uniform(.06, .15), mat(random.choice(['#c9a88c', '#b8957f', '#dcc0a0']), .9), scale=(1.2, 1, .7), lumpy=.25, sub=3)
    # Holzzaun rechts, Baum links als Rahmen, Wegweiser
    wd = mat('#a8693c', .85, wood=True)
    fp = [(3.2 + .10 * i * i * .25 + i * .12, .2 + i * 1.75) for i in range(9)]
    for i, (x, y) in enumerate(fp):
        box(x, y, gz(x, y) - .1, .12, .12, 1.0, wd, .025, random.uniform(-6, 6))
        if i:
            a, b = fp[i - 1], fp[i]
            for zz in (.4, .72):
                tube([(a[0], a[1] - .06, gz(*a) + zz), (b[0], b[1] - .06, gz(*b) + zz)], .042, wd)
    tree(-6.4, 6.2, 5.2, '#8aa836', s=1.35)
    tree(-9.5, 11, 5, '#7f9f36', s=1.2)
    tree(9.0, 12, 5.0, '#8aa836', s=1.2)
    for x_, y_ in ((-4.3, 5.4), (6.8, 8), (-6.0, 13), (5.2, 19), (-3.6, 20)):
        o0 = len(bpy.data.objects)
        ob0 = set(bpy.data.objects)
        bush(x_, y_, random.uniform(.45, .65), '#7f9f36')
        for o in set(bpy.data.objects) - ob0:
            o.location.z += gz(x_, y_)
    # See mit Steg, Bootshaus, Huegeln und Lichtern am anderen Ufer
    terrain(160, 75, mat('#f0a05c', .10, noise=.12, noise_scale=.05, color2='#e58a62', bump=.12), 0, 62, -1.42, res=4)
    for i in range(130):
        t = random.random()
        y = 27 + 55 * t
        flat(ball(-3.5 * y / 60 + random.gauss(0, .9 + 2.6 * t) + -.6, y, -1.38, 1, mat('#fff0b0', 1, emit=1.6), scale=(random.uniform(.15, .55) * (1 + t), .05 * (1 + 2 * t), .004), sub=2))
    box(3.4, 29.5, -1.15, 1.5, 9, .12, wd, .02)
    for i in range(5):
        for s in (-.7, .7):
            cyl(3.4 + s, 25.6 + i * 1.9, -1.7, .09, 1.05, mat('#8a5230', wood=True))
    box(9.0, 28, -1.3, 3.2, 3, 2.0, mat('#b5533a', wood=True), .03)
    prism([(-2.0, 0), (2.0, 0), (0, 1.35)], 3.5, mat('#6b3f4a', noise=.2), (9.0, 28, .7))
    window(9.0, 26.45, -.6, .8, .8, lit=True)
    for i in range(70):
        x = random.choice([random.uniform(-20, -4.5), random.uniform(5, 7), random.uniform(11.5, 22)])
        y = random.uniform(23.6, 26)
        tube([(x, y, -1.5), (x + random.uniform(-.1, .1), y, -.9 + random.uniform(.2, .8))], .03, mat('#7f8f36', .9))
        if i % 2:
            cyl(x, y, -.35 + random.uniform(0, .3), .07, .3, '#7a4526', seg=10)
    ridge(-90, 100, 92, 6, '#a86a78', seed=3, scale=.05, z=-1.6, noise=.08)
    ridge(-140, 140, 115, 11, '#c97f88', seed=9, scale=.035, z=-1.6, noise=.08)
    ridge(-200, 200, 160, 24, '#e39e8c', seed=4, scale=.03, z=-1.6, base=.3, noise=.08)
    woods(-60, 70, 91, -1.6, 70, 1.25, ('#8a5a5a', '#96655a', '#7a5060'), 1)
    for i in range(16):
        x = random.uniform(16, 44)
        house_c = random.choice(['#ffe0a0', '#ffc890', '#f7b0a0'])
        if i < 9:
            box(18 + i * 3, 89 + (i % 3), -1.4, 2.2, 2, 1.9, mat(house_c, noise=.05), .05)
            prism([(-1.35, 0), (1.35, 0), (0, 1.1)], 2.3, '#a04a40', (18 + i * 3, 89 + (i % 3), .5))
            for q in (-.5, .5):
                box(18 + i * 3 + q, 87.95 + (i % 3), -.6, .4, .06, .5, mat('#ffe59a', emit=2.5), 0)
    d = spot_sun(-4, 9, 6.5, '#ffa552', 1.0)
    spot_sun(-150, 35, 1.5, '#ffd0a8', 40)
    sunball(-9.5, 150, 16.5, 6.5, '#fff3b8', 1.0)
    clouds([(-48, 140, 38, 4.2), (24, 142, 41, 4.4), (48, 145, 29, 3.6), (-14, 148, 60, 3.8)], '#ffb48c', .55)
    sky(EVE, .95, (-9.5, 150, 15), '#fff0a0', 60, .9)
    camera((.3, -7.0, 1.65), (.35, 3, 1.55), 30)
    render('stadtabend', 'b', {'mitte': (px(.4), .4, -.02), 'links': (-1.75, .2, gz(-1.75, .2)), 'rechts': (2.3, .1, gz(2.3, .1)), 'weghinten': (px(7), 7, gz(px(7), 7)), 'wegmitte': (px(3.5), 3.5, gz(px(3.5), 3.5))})
