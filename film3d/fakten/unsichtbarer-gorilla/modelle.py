"""Models for the invisible gorilla: plush gorilla with real short fur, wooden peg dolls, balls, game table. 1 unit = 10 cm, everything faces -Y."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from kern import *
import kern, os, math, random
import numpy as np
ZW = kern.ROOT+'/cache/fakten/unsichtbarer-gorilla/modelle'; os.makedirs(ZW, exist_ok=True); STAND = 'v6'
GRAU = [0.]                                               # 1 = every colour made with f() is grey and darker (flashback)
def f(h, dunkel=.85):
    c = rgb(h) if isinstance(h, str) else h
    if not GRAU[0]: return tuple(c)
    g = (.2126*c[0]+.7152*c[1]+.0722*c[2])*dunkel; return (g, g*1.01, g*1.05)
def ma(name, farbe, **k):
    if 'fleck_farbe' in k: k['fleck_farbe'] = f(k['fleck_farbe'])
    return mat(name, f(farbe), **k)
# ---------------------------------------------------------------- wood
def holzmat(name, hell, dunkel, laengs='z', rau=.42, lack=.35, dicht=1., relief=.12):
    """wood with long grain along one axis (object coordinates)"""
    import bpy
    if name in kern._M: return kern._M[name]
    m = mat(name, f(hell), rau, lack=lack); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); tc = N('ShaderNodeTexCoord'); mp = N('ShaderNodeMapping'); s = [7*dicht]*3; s['xyz'.index(laengs)] = .55*dicht; mp.inputs['Scale'].default_value = s; L(tc.outputs['Object'], mp.inputs[0])
    a = N('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 1.1; a.inputs['Detail'].default_value = 4; a.inputs['Distortion'].default_value = .6; L(mp.outputs[0], a.inputs['Vector']); b = N('ShaderNodeTexNoise'); b.inputs['Scale'].default_value = 7; b.inputs['Detail'].default_value = 3; L(mp.outputs[0], b.inputs['Vector'])
    x = N('ShaderNodeMath'); x.operation = 'MULTIPLY_ADD'; x.inputs[1].default_value = .45; L(b.outputs[0], x.inputs[0]); y = N('ShaderNodeMath'); y.operation = 'MULTIPLY'; y.inputs[1].default_value = .75; L(a.outputs[0], y.inputs[0]); L(y.outputs[0], x.inputs[2])
    r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .42; e[0].color = (*f(dunkel), 1); e[1].position = .72; e[1].color = (*f(hell), 1); L(x.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color'])
    bu = N('ShaderNodeBump'); bu.inputs['Strength'].default_value = relief; bu.inputs['Distance'].default_value = .02; L(x.outputs[0], bu.inputs['Height']); L(bu.outputs[0], p.inputs['Normal']); return m
# ---------------------------------------------------------------- plush gorilla
def _smin(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def _feld(form, k, h=.022, rand=.16):
    """form = [(centre, radii), ..] or [(a, b, ra, rb), ..] capsules; smooth union -> mesh"""
    from skimage.measure import marching_cubes
    P = []
    for q in form:
        if len(q) == 2: P += [np.array(q[0])-q[1], np.array(q[0])+q[1]]
        else: P += [np.array(q[0])-max(q[2:]), np.array(q[0])+max(q[2:]), np.array(q[1])-max(q[2:]), np.array(q[1])+max(q[2:])]
    lo, hi = np.min(P, 0)-rand, np.max(P, 0)+rand; ax = [np.arange(a, b, h) for a, b in zip(lo, hi)]; X = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype('f4'); d = None
    for q in form:
        if len(q) == 2: r = np.array(q[1], 'f4'); v = (X-np.array(q[0], 'f4')); k0 = np.linalg.norm(v/r, axis=-1); k1 = np.linalg.norm(v/r**2, axis=-1)+1e-6; e = k0*(k0-1)/k1
        else: a, b = np.array(q[0], 'f4'), np.array(q[1], 'f4'); ab = b-a; u = np.clip(((X-a)@ab)/(ab@ab), 0, 1); e = np.linalg.norm(X-a-u[..., None]*ab, axis=-1)-(q[2]+(q[3]-q[2])*u)
        d = e if d is None else _smin(d, e, k)
    v, t, _, _ = marching_cubes(d, 0.); return v*h+lo, t[:, ::-1]
def _teil(name, form, k=.12, h=.022):
    p = f'{ZW}/{name}_{STAND}.npz'
    if not os.path.exists(p): v, t = _feld(form, k, h); np.savez(f'{p}.{os.getpid()}.npz', v=v.astype('f4'), t=t.astype('i4')); os.replace(f'{p}.{os.getpid()}.npz', p)
    R = np.load(p); return R['v'], R['t']
S = {-1: 'r', 1: 'l'}
RUMPF = [((0, .02, .84), (.47, .39, .44)), ((0, .04, 1.18), (.52, .36, .34)), ((.40, .04, 1.34), (.22, .22, .19)), ((-.40, .04, 1.34), (.22, .22, .19)), ((0, .05, .56), (.38, .32, .24)), ((0, .06, 1.48), (.27, .24, .20))]
KOPF = [((0, .03, .22), (.33, .32, .30)), ((0, .07, .46), (.17, .25, .16)), ((0, -.24, .335), (.235, .085, .062)), ((.23, -.05, .10), (.13, .18, .17)), ((-.23, -.05, .10), (.13, .18, .17)), ((0, -.03, -.03), (.22, .20, .14))]
GESICHT = [((.105, -.235, .235), (.125, .085, .105)), ((-.105, -.235, .235), (.125, .085, .105)), ((0, -.29, .06), (.20, .15, .135)), ((0, -.33, .125), (.12, .10, .06)), ((0, -.27, -.03), (.15, .12, .07))]
OBERARM = [((0, 0, 0), (0, 0, -.46), .185, .150)]; UNTERARM = [((0, 0, 0), (0, -.02, -.40), .150, .165)]
BEIN = [((0, 0, 0), (0, 0, -.36), .215, .175)]
HAND = [((0, -.02, -.50), (.125, .085, .11)), ((.085, -.05, -.60), (.05, .055, .075)), ((.03, -.05, -.625), (.05, .055, .08)), ((-.03, -.05, -.62), (.05, .055, .08)), ((-.09, -.05, -.595), (.048, .052, .072))]
FUSS = [((0, -.10, -.445), (.165, .25, .095)), ((.10, -.31, -.455), (.055, .065, .06)), ((.035, -.335, -.455), (.05, .065, .06)), ((-.03, -.33, -.455), (.05, .065, .06)), ((-.095, -.305, -.455), (.05, .06, .055))]
def fellmat(name='fell', dunkel='#2c2f37', hell='#8f95a6'):
    import bpy
    if name in kern._M: return kern._M[name]
    m = mat(name, dunkel, .62); nt = m.node_tree; N = nt.nodes.new; L = nt.links.new; p = next(q for q in nt.nodes if q.type == 'BSDF_PRINCIPLED'); a = N('ShaderNodeAttribute'); a.attribute_name = 'ton'; h = N('ShaderNodeHairInfo'); x = N('ShaderNodeMath'); x.operation = 'MULTIPLY_ADD'; x.inputs[1].default_value = .22; L(h.outputs['Intercept'], x.inputs[0]); L(a.outputs['Fac'], x.inputs[2]); r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (*rgb(dunkel), 1); e[1].color = (*rgb(hell), 1); e[1].position = 1.; L(x.outputs[0], r.inputs[0]); L(r.outputs[0], p.inputs['Base Color']); p.inputs['Specular IOR Level'].default_value = .35; p.inputs['Sheen Weight'].default_value = .25; return m
def fell(v, t, name, dichte=5200, lang=.105, frei=None, ton=None, seed=1, r=.0085):
    """short plush fur on a mesh; frei(p) -> length factor 0..1, ton(p) -> brightness 0..1"""
    import bpy; rng = np.random.default_rng(seed); a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]; n = np.cross(b-a, c-a); A = np.linalg.norm(n, axis=1)/2; k = int(A.sum()*dichte); i = rng.choice(len(t), k, p=A/A.sum()); u, w = rng.random(k), rng.random(k); q = u+w > 1; u[q], w[q] = 1-u[q], 1-w[q]; P = a[i]+(b-a)[i]*u[:, None]+(c-a)[i]*w[:, None]
    VN = np.zeros_like(v); [np.add.at(VN, t[:, j], n) for j in range(3)]; VN /= np.linalg.norm(VN, axis=1)[:, None]+1e-9; nn = VN[t[i, 0]]*(1-u-w)[:, None]+VN[t[i, 1]]*u[:, None]+VN[t[i, 2]]*w[:, None]; nn /= np.linalg.norm(nn, axis=1)[:, None]
    fl = np.ones(k) if frei is None else frei(P); ok = fl > .08; P, nn, fl = P[ok], nn[ok], fl[ok]; k = len(P)
    bueschel = np.stack([np.sin(P@np.array(z)*1.+o) for z, o in (((23, 11, 17), 0), ((-13, 27, 9), 1.3), ((9, -17, 25), 2.6))], 1)*.10; d = nn*.85+np.array([0, 0, -.55])+bueschel+rng.normal(0, .15, (k, 3)); d -= nn*np.minimum(0, (d*nn).sum(1)-.35)[:, None]; d /= np.linalg.norm(d, axis=1)[:, None]; L_ = lang*fl*rng.uniform(.65, 1.15, k)
    s = np.array([0, .4, .75, 1.]); Q = P[:, None]+d[:, None]*(L_[:, None]*s)[..., None]-nn[:, None]*(.012*(1-s))[None, :, None]; Q[:, :, 2] -= L_[:, None]*.30*s**2
    h = bpy.data.hair_curves.new(name); h.add_curves([4]*k); h.position_data.foreach_set('vector', Q.astype('f4').ravel()); ra = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', np.tile(np.array([1., .95, .7, .25], 'f4')*r, k)); tn = h.attributes.new('ton', 'FLOAT', 'CURVE'); tn.data.foreach_set('value', ((ton(P) if ton else np.zeros(k))+rng.normal(.12, .04, k)).clip(0, 1).astype('f4')); h.materials.append(fellmat()); o = bpy.data.objects.new(name, h); bpy.context.scene.collection.objects.link(o); return o
class Gorilla:
    """.wurzel = empty at the floor between the feet; .g = joints; .pose(frame, **angles in degrees) keys everything"""
    def __init__(s, gr=1., dichte=8500, kostuem=False):
        import bpy; haut = mat('unterfell', '#3b3f4b', .9); filz = mat('filz', '#8d8078', .85, relief=.35, korn=75, fleck=.25, fleck_farbe='#75685f'); filz2 = mat('filz_hand', '#5c544f', .85, relief=.35, korn=75); s.g = {}; s.ob = []; s.alle = []
        def leer(n, loc, vater=None): e = bpy.data.objects.new(n, None); bpy.context.scene.collection.objects.link(e); e.location = loc; e.parent = vater; e.rotation_mode = 'XYZ'; s.g[n] = e; return e
        def an(o, e, loc=(0, 0, 0)): o.parent = e; o.location = loc; s.ob.append(o); return o
        w = s.wurzel = leer('wurzel', (0, 0, 0)); w.scale = (gr,)*3; ru = leer('rumpf', (0, 0, .5), w)
        def pelz(name, form, e, versatz=(0, 0, 0), k=.12, lang=.105, frei=None, ton=None, seed=1):
            v, t = _teil(name, form, k); v = v-np.array(versatz, 'f4'); an(kern._mesh(name, v, t, haut), e); an(fell(v, t, name+'_fell', dichte, lang, frei, ton, seed), e)
        gl = lambda x, a, b: np.clip((x-a)/(b-a), 0, 1)
        pelz('rumpf', RUMPF, ru, (0, 0, .5), .16, .115, None, lambda P: .62*gl(-P[:, 1], .10, .30)*gl(.62-np.abs(P[:, 2]-.36)*1.35, 0, .3)*gl(.42-np.abs(P[:, 0]), 0, .18)+.75*gl(P[:, 1], .12, .32)*gl(P[:, 2], .05, .3), 1)
        ko = leer('kopf', (0, -.03, 1.06), ru); vg, tg = _teil('gesicht', GESICHT, .07, .014)
        def frei(P):                                      # no fur on the felt face, shorter around it
            e = np.min([np.linalg.norm((P-np.array(c))/np.array(r), axis=1) for c, r in GESICHT], 0); aug = P[:, 2] > .30; return np.where(aug, np.clip((e-.9)/.25, 0, 1)*.75+.2*(e > .95), np.clip((e-1.02)/.45, 0, 1))
        pelz('kopf', KOPF, ko, (0, 0, 0), .09, .085, frei, lambda P: .10*gl(P[:, 2], .3, .6), 2); an(kern._mesh('gesicht', vg, tg, filz), ko)
        for x in (-1, 1):
            o = an(kugel(1, (0, 0, 0), filz, (.045, .085, .105), 4, 'ohr'), ko, (.335*x, .05, .20)); o.rotation_euler = (0, 0, .35*x); a = leer(f'auge{S[x]}', (.105*x, -.312, .245), ko); an(kugel(.052, (0, 0, 0), mat('gauge', '#1d0f08', .05, lack=1.), (1, .62, 1), 4), a); an(kugel(.013, (0, 0, 0), mat('glanz', '#ffffff', .3, leucht=1.2), (1, .5, 1), 2), a, (-.016, -.030, .020)); an(kern.dreh([(.047, -.01), (.062, -.01), (.062, .01), (.047, .01)], mat('augenrand', '#e9ddcf', .7), 32, 'rand', (0, 0, 0), 'y'), a, (0, .008, 0))
            n = an(kugel(1, (0, 0, 0), mat('nase', '#2b2420', .55), (.034, .022, .025), 3, 'nase'), ko, (.052*x, -.425, .125)); n.rotation_euler = (0, .5*x, 0)
        mund = [(-.125, -.375, .030), (-.075, -.420, -.004), (0, -.434, -.016), (.075, -.420, -.004), (.125, -.375, .030)]; an(schlauch(mund, .0095, mat('naht', '#2b2420', .7)), ko)
        for x in (-1, 1):
            o_ = leer(f'arm{S[x]}', (.53*x, .03, .84), ru); pelz('oberarm', OBERARM, o_, lang=.105, seed=3); u = leer(f'unterarm{S[x]}', (0, 0, -.46), o_); pelz('unterarm', UNTERARM, u, lang=.115, frei=lambda P: np.clip((P[:, 2]+.56)/.12, .15, 1), seed=4); v, t = _teil('hand', HAND, .035, .012); q = an(kern._mesh('hand', v, t, filz2), u); q.scale = (x, 1, 1); d = an(kugel(1, (0, 0, 0), filz2, (.042, .05, .085), 3, 'daumen'), u, (-.135*x, -.05, -.49)); d.rotation_euler = (0, .55*x, 0)
            b = leer(f'bein{S[x]}', (.225*x, .02, .54), w); pelz('bein', BEIN, b, lang=.105, seed=5); v, t = _teil('fuss', FUSS, .035, .012); q = an(kern._mesh('fuss', v, t, filz2), b); q.scale = (x, 1, 1)
        s.alle = s.ob+list(s.g.values())
    RUHE = dict(gier=0., nick=2., roll=0., heb=0., kopf=(0, 0, 0), arml=(6, -10, 0), armr=(6, 10, 0), ul=(-16, 0, 0), ur=(-16, 0, 0), beinl=(0, -2, 0), beinr=(0, 2, 0), hebl=0., hebr=0.)
    def pose(s, fr, loc=None, **k):
        """angles (x = forward/back, y = sideways, z = turn). gier = turn of the whole animal (0 = to the viewer, + = to its left / screen right)"""
        z = {**s.RUHE, **k}; g = s.g; R = lambda e, w: (setattr(e, 'rotation_euler', tuple(math.radians(q) for q in w)), e.keyframe_insert('rotation_euler', frame=fr))
        if loc is not None: s.wurzel.location = loc; s.wurzel.keyframe_insert('location', frame=fr)
        R(s.wurzel, (0, 0, z['gier'])); R(g['rumpf'], (z['nick'], z['roll'], 0)); g['rumpf'].location = (0, 0, .5+z['heb']); g['rumpf'].keyframe_insert('location', frame=fr); R(g['kopf'], z['kopf'])
        for n, w in (('arml', z['arml']), ('armr', z['armr']), ('unterarml', z['ul']), ('unterarmr', z['ur']), ('beinl', z['beinl']), ('beinr', z['beinr'])): R(g[n], w)
        for n, x, h in (('beinl', 1, z['hebl']), ('beinr', -1, z['hebr'])): g[n].location = (.225*x, .02, .54+h); g[n].keyframe_insert('location', frame=fr)
    def fertig(s):
        for e in s.g.values():
            if e.animation_data:
                for c in kurven(e):
                    for q in c.keyframe_points: q.interpolation = 'LINEAR'
        return s
def gang(x, tempo=1.):
    """walk: joint angles from the way run (units); tempo 0 = standing"""
    ph = x/.92*2*math.pi; a = math.sin(ph); c = math.cos(ph); k = tempo; return dict(beinl=(-25*a*k, -2, 0), beinr=(25*a*k, 2, 0), hebl=.075*max(0, c)*k, hebr=.075*max(0, -c)*k, arml=(6+24*a*k, -9, 0), armr=(6-24*a*k, 9, 0), ul=(-18-10*k, 0, 0), ur=(-18-10*k, 0, 0), roll=6.5*c*k, heb=.035*abs(c)*k, nick=2+4*k, kopf=(-3*k, -5*c*k, 0))
def misch(a, b, u): return {q: (tuple(m+(n-m)*u for m, n in zip(a.get(q, Gorilla.RUHE[q]), b.get(q, Gorilla.RUHE[q]))) if isinstance(Gorilla.RUHE[q], tuple) else a.get(q, Gorilla.RUHE[q])+(b.get(q, Gorilla.RUHE[q])-a.get(q, Gorilla.RUHE[q]))*u) for q in set(a) | set(b)}
def winken(w, seite='r', beide=False):
    """raised arm, w = -1..1 swing"""
    r = dict(armr=(8, 138+6*w, 0), ur=(4, 26+24*w, 0), kopf=(2, 6*w, 0), roll=-3.)
    if beide: r.update(arml=(8, -138+6*w, 0), ul=(4, -26+24*w, 0), roll=3*w)
    return r
# ---------------------------------------------------------------- peg doll
KEGEL = [(0, 0), (.36, 0), (.40, .025), (.415, .07), (.41, .13), (.385, .30), (.34, .52), (.285, .74), (.235, .90), (.20, .98), (.165, 1.02), (0, 1.03)]
class Kegel:
    """peg doll 15 cm: .wurzel (base), .kopf (turns), .augen (scale), .pupillen"""
    def __init__(s, hemd='#f6f4ee', haar='#6b3f22', loc=(0, 0, 0), frisur=0, name='k', mund=1.):
        import bpy; def_ = lambda n, l, v=None: (lambda e: (bpy.context.scene.collection.objects.link(e), setattr(e, 'location', l), setattr(e, 'parent', v), e)[-1])(bpy.data.objects.new(n, None)); w = s.wurzel = def_('kegel', loc); s.kipp = def_('kipp', (0, 0, 0), w)
        def an(o, e, l=None): o.parent = e; l is not None and setattr(o, 'location', l); return o
        hz = holzmat('kegelholz', '#f0c88f', '#d59a58', 'z', .38, .45, 1.3); hm = ma('hemd'+hemd, hemd, rau=.34, lack=.5, relief=.05, korn=30)
        an(kern.dreh(KEGEL, hz, 72, 'koerper'), s.kipp); P = [(r+.006, z) for r, z in ((.396, .235), (.385, .30), (.34, .52), (.285, .74), (.235, .90), (.20, .98))]; an(kern.dreh([(.39, .232)]+P+[(.19, .985)], hm, 72, 'hemd', zu=False), s.kipp)
        for z in (.40, .58, .74): r = float(np.interp(z, [q[1] for q in P], [q[0] for q in P])); an(kugel(.026, (0, -r, z), ma('knopf', '#3a4a66' if hemd != '#2b2d33' else '#d8d8d8', rau=.25, lack=.6), (1, .45, 1), 3), s.kipp)
        an(kern.dreh([(.165, .955), (.225, .965), (.24, .99), (.225, 1.015), (.165, 1.02)], hm, 48, 'kragen'), s.kipp); k = s.kopf = def_('kopf', (0, 0, 1.25), s.kipp); an(kugel(.285, (0, 0, 0), holzmat('kopfholz', '#f6d3a2', '#e6b579', 'z', .34, .5, 1.1, .04), sub=5), k)
        s.augen = []; s.pup = []; s.brauen = []; R = .285
        for x in (-1, 1):
            a = def_('auge', (.098*x, -.250, .045), k); a.rotation_euler = (-.14, 0, .36*x); an(kugel(.064, (0, 0, 0), ma('weiss', '#ffffff', rau=.2, lack=.7), (.86, .30, 1.1), 4), a, (0, -.004, 0)); q = def_('pupille', (0, -.014, 0), a); an(kugel(.036, (0, 0, 0), ma('pup', '#15151a', rau=.12, lack=1.), (1, .35, 1.1), 3), q, (0, 0, 0)); an(kugel(.010, (0, 0, 0), ma('glanz2', '#ffffff', leucht=.8), (1, .5, 1), 2), q, (-.012, -.013, .015)); s.augen.append(a); s.pup.append(q)
            b = def_('braue', (.098*x, -.252, .150), k); an(schlauch([(-.05, .006, -.006), (0, -.012, .012), (.05, .006, -.006)], .013, ma('braue'+haar, haar, rau=.5), [.6, 1, .6]), b, (0, 0, 0)); b.rotation_euler = (0, 0, .36*x); s.brauen.append(b); an(kugel(.045, (.165*x, -.226, -.065), ma('backe', '#f0826e', rau=.45), (1, .22, .8), 3), k).rotation_euler = (0, 0, .62*x)
        an(schlauch([(x*R, -math.sqrt(max(0, .287**2-(x*R)**2-(z)**2)), z) for x, z in ((-.24, -.088), (-.13, -.114-.01*mund), (0, -.122-.012*mund), (.13, -.114-.01*mund), (.24, -.088))], .0105, ma('mund', '#8e2f24', rau=.4), [.5, 1, 1.1, 1, .5]), k)
        hm2 = ma('haar'+haar, haar, rau=.38, lack=.45, relief=.12, korn=18); an(flaeche(lambda u, v: s._haar(u, v, frisur), 96, 40, hm2, 'haar', zu_u=True), k)
        if frisur == 1: an(kugel(.105, (0, .10, .325), hm2, (1, 1, .9), 4), k)
        if frisur == 2: an(kern.dreh([(.0, .36), (.10, .355), (.215, .315), (.275, .235), (.30, .19), (.38, .175), (.39, .16), (.28, .155), (.0, .155)], hm2, 72, 'hut'), k)
        s.name = name
    @staticmethod
    def _haar(u, v, fr):
        w = u*2*math.pi; vorn = max(0, -math.sin(w))**1.5; tief = (1.98-1.12*vorn+.05*math.sin(w*(9 if fr != 1 else 5))) ; p = v*tief; R = .285+.020*min(1, (1-v)*9)-.002; return (R*math.sin(p)*math.cos(w), R*math.sin(p)*math.sin(w), R*math.cos(p))
    def dreh(s, fr, grad, nick=0., roll=0.): s.kopf.rotation_euler = (math.radians(nick), math.radians(roll), math.radians(grad)); s.kopf.keyframe_insert('rotation_euler', frame=fr)
    def blick(s, fr, x, z=0.):
        for q in s.pup: q.location = (.020*x, -.014, .022*z); q.keyframe_insert('location', frame=fr)
    def auge(s, fr, gross=1., zu=1., braue=0.):
        for a in s.augen: a.scale = (gross, 1, gross*zu); a.keyframe_insert('scale', frame=fr)
        for b in s.brauen: b.location[2] = .150+braue; b.keyframe_insert('location', frame=fr)
def ball(farbe='#ee1010', r=.25, name='rot', streif='#ffffff'):
    """polished wooden ball with a painted ring, so one sees it roll"""
    import bpy; e = bpy.data.objects.new('ball_'+name, None); bpy.context.scene.collection.objects.link(e); e.rotation_mode = 'QUATERNION'; k = kugel(r, (0, 0, 0), ma('ball_'+name, farbe, rau=.16, lack=.8), sub=5); k.parent = e
    st = ma('streif'+name, streif, rau=.25, lack=.8)
    for y in (-.32, .32): q = kern.dreh([(math.sqrt(1.012**2-z*z)*r, z*r) for z in np.linspace(y-.055, y+.055, 7)]+[(r*.9, (y+.055)*r), (r*.9, (y-.055)*r)], st, 72, 'ring'); q.parent = e
    for y in (-1, 1): q = kugel(r*.2, (0, 0, y*r*.985), st, (1, 1, .16), 3); q.parent = e
    return e
def rollen(o, fr, orte, r=.25):
    """location + matching roll: orte = one point per frame of fr"""
    from mathutils import Quaternion, Vector; q = Quaternion((.92, .38, .05, .1)).normalized(); a = None
    for n, p in zip(fr, orte):
        p = Vector(p)
        if a is not None:
            d = p-a; d.z = 0
            if d.length > 1e-6: q = Quaternion(Vector((0, 0, 1)).cross(d).normalized(), d.length/r) @ q
        o.location = p; o.rotation_quaternion = q; o.keyframe_insert('location', frame=n); o.keyframe_insert('rotation_quaternion', frame=n); a = p
    for c in kurven(o):
        for k in c.keyframe_points: k.interpolation = 'LINEAR'
    return o
