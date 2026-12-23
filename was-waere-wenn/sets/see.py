"""Set see (Folge 1)."""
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


def ridge(x0, x1, y, h, c, c2=None, depth=14, seed=0, scale=.05, base=.45, z=-.3, noise=.22, noise_scale=.35, rough=.95, taper=0):
    """Huegelkette von x0 bis x1, vorne bei y beginnend."""
    nx, ny = 120, 14
    V, F = [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx
            k = base + (1 - base) * (.5 + .5 * _mn.noise(Vector((x * scale, seed * 7.3, .5))) * 1.7) + .12 * _mn.noise(Vector((x * scale * 3.3, seed * 3.1, 2.5)))
            if taper:
                k *= math.sin(min(1, (x - x0) / taper, (x1 - x) / taper) * math.pi / 2) ** 1.2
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
reset(61)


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


WZ = -.42                       # Wasserspiegel
SUN_AZ, SUN_EL = -11, 6.4


def shore(x):
    """y der Uferlinie bei x (Land liegt davor, also bei kleinerem y)."""
    a = -4.9 + 3.0 * (1 - math.exp(-(max(0, -x - 1.0) / 1.0) ** 2)) + max(0, -x - 3.2) * .9
    b = -4.9 + 1.5 * (1 - math.exp(-(max(0, x - 1.1) / 1.6) ** 2)) + max(0, x - 3.4) * .75
    return (a if x < 0 else b) + .18 * _mn.noise(Vector((x * .9, 0, 0)))


def gz(x, y):
    t = min(1, max(0, (y - shore(x) + .9) / 1.5))
    return .06 * _mn.noise(Vector((x * .6, y * .6, 1))) * (1 - t) - .03 - .75 * (t * t * (3 - 2 * t))


# Ufer
nx, ny = 170, 150
VV, FF, II = [], [], []
for j in range(ny + 1):
    for i in range(nx + 1):
        x, y = -17 + 34 * i / nx, -10 + 24 * j / ny
        VV.append((x, y, gz(x, y)))
for j in range(ny):
    for i in range(nx):
        a = j * (nx + 1) + i
        z = (VV[a][2] + VV[a + nx + 2][2]) / 2
        if z < -.74:
            continue
        FF.append((a, a + 1, a + nx + 2, a + nx + 1))
        II.append(1 if z < -.17 else 0)
_mesh(VV, FF, [mat('#86ad3a', .95, noise=.35, noise_scale=.9), mat('#d9a468', .95, noise=.2, noise_scale=3)], II, smooth=True)
# Wasser bis zum Horizont
terrain(700, 420, mat('#c98068', .09, noise=.25, noise_scale=.05, color2='#8a6fa0', bump=.13), 0, 195, WZ, res=4)


def tuft(cols, n, x0, x1, y0, y1, h, wd=.02):
    for c in cols:
        v, f = [], []
        for _ in range(n):
            x, y = random.uniform(x0, x1), random.uniform(y0, y1)
            z = gz(x, y)
            if abs(x) < 1.12 or z < -.2:
                continue
            for _ in range(4):
                a = random.random() * 6.28
                ox, oy = random.uniform(-.06, .06), random.uniform(-.06, .06)
                q = h * random.uniform(.6, 1.3)
                k = len(v)
                v += [(x + ox - math.cos(a) * wd, y + oy - math.sin(a) * wd, z - .02), (x + ox + math.cos(a) * wd, y + oy + math.sin(a) * wd, z - .02), (x + ox + random.uniform(-.08, .08), y + oy, z + q)]
                f.append((k, k + 1, k + 2))
        _mesh(v, f, [mat(c, .9)])


tuft(['#9cc045', '#7da83a', '#c4c452'], 2600, -9, 9, -9, 2, .17)
for _ in range(210):
    x, y = random.uniform(-8, 8), random.uniform(-7.6, 1)
    z = gz(x, y)
    if abs(x) < 1.2 or z < -.12:
        continue
    q = random.uniform(.16, .34)
    cyl(x, y, z, .008, q, '#6d9a35', seg=6)
    ball(x, y, z + q, .045, mat(random.choice(['#ffffff', '#ffd23e', '#ff8fb0', '#b98af0', '#ff6a5a']), .8, emit=.08), scale=(1, 1, .6), sub=2)

# ---------- Steg ----------
pw = [mat(c, .7, wood=True) for c in ('#c98a55', '#b97a48', '#d39a62', '#c08050')]
dk = mat('#8a5533', .8, wood=True)
y = -9.8
while y < -.45:
    box(random.uniform(-.02, .02), y, -.07, 2.0, .205, .07, random.choice(pw), .014, random.uniform(-.4, .4))
    y += .222
PX = 2.45                      # halbe Breite der Plattform
x = -PX + .11
while x < PX:
    box(x, .75 + random.uniform(-.015, .015), -.07, .205, 2.3, .07, random.choice(pw), .014, random.uniform(-.3, .3))
    x += .222
for s in (-.8, .8):
    box(s, -5.1, -.24, .13, 9.4, .17, dk, .02)
for yy in (-.36, 1.86):
    box(0, yy, -.25, PX * 2, .1, .18, dk, .02)
for s in (-PX, PX):
    box(s, .75, -.25, .1, 2.3, .18, dk, .02)
post = mat('#9a6038', .8, wood=True)


def pfosten(x, y, top):
    cyl(x, y, -1.4, .1, 1.4 + top, post, bevel=.02)
    for q in range(3):
        tube([(x + math.cos(i / 16 * 6.283) * .108, y + math.sin(i / 16 * 6.283) * .108, top - .16 + q * .032) for i in range(16)], .016, mat('#efd9ae', .95), True)
    if top < 1:
        cyl(x, y, top, .115, .03, '#e8c79a', r2=.06)


def laterne(x, y, z, s=1.0, p=16):
    c = '#3a3348'
    cyl(x, y, z, .10 * s, .035 * s, c)
    cyl(x, y, z + .035 * s, .075 * s, .17 * s, mat('#ffd98a', emit=4.5), bevel=.01)
    for i in range(4):
        a = i / 4 * 6.283 + .785
        cyl(x + math.cos(a) * .088 * s, y + math.sin(a) * .088 * s, z + .03 * s, .009 * s, .18 * s, c, seg=8)
    cyl(x, y, z + .205 * s, .115 * s, .09 * s, c, r2=.03 * s)
    tube([(x + math.cos(i / 12 * 3.1416) * .05 * s, y, z + .29 * s + math.sin(i / 12 * 3.1416) * .06 * s) for i in range(13)], .008 * s, c)
    if p:
        point(x, y - .16, z + .16 * s, p, '#ffb35e', .12)


vor0 = set(bpy.data.objects)
for yy in (-6.6, -4.5, -2.4):
    for s in (-1.08, 1.08):
        pfosten(s, yy, .42 if yy > -6 else .3)
for s in (-1, 1):
    laterne(s * 1.08, -2.4, .45, 1.0, 12)
VORN = [o for o in set(bpy.data.objects) - vor0 if o.type in ('MESH', 'CURVE')]      # liegt vor den Figuren auf der Plattform
for s in (-1, 1):
    pfosten(s * (PX + .02), -.42, 2.25)
    pfosten(s * (PX + .02), 1.92, 2.25)
# Lichterkette rund um die Plattform
cor = [(-PX, -.42), (-PX, 1.92), (PX, 1.92), (PX, -.42)]
for k, (a, b) in enumerate(zip(cor, cor[1:])):
    n = 18 if k == 1 else 10
    P_ = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 2.16 - (.42 if k == 1 else .28) * (1 - (2 * i / n - 1) ** 2)) for i in range(n + 1)]
    tube(P_, .008, '#4a3a3a')
    for i in range(1, n):
        cyl(P_[i][0], P_[i][1], P_[i][2] - .05, .013, .05, '#4a3a3a', seg=8)
        flat(ball(P_[i][0], P_[i][1], P_[i][2] - .085, .042, mat('#ffe08f', emit=5), sub=2))
for s in (-1, 1):
    laterne(s * PX, 1.92, 2.25, 1.15, 14)
    laterne(s * PX, -.42, 2.25, 1.15, 14)
# Kleinkram auf dem Steg: Korb, Laterne, Rucksack, Schuhe
cyl(2.05, -.12, 0, .17, .24, mat('#c98d4a', .9, wood=True, bump=.4), r2=.22)
tube([(2.05 + math.cos(i / 14 * 3.1416) * .2, -.12, .24 + math.sin(i / 14 * 3.1416) * .22) for i in range(15)], .014, '#a86f3a')
ball(2.0, -.16, .27, .13, mat('#e8553c', .95), scale=(1.2, 1, .5), lumpy=.3, sub=3)
ball(2.13, -.06, .29, .075, '#ffd23e', sub=3)
box(-2.05, -.1, 0, .34, .22, .44, mat('#3f7fd1', .9), .09, 12)
box(-2.03, -.22, .05, .24, .1, .2, mat('#2f63b0', .9), .04, 12)
for q in (-1, 1):
    ball(-1.62 + q * .06, -.2 + q * .02, .045, .06, '#ff5f7e', scale=(.75, 1.7, .75), sub=3)

# ---------- Boot, Schilf, Seerosen, Baeume ----------


def boot(x, y, z, L=2.9, B=1.15, rot=0, c='#e8553c'):
    n, m = 24, 10
    V, F, I = [], [], []
    for lay, off in ((0, 0), (1, .05)):
        for i in range(n + 1):
            t = i / n * 2 - 1
            w = B / 2 * (1 - abs(t) ** 2.6) ** .75 * (.98 if t < 0 else 1)
            sh = .16 * t * t + (.12 * t ** 2 if t > 0 else 0)
            for j in range(m + 1):
                a = -math.pi / 2 + math.pi * j / m
                V.append((t * (L / 2 - off), math.sin(a) * max(w - off, .001), .46 + sh - math.cos(a) ** .7 * (.46 - off)))
        b0 = lay * (n + 1) * (m + 1)
        for i in range(n):
            for j in range(m):
                a = b0 + i * (m + 1) + j
                F.append((a, a + 1, a + m + 2, a + m + 1))
                I.append(1 if lay else (2 if j in (0, m - 1) else 0))
    o = _mesh(V, F, [mat(c, .5), mat('#c98d55', wood=True), mat('#fff3dc', .6)], I, smooth=True, loc=(x, y, z))
    a = math.radians(rot)
    o.rotation_euler = (0, 0, a)
    for s in (-1, 1):
        P_ = []
        for i in range(n + 1):
            t = i / n * 2 - 1
            w = B / 2 * (1 - abs(t) ** 2.6) ** .75 * s
            lx, ly = t * L / 2, w
            P_.append((x + lx * math.cos(a) - ly * math.sin(a), y + lx * math.sin(a) + ly * math.cos(a), z + .47 + .16 * t * t + (.12 * t ** 2 if t > 0 else 0)))
        tube(P_, .03, '#fff3dc')
    for t in (-.45, .15):
        box(x + t * L / 2 * math.cos(a), y + t * L / 2 * math.sin(a), z + .3, .24, B * .9, .04, mat('#d9a066', wood=True), .01, rot)
    for s in (-1, 1):
        ly = s * .3
        p = [(-1.0, ly * .6, .42), (.95, ly, .56)]
        q = [(x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a), z + w) for u, v, w in p]
        tube(q, .024, '#e8bf86')


boot(3.75, -1.2, WZ - .16, rot=62, c='#e8553c')
tube([(1.12, -2.4, .3), (1.7, -2.3, .06), (2.4, -2.4, .0), (3.05, -2.35, .2)], .014, '#efd9ae')


def schilf(x, y, n, r, h=1.5, z=-.7):
    for i in range(n):
        a, q = random.random() * 6.28, r * math.sqrt(random.random())
        bx, by = x + math.cos(a) * q, y + math.sin(a) * q * .6
        hh = h * random.uniform(.6, 1.15)
        lx, ly = random.uniform(-.28, .28) * h * .6, random.uniform(-.1, .1)
        if i % 7 == 0:
            tube([(bx, by, z), (bx + lx * .2, by, z + hh * .6), (bx + lx * .45, by + ly, z + hh)], .012, mat('#8f9a40', .9))
            o = cyl(bx + lx * .45, by + ly, z + hh - .03, .038, .24, mat('#7a4526', .95), bevel=.02, seg=14)
        else:
            w = .024
            pts = [(bx, by, z), (bx + lx * .25, by, z + hh * .5), (bx + lx * .8, by + ly, z + hh * .92)]
            v = [(pts[0][0] - w, by, z), (pts[0][0] + w, by, z), (pts[1][0] + w, by, pts[1][2]), (pts[1][0] - w, by, pts[1][2]), (pts[2][0], pts[2][1], pts[2][2])]
            _mesh(v, [(0, 1, 2, 3), (3, 2, 4)], [mat(random.choice(['#7f9f3a', '#98b045', '#6b8f3a', '#b5b24e']), .9)])


schilf(-3.3, -1.0, 60, .7, 1.7)
schilf(-4.5, .4, 80, 1.0, 1.9)
schilf(-6.3, 2.2, 90, 1.3, 2.0)
schilf(3.0, -3.8, 40, .45, 1.05)
schilf(5.7, .4, 80, 1.0, 1.8)
schilf(7.4, 1.8, 80, 1.4, 1.9)
for i in range(20):
    x, y = (random.uniform(-4.6, -2.9), random.uniform(1.4, 4.5)) if i < 12 else (random.uniform(3.2, 5.4), random.uniform(1.6, 4.6))
    r = random.uniform(.14, .28)
    flat(cyl(x, y, WZ + .01, r, .02, mat('#5f9f4a', .6, noise=.2), seg=24), True)
    if i % 3 == 0:
        for q in range(7):
            a = q / 7 * 6.283
            o = ball(x + math.cos(a) * .06, y + math.sin(a) * .06, WZ + .08, .06, mat('#ffb0cf', .7, emit=.15), scale=(.55, .55, 1), sub=2)
            o.rotation_euler = (math.sin(a) * -.6, math.cos(a) * .6, 0)
        ball(x, y, WZ + .08, .035, '#ffd23e', sub=2)
tree(6.6, -1.0, 5.4, '#7fa038', s=1.45)
tree(-7.7, 1.8, 5.6, '#7fa038', s=1.5)
tree(-10.8, 5.2, 5.5, '#8aa83a', s=1.5)
tree(10.4, 3.5, 5.6, '#8aa83a', s=1.5)

# ---------- anderes Ufer ----------
ridge(-230, 90, 170, 7.5, '#a8687c', seed=3, taper=60, scale=.028, z=-1.2, noise=.08, noise_scale=.05)
ridge(8, 230, 165, 13, '#9a6078', seed=12, taper=60, scale=.03, z=-1.2, noise=.08, noise_scale=.05)
ridge(-260, 260, 215, 15, '#cf8086', seed=9, scale=.02, z=-1.2, noise=.08, noise_scale=.05)
ridge(-330, 330, 270, 33, '#eca08a', seed=8, scale=.016, z=-1.2, base=.3, noise=.08, noise_scale=.05)
woods(-160, -30, 160, -1.4, 40, 3.2, ('#7a4f68', '#86586c', '#6d4862'), 2)
woods(25, 150, 158, -1.4, 40, 3.0, ('#7a4f68', '#86586c', '#6d4862'), 2)
for i in range(11):
    x, y = 28 + i * 6.4 + random.uniform(-1, 1), 150 + random.uniform(-2, 2)
    w, h = random.uniform(4, 5), random.uniform(3, 4.6)
    box(x, y, -1, w, 4, h, mat(random.choice(['#e8b088', '#d99a86', '#efc090']), noise=.05), .05)
    prism([(-w * .6, 0), (w * .6, 0), (0, 2.6)], 4.6, random.choice(['#8f4450', '#9f5048']), (x, y, h - 1))
    for q in (-1, 1):
        box(x + q * w * .22, y - 2.05, h * .45 - 1, .9, .1, 1.1, mat('#ffe08a', emit=3), 0)
    flat(ball(x, y - 6, WZ + .02, 1, mat('#ffd98a', emit=1.4), scale=(.7, 9, .004), sub=2))
box(57, 156, -1, 4.6, 4.6, 12, mat('#d99a86', noise=.05), .05)
cyl(57, 156, 11, 3.6, 8, '#8f4450', r2=.03, seg=4, rot=(0, 0, 45), smooth=False)
# Segelboot
sx, sy = 27, 78
prism([(-2.6, .9), (2.8, .9), (2.0, 0), (-2.1, 0)], 1.3, '#fff3dc', (sx, sy, WZ), bevel=.05)
prism([(0, 0), (2.5, 0), (0, 6.4)], .06, mat('#fff0d8', emit=.25), (sx + .1, sy, 1.0))
prism([(0, 0), (-1.8, 0), (0, 5.2)], .06, mat('#ff9a6a', emit=.2), (sx - .1, sy, 1.0))
cyl(sx, sy, .4, .06, 7.2, '#8a5a3a')

# ---------- Licht ----------
R = 320
dx, dy = math.sin(math.radians(SUN_AZ)), math.cos(math.radians(SUN_AZ))
sunball(dx * R, dy * R, math.tan(math.radians(SUN_EL)) * R, 12.5, '#fff3b8', 1.0)
clouds([(62, 300, 78, 9.5), (128, 300, 52, 8), (-128, 310, 62, 7.5)], '#ffb08a', .5)
EVE = [(0, '#ffd27a'), (.07, '#ffb266'), (.17, '#ff8f68'), (.30, '#d9789a'), (.55, '#7a6fc4')]
sky(EVE, .95, (dx * R, dy * R, math.tan(math.radians(SUN_EL)) * R), '#fff0a0', 60, .9)
spot_sun(SUN_AZ, 13, 6.0, '#ffa552', 1.2)
spot_sun(155, 36, 1.15, '#ffb9a8', 40)

GL = []


def glitzer(cx, cy, ppx, n=520):
    """Glitzerbahn auf dem Wasser, fuer die jeweilige Kamera ausgerichtet."""
    for o in GL:
        bpy.data.objects.remove(o)
    GL.clear()
    ms = [mat('#fff2b4', emit=1.3), mat('#ffd27a', emit=1.2), mat('#ffb05a', emit=1.1)]
    for i in range(n):
        d = 5.5 * (150 / 5.5) ** random.random()
        wpx = random.gauss(0, 34 + 260 / d ** .55)
        lat = wpx / ppx * d
        x, y = cx + dx * d + lat * dy, cy + dy * d - lat * dx
        if d < 40 and gz(max(-16, min(16, x)), min(y, 13.5)) > WZ - .1 and y < 13:
            continue
        if abs(x) < PX + .15 and y < 2.0:
            continue
        w = random.uniform(5, 30) * (1.25 if abs(wpx) < 45 else .8) / ppx * d
        ry = random.uniform(1.3, 2.7) * d * d / (ppx * 1.9)
        m = ms[0] if abs(wpx) < 40 + random.random() * 40 else random.choice(ms)
        GL.append(flat(ball(x, y, WZ + .03, 1, m, scale=(w, min(ry, w * .8), .004), sub=2)))


cx, cy = .7, -8.8
glitzer(cx, cy, 1760)
camera((cx, cy, 1.68), (.1, 1, 1.18), 30)
render('see', 'a', {'steg': (.15, -1.5, 0), 'stegende': (-.1, 1.5, 0), 'links': (-1.75, .5, 0), 'rechts': (1.75, .5, 0), 'ufer': (-2.25, -2.75, gz(-2.25, -2.75)),
                    'sitz1': (-1.6, 1.62, 0), 'sitz2': (-.85, 1.62, 0), 'sitz3': (-.1, 1.62, 0), 'sitz4': (.65, 1.62, 0), 'sitz5': (1.4, 1.62, 0), 'stegvorn': (.1, -3.4, 0)}, fg=VORN)


def fg_maske(name):
    """Vordergrund-PNG: nur behalten, was in der Kulisse wirklich sichtbar ist (Pfostenteile hinter Planken und unter Wasser weg)."""
    import numpy as np
    from PIL import Image, ImageFilter
    e = '' if '--final' in sys.argv else '_prev'
    p = os.path.join(OUT, '%s_fg%s.png' % (name, e))
    b = np.asarray(Image.open(os.path.join(OUT, '%s%s.jpg' % (name, e))).convert('RGB')).astype(float)
    im = Image.open(p).convert('RGBA')
    f = np.asarray(im).astype(float)
    d = np.abs(b - f[..., :3]).max(axis=2)
    k = Image.fromarray(((d < 40) * 255).astype('uint8')).filter(ImageFilter.MedianFilter(9 if not e else 5))
    al = np.asarray(im.getchannel('A')).astype(float)
    edge = (al > 0) & (al < 250)          # weiche Kanten behalten, wenn daneben Sichtbares liegt
    near = np.asarray(k.filter(ImageFilter.MaxFilter(5)))
    m = np.where(edge, near, np.asarray(k)) / 255
    m[:int(m.shape[0] * .79)] = 1         # Laternen liegen komplett frei
    im.putalpha(Image.fromarray((al * m).astype('uint8')))
    im.save(p)


if '--view' not in sys.argv or sys.argv[sys.argv.index('--view') + 1] == 'a':
    fg_maske('see_a')
cx, cy = .25, -3.75
glitzer(cx, cy, 1760, 420)
camera((cx, cy, 1.3), (.05, 1, 1.14), 30)
render('see', 'b', {'steg': (0, .9, 0), 'jule': (-.95, 1.2, 0), 'du': (.75, .85, 0), 'links': (-1.75, 1.0, 0), 'rechts': (1.8, 1.0, 0)})
cx, cy = .15, -2.2
glitzer(cx, cy, 1877, 420)
camera((cx, cy, 1.05), (-.28, 1, 1.15), 32)
render('see', 'c', {'jule': (-1.0, 1.0, 0), 'du': (.45, .85, 0), 'mitte': (-.28, .95, 0)})
