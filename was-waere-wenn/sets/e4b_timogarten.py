"""Timos Garten bei Nacht (Folge 4, Kapitel "wecken"). Reihenhausgarten nebenan, Timo ist gerade eingezogen.
a = alles dunkel, nur Mond und Laternen. c = Tag (Epilog). b = Terrassenlicht an (gleiche Geometrie, gleiche Fahrten).
Masse: Garten x -4.4..4.8, y -5.3..4.4. Hauswand links (x = -4.4, zeigt nach +x) mit Terrassentuer y .1..2.3 (offen: 1.2..2.3).
Grill in der Mitte (0, .5), Rost auf .64 m. Hecke und niedriger Zaun hinten (y 4.4), dahinter Strasse und Herr Petersens Tuerlampe.
Vorn (y -5.4) Zaun zum Haus der Familie, rechts (x 4.95) Hecke zum naechsten Nachbarn: rundum ausgestattet."""
from bl import *
import bl
_link = bl._link
_geometrie_roh = bl._geometrie


def _geometrie():
    """Halme sind duenner als ein Bildpunkt und reissen in Fahrten lauter Mini-Luecken:
    fuer die Tiefe zaehlt nur der Boden, gezeichnet werden sie trotzdem."""
    weg = [o for o in bpy.context.scene.objects if o.name.split('.')[0] in OHNE_TIEFE]
    for o in weg:
        o.visible_camera = False
    # Leuchten in der Tiefe etwas groesser: ihr heller Rand gehoert zur Lampe, sonst bleiben in Fahrten Geisterringe stehen
    hell = [(o, o.scale.copy(), 1.6 if o.name.startswith('birne') else 1.12) for o in bpy.context.scene.objects if o.name.startswith(('birne', 'kopf'))]
    for o, q, f in hell:
        o.scale = q * f
    bpy.context.view_layer.update()
    r = _geometrie_roh()
    for o in weg:
        o.visible_camera = True
    for o, q, f in hell:
        o.scale = q
    bpy.context.view_layer.update()
    return r


TAG = False
OHNE_TIEFE = ('halme', 'laub')
bl._geometrie = _geometrie


# ---------- Bauteile (aus stadtabend.py, garten.py, strasse.py) ----------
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


def stab(p, q, r, m, r2=None, seg=16):
    p, q = Vector(p), Vector(q)
    o = cyl(0, 0, 0, r, (q - p).length, m, r2=r2, seg=seg)
    o.location = (p + q) / 2
    o.rotation_euler = (q - p).to_track_quat('Z', 'Y').to_euler()
    return o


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
        _link(bpy.data.objects.new('laub', me), mat(cols[j], .8))


def tonne(x, y, c, rot=0):
    box(x, y, .06, .5, .52, .86, mat(c, .55), .06, rot)
    box(x, y - .02, .92, .56, .6, .09, mat(tint(c, .85), .5), .035, rot)
    for d in (-.2, .2):
        cyl(x + d, y + .24, .0, .08, .06, '#2a2f4a', rot=(0, 90, 0)).location.z = .08


# ---------- eigene Bauteile ----------
bl.window = window
HOLZ = dict(rough=.75, wood=True)


def dreh(profil, x, y, z, m, seg=40, offen=True):
    """Drehkoerper aus (radius, hoehe)-Punkten: Schalen, Flaschen, Teller, Deckel."""
    V, F = [], []
    for r, h in profil:
        V += [(math.cos(i / seg * 6.28318) * r, math.sin(i / seg * 6.28318) * r, h) for i in range(seg)]
    for j in range(len(profil) - 1):
        for i in range(seg):
            a, b = j * seg + i, j * seg + (i + 1) % seg
            F.append((a, b, b + seg, a + seg))
    return _mesh(V, F, [m], smooth=True, loc=(x, y, z))


def wurst(x, y, z, a=0, l=.2, r=.021, c='#b5612f'):
    """Kalte Bratwurst mit Grillstreifen, liegt auf z auf, a = Winkel in Grad."""
    a = math.radians(a)
    P = []
    for i in range(11):
        t = (i / 10 - .5) * l
        w = .02 * (1 - (2 * i / 10 - 1) ** 2)
        P.append((x + t * math.cos(a) - w * math.sin(a), y + t * math.sin(a) + w * math.cos(a), z + r))
    m = mat(c, .42, noise=.22, noise_scale=30)
    tube(P, r, m)
    for p in (P[0], P[-1]):
        ball(*p, r * 1.0, m, sub=2)
    for i in (2, 4, 6, 8):
        p = P[i]
        o = box(p[0], p[1], z + 2 * r - .006, .011, r * 1.35, .008, '#5a2a18', .003)
        o.rotation_euler.z = a + .5


def grill(x, y, zr=.64):
    """Kugelgrill, Rost auf Hoehe zr. Kohle ist kalt."""
    rot, schwarz, chrom = mat('#d2402f', .28), mat('#33364a', .5), mat('#c9cedd', .3, .5)
    R, T = .31, .25
    P = [(R * math.sin(q * math.pi / 20), -T * math.cos(q * math.pi / 20)) for q in range(11)]
    dreh([(.02, -T)] + P[1:] + [(R + .012, 0), (R + .012, .022), (R - .008, .022), (R - .012, 0)] + [(r * .955, h * .95) for r, h in P[::-1]], x, y, zr, rot, 48)
    for i in range(46):                       # Asche und kalte Kohle
        a, q = random.random() * 6.28, math.sqrt(random.random()) * .235
        ball(x + math.cos(a) * q, y + math.sin(a) * q, zr - .085 + random.uniform(-.012, .012), random.uniform(.022, .034), mat(random.choice(['#8f8c96', '#5b5964', '#b9b4b8']), .95), lumpy=.3, sub=2)
    dreh([(0, 0), (.25, 0), (.255, .01)], x, y, zr - .12, mat('#77737e', .95, noise=.3, noise_scale=20))
    for i in range(-8, 9):                    # Rost
        u = i * .034
        h = math.sqrt(max(0, (R - .02) ** 2 - u * u))
        tube([(x + u, y - h, zr - .004), (x + u, y + h, zr - .004)], .0045, chrom)
    tube([(x + math.cos(i / 36 * 6.283) * (R - .018), y + math.sin(i / 36 * 6.283) * (R - .018), zr - .006) for i in range(36)], .007, chrom, True)
    for a in (90, 210, 330):                  # Beine
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        stab((x + c * .33, y + s * .33, .03), (x + c * .2, y + s * .2, zr - .17), .013, chrom)
    for a in (210, 330):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        o = cyl(x + c * .34, y + s * .34, .045, .07, .035, schwarz, bevel=.008)
        o.rotation_euler = (math.radians(90), 0, math.radians(90))
    dreh([(0, 0), (.13, 0), (.15, .03), (.14, .03), (.12, .012), (0, .012)], x, y, .27, chrom)
    tube([(x + math.cos(i / 24 * 6.283) * .215, y + math.sin(i / 24 * 6.283) * .215, .28) for i in range(24)], .006, chrom, True)
    for s in (-1, 1):                         # Griffe
        tube([(x + s * R, y - .07, zr - .03), (x + s * (R + .06), y - .07, zr - .03), (x + s * (R + .06), y + .07, zr - .03), (x + s * R, y + .07, zr - .03)], .011, mat('#8a5230', **HOLZ))
    for dx, dy, a in ((-.17, .02, 82), (-.1, -.05, 96), (-.02, .06, 88), (.055, -.03, 80), (.1, .16, 25)):
        wurst(x + dx, y + dy, zr, a)


def deckel(x, y, a=0):
    """Grilldeckel, liegt auf dem Rasen."""
    P = [(.32 * math.cos(q * math.pi / 20), .2 * math.sin(q * math.pi / 20)) for q in range(10)] + [(.02, .2), (0, .2)]
    dreh([(.33, -.015)] + P, x, y, .03, mat('#d2402f', .28), 48)
    tube([(x - .06, y, .22), (x - .05, y, .275), (x + .05, y, .275), (x + .06, y, .22)], .012, mat('#8a5230', **HOLZ))
    cyl(x + .17, y - .13, .175, .035, .012, mat('#c9cedd', .3, .5))


def karton(x, y, z, w, d, h, rot=0, schrift=None, offen=False, c='#c9955c', seite='x', farbe='#3a2a55'):
    """Umzugskarton mit Klebeband; Schrift auf der +x-Seite ('x') oder der -y-Seite ('y')."""
    a = math.radians(rot)

    def P(dx, dy):
        return x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a)
    m = mat(c, .85, noise=.08, noise_scale=5)
    innen = mat('#8a5f38', .9)
    box(x, y, z, w, d, h, m, .012, rot)
    if offen:
        box(x, y, z + h - .004, w - .04, d - .04, .008, innen, 0, rot)
        for s in (-1, 1):
            o = box(*P(0, s * (d / 2 + .055)), z + h - .05, w - .02, .14, .01, m, .003, rot)
            o.rotation_euler.x = math.radians(-s * 38)
            o = box(*P(s * (w / 2 + .055), 0), z + h - .05, .14, d - .02, .01, m, .003, rot)
            o.rotation_euler.y = math.radians(s * 38)
    else:
        box(*P(0, 0), z + h - .003, w + .002, .07, .006, mat('#e8d3a8', .4), 0, rot)
        for s in (-1, 1):
            box(*P(s * (w / 2 + .001), 0), z + h - .13, .005, .07, .13, mat('#e8d3a8', .4), 0, rot)
    if schrift:
        g = min(.13, (d if seite == 'x' else w) / max(4, len(schrift)) * 1.5)
        if seite == 'x':
            text(schrift, *P(w / 2 + .006, 0), z + h * .45, g, mat(farbe, .9), rot=(90, 0, 90 + rot), extrude=.002)
        else:
            text(schrift, *P(0, -d / 2 - .006), z + h * .45, g, mat(farbe, .9), rot=(90, 0, rot), extrude=.002)
    for s in (-1, 1):                         # Griffloecher
        if seite == 'x':
            box(*P(s * (w / 2), 0), z + h * .74, .008, .1, .03, innen, .003, rot)


def topf(x, y, r=.16, h=.24, c='#d9714a', pfl='#5aa84a', hoch=.3, bl=None):
    dreh([(0, 0), (r * .7, 0), (r * .95, h - .05), (r * 1.08, h - .05), (r * 1.1, h), (r * .95, h), (r * .9, h - .04), (0, h - .04)], x, y, 0, mat(c, .8, noise=.12))
    ks = [ball(x + random.uniform(-r, r) * .5, y + random.uniform(-r, r) * .5, h + random.uniform(.2, .7) * hoch, r * .75, mat(pfl, .9, noise=.3), lumpy=.35, sub=3) for _ in range(5)]
    leafify(ks, .06, 1.6, (pfl, '#7cc45a', '#3f8a3c'))
    if bl:
        for _ in range(16):
            a, q = random.random() * 6.28, random.random()
            ball(x + math.cos(a) * r * 1.1, y + math.sin(a) * r * 1.1, h + .1 + q * hoch * .8, .028, mat(random.choice(bl), .7), sub=2)


def liegestuhl(x, y, rot=0):
    """Gestreifter Liegestuhl, Blick nach -y (rot dreht). Sitztuch vorn .40, hinten .24 hoch."""
    a = math.radians(rot)

    def P(dx, dy, z):
        return x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a), z
    h = mat('#d99a5c', **HOLZ)
    for s in (-.3, .3):
        stab(P(s, -.62, .42), P(s, .52, .03), .022, h)
        stab(P(s * .9, -.5, .03), P(s * .9, .58, 1.02), .022, h)
        stab(P(s * .8, .42, .84), P(s * .8, .86, .03), .017, h)
    for d, z in ((-.62, .42), (.58, 1.02)):
        stab(P(-.33, d, z), P(.33, d, z), .02, h)
    stab(P(-.27, -.5, .05), P(.27, -.5, .05), .016, h)
    stab(P(-.26, .86, .05), P(.26, .86, .05), .016, h)
    n, st = 14, 7
    V, F, I = [], [], []
    for i in range(n + 1):
        t = i / n
        q = (-.62 + t * 1.2, .42 + t * .6 - .36 * math.sin(math.pi * min(1, t * 1.12) ** .8) * (1 - t * .55))
        for j in range(st + 1):
            V.append(P(-.27 + j / st * .54, *q))
    for i in range(n):
        for j in range(st):
            k = i * (st + 1) + j
            F.append((k, k + 1, k + st + 2, k + st + 1)); I.append(j % 2)
    o = _mesh(V, F, [mat('#f4efe2', .9), mat('#2f8fae', .9)], I, smooth=True)
    md = o.modifiers.new('d', 'SOLIDIFY'); md.thickness = .012


def zwerg(x, y, rot=0, s=1.0):
    """Gartenzwerg, hat der Vormieter dagelassen."""
    a = math.radians(rot)

    def P(dx, dy):
        return x + (dx * math.cos(a) - dy * math.sin(a)) * s, y + (dx * math.sin(a) + dy * math.cos(a)) * s
    for d in (-.055, .055):
        ball(*P(d, -.03), .035 * s, .055 * s, '#6b3f22', scale=(.9, 1.3, .7), sub=3)
    dreh([(0, .04), (.09, .04), (.125, .12), (.115, .22), (.07, .3), (0, .31)], x, y, 0, mat('#3f7fd1', .6)).scale = (s, s, s)
    dreh([(.128, 0), (.13, .03), (.12, .03)], x, y, .12 * s, '#5a3420').scale = (s, s, s)
    ball(*P(0, -.01), .37 * s, .085 * s, '#efb994', sub=3)
    dreh([(.1, 0), (.095, .05), (.06, .15), (.02, .25), (0, .27)], x, y, .4 * s, mat('#e0402f', .6)).scale = (s, s, s)
    ball(*P(0, -.065), .32 * s, .075 * s, '#fff6e6', scale=(1, .6, 1.35), sub=3)
    ball(*P(0, -.1), .375 * s, .022 * s, '#e08f72', sub=2)
    for d in (-.03, .03):
        ball(*P(d, -.082), .4 * s, .01 * s, '#2a2238', sub=2)
        ball(*P(d * 4.2, -.03), .2 * s, .036 * s, mat('#3f7fd1', .6), scale=(1, 1, 1.8), sub=2)


def rasenmaeher(x, y, rot=0):
    a = math.radians(rot)

    def P(dx, dy, z=0):
        return x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a), z
    box(*P(0, 0, .09), .46, .56, .14, mat('#f2a02e', .4), .05, rot)
    box(*P(0, -.02, .22), .26, .3, .13, mat('#3b3f55', .5), .04, rot)
    cyl(*P(0, -.02, .34), .07, .03, mat('#e2453a', .4), bevel=.008)
    for sx in (-.25, .25):
        for sy in (-.2, .2):
            o = cyl(*P(sx, sy, .045), .09, .05, mat('#2b2b3c', .8), bevel=.01); o.rotation_euler = (0, math.pi / 2, a)
            o = cyl(*P(sx * 1.06, sy, .06), .045, .05, mat('#e8e4da', .6), bevel=.01); o.rotation_euler = (0, math.pi / 2, a)
    for s in (-.18, .18):
        tube([P(s, .24, .2), P(s, .62, .72), P(s, .78, .98)], .013, mat('#c9cedd', .3, .5))
    tube([P(-.18, .78, .98), P(-.1, .82, 1.02), P(.1, .82, 1.02), P(.18, .78, .98)], .017, mat('#3b3f55', .6))
    box(*P(0, .42, .3), .3, .3, .28, mat('#4b5470', .9), .06, rot)


def laterne(x, y, h=3.6, an=True, p=60):
    """Strassenlaterne mit Schaumstoff-Pulli (Kapitel "laterne")."""
    f = mat('#3b4770', .5)
    cyl(x, y, 0, .055, h, f)
    dreh([(.12, 0), (.11, .06), (.125, .1), (.125, 1.72), (.1, 1.78), (.05, 1.78)], x, y, .04, mat('#62b57e', .95, noise=.12, noise_scale=14, bump=.3), 24)
    for z in (.32, .95, 1.55):
        cyl(x, y, z, .13, .06, mat('#d9dde8', .5), seg=24)
    cyl(x, y, h - .02, .07, .06, f, r2=.17)
    o = ball(x, y, h + .17, .17, mat('#ffe3a0', emit=5), sub=3); o.visible_shadow = False; o.name = 'kopf'
    cyl(x, y, h + .3, .21, .11, f, r2=.03)
    if p:
        point(x, y, h + .1, p, '#ffd08a', .2)


def zaun(p, q, h=.85, c='#f4ead8', dx=.165):
    """Lattenzaun zwischen zwei Punkten."""
    (x1, y1), (x2, y2) = p, q
    L = math.hypot(x2 - x1, y2 - y1)
    a = math.atan2(y2 - y1, x2 - x1)
    n = max(1, int(L / dx))
    m = mat(c, .75, noise=.08)
    for i in range(n + 1):
        t = i / n
        prism([(-.052, 0), (.052, 0), (.052, h - .08), (0, h), (-.052, h - .08)], .028, m, (x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, .03), (0, 0, math.degrees(a)), bevel=.006)
    for z in (.2, h - .28):
        box((x1 + x2) / 2 - math.sin(a) * .035, (y1 + y2) / 2 + math.cos(a) * .035, z, L + .06, .035, .08, m, .008, math.degrees(a))


def hecke(x1, y1, x2, y2, h=1.15, t=.34, dichte=1.7, blatt=.075):
    L = math.hypot(x2 - x1, y2 - y1)
    k = max(1, int(L / .34))
    ks = [ball(x1 + (x2 - x1) * i / k, y1 + (y2 - y1) * i / k, z, t * random.uniform(.92, 1.12), mat(['#3f8a3a', '#4a9a3f'][i % 3 == 1], .9, noise=.35, noise_scale=5, bump=.6), lumpy=.25, sub=3)
          for i in range(k + 1) for z in ([h * .25, h - t * .95] if h < 1.3 else [h * .16, h * .5, h - t * .95])]
    leafify(ks, blatt, dichte, ('#4f9f43', '#74bd55', '#357d38'))


def halme(x0, y0, x1, y1, per=150, h=.075, frei=None):
    """Rasen aus einzelnen Halmen (schnell, ein Netz je Farbe)."""
    import numpy as np
    rng = np.random.default_rng(3)
    for c in ('#82cf5a', '#a2e06c', '#5fb04e'):
        n = int((x1 - x0) * (y1 - y0) * per)
        p = np.stack([rng.uniform(x0, x1, n), rng.uniform(y0, y1, n)], 1)
        if frei is not None:
            p = p[~frei(p[:, 0], p[:, 1])]
        n = len(p)
        a = rng.uniform(0, 6.28, n); q = rng.uniform(.5, 1.35, n) * h
        d = np.stack([np.cos(a), np.sin(a)], 1) * .009
        s = rng.uniform(-.035, .035, (n, 2))
        v = np.zeros((n, 3, 3))
        v[:, 0, :2] = p - d; v[:, 1, :2] = p + d; v[:, 2, :2] = p + s; v[:, 2, 2] = q
        me = bpy.data.meshes.new('halme')
        me.vertices.add(n * 3); me.vertices.foreach_set('co', v.ravel())
        me.loops.add(n * 3); me.loops.foreach_set('vertex_index', np.arange(n * 3))
        me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * 3, 3))
        me.update(calc_edges=True)
        _link(bpy.data.objects.new('halme', me), mat(c, .9))


def baum(x, y, h=4.2, s=1.1, blatt=.11):
    """Apfelbaum mit Astgabel."""
    st = mat('#8a6248', .9, noise=.35, noise_scale=9, bump=.5)
    stab((x, y, 0), (x - .05, y, h * .5), .13, st, .09)
    cyl(x, y, 0, .2, .16, st, r2=.125)
    for a in (.5, 2.4, 4.3):
        stab((x - .05, y, h * .42), (x + math.cos(a) * s * .7, y + math.sin(a) * s * .5, h * .68), .06, st, .035)
    ks = [ball(x, y, h * .82, s * .85, mat('#4a9a3f', .9, noise=.3), lumpy=.3)]
    for i in range(8):
        a = i * .785
        ks.append(ball(x + math.cos(a) * s * .85, y + math.sin(a) * s * .7, h * (.7 if i % 2 else .84), s * random.uniform(.46, .6), mat('#4a9a3f', .9, noise=.3), lumpy=.3, sub=3))
    leafify(ks, blatt, 1.7, ('#4f9f43', '#74bd55', '#357d38'))
    for i in range(12):
        a = i * 1.9
        ball(x + math.cos(a) * s * 1.05, y + math.sin(a) * s * .85, h * random.uniform(.58, .84), .06, mat('#e0503a', .45), sub=3)


# ---------- Szene ----------
WX = -4.4            # Hausfront (zeigt nach +x)
GX, GY, ROST = 0.0, .5, .64


def garten(an):
    """Alles bauen. an = Terrassenlicht. Zufall laeuft in beiden Ansichten gleich, nur Licht und Leuchten unterscheiden sich."""
    reset(404)
    # Boden: Rasen, Terrasse, Gehweg, Strasse
    terrain(80, 80, mat('#6cb84f', .95, color2='#559f46', noise_scale=1.2, bump=.2), 0, 0, -.022, res=20)
    terr = lambda x, y: (x < -1.58) & (y > -2.75) & (y < 3.32)
    beet = lambda x, y: (y > 3.75) & (x < 4.5) | (x < -3.6) & (y < -2.75)
    weg = lambda x, y: abs(x - 2.1) < .42
    halme(-4.35, -5.3, 4.7, 4.1, 170, .08, lambda x, y: terr(x, y) | beet(x, y) | ((abs(x - 2.1) < .36) & (y > 2.6)))
    halme(-14, -11, 14, -5.5, 26, .1); halme(5.2, -5.3, 12, 4.2, 26, .1)
    paving(WX, -2.8, -1.6, 3.4, .46, .46, ['#c9b8a6', '#bba997', '#d6c7b4', '#c2ab98'], z=.0, brick=False, jitter=.004, joint='#6f6a72')
    for y in range(13):                                     # Kantensteine
        box(-1.55, -2.56 + y * .477, -.05, .1, .465, .062, mat('#a9a2a4', .9, noise=.1), .012)
    for i, (px, py) in enumerate(((2.1, 4.05), (2.12, 3.5), (2.02, 2.95))):   # Trittplatten zum Tor
        o = cyl(px, py, -.03, .27, .04, mat('#b9aea6', .9, noise=.15), seg=9, bevel=.012); o.scale = (1.2, .85, 1); o.rotation_euler.z = i
    box(-1.9, 3.98, -.03, 5.0, .4, .06, mat('#6d4632', .95, noise=.3, noise_scale=14), .02)
    paving(-20, 4.95, 20, 6.5, .5, .5, ['#b8b2b6', '#aca6ad', '#c4bec0'], z=0, jitter=.004, joint='#66626e')
    for i in range(44):
        box(-19.8 + i * .92, 6.6, -.12, .9, .18, .14, mat('#c9c4c6', .85, noise=.1), .02)
    box(0, 6.6, .018, 40, .07, .006, mat('#ffffff', .8), 0)                    # weisse Linie "fuer die Schnecken"
    box(0, 9.2, -.2, 60, 5.0, .12, mat('#6b7088', .95, noise=.1, noise_scale=2), 0)
    for i in range(12):
        box(-18 + i * 3.3, 9.2, -.081, 1.4, .1, .004, mat('#d9dce8', .8), 0)
    box(0, 11.8, -.12, 40, .18, .14, mat('#c9c4c6', .85), .02)
    box(0, 12.7, -.1, 60, 1.6, .1, mat('#b0aab2', .9, noise=.1), 0)

    # ---------- Timos Haus (Wand links) ----------
    putz = mat('#f3dcb8', .9, noise=.06, noise_scale=1.6, bump=.05)
    Y0, Y1, H = -9.0, 3.75, 5.3
    D0, D1, DH = .1, 2.3, 2.2
    box(WX - .15, (Y0 + D0) / 2, 0, .3, D0 - Y0, H, putz, 0)
    box(WX - .15, (D1 + Y1) / 2, 0, .3, Y1 - D1, H, putz, 0)
    box(WX - .15, (D0 + D1) / 2, DH, .3, D1 - D0, H - DH, putz, 0)
    box(WX - 4.1, Y1 - .15, 0, 7.6, .3, H, putz, 0)
    klinker = mat('#b5684c', .85, noise=.2, noise_scale=12)
    for a, b in ((Y0, D0 - .06), (D1 + .06, Y1)):           # Klinkersockel in Reihen
        n = int((b - a) / .25)
        for j in range(5):
            for i in range(n + 1):
                u0, u1 = max(a, a + (i - (j % 2) * .5) * .25), min(b, a + (i + 1 - (j % 2) * .5) * .25)
                if u1 - u0 > .04:
                    box(WX + .012, (u0 + u1) / 2, j * .088, .035, u1 - u0 - .012, .076, mat(['#b5684c', '#a85c44', '#c2765a'][(i * 7 + j * 3) % 3], .85), .005)
        box(WX + .008, (a + b) / 2, 0, .02, b - a, .44, '#8f7f7c', 0)
        box(WX + .025, (a + b) / 2, .44, .07, b - a, .045, mat('#cbb8a8', .85), .01)
    box(WX - .4, (Y0 + Y1) / 2, H, 1.7, Y1 - Y0 + .8, .16, mat('#a8483a', .8, noise=.2), .03)
    cyl(WX + .46, (Y0 + Y1) / 2, 0, .07, Y1 - Y0 + .8, mat('#8c93a8', .5), rot=(90, 0, 0), seg=16).location.z = H
    cyl(WX + .1, 3.55, .1, .045, H, mat('#8c93a8', .5), seg=16)                  # Fallrohr
    for z in (.9, 2.6):
        cyl(WX + .1, 3.55, z, .055, .04, mat('#6d7490', .5), seg=16)
    window(WX - .02, -1.75, .98, 1.15, 1.2, rot=90, glass='#4a66b0' if not an else '#6a78b0')
    for yy in (-1.75, 1.2):
        window(WX - .02, yy, 3.25, 1.1, 1.25, rot=90, glass='#4a66b0')
    for s in (-1, 1):                                       # Fensterlaeden
        box(WX + .03, -1.75 + s * .79, .93, .05, .36, 1.32, mat('#3f8f88', .7), .015)
        for k in range(8):
            box(WX + .062, -1.75 + s * .79, 1.02 + k * .145, .02, .27, .07, mat('#357b76', .7), .004)
    # Tuer: linker Fluegel zu (Bettlaken davor), rechter offen
    ws = mat('#fbf6ec', .5)
    for yy in (D0 + .03, D1 - .03):
        box(WX - .06, yy, 0, .16, .08, DH, ws, .012)
    box(WX - .06, (D0 + D1) / 2, DH - .07, .165, D1 - D0, .09, ws, .012)
    box(WX - .06, (D0 + D1) / 2, -.02, .24, D1 - D0, .035, mat('#b9bfd0', .4, .4), .006)
    for y0, y1, x in ((D0 + .07, 1.2, WX - .04), (1.13, 1.2, WX - .04), (.32, 1.32, WX - .13)):
        w = y1 - y0
        for yy in (y0 + .035, y1 - .035):
            box(x, yy, .02, .05, .075, DH - .1, ws, .01)
        for z in (.02, DH - .15):
            box(x, (y0 + y1) / 2, z, .05, w, .09, ws, .01)
    box(WX - .04, .66, .1, .008, 1.0, DH - .24, mat('#dce9ff', .1, alpha=.1), 0)
    tube([(WX + .0, 1.14, .95), (WX + .05, 1.14, .97), (WX + .05, 1.14, 1.17), (WX, 1.14, 1.19)], .011, mat('#8c93a8', .4, .5))
    V, F = [], []                                           # Laken als Vorhang, mit Falten
    for i in range(49):
        yy = .16 + i / 48 * .86
        xx = WX - .22 + .028 * math.sin(i * .9) + .012 * math.sin(i * 2.3)
        V += [(xx, yy, .12 + .03 * math.sin(i * .4)), (xx - .01, yy, 2.04 - .05 * abs(math.sin(i / 48 * 9.42)))]
    F = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(48)]
    _mesh(V, F, [mat('#ffd9a0', .95, emit=.75) if an else mat('#b9c6e6', .95)], smooth=True)
    # Zimmer dahinter: Kartons, Matratze, nackte Gluehbirne
    RX = -7.6
    wand = mat('#f0c98f', .9, noise=.04)
    box(RX - .1, 1.1, 0, .2, 5.2, 2.6, wand, 0); box((RX + WX) / 2 - .15, 3.4, 0, 3.0, .1, 2.6, wand, 0); box((RX + WX) / 2 - .15, -1.35, 0, 3.0, .1, 2.6, wand, 0)
    box((RX + WX) / 2 - .15, 1.1, 2.55, 3.1, 5.0, .1, '#fff2dc', 0)
    for i in range(12):
        box((RX + WX) / 2 - .16, -1.2 + i * .4, -.06, 3.0, .39, .06, mat(['#c08a58', '#b37d4d', '#c9955f'][i % 3], .6, wood=True), .004)
    karton(-7.2, 1.2, 0, .6, .7, .5, 0, 'KÜCHE'); karton(-7.2, 1.25, .5, .55, .6, .42, 4, 'KÜCHE 2'); karton(-7.2, 2.0, 0, .55, .62, .55, -3, 'KABEL')
    karton(-7.15, 2.05, .55, .45, .5, .34, 6, 'KABEL?'); karton(-6.95, .35, 0, .55, .6, .42, 8, 'SCHUHE')
    box(-5.9, 2.75, 0, 1.7, .85, .2, mat('#7fa7d8', .9), .07); box(-6.0, 2.72, .18, 1.4, .82, .1, mat('#e8705a', .95, noise=.08), .045); box(-5.3, 2.78, .2, .34, .56, .12, '#fff6e6', .05)
    tube([(-6.0, 1.45, 2.55), (-6.0, 1.45, 2.05)], .008, '#3b3f55'); cyl(-6.0, 1.45, 2.0, .025, .07, '#3b3f55')
    ball(-6.0, 1.45, 1.95, .06, mat('#ffe2a0', emit=9) if an else mat('#cfd9ee', .2), sub=3).visible_shadow = False
    if an:
        point(-6.0, 1.45, 1.9, 95, '#ffc073', .08)
    else:
        point(-6.0, 1.45, 1.9, 5, '#7f9cff', .4)
    # Wandlampe, Markise (eingerollt), Schlauch, Thermometer, Hausnummer
    ly, lz = 2.72, 2.02
    box(WX + .02, ly, lz - .08, .04, .12, .2, '#3b4770', .01)
    tube([(WX + .03, ly, lz + .05), (WX + .14, ly, lz + .1), (WX + .17, ly, lz + .04)], .012, '#3b4770')
    dreh([(.02, .1), (.05, .07), (.1, .0), (.095, .0), (.045, .06)], WX + .17, ly, lz - .06, '#3b4770')
    ball(WX + .17, ly, lz - .07, .055, mat('#ffe2a0', emit=12) if an else mat('#dfe6f5', .3), sub=3).visible_shadow = False
    box(WX + .1, 1.2, 2.52, .2, 3.3, .16, mat('#fbf6ec', .5), .05); box(WX + .13, 1.2, 2.44, .1, 3.2, .1, mat('#e8705a', .9), .02)
    for i in range(16):
        box(WX + .185, -.35 + i * .207, 2.4, .012, .1, .1, mat('#fff2dc', .9), .003)
    for i in range(4):                                       # Schlauchrolle
        tube([(WX + .06 + i * .028, -.55 + math.cos(q / 28 * 6.283) * (.17 + .008 * (i % 2)), 1.02 + math.sin(q / 28 * 6.283) * (.17 + .008 * (i % 2))) for q in range(28)], .014, mat('#4fae5a', .5), True)
    box(WX + .05, -.55, 1.0, .12, .1, .05, '#8c93a8', .01)
    text('6', WX + .02, 3.12, 1.75, .3, mat('#3f6fa8', .5), rot=(90, 0, 90), extrude=.012)
    box(-4.05, 1.75, 0, .5, .8, .018, mat('#a8583a', 1, noise=.25, noise_scale=40), .006)       # Fussmatte
    box(-4.05, 1.75, .001, .4, .7, .019, mat('#c97a4a', 1, noise=.2, noise_scale=40), .004)

    # ---------- Umzug: Kartons, Stehlampe, Teppichrolle, Kaktus ----------
    karton(-3.95, -1.05, 0, .6, .66, .5, 3, 'BÜCHER'); karton(-3.97, -1.03, .5, .56, .6, .42, -5, 'NOCH BÜCHER'); karton(-3.95, -1.0, .92, .46, .5, .3, 8, 'WICHTIG', farbe='#c9302a')
    karton(-3.9, -1.85, 0, .6, .7, .46, -6, 'GARTEN', c='#bd8850'); karton(-3.93, -1.8, .46, .5, .56, .38, 10, None, offen=True)
    karton(-3.15, -1.5, 0, .5, .56, .4, 22, 'AUCH WICHTIG', farbe='#c9302a'); karton(-3.75, 3.0, 0, .55, .5, .44, -8, 'WERKZEUG', c='#bd8850')
    karton(-3.3, -2.35, 0, .55, .5, .36, -14, 'KUSCHELTIERE', seite='y')
    for dx, dz, c, r in ((-.1, .06, '#e8705a', .1), (.1, .03, '#3f8f88', .09), (0, .1, '#ffd23e', .08)):   # Kram im offenen Karton
        ball(-3.93 + dx, -1.8 + dx * .6, .84 + dz, r, mat(c, .8), sub=3)
    # Teddy auf den Kuscheltieren
    tb = mat('#b5793f', .95, noise=.2, noise_scale=20)
    tx, ty = -3.28, -2.33
    ball(tx, ty, .47, .11, tb, sub=3); ball(tx, ty - .01, .64, .085, tb, sub=3)
    for s in (-1, 1):
        ball(tx + s * .065, ty, .71, .032, tb, sub=2); ball(tx + s * .1, ty - .05, .5, .042, tb, scale=(1, 1, 1.5), sub=2); ball(tx + s * .07, ty - .11, .4, .05, tb, scale=(1, 1.4, .9), sub=2)
        ball(tx + s * .03, ty - .085, .655, .011, '#2a2238', sub=2)
    ball(tx, ty - .08, .625, .033, '#e0b27c', sub=2); ball(tx, ty - .112, .632, .012, '#2a2238', sub=2)
    # Stehlampe (steht einfach draussen, Kabel lose)
    lx, lyy = -4.02, -.28
    dreh([(0, 0), (.16, 0), (.16, .02), (.03, .045), (0, .045)], lx, lyy, 0, '#8a5230'); cyl(lx, lyy, .03, .014, 1.35, '#8a5230')
    dreh([(.2, 0), (.13, .27), (.125, .27), (.195, 0)], lx, lyy, 1.32, mat('#f2b84a', .9, noise=.05)); tube([(lx, lyy, .02), (lx + .25, lyy - .1, .01), (lx + .42, lyy + .08, .01), (lx + .6, lyy - .02, .01)], .007, '#fff2dc')
    # Teppichrolle an der Wand
    stab((-3.95, 3.42, .1), (-4.24, 3.32, 1.75), .1, mat('#a8485a', .95, noise=.12)); stab((-3.955, 3.418, .095), (-4.239, 3.3205, 1.755), .06, '#f2dcb0')
    for t in (.25, .7):
        p = Vector((-3.95, 3.42, .1)).lerp(Vector((-4.24, 3.32, 1.75)), t); q = p + (Vector((-4.24, 3.32, 1.75)) - Vector((-3.95, 3.42, .1))).normalized() * .03
        stab(p, q, .106, '#fff2dc')
    # Kaktus
    dreh([(0, 0), (.1, 0), (.14, .2), (.125, .2), (.12, .17), (0, .17)], -2.0, 2.98, 0, mat('#3f8fae', .5)); ball(-2.0, 2.98, .4, .1, mat('#5aa86a', .8), scale=(1, 1, 2.3), sub=4)
    ball(-1.87, 2.98, .46, .045, mat('#5aa86a', .8), scale=(1, 1, 1.9), sub=3); stab((-1.96, 2.98, .38), (-1.87, 2.98, .4), .035, mat('#5aa86a', .8)); ball(-2.0, 2.94, .63, .035, '#ff7fab', sub=2)

    # ---------- Grillplatz ----------
    grill(GX, GY, ROST)
    deckel(-.72, 1.55)
    tx, ty, th = -1.05, .78, .6                             # Klapptisch
    for s in (-1, 1):
        stab((tx - .26, ty + s * .17, 0), (tx + .24, ty + s * .17, th), .014, mat('#d99a5c', **HOLZ)); stab((tx + .26, ty + s * .15, 0), (tx - .24, ty + s * .15, th), .014, mat('#d99a5c', **HOLZ))
    for i in range(5):
        box(tx, ty - .2 + i * .1, th, .62, .09, .022, mat(['#d99a5c', '#cf8f52'][i % 2], **HOLZ), .006)
    dreh([(0, 0), (.09, 0), (.14, .018), (.135, .022), (.09, .008), (0, .008)], tx + .13, ty - .06, th + .022, mat('#fff6e6', .35))
    wurst(tx + .1, ty - .04, th + .032, 20); wurst(tx + .16, ty - .08, th + .032, 28)
    for dx, c, k in ((-.21, '#e23b2f', '#fff6e6'), (-.13, '#f5c12e', '#e23b2f')):       # Ketchup, Senf
        dreh([(0, 0), (.032, 0), (.034, .11), (.014, .135), (.011, .17), (0, .172)], tx + dx, ty + .12, th + .022, mat(c, .35), 24); cyl(tx + dx, ty + .12, th + .155, .015, .03, k, r2=.006, seg=16)
    cyl(tx - .18, ty - .1, th + .022, .034, .09, mat('#7fc4e8', .3), r2=.04)
    tube([(tx + .0, ty + .17, th + .03), (tx + .17, ty + .14, th + .035), (tx + .27, ty + .13, th + .03)], .007, mat('#c9cedd', .3, .5)); tube([(tx + .0, ty + .17, th + .03), (tx + .17, ty + .19, th + .035), (tx + .27, ty + .2, th + .03)], .007, mat('#c9cedd', .3, .5))
    karton(-1.2, 1.75, 0, .34, .26, .3, 14, 'KOHLE', c='#a87848', seite='y')

    # ---------- Garten ----------
    liegestuhl(3.35, 1.0, -58)
    cyl(3.0, 1.95, 0, .17, .42, mat('#c98d55', **HOLZ), r2=.17, seg=28, bevel=.012)              # Holzklotz mit Buch und Tasse
    box(3.02, 1.93, .42, .16, .22, .03, mat('#e8705a', .7), .005, 24); cyl(2.93, 2.02, .42, .032, .075, '#fff6e6')
    zwerg(3.1, 3.55, -18, 1.25)
    rasenmaeher(-2.75, 3.62, 200 - 90)
    baum(4.0, 3.15, 4.1, 1.05)
    topf(-1.95, -2.35, .2, .28, hoch=.34, bl=('#ff7fab', '#fff0f5')); topf(-2.45, -2.5, .14, .2, '#3f8fae', hoch=.24, bl=('#ffd23e', '#ffffff')); topf(-4.12, 2.52, .13, .2, '#e0a43c', hoch=.3)
    ks = []
    for bx, by, r in ((4.2, -1.0, .42), (4.25, -3.7, .55), (-3.9, -3.6, .5), (-3.2, -4.75, .5), (1.2, -4.95, .4), (4.3, 1.95, .3)):
        for i in range(5):
            a = i * 1.257
            ks.append(ball(bx + math.cos(a) * r * .5, by + math.sin(a) * r * .5, r * random.uniform(.55, .85), r * random.uniform(.55, .7), mat('#4a9a3f', .9, noise=.3), lumpy=.3, sub=3))
    leafify(ks, .075, 1.7, ('#4f9f43', '#74bd55', '#357d38'))
    for bx, by, r in ((4.2, -1.0, .42), (4.25, -3.7, .55), (-3.9, -3.6, .5)):
        for i in range(18):
            a, q = random.random() * 6.28, random.uniform(.3, 1)
            ball(bx + math.cos(a) * r * 1.02 * math.sqrt(1 - (q - .5) ** 2), by + math.sin(a) * r * 1.02 * math.sqrt(1 - (q - .5) ** 2), r * 1.45 * q, .045, mat(random.choice(['#ff9fc0', '#ffd9e6', '#ffffff']), .8), sub=2)
    for i in range(34):                                     # Blumen im Beet vor der Hecke
        px, py, q = random.uniform(-4.2, .4), random.uniform(3.84, 4.02), random.uniform(.18, .4)
        cyl(px, py, 0, .008, q, '#4d9a3a', seg=6); ball(px, py, q, .045, mat(random.choice(['#ffffff', '#ffd23e', '#ff7fab', '#b98cf0']), .8), scale=(1, 1, .6), sub=2)
    # Hecke und niedriger Zaun zur Strasse, Gartentor
    hecke(-4.15, 4.4, .55, 4.4, 1.12)
    zaun((.98, 4.42), (1.58, 4.42)); zaun((2.64, 4.42), (4.75, 4.42)); zaun((1.72, 4.44), (2.5, 4.44), .92)
    for px in (1.64, 2.58):
        box(px, 4.43, 0, .1, .1, 1.05, mat('#f4ead8', .75), .015); ball(px, 4.43, 1.1, .065, mat('#f4ead8', .75), sub=3)
    box(2.58, 4.6, .95, .3, .2, .22, mat('#3f8fae', .5), .04); box(2.58, 4.71, 1.09, .2, .01, .02, '#2a3350', 0)     # Briefkasten
    # rechts Hecke zum naechsten Nachbarn, vorn Zaun zum Haus der Familie
    hecke(4.98, -5.3, 4.98, 4.1, 1.45)
    zaun((-4.3, -5.45), (4.8, -5.45), 1.0)

    # ---------- Strasse und Nachbarn ----------
    random.seed(77)
    laterne(-1.9, 6.15, p=70); laterne(6.6, 6.15, p=60); laterne(-9.5, 6.15, p=40); laterne(2.8, 12.2, p=50); laterne(-6.2, 12.2, p=50)
    for x, w, h, wc, rc, sh, cols in ((-9.6, 6.6, 3.9, '#f0b49a', '#a8483a', '#fff2dc', 3), (-2.4, 6.0, 3.7, '#ffe0a0', '#c65a3a', '#3f8f88', 3), (4.5, 6.2, 3.8, '#a9cfe0', '#8f4a5a', '#fff2dc', 3), (11.9, 6.6, 3.9, '#c9dba0', '#b3533a', '#3f7fa8', 3), (-17, 6.4, 3.8, '#a9cfc4', '#8f4a5a', None, 3), (19.4, 6.6, 3.9, '#f3a878', '#a8483a', None, 3)):
        house(x, 18.2, w, 5.4, h, wc, rc, 0, 2, cols, True, sh, lit=0)
        box(x + 1.4, 18.6, h + .7, .5, .5, 1.5, mat('#a85a44', .9, noise=.2), .02)
    for x, y, z in ((-9.6 - 2.2, 15.46, 2.55), (-2.4 + 2.0, 15.46, .62), (11.9, 15.46, 2.55)):                 # wenige warme Fenster
        box(x, y - .02, z, .98, .02, .9, mat('#ffcf7a', emit=1.3), 0)
        for s in (-.18, .26):
            box(x + s * .1, y - .04, z, .05, .02, .9, '#fff2dc', 0)
    # Herr Petersens Lampe ueber der Tuer
    px, py = 4.5, 15.36
    tube([(px, py + .1, 2.62), (px, py - .16, 2.72), (px, py - .28, 2.62)], .02, '#3b4770'); dreh([(.03, .12), (.17, 0), (.16, 0), (.02, .1)], px, py - .28, 2.5, '#3b4770')
    ball(px, py - .28, 2.46, .1, mat('#ffe3a0', emit=9), sub=3).visible_shadow = False
    point(px, py - .45, 2.35, 45, '#ffc878', .12)
    for i in range(3):
        box(px, py - .3 - i * .26, 0, 1.3 + i * .1, .34, .36 - i * .12, mat('#b0aab2', .9), .015)
    hecke(-20, 13.6, 3.2, 13.6, .95, .34, 1.1, .11); hecke(5.8, 13.6, 20, 13.6, .95, .34, 1.1, .11)
    fern = []
    for x in range(-32, 36, 5):
        r = random.uniform(1.6, 2.3)
        fern.append(ball(x + random.uniform(-1, 1), 25 + random.uniform(-1, 1), 3.2 + random.uniform(0, 1), r * 1.2, mat('#4a8f55', .95, noise=.3), lumpy=.3, sub=3))
    for x, y in ((-6.0, 16.4), (8.2, 16.2), (15.6, 16.5)):
        cyl(x, y, 0, .12, 2, '#7a5642'); fern += [ball(x + dx, y, 2.6 + dz, .95, mat('#4a8f55', .95, noise=.3), lumpy=.3, sub=3) for dx, dz in ((0, 0), (.6, .3), (-.6, .25), (0, .9))]
    leafify(fern, .2, 1.4, ('#4f9f58', '#6fb868', '#357d4a'))
    # Haus der Familie (vorn, schlaeft) und Nachbar rechts
    house(.8, -13.2, 7.6, 5.6, 4.9, '#ffe2ae', '#c65a3a', 180, 2, 3, True, '#3f7fd1', lit=0)
    house(9.8, -13.2, 7.0, 5.6, 4.7, '#a9cfc4', '#a8483a', 180, 2, 3, True, None, lit=0); house(-8.4, -13.2, 7.0, 5.6, 4.7, '#f0b49a', '#8f4a5a', 180, 2, 3, True, None, lit=0)
    house(13.4, -1.0, 7.4, 6, 4.6, '#e9c0a0', '#8f4a5a', -90, 2, 3, True, '#3f8f88', lit=0)
    for x, y in ((-3.6, -8.2), (5.2, -8.6), (7.6, -5.8), (8.2, 3.2)):
        cyl(x, y, 0, .13, 2.2, '#7a5642'); ks = [ball(x + dx, y + dy, 2.8 + dz, .95, mat('#4a9a3f', .95, noise=.3), lumpy=.3, sub=3) for dx, dy, dz in ((0, 0, 0), (.65, .2, .3), (-.6, -.2, .25), (0, .1, .95))]
        leafify(ks, .13, 1.4, ('#4f9f43', '#74bd55', '#357d38'))

    # ---------- Lichterkette: von der Hauswand zum Apfelbaum ----------
    A, B = Vector((WX + .05, 3.3, 2.75)), Vector((3.75, 3.1, 2.4))
    K = [A.lerp(B, i / 40) - Vector((0, 0, .42 * 4 * (i / 40) * (1 - i / 40))) for i in range(41)]
    tube(K, .008, '#2f4a4a')
    for i in range(1, 27):
        q = A.lerp(B, i / 27); q.z -= .42 * 4 * (i / 27) * (1 - i / 27)
        cyl(q.x, q.y, q.z - .045, .016, .045, '#2f4a4a', seg=10)
        o = ball(q.x, q.y, q.z - .075, .038, mat(['#ffd27a', '#ffb05a', '#ffe6b0'][i % 3], emit=5) if an else mat(['#d9c39a', '#c9a48a', '#dcd2bc'][i % 3], .25), scale=(1, 1, 1.25), sub=2); o.visible_shadow = False; o.name = 'birne'
    if an:
        for i in (6, 13, 20):
            q = A.lerp(B, i / 27)
            point(q.x, q.y - .15, 1.9, 34, '#ffc07a', .5)

    # ---------- Himmel, Mond, Sterne, Licht ----------
    if TAG:  # Tagansicht c (Teil E, Epilog): gleicher Garten, Vormittagssonne
        sky([(0, '#fff0d8'), (.1, '#d8efff'), (.35, '#9fd4fb'), (1, '#5fa9ec')], 1.0)
        l = bpy.data.lights.new('sun', 'SUN'); l.energy = 3.6; l.color = rgb('#ffe9c4')[:3]; l.angle = math.radians(2.2)
        o = bpy.data.objects.new('sun', l); az, el = math.radians(140), math.radians(44)
        o.rotation_euler = (-Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
        return
    sky([(0, '#7f9be8'), (.08, '#6583dc'), (.22, '#3f5cbc'), (.5, '#2a3f94'), (1, '#1e2f78')], .62 if an else .72)
    for az, el, r in ((-27.5, 13.2, 1.7),):
        a, e, D = math.radians(az), math.radians(el), 70
        o = flat(ball(math.sin(a) * D, math.cos(a) * D, math.tan(e) * D, r, mat('#ffeebc', 1, emit=.74), sub=5)); o.visible_diffuse = False
        for dx, dz, k in ((-.5, .4, .34), (.45, -.35, .26), (.1, .75, .18), (-.35, -.6, .2)):
            o = flat(ball(math.sin(a) * D + dx * r, math.cos(a) * D - r * .93, math.tan(e) * D + dz * r, r * k, mat('#e6cf96', 1, emit=.5), scale=(1, .08, 1), sub=3)); o.visible_diffuse = False
    for i in range(170):
        a, e = random.uniform(-3.14, 3.14), math.radians(random.uniform(9, 42))
        o = flat(ball(math.sin(a) * 80, math.cos(a) * 80, math.tan(e) * 80, random.uniform(.08, .19), mat('#ffffff', 1, emit=2.2), sub=1)); o.visible_diffuse = False
    l = bpy.data.lights.new('sun', 'SUN'); l.energy = 2.3 if an else 2.7; l.color = rgb('#a9bcff')[:3]; l.angle = math.radians(2.2)
    o = bpy.data.objects.new('sun', l); az, el = math.radians(58), math.radians(47)
    o.rotation_euler = (-Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
    area(1.0, -6.5, 5.5, 5, 260 if an else 300, '#a3b6ff', (48, 0, 0))                     # weiches Mondlicht von vorn, damit nichts absaeuft
    if an:
        point(WX + .3, ly, lz - .12, 80, '#ffb868', .12)
        area(WX + .06, 1.3, 1.25, 1.7, 150, '#ffbe74', (0, -90, 0))
        area(WX + .5, .6, 2.9, 1.6, 70, '#ffc684', (0, -38, 0))


ANKERPUNKTE = {
    'grill': (GX, GY, 0), 'rost': (GX, GY, ROST), 'du': (.62, .42, 0), 'timo': (-.95, -.35, 0), 'tuer': (-4.05, 1.75, 0), 'tuerinnen': (-5.0, 1.75, 0), 'terrasse': (-2.7, .6, 0),
    'mitte': (0, -.6, 0), 'vorne': (0, -2.0, 0), 'links': (-1.8, -1.2, 0), 'rechts': (2.0, -.6, 0), 'hinten': (.5, 2.3, 0), 'tor': (2.1, 3.7, 0), 'liegestuhl': (3.35, 1.0, 0),
    'tisch': (-1.05, .78, .62), 'lampe': (WX + .17, 2.72, 1.95), 'petersenlampe': (4.5, 15.08, 2.46), 'strasse': (0, 8.5, -.08)}

for v in ('a', 'b', 'c'):
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    TAG = v == 'c'
    garten(v == 'b')
    camera((2.7, -4.9, 1.85), (-.75, 1.1, .95), 25)
    render('e4b_timogarten', v, ANKERPUNKTE, exposure=.3 if v == 'b' else .5)
