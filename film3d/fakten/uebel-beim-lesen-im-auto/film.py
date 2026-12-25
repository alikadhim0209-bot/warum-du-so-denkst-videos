"""Uebel beim Lesen im Auto: eyes report standstill, the inner ear reports bends.
Car frame (metres): people face -Y, driver +x (steering wheel left), passenger -x, floor z = 0, road z = BODEN. Parts of finished films are imported: car body and steering wheel (airbag), cut head (hirnfrost)."""
from kern import *
import kern, os, sys, math, random, importlib.util
import numpy as np
PI = math.pi; HIER_ = os.path.dirname(os.path.abspath(__file__)); CA = kern.W+'/uebel-beim-lesen-im-auto'; os.makedirs(CA, exist_ok=True)
def _film(slug):
    n = 'film_'+slug.split('-')[0]
    if n not in sys.modules: sp = importlib.util.spec_from_file_location(n, f'{kern.HIER}/{slug}/film.py'); sys.modules[n] = m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    return sys.modules[n]
AB = lambda: _film('airbag-dreissig-millisekunden')
KO = lambda: _film('hirnfrost')
w01 = lambda x: (lambda q: q*q*(3-2*q))(min(1., max(0., x)))
def zeitwert(paare):
    """eased function of the frame through (frame, value) points"""
    from scipy.interpolate import PchipInterpolator
    p = PchipInterpolator(*map(np.array, zip(*[(float(a), float(b)) for a, b in paare]))); a, b = paare[0][0], paare[-1][0]; return lambda f: float(p(min(b, max(a, f))))
def je_bild(o, was, fn, N, schritt=1):
    """keys a property on every frame (exact paths)"""
    for f in range(0, N+2, schritt): setattr(o, was, fn(f)); o.keyframe_insert(was, frame=f)
    for c in kurven(o):
        if c.data_path == was:
            for k in c.keyframe_points: k.interpolation = 'LINEAR'
# ================================================================= country road
BODEN = -.33; SPUR = 1.75
class Strasse:
    """sine-shaped road; the car stands still and the land moves past it. amp / lang = size and length of the bends, u0 = start, v = metres per frame"""
    def __init__(s, amp=7., lang=95., u0=0., v=.55): s.a, s.l, s.u0, s.v = amp, lang, u0, v
    def mitte(s, u): return np.array([s.a*math.sin(2*PI*u/s.l), -u])
    def kurs(s, u): return math.atan2(s.a*2*PI/s.l*math.cos(2*PI*u/s.l), 1)          # heading: + = towards +x = to the left of the driver
    def kruemmung(s, u): return -s.a*(2*PI/s.l)**2*math.sin(2*PI*u/s.l)               # + = left bend
    def neigung(s, u, grad=5.): return math.radians(grad)*s.kruemmung(u)/(s.a*(2*PI/s.l)**2)
    def lage(s, u):
        k = s.kurs(u); r = np.array([-math.cos(k), -math.sin(k)]); return s.mitte(u)+r*SPUR, k
    def punkt(s, u, quer):
        k = s.kurs(u); return s.mitte(u)+np.array([math.cos(k), math.sin(k)])*quer
def baum(rng):
    import bpy; h = rng.uniform(4.2, 6.5); t = dreh([(0, 0), (.24, 0), (.17, .5), (.13, h*.62), (0, h*.72)], mat('stamm_', '#8a5f3c', .8, relief=.4, korn=6), 10, 'stamm'); O = [t]; g = mat('laub'+str(rng.randrange(3)), rng.choice(['#4fae35', '#63bd3c', '#3f9c3a']), .75, relief=.8, korn=2.6, fleck=.35)
    for i in range(4): a = i*2.2; q = 0 if i == 0 else .75; O.append(kugel(1.5-.22*i, (q*math.cos(a), q*math.sin(a), h*(.66+.07*i) if i else h*.80), g, (1.05, 1.05, .95), 3))
    return O
def landschaft(S, N, neig=5., u_fn=None, baeume=46, weit=230, seed=4, posten=True, extra=None):
    """builds meadow, road, posts, trees and hills around the road and moves them against the car. Returns (group, u(frame))"""
    import bpy; from mathutils import Matrix; rng = random.Random(seed); u_ = u_fn or (lambda f: S.u0+S.v*f); u0, u1 = u_(0)-55, u_(N)+weit; U = np.arange(u0, u1, 1.25); O = []
    def streifen(q0, q1, z, m, U=U, name='band', nq=1): V = [(*S.punkt(u, q0+(q1-q0)*j/nq), z) for u in U for j in range(nq+1)]; k = nq+1; return kern._mesh(name, V, [(i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j) for i in range(len(U)-1) for j in range(nq)], m)
    O.append(streifen(-3.55, 3.55, 0, mat('asphalt', '#6d747d', .8, relief=.25, korn=30, fleck=.12))); weiss = mat('strich', '#ffffff', .6)
    for q in (-3.3, 3.3): O.append(streifen(q-.07, q+.07, .012, weiss))
    for u in np.arange(math.floor(u0/9)*9, u1, 9.): O.append(streifen(-.08, .08, .012, weiss, np.linspace(u, u+4, 5)))
    c = S.punkt((u0+u1)/2, 0); ww = 170; gr = mat('wiese', '#7cc744', .9, relief=.3, korn=1.2, fleck=.30, fleck_farbe='#5fae38'); O.append(kern._mesh('wiese', [(c[0]-ww, -u1-60, -.05), (c[0]+ww, -u1-60, -.05), (c[0]+ww, -u0+60, -.05), (c[0]-ww, -u0+60, -.05)], [(0, 1, 2, 3)], gr))
    B = []
    for i in range(4): t = baum(rng); B.append([(o.data, o.location.copy(), o.scale.copy()) for o in t]); [bpy.data.objects.remove(o) for o in t]
    def setze(teile, p, g=1., dr=0.):
        for d, l, sc in teile: o = bpy.data.objects.new('ding', d); bpy.context.scene.collection.objects.link(o); R = Matrix.Rotation(dr, 3, 'Z'); q = R @ l; o.location = (p[0]+q.x*g, p[1]+q.y*g, q.z*g); o.scale = sc*g; o.rotation_euler = (0, 0, dr); O.append(o)
    for i in range(baeume): u = u0+(u1-u0)*(i+rng.random())/baeume; q = rng.choice((-1, 1))*rng.uniform(8, 26)*(1 if rng.random() < .7 else 1.7); setze(rng.choice(B), S.punkt(u, q), rng.uniform(.75, 1.15), rng.uniform(0, 6.28))
    if posten:
        p = [dreh([(0, 0), (.055, 0), (.055, .92), (.02, 1.0), (0, 1.0)], mat('pfosten', '#ffffff', .5), 12), dreh([(0, .68), (.057, .68), (.057, .84), (0, .84)], mat('pfosten_s', '#1b1d20', .5), 12)]; P = [(o.data, o.location.copy(), o.scale.copy()) for o in p]; [bpy.data.objects.remove(o) for o in p]
        for u in np.arange(math.floor(u0/14)*14, u1, 14.):
            for q in (-4.6, 4.6): setze(P, S.punkt(u, q))
    for i in range(12): u = u1+rng.uniform(0, 40) if i < 5 else rng.uniform(u0, u1); q = rng.uniform(-110, 110) if i < 5 else rng.choice((-1, 1))*rng.uniform(75, 120); p = S.punkt(u, q); r = rng.uniform(28, 55); O.append(kugel(1, (p[0], p[1], -4), mat('huegel'+str(i % 2), ('#69b54a', '#86c95a')[i % 2], .95, fleck=.2, korn=.1), (r, r, r*rng.uniform(.16, .27)), 4))
    if extra: O += extra(S)
    g = gruppe(O, name='land'); g.rotation_mode = 'QUATERNION'
    def M_(f):
        u = u_(f); p, k = S.lage(u); W = Matrix.Translation((p[0], p[1], 0)) @ Matrix.Rotation(k, 4, 'Z') @ Matrix.Translation((0, 0, -BODEN)) @ Matrix.Rotation(-S.neigung(u, neig), 4, 'Y'); return W.inverted()    # car leans outwards
    alt = None
    for f in range(0, N+2):
        l, q, _ = M_(f).decompose()
        if alt is not None and alt.dot(q) < 0: q.negate()
        alt = q; g.location = l; g.rotation_quaternion = q; g.keyframe_insert('location', frame=f); g.keyframe_insert('rotation_quaternion', frame=f)
    for c_ in kurven(g):
        for k in c_.keyframe_points: k.interpolation = 'LINEAR'
    return g, u_
def sonne(staerke=3., richtung=(-.5, -.55, -1)):
    import bpy; from mathutils import Vector; d = bpy.data.lights.new('sonne', 'SUN'); d.energy = staerke; d.angle = .06; d.color = (1, .96, .88); o = bpy.data.objects.new('sonne', d); bpy.context.scene.collection.objects.link(o); o.rotation_euler = Vector(richtung).to_track_quat('-Z', 'Y').to_euler(); return o
# ================================================================= the car, cut open
SITZX = .37; LAENGS = 1.66
HOCH = lambda z: np.where(z < .95, z*1.10, 1.045+(z-.95)*1.60)
def _kappen(P, F, A, w):
    """keeps the part of a mesh where the value w (per vertex) is > 0: smooth edge along the zero line. A = further values per vertex"""
    V = [tuple(p) for p in P]; X = [list(a) for a in A]; neu = {}; G = []
    def mitte(i, j):
        k = (min(i, j), max(i, j))
        if k not in neu: t = w[i]/(w[i]-w[j]); neu[k] = len(V); V.append(tuple(np.array(P[i])*(1-t)+np.array(P[j])*t)); X.append(list(np.array(A[i])*(1-t)+np.array(A[j])*t))
        return neu[k]
    for f in F:
        for t in ([f] if len(f) == 3 else [(f[0], f[i], f[i+1]) for i in range(1, len(f)-1)]):
            s = [w[i] > 0 for i in t]
            if all(s): G.append(t); continue
            if not any(s): continue
            q = []
            for a in range(3):
                i, j = t[a], t[(a+1) % 3]
                if s[a]: q.append(i)
                if s[a] != s[(a+1) % 3]: q.append(mitte(i, j))
            G += [(q[0], q[i], q[i+1]) for i in range(1, len(q)-1)]
    V = np.array(V); X = np.array(X); G = np.array(G); u, k = np.unique(G, return_inverse=True); return V[u], k.reshape(-1, 3), X[u]
NAMEN = ('glas', 'schwarz', 'f1', 'f2', 'f3', 'f4')
def huelle(schnitt_x=-.56, farbe='#e3221f', dach=True):
    """body shell with real thickness, open windows, passenger side cut away at x = schnitt_x"""
    import bpy; A = AB(); f = CA+'/huelle.npz'
    if not os.path.exists(f):
        o = A.karosserie(None); me = o.data; n = len(me.vertices); P = np.empty(3*n); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); X = np.empty((n, len(NAMEN)))
        for i, k in enumerate(NAMEN): a = np.empty(n, 'f4'); me.attributes[k].data.foreach_get('value', a); X[:, i] = a
        F = [tuple(p.vertices) for p in me.polygons]; bpy.data.objects.remove(o); P, F, X = _kappen(P, F, X, -X[:, 0]-.0); np.savez(f, P=P, F=F, X=X)
    R = np.load(f); P, F, X = R['P'], R['F'], R['X']; P = np.stack([P[:, 1], LAENGS-P[:, 0], HOCH(P[:, 2])+BODEN], 1)              # airbag frame -> car frame
    if schnitt_x is not None: P, F, X = _kappen(P, F, X, P[:, 0]-schnitt_x)
    m = A.autolack(farbe); o = kern._mesh('huelle', P, F, m); o.data.materials.append(mat('himmel_innen', '#e6e2da', .85, relief=.25, korn=130)); o.data.materials.append(mat('schnittkante', '#f7f3ea', .5, relief=.1, korn=60))
    for i, k in enumerate(NAMEN): a = o.data.attributes.new(k, 'FLOAT', 'POINT'); a.data.foreach_set('value', X[:, i].astype('f4'))
    s = o.modifiers.new('dick', 'SOLIDIFY'); s.thickness = .036; s.offset = -1; s.material_offset = 1; s.material_offset_rim = 2; s.use_even_offset = False; return o
def loft_x(profile, m, sub=1, name='loftx'):
    """profile = [(x, [(y, z), ..]), ..]"""
    return AB().loft([[(x, y, z) for y, z in p] for x, p in profile], m, name, True, sub)
def armaturen(x0=-.56, x1=.74):
    A = AB(); d = mat('armatur', '#474d57', .6, relief=.3, korn=320); h = mat('armatur_hell', '#8d959f', .5, relief=.15, korn=300); O = []; rd = lambda P: A.rund(P, .035, 3)
    def pr(dz=0, dy=0): return rd([(-1.20, .70), (-1.16, .765+dz), (-.92, .800+dz), (-.70+dy, .770+dz), (-.635+dy, .705+dz), (-.665+dy, .60), (-.74, .47), (-.86, .40), (-1.20, .40)])
    O.append(loft_x([(x, pr(.055*math.exp(-((x-SITZX)/.21)**4), .02*math.exp(-((x-SITZX)/.21)**4))) for x in np.linspace(x0, x1, 30)], d, 0, 'brett'))
    O.append(loft_x([(x, A.rund([(-.665, .655), (-.622, .655), (-.622, .672), (-.665, .672)], .004, 2)) for x in (x0, .05)], h, 0, 'leiste'))
    for x in (-.42, -.06, .06): O.append(A.loft([A.oval((x, -.650+dy, .715), (1, 0, 0), (0, .25, 1), .052*q, .026*q, 3.4, 24) for dy, q in ((-.02, .9), (.008, 1), (.014, .97), (.010, .86), (-.02, .8))], mat('duese', '#2c3037', .4), 'duese'))
    O.append(A.loft([A.oval((.0, y, z), (1, 0, 0), (0, 0, 1), w, h_, 3.4, 24) for y, z, w, h_ in ((-.80, .33, .105, .16), (-.60, .27, .10, .13), (-.35, .20, .09, .09), (.10, .19, .09, .085), (.32, .20, .09, .10), (.36, .19, .08, .08))], d, 'konsole')); O.append(schlauch([(0, -.40, .27), (0, -.385, .36), (0, -.36, .42)], .009, 'stahl')); O.append(A.loft([A.oval((0, -.36+dy, .42+dz), (1, 0, 0), (0, 1, 0), .022*q, .026*q, 2.4, 16) for dy, dz, q in ((0, -.01, .5), (.002, .005, .95), (.004, .03, 1), (.006, .05, .55))], mat('knauf', '#23262b', .35, lack=.3), 'knauf'))
    return O
def lenkrad():
    """wheel of the airbag film, tilted, in front of the driver; returns the turning group (its local z = towards the driver) and its holder"""
    from mathutils import Matrix; A = AB(); O = A.kranz()+A.speichen()+A.nabe()+[A.polster()]; g = gruppe(O, name='lenkrad'); a = math.radians(24); c, s = math.cos(a), math.sin(a); R = Matrix(((0, 1, 0), (s, 0, c), (-c, 0, s))); R = Matrix(((0, -1, 0), (s, 0, c), (-c, 0, s)))
    import bpy; h = bpy.data.objects.new('lenkhalter', None); bpy.context.scene.collection.objects.link(h); M4 = R.to_4x4(); nab = RAD; M4.translation = nab-R @ __import__('mathutils').Vector((0, 0, .095)); h.matrix_world = M4; g.parent = h; g.rotation_mode = 'XYZ'; sa = A.saeule(.36); [setattr(q, 'parent', h) for q in sa]; return g, h
RAD = None
def innenraum(rueckbank=True):
    import bpy; from mathutils import Vector; global RAD; RAD = Vector((SITZX, -.42, .775)); A = AB(); O = armaturen()
    for x in (-SITZX, SITZX): s = A.sitz(0, 0); s.rotation_euler = (0, 0, PI/2); s.location = (x, .05, .49)
    O.append(box((1.36, 2.3, .05), (.06, .20, -.045), mat('teppich', '#5d636c', .95, relief=.5, korn=140), r=.02)); st = mat('sitzstoff', '#46505c')
    if rueckbank: O.append(A.loft([A.oval((.05, .92+dy, z), (1, 0, 0), (0, 1, 0), .62*q, .09*p, 4, 32) for z, q, p, dy in ((.10, .9, .8, -.06), (.2, 1, 1.2, -.06), (.55, 1, 1, .06), (.80, .97, .8, .12), (.86, .9, .4, .13))], st, 'rueckbank'))
    # mirror, sun visors
    O.append(A.loft([A.oval((.02, y, 1.235), (1, 0, 0), (0, 0, 1), .115*q, .036*q, 3, 24) for y, q in ((-.60, .8), (-.585, 1), (-.565, 1), (-.560, .93))], mat('spiegelgeh', '#2b2f35', .4), 'spiegel')); O.append(A.loft([A.oval((.02, y, 1.235), (1, 0, 0), (0, 0, 1), .107*q, .030*q, 3, 24) for y, q in ((-.561, 1), (-.5585, .99))], mat('spiegelglas', '#dfe9f2', .04, 1.), 'spiegelglas')); [O[-1].modifiers.remove(m) for m in list(O[-1].modifiers)]; O[-1].data.shade_flat(); O.append(schlauch([(.02, -.585, 1.25), (.02, -.63, 1.29), (.02, -.66, 1.30)], .009, 'plastik_schwarz'))
    return O
def licht_innen(e, w=16.):
    """soft fill for the cabin around the point e"""
    from common import area; from mathutils import Vector; z = Vector(e); O = [area(z+Vector((-1.5, -1.0, .35)), z, 1.0, w*2.4, (1, .97, .92), 'innen1'), area(z+Vector((-.2, -1.5, .12)), z, .9, w, (.95, .98, 1), 'innen2')]
    for o in O: o.visible_camera = False
    return O
# ================================================================= people
def gesichter():
    import _poses as Q, motion as Mo
    if hasattr(Mo, '_face_u'): return Mo
    Q.EMO.update(backen=Q._e(cp=.55, pu=.35, inn=.85, up=.30, wide=.45, _keep=0, _brow=0, _blink=.4), elend=Q._e(inn=1.0, depr=.42, cp=.16, clo=.05, down=.05, slit=.16, _keep=0, _brow=0, _blink=1.2), pfiff=Q._e(pu=.95, pr=.55, op=.03, up=.75, inn=.25, slit=.0, _keep=0, _brow=.1, _blink=.6), neid=Q._e(down=(.9, .7), slit=(.7, .7), depr=.40, cp=.25, _keep=0, _brow=0, _blink=.5), grinst=Q._e(puller=.95, ur=.35, slit=.34, up=(.05, .55), pa=.35, _keep=.1, _blink=.6), uff=Q._e(pu=.55, op=.07, inn=.45, up=.15, clo=.3, _keep=0, _brow=.1, _blink=.6))
    for n in ('backen', 'elend', 'pfiff', 'neid', 'grinst', 'uff'): Q.EMO_BODY[n] = (0,)*12
    Mo._face_u = Mo._face
    def face(h, frames, sp, gz):
        ch = Mo._face_u(h, frames, sp, gz)
        for u, k in getattr(h, 'extra', {}).items(): v = np.interp(frames, [q[0] for q in k], [q[1] for q in k]); ch[u] = np.maximum(ch[u], v) if 'closure' in u else ch[u]+v
        return ch
    Mo._face = face; return Mo
def ruhe(h):
    """rest position of the skin (cm) as attribute + face landmarks"""
    n = len(h.body.data.vertices); v = np.empty(n*3, 'f4'); h.body.data.vertices.foreach_get('co', v); a = h.body.data.attributes.new('ruhe', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', v*100); return v.reshape(-1, 3)
def gruen(h, paare, farbe='#7fbf5a', kraft=.70, unten=None, oben=None):
    """green rises from the neck into the face: value 0 (none) .. 1 (up to the hairline)"""
    import bpy; v = ruhe(h)*100; e = np.array(h.rig.data.bones['eye.L'].head_local)*100; m = h.body.data.materials[0]; nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); at = N('ShaderNodeAttribute'); at.attribute_name = 'ruhe'; sp = N('ShaderNodeSeparateXYZ'); L(at.outputs['Vector'], sp.inputs[0]); w = KO().regler(nt, 'gruen'); z0, z1 = e[2]-17, e[2]+9
    hoch = N('ShaderNodeMapRange'); hoch.inputs[3].default_value = z0-3; hoch.inputs[4].default_value = z1+3; L(w.outputs[0], hoch.inputs[0]); su = N('ShaderNodeMath'); su.operation = 'SUBTRACT'; L(hoch.outputs[0], su.inputs[0]); L(sp.outputs[2], su.inputs[1]); r = N('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs[1].default_value = -3; r.inputs[2].default_value = 3; r.inputs[4].default_value = kraft; L(su.outputs[0], r.inputs[0])
    hals = N('ShaderNodeMapRange'); hals.interpolation_type = 'SMOOTHSTEP'; hals.inputs[1].default_value = z0-6; hals.inputs[2].default_value = z0; L(sp.outputs[2], hals.inputs[0]); mu = N('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L(r.outputs[0], mu.inputs[0]); L(hals.outputs[0], mu.inputs[1])
    I = p.inputs['Base Color']; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MIX'; a, b = [i for i in mx.inputs if i.type == 'RGBA'][:2]; mb = N('ShaderNodeMix'); mb.data_type = 'RGBA'; mb.blend_type = 'MULTIPLY'; mb.inputs[0].default_value = 1; c, d = [i for i in mb.inputs if i.type == 'RGBA'][:2]; aus = lambda n: next(o for o in n.outputs if o.type == 'RGBA')
    if I.is_linked: s = I.links[0].from_socket; L(s, a); L(s, c)
    d.default_value = (*[x*2.0 for x in rgb(farbe)], 1); L(aus(mb), b); L(mu.outputs[0], mx.inputs[0]); L(aus(mx), I); KO().wert(m, 'gruen', paare)
def backen(h, paare, dick=.024):
    """shape key: cheeks blown up"""
    o = h.body; kb = o.data.shape_keys.key_blocks; n = len(o.data.vertices); v = np.empty(n*3, 'f4'); kb[0].data.foreach_get('co', v); v = v.reshape(-1, 3).astype('f8'); eL = np.array(h.rig.data.bones['eye.L'].head_local); eR = np.array(h.rig.data.bones['eye.R'].head_local); mx, ez = (eL[0]+eR[0])/2, eL[2]
    q = v.copy(); vorn = v[(np.abs(v[:, 0]-mx) < .01) & (np.abs(v[:, 2]-(ez-.07)) < .01)][:, 1].min()
    for s in (-1, 1): c = np.array([mx+s*.040, vorn+.028, ez-.066]); d = (v-c)/np.array([.026, .036, .027]); w = np.exp(-(d**2).sum(1)); q += w[:, None]*np.array([s*.80, -.50, 0.])*dick
    k = o.shape_key_add(name='backen'); k.data.foreach_set('co', q.astype('f4').ravel()); KO().skey(k, paare, 'weich'); return k
def person(wer, t, x, seed=3, extra=None, detail='mid', ruhig=.6):
    import actors, bpy; Mo = gesichter(); vor = set(bpy.data.objects); h = mensch(wer, 'drinnen', pose='sitzt', detail=detail); actors.place(h, (x, 0, .46, 0, 'sit'))
    for o in set(bpy.data.objects)-vor:       # skipped while posing (render is not affected): many times faster
        if o.type != 'ARMATURE' and o.type != 'EMPTY': o.hide_viewport = True
    h.extra = extra or {}; Mo.idle(h, 0, t.N, seed=seed, blinks=wer != 'lena', amount=ruhig); return h, Mo
# ================================================================= inner ear (one unit = 3.2 mm: the radius of a canal). Face to the left, outside of the head towards the camera
_a = np.array([-.7071, -.7071, 0.]); _b = np.array([.7071, -.7071, 0.]); CR = np.array([.15, .75, 0.])
_p = lambda P: [tuple(CR+_a*x+_b*y+np.array([0, 0, z])) for x, y, z in P]
KANAL = dict(oben=_p([(.0, 0, .10), (0, 0, .70), (.10, 0, 1.30), (.52, 0, 1.80), (1.10, 0, 1.84), (1.60, 0, 1.45), (1.74, 0, .85), (1.60, 0, .30), (1.25, 0, .02)]),
 hinten=_p([(.0, 0, .10), (0, 0, .70), (0, .12, 1.22), (0, .58, 1.60), (0, 1.18, 1.45), (0, 1.62, .92), (0, 1.68, .22), (0, 1.35, -.34), (0, .85, -.52), (.15, .25, -.22)]),
 liegend=_p([(1.22, .10, .05), (1.55, .50, .12), (1.66, 1.08, .20), (1.35, 1.60, .26), (.80, 1.72, .26), (.34, 1.35, .22), (.18, .75, .14), (.15, .20, .05)]))
AMPULLE = dict(oben=.885, hinten=.86, liegend=.10); ROHR = .125
def schnecke_bahn(n=70, windungen=2.55):
    ax = np.array([-.42, -.80, .42]); ax /= np.linalg.norm(ax); u = np.cross(ax, (0, 0, 1)); u /= np.linalg.norm(u); v = np.cross(ax, u); c = np.array([-1.72, -.02, -.95]); P, r = [], []
    for i in range(n): t = i/(n-1); w = 2*PI*windungen*t+2.5; q = .70*(1-t)**.85+.03; P.append(tuple(c+(u*math.cos(w)+v*math.sin(w))*q+ax*(.85*t))); r.append(.215*(1-t)+.10*t)
    return P, r
def _dicht(P, k=10):
    P = [np.array(p) for p in P]; Q = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]
        for t in np.linspace(0, 1, k, endpoint=False): Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(Q+[P[-1]])
def _kd(X, P, r):
    """distance from grid points to a tube along dense points P with radii r"""
    from scipy.spatial import cKDTree; d, i = cKDTree(P).query(X, k=2, workers=4); return (d-np.asarray(r)[i]).min(1)
def _netz(f, x0, h, dez=None):
    from skimage.measure import marching_cubes; v, t, _, _ = marching_cubes(np.pad(f, 1, constant_values=1.), 0.); return (v-1)*h+x0, t[:, ::-1]
def labyrinth_netze():
    """membrane, fluid inside and the bone behind it -> cache"""
    f = CA+'/labyrinth4.npz'
    if os.path.exists(f): return np.load(f)
    from scipy import ndimage as nd; h = .030; x0 = np.array([-3.1, -2.15, -2.35]); x1 = np.array([2.35, 2.05, 2.75]); n = np.ceil((x1-x0)/h).astype(int); G = np.stack(np.meshgrid(*[x0[i]+h*np.arange(n[i]) for i in range(3)], indexing='ij'), -1).reshape(-1, 3).astype('f4'); D = {}
    for k, P in KANAL.items(): Q = _dicht(P, 14); u = np.linspace(0, 1, len(Q)); D[k] = _kd(G, Q, ROHR+.15*np.exp(-((u-AMPULLE[k])/.055)**2))
    ut = _dicht([CR+_a*0+np.array([0, 0, .05]), CR+_a*.6+_b*.05, CR+_a*1.25+np.array([0, 0, .0])], 14); uz = np.linspace(0, 1, len(ut)); D['utriculus'] = _kd(G, ut, .20+.09*np.sin(uz*PI)); s = _dicht([CR+_a*1.0+(0, 0, -.25), CR+_a*1.05+(0, 0, -.62)], 10); D['sacculus'] = _kd(G, s, np.full(len(s), .25)); P, r = schnecke_bahn(700); D['schnecke'] = _kd(G, np.array(P), r); g = _dicht([CR+_a*1.05+(0, 0, -.7), P[0]], 10); D['gang'] = _kd(G, g, np.full(len(g), .15))
    smin = lambda a, b, k: np.minimum(a, b)-np.maximum(k-np.abs(a-b), 0)**2/(4*k); ges = D['utriculus']
    for k, w in (('oben', .10), ('hinten', .10), ('liegend', .10), ('sacculus', .12), ('gang', .10), ('schnecke', .06)): ges = smin(ges, D[k], w)
    ges = ges.reshape(n); v, t = _netz(ges, x0, h); w, q = _netz(ges+.045, x0, h); aus = dict(v=v, t=t, w=w, q=q)
    for nm, V in (('v', v), ('w', w)):
        d = np.stack([_kd(V, _dicht(KANAL[k], 14), np.full(14*(len(KANAL[k])-1)+1, 0.)) for k in KANAL], 1); lang = np.stack([np.linspace(0, 1, 14*(len(KANAL[k])-1)+1)[__import__('scipy.spatial', fromlist=['x']).cKDTree(_dicht(KANAL[k], 14)).query(V)[1]] for k in KANAL], 1)
        for i in range(3): aus[nm+f'k{i}'] = np.clip(1-(d[:, i]-.30)/.06, 0, 1)*np.clip((lang[:, i]-(.17 if i < 2 else .03))/.05, 0, 1)*np.clip((.985-lang[:, i])/.03, 0, 1)
    # bone: rounded block behind, hollowed out around the canals, sponge in the cut face
    X, Y, Z = (G[:, i].reshape(n) for i in range(3)); r = np.random.default_rng(3); nz = lambda s: (lambda a: a/a.std())(nd.gaussian_filter(r.standard_normal(n).astype('f4'), s/h)); gr = nz(.45); fein = nz(.10); el = (((np.abs(X+.40)/2.48)**2.6+(np.abs(Z-.17)/2.25)**2.6+(np.abs(Y-.55)/1.35)**2.6)**(1/2.6)-1)*1.3+.05*gr
    front = -(Y-.62-.10*gr); poren = (-(np.abs(fein)-.0)+.0); k = np.maximum(el, front); k = np.maximum(k, -(ges-.075)); schw = np.where((fein > .55), .05*(fein-.55), 0); innen = np.clip((ges-.22)/.1, 0, 1)*np.clip((-el-.16)/.08, 0, 1)*np.clip((.45-np.abs(front))/.2, 0, 1); k = k+schw*4*innen; b, bt = _netz(nd.gaussian_filter(k, .7), x0, h); aus.update(b=b, bt=bt); np.savez(f, **aus); return aus
def _roh(name, v, t, m, att=None):
    import bpy; me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, 'f4').ravel()); k = len(t); me.loops.add(3*k); me.loops.foreach_set('vertex_index', np.asarray(t, 'i4').ravel()); me.polygons.add(k); me.polygons.foreach_set('loop_start', np.arange(0, 3*k, 3, dtype='i4')); me.materials.append(m); me.polygons.foreach_set('use_smooth', [True]*k); me.update(calc_edges=True)
    for n_, a in (att or {}).items(): q = me.attributes.new(n_, 'FLOAT', 'POINT'); q.data.foreach_set('value', np.asarray(a, 'f4'))
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def _leuchtkanal(m, farben=('#ffe14a',)*3, kraft=.55):
    """three value nodes k0 k1 k2 light up one canal each"""
    nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); s = None; c = p.inputs['Base Color'].default_value[:]; vor = None
    for i in range(3):
        a = N('ShaderNodeAttribute'); a.attribute_name = f'k{i}'; v = KO().regler(nt, f'an{i}'); q = N('ShaderNodeMath'); q.operation = 'MULTIPLY'; L(a.outputs['Fac'], q.inputs[0]); L(v.outputs[0], q.inputs[1])
        if s is None: s = q.outputs[0]
        else: d = N('ShaderNodeMath'); d.operation = 'MAXIMUM'; L(s, d.inputs[0]); L(q.outputs[0], d.inputs[1]); s = d.outputs[0]
    mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; A, B = [i for i in mx.inputs if i.type == 'RGBA'][:2]; A.default_value = c; B.default_value = (*rgb(farben[0]), 1); L(s, mx.inputs[0]); L(next(o for o in mx.outputs if o.type == 'RGBA'), p.inputs['Base Color']); e = N('ShaderNodeMath'); e.operation = 'MULTIPLY'; e.inputs[1].default_value = kraft; L(s, e.inputs[0]); p.inputs['Emission Color'].default_value = (*rgb(farben[0]), 1); L(e.outputs[0], p.inputs['Emission Strength'])
def labyrinth(knochen=True, nerv=True, dicht=.16, name=''):
    """see-through canals with blue fluid; returns dict of objects"""
    R = labyrinth_netze(); O = {}; h = KO().geist('haeutchen'+name, '#ffe2d6', dicht, .92, 1.7, .10); f = mat('endolymphe'+name, '#38b4f2', .12, lack=.6, alpha=.62); O['haut'] = _roh('haut', R['v'], R['t'], h, {f'k{i}': R[f'vk{i}'] for i in range(3)}); O['fluss'] = _roh('fluss', R['w'], R['q'], f, {f'k{i}': R[f'wk{i}'] for i in range(3)})
    if 'k' not in f: _leuchtkanal(f); _leuchtkanal(h, kraft=.35); f['k'] = 1
    if knochen: O['knochen'] = _roh('knochen', R['b'], R['bt'], mat('felsenbein', '#f3e3bf', .5, relief=.18, korn=7, fleck=.22, fleck_farbe='#e2c793'))
    if nerv:
        m = M('nerv'); s = CR+_a*1.1; e = np.array([-1.25, 1.35, .55]); O['nerven'] = []
        for q in (CR+_a*1.55+(0, 0, .22), CR+_a*1.2+_b*.12+(0, 0, .0), CR+_a*1.0+(0, 0, -.5), CR+_b*.9+(0, 0, -.55)): p = np.array(q); z = p*.45+e*.55+np.array([0, .25, -.05]); O['nerven'].append(schlauch([tuple(p+(0, .16, 0)), tuple(z), tuple(e)], .055, m))
    return O
# ----------------------------------------------------------------- lying canal, cut open like half a pipe
RING = 3.0
def rr(p):
    """inner radius of the pipe at the angle p (ampulla at p = 0, utricle opposite)"""
    q = math.atan2(math.sin(p), math.cos(p)); w = math.atan2(math.sin(p-PI), math.cos(p-PI)); return .40+.46*math.exp(-(q/.24)**2)+.34*math.exp(-(w/.50)**4)
def halbrohr(wand=.105, n=260, k=22):
    """ring lying in z = 0, lower half only; angle p counts from -y. Wall, cut rims, fluid surface"""
    pt = lambda p, q, z: ((RING+q)*math.sin(p), -(RING+q)*math.cos(p), z); V = []; F = []; mi = []
    for i in range(n):
        p = 2*PI*i/n; r = rr(p); R = r+wand; ex = 1.0
        ring = [pt(p, r*math.cos(a), -r*ex*math.sin(a)) for a in np.linspace(0, PI, k)]+[pt(p, -(R-.03), .0), pt(p, -R, -.03)]+[pt(p, -R*math.cos(a), -R*ex*math.sin(a)) for a in np.linspace(.08, PI-.08, k)]+[pt(p, R, -.03), pt(p, R-.03, .0)]; V += ring; m = len(ring)
    for i in range(n):
        for j in range(m): F.append((i*m+j, i*m+(j+1) % m, ((i+1) % n)*m+(j+1) % m, ((i+1) % n)*m+j)); mi.append(0 if j < k-1 else 1)
    o = kern._mesh('halbrohr', V, F, mat('kanalhaut', '#f3a79c', .28, sss=.25, sss_r=.06, lack=.5, relief=.2, korn=5, fleck=.3, fleck_farbe='#e58579')); o.data.materials.append(mat('kanalrand', '#ffe3cf', .4, lack=.3, relief=.12, korn=9)); o.data.polygons.foreach_set('material_index', mi)
    import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = .7
    w = flaeche(lambda u, v: pt(2*PI*u, (2*v-1)*(math.sqrt(max(0, rr(2*PI*u)**2-.07**2))), -.07+.006*math.sin(40*u*PI+v*5)), n, 9, mat('lymphe', '#3fb9f5', .04, lack=1., alpha=.42), 'spiegel', zu_u=True); return o, w
def kuppel():
    """crista on the outer wall (towards the camera), forty hairs in a glassy jelly sail. Shape key 'bieg' leans it to -x. Origin = ampulla centre"""
    r = rr(0); O = []; t_ = lambda y: min(1., max(0., (y+r*.62)/(1.62*r))); biege = lambda x, y, z: (x-.95*r*t_(y)**1.55, y-.30*r*t_(y)**2.2, z)
    def form(o):
        import bpy; me = o.data; n = len(me.vertices); v = np.empty(3*n, 'f4'); me.vertices.foreach_get('co', v); o.shape_key_add(name='Basis'); k = o.shape_key_add(name='bieg'); k.data.foreach_set('co', np.array([biege(*p) for p in v.reshape(-1, 3)], 'f4').ravel()); return k
    # crista: saddle of tissue
    cr = AB().loft([[(.46*r*w*math.cos(a)*(1+.1*math.sin(3*a)), -r*1.0+h+.05*r*math.sin(a)*0, -.02-.46*r*(1+math.sin(a))*w2) for a in np.linspace(0, 2*PI, 28, endpoint=False)] for h, w, w2 in ((-.02*r, .95, .55), (.10*r, 1.05, .85), (.24*r, .92, .92), (.33*r, .70, .84), (.37*r, .35, .70))], mat('crista', '#ee7f86', .3, sss=.25, sss_r=.05, lack=.5, relief=.3, korn=7), 'crista'); O.append(cr); K = []
    rng = random.Random(5); hm = mat('haerchen', '#7b3fa8', .35, lack=.4, leucht=.04); H = []
    for i in range(48):
        x = rng.uniform(-.27, .27)*r; z = .10-rng.random()*.55*r; l = r*rng.uniform(.80, 1.12); y0 = -r*.70; P = [(x*(1-.35*q), y0+l*q, z) for q in np.linspace(0, 1, 12)]; H.append(P)
    c = mesh(schlauch([(0, 0, 0), (0, 0, 1)], .01)); import bpy; bpy.data.objects.remove(c); V = []; F = []
    for P in H:
        b = len(V); d = .021*r/.86
        for j, (x, y, z) in enumerate(P): w = d*(1-.72*j/11); V += [(x+w*math.cos(a), y, z+w*math.sin(a)) for a in np.linspace(0, 2*PI, 6, endpoint=False)]
        F += [(b+j*6+q, b+j*6+(q+1) % 6, b+j*6+6+(q+1) % 6, b+j*6+6+q) for j in range(11) for q in range(6)]+[tuple(b+66+q for q in range(6))]
    ha = kern._mesh('haerchen', V, F, hm); K.append(form(ha)); O.append(ha)
    def gel(u, v):          # closed sail: u round, v from the crista to the opposite wall
        a = 2*PI*u; y = -r*.66+v*(1.66*r); br = r*(.36-.10*v+.05*math.cos(v*PI)); ti = math.sqrt(max(.02, r*r-min(r*.96, abs(y))**2))*.97; return (br*math.cos(a)*(1-.0*v), y, (.15*min(1., 3*(1-v), 1.5*v+.3))-(ti*.5+.075)*(1+math.sin(a)))
    nu, nv = 40, 26; g = flaeche(gel, nu, nv, KO().geist('gallert', '#ffe98a', .26, .92, 1.3, .06), 'gallert', zu_u=True); K.append(form(g)); O.append(g)
    n = []; m = mat('nerv_a', '#ffcf2a', .3, sss=.15, lack=.5)
    for i in range(6): x = (-.30+.12*i)*r; n.append(schlauch([(x, -r*.86, -.25*r), (x*.8, -r*1.35, -.42*r), (x*.35, -r*1.95, -.50*r), (0, -r*2.6, -.55*r), (.02*i, -r*4.2, -.65*r)], .040, m))
    return O+n, K, m
# ----------------------------------------------------------------- cut head
AUGNERV = [(2.0, -2.9, .0), (3.4, -2.2, .25), (4.9, -.9, .9), (6.2, -.75, 2.3), (6.9, -.75, 3.9)]          # cm, near side in front of the cut
OHRNERV = [(9.0, -3.2, -.75), (8.9, -2.0, .2), (8.6, -1.1, 1.6), (8.0, -.8, 2.9), (7.1, -.75, 3.9)]
def kopf():
    """cut head with the near eye, optic nerve and the near inner ear (enlarged) in front of the cut; everything in one group"""
    import bpy; H = KO(); k = H.kopfschnitt(); a = H.augen(); [bpy.data.objects.remove(o) for o in a[3:]]; cm = H.cm; au = gruppe(a[:3], cm(.78, -3.05, 0), name='auge'); a[1].scale = (.66, 1.08, 1.08); a[1].location.x -= .012; a[2].location.x -= .022; au.rotation_euler = (0, 0, math.radians(26)); O = list(k.values())+[au]
    g = M('nerv'); O.append(schlauch([cm(*p) for p in AUGNERV], .028, g)); O.append(schlauch([cm(*p) for p in OHRNERV], .024, g))
    L = labyrinth(knochen=False, nerv=False, dicht=.35, name='mini'); m = gruppe([L['haut'], L['fluss']], name='mini'); m.scale = (.075,)*3; m.location = cm(9.6, -3.5, -1.2); O.append(m)
    G = bpy.data.objects.new('kopf', None); bpy.context.scene.collection.objects.link(G); G.location = cm(8, 0, -9); bpy.context.view_layer.update()
    for o in O: o.parent = G; o.matrix_parent_inverse = G.matrix_world.inverted()
    return G, k, m
def gruenkopf(k, paare):
    """green rises like water from the neck to the forehead through the skin of the cut head"""
    H = KO()
    for m in k['gewebe'].data.materials:
        nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = N('ShaderNodeTexCoord'); sp = N('ShaderNodeSeparateXYZ'); L(tc.outputs['Object'], sp.inputs[0]); w = H.regler(nt, 'gruen'); nz = N('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .5; L(tc.outputs['Object'], nz.inputs['Vector']); a = N('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 1.6; L(nz.outputs[0], a.inputs[0]); L(w.outputs[0], a.inputs[2]); s = N('ShaderNodeMath'); s.operation = 'SUBTRACT'; L(a.outputs[0], s.inputs[0]); L(sp.outputs[2], s.inputs[1]); r = N('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs[1].default_value = .3; r.inputs[2].default_value = 1.6; r.inputs[4].default_value = .78; L(s.outputs[0], r.inputs[0])
        I = p.inputs['Base Color']; mx = N('ShaderNodeMix'); mx.data_type = 'RGBA'; A, B = [i for i in mx.inputs if i.type == 'RGBA'][:2]; B.default_value = (*rgb('#74c043'), 1)
        if I.is_linked: L(I.links[0].from_socket, A)
        else: A.default_value = I.default_value
        L(r.outputs[0], mx.inputs[0]); L(next(o for o in mx.outputs if o.type == 'RGBA'), I); H.wert(m, 'gruen', paare)
def BLAU(): return mat('sig_blau', '#1677ff', .2, leucht=.55, lack=.8)
def ROT(): return mat('sig_rot', '#ff1f12', .2, leucht=.55, lack=.8)
def zacken(m, r=1., n=14, seed=1):
    """spiky star body"""
    rng = random.Random(seed); o = kugel(r*.72, (0, 0, 0), m, sub=3); O = [o]
    for i in range(n): z = 1-2*(i+.5)/n; a = i*2.4; q = math.sqrt(1-z*z); from_ = np.array((q*math.cos(a), q*math.sin(a), z)); O.append(pfeil(tuple(from_*r*.5), tuple(from_*r*rng.uniform(1.15, 1.45)), r*.10, m, 2.2))
    return gruppe(O, name='zacken')
def funken(ort, f0, n=16, weit=.35, r=.012, seed=1, dauer=11, eb=(1, .25, 1)):
    rng = random.Random(seed); ms = [mat('funke1', '#ffe23c', .4, leucht=1.8), mat('funke2', '#ffffff', .4, leucht=1.8)]; O = []
    for i in range(n):
        a = rng.uniform(0, 6.28); l = weit*rng.uniform(.45, 1); d = np.array((math.cos(a)*eb[0], -abs(rng.gauss(0, 1))*eb[1], math.sin(a)*eb[2])); b = np.array(ort)+d*l; o = pfeil(ort, tuple(b), r*.55, ms[i % 2], 1.); o.data = o.data.copy(); o.scale = (0, 0, 0); q = r*7/max(l, 1e-6)
        key(o, 'location', [(f0, ort), (f0+dauer, tuple(b))], 'raus'); key(o, 'scale', [(1, (0, 0, 0)), (f0-1, (0, 0, 0)), (f0+1, (1, 1, q)), (f0+dauer*.5, (1, 1, q)), (f0+dauer, (0, 0, 0))], 'linear'); O.append(o)
    return O
def rollen(fn, N, bild=2):
    """camera roll in degrees over time"""
    import bpy; from mathutils import Vector, Quaternion; z = bpy.data.objects['ziel']; c = bpy.data.objects['cam']; k = c.constraints[0]; k.use_target_z = True; z.rotation_mode = 'QUATERNION'
    def lage(o, f): return Vector([next(q for q in kurven(o) if q.data_path == 'location' and q.array_index == i).evaluate(f) for i in range(3)])
    W = [(f, Quaternion((lage(z, f)-lage(c, f)).normalized(), math.radians(fn(f)))) for f in range(0, N+2, bild)]
    for f, q in W: z.rotation_quaternion = q; z.keyframe_insert('rotation_quaternion', frame=f)
def springen(f, lage, ziel):
    """hard cut inside a shot: from frame f on the camera stands elsewhere (moves keyed before stay). lage / ziel = [(frame, point)]"""
    import bpy; c, z = bpy.data.objects['cam'], bpy.data.objects['ziel']
    for o, P in ((c, lage), (z, ziel)):
        for q, p in P: o.location = p; o.keyframe_insert('location', frame=q)
        for fc in kurven(o):
            if fc.data_path == 'location':
                for k in fc.keyframe_points:
                    k.interpolation = 'CONSTANT' if abs(k.co[0]-(f-1)) < .1 else 'SINE'
# ----------------------------------------------------------------- phone
def bildschirm(art):
    """own screen drawings: grey text bars in bubbles, no letters"""
    from PIL import Image, ImageDraw; p = f'{CA}/schirm_{art}.png'; q = 2; w, h = 540*q, 1140*q; im = Image.new('RGB', (w, h), '#eaf1f8'); d = ImageDraw.Draw(im); R = lambda x0, y0, x1, y1, r, c: d.rounded_rectangle([x0*q, y0*q, x1*q, y1*q], r*q, fill=c)
    R(0, 0, 540, 120, 0, '#2f86e6'); d.ellipse([30*q, 40*q, 94*q, 104*q], fill='#ffd36b'); R(116, 58, 330, 84, 13, '#d9eaff')
    def blase(y, rechts, zeilen, hell):
        b = 380; x = 540-24-b if rechts else 24; ho = 36+38*len(zeilen); R(x, y, x+b, y+ho, 34, '#bfe3ff' if rechts else '#ffffff')
        for i, l in enumerate(zeilen): R(x+30, y+26+38*i, x+30+l, y+42+38*i, 8, '#7fa6c4' if rechts else '#a9b3bd')
        return y+ho+26
    if art == 'text':
        y = 150
        for r_, z in ((0, (300, 320, 210)), (1, (290, 160)), (0, (310, 280, 330, 120)), (1, (200,)), (0, (320, 300, 240))): y = blase(y, r_, z, 0)
    else: y = blase(150, 1, (300, 320, 250), 0); y = blase(y, 1, (280, 330), 0)
    im.resize((540, 1140), Image.LANCZOS).save(p); return p
def daumenbild():
    from PIL import Image, ImageDraw; p = f'{CA}/daumen.png'; q = 3; im = Image.new('RGBA', (420*q, 420*q), (0, 0, 0, 0)); d = ImageDraw.Draw(im); R = lambda x0, y0, x1, y1, r, c: d.rounded_rectangle([x0*q, y0*q, x1*q, y1*q], r*q, fill=c)
    R(0, 0, 420, 420, 70, '#ffffff'); d.polygon([(30*q, 360*q), (4*q, 418*q), (100*q, 400*q)], fill='#ffffff'); g, k = '#ffc928', '#e39a12'
    for f, e in ((k, 9), (g, 0)):
        d.polygon([(x*q, y*q) for x, y in ((128-e, 200), (182-e, 142), (196-e, 66-e), (222, 50-e), (250+e, 66), (256+e, 110), (240+e, 172), (240, 200))], fill=f); d.ellipse([(196-e)*q, (44-e)*q, (256+e)*q, (112+e)*q], fill=f); R(118-e, 180-e, 250, 346+e, 34, f)
        for i in range(4): R(190-e, 172+44*i-e, 330-9*abs(i-1)+e, 172+44*i+42+e, 21, f)
    for i in range(1, 4): d.line([(222*q, (172+44*i)*q), (300*q, (172+44*i)*q)], fill=k, width=4*q)
    R(70, 188, 112, 350, 12, '#3b83e0'); im.resize((420, 420), Image.LANCZOS).save(p); return p
def handy(art='text'):
    import props; o = props.make('handy', screen=bildschirm(art), strength=1.1)
    return o
def daumen(tel, f0):
    """thumb bubble that pops up on the screen"""
    import bpy; b = .044; o = kern._mesh('daumen', [(-b/2, 0, -b/2), (b/2, 0, -b/2), (b/2, 0, b/2), (-b/2, 0, b/2)], [(0, 1, 2, 3)], None, False); uv = o.data.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    m = bpy.data.materials.new('daumen'); m.use_nodes = True; nt = m.node_tree; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(daumenbild()); nt.links.new(t.outputs[0], p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = 1.05; p.inputs['Base Color'].default_value = (0, 0, 0, 1); p.inputs['Roughness'].default_value = .3; nt.links.new(t.outputs[1], p.inputs['Alpha']); o.data.materials.append(m)
    o.parent = tel; o.location = (-.004, -.0052, -.012); key(o, 'scale', [(1, (0, 0, 0)), (f0, (0, 0, 0)), (f0+7, (1, 1, 1))], 'federnd'); return o
# ----------------------------------------------------------------- notes of the whistling
def note(m, doppelt=False):
    O = []
    for x in ((0, .055) if doppelt else (0,)): k = kugel(1, (x, 0, 0), m, (.021, .010, .015), 3); k.rotation_euler = (0, -.4, 0); O += [k, zyl(.0036, .085, (x+.017, 0, .043), m, n=12)]
    if doppelt: O.append(AB().loft([[(x, y, z+s) for y, z in ((-.004, 0), (.004, 0), (.004, .014), (-.004, .014))] for x, s in ((.014, .074), (.075, .080))], m, 'balken', True, 0))
    else: O.append(schlauch([(.017, 0, .085), (.034, 0, .066), (.043, 0, .045), (.038, 0, .028)], .0048, m, [1, 1, .8, .2]))
    return gruppe(O, name='note')
def noten(ort, f0, f1, richt=(.05, -.10, .22), takt=9, seed=2, gr=1.):
    rng = random.Random(seed); m = [mat('note1', '#ffd21f', .3, lack=.5, leucht=.35), mat('note2', '#ffffff', .3, lack=.5, leucht=.35)]; i = 0; f = f0; d = np.array(richt)
    while f < f1:
        g = note(m[i % 2], i % 3 == 1); e = np.array(ort); s = rng.choice((-1, 1)); L = 26; P = []; q = gr*rng.uniform(.85, 1.1)
        for k in range(5): u = k/4; P.append((f+L*u, tuple(e+d*u*1.0+np.array([s*.030*math.sin(u*6), 0, 0]))))
        key(g, 'location', P, 'linear'); key(g, 'scale', [(1, (0, 0, 0)), (f-.5, (0, 0, 0)), (f+5, (q,)*3), (f+L-6, (q,)*3), (f+L, (0, 0, 0))], 'weich'); key(g, 'rotation_euler', [(f, (0, -.3*s, 0)), (f+L/2, (0, .3*s, 0)), (f+L, (0, -.3*s, 0))], 'weich'); i += 1; f += takt
# ----------------------------------------------------------------- driver at the wheel
GRIFF = dict(curl=(43, 66, 67, 48), joints=(.35, 1.5, .9), thumb=(23, 4, 42), thumb_in=60, spread=0)          # searched on the real wheel: skin at most 2 mm in the leather, fingers round the rim
def fahren(h, Mo, winkel, N, kopfneig=None, blick=None, schritt=4):
    """both hands grip the rim just above the spokes and follow the wheel angle (degrees, + = left turn): palm from outside, fingers round the far side, thumb inside"""
    import bpy; from mathutils import Vector; g, hal = lenkrad(); a = math.radians(24); n = Vector((0, math.cos(a), math.sin(a))); u = Vector((0, -math.sin(a), math.cos(a))); K = Mo._mo(h).k['arm']; B = h.rig.pose.bones; bpy.context.view_layer.update(); F = list(range(2, N+2*schritt, schritt))          # a pose starts at its frame and has arrived `blend` later: keyed one step early
    kopf_ = lambda b: h.rig.matrix_world @ B[b].head; S_ = ((1, 'L'), (-1, 'R')); sh = {s: kopf_('upperarm01.'+q).copy() for s, q in S_}; kor = {(s, f): Vector() for s, _ in S_ for f in F}; ZIEL = {}; ki, ro = math.radians(16.5), math.radians(-10.7)
    def arm_(s, f):
        p = math.radians(26-s*winkel(f)); r = Vector((s*math.cos(p), 0, 0))+u*math.sin(p); m = RAD+r*.185; tg = (-n).cross(r).normalized(); tg = tg*s*(1 if ((-n).cross(Vector((s, 0, 0)))*s).z > 0 else -1); d = -n*math.cos(ki)+tg*math.sin(ki); pa = -r*math.cos(ro)-n*math.sin(ro); pa = (pa-d*(pa @ d)).normalized()
        z = m-pa*.0383+d*.0293; ZIEL[s, f] = z; q = (z-d*.085-sh[s]+kor[s, f])/K; return dict(space='sh', at=(q[0]*s, q[1], q[2]), dir=(d[0]*s, d[1], d[2]), palm=(pa[0]*s, pa[1], pa[2]), pole=(.55, .35, -1), **GRIFF)
    def posen():
      Mo.clear(h, 'pose')
      with Mo.batch(h):
        for f in F: kn = kopfneig(f) if kopfneig else 0; Mo.set_pose(h, 'zeigt', f-schritt if f > 2 else 0, blend=schritt, chest=(1, .3*kn, 0), head=(-1, .75*kn, 0), neck=(1, .5*kn, 0), arm_L=arm_(1, f), arm_R=arm_(-1, f))
    for lauf in range(4):
        posen(); w = 0.
        for f in F:
            bpy.context.scene.frame_set(f); bpy.context.view_layer.update()
            for s, q in S_: d = ZIEL[s, f]-kopf_('finger3-1.'+q); w = max(w, d.length); kor[s, f] = kor[s, f]+d
    posen(); print('Hände am Rad: größte Abweichung mm', round(w*1000, 1)); je_bild(g, 'rotation_euler', lambda f: (0, 0, math.radians(winkel(f))), N); gurt_um(h, 1); return g
def gurt_um(h, aussen, frame=1):
    """three-point belt laid onto the clothes: rays from inside the body outwards find the cloth, the band rides on the chest bone. aussen = side of the door (+1/-1 in x)"""
    import bpy; from mathutils import Vector; sc = bpy.context.scene; K = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.split('.')[0] in [f'{h.key}_{n}' for n in ('top', 'coat', 'trousers')]]
    weit_ = .055 if len([o for o in K if 'coat' in o.name]) else .012
    for o in K: o.hide_viewport = False
    sc.frame_set(frame); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); E = [(o.evaluated_get(dg), o.matrix_world.copy()) for o in K]; B = h.rig.pose.bones; W = h.rig.matrix_world; pos = lambda n: W @ B[n].head
    sch = (pos('upperarm01.L')+pos('upperarm01.R'))/2; hue = (pos('upperleg01.L')+pos('upperleg01.R'))/2; X = sch.x
    def aussenhaut(p, d, fern=9.):
        """outermost cloth along the ray, but not farther than `weit` behind the first hit (arms in front do not count)"""
        T = []
        for e, M in E:
            I = M.inverted(); q, r = I @ p, (I.to_3x3() @ d).normalized(); a = 0
            for _ in range(8):
                ok, x, _n, _i = e.ray_cast(q+r*1e-4*a, r) if a else e.ray_cast(q, r)
                if not ok: break
                T.append((M @ x-p).length); q = x+r*2e-4; a = 0
        T = sorted(t for t in T if .03 < t < fern); return p+d*(max(t for t in T if t < T[0]+weit_) if T else .12)
    def band(S, breit=.047, ab=.009, fern=9.):          # fern: hits farther out are sleeves, not the body
        P = []
        for i, (p, d, *_) in enumerate(S):          # the whole width lies above the cloth: the highest of five rays counts
            if not d: P.append(Vector(p)); continue
            p, d = Vector(p), Vector(d).normalized(); q = (Vector(S[min(i+1, len(S)-1)][0])-Vector(S[max(0, i-1)][0])).cross(d).normalized()*breit*.5; P.append(p+d*(max((aussenhaut(p+q*w, d, fern)-p-q*w).length for w in (-1, -.5, 0, .5, 1))+ab))
        N = [Vector(d or e[0]).normalized() for _p, d, *e in S]
        for _ in range(9): P = [P[0]]+[max((P[i], (P[i-1]+P[i]*2+P[i+1])/4), key=lambda q: q @ N[i]) if S[i][1] else (P[i-1]+P[i]*2+P[i+1])/4 for i in range(1, len(P)-1)]+[P[-1]]
        V = []
        for i, p in enumerate(P): t = (P[min(i+1, len(P)-1)]-P[max(0, i-1)]).normalized(); q = t.cross(N[i]).normalized(); V += [tuple(p+q*breit*(j/4-.5)) for j in range(5)]
        o = kern._mesh('gurt', V, [(i*5+j, i*5+j+1, (i+1)*5+j+1, (i+1)*5+j) for i in range(len(P)-1) for j in range(4)], mat('gurtstoff', '#3d4754', .7, relief=.3, korn=900), True); m = o.modifiers.new('d', 'SOLIDIFY'); m.thickness = .0022; m.offset = 1; return o
    a = aussen; z0, z1 = sch.z, hue.z; ob = []; n = 26
    ob.append(((X+a*.235, sch.y+.24, z0+.075), None, (0, -.3, 1))); ob.append(((X+a*.175, sch.y+.15, z0+.075), None, (0, -.1, 1)))
    for w in (115, 90, 65, 40, 18): g = math.radians(w); ob.append(((X+a*.105, sch.y+.02, z0-.03), (0, -math.cos(g), math.sin(g))))
    for i in range(n): u = i/(n-1); ob.append(((X+a*(.098-.225*u), sch.y+(hue.y-sch.y)*u, z0-.045+(z1+.075-z0+.045)*u), (-a*.35*u**3, -1, .05)))
    ob.append(((X-a*.205, hue.y+.02, z1-.03), None, (-a, -.4, 0)))
    becken = [((X+a*.215, hue.y+.05, z1-.05), None, (a, -.4, .2))]+[((X+a*q, hue.y+.02, z1+.035), (a*(q/.16)**3*.9, -1, .75)) for q in np.linspace(.155, -.155, 16)]+[((X-a*.215, hue.y+.05, z1-.05), None, (-a, -.4, .2))]
    def anliegend(S, breit=.047, ab=.009, fern=.245):
        """band whose five long lines each lie on the cloth (the belly slopes away under a stiff band); hits beyond `fern` are sleeves"""
        R = np.full((len(S), 5), np.nan); O = []; D = []
        for i, (p, d, *e) in enumerate(S):
            p, d = Vector(p), Vector(d or e[0]).normalized(); q = (Vector(S[min(i+1, len(S)-1)][0])-Vector(S[max(0, i-1)][0])).cross(d).normalized()*breit; O.append([p+q*(j/4-.5) for j in range(5)]); D.append(d)
            for j in range(5):
                r = (aussenhaut(O[i][j], d, fern)-O[i][j]).length if S[i][1] else 0.
                if abs(r-.12) > 1e-6: R[i, j] = r
        g = np.arange(len(S))
        for j in range(5): ok = ~np.isnan(R[:, j]); R[:, j] = np.interp(g, g[ok], R[ok, j])
        for _ in range(4): R[1:-1] = np.maximum(R[1:-1], (R[:-2]+2*R[1:-1]+R[2:])/4) if _ < 2 else (R[:-2]+2*R[1:-1]+R[2:])/4+.0006; R[:, 1:-1] = np.maximum(R[:, 1:-1], (R[:, :-2]+R[:, 2:])/2)
        V = [tuple(O[i][j]+D[i]*(R[i, j]+(ab if S[i][1] else 0))) for i in range(len(S)) for j in range(5)]
        o = kern._mesh('gurt', V, [(i*5+j, i*5+j+1, (i+1)*5+j+1, (i+1)*5+j) for i in range(len(S)-1) for j in range(4)], mat('gurtstoff', '#3d4754', .7, relief=.3, korn=900), True); m = o.modifiers.new('d', 'SOLIDIFY'); m.thickness = .0022; m.offset = 1; return o
    b1, b2 = band(ob), band(becken) if a < 0 else anliegend(becken);
    if __import__('os').environ.get('GURTALT') and aussen > 0:          # old place of the belt, only to know which part of the picture changes
        alt = band(becken); alt.hide_render = True; b2['flick'] = alt['flick'] = 1
    print('Beckengurt', h.key, 'hoechster Punkt über der Hüfte cm', round(max((b2.matrix_world @ v.co).z for v in b2.data.vertices)*100-z1*100, 1), 'vorn', round(hue.y*100-min((b2.matrix_world @ v.co).y for v in b2.data.vertices)*100, 1)); sl = box((.030, .055, .075), (X-a*.212, hue.y+.03, z1-.055), mat('schloss', '#22262b', .4, lack=.4), .006); box((.018, .02, .012), (X-a*.212, hue.y+.02, z1-.014), mat('taste_r', '#e02a20', .4), .003)
    M = b1.matrix_world.copy(); b1.parent = h.rig; b1.parent_type = 'BONE'; b1.parent_bone = 'spine02'; bpy.context.view_layer.update(); b1.matrix_world = M
    for o in K: o.hide_viewport = True
    return b1, b2
def wagen(t, S, land=True, **kw):
    """studio sky, sun, land, open car"""
    studio(s=1.4, mitte=(0, -.2, .9), key=.55, fuell=.75, kante=.6); sonne(2.6); u = landschaft(S, t.N, **kw)[1] if land else None; huelle(); innenraum(); licht_innen((0, -.1, 1.05), 9.); return u
def mitfahren(S, u, grad=7.):
    """how far a loose passenger is thrown to the outside: + = to +x"""
    return lambda f: grad*S.neigung(u(f-3), 1.)/math.radians(1.)
def lena_im_auto(t, S, u, f_blick=None, blickpose=None, **kw):
    """Lena with the phone; body sways with the bends"""
    h, Mo = person('lena', t, -SITZX, 3, **kw); KO().stirnrot(h, [(1, 0.)]); m = mitfahren(S, u); arm = dict(arm_R=dict(__import__('_poses').POSES['handy_schauen']['arm_R'], at=(-.065, -.285, -.125)), arm_L=dict(__import__('_poses').HANDS['schoss'], at=(-.021, .130, .109), dir=(.05, -.93, -.02), palm=(.138, -.02, -1), curl=(2, 4, 6, 9), thumb=(6, -6, 10)))          # left hand rests flat on the thigh
    with Mo.batch(h):
      for f in range(0, t.N+8, 8):
        r = m(f); hoch = f_blick(f) if f_blick else 0.; Mo.set_pose(h, 'handy_schauen', f, blend=8, head=(9-13*hoch, .9*r, -2), neck=(8-9*hoch, .6*r, -2), chest=(2, .8*r, 0), **(arm if hoch < .5 or not blickpose else {'arm_R': dict(arm['arm_R'], at=blickpose)}))
    gurt_um(h, -1); return h, Mo
def schein(tel, h, N, w=1.1):
    """light of the screen on her face"""
    from common import area; e = __import__('actors').eyes(h); a = area(tel.matrix_world.translation, e, .10, w, (.75, .88, 1), 'schirmlicht'); a.visible_camera = False; return a
def jonas_faehrt(t, S, u, emo='freundlich'):
    from actors import eyes; j, Mo = person('jonas', t, SITZX, 5); q = eyes(j); fahren(j, Mo, lambda f: 26*S.neigung(u(f+4), 1)/math.radians(1), t.N, lambda f: -4*S.neigung(u(f+5), 1)/math.radians(1)); Mo.emotion(j, emo, 0); Mo.look(j, (q[0], -8, q[2]-.2), 0); return j
def nah_lena(e): return ((e[0]-.66, e[1]-.86, e[2]+.04), (e[0]+.035, e[1]-.085, e[2]-.105))          # shared by the first and the last picture
WEIT = ((-2.25, -2.50, 1.66), (.0, -.20, .83))          # the open car with both people: first and last picture
KURVE1 = dict(amp=3.2, lang=62., v=.62)
# ================================================================= shots
def s1(t):          # reading, then the stomach
    from actors import eyes; S = Strasse(u0=6., **KURVE1); u = wagen(t, S); m = t.wort('Magen'); h, Mo = lena_im_auto(t, S, u); jonas_faehrt(t, S, u); tel = handy(); e = eyes(h)
    n = t.wort('Nachricht'); bl = {k: [(0, 0), (m+15, 0), (m+17, .95), (m+20, .95), (m+23, .0)] for k in ('eye-left-closure', 'eye-right-closure')}; h.extra = bl
    with Mo.batch(h): Mo.attach(h, tel, 'R', 'phone'); Mo.emotion(h, 'schmunzelt', 0); Mo.emotion(h, 'elend', m-12, blend=8); Mo.emotion(h, 'backen', m, blend=4); Mo.emotion(h, 'uff', m+15, blend=4); Mo.emotion(h, 'backen', m+22, blend=4); Mo.look(h, (e[0]+.03, e[1]-.30, e[2]-.34), 0, head=.25)
    gruen(h, [(1, .12), (n, .2), (m-3, .32), (m+9, 1.)]); backen(h, [(1, 0), (m-1, 0), (m+4, 1.15), (m+12, 1.), (m+17, .15), (m+22, .2), (m+26, 1.2), (t.N, 1.05)]); gesichtslicht(e, .62); A, B = nah_lena(e)
    kamera([(1, *WEIT), (n+2, (WEIT[0][0]+.22, WEIT[0][1]+.26, WEIT[0][2]-.05), (-.05, -.18, .90)), (m+1, (A[0]+.09, A[1]+.26, A[2]), (B[0]-.01, B[1], B[2]+.05)), (t.N, (A[0]+.14, A[1]+.35, A[2]-.01), (B[0]-.02, B[1], B[2]+.058))], 48); rollen(lambda f: -4.5*S.neigung(u(f), 1)/math.radians(1), t.N)
def s2(t):          # the driver whistles
    from actors import eyes; S = Strasse(u0=20., **KURVE1); u = wagen(t, S); p = t.wort('pfeift'); nei = lambda f: S.neigung(u(f), 1)/math.radians(1); h, Mo = lena_im_auto(t, S, u); tel = handy(); e = eyes(h); j, _ = person('jonas', t, SITZX, 5); q = eyes(j)
    with Mo.batch(h): Mo.attach(h, tel, 'R', 'phone'); Mo.emotion(h, 'elend', 0); Mo.emotion(h, 'neid', p-6, blend=5); Mo.look(h, (e[0]+.05, e[1]-.3, e[2]-.3), 0, head=.3); Mo.look(h, tuple(q), p-8, head=.75, blend=5)
    gruen(h, [(1, 1.)]); fahren(j, Mo, lambda f: 26*nei(f+4), t.N, lambda f: -4*nei(f+5)+4*math.sin(f*.75)*w01((f-p+4)/6))
    with Mo.batch(j): Mo.emotion(j, 'grinst', 0); Mo.emotion(j, 'pfiff', p-5, blend=5); Mo.look(j, (q[0]-.1, -6, q[2]-.1), 0)
    gesichtslicht(q, .55); gesichtslicht(e, .35, 1); noten((q[0]-.085, q[1]-.13, q[2]-.075), p-1, t.N, (-.34, -.02, .20), 6, gr=1.0)
    kamera([(1, (.10, -2.45, 1.40), (.10, -.10, 1.10)), (p+3, (.20, -1.95, 1.36), (.24, -.10, 1.14)), (t.N, (.22, -1.85, 1.36), (.255, -.10, 1.15))], 52); rollen(lambda f: -4*nei(f), t.N)
def _streit(t, treffer, mitte=(7.0, -.8, 3.95), f0=None, gr=1.02):
    """blue calm ball and red wild star run in along the nerves and bounce off each other at the frames `treffer`"""
    H = KO(); cm = H.cm; C = H.C; b = kugel(gr*C, (0, 0, 0), BLAU(), sub=4); r = zacken(ROT(), gr*C, 16); A, Z = H.bahn(AUGNERV), H.bahn(OHRNERV); f0 = f0 or treffer[0]-14; T = treffer
    def ab(f):             # how far apart after the hits
        if f < T[0]: return 0.
        k = max(q for q in T if q <= f); nx = min([q for q in T if q > f] or [k+26]); d = nx-k; x = (f-k)/d; return 4*x*(1-x)*min(1., d/14) if nx in T else .55*(1-math.exp(-(f-k)/3.))
    def pb(f): u = w01((f-f0)/(T[0]-f0))*.93; p, _ = A(u-.20*ab(f)); return tuple(np.array(cm(*p))+np.array([-gr*.55*C*w01((u-.8)/.1), -.07, .0]))
    def pr(f): u = w01((f-f0)/(T[0]-f0))*.93; p, _ = Z(u-.20*ab(f)); w = .10*C; return tuple(np.array(cm(*p))+np.array([gr*.55*C*w01((u-.8)/.1)+w*math.sin(f*2.1), -.07, w*math.cos(f*2.9)]))
    je_bild(b, 'location', pb, t.N); je_bild(r, 'location', pr, t.N); je_bild(r, 'rotation_euler', lambda f: (.5*math.sin(f*.9), f*.35, .3*math.sin(f*1.3)), t.N); je_bild(b, 'scale', lambda f: (1+.05*math.sin(f*.3),)*3, t.N)
    for i, q in enumerate(T): funken(tuple(np.array(cm(*mitte))+(0, -.10, 0)), q, 18, .30, .011, i+3)
    return b, r
def s3(t):          # quarrel in the head
    H = KO(); cm = H.cm; s = t.wort('Streit'); studio(s=1.35, mitte=cm(6.8, 0, -1.2)); G, k, m = kopf(); gruenkopf(k, [(1, -18.), (t.N, -18.)]); _streit(t, [s+3, s+15], f0=max(1, s-20))
    key(G, 'rotation_euler', [(1, (0, .02, 0)), (s+2, (0, 0, 0)), (s+5, (0, .05, 0)), (s+9, (0, -.035, 0)), (s+15, (0, .01, 0)), (s+18, (0, .04, 0)), (s+23, (0, -.02, 0)), (t.N, (0, 0, 0))], 'weich')
    key(m, 'rotation_euler', [(1, (0, 0, 0)), (12, (0, .25, 0)), (24, (0, -.25, 0)), (36, (0, .2, 0)), (t.N, (0, -.1, 0))])
    kamera([(1, cm(-6, -56, 2), cm(5.6, 0, -1.4)), (s, cm(-1, -42, 2), cm(6.0, 0, .6)), (t.N, cm(1, -36, 2.5), cm(6.3, 0, 1.5))], 62)
def auge_schnitt():
    """eyeball cut in half, optical axis = +z, cut face looks to -y, unit = 1 cm (radius 1.2). Returns group"""
    A = AB(); O = []; g = lambda a: math.radians(a); bog = lambda r, a0, a1, n=30: [(r*math.sin(g(a)), r*math.cos(g(a))) for a in np.linspace(a0, a1, n)]
    def schale(ra, ri, a0, a1, m, innen, nm): P = bog(ra, a0, a1)+bog(ri, a1, a0); return A.halbdreh([(max(0, x)*1000, z*1000) for x, z in P], m, innen=innen, name=nm)
    O.append(schale(1.20, 1.105, 33, 179.9, mat('lederhaut_auge', '#fbf7f0', .25, lack=.7, relief=.05, korn=6, fleck=.10, fleck_farbe='#f3c9bf'), mat('sklera_schnitt', '#fffaf2', .45), 'sklera')); O.append(schale(1.105, 1.06, 38, 179.9, mat('aderhaut', '#8e1f26', .4), mat('aderhaut_s', '#a8262e', .45), 'aderhaut')); O.append(schale(1.06, .985, 48, 179.9, mat('netzhaut', '#ff9a4a', .3, lack=.6, relief=.1, korn=8, fleck=.2), mat('netzhaut_s', '#ffb067', .4), 'netzhaut'))
    P = [(r, .985+.36*(1-(r/.66)**2)**.80) for r in np.linspace(0, .655, 22)]; P2 = [(r, .985+.275*(1-(r/.60)**2)**.80) for r in np.linspace(.595, 0, 22)]; O.append(A.halbdreh([(x*1000, z*1000) for x, z in P+P2], mat('hornhaut', '#cdeeff', .03, lack=1., alpha=.42), innen=mat('hornhaut_s', '#9bdcff', .1, lack=.6, alpha=.85), name='hornhaut'))
    O.append(A.halbdreh([(x*1000, z*1000) for x, z in [(.20, .93), (.40, .915), (.62, .90), (.66, .84), (.60, .82), (.40, .85), (.20, .89)]], mat('iris', '#2f9d8f', .3, lack=.7, relief=.5, korn=16, fleck=.4), innen=mat('iris_s', '#1f7469', .4), name='iris'))
    O.append(A.halbdreh([(x*1000, z*1000) for x, z in [(0, .87), (.18, .85), (.34, .78), (.43, .67), (.36, .54), (.18, .45), (0, .42)]], mat('linse', '#fff6cf', .06, lack=1., alpha=.80), innen=mat('linse_s', '#fff0b0', .15, lack=.8, alpha=.9), name='linse'))
    for s in (-1, 1): O.append(schlauch([(s*.44, .01, .67), (s*.62, .01, .74), (s*.80, .01, .72)], .035, mat('zonula', '#e78a86', .4), [.4, 1, 1.6]))
    G = gruppe([gruppe(O)]); return G
def s4(t):          # the eye holds on to the phone: nothing moves
    import bpy; from mathutils import Vector, Matrix; H = KO(); studio(s=3.6, mitte=(0, 0, .5)); d_ = t.wort('Handy'); me = t.wort('melden'); st = t.wort('still'); auge = Vector((.62, 0, 1.30)); tel = Vector((-1.05, -.1, -.95)); ax = (tel-auge).normalized(); E = auge_schnitt(); yy = Vector((0, 1, 0)); z = Vector((ax.x, 0, ax.z)).normalized(); x = yy.cross(z); E.matrix_world = Matrix.Translation(auge) @ Matrix((x, yy, z)).transposed().to_4x4() @ Matrix.Scale(1.18, 4)
    p = handy('text'); p.scale = (17., 17., 17.); p.location = tel; p.rotation_euler = (math.radians(-14), math.radians(-8), math.radians(38)); bpy.context.view_layer.update()
    lin = auge+z*.85; fov = auge-z*1.16; sch = tel+Vector((.12, -.12, .32)); li = AB().geiststoff('lichtstrahl', '#5fd2ff', .50, .3, .20)
    def kegel(a, b, r0, r1, nm): a, b = Vector(a), Vector(b); o = dreh([(r0, 0), (r1, (b-a).length)], li, 40, nm, a, zu=False); o.rotation_euler = (b-a).to_track_quat('Z', 'Y').to_euler(); return o
    k1 = kegel(sch, lin, .62, .20, 'strahl1'); k2 = kegel(lin, fov, .20, .02, 'strahl2')
    for o in (k1, k2): key(o, 'scale', [(1, (.75, .75, 1)), (d_, (.8, .8, 1)), (d_+5, (1.15, 1.15, 1)), (d_+12, (1, 1, 1))], 'weich'); 
    strom([tuple(sch), tuple(lin), tuple(fov)], 16, .035, mat('lichtkorn', '#e9fbff', leucht=2.), 1, t.N, 26, .06); fl = kugel(.10, tuple(fov+z*.05), mat('brennpunkt', '#aef0ff', leucht=2.2), (1, 1, 1), 3); wackeln(fl, 'scale', .12, 2.5)
    n0 = auge-z*1.36+x*(-.10); nw = [tuple(n0+z*.12), tuple(n0-z*.35), (1.98, .05, 2.95), (1.55, .0, 3.45), (.75, -.05, 3.55), (-.35, -.1, 3.40)]; nerv = schlauch(nw, .17, M('nerv')); nerv.data.bevel_resolution = 8; hu = schlauch(nw[:-1], .21, KO().geist('huellhaut', '#fff3e4', .12, .8, 1.6))
    at = H.bahn(nw); b = kugel(.30, (0, 0, 0), BLAU(), sub=4); u = lambda f: w01((f-me+2)/(st-me+2)); zit = lambda f: .10*(1-w01((f-st+7)/7))
    je_bild(b, 'location', lambda f: tuple(at(u(f))[0]+np.array([zit(f)*math.sin(f*2.3), -.18, zit(f)*math.cos(f*3.1)])), t.N); key(b, 'scale', [(1, (0, 0, 0)), (me-3, (0, 0, 0)), (me+2, (1, 1, 1)), (st, (1, 1, 1)), (st+5, (1.55, 1.55, 1.55)), (st+9, (1.4, 1.4, 1.4))], 'weich')
    for i, (r, q) in enumerate(((.62, 0), (.86, 4))): ri = schlauch([(r*math.cos(a), 0, r*math.sin(a)) for a in np.linspace(0, 2*PI, 16, endpoint=False)], .035, BLAU(), zyklisch=True); ri.location = nw[-1]; key(ri, 'scale', [(1, (0, 0, 0)), (st+q, (0, 0, 0)), (st+q+7, (1, 1, 1))], 'raus')
    S = Strasse(amp=3., lang=34., v=.42); g, uu = landschaft(S, t.N, 0., baeume=60, weit=150, posten=False); L = bpy.data.objects.new('kulisse', None); bpy.context.scene.collection.objects.link(L); g.parent = L; L.scale = (.55,)*3; L.location = (0, 26, -5.0); L.rotation_mode = 'XYZ'; je_bild(L, 'rotation_euler', lambda f: (0, .17*math.sin(f*.17+.4), PI), t.N); je_bild(L, 'location', lambda f: (1.8*math.sin(f*.17), 26, -4.2+.5*math.sin(f*.34)), t.N); sonne(2.)
    kamera([(1, (-1.4, -10.6, .1), (-.30, 0, .05)), (me-6, (-.2, -13.2, 1.2), (.0, 0, .75)), (t.N, (.3, -12.4, 1.8), (.02, 0, 1.10))], 62)
def ohr_loch(o, gang, q, ort, mg, m=(7.65, -2.45), r=(.62, .80), n=96, ringe=60):
    """opens the skin at the entrance of the ear canal and grows the canal out of the skin itself: one mesh, no cut edge, no gap. gang(u, v) = canal wall in the world, ort = place of the head, q = its size"""
    import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.subdivide_edges(b, edges=[e for e in b.edges if all(abs(v.co.x-m[0]) < 1.6 and abs(v.co.z-m[1]) < 1.8 and v.co.y < 0 for v in e.verts)], cuts=2, use_grid_fill=True, smooth=.5)
    el = lambda c: math.hypot((c.x-m[0])/r[0], (c.z-m[1])/r[1]); vorn = [v for v in b.verts if v.co.y < -5 and el(v.co) < 2.6]
    bmesh.ops.delete(b, geom=[f for f in b.faces if f.calc_center_median().y < -5 and el(f.calc_center_median()) < 1], context='FACES'); b.verts.ensure_lookup_table()
    ket = []; rest = {e for e in b.edges if e.is_boundary and all(v.co.y < -5 and el(v.co) < 1.7 for v in e.verts)}
    while rest:          # chains of boundary edges; the longest one is the entrance
        st = [rest.pop()]; k = set(st)
        while st:
            for v in st.pop().verts:
                for e in v.link_edges:
                    if e in rest: rest.discard(e); k.add(e); st.append(e)
        ket.append(k)
    k = max(ket, key=len); print('Ohrrand', [len(z) for z in ket]); W = lambda v: math.atan2((v.co.z-m[1])/r[1], (v.co.x-m[0])/r[0]); rd = sorted({v for e in k for v in e.verts}, key=W); w = np.array([W(v) for v in rd]); y = np.array([v.co.y for v in rd])
    A = np.stack([np.ones_like(w)]+[g(h*w) for h in (1, 2, 3) for g in (np.cos, np.sin)], 1); C = np.linalg.lstsq(A, y, rcond=None)[0]; yr = lambda a: float(C@np.array([1.]+[g(h*a) for h in (1, 2, 3) for g in (np.cos, np.sin)]))
    for v, a in zip(rd, w): v.co = (m[0]+r[0]*math.cos(a), yr(a), m[1]+r[1]*math.sin(a))
    fest = set(rd); nah = [v for v in vorn if v.is_valid and v not in fest and el(v.co) < 2.0]
    for _ in range(90):          # the skin runs softly into the rim
        neu = {v: sum((e.other_vert(v).co for e in v.link_edges), __import__('mathutils').Vector())/max(1, len(v.link_edges)) for v in nah}
        for v, c in neu.items(): h = max(0, min(1, (2.0-el(v.co))/.6)); v.co = v.co.lerp(c, .8*h)
    o.data.materials.append(mg); vor = rd; y0 = float(np.mean(y)); neue = []
    for z in range(1, ringe+1):
        t = z/ringe; mi = w01(t/.16); R = []
        for a in w:
            g = gang(a/(2*PI), t); g = ((g[0]-ort[0])/q, (g[1]-ort[1])/q, (g[2]-ort[2])/q); e = 1-.10*math.sin(min(1, t/.16)*PI/2); p = (m[0]+r[0]*e*math.cos(a), yr(a)+.75*t/.16*.35, m[1]+r[1]*e*math.sin(a)); R.append(b.verts.new([p[c]*(1-mi)+g[c]*mi for c in range(3)]))
        for i in range(len(w)):
            i2 = (i+1) % len(w); fc = b.faces.new((vor[i], vor[i2], R[i2], R[i])); fc.smooth = True; neue.append(fc); fc.material_index = len(o.data.materials)-1 if z > 7 else 0
        vor = R
    b.normal_update(); mx = sum((f.normal.x*(f.calc_center_median().x-m[0])+f.normal.z*(f.calc_center_median().z-m[1])) for f in neue); [f.normal_flip() for f in neue if mx > 0]; b.to_mesh(o.data); b.free(); return y0
def s5(t):          # through the ear canal to the three canals
    H = KO(); d = t.wort('drei'); fl = t.wort('Flüssigkeit'); vo = t.wort('voller'); studio(s=3.0, mitte=(-.4, 0, 0)); licht0 = [z for z in __import__('bpy').data.objects if z.type == 'LIGHT']; q = 3.1; ax, az = 7.65, -2.45
    o = H.hautkopf(mat('ohrhaut', '#d9977c', .52, sss=.0, relief=.08, korn=14, fleck=.06, fleck_farbe='#cf8469', lack=.05)); weg = -9.5
    def gang(u, v): a = 2*PI*u; r = (1.95 if v < .12 else 1.55)*(1+.07*math.sin(3*a+9*v)+.05*math.sin(5*a-14*v)); r += .55*max(0, 1-v/.14)**1.5; return (-.4+r*.95*math.cos(a)+.5*math.sin(v*3.0), weg-.45+v*6.2, .1+r*1.12*math.sin(a)+.45*math.sin(v*2.6))
    vm = [v.co.y for v in o.data.vertices if v.co.y < -5 and math.hypot((v.co.x-ax)/.62, (v.co.z-az)/.80) < 1.15]; y0 = float(np.mean(vm)); o.scale = (q,)*3; o.location = (-ax*q-.4, weg-y0*q, -az*q+.1)
    ohr_loch(o, gang, q, tuple(o.location), mat('gang', '#d8ab95', .46, lack=.18, relief=.30, korn=2.2, fleck=.25, fleck_farbe='#cc8f7c')); rng = random.Random(3); hm = mat('ohrhaar', '#6b4630', .5); HA = []
    for i in range(30): u, v = rng.random(), rng.uniform(.20, .50); p = np.array(gang(u, v)); c = np.array([gang(0, v)[0]*.5+gang(.5, v)[0]*.5, p[1], gang(.25, v)[2]*.5+gang(.75, v)[2]*.5]); e = p+(c-p)*rng.uniform(.14, .26)+(0, -.22, 0); HA.append(schlauch([tuple(p), tuple((p+e)/2+(0, -.05, .05)), tuple(e)], .011, hm, [1, .7, .2]))
    aus = d-3
    for z in [o]+HA: AB().sichtbar(z, 0, aus)
    L = labyrinth(); alle = [L['haut'], L['fluss'], L['knochen']]+L['nerven']; G = gruppe(alle)
    for m in (kern._M['haeutchen'], kern._M['endolymphe']):
        for i, f in enumerate((d, d+8, d+16)): H.wert(m, f'an{i}', [(1, 0), (f, 0), (f+3, 1), (f+8, 1 if i == 2 else .9), (d+26, .9), (d+32, 0.)])
    for i, (k, P) in enumerate(KANAL.items()): P = P if i % 2 else P[::-1]; [setattr(z, 'parent', G) for z in strom(P, 15, .052, mat('schwebe', '#ffffff', .4, leucht=1.3), vo-4, t.N, 30, .035, seed=i+2)]
    key(G, 'rotation_euler', [(1, (0, 0, -.10)), (d-4, (0, 0, -.16)), (fl, (0, 0, .16)), (fl+7, (0, .09, .2)), (fl+14, (0, -.05, .22)), (t.N, (0, .02, .24))], 'weich')
    kamera([(1, (-6.5, -58., 4.), (.6, -9, 1.4)), (11, (-.6, -17., .5), (-.3, -6, .1)), (d-4, (-.1, -8.4, .35), (-.4, 0, .15)), (d+5, (-.8, -14.6, 1.1), (-.42, 0, -.15)), (t.N, (.0, -13.6, 1.9), (-.38, 0, -.25))], 62); from common import area; from mathutils import Vector; a = area(Vector((-.4, weg+1.2, .9)), Vector((-.4, 0, 0)), .8, 120, (1, .95, .9), 'ganglicht'); a2 = area(Vector((-34, weg-20, 30)), Vector((0, weg, 0)), 5, 15000, (1, .95, .88), 'ohrlicht'); a2.visible_camera = False; AB().sichtbar(a2, 0, aus); a.visible_camera = False; AB().sichtbar(a, 0, aus); a3 = area(Vector((-.4, weg-4, 3)), Vector((-.4, weg+2, 0)), 2.5, 500, (1, .95, .9), 'nachlicht'); a3.visible_camera = False; AB().sichtbar(a3, aus, t.N+9)
    for z in licht0: AB().sichtbar(z, aus, t.N+9)          # studio lights cut through the big skin head: only after it is gone
def s6(t):          # lying canal turns, the fluid stays behind and bends the hairs
    import bpy; H = KO(); K_ = t.wort('Kurve'); hi = t.wort('hinkt'); ve = t.wort('verbiegt'); studio(s=3.6, mitte=(0, -1.4, 0)); o, w = halbrohr(); O, K, nm = kuppel(); kg = gruppe(O); kg.location = (0, -RING, 0); X, R = AB().auto(); au = gruppe(X+[r[0] for r in R], name='auto'); au.scale = (.40,)*3; bpy.context.view_layer.update(); au.location = (0, -.80, -.35); au.rotation_euler = (0, 0, PI/2); D = gruppe([], name='dreh')
    for z in (o, w, kg, au): z.parent = D
    a0, a1 = math.radians(-22), math.radians(20); wi = lambda f: a0+(a1-a0)*w01((f-K_+1)/(ve+6-K_)) + .05*w01((f-ve)/30); fl = lambda f: (a1-a0+.05)*.86*w01((f-K_-5)/(ve+3-K_))*(1-.25*w01((f-ve-14)/20)); je_bild(D, 'rotation_euler', lambda f: (0, 0, wi(f)), t.N)
    rng = random.Random(8); mk = [mat('korn1', '#ffffff', .4, leucht=.9), mat('korn2', '#d8f6ff', .4, leucht=.7)]
    for i in range(130):
        p0 = rng.uniform(-PI, PI); s = rng.uniform(-.80, .80); r = rng.uniform(.028, .055); k = kugel(r, (0, 0, 0), mk[i % 2], sub=2); k.parent = D; tr = rng.uniform(.75, 1.1)
        def wo(f, p0=p0, s=s, tr=tr, i=i): e = fl(f)*tr; p = p0*math.exp(-e/(.45+p0)) if p0 >= 0 else p0-e*(1-.4*math.exp(p0/.3)); q = s*rr(p)*.95; b = .02*math.sin(f*.2+i); p += .12*math.exp(-(p/.2)**2)*(1 if p >= 0 else -1); return ((RING+q)*math.sin(p), -(RING+q)*math.cos(p), -.05+b)
        je_bild(k, 'location', wo, t.N, 2)
    for kb in K: H.skey(kb, [(1, 0.), (K_+2, 0.), (hi+4, .25), (ve-3, .45), (ve+7, 1.05), (ve+14, .95), (ve+20, 1.05), (t.N, .92)])
    AB().leuchten(nm, [(1, 0), (ve+2, 0), (ve+6, 2.2), (ve+11, .4), (ve+16, 2.4), (ve+22, .5), (ve+28, 2.2), (t.N, 1.)], '#ff1608')
    # curved arrow: the way the head turns
    n = 26; P = [(1.25*math.cos(a)+.0, -.80+1.25*math.sin(a), .30) for a in np.linspace(.0, 1.75, n)]; bo = schlauch(P, .085, 'licht_weiss'); key(bo, 'data.bevel_factor_end', [(1, 0.12), (K_-2, .25), (K_+10, 1)], 'weich'); e = P[-1]; a = 1.75+.05; sp = dreh([(0, 0), (.24, 0), (0, .42)], 'licht_weiss', 32, 'spitze', e); sp.rotation_euler = (-PI/2, 0, a); key(sp, 'scale', [(1, (0, 0, 0)), (K_+8, (0, 0, 0)), (K_+13, (1, 1, 1)), (ve-2, (1, 1, 1)), (ve+4, (0, 0, 0))], 'weich'); key(bo, 'scale', [(1, (1, 1, 1)), (ve-2, (1, 1, 1)), (ve+4, (0, 0, 0))], 'weich')
    zx = RING*math.sin(a1); kamera([(1, (-.8, -8.4, 10.6), (-.15, -1.15, 0)), (hi+6, (.1, -7.6, 9.9), (.1, -1.2, 0)), (ve+4, (zx+.1, -6.7, 5.7), (zx-.05, -2.70, -.1)), (t.N, (zx+.2, -6.3, 5.0), (zx-.10, -2.72, -.1))], 58)
def kegelhut():
    m, w = mat('kegel', '#ff6a13', .45, lack=.2), mat('kegelweiss', '#ffffff', .45); a = lambda z: .165*(1-z/.62)+.012
    return [box((.46, .46, .04), (0, 0, .02), m, .015), dreh([(a(0), .04), (a(.16), .20)], m, 32, zu=False), dreh([(a(.16), .20), (a(.28), .32)], w, 32, zu=False), dreh([(a(.28), .32), (a(.38), .42)], m, 32, zu=False), dreh([(a(.38), .42), (a(.47), .51)], w, 32, zu=False), dreh([(a(.47), .51), (.03, .62), (0, .63)], m, 32, zu=False)]
def s7(t):          # the ear reports: slalom
    import bpy; H = KO(); me = t.wort('meldet'); sl = t.wort('Slalom'); studio(s=4.6, mitte=(0, 0, 2.2)); LA = 7.6; v = .235; Y = 1.25; ph = -.6
    y = lambda x: Y*math.sin(PI*x/LA+ph); x_ = lambda f: v*(f+18*w01((f-sl+4)/12)); gi = lambda f: math.atan(Y*PI/LA*math.cos(PI*x_(f)/LA+ph)); kr = lambda f: math.sin(PI*x_(f)/LA+ph)
    X, R = AB().auto(); W = gruppe(X+[r[0] for r in R], name='auto'); W.location = (0, 0, 0); inn = gruppe([W]); W.location = (-1.95, 0, 0); je_bild(inn, 'location', lambda f: (0, y(x_(f)), 0), t.N); je_bild(inn, 'rotation_euler', lambda f: (.085*kr(f), 0, gi(f)), t.N)
    for g, _ in R: r0 = g.rotation_euler.copy(); je_bild(g, 'rotation_euler', lambda f: (0, x_(f)/AB().RADR, 0), t.N)
    st = box((70, 5.6, .30), (10, 0, -.15), mat('asphalt7', '#737a84', .8, relief=.2, korn=8, fleck=.1), .06); B = [box((70, .11, .02), (10, s*2.55, .004), mat('strich', '#ffffff', .6), .004) for s in (-1, 1)]; Z = []
    for i in range(8): g = gruppe(kegelhut()); g.scale = (1.5,)*3; g.location = (LA*(i-1)-ph*LA/PI+LA/2, 0, 0); Z.append(g)
    for i in range(-3, 24): Z.append(box((1.1, .10, .02), (i*2.4, 0, .004), mat('strich', '#ffffff', .6), .004))
    f_ = gruppe(Z); je_bild(f_, 'location', lambda f: (-x_(f), 0, 0), t.N)
    L = labyrinth(knochen=False, nerv=False, dicht=.30); G = gruppe([L['haut'], L['fluss']]); G.scale = (.80,)*3; HO = gruppe([G]); G.rotation_euler = (0, 0, math.radians(68)); je_bild(HO, 'rotation_euler', lambda f: (-.42*kr(f), .0, .75*gi(f)), t.N); je_bild(HO, 'location', lambda f: (-.1, .55*y(x_(f)), 3.62+.05*math.sin(f*.5)), t.N)
    for i, (k, P) in enumerate(KANAL.items()): [setattr(z, 'parent', G) for z in strom(P, 10, .055, mat('schwebe', '#ffffff', .4, leucht=1.3), 1, t.N, 26, .03, seed=i+2)]
    N0 = [(-.75, .30, -.05), (-1.5, .55, .15), (-2.15, .60, .8), (-2.45, .50, 1.75), (-2.5, .5, 2.9)]; ne = schlauch(N0, .13, M('nerv')); ne.parent = G; at = H.bahn(N0)
    for i in range(5): r = zacken(ROT(), .40, 14, i); r.parent = G; f0 = me+i*8; je_bild(r, 'location', lambda f, f0=f0: tuple(at((f-f0)/17)[0]), t.N); key(r, 'scale', [(1, (0, 0, 0)), (f0-1, (0, 0, 0)), (f0+2, (1, 1, 1)), (f0+15, (1, 1, 1)), (f0+18, (0, 0, 0))], 'linear')
    kamera([(1, (12.6, -4.6, 3.0), (0, 0, 2.05)), (t.N, (11.2, -3.2, 2.2), (0, 0, 2.15))], 58)
def s8(t):          # both reports clash, green rises
    H = KO(); cm = H.cm; n = t.wort('nicht'); z = t.wort('zusammen'); v = t.wort('vielen'); s = t.wort('schlecht'); studio(s=1.35, mitte=cm(6.8, 0, -1.2)); G, k, m = kopf(); gruenkopf(k, [(1, -17.), (z, -17.), (v+4, -11.), (s+8, 6.), (t.N, 10.)]); _streit(t, [max(4, n-4), z+4, z+18, s+2], f0=-9)
    je_bild(G, 'rotation_euler', lambda f: (0, .035*math.sin(f*.30)+.05*w01((f-v)/14)*math.sin(f*.22), 0), t.N); je_bild(m, 'rotation_euler', lambda f: (0, .3*math.sin(f*.33), 0), t.N)
    kamera([(1, cm(3, -31, 3), cm(6.6, 0, 1.9)), (v-4, cm(1, -36, 2), cm(6.2, 0, .8)), (s+6, cm(-5, -55, 1), cm(6.3, 0, -1.4)), (t.N, cm(-6, -55, 1), cm(6.4, 0, -1.4))], 62); rollen(lambda f: 2.6*math.sin(f*.17), t.N)
def s9(t):          # the driver sees the bend coming
    from actors import eyes; import bpy; ku = t.wort('Kurve'); ko = t.wort('kommen'); ih = t.wort('ihn')-2; S = Strasse(amp=17., lang=150., v=.50, u0=48.); uf = lambda f: S.u0+S.v*f; Lb = []
    def extra(S):
        m = mat('vorschau', '#3fd0ff', .5, leucht=1.7); O = []
        for i in range(30):
            u0 = S.u0+S.v*ku+7+i*2.1; V = []
            for u, w in ((u0, .62), (u0+.75, .62), (u0+1.45, .62)): V += [(*S.punkt(u+(.0), -SPUR-w), .05), (*S.punkt(u+.55, -SPUR), .05), (*S.punkt(u, -SPUR+w), .05)]
            o = kern._mesh('vorschau', V[:3]+V[3:6], [(0, 1, 4, 3), (1, 2, 5, 4)], m, False); f = ku-4+i*.8; AB().sichtbar(o, f); O.append(o)
        return O
    u = wagen(t, S, neig=4., extra=extra, baeume=60); nei = lambda f: S.neigung(uf(f), 1)/math.radians(1); j, Mo = person('jonas', t, SITZX, 5); q = eyes(j); h, _ = lena_im_auto(t, S, uf); tel = handy(); e = eyes(h)
    with Mo.batch(h): Mo.attach(h, tel, 'R', 'phone'); Mo.emotion(h, 'elend', 0); Mo.look(h, (e[0]+.05, e[1]-.3, e[2]-.3), 0, head=.3)
    gruen(h, [(1, 1.)]); lehn = zeitwert([(0, 0), (ko-3, 0), (ko+9, 9), (t.N+5, 8)]); fahren(j, Mo, zeitwert([(0, 3), (ko-8, 0), (ko+6, 4), (ko+22, 30), (t.N+9, 26)]), t.N, lambda f: lehn(f)+2.5*math.sin(f*.7)*w01((f-ih)/5))
    with Mo.batch(j): Mo.emotion(j, 'freundlich', 0); Mo.emotion(j, 'grinst', ih-6); Mo.emotion(j, 'pfiff', t.wort('selten')-1, blend=5); Mo.look(j, (q[0]+.0, -8, q[2]-.2), 0); Mo.look(j, (q[0]+1.6, -8, q[2]-.2), ku)
    gesichtslicht(q, .6); noten((q[0]-.085, q[1]-.13, q[2]-.07), t.wort('selten')+1, t.N, (-.24, -.02, .22), 6, 4, .85); licht_innen((SITZX, .1, 1.0), 5.); from common import area; from mathutils import Vector; hl = area(Vector((-.25, 1.5, 1.25)), Vector((.25, -.2, .8)), .8, 26, (1, .97, .92), 'hinten'); hl.visible_camera = False; hl.data.use_shadow = False; hl.visible_glossy = False; AB().sichtbar(hl, 0, ih)
    kamera([(1, (.06, .78, 1.31), (.22, -3, .84)), (ih-1, (.09, .60, 1.30), (.30, -3, .80))], 34); springen(ih, [(ih, (.10, -1.62, 1.36)), (t.N, (.20, -1.35, 1.35))], [(ih, (.30, -.10, 1.22)), (t.N, (.34, -.10, 1.23))]); d = bpy.data.objects['cam'].data
    for f, v in ((1, 30), (ih-1, 32), (ih, 50), (t.N, 52)): d.lens = v; d.keyframe_insert('lens', frame=f)
    for c in kurven(d):
        for k in c.keyframe_points: k.interpolation = 'CONSTANT' if abs(k.co[0]-ih+1) < .1 else 'SINE'
    rollen(lambda f: -3*nei(f), t.N, 1)
def s10(t):         # look up at the road, the green sinks
    from actors import eyes; S = Strasse(u0=36., **KURVE1); u = wagen(t, S); a = t.wort('Schau'); s = t.wort('Straße'); k = t.wort('kann'); hf = t.wort('helfen'); h, Mo = lena_im_auto(t, S, u, lambda f: w01((f-a-1)/9), (-.075, -.300, -.215)); tel = handy(); e = eyes(h); j, _ = person('jonas', t, SITZX, 5); q = eyes(j)
    with Mo.batch(h): Mo.attach(h, tel, 'R', 'phone'); Mo.emotion(h, 'elend', 0); Mo.emotion(h, 'besorgt', a+5); Mo.emotion(h, 'uff', k-3, blend=5); Mo.emotion(h, 'erleichtert', hf+6, blend=7); Mo.look(h, (e[0]+.05, e[1]-.3, e[2]-.3), 0, head=.25); Mo.look(h, (e[0]+.25, -9, e[2]-.15), a+2, head=.35)
    fahren(j, Mo, lambda f: 22*S.neigung(u(f+4), 1)/math.radians(1), t.N); Mo.emotion(j, 'freundlich', 0); Mo.look(j, (q[0], -8, q[2]-.2), 0)
    gruen(h, [(1, 1.), (k-6, 1.), (t.N-3, .0)]); backen(h, [(1, .25), (k-4, .25), (k, .9), (hf+3, .75), (t.N-2, 0)]); gesichtslicht(e, .5, 1); licht_innen(e, 7)
    kamera([(1, (-1.65, -.62, 1.13), (-.30, -.30, 1.06)), (s, (-1.72, -.58, 1.24), (-.32, -.27, 1.14)), (t.N, (-1.42, -.56, 1.25), (-.33, -.20, 1.16))], 46); rollen(lambda f: -3*S.neigung(u(f), 1)/math.radians(1), t.N)
def s11(t):         # the important message: a thumb. Ends in the first picture
    from actors import eyes; import bpy; n = t.wort('Nachricht'); d = t.wort('Daumen'); ho = t.wort('hoch'); S0 = Strasse(**KURVE1); S = Strasse(u0=6.-S0.v*t.N, **KURVE1); u = wagen(t, S); cut = ho-2; h, Mo = lena_im_auto(t, S, u); jonas_faehrt(t, S, u); tel = handy('leer'); e = eyes(h)
    with Mo.batch(h): Mo.attach(h, tel, 'R', 'phone'); Mo.emotion(h, 'schmunzelt', 0); Mo.emotion(h, 'genervt', d, blend=4); Mo.emotion(h, 'backen', ho+5, blend=4); Mo.emotion(h, 'schmunzelt', t.N-5, blend=5); Mo.look(h, (e[0]+.03, e[1]-.30, e[2]-.34), 0, head=.25)
    gruen(h, [(1, .1), (ho+4, .15), (ho+11, .75), (t.N-8, .6), (t.N, .12)]); backen(h, [(1, 0), (ho+4, 0), (ho+9, 1.15), (t.N-9, 1.), (t.N-1, 0)]); daumen(tel, d); gesichtslicht(e, .62); V = __import__('mathutils').Vector; ort = lambda f: (bpy.context.scene.frame_set(f), bpy.context.view_layer.update(), (tel.matrix_world.translation.copy(), (tel.matrix_world.to_3x3() @ V((0, -1, 0))).normalized()))[2]; A, B = nah_lena(e)
    weg = []
    for f in range(1, cut, 3):          # the camera rides along with the phone and closes in on it
        p, N_ = ort(f); q_ = w01((f-1)/(cut-2)); weg.append((f, tuple(p+N_*(.192-.032*q_)+V((.07-.05*q_, 0, .01))), tuple(p+V((0, 0, .002-.006*q_)))))
    p, N_ = ort(cut-1); weg = [w for w in weg if w[0] < cut-1]+[(cut-1, tuple(p+N_*.160+V((.02, 0, .01))), tuple(p+V((0, 0, -.004))))]; kamera(weg, 32); CP, ZP = [], []; c0 = np.array((A[0]+.12, A[1]+.30, A[2]-.01)); z0 = np.array((B[0]-.02, B[1], B[2]+.05)); c1, z1 = map(np.array, WEIT); d0, d1 = np.linalg.norm(c0-z0), np.linalg.norm(c1-z1); r0, r1 = (c0-z0)/d0, (c1-z1)/d1; g0 = ho+7
    for f in range(cut, t.N+1):          # even pull-back: distance grows by the same factor per frame, Lena drifts evenly to her place at the left
        q_ = w01((f-g0)/(t.N-g0)); ds = d0*(d1/d0)**q_; r = r0*(1-q_)+r1*q_; z_ = z0+(z1-z0)*q_*ds/d1; ZP.append((f, tuple(z_))); CP.append((f, tuple(z_+r/np.linalg.norm(r)*ds)))
    springen(cut, CP, ZP); rollen(lambda f: -4.5*S.neigung(u(f), 1)/math.radians(1) if f >= cut else 0, t.N, 1); d_ = bpy.data.objects['cam'].data
    for f, v in ((1, 32), (cut-1, 32), (cut, 48), (t.N, 48)): d_.lens = v; d_.keyframe_insert('lens', frame=f)
    for c in kurven(d_):
        for k in c.keyframe_points: k.interpolation = 'CONSTANT'
if __import__('os').environ.get('PRUEFEN'):          # PRUEFEN=1 python3 fakten/haende.py ..: the hand checker skips meshes hidden in the viewport, person() hides them for speed
    def _offen(g):
        def neu(t):
            r = g(t)
            for o in __import__('bpy').data.objects: o.hide_viewport = False
            return r
        return neu
    for _n in ('s1', 's2', 's9', 's10', 's11'): globals()[_n] = _offen(globals()[_n])
