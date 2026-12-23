"""Set bushalt (Folge 1)."""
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
reset(11)
# Strasse vorn, Gehweg, Haltestelle, Vorgaerten, Haeuserreihe, Huegel
box(0, 32, -.16, 140, 66, .12, mat('#7cc24a', .95, noise=.25, noise_scale=.8), 0)
box(0, -4.8, -.22, 90, 7.4, .1, mat('#77737f', .9, noise=.12, noise_scale=1.3, bump=.05), 0)
for i in range(-8, 9):
    box(i * 2.6, -3.9, -.119, 1.3, .13, .006, '#f4efe2', 0)
box(0, -1.28, -.119, 60, .1, .006, '#f4efe2', 0)
box(-4.2, -2.0, -.119, 3.6, .09, .006, '#ffcf3e', 0)
text('BUS', -4.6, -2.45, -.112, .8, '#ffcf3e', rot=(0, 0, 0), extrude=.001)
cyl(2.6, -2.9, -.125, .34, .012, mat('#5b5866', .6, .3, noise=.2))
curb(-14, 14, -1.0)
paving(-14, -.9, 14, 2.7, .6, .45, ['#e6cfae', '#dcc29f', '#ecd9bb', '#d3b894'], jitter=.008)
# Wartehaus
sx, sy, sw, sd = 1.95, 1.55, 3.5, 1.35
fr = mat('#1f6f8f', .45)
for px in (-sw / 2, sw / 2):
    for py in (-sd / 2, sd / 2):
        box(sx + px, sy + py, 0, .1, .1, 2.35, fr, .015)
gl = mat('#d8f4ff', .08, alpha=.12)
box(sx, sy + sd / 2, .25, sw - .1, .03, 1.95, gl, 0)
for px in (-1, 1):
    box(sx + px * sw / 2, sy + .1, .25, .03, sd - .35, 1.95, gl, 0)
    box(sx + px * sw / 2, sy, .2, .07, sd, .07, fr, .01)
for zz in (.2, 2.2):
    box(sx, sy + sd / 2, zz, sw, .07, .08, fr, .01)
for px in (-sw / 6, sw / 6):
    box(sx + px, sy + sd / 2, .2, .05, .06, 2.05, fr, .01)
box(sx, sy - .12, 2.33, sw + .5, sd + .65, .16, mat('#f26a3d', .6), .06)
box(sx, sy - .12, 2.48, sw + .3, sd + .45, .07, mat('#ffcf5a', .6), .03)
box(sx, sy - sd / 2 - .47, 2.36, 1.9, .05, .27, mat('#1f6f8f', .5), .02)
text('Marktweg', sx, sy - sd / 2 - .51, 2.49, .23, mat('#ffffff', emit=.3))
bench(sx + .15, sy + .22, 0, w=2.3, c='#c97a3a')
# Fahrplan + Plakate an der Glaswand
bx = sx - sw / 3
yy = sy + sd / 2 - .06
box(bx, yy, .95, .78, .05, 1.08, '#1f6f8f', .02)
box(bx, yy - .03, 1.0, .68, .02, .98, '#fff8e6', .005)
text('FAHRPLAN', bx, yy - .05, 1.88, .1, '#1f6f8f', extrude=.003)
for r_ in range(9):
    for q in range(4):
        box(bx - .24 + q * .16, yy - .045, 1.08 + r_ * .078, .11 if q else .07, .008, .03, random.choice(['#3b4a6b', '#3b4a6b', '#e8553c']), 0)
qx = sx + sw / 3
box(qx, yy, .95, .82, .05, 1.08, '#1f6f8f', .02)
box(qx, yy - .03, 1.0, .72, .02, .98, '#ff9d3c', .005)
ball(qx, yy - .04, 1.5, .24, '#ffe28a', scale=(1, .06, 1), sub=3)
prism([(-.36, 0), (.36, 0), (.36, .16), (.12, .34), (-.08, .16), (-.22, .26), (-.36, .1)], .01, mat('#2f8f6a'), (qx, yy - .055, 1.0))
text('STADTFEST', qx, yy - .07, 1.84, .13, '#ffffff', extrude=.004)
# Muelleimer, Haltestellenschild
bin_(4.15, 1.75)
hx, hy = -1.75, .15
cyl(hx, hy, 0, .16, .07, '#8a8f9f', r2=.12)
cyl(hx, hy, 0, .035, 2.95, mat('#c9ccd6', .4, .3))
cyl(hx, hy - .05, 2.62 - .03, .36, .06, mat('#2f9f4c', .5), rot=(90, 0, 0), bevel=.01)
cyl(hx, hy - .075, 2.62 - .03, .31, .06, mat('#ffd52e', .5, emit=.08), rot=(90, 0, 0), bevel=.01)
text('H', hx, hy - .115, 2.6, .46, '#2f9f4c', extrude=.012)
box(hx, hy - .05, 1.95, .62, .05, .24, mat('#ffffff', .5), .02)
text('Linie 7', hx, hy - .085, 2.07, .16, '#1f6f8f', extrude=.004)
box(hx, hy - .05, 1.15, .4, .05, .62, mat('#1f6f8f', .5), .02)
box(hx, hy - .08, 1.19, .33, .02, .54, '#fff8e6', .005)
for r_ in range(6):
    box(hx, hy - .095, 1.24 + r_ * .075, .25, .008, .025, '#3b4a6b' if r_ < 5 else '#e8553c', 0)
# Hecke, Zaun und Vorgarten
hedge(-13, 3.35, -5.2, 3.35, .85)
hedge(4.9, 3.35, 13, 3.35, .85)
for i in range(38):
    fx = -4.7 + i * .25
    prism([(-.07, 0), (.07, 0), (.07, .78), (0, .88), (-.07, .78)], .035, mat('#fff3dc', .8), (fx, 3.25, .02))
for zz in (.25, .62):
    box(0, 3.29, zz, 9.5, .04, .07, mat('#f3e2c3', .8), .005)
grass(-14, 2.75, 14, 8, 2600, h=.13)
flowers(-5, 3.6, 5, 6, 130, h=.4)
flowers(-13, 2.75, 13, 3.0, 70, h=.16)
for x_, r_ in ((-3.6, .5), (3.9, .55), (-.9, .4)):
    bush(x_, 4.1, r_)
# Haeuser
house(-9.6, 12.5, 5.6, 5, 4.3, '#f7b8a0', '#a8482f', cols=3, shutters='#fff3dc', floors=2)
house(-3.6, 13.2, 5.0, 5, 4.5, '#ffe09a', '#c65a3a', cols=3, timber=True, floors=2)
house(2.1, 12.6, 5.6, 5, 4.2, '#a9d8d0', '#b3533a', cols=3, shutters='#e8705a', floors=2)
house(7.9, 13.0, 5.0, 5, 4.6, '#fbe3b8', '#8f4a5a', cols=3, timber=True, floors=2)
house(13.8, 12.6, 5.6, 5, 4.2, '#f2a878', '#c65a3a', cols=3, shutters='#3f8f88', floors=2)
for x_ in (-10.5, -2.6, 3.4, 9.3):
    box(x_, 13.4, 5.0, .5, .5, 1.3, mat('#b5654a', noise=.2), .02)
    box(x_, 13.4, 6.3, .62, .62, .12, '#8a4a36', .02)
box(0, 9.3, -.03, 60, 1.2, .05, mat('#e0c9a4', noise=.12), 0)
tree(-6.7, 7.8, 4.4, '#58a83a')
tree(5.1, 8.2, 4.2, '#4f9e35')
tree(-13.0, 8.0, 5, '#6bb040')
tree(11.2, 7.6, 4.6, '#6bb040')
tree(-7.4, 4.6, 3.6, '#66ad3c', s=.8)
# Kirchturm, Huegel
box(-.8, 27, 0, 2.6, 2.6, 9.0, mat('#f3dcb0', noise=.08), .03)
cyl(-.8, 27, 9.0, 2.15, 4.2, mat('#5b7f8f', noise=.2), r2=.02, seg=4, rot=(0, 0, 45), smooth=False)
cyl(-.8, 25.65, 7.2, .82, .08, '#8a5a33', rot=(90, 0, 0))
cyl(-.8, 25.6, 7.2, .7, .08, '#fff8e6', rot=(90, 0, 0))
for i in range(12):
    box(-.8 + math.sin(i / 12 * 6.283) * .56, 25.54, 7.24 + math.cos(i / 12 * 6.283) * .56 - .05, .07, .03, .1, '#3b2b2b', 0)
box(-.8, 25.52, 7.2, .08, .03, .48, '#3b2b2b', 0)
box(-.62, 25.52, 7.2, .38, .03, .08, '#3b2b2b', 0)
ridge(-70, 70, 34, 11, '#86c25a', seed=2, scale=.05)
ridge(-90, 90, 55, 18, '#7fb39a', seed=5, scale=.045)
woods(-34, 34, 33, 1.5, 34, 1.7)
clouds([(-13.5, 60, 15.5, 1.9), (8.5, 62, 16.5, 1.6), (22, 60, 15.5, 2.2), (-27, 60, 16, 2), (-3.5, 64, 18.5, 1.5)])
lamp_post(-4.6, 2.3, 3.5)
bike(-3.3, 2.75, '#e8553c', 4)
for hx_, hy_ in ((-3.6, 10.7), (2.1, 10.1), (7.9, 10.5)):
    for q in (-1.7, 1.7):
        flowerbox(hx_ + q, hy_ - .2, .55, 1.1)
        flowerbox(hx_ + q, hy_ - .2, 2.7, 1.1)
# Briefkasten am Zaun
cyl(-.35, 3.0, 0, .04, .95, '#6b3f22')
box(-.35, 2.98, .9, .32, .42, .26, mat('#3f7fd1', .5), .06)
box(-.17, 2.98, 1.08, .02, .05, .2, '#e8553c', .005)
pot(4.75, 1.95)
light_day(sun=(50, 0, 50), power=5.2)
sky([(0, '#d8f1ff'), (.12, '#a8dcff'), (.5, '#3f9cf0')], .62)

A = {'halt': (-.75, -.1, 0), 'bank': (2.1, 1.35, 0), 'links': (-3.1, .1, 0), 'rechts': (3.5, -.1, 0), 'bus': (-3.6, -2.0, -.12), 'strasse': (.4, -2.1, -.12), 'schild': (-1.75, .15, 0), 'banksitz': (2.1, 1.7, .49)}
camera((0, -8.6, 1.6), (0, 1, 1.42), 34)
render('bushalt', 'a', A)
camera((1.35, -4.35, 1.3), (1.45, 1.5, 1.22), 30)
render('bushalt', 'b', {'halt': (.85, .55, 0), 'links': (-.05, .3, 0), 'rechts': (2.6, .5, 0), 'bank': (2.1, 1.35, 0), 'schild': (-1.75, .15, 0), 'banksitz': (2.1, 1.7, .49)})
