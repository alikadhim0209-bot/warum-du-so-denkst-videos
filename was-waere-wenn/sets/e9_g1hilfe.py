"""Folge 9, Kulissen Gruppe 1: gemeinsame Helfer (Festwiese, Garten, Bushaltestelle, Wohnzimmer). Keine eigene Kulisse.

Q(set, id, stuetzen..., puppen=[...], vorher=f) legt eine Fahrt an; f() laeuft davor (Tuer auf, Haeuschen weg).
Mit E9_PROBE=<ordner> rechnet es statt der Fahrt nur Anfang, Mitte, Ende klein nach <ordner>/<set>_<id>_<0..2>.png und stellt Testpuppen auf die Standorte
(E9_LEER=1: ohne Puppen, E9_EINS=1: nur das Mittelbild, E9_PROBE_PX: Breite, sonst 672)."""
from e7_g1hilfe import *
import bl
from e7_g1hilfe import _puppe
from mathutils import noise as mn
import numpy as np

DU, JULE, WIEBKE, PAPA, BRANDT, BECKER = [(h, c) for h, c in ((1.48, '#e8904a'), (1.56, '#8a6fd0'), (1.87, '#8fd6b4'), (1.82, '#c94a3a'), (1.86, '#4f6fa8'), (1.6, '#e2557a'))]


def P(wer, x, y, z=0, art='steh'):
    return (x, y, z, wer[0], wer[1], art)


def ente_puppe(x, y, z=0):
    return (x, y, z, .34, 'ente', 'ente')


def _stell(p):
    if p[5] == 'ente':
        x, y, z = p[:3]
        ball(x, y, z + .14, .13, '#fffaf0', (1, 1.2, .95), sub=3); ball(x, y - .1, z + .27, .075, '#fffaf0', sub=3); ball(x, y - .18, z + .26, .035, '#ffb02e', (1, 1.4, .5), sub=2)
    else:
        _puppe(p)


def Q(satz, id, *S, puppen=(), vorher=None, **k):
    """S: ((pos), (ziel), linse) je Stuetze."""
    want = sys.argv[sys.argv.index('--fahrt') + 1]
    if want != 'alle' and id not in want.split(','):
        return
    if vorher:
        vorher()
    final, probe = '--final' in sys.argv, os.environ.get('E9_PROBE')
    if not probe:
        return bl.fahrt(satz, id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if final else 0, 'samples': 6 if final else 3, **k})
    s = bpy.context.scene
    L = neu(lambda: [_stell(p) for p in puppen]) if puppen and not os.environ.get('E9_LEER') else []
    b = int(os.environ.get('E9_PROBE_PX', 672))
    s.render.resolution_x, s.render.resolution_y = b, b * 9 // 16
    s.cycles.samples, s.render.use_persistent_data = 4, True
    s.render.image_settings.file_format = 'PNG'
    n = len(S)
    for i, u in enumerate((0, .5, 1) if n > 1 and not os.environ.get('E9_EINS') else (.5 if n > 1 else 0,)):
        a = u * (n - 1)
        j = min(int(a), max(0, n - 2))
        a -= j
        A, B = S[j], S[min(j + 1, n - 1)]
        c = camera([p + (q - p) * a for p, q in zip(A[0], B[0])], [p + (q - p) * a for p, q in zip(A[1], B[1])], A[2] + (B[2] - A[2]) * a)
        s.render.filepath = os.path.join(probe, '%s_%s_%d.png' % (satz, id, 1 if os.environ.get('E9_EINS') else i))
        bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(c)
    for o in L:
        bpy.data.objects.remove(o)
    print('PROBE %s_%s' % (satz, id), flush=True)


def ran(pos, ziel, m):
    """Punkt m Meter naeher am Ziel (fuer 'heran')."""
    a, b = Vector(pos), Vector(ziel)
    return tuple(round(v, 3) for v in a + (b - a).normalized() * m)


def quer(pos, ziel, m):
    """Punkt m Meter nach rechts (Bild), minus = links."""
    a, b = Vector(pos), Vector(ziel)
    d = b - a
    r = Vector((d.y, -d.x, 0)).normalized()
    return tuple(round(v, 3) for v in a + r * m)


def zeigen(objs, an):
    for o in objs:
        o.hide_render = not an


# ---------- Licht ----------
def sonne(hoehe, nach, staerke, farbe='#fff1d6', weich=.3):
    """Sonne: Hoehe in Grad, nach = (x, y) Richtung, in die das Licht (und der Schatten) faellt. Gibt die Richtung ZUR Sonne zurueck."""
    a = math.hypot(*nach)
    x, y = nach[0] / a, nach[1] / a
    bl._sun((90 - hoehe, 0, math.degrees(math.atan2(-x, y))), staerke, farbe, weich)
    h = math.radians(hoehe)
    return (-x * math.cos(h), -y * math.cos(h), math.sin(h))


def himmelrund(stufen, k=.75, zur=None, schein='#ffe9b0', p=60, s=.6):
    """Himmel rundum mit Farbstufen [(Hoehe 0..1, farbe)], Schein um die Sonne (zur = Richtung zur Sonne). k = Staerke als Umgebungslicht."""
    w = bpy.data.worlds.new('w9')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    N = lambda n: nt.nodes.new('ShaderNode' + n)
    out, bg, tc, sp, r = N('OutputWorld'), N('Background'), N('TexCoord'), N('SeparateXYZ'), N('ValToRGB')
    e = r.color_ramp.elements
    while len(e) < len(stufen):
        e.new(.5)
    for q, (z, c) in zip(e, stufen):
        q.position = z
    for q, (z, c) in zip(e, stufen):
        q.color = rgb(c)
    nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    nt.links.new(sp.outputs['Z'], r.inputs['Fac'])
    col = r.outputs['Color']
    if zur:
        dt, pw, ml, mc = N('VectorMath'), N('Math'), N('Math'), N('Mix')
        dt.operation, dt.inputs[1].default_value = 'DOT_PRODUCT', Vector(zur).normalized()
        nt.links.new(tc.outputs['Generated'], dt.inputs[0])
        pw.operation, pw.use_clamp, pw.inputs[1].default_value = 'POWER', True, p
        nt.links.new(dt.outputs['Value'], pw.inputs[0])
        ml.operation, ml.inputs[1].default_value = 'MULTIPLY', s
        nt.links.new(pw.outputs[0], ml.inputs[0])
        mc.data_type = 'RGBA'
        nt.links.new(ml.outputs[0], mc.inputs[0]); nt.links.new(col, mc.inputs[6])
        mc.inputs[7].default_value = rgb(schein)
        col = mc.outputs[2]
    nt.links.new(col, bg.inputs['Color'])
    lp, mx = N('LightPath'), N('Mix')
    mx.data_type = 'FLOAT'
    mx.inputs[2].default_value, mx.inputs[3].default_value = k, 1.0
    nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
    nt.links.new(mx.outputs[0], bg.inputs['Strength'])
    nt.links.new(bg.outputs[0], out.inputs[0])


def sonnenscheibe(zur, von=(0, 0, 1), weit=140, grad=2.3, c='#fffbe2'):
    """Sichtbare Sonne (nur fuer die Kamera), Halbmesser in Grad."""
    p = Vector(von) + Vector(zur).normalized() * weit
    o = ball(*p, weit * math.tan(math.radians(grad)), mat(c, 1, emit=3.0), sub=4)
    licht_egal(o)
    o2 = ball(*(Vector(von) + Vector(zur).normalized() * (weit + 6)), weit * math.tan(math.radians(grad * 1.45)), mat('#ffeeb0', 1, emit=1.0), sub=4)
    licht_egal(o2)
    return [o, o2]


def wolken(liste, c='#ffffff', k=.35):
    m = mat(c, 1, emit=.62 + k * .3)
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.24, .25, .3, 1)      # wenig Streulicht, sonst werden sie unten gruen
    R = []
    for x, y, z, s in liste:
        d = math.atan2(y, x) + math.pi / 2
        for i in range(8):
            t = (i - 3.5) / 3.5
            q = t * 1.9 * s
            R.append(ball(x + q * math.cos(d), y + q * math.sin(d), z + (1 - t * t) * .55 * s * random.uniform(.5, 1.2), (.42 + .5 * (1 - t * t)) * s * random.uniform(.8, 1.1), m, lumpy=.08, sub=3))
    return licht_egal(R)


# ---------- Gelaende ----------
def zweierlei(a, b, rauh=(.95, .6), sk=(.9, 5), stoss=.25):
    """Boden aus zwei Belaegen; gitter(..., maske=f) sagt je Punkt, wie viel vom zweiten (Kante bei .5). a, b = (farbe, farbe2)"""
    m = bpy.data.materials.new('zwei')
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes.get('Principled BSDF')
    N = lambda n: nt.nodes.new('ShaderNode' + n)
    tc, at, k = N('TexCoord'), N('Attribute'), N('ValToRGB')
    at.attribute_name = 'maske'
    k.color_ramp.elements[0].position, k.color_ramp.elements[1].position = .47, .53
    nt.links.new(at.outputs['Fac'], k.inputs['Fac'])
    F = []
    for (c, d), s_ in zip((a, b), sk):
        n, r = N('TexNoise'), N('ValToRGB')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = s_, 6
        r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .35, .65
        r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = rgb(c), rgb(d)
        nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], r.inputs['Fac'])
        F.append(r.outputs['Color'])
    x = N('Mix'); x.data_type = 'RGBA'
    nt.links.new(k.outputs['Color'], x.inputs[0]); nt.links.new(F[0], x.inputs[6]); nt.links.new(F[1], x.inputs[7])
    nt.links.new(x.outputs[2], p.inputs['Base Color'])
    y = N('Mix'); y.data_type = 'FLOAT'; y.inputs[2].default_value, y.inputs[3].default_value = rauh
    nt.links.new(k.outputs['Color'], y.inputs[0]); nt.links.new(y.outputs[0], p.inputs['Roughness'])
    n, bp = N('TexNoise'), N('Bump')
    n.inputs['Scale'].default_value = 14
    bp.inputs['Strength'].default_value, bp.inputs['Distance'].default_value = stoss, .03
    nt.links.new(tc.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], p.inputs['Normal'])
    return m


def gitter(X, Y, hoehe, m, mi=None, maske=None):
    """Bodenflaeche als Gitter ueber die Stuetzstellen X, Y. hoehe(x, y) -> z; m: ein Material oder Liste, mi(x, y) -> Nummer."""
    V = [(x, y, hoehe(x, y)) for y in Y for x in X]
    n = len(X)
    F, I = [], []
    for j in range(len(Y) - 1):
        for i in range(n - 1):
            F.append((j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i))
            I.append(mi((X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2) if mi else 0)
    me = bpy.data.meshes.new('gi')
    me.from_pydata(V, [], F)
    for q in (m if isinstance(m, (list, tuple)) else [m]):
        me.materials.append(M(q))
    me.polygons.foreach_set('material_index', I)
    me.polygons.foreach_set('use_smooth', [True] * len(F))
    if maske:
        me.attributes.new('maske', 'FLOAT', 'POINT').data.foreach_set('value', [maske(x, y) for y in Y for x in X])
    o = bpy.data.objects.new('gi', me)
    bpy.context.scene.collection.objects.link(o)
    return o


def stufen(*teile):
    """stufen((0, 1, .1), (1, 10, .5)) -> aufsteigende Stuetzstellen"""
    R = []
    for a, b, d in teile:
        n = max(1, int(round((b - a) / d)))
        R += [a + (b - a) * i / n for i in range(n)]
    return R + [teile[-1][1]]


def rasen(felder, hoehe, cols=('#6cbd38', '#97d64c', '#4fa233'), h=.055, frei=None, seed=5):
    """Halme: felder = [(x0, y0, x1, y1, bueschel je m2), ...]; frei(x, y) (numpy) -> True, wo nichts waechst."""
    rng = np.random.default_rng(seed)
    P_ = []
    for x0, y0, x1, y1, d in felder:
        n = int((x1 - x0) * (y1 - y0) * d)
        P_.append(np.stack([rng.uniform(x0, x1, n), rng.uniform(y0, y1, n)], 1))
    p = np.concatenate(P_)
    if frei:
        p = p[~frei(p[:, 0], p[:, 1])]
    p = np.repeat(p, 3, 0) + rng.uniform(-.04, .04, (len(p) * 3, 2))
    z = np.array([hoehe(a, b) for a, b in p])
    n = len(p)
    a, q = rng.uniform(0, 6.283, n), rng.uniform(.5, 1.3, n) * h
    dx, dy = np.cos(a) * .0095, np.sin(a) * .0095
    v = np.empty((n, 3, 3), 'f4')
    v[:, 0] = np.stack([p[:, 0] - dx, p[:, 1] - dy, z - .004], 1)
    v[:, 1] = np.stack([p[:, 0] + dx, p[:, 1] + dy, z - .004], 1)
    v[:, 2] = np.stack([p[:, 0] + rng.uniform(-.03, .03, n), p[:, 1] + rng.uniform(-.03, .03, n), z + q], 1)
    c = rng.integers(0, len(cols), n)
    for i, f in enumerate(cols):
        w = v[c == i]
        k = len(w)
        me = bpy.data.meshes.new('ra')
        me.vertices.add(k * 3); me.vertices.foreach_set('co', w.ravel())
        me.loops.add(k * 3); me.loops.foreach_set('vertex_index', np.arange(k * 3))
        me.polygons.add(k); me.polygons.foreach_set('loop_start', np.arange(0, k * 3, 3))
        me.update(calc_edges=True)
        lk(bpy.data.objects.new('ra', me), mat(f, .9))


def bluemchen(n, x0, y0, x1, y1, hoehe, frei=None, cols=('#ffffff', '#ffd23e', '#ff9ab8', '#c9a8f0'), h=.12):
    r = random.Random(9)
    for _ in range(n):
        x, y = r.uniform(x0, x1), r.uniform(y0, y1)
        if frei is not None and frei(x, y):
            continue
        z, q = hoehe(x, y), h * r.uniform(.6, 1.2)
        cyl(x, y, z, .006, q, '#4d9a3a', seg=5)
        ball(x, y, z + q, .03, mat(r.choice(cols)), scale=(1, 1, .5), sub=1)


def huegelring(r0, r1, h, c, seed=0, z=0.0, a0=0, a1=360, base=.35, n=220, wellen=2.6):
    """Huegelkette im Kreis: vorne bei Halbmesser r0 auf Hoehe z, hoechste Stelle bei r1."""
    V, F, ny = [], [], 12
    for j in range(ny + 1):
        t = j / ny
        for i in range(n + 1):
            a = math.radians(a0 + (a1 - a0) * i / n)
            u, v = math.cos(a) * wellen, math.sin(a) * wellen
            k = base + (1 - base) * (.5 + .9 * mn.noise(Vector((u, v, seed * 7.3)))) + .1 * mn.noise(Vector((u * 3, v * 3, seed * 3.1)))
            r = r0 + (r1 - r0) * t
            V.append((math.cos(a) * r, math.sin(a) * r, z - .15 + h * max(k, .06) * math.sin(t * math.pi / 2) ** 1.25))
    for j in range(ny):
        for i in range(n):
            q = j * (n + 1) + i
            F.append((q + 1, q, q + n + 1, q + n + 2))
    me = bpy.data.meshes.new('hu')
    me.from_pydata(V, [], F)
    me.polygons.foreach_set('use_smooth', [True] * len(F))
    o = lk(bpy.data.objects.new('hu', me), c if not isinstance(c, str) else mat(c, .95, noise=.18, noise_scale=.12))
    return o


def haus(x, y, rot, w=6, d=5, h=4.6, wall='#f6dfb2', roof='#c65a3a', z=0, **k):
    """bl.house in beliebiger Drehung; Vorderseite bei rot 0 nach -y."""
    return bau(lambda: (bl.house(0, 0, w, d, h, wall, roof, 0, **k), box(w * .24, .6, h + .3, .5, .5, w * .3, mat('#b5654a', noise=.2), .02)), x, y, z, rot)


def abgeblaettert(c, unter='#f6ead2', wie=.63, sk=7.0, rough=.75):
    """Alter Anstrich: Farbe c, an wenigen Stellen schaut die Grundierung heraus."""
    m = bpy.data.materials.new('alt')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    b.inputs['Roughness'].default_value = rough
    N = lambda n: nt.nodes.new('ShaderNode' + n)
    tc, mp, n, r = N('TexCoord'), N('Mapping'), N('TexNoise'), N('ValToRGB')
    mp.inputs['Scale'].default_value = (1, 1, .45)
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = sk, 5
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
    e = r.color_ramp.elements
    e[0].position, e[1].position = wie, wie + .02
    e[0].color, e[1].color = rgb(c), rgb(unter)
    nt.links.new(n.outputs[0], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    return m
