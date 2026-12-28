"""Folge 11: Zahnarztpraxis (Kap. 04 Blick durch die offene Tuer, Kap. 07 Ende). Ansicht a = Vormittag, Sonne durchs Fenster hinten links.
Nullpunkt = Mitte der Schwelle, Blick +y ins Zimmer. Raum x -2.2..2.3, y .1..4.4, H 2.6; Tuerloch praxis (0, .05). Behandlungsstuhl schaut zur Tuer (20 Grad nach links gedreht).
Wanduhr ohne Zeiger, die Zeiger malt die Engine (UHR = Mitte des Zifferblatts, Radius .17). Nasser Fliesenboden (Rauheit nach Noise), spiegelt.
Gruppen: v vordere Wand mit dem Loch, l links, r rechts, h hinten, stuhl, lampe, wagen (Instrumententisch), hocker, pflanze. Fahrten: sets/fahrten/e11_zahnarzt.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_haus import *

FN = 'Baloo2-ExtraBold.ttf'
WEISS, CHROM = '#fffaf0', '#c4ccd6'
_k = leihen(globals(), 'e11_klein', ['kacheln', 'waschbecken', 'spiegelschrank', 'becher', 'flasche', 'heizung', 'handtuchhalter'])
kacheln, waschbecken, spiegelschrank, becher, flasche, heizung, handtuchhalter = [_k[n] for n in ('kacheln', 'waschbecken', 'spiegelschrank', 'becher', 'flasche', 'heizung', 'handtuchhalter')]
_z = leihen(globals(), 'e3b_zahnarzt', ['smooth', 'ZAHN', 'zahn'])
zahn = _z['zahn']

X0, X1, YV, YH, H = -2.2, 2.3, .1, 4.4, 2.6
FE = (-1.95, -.7, 1.0, 2.12)                                          # Fenster hinten
SITZ = (.3, 2.45, .52)                                              # Oberkante Sitzpolster
ARZT = (-.62, 2.5, 0)
UHR = (-.2, 4.346, 2.14)
LAMPE = (.2, 2.12, 2.0)                                              # Mitte der Leuchtflaeche, frei ueber DUs Haaren (bis z 1,85)
DREH = -20


# ---------- Stoffe ----------
def _bsdf(name, farbe):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = rgb(farbe)
    return m, m.node_tree, b


def leder(farbe, falten=1.0):
    """Leder: feine Narbung (Voronoi), schwankender Glanz, duenner Lack."""
    m, nt, b = _bsdf('leder', farbe)
    tc, vo, no, bp, mr, mx = [nt.nodes.new('ShaderNode' + q) for q in ('TexCoord', 'TexVoronoi', 'TexNoise', 'Bump', 'MapRange', 'MixRGB')]
    L = nt.links.new
    vo.inputs['Scale'].default_value, no.inputs['Scale'].default_value, no.inputs['Detail'].default_value = 130, 7, 4
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = .22 * falten, .003
    mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = .22, .42
    mx.inputs['Color1'].default_value, mx.inputs['Color2'].default_value = rgb(dunkler(farbe, .86)), rgb(farbe)
    for n in (vo, no):
        L(tc.outputs['Object'], n.inputs['Vector'])
    L(vo.outputs['Distance'], bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal'])
    L(no.outputs[0], mr.inputs['Value']); L(mr.outputs[0], b.inputs['Roughness']); L(no.outputs[0], mx.inputs['Fac']); L(mx.outputs[0], b.inputs['Base Color'])
    b.inputs['Coat Weight'].default_value, b.inputs['Coat Roughness'].default_value = .22, .22
    return m


def nassfliese(farbe):
    """Bodenfliese: leicht wolkig, stellenweise nass (glatt und spiegelnd), dazwischen matter; kaum sichtbare Wellen."""
    m, nt, b = _bsdf('nass', farbe)
    tc, no, n2, mr, mx, bp = [nt.nodes.new('ShaderNode' + q) for q in ('TexCoord', 'TexNoise', 'TexNoise', 'MapRange', 'MixRGB', 'Bump')]
    L = nt.links.new
    no.inputs['Scale'].default_value, no.inputs['Detail'].default_value, n2.inputs['Scale'].default_value = 1.7, 3, 5
    mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value, mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = .44, .6, .035, .22
    mx.inputs['Color1'].default_value, mx.inputs['Color2'].default_value = rgb(dunkler(farbe, .88)), rgb(farbe)
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = .05, .01
    for n in (no, n2):
        L(tc.outputs['Object'], n.inputs['Vector'])
    L(no.outputs[0], mr.inputs['Value']); L(mr.outputs[0], b.inputs['Roughness'])
    q = nt.nodes.new('ShaderNodeMapRange'); q.inputs['From Min'].default_value, q.inputs['From Max'].default_value = .035, .22
    L(mr.outputs[0], q.inputs['Value']); L(q.outputs[0], mx.inputs['Fac']); L(mx.outputs[0], b.inputs['Base Color'])
    b.inputs['Specular IOR Level'].default_value, b.inputs['Coat Weight'].default_value, b.inputs['Coat Roughness'].default_value = .9, 1, .03
    b.inputs['Coat IOR'].default_value = 1.95
    L(n2.outputs[0], bp.inputs['Height']); L(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def stahl(rauh=.28):
    """Gebuerstetes Metall."""
    m, nt, b = _bsdf('stahl', '#c9d0d8')
    b.inputs['Metallic'].default_value = .9
    tc, mp, no, mr = [nt.nodes.new('ShaderNode' + q) for q in ('TexCoord', 'Mapping', 'TexNoise', 'MapRange')]
    mp.inputs['Scale'].default_value = (4, 90, 90)
    mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = rauh - .1, rauh + .14
    L = nt.links.new
    L(tc.outputs['Object'], mp.inputs['Vector']); L(mp.outputs['Vector'], no.inputs['Vector']); L(no.outputs[0], mr.inputs['Value']); L(mr.outputs[0], b.inputs['Roughness'])
    return m


def glas(farbe='#d6f0ee', a=.26):
    m, nt, b = _bsdf('glas', farbe)
    b.inputs['Alpha'].default_value, b.inputs['Roughness'].default_value = a, .05
    return m


# ---------- Formen ----------
def kurve(P, n=10):
    """Offener weicher Linienzug (Catmull-Rom)."""
    Q_ = [P[0]] + list(P) + [P[-1]]
    r = []
    for i in range(1, len(Q_) - 2):
        a, b, c, d = Q_[i - 1:i + 3]
        for j in range(n):
            t = j / n
            r.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in range(len(b))))
    return r + [tuple(P[-1])]


def polster(P, b, d, m, naehte=(), mulde=.014, rund=.07, x=0):
    """Weiches Lederpolster laengs der Mittellinie P (y, z), b breit, d dick. naehte: Stellen 0..1 mit eingezogener Quernaht."""
    K = kurve(P, 14)
    S = [0]
    for p, q in zip(K, K[1:]):
        S.append(S[-1] + math.hypot(q[0] - p[0], q[1] - p[1]))
    G_ = S[-1]
    n, w = max(24, int(G_ / .011)), 44

    def bei(s):
        i = 0
        while i < len(S) - 2 and S[i + 1] < s:
            i += 1
        t = (s - S[i]) / max(1e-6, S[i + 1] - S[i])
        return [K[i][k] + (K[i + 1][k] - K[i][k]) * t for k in (0, 1)]
    g = []
    me = bpy.data.meshes.new('po')
    bm = bmesh.new()
    for i in range(n + 1):
        s = G_ * i / n
        p, a, c = bei(s), bei(max(0, s - .012)), bei(min(G_, s + .012))
        ty, tz = c[0] - a[0], c[1] - a[1]
        l = math.hypot(ty, tz) or 1
        ny, nz = -tz / l, ty / l                                       # Normale nach oben/vorn
        e = min(s, G_ - s)
        k = math.sqrt(max(.0009, 1 - (1 - min(1, e / rund)) ** 2))
        f = 1 - sum(.24 * math.exp(-((s / G_ - q) * G_ / .011) ** 2) for q in naehte)
        ring = []
        for j in range(w):
            t = j / w * 6.2832
            co, si = math.cos(t), math.sin(t)
            u = math.copysign(abs(co) ** .42, co)
            v = math.copysign(abs(si) ** .62, si) * d / 2 * k * f
            if si > 0:
                v -= mulde * (1 - u * u) * k
            ring.append(bm.verts.new((x + u * b / 2 * (.86 + .14 * k), p[0] + ny * v, p[1] + nz * v)))
        g.append(ring)
    for r1, r2 in zip(g, g[1:]):
        for j in range(w):
            bm.faces.new((r1[j], r1[(j + 1) % w], r2[(j + 1) % w], r2[j])).smooth = True
    bm.faces.new(g[0][::-1]); bm.faces.new(g[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    return lk(bpy.data.objects.new('po', me), m)


# ---------- Behandlungsstuhl ----------
def stuhl():
    """Sitz im Ursprung (Oberkante z .52), schaut nach -y."""
    rot, lack, ch, du = leder('#d2523c'), mat('#f6efe0', .32), stahl(), mat('#4a5563', .55)
    # Fuss, Hubsaeule mit Faltenbalg, Schale
    cyl(0, .05, 0, .34, .03, du, bevel=.01).scale = (.86, 1.25, 1); cyl(0, .05, .028, .32, .03, lack, bevel=.014).scale = (.84, 1.25, 1)
    for i in range(6):
        cyl(0, .06, .055 + i * .045, .135 if i % 2 else .12, .046, du, bevel=.016, seg=32).scale = (1, 1.2, 1)
    box(0, .04, .33, .4, .5, .06, lack, .028, 0, 5)
    P_ = [(-.62, .2), (-.53, .33), (-.4, .435), (-.22, .468), (0, .464), (.15, .49), (.245, .62), (.315, .82), (.385, 1.03)]
    polster([(y + (.03 if z > .5 else 0) + .012, z - .055) for y, z in P_], .43, .05, lack, mulde=0, rund=.05)         # Schale hinter dem Leder
    polster(P_, .52, .105, rot, naehte=(.2, .335, .56, .7, .84))
    # Kopfstuetze auf zwei Stangen
    for s in (-1, 1):
        tube([(s * .07, .39, 1.0), (s * .07, .425, 1.16)], .009, ch)
    polster([(.395, 1.12), (.425, 1.2), (.44, 1.31)], .33, .1, rot, naehte=(.5,), rund=.06)
    # Armlehnen: Metallbuegel, Lederauflage
    for s in (-1, 1):
        tube(kurve([(s * .22, .16, .4), (s * .31, .17, .44), (s * .335, .16, .55), (s * .335, .12, .675), (s * .335, -.02, .69)], 6), .015, ch)
        polster([(.17, .715), (.0, .715), (-.2, .705)][::-1], .085, .05, rot, mulde=0, rund=.035, x=s * .335)
    # Fussplatte
    box(0, -.665, .135, .42, .17, .022, ch, .009, 0, 3).rotation_euler = (math.radians(-14), 0, 0)
    for i in range(5):
        box(0, -.72 + i * .027, .1505 + i * .0067, .36, .011, .006, du, .002)
    for s in (-1, 1):
        tube([(s * .15, -.6, .15), (s * .15, -.5, .29)], .011, ch)
    # Fusspedal mit Kabel
    cyl(-.52, -.32, 0, .085, .03, du, bevel=.012); cyl(-.52, -.32, .028, .055, .016, ch, bevel=.006)
    tube(kurve([(-.44, -.28, .012), (-.36, -.1, .01), (-.4, .05, .01), (-.24, .1, .012)], 6), .009, du)


def einheit():
    """Speibecken und Geraete rechts am Stuhl (Ursprung = Fuss der Saeule), daraus waechst der Lampenarm."""
    lack, ch, por, du = mat('#f6efe0', .32), stahl(), mat('#fffdf6', .12), mat('#4a5563', .5)
    box(0, .05, 0, .3, .36, .04, du, .014); box(0, .05, .035, .27, .33, .66, lack, .05, 0, 5)
    box(0, -.117, .16, .2, .012, .36, mat('#8fc9bb', .4), .02); cyl(.0, -.128, .43, .016, .01, mat('#f2b63c', .4), rot=(90, 0, 0))
    # Speischale
    cyl(-.02, -.07, .68, .06, .05, lack, bevel=.01); o = cyl(-.02, -.09, .72, .09, .07, por, r2=.155, bevel=.012, seg=48); cyl(-.02, -.09, .783, .137, .008, mat('#cfe3e2', .08), seg=40); cyl(-.02, -.09, .789, .022, .004, ch)
    tube(kurve([(.1, .02, .7), (.11, .0, .88), (.06, -.04, .91), (.03, -.07, .85)], 6), .009, ch)
    cyl(.085, .14, .7, .055, .012, ch); cyl(.085, .14, .712, .03, .085, mat('#8fd0dc', .25), r2=.038, bevel=.004); cyl(.085, .14, .79, .034, .003, mat('#e8f8fa', .05))
    tube(kurve([(-.03, .16, .7), (-.03, .16, .92), (.03, .15, .95), (.08, .145, .92)], 6), .008, ch)
    # Koecher mit Bohrer, Sauger, Luft: Schlaeuche haengen durch
    box(-.03, -.2, .56, .27, .07, .03, lack, .012); box(-.03, -.15, .565, .05, .1, .02, ch, .005)
    for i, c in enumerate(('#e8a03c', '#5f8fb0', '#5f9f7a')):
        x = -.12 + i * .09
        tube([(x, -.21, .5), (x, -.215, .66)], .011, ch); cyl(x, -.215, .635, .0135, .03, mat(c, .4)); tube([(x, -.215, .66), (x, -.24, .7)], .007, ch)
        tube(kurve([(x, -.21, .5), (x + .01, -.22, .34 - .03 * i), (x + .05, -.2, .25 - .03 * i), (x + .09, -.16, .32), (x * .5, -.115, .4)], 8), .0075, mat('#7d8a94', .5))


def lampenarm(fuss):
    """Schwenkarm vom Fuss (Welt) zur Lampe ueber dem Stuhl. Leuchtflaeche schaut schraeg nach unten zum Gesicht."""
    lack, ch, du = mat('#f6efe0', .32), stahl(), mat('#4a5563', .5)
    x, y = fuss
    L_ = Vector(LAMPE)
    a = Vector((x, y, 1.9))
    tube([(x, y, .66), (x, y, 1.0)], .03, lack); tube([(x, y, 1.0), tuple(a)], .019, ch); cyl(x, y, .99, .036, .03, du, bevel=.008)
    kn = Vector((x - .06, y - .06, 1.92)); el = Vector((x - .28, y - .28, 2.42)); ha = L_ + Vector((.05, .08, .25))
    for p, r in ((kn, .036), (el, .034)):
        o = cyl(p.x, p.y, p.z - .04, r, .08, lack, rot=(90, 0, -45), bevel=.01); o.location = p; cyl(p.x, p.y, p.z - .046, r * .5, .092, ch, rot=(90, 0, -45)).location = p
    tube([tuple(a), tuple(kn)], .02, ch)
    d = (el - kn).normalized(); q = Vector((-d.y, d.x, 0)).normalized() * .016
    for s in (-1, 1):
        tube([tuple(kn + q * s), tuple(el + q * s)], .009, lack)
    F0, F1 = kn + d * .07, kn + d * .3                                # Zugfeder
    tube([tuple(F0 + (F1 - F0) * i / 120 + Vector((math.cos(i * .62), math.sin(i * .62), 0)) * .008) for i in range(121)], .0022, ch)
    tube([tuple(el), tuple(ha)], .014, lack); ball(*ha, .026, du, sub=3)
    tube(kurve([tuple(kn + Vector((0, .03, -.03))), tuple(kn.lerp(el, .5) + Vector((.05, .05, -.05))), tuple(el + Vector((.03, .03, .03))), tuple(el.lerp(ha, .5) + Vector((0, .01, -.05))), tuple(ha)], 8), .0055, du)
    z = (Vector((SITZ[0], SITZ[1], 1.0)) - L_).normalized()

    def kopf():                                                        # Leuchtflaeche im Ursprung, strahlt nach -z
        for i, (r0, r1, z0, h) in enumerate(((.168, .16, 0, .03), (.16, .12, .03, .035), (.12, .055, .065, .022))):
            cyl(0, 0, z0, r0, h, lack, r2=r1, seg=56)
        cyl(0, 0, .086, .055, .02, du, r2=.045, bevel=.004); cyl(0, 0, -.006, .172, .016, ch, bevel=.006, seg=56)
        cyl(0, 0, -.008, .15, .006, mat('#fff2cf', .3, emit=1.5), seg=48)
        for k in range(7):
            u, v = (0, 0) if k == 0 else (math.cos(k * 1.0472) * .088, math.sin(k * 1.0472) * .088)
            cyl(u, v, -.012, .034, .008, mat('#ffffff', .2, emit=3.2), seg=24); cyl(u, v, -.0105, .039, .006, ch, seg=24)
        for s in (-1, 1):
            tube(kurve([(s * .165, -.045, .015), (s * .23, -.045, .005), (s * .235, .045, .005), (s * .165, .045, .015)], 6), .0095, ch)
        tube([(0, 0, .1), (0, .0, .15)], .014, ch)
    N = bau(kopf)
    T = Matrix.Translation(L_) @ (-z).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    for o in N:
        o.matrix_basis = T @ o.matrix_basis
    p = T @ Vector((0, 0, .15))
    tube([tuple(p), tuple(ha)], .012, ch)


def wagen():
    """Instrumententisch auf Rollen, Platte z .84."""
    ch, st = stahl(), stahl(.22)
    for sx in (-1, 1):
        for sy in (-1, 1):
            tube([(sx * .23, sy * .16, .07), (sx * .23, sy * .16, .84)], .011, ch); walze(sx * .23, sy * .16, .035, .035, .022, mat('#4a5563', .6), 'x', .006); box(sx * .23, sy * .16, .05, .03, .03, .035, ch, .004)
    for z in (.3, .83):
        box(0, 0, z, .52, .38, .012, st, .004)
        for s in (-1, 1):
            box(0, s * .187, z, .52, .008, .035, st, .003); box(s * .257, 0, z, .008, .38, .035, st, .003)
    box(-.03, .0, .843, .42, .29, .006, mat('#9fd3c6', 1, noise=.08, noise_scale=40), .002, 2)
    for i, (l, k) in enumerate(((.17, 0), (.18, 1), (.17, 2), (.19, 1))):  # Besteck auf dem Tuch
        x = -.18 + i * .055
        tube([(x, -.1, .856), (x + .004, -.1 + l, .856)], .0042, st); tube([(x, -.07, .856), (x + .001, -.03, .856)], .0062, mat(('#d9624a', '#5f8fb0', '#f2b63c', '#5f9f7a')[i], .5))
        if k == 0:
            cyl(x + .006, .085, .853, .014, .005, ch)
        else:
            tube([(x + .004, l - .1, .856), (x + .012, l - .085, .856), (x + (.004 if k == 1 else .02), l - .07, .86)], .0028, st)
    r = random.Random(4)
    cyl(.13, .07, .85, .045, .045, mat('#fffaf0', .2), r2=.052, bevel=.005)
    for i in range(8):
        a = i * 2.4; walze(.13 + math.cos(a) * .022, .07 + math.sin(a) * .022, .9 + .006 * (i % 3), .009, .032, mat('#fffdf8', 1, noise=.08, noise_scale=80), 'xy'[i % 2], .003)
    bau(lambda: becher('#8fd0dc', ('#d9624a', '#f2b63c', '#5f9f7a')), .14, -.08, .85)
    box(-.09, .02, .315, .24, .2, .1, mat('#8fc9bb', .55), .012, 4); box(-.09, .02, .415, .13, .05, .012, mat('#fffaf0', 1), .005, 8); ball(-.08, .02, .43, .04, mat('#fffaf0', 1), (1, .5, .6), lumpy=.25, sub=3)
    box(.15, .0, .315, .1, .2, .14, mat('#f2c46a', .6), .01, -5)


def hocker():
    ch = stahl()
    for i in range(5):
        a = i * 1.2566 + .3
        tube([(0, 0, .11), (math.cos(a) * .22, math.sin(a) * .22, .065)], .014, ch); ball(math.cos(a) * .225, math.sin(a) * .225, .032, .032, mat('#4a5563', .6), (1, .7, 1), sub=3)
    cyl(0, 0, .09, .03, .2, mat('#4a5563', .5), bevel=.004); cyl(0, 0, .28, .018, .22, ch)
    cyl(0, 0, .5, .185, .075, leder('#cf8a2e'), bevel=.03, seg=56); cyl(0, 0, .488, .165, .016, ch)


# ---------- Schraenke ----------
def griff(x, y, z, b=.1):
    ch = mat(CHROM, .4, .8)
    tube([(x - b / 2, y, z), (x - b / 2, y - .022, z), (x + b / 2, y - .022, z), (x + b / 2, y, z)], .005, ch)


def theke(b):
    """Unterschrank mit Schubladen an der Wand y 0, Platte z .9."""
    k, f = mat('#5f9f94', .5, noise=.05), mat('#75b3a6', .5, noise=.05)
    box(0, -.23, .08, b, .44, .78, k, .01); box(0, -.21, 0, b - .06, .38, .09, mat('#4a5563', .7), 0)
    box(0, -.245, .86, b + .04, .5, .04, mat(EICHE, .45, wood=True), .012); box(0, -.012, .9, b + .04, .024, .1, mat(EICHE, .45, wood=True), .006)
    n = 3; w = b / n
    for i in range(n):
        x = -b / 2 + (i + .5) * w
        for z, h in (((.1, .22), (.34, .22), (.58, .24)) if i == 1 else ((.1, .46), (.58, .24))):
            box(x, -.456, z, w - .02, .018, h, f, .008); griff(x, -.465, z + h - .05)


def glasdose(r, h, inhalt, seed=1):
    """Glas mit Deckel; inhalt: watte | spatel | buersten | bunt."""
    q = random.Random(seed)
    if inhalt == 'watte':
        for i in range(12):
            a = i * 2.4; ball(math.cos(a) * r * .5, math.sin(a) * r * .5, .03 + h * .72 * i / 12, r * .4, mat('#fffdf8', 1), lumpy=.25, sub=2)
    elif inhalt == 'spatel':
        for i in range(9):
            a = i * 2.4; o = box(math.cos(a) * r * .45, math.sin(a) * r * .45, .01, .016, .003, h * 1.12, mat('#e6bf86', .8, wood=True), .001, i * 40); o.rotation_euler = (q.uniform(-.1, .1), q.uniform(-.12, .12), i)
    elif inhalt == 'buersten':
        for i, c in enumerate(('#d9624a', '#f2b63c', '#5f8fb0', '#5f9f7a', '#8a6f9a')):
            a = i * 1.2566; x, y = math.cos(a) * r * .6, math.sin(a) * r * .6
            tube([(x * .3, y * .3, .01), (x, y, h * 1.25)], .005, mat(c, .4)); box(x * 1.02, y * 1.02 - .008, h * 1.1, .011, .014, .03, mat('#fffdf8', .9), .002, 0)
    else:
        cs = ('#d9624a', '#f2b63c', '#5f8fb0', '#5f9f7a', '#e2869a')
        for i in range(26):
            a = i * 2.4; ball(math.cos(a) * r * (.62 if i % 3 else .2), math.sin(a) * r * (.62 if i % 3 else .2), .022 + h * .7 * i / 26, r * .27, mat(cs[q.randrange(5)], .35), sub=2)
    o = cyl(0, 0, .002, r, h, glas(), bevel=.006, seg=32); o.visible_shadow = False
    cyl(0, 0, 0, r * 1.01, .008, mat('#bfe0dc', .1), seg=32)
    if inhalt not in ('spatel', 'buersten'):
        cyl(0, 0, h, r * 1.04, .016, mat(CHROM, .35, .8), bevel=.005, seg=32); ball(0, 0, h + .024, .011, mat(CHROM, .35, .8), sub=2)
    s = box(-r * .55, -r * .86, h * .16, r * .16, .002, h * .66, mat('#ffffff', .3, emit=.5), 0); s.visible_shadow = False


def glasschrank():
    """Hoher Schrank, oben Glastueren mit Glaesern, unten zwei Tueren. Rueckseite y 0, b .84, h 2.0."""
    k, f, i_ = mat('#fbf1dc', .5), mat('#75b3a6', .5, noise=.05), mat('#b8ddd0', .8)
    b, t = .84, .36
    box(0, -t / 2, 0, b - .05, t - .05, .08, mat('#4a5563', .7), 0); box(0, -t / 2, .08, b, t, .74, k, .01)
    for s in (-1, 1):
        box(s * b / 4, -t - .008, .11, b / 2 - .025, .018, .67, f, .01); box(s * b / 4, -t - .019, .17, b / 2 - .13, .008, .55, mat('#86c2b4', .5), .008); griff(s * .06, -t - .017, .7, .012); tube([(s * .045, -t - .04, .5), (s * .045, -t - .04, .64)], .006, mat(CHROM, .4, .8))
    box(0, -.012, .82, b, .024, 1.14, i_, 0)
    for s in (-1, 1):
        box(s * (b / 2 - .015), -t / 2, .82, .03, t, 1.14, k, .006)
    for z in (.82, 1.2, 1.56, 1.94):
        box(0, -t / 2 + (.0 if z in (.82, 1.94) else .015), z, b - .02, t - (.0 if z in (.82, 1.94) else .05), .024, k, .005)
    box(0, -t / 2 - .01, 1.96, b + .06, t + .05, .045, k, .014)
    for s in (-1, 1):                                                 # Rahmen der Glastueren, Lichtstreifen statt Scheibe
        for d in (-.18, .18):
            box(s * .205 + d, -t - .008, .85, .036, .02, 1.09, k, .006)
        for z in (.85, 1.9):
            box(s * .205, -t - .0085, z, .39, .02, .036, k, .006)
        ball(s * .04, -t - .03, 1.36, .012, mat(CHROM, .35, .8), sub=2)
    I = ((('watte', .055, .17), ('bunt', .05, .15), ('spatel', .045, .15), ('watte', .045, .2)), (('buersten', .05, .13), ('bunt', .06, .17), ('watte', .05, .15), ('bunt', .042, .2)), (('spatel', .05, .14), ('watte', .06, .18), ('buersten', .045, .13), ('bunt', .055, .16)))
    for j, (z, R_) in enumerate(zip((.846, 1.226, 1.586), I)):
        for i, (n, r, h) in enumerate(R_):
            bau(lambda: glasdose(r, h, n, i + j * 5), -.29 + i * .195, -.18 + .02 * (i % 2), z, i * 25)


# ---------- An der Wand ----------
def plakat():
    """Grosses Plakat: lachender Zahn mit Zahnbuerste, Mitte unten im Ursprung, .66 x .92."""
    b, h = .66, .92
    box(0, -.01, 0, b, .02, h, mat(EICHE, .5, wood=True), .006); box(0, -.022, .025, b - .05, .005, h - .05, mat('#3f8fae', .85), 0); box(0, -.0255, .19, b - .09, .003, h - .26, mat('#5fb0c6', .85), 0)
    r = random.Random(2)
    for i in range(13):
        ball(r.uniform(-.25, .25), -.028, r.uniform(.24, .84), r.uniform(.008, .024), mat('#d8f2f4', .5), (1, .1, 1), sub=2)
    prism([(math.cos(a) * .215, .5 + math.sin(a) * .215) for a in [i / 40 * 6.283 for i in range(40)]], .003, mat('#8fd0dc', .85), (0, -.028, 0))
    zahn(-.02, -.034, .31, .4, .01, mat('#fffaf0', .45))
    for s in (-1, 1):
        ball(-.02 + s * .06, -.042, .575, .017, '#2f3550', (1, .25, 1.35), sub=3); ball(-.02 + s * .06 + .005, -.047, .583, .005, '#ffffff', (1, .3, 1), sub=2); ball(-.02 + s * .115, -.041, .53, .021, '#f2a08c', (1.2, .1, .75), sub=2)
    prism([(-.05, 0)] + [(-.05 + .1 * i / 12, -.045 * math.sin(i / 12 * 3.1416)) for i in range(13)] + [(.05, 0)], .003, mat('#b8433a', .8), (-.02, -.041, .545))
    def bu():
        box(0, 0, 0, .022, .008, .34, mat('#e8743a', .5), .004); box(0, -.001, .34, .028, .01, .1, mat('#f08e58', .5), .004)
        for i in range(5):
            box(-.026, -.001, .35 + i * .0175, .032, .009, .013, mat(('#fffaf0', '#8fc4e0')[i % 2], .9), .002)
    for o in bau(bu):
        o.matrix_basis = Matrix.Translation((.2, -.045, .3)) @ Matrix.Rotation(math.radians(9), 4, 'Y') @ o.matrix_basis
    text('ZÄHNE PUTZEN', 0, -.027, .112, .088, '#fff3c4', extrude=.0015, font=FN)


def wanduhr():
    """Zifferblatt ohne Zeiger, Rueckseite y 0, Mitte im Ursprung, aussen r .2."""
    ch = mat('#d2523c', .35)
    cyl(0, -.022, -.022, .2, .045, ch, rot=(90, 0, 0), bevel=.014, seg=64); cyl(0, -.046, -.004, .172, .008, mat('#fff8e6', .55), rot=(90, 0, 0), seg=64)
    for i in range(60):
        a = i * math.pi / 30
        g = i % 5 == 0
        L = (.03 if i % 15 == 0 else .022) if g else .009
        o = box(0, 0, 0, .009 if g else .003, .003, L, mat('#2f3550', .6), 0); o.location = (math.sin(a) * (.158 - L / 2), -.052, math.cos(a) * (.158 - L / 2)); o.rotation_euler = (0, a, 0)


def leuchtkasten():
    """Roentgenbild mit Zahnreihen auf dem Leuchtkasten."""
    box(0, -.03, 0, .74, .06, .42, mat('#f6efe0', .4), .014); box(0, -.061, .035, .67, .004, .35, mat('#cfe8f2', .5, emit=.75), 0); box(0, -.064, .06, .6, .003, .3, mat('#2c4660', .5, emit=.35), 0)
    for o_, z0, s in ((0, .222, 1), (1, .2, -1)):
        for i in range(12):
            u = (i - 5.5) / 5.5; x = u * .255; z = z0 + s * .0 + .045 * u * u
            m = mat('#cfe6f0', .5, emit=.62)
            prism([(a * .042, b * .085 * s) for a, b in _z['ZAHN']][::s], .003, m, (x, -.067, z + (.0 if s > 0 else 0)))
    box(.3, -.062, .385, .05, .006, .014, mat('#5f9f7a', .4, emit=.5), .003)


def kindbild(art):
    w, h = .3, .23
    box(0, -.003, 0, w, .005, h, mat(('#fff6e2', '#eaf4f0', '#fff0dc')[art % 3], .95), 0)
    if art == 0:
        zahn(-.04, -.007, .05, .13, .002, mat('#cfe6f0', .9)); ball(.085, -.007, .17, .028, mat('#f2b63c', .9), (1, .06, 1), sub=2)
        tube([(-.12 + i * .012, -.007, .035 + .006 * math.sin(i)) for i in range(20)], .003, mat('#5f9f7a', .9))
    elif art == 1:
        for i, c in enumerate(('#d9624a', '#f2b63c', '#5f9f7a', '#5f8fb0')):
            tube([(math.cos(a) * (.11 - i * .016), -.007, .05 + math.sin(a) * (.11 - i * .016)) for a in [k / 16 * 3.1416 for k in range(17)]], .0065, mat(c, .9))
    else:
        ball(-.02, -.007, .11, .055, mat('#7fb7c9', .9), (1.5, .04, .8), sub=3); prism([(0, -.03), (.05, .03), (.05, -.045)], .002, mat('#7fb7c9', .9), (.05, -.007, .11)); ball(-.065, -.01, .12, .006, '#2f3550', (1, .3, 1), sub=1)
    for s in (-1, 1):
        cyl(s * w * .44, -.008, h * .9, .007, .006, mat(('#d9624a', '#5f8fb0', '#f2b63c')[art % 3], .4), rot=(90, 0, 0), seg=12)


# ================================================================ Raum
def rueck(c):
    return dict(cam=((-.3, -.75, 1.52), (.0, 2.6, 1.14), 24), weg=('v',), exp=.18,
                ank={'tuer': (0, .05, 0), 'du': (SITZ[0], SITZ[1], 0), 'sitz': SITZ, 'arzt': ARZT, 'uhr': UHR, 'lampe': LAMPE, 'wagen': (-1.32, 2.3, .85), 'fenster': (c, YH, 1.56)})


def praxis(v):
    T = ('#96d0c1', '#a6d9cb', '#86c4b6', '#c0e5d9')
    wm = mat('#f4d391', .92, noise=.05, noise_scale=1.5)
    KH = 1.2                                                           # Kachelhoehe
    with grp('h'):
        wand(X0 - .1, X1 + .1, YH, H, wm, [FE], t=.24)
        kacheln('x', X0, X1, YH, -1, .9, .15, T, seed=2, leiste='#fff3dc')
        for a, b in ((X0, FE[0] - .09), (FE[1] + .09, X1)):
            kacheln('x', a, b, YH, -1, KH - .9, .15, T, z0=.9, seed=5)
        stuck('x', X0, X1, YH, -1, H)
        fenster(*FE, YH, tief=.22)
        if v == 'r':                                                    # Folge 15: Regentag, gegenueber nur eine nasse graue Hauswand
            for a, b, c, d, f, y in ((-6, 4, -.5, 5, '#a3adbd', 2.6), (-3.4, -1.9, 0, 3.1, '#8b8494', 2.2), (-1.75, .4, 0, 2.6, '#8f9aa0', 2.25)):
                m_ = mat(f, 1, emit=.75); box((a + b) / 2, YH + y, c, b - a, .02, d - c, m_, 0)
        else:
            [setattr(o, 'visible_glossy', True) for o in aussicht(FE[0] - 2.4, FE[1] + 2.0, YH + 1.2, .3, 4.2, 't')]
        for a, b, s in ((FE[0] - .17, FE[0] + .1, 1), (FE[1] - .1, FE[1] + .17, 2)):
            vorhang(a, b, FE[2] - .12, FE[3] + .16, mat('#e8a07a', 1, noise=.08, noise_scale=30), 3, .024, YH - .09); box((a + b) / 2, YH - .092, FE[2] + .36, abs(b - a) * .92, .075, .035, mat('#fff3dc', .9), .012)
        tube([(FE[0] - .26, YH - .09, FE[3] + .17), (FE[1] + .26, YH - .09, FE[3] + .17)], .013, mat(GOLD, .4, .75))
        for x in (FE[0] - .27, FE[1] + .27):
            ball(x, YH - .09, FE[3] + .17, .026, mat(GOLD, .4, .75), sub=3)
        bau(heizung, (FE[0] + FE[1]) / 2, YH - .02, 0)
        for x, q, c, s in ((-1.7, .34, '#d9795c', 3), (-.92, .26, '#5f8fb0', 8)):
            bau(lambda: zimmerpflanze(.55, c, '#5a9f68', s, 0 if s == 3 else 1), x, YH - .12, FE[2], 20, q * 1.55)
        bau(lambda: theke(1.62), .55, YH - .015, 0)
        bau(wanduhr, UHR[0], YH, UHR[2]); bau(plakat, 1.06, YH, 1.32)
        # auf der Theke: Dosen, Sterilisator, Handschuhe, Zahnmodell
        for i, (n, r, h) in enumerate((('watte', .055, .15), ('spatel', .045, .14), ('buersten', .05, .13))):
            bau(lambda: glasdose(r, h, n, i + 30), -.14 + i * .135, YH - .2 + .03 * (i % 2), .9)
        box(.45, YH - .22, .9, .38, .3, .25, mat('#f6efe0', .35), .03, 0, 5); box(.41, YH - .372, .94, .24, .012, .17, mat('#4a5563', .3), .02); box(.41, YH - .379, .96, .19, .006, .13, mat('#7fa3ad', .08, .4), .012); cyl(.585, YH - .372, 1.08, .018, .014, mat('#d2523c', .4), rot=(90, 0, 0)); box(.585, YH - .374, .98, .04, .006, .05, mat('#8fd0a8', .4, emit=.4), .004)
        def modell():                                                  # Gebiss zum Zeigen
            box(0, 0, 0, .2, .15, .025, mat(EICHE, .5, wood=True), .006)
            for z, s in ((.05, 1), (.125, -1)):
                tube([(math.cos(a) * .07, .035 - math.sin(a) * .085, z + (.0 if s > 0 else .012)) for a in [k / 14 * 3.1416 for k in range(15)]], .02, mat('#e07a78', .35))
                for k in range(11):
                    a = (k + .5) / 11 * 3.1416; box(math.cos(a) * .072, .035 - math.sin(a) * .087, z + (.012 if s > 0 else -.02), .017, .014, .03, mat('#fffaf0', .2), .005, -math.degrees(a) + 90)
        bau(modell, .86, YH - .24, .9, -12)
        box(1.17, YH - .2, .9, .2, .11, .1, mat('#8fc4e0', .7), .008, 6); ball(1.17, YH - .2, 1.005, .035, mat('#e6f2f6', .7), (1.2, .6, .7), lumpy=.35, sub=3)
        bau(glasschrank, 1.86, YH - .015, 0)
        box(1.72, YH - .2, 2.0, .32, .24, .17, mat('#d9624a', .8), .012, 4); box(1.72, YH - .322, 2.05, .12, .004, .06, mat('#fff3dc', .9), 0, 4); bau(lambda: zahn(0, 0, 0, .27, .13, mat('#fffaf0', .22), .03), 2.06, YH - .19, 2.005, -14)
    with grp('l'):
        kiste(X0 - .05, (YV + YH) / 2, 0, .1, YH - YV + .3, H, wm, 0)
        kacheln('y', YV, YH, X0, 1, KH, .15, T, seed=3); stuck('y', YV, YH, X0, 1, H)
        bau(waschbecken, X0, 3.3, 0, 90); bau(lambda: spiegelschrank(.52, .66), X0, 3.3, 1.28, 90)
        bau(lambda: handtuchhalter(0, 0, 0, .3, ('#f2b63c',)), X0, 2.66, 1.24, 90)
        cyl(X0 + .1, 3.68, 1.02, .03, .13, mat('#8fd0a8', .3), bevel=.006); box(X0 + .05, 3.68, 1.0, .12, .14, .018, mat(WEISS, .3), .005); tube([(X0 + .1, 3.68, 1.15), (X0 + .1, 3.68, 1.185), (X0 + .145, 3.68, 1.18)], .006, mat(CHROM, .4, .8))
        for i, (y, z) in enumerate(((2.05, 1.62), (1.62, 1.5), (1.72, 1.84))):
            bau(lambda: kindbild(i), X0, y, z, 90, 1.15, (0, (-3, 2, 4)[i]))
        for i, c in enumerate(('#d9624a', '#5f8fb0')):                # Wartestuehlchen
            def st():
                for sx in (-1, 1):
                    for sy in (-1, 1):
                        tube([(sx * .15, sy * .14, 0), (sx * .14, sy * .13, .36)], .012, mat(EICHE, .5, wood=True))
                    tube([(sx * .14, .13, .36), (sx * .13, .17, .68)], .012, mat(EICHE, .5, wood=True))
                box(0, 0, .35, .34, .32, .035, mat(c, .6), .014); box(0, .165, .52, .32, .025, .17, mat(c, .6), .01)
            bau(st, X0 + .28, 1.45 + i * .48, 0, 90 + (4, -6)[i])
    with grp('r'):
        kiste(X1 + .05, (YV + YH) / 2, 0, .1, YH - YV + .3, H, wm, 0)
        kacheln('y', YV, YH, X1, -1, KH, .15, T, seed=4); stuck('y', YV, YH, X1, -1, H)
        bau(leuchtkasten, X1, 3.05, 1.42, -90); bau(lambda: bild(0, 0, 0, .34, .27, 2), X1, 2.25, 1.6, -90); bau(lambda: bild(0, 0, 0, .26, .32, 1), X1, 1.75, 1.55, -90)
        bau(lambda: hakenleiste(.5, (-.14, .14), False), X1, 1.05, 1.62, -90)
    with grp('v'):
        lochwand('x', X0 - .1, X1 + .1, YV, 1, H, wm, [(0, 1.0)])
        kacheln('x', X0, X1, YV, 1, KH, .15, T, loecher=[(0, 1.0)], seed=6); stuck('x', X0, X1, YV, 1, H)
        loch('praxis', 0, .05, 0, '#4fa06a', '#68b680')
    licht_durch([box((X0 + X1) / 2, (YV + YH) / 2, H, X1 - X0 + .2, YH - YV + .2, .06, mat('#fff3dc', .9), 0)])
    # Boden: nasse Fliesen
    box((X0 + X1) / 2, (YV + YH) / 2 - .05, -.1, X1 - X0 + .1, YH - YV + .2, .1, mat('#8fa3a0', .85), 0)
    s, F_ = .3, [[], []]
    nx, ny = round((X1 - X0) / s), round((YH - YV) / s)
    sx, sy = (X1 - X0) / nx, (YH - YV) / ny
    for i in range(nx):
        for j in range(ny):
            a, b, g = X0 + i * sx, YV + j * sy, .0035
            F_[(i + j) % 2].append([(a + g, b + g, .002), (a + sx - g, b + g, .002), (a + sx - g, b + sy - g, .002), (a + g, b + sy - g, .002)])
    for q, c in zip(F_, ('#f1ead8', '#a9cfcb')):
        flaeche(q, nassfliese(c))
    box(0, .05, 0, 1.0, .11, .012, mat(HOLZ, .5, wood=True), .003)
    # Moebel
    with grp('stuhl'):
        bau(stuhl, SITZ[0], SITZ[1], 0, DREH)
    fuss = (SITZ[0] + .66, SITZ[1] + .02)
    with grp('einheit' if v == 'r' else 'stuhl'):
        bau(einheit, fuss[0], fuss[1], 0, DREH)
    with grp('lampe'):
        lampenarm((fuss[0] + .03, fuss[1] + .1))
    with grp('wagen'):
        bau(wagen, -1.32, 2.3, 0, 12)
    with grp('hocker'):
        bau(hocker, -1.12, 3.3, 0)
    with grp('pflanze'):
        bau(lambda: zimmerpflanze(1.0, '#d9795c', '#4f9a72', 5, 1), 1.96, 3.1, 0, 0, 1.15)
    # Licht: Sonne von hinten links durchs Fenster, Himmel, Decke, Lampe
    regen = v == 'r'
    if regen:
        bl._world('#dfe6f2', '#dfe6f2', .74)
    else:
        bl._world('#f6f1e8', '#f6f1e8', .78); bl._sun((52, 0, -160), 10.0, '#ffe0a8', .8)
    dach(X0 - .3, X1 + .3, YV - .3, YH + .26, H + .004)
    c = (FE[0] + FE[1]) / 2
    flaechenlicht(c, YH - .16, 1.6, 1.1, 1.0, 30, '#e6f2ff', (.2, 2.0, .6)).visible_glossy = False; flaechenlicht(.1, 1.7, H - .1, 2.4, 2.2, 74 if regen else 30, '#fff0d8', (.1, 1.7, 0)).visible_glossy = False
    spot(LAMPE[0], LAMPE[1], LAMPE[2] - .03, (SITZ[0], SITZ[1], .95), 26, '#fff0cc', 75, .7, .1)
    if regen:
        return rueck(c)
    az, st = math.radians(-160), math.radians(52)
    lichtbahn([((x, YH - .02, FE[2] + .06), (x, YH - .02, FE[3] - .08)) for x in (FE[0] + .2, c - .16, c + .16, FE[1] - .2)], (-math.sin(az) * math.sin(st), math.cos(az) * math.sin(st), -math.cos(st)), 2.6, '#ffe6b8', .045)
    return rueck(c)


for v in ('a', 'r'):
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    G.clear(); LOCH.clear()
    reset(11); fein()
    bpy.context.scene.cycles.max_bounces = 6
    r_ = praxis(v)
    for o in gruppen(*r_['weg']):
        o.visible_camera = False
    camera(*r_['cam'])
    render('e11_zahnarzt', v, r_['ank'], exposure=r_['exp'])
