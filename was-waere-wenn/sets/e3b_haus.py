"""Das Haus der Familie in Obernicken (Folge 3, Teil B).
Ansichten: a = Flur unten am Tag, o = wie a mit weit offener Haustuer (nach aussen), d = wie a, dunkel, Laeden und Tuer zu,
b = oberer Flur vor dem Badezimmer. Masse, freie Flaechen und Anker: Kopfkommentar von sets/fahrten/e3b_haus.py."""
from bl import *
import bl
from mathutils import Matrix

_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=0.02, rot=0, seg=3):
    """Wie bl.box, aber jede Kiste minimal anders gross: deckungsgleiche Flaechen wuerden sonst schwarz flimmern."""
    _nb[0] += 1
    k = (_nb[0] * 5 % 11) * .00016
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz, m, bevel, rot, seg)


bl.box = box

# ================================================================ Masse
XL, XR, YB, YV = -4.2, 3.4, 2.8, -4.3          # Innenmasse: links, rechts, Rueckwand, vierte Wand (vorn)
H, TOP = 2.7, 2.85                             # Deckenhoehe unten, Fussboden oben
N, RUN, RISE, Y0 = 15, .27, .19, -1.75         # Treppe: steigt nach hinten (+y), erste Setzstufe bei y = Y0
SX = -3.05                                     # rechte Kante der Treppe (Gelaender)
TX = (XL + SX) / 2                             # Laufmitte
DX, DW, DH = 1.0, 1.1, 2.12                    # Haustuer: Mitte, Breite, Hoehe
WX, WW, WZ, WH = 2.45, 1.1, .98, 1.17          # Fenster
WT = .3                                        # Dicke der Rueckwand
BX, BW, BH = .1, 1.0, 2.1                      # oben: Badezimmertuer
XRO, YVO, HO = 2.7, -2.7, 2.65                 # oben: rechte Wand, vierte Wand, Decke
C_WAND, C_SOCK, C_LEIS = '#eeb078', '#3f8f88', '#fff3dc'
BUNT = ('#3f6fd1', '#d9573f', '#f3b92e', '#4f8a5a', '#8a5fd0', '#e27a9a', '#2f8f95', '#c9803c', '#5a6a8a', '#a8483a', '#7fae4a', '#e8a07a')


def stufe(i):
    """Mitte der Stufe i (1..14): Weltpunkt"""
    return (TX, Y0 + (i - .5) * RUN, i * RISE)


# ================================================================ Helfer
def place(f, x=0, y=0, z=0, rot=0, s=1.0, kipp=(0, 0)):
    """f() baut im Ursprung (Vorderseite -y); danach alles gemeinsam verschieben/drehen."""
    old = set(o.name for o in bpy.data.objects)
    f()
    new = [o for o in bpy.data.objects if o.name not in old]
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Rotation(math.radians(kipp[0]), 4, 'X') @ Matrix.Rotation(math.radians(kipp[1]), 4, 'Y') @ Matrix.Scale(s, 4)
    for o in new:
        o.matrix_basis = T @ o.matrix_basis
    return new


def still(o):
    """Laesst Licht durch (Decke, Seitenwaende), bleibt aber sichtbar."""
    o.visible_shadow = o.visible_diffuse = False
    return o


def woodv(c, rough=.62):
    m = mat(c, rough + .001, wood=True)
    for n in m.node_tree.nodes:
        if n.type == 'MAPPING':
            n.inputs['Scale'].default_value = (9, 9, 1)
    return m


def yprism(pts, d, m, x, bevel=0.0):
    """Umriss in (y, z), Dicke d in x."""
    return prism(pts, d, m, (x, 0, 0), (0, 0, 90), bevel)


def wall(x0, x1, y, h, m, holes, t=.2, z=0):
    cx = x0
    for a, b, z0, z1 in sorted(holes):
        box((cx + a) / 2, y + t / 2, z, a - cx, t, h, m, 0)
        if z0 > 0:
            box((a + b) / 2, y + t / 2, z, b - a, t, z0, m, 0)
        box((a + b) / 2, y + t / 2, z + z1, b - a, t, h - z1, m, 0)
        cx = b
    box((cx + x1) / 2, y + t / 2, z, x1 - cx, t, h, m, 0)


def dielen(x0, x1, y0, y1, cols=('#c98a52', '#bd7e48', '#d0935c', '#c2844d'), z=0, b=.25):
    n = int(round((x1 - x0) / b))
    for i in range(n):
        w = (x1 - x0) / n
        box(x0 + (i + .5) * w, (y0 + y1) / 2, z - .1, w - .006, y1 - y0, .1, woodv(random.choice(cols), .6), .004)


def quads(rects, y, m):
    me = bpy.data.meshes.new('q')
    bm = bmesh.new()
    for a0, b0, a1, b1 in rects:
        bm.faces.new([bm.verts.new((p[0], y, p[1])) for p in ((a0, b0), (a1, b0), (a1, b1), (a0, b1))])
    bm.to_mesh(me)
    bm.free()
    return bl._link(bpy.data.objects.new('q', me), m)


def curtain(x0, x1, z0, z1, m, folds=6, amp=.04):
    me = bpy.data.meshes.new('cu')
    bm = bmesh.new()
    nx, nz = folds * 10, 10
    g = [[bm.verts.new((x0 + (x1 - x0) * i / nx, math.sin(i / nx * folds * 6.283) * amp * (1 - .35 * j / nz), z0 + (z1 - z0) * j / nz)) for i in range(nx + 1)] for j in range(nz + 1)]
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i])).smooth = True
    bm.to_mesh(me)
    bm.free()
    return bl._link(bpy.data.objects.new('cu', me), m)


def scheibe(x, y, z, r, m, t=.008):
    return cyl(x, y, z - t / 2, r, t, m, rot=(90, 0, 0), seg=32)


def spot(loc, ziel, power, c, grad=30, blend=.1, r=.05):
    l = bpy.data.lights.new('spot', 'SPOT')
    l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = power, rgb(c)[:3], math.radians(grad), blend, r
    o = bpy.data.objects.new('spot', l)
    o.location = loc
    o.rotation_euler = (Vector(ziel) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def pflaster(c1='#e0c39a', c2='#ba9f8c', fuge='#8a7264', s=3.2):
    """Kopfsteinpflaster als Stoff (Voronoi)."""
    m = bpy.data.materials.new('pflaster')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = .85
    tc = nt.nodes.new('ShaderNodeTexCoord')
    v, e = nt.nodes.new('ShaderNodeTexVoronoi'), nt.nodes.new('ShaderNodeTexVoronoi')
    e.feature = 'DISTANCE_TO_EDGE'
    for q in (v, e):
        q.inputs['Scale'].default_value = s
        q.inputs['Randomness'].default_value = .55
        nt.links.new(tc.outputs['Object'], q.inputs['Vector'])
    sp = nt.nodes.new('ShaderNodeSeparateColor')
    nt.links.new(v.outputs['Color'], sp.inputs[0])
    r1, r2 = nt.nodes.new('ShaderNodeValToRGB'), nt.nodes.new('ShaderNodeValToRGB')
    r1.color_ramp.elements[0].color, r1.color_ramp.elements[1].color = rgb(c2), rgb(c1)
    nt.links.new(sp.outputs[0], r1.inputs[0])
    r2.color_ramp.elements[0].position, r2.color_ramp.elements[1].position = .03, .08
    nt.links.new(e.outputs['Distance'], r2.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.inputs[6].default_value = rgb(fuge)
    nt.links.new(r2.outputs[0], mx.inputs[0])
    nt.links.new(r1.outputs[0], mx.inputs[7])
    nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    return m


def dampf(x, y, z, r, k=.3, sz=1.0, neig=0):
    """Weiches Dampfwoelkchen: Tafel mit rundem Verlauf, zur Kamera (-y) gewandt."""
    m = bpy.data.materials.new('dampf')
    m.use_nodes = True
    nt = m.node_tree
    out = nt.nodes['Material Output']
    tc, gr, mu, no = [nt.nodes.new('ShaderNode' + n) for n in ('TexCoord', 'TexGradient', 'Math', 'TexNoise')]
    gr.gradient_type = 'SPHERICAL'
    no.inputs['Scale'].default_value = 2.2
    mu.operation = 'MULTIPLY'
    nt.links.new(tc.outputs['Object'], gr.inputs[0])
    nt.links.new(tc.outputs['Object'], no.inputs['Vector'])
    nt.links.new(gr.outputs['Fac'], mu.inputs[0])
    nt.links.new(no.outputs[0], mu.inputs[1])
    m2 = nt.nodes.new('ShaderNodeMath')
    m2.operation, m2.use_clamp = 'MULTIPLY', True
    m2.inputs[1].default_value = k * 3
    nt.links.new(mu.outputs[0], m2.inputs[0])
    tr, em, mx = [nt.nodes.new('ShaderNode' + n) for n in ('BsdfTransparent', 'Emission', 'MixShader')]
    em.inputs[0].default_value = rgb('#fff6ea')
    nt.links.new(m2.outputs[0], mx.inputs[0])
    nt.links.new(tr.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs[0])
    o = prism([(-1, -1), (1, -1), (1, 1), (-1, 1)], .001, m, (x, y, z), (neig, 0, 0))
    o.scale = (r, 1, r * sz)
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return o


# ================================================================ Requisiten (bauen im Ursprung, Vorderseite -y)
def MESS():
    return mat('#e2ab3c', .3, .7)


def jacke(c, c2, L=.62, w=.17, kap=True):
    m, k = mat(c, .9, noise=.1, noise_scale=9), mat(c2, .9)
    o = cyl(0, 0, -.1 - L, 1.12, L, m, r2=.95, seg=28); o.scale = (w, .085, 1)
    ball(0, 0, -.115, 1, m, (w * 1.03, .083, .07), sub=3)
    ball(0, 0, -.1 - L, 1, m, (w * 1.1, .084, .02), sub=3)
    for s in (-1, 1):
        a = cyl(s * w * 1.03, -.01, -.1 - L * .84, .048, L * .74, m, r2=.058, seg=20); a.rotation_euler = (0, math.radians(-s * 5), 0)
        ball(s * (w * 1.03 - L * .032), -.01, -.1 - L * .1, .0585, m, sub=3)
        a = cyl(s * (w * 1.03 + L * .032), -.01, -.1 - L * .87, .054, .05, k, seg=20, bevel=.006); a.rotation_euler = (0, math.radians(-s * 5), 0)
        box(s * w * .52, -.094, -.1 - L * .74, .085, .02, .075, k, .008)
    if kap:
        ball(0, -.04, -.1, 1, k, (w * .62, .062, .075), sub=3)
    box(0, -.095, -.1 - L + .01, .016, .016, L - .12, k, .004)


def dunkel(c, k=.6):
    return '#%02x%02x%02x' % tuple(int(int(c[j:j + 2], 16) * k) for j in (1, 3, 5))


def hut(c, band, art=0):
    m = mat(c, .95, noise=.12)
    if art == 0:                                       # Krempenhut
        cyl(0, 0, 0, .17, .014, m, bevel=.005); cyl(0, 0, .01, .1, .1, m, r2=.085, bevel=.02); cyl(0, 0, .014, .103, .03, mat(band, .9), r2=.1)
    elif art == 1:                                     # Zylinder
        cyl(0, 0, 0, .15, .014, m, bevel=.005); cyl(0, 0, .01, .092, .2, m, r2=.1, bevel=.01); cyl(0, 0, .014, .095, .035, mat(band, .9), r2=.096)
    elif art == 2:                                     # Bommelmuetze
        ball(0, 0, .03, .11, m, (1, 1, .95), sub=3); cyl(0, 0, 0, .115, .05, mat(band, .95), bevel=.015); ball(0, 0, .15, .04, mat(band, .95), sub=3, lumpy=.2)
    else:                                              # Melone
        cyl(0, 0, 0, .15, .014, m, bevel=.005); ball(0, 0, .02, .1, m, (1, 1, .95), sub=3); cyl(0, 0, .014, .103, .025, mat(band, .9))


def schuh(c, sohle='#fff3dc'):
    m = mat(c, .7)
    ball(0, -.055, .045, .055, m, (.8, 1.45, .8), sub=3); box(0, .06, .012, .085, .13, .085, m, .03); box(0, -.015, 0, .088, .24, .024, mat(sohle, .8), .01)
    for i in range(3):
        box(0, -.045 + i * .032, .082 + i * .008, .045, .01, .008, '#fff3dc', .003)


def stiefel(c):
    m = mat(c, .25)
    ball(0, -.055, .05, .06, m, (.8, 1.45, .85), sub=3); cyl(0, .045, .02, .052, .25, m, r2=.062, bevel=.01); cyl(0, .045, .25, .066, .03, mat('#fff3dc', .4), bevel=.008); box(0, -.015, 0, .092, .25, .024, '#8a5a1c', .01)


def paar(c, art=0, s=1.0):
    f = schuh if art == 0 else stiefel
    for sx, r in ((-.055, random.uniform(-6, 8)), (.055, random.uniform(-8, 6))):
        place(lambda: f(c), sx, 0, 0, r, s)


def koffer(w, h, d, c, riemen='#8a4b24', aufk=0):
    """liegender Koffer: Breite w, Hoehe h, Tiefe d"""
    box(0, 0, 0, w, d, h, mat(c, .7, noise=.06), .035)
    e = mat(riemen, .6)
    for s in (-1, 1):
        box(s * w * .3, 0, -.002, .045, d + .012, h + .006, e, .008)
        box(s * w * .3, -d / 2 - .008, h * .5, .06, .02, .05, MESS(), .006)
        for t in (-1, 1):
            ball(s * (w / 2 - .025), t * (d / 2 - .025), h - .025, .036, e, sub=2); ball(s * (w / 2 - .025), t * (d / 2 - .025), .025, .036, e, sub=2)
    tube([(-.08, -d / 2 - .005, h * .55), (-.07, -d / 2 - .05, h * .55), (.07, -d / 2 - .05, h * .55), (.08, -d / 2 - .005, h * .55)], .013, e)
    box(0, -d / 2 - .001, h * .48, w - .01, .006, .012, dunkel(c), 0)
    if aufk:
        o = scheibe(-w * .12, -d / 2 - .004, h * .27, .045, mat('#ffd23e', .8)); o = box(w * .14, -d / 2 - .004, h * .16, .1, .006, .06, mat('#8fd3f0', .8), 0)


def feldbett(c='#7f9a5a', decke='#d9573f'):
    """1.9 lang (y), .72 breit, Liegehoehe .42; Kopfende hinten"""
    al = woodv('#b5703a')
    for s in (-1, 1):
        box(s * .34, 0, .36, .05, 1.95, .05, al, .012)
    for y in (-.75, 0, .75):
        for s in (-1, 1):
            o = box(0, y + s * .02, .17, .85, .035, .04, al, .008); o.rotation_euler = (0, math.radians(s * 27), 0)
    box(0, 0, .395, .7, 1.9, .03, mat(c, .95), .012)
    box(0, .7, .425, .5, .34, .1, mat('#fff3dc', .95), .045)
    box(.0, -.3, .425, .74, 1.15, .055, mat(decke, .95, noise=.08), .025)
    for i in range(4):
        box(0, -.7 + i * .27, .427, .745, .09, .057, mat(('#f6d08a', '#3f8f88')[i % 2], .95), .025)
    box(0, .24, .428, .75, .16, .062, mat('#fff3dc', .95), .028)
    ball(.12, -.6, .5, .05, mat('#fff3dc', .95), (1.2, .8, .5), sub=2)


def notenstaender(c='#3b3f55', h=1.15, blatt=True):
    m = mat(c, .4, .3)
    for i in range(3):
        a = math.radians(90 + i * 120)
        tube([(0, 0, .3), (math.cos(a) * .24, math.sin(a) * .24, .012)], .011, m)
    cyl(0, 0, .2, .012, h - .2, m, seg=12)
    pult = place(lambda: (box(0, 0, -.02, .46, .015, .33, m, .006), box(0, -.03, -.03, .46, .06, .015, m, .004)), 0, 0, h, 0, 1, (-22, 0))
    if blatt:
        def noten():
            for s in (-1, 1):
                box(s * .105, -.012, 0, .2, .006, .27, mat('#fff8ea', .9), 0)
                for r in range(4):
                    for q in range(3):
                        box(s * .105, -.0165, .035 + r * .06 + q * .011, .17, .002, .002, '#5a6070', 0)
                    for q in range(5):
                        ball(s * .105 - .07 + q * .034, -.018, .035 + r * .06 + (q * 7 + r * 3) % 4 * .008, .0062, '#2b2f55', (1, .3, .8), sub=1)
        place(noten, 0, 0, h, 0, 1, (-22, 0))


def schirme(n=5):
    cyl(0, 0, 0, .13, .42, mat('#c9803c', .4), r2=.155, bevel=.014)
    for i in range(n):
        a = i / n * 6.283
        c, r = BUNT[(i * 5 + 1) % len(BUNT)], 7
        dx, dy = math.cos(a), math.sin(a)
        b = Vector((dx * .04, dy * .04, .1)); t = Vector((dx * .13, dy * .13, .74)); u = t + (t - b).normalized() * .12
        tube([b, t], .03, mat(c, .8))
        tube([t, u] + [u + Vector((.035 - .035 * math.cos(k * .5), 0, .035 * math.sin(k * .5))) for k in range(1, 7)], .01, woodv('#8a4b24'))


def foto(w, h, c1, c2, rahmen):
    box(0, -.02, 0, w, .04, h, woodv(rahmen), .012)
    box(0, -.043, .04, w - .08, .008, h - .08, c1, 0)
    box(0, -.046, .04, w - .08, .008, h * .28, c2, 0)
    ball(w * .16, -.048, h * .66, min(w, h) * .11, '#fff0c0', (1, .1, 1), sub=2)
    prism([(-w * .3, 0), (w * .1, 0), (-w * .1, h * .3)], .008, mat(c2), (0, -.047, h * .3))


def teppich(cx, cy, w, d, c1='#d9573f', c2='#f6d08a', c3='#3f8f88'):
    box(cx, cy, 0, w, d, .014, mat(c1, 1, noise=.1, noise_scale=20), .005)
    box(cx, cy, .003, w - .2, d - .2, .014, mat(c2, 1), .004)
    box(cx, cy, .006, w - .3, d - .3, .014, mat(c1, 1, noise=.1, noise_scale=20), .004)
    n = int((w - .5) / .5)
    for i in range(n):
        x = cx - (w - .5) / 2 + (i + .5) * (w - .5) / n
        for j, s in ((0, .3), (1, .15)):
            box(x, cy, .009 + j * .003, s, s, .014, mat((c3 if i % 2 else c2) if not j else (c2 if i % 2 else c1), 1), .003, 45)
    for sx in (-1, 1):
        for j in range(int(d / .06)):
            box(cx + sx * (w / 2 + .03), cy - d / 2 + .03 + j * .06, 0, .06, .025, .007, mat(c2, 1), .002)


# ================================================================ Treppe (gemeinsam: unten ab z=0, oben mit z=-TOP gesehen)
def treppe(dz=0, oben=False):
    st, wg = woodv('#c98746', .5), mat('#fff0d2', .6)
    tr, tr2 = mat('#c9445a', 1, noise=.12, noise_scale=30), mat('#ffcf5a', 1)
    st = mat('#c98746', .5, wood=True)
    for i in range(1, N):
        y, z = Y0 + (i - .5) * RUN, i * RISE + dz
        breit = .26 if i <= 5 else 0                   # unterste fuenf Stufen ausladend und ohne Gelaender (Sitzplaetze)
        x1 = SX + breit
        cx, w = (XL + x1) / 2, x1 - XL
        u = dz if i <= 6 else z - RISE - .05           # ab Stufe 7 hohl
        box(cx - .01, y + .01, u, w - .02, RUN, z - .04 - u, wg, 0)
        box(cx, y - .015, z - .045, w + .02, RUN + .04, .045, st, .016)
        box(TX, y - .015, z - .008, .68, RUN + .046, .02, tr, .007)
        box(TX, y - RUN / 2 + .004, z - RISE + .005, .68, .016, RISE - .02, tr, 0)
        for s in (-1, 1):
            box(TX + s * .28, y - .015, z - .007, .035, RUN + .048, .021, tr2, .006)
            box(TX + s * .28, y - RUN / 2 + .002, z - RISE + .005, .035, .016, RISE - .02, tr2, 0)
    yk = Y0 + (N - 1) * RUN                            # Vorderkante des Flurbodens oben
    if not oben:
        box((XL + SX) / 2, (yk + YB) / 2, TOP - .25, SX - XL, YB - yk, .25, st, .01)
        box((XL + SX) / 2, yk + .01, TOP - RISE, SX - XL - .02, .03, RISE - .04, wg, 0)
    # Wange rechts ab Stufe 6
    f = lambda y: (y - Y0) / RUN * RISE + dz
    ya, yb = Y0 + 5 * RUN, yk + .02
    hz = woodv('#a5602c', .5)
    yprism([(ya, f(ya) - .3), (yb, f(yb) - .3), (yb, f(yb) + .06), (ya, f(ya) + .1)], .05, hz, SX + .015, .008)
    # Gelaender ab Stufe 6
    rw, sp = mat('#a5602c', .4, wood=True), mat('#fff3dc', .5)
    gx = SX - .04
    y6 = Y0 + 5.35 * RUN
    box(gx, y6, 5 * RISE + dz, .13, .13, 1.2, rw, .02); box(gx, y6, 5 * RISE + dz + 1.2, .17, .17, .04, rw, .012); ball(gx, y6, 5 * RISE + dz + 1.32, .085, rw, sub=3)
    for i in range(6, N):
        for q in (.25, .75):
            y = Y0 + (i - 1 + q) * RUN
            if y < y6 + .1:
                continue
            cyl(gx, y, i * RISE + dz, .02, .84 + (q - .5) * RISE, sp, seg=10); ball(gx, y, i * RISE + dz + .42, .034, sp, sub=2)
    e = yk + .06
    tube([(gx, y6, f(y6) + .98), (gx, e, f(e) + .98)], .042, rw)
    return gx, e, f(e) + .98


# ================================================================ Flur unten (a, o, d)
def marktplatz():
    """Draussen: Pflaster, bunte Haeuser gegenueber, etwas Marktkram. Boden bei z = -.17."""
    old = set(o.name for o in bpy.data.objects)
    z = -.17
    box(3, 15, z - .1, 60, 26, .1, pflaster(), 0)
    box(DX, YB + WT + .3, z, 1.9, .62, .15, mat('#cbbba6', .85, noise=.12), .03)      # Trittstein vor der Tuer
    # Suedseite des Marktplatzes wie in obernicken.py, von innen gesehen: links Eckhaus, Post, (Luecke mit Himmel), Zahnarzt, Zoohandlung
    for x, w, h, wd, dach_, lad, fl, name, aw in ((-8.4, 6.2, 3.4, '#ffdf9e', '#a8553a', '#2f7f78', 1, None, None), (-1.45, 6.2, 5.6, '#ffc9a8', '#e2803f', '#4f8f5a', 2, 'POST', '#ffd23e'),
                                               (7.6, 6.2, 3.6, '#fff0c4', '#d2573a', '#4a78b8', 1, 'ZAHNARZT', '#8fd0ea'), (14.8, 6.6, 5.6, '#c9e2b8', '#a8553a', '#3d8f86', 2, 'ZOOHANDLUNG', '#4fae5a')):
        house(x, 22.8, w, 6, h, wd, dach_, shutters=lad, cols=3, floors=fl, timber=fl == 2)
        if name:
            for i in range(10):
                o = box(x - w * .4 + (i + .5) * w * .08, 19.3, 2.35, w * .08, 1.1, .06, mat(aw if i % 2 else '#fff2dc', .9), .01); o.rotation_euler = (math.radians(24), 0, 0)
            box(x, 19.72, 2.72, w * .62, .1, .5, mat('#fff2dc', .8), .03); text(name, x, 19.65, 2.97, .4, mat('#5a3a4a', .8))
    for x, h in ((-5.2, 4.2), (11.2, 4.2)):
        tree(x, 17.6, h, s=.8)
    # Cafetisch mit Schirm, Bank, Blumenkuebel
    cyl(3.6, 10.6, z, .03, 2.4, '#8a5a33'); cyl(3.6, 10.6, 2.0, 1.25, .5, mat('#e8553c', .9), r2=.05, seg=8, smooth=False); cyl(3.6, 10.6, .6, .5, .04, '#fff3dc')
    lamp_post(-1.6, 11.5, 3.4)
    for x in (-3.6, -.1, 5.6):
        cyl(x, 9.4 + abs(x) * .2, z, .28, .42, mat('#c96a3f', .8), r2=.36); bush(x, 9.4 + abs(x) * .2, .4)
        for o in list(bpy.context.scene.objects)[-4:]:
            o.location.z += .4
        for q in range(9):
            ball(x + random.uniform(-.35, .35), 9.4 + abs(x) * .2 - random.uniform(.1, .35), .62 + random.uniform(-.1, .25), .055, mat(random.choice(('#ff5a5a', '#ffd23e', '#ff8fb0'))), sub=2)
    # Wimpel fuers Ja-Fest
    P = [(-6 + i * .5, 12.5, 4.0 - .7 * math.sin(i / 32 * math.pi)) for i in range(33)]
    tube(P, .015, '#fff3dc')
    for i, p in enumerate(P[:-1]):
        prism([(-.17, 0), (.17, 0), (0, -.34)], .01, mat(BUNT[i % 5], .8), (p[0] + .25, 12.5, p[2]))
    hedge(1.2, 24, 5.2, 24, 1.2); tree(4.2, 28, 3.4, '#6fb04a'); cloud(2.4, 48, 6.4, 1.2); cloud(-3, 40, 14, 1.8); cloud(11, 44, 17, 2.2)
    return [o for o in bpy.data.objects if o.name not in old]


def haustuer(grad=0):
    """Tuerblatt wie die Aussentuer in obernicken.py (rot-orange). Ursprung = Baender (von innen gesehen RECHTS, aussen links), Blatt geht nach -x, dreht nach AUSSEN (+y)."""
    def blatt():
        c, c2 = mat('#e8553c', .5), mat('#f0745a', .5)
        w, h = DW - .03, DH - .03
        k = -(w - .09)
        box(-w / 2, 0, .015, w, .06, h, c, .012)
        for yy in (-1, 1):
            for z, q in ((.2, .62), (1.12, .8)):
                for s in (-1, 1):
                    box(-w / 2 + s * .235, yy * .032, z, .38, .014, q, c2, .012)
                    box(-w / 2 + s * .235, yy * .038, z + .07, .24, .014, q - .14, c, .01)
            box(-w / 2, yy * .035, .91, .3, .014, .1, MESS(), .008)               # Briefschlitz
            box(-w / 2, yy * .043, .945, .2, .008, .022, '#4a3520', 0)
            box(k, yy * .036, .93, .055, .012, .24, MESS(), .01)                  # Klinkenschild + Klinke
            tube([(k, yy * .04, 1.06), (k, yy * .1, 1.06), (k + .14, yy * .1, 1.06)], .014, MESS())
            ball(k, yy * .045, .98, .012, '#4a3520', (1, .5, 1.4), sub=2)
        box(-w / 2, -.036, .02, w - .06, .014, .12, MESS(), .008)                 # Trittblech
        for z in (.28, 1.06, 1.8):                                                 # Baender aussen
            cyl(0, .045, z, .018, .13, MESS(), seg=14); box(-.11, .035, z + .03, .22, .014, .06, MESS(), .006)
    return place(blatt, DX + DW / 2 - .015, YB + .22, 0, -grad)


def fenster(laden=78, fluegel=0, spalt=.0):
    """Fenster mit zwei Fluegeln (oeffnen nach innen) und Fensterlaeden (aussen). laden: Grad offen, 0 = zu."""
    fr = mat('#fff6e4', .5)
    y = YB
    for s in (-1, 1):
        box(WX + s * (WW / 2 + .05), y - .02, WZ - .1, .13, .07, WH + .22, fr, .014)
        box(WX + s * (WW / 2 - .012), y + WT / 2, WZ, .024, WT, WH, fr, .004)
    box(WX, y - .022, WZ + WH - .012, WW + .3, .08, .14, fr, .014)
    box(WX, y + WT / 2, WZ + WH - .012, WW, WT, .024, fr, .004)
    box(WX, y - .06, WZ - .06, WW + .34, .26, .06, fr, .016)
    box(WX, y + WT / 2, WZ - .02, WW, WT, .03, fr, .004)

    def fluegel_(s):
        w = WW / 2 - .015
        for x in (.03, w - .03):
            box(-s * x, 0, .012, .06, .045, WH - .03, fr, .01)
        for z in (.012, WH * .56, WH - .075):
            box(-s * w / 2, 0, z, w, .043, .06 if z != WH * .56 else .04, fr, .01)
        box(-s * w / 2, 0, .05, w - .08, .006, WH - .1, mat('#dff2ff', .08, alpha=.1), 0)
        if s > 0:
            ball(-w + .03, -.045, WH * .42, .022, MESS(), sub=2)

    def laden_(s):
        w = WW / 2 - .004 - spalt / 2
        c, c2 = mat('#2f8f86', .6), mat('#277a72', .6)
        for x in (.035, w - .035):
            box(-s * x, 0, .01, .07, .04, WH - .02, c, .008)
        for z in (.01, WH / 2 - .04, WH - .09):
            box(-s * w / 2, 0, z, w - .01, .038, .08, c, .008)
        for a, b in ((.09, WH / 2 - .04), (WH / 2 + .04, WH - .09)):
            n = 8
            for i in range(n):
                o = box(-s * w / 2, 0, a + (b - a) * i / n, w - .12, .012, (b - a) / n * 1.22, c2, .004); o.rotation_euler = (math.radians(24), 0, 0)
    for s in (-1, 1):
        place(lambda: fluegel_(s), WX + s * (WW / 2 - .015), y + .1, WZ, s * fluegel)
        place(lambda: laden_(s), WX + s * (WW / 2 - .002), y + WT - .025, WZ, -s * laden)


def flur_unten(tuer=0, laden=78, fluegel=0, spalt=0, draussen=True):
    ap, so, le = mat(C_WAND, noise=.05, noise_scale=1.5), mat(C_SOCK, .7, noise=.05), mat(C_LEIS, .5)
    HO2 = TOP + 2.6
    # ---- Huelle
    wall(XL - .2, XR + .2, YB, H + .15, ap, [(DX - DW / 2, DX + DW / 2, 0, DH), (WX - WW / 2, WX + WW / 2, WZ, WZ + WH)], WT)
    box((XL + SX) / 2, YB + WT / 2, H + .15, SX - XL + .4, WT, HO2 - H, ap, 0)
    ym, yl = (YV - .2 + YB) / 2, YB - YV + .2
    still(box(XL - .1, ym, 0, .2, yl, HO2, ap, 0)); still(box(XR + .1, ym, 0, .2, yl, H, ap, 0))
    de = mat('#fbe9c8', .9)
    yo = Y0 + 4.2 * RUN                                # ab hier ist die Decke ueber der Treppe offen
    still(box((SX + XR) / 2, ym, H, XR - SX, yl, .15, de, 0)); still(box((XL + SX) / 2, (YV - .2 + yo) / 2, H, SX - XL, yo - YV + .2, .15, de, 0))
    still(box((XL + SX) / 2, (yo + YB) / 2, HO2, SX - XL + .4, YB - yo + .6, .1, de, 0))
    still(box(SX + .05, (yo + YB) / 2, H + .16, .1, YB - yo, HO2 - H - .1, ap, 0)); still(box((XL + SX) / 2, yo - .05, H + .16, SX - XL, .1, HO2 - H, ap, 0))
    box(SX + .02, (yo + YB) / 2, H - .02, .05, YB - yo, .2, le, .01)
    # Tapetenstreifen + Punkte
    hell = mat('#f6c391', .9)
    R = []
    x = SX + .1
    while x < XR - .05:
        if x < DX - DW / 2 - .22 or DX + DW / 2 + .16 < x < WX - WW / 2 - .16 or x > WX + WW / 2 + .14:
            R.append((x, .98, x + .1, H))
        elif x < DX + DW / 2 + .1:
            R.append((x, DH + .16, x + .1, H))
        else:
            R.append((x, WZ + WH + .14, x + .1, H))
        x += .26
    quads(R, YB - .003, hell)
    for xx, s in ((XL, 1), (XR, -1)):                  # Seitenwaende: gleiche Streifen
        q = quads([(YV + .1 + i * .26, .98 if xx > 0 else 0, YV + .2 + i * .26, H if xx > 0 else HO2) for i in range(27)], 0, hell)
        q.rotation_euler, q.location = (0, 0, math.radians(90)), (xx + s * .003, 0, 0)
        still(q)
    # Vertaefelung hinten
    k2 = mat('#4fa097', .7)
    for a, b in ((SX, DX - DW / 2 - .16), (DX + DW / 2 + .16, XR)):
        box((a + b) / 2, YB - .012, 0, b - a, .024, .9, so, 0); box((a + b) / 2, YB - .03, .9 if a < 0 else .86, b - a, .06, .06, le, .012); box((a + b) / 2, YB - .026, 0, b - a, .054, .14, le, .012)
        n = max(1, round((b - a) / .46)); w = (b - a) / n
        for i in range(n):
            box(a + (i + .5) * w, YB - .026, .22, w - .12, .018, .58, k2, .01)
    # Seitenwaende: Sockel
    for xx, s, y0 in ((XR, -1, YV), (XL, 1, YV)):
        y1 = YB if xx > 0 else Y0 - .02
        still(box(xx + s * .012, (y0 + y1) / 2, 0, .024, y1 - y0, .9, so, 0)); box(xx + s * .03, (y0 + y1) / 2, .9, .06, y1 - y0, .06, le, .012); box(xx + s * .026, (y0 + y1) / 2, 0, .054, y1 - y0, .14, le, .012)
    f = lambda y: (y - Y0) / RUN * RISE
    ye = Y0 + 14 * RUN
    yprism([(Y0 - .03, 0), (ye, f(ye)), (YB, TOP), (YB, TOP + .9), (ye, TOP + .9), (Y0 - .03, .9)], .02, so, XL + .012)
    yprism([(Y0 - .03, .9), (ye, TOP + .9), (YB, TOP + .9), (YB, TOP + .96), (ye - .01, TOP + .96), (Y0 - .03, .96)], .06, le, XL + .03)
    box((SX + XR) / 2, YB - .035, H - .1, XR - SX, .07, .1, le, .015)
    # Boden
    dielen(XL, XR, YV - .2, YB)
    box((XL + XR) / 2, ym, -.2, XR - XL, yl, .09, '#5a3a22', 0)
    teppich(-.55, .55, 4.2, 1.7)
    # ---- Tuer: Rahmen innen, Blatt aussen im Falz (geht nach aussen auf)
    fr = mat('#fff6e4', .5)
    for s in (-1, 1):
        box(DX + s * (DW / 2 + .07), YB - .022, 0, .17, .075, DH + .02, fr, .014); box(DX + s * (DW / 2 - .01), YB + .085, 0, .05, .17, DH, fr, .006)
        box(DX + s * (DW / 2 + .012), YB + .24, 0, .024, .13, DH + .01, fr, .004)
    box(DX, YB - .024, DH + .0, DW + .36, .085, .16, fr, .014); box(DX, YB - .03, DH + .15, DW + .44, .13, .04, fr, .012); box(DX, YB + .085, DH - .035, DW, .17, .045, fr, .006)
    box(DX, YB + WT / 2, -.05, DW, WT + .02, .058, woodv('#a8683a', .5), .01)
    haustuer(tuer)
    box(DX, YB - .5, 0, .95, .55, .022, mat('#8a6a3a', 1, noise=.4, noise_scale=60), .008); box(DX, YB - .5, .003, .8, .4, .022, mat('#a8854a', 1, noise=.4, noise_scale=60), .006)
    fenster(laden, fluegel, spalt)
    # Vorhaengchen + Stange
    tube([(WX - .74, YB - .1, WZ + WH + .2), (WX + .74, YB - .1, WZ + WH + .2)], .016, woodv('#8a4b24'))
    for s in (-1, 1):
        ball(WX + s * .74, YB - .1, WZ + WH + .2, .032, woodv('#8a4b24'), sub=2)
        place(lambda: curtain(-.11, .11, 0, WH + .3, mat('#e2557a', .95, noise=.06), 3, .028), WX + s * .62, YB - .1, WZ - .1)
    # Geranie auf der Fensterbank
    cyl(WX + .36, YB - .08, WZ, .06, .11, mat('#c96a3f', .8), r2=.08)
    for i in range(8):
        ball(WX + .36 + random.uniform(-.08, .08), YB - .08 + random.uniform(-.05, .05), WZ + .17 + random.uniform(0, .1), .045, mat('#4fa04a', .8) if i % 2 else mat('#ff5a4a', .8), sub=2)
    # ---- Treppe, Verschlag
    treppe()
    va, vb = Y0 + 6 * RUN, YB
    pt = mat('#4fa097', .7)
    yb0 = .62
    yprism([(Y0 + 5 * RUN, 0), (yb0, 0), (yb0, f(yb0) - .28), (Y0 + 5 * RUN, f(Y0 + 5 * RUN) - .28)], .04, pt, SX - .0)
    yprism([(Y0 + 5 * RUN + .1, .16), (yb0 - .1, .16), (yb0 - .1, f(yb0 - .1) - .42), (Y0 + 5 * RUN + .1, f(Y0 + 5 * RUN + .1) - .42)], .02, so, SX + .025)
    box(SX, yb0 + .03, 0, .09, .09, f(yb0) - .25, woodv('#a5602c', .5), .012)
    box(SX, YB - .06, 0, .09, .09, TOP - .3, woodv('#a5602c', .5), .012)
    tube([(SX - .06, yb0 + .05, f(yb0) - .38), (SX - .06, YB - .06, f(yb0) - .38)], .012, MESS())
    place(lambda: curtain(0, .5, .03, f(yb0) - .39, mat('#8a5fd0', .95, noise=.08), 5, .035), SX - .06, YB - .62, 0, 90)
    # Kram ganz hinten links unter der Treppe; vorn bleibt Platz zum Hocken
    place(lambda: koffer(.6, .22, .42, '#5a6a8a'), XL + .35, YB - .3, 0, 90); place(lambda: koffer(.52, .2, .38, '#c9803c', aufk=1), XL + .33, YB - .33, .22, 80)
    cyl(XL + .1, 1.4, 0, .015, 1.3, woodv('#b5703a')); box(XL + .1, 1.4, 0, .09, .3, .14, mat('#e0b050', .95, noise=.3, noise_scale=40), .02)      # Besen
    box(XL + .25, .55, 0, .4, .4, .3, mat('#c99a62', .95, noise=.1), .012)
    # ---- Garderobe: neunzehn fremde Jacken, Hutablage, Schuhreihe
    G0, G1 = SX + .16, DX - DW / 2 - .28
    gm, gb = (G0 + G1) / 2, G1 - G0
    ok = mat('#c98748', .55, wood=True)
    box(gm, YB - .03, 1.62, gb, .05, .15, ok, .014); box(gm, YB - .16, 1.95, gb + .06, .32, .04, ok, .014)
    for dx in (-gb / 2 + .06, 0, gb / 2 - .06):
        box(gm + dx, YB - .13, 1.8, .03, .22, .16, ok, .01)
    n = 11
    for i in range(n):
        x = G0 + .14 + i * (gb - .28) / (n - 1)
        cyl(x, YB - .1, 1.685, .011, .09, MESS(), rot=(90, 0, 0), seg=10); ball(x, YB - .15, 1.7, .022, MESS(), sub=2)
        c = BUNT[(i * 5 + 2) % len(BUNT)]
        L = (.62, .84, .5, .95, .7, .58)[i % 6]
        place(lambda: jacke(c, dunkel(c), L, (.17, .16, .15, .18)[i % 4], i % 3 != 1), x + random.uniform(-.02, .02), YB - .14, 1.7, random.uniform(-10, 10), 1, (0, random.uniform(-3, 3)))
    for i in range(8):                                  # zweite Lage darueber
        x = G0 + .27 + i * (gb - .54) / 7
        c = BUNT[(i * 7 + 5) % len(BUNT)]
        place(lambda: jacke(c, dunkel(c), (.7, .48, .9, .56)[i % 4], .16, i % 2 == 0), x, YB - .27, 1.72, random.uniform(-14, 14), 1, (0, random.uniform(-5, 5)))
    x = G0 + .16
    HC = (('#6b4a2e', '#d9573f', 0), ('#2b2f55', '#8a5fd0', 1), ('#d9573f', '#fff3dc', 2), ('#f0cf8a', '#3f8f88', 0), ('#3b3f55', '#c9803c', 3), ('#4f8a5a', '#f3b92e', 2), ('#a8683a', '#fff3dc', 3), ('#f3b92e', '#d9573f', 0), ('#8a5fd0', '#f6d08a', 2))
    for i, (c, b, a) in enumerate(HC):
        if x > G1 - .1:
            break
        z = 1.99
        place(lambda: hut(c, b, a), x, YB - .17, z, i * 40, .98)
        if a == 0 and i < 7:
            place(lambda: hut(BUNT[i + 3], '#fff3dc', 0), x + .02, YB - .17, z + .1, 0, .95, (4, -6))
        x += .335
    k = 0
    for j, yy in enumerate((.17, .47)):
        for i in range(11):
            x = G0 + .1 + i * (gb - .2) / 10
            k += 1
            if j and i in (3, 8):
                continue
            c = BUNT[(k * 7) % len(BUNT)] if k % 3 else '#6b3a1c'
            place(lambda: paar(c, 1 if k in (4, 15) else 0, (1.0, .8, 1.12, .95)[k % 4]), x, YB - yy, 0, random.uniform(-8, 8))
    place(schirme, DX - DW / 2 - .26, YB - .62, 0)
    # ---- rechte Wand: Koffertuerme, Feldbett, Notenstaender
    kx = XR - .36
    z = 0
    for i, (w, h, d, c, r) in enumerate(((.8, .27, .52, '#a8683a', 0), (.74, .24, .48, '#3f6fd1', 5), (.66, .22, .46, '#d9573f', -6), (.6, .2, .42, '#f3b92e', 4), (.46, .18, .34, '#4f8a5a', -9))):
        place(lambda: koffer(w, h, d, c, aufk=i % 2), kx, 1.28, z, -90 + r); z += h
    place(lambda: hut('#5a6a8a', '#fff3dc', 0), kx, 1.28, z, 0)
    z = 0
    for i, (w, h, d, c, r) in enumerate(((.7, .26, .5, '#2f8f95', 3), (.62, .22, .46, '#e27a9a', -5), (.5, .2, .4, '#c9803c', 7))):
        place(lambda: koffer(w, h, d, c, aufk=(i + 1) % 2), kx + .02, .42, z, -90 + r); z += h
    place(feldbett, XR - .44, -1.05, 0, 0)
    place(lambda: paar('#8a5fd0'), XR - 1.0, -1.35, 0, 80); 
    place(lambda: notenstaender(), 3.03, 2.12, 0, -38); place(lambda: notenstaender('#8a4b24', 1.0), -2.72, .3, 0, 62)
    # Bilder rechts + Treppenwand
    for y, z, w, h, c1, c2, r in ((-1.75, 1.45, .5, .6, '#8fd3f0', '#7cc65c', '#8a4b2d'), (-1.1, 1.6, .55, .42, '#ffd9a0', '#d98a4a', '#fff3dc'), (-.5, 1.4, .42, .55, '#c9b8f0', '#5f8fd0', '#e0a83a'), (.35, 1.5, .6, .45, '#a9dfa8', '#3f8f88', '#8a4b2d'), (-2.7, 1.5, .6, .46, '#f6b8c4', '#c96a8a', '#e0a83a')):
        place(lambda: foto(w, h, c1, c2, r), XR, y, z, -90)
    for i, (y, w, h, c1, c2, r) in enumerate(((-2.35, .5, .6, '#a9dfa8', '#4f8a5a', '#fff3dc'), (-1.3, .5, .6, '#8fd3f0', '#7cc65c', '#8a4b2d'), (-.55, .46, .46, '#ffd9a0', '#d9573f', '#e0a83a'), (.15, .56, .66, '#f6b8c4', '#8a5fd0', '#fff3dc'), (.9, .44, .5, '#c9b8f0', '#3f6fd1', '#8a4b2d'), (1.6, .55, .5, '#a9dfa8', '#c9803c', '#e0a83a'))):
        place(lambda: foto(w, h, c1, c2, r), XL + .003, y, max(0, f(y)) + 1.35, 90)
    # Lampe
    tube([(-.6, .1, 2.42), (-.6, .1, H)], .012, MESS())
    if draussen:
        cyl(-.6, .1, 2.2, .27, .22, mat('#ffd98a', .9, emit=.6), r2=.19, bevel=.004)
    else:
        cyl(-.6, .1, 2.2, .27, .22, mat('#d9b070', .9), r2=.19, bevel=.004)
    if draussen:
        for o in marktplatz():
            if o.location.y > 8:
                o.visible_shadow = o.visible_shadow


def anker_unten():
    A = {'mitte': (-.6, -.5, 0), 'links': (-2.0, -.6, 0), 'rechts': (1.4, -.5, 0), 'tuer': (DX, 2.15, 0), 'vortuer': (DX, 4.3, -.17), 'fenster': (WX - .1, 2.2, 0), 'treppe': (-3.35, -2.25, 0),
         'unterdertreppe': (-3.55, 1.6, 0)}
    for i in range(1, N):
        A['stufe%d' % i] = stufe(i)
    for i in range(4):
        A['chor%d' % (i + 1)] = (-2.05 + i * .76, .45, 0)
        A['chor%d' % (i + 5)] = (-2.43 + i * .76, 1.2, 0)
    return A


def licht_unten(v):
    if v == 'd':
        _sun_ = bl._sun
        bl._sun((46, 0, 40), .42, '#a8b4ff', 9)
        bl._world('#6f78b8', '#7f86c0', .34)
        area(-.3, -1.2, 2.6, 3, 9, '#c8c4ff')
        spot((WX + .5, YB + 3.2, 3.2), (WX - .02, YB + WT, WZ + .55), 5200, '#ffe9b8', 26, .1, .015)
        point(WX, YB - .3, WZ + .5, .9, '#ffe2a8', .1)
        still(box(WX, YB + WT + .04, WZ + .03, .1, .01, WH - .06, mat('#fff0c0', emit=5), 0)); still(box(DX, YB + .3, .008, DW, .01, .016, mat('#ffe7b0', emit=3), 0))
        point(-3.5, 1.3, 1.1, 3.2, '#c4c8ff', .25)
        point(DX, YB - .25, .08, 1.2, '#ffe2a8', .1)
    else:
        light_room(sun=(50, 0, 33), power=2.2, ambient=.5, fill=52, y=-.8, h=2.65, warm='#fff0d8')
        bl._world('#7cc4f5', '#e4f4ff', .5)
        point(-.6, .1, 2.05, 6)
        point(-3.6, 1.7, 1.2, 5, '#ffd9a0', .2)
        spot((4.7, YB + 4.4, 5.4), (WX, YB, WZ + .6), 5200, '#ffe3ac', 30)
        if v == 'o':
            spot((3.2, YB + 5.2, 5.2), (DX, YB, .9), 6000, '#ffe8bc', 34)
            area(DX, YB + 1.2, 1.5, 1.4, 38, '#fff0d0', (-90, 0, 0))


# ================================================================ Flur oben (b): z = 0 ist hier der Fussboden im 1. Stock
def kalender(c, k, w=.27, h=.36):
    """Jahreskalender: oben Bild, unten zwoelf Kaestchen, abgehakt"""
    box(0, -.006, 0, w, .01, h, mat('#fff8ea', .9), .002)
    box(0, -.013, h * .58, w - .02, .004, h * .38, mat(c, .9), 0)
    if k % 2:
        prism([(-w * .4, 0), (w * .4, 0), (w * .1, h * .22), (-w * .12, h * .1)], .004, mat('#fff3dc', .9), (0, -.016, h * .6))
    else:
        ball(w * .12, -.016, h * .8, .035, mat('#ffe28a', .9), (1, .1, 1), sub=2); box(0, -.016, h * .58, w - .02, .004, h * .12, mat('#4f8a5a', .9), 0)
    for i in range(4):
        for j in range(3):
            x, z = -w * .36 + i * w * .24, h * .06 + j * h * .17
            box(x, -.013, z, w * .19, .003, h * .13, mat('#e9dcc0', .9), 0)
            for q in (45, -45):
                o = box(x, -.016, z + h * .065 - .003, w * .16, .003, .006, mat('#d9402f', .8), 0); o.rotation_euler = (0, math.radians(q), 0)
    ball(0, -.012, h - .012, .009, MESS(), sub=2)


def zeitungen(n, w=.36, d=.28, dreh=9):
    """Stapel Zeitungen; je hoeher, desto schiefer"""
    z, dx = 0, 0
    for i in range(n):
        t = random.uniform(.022, .04)
        g = random.choice(('#efe6d2', '#e6dac0', '#f5eedd', '#dccfb2', '#e9e2d6'))
        dx += random.uniform(-.008, .009)
        r = random.uniform(-dreh, dreh)
        box(dx, random.uniform(-.012, .012), z, w * random.uniform(.92, 1.04), d * random.uniform(.92, 1.03), t - .002, mat(g, .95), .007, r)
        if i % 3 == 0:
            box(dx, 0, z + t * .3, w * .7, d * 1.045, t * .3, mat(random.choice(('#8a8f9a', '#5a6070', '#c9573f', '#4f7fb0')), .9), 0, r)
        z += t
    return z, dx


def post(n):
    z = 0
    for i in range(n):
        c = random.choice(('#fff8ea', '#f6d08a', '#bfe0f0', '#f6b8c4', '#e9dcc0', '#c99a62'))
        r, x, y = random.uniform(-35, 35), random.uniform(-.04, .04), random.uniform(-.03, .03)
        box(x, y, z, .23, .13, .012, mat(c, .9), .003, r)
        z += .0125
    return z


def kaktus():
    cyl(0, 0, 0, .1, .17, mat('#b8694a', .9, noise=.25, noise_scale=8), r2=.13, bevel=.008); cyl(0, 0, .15, .12, .02, mat('#8a7a68', 1))
    g = mat('#8f9f86', 1, noise=.3, noise_scale=6, color2='#b9b4a4')                  # Staub
    ball(0, 0, .42, .1, g, (1, 1, 2.7), sub=4)
    for s, z in ((-1, .4), (1, .5)):
        tube([(0, 0, z), (s * .15, 0, z), (s * .17, 0, z + .04), (s * .17, 0, z + .16)], .042, g); ball(s * .17, 0, z + .17, .042, g, sub=3)
    for i in range(46):
        a, q = i * 2.4, i / 46
        ball(math.cos(a) * .1, math.sin(a) * .1, .22 + q * .42, .006, '#fff3dc', sub=1)
    tube([(.17, -.02, .68), (.07, -.05, .62), (0, -.04, .7)], .0022, mat('#f2ece0', 1)); tube([(.17, -.02, .62), (.09, -.05, .55), (.05, -.08, .5)], .0022, mat('#f2ece0', 1))


def spinnwebe(r=.34):
    m = mat('#f4efe6', 1)
    for k in range(5):
        a = math.radians(k * 22.5)
        tube([(0, 0, 0), (math.cos(a) * r, -.01, -math.sin(a) * r)], .0022, m)
    for q in (.3, .5, .72, .92):
        tube([(math.cos(math.radians(a)) * r * q * (1 if a % 22.5 == 0 else .93), -.012, -math.sin(math.radians(a)) * r * q * (1 if a % 22.5 == 0 else .93)) for a in [k * 11.25 for k in range(9)]], .002, m)


def klappstuhl(c='#d9573f'):
    m = woodv('#b5703a')
    for s in (-1, 1):
        tube([(s * .19, -.2, .01), (s * .19, .18, .82)], .016, m); tube([(s * .17, .2, .01), (s * .17, -.17, .46)], .016, m)
    box(0, 0, .44, .4, .38, .035, mat(c, .7), .012); box(0, .165, .62, .4, .03, .17, mat(c, .7), .012)


def flur_oben():
    ap, so, le = mat('#8fc0b0', noise=.05, noise_scale=1.5), mat('#d9805a', .7, noise=.05), mat(C_LEIS, .5)
    ym, yl = (YVO - .2 + YB) / 2, YB - YVO + .2
    wall(XL - .2, XRO + .2, YB, HO, ap, [(BX - BW / 2, BX + BW / 2, 0, BH)], .2)
    box((XL + XRO) / 2, YB + .1, -TOP, XRO - XL + .4, .2, TOP, mat(C_WAND), 0)
    still(box(XL - .1, ym, 0, .2, yl, HO, ap, 0)); still(box(XL - .1, ym, -TOP, .2, yl, TOP, mat(C_WAND), 0)); still(box(XRO + .1, ym, 0, .2, yl, HO, ap, 0))
    still(box((XL + XRO) / 2, ym, HO, XRO - XL + .4, yl + .2, .1, mat('#fbe9c8', .9), 0))
    box((XL + XRO) / 2, YB - .035, HO - .1, XRO - XL, .07, .1, le, .015)
    # Tapete: kleine Rauten
    R = mat('#a8d2c2', .9)
    for j in range(8):
        for i in range(27):
            x, z = XL + .12 + (i + (j % 2) / 2) * .26, 1.06 + j * .21
            if abs(x - BX) < BW / 2 + .22 and z < BH + .22 or x > XRO - .06 or z > HO - .16:
                continue
            prism([(-.035, 0), (0, .055), (.035, 0), (0, -.055)], .004, R, (x, YB - .002, z))
    k2 = mat('#e59672', .7)
    for a, b in ((XL, BX - BW / 2 - .16), (BX + BW / 2 + .16, XRO)):
        box((a + b) / 2, YB - .012, 0, b - a, .024, .9, so, 0); box((a + b) / 2, YB - .03, .9, b - a, .06, .06, le, .012); box((a + b) / 2, YB - .026, 0, b - a, .054, .14, le, .012)
        n = max(1, round((b - a) / .46)); w = (b - a) / n
        for i in range(n):
            box(a + (i + .5) * w, YB - .026, .22, w - .12, .018, .58, k2, .01)
    for xx, s in ((XRO, -1), (XL, 1)):
        still(box(xx + s * .012, ym, 0, .024, yl, .9, so, 0)); box(xx + s * .03, ym, .9, .06, yl, .06, le, .012); box(xx + s * .026, ym, 0, .054, yl, .14, le, .012)
    # Boden mit Treppenloch
    yk = Y0 + (N - 1) * RUN
    dielen(SX, XRO, YVO - .2, YB, ('#c08a58', '#b57f4e', '#c8935f', '#bb8552'))
    dielen(XL, SX, yk, YB, ('#c08a58', '#b57f4e')); dielen(XL, SX, YVO - .2, Y0 - .1, ('#c08a58', '#b57f4e'))
    box(SX - .02, (Y0 - .1 + yk) / 2, -.25, .05, yk - Y0 + .1, .26, le, .01)
    dielen(XL, XL + 3, Y0 - 2, YB, z=-TOP)
    treppe(-TOP, True)
    teppich(.1, .55, 3.0, 1.35, '#3f6fa8', '#f6d08a', '#d9573f')
    # Gelaender am Treppenloch
    rw, sp = mat('#a5602c', .4, wood=True), mat('#fff3dc', .5)
    gx = SX + .06
    ya, yb = Y0 - .16, yk + .02

    def pfosten(x, y):
        box(x, y, 0, .12, .12, 1.02, rw, .02); box(x, y, 1.02, .16, .16, .04, rw, .012); ball(x, y, 1.13, .075, rw, sub=3)
    pfosten(gx, ya); pfosten(gx, yb)
    y = ya + .16
    while y < yb - .08:
        cyl(gx, y, 0, .02, .92, sp, seg=10); ball(gx, y, .46, .034, sp, sub=2); y += .16
    tube([(gx, ya, .94), (gx, yb, .94)], .042, rw)
    x = XL + .1
    while x < gx - .08:
        cyl(x, ya, 0, .02, .92, sp, seg=10); ball(x, ya, .46, .034, sp, sub=2); x += .16
    tube([(XL, ya, .94), (gx, ya, .94)], .042, rw)
    # ---- Badezimmertuer
    fr, tb, tb2 = mat('#fff6e4', .5), mat('#f3c24a', .55), mat('#ffd66a', .55)
    for s in (-1, 1):
        box(BX + s * (BW / 2 + .07), YB - .022, 0, .17, .075, BH + .02, fr, .014); box(BX + s * (BW / 2 - .008), YB + .1, 0, .026, .22, BH, fr, .004)
    box(BX, YB - .024, BH, BW + .36, .085, .16, fr, .014); box(BX, YB - .03, BH + .15, BW + .44, .13, .04, fr, .012); box(BX, YB + .1, BH - .012, BW, .22, .024, fr, .004)
    box(BX, YB + .06, .065, BW - .03, .05, BH - .085, tb, .01)
    for z, q in ((.2, .62), (1.12, .3)):
        for s in (-1, 1):
            box(BX + s * .22, YB + .032, z, .34, .014, q, tb2, .012); box(BX + s * .22, YB + .026, z + .06, .22, .014, q - .12, tb, .01)
    box(BX, YB + .03, 1.5, .5, .02, .42, tb2, .012); box(BX, YB + .024, 1.55, .4, .02, .32, mat('#ffe9b0', .4, emit=1.15), .006)           # Milchglas, dahinter brennt Licht
    for i in range(1, 4):
        box(BX - .2 + i * .1, YB + .013, 1.55, .008, .01, .32, tb, 0)
    box(BX, YB - .0, .95, .44, .02, .18, mat('#fffaf0', .3), .02); box(BX, YB - .004, .968, .405, .018, .144, mat('#2f6db3', .3), .012); box(BX, YB - .008, .976, .385, .018, .128, mat('#fffaf0', .3), .01)
    text('BAD', BX, YB - .019, 1.04, .125, mat('#2f6db3', .4), extrude=.002)
    kx = BX + BW / 2 - .1
    box(kx, YB + .026, .92, .055, .014, .24, MESS(), .01); tube([(kx, YB + .02, 1.06), (kx, YB - .045, 1.06), (kx - .14, YB - .045, 1.06)], .014, MESS())
    scheibe(kx, YB + .014, .97, .02, mat('#d9402f', .4, emit=.3), .012)                                                                  # Riegel steht auf Rot
    # Lichtspalt unten
    box(BX, YB + .12, .0, BW - .03, .02, .07, mat('#ffe7a4', emit=5), 0)
    l = spot((BX, YB + .03, .045), (BX, YB - 1.2, -.12), 14, '#ffdf98', 150, .6, .2)
    # Fussmatte, daneben das Zeichen: seit Jahren besetzt
    box(BX, YB - .36, 0, .8, .44, .02, mat('#e8a0a8', 1, noise=.2, noise_scale=50), .01)
    # Zeitungsstapel links (mannshoch) und rechts
    z1, d1 = [0], [0]

    def st1():
        z1[0], d1[0] = zeitungen(44)
    place(st1, BX - .86, YB - .3, 0, 4); place(lambda: zeitungen(25), BX - 1.27, YB - .34, 0, -6); place(lambda: zeitungen(13, .34, .27), BX - .98, YB - .68, 0, 12)
    place(lambda: post(20), BX - 1.27, YB - .34, .8, 5)
    zz = [0]

    def st2():
        zz[0] = zeitungen(30)[0]
    place(st2, BX + .84, YB - .28, 0, -5)
    place(kaktus, BX + .84, YB - .28, zz[0], 12)
    place(lambda: post(34), BX + .82, YB - .66, 0, 0)
    for i in range(9):                                 # Briefe, die vom Stapel gerutscht sind
        box(BX + .8 + random.uniform(-.28, .4), YB - .9 + random.uniform(-.14, .16), .001 + i * .0015, .23, .13, .006, mat(random.choice(('#fff8ea', '#f6d08a', '#bfe0f0', '#f6b8c4')), .9), .002, random.uniform(0, 180))
    # Milchflaschen
    for i in range(7):
        x, y = BX + 1.22 + (i % 4) * .115, YB - .2 - (i // 4) * .13
        cyl(x, y, 0, .042, .15, mat('#fdf8ee', .25), bevel=.01, seg=20); cyl(x, y, .15, .038, .05, mat('#fdf8ee', .25), r2=.022, seg=20); cyl(x, y, .2, .025, .018, mat(BUNT[i % 3], .4), seg=16)
    # sechs Jahreskalender neben der Tuer, die aelteren vergilbt
    KC = ('#c9b48a', '#b9c0a0', '#d9a07a', '#8fb0c8', '#e27a9a', '#3f8fd1')
    for i in range(6):
        place(lambda: kalender(KC[i], i), BX + BW / 2 + .4 + (i % 3) * .34, YB - .002, 1.62 - (i // 3) * .46 + random.uniform(-.01, .01), 0, 1, (0, random.uniform(-3, 3)))
    # Wartestuhl mit Kissen und Badeente
    place(klappstuhl, BX - 1.8, YB - .52, 0, 28)
    place(lambda: (box(0, 0, 0, .34, .32, .06, mat('#3f6fd1', .95), .028)), BX - 1.8, YB - .52, .475, 28)
    place(lambda: (ball(0, 0, .05, .06, mat('#ffcf3a', .4), (1.25, 1, .85), sub=3), ball(-.045, 0, .115, .038, mat('#ffcf3a', .4), sub=3), ball(-.085, 0, .11, .014, mat('#f2803a', .4), (1.4, 1, .6), sub=2), ball(-.06, -.032, .125, .006, '#2b2f55', sub=1)), BX - 1.78, YB - .55, .535, 30)
    # Handtuecher am Haken, Spinnweben im Tuerrahmen
    for i, c in enumerate(('#e27a9a', '#f3b92e', '#3f8f88')):
        x = BX - 1.2 - i * .3
        ball(x, YB - .05, 1.72, .02, MESS(), sub=2)
        place(lambda: curtain(-.09, .09, 0, .55 + .08 * (i % 2), mat(c, 1, noise=.1), 2, .022), x, YB - .055, 1.72 - .55 - .08 * (i % 2)); box(x, YB - .055, 1.25, .2, .05, .04, '#fff3dc', .01)
    place(spinnwebe, BX - BW / 2 + .0, YB - .062, BH + .0, 0, .8)
    o = place(spinnwebe, BX + BW / 2, YB - .062, BH, 180, .5)
    # Dampf
    for x, z, r, k, q in ((BX - .25, .16, .42, .5, .5), (BX + .3, .2, .4, .45, .55), (BX, .42, .5, .22, .8), (BX + .42, 2.12, .4, .4, .6), (BX - .1, 2.25, .55, .4, .5), (BX - .5, 2.32, .4, .25, .6)):
        dampf(x, YB - .1 - .015 * r, z, r, k, q)
    # ---- Rest des Flurs
    pt = mat('#4a8bd0', .55)                            # rechte Wand: Zimmertuer
    def zt():
        for s in (-1, 1):
            box(s * .5, -.022, 0, .14, .07, 2.08, fr, .014)
        box(0, -.024, 2.04, 1.14, .08, .14, fr, .014); box(0, -.005, .01, .9, .05, 2.04, pt, .01)
        for z, q in ((.2, .66), (1.06, .8)):
            box(0, -.034, z, .6, .014, q, mat('#6aa5e0', .55), .012)
        ball(-.36, -.07, 1.02, .034, MESS(), sub=3)
    place(zt, XRO, .55, 0, -90)
    place(lambda: foto(.5, .62, '#ffd9a0', '#d98a4a', '#8a4b2d'), XRO, -.65, 1.4, -90); place(lambda: foto(.6, .45, '#8fd3f0', '#4f8a5a', '#fff3dc'), XRO, -1.5, 1.5, -90)
    for y, w, h, c in ((-1.2, .6, .48, '#f6b8c4'), (.2, .5, .62, '#ffd9a0'), (1.3, .62, .5, '#c9b8f0')):
        place(lambda: foto(w, h, c, '#3f8f88', '#e0a83a'), XL + .003, y, 1.3, 90)
    for i, x in enumerate((-3.75, -3.1, -2.45)):
        place(lambda: foto(.44, .54, ('#ffd9a0', '#8fd3f0', '#f6b8c4')[i], ('#d9573f', '#7cc65c', '#8a5fd0')[i], ('#8a4b2d', '#e0a83a', '#fff3dc')[i]), x, YB, 1.4 + (i % 2) * .1)
    # Schlafmatten und Koffer der Gaeste
    for i, (c, x) in enumerate((('#d9573f', XRO - .2), ('#4f8a5a', XRO - .2), ('#8a5fd0', XRO - .2))):
        o = cyl(x, -.72 + .3 * i, 0, .13, .62, mat(c, .95, noise=.08), bevel=.03); 
        for z in (.15, .44):
            cyl(x, -.72 + .3 * i, z, .134, .03, '#fff3dc')
    place(lambda: koffer(.62, .24, .44, '#c9803c', aufk=1), XRO - .34, 1.62, 0, -88); place(lambda: koffer(.54, .2, .4, '#3f8f88'), XRO - .33, 1.6, .24, -95)
    tube([(-1.5, 1.5, 2.38), (-1.5, 1.5, HO)], .012, MESS()); cyl(-1.5, 1.5, 2.18, .24, .2, mat('#ffd98a', .9, emit=.6), r2=.17, bevel=.004)


def anker_oben():
    return {'badtuer': (BX, YB - .55, 0), 'vorbad': (BX, 1.35, 0), 'links': (-1.6, .9, 0), 'rechts': (1.45, .8, 0), 'treppenkopf': (-2.55, 2.2, 0), 'mitte': (-.4, .2, 0), 'treppe': (TX, YB - .4, 0), 'riegel': (BX + BW / 2 - .1, YB, .97)}


# ================================================================ Ansichten
WANT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
for V in 'aodb':
    if WANT and WANT != V:
        continue
    reset(12)
    if V == 'b':
        flur_oben()
        light_room(sun=(50, 0, 30), power=2.1, ambient=.5, fill=36, y=-.2, h=2.6, warm='#fff0d8')
        point(-1.5, 1.5, 2.0, 6); point(TX, 0, -.9, 14, '#ffd9a0', .3)
        camera((1.3, -2.4, 1.5), (-.1, 2.6, 1.1), 26)
        render('e3b_haus', V, anker_oben(), exposure=0)
    else:
        flur_unten(**{'a': dict(), 'o': dict(tuer=102), 'd': dict(laden=0, fluegel=88, spalt=.022, draussen=False)}[V])
        licht_unten(V)
        camera((2.5, -3.9, 1.6), (-.7, 1.2, 1.1), 24)
        render('e3b_haus', V, anker_unten(), exposure=.32 if V == 'd' else 0)
