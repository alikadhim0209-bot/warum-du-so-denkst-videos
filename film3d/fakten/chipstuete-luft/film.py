"""Chipstüte: warum so viel Luft? Models first (bag, crisps, gas, can, scale), shots below. Studio scenes: 1 unit = 1 dm; scenes with hands or people: metres."""
from kern import *
import kern, bpy, folie as F
from mathutils import Vector, Matrix, Euler
sin, cos, pi, exp = math.sin, math.cos, math.pi, math.exp
A_ = lambda *q: np.array(q, float)
FONT = ROOT+'/assets/fonts/Montserrat-900.ttf'
def st(f, a, b): x = min(1, max(0, (f-a)/max(1e-6, b-a))); return x*x*(3-2*x)
def raus(f, a, b): x = min(1, max(0, (f-a)/max(1e-6, b-a))); return 1-(1-x)**3
def rein(f, a, b): x = min(1, max(0, (f-a)/max(1e-6, b-a))); return x*x
def stoss(f, f0, h, ab=4, w=2.2): return 0 if f < f0 else h*exp(-(f-f0)/ab)*cos((f-f0)*w)
def zitter(f, s=1.): return A_(sin(f*.071+1)+.5*sin(f*.17), 0, sin(f*.059+2)+.5*sin(f*.143+1))*.004*s
def jedes(fn): bpy.app.handlers.frame_change_pre.append(lambda sc, dg=None: fn(sc.frame_current)); fn(1)
def fahrt(fn, lens=60, fstop=None, clip=(.05, 200)):
    """camera from a function f -> (position, target[, lens])"""
    d = bpy.data.cameras.new('cam'); c = bpy.data.objects.new('cam', d); bpy.context.scene.collection.objects.link(c); d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.lens = lens; d.clip_start, d.clip_end = clip
    if fstop: d.dof.use_dof = True; d.dof.aperture_fstop = fstop
    def h(f):
        q = fn(f); p, z = Vector(q[0]), Vector(q[1]); c.location = p; c.rotation_euler = (z-p).to_track_quat('-Z', 'Y').to_euler(); d.dof.focus_distance = (z-p).length
        if len(q) > 2: d.lens = q[2]
    bpy.context.scene.camera = c; jedes(h); return c
# ================================================================= foil
def _druck(feld=None):
    """printed front of the invented bag: yellow, sun rays, red wave, crisps drawn on it. No writing"""
    import cv2; p = F.C+f'/druck5{feld or ""}.png'
    if os.path.exists(p): return p
    k = 2; W_, H_ = 1000*k, 1500*k; y, x = np.mgrid[0:H_, 0:W_].astype('f4')/k; im = np.zeros((H_, W_, 3), 'f4'); c = lambda h: A_(*[int(h[i:i+2], 16) for i in (1, 3, 5)]).astype('f4')
    r = np.hypot(x-500, y-640); a = np.arctan2(y-640, x-500); im[:] = c('#ffd800'); ray = (np.sin(a*18) > 0)*np.clip((r-200)/500, 0, 1)*np.clip((1000-r)/300, 0, 1); im += (c('#ffee70')-im)*(ray*.75)[..., None]
    def welle(y0, amp, col, h): m = (y > y0+amp*np.sin(x/1000*2*np.pi*.9+.6)) & (y < y0+h+amp*.6*np.sin(x/1000*2*np.pi*.9+1.3)); im[cv2.GaussianBlur(m.astype('f4'), (0, 0), 1.) > .5] = c(col)
    welle(985, 60, '#ffffff', 190); welle(1005, 60, '#e2231a', 150)
    rng = np.random.default_rng(4)
    for cx, cy, rr, w in ((350, 640, 190, .3), (640, 590, 215, -.4), (520, 790, 200, .1)):
        q = [(cx+rr*(1+.05*np.sin(3*t+cx)+.03*np.sin(5*t))*np.cos(t)*1.0, cy+rr*.80*(1+.04*np.sin(4*t+cy))*np.sin(t)+rr*.25*np.cos(t)*w*2) for t in np.linspace(0, 2*np.pi, 120)]; P = (np.array(q)*k).astype('i4')
        cv2.fillPoly(im, [P+np.array([8*k, 14*k])], c('#e09a00').tolist(), cv2.LINE_AA); cv2.fillPoly(im, [P], c('#d98a1e').tolist(), cv2.LINE_AA); Q = ((np.array(q)-(cx, cy))*.93+(cx, cy))*k; cv2.fillPoly(im, [Q.astype('i4')], c('#ffdf7a').tolist(), cv2.LINE_AA)
        for _ in range(16): t, s = rng.uniform(0, 6.28), rng.uniform(0, .75); cv2.ellipse(im, (int((cx+rr*s*np.cos(t))*k), int((cy+rr*.7*s*np.sin(t))*k)), (int(rng.uniform(6, 15)*k), int(rng.uniform(4, 9)*k)), rng.uniform(0, 180), 0, 360, c('#f2b843').tolist(), -1, cv2.LINE_AA)
    if feld:
        from PIL import Image, ImageDraw, ImageFont; I = Image.fromarray(im.clip(0, 255).astype('u1')); d = ImageDraw.Draw(I); d.rounded_rectangle([250*k, 985*k, 750*k, 1205*k], 34*k, fill=(255, 255, 255), outline=(226, 35, 26), width=8*k); d.text((500*k, 1093*k), feld, font=ImageFont.truetype(FONT, 142*k), fill=(25, 25, 28), anchor='mm'); im = np.array(I).astype('f4')
    cv2.imwrite(p, im[..., ::-1].clip(0, 255).astype('u1')); return p
def _knitter():
    """height map of the fine creases (facets of a warped point pattern), as a picture because it renders much faster than nodes"""
    import cv2; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter; p = F.C+'/knitter.png'
    if os.path.exists(p): return p
    g = np.random.default_rng(2); w, h = 1000, 1500; y, x = np.mgrid[0:h, 0:w]/500.; n = [gaussian_filter(g.normal(0, 1, (h, w)), 60) for _ in range(2)]; n = [q/q.std()*.05 for q in n]; P = g.uniform((-.3, -.3), (2.3, 3.3), (90, 2)); d = cKDTree(P).query(np.stack([x+n[0], y+n[1]], -1).reshape(-1, 2))[0].reshape(h, w); d = gaussian_filter(d, 5); cv2.imwrite(p, (d/d.max()*65535).astype('u2')); return p
def folienmat(innen=False, druck=True, name=None, feld=None):
    """outside: glossy printed film; inside: aluminium. Fine creases, ribs of the crimped seams (from uv)"""
    n_ = name or f'folie{innen}{druck}{feld}'
    if n_ in kern._M: return kern._M[n_]
    m = mat(n_, '#ffd800' if not innen else '#dfe4ea', .27 if not innen else .24, 0. if not innen else 1., lack=.6 if not innen else 0.); nt = m.node_tree; N = nt.nodes; L = nt.links.new; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'uv'
    if druck and not innen: im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(_druck(feld)); L(uv.outputs[0], im.inputs[0]); L(im.outputs[0], p.inputs['Base Color'])
    kn = N.new('ShaderNodeTexImage'); kn.image = bpy.data.images.load(_knitter()); kn.image.colorspace_settings.name = 'Non-Color'; L(uv.outputs[0], kn.inputs[0])
    b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .30 if innen else .16; b.inputs['Distance'].default_value = .05; L(kn.outputs[0], b.inputs['Height'])
    sp = N.new('ShaderNodeSeparateXYZ'); L(uv.outputs[0], sp.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 2*pi*34; L(sp.outputs[0], mu.inputs[0]); si = N.new('ShaderNodeMath'); si.operation = 'SINE'; L(mu.outputs[0], si.inputs[0])
    ab = N.new('ShaderNodeMath'); ab.operation = 'PINGPONG'; ab.inputs[1].default_value = .5; L(sp.outputs[1], ab.inputs[0]); lt = N.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = F.SAUM/F.H; L(ab.outputs[0], lt.inputs[0]); m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L(si.outputs[0], m2.inputs[0]); L(lt.outputs[0], m2.inputs[1])
    b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .9; b2.inputs['Distance'].default_value = .012; L(m2.outputs[0], b2.inputs['Height']); L(b.outputs[0], b2.inputs['Normal']); L(b2.outputs[0], p.inputs['Normal']); L(b.outputs[0], p.inputs['Coat Normal']); return m
def folie(X, teil='ganz', dicke=.014, druck=True, zacken=(True, True), massstab=1., name='tuete', rand='#f7f3e4', feld=None):
    """bag from solver points X[nv, nu, 3]. teil: ganz | hinten | vorn (front/back sheet) | halb (cut lengthwise through the middle of both sheets, y > 0 for a lying bag / x > 0 for a standing one).
    Returns object; o['idx'] picks the columns, stelle(o, X) moves it to another state"""
    nv, nu = X.shape[:2]; h = nu//2; q = nu//4
    idx = dict(ganz=list(range(nu)), vorn=list(range(h+1)), hinten=list(range(h, nu))+[0], halb=list(range(q, 3*q+1)), halb2=list(range(3*q, nu))+list(range(q+1)))[teil]; n = len(idx); zu = teil == 'ganz'; me = bpy.data.meshes.new(name); g = np.arange(nv*n).reshape(nv, n)
    r = np.roll(g, -1, 1) if zu else g[:, 1:]; a = g if zu else g[:, :-1]; f = np.stack([a[:-1], r[:-1], r[1:], a[1:]], -1).reshape(-1, 4); me.from_pydata(np.zeros((nv*n, 3)).tolist(), [], f.tolist()); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); me.polygons.foreach_set('use_smooth', [True]*len(f))
    u = np.array(idx)/nu; U = np.where(u <= .5, 2*u, 2-2*u); uvl = me.uv_layers.new(name='uv'); vi = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', vi); uv = np.stack([U[vi % n], (vi//n)/(nv-1)], -1).astype('f4'); uvl.data.foreach_set('uv', uv.ravel())
    vorn = (np.array(idx)[(f[:, 0] % n)] < h) if druck else np.zeros(len(f), bool)
    for m in (folienmat(False, True, feld=feld), folienmat(True), mat('folienrand', rand, .35, lack=.3), folienmat(False, False), folienmat(True), mat('folienrand', rand, .35, lack=.3)): me.materials.append(m)
    me.polygons.foreach_set('material_index', np.where(vorn, 0, 3).astype('i4')); s = o.modifiers.new('dicke', 'SOLIDIFY'); s.thickness = .005 if zu else dicke; s.offset = -1; s.use_rim = True; s.use_even_offset = False; s.material_offset = 1; s.material_offset_rim = 2
    o['idx'] = idx; o['zacken'] = [int(z) for z in zacken]; o['teil'] = teil; o.scale = [massstab]*3; stelle(o, X); return o
def stelle(o, X):
    idx = np.array(o['idx']); Y = np.array(X[:, idx], 'f8'); z = np.abs((idx % 6)-3)/3*.055; t = np.array(['ganz', 'vorn', 'hinten']) == o['teil']
    if o['zacken'][1]: d = Y[-1]-Y[-2]; Y[-1] += d/(np.linalg.norm(d, axis=-1, keepdims=True)+1e-9)*z[:, None]
    if o['zacken'][0]: d = Y[0]-Y[1]; Y[0] += d/(np.linalg.norm(d, axis=-1, keepdims=True)+1e-9)*z[:, None]
    ms = o.modifiers.get('dicke'); off = 1 if o['teil'] == 'vorn' else 3
    o.data.vertices.foreach_set('co', Y.reshape(-1, 3).astype('f4').ravel()); o.data.update()
    return o
# states -----------------------------------------------------------
def steht(name='zu', V=2.1, offen=None, P=.02, chips=.006, hb=1.3):
    def fn():
        s = F.Tuete(); kw = dict(P=P, fuell=hb, fuellP=chips, K=.5, V0=V); z = {}
        for n, r in ((1500, 0), (1200, 1), (1400, 2)):
            if r: s.fein()
            if offen: z = dict(offen=True, ziel=F.oben_ellipse(s, *offen), zielk=.4); kw = dict(P=.0015, fuell=hb, fuellP=chips*1.6, seite=0)
            s.lauf(n, **kw, **z)
        s.lauf(150, **kw, **z, daempf=.9); print(name, s.vol(), s.dehnung()); return s.bild()
    return F.cache('steht_'+name, fn)['X']
def liegt_prall():
    def fn():
        s = F.Tuete(liegend=True)
        for n, r in ((1500, 0), (1200, 1), (1400, 2)):
            if r: s.fein()
            s.lauf(n, P=.02, K=.5, V0=2.75, seite=.76)
        s.lauf(150, P=.02, K=.5, V0=2.75, daempf=.9, seite=.76); print('liegt', s.vol(), s.dehnung()); return s.bild()[None]
    return F.cache('liegt_prall', fn)['X']
def pack(name):
    p = F.C+f'/pack_{name}.npz'
    if not os.path.exists(p): subprocess.check_call([sys.executable, F.HIER+'/packen.py', name])
    T = np.load(p)['T']; return T[:, T[-1, :, 3] > .3] if T.ndim == 3 else T[(T[:, 3] > 0) & (T[:, 3] < 9)]
# ================================================================= crisps
def _chipnetz(seed, nr=26, nw=96, r=.225):
    """one crisp: irregular outline, saddle, blisters, curled rim. dm"""
    g = np.random.default_rng(seed); ph = g.uniform(0, 6.28, 14); t = np.linspace(0, 2*pi, nw, endpoint=False); rand = 1+.045*np.sin(2*t+ph[0])+.03*np.sin(3*t+ph[1])+.016*np.sin(5*t+ph[2])+.012*np.sin(9*t+ph[3])+.007*np.sin(17*t+ph[4]); V = []; R = np.linspace(0, 1, nr)**.8
    bl = [(q*cos(w), q*sin(w), g.uniform(.05, .17), g.uniform(.5, 1)*g.choice([1, 1, -.8])) for q, w in zip(g.uniform(0, 1, 46)**.6*.92, g.uniform(0, 6.28, 46))]; s1, s2, s3 = g.uniform(.12, .26), g.uniform(-.20, -.04), g.uniform(-.05, .05); rich = g.uniform(0, 3.14)
    x = (R[:, None]*rand*np.cos(t)); y = (R[:, None]*rand*np.sin(t)); X = x*cos(rich)+y*sin(rich); Y = -x*sin(rich)+y*cos(rich); z = s1*X**2+s2*Y**2+s3*X*(X*X-3*Y*Y)+.04*np.sin(4.1*X+ph[5])*np.sin(3.7*Y+ph[6])+.018*np.sin(9*X+ph[7])*np.sin(8*Y+ph[8])+.006*np.sin(21*X+ph[10])*np.sin(19*Y+ph[11])
    z += np.clip(R[:, None]-.72, 0, 1)**1.5*(np.sin(3*t+ph[9])*.55+np.sin(7*t+ph[12])*.25); bf = np.zeros_like(x)
    for bx, by, br, bh in bl: d = np.hypot(x-bx, (y-by)*1.15)/br; z += bh*br*.36*np.clip(1-d*d, 0, 1)**1.3; bf = np.maximum(bf, np.exp(-((d-.95)/.28)**2)*abs(bh))
    z -= z.mean(); dk = .017/r*(1-.55*R[:, None]**6)*np.ones_like(x)/2; oben = np.stack([x, y, z+dk], -1)*r; unten = np.stack([x, y, z-dk], -1)*r; return oben, unten, R, bf
def chipnetz(seed, r=.225, name=None, m=None, nr=26, nw=96):
    o, u, R, bf = _chipnetz(seed, nr, nw, r); n = nr*nw; V = np.concatenate([o.reshape(-1, 3), u.reshape(-1, 3)]); g = np.arange(n).reshape(nr, nw); q = np.roll(g, -1, 1); f = np.stack([g[:-1], g[1:], q[1:], q[:-1]], -1).reshape(-1, 4); f = np.concatenate([f, f[:, ::-1]+n, np.stack([g[-1], g[-1]+n, q[-1]+n, q[-1]], -1)])
    me = bpy.data.meshes.new(name or f'chip{seed}'); me.from_pydata(V.tolist(), [], f.tolist()); me.polygons.foreach_set('use_smooth', [True]*len(f)); at = me.attributes.new('rad', 'FLOAT', 'POINT'); at.data.foreach_set('value', np.tile(np.repeat(R, nw), 2).astype('f4')); ab = me.attributes.new('blase', 'FLOAT', 'POINT'); ab.data.foreach_set('value', np.tile(bf.ravel(), 2).astype('f4')); me.materials.append(m or chipmat()); me.update(); return me
def chipmat(name='chip', alt=False, glanz=.45):
    if name in kern._M: return kern._M[name]
    m = mat(name, '#f7b733', .38, sss=0., lack=glanz); nt = m.node_tree; N = nt.nodes; L = nt.links.new; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); oi = N.new('ShaderNodeObjectInfo'); at = N.new('ShaderNodeAttribute'); at.attribute_name = 'rad'
    def noise(sc, det=1.5): n = N.new('ShaderNodeTexNoise'); n.noise_dimensions = '4D'; n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; L(tc.outputs['Object'], n.inputs['Vector']); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 30; L(oi.outputs['Random'], mu.inputs[0]); L(mu.outputs[0], n.inputs['W']); return n
    def math_(op, a, b): q = N.new('ShaderNodeMath'); q.operation = op; [L(v, q.inputs[i]) if hasattr(v, 'links') else setattr(q.inputs[i], 'default_value', v) for i, v in enumerate((a, b))]; return q.outputs[0]
    n1 = noise(9); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .30; e[0].color = (*rgb('#ffe898'), 1); e[1].position = .72; e[1].color = (*rgb('#f2b03c'), 1); q = e.new(.5); q.color = (*rgb('#ffd662'), 1); L(n1.outputs[0], r.inputs[0])
    bl = N.new('ShaderNodeAttribute'); bl.attribute_name = 'blase'; kante = math_('MAXIMUM', math_('MULTIPLY', math_('POWER', at.outputs['Fac'], 9.), math_('MULTIPLY', noise(14).outputs[0], 1.3)), math_('MULTIPLY', bl.outputs['Fac'], .42)); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L(kante, mx.inputs[0]); L(r.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*rgb('#b5601a'), 1); hs = N.new('ShaderNodeHueSaturation'); L(mx.outputs[2], hs.inputs['Color']); L(math_('ADD', math_('MULTIPLY', oi.outputs['Random'], .25), .88), hs.inputs['Value']); hs.inputs['Saturation'].default_value = 1.05; farbe = hs.outputs[0]
    if alt:
        v = N.new('ShaderNodeValue'); v.name = 'alt'; v.outputs[0].default_value = 0.; w = math_('ADD', math_('MULTIPLY', math_('SUBTRACT', 1., at.outputs['Fac']), 1.), math_('MULTIPLY', noise(7).outputs[0], .7)); k = N.new('ShaderNodeMapRange'); k.interpolation_type = 'SMOOTHSTEP'; L(math_('SUBTRACT', math_('MULTIPLY', v.outputs[0], 2.0), w), k.inputs[0]); k.inputs[1].default_value = -.25; k.inputs[2].default_value = .12
        d = N.new('ShaderNodeValToRGB'); d.color_ramp.elements[0].color = (*rgb('#a08a5c'), 1); d.color_ramp.elements[0].position = .35; d.color_ramp.elements[1].color = (*rgb('#74603f'), 1); d.color_ramp.elements[1].position = .65; L(noise(12).outputs[0], d.inputs[0]); m3 = N.new('ShaderNodeMix'); m3.data_type = 'RGBA'; L(k.outputs[0], m3.inputs[0]); L(farbe, m3.inputs[6]); L(d.outputs[0], m3.inputs[7]); farbe = m3.outputs[2]
        g_ = N.new('ShaderNodeValue'); g_.name = 'glanz'; g_.outputs[0].default_value = 1.; L(math_('MULTIPLY', g_.outputs[0], glanz), p.inputs['Coat Weight']); L(math_('SUBTRACT', .85, math_('MULTIPLY', g_.outputs[0], .5)), p.inputs['Roughness'])
    L(farbe, p.inputs['Base Color']); b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .02; n3 = noise(34, 3); L(n3.outputs[0], b.inputs['Height']); L(b.outputs[0], p.inputs['Normal'])
    L(farbe, p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .06; return m
SORTEN = 6
def chips(T, s=1., m=None, eltern=None, name='c'):
    """instances from T = [n, 8] rows (variant, x, y, z, qw, qx, qy, qz)"""
    N = [chipnetz(11+i, m=m, nr=22, nw=72) for i in range(SORTEN)]; O = []
    for i, r in enumerate(T):
        o = bpy.data.objects.new(f'{name}{i}', N[int(r[0]) % SORTEN]); bpy.context.scene.collection.objects.link(o); o.rotation_mode = 'QUATERNION'; o.location = [q*s for q in r[1:4]]; o.rotation_quaternion = r[4:8]; o.scale = [s]*3; O.append(o)
        if eltern: o.parent = eltern
    return O

# ================================================================= foil in motion (baked by the solver, one state per picture)
def aufreissen(n=16, b=.80, d=.42, name='auf', P=.004):
    """closed bag -> torn open along the top seam: X[n]"""
    def fn():
        s = F.Tuete(); s.netz(F.NU, F.NV); s.X = steht('zu').astype('f8').reshape(-1, 3).copy(); s.V = np.zeros_like(s.X); X = [s.bild()]; z0 = s.X.reshape(s.nv, s.nu, 3)[-1, :, 2].mean()
        for i in range(1, n):
            q = i/(n-1); q = 1-(1-q)**2.2; s.lauf(130 if i < n-1 else 700, P=.02*(1-q)+P*q, fuell=1.3, fuellP=.006, K=0, offen=True, ziel=F.oben_ellipse(s, 1-(1-b)*q, .01+d*q, z0-.10*q), zielk=.25, seite=.86); X.append(s.bild())
        return np.array(X)
    return F.cache(name, fn)['X']
def schliessen(n=14):
    """open top -> clamped shut and taut: X[n]"""
    def fn():
        A = aufreissen(); s = F.Tuete(); s.netz(F.NU, F.NV); s.X = A[-1].astype('f8').reshape(-1, 3).copy(); s.V = np.zeros_like(s.X); X = [s.bild()]; z = s.X.reshape(s.nv, s.nu, 3)[-1, :, 2].mean()
        for i in range(1, n):
            q = min(1, i/6)
            if q < 1: s.lauf(130, P=.004, fuell=1.3, fuellP=.006, offen=True, ziel=F.oben_ellipse(s, .80+.2*q, .43*(1-q)+.008, z+.08*q), zielk=.3)
            else: s.lauf(130, P=.02, fuell=1.3, fuellP=.006, K=.5, V0=2.1)
            X.append(s.bild())
        return np.array(X)
    return F.cache('zuklemmen', fn)['X']
def liegt_flach():
    def fn():
        s = F.Tuete(liegend=True, seed=5)
        for n, r in ((1500, 0), (1200, 1), (1500, 2)):
            if r: s.fein()
            s.lauf(n, P=.0012 if r < 2 else .0003, huegel=(0, 0, 1.22, .84, .36), seite=.95)
        s.lauf(200, P=.0002, huegel=(0, 0, 1.22, .84, .36), daempf=.9, seite=.95); print('flach', s.vol(), s.dehnung()); return s.bild()[None]
    return F.cache('liegt_flach', fn)['X']
def treffer(name, start, Z, r, x=0., y=0., K=.0, P=.02, V0=2., huegel=lambda f: (0, 0, 1, 1, 0), n=90, seite=.86, ab=1):
    """bag reacts to a disc (radius r) whose underside is at Z(f), f = 1.. len: X[f]"""
    def fn():
        s = F.Tuete(liegend=True); s.netz(F.NU, F.NV); s.X = start.astype('f8').reshape(-1, 3).copy(); s.V = np.zeros_like(s.X); X = []
        for f, z in enumerate(Z, 1):
            if f >= ab: s.lauf(n, P=P, K=K, V0=V0, dose=(x, y, z, r), huegel=huegel(f), seite=seite, daempf=.97)
            X.append(s.bild())
        return np.array(X)
    return F.cache(name, fn)['X']
# ================================================================= particles
class Teile:
    """n copies of a small shape in one mesh; setz(P, s, R) places them (s = size per copy, R = rotation matrices or None)"""
    def __init__(o, n, form='gas', r=.03, m='luft', seed=1):
        g = o.g = np.random.default_rng(seed); o.n = n; import bmesh
        if form in ('gas', 'kugel'):
            b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=1.); v = np.array([q.co for q in b.verts]); f = [[w.index for w in q.verts] for q in b.faces]; b.free()
            if form == 'gas': f = f+[[i+len(v) for i in q] for q in f]; v = np.concatenate([v+(.62, 0, 0), v-(.62, 0, 0)])
            o.V = np.repeat(v[None], n, 0)*r
        elif form == 'kruemel':
            v = np.array([(a, b_, c) for a in (-1, 1) for b_ in (-1, 1) for c in (-1, 1)], float); f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]; o.V = (v[None]*g.uniform(.4, 1.1, (n, 8, 3))*g.uniform(.5, 1.2, (n, 1, 3))*(1, 1, .55))*r
        k = o.V.shape[1]; F_ = np.array([list(q) for q in f]); me = bpy.data.meshes.new(form); me.from_pydata(np.zeros((n*k, 3)).tolist(), [], (F_[None]+np.arange(n)[:, None, None]*k).reshape(-1, F_.shape[1]).tolist()); me.polygons.foreach_set('use_smooth', [form != 'kruemel']*len(me.polygons))
        c = me.attributes.new('zufall', 'FLOAT', 'POINT'); c.data.foreach_set('value', np.repeat(g.random(n), k).astype('f4')); me.materials.append(M(m) if isinstance(m, str) else m); o.o = bpy.data.objects.new(form, me); bpy.context.scene.collection.objects.link(o.o); o.R = np.array([Euler(q).to_matrix() for q in g.uniform(0, 6.28, (n, 3))]); o.ax = g.uniform(-1, 1, (n, 3))
    def setz(o, P, s=1., R=None, dreh=0.):
        V = np.einsum('nij,nkj->nki', o.R if R is None else R, o.V)
        if dreh: w = o.ax*dreh; c, z = np.cos(w[:, 2])[:, None], np.sin(w[:, 2])[:, None]; V = np.stack([V[..., 0]*c-V[..., 1]*z, V[..., 0]*z+V[..., 1]*c, V[..., 2]], -1); c, z = np.cos(w[:, 0])[:, None], np.sin(w[:, 0])[:, None]; V = np.stack([V[..., 0], V[..., 1]*c-V[..., 2]*z, V[..., 1]*z+V[..., 2]*c], -1)
        V = V*np.broadcast_to(np.asarray(s, float), (o.n,))[:, None, None]+np.asarray(P, float)[:, None]; o.o.data.vertices.foreach_set('co', V.astype('f4').ravel()); o.o.data.update()
def kruemelmat():
    if 'kruemel' in kern._M: return kern._M['kruemel']
    m = mat('kruemel', '#f8c64a', .6); nt = m.node_tree; N = nt.nodes; p = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); a = N.new('ShaderNodeAttribute'); a.attribute_name = 'zufall'; r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*rgb('#ffe08a'), 1); r.color_ramp.elements[1].color = (*rgb('#e39a2a'), 1); nt.links.new(a.outputs['Fac'], r.inputs[0]); nt.links.new(r.outputs[0], p.inputs['Base Color']); return m
ROT = dict(farbe='#ff2418', rau=.25, lack=.6, leucht=.35)
def rot(): return mat('sauerstoff', **ROT)
def blau(): return mat('stickstoff', farbe='#35c9ff', rau=.25, lack=.6, leucht=.75)
def grau(): return mat('altluft', farbe='#8d99a3', rau=.4, lack=.3, leucht=.1)
class Schweben:
    """gas molecules that drift inside a region: p0 + slow noise"""
    def __init__(s, P, seed=1, amp=.05, tempo=1.): g = np.random.default_rng(seed); s.P = np.asarray(P, float); s.a = g.uniform(0, 6.28, (len(s.P), 3, 2)); s.w = g.uniform(.10, .22, (len(s.P), 3, 2))*tempo; s.amp = amp
    def __call__(s, f): return s.P+(np.sin(s.a+s.w*f)).sum(-1)*s.amp
def gasmat(name='gas', farbe='#49cdfb', alpha=.3):
    if name in kern._M: return kern._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; N.clear(); L = nt.links.new; out = N.new('ShaderNodeOutputMaterial'); mx = N.new('ShaderNodeMixShader'); tr = N.new('ShaderNodeBsdfTransparent'); em = N.new('ShaderNodeEmission'); em.name = 'glut'; em.inputs[0].default_value = (*rgb(farbe), 1); em.inputs[1].default_value = 1.; tc = N.new('ShaderNodeTexCoord'); no = N.new('ShaderNodeTexNoise'); no.name = 'nebel'; no.noise_dimensions = '4D'; no.inputs['Scale'].default_value = 1.6; no.inputs['Detail'].default_value = 3
    mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = .35; mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.name = 'stark'; mu.inputs[1].default_value = alpha; at = N.new('ShaderNodeAttribute'); at.attribute_name = 'saum'; m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'
    L(tc.outputs['Object'], no.inputs['Vector']); L(no.outputs[0], mr.inputs[0]); L(mr.outputs[0], mu.inputs[0]); L(mu.outputs[0], m2.inputs[0]); L(at.outputs['Fac'], m2.inputs[1]); L(m2.outputs[0], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs[0]); kern._M[name] = m; return m
def gasstark(m, alpha=None, f=None, farbe=None):
    N = m.node_tree.nodes
    if alpha is not None: N['stark'].inputs[1].default_value = alpha
    if f is not None: N['nebel'].inputs['W'].default_value = f*.03
    if farbe is not None: N['glut'].inputs[0].default_value = (*farbe, 1)
class Gas:
    """haze in the cut plane: several see-through sheets between two border lines. setz(unten, oben): arrays [n, 2] (horizontal, z) of the lower and upper border; ebene maps (h, z, depth) to 3D"""
    def __init__(s, n=60, tiefe=(.02, .17, .30), m=None, ebene=None, nz=14):
        s.n, s.nz, s.t = n, nz, tiefe; s.e = ebene or (lambda h, z, d: np.stack([h, np.full_like(h, d), z], -1)); s.m = m or gasmat(); s.O = []
        for d in tiefe:
            g = np.arange(n*nz).reshape(nz, n); f = np.stack([g[:-1, :-1], g[:-1, 1:], g[1:, 1:], g[1:, :-1]], -1).reshape(-1, 4); me = bpy.data.meshes.new('gas'); me.from_pydata(np.zeros((n*nz, 3)).tolist(), [], f.tolist()); a = me.attributes.new('saum', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.repeat(np.clip(np.linspace(0, 5, nz), 0, 1), n).astype('f4')); me.materials.append(s.m); o = bpy.data.objects.new('gas', me); bpy.context.scene.collection.objects.link(o); s.O.append(o); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False
    def setz(s, u, o):
        u, o = np.asarray(u, float), np.asarray(o, float); w = np.linspace(0, 1, s.nz)[:, None, None]; P = u[None]*(1-w)+o[None]*w
        for ob, d in zip(s.O, s.t):
            q = 1-d*.22; H = P[..., 0].copy(); m = H.mean(); H = m+(H-m)*q; ob.data.vertices.foreach_set('co', s.e(H, P[..., 1], d).reshape(-1, 3).astype('f4').ravel()); ob.data.update()
def gasform_vorn(X, z0=1.42, n=60, oben=None):
    """borders of the gas in the standing cut bag (cut plane = both side folds)"""
    h = X.shape[1]//2; l, r = X[:, 0], X[:, h]; z = (l[:, 2]+r[:, 2])/2; zt = oben or z[-10]; q = np.linspace(-1, 1, n)
    return z, l[:, 0], r[:, 0], zt
class GasVorn(Gas):
    def __init__(s, X, z0=1.40, zt=None, nz=40, **k):
        super().__init__(n=24, nz=nz, **k); z, l, r, zz = gasform_vorn(X); s.zt = zt or zz; Z = np.linspace(z0, s.zt, nz); w = np.linspace(.012, .988, s.n); xl = np.interp(Z, z, l); xr = np.interp(Z, z, r)
        for ob, d in zip(s.O, s.t):
            q = 1-d*.20; H = xl[:, None]*(1-w)+xr[:, None]*w; ob.data.vertices.foreach_set('co', np.stack([H*q, np.full_like(H, d), np.repeat(Z[:, None], s.n, 1)], -1).astype('f4').ravel()); ob.data.update()
def raumpunkte(X, n, z0, z1, seed=1, rand=.10, tief=.8):
    """random points inside the standing half bag (behind the cut plane)"""
    g = np.random.default_rng(seed); h = X.shape[1]//2; z = X[:, 0, 2]; P = []
    while len(P) < n:
        q = g.uniform(z0, z1); j = int(np.argmin(np.abs(z-q))); l, r = X[j, 0, 0]+rand, X[j, h, 0]-rand
        if r <= l: continue
        x = g.uniform(l, r); S = X[j, h:]; y = np.interp(-x, -S[:, 0], S[:, 1]); 
        if y > .06: P.append((x, g.uniform(.03, max(.04, y*tief)), q))
    return np.array(P)
# ================================================================= things
def text(s, gr, loc, m, tief=.004, rot_=(pi/2, 0, 0), align='CENTER'):
    c = bpy.data.curves.new('text', 'FONT'); c.body = s; c.font = bpy.data.fonts.load(FONT, check_existing=True); c.size = gr; c.extrude = tief; c.bevel_depth = tief*.3; c.align_x = align; c.align_y = 'CENTER'; o = bpy.data.objects.new('text', c); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot_; c.materials.append(M(m) if isinstance(m, str) else m); return o
def dose():
    """tin without label, 7.5 x 11 cm, origin in the middle of the underside"""
    r, h = .375, 1.1; P = [(0, .03), (r-.05, .03), (r-.03, .0), (r-.005, .0), (r+.006, .02), (r+.004, .05), (r-.012, .065)]; z = .22
    while z < h-.24: P += [(r-.012, z), (r+.002, z+.022), (r-.012, z+.044)]; z += .062
    P += [(r-.012, h-.065), (r+.004, h-.05), (r+.006, h-.02), (r-.005, h), (r-.03, h), (r-.05, h-.03), (r-.10, h-.03), (r-.12, h-.042), (r-.20, h-.042), (r-.22, h-.03), (0, h-.03)]; o = dreh(P, mat('dose', '#c3c9d0', .23, 1.), 96, 'dose'); o.modifiers['kanten'].split_angle = math.radians(60); return o
def muenze(r=.19):
    """invented two metal coin with a plain 1"""
    h = .032; a = dreh([(r*.70, -h/2), (r-.008, -h/2), (r, -h/2+.008), (r, h/2-.008), (r-.008, h/2+.004), (r-.022, h/2+.004), (r-.03, h/2-.004), (r*.70, h/2-.004)], mat('gold', '#f0bc3e', .22, 1.), 96, 'rand'); b = zyl(r*.70, h*.86, (0, 0, 0), mat('silber', '#b4bac2', .3, 1.), kante=.004); Z = [text('1', r*1.15, (0, 0, s*(h/2-.002)), mat('praegung', '#5d656e', .35, 1.), .004, (0 if s > 0 else pi, 0, 0)) for s in (1, -1)]
    T = [kugel(.0075, (r*.85*cos(q*pi/9), r*.85*sin(q*pi/9), s*(h/2-.003)), mat('gold', '#f0bc3e'), (1, 1, .5), 2) for q in range(18) for s in (1, -1)]; return gruppe([a, b]+Z+T, name='muenze')
def bruch(T, waehle=None, teile=6, seed=3, s=1.):
    """crisps from pack rows T broken into shards. Returns object, vertices, shard index per vertex, centres"""
    g = np.random.default_rng(seed); Vs, Fs, Rs, Bs, K, C_, off, ks = [], [], [], [], [], [], 0, 0; Me = [chipnetz(11+i, nr=16, nw=56) for i in range(SORTEN)]
    for row in T:
        me = Me[int(row[0]) % SORTEN]; nv = len(me.vertices); v = np.empty(nv*3, 'f4'); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); f = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', f); f = f.reshape(-1, 4); ra = np.empty(nv, 'f4'); me.attributes['rad'].data.foreach_get('value', ra); bl = np.empty(nv, 'f4'); me.attributes['blase'].data.foreach_get('value', bl)
        S = g.uniform(-.17, .17, (teile, 2)); fc = v[f].mean(1)[:, :2]+g.normal(0, .004, (len(f), 2)); w = np.argmin(((fc[:, None]-S[None])**2).sum(-1), 1); Q = Matrix.Translation(Vector(row[1:4])) @ __import__('mathutils').Quaternion(row[4:8]).to_matrix().to_4x4(); vw = v @ np.array(Q.to_3x3()).T+np.array(Q.translation)
        for k in range(teile):
            q = f[w == k]
            if not len(q): continue
            u, inv = np.unique(q, return_inverse=True); Vs.append(vw[u]); Fs.append(inv.reshape(-1, 4)+off); off += len(u); Rs.append(ra[u]); Bs.append(bl[u]); K.append(np.full(len(u), ks)); C_.append(vw[u].mean(0)); ks += 1
    V = np.concatenate(Vs)*s; me = bpy.data.meshes.new('bruch'); fs = np.concatenate(Fs); me.from_pydata(V.tolist(), [], fs.tolist()); me.polygons.foreach_set('use_smooth', [True]*len(fs))
    for n_, a in (('rad', Rs), ('blase', Bs)): q = me.attributes.new(n_, 'FLOAT', 'POINT'); q.data.foreach_set('value', np.concatenate(a).astype('f4'))
    me.materials.append(chipmat()); o = bpy.data.objects.new('bruch', me); bpy.context.scene.collection.objects.link(o); return o, V, np.concatenate(K), np.array(C_)*s
def rodrigues(ax, w):
    """rotation matrices [n, 3, 3] for axes [n, 3] and angles [n]"""
    ax = ax/np.linalg.norm(ax, axis=1, keepdims=True); K = np.zeros((len(ax), 3, 3)); K[:, 0, 1], K[:, 0, 2], K[:, 1, 0], K[:, 1, 2], K[:, 2, 0], K[:, 2, 1] = -ax[:, 2], ax[:, 1], ax[:, 2], -ax[:, 0], -ax[:, 1], ax[:, 0]; w = np.asarray(w)[:, None, None]; return np.eye(3)+np.sin(w)*K+(1-np.cos(w))*K @ K
TELLER = [(0, .56), (.78, .56), (.93, .63), (1.02, .74), (1.045, .74), (1.05, .72), (.96, .59), (.80, .50), (0, .50)]
def waage():
    """kitchen scale: rounded body, dish, dark display. Returns display text object list for the count"""
    W_ = mat('waageweiss', '#f7f8fa', .28, lack=.5); q = box((2.1, 1.75, .34), (0, -.10, .25), W_, r=.13); fase(q, .13, 6); f = [zyl(.09, .09, (x, y, .045), 'gummi') for x in (-.85, .85) for y in (-.75, .55)]; t = dreh(TELLER, mat('teller', '#eef3f7', .18, lack=.7), 128); t.modifiers['kanten'].split_angle = math.radians(60); s = zyl(.22, .12, (0, 0, .46), 'plastik_grau'); d = box((1.02, .03, .235), (0, -.975, .25), mat('anzeige', '#0e2a20', .12, lack=1.), r=.03); return [q, t, s, d]+f
# ================================================================= the room for the first and the last shot (metres)
def zimmer():
    """bright living room seen from the sofa: table with the bag in front, soft background"""
    studio(s=.55, mitte=(0, 0, .15), key=.75, fuell=.95); wand = mat('wand', '#f3e6d2', .9); h = mat('tisch', '#c98f55', .42, relief=.12, korn=6, fleck=.45, fleck_farbe='#a86e3a', lack=.35)
    box((1.5, .85, .035), (0, .16, -.0205), h, r=.010); box((7, .05, 3.4), (0, 3.1, .9), wand, r=0); box((7, 5, .02), (0, 1.0, -.47), mat('boden', '#d9b98c', .6, fleck=.3, korn=3, relief=.05), r=0); box((2.4, 1.7, .02), (0, 1.55, -.45), mat('teppich', '#4fb3a9', .95, relief=.5, korn=200), r=.008)
    box((1.9, .4, .42), (.1, 2.75, -.20), mat('schrank', '#ffffff', .4), r=.012); [box((.6, .02, .34), (.1+x, 2.545, -.20), mat('front', '#f08a4b' if x else '#ffd35c', .45), r=.01) for x in (-.62, 0, .62)]; box((1.25, .04, .72), (.1, 2.75, .42), 'plastik_schwarz', r=.012); box((1.19, .01, .66), (.1, 2.725, .42), mat('tv', '#2f7fd0', .2, leucht=.7), r=.005); box((.3, .15, .03), (.1, 2.75, .03), 'plastik_schwarz', r=.008)
    dreh([(0, 0), (.13, 0), (.17, .30), (.15, .30), (.13, .27), (0, .27)], mat('topf', '#e9573f', .5), loc=(-1.18, 2.65, -.46)); g = random.Random(3)
    for i in range(16): a = i*2.4; l = g.uniform(.5, .95); schlauch([(-1.18, 2.65, -.2), (-1.18+.10*cos(a), 2.65+.10*sin(a), -.2+l*.7), (-1.18+.34*cos(a), 2.65+.24*sin(a), -.2+l)], .032, mat('blatt', '#3f9e52', .5), [.35, 1.3, .1])
    box((.62, .02, .8), (-1.15, 3.06, 1.05), mat('bild', '#58b7e6', .6), r=.01); return h
HAND = {}
def haende(o=(0, 0, 0)):
    """both hands of the viewer hold the bag at its upper corners. Returns two groups (left, right)"""
    import props_hand as ph; G = []
    for s in (-1, 1):
        vor = set(bpy.data.objects); x = lambda q: s*q
        ph.hand({1: (x(.0790), -.0085, .2620), 2: (x(.0700), .0140, .2560), 3: (x(.0690), .0155, .2370), 4: (x(.0715), .0190, .2180), 5: (x(.0770), .0220, .2010)}, (x(.1480), -.030, .176), (x(-.45), .34, .60), (x(-.62), -.78, .10), side='L' if s < 0 else 'R', who='frau', sleeve='#e2574c', arm=.20, skin_kw=dict(res=1024, subdiv=1))
        neu = [q for q in bpy.data.objects if q not in vor and q.parent is None and q.type in ('MESH', 'ARMATURE', 'CURVES', 'CURVE')]; G.append(gruppe(neu, name=f'hand{s}'))
    return G
def handpunkte(s):
    """skin points of one hand at rest in dm: (fingers 2-5, thumb)"""
    bpy.context.view_layer.update(); n = 'handL_body' if s < 0 else 'handR_body'; o = bpy.data.objects[n]; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = e.data; P = np.array([o.matrix_world @ v.co for v in m.vertices])*10; nam = [q.name for q in o.vertex_groups]
    w = [max(((g.weight, nam[g.group]) for g in v.groups if nam[g.group].startswith('finger') and g.weight > .4), default=(0, ''))[1] for v in m.vertices]; d = np.array([q.startswith('finger1') for q in w]); a = np.array([q.startswith('finger') for q in w]) & ~d; return P[a], P[d]
def griff(Y, H, L):
    """the foil gives way between thumb and fingers instead of running through them. Y in dm, H per hand (fingers, thumb), L per hand shift in dm"""
    from scipy.spatial import cKDTree
    nv, nu = Y.shape[:2]; h = nu//2; S = np.zeros((2, nv, nu)); sp = (np.r_[h:nu, 0], np.r_[0:h+1])
    for (fi, da), l in zip(H, L):
        for k, (P, sg) in enumerate(((fi, 1), (da, -1))):          # back sheet stays in front of the fingers, front sheet behind the thumb
            P = P+l; B = Y[:, sp[k]].reshape(-1, 3); d, i = cKDTree(P[:, [0, 2]]).query(B[:, [0, 2]], k=24, distance_upper_bound=.05); yy = np.append(sg*P[:, 1], 9.)[i].min(1); e = np.where(yy < 5, np.maximum(0, sg*B[:, 1]-yy+.02), 0); S[k][:, sp[k]] = np.maximum(S[k][:, sp[k]], e.reshape(nv, -1))
    if not S.any(): return Y
    D = S.copy()
    for _ in range(90): M = (np.roll(D, 1, 2)+np.roll(D, -1, 2)+np.concatenate([D[:, :1], D[:, :-1]], 1)+np.concatenate([D[:, 1:], D[:, -1:]], 1))/4; D = np.maximum(S, M*.992)
    Y = Y.copy(); Y[:, 1:h, 1] += D[1][:, 1:h]; Y[:, h+1:, 1] -= D[0][:, h+1:]
    v, r = Y[:, 1:h, 1], Y[:, :h:-1, 1]; q = np.minimum(np.arange(1, h), np.arange(h-1, 0, -1)); luft = np.minimum(.03, .008+.0025*q); k = r-v < luft; m = (v+r)/2; v = np.where(k, m-luft/2, v); r = np.where(k, m+luft/2, r); Y[:, 1:h, 1] = v; Y[:, :h:-1, 1] = r      # sheets never cross
    Y[:, 0, 1] = (v[:, 0]+r[:, 0])/2; Y[:, h, 1] = (v[:, -1]+r[:, -1])/2; return Y                                                                                                                           # side fold runs along the middle
def tuete_in_haenden(t, fr, n_auf=16, voll=False, k0=(0, -.60, .46)):
    """bag on the table, seam bursts at frame fr; hands follow the corners"""
    X = aufreissen(); nu = X.shape[2]; T_ = folie(X[0], 'ganz', massstab=.1); G = haende(); H = [handpunkte(s) for s in (-1, 1)]; zug = lambda f: (.55+.45*sin(f*1.15))*min(1, .45+.55*f/max(1, fr-2)) if f < fr else 0; j = 172
    def stell(f):
        q = min(len(X)-1, max(0, f-fr+1)); Y = X[q].copy(); z = zug(f)
        if z: w = np.clip((Y[..., 2]-1.6)/1.3, 0, 1)**2; Y[..., 0] *= 1+.030*z*w; Y[..., 2] += .035*z*w*np.cos(Y[..., 0]*2.2+f*.9); Y[..., 1] *= 1-.16*z*w
        if f >= fr: a = stoss(f, fr+3, .02, 5, 1.6); Y[..., 0] *= 1+a
        for g, s, u in zip(G, (-1, 1), (0, nu//2)): d = (Y[j, u]-X[0][j, u])*.1; ex = stoss(f, fr, .010, 5, 1.) if f >= fr else 0; g.location = (d[0]*.8+s*(.0015*z+ex), d[1], d[2]*.6+(.0012*sin(f*1.4) if z else 0)+.0006*sin(f*.21))
        stelle(T_, griff(Y, H, [A_(*g.location)*10 for g in G]))
    jedes(stell); return T_, G, X
def s1(t):          # the hook: your own hands tear the bag open, the look inside goes a long way down
    zimmer(); fr = t.wort('reißt')+2; h = t.wort('und'); hb = t.wort('halb'); T_, G, X = tuete_in_haenden(t, fr); chips([r for r in pack('ganz') if r[3] < 1.55], .1)
    kr = Teile(26, 'kruemel', .0022, kruemelmat(), 3); g = np.random.default_rng(3); p0 = np.stack([g.uniform(-.07, .07, 26), g.uniform(-.01, .01, 26), np.full(26, .275)], 1); v = np.stack([g.uniform(-.006, .006, 26), g.uniform(-.008, .003, 26), g.uniform(.002, .009, 26)], 1)
    def kf(f): q = max(0, f-fr); P = p0+v*q-A_(0, 0, .00055)*q*q; P[:, 2] = np.maximum(P[:, 2], .001); kr.setz(P, 1. if q else 0., dreh=q*.35)
    jedes(kf)
    lam = bpy.data.lights.new('innen', 'AREA'); lam.energy = 4.; lam.size = .10; lo = bpy.data.objects.new('innen', lam); bpy.context.scene.collection.objects.link(lo); lo.location = (0, -.02, .56); lo.visible_camera = lo.visible_glossy = False
    def cam(f):
        a = st(f, 1, fr); b = st(f, 27, hb+8); c = st(f, hb+4, t.N+6); P = A_(.05, -.70+.05*a, .455)*(1-b)+A_(.0, -.120+.040*c, .690-.14*c)*b; Z = A_(0, 0, .215)*(1-b)+A_(0, .004-.004*c, .16)*b; return P+zitter(f, .5)+A_(stoss(f, fr, .005, 4), 0, stoss(f, fr, .006, 4)), Z, 57+3*b
    fahrt(cam, fstop=5.6, clip=(.01, 40))
def s12(t):         # the same table, hands, bag: this one is full to the brim .. with crumbs
    zimmer(); fr = t.wort('Randvolle')+3; g0 = t.wort('gäbe'); pm = t.wort('Paniermehl'); T_, G, X = tuete_in_haenden(t, fr); g = np.random.default_rng(8); n = 5000; Q = gruppe([T_]+G, (0, -.02, 0), 'kipp'); X1 = X[-1]
    ring = X1[-14]; a = g.uniform(0, 2*pi, n); r = np.sqrt(g.random(n)); bx, by = np.abs(ring[:, 0]).max()*.090, np.percentile(np.abs(ring[:, 1]), 80)*.078; eng = lambda x: 1-.75*np.clip((abs(x)-.036)/.022, 0, 1)          # narrower where the hands pinch the bag
    L0 = np.stack([bx*r*np.cos(a), by*r*np.sin(a)*eng(bx*r*np.cos(a)), .262+.030*(1-r**2)+g.uniform(-.002, .002, n)], 1)
    berg = flaeche(lambda u, v: (bx*1.01*v*cos(2*pi*u), by*1.01*v*sin(2*pi*u)*float(eng(bx*v*cos(2*pi*u))), .256+.028*(1-v*v)), 64, 20, mat('berg', '#eab04a', .8, relief=1., korn=300, fleck=.5, fleck_farbe='#f7cf6c'), zu_u=True); berg.parent = Q; berg.matrix_parent_inverse = Q.matrix_world.inverted()
    K = Teile(n, 'kruemel', .0023, kruemelmat(), 5); aus = pm-10+g.random(n)*(t.N-pm+4); ein = g.random(n) < .10; aus[ein] = g0+g.random(ein.sum())*(pm-g0-8); aus[g.random(n) < .30] = 999; order = np.argsort(L0[:, 1]); tx = g.normal(0, .052, n); ty = -.128+g.normal(0, .030, n); fall = 11+g.uniform(-1, 2, n); hoehe = lambda x, y, f: .040*st(f, pm, t.N+6)*np.exp(-((x/.062)**2+((y+.128)/.040)**2))
    def stell(f):
        k = .10*st(f, g0-2, g0+12)+.62*st(f, pm-14, pm+3)-.0*f; k += .02*sin(f*.9)*st(f, pm, pm+6); Q.rotation_euler = (k, 0, 0); Q.location = (0, -.02+.03*st(f, pm-14, pm+3), .030*st(f, pm-14, pm+3)); heb = st(f, fr, fr+5)*st(f, 1, 2); quell = raus(f, fr-1, fr+6)*(1+.12*sin(f*.35))
        R = np.array(Euler((k, 0, 0)).to_matrix()); o = A_(*Q.location); zz = L0+A_(0, .02, 0); zz[:, 2] += -.03*(1-quell)-.012*st(f, pm, t.N); W_ = zz @ R.T+o
        lip = A_(0, .02-by*1.02, .287) @ R.T+o; d = f-aus; fl = (d > 0); q = np.clip(d/fall, 0, 1)[:, None]; zi = hoehe(tx, ty, f)+.002; s0 = np.stack([tx*.9, np.full(n, lip[1])+g_y, np.full(n, lip[2])+g_z], 1); Z_ = np.stack([tx, ty, zi], 1); W2 = s0*(1-q)+Z_*q; W2[:, 2] = s0[:, 2]+(zi-s0[:, 2])*q[:, 0]**2
        P = np.where(fl[:, None], W2, W_); K.setz(P, np.where(f >= fr, 1., 0.), dreh=0); berg.scale = (1, 1, 1) if f >= fr else (0, 0, 0); berg.location = (0, 0, -.03*(1-quell)-.012*st(f, pm, t.N))
    g_y, g_z = g.uniform(-.004, .003, n), g.uniform(-.004, .006, n); jedes(stell)
    def cam(f): b = st(f, fr, g0+8); c = st(f, pm-14, pm+6); return A_(.05, -.70+.05*st(f, 1, fr), .455)*(1-b)+A_(-.03, -.52, .56)*b+A_(.02, -.10, -.06)*c+zitter(f, .5), A_(0, 0, .215)*(1-b)+A_(0, -.01, .225)*b+A_(0, -.05, -.065)*c, 57+0*b
    fahrt(cam, fstop=5.6, clip=(.01, 40))
# ================================================================= the cut bag
ZF = 1.42
def aufgeschnitten(tor=False):
    X = aufreissen()[-1]; h = folie(X, 'hinten'); C = chips([r for r in pack('vorn') if r[3] < 1.5]); return X, h, C
def s2(t):          # the front swings away like a door, light blue gas above the crisps, a coin drops in
    studio(s=2.1, mitte=(0, 0, 1.5)); X, h, C = aufgeschnitten(); v = folie(X, 'vorn'); xl = X[40:150, 0, 0].min(); L_ = t.wort('Luft'); T_ = gruppe([v], (xl, 0, 1.5), 'tor'); key(T_, 'rotation_euler', [(1, (0, 0, -.30)), (9, (0, 0, -2.05)), (15, (0, 0, -2.75))], 'raus')
    ga = GasVorn(X, ZF); W_ = Schweben(raumpunkte(X, 120, ZF+.05, 2.62, 2), 2, .045, 1.2); N2 = Teile(120, 'gas', .021, blau()); mu = muenze(.27); la = L_+1
    def stell(f):
        gasstark(ga.m, .10+.36*st(f, L_-3, L_+4)+.12*stoss(f, L_+2, 1, 5, .9), f); wi = st(f, L_-2, L_+3)*.10; P = W_(f); P[:, 0] += wi*np.sin(f*.5+P[:, 2]*4); P[:, 2] += wi*np.cos(f*.5+P[:, 0]*4); N2.setz(P, .7+.6*st(f, L_-3, L_+3)); z = 4.1-(4.1-1.66)*max(0, (f-6)/(la-6))**1.6 if f < la else 1.66+abs(stoss(f, la, .16, 4, .9)); mu.location = (.10, -.02, z); q = min(f, la+6); mu.rotation_euler = (pi/2+q*.42 if f < la else pi/2+la*.42+(1.05*pi-0)*0, .25, .3+q*.10)
        if f >= la: mu.rotation_euler = (pi/2-.30*raus(f, la, la+6)+(1-raus(f, la, la+3))*.6, .25, .20)
    jedes(stell); fahrt(lambda f: (A_(.75-.5*st(f, 1, t.N), -9.6+.7*st(f, 1, t.N), 2.35-.25*st(f, 1, t.N))+zitter(f, 5), A_(0, 0, 1.36-.07*st(f, 6, t.N))), 72)
def s3(t):          # nitrogen is blown in, ordinary air is pushed out through the open top
    studio(s=2.1, mitte=(0, 0, 1.5)); X, h, C = aufgeschnitten(); w = t.wort('steckt'); ws = t.wort('Stickstoff'); mu = muenze(.27); mu.location = (.10, -.02, 1.66); fa = schlauch([(0, 0, 0), (0, 0, 5)], .008, 'plastik_weiss'); ro = gruppe([rohr(.115, .085, 3.2, (0, .16, 1.6), 'stahl'), rohr(.15, .085, .22, (0, .16, .11), 'messing')])
    ga = GasVorn(X, ZF); n = 170; g = np.random.default_rng(5); ziel = raumpunkte(X, n, ZF+.04, 2.66, 3); SN = Schweben(ziel, 3, .035); N2 = Teile(n, 'gas', .023, blau()); start = np.sort(g.uniform(w-1, ws+8, n)); ziel = ziel[np.argsort(ziel[:, 2]+g.normal(0, .35, n))]; SN.P = ziel; m = 75; AP = raumpunkte(X, m, ZF+.05, 2.8, 9); SA = Schweben(AP, 9, .05); GR = Teile(m, 'gas', .023, grau()); tz = 1.62
    def stell(f):
        u = raus(f, 9, w-2); zt = 4.6*(1-u)+(2.02)*u; ro.location = (.05, 0, zt+.012*sin(f*.8)*st(f, w, w+3)); q = rein(f, 1, 11); mu.location = (.10+.35*q, -.02-.35*st(f, 1, 5), 1.66+3.6*q); mu.rotation_euler = (pi/2-.30*(1-st(f, 1, 5)), .2*sin(f*.9), .20+.25*sin(f*.5)); fa.location = (mu.location.x, mu.location.y, mu.location.z+.26)
        d = f-start; q = np.clip(d/16, 0, 1)[:, None]; e = 1-(1-q)**2; Z = SN(f); A0 = A_(.05, .16, zt-.02); mitte = np.stack([.05+(Z[:, 0]-.05)*.35, .16+(Z[:, 1]-.16)*.4, np.full(n, tz)], 1); P = A0*(1-e)**2+2*mitte*e*(1-e)+Z*e*e; N2.setz(P, np.where(d > 0, np.minimum(1, .4+d/6), 0))
        k = st(f, w+2, ws+6); hub = np.maximum(0, (f-w-2-(2.8-AP[:, 2])*5)); G_ = SA(f); G_[:, 2] += .0024*hub**2+.012*hub; o = np.clip((G_[:, 2]-2.6)/.6, 0, 1); G_[:, 0] *= 1+.25*o; G_[:, 1] = G_[:, 1]*(1-o)+.02*o; GR.setz(G_, np.clip((5.2-G_[:, 2])/.8, 0, 1)); gasstark(ga.m, .02+.44*st(f, w+2, ws+8), f)
    jedes(stell)
    def cam(f): a = -.10+.30*st(f, 1, t.N); r = 9.3-.6*st(f, 1, t.N); return A_(r*sin(a), -r*cos(a), 3.5)+zitter(f, 5), A_(0, 0, 1.62)
    fahrt(cam, 72)
def s4(t):          # macro: oxygen shoots onto the crisp, it goes dull and grey from the rim inwards
    studio(s=.35); m = chipmat('chipalt', True, .75); me = chipnetz(12, m=m, nr=80, nw=280); o = bpy.data.objects.new('chip', me); bpy.context.scene.collection.objects.link(o); o.rotation_euler = (1.12, .10, .3); s_ = t.wort('Sauerstoff'); fe = t.wort('Fett'); ra = t.wort('ranzig'); g = np.random.default_rng(6); n = 56
    V = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', V); V = V.reshape(-1, 3)[:80*280]; no = np.empty(len(me.vertices)*3, 'f4'); me.vertex_normals.foreach_get('vector', no); no = no.reshape(-1, 3)[:80*280]; R0 = np.array(o.rotation_euler.to_matrix()); idx = g.choice(np.arange(80*280)[np.linalg.norm(V[:, :2], axis=1) > .05], n); H0 = V[idx]+no[idx]*np.where(no[idx][:, 2:] >= 0, 1, -1)*.0095
    th = g.uniform(0, 6.28, n); rr = g.uniform(.30, .52, n); D0 = np.stack([rr*np.cos(th)*.75, g.uniform(-.35, .12, n), rr*np.sin(th)*1.05], 1); S = Schweben(D0, 4, .018); O2 = Teile(n, 'gas', .0115, rot()); an = s_+2+np.linspace(0, 26, n)+g.uniform(-2, 2, n); da = g.uniform(5, 8, n); LN = 46; LG = Schweben(np.stack([g.uniform(-.34, .34, LN), g.uniform(-.2, .35, LN), g.uniform(-.55, .55, LN)], 1), 7, .025); GL = Teile(LN, 'gas', .0105, blau())
    ramp = m.node_tree.nodes
    def stell(f):
        o.rotation_euler = (1.12+.03*sin(f*.07), .10+.03*sin(f*.05), .3+.0045*f); R = np.array(o.rotation_euler.to_matrix()); Hz = H0 @ R.T; q = np.clip((f-an)/da, 0, 1)[:, None]**1.7; P = S(f)*(1-q)+Hz*q; O2.setz(P, (.45+.55*st(f, 8, s_-2)+.12*stoss(f, s_, 1, 6, 1.)));
        w = LG(f); w = w*(1+.9*st(f, s_-4, s_+12)); GL.setz(w, 1-st(f, s_, s_+12)); ramp['alt'].outputs[0].default_value = 1.02*st(f, fe-5, t.N-5); ramp['glanz'].outputs[0].default_value = 1-st(f, fe-6, ra+2)
    jedes(stell); fahrt(lambda f: (A_(-.25+.35*st(f, 1, t.N), -3.0+.55*st(f, 1, t.N), .35)+zitter(f, 1.5), A_(0, 0, -.055)), 116, fstop=16)
def s5(t):          # seen from the side: the wave of nitrogen pushes the last oxygen out, the seam clamps shut, a crisp snaps
    studio(s=1.6, mitte=(.3, 0, 2)); Z = schliessen(); fe = t.wort('fern'); ha = t.wort('hält'); fr = t.wort('frisch'); ch = t.wort('Chips'); B_ = folie(Z[0], 'halb'); T = pack('profil'); T = [r for r in T if r[3] < 1.62]; chips(T); q_ = Z.shape[2]//4; nv = Z.shape[1]
    hero = np.array([[3, -.13, .0, 1.80, *(Euler((0, -1.30, 0)).to_quaternion())]]); br, V, K, C_ = bruch(hero, teile=2, seed=12); cz = C_.mean(0); br.data.materials[0] = chipmat()
    gm = gasmat(); ga = Gas(24, (.03, .22, .42), gm, lambda h, z, d: np.stack([np.full_like(h, d), h, z], -1), 40); g = np.random.default_rng(3); n, m = 150, 11
    def wand(X, z): a, b = X[:, q_], X[:, 3*q_]; return np.interp(z, a[:, 2], a[:, 1]), np.interp(z, b[:, 2], b[:, 1])
    zz = np.linspace(1.5, 2.99, 40); w1 = g.uniform(.06, .94, n); z1 = g.uniform(1.55, 2.86, n); d1 = g.uniform(.02, .45, n); S = Schweben(np.zeros((n, 3)), 3, .022); N2 = Teile(n, 'gas', .017, blau()); w2 = g.uniform(.15, .85, m); z2 = g.uniform(1.85, 2.45, m); S2 = Schweben(np.zeros((m, 3)), 8, .022, 1.5); O2 = Teile(m, 'gas', .026, rot()); kr = Teile(24, 'kruemel', .011, kruemelmat(), 4); kv = g.normal(0, 1, (24, 3))*(.012, .03, .02)+(0, 0, .02)
    ax = np.array([[1., 0, .15], [1., 0, -.15]])
    def stell(f):
        i = min(len(Z)-1, max(0, f-fe+2)); X = Z[i]; stelle(B_, X); a, b = wand(X, zz); zo = X[-10, :, 2].mean(); Zz = np.minimum(zz, zo); w = np.linspace(.03, .97, ga.n)
        for ob, d in zip(ga.O, ga.t): H = a[:, None]*(1-w)+b[:, None]*w; ob.data.vertices.foreach_set('co', np.stack([np.full_like(H, d), H*(1-d*.2), np.repeat(Zz[:, None], ga.n, 1)], -1).astype('f4').ravel()); ob.data.update()
        gasstark(gm, .26+.20*st(f, ha-4, fe), f); front = 1.6+1.9*st(f, ha-6, fe+1); la, lb = wand(X, z1); P = np.stack([d1, la*(1-w1)+lb*w1, z1], 1)*(1, .93, 1)+S(f); P[:, 2] += .20*np.exp(-((z1-front)/.25)**2); P[:, 2] = np.minimum(P[:, 2], zo-.04); N2.setz(P, np.clip((front-z1)*4+.35, .35, 1)*np.where(z1 < 3, 1, 0))
        u = np.maximum(0, front-z2+.05); zr = z2+u*1.35; la, lb = wand(X, np.minimum(zr, 2.9)); yr = la*(1-w2)+lb*w2; o = np.clip((zr-2.8)/.7, 0, 1); yr = yr*(1-o)+(w2-.5)*2.0*o; Pr = np.stack([np.full(m, .03), yr, zr], 1)+S2(f)
        for k, s in ((0, -1), (1, 1)):           # two come back and bounce off the shut foil
            c = f-(fe+6+k*4); e = st(f, fe, fe+5); y0 = s*.62; ziel = A_(.03, s*.40, 2.62-.12*k); r = abs(c)/9.; Pr[k] = Pr[k]*(1-e)+(ziel+A_(0, s*.40*min(1.6, r), .42*min(2, r)**1.0))*e
        O2.setz(Pr, 1.)
        c = max(0, f-fr); ang = np.array([1, -1.])*(.42*raus(f, fr, fr+4)+.004*c)*(1 if C_[0, 1] < C_[1, 1] else -1); R = rodrigues(ax, ang); W_ = np.einsum('nij,nj->ni', R[K], V-cz)+cz; au = np.array([[0, 1, 0], [0, 1, 0]])*np.sign(C_[:, 1]-cz[1])[:, None]*(.085*raus(f, fr, fr+4)+.0012*c); W_ += au[K]; W_[:, 2] += .012*sin(f*.16)*1+.06*st(f, ch-4, ch+8); br.data.vertices.foreach_set('co', W_.astype('f4').ravel()); br.data.update(); kr.setz(cz+(0, 0, .06)+kv*c-A_(0, 0, .0022)*c*c, 1. if c else 0., dreh=c*.4)
    jedes(stell)
    def cam(f): a = st(f, 1, fe-1); b = st(f, ch-7, ch+13); return A_(-5.6+.0*a+.9*b, -.75+.35*b, 2.15+.35*a-.35*b)+A_(0, zitter(f, 3)[0], zitter(f, 3)[2]), A_(0, 0, 2.05+.40*a-.72*b)
    fahrt(cam, 84)
# ================================================================= cushion or not
def frontlicht(z, s=1., e=1.):
    from common import area; a = area(Vector((1.2*s, -7*s, z+1.2*s)), Vector((0, 0, z)), 2.6*s, 230*s*s*e, (1, .97, .92), 'front'); a.visible_camera = False; return a
def tisch_platte(s=1.): return box((40, 14, .2), (0, -4.6, -.115), mat('platte', '#6fb9e6', .45, lack=.2), r=.05)
def s6(t):          # two bags plump down, the full one gives way under the arrow and springs back
    studio(s=2.4, mitte=(0, 0, .5)); tisch_platte(); k = t.wort('Kissen'); P0 = liegt_prall()[0]; Z = [9.]*(k-3)+[1.02-.62*st(f, k-2, k+3)+.75*raus(f, k+6, k+9) for f in range(k-2, t.N+1)]; X = treffer('kissen', P0, Z, .42, 0, 0, K=.5, V0=2.75, P=.012, seite=.76, ab=k-3); a = folie(P0, 'ganz'); b = folie(liegt_flach()[0], 'ganz'); GA = gruppe([a], (0, 0, 0)); GB = gruppe([b], (0, 0, 0)); pf = pfeil((0, 0, 1.45), (0, 0, 0), .11, 'licht_weiss', 2.6)
    for G_, x, d in ((GA, -1.06, 0), (GB, 1.12, 2)): G_.rotation_euler = (0, 0, pi/2+(.07 if d else -.06)); key(G_, 'location', [(1, (x, 0, .75+.35*d/2)), (4+d, (x, 0, 0))], 'rein'); G_.scale = (1, 1, 1)
    def stell(f):
        stelle(a, X[min(len(X)-1, f-1)]); GA.scale = (1+.05*stoss(f, 4, 1, 4, 1.3), 1+.05*stoss(f, 4, 1, 4, 1.3), 1-.16*stoss(f, 4, 1, 4, 1.3)); GB.scale = (1, 1, 1-.12*stoss(f, 6, 1, 1.5, 1.3)); z = Z[min(len(Z)-1, f-1)] if f >= k-2 else 1.0+1.1*(1-raus(f, k-10, k-2)); z += .55*rein(f, k+8, t.N) if f > k+8 else 0; pf.location = (-1.06, 0, z+1.45+.02); pf.scale = [st(f, k-11, k-6)]*3
    jedes(stell); fahrt(lambda f: (A_(.7-.5*st(f, 1, t.N), -8.9+.5*st(f, 1, t.N), 7.4)+zitter(f, 5)+A_(0, 0, stoss(f, 4, .06, 3)), A_(.03, -.25, .0), 45+2*st(f, 1, t.N)), 48)
def gasform_liegt(X, zu, n=60):
    """borders of the gas in the lying cut bag: x from seam to seam, z from the crisps up to the upper sheet"""
    q = X.shape[1]//4; o = X[14:-14, q][::-1]; x = np.linspace(o[0, 0]+.04, o[-1, 0]-.04, n); z = np.interp(x, o[:, 0], o[:, 2]); return np.stack([x, np.minimum(zu, z-.02)], 1), np.stack([x, z-.012], 1)
KAM7 = lambda f, N: (A_(.35-.25*st(f, 1, N), -10.6+.4*st(f, 1, N), 2.9)+zitter(f, 5), A_(0, 0, .62), 80)
def dosenhuepf(t, f0, f1, f2, tief=.46, oben=.93):
    """underside of the tin per frame: falls until f0, pressed in until f1, thrown off at f2"""
    Z = []
    for f in range(1, t.N+1):
        if f <= f0: z = oben+3.0*(1-((f-1)/(f0-1))**1.4)
        elif f <= f1: z = oben-(oben-tief)*sin(pi/2*(f-f0)/(f1-f0))
        elif f <= f2: z = tief+(oben-tief)*(1-cos(pi/2*(f-f1)/(f2-f1)))
        else: c = f-f2; z = oben+.085*c-.0030*c*c
        Z.append(z)
    return Z
def s7(t):          # the tin falls on the full bag: the gas gives way and throws it off again
    studio(s=2.2, mitte=(0, 0, .8)); tisch_platte(); f0, f1, f2 = t.wort('pralle')-2, t.wort('Tüte')+6, t.wort('federt')+1; Z = dosenhuepf(t, f0, f1, f2); X = treffer('federn', liegt_prall()[0], [z if f <= f2+1 else 9 for f, z in enumerate(Z, 1)], .385, 0, 0, K=.5, V0=2.75, P=.012, seite=.76, ab=f0-1); B_ = folie(X[0], 'halb'); T = [r for r in pack('liegt') if r[3] < .24]; C = chips(T); d = dose(); frontlicht(.5); g = np.random.default_rng(2); n = 130
    gm = gasmat('gas7'); ga = Gas(60, (.02, .22, .42), gm); w = np.stack([g.uniform(.03, .97, n), g.uniform(.05, .95, n)], 1); S = Schweben(np.zeros((n, 3)), 2, .02); N2 = Teile(n, 'gas', .022, blau()); y = g.uniform(.03, .42, n); L0 = [c.location.copy() for c in C]; ph = g.uniform(0, 6, (len(C), 3)); hc, dc = A_(*rgb('#49cdfb')), A_(*rgb('#0b74d6')); zu = .40
    def stell(f):
        Y = X[f-1]; stelle(B_, Y); u, o = gasform_liegt(Y, zu); ga.setz(u, o); dr = max(0, min(1, (.93-Z[f-1])/.43)) if f <= f2 else max(0, stoss(f, f2, .3, 3, 1.5)); gasstark(gm, .36+.34*dr, f, hc*(1-dr)+dc*dr); xi = np.interp(w[:, 0], np.linspace(0, 1, 60), u[:, 0]); a = np.interp(xi, u[:, 0], u[:, 1])+.03; b = np.interp(xi, o[:, 0], o[:, 1])-.04; P = np.stack([xi, y, a*(1-w[:, 1])+b*w[:, 1]], 1)+S(f)*(1+.8*dr); P[:, 2] = np.minimum(P[:, 2], np.interp(P[:, 0], o[:, 0], o[:, 1])-.03); N2.setz(P, np.where(b > a, 1, .0))
        c = max(0, f-f2); d.location = (.0+.020*c+.0016*c*c, -.02, Z[f-1]); d.rotation_euler = (0, .02*sin(f*.3)+.055*c, 0); r = .012*(stoss(f, f0, 1, 7, 1.7)+stoss(f, f2, 1, 7, 1.7))
        for q, (c_, l) in enumerate(zip(C, L0)): c_.location = l+Vector((r*sin(ph[q, 0]), 0, abs(r)*(.5+.5*sin(ph[q, 1]))))
    jedes(stell); fahrt(lambda f: (KAM7(f, t.N)[0]+A_(0, 0, stoss(f, f0, .07, 4)), KAM7(f, t.N)[1]+A_(0, 0, stoss(f, f0, .05, 4)), 80))
def s8(t):          # the same tin on the flat bag: crumbs
    studio(s=2.2, mitte=(0, 0, .8)); tisch_platte(); f0 = t.wort('Gas')+2; kr_ = t.wort('Krümel'); Z = []
    for f in range(1, t.N+1): Z.append(.46+3.2*(1-((f+5)/(f0+5))**1.4) if f <= f0 else .46-.30*raus(f, f0, f0+4)+abs(stoss(f, f0+4, .02, 3, 1.4)))
    hu = lambda f: (0, 0, 1.22, .84, .36-.20*raus(f, f0, kr_+4)); X = treffer('kruemel', liegt_flach()[0], Z, .385, 0, 0, P=.0002, huegel=hu, ab=f0-1, seite=.95, n=110); B_ = folie(X[0], 'halb'); frontlicht(.4); T = [r for r in pack('liegt') if r[3] < .24]; br, V, K, C_ = bruch(T, teile=7); d = dose(); g = np.random.default_rng(4); nk = len(C_); ax = g.normal(0, 1, (nk, 3)); an = f0+np.abs(C_[:, 0])*9*g.uniform(.5, 1.3, nk); wk = g.uniform(-1.6, 1.6, nk); C2 = C_.copy(); C2[:, 0] += np.sign(C_[:, 0])*g.uniform(0, .22, nk)*(np.abs(C_[:, 0]) < .8); C2[:, 2] = .025+g.uniform(0, 1, nk)*(.12+.10*np.clip((np.abs(C2[:, 0])-.35)/.5, 0, 1)*(np.abs(C2[:, 0]) < .95)); C2[:, 1] = np.clip(C2[:, 1], .05, .75)
    n = 1500; F_ = Teile(n, 'kruemel', .032, kruemelmat(), 6); s = g.choice([-1, 1], n); a0 = np.where(g.random(n) < .45, f0+1, kr_-2)+g.exponential(3.5, n); P0 = np.stack([s*g.uniform(1.38, 1.50, n), g.uniform(-.05, .5, n), g.uniform(.05, .16, n)], 1); v = np.stack([s*g.uniform(-.045, .05, n), g.uniform(-.05, .02, n), g.uniform(.01, .13, n)], 1); mi = g.random(n) < .28; P0[mi] = np.stack([g.choice([-1, 1], mi.sum())*g.uniform(.38, .52, mi.sum()), g.uniform(-.30, .0, mi.sum()), g.uniform(.12, .2, mi.sum())], 1); v[mi] = np.stack([np.sign(P0[mi, 0])*g.uniform(.005, .06, mi.sum()), g.uniform(-.05, .0, mi.sum()), g.uniform(.03, .12, mi.sum())], 1); inn = (g.random(n) < .25) & ~mi; gr = np.where(g.random(n) < .75, g.uniform(.25, .6, n), g.uniform(.7, 1.3, n)); Pi = np.stack([g.uniform(-1.1, 1.1, n), g.uniform(.01, .35, n), g.uniform(.02, .20, n)], 1)
    st_ = gasmat('staub', '#ffdf7d', .5)
    def stell(f):
        Y = X[f-1]; q = Y.shape[1]//4; stelle(B_, Y); d.location = (0, -.02, Z[f-1]); d.rotation_euler = (0, .05*stoss(f, f0+3, 1, 6, .8)+.42*st(f, kr_-4, t.N+4), 0); d.location.x = .20*st(f, kr_-4, t.N+4); u = np.clip((f-an)/7, 0, 1)[:, None]; u = 1-(1-u)**2; c = C_*(1-u)+C2*u; c[:, 2] += .10*np.sin(pi*u[:, 0])*(np.abs(C_[:, 0]) > .42); R = rodrigues(ax, wk*u[:, 0]); W_ = np.einsum('nij,nj->ni', R[K], V-C_[K])*(1-.0*u[K])+c[K]; o = np.interp(W_[:, 0], Y[-15:13:-1, q, 0], Y[-15:13:-1, q, 2])-.025; W_[:, 2] = np.clip(np.minimum(W_[:, 2], o), .012, None); br.data.vertices.foreach_set('co', W_.astype('f4').ravel()); br.data.update()
        e = np.maximum(0, f-a0); P = P0+v*(e[:, None]**.85); P[:, 2] -= .0021*e**2; P[:, 2] = np.maximum(P[:, 2], .008); Pj = Pi.copy(); Pj[:, 2] = np.minimum(Pj[:, 2], np.interp(Pj[:, 0], Y[-15:13:-1, q, 0], Y[-15:13:-1, q, 2])-.03); Q = np.where(inn[:, None], Pj, P); F_.setz(Q, gr*np.where(e > 0, 1, 0), dreh=f*.3*0)
    jedes(stell); fahrt(lambda f: (KAM7(f+20, t.N+20)[0]+A_(0, 0, stoss(f, f0, .10, 4)), KAM7(f, t.N)[1]+A_(0, 0, stoss(f, f0, .08, 4)), 80))
# ================================================================= money
def zahlen(obs, fn):
    """list of prepared texts, fn(frame) -> index that is visible"""
    def h(f):
        k = fn(f)
        for i, o in enumerate(obs): o.hide_render = i != k
    jedes(h)
def s9(t):          # crisps pour on the scale, the display counts up to the weight that is printed on the bag
    studio(s=2.2, mitte=(0, 0, 1.4)); tisch_platte(); waage(); T = pack('waage'); C = chips(T[0]); g_ = t.wort('Gewicht'); LG_ = mat('ziffer', '#7dffb0', .4, leucht=2.4); W_ = [0, 8, 21, 37, 55, 72, 90, 108, 124, 137, 146, 150]; Z = [text(f'{w} g', .215, (0, -.998, .245), LG_, .003) for w in W_]; a = 9; zahlen(Z, lambda f: min(len(W_)-1, max(0, int(f/(g_+1)*(len(W_)-1)))))
    X = steht('zu'); b = folie(X, 'ganz', feld='150 g'); Bg = gruppe([b], (0, 0, 0)); box((2.5, 1.2, .62), (1.05, 1.75, .30), mat('sockel', '#ffffff', .4), r=.05); Bg.location = (1.0, 1.62, .60); Bg.rotation_euler = (-.10, 0, -.10); A = aufreissen()[-1]; o = folie(A, 'ganz'); O = gruppe([o], (0, 0, 0)); O.scale = (.8, .8, .8)
    LZ = next(q for q in LG_.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Emission Strength']
    def stell(f):
        i = min(len(T)-1, int(8+f*.85)); R = T[i]
        for c, r in zip(C, R): c.location = r[1:4]; c.rotation_quaternion = r[4:8]; c.hide_render = bool(r[3] > 3.35)
        k = st(f, g_-8, g_+2); O.location = (-1.30-1.6*k, .10, 4.55+1.3*k); O.rotation_euler = (0, pi*.70+.05*sin(f*1.1)*(1-k), 0); s = 1+.10*max(0, stoss(f, g_+1, 1, 5, .8)); s *= .88; Bg.scale = (s, s, s); LZ.default_value = 2.4+5*max(0, stoss(f, g_+1, 1, 6, 1.1))
    jedes(stell); fahrt(lambda f: (A_(-.5+.8*st(f, 1, t.N), -9.4+1.0*st(f, 1, t.N), 2.5)+zitter(f, 5), A_(.22+.10*st(f, 1, t.N), 0, 1.02-.05*st(f, 1, t.N)), 55+3*st(f, 1, t.N)), 55)
def s10(t):         # the bag grows, the crisps do not. Lena is not amused
    import motion as Mo; from actors import eyes; studio(s=1.25, mitte=(0, 0, .95)); p = t.wort('Packungen'); l = t.wort('leer'); v = t.wort('Verbraucherschützer'); h = mensch('lena', 'drinnen', loc=(.36, .02), dreh=-28); Mo.idle(h, 0, t.N, seed=3); arm = dict(space='sh', at=(.108, -.060, -.550), dir=(-.02, -.10, -1), palm=(-1, .25, 0), pole=(.35, 1, 0), curl=(6, 9, 12, 15), thumb=(8, 12, 14), thumb_in=8, joints=(1., 1.1, .7), spread=0); Mo.set_pose(h, 'steht_frei', 0, arm_L=arm, arm_R=arm); Mo.emotion(h, 'misstrauisch', 0); Mo.emotion(h, 'geschockt', p+8); Mo.emotion(h, 'genervt', v-3); e = eyes(h); gesichtslicht(e, .8)
    zyl(1.15, .08, (0, .1, -.041), mat('podest', '#8fd0f0', .45), kante=.02); bx = -.30; X = steht('zu').astype('f8'); m = .21; B_ = folie(X, 'hinten', massstab=m); C = chips([r for r in pack('vorn') if r[3] < 1.42], m); G_ = gruppe([B_]+C, (0, 0, 0)); G_.location = (bx, .02, .01); ga = GasVorn(X, ZF, m=gasmat('gas10')); GG = gruppe(ga.O, (0, 0, 0)); GG.location = G_.location; GG.scale = [m]*3; P0 = raumpunkte(X, 130, ZF+.06, 2.8, 4); S = Schweben(P0, 5, .05); N2 = Teile(130, 'gas', .026, blau()); N2.o.parent = GG; q = X.shape[1]//2; za = X[..., 2]
    hoehe = lambda f: 3.0+(1.78/m-3.0)*(st(f, p-3, l)+.03*stoss(f, l, 1, 5, 1.)); streck = lambda z, H_: np.where(z < ZF, z, ZF+(z-ZF)*(H_-ZF)/(3.0-ZF))
    gk = [np.empty(len(o.data.vertices)*3, 'f4') for o in ga.O]; [o.data.vertices.foreach_get('co', k) for o, k in zip(ga.O, gk)]
    def stell(f):
        H_ = hoehe(f); Y = X.copy(); Y[..., 2] = streck(za, H_); saum = za > 2.88; Y[..., 2] = np.where(saum, streck(np.full_like(za, 2.88), H_)+(za-2.88), Y[..., 2]); stelle(B_, Y); P = S(f); P[:, 2] = streck(P[:, 2], H_); N2.setz(P, 1.)
        for o, k in zip(ga.O, gk): c = k.reshape(-1, 3).copy(); c[:, 2] = streck(c[:, 2], H_); o.data.vertices.foreach_set('co', c.ravel()); o.data.update()
        gasstark(ga.m, .32+.12*st(f, l-6, l), f)
    jedes(stell); Mo.look(h, (bx, -.1, .45), 0, head=.6); Mo.look(h, (bx, -.1, 1.0), p+6, head=.7); Mo.look(h, (bx, -.1, 1.95), l-6, head=.8)
    for i, f in enumerate(range(v+2, t.N-2, 6)): Mo.look(h, (bx-.55+1.3*(i % 2), -.9, 1.62), f, head=.95)
    def cam(f): a = st(f, p-2, l); b = st(f, v-8, v+8); return A_(-.12+.06*a+.16*b, -4.5, .90+.25*a+.35*b)+zitter(f, 2), A_(.07-.04*a+.13*b, 0, .74+.02*a+.52*b), 70-5*a+17*b+3*st(f, v+8, t.N)
    fahrt(cam, 60)
def schild(gross, klein, x, y, z):
    """price tag 7 x 4 cm (1.75 x 1.0 dm for the eye): big price, small price per kilo that grows out later"""
    k = box((1.72, .035, .98), (x, y, z), mat('karton', '#ffffff', .55), r=.03); a = text(gross, .40, (x, y-.022, z+.20), mat('druckrot', '#d81f1f', .5), .002); b = text(klein, .155, (x, y-.024, z-.25), mat('druckschwarz', '#17181b', .5), .002); return k, a, b
def s11(t):         # shelf: only the price per kilo tells the truth
    studio(s=2.4, mitte=(0, 0, 1.2), key=.9); w = mat('regal', '#f4f7fa', .4, lack=.2); box((14, 1.8, .16), (0, .75, -.10), w, r=.03); box((14, .10, 1.42), (0, -.20, -.62), mat('leiste', '#2f8fd6', .4, lack=.3), r=.03); box((14, .1, 9), (0, 1.75, 2.0), mat('rueckwand', '#dfeaf2', .7), r=0); box((14, 1.8, .16), (0, .75, 4.15), w, r=.03); [box((.12, 1.7, 9), (x, .8, 2), w, r=.02) for x in (-2.75, 2.75)]; p = t.wort('Preis'); k = t.wort('Kilo'); X = steht('zu')
    a = folie(X, 'ganz', feld='150 g'); b = folie(X, 'ganz', feld='200 g'); GA = gruppe([a]); GA.location = (-1.16, .72, .03); GA.scale = (1.14, 1.0, 1.20); GB = gruppe([b]); GB.scale = (.90, .95, .86); GB.location = (1.16, .62, .03); T1 = schild('2,19 €', '1 kg = 14,60 €', -1.16, -.29, -.60); T2 = schild('2,59 €', '1 kg = 12,95 €', 1.16, -.29, -.60); gruen = mat('sieger', '#0c9c3f', .5)
    for q, x in ((T1, -1.16), (T2, 1.16)):
        key(q[2], 'location', [(1, (x, -.314, -.85)), (p-2, (x, -.314, -.85)), (p+6, (x, -.62, -.70))], 'federnd'); key(q[2], 'scale', [(1, (1, 1, 1)), (p-2, (1, 1, 1)), (p+6, (1.62, 1.62, 1.62))], 'federnd'); kt = box((2.12, .03, .42), (x, -.55, -.70), mat('fahne', '#ffe14d', .5), r=.05); key(kt, 'scale', [(1, (0, 0, 0)), (p-3, (0, 0, 0)), (p+5, (1, 1, 1))], 'federnd'); key(kt, 'location', [(1, (x, -.306, -.85)), (p-2, (x, -.306, -.85)), (p+6, (x, -.55, -.70))], 'federnd'); key(q[1], 'location', [(1, (x, -.312, -.40)), (p-2, (x, -.312, -.40)), (p+5, (x, -.312, -.32))])
    def stell(f): c = f-k; h = .42*abs(sin(pi*min(2, c/8)))*(.45 if c > 8 else 1) if 0 < c < 16 else 0; GB.location = (1.16, .62, .03+h); GB.scale = (.90*(1-.06*h), .95, .86*(1+.10*h-(.10*stoss(f, k+8, 1, 3) if c >= 8 else 0))); GA.rotation_euler = (0, .012*sin(f*.2), 0)
    jedes(stell); fahrt(lambda f: (A_(-1.0+1.2*st(f, 1, p+4), -9.6, 1.55)+zitter(f, 5), A_(-.75+.80*st(f, 1, p+4), 0, .18+.10*st(f, 1, p+4)), 50-8*st(f, 1, p+4)+2*st(f, p+4, t.N)), 66)
