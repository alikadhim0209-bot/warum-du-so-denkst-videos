"""Set e2c_ziegelei (Folge 2, Kapitel 13 und 15): alte Ziegelei am Stadtrand mit 80 m hohem Schornstein, davor die Festwiese. Rundum gebaut.
Wiesenmitte (Held) = (0, 0). Schornstein steht bei SX, SY = (-34, 100), Mauerfuss auf dem Sockelstumpf in z = SZ0 = 1.6, Oberkante z = 80.
Er faellt nach +x (im Bild nach rechts) und liegt dann von x = -28 bis x = 46 auf y = 100, quer hinter der Wiese.
Sonne aus Suedost (rechts hinter der Kamera, wenn man zum Schornstein schaut).
a = Mittwoch, steht, keine Buden. b = Festtag ohne Schornstein (nur Sockel). c = Festtag, liegt. d = Festtag, steht (wirft keinen Schatten, damit b + Bild gleich aussieht)."""
from bl import *
from mathutils import Matrix, noise as mn
import numpy as np
SX, SY, SZ0, SH = -34., 100., 1.6, 80.
SONNE = (50, 0, 58)
ZIEGEL, ZIEGEL2, FUGE, CREME = '#c9623f', '#b04e33', '#dca27c', '#f3dfb6'


# ---------- Helfer ----------
def ziegelmat(c=ZIEGEL, c2=ZIEGEL2, fuge=FUGE, bw=.5, bh=.17, rund=0., fleck=.25):
    """Mauerwerk. rund = Radius: Steine laufen um die z-Achse des Objekts, sonst ebene Waende (x- oder y-parallel)."""
    key = ('ziegel', c, c2, fuge, bw, bh, rund, fleck)
    import bl
    if key in bl._mats:
        return bl._mats[key]
    m = bpy.data.materials.new('ziegel'); m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links; b = N.get('Principled BSDF'); b.inputs['Roughness'].default_value = .9
    tc, sp, co = N.new('ShaderNodeTexCoord'), N.new('ShaderNodeSeparateXYZ'), N.new('ShaderNodeCombineXYZ')
    L.new(tc.outputs['Object'], sp.inputs[0])
    if rund:
        at, mu = N.new('ShaderNodeMath'), N.new('ShaderNodeMath'); at.operation, mu.operation = 'ARCTAN2', 'MULTIPLY'
        L.new(sp.outputs['Y'], at.inputs[0]); L.new(sp.outputs['X'], at.inputs[1]); L.new(at.outputs[0], mu.inputs[0]); mu.inputs[1].default_value = rund; u = mu.outputs[0]
    else:
        ad = N.new('ShaderNodeMath'); L.new(sp.outputs['X'], ad.inputs[0]); L.new(sp.outputs['Y'], ad.inputs[1]); u = ad.outputs[0]
    L.new(u, co.inputs[0]); L.new(sp.outputs['Z'], co.inputs[1])
    br = N.new('ShaderNodeTexBrick'); L.new(co.outputs[0], br.inputs['Vector'])
    for k, v in (('Color1', rgb(c)), ('Color2', rgb(c2)), ('Mortar', rgb(fuge)), ('Scale', 1.), ('Mortar Size', bh * .085), ('Mortar Smooth', .3), ('Brick Width', bw), ('Row Height', bh), ('Bias', -.15)):
        br.inputs[k].default_value = v
    no, ra, mi = N.new('ShaderNodeTexNoise'), N.new('ShaderNodeValToRGB'), N.new('ShaderNodeMix')
    no.inputs['Scale'].default_value = .35; no.inputs['Detail'].default_value = 3; L.new(tc.outputs['Object'], no.inputs['Vector'])
    ra.color_ramp.elements[0].position, ra.color_ramp.elements[1].position = .35, .65
    ra.color_ramp.elements[0].color, ra.color_ramp.elements[1].color = (1 - fleck, 1 - fleck, 1 - fleck * .8, 1), (1.06, 1.04, 1, 1)
    mi.data_type, mi.blend_type = 'RGBA', 'MULTIPLY'; mi.inputs[0].default_value = 1.
    L.new(no.outputs[0], ra.inputs[0]); L.new(br.outputs['Color'], mi.inputs[6]); L.new(ra.outputs[0], mi.inputs[7]); L.new(mi.outputs[2], b.inputs['Base Color'])
    bl._mats[key] = m
    return m


def mesh(V, F, m, glatt=False, idx=None):
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F)
    for q in (m if isinstance(m, (list, tuple)) else [m]):
        me.materials.append(M(q))
    if idx is not None:
        me.polygons.foreach_set('material_index', idx)
    if glatt:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    o = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(o); return o


def buendel(fn, *a, **k):
    """Was fn baut, wird EIN Mesh (guenstig zu kopieren). Danach mit setze() verteilen."""
    alt = set(bpy.data.objects.keys()); fn(*a, **k); bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get(); V, F, I, S, ML = [], [], [], [], []
    neu = [o for o in bpy.data.objects if o.name not in alt]
    for o in neu:
        if o.type not in ('MESH', 'CURVE', 'FONT'):
            continue
        e = o.evaluated_get(dg); me = e.to_mesh(); n = len(V); mw = o.matrix_world
        V += [tuple(mw @ v.co) for v in me.vertices]
        ms = []
        for q in o.data.materials:
            if q not in ML:
                ML.append(q)
            ms.append(ML.index(q))
        for p in me.polygons:
            F.append([n + i for i in p.vertices]); I.append(ms[min(p.material_index, len(ms) - 1)]); S.append(p.use_smooth)
        e.to_mesh_clear()
    for o in neu:
        bpy.data.objects.remove(o)
    me = bpy.data.meshes.new('buendel'); me.from_pydata(V, [], F)
    for q in ML:
        me.materials.append(q)
    me.polygons.foreach_set('material_index', I); me.polygons.foreach_set('use_smooth', S)
    return me


def setze(me, x, y, z=0., rot=0., s=1.):
    o = bpy.data.objects.new('k', me); o.location = (x, y, z); o.rotation_euler.z = math.radians(rot); o.scale = s if isinstance(s, tuple) else (s, s, s)
    bpy.context.scene.collection.objects.link(o); return o


def glatt(a, b, v):
    t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t)


def blaetter(objs, size, cols=('#5fb53a', '#8ed04b', '#3d8f34'), per=1.):
    """Laubkugeln mit Blaettern besetzen (nach sportplatz.py)."""
    bpy.context.view_layer.update(); V, F, I = [], [], []
    for o in objs:
        r = max(o.dimensions) / 2; n = int(12.6 * r * r / (size * size) * .62 * per); vs = o.data.vertices
        for _ in range(n):
            v = random.choice(vs); no = (o.matrix_world.to_3x3() @ v.normal).normalized(); p = o.matrix_world @ v.co + Vector([random.gauss(0, .05 * r) for _ in range(3)]) + no * size * random.uniform(.05, .45)
            nn = (no + Vector([random.gauss(0, .42) for _ in range(3)])).normalized(); t = nn.cross(Vector([random.gauss(0, 1) for _ in range(3)])).normalized(); q = nn.cross(t); s = size * random.uniform(.6, 1.15); i = len(V)
            V += [tuple(p - t * s * .75), tuple(p + q * s * .36 + nn * s * .1), tuple(p + t * s * .75), tuple(p - q * s * .36 + nn * s * .1)]; F.append((i, i + 1, i + 2, i + 3)); I.append(random.choice((0, 0, 1, 2)))
    mesh(V, F, [mat(c, .8) for c in cols], idx=I)


def baumteil(h, s, c, blatt=.3, cols=('#5fb53a', '#8ed04b', '#3d8f34')):
    cyl(0, 0, 0, .15 * s, h * .6, mat('#7a4f2e', noise=.3), r2=.1 * s, seg=14)
    lm = mat(c, .9, noise=.35, noise_scale=3); L = [ball(0, 0, h * .76, 1.1 * s, lm, lumpy=.25, sub=3)]
    for i in range(7):
        a, r = i * .9 + random.random() * .5, random.uniform(.5, .85) * s
        L.append(ball(math.cos(a) * r, math.sin(a) * r, h * random.uniform(.58, .92), random.uniform(.62, .9) * s, lm, lumpy=.28, sub=3))
    blaetter(L, blatt, cols)


def buschteil(c='#5aa83c', cols=('#5fb53a', '#8ed04b', '#3d8f34')):
    lm = mat(c, .9, noise=.35, noise_scale=4)
    blaetter([ball(random.uniform(-.5, .5), random.uniform(-.3, .3), .35, random.uniform(.42, .6), lm, lumpy=.3, sub=3) for _ in range(5)], .13, cols)


# ---------- Schornstein ----------
def radius(z):
    return 3.9 + (1.95 - 3.9) * ((z - SZ0) / (SH - SZ0)) ** .8


def rohr(z0, z1, bruch0=False, bruch1=False, seg=72, fein=False):
    """Stueck des Schornsteins von Hoehe z0 bis z1, Achse = z, Ursprung in Hoehe 0. bruch: gezackte Bruchkante."""
    G = dict(rund=3.6, bw=3.6 * 2 * math.pi / 18, bh=.44)       # grosse Steine: aus der Ferne kein Flimmern; unten (z < 12) in Ansicht a feine
    MB, MR, MK, MI, MD = ziegelmat(**G), ziegelmat('#f6e6c4', '#ecd2a4', '#fff3dc', **G), ziegelmat('#b04e33', '#9c4129', **G), ziegelmat('#8a4a38', '#74392b', '#a46a52', **G), mat('#8a5a50', .85)
    MF = ziegelmat(rund=3.6)
    P = []                                                     # (z, r, Material des Stuecks DARUEBER)
    st = {z0, z1} | {z for z in (52, 54.6, 65.4, 68, 74.2, 74.9, 75.6, 76.3, 78.9, 79.3) if z0 < z < z1} | {z for z in range(4, 80, 4) if z0 < z < z1 and not 73 < z < 80}
    for z in sorted(st):
        q = 5 if fein and z < 12 else 0
        dr = 0.
        if 52 <= z < 54.6 or 65.4 <= z < 68:
            q, dr = 1, .1
        for a, d in ((74.2, .2), (74.9, .42), (75.6, .66), (76.3, .5), (78.9, .72)):
            if z >= a:
                q, dr = (1 if a == 76.3 else 2), d
        P.append((z, radius(min(z, 74)) + dr, q))
    V, F, I, zack = [], [], [], {}
    zz = [random.choice((-.5, -.34, -.17, 0, .17, .34)) for _ in range(seg // 3)]
    def ring(z, r, b=0):
        n = len(V)
        for i in range(seg):
            a = i / seg * 2 * math.pi; V.append((math.cos(a) * r, math.sin(a) * r, z + (zz[(i // 3 + b * 5) % len(zz)] if b else 0)))
        return n
    def band(a, b, q):
        for i in range(seg):
            j = (i + 1) % seg; F.append((a + i, a + j, b + j, b + i)); I.append(q)
    erst = vor = ring(P[0][0], P[0][1], 1 if bruch0 else 0)
    for (za, ra, q), (zb, rb, _) in zip(P, P[1:]):             # Aussenwand mit Absaetzen
        rr_ = radius(min(zb, 74)) + (ra - radius(min(za, 74)))
        letzt = zb == z1; oben = ring(zb, rr_, 2 if (letzt and bruch1) else 0); band(vor, oben, q); vor = oben
        if not letzt and abs(rb - rr_) > .01:
            neu = ring(zb, rb); band(vor, neu, 2 if zb > 73 else 1); vor = neu
    ro, ru = radius(min(z1, 74)) - .5, radius(z0) - .5
    io = ring(z1, ro + (.3 if z1 >= SH else 0), 2 if bruch1 else 0); band(vor, io, 4 if z1 >= SH else 0)
    iu = ring(z0, ru, 1 if bruch0 else 0); band(io, iu, 3); band(iu, erst, 0)
    o = mesh(V, F, [MB, MR, MK, MI, MD, MF], glatt=True, idx=I)
    from math import radians
    o.data.set_sharp_from_angle(angle=radians(28))
    return o


TUER = -128.       # Winkel der Eisentuer (Grad, 0 = +x)


def schornstein(schatten=True, fein=False):
    """Der ganze Schornstein, stehend. Gibt die Objekte zurueck (auch von e2c_schornsteinbild.py benutzt)."""
    alt = set(bpy.data.objects.keys())
    rohr(SZ0, SH, fein=fein).location = (SX, SY, 0)
    ei = mat('#4a5570', .5, .4)
    for z in (12, 24, 36, 47, 60):                             # Eisenbaender
        cyl(SX, SY, z, radius(z) + .06, .28, ei, seg=72)
    a = math.radians(TUER); r = radius(3) - .02                # kleine Bogentuer
    x, y = SX + math.cos(a) * r, SY + math.sin(a) * r
    B = lambda w, h: [(-w, 0), (w, 0), (w, h)] + [(math.cos(t) * w, h + math.sin(t) * w) for t in [i * math.pi / 10 for i in range(1, 10)]] + [(-w, h)]
    prism(B(.85, 1.5), .3, mat(CREME, .9), (x, y, SZ0), (0, 0, TUER + 90)); prism(B(.62, 1.45), .5, mat('#2f8f83', .6), (x, y, SZ0), (0, 0, TUER + 90))
    ball(x + math.cos(a) * .27 + math.sin(a) * -.35, y + math.sin(a) * .27 + math.cos(a) * .35, SZ0 + 1., .07, mat('#ffd23e', .3, .6), sub=2)
    L = [o for o in bpy.data.objects if o.name not in alt]
    for o in L:
        o.visible_shadow = schatten
    return L


def sockel():
    m = ziegelmat('#b9563a', '#a2472e', rund=4.6, bw=.55, bh=.2)
    cyl(SX, SY, 0, 4.75, 1.3, m, seg=72); cyl(SX, SY, 1.3, 4.95, .3, mat('#e9cf9f', .9, noise=.12, noise_scale=3), seg=72, bevel=.06)
    a = math.radians(TUER)
    for i in range(7):                                         # Stufen zur Tuer
        r = 4.85 + .34 * (6 - i); box(SX + math.cos(a) * r, SY + math.sin(a) * r, 0, .36, 1.7, .22 * (i + 1), mat('#d9c3a0', .9, noise=.1), .03, rot=TUER)


def liegend():
    """Schornstein der Laenge nach auf dem Boden, Achse in +x: Hoehe z -> x = SX + z."""
    K = [6., 21.5, 37., 50.5, 63.5, 80.]
    for i, (a, b) in enumerate(zip(K, K[1:])):
        o = rohr(a + (.35 if i else 0), b - (.35 if b < 80 else 0), True, b < 80)
        me = o.data; mi = (a + b) / 2
        me.transform(Matrix.Translation((0, 0, -mi)))
        o.rotation_mode = 'XYZ'
        o.matrix_world = Matrix.Translation((SX + mi, SY + (.0, .35, -.25, .3, 0.)[i], radius(mi) - .28)) @ Matrix.Rotation(math.radians((0, 1.2, -1.4, .9, 0)[i]), 4, 'Z') @ Matrix.Rotation(math.radians(90 + 1.3), 4, 'Y') @ Matrix.Rotation(i * .7, 4, 'Z')
    for z in (12, 27, 44, 58):
        o = cyl(0, 0, -.14, radius(z) + .06, .28, mat('#4a5570', .5, .4), seg=72); o.matrix_world = Matrix.Translation((SX + z, SY, radius(z) - .28)) @ Matrix.Rotation(math.radians(91.3), 4, 'Y')
    st = mat('#e2cda4', 1, noise=.15, noise_scale=2)
    R = [(SX + 3.5, 5.5, 34), (SX + 21.5, 5, 12), (SX + 37, 4.6, 12), (SX + 50.5, 4, 12), (SX + 63.5, 3.6, 10), (SX + 79, 3.5, 10)]
    zm = [mat(c, .9) for c in ('#c9623f', '#b04e33', '#d9774f', '#f3dfb6')]
    for x, w, n in R:                                          # Staubhuegel und Ziegelbrocken an jeder Bruchstelle
        ball(x, SY - 1, -.2, w * .62, st, scale=(1, 1.15, .24), lumpy=.18, sub=4)
        for s in (-1, 1):
            ball(x + s * w * .55, SY - 3.4 + s * .6, -.12, w * .34, st, scale=(1.2, 1, .28), lumpy=.2, sub=3)
        for i in range(n * 3):
            q = random.uniform(.18, .5); px, py = x + random.gauss(0, w * .42), SY - 1.8 + random.gauss(0, 2.1)
            o = box(px, py, random.uniform(.0, .12) + (.9 * max(0, 1 - math.hypot(px - x, py - SY + 1) / (w * .6))), q * 1.7, q, q * .7, random.choice(zm), .03, rot=random.uniform(0, 180), seg=2); o.rotation_euler.x = random.uniform(-.4, .4)
    for i in range(16):                                        # Staub entlang des Rohrs
        ball(SX + 6 + i * 4.7, SY - radius(6 + i * 4.7) - random.uniform(-.3, .5), -.1, random.uniform(1., 1.7), st, scale=(1.5, .8, .3), lumpy=.2, sub=3)


# ---------- Ziegelei ----------
def bogenfenster(art):
    """Bogenfenster 2.2 x 3.6 m, Aussenseite -y, Ursprung unten Mitte."""
    W, H = 1.1, 2.5; B = lambda w, h, y=0: [(-w, y), (w, y), (w, h)] + [(math.cos(t) * w, h + math.sin(t) * w) for t in [i * math.pi / 12 for i in range(1, 12)]] + [(-w, h)]
    prism(B(W + .3, H), .3, mat(CREME, .9, noise=.08), (0, -.02, 0)); box(0, -.2, -.2, 2 * W + .9, .5, .22, CREME, .03)
    prism(B(W, H, .1), .36, mat('#3f7f92' if art != 2 else '#35506e', .25), (0, -.02, 0))
    hell, loch = mat('#a9e3ea', .2, emit=.15), mat('#2c3f5e', .8); w = 2 * W / 3
    for i in range(3):
        for j in range(4):
            if j == 3 and i != 1:
                continue
            k = (i * 5 + j * 3 + art * 4) % 7
            x, z = -W + w * (i + .5), .16 + j * .82
            if k == 0:                                          # Loch in der Scheibe, freundlicher Stern
                box(x, -.215, z + .04, w - .1, .02, .72, hell, 0)
                S = [(math.cos(a) * (.26 if q % 2 else .13), math.sin(a) * (.26 if q % 2 else .13)) for q, a in enumerate([t * math.pi / 7 for t in range(14)])]; prism(S, .02, loch, (x, -.235, z + .4))
            elif k == 3:
                box(x, -.21, z + .04, w - .1, .02, .72, loch, 0)
            else:
                box(x, -.215, z + .04, w - .1, .02, .72, hell, 0)
    for i in (1, 2):
        box(-W + w * i, -.23, .1, .08, .07, 3.0, '#fff3dc', .01)
    for j in range(1, 4):
        box(0, -.23, .1 + j * .82, 2 * W, .07, .08, '#fff3dc', .01)
    if art == 1:                                                # zwei Bretter
        for z, r in ((1.0, .12), (1.9, -.1)):
            o = box(0, -.32, z, 2.7, .06, .3, mat('#c99660', .9, wood=True), .01); o.rotation_euler.y = r


def halle(x, y, w, d, h, rot=0, tor=True, art0=0, dach='#5f7f92', stein=(ZIEGEL, ZIEGEL2, FUGE)):
    """Backsteinhalle, Laengsseite nach -y; Giebel nach +-x. Alle Seiten fertig."""
    e = bpy.data.objects.new('halle', None); bpy.context.scene.collection.objects.link(e); e.location = (x, y, 0); e.rotation_euler.z = math.radians(rot); alt = set(bpy.data.objects.keys())
    m, c = ziegelmat(*stein), mat(CREME, .9, noise=.08); rh = d * .28
    box(0, 0, 0, w, d, h, m, 0); prism([(-d / 2, 0), (d / 2, 0), (0, rh)], w, m, (0, 0, h), (0, 0, 90))
    box(0, 0, 0, w + .3, d + .3, .7, mat('#a2472e', .9), .05); box(0, 0, h - .35, w + .35, d + .35, .4, c, .04)
    sl, an = math.hypot(d / 2 + .6, rh * (d / 2 + .6) / (d / 2)), math.atan2(rh, d / 2)
    for s in (-1, 1):
        o = box(0, s * (d / 2 + .6) / 2, 0, w + 1., sl, .22, mat(dach, .8, noise=.25, noise_scale=1.5), .04); o.location.z = h + rh - rh * (d / 2 + .6) / d + .12; o.rotation_euler.x = -s * an
        for i in range(int(w / 9)):                            # Oberlichter
            q = box(-w / 2 + 4.5 + i * 9, s * d * .25, 0, 2.6, d * .22, .1, mat('#a9e3ea', .2, emit=.1), .02); q.location.z = h + rh * .5 + .28; q.rotation_euler.x = -s * an
    n = int(w / 4.6)
    for s in (-1, 1):
        for i in range(n):
            px = (i - (n - 1) / 2) * w / n
            if tor and s < 0 and i == n // 2:
                prism([(-1.9, 0), (1.9, 0), (1.9, 3.1)] + [(math.cos(t) * 1.9, 3.1 + math.sin(t) * 1.4) for t in [k * math.pi / 12 for k in range(1, 12)]] + [(-1.9, 3.1)], .5, c, (px, -d / 2, 0))
                for q in (-1, 1):
                    box(px + q * .78, -d / 2 - .3, 0, 1.5, .1, 3.3, mat('#2f8f83', .7, wood=True), .02)
                continue
            setze(FENSTER[(i + art0) % 3], px, s * d / 2, 1.5, 0 if s < 0 else 180)
        for i in range(n + 1):
            box((i - n / 2) * (w - .5) / n, s * d / 2, 0, .55, .5, h, m, .03)
        k = max(2, int(d / 5))
        for i in range(k):
            setze(FENSTER[(i + 1 + art0) % 3], s * w / 2, (i - (k - 1) / 2) * d / k, 1.5, 90 * s)
        cyl(s * w / 2 + s * .1, 0, h + rh * .3, .9, .3, c, rot=(0, 90, 0)); cyl(s * w / 2 + s * .16, 0, h + rh * .3, .65, .3, mat('#3f7f92', .25), rot=(0, 90, 0))
    for o in bpy.data.objects:
        if o.name not in alt and o.parent is None and o != e:
            o.parent = e
    return e


def stapelteil(nx=5, ny=3, nz=6):
    box(0, 0, 0, nx * .44, ny * .5, .13, mat('#c08a55', .9, wood=True), .01); zm = [mat(c, .9) for c in ('#c9623f', '#b04e33', '#d9774f')]
    for k in range(nz):
        for i in range(nx):
            for j in range(ny):
                if k == nz - 1 and (i + j) % 3 == 0:
                    continue
                box((i - (nx - 1) / 2) * .42 + random.uniform(-.012, .012), (j - (ny - 1) / 2) * .46 + random.uniform(-.012, .012), .13 + k * .2, .39, .43, .19, zm[(i * 7 + j * 5 + k * 3) % 3], .018, seg=1)


def loreteil(voll=True):
    ei, st = mat('#3f4a66', .6, .3), mat('#e8a33c', .7, noise=.2)
    for s in (-1, 1):
        for q in (-1, 1):
            cyl(q * .55, s * .42, .12, .24, .09, ei, seg=20, rot=(90, 0, 0)).location.z = .3
    box(0, 0, .42, 1.9, .7, .16, ei, .03)
    V = [(-.75, -.4, .6), (.75, -.4, .6), (.75, .4, .6), (-.75, .4, .6), (-1.05, -.62, 1.4), (1.05, -.62, 1.4), (1.05, .62, 1.4), (-1.05, .62, 1.4)]
    mesh(V, [(0, 3, 2, 1), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], st)
    for a, b in ((4, 5), (5, 6), (6, 7), (7, 4)):
        tube([V[a], V[b]], .04, ei)
    if voll:
        for i in range(34):
            box(random.uniform(-.8, .8), random.uniform(-.4, .4), random.uniform(1.2, 1.5), .36, .18, .12, mat(('#c9623f', '#b04e33', '#d9774f')[i % 3], .9), .015, rot=random.uniform(0, 180), seg=1)
    else:
        mesh([(-1, -.58, 1.3), (1, -.58, 1.3), (1, .58, 1.3), (-1, .58, 1.3)], [(0, 1, 2, 3)], mat('#7a5236', 1))
        for i in range(26):
            q = Vector((random.uniform(-.85, .85), random.uniform(-.45, .45), 1.3)); h = random.uniform(.15, .35); tube([q, q + Vector((.02, 0, h))], .012, '#4d9a3a'); ball(q.x + .02, q.y, 1.3 + h, .075, mat(('#ffffff', '#ffd23e', '#ff6f91', '#8a6fe0')[i % 4]), scale=(1, 1, .6), sub=2)


def gleis(x0, x1, y):
    for i in range(int((x1 - x0) / .7)):
        box(x0 + i * .7, y, 0, .2, 1.3, .07, mat('#8a5a33', .9, wood=True), .01, seg=1)
    for s in (-1, 1):
        box((x0 + x1) / 2, y + s * .42, .05, x1 - x0, .07, .1, mat('#8791a8', .4, .5), .01)


def zaunteil():
    g = mat('#c9d2df', .5, .3)
    for x in (-1.7, 1.7):
        cyl(x, 0, .05, .024, 1.95, g, seg=8)
        box(x, 0, 0, .3, .62, .14, mat('#e8744a', .8), .03, seg=1)
    for z in (.25, 1.1, 1.98):
        cyl(0, 0, z - 1.7, .02, 3.4, g, seg=8, rot=(0, 90, 0))
    for i in range(16):
        cyl(-1.6 + i * .213, 0, .25, .007, 1.73, g, seg=4)


def schildteil(art):
    """Warnschilder ohne Text: 0 = Dreieck mit Ausrufezeichen, 1 = Streifen, 2 = Dreieck mit Schornstein. Beidseitig."""
    def tri(w, d, c):
        prism([(-w, 0), (w, 0), (0, w * 1.73)], d, c, bevel=0)
    if art == 1:
        box(0, 0, -.22, 1.7, .05, .44, '#ffffff', .02)
        for i in range(5):
            for s in (-1, 1):
                prism([(-.74 + i * .34, -.2), (-.58 + i * .34, -.2), (-.42 + i * .34 - .1, .2), (-.58 + i * .34 - .1, .2)], .012, mat('#e8453c', .6), (0, s * .03, 0))
        return
    prism([(-.55, -.32), (.55, -.32), (0, .63)], .05, mat('#e8453c', .6)); k = mat('#2c3352', .6)
    for s in (-1, 1):
        prism([(-.4, -.235), (.4, -.235), (0, .455)], .012, mat('#ffd23e', .6), (0, s * .03, 0))
        if art == 0:
            box(0, s * .04, -.05, .09, .012, .3, k, .003); box(0, s * .04, -.17, .09, .012, .08, k, .003)
        else:
            prism([(-.07, -.19), (.07, -.19), (.04, .2), (-.04, .2)], .012, k, (0, s * .04, 0)); box(0, s * .04, -.21, .4, .012, .05, k, .003)


# ---------- Fest ----------
def bude(c, c2='#fff6e6', ware=0):
    """Marktbude 3.2 x 2.2 m, Theke nach -y."""
    h = mat('#d9a05f', .85, wood=True)
    for x in (-1.5, 1.5):
        for y in (-1, 1):
            box(x, y, 0, .1, .1, 2.5 if y > 0 else 2.2, h, .01, seg=1)
    box(0, -.85, 0, 3.1, .5, .95, h, .02); box(0, -.9, .95, 3.3, .7, .07, '#fff0d2', .015); box(0, 1, 0, 3.1, .05, 2.4, mat('#f0c98c', .9, wood=True), .01)
    for i in range(10):
        x = -1.58 + i * .351
        mesh([(x, -1.6, 2.15), (x + .351, -1.6, 2.15), (x + .351, 0, 2.95), (x, 0, 2.95), (x, 1.3, 2.45), (x + .351, 1.3, 2.45), (x, -1.62, 1.88), (x + .351, -1.62, 1.88)], [(0, 1, 2, 3), (3, 2, 5, 4), (6, 7, 1, 0)], mat(c if i % 2 else c2, .8))
        cyl(x + .175, -1.6, 1.78, .17, .02, mat(c if i % 2 else c2, .8), seg=14, rot=(90, 0, 0)).location.z = 1.89
    for i in range(9):
        x = -1.35 + i * .34
        if ware == 0:
            ball(x, -.95, 1.12, .12, mat(('#e8a33c', '#d9774f', '#f2c14e')[i % 3], .6), scale=(1.1, 1, .7), sub=2)
        elif ware == 1:
            cyl(x, -.95, 1.02, .07, .22, mat(('#ff6f91', '#5bc0de', '#ffd23e')[i % 3], .4), seg=14, r2=.09)
        else:                                                    # Ohrenschuetzer
            f = mat(('#e8453c', '#3f7fd1', '#5db04a', '#ffb52e')[i % 4], .5); tube([(x + math.cos(t) * .13, -.95, 1.17 + math.sin(t) * .15) for t in [k * math.pi / 8 for k in range(9)]], .018, f)
            for s in (-1, 1):
                ball(x + s * .13, -.95, 1.13, .07, f, scale=(.7, 1, 1.1), sub=2)
    if ware == 2:                                                # grosses Ohrenschuetzer-Schild auf dem Dach
        tube([(math.cos(t) * .75, -.1, 3.35 + math.sin(t) * .85) for t in [k * math.pi / 14 for k in range(15)]], .09, mat('#3f7fd1', .5))
        for s in (-1, 1):
            ball(s * .78, -.1, 3.3, .36, mat('#ffb52e', .5), scale=(.6, 1, 1.2), sub=3)


def pavillon(c, r=3.):
    n = 8; P = [(math.cos(i / n * 6.283) * r, math.sin(i / n * 6.283) * r) for i in range(n)]
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; cyl(a[0], a[1], 0, .05, 2.5, '#fff3dc', seg=8); m = mat(c if i % 2 else '#fff6e6', .8)
        mesh([(*a, 2.5), (*b, 2.5), (b[0] * .3, b[1] * .3, 3.7), (a[0] * .3, a[1] * .3, 3.7), (0, 0, 4.9), (*a, 2.1), (*b, 2.1)], [(0, 1, 2, 3), (3, 2, 4), (5, 6, 1, 0)], m)
    cyl(0, 0, 4.8, .03, 1., '#fff3dc', seg=8); mesh([(0, 0, 5.75), (0, 0, 5.3), (.75, .1, 5.52)], [(0, 1, 2)], mat('#e8453c', .8))
    cyl(0, 0, .75, .8, .06, '#fff0d2', seg=24); cyl(0, 0, 0, .08, .75, '#8a5a33', seg=10)


WIMPEL = ('#e8453c', '#ffd23e', '#3f7fd1', '#5db04a', '#ff8f3f', '#ffffff')


def girlande(a, b, durch=.7, n=None):
    a, b = Vector(a), Vector(b); L = (b - a).length; n = n or int(L / .62)
    P = [a.lerp(b, i / n) - Vector((0, 0, durch * 4 * (i / n) * (1 - i / n))) for i in range(n + 1)]; d = (b - a).normalized()
    o = tube(P, .012, mat('#f4f0e4', .8)); o.data.bevel_resolution = 0
    V, F, I = [], [], []
    for i in range(n):
        p = P[i].lerp(P[i + 1], .5); k = len(V); V += [tuple(p - d * .2), tuple(p + d * .2), tuple(p + Vector((d.y * .06, -d.x * .06, -.46)))]; F.append((k, k + 1, k + 2)); I.append(i % 6)
    mesh(V, F, [mat(c, .8, emit=.08) for c in WIMPEL], idx=I)


def mast(x, y, h=5.2):
    cyl(x, y, 0, .06, h, mat('#fff3dc', .7), seg=12); ball(x, y, h + .08, .13, '#ffd23e', sub=2); cyl(x, y, 0, .2, .12, '#e8453c', seg=16)


def absperrung(R=12.2, n=24):
    """Rot-weisses Band auf Pfosten im Kreis um die Wiesenmitte."""
    P = [(math.cos((i + .5) / n * 6.2832) * R, math.sin((i + .5) / n * 6.2832) * R) for i in range(n)]; V, F, I = [], [], []
    for i, (x, y) in enumerate(P):
        cyl(x, y, 0, .035, 1.02, mat('#fff3dc', .6), seg=12); cyl(x, y, 0, .19, .07, '#e8744a', seg=18, bevel=.02); ball(x, y, 1.04, .055, '#e8453c', sub=2); q = P[(i + 1) % n]
        for k in range(12):
            z = [.93 - .16 * 4 * t * (1 - t) for t in (k / 12, (k + 1) / 12)]; u = [(x + (q[0] - x) * t, y + (q[1] - y) * t) for t in (k / 12, (k + 1) / 12)]; j = len(V)
            V += [(*u[0], z[0] - .05), (*u[1], z[1] - .05), (*u[1], z[1] + .05), (*u[0], z[0] + .05)]; F.append((j, j + 1, j + 2, j + 3)); I.append(k % 2)
    mesh(V, F, [mat('#e8453c', .6), mat('#ffffff', .6)], idx=I)


def ballons(x, y, n=7, z=2.6):
    for i in range(n):
        a = i * 2.4; q = (x + math.cos(a) * .12 * i ** .6 * 1.6, y + math.sin(a) * .12 * i ** .6 * 1.6, z + (i % 3) * .28); ball(*q, .23, mat(WIMPEL[i % 5], .35), scale=(1, 1, 1.18), sub=3); tube([(x, y, 1.0), q], .005, '#ffffff').data.bevel_resolution = 0


# ---------- Gelaende ----------
def hoehe(x, y):
    d = max(abs(x) - 95, abs(y - 40) - 115, 0)
    return max(0, .06 * d) + (1.6 * mn.noise(Vector((x * .02, y * .02, 5))) * glatt(0, 60, d))


def flaeche(x0, x1, y0, y1, nx, ny, h, m):
    V = [(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny) for j in range(ny + 1) for i in range(nx + 1)]
    return mesh([(x, y, h(x, y)) for x, y in V], [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], m, glatt=True)


def fleck(x, y, rx, ry, m, z, n=60, zack=.06):
    p = random.random() * 50; P = [(x + math.cos(a) * rx * (1 + zack * 2 * mn.noise(Vector((math.cos(a) * 2.5 + p, math.sin(a) * 2.5, 0)))), y + math.sin(a) * ry * (1 + zack * 2 * mn.noise(Vector((math.cos(a) * 2.5 + p, math.sin(a) * 2.5, 0))))) for a in [i / n * 6.2832 for i in range(n)]]
    return mesh([(*q, z) for q in P], [tuple(range(n))], m)


def rasen(n, wo, h=.075, br=.019, cols=('#6cbd38', '#97d64c', '#4fa233')):
    """Halme; wo() liefert einen Zufallspunkt. Lieber wenige breite Halme (br = halbe Breite): duenne machen Luecken in den Fahrten."""
    V, F, I = [], [], []
    for _ in range(n):
        x, y = wo(); c = random.choice((0, 0, 1, 2))
        for _ in range(3):
            a, q = random.random() * 6.28, random.uniform(.5, 1.3) * h; dx, dy = math.cos(a) * br, math.sin(a) * br; ox, oy = x + random.uniform(-.05, .05), y + random.uniform(-.05, .05); i = len(V)
            V += [(ox - dx, oy - dy, 0), (ox + dx, oy + dy, 0), (ox + random.uniform(-.03, .03), oy + random.uniform(-.03, .03), q)]; F.append((i, i + 1, i + 2)); I.append(c)
    return mesh(V, F, [mat(c, .9) for c in cols], idx=I)


def kulisse(view):
    fest = view != 'a'
    gras = mat('#63b83b', .95, color2='#86d152', noise_scale=.16)
    flaeche(-420, 420, -380, 460, 84, 84, lambda x, y: hoehe(x, y) - .004, gras)
    kies, sand, weg = mat('#e0c08d', .95, color2='#d1a873', noise_scale=.5), mat('#ecd3a0', .95, color2='#dfbf88', noise_scale=.7), mat('#ead2a2', .95, noise=.12, noise_scale=.8)
    fleck(-52, 116, 62, 26, kies, .004); fleck(30, 126, 44, 14, kies, .008)
    fleck(8, 100, 45, 6.5, sand, .012, zack=.04)                 # Fallbett: hier legt er sich hin
    flaeche(-74, -71, -120, 98, 2, 60, lambda x, y: .01, weg)
    if fest:                                                     # gemaehte Bahnen, Trampelpfad zum Zaun
        for i in range(-5, 6):
            mesh([(i * 9 - 2.2, -34, .003), (i * 9 + 2.2, -34, .003), (i * 9 + 2.2, 82, .003), (i * 9 - 2.2, 82, .003)], [(0, 1, 2, 3)], mat('#7ccc4b', .95, color2='#8fd95b', noise_scale=.2))
    # Halme
    if fest:
        rasen(15000, lambda: (random.gauss(0, 7.5), random.gauss(0, 7.5))); rasen(16000, lambda: (random.gauss(0, 18), random.gauss(0, 18)), .095, .028)
    else:
        rasen(9000, lambda: (random.uniform(-58, 2), random.uniform(68, 88)), .11, .028); rasen(8500, lambda: (random.uniform(-46, -16), 92.6 - abs(random.gauss(0, 3.2))), .085, .021); rasen(7000, lambda: (random.uniform(-45, 20), random.uniform(30, 68)), .13, .032)
    global FENSTER
    FENSTER = [buendel(bogenfenster, i) for i in range(3)]
    halle(-80, 121, 46, 17, 8.5, art0=0); GELB = ('#eec982', '#e2b566', '#fbe9bd'); halle(-22, 133, 46, 15, 10, art0=1, dach='#4fa095', stein=GELB); halle(32, 136, 36, 14, 7.5, art0=2, dach='#c9705a', stein=('#f3d9a8', '#e6c589', '#fff3d6'))
    halle(-92, 84, 30, 14, 7.5, rot=90, art0=1, dach='#7a8f7a')
    # Schuppen mit Pultdach und Foerderband
    box(-52, 109, 0, 7, 6, 4, ziegelmat('#d9774f', '#c9623f'), 0); o = box(-52, 109, 4.2, 8, 7.2, .25, mat('#5f7f92', .8), .04); o.rotation_euler.x = .12
    setze(FENSTER[1], -53.3, 106, .5, s=.75)
    prism([(-.7, 0), (.7, 0), (.7, 2.1), (-.7, 2.1)], .2, mat('#2f8f83', .7, wood=True), (-50.2, 106, 0))
    st, lo, lb = [buendel(stapelteil, *q) for q in ((5, 3, 6), (4, 3, 4), (6, 3, 8))], buendel(loreteil, True), buendel(loreteil, False)
    for i, (x, y, r) in enumerate(((-26.6, 96.6, 8), (-24.3, 94.4, -12), (-26.2, 91.6, 80), (-42.4, 99.8, 4), (-44.6, 101.6, 0), (-44.8, 97.9, 12), (-60, 104, 0), (-57, 105, 5), (-54.4, 98.5, 0), (-20.5, 108.5, 3), (-16.8, 109, 0), (-13, 108.6, -4), (4, 111, 0), (8, 111.4, 3), (22, 112, 0), (26, 111.7, 0), (-66, 95, 90), (-66.3, 92, 88))):
        setze(st[i % 3], x, y, 0, r)
    gleis(-84, -38.8, 90.4); setze(lo, -43.2, 90.4, .02); setze(lb, -46.2, 90.4, .02, 180); setze(lo, -58, 90.4, .02); setze(lb, -23.6, 86.6, 0, 24)
    box(-38.7, 90.4, 0, .25, 1.6, .7, mat('#e8453c', .7), .03)
    for i in range(3):
        box(-38.85, 89.9 + i * .5, .2, .02, .22, .4, '#ffffff', 0)
    # Bauzaun mit Warnschildern: offen vor dem Schornstein (Tor zwischen x -39 und -29)
    za, sc = buendel(zaunteil), [buendel(schildteil, i) for i in range(3)]
    k = 0
    for i in range(-10, 31):
        x = -36 + i * 3.5 + 1.75
        if not fest and -40.5 < x < -28:
            continue
        if fest and -40 < x < 50:                                # Festtag: freie Sicht auf Sockel und Fallbett
            continue
        setze(za, x, 84, 0, random.uniform(-1.5, 1.5)); k += 1
        if k % 3 == 0:
            setze(sc[(k // 3) % 3], x, 83.93, 1.25)
    if not fest:
        for x, r in ((-41.2, 62), (-27.2, -58)):
            setze(za, x, 82.5, 0, r)
        setze(sc[0], -41.3, 82.6, 1.25, 62); setze(sc[1], -27.1, 82.6, 1.25, -58)
    for x, y in ((-29.4, 93.6), (-39.6, 94.2), (-28.6, 98.2)):    # Warnkegel
        cyl(x, y, 0, .2, .04, '#2c3352', seg=20); cyl(x, y, .04, .15, .55, '#ff7a3c', r2=.03, seg=20); cyl(x, y, .25, .108, .12, '#ffffff', r2=.082, seg=20)
    sockel()
    for x, y, r in ((-39.8, 98.6, 1.1), (-29.0, 101.2, 1.2), (-52, 105.2, .9), (-70, 111.6, 1.3), (-88, 112, 1.2), (-6, 125, 1.3), (12, 125.2, 1.0), (-36, 124.8, 1.4)):
        setze(BUSCH[int(abs(x)) % 2], x, y, -.05, x * 40, r)
    # Baeume: Rand der Wiese, hinter der Ziegelei, vor der Stadt
    R = random.Random(4)
    for x, y, s in ((-88, 60, 1.2), (-92, 42, 1.1), (-86, 22, 1.25), (-91, 2, 1.1), (-85, -18, 1.2), (-90, -38, 1.15), (84, 66, 1.2), (90, 46, 1.1), (83, 26, 1.25), (89, 6, 1.1), (84, -14, 1.2), (88, -34, 1.15), (78, 96, 1.2), (84, 116, 1.3), (70, 128, 1.1)):
        setze(BAUM[int(abs(y)) % 4], x, y, 0, R.uniform(0, 360), s)
    for i in range(24):
        setze(BAUM[i % 4], -125 + i * 11 + R.uniform(-3, 3), 153 + R.uniform(-3, 7), 0, R.uniform(0, 360), R.uniform(1.2, 1.7))
    for i in range(26):
        x = -100 + i * 8 + R.uniform(-2, 2)
        if abs(x + 72) > 5:
            setze(BAUM[(i * 3) % 4], x, -61 + R.uniform(-4, 3), 0, R.uniform(0, 360), R.uniform(.75, 1.15))
    for i in range(30):
        setze(BUSCH[i % 2], -98 + i * 6.8, -55.5 + R.uniform(-1, 1), -.05, i * 50, R.uniform(1., 1.7))
    for s in (-1, 1):
        for i in range(16):
            x, y = s * (128 + R.uniform(-8, 22)), -70 + i * 15 + R.uniform(-4, 4); setze(BAUM[i % 4], x, y, hoehe(x, y) - .1, R.uniform(0, 360), R.uniform(1.2, 1.8))
    # Stadt
    H = [buendel(house, 0, 0, w, d, h, wa, da, 0, f, c, True, sh) for w, d, h, wa, da, f, c, sh in ((9, 8, 6.4, '#ffd98a', '#d1573a', 2, 3, '#3f8f88'), (8, 8, 8.6, '#f7b59a', '#a9483a', 3, 3, '#fff1d6'), (11, 9, 6., '#bfe0d4', '#c9533a', 2, 4, '#ffffff'), (8, 9, 9., '#ffe9b8', '#7f5a8a', 3, 3, '#c65a3a'), (10, 8, 6.2, '#a9cfe8', '#d1573a', 2, 3, '#fff1d6'))]
    for i in range(17):
        x = -118 + i * 14.6 + R.uniform(-1.5, 1.5); setze(H[(i * 3) % 5], x, -82 + R.uniform(-3, 3), 0, 180 + R.uniform(-6, 6))
        if i % 2 == 0:
            setze(H[(i * 3 + 2) % 5], x + 7, -108 + R.uniform(-4, 4), hoehe(x + 7, -108), 180, 1.15)
        if i % 3 == 0:
            setze(H[(i + 1) % 5], x, -140, hoehe(x, -140) - .3, 180, 1.2)
    for s in (-1, 1):
        for i in range(6):
            x, y = s * (112 + R.uniform(0, 5)), -48 + i * 21; setze(H[(i * 2 + (s > 0)) % 5], x, y, hoehe(x + s * 5, y) - .4, 90 * s)
    x, y = 26, -112                                             # Kirchturm mit gruener Haube
    box(x, y, 0, 7, 7, 24, mat('#ffeccb', .9, noise=.05), .05); cyl(x, y, 24, 5.4, 11, mat('#4fae98', .7), r2=.1, seg=4, smooth=False).rotation_euler.z = math.pi / 4; ball(x, y, 35.2, .5, mat('#ffd23e', .3, .6), sub=3)
    cyl(x, y + 3.5, 18, 2., .2, '#fffdf4', seg=32, rot=(90, 0, 0)).location.z = 18.5; box(x, y + 3.65, 18.5, .22, .1, 1.5, '#2c3352', 0); box(x - .5, y + 3.65, 18.4, 1.1, .1, .22, '#2c3352', 0)
    x, y = -52, -118                                            # Wasserturm
    cyl(x, y, 0, 2.8, 15, ziegelmat(rund=2.8), r2=2.3, seg=32); cyl(x, y, 15, 2.4, 1.6, mat(CREME, .9), r2=4.6, seg=32); cyl(x, y, 16.6, 4.6, 5.5, mat('#f0b48a', .9), seg=32); cyl(x, y, 22.1, 5.1, 3.4, mat('#4f7fa0', .8), r2=.2, seg=32)
    # Huegel und Wolken
    for r0, c3, w, hh, n in ((255, ('#8cc873', '#7dbd68', '#9ad081'), 62, (.32, .5), 20), (345, ('#9cc4ba', '#92bcc0', '#a6cabd'), 92, (.42, .66), 16)):
        for i in range(n):
            a = i / n * 6.2832 + r0; ball(math.cos(a) * r0, 40 + math.sin(a) * r0, 0, w, mat(c3[i % 3], 1), scale=(1.1, 1.1, R.uniform(*hh)), sub=4)
    for a, z, s, r in ((62, 105, 10, 300), (88, 62, 8, 320), (108, 120, 11, 300), (133, 78, 9, 300), (160, 100, 10, 290), (190, 74, 8, 290), (214, 108, 10, 290), (238, 72, 9, 290), (262, 102, 11, 290), (287, 76, 9, 290), (312, 112, 10, 290), (338, 74, 9, 290), (5, 104, 10, 290), (32, 76, 9, 300)):
        ar = math.radians(a); m = mat('#ffffff', 1, emit=.45)
        for i in range(8):
            q = i - 3.5; ball(math.cos(ar) * r - q * math.sin(ar) * s * .75, 40 + math.sin(ar) * r + q * math.cos(ar) * s * .75, z + random.uniform(0, .35) * s, s * (1.05 - abs(q) * .17) * random.uniform(.85, 1.1), m, scale=(1, 1, .8), lumpy=.1, sub=3).visible_shadow = False
    if not fest:
        for x, y, r in ((-20, 78.5, 200), (12, 60, 150)):
            setze(BUENDEL_BANK, x, y, 0, r)
        for i in range(5):
            setze(BUSCH[i % 2], -10 + i * 11, 79 + R.uniform(-1, 1), -.05, i * 70, R.uniform(.7, 1.2))
        flowers(-48, 74, -14, 83, 130, h=.22); flowers(-40, 40, 10, 72, 150, h=.3); return
    # ---------- Festwiese ----------
    absperrung()
    B = [buendel(bude, c, '#fff6e6', w) for c, w in (('#e8453c', 0), ('#3f7fd1', 1), ('#5db04a', 0), ('#ffb52e', 1), ('#3f7fd1', 2))]
    P = [buendel(pavillon, c) for c in ('#e8453c', '#3f9fb0', '#ff8f3f')]
    def zurmitte(x, y):
        return math.degrees(math.atan2(-y, -x)) + 90
    for i in range(15):                                          # Budenreihe im Sueden, Bogen
        a = math.radians(198 + i * 144 / 14); x, y = math.cos(a) * 40, math.sin(a) * 36; setze(B[(i * 2 + 1) % 5 if i != 9 else 4], x, y, 0, zurmitte(x, y))
    for i, (x, y) in enumerate(((-46, -2), (-49, 12), (-51, 28), (-54, 44), (57, -4), (60, 12), (61, 40), (62, 54), (60, 70), (-61, 62))):
        setze(B[(i * 2) % 5], x, y, 0, zurmitte(x, y * .3))
    for i, (x, y) in enumerate(((-54, -14), (-63, 36), (53, -20), (66, 26), (-66, 74), (70, 80), (-18, -46), (22, -46))):
        setze(P[i % 3], x, y, 0, i * 11, 1.15)
    M1 = [(-36, y) for y in (-24, -8, 8, 24, 40)]; M2 = [(44, y) for y in (-24, -8, 8, 24)]
    ms = [(math.cos(math.radians(a)) * 29, math.sin(math.radians(a)) * 29) for a in (190, 213, 236, 259, 282, 305, 328, 351)]
    for L in (M1, M2, ms):
        for q in L:
            mast(*q)
        for p, q in zip(L, L[1:]):
            girlande((*p, 5.1), (*q, 5.1))
    for p, q in ((ms[1], (-31.5, -21)), (ms[3], (-8, -34.5)), (ms[4], (9, -34.5)), (ms[6], (31.5, -21))):
        girlande((*p, 5.1), (*q, 2.9), .3)
    for x in (-69, -55, 50.5):                                   # Wimpel am Bauzaun
        girlande((x, 83.8, 2.15), (x + 14, 83.8, 2.15), .16, 20)
    for i in range(22):                                          # Strohballen hinter dem Fallbett
        if i % 5 != 4:
            o = cyl(-22 + i * 3.2, 108.6 + .4 * math.sin(i * 2.), 0, .75, 1.3, mat('#eccb6a', .95, noise=.25, noise_scale=9), seg=24, rot=(90, 0, i * 23), bevel=.05); o.location.z = .72
    for i, (x, y) in enumerate(((-50, 58), (-47, 72), (-58, 80), (57, 82), (66, 62), (71, 50), (-44, -14), (47, -14))):   # Fahnenmasten
        mast(x, y, 8.5); V = [(x + q * .3, y + .12 * math.sin(q * 1.1), z) for q in range(9) for z in (6.3, 8.2)]; mesh(V, [(2 * q, 2 * q + 2, 2 * q + 3, 2 * q + 1) for q in range(8)], [mat(WIMPEL[i % 4], .8), mat('#fff6e6', .8)], glatt=True, idx=[0, 0, 0, 1, 1, 0, 0, 0])
    flowers(-11.5, -11.5, 11.5, 11.5, 150, h=.11); flowers(-30, -26, 30, 20, 220, h=.12)
    rasen(8000, lambda: (random.uniform(18, 64), 95.5 - abs(random.gauss(0, 5))), .1, .024)
    for x, y, r in ((-31, 48, 1.1), (-28, 62, 1.), (50, 50, 1.1), (48, 66, 1.2), (52, 78, 1.1), (-48, 81, 1.2)):
        setze(BUSCH[int(abs(x)) % 2], x, y, -.05, x * 30, r)
    for x, y in ((-31, -20), (31, -20), (12, -32), (-47, 5), (58, 3), (-52, 37)):
        ballons(x, y)
    for i, (x, y, r) in enumerate(((-34, -30, 30), (34, -31, -30), (-48, 20, 90), (55, 20, 90), (57, 30, 90))):
        setze(BUENDEL_TISCH, x, y, 0, r)
    for x, y, r in ((-45, 36, 20), (-43.6, 37, 60), (51, 34, 0), (52.4, 35, 40), (-26, -31, 10)):
        o = cyl(x, y, -.02, .62, 1.1, mat('#eccb6a', .95, noise=.25, noise_scale=9), seg=28, rot=(90, 0, r), bevel=.05); o.location.z = .6
    flowers(-34, 14, -20, 60, 90, h=.24); flowers(20, 14, 42, 70, 110, h=.24); flowers(-20, 24, 20, 78, 160, h=.24)


def tischteil():
    h = mat('#e2a964', .85, wood=True); box(0, 0, .72, 2.2, .6, .05, h, .01)
    for s in (-1, 1):
        box(0, s * .62, .44, 2.2, .26, .05, h, .01)
        for q in (-1, 1):
            box(q * .85, s * .62, 0, .05, .2, .44, '#5db04a', 0); box(q * .8, s * .2, 0, .05, .05, .72, '#5db04a', 0)


def licht():
    import bl
    bl._sun(SONNE, 3.3, '#fff0d2', 2.0); bl._world('#5dbcf3', '#dff4ff', .95)


ANKER_FEST = {'mitte': (0, 0, 0), 'held': (0, 0, 0), 'du': (0, 0, 0), 'pelin': (1.75, -.55, 0), 'sprengmeister': (-2.3, .9, 0), 'sockel': (SX, SY, SZ0), 'spitze': (SX, SY, SH), 'liegt': (SX + 40, SY, 0), 'liegt_spitze': (SX + SH, SY, 0)}
_i = 0
for _r, _n, _a0, _a1 in ((13.3, 16, 125, 415), (15.1, 14, 133, 407), (17.4, 10, 150, 390)):   # Boegen um die Mitte, Luecke zum Schornstein (+y)
    for _j in range(_n):
        _w = math.radians(_a0 + (_a1 - _a0) * (_j + (.0 if _r != 15.1 else .0)) / (_n - 1)); ANKER_FEST['publikum%d' % _i] = (round(math.cos(_w) * _r, 2), round(math.sin(_w) * _r, 2), 0); _i += 1
ANKER_A = {'sprengmeister': (-35.0, 92.4, 0), 'pelin': (-32.7, 92.6, 0), 'du': (-31.4, 91.2, 0), 'sockel': (SX, SY - 4.95, 0), 'spitze': (SX, SY, SH), 'winzig0': (-35.2, 84.5, 0), 'winzig1': (-33.4, 84.3, 0), 'winzig2': (-32.4, 84.0, 0), 'gleis': (-41, 88.9, 0), 'wiese': (-20, 70, 0)}

if __name__ == '__main__':
    ANSICHT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
    reset(13)
    BAUM = [buendel(baumteil, h, s, c) for h, s, c in ((6.2, 2., '#4f9e35'), (7., 2.2, '#5aad3e'), (5.4, 1.9, '#66b548'), (7.6, 2.1, '#458f33'))]
    BUSCH = [buendel(buschteil, c) for c in ('#5aa83c', '#4d9a36')]
    BUENDEL_BANK, BUENDEL_TISCH = buendel(bench, 0, 0), buendel(tischteil)
    kulisse(ANSICHT)
    random.seed(77)
    if ANSICHT in 'ad':
        schornstein(schatten=ANSICHT == 'a', fein=ANSICHT == 'a')
    elif ANSICHT == 'c':
        liegend()
    licht()
    if ANSICHT == 'a':
        camera((-26.5, 80, 1.5), (-34, 95, 4.2), 26)
    else:
        camera((9, -20, 1.7), (1, 100, 26), 24)
    render('e2c_ziegelei', ANSICHT, ANKER_A if ANSICHT == 'a' else ANKER_FEST)
