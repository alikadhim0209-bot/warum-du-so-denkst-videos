"""Folge 17, gemeinsame Helfer fuer e17_zimmer, e17_ort, e17_tuer, e17_foto, e17_kino. Keine eigene Kulisse.
Fahrten: weg(a, za, b, zb, linse, n) = gerade Fahrt a -> b, um 25 % ueber b hinaus verlaengert. Geplanter Weg in der Engine also k.weg([0, .8]); .8 bis 1 ist Reserve.
Probe mit Testpuppen statt Fahrt: E11_PROBE=<ordner> [E11_EINS=1] [E11_LEER=1] [E11_PX=960] python3 sets/<set>.py --view <v> --fahrt <v>_<id>"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e15_klein import *
import e15_klein as E15
import e11_bhilfe as BH
import e11_ahilfe as ah
import bl
import numpy as np

DU17, MAMA17, HARMS17, ALT17, PAPA17 = (1.45, '#f2c23c'), (1.7, '#c2334d'), (1.85, '#4f7f4a'), (1.78, '#6a5a7a'), (1.82, '#3f6fa8')
RES = .25


def weg(a, za, b, zb, linse, n=3, l2=None):
    e = tuple(q + (q - p) * RES for p, q in zip(a, b)); ze = tuple(q + (q - p) * RES for p, q in zip(za, zb))
    return zug(a, za, e, ze, linse, n, None if l2 is None else l2 + (l2 - linse) * RES)


def start(seed=17, bounces=6):
    G.clear(); LOCH.clear(); ANK.clear(); reset(seed); random.seed(seed); fein(); bpy.context.scene.cycles.max_bounces = bounces


def fertig(satz, v, cam, exp=0.):
    q = os.environ.get('E15_BLICK')                                     # freier Blick: x,y,z,zx,zy,zz,linse
    if q:
        q = [float(a) for a in q.split(',')]; cam = (q[:3], q[3:6], q[6])
    camera(*cam)
    bl.render(satz, v, dict(ANK), exposure=exp, samples=int(os.environ.get('E15_S', 0)) or None)


def ansicht(alle):
    v = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
    return [q for q in alle if v in (None, q)]


# ---------- Waesche und Stoff ----------
def stoff(c, c2=None, art=0, s=.06):
    """Baumwolle; art 0 einfarbig, 1 Ringel, 2 Karo, 3 Tupfen. Muster haengt am Stueck, nicht an der Welt."""
    if not c2 or not art:
        return K_stoff(c)
    k = K('muster'); p = k.n('SeparateXYZ'); k.l(k.n('TexCoord').outputs['Object'], p.inputs[0]); p = p.outputs
    w = lambda q: k.r('GREATER_THAN', k.r('SINE', k.r('MULTIPLY', q, 3.1416 / s)), 0.)
    if art == 1:
        f = w(p[1])
    elif art == 2:
        f = k.r('MULTIPLY', k.r('ADD', w(p[0]), w(p[1])), .5)
    else:
        f = k.r('GREATER_THAN', k.r('MULTIPLY', k.r('SINE', k.r('MULTIPLY', p[0], 3.1416 / s)), k.r('SINE', k.r('MULTIPLY', p[1], 3.1416 / s))), .72)
    col = k.mix(f, rgb(c), rgb(c2)); col = k.mix(k.rampe(k.rauschen(3, 5), (.4, 0.), (.72, .3)), col, (0., 0., 0., 1.))
    k.l(col, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .95; k.b.inputs['Sheen Weight'].default_value = .25
    E15._bump(k, k.r('ADD', k.rauschen(210, 2), k.rauschen(6, 4)), .28, .004)
    return k.m


def knaeuel(x, y, z, r, m, seed=1, flach=.55, laenge=1.3):
    """Zusammengeworfenes Kleidungsstueck: Kugel mit Falten, unten flach aufliegend."""
    from mathutils import noise as mn
    o = ball(0, 0, 0, r, m, sub=5); rr = random.Random(seed); d = Vector((rr.uniform(-40, 40), rr.uniform(-40, 40), rr.uniform(-40, 40)))
    for v in o.data.vertices:
        q = v.co / r; f = 1 - abs(mn.noise(q * 1.5 + d)) * 1.5; g = 1 - abs(mn.noise(q * 3.4 + d * 1.7)) * 1.6
        k = .82 + .2 * f + .11 * g; c = q * (r * k); c.x *= laenge; c.z = c.z * flach
        c.z = max(c.z, -.32 * r * flach - .012 * f); v.co = c
    o.location = (x, y, z + .32 * r * flach + .006); o.rotation_euler = (0, 0, rr.uniform(0, 6.28)); return o


def hemd(m, m2=None, s=1., seed=1, lang=False):
    """T-Shirt flach auf dem Boden, faltig; Mitte im Ursprung, Kragen nach +y."""
    from mathutils import noise as mn
    a = [(-.2, -.3), (.2, -.3), (.19, .08), (.3, .0), (.36, .1), (.2, .27), (.08, .3), (0, .265), (-.08, .3), (-.2, .27), (-.36, .1), (-.3, .0), (-.19, .08)]
    if lang:
        a = [(-.2, -.3), (.2, -.3), (.19, .08), (.4, -.16), (.47, -.1), (.27, .24), (.08, .3), (0, .265), (-.08, .3), (-.27, .24), (-.44, -.13), (-.38, -.19), (-.19, .08)]
    return lappen(a, m, s, seed)


def hose(m, s=1., seed=2, kurz=False):
    u = -.12 if kurz else -.5
    return lappen([(-.24, u), (-.05, u), (-.005, .06), (.04, u - .02), (.24, u + .03), (.2, .3), (-.2, .3)], m, s, seed)


def lappen(P, m, s, seed):
    """Umriss (x, y) als dicker, welliger Stoff."""
    from mathutils import noise as mn
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x * s, y * s, 0)) for x, y in P])
    bmesh.ops.triangulate(bm, faces=[f])
    for _ in range(5):
        L = [e for e in bm.edges if e.calc_length() > .035]
        if not L:
            break
        bmesh.ops.subdivide_edges(bm, edges=L, cuts=1); bmesh.ops.triangulate(bm, faces=bm.faces[:])
    d = Vector((seed * 7.7, seed * 3.1, 0))
    for v in bm.verts:
        q = v.co; h = max(0, 1 - abs(mn.noise(q * 5 + d)) * 2.6) * .034 + max(0, 1 - abs(mn.noise(q * 11 + d * 2)) * 3) * .014
        v.co.z = h + .006; v.co.x += .02 * mn.noise(q * 6 + d * 3); v.co.y += .02 * mn.noise(q * 6 + d * 4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); me = bpy.data.meshes.new('lappen'); bm.to_mesh(me); bm.free()
    bl._smooth(me); o = lk(bpy.data.objects.new('lappen', me), m); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .007; q.offset = 1; return o


def socke_(m, m2, s=1., seed=1):
    """Einzelne Socke, liegt flach. Farben nie wie DUs gesuchte Socke (creme mit rot)."""
    o = lappen([(-.045, .16), (.045, .16), (.045, -.03), (.12, -.07), (.13, -.11), (.1, -.14), (-.02, -.14), (-.05, -.09)], m, s, seed); o2 = lappen([(-.052, .085), (.052, .085), (.05, .168), (-.05, .168)], m2, s, seed); o2.location.z += .006; return [o, o2]


def welt_ohne_mis():
    """Himmelslicht nur ueber gestreute Strahlen: unsichtbare Blenden (visible_diffuse aus) nehmen es dann nicht weg."""
    w = bpy.context.scene.world
    w.cycles.sampling_method = 'NONE'


# ---------- Pflanzen ----------
def blattform(art='rund'):
    """Umriss eines Blatts in der xy-Ebene, Stiel im Ursprung, Laenge 1 nach +y; (x, y, Hoehe)."""
    if art == 'gurke':                                                  # fuenf stumpfe Zipfel
        P = [(0, .06), (.2, -.06), (.44, .04), (.4, .24), (.6, .42), (.42, .56), (.38, .74), (.2, .76), (0, 1.0)]
    else:
        P = [(0, 0), (.2, .2), (.27, .48), (.17, .8), (0, 1.0)]
    R = [(x, y, .16 * abs(x) - .22 * y * y + .1 * y) for x, y in P]
    return R + [(-x, y, z) for x, y, z in R[-2:0:-1]], (0, .42, -.02)


def blaetter(P, N, S, cols, seed=1, art='rund', rough=.6, streu=.5):
    """Viele einzelne Blaetter: P (n, 3) Orte, N (n, 3) Richtung nach aussen, S (n,) Groesse. Je Farbe ein Netz."""
    rng = np.random.default_rng(seed); P, N, S = np.asarray(P, float), np.asarray(N, float), np.asarray(S, float); n = len(P)
    F_, m_ = blattform(art); B = np.array([m_] + F_); k = len(B)
    N = N + rng.normal(0, streu, (n, 3)); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    t = rng.normal(0, 1, (n, 3)); t -= N * (t * N).sum(1)[:, None]; t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9; b = np.cross(t, N)
    V = P[:, None] + S[:, None, None] * (B[None, :, 0:1] * b[:, None] + B[None, :, 1:2] * t[:, None] + B[None, :, 2:3] * N[:, None])
    T = np.array([(0, 1 + i, 1 + (i + 1) % (k - 1)) for i in range(k - 1)]); c = rng.integers(0, len(cols), n); O = []
    for j, q in enumerate(cols):
        w = V[c == j]
        if len(w):
            f = (T[None] + (np.arange(len(w)) * k)[:, None, None]).reshape(-1, 3)
            O.append(ah.roh(w.reshape(-1, 3), f, mat(q, rough, noise=.16, noise_scale=5) if isinstance(q, str) else q, 3, 'blatt', True))
    return O


def kugelpunkte(rng, n):
    v = rng.normal(0, 1, (n, 3)); return v / np.linalg.norm(v, axis=1)[:, None]


def obstbaum(x, y, z, hoch=4.5, breit=1.6, cols=('#6fa63f', '#5a9135', '#84b84c', '#4b7f30'), aepfel=26, apfel='#a9c24a', dicht=150, blatt=.2, seed=3):
    """Apfelbaum: krummer Stamm, Aeste, Krone aus einzelnen Blaettern."""
    rr = random.Random(seed); rng = np.random.default_rng(seed); rm = ah.holz('#7a5c44', None, 'z', .95, .5); K_ = []
    ast = lambda P, r0, r1: BH._dicht(P, r0, r1, rm) if hasattr(BH, '_dicht') else __import__('e10_g1hilfe')._dicht(P, r0, r1, rm)
    h0 = hoch * .36; ast([(x, y, z - .3), (x + .05, y, z + h0 * .5), (x - .05, y + .03, z + h0), (x + .1, y, z + hoch * .7)], .2, .07)
    for i in range(7):
        a = i * .9 + rr.uniform(-.2, .2); R = breit * rr.uniform(.45, .72); q = (x + math.cos(a) * R, y + math.sin(a) * R, z + hoch * rr.uniform(.55, .76))
        ast([(x, y, z + h0 * rr.uniform(.8, 1.1)), (x + math.cos(a) * R * .5, y + math.sin(a) * R * .5, z + hoch * .5), q], .075, .025); K_.append((*q, breit * rr.uniform(.4, .52)))
    K_ += [(x, y, z + hoch * .8, breit * .52), (x + .1, y - .1, z + hoch * .64, breit * .58)]
    PP, NN = [], []; km = mat(ton(cols[1], .62), 1, noise=.3, noise_scale=3)
    for a, b, c, r in K_:
        ball(a, b, c, r * .8, km, lumpy=.3, sub=3); n = int(dicht * r * r * 12.5); v = kugelpunkte(rng, n); PP.append(v * (r * rng.uniform(.74, 1.1, (n, 1))) + (a, b, c)); NN.append(v)
    PP, NN = np.concatenate(PP), np.concatenate(NN); blaetter(PP, NN, rng.uniform(.7, 1.2, len(PP)) * blatt, cols, seed, streu=.7)
    for i in range(aepfel):
        a, b, c, r = K_[i % len(K_)]; v = kugelpunkte(rng, 1)[0]; v[1] = -abs(v[1]); ball(a + v[0] * r * 1.03, b + v[1] * r * 1.03, c + v[2] * r * .9, .055, mat(apfel, .4, noise=.2), sub=3)
    return K_


def lattenzaun17(P, z, h=1.1, farbe='#f2ead8', seed=4, luecke=None):
    """Lattenzaun durch die Punkte P [(x, y), ...]; z(x, y) = Boden. Spitze Latten, keine genau gleich."""
    rr = random.Random(seed); L, m = [], ah.holz(farbe, None, 'z', .8, .5)
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        l = math.dist((x0, y0), (x1, y1)); w = math.degrees(math.atan2(y1 - y0, x1 - x0)); n = int(l / .15)
        for i in range(n):
            u = (i + .5) / n; x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u; q = h * rr.uniform(.95, 1.03)
            if luecke and abs(i - luecke) < 1:
                continue
            L.append((x, y - .03, z(x, y) + .06, .095, .024, q - .06, w, rr.uniform(-1.2, 1.2), rr.uniform(-1.6, 1.6)))
            L.append((x, y - .03, z(x, y) + q - .035, .066, .024, .066, w, 0, 45))
        for u in np.linspace(0, 1, max(2, int(l / 2) + 1)):
            x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u; L.append((x, y + .05, z(x, y) - .2, .1, .1, h + .1, w))
        for q in (.28, .8):
            k = max(1, int(l / 2))
            for i in range(k):
                a, b = i / k, (i + 1) / k; xa, ya, xb, yb = x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b
                za, zb = z(xa, ya), z(xb, yb); L.append(((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2 + h * q, l / k + .01, .035, .08, w, 0, -math.degrees(math.atan2(zb - za, l / k))))
    return ah.kisten(L, m, .006, 'zaun', seed)


# ---------- Nass links, trocken rechts ----------
def nass_links(m, wo=None, dunkel=.6, glatt=.16, tropfen=.0, staub=0., staubfarbe='#d8c198', sch=(.03, .55)):
    """Material nachtraeglich an der Ebene x = 0 teilen: links nass (dunkler, glatt, spiegelnd, dazu Tropfen), rechts trocken (dazu Staub). wo(k, p) = Maske 0..1, z. B. nur aussen."""
    if m is None or m.get('geteilt') or not m.use_nodes:
        return
    m['geteilt'] = 1; k = K.__new__(K); k.m = m; k.t = m.node_tree; k.b = next((n for n in k.t.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if k.b is None or k.b.inputs['Emission Strength'].default_value > 1 or k.b.inputs['Alpha'].default_value < .5:
        return
    p = E15._pos(k); f = k.r('LESS_THAN', p[0], 0.); t = k.r('SUBTRACT', 1., f)
    if wo:
        q = wo(k, p); f = k.r('MULTIPLY', f, q); t = k.r('MULTIPLY', t, q)
    def quelle_(n):
        s = k.b.inputs[n]; return s.links[0].from_socket if s.is_linked else (tuple(s.default_value) if n == 'Base Color' else s.default_value)
    c, r = quelle_('Base Color'), quelle_('Roughness')
    d = k.mix(1., c, (dunkel, dunkel * 1.02, dunkel * 1.08, 1.), 'MULTIPLY')
    if staub:
        c = k.mix(k.r('MULTIPLY', k.rampe(k.rauschen(2.2, 6), (.3, .35), (.7, 1.)), staub), c, rgb(staubfarbe))
    k.l(k.mix(f, c, d), k.b.inputs['Base Color'])
    trocken = k.r('MAXIMUM', r, .62 if staub else 0.); nr = k.r('ADD', glatt, k.r('MULTIPLY', k.rauschen(3, 3), .12))
    k.l(k.r('ADD', k.r('MULTIPLY', trocken, k.r('SUBTRACT', 1., f)), k.r('MULTIPLY', nr, f)), k.b.inputs['Roughness'])
    if tropfen:                                                          # stehende Tropfen als Relief
        v = k.n('TexVoronoi'); v.inputs['Scale'].default_value = 34.; k.l(k.n('NewGeometry').outputs['Position'], v.inputs['Vector'])
        h = k.r('MULTIPLY', k.rampe(v.outputs['Distance'], (.12, 1.), (.34, 0.)), f); b = k.n('Bump'); b.inputs['Strength'].default_value = tropfen; b.inputs['Distance'].default_value = .004
        n = k.b.inputs['Normal']
        if n.is_linked:
            k.l(n.links[0].from_socket, b.inputs['Normal'])
        k.l(h, b.inputs['Height']); k.l(b.outputs[0], n)


def himmel_geteilt(nass, trocken, k_=.8, rand=.05):
    """Himmel: Richtung x < 0 Regenwolken, x > 0 blau. nass, trocken = Stufen [(Hoehe, Farbe)]."""
    w = bpy.data.worlds.new('teil'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); N = lambda q: t.nodes.new('ShaderNode' + q); L = t.links.new
    tc, sp, out, bg, lp, mx = N('TexCoord'), N('SeparateXYZ'), N('OutputWorld'), N('Background'), N('LightPath'), N('Mix'); L(tc.outputs['Generated'], sp.inputs[0]); F_ = []
    for st in (nass, trocken):
        r = N('ValToRGB'); e = r.color_ramp.elements
        while len(e) < len(st):
            e.new(.5)
        for q, (p, c) in zip(e, st):
            q.position = p
        for q, (p, c) in zip(e, st):
            q.color = rgb(c)
        L(sp.outputs['Z'], r.inputs[0]); F_.append(r.outputs[0])
    ns = N('TexNoise'); ns.inputs['Scale'].default_value = 3.4; ns.inputs['Detail'].default_value = 6; mp = N('Mapping'); mp.inputs['Scale'].default_value = (1, 1, 2.6); L(tc.outputs['Generated'], mp.inputs[0]); L(mp.outputs[0], ns.inputs['Vector'])
    mr_name = 'grenze'; wr = N('ValToRGB'); wr.color_ramp.elements[0].position = .36; wr.color_ramp.elements[1].position = .66; wr.color_ramp.elements[0].color = (.62, .64, .7, 1); wr.color_ramp.elements[1].color = (1.12, 1.12, 1.12, 1); L(ns.outputs[0], wr.inputs[0])
    m0 = N('Mix'); m0.data_type = 'RGBA'; m0.blend_type = 'MULTIPLY'; m0.inputs[0].default_value = 1.; L(F_[0], m0.inputs[6]); L(wr.outputs[0], m0.inputs[7])
    ad, mr = N('Math'), N('MapRange'); ad.operation = 'MULTIPLY_ADD'; L(ns.outputs[0], ad.inputs[0]); ad.inputs[1].default_value = rand * 1.6; ad.inputs[2].default_value = -rand * .8; a2 = N('Math'); L(ad.outputs[0], a2.inputs[0]); L(sp.outputs['X'], a2.inputs[1])
    mr.name = mr_name; L(a2.outputs[0], mr.inputs['Value']); mr.inputs['From Min'].default_value = -rand * .35; mr.inputs['From Max'].default_value = rand * .35
    m1 = N('Mix'); m1.data_type = 'RGBA'; L(mr.outputs['Result'], m1.inputs[0]); L(m0.outputs[2], m1.inputs[6]); L(F_[1], m1.inputs[7]); L(m1.outputs[2], bg.inputs['Color'])
    mx.data_type = 'FLOAT'; mx.inputs[2].default_value = k_; mx.inputs[3].default_value = 1.; L(lp.outputs['Is Camera Ray'], mx.inputs[0]); L(mx.outputs[0], bg.inputs['Strength']); L(bg.outputs[0], out.inputs[0])


def himmelsgrenze(x, rand=.025):
    """Wolkenkante am Himmel verschieben: Richtung x (0 = genau an der Kante, .9 = fast alles grau)."""
    n = bpy.context.scene.world.node_tree.nodes['grenze']; n.inputs['From Min'].default_value, n.inputs['From Max'].default_value = x - rand * .35, x + rand * .35
