"""Sportplatz Obernicken (Folge 3, Kapitel spiel und frage): Donnerstag, warmer spaeter Nachmittag. Fahrten: sets/fahrten/e3c_sportplatz.py
Masse in Metern, x = laengs, y = nach Norden (Tribuene), z = hoch, Rasen z = 0. Sonne steht im Suedwesten (Schatten fallen nach Nordosten).

SPIELFELD   x -45..45, y -25..25; Mittelpunkt (0,0), Kreis r 9.15; Elfmeterpunkte (-34,0) und (34,0); Strafraum 16.5 tief, y -20.15..20.15; Torraum 5.5 tief, y -9.16..9.16
TORE        ROT Torlinie x = -45 (Netz bis x -46.7), GRUEN Torlinie x = 45 (Netz bis x 46.7); Pfosten y = -3.66 und 3.66, Hoehe 2.4.  Torwart: (-44.4, 0) bzw. (44.4, 0)
TRIBUENE    Nordseite x -40..40: 7 Stufen, Stufe i (0..6): y 28+.8i .. 28.8+.8i, Hoehe z = .4*(i+1), Standplatz y = 28.45+.8i  (stufe(i) -> (y, z)).
            Links (x<0) rote, rechts gruene Stufenkanten; Treppen bei x = -20, 0, 20 (1.6 breit); Laufgang davor y 26.8..28 (z = 0); Bande y = 26.4; Gelaender oben y = 33.7.
            Anzeigetafel (0, 35.2), z 5.6..9.0: ROT 0:0 GRUEN (steht immer so)
BAENKE      Unterstand ROT (-6, -27), GRUEN (6, -27), offen nach +y; Sitzbank z .49 bei y = -27.15; Coachingzone y -25.9..-25.2. Kiosk (24, -32.4), Sportheim (-25, -37)
LOTTE-WINKEL hinter dem gruenen Tor x 47..56, y -6..8:  Lotte (51, 1), du (50.1, 1.5) oder (52, 1.4), Trainer am Pfosten (47.6, 4.6).
            Baumstamm zum Sitzen LOG = Mitte (51.9, 3.9), 2.5 lang, rot -12 Grad, Sitzhoehe z .46;  Baum (48.9, 6.7);  Zaun x = 56 (y -6..8), y = 8 (x 47.6..56), y = -6 (x 51.5..56), Hoehe .85
TURM        (102, 60), Spitze etwa 30 m ueber dem Rasen; von Lotte aus Richtung 49 Grad (Nordost)
Hinter Lotte und hinter dem gruenen Tor gibt es keine gelben Flaechen, damit die Muetze leuchtet.
"""
from bl import *
import numpy as np

reset(23)
NPR = np.random.default_rng(23)
TX, TY, TH, TT = 45.0, 3.66, 2.4, 1.7       # Torlinie, Pfosten, Hoehe, Netztiefe
LOTTE, LOG, BAUM, TURM = (51.0, 1.0, 0), (51.9, 3.9), (48.9, 6.7), (102.0, 60.0)
TURMHOEHE = 28.5                              # Spitze ueber dem Dorfboden (dort liegt das Gelaende etwa 2 m hoeher als der Platz)
ROT, GRUEN = '#e0402f', '#2fa04c'
NAMEN = [('BÄCKEREI BRÖSEL', '#b8472c', '#fff1dc'), ('BLECH & BEULE', '#2f6fd6', '#ffffff'), ('FRISEUR SCHNIPP', '#e8668c', '#ffffff'), ('RADHAUS SPEICHE', '#23877a', '#ffffff'),
         ('OBERNICKER MILCH', '#f4efe4', '#2f5fb8'), ('GASTHOF ZUM NICKEN', '#7a4bb8', '#ffffff'), ('OPTIK DURCHBLICK', '#ee6b35', '#ffffff'), ('BLUMEN HALM', '#3f9a4c', '#ffffff'),
         ('MÖBEL WACKEL', '#39486e', '#ffd9c2'), ('SCHUH-SOHLE', '#c93b4e', '#ffffff')]


def stufe(i):
    """Standplatz auf Stufe i (0..6): (y, z)."""
    return 28.45 + .8 * i, .4 * (i + 1)


# ---------- Helfer ----------
def link(ob, *ms):
    bpy.context.scene.collection.objects.link(ob)
    for m in ms:
        ob.data.materials.append(M(m))
    return ob


def mesh(verts, faces, m, name='m'):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    return link(bpy.data.objects.new(name, me), m)


def netz(V, F, normals=None, smooth=True, name='n'):
    """Schnelles Mesh aus numpy: V (n,3), F (m,k) gleich grosse Flaechen, normals je Ecke (n,3)."""
    me = bpy.data.meshes.new(name)
    m, k = F.shape
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel())
    me.loops.add(m * k); me.loops.foreach_set('vertex_index', F.astype('i4').ravel())
    me.polygons.add(m); me.polygons.foreach_set('loop_start', np.arange(0, m * k, k, dtype='i4'))
    me.polygons.foreach_set('use_smooth', np.full(m, smooth))
    me.update(calc_edges=True)
    if normals is not None:
        me.normals_split_custom_set_from_vertices(normals.tolist())
    return me


def fuse(objs, name='f'):
    """Viele Objekte zu einem Mesh verschmelzen (spart Speicher und Zeit, laesst sich mehrfach aufstellen)."""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    Vs, Ls, St, To, Mi, Sm, No, ms, nv, nl = [], [], [], [], [], [], [], [], 0, 0
    for o in objs:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        n, l, p = len(me.vertices), len(me.loops), len(me.polygons)
        co = np.empty(n * 3, 'f4'); me.vertices.foreach_get('co', co)
        W = np.array(o.matrix_world)
        Vs.append(co.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3])
        cn = np.empty(l * 3, 'f4'); me.corner_normals.foreach_get('vector', cn)
        cn = cn.reshape(-1, 3) @ np.linalg.inv(W[:3, :3]); No.append(cn / (np.linalg.norm(cn, axis=1, keepdims=True) + 1e-9))
        for f, L, b in (('vertex_index', Ls, nv),):
            a = np.empty(l, 'i4'); me.loops.foreach_get(f, a); L.append(a + b)
        a = np.empty(p, 'i4'); me.polygons.foreach_get('loop_start', a); St.append(a + nl)
        a = np.empty(p, 'i4'); me.polygons.foreach_get('material_index', a)
        t = []
        for s in o.material_slots:
            if s.material not in ms:
                ms.append(s.material)
            t.append(ms.index(s.material))
        Mi.append(np.array(t or [0])[np.clip(a, 0, max(0, len(t) - 1))])
        a = np.empty(p, bool); me.polygons.foreach_get('use_smooth', a); Sm.append(a)
        nv += n; nl += l
        ev.to_mesh_clear()
    me = bpy.data.meshes.new(name)
    V, L, S = np.concatenate(Vs), np.concatenate(Ls), np.concatenate(St)
    me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel())
    me.loops.add(len(L)); me.loops.foreach_set('vertex_index', L)
    me.polygons.add(len(S)); me.polygons.foreach_set('loop_start', S)
    for m in ms:
        me.materials.append(m)
    me.polygons.foreach_set('material_index', np.concatenate(Mi).astype('i4'))
    me.polygons.foreach_set('use_smooth', np.ones(len(S), bool))
    me.update(calc_edges=True)
    me.normals_split_custom_set(np.concatenate(No).tolist())
    for o in objs:
        bpy.data.objects.remove(o)
    return me


def neu(fn, *a, **k):
    """fn ausfuehren und alle dabei entstandenen Objekte zurueckgeben."""
    alt = set(bpy.data.objects)
    fn(*a, **k)
    return [o for o in bpy.data.objects if o not in alt]


def stell(me, x, y, rot=0, s=1.0, z=None, sz=None):
    ob = bpy.data.objects.new(me.name, me)
    ob.location = (x, y, gz(x, y) if z is None else z)
    ob.rotation_euler = (0, 0, math.radians(rot))
    ob.scale = (s, s, sz or s)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def gz(x, y):
    """Gelaende: Platz eben, das Dorf steigt ringsum sanft an."""
    d = np.maximum.reduce([np.asarray(-70. - x, 'f8'), np.asarray(x - 66., 'f8'), np.asarray(y - 46., 'f8'), np.asarray(-46. - y, 'f8'), np.zeros(np.shape(x))])
    t = np.clip(d / 90, 0, 1)
    r = 4.0 * t * t * (3 - 2 * t)
    return float(r) if np.ndim(r) == 0 else r


def stab(p, q, r, m, r2=None, seg=12):
    p, q = Vector(p), Vector(q)
    o = cyl(0, 0, 0, r, (q - p).length, m, r2=r2, seg=seg)
    o.location = (p + q) / 2
    o.rotation_euler = (q - p).to_track_quat('Z', 'Y').to_euler()
    return o


def lines3d(polys, r, m, res=1):
    cu = bpy.data.curves.new('net', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = res
    for pts in polys:
        sp = cu.splines.new('POLY')
        sp.points.add(len(pts) - 1)
        sp.points.foreach_set('co', [c for p in pts for c in (*p, 1)])
    return link(bpy.data.objects.new('net', cu), m)


def netgrid(f, nu, nv, r=.006, m='#f7f7fb'):
    """Netz ueber einer Flaeche f(u,v), u,v in 0..1."""
    P = [[f(i / nu, j / nv) for j in range(nv + 1)] for i in range(nu + 1)]
    return lines3d(P + [[P[i][j] for i in range(nu + 1)] for j in range(nv + 1)], r, m, 0)


_g = (1 + 5 ** .5) / 2
ICO = [Vector(v).normalized() for v in [(-1, _g, 0), (1, _g, 0), (-1, -_g, 0), (1, -_g, 0), (0, -1, _g), (0, 1, _g), (0, -1, -_g), (0, 1, -_g), (_g, 0, -1), (_g, 0, 1), (-_g, 0, -1), (-_g, 0, 1)]]


def football(x, y, z=.115, r=.115, c='#fbfbf5', c2='#2a2f4a'):
    from mathutils import Euler
    ball(x, y, z, r, mat(c, .45), sub=3)
    R = Euler([random.random() * 6 for _ in range(3)]).to_matrix()
    for v in ICO:
        d = R @ v
        o = cyl(0, 0, 0, r * .36, r * .06, mat(c2, .45), seg=5, smooth=False)
        o.location = Vector((x, y, z)) + d * r * .955
        o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()


def grasmat(c1, c2, gross=.35, fein=26, h=None, spitze=None):
    """Rasen: grosse weiche Flecken x feine Koernung. h/spitze: Halme werden bis zur Hoehe h heller."""
    m = bpy.data.materials.new('gras')
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    b = N.get('Principled BSDF')
    b.inputs['Roughness'].default_value = .95
    b.inputs['Specular IOR Level'].default_value = .15
    geo = N.new('ShaderNodeNewGeometry')

    def nz(sc, d):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = d
        L.new(geo.outputs['Position'], n.inputs['Vector']); return n.outputs[0]

    def mix(f, a, c, typ='MIX'):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = typ
        if isinstance(f, float): x.inputs[0].default_value = f
        else: L.new(f, x.inputs[0])
        for i, v in ((6, a), (7, c)):
            if isinstance(v, str): x.inputs[i].default_value = rgb(v)
            else: L.new(v, x.inputs[i])
        return x.outputs[2]

    def ramp(f, p0, p1):
        r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value = p0, p1
        L.new(f, r.inputs[0]); return r.outputs[0]
    col = mix(ramp(nz(gross, 3), .38, .62), c1, c2)
    if h:
        sp = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'], sp.inputs[0])
        col = mix(ramp(sp.outputs[2], 0, h), col, spitze)
        z = N.new('ShaderNodeMapRange'); z.inputs[3].default_value, z.inputs[4].default_value = .8, 1.12      # jeder Halm etwas anders hell
        L.new(geo.outputs['Random Per Island'], z.inputs[0])
        v = N.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; L.new(col, v.inputs[0]); L.new(z.outputs[0], v.inputs[3]); col = v.outputs[0]
        # Licht wie auf dem Boden, egal welche Seite des Halms man sieht: Streuung vorn + Durchscheinen hinten, beide mit Normale nach oben
        d, t, a = N.new('ShaderNodeBsdfDiffuse'), N.new('ShaderNodeBsdfTranslucent'), N.new('ShaderNodeAddShader')
        for q, z in ((d, 1), (t, -1)):
            c = N.new('ShaderNodeCombineXYZ'); c.inputs[2].default_value = z
            L.new(c.outputs[0], q.inputs['Normal']); L.new(col, q.inputs['Color'])
        L.new(d.outputs[0], a.inputs[0]); L.new(t.outputs[0], a.inputs[1]); L.new(a.outputs[0], N.get('Material Output').inputs[0])
        return m
    else:
        g = mix(ramp(nz(fein, 5), .32, .68), '#c4c4c4', '#ffffff')
        col = mix(1.0, col, g, 'MULTIPLY')
        n = nz(fein * 1.6, 4)
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .03
        L.new(n, bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    L.new(col, b.inputs['Base Color'])
    return m


LINIEN, BOEGEN = [], []           # fuer die Halme: Rechtecke bzw. (mx, my, r)


def line(x0, y0, x1, y1, w=.1):
    a, b, c, d = min(x0, x1) - w / 2, max(x0, x1) + w / 2, min(y0, y1) - w / 2, max(y0, y1) + w / 2
    LINIEN.append((a, b, c, d))
    z = .014
    mesh([(a, c, z), (b, c, z), (b, d, z), (a, d, z)], [(0, 1, 2, 3)], KREIDE)


def bogen(mx, my, r, a0=0, a1=360, w=.1):
    BOEGEN.append((mx, my, r))
    n = max(12, int((a1 - a0) / 3))
    V = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        V += [(mx + math.cos(a) * q, my + math.sin(a) * q, .015) for q in (r - w / 2, r + w / 2)]
    mesh(V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], KREIDE)


TEPPICH = []                      # Halme, die eine Kamerafahrt wie eine Bodentextur behandelt (siehe sets/fahrten/e3c_sportplatz.py)


def halme(x0, y0, x1, y1, per, h, m, breit=.008, seg=1, hoch=None, frei=None, saum=0, schatten=False):
    """Grashalme (numpy). per = Halme je m2, hoch(x,y) = Faktor fuer die Hoehe, frei(x,y) = True: kein Halm. seg 2 = gebogene Halme."""
    n = int((x1 - x0) * (y1 - y0) * per)
    x, y = NPR.uniform(x0, x1, n), NPR.uniform(y0, y1, n)
    ok = np.ones(n, bool)
    for a, b, c, d in LINIEN:
        ok &= ~((x > a - .01) & (x < b + .01) & (y > c - .01) & (y < d + .01))
    for mx, my, r in BOEGEN:
        ok &= abs(np.hypot(x - mx, y - my) - r) > .06
    if frei is not None:
        ok &= ~frei(x, y)
    if saum:                                            # zum Rand hin duenner und kuerzer, damit keine Kante zu sehen ist
        rand = np.clip(np.minimum.reduce([x - x0, x1 - x, y - y0, y1 - y]) / saum, 0, 1)
        ok &= NPR.random(n) < rand ** 1.3
    x, y = x[ok], y[ok]
    n = len(x)
    q = NPR.uniform(.55, 1.25, n) * h * (hoch(x, y) if hoch else 1)
    a, t = NPR.uniform(0, 6.28, n), NPR.uniform(0, 6.28, n)
    b = breit * NPR.uniform(.7, 1.3, n)
    dx, dy = np.cos(a) * b, np.sin(a) * b
    kx, ky = np.cos(t) * q * NPR.uniform(.1, .55, n), np.sin(t) * q * NPR.uniform(.1, .55, n)
    O = np.zeros(n)
    if seg == 1:
        V = np.stack([np.stack([x - dx, y - dy, O], 1), np.stack([x + dx, y + dy, O], 1), np.stack([x + kx, y + ky, q], 1)], 1).reshape(-1, 3)
        F = np.arange(3 * n).reshape(-1, 3)
    else:
        mx, my = x + kx * .32, y + ky * .32
        V = np.stack([np.stack([x - dx, y - dy, O], 1), np.stack([x + dx, y + dy, O], 1), np.stack([mx + dx * .8, my + dy * .8, q * .6], 1), np.stack([mx - dx * .8, my - dy * .8, q * .6], 1),
                      np.stack([x + kx, y + ky, q], 1)], 1).reshape(-1, 3)
        i = np.arange(n)[:, None] * 5
        F = np.concatenate([i + [0, 1, 2], i + [0, 2, 3], i + [3, 2, 4]])
    o = link(bpy.data.objects.new('halme', netz(V, F)), m)
    if not schatten:
        TEPPICH.append(o)
    o.visible_shadow = schatten                          # sonst verdunkeln sich die Halme gegenseitig
    return o


LAUB = ('#5fae3a', '#86c84c', '#458f36')


def blaetter(kugeln, size=.2, per=1.0, cols=LAUB, seed=5):
    """Blaetter auf Laubkugeln; Schattierung folgt der Kugel (weich, kein Geflimmer)."""
    bpy.context.view_layer.update()
    rng = np.random.default_rng(seed)
    out = []
    P, N0 = [], []
    for o in kugeln:
        me = o.data
        n = len(me.vertices)
        co = np.empty(n * 3); me.vertices.foreach_get('co', co)
        co = co.reshape(-1, 3)
        r = np.linalg.norm(co, axis=1).mean() * abs(o.scale[0])
        W = np.array(o.matrix_world)
        k = int(4 * math.pi * r * r / (size * size) * .8 * per)
        idx = rng.integers(0, n, k)
        d = co[idx] / np.linalg.norm(co[idx], axis=1, keepdims=True) + rng.normal(0, .12, (k, 3))
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        l = np.linalg.norm(co[idx], axis=1, keepdims=True) * rng.uniform(.97, 1.13, (k, 1))
        P.append((d * l) @ W[:3, :3].T + W[:3, 3]); N0.append(d)
    p, nn = np.concatenate(P), np.concatenate(N0)
    k = len(p)
    f = nn + rng.normal(0, .45, (k, 3)); f /= np.linalg.norm(f, axis=1, keepdims=True)
    t = np.cross(f, rng.normal(0, 1, (k, 3))); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
    b = np.cross(f, t)
    s = size * rng.uniform(.6, 1.15, (k, 1))
    q = np.stack([p - t * s * .75, p - b * s * .4 + f * s * .1, p + t * s * .75, p + b * s * .4 + f * s * .1], 1)
    sn = nn * .75 + f * .35 + np.array([0, 0, .2]); sn /= np.linalg.norm(sn, axis=1, keepdims=True)
    c = rng.choice(3, k, p=[.5, .28, .22])
    for j in range(3):
        v = q[c == j].reshape(-1, 3)
        out.append(link(bpy.data.objects.new('laub', netz(v, np.arange(len(v)).reshape(-1, 4), np.repeat(sn[c == j], 4, 0))), mat(cols[j], .85)))
    return out


def baumform(h, s, c='#58a83a', cols=LAUB, stamm='#84573a', size=.24, per=1.0, sub=2, seed=1, schmal=1.0):
    random.seed(seed)
    st = mat(stamm, .9, noise=.3, noise_scale=7)
    def b():
        cyl(0, 0, -.3, .15 * s, h * .6 + .3, st, r2=.09 * s, seg=12)
        cyl(0, 0, -.05, .26 * s, .3, st, r2=.15 * s, seg=12)
    T = neu(b)
    K = [(0, 0, h * .78, 1.05 * s), (0, 0, h * .78 + s * .6 * schmal, .72 * s)]
    for i in range(7):
        a = i * .9 + random.uniform(-.2, .2)
        K.append((math.cos(a) * s * .8, math.sin(a) * s * .8, h * (.62 if i % 2 else .78) + random.uniform(-.12, .12), random.uniform(.6, .8) * s))
    ku = [ball(x, y, z, r, mat(c, .95, noise=.25, noise_scale=3), (1 / schmal ** .5, 1 / schmal ** .5, schmal), lumpy=.25, sub=sub) for x, y, z, r in K]
    return fuse(T + ku + blaetter(ku, size, per, cols, seed), 'baum')


def buschform(r, seed, c='#54a23a', cols=LAUB, size=.15, h=1.0, bluete=None):
    random.seed(seed)
    ku = [ball(0, 0, r * .6 * h, r * .85, mat(c, .95), lumpy=.25, sub=2)]
    for i in range(6):
        a = i * 1.047 + .3
        q = r * random.uniform(.5, .68)
        ku.append(ball(math.cos(a) * r * .7, math.sin(a) * r * .6, q * .75 * h, q, mat(c, .95), lumpy=.25, sub=2))
    L = blaetter(ku, size, 1.1, cols, seed)
    if bluete:
        L += blaetter(ku, size * .7, .14, bluete, seed + 1)
    return fuse(ku + L, 'busch')


def heckenform(l=4.0, h=1.6, seed=3, size=.16, cols=('#4f9a38', '#74b745', '#3d8434')):
    random.seed(seed)
    ku = []
    for z, m in ((.3, 8), (.72, 9)):
        for i in range(m):
            q = random.uniform(.44, .54)
            ku.append(ball(-l / 2 + (i + .5) * l / m + random.uniform(-.08, .08), random.uniform(-.08, .08), h * z + random.uniform(-.05, .05), q, mat('#4c9a38', .95), (1.0, 1.0, .95), lumpy=.25, sub=2))
    k = box(0, 0, 0, l, .6, h * .8, mat('#3f8a35', .95), 0)
    return fuse([k] + ku + blaetter(ku, size, 1.0, cols, seed), 'hecke')


def hausform(w, d, h, wall, roof, shut, floors=2, cols=3, seed=1, gaube=False):
    """Dorfhaus, First parallel zur Front (-y), Fenster auf allen vier Seiten, tiefer Sockel (steht auch am Hang)."""
    random.seed(seed)
    wm, gl = mat(wall, .9, noise=.05, noise_scale=.8), mat('#7fb6d8', .25, emit=.12)
    rh = d * .5
    fr = mat('#f3ece2', .8)

    def b():
        box(0, 0, -5, w, d, h + 5, wm, 0)
        box(0, 0, -5, w + .12, d + .12, 5.5, mat('#b9a48e', .95, noise=.1), 0)
        prism([(-d / 2, 0), (d / 2, 0), (0, rh)], w, wm, (0, 0, h), (0, 0, 90))
        sl, ang = math.hypot(d / 2 + .5, rh * (d / 2 + .5) / (d / 2)), math.atan2(rh, d / 2)
        n = 7
        rc = [mat(c, .85) for c in roof]
        for s in (-1, 1):                                  # Ziegelreihen, leicht geschuppt
            for i in range(n):
                k = (i + .5) / n
                o = box(0, 0, 0, w + .7, sl / n + .1, .13, rc[(i * 2 + (s > 0)) % len(rc)], 0)
                o.location = (0, s * (d / 2 + .5) * (1 - k), h + rh * (1 - (1 - k) * (d / 2 + .5) / (d / 2)) + .1)
                o.rotation_euler = (-s * ang - s * .035, 0, 0)
        box(0, 0, h + rh + .08, w + .74, .3, .16, rc[0], .04, seg=1)
        cx = random.choice((-1, 1)) * w * .28
        box(cx, d * .14, h + rh * .5, .7, .6, rh * .5 + .9, mat('#b0634a', .9), .02, seg=1); box(cx, d * .14, h + rh + .9, .86, .76, .14, mat('#6b4a40', .9), 0)
        fh = h / floors
        for a, laenge, tief, nn in ((0, w, d, cols), (180, w, d, cols), (90, d, w, 2), (-90, d, w, 2)):
            ra = math.radians(a)

            def P(dx, dy):
                return dx * math.cos(ra) - dy * math.sin(ra), dx * math.sin(ra) + dy * math.cos(ra)
            for f in range(floors):
                for c in range(nn):
                    wx, zz = (c - (nn - 1) / 2) * laenge / nn, f * fh + fh * .32
                    if a == 0 and f == 0 and c == nn // 2:
                        box(*P(wx, -tief / 2 - .03), 0, 1.25, .1, 2.2, fr, 0, a); box(*P(wx, -tief / 2 - .06), 0, 1.0, .1, 2.05, mat(shut, .7), 0, a)
                        continue
                    ww, hh = 1.05, fh * .46
                    box(*P(wx, -tief / 2 - .02), zz - .08, ww + .22, .1, hh + .18, fr, 0, a)
                    box(*P(wx, -tief / 2 - .05), zz, ww, .08, hh, gl, 0, a)
                    box(*P(wx, -tief / 2 - .07), zz, .07, .08, hh, fr, 0, a); box(*P(wx, -tief / 2 - .07), zz + hh * .6, ww, .08, .06, fr, 0, a)
                    for s in (-1, 1):
                        box(*P(wx + s * .82, -tief / 2 - .05), zz - .05, .4, .08, hh + .1, mat(shut, .8), 0, a)
            if a in (90, -90):                             # Giebelfenster
                box(*P(0, -tief / 2 - .02), h + rh * .28, .95, .1, .95, fr, 0, a); box(*P(0, -tief / 2 - .05), h + rh * .28 + .1, .75, .08, .75, gl, 0, a)
        if gaube:
            for gx in (-w * .24, w * .24):
                box(gx, -d * .27, h + .25, 1.3, 1.5, 1.35, wm, 0); box(gx, -d * .27 - .76, h + .55, .8, .06, .85, gl, 0)
                prism([(-.85, 0), (.85, 0), (0, .62)], 1.9, rc[1], (gx, -d * .27 - .1, h + 1.58))
    return fuse(neu(b), 'haus')


def huegel(ang, dist, w, h, c, lump=.15):
    a = math.radians(ang)
    o = ball(math.cos(a) * dist, math.sin(a) * dist, -1.5, 1, mat(c, 1, noise=.12, noise_scale=6), lumpy=lump, sub=5)
    o.scale = (w, w * .5, h)
    o.rotation_euler = (0, 0, a - math.pi / 2)


def bande(x, y, rot, i, l=4.4):
    """Werbebande, Schrift lesbar von der Seite, zu der rot zeigt (0 = von -y aus)."""
    s, c, c2 = NAMEN[i % len(NAMEN)]
    a = math.radians(rot)
    box(x, y, .08, l - .06, .1, .86, mat(c, .6), .02, rot, seg=1)
    text(s, x + math.sin(a) * .06, y - math.cos(a) * .06, .5, min(.52, (l - .5) / (len(s) * .5)), c2, rot=(90, 0, rot), extrude=.004)
    for d in (-l * .38, l * .38):
        box(x + math.cos(a) * d - math.sin(a) * .16, y + math.sin(a) * d + math.cos(a) * .16, 0, .07, .3, .5, '#6b7186', 0, rot)


# ---------- Gelaende und Rasen ----------
KREIDE = mat('#fbfaf0', .9)
gx = np.concatenate([np.linspace(-420, -90, 23), np.linspace(-85, 110, 40), np.linspace(125, 420, 20)])
gy = np.concatenate([np.linspace(-420, -70, 23), np.linspace(-65, 80, 30), np.linspace(95, 420, 20)])
X, Y = np.meshgrid(gx, gy)
ii = np.arange((len(gy) - 1) * len(gx)).reshape(-1, len(gx))[:, :-1].ravel()[:, None]
link(bpy.data.objects.new('boden', netz(np.stack([X.ravel(), Y.ravel(), gz(X, Y).ravel() - .004], 1), ii + [0, 1, len(gx) + 1, len(gx)])), grasmat('#74bb45', '#62a93c', .12, 9))
g1, g2 = grasmat('#69bb42', '#5fae3c', .25, 22), grasmat('#80c94a', '#74bf44', .25, 22)
ST = 93.6 / 18
for i in range(18):                                     # Maehstreifen quer zum Platz
    a = -46.8 + i * ST
    mesh([(a, -26, .008), (a + ST, -26, .008), (a + ST, 26, .008), (a, 26, .008)], [(0, 1, 2, 3)], g1 if i % 2 else g2)
line(-45, -25, 45, -25); line(-45, 25, 45, 25); line(0, -25, 0, 25)
for s in (-1, 1):
    line(s * 45, -25, s * 45, 25)
    line(s * 28.5, -20.15, s * 28.5, 20.15); line(s * 39.5, -9.16, s * 39.5, 9.16)
    for q in (-1, 1):
        line(s * 28.5, q * 20.15, s * 45, q * 20.15); line(s * 39.5, q * 9.16, s * 45, q * 9.16)
        bogen(s * 45, q * 25, 1, {(-1, -1): 0, (1, -1): 90, (1, 1): 180, (-1, 1): 270}[(s, q)], {(-1, -1): 90, (1, -1): 180, (1, 1): 270, (-1, 1): 360}[(s, q)])
    cyl(s * 34, 0, .006, .13, .01, KREIDE, seg=20)
bogen(34, 0, 9.15, 127, 233); bogen(-34, 0, 9.15, -53, 53)
bogen(0, 0, 9.15); cyl(0, 0, .006, .16, .01, KREIDE, seg=20)
BOEGEN += [(0, 0, 0), (34, 0, 0), (-34, 0, 0)]
hk, hl = grasmat('#5cad3b', '#52a036', .35, h=.045, spitze='#7cca4e'), grasmat('#70bd45', '#66b43e', .35, h=.045, spitze='#8ed052')
for x0, x1 in ((-50.5, -36.5), (36.5, 50.5), (-7, 7)):   # kurzer Rasen vor beiden Toren und am Mittelkreis, Farbe folgt den Maehstreifen
    for m, k in ((hk, 1), (hl, 0)):
        halme(x0, -8, x1, 8, 1000, .042, m, frei=lambda x, y: (abs(x) > 46.75) | (np.floor((x + 46.8) / ST) % 2 != k), saum=2.5)

# ---------- Tore ----------
WEISS = mat('#fdfdfa', .4)


def tor(s, farbe):
    fm = mat(farbe, .5)

    def b():
        for y in (-TY, TY):
            cyl(0, y, 0, .06, TH, WEISS, seg=20)
            for z in (.35, 1.05, 1.75):                 # farbige Baender
                cyl(0, y, z, .064, .32, fm, seg=20)
            ball(0, y, TH, .062, WEISS, sub=3)
            tube([(0, y, TH), (.6, y, TH - .03), (TT, y, .04), (0, y, .04)], .022, mat('#dfe5ea', .5))
        tube([(0, -TY, TH), (0, TY, TH)], .06, WEISS)
        for y in (-2.6, -1.3, 0, 1.3, 2.6):
            cyl(0, y, 0, .064, .5, fm, seg=20, rot=(90, 0, 0)).location = (0, y, TH)
        tube([(TT, -TY, .04), (TT, TY, .04)], .022, mat('#dfe5ea', .5))

        def hinten(u, v):
            if v < .25:
                x, z = .6 * v / .25, TH - .03 * v / .25
            else:
                q = (v - .25) / .75
                x, z = .6 + (TT - .6) * q, (TH - .03) * (1 - q) + .03
            g = .13 * math.sin(math.pi * u) * math.sin(math.pi * v)
            return x + g, -TY + 2 * TY * u, z - g * .4
        netgrid(hinten, 58, 26, .0055)
        for yy in (-TY, TY):
            def seite(u, v, yy=yy):
                z = v * TH
                return u * (TT - (TT - .6) * min(1, z / (TH - .03))), yy, z
            netgrid(seite, 12, 19, .0055)
    stell(fuse(neu(b), 'tor'), s * TX, 0, 0 if s > 0 else 180)
    for q in (-1, 1):                                   # Eckfahnen
        cyl(s * 45, q * 25, 0, .022, 1.5, WEISS, seg=10)
        prism([(0, 0), (.42, .15), (0, .32)], .015, fm, (s * 45, q * 25, 1.16), (0, 0, 35))


tor(-1, ROT)
tor(1, GRUEN)

# ---------- Banden ----------
for i in range(18):                                     # Norden, vor der Tribuene (Schrift nach Sueden)
    bande(-39.6 + i * 4.66, 26.4, 0, i * 3 + 1, 4.6)
k = 0
for i in range(19):                                     # Sueden (Schrift nach Norden), Luecke fuer die Trainerbaenke
    x = -42 + i * 4.66
    if abs(x) > 12.2:
        bande(x, -26.4, 180, i * 3 + 2, 4.6)
for i in range(11):                                     # hinter dem roten Tor
    bande(-47.7, -23 + i * 4.6, 90, i * 3, 4.55)
for y, i in ((-23.2, 9), (-18.6, 4), (-14, 1), (-9.4, 7), (12.6, 7), (17.2, 3), (21.8, 6)):   # neben dem gruenen Tor: vor Lottes Winkel bleibt es offen
    bande(47.7, y, -90, i, 4.5)

# ---------- Tribuene ----------
beton, kante = mat('#cfc7ba', .95, noise=.07, noise_scale=1.2), mat('#e6dfd2', .95)
for i in range(7):
    y0, h = 28 + .8 * i, .4 * (i + 1)
    for s, c in ((-1, '#d8574a'), (1, '#4fa862')):
        box(s * 20, (y0 + 33.6) / 2, h - .4, 40, 33.6 - y0, .4, beton, 0)
        for a, b in ((.8, 19.2), (20.8, 40)):            # farbige Stufenkanten
            box(s * (a + b) / 2, y0 - .012, h - .3, b - a, .03, .24, mat(c, .8), 0)
            box(s * (a + b) / 2, y0 + .06, h, b - a, .12, .012, kante, 0)
for x in (-20, 0, 20):                                  # Treppen: halbe Stufen, Handlauf
    for i in range(7):
        box(x, 28 + .8 * i - .2, .4 * i, 1.6, .4, .2, kante, .015, seg=1)
    for d in (-.85, .85):
        tube([(x + d, 28, .4), (x + d, 28, 1.35), (x + d, 33.4, 3.75), (x + d, 33.4, 2.8)], .025, mat('#f3f3ee', .4, .1))
        stab((x + d, 30.8, 1.6), (x + d, 30.8, 2.6), .02, mat('#f3f3ee', .4, .1))
for x in (-40.12, 40.12):                               # Seitenwangen
    prism([(27.9, 0), (33.7, 0), (33.7, 2.95), (33.0, 2.95), (27.9, .45)], .24, beton, (x, 0, 0), (0, 0, 90))
box(0, 33.75, 0, 80.4, .25, 2.95, beton, 0)
gel = mat('#f3f3ee', .5)
for i in range(41):
    cyl(-40 + i * 2, 33.72, 2.9, .03, 1.0, gel, seg=8)
for z in (3.3, 3.6, 3.9):
    tube([(-40.1, 33.72, z), (40.1, 33.72, z)], .025, gel)
box(0, 27.4, .0, 82, 1.25, .012, mat('#d9c7a8', .95, noise=.08, noise_scale=1.5), 0)
# Fahnenmasten mit Wimpelketten hinter der Tribuene
FA = [mat(c, .9) for c in (ROT, '#fdf8ec', GRUEN, '#fdf8ec')]
masten = [-40, -30, -20, -10, 10, 20, 30, 40]
for i, x in enumerate(masten):
    cyl(x, 34.4, 0, .05, 6.6, gel, seg=10)
    ball(x, 34.4, 6.62, .09, gel, sub=2)
    prism([(0, 0), (1.3, .05), (1.25, .72), (0, .8)], .03, FA[0 if x < 0 else 2], (x + .04, 34.4, 5.7), (0, 0, 14))


def wimpel(a, b, sag, n):
    P = lambda k: Vector(a).lerp(Vector(b), k) - Vector((0, 0, sag * 4 * k * (1 - k)))
    lines3d([[P(i / 16) for i in range(17)]], .012, '#f3ecdc', 0)
    for i in range(n):
        q = P((i + .5) / n)
        prism([(-.17, 0), (.17, 0), (0, -.42)], .012, FA[i % 4], q, (random.uniform(-14, 14), 0, math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))))


for a, b in zip(masten, masten[1:]):
    if (a, b) != (-10, 10):
        wimpel((a, 34.4, 5.5), (b, 34.4, 5.5), .7, 22)
# Anzeigetafel: steht die ganze Zeit auf 0:0
for x in (-4.2, 4.2):
    cyl(x, 35.3, 0, .13, 6.0, '#5b6480', seg=16)
box(0, 35.3, 5.6, 11, .4, 2.75, '#263550', .06)
box(-3.75, 35.06, 5.8, 3.1, .1, 1.5, ROT, .04); text('ROT', -3.75, 34.99, 6.53, 1.15, '#ffffff')
box(3.75, 35.06, 5.8, 3.1, .1, 1.5, GRUEN, .04); text('GRÜN', 3.75, 34.99, 6.53, 1.1, '#ffffff')
box(0, 35.06, 5.8, 3.7, .1, 1.5, '#16203a', .04); text('0 : 0', 0, 34.99, 6.53, 1.45, mat('#fff6e6', emit=.5))
text('SV OBERNICKEN', 0, 35.06, 7.83, .62, '#ffffff')

# ---------- Trainerbaenke ----------


def unterstand(name, farbe, hell):
    def b():                                             # offen nach -y, wird gedreht aufgestellt
        m, d = mat(farbe, .5), mat(hell, .5)
        box(0, .62, .12, 4.0, .08, 1.95, d, .03, seg=1)
        for s in (-1, 1):
            prism([(-.55, .1), (.62, .1), (.62, 2.1), (-.35, 2.1)], .07, m, (s * 2.0, 0, 0), (0, 0, 90), .015)
        box(0, .1, 2.06, 4.25, 1.35, .1, m, .04)
        box(0, -.56, 1.94, 4.25, .06, .3, '#fbf8f0', .02); text(name, 0, -.6, 2.09, .29, farbe)
        box(0, .05, 0, 3.9, 1.3, .05, mat('#c9b28c', noise=.1), .02)
        bench(0, .16, c='#c98a55', w=3.5)
        for i in range(4):
            cyl(-.5 + i * .16, .05, .5, .04, .19, mat(['#7fd0ff', '#ffffff', '#ff8fae', '#7fd0ff'][i], .3), bevel=.01, seg=14); cyl(-.5 + i * .16, .05, .69, .018, .05, '#39415c', seg=10)
        box(1.15, .1, .5, .46, .3, .3, m, .09); tube([(1.0, .1, .78), (1.08, .1, .92), (1.22, .1, .92), (1.3, .1, .78)], .014, '#39415c')
        box(-1.5, -.15, .05, .5, .4, .32, '#4a80c8', .03); box(-1.5, -.15, .37, .54, .44, .06, '#f4f6fa', .02)
    return fuse(neu(b), 'bank')


stell(unterstand('ROT', ROT, '#f08a78'), -6, -27, 180)
stell(unterstand('GRÜN', GRUEN, '#8fd09a'), 6, -27, 180)
for x, c in ((-10.2, ROT), (9.9, GRUEN)):               # Baelle im Netz, Huetchen
    def b(c=c):
        for dx, dy, z in [(-.24, 0, .115), (0, .05, .115), (.24, 0, .115), (-.12, -.19, .115), (.13, -.19, .115), (0, .27, .115), (-.12, -.05, .31), (.13, -.03, .31), (0, .14, .32), (0, 0, .5)]:
            football(dx, dy, z, .118)

        def sack(u, v):
            r = [.42, .45, .41, .35, .27, .18, .07, .05, .1]
            i = min(int(v * 8), 7)
            rr = r[i] + (r[i + 1] - r[i]) * (v * 8 - i)
            return math.cos(u * 6.2832) * rr, math.sin(u * 6.2832) * rr, .015 + v * .92
        netgrid(sack, 20, 14, .006, c)
    stell(fuse(neu(b), 'baelle'), x, -27.0)
for i, (x, y) in enumerate([(-11.2, -26.6), (-11.6, -26.9), (11.0, -26.7), (11.4, -27.1)]):
    box(x, y, 0, .3, .3, .03, '#ff7a1f', .01, i * 17); cyl(x, y, .03, .11, .34, mat('#ff7a1f', .5), r2=.025, seg=20); cyl(x, y, .16, .078, .08, '#ffffff', r2=.058, seg=20)

# ---------- Pflanzen und Haeuser als Formen ----------
B = [baumform(5.6, 1.5, seed=1), baumform(6.6, 1.75, '#4f9a36', ('#559f36', '#79bd46', '#3f8733'), seed=2), baumform(5.0, 1.35, '#6cb541', ('#74bd45', '#9ad357', '#569f38'), seed=3),
     baumform(8.2, 1.35, '#539c43', ('#58a046', '#7cbb57', '#44893c'), seed=4, schmal=1.7), baumform(6.0, 1.3, '#6cb04a', ('#82c255', '#a6d768', '#66a844'), stamm='#d9d2c6', seed=5, schmal=1.25)]
S = [buschform(.9, 11), buschform(1.15, 12, '#569f3e', ('#66b045', '#8dcb55', '#4c953a')), buschform(.8, 13, bluete=('#ff9fbc', '#ffffff', '#f27aa0')), buschform(1.0, 14, h=1.35)]
HE = [heckenform(seed=3), heckenform(seed=4)]
DA, DB, DC = ('#c4583f', '#be533b', '#c95e44'), ('#ab5440', '#a54f3c', '#b15a45'), ('#935a4c', '#8d5548', '#996051')
H = [hausform(9, 7, 5.4, '#f0e2d6', DA, '#3f8f88', seed=1), hausform(8, 6.5, 5.2, '#efc2aa', DB, '#fbf4e8', seed=2), hausform(10, 7.5, 5.6, '#cfe0dc', DA, '#b8584a', cols=4, seed=3, gaube=True),
     hausform(8.5, 7, 3.1, '#dde3e6', DC, '#5a8f5f', floors=1, seed=4, gaube=True), hausform(9, 7, 3.0, '#e8d0c0', DA, '#4f7fa8', floors=1, seed=5), hausform(8, 7, 3.2, '#c9d9e4', DB, '#fbf4e8', floors=1, seed=6)]
random.seed(7)


def haus(i, x, y, r):
    HAEUSER.append((x, y)); stell(H[i], x, y, r, z=gz(x, y) - .1)


HAEUSER = []
NIEDRIG = (3, 4, 5)
# Osten und Nordosten: das Dorf. In der Sichtachse Lotte -> Turm nur niedrige Haeuser
for x, reihe in ((82, [-48, -32, -16, 0, 16, 32, 50]), (95, [-55, -40, -24, -8, 8, 24, 40, 62, 78]), (109, [-46, -31, -15, 0, 16, 32, 46, 76, 92]), (126, [-54, -38, -20, -4, 13, 30, 48, 66, 84, 102])):
    for j, y in enumerate(reihe):
        w = math.degrees(math.atan2(y - 1, x - 51))
        niedrig = 22 < w < 72 or x < 90
        haus(random.choice(NIEDRIG) if niedrig else random.randrange(6), x + random.uniform(-1.5, 1.5), y + random.uniform(-1.5, 1.5), random.choice((-90, -90, 0)) + random.uniform(-7, 7))
# Norden, hinter der Tribuene
for y, reihe in ((52, [-52, -38, -23, -8, 7, 22, 37, 52, 63]), (67, [-60, -44, -30, -14, 0, 15, 30, 45, 60, 74]), (84, [-50, -35, -18, -3, 12, 28, 44, 61, 78])):
    for j, x in enumerate(reihe):
        haus(random.choice(NIEDRIG) if x > 45 else random.randrange(6), x + random.uniform(-1.5, 1.5), y + random.uniform(-1.5, 1.5), random.choice((0, 0, 90)) + random.uniform(-7, 7))
# Westen und Sueden: lockerer, mehr Gruen
for i, x, y, r in [(0, -78, -30, 90), (4, -76, -12, 94), (2, -80, 6, 88), (3, -76, 23, 90), (1, -80, 40, 86), (5, -95, -20, 90), (0, -97, 15, 95), (3, -96, 36, 90),
                   (3, -58, -58, 176), (0, -6, -56, 180), (5, 12, -58, 184), (2, 42, -55, 178), (4, 60, -50, 170), (1, -72, -64, 160), (3, 26, -70, 180), (0, -28, -74, 182), (4, 72, -68, 175)]:
    haus(i, x, y, r)

from e3c_turm import turm
_t = turm(0, 0)
bpy.context.view_layer.update()
_h = max((o.matrix_world @ Vector(c)).z for o in _t for c in o.bound_box)
_e = _t[0]
while _e.parent:
    _e = _e.parent
_e.location, _e.rotation_euler, _e.scale = (*TURM, gz(*TURM) - .1), (0, 0, math.radians(-34)), [TURMHOEHE / _h] * 3        # Vorderseite zu Lotte, feste Hoehe, egal wie der Turm gebaut ist
_n = {o for o in _t if o.parent is None and o is not _e}
assert not _n, 'Turm: Teile ohne gemeinsames Elternteil'

# Hecken: Sueden, Westen, Osten
for i in range(27):
    if i in (5, 6, 7, 8, 19, 20):                        # Durchgang zum Sportheim, Platz fuer den Kiosk
        continue
    stell(HE[i % 2], -52 + i * 3.9, -31.5, 180 * (i % 3 == 0), z=0)
for i in range(18):
    stell(HE[i % 2], -53.5, -31 + i * 3.9, 90 + 180 * (i % 3 == 0), z=0)
for i in range(18):
    stell(HE[i % 2], 63.5, -31 + i * 3.9, 90 + 180 * (i % 3 == 0), z=0, sz=1.12)


def frei(x, y, r):
    if any(math.hypot(x - a, y - b) < r for a, b in HAEUSER):
        return False
    if x > 52 and y > 0 and 36 < math.degrees(math.atan2(y - 1, x - 51)) < 62 and math.hypot(x - 51, y - 1) < 78:
        return False                                     # Blick von Lotte zum Turm
    return True


for x, y in [(-60, -36), (-50, -37), (-42, -36), (-34, -44), (-14, -38), (-5, -40), (3, -36.5), (12, -39), (18.5, -38), (31, -37), (38, -40), (46, -36), (54, -40), (62, -37),         # Sued
             (-58, -26), (-60, -17), (-58, -8), (-61, 1), (-58, 10), (-60, 19), (-58, 28), (-61, 37), (-52, 42),                                                                      # West
             (-44, 41), (-35, 39.5), (-28, 42), (-16, 40), (-10, 42.5), (9, 41.5), (17, 40), (27, 42), (35, 40), (45, 42), (-3, 44), (3.5, 43),                                    # Nord
             (68, -24), (68, -10), (70.5, 7), (69, 25), (66, -38), (74, -22), (75, -4), (88.5, 9), (102, -16), (102, 1), (102, 17), (74, -42), (102, -34), (116, 6), (116, -24),          # Ost
             (44, 60), (30, 60), (8, 60), (-15, 59), (-38, 60), (52, 76), (20, 76), (-6, 76), (-26, 76), (84, 86), (70, 84), (96, 88), (118, 58), (116, 74), (112, 38),
             (-88, -5), (-88, 24), (-70, -45), (-90, -42), (-70, 52), (-86, 56), (-46, -68), (-18, -64), (2, -72), (34, -62), (52, -66)]:
    if frei(x, y, 5.6):
        stell(random.choice(B), x + random.uniform(-.8, .8), y + random.uniform(-.8, .8), random.uniform(0, 360), random.uniform(.88, 1.18))
for _ in range(90):                                      # Buesche zwischen den Haeusern
    x, y = random.uniform(-100, 128), random.uniform(-70, 100)
    if not (-66 < x < 66 and -46 < y < 46) and frei(x, y, 6):
        stell(random.choice(S), x, y, random.uniform(0, 360), random.uniform(1, 1.7))
for i in range(26):                                      # Buesche am Tribuenenfuss (hinten) und an den Enden
    stell(S[i % 4], -50 + i * 4 + random.uniform(-1, 1), 37.3 + random.uniform(-.5, .8), random.uniform(0, 360), random.uniform(1, 1.4))
for x, y in [(-43, 30), (-44.5, 32.5), (-42.8, 34), (43, 30.5), (44.6, 33), (47, 31), (-50.5, -28), (-50.8, 27), (50, -28.6), (56, -28), (59, -21), (60.5, 26), (57, 31), (52, 34)]:
    stell(random.choice(S), x, y, random.uniform(0, 360), random.uniform(.9, 1.3))
# Ballfangnetz hinter dem roten Tor
for i in range(8):
    cyl(-50, -14 + i * 4, 0, .05, 4.2, '#3c7f5c', seg=10)
netgrid(lambda u, v: (-50, -14 + 28 * u, .1 + 4.0 * v), 112, 16, .005, '#5aa07c')
tube([(-50, -14, 4.2), (-50, 14, 4.2)], .03, '#3c7f5c')

# ---------- Sportheim und Kiosk im Sueden, Flutlicht ----------


def sportheim():
    box(0, 0, 0, 14, 7, 3.4, mat('#f1e2cd', .9, noise=.05), .03); box(0, 0, 0, 14.1, 7.1, .7, mat('#b06a4c', .9), .02)
    for s in (-1, 1):
        for i in range(6):
            k = (i + .5) / 6
            o = box(0, 0, 0, 15.2, .92, .14, mat(DA[(i + (s > 0)) % 3], .85), 0)
            o.location = (0, s * 4.4 * (1 - k), 3.4 + 2.2 * (k - .06)); o.rotation_euler = (-s * (math.atan2(2.2, 4.4) + .03), 0, 0)
    prism([(-3.5, 0), (3.5, 0), (0, 1.9)], 14, mat('#f1e2cd', .9), (0, 0, 3.4), (0, 0, 90))
    for x in (-5, -2.4, 2.6, 5.2):
        window(x, -3.53, 1.1, 1.5, 1.35, glass='#8fc4e0')
    box(.1, -3.54, 0, 1.3, .1, 2.3, mat('#2f7f78', .6), .02); box(.1, -3.56, 0, 1.5, .06, 2.42, '#fbf4e8', .02)
    box(0, -3.6, 2.62, 5.4, .1, .62, '#fbf6ea', .03); text('SPORTHEIM', 0, -3.67, 2.93, .62, '#2f7f78')


stell(fuse(neu(sportheim), 'heim'), -25, -37.4, 180)


def kiosk():
    box(0, 0, 0, 3.4, 2.2, 2.6, mat('#e9f0ec', .8), .04); box(0, -1.13, .0, 3.42, .06, 1.0, mat('#d9584a', .7), .01)
    box(0, -1.1, 1.05, 2.8, .1, 1.1, mat('#6b5248', .8), 0); box(0, -1.25, .98, 3.1, .5, .07, '#fbf4e8', .02)
    for i in range(8):
        o = box(-1.57 + i * .45, -1.6, 2.2, .45, 1.15, .05, ['#d9584a', '#fbf6ea'][i % 2], .01); o.rotation_euler = (math.radians(18), 0, 0)
    box(0, -1.2, 2.72, 2.8, .1, .62, '#fbf6ea', .03); box(0, 0, 2.6, 3.9, 2.7, .14, '#d9584a', .03); text('BRATWURST', 0, -1.27, 3.03, .43, '#d9584a')
    for i in range(5):
        cyl(-1.1 + i * .3, -1.25, 1.05, .035, .2, ['#d9382f', '#fbf6ea'][i % 2], seg=10)


stell(fuse(neu(kiosk), 'kiosk'), 24, -31.6, 180)


def mast():
    cyl(0, 0, 0, .14, 12, '#8b93a8', r2=.08, seg=14); box(0, -.05, 12, 2.4, .3, 1.0, '#59617a', .04)
    for i in range(6):
        cyl(-.75 + (i % 3) * .75, -.25, 12.13 + (i // 3) * .45, .19, .12, mat('#fff7e4', emit=.6), rot=(90, 0, 0), seg=16)


m_ = fuse(neu(mast), 'mast')
for x, y, r in [(-34, 36, 0), (34, 36, 0), (-34, -29, 180), (34, -29, 180)]:
    stell(m_, x, y, r)

# ---------- Lottes Winkel hinter dem gruenen Tor ----------
holz, holz2 = mat('#a77f5c', .9, noise=.2, noise_scale=5, wood=True), mat('#8f6a4c', .9, noise=.25, noise_scale=6)


def zaun(a, b):
    """Niedriger Weidezaun: Rundpfosten, zwei Stangen."""
    n = max(1, round(math.dist(a, b) / 1.55))
    P = [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]
    for x, y in P:
        cyl(x, y, -.1, .06, .95 + random.uniform(-.03, .03), holz2, r2=.052, seg=14, bevel=.012, rot=(random.uniform(-1.5, 1.5), random.uniform(-1.5, 1.5), 0))
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        for z in (.36, .68):
            stab((x0, y0, z + random.uniform(-.02, .02)), (x1, y1, z + random.uniform(-.02, .02)), .036, holz, .03)


zaun((56, -6), (56, 8)); zaun((47.6, 8), (56, 8)); zaun((51.5, -6), (56, -6))


def stamm():
    n, L, r = 26, 2.5, .235
    V = []
    for j in range(9):                                   # knorrige Rolle entlang x
        for i in range(n):
            a = i / n * 6.2832
            q = r * (1 + .05 * math.sin(3 * a + j) + .035 * math.sin(7 * a + 2 * j) + random.uniform(-.012, .012)) * (1 + .05 * math.cos(j * .8))
            V.append((-L / 2 + L * j / 8, math.cos(a) * q, r * .96 + math.sin(a) * q))
    F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(8) for i in range(n)]
    o = mesh(V, F, mat('#8b6346', .95, noise=.35, noise_scale=7, bump=.7, wood=True))
    for p in o.data.polygons:
        p.use_smooth = True
    for s in (-1, 1):                                    # helle Schnittflaechen mit Jahresringen
        for k, (q, c) in enumerate([(.225, '#dcb68c'), (.17, '#c99c70'), (.155, '#dcb68c'), (.1, '#c99c70'), (.085, '#dcb68c'), (.03, '#b98a60')]):
            cyl(0, 0, 0, q, .012 + k * .004, mat(c, .9), seg=30, rot=(0, 90, 0)).location = (s * (L / 2 + .002), 0, r * .97)
    stab((.45, -.1, .36), (.53, -.27, .47), .05, holz2, .042)
    for x, a in ((-.7, .5), (-.3, -.9), (.8, .2)):       # Moos
        ball(x, .16, .36, .13, mat('#6f9f3f', 1, noise=.3), (1.5, .7, .45), .3, 3)


stell(fuse(neu(stamm), 'stamm'), *LOG, -12)
# Der Baum: kraeftiger Stamm, Aeste, luftige Krone (ab 2,5 m, darunter bleiben die Koepfe frei)


def lottebaum():
    rin = mat('#8a6246', .95, noise=.35, noise_scale=8, bump=.6)
    cyl(0, 0, -.1, .21, 3.2, rin, r2=.14, seg=24); cyl(0, 0, -.05, .34, .4, rin, r2=.2, seg=24)
    for i in range(7):
        a = i * .9 + .2
        stab((math.cos(a) * .14, math.sin(a) * .14, .22), (math.cos(a) * .55, math.sin(a) * .55, -.04), .075, rin, .02)
    for a, z, l in ((.3, 2.0, 1.5), (2.2, 2.3, 1.4), (3.9, 1.9, 1.5), (5.3, 2.4, 1.3)):
        stab((0, 0, z), (math.cos(a) * l, math.sin(a) * l, z + 1.35), .085, rin, .04)
    K = [(0, 0, 4.7, 1.5), (.1, .1, 5.6, 1.1)] + [(math.cos(i * .785) * 1.5, math.sin(i * .785) * 1.5, 3.75 + (.55 if i % 2 else 0) + random.uniform(-.1, .1), random.uniform(.78, 1.0)) for i in range(8)]
    ku = [ball(x, y, z, r, mat('#5fab3c', .95, noise=.15, noise_scale=3), lumpy=.28, sub=3) for x, y, z, r in K]
    blaetter(ku, .13, 1.25, ('#66b23e', '#92d054', '#4c973a'), 9)


stell(fuse(neu(lottebaum), 'lottebaum'), *BAUM, 20)
stell(B[4], 60.2, -9.5, 40, .9)
for x, y, i, s in [(57.6, -8.2, 2, .8), (58.0, 9.6, 2, .9), (50.4, 9.3, 0, .8), (59.8, 4.2, 1, .75), (60.4, -1.2, 0, .8), (55.3, 9.6, 1, .6), (49.0, -8.0, 3, .75)]:
    stell(S[i], x, y, x * 40, s)


def wild(x, y):                                          # Halmhoehe: um Lotte kurz, an Zaun, Stamm und Baum hoeher
    q = np.minimum.reduce([abs(x - 56) + np.maximum(0, abs(y - 1) - 7), abs(y - 8), np.where(x > 51.3, abs(y + 6), 9), abs(np.hypot(x - BAUM[0], y - BAUM[1]) - .3) + .1,
                           abs((y - LOG[1]) + .21 * (x - LOG[0])) + np.maximum(0, abs(x - LOG[0]) - 1.2) + .15])
    e = np.clip(1.15 - q / .9, 0, 1)
    fl = .5 + .5 * np.sin(x * 2.1 + np.sin(y * 1.7) * 1.3) * np.cos(y * 1.9 + x * .6)
    return .75 + 1.9 * e * (.5 + .5 * fl) + .35 * fl


unterm = lambda x, y: (abs((y - LOG[1]) + .21 * (x - LOG[0])) < .2) & (abs(x - LOG[0]) < 1.2)
W1, W2, W3 = grasmat('#4b9a36', '#569f38', .5, h=.14, spitze='#84c44c'), grasmat('#5aa83a', '#4b9634', .5, h=.16, spitze='#9dcf5a'), grasmat('#4c8f37', '#569c3a', .5, h=.18, spitze='#80c74e')
for m, p, b in ((W1, 620, .0085), (W2, 420, .0085), (W3, 170, .012)):
    halme(46.75, -7, 57.2, 9.2, p, .085, m, b, 2, wild, unterm, schatten=m is W3)
halme(57.2, -9, 62.6, 13, 210, .15, W1, .013, 2); halme(57.2, -9, 62.6, 13, 120, .17, W2, .013, 2)
halme(47.5, 9.2, 57.2, 14, 190, .15, W1, .013, 2)


def bluete(c, mitte, r=.032, n=7):
    T = [ball(0, 0, .012, r * .42, mat(mitte, .9), (1, 1, .6), sub=2)]
    for i in range(n):
        a = i * 6.2832 / n
        o = ball(math.cos(a) * r * .85, math.sin(a) * r * .85, .004, r * .62, mat(c, .85), (1, .55, .16), sub=2); o.rotation_euler = (0, 0, a); T.append(o)
    return T


def blume(i, c, mitte, h, r):
    T = bluete(c, mitte, r)
    for o in T:
        o.location.z += h
    T.append(stab((0, 0, 0), (0, 0, h), .0045, mat('#4d9a3a'), seg=6))
    for s in (-1, 1):
        o = ball(s * .022, 0, h * .35, .03, mat('#5aa83a'), (1, .35, .2), sub=2); o.rotation_euler = (0, -s * .8, 0); T.append(o)
    return fuse(T, 'blume')


BL = [blume(i, c, m, h, r) for i, (c, m, h, r) in enumerate([('#ffffff', '#e8a07a', .2, .036), ('#ffffff', '#e8a07a', .15, .032), ('#f58fb4', '#a84a72', .22, .036), ('#a98be0', '#5c479a', .25, .034), ('#e9503f', '#3a2a35', .28, .042), ('#8fb8f0', '#46609a', .18, .03)])]
random.seed(31)
for _ in range(105):                                      # Blumen in kleinen Gruppen, vor allem am Rand
    x, y = random.uniform(47.2, 57.4), random.uniform(-6.8, 9)
    if math.hypot(x - 51, y - 1) < 1.5 and random.random() < .75:
        continue
    f = random.choice(BL)
    for _ in range(random.randint(2, 6)):
        a, b = x + random.gauss(0, .3), y + random.gauss(0, .3)
        if not bool(unterm(np.array(a), np.array(b))) and a > 46.9:
            stell(f, a, b, random.uniform(0, 360), random.uniform(.75, 1.2), z=0).rotation_euler.x = random.uniform(.0, .5) * random.choice((-1, 1))
for _ in range(200):                                     # Wiese jenseits des Zauns
    f = random.choice(BL)
    x, y = random.choice(((random.uniform(56.5, 62), random.uniform(-9, 13)), (random.uniform(47.5, 57), random.uniform(8.6, 13.5))))
    stell(f, x, y, random.uniform(0, 360), random.uniform(.8, 1.1), z=0)
# Feldweg zwischen Wiese und Hecke
wg = [(58.9 + math.sin(y * .13) * .5, y) for y in np.linspace(-46, 46, 60)]
mesh([p for x, y in wg for p in ((x - .55 + 0, y, .004), (x + .55, y, .004))], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(59)], mat('#d8bd94', .95, noise=.12, noise_scale=2.5))

# Waeldchen und Baumgruppen auf den Wiesen bis zu den Huegeln (einfache Baeume)


def fernbaum(c, seed):
    random.seed(seed)
    T = [cyl(0, 0, -1, .3, 3.5, '#84573a', seg=8)]
    for i in range(5):
        a = i * 1.257
        T.append(ball(math.cos(a) * 1.3 * (i > 0), math.sin(a) * 1.3 * (i > 0), (5.6 if i == 0 else 4.1 + .5 * (i % 2)), random.uniform(1.5, 2.0), mat(c, .95, noise=.25, noise_scale=2), lumpy=.3, sub=2))
    return fuse(T, 'fern')


FB = [fernbaum(c, i) for i, c in enumerate(('#5fae40', '#53a13b', '#74bb4c'))]
random.seed(5)
for g in range(46):
    a, d = g / 46 * 6.2832 + random.uniform(-.05, .05), random.uniform(128, 215)
    cx, cy, n = 10 + math.cos(a) * d, 10 + math.sin(a) * d, random.randint(3, 8)
    for _ in range(n):
        x, y = cx + random.gauss(0, 9), cy + random.gauss(0, 6)
        if frei(x, y, 7):
            stell(random.choice(FB), x, y, random.uniform(0, 360), random.uniform(.8, 1.35))

# ---------- Huegel und Wolken ----------
for ang in range(0, 360, 24):
    huegel(ang + 5, 262, 80, random.uniform(15, 21), random.choice(['#8cc468', '#82bb63', '#98cd72']))
for ang in range(0, 360, 20):
    huegel(ang, 375, 105, random.uniform(27, 38), random.choice(['#9dc6b0', '#94bdb2', '#a9cfb6']), .3)
wo = mat('#fff8f0', 1, emit=.8)
for ang, el, s in [(14, 15, 15), (33, 11, 11), (74, 19, 17), (92, 11, 13), (112, 17, 15), (138, 12, 14), (163, 19, 16), (186, 12, 15), (214, 18, 14), (240, 12, 16), (268, 17, 14), (292, 11, 14), (318, 18, 16), (344, 11, 12)]:
    a, d = math.radians(ang), 380
    for i in range(7):
        k = i - 3
        ball(math.cos(a) * d + k * math.sin(a) * s * .75, math.sin(a) * d - k * math.cos(a) * s * .75, d * math.tan(math.radians(el)) + random.uniform(0, .25) * s, s * (1.0 - abs(k) * .19) * random.uniform(.85, 1.1), wo, (1, 1, .72), lumpy=.1, sub=3)

# ---------- Licht ----------
light_day(sun=(58, 0, -46), power=4.1, sky='#5fb1f0', sky2='#ffe6bd', ambient=.8, warm='#ffd296', soft=2.2)
for _n in bpy.context.scene.world.node_tree.nodes:       # Himmel: warmer Saum, dann schnell klares Blau (sonst wird die Mischung grau)
    if _n.type == 'VALTORGB':
        _n.color_ramp.elements[1].position = .5
        for _q, _c in ((.07, '#f3ecd6'), (.2, '#b4dcf4')):
            _n.color_ramp.elements.new(_q).color = rgb(_c)
# Aufhellung ohne Schatten von Nordosten: sonst laegen alle Nord- und Ostseiten (Trainerbaenke, Banden, Netzseite) im Dunkeln
_l = bpy.data.lights.new('hell', 'SUN')
_l.energy, _l.color, _l.use_shadow = 1.15, rgb('#ffe6c8')[:3], False
_o = bpy.data.objects.new('hell', _l)
_o.rotation_euler = [math.radians(v) for v in (68, 0, 140)]
bpy.context.scene.collection.objects.link(_o)

_a = {'rottor': (-44.4, 0, 0), 'gruentor': (44.4, 0, 0), 'mitte': (0, 0, 0), 'elfer_rot': (-34, 0, 0), 'elfer_gruen': (34, 0, 0), 'trainer': (-6, -25.6, 0), 'trainerin': (6, -25.6, 0), 'lotte': LOTTE,
      'du_frage': (50.1, 1.5, 0), 'stamm': (LOG[0], LOG[1], .46), 'pfosten': (47.6, 4.6, 0), 'turm': (*TURM, 0)}
for _i in range(7):
    _a['stufe%d' % _i] = (3, *stufe(_i))
camera((0, -60, 27), (0, 1, 0), 21.5)
render('e3c_sportplatz', 'a', _a, exposure=-.05)
