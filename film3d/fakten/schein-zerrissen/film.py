"""Schein zerrissen: der Hund, der Fünfziger und die Hälfte-Regel. Metres everywhere (note .140 x .075). Hero models: Blatt (bendable note with torn fibre edge), hund (puppy head with short fur)."""
from kern import *
from kern import _mesh
import kern, bpy
from mathutils import Vector, Matrix, Euler
SLUG = 'schein-zerrissen'; NB, NH = .140, .075; RISS = .056
CA = f'{ROOT}/cache/fakten/{SLUG}'; os.makedirs(CA, exist_ok=True)
glatt = lambda a, b, x: (lambda q: q*q*(3-2*q))(np.clip((np.asarray(x, float)-a)/(b-a), 0, 1))
def handler(fn):           # calls fn(frame) before every frame
    bpy.app.handlers.frame_change_pre.append(lambda sc, *_: fn(sc.frame_current)); fn(1)
def leer(loc=(0, 0, 0), name='leer'): return gruppe([], loc, name)
def kind(o, e, welt=True):
    bpy.context.view_layer.update(); o.parent = e; o.matrix_parent_inverse = e.matrix_world.inverted() if welt else Matrix(); return o
# ================================================================= banknote
def _tex():
    p = f'{CA}/schein.png'
    if not os.path.exists(p):
        import props_gfx as G; im = G.geldschein(50); im.save(p+'.tmp.png'); os.replace(p+'.tmp.png', p)
    return bpy.data.images.load(p, check_existing=True)
def papiermat(kohle=False, glanz=False):
    n = 'schein'+('K' if kohle else '')+('G' if glanz else '')
    if n in kern._M: return kern._M[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; T = m.node_tree; N = T.nodes; L = T.links.new; p = N['Principled BSDF']; I = p.inputs; I['Roughness'].default_value = .32 if glanz else .52; I['Coat Weight'].default_value = .35 if glanz else .0
    tx = N.new('ShaderNodeTexImage'); tx.image = _tex(); tx.extension = 'EXTEND'; at = N.new('ShaderNodeAttribute'); at.attribute_name = 'weiss'; uv = N.new('ShaderNodeUVMap')
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 260; nz.inputs['Detail'].default_value = 4; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, .53, 1); L(uv.outputs[0], mp.inputs[0]); L(mp.outputs[0], nz.inputs[0])
    ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; sb = N.new('ShaderNodeMath'); sb.operation = 'MULTIPLY_ADD'; sb.inputs[1].default_value = .9; sb.inputs[2].default_value = -.45; L(nz.outputs[0], sb.inputs[0]); L(at.outputs['Fac'], ad.inputs[0]); L(sb.outputs[0], ad.inputs[1])
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .46; r.color_ramp.elements[1].position = .58; L(ad.outputs[0], r.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L(r.outputs[0], mx.inputs[0]); L(tx.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*rgb('#fffaf0' if not kohle else '#120d0a'), 1); aus = mx.outputs[2]
    if kohle:           # brown scorch running into the print
        r2 = N.new('ShaderNodeValToRGB'); r2.color_ramp.elements[0].position = .10; r2.color_ramp.elements[1].position = .52; L(ad.outputs[0], r2.inputs[0]); m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; L(r2.outputs[0], m2.inputs[0]); L(aus, m2.inputs[6]); m2.inputs[7].default_value = (*rgb('#6b3b1c'), 1); aus = m2.outputs[2]
    L(aus, I['Base Color']); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .25; b.inputs['Distance'].default_value = .0002; n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 90; L(uv.outputs[0], n2.inputs[0]); L(n2.outputs[0], b.inputs['Height']); L(b.outputs[0], I['Normal'])
    I['Subsurface Weight'].default_value = 0; kern._M[n] = m; return m
def blanke_rueckseite(b):          # plain pale back with one darker band instead of the print
    m = b.ob.data.materials[0].copy(); m.name = 'rueck'; T = m.node_tree; N = T.nodes; tx = next(n for n in N if n.type == 'TEX_IMAGE'); mx = next(n for n in N if n.type == 'MIX'); uv = next(n for n in N if n.type == 'UVMAP')
    sp = N.new('ShaderNodeSeparateXYZ'); r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; r.color_ramp.elements[0].color = (*rgb('#f3cda6'), 1); r.color_ramp.elements[1].position = .80; r.color_ramp.elements[1].color = (*rgb('#d58a5c'), 1); T.links.new(uv.outputs[0], sp.inputs[0]); T.links.new(sp.outputs[1], r.inputs[0]); T.links.new(r.outputs[0], mx.inputs[6]); N.remove(tx)
    b.ob.data.materials.append(m); P = b.ob.data.polygons; q = 149*73; ix = np.zeros(len(P), 'i4'); ix[q:2*q] = 1; P.foreach_set('material_index', ix); return b
def risslinie(mitte=RISS, seed=5):
    """x of the tear for y in 0..NH: one fixed curve for the whole film"""
    g = np.random.default_rng(seed); y = np.linspace(0, NH, 1200); x = np.zeros(1200)
    for k, a in ((1.1, .0012), (2.3, .0011), (5, .0008), (11, .0005), (24, .00028), (52, .00016), (120, .00008)): x += a*np.sin(2*np.pi*(k*y/NH+g.random()))
    return lambda q: mitte+np.interp(q, y, x)
class Blatt:
    """teil: ganz | klein (left of the tear) | gross (right). form(fn): fn(x, y) -> (X, Y, Z) arrays; x right, y up on the note, front = side with +normal (dx x dy). auf(y) 0..1 = how far the edge has opened there"""
    def __init__(s, teil='ganz', mitte=RISS, seed=5, nx=70, ny=150, dicke=.00022, kohle=False, glanz=False, schnipsel=None):
        rl = risslinie(mitte, seed); g = np.random.default_rng(seed+(7 if teil == 'gross' else 3)); y = np.linspace(0, NH, ny); X = np.zeros((ny, nx+4)); O = np.zeros((ny, nx+4)); W = np.zeros((ny, nx+4)); sig = 1 if teil == 'klein' else -1
        if teil == 'ganz': X[:] = np.linspace(0, NB, nx+4)[None]
        else:
            q = rl(y); u = 1-(1-np.linspace(0, 1, nx+2))**1.7; far = 0 if teil == 'klein' else NB; X[:, :nx+2] = far+(q[:, None]-far)*u[None]; X[:, nx+2:] = q[:, None]       # last two columns = bare white fibre rim outside the print
            rim = .00055+.0011*np.abs(np.interp(y, np.linspace(0, NH, 60), g.random(60)))*np.abs(np.interp(y, np.linspace(0, NH, 22), g.random(22)))+.00025*g.random(ny); O[:, nx+2] = sig*rim*.55; O[:, nx+3] = sig*rim; dist = np.abs(X-q[:, None]); W = np.where(np.arange(nx+4)[None] >= nx+2, 1., np.clip(.50-dist/.0011*.5, 0, .5))
            if kohle: W = np.where(np.arange(nx+4)[None] >= nx+2, 1., np.clip(1.05-dist/.0085, 0, 1)); O *= .4
            if teil == 'gross': X, O, W = X[:, ::-1], O[:, ::-1], W[:, ::-1]
        if schnipsel: b_, ya, yb = schnipsel; y0 = y; y = ya+(yb-ya)*np.linspace(0, 1, ny); q = rl(y); far = q+b_*(1+.18*np.sin(y*420)+.10*np.sin(y*1300)); u = np.linspace(0, 1, nx+4); X = q[:, None]+(far-q)[:, None]*u[None]; X[:, 0] = X[:, 1]; O[:] = 0; ra = np.minimum(np.abs(X-q[:, None]), np.abs(far[:, None]-X)); ra = np.minimum(ra, np.minimum(y-ya, yb-y)[:, None]); W = np.clip(1.05-ra/.0060, 0, 1)
        n = ny*(nx+4); Y = np.repeat(y[:, None], nx+4, 1); H = np.full_like(X, dicke/2); F = []; k = nx+4; i = np.arange(ny-1)[:, None]*k+np.arange(k-1)[None]; i = i.ravel(); F += np.stack([i, i+1, i+k+1, i+k], 1).tolist(); F += np.stack([n+i, n+i+k, n+i+k+1, n+i+1], 1).tolist()
        R = list(range(k))+[j*k+k-1 for j in range(1, ny)]+[(ny-1)*k+j for j in range(k-2, -1, -1)]+[j*k for j in range(ny-2, 0, -1)]; F += [(a, n+a, n+b, b) for a, b in zip(R, R[1:]+R[:1])]
        s.x = np.concatenate([X.ravel()]*2); s.y = np.concatenate([Y.ravel()]*2); s.o = np.concatenate([O.ravel()]*2); s.h = np.concatenate([H.ravel(), -H.ravel()]); s.w = np.concatenate([W.ravel()]*2)
        if teil != 'ganz' and not kohle:       # single loose fibres
            fx = []; m0 = 2*n
            for q in range(420):
                y0 = g.uniform(.0004, NH-.0004); L = g.uniform(.0005, .0021)*(1 if g.random() < .8 else 1.5); a = g.normal(0, .75); b = .00005; e = sig*L*math.cos(a); dy = L*math.sin(a); x0 = float(rl(y0)); up = g.uniform(-.0004, .0006); q0 = m0+len(fx)
                fx += [(x0, y0-b, -sig*.0002, .0), (x0, y0+b, -sig*.0002, .0), (x0, y0+dy*.5+b*.8, e*.6, up*.6), (x0, y0+dy*.5-b*.8, e*.6, up*.6), (x0, y0+dy, e, up)]; F += [(q0, q0+1, q0+2, q0+3), (q0+3, q0+2, q0+4)]
            fx = np.array(fx); s.x = np.r_[s.x, fx[:, 0]]; s.y = np.r_[s.y, fx[:, 1]]; s.o = np.r_[s.o, fx[:, 2]]; s.h = np.r_[s.h, fx[:, 3]]; s.w = np.r_[s.w, np.ones(len(fx))]
        s.ob = _mesh('blatt_'+teil, np.stack([s.x+s.o, s.y, s.h], 1), F, papiermat(kohle, glanz)); me = s.ob.data; li = np.zeros(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); uv = me.uv_layers.new(name='UVMap'); uv.data.foreach_set('uv', np.stack([(s.x+s.o)[li]/NB, s.y[li]/NH], 1).ravel().astype('f4')); a = me.attributes.new('weiss', 'FLOAT', 'POINT'); a.data.foreach_set('value', s.w.astype('f4')); s.teil = teil
    def form(s, fn, auf=None):
        w = 1. if auf is None else np.clip(auf(s.y), 0, 1); x = s.x+s.o*w; e = 2e-5; P = np.stack(np.broadcast_arrays(*fn(x, s.y)), -1).astype(float); A = np.stack(np.broadcast_arrays(*fn(x+e, s.y)), -1)-P; B = np.stack(np.broadcast_arrays(*fn(x, s.y+e)), -1)-P; n = np.cross(A, B); n /= np.linalg.norm(n, axis=1)[:, None]+1e-30; P += n*(s.h*(1 if auf is None else np.where(s.w >= 1, .3+.7*w, 1)))[:, None]
        me = s.ob.data; me.vertices.foreach_set('co', P.ravel().astype('f4'))
        if auf is not None: me.attributes['weiss'].data.foreach_set('value', (s.w*w).astype('f4'))
        me.update(); s.ob.update_tag(); return s
    def lauf(s, fn, auf=None):      # fn(f, x, y), auf(f, y)
        handler(lambda f: s.form(lambda x, y: fn(f, x, y), None if auf is None else (lambda y: auf(f, y)))); return s
def welle(x, y, a=.0012, ph=0.): return a*(np.sin(x*62+ph)+.6*np.sin(x*31-y*55+1+ph*.7)+.35*np.sin(y*90+x*20+ph))       # gentle waves of used paper
# ================================================================= dog (cm in its own space, nose to -x, up z, origin = front teeth; root empty scaled to metres)
def _smin(a, b, k): h = np.clip(.5+.5*(b-a)/k, 0, 1); return b*(1-h)+a*h-k*h*(1-h)
def _smax(a, b, k): return -_smin(-a, -b, k)
def _ell(P, c, r, rot=0.):
    q = P-np.asarray(c, 'f4')
    if rot: cs, sn = math.cos(rot), math.sin(rot); q = np.stack([q[..., 0]*cs+q[..., 2]*sn, q[..., 1], -q[..., 0]*sn+q[..., 2]*cs], -1)
    r = np.asarray(r, 'f4'); k0 = np.linalg.norm(q/r, axis=-1); k1 = np.linalg.norm(q/(r*r), axis=-1)+1e-6; return k0*(k0-1)/k1
def _kap(P, a, b, ra, rb, quer=1.):
    a, b = np.asarray(a, 'f4'), np.asarray(b, 'f4'); d = b-a; t = np.clip(((P-a)@d)/(d@d), 0, 1); q = P-a-t[..., None]*d; q[..., 1] /= quer; return np.linalg.norm(q, axis=-1)-(ra+(rb-ra)*t)
def _huelle(fn, lo, hi, h, name):
    p = f'{CA}/{name}.npz'
    if os.path.exists(p): z = np.load(p); return z['v'], z['f']
    from skimage.measure import marching_cubes
    G = [np.arange(a, b, h, 'f4') for a, b in zip(lo, hi)]; P = np.stack(np.meshgrid(*G, indexing='ij'), -1); D = fn(P); v, f, _, _ = marching_cubes(D, 0, spacing=(h,)*3); v += np.array(lo); np.savez(p+'.tmp.npz', v=v, f=f); os.replace(p+'.tmp.npz', p); return v, f
AUGE = np.array((7.1, 2.95, 5.45)); AR = 1.55
def _kopf(P):
    S = P.copy(); S[..., 1] = np.sqrt(S[..., 1]**2+.0004); E = lambda c, r, rot=0.: _ell(S, c, r, rot)
    d = _kap(S, (1.5, 0, 1.8), (7.5, 0, 3.1), 1.85, 2.8, 1.25); d = _smin(d, E((2.5, 1.45, .70), (2.8, 1.55, 1.80), .10), .7); d = _smin(d, E((11.9, 0, 6.6), (5.7, 5.4, 5.4)), 1.5); d = _smin(d, E((11.2, 3.1, 2.7), (4., 2.5, 3.3)), 1.5); d = _smin(d, E((7.9, 2.5, 7.4), (1.6, 1.6, 1.0)), 1.0)
    d = _smin(d, _kap(S, (14.5, 0, 3), (25, 0, -3), 5., 6.4), 2.); d = _smax(d, -(np.hypot(S[..., 1]-0, (S[..., 0]-1.)*.0)-0+.25*np.abs(S[..., 2]-.7)-.10)*0-9, .1)
    furche = .16*np.exp(-(S[..., 1]/.16)**2)*glatt(3.4, .2, S[..., 0]); d = d+furche                                       # groove below the nose
    d = _smax(d, -(_kap(S, (-1, 0, -1.6), (9.5, 0, -1.2), 1.6, 1.9, 1.05)), .35); a = np.linalg.norm(S-AUGE, axis=-1); d = _smin(d, a-(AR+.24), .55); return _smax(d, -(np.linalg.norm(S-(AUGE+(-.75, .62, .02)), axis=-1)-1.12), .22)
def _kiefer(P):
    d = _kap(P, (1.35, 0, -1.25), (10, 0, -.6), 1.05, 2.0, 1.12); return _smax(d, P[..., 2]+.42-.05*P[..., 0], .3)
def _nase(P):
    S = P.copy(); S[..., 1] = np.abs(S[..., 1]); d = _ell(S, (-.35, 0, 2.55), (1.15, 1.50, 1.05), -.25); d = _smin(d, _ell(S, (-.05, .85, 2.4), (.95, .78, .85)), .35); d = _smax(d, -_ell(S, (-1.28, .62, 2.38), (.62, .34, .30), .3), .16); d = _smax(d, -_kap(S, (-1.1, 1.0, 2.2), (-.4, 1.65, 2.05), .16, .10), .14)
    return d+.12*np.exp(-(S[..., 1]/.09)**2)*glatt(2.6, 1.9, S[..., 2])
FELL = dict(creme='#fbeeda', hell='#e2ac6c', braun='#a8652f', dunkel='#7b431d')
def _fell(v, f, n, name, laenge, farbe, fluss, weg, seed=1, dick=.017):
    """short fur as hair curves on a mesh (object space cm)"""
    g = np.random.default_rng(seed); A, B, C = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]; N = np.cross(B-A, C-A); ar = np.linalg.norm(N, axis=1); N /= ar[:, None]+1e-12; i = g.choice(len(f), n, p=ar/ar.sum()); u, w = g.random((2, n)); q = u+w > 1; u[q], w[q] = 1-u[q], 1-w[q]; P = A[i]+(B[i]-A[i])*u[:, None]+(C[i]-A[i])*w[:, None]; N = N[i]; k = ~weg(P, N); P, N = P[k], N[k]; n = len(P)
    D = fluss(P); D = D-N*(D*N).sum(1)[:, None]; D /= np.linalg.norm(D, axis=1)[:, None]+1e-6; cl = np.stack([np.sin(P[:, 0]*2.1+P[:, 2]*3.3), np.sin(P[:, 1]*2.7+P[:, 2]*1.9), np.sin(P[:, 0]*3.1-P[:, 1]*2.2)], 1); D = D+cl*.16+g.normal(0, .15, (n, 3)); L = laenge(P)*g.uniform(.7, 1.15, n); m = 5; t = np.linspace(0, 1, m); X = P[:, None]-N[:, None]*.03+L[:, None, None]*(D[:, None]*(t**1.0)[None, :, None]*.92+N[:, None]*(.42*np.sin(t*2.2))[None, :, None])
    c = bpy.data.hair_curves.new(name); c.add_curves([m]*n); c.attributes['position'].data.foreach_set('vector', X.reshape(-1, 3).astype('f4').ravel()); r = c.attributes.get('radius') or c.attributes.new('radius', 'FLOAT', 'POINT'); r.data.foreach_set('value', np.tile(dick*(1-.82*t**1.6), n).astype('f4')); F = farbe(P)*g.uniform(.84, 1.10, (n, 1)); a = c.attributes.new('farbe', 'FLOAT_COLOR', 'CURVE'); a.data.foreach_set('color', np.c_[F, np.ones(n)].astype('f4').ravel())
    o = bpy.data.objects.new(name, c); bpy.context.scene.collection.objects.link(o); c.materials.append(_fellmat()); return o
def _fellmat(haut=False):
    n = 'fellhaut' if haut else 'fell'
    if n in kern._M: return kern._M[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; T = m.node_tree; p = T.nodes['Principled BSDF']; a = T.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'farbe'; T.links.new(a.outputs['Color'], p.inputs['Base Color']); p.inputs['Roughness'].default_value = .62; p.inputs['Specular IOR Level'].default_value = .25; kern._M[n] = m; return m
def _haut(v, f, farbe, name):
    o = _mesh(name, v, f, _fellmat(True)); a = o.data.attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[farbe(v), np.ones(len(v))].astype('f4').ravel()); return o
def _ohr(s):       # floppy ear, hangs from the side of the skull; local origin at the root
    def fn(u, v, d=0.):
        b = 2.5*math.sin(math.pi*min(1, .16+v*.90)**.85)**.8*(1.12-.15*v)+.02; a = (u-.5)*2; x = a*b*(1)+.8*v; z = 1.0*math.sin(v*1.9)-7.2*v**1.25; y = 2.3*math.sin(min(1, v*2.4)*math.pi/2)+.25*math.sin(v*5)-.75*a*a*(1-.4*v)-.15*a
        return np.array((x, s*(y+d), z))
    nu, nv = 26, 40; U = np.linspace(0, 1, nu); V = np.linspace(0, 1, nv); vo = [fn(a, b, .16*(1-(2*a-1)**4)) for b in V for a in U]; vi = [fn(a, b, -.16*(1-(2*a-1)**4)) for b in V for a in U]; n = nu*nv; F = []
    for j in range(nv-1):
        for i in range(nu-1): q = j*nu+i; F += [(q, q+1, q+nu+1), (q, q+nu+1, q+nu), (n+q, n+q+nu+1, n+q+1), (n+q, n+q+nu, n+q+nu+1)]
    F = np.array(F); F = F if s < 0 else F[:, ::-1]; return np.array(vo+vi), F
def hund(fell=1., seed=1):
    """returns namespace: w (root empty at the front teeth, metres), kiefer (rotate y: positive opens), augen, lider, ohren, zunge"""
    from types import SimpleNamespace as NS
    c = {k: np.array(rgb(v)) for k, v in FELL.items()}; mixf = lambda a, b, t: a*(1-t[:, None])+b*t[:, None]
    def farbe(P):
        x, y, z = P[:, 0], np.abs(P[:, 1]), P[:, 2]; wob = .5*np.sin(x*1.7+z)+.4*np.sin(z*2.3+y*2); t = glatt(4.8, 7.4, x+.28*np.maximum(z-2, 0)*(y-.2)+wob*.6); t = t*glatt(.55, 1.25, y+.14*wob+(x < 6)*.0-.05*np.maximum(0, x-9)+np.maximum(0, x-13)); r = mixf(c['creme'], c['hell'], t); r = mixf(r, c['braun'], .45*glatt(10, 17, x)*glatt(5, 10, z)); au = np.linalg.norm(np.c_[x, y, z]-AUGE, axis=1); r = mixf(r, c['braun'], .55*glatt(2.7, 1.7, au)); return mixf(r, c['creme'], glatt(1., -2.5, z)*.8*glatt(3, 9, x))
    w = leer(name='hund'); T = []
    v, f = _huelle(_kopf, (-2.5, -9, -9), (22, 9, 12.5), .13, 'kopf6'); k = _haut(v, f, farbe, 'kopf'); T.append(k)
    au2 = lambda P: np.linalg.norm(np.c_[P[:, 0], np.abs(P[:, 1]), P[:, 2]]-AUGE, axis=1)
    def weg(P, N): y = np.abs(P[:, 1]); return ((N[:, 2] < -.55) & (y < 2.3) & (P[:, 0] < 8.5) & (P[:, 2] < 1.2)) | (au2(P) < AR+.12) | ((np.linalg.norm((P-(-.35, 0, 2.5))/(1.35, 1.75, 1.25), axis=1) < 1)) | (P[:, 0] > 21.5)
    lae = lambda P: .30+.55*glatt(5, 11, P[:, 0])+.35*glatt(13, 20, P[:, 0])-.12*glatt(3.2, 1.8, au2(P)); fl = lambda P: np.c_[np.ones(len(P)), np.sign(P[:, 1])*.25, -.35*glatt(3, 0, P[:, 2])-.15]
    T.append(_fell(v, f, int(78000*fell), 'fell_kopf', lae, farbe, fl, weg, seed))
    v, f = _huelle(_kiefer, (-1, -3.5, -4), (11.5, 3.5, 1), .10, 'kiefer4'); kf = lambda P: np.tile(c['creme'], (len(P), 1))*.97; ko = _haut(v, f, kf, 'kiefer'); kh = _fell(v, f, int(15000*fell), 'fell_kiefer', lambda P: np.full(len(P), .42), kf, lambda P: np.c_[np.ones(len(P)), 0*P[:, 0], -.3+0*P[:, 0]], lambda P, N: (N[:, 2] > .5), seed+1)
    v, f = _huelle(_nase, (-2.2, -2.4, .9), (1.6, 2.4, 4.2), .055, 'nase4'); T.append(_mesh('nase', v, f, mat('nase', '#17120f', .30, lack=.55, relief=.55, korn=7.)))
    rosa = mat('zunge', '#ee7f86', .28, sss=.25, sss_r=.4, lack=.5, relief=.3, korn=5.); zahn = mat('zahn', '#fdf8ea', .22, lack=.4); lip = mat('lefze', '#3a2420', .35, lack=.4); gaumen = mat('gaumen', '#8d3a42', .35, lack=.4)
    T.append(kugel(1, (4.6, 0, -.05), gaumen, (4.1, 1.75, .5)))
    def z_(x, y, z, r, h, lean=0.): o = dreh([(0, 0), (r*.96, 0), (r, h*.30), (r*.72, h*.72), (r*.30, h*.95), (0, h)], zahn, 20, 'zahn'); o.location = (x, y, z); o.scale = (.72, 1, 1); o.rotation_euler = (0, lean, 0); return o
    for y in (-.70, -.42, -.14, .14, .42, .70): T.append((lambda o: (setattr(o, 'rotation_euler', (math.pi, 0, 0)), o)[1])(z_(.35+.35*y*y, y, .42, .16, .72)))
    for s in (-1, 1): T.append((lambda o: (setattr(o, 'rotation_euler', (math.pi, .1, 0)), o)[1])(z_(1.05, s*1.12, .45, .24, 1.35)))
    g_ = random.Random(3); wh = mat('schnurr', '#fffaf0', .4); pk = mat('punkt', '#6a4a38', .6)
    for s in (-1, 1):
        for i in range(9):
            x = 1.2+.75*(i % 3)+g_.uniform(-.1, .1); z = .75+.55*(i//3); y0 = None
            import mathutils.bvhtree as _b
            hit = k.ray_cast(Vector((x, s*9, z)), Vector((0, -s, 0)))
            if hit[0]:
                q = hit[1]; n_ = hit[2]; T.append(kugel(.055, q+n_*.10, pk, sub=2)); L_ = g_.uniform(1.8, 3.); T.append(schlauch([q, q+n_*L_*.5+Vector((.4, 0, .05)), q+n_*L_*.8+Vector((1.5, 0, -.35))], .016, wh, [1, .7, .2], n=4))
    KI = [ko, kh]+[z_(.62+.35*y*y, y, -.62, .13, .55) for y in (-.6, -.36, -.12, .12, .36, .6)]+[z_(1.0, s*.86, -.62, .20, .95) for s in (-1, 1)]; KI.append(kugel(1, (4.8, 0, -.45), gaumen, (3.9, 1.35, .28)))
    def zu(u, v): a = (u-.5)*2; b = (1.12-.12*v)*math.sqrt(max(0, 1-max(0, v-.72)**2/.0785)); return (6.8-6.6*v, a*b, -.18+.20*math.sin(v*3)-.22*(1-a*a)*.6*(1-v**4)-.0*v)
    z = flaeche(zu, 25, 50, rosa, 'zunge'); so = z.modifiers.new('d', 'SOLIDIFY'); so.thickness = .34; so.offset = -1; sb = z.modifiers.new('s', 'SUBSURF'); sb.levels = sb.render_levels = 1; KI.append(z)
    K = leer((9.5, 0, .4), 'kiefergelenk')
    for o in KI: kind(o, K)
    AU = []; LI = []
    im = mat('auge_weiss', '#e9dccb', .12, lack=1.); iris = mat('iris', '#7a3f14', .15, lack=1., relief=.3, korn=6., fleck=.5, fleck_farbe='#3e1c08'); pu = mat('pupille', '#050303', .04, lack=1.); lid = mat('lid', '#2a1712', .4, lack=.3); glanz = mat('glanz', '#ffffff', leucht=3.5)
    for s in (-1, 1):
        e = leer(AUGE*(1, s, 1), 'auge'); ro = (Vector((-.80, s*.56, .08))).to_track_quat('Z', 'Y').to_euler(); r = AR; prof = lambda a0, a1, q, n=14: [(q*math.sin(a), q*math.cos(a)) for a in np.linspace(a0, a1, n)]
        for a0, a1, q, m in ((.95, math.pi, r, im), (.60, .98, r*1.002, iris), (0, .62, r*1.006, pu)):
            P = prof(a1, a0, q); P = P if a0 else P[:-1]+[(0, q)]; o = dreh(P, m, 40, 'auge', zu=False); kind(o, e, False)
        e.rotation_euler = ro; AU.append(e); T.append(e)
        g = kugel(.17, AUGE*(1, s, 1)+np.array((-.93, s*.35, .80))*r*.985/1.2, glanz, sub=2); T.append(g)
        ring = schlauch([], 1) if False else None
        l = leer(AUGE*(1, s, 1), 'lid'); o = _mesh('lid', *_halbkugel(r*1.075), _fellmat(True)); a = o.data.attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile(np.r_[mixf(c['hell'][None], c['braun'][None], np.array([.5]))[0], 1], len(o.data.vertices)).astype('f4')); kind(o, l, False); l.rotation_euler = (0, 0, -s*.55); LI.append(l); T.append(l)
        # dark rim round the opening
        ax = Vector((-.75, s*.62, .02)).normalized(); q1 = ax.cross(Vector((0, 0, 1))).normalized(); q2 = q1.cross(ax); ce = Vector(AUGE*(1, s, 1)); ps = [ce+ax*(r*.66)+(q1*math.cos(a)*1.06+q2*math.sin(a)*1.0)*r*.80 for a in np.linspace(0, 2*math.pi, 20, endpoint=False)]; T.append(schlauch(ps, .15, lid, zyklisch=True))
    OH = []
    for s in (-1, 1):
        v, f = _ohr(s); of = lambda P: mixf(np.tile(c['braun'], (len(P), 1)), c['dunkel'], glatt(-1, -6, P[:, 2])); e = leer((13.2, s*3.9, 9.6), 'ohr'); o = _haut(v, f, of, 'ohr'); h = _fell(v, f, int(17000*fell), 'fell_ohr', lambda P: .75+.35*glatt(-3, -6, P[:, 2]), of, lambda P: np.c_[.15+0*P[:, 0], 0*P[:, 0], -np.ones(len(P))], lambda P, N: P[:, 2] > 90, seed+4, .02); kind(o, e, False); kind(h, e, False); OH.append(e); T.append(e)
    T.append(K); w.scale = (1, 1, 1); bpy.context.view_layer.update()
    for o in T: kind(o, w)
    w.scale = (.01,)*3; return NS(w=w, kiefer=K, augen=AU, lider=LI, ohren=OH, zunge=z)
def _halbkugel(r, n=20, m=36):       # quarter shell open towards -x/below: lid rotated round y closes over the eye
    v = []; f = []
    for i in range(n+1):
        a = math.pi*i/n*.98-.0
        for j in range(m+1): b = math.pi*j/m; v.append((-r*math.sin(b)*math.cos(a), r*math.cos(b), r*math.sin(b)*math.sin(a)))
    for i in range(n):
        for j in range(m): q = i*(m+1)+j; f.append((q, q+1, q+m+2, q+m+1))
    return v, f
def test_hund(t):
    studio(s=.16, mitte=(.08, 0, .04)); h = hund(); h.w.rotation_euler = (0, 0, math.radians(35))
    for l, y in zip(h.lider, (.9, 1.6)): l.rotation_euler.y = y
    kamera([(1, (.0, -.75, .10), (.09, 0, .035)), (t.N, (.0, -.75, .10), (.09, 0, .035))], 62)
def test_blatt(t):
    studio(s=.13, mitte=(0, 0, 0)); a = Blatt('klein'); b = Blatt('gross'); a.form(lambda x, y: (x-.075, -welle(x, y), y-.037)); b.form(lambda x, y: (x-.065, -welle(x, y), y-.037)); kamera([(1, (0, -.5, .02), (0, 0, 0)), (t.N, (-.01, -.22, .02), (-.01, 0, .01))], 55)
# ================================================================= tug of war (s1, s12): plane rotated round y, dog pulls from the upper right
MITTE = NH/2
def zug(x, y, f, zu=None):          # note hanging between fingers and teeth: pleats into the mouth on the right, waves that flatten under tension
    z = 1. if zu is None else zu; k = 1-.62*glatt(.092, .136, x); a = 1-k; h = 1-.06*glatt(.020, .0, x); v = y-MITTE
    X = x-.004*(1-z)*glatt(0, .14, x); Z = v*k*h+.0006*np.sin(x*150+y*40)*a; Y = -(.0052*a*np.sin(y/NH*2*np.pi*2.6+.5)+(.0052-.0036*z)*np.sin(x*48+.6+f*.16)*glatt(0, .02, x)*glatt(.14, .10, x)+.0012*np.sin(y*85+x*35+f*.1)*(1-.6*z))
    return X, Y, Z
def dreh2(X, Z, a, cx, cz): c, s = np.cos(a), np.sin(a); return cx+(X-cx)*c-(Z-cz)*s, cz+(X-cx)*s+(Z-cz)*c
# measured tip offsets (x along the fingers, y, z) so that thumb and fingers only touch the paper plane, nothing passes through it
FASS = dict(A={1: (0, -.0117, 0), 2: (.034, .0015, .004), 3: (.0367, -.0019, -.014), 4: (.0272, .006, -.030), 5: (.0085, .010, -.040)}, REISS={1: (0, -.0157, 0), 2: (.028, .0006, .004), 3: (.030, .0024, -.014), 4: (.0224, .006, -.030), 5: (.007, .010, -.040)},
            UNTEN={1: (0, -.0148, 0), 2: (.004, .0015, .034), 3: (-.014, .0026, .037), 4: (-.030, .0015, .027), 5: (-.040, .007, .009)}, LENA={1: (.002, -.0108, -.002), 2: (.004, .0017, .012), 3: (-.014, .0024, .012), 4: (-.032, .0016, -.004), 5: (-.046, .022, -.018)})
def fass(n, p, s=1, luft=None):       # luft: room behind the paper for its waves
    l = dict(A=.0032, REISS=.0075, UNTEN=.0065, LENA=.0020)[n] if luft is None else luft; return {k: (p[0]+s*v[0], p[1]+v[1]+(l if k > 1 else -dict(A=.0004, REISS=.0008, UNTEN=.0014, LENA=.0014)[n]), p[2]+v[2]) for k, v in FASS[n].items()}
def greif(p, dir=(1, 0, .12), palm=(0, -1, 0), side='L', wr=(-.108, .030, -.045), who='frau', sleeve='#d9d2c3', dy=.0075, sp=.034, curl=None, tips=None):
    """thumb in front (-y), index and middle finger behind the paper at world point p. returns parentless objects"""
    import props_hand as ph; p = Vector(p); vor = set(bpy.data.objects); c = {1: (p.x, p.y-dy-.0015, p.z), 2: (p.x+sp, p.y+dy+.001, p.z+.004), 3: (p.x+sp*1.08, p.y+dy+.002, p.z-.014), 4: (p.x+sp*.8, p.y+dy+.003, p.z-.030), 5: (p.x+sp*.25, p.y+dy+.005, p.z-.040)}; c = tips or c
    ph.hand(c, p+Vector(wr), dir, palm, side=side, who=who, sleeve=sleeve, curl=curl); return [o for o in bpy.data.objects if o not in vor and o.parent is None]
def szene_zug(t, f_riss, ziehen, hand2=None, fg_=None):
    """ziehen(f) = displacement of the dog along the pull (m), f_riss = first frame of the tear (None: already torn)"""
    R = leer(name='zug'); H = gruppe(greif((.010, 0, .010), wr=(-.108, .008, -.045), tips=fass('A', (.010, 0, .010))), (.010, 0, .010), 'hand'); d = hund(); d.w.rotation_euler = (math.radians(4), math.radians(8), math.radians(32)); d.w.location = (NB-.013, .004, -.004); kl, gr = Blatt('klein'), Blatt('gross'); T0 = f_riss if f_riss else -100
    s_ = lambda f: float(glatt(T0, T0+6, f)); ab = lambda f: max(0., f-(T0+4))
    def yt(f): return NH*(1.02-1.06*s_(f))                      # tip of the tear
    def auf(f, y): return glatt(0, .010, y-yt(f)) if f < T0+7 else np.ones_like(y)
    def fk(f, x, y):
        X, Y, Z = zug(x, y, f, .85 if f < T0 else .1); X = X+(ziehen(f)*glatt(.0, .13, x) if f < T0+4 else 0); u = ab(f); o = .16*s_(f)*(1 if f < T0+5 else 0)
        fl = 0 if f < T0+4 else (1-math.exp(-u/3.))                                   # springs back, then hangs a little
        w = .20*s_(f)+fl*(-.10+.55*math.exp(-u/7)*math.cos(u*.85)); X, Z = dreh2(X, Z, w*glatt(.004, .05, x)*.9+0*o, .012, 0); Y = Y-fl*(.35+.35*math.exp(-u/9)*math.sin(u*.9))*(np.maximum(0, x-.012)**2)*9; return X-.003*fl, Y, Z
    fest = lambda f: 1-.85*float(glatt(fg_-2, fg_+5, f)) if fg_ else 1.
    def fg(f, x, y):
        X, Y, Z = zug(x, y, f, .85 if f < T0 else .1); z = ziehen(f); u = ab(f); fl = 0 if f < T0+4 else (1-math.exp(-u/3.)); fern = glatt(.125, .05, x); X = X+z*(1 if f >= T0+4 else glatt(.0, .13, x)); w = -.22*s_(f)*(1-fl)+fl*(.16+.30*math.exp(-u/8)*math.cos(u*.8+.5)+.10*math.sin(f*.55)*fest(f)); X, Z = dreh2(X, Z, w*fern*1.0, NB-.012+z, 0); Y = Y-fl*(1.3+.8*math.sin(f*.45))*fest(f)*np.maximum(0, .125-x)**2*5; return X, Y, Z
    kl.lauf(fk, auf); gr.lauf(fg, auf)
    for f in range(1, t.N+1):
        z = ziehen(f); d.w.location = (NB-.013+z, .004, -.004+.0006*math.sin(f*1.9)); d.w.rotation_euler = (math.radians(4+(6*math.sin(f*.95) if f > T0+4 else 1.5*math.sin(f*.62))), math.radians(8-900*z*.6), math.radians(32+(7*math.sin(f*.95+.6)*(float(glatt(T0+4, T0+10, f)) if T0 > 0 else .45) if f > T0+4 else 0)))
        for w in ('location', 'rotation_euler'): d.w.keyframe_insert(w, frame=f)
        H.location = (.010-(.004*fl if (fl := (1-math.exp(-ab(f)/3)) if f > T0+4 else 0) else -.10*z), 0, .010); H.keyframe_insert('location', frame=f)
        for i, o in enumerate(d.ohren): s = (-1, 1)[i]; o.rotation_euler = (s*math.radians(-4+9*math.sin(f*.55-.9)*(1 if f > T0+4 else .35)), math.radians(-6+700*z), 0); o.keyframe_insert('rotation_euler', frame=f)
        d.kiefer.rotation_euler = (0, math.radians(2.5+1.2*math.sin(f*.9)), 0); d.kiefer.keyframe_insert('rotation_euler', frame=f)
    lidschlag(d, [22, t.N-14] if t.N > 70 else [6]); teile = [H, d.w, kl.ob, gr.ob]
    if hand2: teile += hand2(fg)
    for o in teile: kind(o, R)
    R.rotation_euler = (0, math.radians(-34), 0); return R, d, H
def lidschlag(d, fs, offen=1.62, halb=0.):
    for l in d.lider:
        P = [(1, offen-halb)]
        for f in fs: P += [(f-2, offen-halb), (f, .15), (f+3, offen-halb)]
        key(l, 'rotation_euler', [(a, b) for a, b in P if a >= 1], i=1)
def licht(s=.17, mitte=(.08, 0, .04), key_=1., fuell=.75, kante=1.1): return studio(s=s, mitte=mitte, key=key_, fuell=fuell, kante=kante)
def ruck(f, fs, a=.007): return sum(a*math.exp(-(f-q)/5.)*abs(math.sin((f-q)*.62)) for q in fs if f >= q)
C1 = ((.02, -.59, .063), (.080, 0, .038))
def s1(t):
    licht(); r = t.wort('zerreißt')+1
    def z(f): return ruck(f, (-2, 9), .013) if f < r else .004*min(1, (f-r)/6)+(.016*(1-math.exp(-(f-r-5)/3.)) if f > r+5 else 0)
    szene_zug(t, r, z); a, b = C1; kamera([(1, a, b), (r, (.03, -.55, .063), (.082, 0, .040)), (r+7, (.02, -.64, .063), (.082, 0, .038)), (t.N, (.03, -.59, .068), (.084, 0, .042))], 62)
def s12(t):
    licht(); g = t.wort('Stück'); h = t.wort('Hund')
    def z(f): return .010+.0015*math.sin(f*.5)+ruck(f, (g+8, h, h+9), .012)
    def h2(fg):       # right hand slides up over the lower edge, thumb in front, fingers behind, then stays on that spot of the paper
        X0, Y0 = .094, .016; q = lambda f: [float(v[0]) for v in np.broadcast_arrays(*fg(f, np.array([X0]), np.array([Y0])))]; p = (X0, 0, -.022); T = fass('UNTEN', p)
        o = gruppe(greif(p, dir=(.12, 0, 1), palm=(0, -1, 0), side='R', wr=(-.030, .010, -.108), tips=T), p, 'hand2')
        for f in range(1, t.N+1): u = 1-float(glatt(g-9, g+5, f)); c = q(f); o.location = (c[0]+.05*u, c[1]+.004*u, c[2]-.26*u); o.keyframe_insert('location', frame=f)
        return [o]
    szene_zug(t, None, z, h2, g); a, b = C1; kamera([(1, (.05, -.48, .08), (.094, 0, .052)), (g, (.03, -.56, .068), (.085, 0, .042)), (t.N, a, b)], 62)
# ================================================================= measuring table (s3 s4 s6): vertical plate, note plane y=0, grid centre at origin
GX = lambda x: x-NB/2; GZ = lambda y: y-NH/2
def lichtmat(name='zelle'):
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; N = T.nodes; L = T.links.new; o = next(q for q in N if q.type == 'OUTPUT_MATERIAL'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'farbe'; e = N.new('ShaderNodeEmission'); e.inputs[1].default_value = 1.15; tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); L(a.outputs['Color'], e.inputs[0]); L(a.outputs['Alpha'], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); kern._M[name] = m; return m
def zellen(fn, y=-.0022):          # 200 light tiles over the paper; fn(f) -> (200, 4) rgba, index = column + 20*row
    V = []; F = []; n = 12
    for r in range(10):
        for c in range(20):
            cx, cz = GX((c+.5)*.007), GZ((r+.5)*.0075); k = len(V)
            for i in range(n): a = 2*math.pi*(i+.5)/n; sx, sz = math.cos(a), math.sin(a); q = max(abs(sx), abs(sz))**.75; V.append((cx+.0031*max(-1, min(1, sx/q)), y, cz+.00335*max(-1, min(1, sz/q))))
            F.append([k+i for i in range(n)])
    o = _mesh('zellen', V, F, lichtmat(), False); a = o.data.attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); o.visible_shadow = False
    handler(lambda f: (a_ := o.data.attributes['farbe']).data.foreach_set('color', np.repeat(fn(f), n, 0).astype('f4').ravel()) or o.data.update()); return o
GRUEN = rgb('#19d14b'); ROT = rgb('#ff2418'); ORANGE = rgb('#ff8a1f')
def anzeige(fn):              # fn(f) -> (text, colour)
    fo = bpy.data.fonts.load(f'{ROOT}/assets/fonts/Montserrat-900.ttf'); c = bpy.data.curves.new('zahl', 'FONT'); c.font = fo; c.size = .058; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = .0006; o = bpy.data.objects.new('zahl', c); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (math.pi/2, 0, 0); o.location = (0, -.0052, .094); m = mat('zahlmat', '#ffffff', leucht=.95); c.materials.append(m); I = m.node_tree.nodes['Principled BSDF'].inputs
    def h(f): tx, fa = fn(f); c.body = tx; I['Emission Color'].default_value = (*fa, 1); I['Base Color'].default_value = (0, 0, 0, 1)
    handler(h); return o
def messtisch(falle=None):
    """plate with a recessed field of 20 x 10 tiles and a display. falle(f) = opening angle of the trap door under the left half"""
    weiss = mat('platte', '#eef4f8', .32, lack=.25); dun = mat('anzeige', '#0c1a26', .18, lack=.7); kach = mat('kachel', '#c3d3de', .45); fug = mat('fuge', '#ffffff', .5); B = .163; y0 = .0015
    z0, z1 = -.0525, .142; hx, hz = NB/2+.0015, NH/2+.0015; T = .014
    p = box((B, T, z1-z0), (0, y0+T/2-.0035, (z0+z1)/2), weiss, r=0); lo = box((2*hx, .05, 2*hz), (0, 0, 0), weiss, r=0); bohren(p, lo); fase(p, .0016, 3)
    box((.142, .004, .074), (0, -.0030, .094), dun, r=.0018)
    for i in range(2):
        g = leer(((-hx, 0)[i], y0+.0010, 0), 'klappe'); fl = box((hx-.0002, .0018, 2*hz-.0004), ((-hx, 0)[i]+hx/2, y0+.0012, 0), fug, r=.0002); ob = [fl]
        for c in range(10*i, 10*i+10):
            for r in range(10): ob.append(box((.00655, .0008, .00705), (GX((c+.5)*.007), y0+.0002, GZ((r+.5)*.0075)), kach, r=.0002))
        for q in ob: q.parent = g; q.location = q.location-g.location
        if i == 0 and falle: handler(lambda f, g=g: setattr(g, 'rotation_euler', (0, 0, falle(f))))
    if falle: sch = box((2*hx, .60, 2*hz), (0, y0+.308, 0), mat('schacht', '#1b4a6e', .8), r=0); sch.data.polygons; import bmesh; b = bmesh.new(); b.from_mesh(sch.data); bmesh.ops.delete(b, geom=[q for q in b.faces if q.calc_center_median().y < -.2], context='FACES'); b.to_mesh(sch.data); b.free()
    rahmen = [schlauch([(sx*hx, -.0021, sz*hz) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))], .0007, mat('rahmen', '#ffffff', .4, leucht=.5), zyklisch=True)]
    for q in rahmen[0].data.splines[0].bezier_points: q.handle_left_type = q.handle_right_type = 'VECTOR'
def linie(f0, dauer=6, puls=None):       # red centre line runs down
    q_ = lambda b, y: _mesh('linie', [(-b, y, -NH/2-.006), (b, y, -NH/2-.006), (b, y, NH/2+.006), (-b, y, NH/2+.006)], [(0, 1, 2, 3)], lichtmat('strich'), False); o = q_(.0008, -.0003); g = q_(.0026, -.0002)
    for ob, al in ((o, 1.), (g, .38)): a = ob.data.attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile((1., .012, .008, al), 4).astype('f4')); ob.location.y = -.0030; L = NH+.012
    for q in (o, g):
        if f0 > 1: key(q, 'scale', [(1, (1, 1, .001)), (f0, (1, 1, .001)), (f0+dauer, (1, 1, 1))], 'linear'); y = q.location.y; key(q, 'location', [(1, (0, y, L/2)), (f0, (0, y, L/2)), (f0+dauer, (0, y, 0))], 'linear')
        q.visible_shadow = False
    return o
def liegt(x, y, hub=0.): return GX(x), -(.0006+hub+.0007*(1+np.sin(x*70+y*30))*.6+.0010*glatt(.012, 0, np.minimum(y, NH-y))*0), GZ(y)
KT = ((0, -.66, .012), (0, 0, .004))
def belegt(c0, c1): c = np.tile(np.arange(20), 10); return (c >= c0) & (c <= c1)
SP = np.tile(np.arange(20), 10); ZE = np.repeat(np.arange(10), 20)
def messlicht(): studio(s=.17, mitte=(0, 0, .02), key=.62, fuell=.62, kante=.6)
def s3(t):          # piece lands, tiles count up to 60 %
    messlicht(); messtisch(); z = t.wort('zählt'); fl = t.wort('Fläche'); b = Blatt('gross'); la = z+3; n1 = fl+11; f0 = la+1
    def fo(f, x, y):
        X, Y, Z = liegt(x, y); q = min(1, max(0, (f-1)/(la-1))); h = 1-q**1.6; w = math.exp(-max(0, f-la)/2.)*(f >= la)*.003*abs(math.sin((f-la)*1.2)); cx = GX(.098); X, Z = dreh2(X, Z, -.55*h, cx, 0); Y = Y-.17*h-w-h*1.8*(X-cx)*np.sin(f*.35)*.25-h*6*(X-cx)**2*math.cos(f*.3); return X+.010*h, Y, Z+.035*h
    b.lauf(fo); reih = (19-SP)+ZE*.1
    def an(f): return np.clip(((f-f0)/(n1-f0)*12.6-reih+.0), 0, 1)*(SP >= 8)
    def fa(f): a = an(f); hell = np.clip(1-abs((f-f0)/(n1-f0)*12.6-reih-.8), 0, 1); r = np.zeros((200, 4)); r[:, :3] = np.array(GRUEN)*(1+1.2*hell[:, None]); r[:, 3] = a*(.55+.35*hell); return r
    zellen(fa); anzeige(lambda f: (f'{int(round(an(f).sum()/2))} %', GRUEN if f >= n1 else (1, 1, 1)))
    kamera([(1, (.05, -.57, .06), (0, 0, .022)), (t.N, (.0, -.55, .03), (0, 0, .020))], 62)
def s4(t):          # centre line; the strip beyond the middle flashes
    messlicht(); messtisch(); Blatt('gross').form(lambda x, y: liegt(x, y)); m = t.wort('mehr')-2; h = t.wort('Hälfte'); linie(max(2, m), 6)
    def fa(f):
        r = np.zeros((200, 4)); r[:, :3] = GRUEN; r[:, 3] = .50*(SP >= 8); st = (SP == 8) | (SP == 9); p = .5+.5*math.cos((f-h)*.75) if f >= h else 0
        if f >= h: r[SP >= 10, 3] = .22; r[st, :3] = np.array(GRUEN)*(1.+1.6*p)+np.array((.25, .35, .0))*p; r[st, 3] = .62+.36*p
        return r
    zellen(fa); anzeige(lambda f: ('60 %', GRUEN)); kamera([(1, (.0, -.55, .03), (0, 0, .020)), (m+6, (-.004, -.53, .03), (-.002, 0, .020)), (h+8, (-.010, -.36, .02), (-.012, 0, .014)), (t.N, (-.012, -.34, .02), (-.012, 0, .014))], 62)
def s6(t):          # small piece stops short of the line, gap red, trap door
    messlicht(); h = t.wort('Hälfte'); w = t.wort('weniger'); n = t.wort('nichts'); la = h; k0 = n+1
    messtisch(lambda f: 1.75*float(glatt(k0, k0+4, f))+.12*math.exp(-max(0, f-k0-4)/3)*math.sin((f-k0-4)*1.1)*(f > k0+4)); b = Blatt('klein')
    def fo(f, x, y):
        X, Y, Z = liegt(x, y); q = 1-(1-min(1, max(0, (f-1)/(la-1))))**2.2; st = .0022*math.exp(-max(0, f-la)/2.5)*math.sin((f-la)*1.4)*(f > la); X = X-.085*(1-q)+st; Y = Y-.012*(1-q)
        u = max(0, f-k0-1); X, Z = dreh2(X, Z, .035*u, GX(.03), 0); return X, Y+.0016*u*u+.35*min(u*.06, .8)*(X-GX(.03)), Z-.00012*u*u
    b.lauf(fo); linie(1)
    def fa(f):
        r = np.zeros((200, 4)); r[:, :3] = GRUEN; a = np.clip((f-la)/5*8-SP, 0, 1)*(SP < 8); r[:, 3] = .5*a; st = (SP == 8) | (SP == 9); p = .5+.5*math.cos((f-la-6)*.42)
        if f >= la+4: r[st, :3] = ROT; r[st, 3] = .35+.5*p
        if f >= n-1: r[SP < 8, :3] = (.45, .5, .55)
        if f >= n+1: r[:, 3] = 0
        return r
    zellen(fa); anzeige(lambda f: ((f'{int(min(40, max(0, (f-la)/5*40)))} %', ORANGE) if f < n else ('0 €', ROT)))
    c = kamera([(1, (-.03, -.57, .035), (0, 0, .022)), (w, (-.012, -.53, .03), (-.002, 0, .021)), (n, (-.01, -.52, .03), (-.002, 0, .021)), (n+5, (-.01, -.57, .03), (0, 0, .020)), (t.N, (-.01, -.53, .03), (0, 0, .020))], 62)
    for f in range(n, min(t.N, n+12)+1): c.delta_location = (0, 0, .004*math.exp(-(f-n)/3)*math.sin((f-n)*2.)); c.keyframe_insert('delta_location', frame=f)
# ================================================================= bank counter (s5 s8). wood top at z=0 world 1.13
ZT = 1.20
def scheibenmat():       # clear pane that keeps the studio gradient and the light: transparent + mirror at flat angles
    m = bpy.data.materials.new('scheibe'); m.use_nodes = True; T = m.node_tree; N = T.nodes; L = T.links.new; o = next(q for q in N if q.type == 'OUTPUT_MATERIAL'); tr = N.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = (.93, .985, 1, 1); g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .02; f = N.new('ShaderNodeFresnel'); f.inputs[0].default_value = 1.25; mx = N.new('ShaderNodeMixShader'); mx.inputs[0].default_value = 0; L(tr.outputs[0], mx.inputs[1]); L(g.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); return m
def schalter(breit=.9, klappe=None, kante_y=-.30):
    ho = M('holz', farbe='#d9a566', rau=.38, lack=.3, relief=.12, korn=14, fleck=.35, fleck_farbe='#c48d4f'); box((breit, .62, .035), (0, .02, ZT-.0175), ho, r=.007); box((breit, .02, .9), (0, -.25, ZT-.49), mat('front', '#f3f6f8', .5), r=.004)
    st = M('stahl'); gl = scheibenmat(); z0 = .036
    box((breit, .012, .62), (0, .06, ZT+z0+.31), gl, r=.002); box((breit, .020, .007), (0, .06, ZT+z0), st, r=.002)
    for x, b in ((-.17, .030), (-.115, .010), (.20, .022)):       # faint slanted sheen on the pane
        q = _mesh('schein', [(x-b, .053, ZT+.05), (x+b, .053, ZT+.05), (x+b+.22, .053, ZT+.65), (x-b+.22, .053, ZT+.65)], [(0, 1, 2, 3)], lichtmat('sheen'), False); a = q.data.attributes.new('farbe', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.tile((.9, .97, 1, .06), 4).astype('f4')); q.visible_shadow = False
    for x in (-.128, .128): box((.010, .026, z0+.004), (x, .06, ZT+z0/2), st, r=.002)
    for x in (-1, 1): box((breit/2-.13, .012, z0), (x*(breit/2+.13)/2, .06, ZT+z0/2), gl, r=.001)
    k = box((.244, .004, z0+.002), (0, 0, 0), M('stahl'), r=.001); kn = zyl(.005, .012, (0, -.007, -.004), st, 'y'); g = gruppe([k, kn], (0, 0, 0), 'klappe'); g.location = (0, .046, ZT+z0/2+.040)
    if not klappe: g.location.z = -5
    if klappe: key(g, 'location', [(1, (0, .046, ZT+z0/2+.040)), (klappe, (0, .046, ZT+z0/2+.040)), (klappe+3, (0, .046, ZT+z0/2+.001)), (klappe+4, (0, .046, ZT+z0/2+.004)), (klappe+6, (0, .046, ZT+z0/2+.001))], 'linear')
    return g
def handschuh_mat(obs):
    m = mat('handschuh', '#f7f7f4', .85, relief=.35, korn=700.)
    for o in obs:
        for q in [o]+list(o.children_recursive):
            if q.type == 'MESH' and 'aermel' not in q.name: q.data.materials.clear(); q.data.materials.append(m)
def handschuhe(sl='#262b38'):
    import props_hand as ph; G = []
    for s, side in ((-1, 'R'), (1, 'L')):
        vor = set(bpy.data.objects); x = s*.034; y = .092; z = ZT+.0085
        ph.hand({1: (x-s*.012, y+.036, z+.002), 2: (x-s*.006, y+.004, z), 3: (x+s*.013, y, z), 4: (x+s*.031, y+.006, z), 5: (x+s*.047, y+.022, z)}, (x+s*.052, y+.165, ZT+.036), (-s*.28, -1, -.10), (0, -.10, -1), side=side, who='mann', sleeve=sl); ob = [o for o in bpy.data.objects if o not in vor and o.parent is None]; handschuh_mat(ob); G.append(gruppe(ob, (0, 0, 0), 'handschuh'))
    return G
def ohne_spiegel(L):
    for o in L: o.visible_glossy = False
def viktor(t, y=.42):
    import motion as Mo; from actors import eyes; h = mensch('viktor', None, loc=(0, y), dreh=0); Mo.idle(h, 0, t.N, seed=3); return h, eyes(h), Mo
VY, HZ_ = .50, .040; DAUM = dict(thumb=(-7, 1, 4), thumb_in=-2); FLACH = __import__('_poses').FLAT          # clerk's place behind the counter
def s5(t):          # his own right hand: pulls the piece in, goes over to the new note that lies ready and slides it out under the glass. Both lie flat all the time
    import motion as Mo; from actors import eyes; ohne_spiegel(studio(s=.8, mitte=(0, .0, 1.35), key=.42, fuell=.7, kante=.7)); schalter(); v = t.wort('vollen'); b = t.wort('Bundesbank')
    h = mensch('viktor', None, loc=(0, VY), dreh=0); Mo.idle(h, 0, t.N, seed=3); e = eyes(h); K = Mo._measure(h)['arm']; s = bpy.context.scene
    hand = lambda x, y, z=HZ_: dict(space='table', at=(-x/K, (y-VY)/K, z), dir=(.10, -1, -.03), palm=(0, .02, -1), pole=(.9, .45, -.5), **FLACH | DAUM)
    with Mo.batch(h):
        def ort(f): u = float(glatt(2, 12, f)); w = float(glatt(12, 21, f)); q = float(glatt(21, v+1, f)); return -.02-.085*u+.143*w-.038*q, .150+.070*u-.070*q, HZ_-.0014*(u-q)+.028*math.sin(math.pi*w)
        for f in [0]+list(range(2, v+4, 2)): Mo.set_pose(h, 'steht_frei', f, blend=2, table=ZT, arm_R=hand(*ort(f+1 if f else 0)))       # many small steps: the path stays flat on the counter
        Mo.emotion(h, 'freundlich', 0); Mo.look(h, (0, .05, ZT), 0); Mo.emotion(h, 'strahlt', v-1); Mo.look(h, (0, -2, e[2]-.05), v+2)
    W = {}
    for f in range(1, t.N+1): s.frame_set(f); bpy.context.view_layer.update(); W[f] = np.array((h.rig.matrix_world @ h.rig.pose.bones['finger3-3.R'].tail)[:]); print('SPITZE', f, W[f].round(4), flush=True) if f % 6 == 1 else 0
    A = Blatt('gross'); N = Blatt('ganz', glanz=True); wo = lambda f, a, b_: W[int(np.clip(f, a, b_))]
    lage = lambda x, y, z: ZT+z+.0005*(1+np.sin(x*60+y*40+1))
    A.lauf(lambda f, x, y: (lambda q: (x-.098+q[0], y-.047+q[1], lage(x, y, .0008)))(wo(f, 1, 12)))
    N.lauf(lambda f, x, y: (lambda q: (x-NB/2+q[0], y-.047+q[1], lage(x, y, .0022)))(wo(f, 21, t.N)))
    gesichtslicht((e[0], e[1], e[2]), .7)
    kamera([(1, (.05, -1.12, ZT+.66), (0, .10, ZT+.165)), (b, (.03, -1.11, ZT+.65), (0, .10, ZT+.165)), (v, (.02, -1.09, ZT+.63), (0, .10, ZT+.165)), (t.N, (.0, -1.07, ZT+.62), (0, .10, ZT+.165))], 44)
def fetzen(kohle=False):       # small scrap of the note
    b = Blatt('gross', nx=26, ny=60); return b
def s8(t):
    ohne_spiegel(studio(s=.8, mitte=(0, .0, 1.35), key=.45, fuell=.7, kante=.7)); n = t.wort('nicht'); hu = t.wort('Hund'); ge = t.wort('gefressen'); da = t.wort('Das'); schalter(klappe=n+3); h, e, Mo = viktor(t, .36); Mo.emotion(h, 'misstrauisch', 0, 1.2); Mo.look(h, (.03, -.12, ZT+.05), 0); Mo.emotion(h, 'genervt', da, 1.4); Mo.look(h, (.0, -2, e[2]-.10), da)
    for i, a in enumerate((16, -16, 10, 0)): Mo.set_pose(h, 'steht', n-4+i*5, blend=5, head=(0, a, 0))
    gesichtslicht(e, .75); d = hund(); d.w.scale = (.0118,)*3; d.w.location = (-.050, -.170, ZT+.037); d.w.rotation_euler = (0, math.radians(3), math.radians(34))
    for f in range(1, t.N+1): d.w.location = (-.050+.0015*math.sin(f*.2), -.170, ZT+.036+.0015*math.sin(f*.25)); d.w.rotation_euler = (math.radians(5*math.sin(f*.09)+(7*float(glatt(da, da+6, f)))), math.radians(3+2*math.sin(f*.21)), math.radians(34+5*math.sin(f*.1))); d.w.keyframe_insert('location', frame=f); d.w.keyframe_insert('rotation_euler', frame=f)
    lidschlag(d, [da+3, n+4], 1.62, .10)
    # tongue comes out and licks over the nose
    z = d.zunge; L = [(ge+k*13) for k in range(2)]; me = z.data; P0 = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', P0); P0 = P0.reshape(-1, 3)
    def zu(f):
        a = max(float(glatt(q-4, q, f)*glatt(q+8, q+4, f)) for q in L); s = math.sin(max(0, (f-L[0]))*.5); P = P0.copy(); v = np.clip((6.8-P0[:, 0])/6.6, 0, 1); u = P0[:, 1]; q = np.clip((v-.45)/.55, 0, 1)*a; ang = q*2.5; r = 2.0; P[:, 0] = P0[:, 0]*(1-a*.0)-a*v*2.3-np.sin(ang)*r*.55*(q > 0); P[:, 2] = P0[:, 2]-.25*a+(1-np.cos(ang))*r*1.05; P[:, 0] += -u*.75*q-.35*q; P[:, 1] = u*(1-.45*q)-q*(1.75+.5*s); me.vertices.foreach_set('co', P.ravel()); me.update()
    handler(zu); key(d.kiefer, 'rotation_euler', [(1, 0)]+[(max(2, f), math.radians(w)) for q in L for f, w in ((q-4, 1), (q, 15), (q+4, 15), (q+8, 1))], i=1)
    b = Blatt('gross', nx=26, ny=60); b.form(lambda x, y: ((x-.056)*.25, -.0015-.8*((x-.056)*.25-.010)**2*8-.0012*np.sin(y*120), (y-MITTE)*.25)); b.ob.scale = (100,)*3; b.ob.parent = d.w; b.ob.location = (.55, -1.25, 3.75); b.ob.rotation_euler = (math.radians(-38), math.radians(28), math.radians(-60))
    kamera([(1, (.05, -1.06, ZT+.30), (.0, 0, ZT+.19)), (da, (.03, -1.04, ZT+.30), (.0, 0, ZT+.20)), (t.N, (.0, -.96, ZT+.31), (-.004, 0, ZT+.21))], 48)
def test_viktor(t): studio(s=.8, mitte=(0, .0, 1.35), key=.45, fuell=.7); h, e, Mo = viktor(t); gesichtslicht(e); print('AUGEN', e); kamera([(1, (0, -.9, 1.5), (0, 0, 1.5)), (t.N, (0, -.9, 1.5), (0, 0, 1.5))], 50)

# ================================================================= Lena (s2)
def s2(t):
    import motion as Mo; from actors import eyes; studio(s=1., mitte=(0, 0, 1.5), key=.5, fuell=.7); w = t.wort('wertlos'); h = mensch('lena', None); Mo.idle(h, 0, t.N, seed=5); e = eyes(h); g = leer(name='griff'); b = blanke_rueckseite(Blatt('klein'))
    def fo(f, x, y):       # local: origin = lower corner held by the fingers, upright; flops over on "wertlos"
        q = float(glatt(w-1, w+5, f)); wob = math.exp(-max(0, f-w-5)/5)*math.sin((f-w-5)*.9)*(f > w+5); a = (.12+.05*math.sin(f*.3)+2.35*q+.35*wob); L = np.maximum(0, y-.016); k = a/.050; Z = np.minimum(y, .016)+np.sin(np.minimum(L, .050)*k)/k+np.maximum(0, L-.05)*math.cos(a); Y = -(1-np.cos(np.minimum(L, .050)*k))/k-np.maximum(0, L-.05)*math.sin(a); return x-.046, Y-.0010*np.sin(x*110), Z-.012
    b.lauf(fo); b.ob.parent = g; g.location = (-.118, -.36, 1.412); q = Vector((-.134, -.36, 1.411))       # her hand: thumb in front, fingers behind the lower edge, forearm leaves the frame at the left
    gruppe(greif(q, dir=(.42, 0, .9), side='R', wr=(-.062, .010, -.098), sleeve='#c09468', tips=fass('LENA', q)), q, 'hand')
    with Mo.batch(h):
        Mo.emotion(h, 'misstrauisch', 0); Mo.look(h, (-.30, -.42, 1.50), 0); Mo.emotion(h, 'geschockt', w, 1.7, blend=4); Mo.look(h, (.05, -3, e[2]), w+4)
    gesichtslicht(e); d = hund(); d.w.scale = (.0125,)*3; d.w.location = (.018, -.36, 1.405); d.w.rotation_euler = (0, math.radians(6), math.radians(38)); gr = Blatt('gross', nx=40, ny=80); key_ = lambda f: 1.4+1.2*math.sin(f*.85)
    gr.lauf(lambda f, x, y: (lambda X, Y, Z: (X-NB+.012-.0, Y-.9*np.maximum(0, .125-x)**2*5, Z-3.2*np.maximum(0, .125-x)**2+.004*np.sin(f*.85)*glatt(.12, .06, x)))(*zug(x, y, f, .2))); gr.ob.parent = leer((.018, -.36, 1.405)); gr.ob.parent.rotation_euler = (0, 0, math.radians(10))
    for f in range(1, t.N+1): d.kiefer.rotation_euler = (0, math.radians(3+3*math.sin(f*.85)), 0); d.kiefer.keyframe_insert('rotation_euler', frame=f); d.w.rotation_euler = (math.radians(2*math.sin(f*.4)), math.radians(6+2*math.sin(f*.85)), math.radians(38+3*math.sin(f*.2))); d.w.keyframe_insert('rotation_euler', frame=f)
    lidschlag(d, [w-8]); print('AUGEN', e); kamera([(1, (-.02, -1.52, e[2]-.03), (-.040, -.12, e[2]-.075)), (t.N, (-.03, -1.36, e[2]-.03), (-.040, -.12, e[2]-.070))], 70)
# ================================================================= ash (s7)
def aschehaufen(c, r=.022, h=.010, n=60, seed=3):
    g = np.random.default_rng(seed); V = []; F = []; ph = g.random(9)*6.28
    for j in range(n):
        for i in range(n):
            x, y = (2*i/(n-1)-1), (2*j/(n-1)-1); q = math.hypot(x, y); th = math.atan2(y, x); R = 1-.16*math.sin(3*th+ph[0])-.09*math.sin(7*th+ph[1]); z = max(0, 1-(q/R)**1.5)*h*(1+.35*math.sin(x*9+ph[2])*math.sin(y*8+ph[3])+.22*math.sin(x*23+ph[4])*math.sin(y*21+ph[5])+.20*math.sin(x*57+ph[6])*math.sin(y*51+ph[7]))+.0009*g.random()*(q < R); V.append((c[0]+x*r*1.25, c[1]+y*r*1.25, c[2]-.0004+z))
    for j in range(n-1):
        for i in range(n-1): q = j*n+i; F.append((q, q+1, q+n+1, q+n))
    return _mesh('asche', V, F, mat('asche', '#a19d99', .95, relief=1., korn=900, fleck=.8, fleck_farbe='#4a4644'))
def flocken(c, r, n, seed=4, gr=(.0012, .0045)):      # curled flakes of burnt paper
    g = random.Random(seed); O = []; ma = [mat('flocke1', '#23201f', .8), mat('flocke2', '#6f6b68', .9), mat('flocke3', '#b4b0ab', .95)]
    for k in range(n):
        R = g.uniform(*gr); m = 7; V = []; F = []; cu = g.uniform(-.5, .5)
        V.append((0, 0, 0)); a0 = g.random()*6
        for i in range(m): a = a0+2*math.pi*i/m; q = R*g.uniform(.6, 1.1); V.append((q*math.cos(a), q*math.sin(a)*.8, cu*q*math.cos(a)**2+g.uniform(-.1, .1)*R))
        for i in range(m): F.append((0, 1+i, 1+(i+1) % m))
        o = _mesh('flocke', V, F, ma[k % 3], False); w = o.modifiers.new('d', 'SOLIDIFY'); w.thickness = .00012; q = r*math.sqrt(g.random()); a = g.random()*6.28; o.location = (c[0]+q*math.cos(a), c[1]+q*math.sin(a), c[2]+.0095*max(0, 1-(q/r))**1.2+.001); o.rotation_euler = (g.uniform(-.5, .5), g.uniform(-.5, .5), g.random()*6); O.append(o)
    return O
def pinzette():        # tip at origin, arms run along +z; returns (group, arms)
    m = M('stahl'); A = []
    for s in (-1, 1):
        V = []; F = []; n = 30
        for i in range(n):
            u = i/(n-1); z = .12*u; w = .0006+.0040*glatt(0, .55, u)*(1-.35*glatt(.8, 1, u)); y = s*(.0003+.0058*math.sin(math.pi*min(1, u*1.02))**.9); d = .0005
            V += [(-w, y-d, z), (w, y-d, z), (w, y+d, z), (-w, y+d, z)]
        for i in range(n-1):
            for k in range(4): a = i*4+k; b = i*4+(k+1) % 4; F.append((a, b, b+4, a+4))
        F += [(3, 2, 1, 0), tuple(4*(n-1)+k for k in range(4))]; o = _mesh('arm', V, F, m); e = o.modifiers.new('k', 'EDGE_SPLIT'); e.split_angle = .7; A.append(o)
    return gruppe(A, (0, 0, 0), 'pinzette'), A
def s7(t):
    studio(s=.13, mitte=(0, 0, .01), key=.85, fuell=.6); b = t.wort('beweist'); v = t.wort('vernichtet')
    dreh([(0, 0), (.058, 0), (.060, .003), (.066, .004), (.100, .016), (.1012, .0172), (.100, .0184), (.066, .0072), (.060, .0052), (0, .0050)], mat('teller', '#fbfcfd', .12, lack=.8), 160); z0 = .0053
    k = Blatt('klein', kohle=True); a = math.radians(-12); ca, sa = math.cos(a), math.sin(a); ort = lambda x, y, z: ((x-.052)*ca-(y-MITTE)*sa-.008, (x-.052)*sa+(y-MITTE)*ca+.010, z0+z); hoch = lambda x: .0011*glatt(.044, .058, x)*(1+0*x)
    k.form(lambda x, y: ort(x, y, .0006+.0004*np.sin(x*90+y*60)+.0035*glatt(.043, .058, x)*(.5+.5*np.sin(y*130))))
    sn = Blatt('gross', kohle=True, schnipsel=(.0165, .020, .050)); f1 = b+9; key_f = lambda f: float(glatt(max(1, b-12), f1, f))
    P1 = np.array(ort(.0655, .036, .0)); weg = lambda f: np.array((.040, -.030, .0))*(1-key_f(f))+np.array((0, 0, .022))*math.sin(math.pi*min(1, key_f(f)))*1.+np.array((0, 0, .001))
    def fs(f, x, y):
        q = key_f(f); d = weg(f); w = .8*(1-q); X, Y, Z = ort(x, y, .0008+.0025*glatt(.066, .056, x)*(.5+.5*np.sin(y*130))+.0018*glatt(.064, .074, x)); X, Y = dreh2(X, Y, w, P1[0], P1[1]); return X+d[0], Y+d[1], Z+d[2]
    sn.lauf(fs); p, arme = pinzette(); p.rotation_euler = (math.radians(20), math.radians(48), math.radians(-28))
    for f in range(1, t.N+1):
        d = weg(f); los = float(glatt(f1+8, f1+20, f)); q = P1+d+np.array((.004, -.002, .0010))+los*np.array((.03, -.02, .035)); p.location = q; p.keyframe_insert('location', frame=f); oeff = .0+.05*float(glatt(f1+4, f1+8, f))
        for s, o in zip((-1, 1), arme): o.rotation_euler = (-s*oeff, 0, 0); o.keyframe_insert('rotation_euler', frame=f)
    c = (.026, -.036, z0); h = aschehaufen(c, .019, .009, 110); key(h, 'scale', [(1, (1, 1, 1)), (v, (1, 1, 1)), (v+12, (1.0, 1.0, .55))]); h.location.z = 0; fl = flocken((c[0], c[1], z0), .025, 260, 4, (.0006, .0030)); g = random.Random(6)
    for o in fl:
        l = o.location.copy(); r = Vector((l.x-c[0], l.y-c[1], 0)); n = r.length+1e-5; z2 = z0+.0008+(l.z-z0)*.42; z_ = l+r/n*g.uniform(.002, .022); key(o, 'location', [(1, l), (v, l), (v+5+g.randint(0, 9), Vector((z_.x, z_.y, z2)))], 'raus')
    ra = bpy.data.materials.new('rauch'); ra.use_nodes = True; T = ra.node_tree; N = T.nodes; L = T.links.new; o_ = next(q for q in N if q.type == 'OUTPUT_MATERIAL'); tr = N.new('ShaderNodeBsdfTransparent'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (.62, .70, .78, 1); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .0; mr.inputs[2].default_value = .9; mr.inputs[3].default_value = .5; mr.inputs[4].default_value = 0; mx = N.new('ShaderNodeMixShader'); L(lw.outputs['Facing'], mr.inputs[0]); L(mr.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], o_.inputs[0])
    n, m = 60, 12; V0 = np.zeros((n*m, 3)); F = [(j*m+i, j*m+(i+1) % m, (j+1)*m+(i+1) % m, (j+1)*m+i) for j in range(n-1) for i in range(m)]; ro = _mesh('rauch', V0, F, ra); ro.visible_shadow = False
    def rauch(f):
        u = np.linspace(0, 1, n); hh = .02+.10*float(glatt(1, v+10, f)); z = u*hh; am = .0005+.011*u**1.3; x = c[0]+am*np.sin(u*9-f*.16); y = c[1]+.004+am*.7*np.cos(u*7-f*.13); r = (.0006+.0040*u)*np.clip((1-u)*6, 0, 1); an = np.linspace(0, 2*np.pi, m, endpoint=False); co = np.stack([x[:, None]+r[:, None]*np.cos(an), y[:, None]+r[:, None]*np.sin(an)*.6, z0+.008+z[:, None]+0*an[None]], -1); ro.data.vertices.foreach_set('co', co.reshape(-1).astype('f4')); ro.data.update()
    handler(rauch); kamera([(1, (.05, -.235, .215), (.006, -.004, .004)), (f1, (.030, -.195, .185), (.008, -.002, .004)), (t.N, (-.030, -.190, .170), (.012, -.008, .006))], 62, fstop=16)
# ================================================================= on purpose (s9)
def s9(t):
    licht(.15, (0, 0, 0)); z = t.wort('zerreißt'); l = t.wort('leer'); r0 = z+1; kl, gr = Blatt('klein', .070, 9), Blatt('gross', .070, 9); yt = lambda f: NH*(1.02-1.06*float(glatt(r0, r0+8, f))); auf = lambda f, y: glatt(0, .010, y-yt(f)) if f < r0+9 else np.ones_like(y)
    def seite(s):
        def fn(f, x, y):
            q = float(glatt(r0, r0+8, f)); u = max(0, f-r0-7); w = s*(.20*q)*(1 if u == 0 else math.exp(-u/6)); X = x-NB/2; Z = y-MITTE; Y = -((.0035+.002*math.sin(f*.45))*np.sin(x*50+f*.12)+.0012*np.sin(y*80+x*30)); Y = Y*(.10+.90*glatt(.022, .055, x if s < 0 else NB-x)); a = GX(.012 if s < 0 else NB-.012); X, Z = dreh2(X, Z, w*.8, a, 0); weg = .004*q+.018*(1-math.exp(-u/5)); inn = glatt(.02, .07, x) if s < 0 else glatt(NB-.02, .07, x); Y = Y-.006*(1-math.exp(-u/5))*inn*1.2; return X+s*weg, Y, Z
        return fn
    fk, fg = seite(-1), seite(1); kl.lauf(fk, auf); gr.lauf(fg, auf); H = []
    for s, sd in ((-1, 'L'), (1, 'R')): p = (s*(NB/2-.010), 0, .010); H.append(gruppe(greif(p, dir=(-s, 0, .12), side=sd, wr=(s*.116, .008, -.045), tips=fass('REISS', p, -s), who='mann', sleeve='#2f4b78'), p, 'hand'))
    for f in range(1, t.N+1):
        q = float(glatt(r0, r0+8, f)); u = max(0, f-r0-7); weg = .004*q+.018*(1-math.exp(-u/5))
        for s, h in zip((-1, 1), H): k = float(glatt(l-1, l+9, f)); h.location = (s*(NB/2-.010+weg+.13*k), 0, .010-.010*k); h.rotation_euler = (0, 0, 0); h.keyframe_insert('location', frame=f)
    # both halves fall apart into scraps
    for b in (kl, gr): b.ob.keyframe_insert('hide_render', frame=1); b.ob.hide_render = True; b.ob.keyframe_insert('hide_render', frame=l+1); b.ob.hide_render = False; b.ob.keyframe_insert('hide_render', frame=l)
    g = np.random.default_rng(4); nx, ny = 14, 8; V = []; F = []; UV = []; info = []
    for j in range(ny):
        for i in range(nx):
            cx, cy = (i+.5)*NB/nx, (j+.5)*NH/ny; n = 9; k = len(V); pts = []
            for q in range(n): a = 2*math.pi*q/n; sq = max(abs(math.cos(a)), abs(math.sin(a))); pts.append((math.cos(a)/sq*NB/nx/2*g.uniform(.70, 1.25), math.sin(a)/sq*NH/ny/2*g.uniform(.70, 1.25)))
            V += pts; F.append([k+q for q in range(n)]); info.append((cx, cy, k, n))
    o = _mesh('fetzen', [(a, b, 0) for a, b in V], F, papiermat(), False); uv = o.data.uv_layers.new(name='UVMap'); li = np.zeros(len(o.data.loops), 'i4'); o.data.loops.foreach_get('vertex_index', li); ce = np.concatenate([np.tile((c[0], c[1]), (c[3], 1)) for c in info]); lo = np.array(V); uv.data.foreach_set('uv', ((ce+lo)/(NB, NH))[li].ravel().astype('f4')); a_ = o.data.attributes.new('weiss', 'FLOAT', 'POINT'); a_.data.foreach_set('value', np.zeros(len(V), 'f4')); m = len(info); ax = g.normal(size=(m, 3)); ax /= np.linalg.norm(ax, axis=1)[:, None]; sp = g.uniform(.10, .32, m)*g.choice((-1, 1), m); vx = g.normal(0, .0021, m); vy = g.normal(-.0015, .0016, m); st = g.uniform(0, 7, m)**1.0; ph = g.random(m)*6; C = np.array([(c[0], c[1]) for c in info])
    def fall(f):
        o.hide_render = f <= l; u = np.maximum(0, f-l-st); P = np.zeros((len(V), 3)); fn = [fk if c[0] < .070 else fg for c in info]
        for i, c in enumerate(info):
            X, Y, Z = fn[i](f, np.array([c[0]]), np.array([c[1]])); w = sp[i]*u[i]; k = ax[i]; q = np.c_[lo[c[2]:c[2]+c[3]], np.zeros(c[3])][:, (0, 2, 1)]*(1, 1, 1); cs, sn = math.cos(w), math.sin(w); q = q*cs+np.cross(k, q)*sn+np.outer(q@k, k)*(1-cs); fz = .0013*u[i]**2 if u[i] < 4 else .0208+.0060*(u[i]-4); P[c[2]:c[2]+c[3]] = q+(X[0]+vx[i]*u[i]+.004*math.sin(u[i]*.35+ph[i])*min(1, u[i]/5), Y[0]+vy[i]*u[i], Z[0]-fz)
        o.data.vertices.foreach_set('co', P.ravel().astype('f4')); o.data.update()
    handler(fall); kamera([(1, (.03, -.50, .02), (0, 0, -.012)), (z, (.01, -.46, .02), (0, 0, -.012)), (r0+9, (0, -.54, .015), (0, 0, -.014)), (t.N, (-.01, -.52, .0), (0, 0, -.030))], 62)
# ================================================================= balance (s10)
def s10(t):
    studio(s=.30, mitte=(0, 0, .16), key=.9, fuell=1.5); me = M('messing', rau=.34, farbe='#f0bf55'); f1 = t.wort('einer'); mh = t.wort('Mehr')
    dreh([(0, 0), (.062, 0), (.064, .004), (.062, .010), (.050, .014), (.034, .020), (.016, .030), (.0085, .044), (.0072, .10), (.0095, .150), (.0125, .158), (.0095, .166), (.0068, .175), (.0060, .29), (.0095, .296), (.0120, .306), (.0085, .315), (0, .322)], me, 96)
    B = leer((0, 0, .300), 'balken'); n = 61; V = []; F = []
    for i in range(n):
        x = -.088+.176*i/(n-1); q = abs(x)/.088; h = .0105*(1-q)**.7+.0032; zc = .006*(1-q*q)-.004*math.sin(q*math.pi)*0; d = .0030
        V += [(x, -d, zc-h), (x, -d, zc+h), (x, d, zc+h), (x, d, zc-h)]
    for i in range(n-1):
        for k in range(4): a = i*4+k; b = i*4+(k+1) % 4; F.append((a, a+4, b+4, b))
    F += [(0, 1, 2, 3), (4*n-1, 4*n-2, 4*n-3, 4*n-4)]; bo = _mesh('balken', V, F, me); fase(bo, .0010, 3); kn = zyl(.012, .016, (0, 0, .004), me, 'y'); zg = dreh([(0, -.10), (.0016, -.09), (.0022, 0), (0, .004)], M('dunkelstahl'), 16); zg.location = (0, -.0095, 0)
    for q in (bo, kn, zg): kind(q, B, False)
    ende = [kugel(.0052, (sx*.088, 0, 0), me, sub=3) for sx in (-1, 1)]
    for q in ende: kind(q, B, False)
    S = []
    for sx in (-1, 1):
        E = leer((sx*.088, 0, .300), 'schale'); T = -.175; R = .070; sc = dreh([(0, T-.010), (.030, T-.0095), (.055, T-.005), (R, T+.004), (R+.0015, T+.0055), (R, T+.0065), (.054, T-.0025), (.030, T-.0070), (0, T-.0075)], me, 96); kind(sc, E, False)
        for a in (90, 210, 330): kind(schlauch([(0, 0, -.004), (.5*R*math.cos(math.radians(a)), .5*R*math.sin(math.radians(a)), T*.49), (R*.985*math.cos(math.radians(a)), R*.985*math.sin(math.radians(a)), T+.006)], .0009, me), E, False)
        S.append(E)
    def wink(f): u = max(0, f-f1); return math.radians(4.2*math.sin(f*.26)*glatt(4, 14, f)*(f < f1)+4.2*math.sin(f1*.26)*max(0, 1-(f-f1)/3)*(f >= f1)+(15*(1-math.exp(-u/3.2)*math.cos(u*.55))))
    def lage(f):
        a = wink(f); B.rotation_euler = (0, a, 0)
        for sx, E in zip((-1, 1), S): E.location = (sx*.088*math.cos(a), 0, .300-sx*.088*math.sin(a)); E.rotation_euler = (0, .10*math.exp(-max(0, f-f1)/8)*math.sin((f-f1)*.5)*(f > f1), 0)
    handler(lage)
    for teil, sx, x0, xm in (('klein', -1, 0, .028), ('gross', 1, .056, .098)):
        b = Blatt(teil); g = math.radians(-8 if sx < 0 else 6)
        def fo(f, x, y, sx=sx, xm=xm, g=g):
            q = 1-float(glatt(-4, 15+(3 if sx > 0 else 0), f)); a = wink(f); px, pz = sx*.088*math.cos(a), .300-sx*.088*math.sin(a)-.175; u = (x-xm); w = (y-MITTE); k = 1.18; r2 = (u*u+w*w); X = u*math.cos(g)-w*math.sin(g); Y = u*math.sin(g)+w*math.cos(g); Z = 2.4*r2*(1-q)-.0055+.0012*np.sin(x*60+y*50); t_ = math.radians(38); Yt = Y*math.cos(t_)-Z*math.sin(t_)*0; Zt = Z+(w+u*0)*.45; return px+X+-sx*.03*q, Y*.92-.07*q, pz+Zt+.012+.12*q+.02*q*np.sin(X*30+f*.4)
        b.lauf(fo)
    kamera([(1, (-.05, -1.02, .33), (0, 0, .172)), (f1, (.0, -.97, .31), (.0, 0, .172)), (t.N, (.04, -.95, .29), (.004, 0, .172))], 62)
# ================================================================= one note never becomes two (s11)
def geistmat():
    m = bpy.data.materials.new('geist'); m.use_nodes = True; T = m.node_tree; N = T.nodes; L = T.links.new; o = next(q for q in N if q.type == 'OUTPUT_MATERIAL'); tx = N.new('ShaderNodeTexImage'); tx.image = _tex(); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'deck'; tr = N.new('ShaderNodeBsdfTransparent'); e = N.new('ShaderNodeEmission'); mi = N.new('ShaderNodeMix'); mi.data_type = 'RGBA'; mi.inputs[0].default_value = .55; mi.inputs[7].default_value = (.85, .97, 1, 1); mx = N.new('ShaderNodeMixShader'); L(tx.outputs[0], mi.inputs[6]); L(mi.outputs[2], e.inputs[0]); L(a.outputs['Fac'], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(e.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); return m
def s11(t):
    licht(.17, (0, 0, 0), .85); w = t.wort('werden'); n = t.wort('nie'); z2 = t.wort('zwei'); gm = geistmat(); OZ, UZ = .056, -.040       # small piece above, big piece below
    for teil, cz, an in (('klein', OZ, 'gross'), ('gross', UZ, 'klein')):
        b = Blatt(teil); wo = lambda f, x, y, cz=cz: (x-NB/2, -.003*np.sin(x*45+f*.10+cz*50)-.001*np.sin(y*80+x*30), y-MITTE+cz+.0015*math.sin(f*.13+cz*40)); ge = Blatt(an); ge.ob.data.materials.clear(); ge.ob.data.materials.append(gm if an == 'gross' or True else None); d = ge.ob.data.attributes.new('deck', 'FLOAT', 'POINT'); ge.ob.visible_shadow = False; me = ge.ob.data; x_ = ge.x.copy(); y_ = ge.y.copy()
        b.lauf(wo)
        if teil == 'klein':
            def gf(f, wo=wo, ge=ge, me=me): fr = RISS+(NB-RISS+.01)*float(glatt(w-3, w+13, f)); ge.form(lambda x, y: wo(f, x, y)); puls = .06*math.sin(f*.8)*(f > w+13); me.attributes['deck'].data.foreach_set('value', ((x1 := ge.x) < fr)*np.clip(.42+puls+.5*np.exp(-((x1-fr)/.004)**2), 0, 1).astype('f4')); ge.ob.hide_render = f >= n; ge.ob.scale = (1,)*3
            handler(gf)
        else:
            voll = Blatt('ganz', glanz=True); 
            def gg(f, wo=wo, ge=ge, me=me, b=b): fr = RISS-(RISS+.01)*float(glatt(w-3, w+13, f)); ge.form(lambda x, y: wo(f, x, y)); x1 = ge.x; k = float(glatt(n, n+8, f)); me.attributes['deck'].data.foreach_set('value', ((x1 > fr)*np.clip(.42+.5*np.exp(-((x1-fr)/.004)**2)+.5*k, 0, 1)).astype('f4')); da = f >= n+8; voll.ob.hide_render = not da; b.ob.hide_render = da; ge.ob.hide_render = da; h = .010*math.exp(-max(0, f-n-8)/6)*math.sin(min(9, max(0, f-n-8))*.35); voll.form(lambda x, y: (lambda X, Y, Z: (X*(1+h*4), Y-h, (Z-UZ)*(1+h*4)+UZ))(*wo(f, x, y)))
            handler(gg)
    # bubble pop: drops fly from the outline of the vanished ghost
    g = np.random.default_rng(3); tm = mat('tropfen', '#c9f2ff', .05, leucht=.7, lack=1.); proto = kugel(1, (0, 0, 0), tm, sub=2); me = proto.data; bpy.data.objects.remove(proto)
    for k in range(130):
        a = g.random(); per = [(RISS+(NB-RISS)*g.random(), 0), (RISS+(NB-RISS)*g.random(), NH), (NB, NH*g.random()), (RISS+(NB-RISS)*g.random(), NH*g.random())][k % 4]; p = Vector((per[0]-NB/2, -.002, per[1]-MITTE+OZ)); r = p-Vector((GX(.098), 0, OZ)); o = bpy.data.objects.new('tropfen', me); bpy.context.scene.collection.objects.link(o); s = g.uniform(.0005, .0017); zi = p+r*g.uniform(.10, .5)+Vector((g.normal(0, .004), -g.uniform(0, .02), g.normal(0, .004)-.006)); key(o, 'location', [(1, p), (n-1, p), (n+g.integers(6, 12), zi)], 'raus'); key(o, 'scale', [(1, (0, 0, 0)), (n-1, (0, 0, 0)), (n, (s,)*3), (n+4, (s,)*3), (n+13, (0, 0, 0))], 'linear')
    kamera([(1, (.06, -.58, .06), (0, 0, .0)), (n, (.02, -.53, .03), (0, 0, .0)), (t.N, (.0, -.50, .01), (0, 0, -.004))], 62)
