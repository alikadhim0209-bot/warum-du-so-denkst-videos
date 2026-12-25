"""Why you cannot tickle yourself. Foot: fuss.py, head: fakten/hirnfrost/kopf.py, robot and feather below."""
from kern import *
import kern, os, sys, math, random
import numpy as np
D_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D_)
from fuss import fuss, zehen, sohlenpunkte
from mathutils import Vector, Matrix, Quaternion, Euler
import bpy
E3 = lambda x, a=0., b=1.: (lambda t: t*t*(3-2*t))(min(1., max(0., (x-a)/(b-a))))
def jedes(fn, N, *obs):
    """fn(f) sets things at every frame; the listed (object, property) pairs are keyed"""
    for f in range(1, N+1):
        fn(f)
        for o, w in obs: o.keyframe_insert(w, frame=f)
    for o, w in obs:
        for c in kurven(o):
            for k in c.keyframe_points: k.interpolation = 'LINEAR'
def bahn(paare):
    """smooth value over time from (frame, value) pairs (monotone eased between the points)"""
    def at(f):
        if f <= paare[0][0]: return np.atleast_1d(np.array(paare[0][1], float))
        for (a, x), (b, y) in zip(paare, paare[1:]):
            if f <= b: return np.atleast_1d(np.array(x, float)+(np.array(y, float)-np.array(x, float))*E3(f, a, b))
        return np.atleast_1d(np.array(paare[-1][1], float))
    return at
# ================================================================== feather
WINKEL = (-80, -40, 0, 40, 80)
def feder(L=.185, breite=.036, m=None, seed=4, n=230, daunen=True, name='feder'):
    """bird feather: quill end at the origin, points to -X, flat side looks to -Y. Shape keys: biegen (out of plane, + = tip towards -Y), seite (in plane, + = tip up)"""
    rng = random.Random(seed); m = m or mat('federweiss', '#fbfaf6', .55, sss=.25, sss_farbe=(1, .9, .8), sss_r=.003); V = []; Fa = []; schaft = lambda s: (s*L, .0, .010*math.sin(s*2.2)*s)     # slight natural sweep
    prof = lambda s: breite*.5*max(0, min(1, (s-.20)/.16))**.6*(max(0, 1-((s-.20)/.80)**4.2))**.75
    def ribbon(P, w, q):
        k = len(V)
        for i, (p, a) in enumerate(zip(P, w)): V.append(tuple(p-q*a)); V.append(tuple(p+q*a))
        for i in range(len(P)-1): Fa.append((k+2*i, k+2*i+1, k+2*i+3, k+2*i+2))
    for sg in (1, -1):
        klump = 0.; luecke = [rng.uniform(.3, .9) for _ in range(3)]
        for i in range(n):
            s = .20+.795*i/(n-1); l = prof(min(.985, s))*(1.12 if sg < 0 else .88)*rng.uniform(.95, 1.03)+.002; a = math.radians(48-22*s+rng.uniform(-1.6, 1.6)); a += sum(.10*(1 if s > g else -1)*math.exp(-abs(s-g)/.012) for g in luecke); b = np.array(schaft(s)); st = .795*L/(n-1); P = []; w = []
            for j in range(8): u = j/7; aa = a*(1-.30*u); p = b+np.array([math.cos(aa)*l*u*1.15, -.0022*u*(1-.4*u)-.0004*math.sin(i*1.7)*u, sg*math.sin(a)*l*u*1.25*(1-.12*u*u)]); P.append(p); w.append(st*.62*(1-.55*u**3))
            q = np.array([.78, .42*sg+.18*rng.uniform(-1, 1), 0]); ribbon(P, w, q/np.linalg.norm(q))
    if daunen:
        for i in range(110):
            s = rng.uniform(.13, .27); sg = rng.choice((1, -1)); l = rng.uniform(.006, .016); b = np.array(schaft(s)); a = math.radians(rng.uniform(35, 95)); ph = rng.uniform(0, 6); P = [b+np.array([math.cos(a)*l*u, rng.uniform(-.0015, .0015)*u-.003*math.sin(3*u+ph)*u, sg*math.sin(a)*l*u+.0015*math.sin(7*u+ph)*u]) for u in np.linspace(0, 1, 7)]; ribbon(P, [.00022*(1-.5*u) for u in np.linspace(0, 1, 7)], np.array([.7, .7, 0]))
    k0 = len(V); nr = 10; R_ = np.linspace(0, 1, 60)                                    # quill
    for s in R_:
        r = .00135*(1-.86*s**.8); p = schaft(s)
        for j in range(nr): a = 2*math.pi*j/nr; V.append((p[0], p[1]+r*math.cos(a), p[2]+r*math.sin(a)))
    ns = len(Fa)
    for i in range(59):
        for j in range(nr): Fa.append((k0+i*nr+j, k0+i*nr+(j+1) % nr, k0+(i+1)*nr+(j+1) % nr, k0+(i+1)*nr+j))
    v = np.array(V); v[:, 0] *= -1; o = kern._mesh(name, v, Fa, m); o.data.materials.append(mat('kiel', '#f1ead6', .3, lack=.4)); mi = np.zeros(len(o.data.polygons), 'i4'); mi[ns:] = 1; m.name.startswith('feder') and o.data.polygons.foreach_set('material_index', mi)
    o.shape_key_add(name='Basis'); s = np.clip(-v[:, 0]/L, 0, 1.1); a0 = .30; T = np.linspace(0, 1.15, 400)
    def verbiegen(g, ach):
        th = math.radians(g)*np.clip((T-a0)/(1-a0), 0, None)**1.35; X = np.cumsum(np.cos(th))*(T[1]-T[0])*L; Q = np.cumsum(np.sin(th))*(T[1]-T[0])*L; X -= X[0]; x = np.interp(s, T, X); q = np.interp(s, T, Q); t = np.interp(s, T, th); w = v.copy(); d = v[:, ach]-0; w[:, 0] = -x+np.sin(t)*d*(1 if ach == 2 else -1)*(1 if ach == 2 else 1); w[:, ach] = d*np.cos(t)+q*(1 if ach == 2 else -1); return w
    for nm, ach in (('biegen', 1), ('seite', 2)):
        for g in WINKEL:
            if g: k = o.shape_key_add(name=f'{nm}{g}'); k.slider_min = -1; k.data.foreach_set('co', verbiegen(g, ach).astype('f4').ravel()); k.value = 0
    o['L'] = L; return o
def biegen(o, f, grad, seite=0.):
    K = o.data.shape_keys.key_blocks
    for nm, x in (('biegen', grad), ('seite', seite)):
        x = max(-80, min(80, x))
        for g in WINKEL:
            if g: k = K[f'{nm}{g}']; k.value = max(0, 1-abs(x-g)/40); k.keyframe_insert('value', frame=f)
GRIFF = dict(ziel={1: (.002, -.0080, -.002), 2: (-.003, .0080, .002)}, gelenk=(.140, -.010, .070), dir=(-1, .12, -.55), palm=(-.50, -.20, -1), curl={3: (0, 30, 44, 28), 4: (0, 40, 52, 32), 5: (0, 46, 56, 34)})
def streichhand(wer='mann', aermel='#24407c', seite='R', L=.160, seed=2, griff=.028):
    """hand that holds the feather; the group origin is the grip point, feather points to -X, hand comes from +X with the palm down"""
    import props_hand as ph; vor = set(bpy.data.objects); fe = feder(L, daunen=False); fe.location = (griff, 0, 0); fe['griff'] = griff; sg = 1 if seite == 'R' else -1
    q = GRIFF; my = lambda v: (v[0], v[1]*sg, v[2])
    ph.hand({k: my(v) for k, v in q['ziel'].items()}, my(q['gelenk']), my(q['dir']), my(q['palm']), side=seite, curl=q['curl'], who=wer, sleeve=aermel, seed=seed, skin_kw=dict(res=1024, brightness=1.02, tone='light'))
    bpy.context.view_layer.update(); g = gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], (0, 0, 0), 'streichhand'); g.rotation_mode = 'QUATERNION'; return g, fe
def ausrichten(richtung, oben=(0, 0, 1), roll=0.):
    """rotation that turns -X to `richtung` and keeps the flat side towards the camera"""
    x = -Vector(richtung).normalized(); y = Vector(oben).cross(x).normalized(); z = x.cross(y); return Matrix((x, y, z)).transposed().to_quaternion() @ Quaternion((1, 0, 0), roll)
def streichen(g, fe, at, weg, N, arm=(.62, -.40, -.52), s0=.62, druck=64, nach=6., s=1., hub=None, roll=0., extra=None):
    """hand + feather follow weg(f) = (x, z) on the sole: the feather touches with the point s0 of its length, the tip lies bent on the skin. hub(f) = distance from the skin"""
    L = fe['L']; a = Vector(arm).normalized(); last = None; v = 0.; P = []
    for f in range(1, N+1):
        x, z = weg(f); p, n = at(x, z); p = p or (last[0] if last else Vector((x, 0, z))); n = n or Vector((0, -1, 0)); last = (p, n); P.append((p, n))
    Ps = [sum((P[min(N-1, max(0, i+j))][0] for j in range(-3, 4)), Vector())/7 for i in range(N)]
    for f in range(1, N+1):
        p = P[f-1][0].copy(); p.y = min(p.y, Ps[f-1].y); h = hub(f) if hub else 0.; vz = (weg(min(N, f+1))[1]-weg(max(1, f-1))[1])/2/s*1000; v += (vz-v)*.45; q = p+Vector((0, -.0015*s-h, 0)); g.location = q+a*(s0*L-fe.get('griff', .022))*s; g.rotation_quaternion = ausrichten(-a, roll=roll); g.scale = (s,)*3
        if extra: extra(f, g)
        for w in ('location', 'rotation_quaternion', 'scale'): g.keyframe_insert(w, frame=f)
        biegen(fe, f, druck*max(0, 1-h/(.02*s))+3*math.sin(f*.5), -nach*max(-9, min(9, v)))
    for c in kurven(g):
        for k in c.keyframe_points: k.interpolation = 'LINEAR'
def zappeln(F, plan, N, start=0, ruck=()):
    """toe acting: plan = [(frame, {toe: (curl, spread)}) or (frame, (curl, spread))]; ruck = frames at which the whole foot jerks"""
    for f, q in plan:
        if isinstance(q, dict): zehen(F, f, je=q)
        else: zehen(F, f, *q)
    piv = F['piv']; r0 = piv.rotation_euler.copy(); l0 = piv.location.copy(); s = piv.scale[0]
    for f in range(1, N+1):
        a = sum(sg*math.exp(-(f-r)/5)*math.sin((f-r)*.85+.3) for r, sg in ruck if f >= r); piv.rotation_euler = (r0.x+.02*math.sin(f*.21), r0.y+.16*a+.008*math.sin(f*.13), r0.z+.10*a); piv.location = l0+Vector((.010*a*s, 0, .006*abs(a)*s)); piv.keyframe_insert('rotation_euler', frame=f); piv.keyframe_insert('location', frame=f)
def welle(f0, kr, sp, dt=2, folge=(1, 2, 3, 4, 5), vorher=(0, 0)):
    """toes move one after the other: returns keys for `zappeln`"""
    out = []
    for f in range(f0, f0+dt*4+6, 2):
        je = {}
        for i, k in enumerate(folge): e = E3(f, f0+i*dt, f0+i*dt+5); je[k] = (vorher[0]+(kr-vorher[0])*e, vorher[1]+(sp-vorher[1])*e)
        out.append((f, je))
    return out
def fusslicht(): return studio(s=.16, mitte=(0, 0, .13), key=.95, fuell=.72)
# ================================================================== shots
KAM_FUSS = ((.045, -.42, .168), (.010, 0, .154))
def s1(t):
    fusslicht(); F = fuss(); at = sohlenpunkte(F); g, fe = streichhand(); N = t.N; w = t.wort('Feder'); z = t.wort('zappelst'); hoch = 9
    weg = bahn([(-4, (-.004, .095)), (10, (-.014, .150)), (19, (.004, .118)), (28, (-.010, .150)), (w-2, (.004, .090)), (w+hoch, (-.012, .172)), (w+hoch+9, (.004, .135)), (z-2, (.012, .168)), (z+6, (-.006, .140)), (z+13, (.008, .168)), (z+20, (-.006, .142)), (N+4, (.004, .168))]); streichen(g, fe, at, weg, N)
    zappeln(F, [(1, (0, 0)), (5, (.05, .1)), (11, {1: (-.35, .3), 2: (.2, .2), 3: (.12, .2), 4: (.1, .2), 5: (-.2, .4)}), (20, (.05, .1)), (w, (-.08, .05)), (w+6, (.22, .1)), (z-3, (.05, .1))]+welle(z-2, .95, .1, 1)+[(z+9, (.9, .1))]+welle(z+10, -.8, 1., 1, (5, 4, 3, 2, 1), (.9, .1))[1:-2]+[(z+16, (-.75, 1.)), (z+20, (.95, .1)), (z+25, (-.8, 1.)), (z+29, (.8, .2)), (N+4, (-.7, 1.))], N, ruck=((z, 1.25), (z+10, -1.35), (z+19, 1.1)))
    p, q = KAM_FUSS; kamera([(1, p, q), (t.N, (.035, -.385, .178), (.006, 0, .164))], 58)
# ------------------------------------------------------------------ s2: she does it herself
def s2(t):          # her own hand (the real arm of the person) strokes, the toes stay still, bored look on "nichts"
    import motion as Mo, _poses as Q; from actors import eyes
    N = t.N; n = t.wort('nichts'); a = t.wort('selbst'); fa = t.wort('fast'); studio(s=.5, mitte=(0, -.3, 1.05), key=.66)
    h = mensch('lena', 'drinnen', 'sitzt'); e = eyes(h).copy(); F = fuss(loc=(-.030, e[1]-.165, e[2]-.395)); fx, fy, z0 = F['piv'].location; at_ = sohlenpunkte(F)
    nt = kern._M['sohlenhaut'].node_tree; bc = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Base Color']; ga = nt.nodes.new('ShaderNodeGamma'); ga.inputs[1].default_value = 1.5; hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .92; hs.inputs['Hue'].default_value = .512; hs.inputs['Value'].default_value = .84; nt.links.new(bc.links[0].from_socket, ga.inputs[0]); nt.links.new(ga.outputs[0], hs.inputs['Color']); nt.links.new(hs.outputs[0], bc)          # closer to the lamp than in s1
    arm = lambda z, x=0.: dict(arm_L=dict(space='mid', at=(.074+x, -.360, z), dir=(-.95, -.30, .10), palm=(-.15, .55, -.80), pole=(.9, .1, -.75), still=1, **Q._h((38, 46, 54, 60), (14, 20, 22), 30, (.85, 1.1, .75)))); Q.POSES.update(auf=arm(-.035), ab=arm(-.105, .006), ruh=dict(arm(-.085), head=(1, -4, 0)))
    Mo.idle(h, 0, N, seed=3, blinks=False); Mo.emotion(h, 'neutral', 0); Mo.look(h, tuple(e+(Vector((fx, fy, z0+.20))-Vector(e))*3), 0, head=.25); Mo.look(h, (e[0]+.05, -4, e[2]+.02), fa, head=.9); Mo.emotion(h, 'genervt', fa+2)
    Mo.set_pose(h, 'ab', 0)
    for f, q in ((2, 'auf'), (a-2, 'ab'), (a+9, 'auf'), (a+20, 'ab'), (n-2, 'auf'), (n+9, 'ruh')): Mo.set_pose(h, q, f, blend=9)
    fe = feder(.180, daunen=False); fe.data.transform(Matrix.Translation((.022, 0, 0))); [k.data.foreach_set('co', (np.array([q for v in k.data for q in v.co])+np.tile((.022, 0, 0), len(k.data))).astype('f4')) for k in fe.data.shape_keys.key_blocks]; fe.rotation_mode = 'QUATERNION'; sc = bpy.context.scene; W_ = []
    for f in range(1, N+1): sc.frame_set(f); pb = h.rig.pose.bones; M_ = h.rig.matrix_world; W_.append(M_ @ ((pb['finger1-3.L'].tail+pb['finger2-3.L'].tail)/2))
    g0 = np.mean([q.z for q in W_]); alt = W_[0].z
    for f in range(1, N+1):
        g = W_[f-1]; x, z = fx-.016, z0+.150+1.15*(g.z-g0); p, _ = at_(x, z); p = p or Vector((x, fy, z)); f in (1, 30) and print('griff', g, 'sohle', p); d = p+Vector((0, -.003, 0))-g; fe.location = g; fe.rotation_quaternion = ausrichten(d); fe.keyframe_insert('location', frame=f); fe.keyframe_insert('rotation_quaternion', frame=f); vz = (g.z-alt)*1000; alt = g.z; biegen(fe, f, 46+3*math.sin(f*.4), -5*max(-8, min(8, vz)))
    for c in kurven(fe):
        for k in c.keyframe_points: k.interpolation = 'LINEAR'
    zappeln(F, [(1, (0, 0)), (N, (.03, 0))], N); gesichtslicht(e, .55); f0 = Vector((.012, fy, z0+.158)); u = t.wort('passiert')
    kamera([(1, f0+Vector((.04, -.46, .02)), f0), (u-4, f0+Vector((.04, -.50, .03)), f0+Vector((0, 0, .008))), (n+1, (.03, e[1]-1.12, e[2]+.02), (.012, e[1], e[2]-.088)), (N+8, (.02, e[1]-1.02, e[2]+.02), (.010, e[1], e[2]-.075))], 58)
# ------------------------------------------------------------------ head
import importlib.util as _iu
def _hf():
    if 'hirnfrost_film' not in sys.modules: sp = _iu.spec_from_file_location('hirnfrost_film', os.path.dirname(D_)+'/hirnfrost/film.py'); m = _iu.module_from_spec(sp); sys.modules['hirnfrost_film'] = m; sp.loader.exec_module(m)
    return sys.modules['hirnfrost_film']
cm = lambda x, y, z: (x*.1, y*.1, z*.1)
NERV = [(10.95, -.35, -16.5), (10.95, -.35, -13), (11.0, -.35, -9), (11.2, -.35, -5.5), (10.2, -.35, -2.6), (8.9, -.35, -.6), (8.1, -.35, 1.4), (7.5, -.35, 3.4), (7.3, -.35, 5.6), (7.35, -.35, 7.6), (7.4, -.30, 9.0)]
VORAUS = [(12.0, -.6, .2), (12.6, -.9, 2.2), (11.6, -1.1, 4.4), (9.6, -1.1, 6.6), (7.9, -.8, 8.9)]
def leitung(unten=None):
    """nerve strand from the spinal cord to the touch cortex, optionally prolonged to `unten` (points in cm)"""
    P = (unten or [])+NERV; m = mat('strang', '#ffd23a', .3, sss=.15, sss_r=.02, lack=.5); o = schlauch([cm(*p) for p in P], .030, m, [1.25]*len(unten or [])+[1.15]*5+[1., .95, .9, .85, .8, .7]); return P
def kopf():
    H = _hf(); k = H.kopfschnitt(); H.augen(); M_ = kern._M; aus = {}
    for n in ('kappe_kleinhirn', 'aussen_kleinhirn'): H.faerben(M_[n], 'glut', (12.4, 0, -.4), (3.6, 7, 3.6), '#ffb400', .75, weich=.25, wellig=.04)
    H.faerben(M_['aussen_grosshirn'], 'tast', (7.4, 0, 9.4), (1.9, 4, 2.3), '#ff1c10', .7, weich=.7, wellig=.12); H.faerben(M_['aussen_grosshirn'], 'gelb', (7.4, 0, 9.4), (1.7, 4, 2.1), '#ffc400', 1.3, weich=.7, wellig=.12) if False else None
    return H
def glut(H, name, paare):
    for n in (('kappe_kleinhirn', 'aussen_kleinhirn') if name == 'glut' else ('aussen_grosshirn',)): H.wert(kern._M[n], name, paare)
def pfad(P):
    """even walk along points (cm) -> function u -> (scene point, direction)"""
    P = [np.array(p, float) for p in P]; Q = []
    for i in range(len(P)-1):
        a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(len(P)-1, i+2)]
        for t in np.linspace(0, 1, 16, endpoint=False): Q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    Q = np.array(Q+[P[-1]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; ges = L[-1]; L = L/ges
    def at(u): u = min(1, max(0, u)); w = lambda x: np.array([np.interp(x, L, Q[:, k]) for k in range(3)]); return w(u)*.1, w(min(1, u+.01))-w(max(0, u-.01))
    at.laenge = ges; return at
def punkte(P, n, dauer, N, groesse, m, seed=1):
    """glowing dots that run up the strand; groesse(f, u) = radius in cm (0 = off)"""
    at = pfad(P); me = kugel(1., (0, 0, 0), m, sub=3); d = me.data; bpy.data.objects.remove(me); rng = random.Random(seed)
    for k in range(n):
        o = bpy.data.objects.new('punkt', d); bpy.context.scene.collection.objects.link(o); u0 = k/n+rng.uniform(0, .3/n); o.rotation_mode = 'QUATERNION'
        for f in range(1, N+1):
            u = (f/dauer+u0) % 1; p, r = at(u); g = groesse(f, u)*.1*min(1, u/.03, (1-u)/.03); o.location = Vector(p)+Vector((0, -.02, 0)); o.scale = (g, g, g*1.35); o.rotation_quaternion = Vector(r).to_track_quat('Z', 'Y')
            for w in ('location', 'scale', 'rotation_quaternion'): o.keyframe_insert(w, frame=f)
        for c in kurven(o):
            for q in c.keyframe_points: q.interpolation = 'CONSTANT'
ROT = lambda: mat('rotpunkt', '#f01408', .3, leucht=.45, lack=.4)
def lichtfeder(farbe, P, plan, N, gr=.42, winkel=40, name='gelb'):
    """feather of light that travels along P: plan = [(frame, u, scale)], wiggles like a stroke"""
    m = mat('feder_'+name, farbe, .5, leucht=.75); at = pfad(P); o = feder(gr, gr*.24, m, n=70, daunen=False); o.data.materials[1] = m; o.rotation_mode = 'XYZ'; b = bahn([(f, (u, g)) for f, u, g in plan])
    o.data.transform(Matrix.Translation((gr*.5, 0, 0))); [k.data.foreach_set('co', (np.array([q for v in k.data for q in v.co])+np.tile((gr*.5, 0, 0), len(k.data))).astype('f4')) for k in o.data.shape_keys.key_blocks]
    for f in range(1, N+1):
        u, g = b(f); p, r = at(u); o.location = Vector(p)+Vector((0, -.09, 0)); s = max(1e-4, g); o.scale = (s, s, s); o.rotation_euler = (0, math.radians(winkel+14*math.sin(f*.55)), 0)
        for w in ('location', 'scale', 'rotation_euler'): o.keyframe_insert(w, frame=f)
        biegen(o, f, 0, 26*math.sin(f*.55-.9))
    for c in kurven(o):
        for q in c.keyframe_points: q.interpolation = 'LINEAR'
    return o
def drehregler(ort, plan, gr=1.):
    """white volume knob with a ring of eleven lamps on a collar round the strand; plan = [(frame, 0..1)]. ort in cm"""
    r = .15*gr; w = mat('reglerweiss', '#f7f8fa', .22, lack=.6); du = mat('reglerplatte', '#39424d', .35, lack=.4); st = []
    st.append(dreh([(0, 0), (.262, 0), (.275, .012), (.275, .040), (.262, .052), (0, .052)], du, 96, 'platte')); st.append(dreh([(.270, .006), (.288, .006), (.292, .012), (.292, .044), (.286, .052), (.266, .052)], 'stahl', 96, 'rand'))
    kn = dreh([(0, .05), (.150, .05), (.158, .056), (.158, .085), (.146, .096), (.139, .165), (.128, .180), (0, .184)], w, 128, 'knopf'); rip = [box((.010, .012, .070), (.1435*math.cos(a), .1435*math.sin(a), .125), w, .003, 'rippe') for a in np.linspace(0, 2*math.pi, 30, endpoint=False)]
    ze = box((.022, .092, .010), (0, .078, .1835), mat('zeiger', '#15171b', .3, lack=.5), .004, 'zeiger'); D = gruppe([kn, ze]+rip); g_ = gruppe(st+[D]); lam = []; b = bahn([(f, (x,)) for f, x in plan]); W0 = lambda x: math.radians(135-270*x)
    for i in range(11):
        a = W0(i/10)+math.pi/2; m = mat(f'lampe{i}', '#ff5a3c' if i > 7 else '#ffc02e', .25, leucht=.01, lack=.5); lam.append((kugel(.0165, (.215*math.cos(a), .215*math.sin(a), .054), m, sub=3), m, i/10))
    for o, _, _ in lam: o.parent = g_
    N = int(max(f for f, _ in plan))
    for f in range(1, N+1):
        x = float(b(f)[0]); D.rotation_euler = (0, 0, W0(x)); D.keyframe_insert('rotation_euler', frame=f)
        for o, m, u in lam: e = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs; e['Emission Strength'].default_value = 1.6 if x >= u-.04 else .0; e['Emission Strength'].keyframe_insert('default_value', frame=f); c = rgb('#ffb52a' if u < .75 else '#ff4a30') if x >= u-.04 else rgb('#6a5a48'); e['Base Color'].default_value = (*c, 1); e['Base Color'].keyframe_insert('default_value', frame=f)
    g_.rotation_euler = (math.pi/2, 0, 0); g_.location = cm(*ort); g_.scale = (gr,)*3; return g_
def kopflicht(): return studio(s=1.6, mitte=(.6, 0, -.2), key=.9)
def s3(t):          # dive to the cerebellum
    kopflicht(); H = kopf(); N = t.N; k = t.wort('Kleinhirn'); h = t.wort('hinten'); leitung() if False else None
    glut(H, 'glut', [(1, 0), (k-3, 0), (k+4, .62), (k+10, .20), (k+17, .62), (k+25, .28), (N-6, .55), (N+4, .4)])
    kamera([(1, (-.30, -5.6, .15), (.66, 0, -.12)), (k-2, (.55, -4.3, .20), (.92, 0, .10)), (h+4, (1.08, -2.05, .06), (1.18, 0, -.04)), (N+6, (1.36, -1.72, .04), (1.22, 0, -.05))], 58)
FUSS4 = (.30, -.10, -3.84)
def kopf_und_fuss(t, regler=None):
    kopflicht(); H = kopf(); F = fuss(); F['piv'].scale = (9.4,)*3; F['piv'].location = FUSS4; bpy.context.view_layer.update(); a_ = sohlenpunkte(F); s = 9.4
    from common import area; q = Vector((.6, 0, -2.6)); l = area(q+Vector((-1.6, -4.2, 1.2)), q, 2.2, 85, (1, .97, .93), 'fuss'); l.visible_camera = False
    unten = [(5.0, 6.0, -33), (8.0, 4.8, -28), (10.4, 1.6, -21.5)]; P = leitung(unten); at = lambda x, z: _ray(F, x, z, s); return H, F, at, P
def _ray(F, x, z, s, _c={}):
    from mathutils.bvhtree import BVHTree; k = F['body'].name+str(id(F))
    if k not in _c: dg = bpy.context.evaluated_depsgraph_get(); ev = F['body'].evaluated_get(dg); me = ev.to_mesh(); M_ = F['body'].matrix_world; _c.clear(); _c[k] = BVHTree.FromPolygons([M_ @ q.co for q in me.vertices], [tuple(p.vertices) for p in me.polygons]); ev.to_mesh_clear()
    l = F['piv'].location; p, n, _, _ = _c[k].ray_cast(Vector((l.x+x*s, l.y-3, l.z+z*s)), Vector((0, 1, 0))); return (p, n if n.y < 0 else -n) if p else (None, None)
KAM_KF = ((.62, -8.35, -1.32), (.62, 0, -1.42))
def s4(t):          # the hand starts, the cerebellum sends the copy ahead, only then the feather touches
    N = t.N; H, F, at, P = kopf_und_fuss(t); h = t.wort('Hand'); v = t.wort('voraus'); sp = t.wort('spürst')
    g, fe = streichhand('frau', '#ffffff', seed=5); weg = bahn([(1, (.012, .10)), (h-2, (.010, .105)), (h+14, (-.006, .175)), (v+8, (.012, .125)), (sp-3, (0, .165)), (sp+8, (-.012, .120)), (sp+17, (-.004, .165)), (N+3, (0, .13))]); hb = bahn([(1, .035), (h, .035), (h+10, .026), (sp-7, .026), (sp, 0), (N, 0)])
    streichen(g, fe, at, weg, N, arm=(.80, -.30, -.42), s=9.4, druck=60, hub=lambda f: float(hb(f)[0])*9.4); zappeln(F, [(1, (0, 0)), (N, (.03, 0))], N)
    glut(H, 'glut', [(1, .12), (h, .15), (t.wort('sagt'), .3), (v, .85), (v+14, .45), (N, .5)]); lichtfeder('#ffdc00', VORAUS, [(v-7, 0, 0), (v, .02, 1.), (v+7, .25, 1.), (sp+1, .97, .95), (sp+7, 1, 0)], N, .95, 60); glut(H, 'tast', [(1, 0), (sp+4, 0), (sp+9, .30), (N, .22)])
    p, q = KAM_KF; kamera([(1, (.70, -6.2, -2.0), (.52, 0, -2.05)), (h+8, (.70, -6.7, -1.70), (.55, 0, -1.75)), (v+5, (.68, -7.1, -.98), (.62, 0, -1.03)), (N+4, (.62, -7.2, -1.02), (.62, 0, -1.09))], 58)
def s5(t):          # the knob turns the feeling down
    kopflicht(); H = kopf(); P = leitung(); N = t.N; d = t.wort('dreht'); l = t.wort('leiser'); ort = (7.35, -1.0, 5.4); x = bahn([(d-1, (1,)), (l+6, (.08,))]); drehregler(ort, [(1, 1), (d-1, 1), (l+6, .08), (N, .08)], .82)
    u0 = .775; punkte(P, 24, 60, N, lambda f, u: .30 if u < u0 else .30*max(.0, float(x(f)[0]))+.07, ROT()); glut(H, 'tast', [(1, .85), (d, .85), (l+6, .10), (N, .08)])
    kamera([(1, (.30, -2.75, .62), (.75, 0, .60)), (d, (.52, -2.65, .66), (.745, 0, .61)), (N+4, (1.10, -2.45, .70), (.735, 0, .60))], 58)
KRABBEL = dict(ziel={2: (.002, 0, -.026), 3: (-.010, 0, -.006), 4: (-.004, 0, .014), 5: (.016, 0, .031)}, gelenk=(.140, -.075, -.030), dir=(-1, .40, .15), palm=(-.40, 1, 0), curl={1: (.0, 10, 14, 10)})
def krabbelhand():
    """a stranger's hand: four finger tips ready to scratch; returns (group, human). Tips near the origin, hand comes from +X below"""
    import props_hand as ph; vor = set(bpy.data.objects); q = KRABBEL; h = ph.hand(q['ziel'], q['gelenk'], q['dir'], q['palm'], side='R', curl=q['curl'], who='mann', sleeve='#24407c', seed=7, skin_kw=dict(res=1024, brightness=1.02, tone='light'))
    bpy.context.view_layer.update(); return gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], (0, 0, 0), 'krabbelhand'), h
def auflegen(g, h, F, N, s, tief=.0012):
    """moves the hand in every frame along Y so that its deepest point sits `tief` in the soft skin: no finger in the foot, no gap"""
    from mathutils.bvhtree import BVHTree; sc = bpy.context.scene; Y = []
    def netz(o): dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me = ev.to_mesh(); M_ = o.matrix_world.copy(); V = [M_ @ v.co for v in me.vertices]; P = [tuple(p.vertices) for p in me.polygons]; ev.to_mesh_clear(); return V, P
    for f in range(1, N+1):
        sc.frame_set(f); bv = BVHTree.FromPolygons(*netz(F['body'])); t = [v.y-p.y for v in netz(h.body)[0] for p in (bv.ray_cast(Vector((v.x, v.y-6, v.z)), Vector((0, 1, 0)))[0],) if p]; Y.append(max(t) if t else 0.)
    K = np.convolve(np.pad(np.array(Y), 1, mode='edge'), (.25, .5, .25), 'valid'); print('auflegen mm vorher', round(min(Y)/s*1000, 1), round(max(Y)/s*1000, 1))
    for f in range(1, N+1): sc.frame_set(f); g.location.y -= max(K[f-1], Y[f-1])-tief*s; g.keyframe_insert('location', frame=f)
def krallen(h, side='R'):
    """function set(f, {finger: angle}) that curls fingers (radians per joint) on top of the solved pose"""
    B = h.rig.data.bones; j = lambda n: Vector(B[n+'.'+side].head_local); a = (j('finger5-1')-j('finger2-1')).normalized(); q0 = {}
    for k in range(2, 6):
        for i in (1, 2, 3): pb = h.rig.pose.bones[f'finger{k}-{i}.{side}']; q0[k, i] = (pb, pb.rotation_quaternion.copy(), pb.bone.matrix_local.to_3x3().inverted() @ a)
    def setze(f, w, spreiz=0):
        for (k, i), (pb, q, x) in q0.items(): pb.rotation_quaternion = q @ Quaternion(x, w.get(k, 0)*(1. if i == 1 else 1.15 if i == 2 else .7)*(1 if side == 'L' else -1)); pb.keyframe_insert('rotation_quaternion', frame=f)
    return setze
def s6(t):          # strange fingers: no prediction, full power
    N = t.N; H, F, at, P = kopf_und_fuss(t); v = t.wort('voll'); fr = t.wort('Fremde'); g, h = krabbelhand(); setz = krallen(h); s = 9.4; weg = bahn([(1, (.022, .120)), (12, (.014, .146)), (24, (.020, .125)), (36, (.013, .148)), (48, (.020, .130)), (N+8, (.014, .146))])
    for f in range(1, N+1):
        x, z = weg(f); p, n = at(x, z); g.location = p+Vector((0, -.004*s, 0)); g.scale = (s,)*3; g.rotation_euler = (0, .10*math.sin(f*.5), 0); [g.keyframe_insert(w, frame=f) for w in ('location', 'scale', 'rotation_euler')]
        setz(f, {k: .13*math.sin(f*1.15+k*1.4)-.11 for k in range(2, 6)})
    zappeln(F, [(1, (.1, .1)), (5, (.4, .2)), (10, (-.3, .5)), (v-2, (.2, .2))]+welle(v-1, -.85, 1., 1)+[(v+9, (-.85, 1.)), (v+14, (.95, .1)), (v+20, (-.85, 1)), (N+3, (.8, .2))], N, ruck=((3, .5), (v, .9), (v+12, -1))); auflegen(g, h, F, N, s)
    at_ = pfad(P); vorn = bahn([(4, (.0,)), (v+1, (1.08,))]); punkte(P, 30, 26, N, lambda f, u: .52 if u < float(vorn(f)[0]) else 0, ROT()); drehregler((7.35, -1.0, 5.4), [(1, 1), (N, 1)], .82); glut(H, 'tast', [(1, 0), (v-1, 0), (v+3, 1), (v+8, .6), (v+13, 1), (v+19, .6), (N, .95)])
    kamera([(1, (.55, -5.2, -2.20), (.42, 0, -2.25)), (9, (.55, -5.4, -2.12), (.45, 0, -2.16)), (v+5, (.58, -7.0, -1.02), (.60, 0, -1.10)), (N+4, (.58, -6.9, -.98), (.62, 0, -1.06))], 58)
def s10(t):         # prediction arrives, dies; the real feeling comes too late and passes
    kopflicht(); H = kopf(); P = leitung(); N = t.N; v = t.wort('Vorhersage'); p = t.wort('passte'); n = t.wort('nicht'); drehregler((7.35, -1.0, 4.6), [(1, 1), (v+2, 1), (v+10, .1), (p+2, .1), (p+10, 1), (N, 1)], .82)
    lichtfeder('#ffd21f', VORAUS, [(1, .10, 1), (v+9, .96, 1), (v+15, 1, 1), (p+3, 1, 0)], N, .60, 60); W_ = [(q[0]-(1.3 if i > 5 else 0)*0, q[1]-.55-(1.7 if 6 <= i <= 9 else 0), q[2]) for i, q in enumerate(NERV)][3:]
    lichtfeder('#ff1a0c', W_, [(1, .02, .9), (v+9, .34, 1), (n, .80, 1.05), (n+7, .95, .85), (N, .95, .75)], N, .60, 100, 'rot'); glut(H, 'glut', [(1, .7), (v+12, .3), (N, .15)]); glut(H, 'tast', [(1, 0), (n+2, 0), (n+7, 1), (n+12, .55), (n+17, 1), (N, .8)])
    kamera([(1, (1.05, -4.0, .30), (.95, 0, .28)), (p, (.85, -3.8, .45), (.86, 0, .42)), (N+4, (.78, -3.2, .58), (.78, 0, .54))], 58)
# ================================================================== robot
def antenne():
    dr = mat('draht', '#c9ced4', .25, metall=1.); P = [(0, 0, 0), (.002, 0, .010), (-.007, 0, .020), (.008, 0, .030), (-.002, .001, .040), (.006, 0, .050), (.013, 0, .060)]; return [schlauch(P, .0011, dr), kugel(.0052, (.0145, 0, .0635), mat('antkugel', '#ff3b2f', .2, lack=.8), sub=4), schlauch([(0, 0, .002+.0011*i) if i % 1 else (.0032*math.cos(i*1.6), .0032*math.sin(i*1.6), .001+.0009*i) for i in range(12)], .0007, dr)]
class Roboter:
    """small tickle robot: round white body with a dark face, two light eyes, crooked wire antenna, one arm of two 18 cm links. Built at the origin (feet at z=0), faces -Y. set(f, target, ...) poses it for a frame"""
    LA = .125; LB = .125
    def __init__(s, loc=(0, 0, 0), dreh_=0., seite=1, spitze='schaum', arm=.125, wo=None):
        s.LA = s.LB = arm; w = mat('robweiss', '#f6f8fb', .22, lack=.7); gr = mat('robgrau', '#aab4be', .3, lack=.4); du = mat('robdunkel', '#2b323b', .4, lack=.3); or_ = mat('roborange', '#ff8a1e', .28, lack=.6); s.seite = seite
        a = lambda r, z: (r, z); leib = dreh([(0, .016), (.036, .016), (.046, .020), (.0525, .030), (.0555, .046), (.056, .064), (.0545, .084), (.050, .101), (.041, .115), (.028, .1235), (.013, .127), (0, .1275)], w, 128, 'leib'); m = leib.modifiers.new('sub', 'SUBSURF'); m.render_levels = m.levels = 1; leib.modifiers.remove(leib.modifiers['kanten'])
        fuge = dreh([(.0545, .036), (.0564, .037), (.0564, .0395), (.0548, .0405)], or_, 128, 'fuge'); fuss_ = dreh([(0, 0), (.040, 0), (.046, .003), (.046, .012), (.040, .017), (0, .017)], du, 96, 'fussring')
        # face: rounded dark window that follows the body
        rad = lambda z: float(np.interp(z, [.016, .020, .030, .046, .064, .084, .101, .115], [.036, .046, .0525, .0555, .056, .0545, .050, .041])); bw, bh, zc = .78, .0245, .080
        def fenster(u, v): ph = 2*math.pi*u; c, d = math.cos(ph), math.sin(ph); k = (abs(c)**3.2+abs(d)**3.2)**(-1/3.2)*v; x, z = bw*k*c, zc+bh*k*d; r = rad(z)+.0022*(1-v**8)-.0004; return (r*math.sin(x), -r*math.cos(x), z)
        fe = flaeche(fenster, 72, 14, mat('gesicht', '#10151d', .08, lack=1.), 'gesicht', zu_u=True); rn = schlauch([fenster(u, 1.) for u in np.linspace(0, 1, 40, endpoint=False)], .0011, gr, name='rahmen', zyklisch=True); al = mat('robauge', '#37e2ff', .3, leucht=1.0); s.augen = []
        for q in (-1, 1): ph = .30*q; r = rad(.082)+.0018; e = kugel(.0085, (r*math.sin(ph), -r*math.cos(ph), .082), al, (.72, .22, 1.), 4, 'auge'); e.rotation_euler = (0, 0, ph); s.augen.append(e)
        mu = schlauch([((rad(.066)+.0022)*math.sin(x), -(rad(.066)+.0022)*math.cos(x), .0665+.055*x*x) for x in np.linspace(-.13, .13, 7)], .0011, al, name='mund'); s.mund = mu
        ohr = [zyl(.0125, .010, (sg*.0555, 0, .076), gr if sg != seite else or_, 'x', .002, 48, 'ohr') for sg in (-1, 1)]; ant = gruppe(antenne(), (0, 0, 0), 'antenne'); ant.location = (.0, .004, .1265); s.ant = ant; so = dreh([(0, 0), (.009, 0), (.008, .0035), (.004, .006), (0, .0062)], or_, 48, 'antfuss', (0, .004, .1255))
        s.g = gruppe([leib, fuge, fuss_, fe, rn, mu, ant, so]+s.augen+ohr, (0, 0, 0), 'roboter'); s.g.location = loc; s.g.rotation_euler = (0, 0, dreh_); s.S0 = Vector((seite*.066, 0, .076)); s.wo = wo
        def glied(L, r0, r1, n):                       # link along +X from joint to joint, disc joints turn about Y
            P = []; 
            for i in range(41): u = i/40; P.append(u*L)
            k = flaeche(lambda u, v: (v*L, (r0+(r1-r0)*v)*.80*math.copysign(abs(math.sin(2*math.pi*u))**.8, math.sin(2*math.pi*u)), (r0+(r1-r0)*v)*(1-.16*math.sin(math.pi*v))*math.copysign(abs(math.cos(2*math.pi*u))**.8, math.cos(2*math.pi*u))), 48, 24, gr if n == 0 else w, 'glied', zu_u=True); t = [k, zyl(r0*1.35, r0*2.5, (0, 0, 0), du, 'y', .0015, 64, 'gelenk'), zyl(r0*.95, r0*2.72, (0, 0, 0), or_, 'y', .0012, 64, 'kappe'), zyl(r0*.30, r0*2.86, (0, 0, 0), 'stahl', 'y', .0005, 6, 'schraube')]
            t.append(schlauch([(L*.10, -r0*.2, r0*1.0), (L*.35, 0, r0*1.25), (L*.65, 0, r0*1.15), (L*.92, 0, r1*1.05)], .0014, mat('kabel', '#2f7de0', .4, lack=.3), name='kabel')); g = gruppe(t); g.rotation_mode = 'QUATERNION'; return g
        s.a = glied(s.LA, .0092, .0078, 0); s.b = glied(s.LB, .0082, .0058, 1); t = [zyl(.0078, .020, (0, 0, 0), du, 'y', .0012, 64, 'hand'), zyl(.0055, .0212, (0, 0, 0), or_, 'y', .001, 64, 'handkappe')]
        if spitze == 'schaum': f = box((.030, .030, .020), (0, 0, -.026), mat('schaum', '#ffcf2e', .9, relief=.9, korn=420, fleck=.35, fleck_farbe='#e8a80c'), .0045); t += [f, zyl(.0045, .012, (0, 0, -.011), 'stahl'), zyl(.011, .003, (0, 0, -.0165), du)]
        else:
            for q in (-1, 1): t.append(box((.020, .0032, .0085), (-.015, q*.0036, 0), gr, .0012)); t.append(box((.010, .005, .0095), (-.004, q*.0045, 0), du, .0015))
        s.h = gruppe(t); s.h.rotation_mode = 'QUATERNION'; s.alle = [s.g, s.a, s.b, s.h]
    def setze(s, f, ziel, handq=None, pole=(0, 0, 1), auge=1., schief=0., ant=0., wippe=0., koerper=None, blick=0.):
        if koerper is not None: s.g.location = koerper
        s.g.rotation_euler.y = wippe; bpy.context.view_layer.update(); S_ = s.g.matrix_world @ s.S0; T = Vector(ziel); d = T-S_; L = min(d.length, s.LA+s.LB-.0005); d.normalize(); x = (s.LA**2-s.LB**2+L*L)/(2*L); hh = math.sqrt(max(0, s.LA**2-x*x)); po = Vector(pole); po = (po-d*po.dot(d)).normalized(); E_ = S_+d*x+po*hh; nrm = d.cross(po).normalized(); T = S_+d*L
        for o, a, b in ((s.a, S_, E_), (s.b, E_, T)): X = (b-a).normalized(); Y = nrm if nrm.y < 0 or abs(nrm.y) < .2 else -nrm; Z_ = X.cross(Y); o.location = a; o.rotation_quaternion = Matrix((X, Y, Z_)).transposed().to_quaternion(); o.location += -nrm*0
        s.h.location = T; s.h.rotation_quaternion = handq or Quaternion()
        for q, o in zip((-1, 1), s.augen): o.scale = (.72, .22, max(.07, auge*(1+schief*q))); o.location.x = (float(.0563)*math.sin(.30*q))+blick*.006; o.keyframe_insert('scale', frame=f); o.keyframe_insert('location', frame=f)
        s.ant.rotation_euler = (.3*ant, ant, 0); s.ant.keyframe_insert('rotation_euler', frame=f); s.g.keyframe_insert('rotation_euler', frame=f); s.g.keyframe_insert('location', frame=f)
        for o in (s.a, s.b, s.h):
            for w in ('location', 'rotation_quaternion'): o.keyframe_insert(w, frame=f)
        return T
def lider(f, N, wann, tief=1.):
    """blink factor"""
    return min([1.]+[1-.93*max(0, 1-abs(f-w)/2.5) for w in wann])*tief
# ------------------------------------------------------------------ experiment
HX, HY = -.080, .112                                         # lever; right palm at x = +.10
def labor(t):
    from common import area
    studio(s=.34, mitte=(0, .12, .05), key=.95, fuell=.85); box((1.5, 1.05, .035), (0, .28, -.0175), mat('tisch', '#8ccbe4', .4, lack=.2), .008, 'tisch')
    # lever: base with a slot, rod 12 cm, blue grip
    du = mat('sockel', '#3a434e', .35, lack=.4); so = box((.052, .100, .018), (HX, HY, .009), du, .006); box((.012, .074, .0025), (HX, HY, .0184), mat('schlitz', '#0e1014', .6), .001); piv = gruppe([], (HX, HY, .010), 'hebel'); st = [zyl(.0038, .100, (HX, HY, .058), 'stahl', name='stab'), dreh([(0, -.033), (.0085, -.033), (.0105, -.029), (.0098, -.006), (.0112, .020), (.0100, .036), (.0118, .050), (.0085, .058), (0, .060)], mat('griffblau', '#1f6fe0', .3, lack=.6), 64, 'griff', (HX, HY, .078))]; bpy.context.view_layer.update()
    for o in st: o.parent = piv; o.matrix_parent_inverse = piv.matrix_world.inverted()
    import props_hand as ph; vor = set(bpy.data.objects); ph.hand({1: (HX+.0165, HY-.004, .124)}, (HX-.021, HY-.086, .108), (.06, 1, -.04), (1, -.06, -.05), side='L', curl={2: (0, 46, 66, 40), 3: (0, 50, 68, 42), 4: (0, 52, 70, 44), 5: (0, 56, 70, 44)}, who='frau', sleeve='#ffffff', arm=.24, seed=5, wander=False, skin_kw=dict(res=1024, brightness=1.02, tone='light')); bpy.context.view_layer.update(); hl = gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], (0, 0, 0), 'handlinks')
    vor = set(bpy.data.objects); h = ph.hand({}, (.086, .020, .026), (-.05, 1, .03), (-.06, -.06, 1), side='R', curl={1: (16, 8, 10, 8), 2: (3, 10, 16, 10), 3: (0, 12, 18, 12), 4: (-2, 14, 20, 13), 5: (-5, 16, 22, 14)}, who='frau', sleeve='#ffffff', arm=.24, seed=6, wander=False, skin_kw=dict(res=1024, brightness=1.02, tone='light')); bpy.context.view_layer.update(); hr = gruppe([o for o in bpy.data.objects if o not in vor and o.parent is None], (0, 0, 0), 'handrechts')
    from mathutils.bvhtree import BVHTree; dg = bpy.context.evaluated_depsgraph_get(); ev = h.body.evaluated_get(dg); me = ev.to_mesh(); M_ = h.body.matrix_world; bv = BVHTree.FromPolygons([M_ @ v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons]); ev.to_mesh_clear()
    def boden(x, y): p = bv.ray_cast(Vector((x, y, .5)), Vector((0, 0, -1)))[0]; return p.z if p else .03
    return dict(piv=piv, hl=hl, hr=hr, h=h, setz=krallen(h), rob=Roboter((.0, .330, 0), 0, 1, 'schaum', .155), boden=boden)
def versuch(X, N, hebel, schaum, hub, finger=None, hand=None, **rob):
    """hebel(f), schaum(f) in -1..1 (stroke 2.6 cm along Y), hub(f) = height above the palm"""
    B = [X['boden'](.084, .098+.026*v) for v in np.linspace(-1, 1, 21)]; hz = lambda v: float(np.interp(v, np.linspace(-1, 1, 21), nd1(B)))
    for f in range(1, N+1):
        v = hebel(f); a = math.asin(max(-.9, min(.9, .026*v/.096))); X['piv'].rotation_euler = (-a, 0, 0); X['piv'].keyframe_insert('rotation_euler', frame=f); X['hl'].location = (0, .026*v, .096*(math.cos(a)-1)); X['hl'].keyframe_insert('location', frame=f)
        w = schaum(f); dy, dz = hand(f) if hand else (0, 0); X['hr'].location = (dz*.3, dy, max(0, dz)); X['hr'].keyframe_insert('location', frame=f); kw = {k: (q(f) if callable(q) else q) for k, q in rob.items()}
        X['rob'].setze(f, (.084, .098+.026*w, hz(w)+.0345+hub(f)), Quaternion((1, 0, 0), .10*w), pole=(.35, 0, 1), **kw); X['setz'](f, finger(f) if finger else {})
    for o in (X['piv'], X['hl'], X['hr'], X['rob'].a, X['rob'].b, X['rob'].h):
        for c in kurven(o):
            for k in c.keyframe_points: k.interpolation = 'LINEAR'
nd1 = lambda B: np.convolve(np.pad(np.minimum(B, np.percentile(B, 75)), 2, mode='edge'), np.ones(5)/5, 'valid')
def s7(t):
    N = t.N; X = labor(t); k = t.wort('kitzelten'); r = t.wort('Roboter'); s_ = t.wort('selbst'); amp = bahn([(1, .35), (k-2, .4), (k+5, 1), (N, 1)]); ph = lambda f: math.sin(f*.36)*float(amp(f)[0]); hb = bahn([(1, .085), (r-3, .075), (r+2, .095), (r+11, 0), (N, 0)]); hub = lambda f: float(hb(f)[0])
    versuch(X, N, ph, lambda f: ph(f)*(1 if f > r else .3), hub, auge=lambda f: lider(f, N, (12, r-1)), ant=lambda f: .10*math.sin(f*.7)+(.45*math.sin((f-r)*1.3)*math.exp(-(f-r)/6) if f > r else 0), wippe=lambda f: .03*math.sin(f*.36)+(.10*math.exp(-(f-r)/4)*math.sin((f-r)) if f > r else 0), blick=lambda f: float(bahn([(1, -.6), (r, -.6), (r+5, .6), (N, .6)])(f)[0]))
    kamera([(1, (-.12, -.36, .47), (-.030, .165, .050)), (r, (.00, -.42, .49), (.000, .165, .048)), (N+4, (.04, -.39, .47), (.004, .165, .048))], 47)
KAM8 = [(-.008, -.345, .465), (.007, .150, .045)]
def s8(t):
    N = t.N; X = labor(t); k = t.wort('kaum'); ph = lambda f: math.sin(f*.40); fi = lambda f: {2: -.34*max(0, math.sin((f-k)*.55)) if k <= f <= k+12 else 0}
    versuch(X, N, ph, ph, lambda f: 0, fi, auge=lambda f: float(bahn([(1, 1), (k-6, 1), (k, .38), (N, .30)])(f)[0]), ant=lambda f: .05*math.sin(f*.40), wippe=lambda f: .02*math.sin(f*.40))
    p, q = map(Vector, KAM8); kamera([(1, p, q), (N+4, p+Vector((.012, .025, -.018)), q)], 48)
def s9(t):
    N = t.N; X = labor(t); m = t.wort('viel')+4; sp = t.wort('spät'); T_ = 8; roh = lambda f: math.sin((f-1)*.40) if f > 0 else 0.; ph = lambda f: roh(f) if f < m+2 else roh(m+2); u_ = lambda f: E3(f, m+2, m+7) if f > m+2 else 0; fo = lambda f: roh(f-T_)*(1-u_(f))+(.85+.14*math.sin(f*.9))*u_(f)          # after the twitch the foam hovers clear of the fingertips
    z = lambda f: 0 if f < m+1 else (E3(f, m+1, m+5)*(.78+.22*math.sin((f-m)*1.3))); v = lambda f: 0 if f < m-1 else E3(f, m-1, m+4); hb = lambda f: E3(f, m-4, m+1) if f > m-4 else 0; vh = lambda f: E3(f, m, m+5) if f > m else 0          # the foam lifts off first, then the hand pulls away under it
    versuch(X, N, ph, fo, lambda f: .042*hb(f), lambda f: {i: (.10*math.sin(f*.9+i) if sp-2 < f < m-1 else 0)+(.62+.05*i)*z(f) for i in range(2, 6)}, lambda f: (-.036*vh(f)+.004*math.sin(f*2.1)*vh(f), .010*vh(f)+.004*math.sin(f*1.7)*vh(f)), auge=lambda f: 1.0+.25*v(f), schief=lambda f: .22*E3(f, sp, sp+4)*(1-v(f)), ant=lambda f: .10*math.sin((f-T_)*.40)+.5*v(f)*math.sin(f*1.4), wippe=lambda f: .03*math.sin((f-T_)*.40), blick=lambda f: .4)
    p, q = map(Vector, KAM8); r_ = Vector((.068, .125, .050)); kamera([(1, p, q), (m-2, p+Vector((.010, .015, -.01)), q), (m+4, r_+Vector((-.03, -.36, .29)), r_), (N+6, r_+Vector((-.02, -.35, .28)), r_)], 48)
# ------------------------------------------------------------------ s11: robot with bad reception
def s11(t):
    N = t.N; fusslicht(); F = fuss(); at = sohlenpunkte(F); fr = t.wort('Freunde'); r = t.wort('Roboter'); sl = t.wort('schlechtem'); em = t.wort('Empfang'); R = Roboter((.127, .055, .075), -.50, -1, 'greifer', .097); du = mat('stand', '#f2f6fa', .3, lack=.4); dreh([(0, -.30), (.058, -.30), (.062, .010), (.060, .016), (.056, .018), (0, .018)], du, 96, 'saeule', (.127, .055, .057))
    fe = feder(.185); fe.location = (.022, 0, 0); g = gruppe([fe], (0, 0, 0), 'federhalter'); g.rotation_mode = 'QUATERNION'; a0 = Vector((.62, -.40, -.52)).normalized()
    wg = bahn([(1, (.012, .104)), (fr, (.010, .110)), (r-3, (.006, .112)), (r, (.000, .128)), (r+2, (.004, .122)), (r+5, (-.002, .134)), (r+7, (.003, .126)), (sl, (.002, .128)), (em-1, (.002, .128)), (em+4, (-.010, .160)), (em+10, (.004, .112)), (em+16, (-.010, .158)), (N+2, (-.004, .097))]); hb = bahn([(1, .042), (r-3, .036), (r, .030), (r+2, .036), (r+5, .024), (em-1, .024), (em+3, 0), (N, 0)]); ruck_ = lambda f: math.sin(f*2.9)*(1 if r <= f < em and (f//3) % 2 == 0 else 0)
    def tun(f, G_): q = G_.rotation_quaternion.copy(); R.setze(f, G_.location, q, pole=(.15, -.35, 1), auge=(lider(f, N, (8, r-2)) if f < r else (.45+.4*((f//2) % 2) if f < em else 1.15)), schief=0 if f < em else .15, ant=.07*math.sin(f*.5)+(.55*math.sin(f*1.5) if r <= f < em else .35*math.sin(f*1.1)*math.exp(-(f-em)/9) if f >= em else 0), wippe=.05*math.sin(f*.33)*(f < r)+.012*math.sin(f*.3)+.035*ruck_(f), blick=-.5)
    streichen(g, fe, at, lambda f: wg(f)+np.array([0, .0016*ruck_(f)]), N, hub=lambda f: float(hb(f)[0])+.0012*ruck_(f), extra=tun)
    for o in (R.a, R.b, R.h):
        for c in kurven(o):
            for k in c.keyframe_points: k.interpolation = 'LINEAR'
    zappeln(F, [(1, (0, 0)), (8, {1: (.35, 0), 2: (.1, 0), 3: (.05, 0), 4: (.05, 0), 5: (0, 0)}), (15, (0, .1))]+welle(fr-3, .75, .1, 1, (5, 4, 3, 2, 1))+[(fr+11, (-.8, 1.)), (fr+19, (-.1, .1)), (r, (0, .1)), (em-3, (-.15, .3))]+welle(em+1, .95, .1, 1, (1, 2, 3, 4, 5), (-.15, .3))+[(em+15, (.9, .1)), (em+20, (-.6, .8)), (N, (.0, .05))], N, ruck=((em+2, 1), (em+12, -.9)))
    p, q = KAM_FUSS; kamera([(1, (.10, -.62, .185), (.058, 0, .138)), (em-4, (.085, -.56, .180), (.047, 0, .142)), (em+9, (.062, -.485, .172), (.030, 0, .150)), (N, (.058, -.47, .170), (.026, 0, .152))], 58)
