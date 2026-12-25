"""Props and macro inserts for film3d.
make(kind, **data) -> object            origin = grip point, front (screen/paper) faces -Y, up = +Z, metres
graphic(kind, **data) -> png path       screens and documents (props_gfx.py)
insert(kind, variant, out, w, h, spp, **data) -> png    finished close-up still.  NOTE: resets the open Blender scene.
CLI: python3 lib/props.py <kind> <tag|abend> <out.png> w h spp '{"json": "data"}'
Docs: docs/API_props.md"""
import sys, os, math, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, cv2, bpy
from mathutils import Vector, Matrix, Euler
from world import MB, NT, new_mat, finish, P, uvn, posn, srgb, kelvin
import props_gfx as G
from props_gfx import graphic, euro
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); TX = os.path.join(R, 'assets', 'props', 'tex'); WT = os.path.join(R, 'assets', 'world', 'tex'); OUT = os.path.join(R, 'cache', 'gfx')
def _col():
    c = bpy.data.collections.get('PROPS')
    if c is None or c.library: c = bpy.data.collections.new('PROPS')
    if c.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(c)
    return c
def _t(name): p = os.path.join(TX, name); return p if os.path.exists(p) else os.path.join(WT, name)
_mc = {}
def cached(f):
    """one material per scene and parameter set"""
    def g(*a, **k):
        key = f.__name__+repr(a)+repr(sorted(k.items())); m = _mc.get(key)
        try:
            if m is not None and bpy.data.materials.get(m.name) == m: return m
        except ReferenceError: pass
        m = _mc[key] = f(*a, **k); return m
    return g
# ------------------------------------------------------------------ materials
@cached
def pbr(name, col, rough=.4, metal=0., coat=0., var=.12, bump=0., bscale=400, rvar=.08, sss=0., spec=.5, vscale=30):
    """base material with slight colour / roughness variation, so that nothing looks like clean CG"""
    m, n = new_mat('p_'+name); ps = n('ShaderNodeTexCoord').outputs['Object']; c = srgb(col) if isinstance(col, str) else tuple(col)
    t = n.noise(ps, vscale, 5, .6); base = n.mix(n.ramp(t, .35, .7), c, [x*(1-var) for x in c[:3]]); k = dict(Base_Color=base, Metallic=metal, Roughness=n.ramp(n.noise(ps, vscale*1.7, 4, .65), .3, .7, max(.02, rough-rvar), min(1, rough+rvar)), Coat_Weight=coat, Coat_Roughness=.08, Specular_IOR_Level=spec)
    if bump: k['Normal'] = n.bump(n.noise(ps, bscale, 3), .0004, bump)
    if sss: k.update(Subsurface_Weight=sss, Subsurface_Radius=(.006, .003, .0015), Subsurface_Scale=1.)
    finish(n, P(n, **k)); return m
@cached
def texmat(name, col, nor=None, scale=1., tint=None, rough=(.35, .55), nstr=.5, sat=1., bright=1., contrast=1., coat=0., rot=0., grain=0.):
    """photo texture on metre UVs; scale = metres per tile"""
    m, n = new_mat('p_'+name); uv = uvn(n); v = n('ShaderNodeMapping', None, Vector=uv, Rotation=(0, 0, rot), Scale=(1/scale, 1/scale, 1)).outputs[0]
    c = n.img(_t(col), v); lum = n.grey(c); c = n('ShaderNodeHueSaturation', None, Saturation=sat, Value=bright, Color=c).outputs[0]
    if contrast != 1: c = n('ShaderNodeBrightContrast', None, Color=c, Contrast=contrast-1).outputs[0]
    if tint: c = n.mix(1, c, srgb(tint) if isinstance(tint, str) else tint, 'MULTIPLY')
    ps = posn(n); big = n.noise(ps, 5, 4); c = n.mix(n.ramp(big, .4, .75, 0, .35), c, n.mix(1, c, (.72, .68, .64), 'MULTIPLY')); nm = n.nmap(_t(nor), v, nstr) if nor else None
    if grain:      # fine pores for macro distance
        g = n.noise(n.scale(uv, (90, 2600, 1)), 1, 3, .6); c = n.mix(n.m('MULTIPLY', n.ramp(g, .56, .72), grain), c, n.mix(1, c, (.42, .36, .30), 'MULTIPLY')); nm = n.bump(g, .00015, .35, nm) if nm else n.bump(g, .00015, .35)
    k = dict(Base_Color=c, Roughness=n.m('ADD', n.ramp(lum, .15, .7, rough[1], rough[0]), n.ramp(n.noise(ps, 24, 5, .7), .35, .7, -.05, .08)), Coat_Weight=coat, Coat_Roughness=.12)
    if nm: k['Normal'] = nm
    finish(n, P(n, **k)); return m
@cached
def imgmat(img, kind='papier', strength=1., seed=0):
    """image on 0..1 UVs.  papier | thermo | karte | foto | pappe | plastik"""
    m, n = new_mat('p_img'); uv = n('ShaderNodeUVMap').outputs[0]; ps = n('ShaderNodeTexCoord').outputs['Object']; c = n.img(img, uv, ext='EXTEND')
    ro, bs, bk, coat, tr = dict(papier=(.72, 1400, .22, 0, .16), thermo=(.42, 900, .10, 0, .12), karte=(.55, 1100, .16, 0, 0), foto=(.12, 60, .05, .6, 0), pappe=(.8, 500, .5, 0, 0), plastik=(.28, 300, .06, .5, 0), aufkleber=(.38, 200, .05, .2, 0))[kind]
    fib = n.noise(n.scale(ps, (1, 1, 1)), bs, 3, .6); c = n.mix(.05, c, n.mix(1, c, fib, 'MULTIPLY')); nm = n.bump(n.m('ADD', fib, n.m('MULTIPLY', n.noise(ps, 45, 3), 2.2)), .00022, bk)
    s = P(n, Base_Color=c, Roughness=n.ramp(n.noise(ps, 60, 4), .3, .7, ro-.06, ro+.08), Normal=nm, Specular_IOR_Level=.35, Coat_Weight=coat, Coat_Roughness=.07)
    if tr: s = n('ShaderNodeMixShader', None, _0=tr, _1=s, _2=n('ShaderNodeBsdfTranslucent', None, Color=c))
    finish(n, s); return m
@cached
def screen(img, strength=1.6, matt=False, smudge=1.):
    """switched-on display: emission + glass reflection with finger smudges"""
    m, n = new_mat('p_screen'); uv = n('ShaderNodeUVMap').outputs[0]; ps = n('ShaderNodeTexCoord').outputs['Object']; c = n.img(img, uv, ext='EXTEND')
    sm = n.ramp(n.noise(n.scale(ps, (1, 1, .55)), 55, 4, .6, 1.2), .50, .72, 0, 1); fp = n.ramp(n('ShaderNodeTexWave', dict(wave_type='RINGS'), Vector=ps, Scale=420, Distortion=9, Detail=1).outputs[1], .3, .7, .6, 1); r = n.m('MULTIPLY', n.m('MULTIPLY', sm, fp), .20*smudge)
    finish(n, P(n, Base_Color=(.004, .004, .005), Roughness=.42 if matt else n.m('ADD', r, .035), Emission_Color=c, Emission_Strength=strength, Specular_IOR_Level=.5)); return m
@cached
def glass(name='klar', col=(1, 1, 1), rough=0.):
    """thin/solid glass with transparent shadows (no caustic noise)"""
    m, n = new_mat('p_glas_'+name); g = P(n, Base_Color=col, Roughness=rough, Transmission_Weight=1., IOR=1.47); finish(n, n('ShaderNodeMixShader', None, _0=n('ShaderNodeLightPath').outputs['Is Shadow Ray'], _1=g, _2=n('ShaderNodeBsdfTransparent', None, Color=tuple(.35+.6*x for x in col)))); return m
@cached
def wood(ton='eiche'):
    if ton == 'hell': return texmat('greyoak', 'greyoak_col.jpg', 'greyoak_nor.jpg', .9, '#f0dcc0', (.38, .55), .6, 1.1, .95, grain=.5)
    if ton == 'nuss': return texmat('walnut', 'walnut_col.jpg', 'walnut_nor.jpg', .8, '#c08a64', (.30, .46), .5, 1.1, .8, coat=.15, rot=math.pi/2, grain=.6)
    if ton == 'dunkel': return texmat('dunkel', 'Wood048_1K-JPG_Color.jpg', 'Wood048_1K-JPG_NormalGL.jpg', .55, '#6b4430', (.24, .42), .30, .9, .62, coat=.25, grain=.5)
    return texmat('eiche', 'Wood048_1K-JPG_Color.jpg', 'Wood048_1K-JPG_NormalGL.jpg', .60, '#d8a87c', (.30, .50), .34, .85, .92, .8, coat=.08, grain=.7)
@cached
def cardboard(col='#b48a5e'):
    m, n = new_mat('p_pappe'); ps = n('ShaderNodeTexCoord').outputs['Object']; uv = uvn(n); u = n('ShaderNodeSeparateXYZ', None, _0=uv).outputs[0]; flute = n.m('SINE', n.m('MULTIPLY', u, 2*math.pi/.0065)); t = n.noise(ps, 40, 6, .7); sp = n.ramp(n.noise(ps, 900, 2), .64, .70, 0, .4)
    c = n.mix(n.ramp(t, .3, .75), srgb(col), [x*.78 for x in srgb(col)[:3]]); c = n.mix(n.ramp(flute, -.4, 1, 0, .10), c, [x*.6 for x in srgb(col)[:3]]); c = n.mix(sp, c, [x*.5 for x in srgb(col)[:3]])
    finish(n, P(n, Base_Color=c, Roughness=.78, Normal=n.bump(n.m('ADD', n.m('MULTIPLY', flute, .5), n.noise(ps, 220, 3)), .00025, .6), Specular_IOR_Level=.3)); return m
steel = lambda: pbr('stahl', '#b9babd', .26, 1., var=.1, rvar=.1, vscale=80)
brass = lambda: pbr('messing', '#c39a4e', .28, 1., var=.35, rvar=.14, vscale=60)
china = lambda c='#eeebe3': pbr('porzellan'+c, c, .09, coat=.6, var=.03, rvar=.03)
black = lambda: pbr('schwarz', '#101114', .35, var=.1, bump=.2, bscale=1500)
# ------------------------------------------------------------------ mesh helpers
def outline(w, h, r, k=8):
    """rounded rectangle, counter-clockwise in (x, z)"""
    r = max(1e-5, min(r, w/2-1e-6, h/2-1e-6)); a = np.linspace(0, math.pi/2, k+1); q = []
    for i, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))): t = a+i*math.pi/2; q.append(np.c_[sx*(w/2-r)+r*np.cos(t), sz*(h/2-r)+r*np.sin(t)])
    return np.concatenate(q)
def slab(b, w, h, d, r, bev, front, side=None, back=None, c=(0, 0, 0), rot=None, k=8, uv='img', nb=5):
    """rounded slab: front face at y=-d/2 (UV 0..1 or metres), bevelled edges, back at y=+d/2"""
    side = side or front; back = back or side; bev = min(bev, d/2*.999); T = lambda V: (V if rot is None else V @ np.asarray(rot).T)+np.asarray(c, float); a = np.linspace(0, math.pi/2, nb+1)
    prof = [(bev*(1-math.sin(t)), -d/2+bev*(1-math.cos(t))) for t in a]+[(bev*(1-math.cos(t)), d/2-bev*(1-math.sin(t))) for t in a]; Rg = []
    for ins, y in prof: o = outline(w-2*ins, h-2*ins, max(r-ins, 1e-5), k); Rg.append(np.c_[o[:, 0], np.full(len(o), y), o[:, 1]])
    Rg = np.array(Rg); Rg = np.concatenate([Rg, Rg[:, :1]], 1); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Rg[len(a)], axis=0), axis=1))]); Y = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(np.array(prof), axis=0).T))])
    b.grid(T(Rg.reshape(-1, 3)).reshape(Rg.shape), side, np.stack(np.broadcast_arrays(L[None], Y[:, None]), -1), True, flip=False)
    for q, m, fl in ((Rg[0, :-1], front, 0), (Rg[-1, :-1], back, 1)):
        u = np.c_[q[:, 0]/w+.5, q[:, 2]/h+.5] if (uv == 'img' and not fl) else q[:, [0, 2]]
        ix = list(range(len(q))); ix = ix[::-1] if fl else ix; b.raw(T(q), [ix], m, u[ix], False)
def plane_img(b, w, h, r, mat, c=(0, 0, 0), rot=None, k=8):
    o = outline(w, h, r, k); V = np.c_[o[:, 0], np.zeros(len(o)), o[:, 1]]; u = np.c_[o[:, 0]/w+.5, o[:, 1]/h+.5]; V = (V if rot is None else V @ np.asarray(rot).T)+np.asarray(c, float); b.raw(V, [list(range(len(o)))], mat, u, False)
def rx(a): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def sph(b, c, r, mat, n=28, m=18, noise=0., seed=0, rot=None, sq=(1, 1, 1)):
    th = np.linspace(0, 2*math.pi, n+1); ph = np.linspace(0, math.pi, m+1); X = np.stack([np.sin(ph)[:, None]*np.cos(th), np.sin(ph)[:, None]*np.sin(th), np.broadcast_to(np.cos(ph)[:, None], (m+1, n+1))], -1)*np.asarray(sq, float)
    if noise: g = np.random.default_rng(seed); f = sum(np.sin(X @ g.normal(0, 2.2*(k+1), 3)+g.random()*6)/(k+1) for k in range(4)); X = X*(1+noise*f[..., None])
    X = X*r; X = X if rot is None else X @ np.asarray(rot).T; b.grid(X+np.asarray(c, float), mat, np.stack(np.broadcast_arrays(th[None]*r, ph[:, None]*r), -1), True, flip=False)
def lathe(b, prof, c, mat, n=96, k=6):
    """turned profile [(r, z)..]; smooth curve through the points (k subdivisions, 0 = as given)"""
    p = np.array(prof, float)
    if k:
        from scipy.interpolate import PchipInterpolator
        t = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1)+1e-6)]); s = np.unique(np.concatenate([np.linspace(t[i], t[i+1], k+1) for i in range(len(t)-1)])); p = np.c_[PchipInterpolator(t, p[:, 0])(s), PchipInterpolator(t, p[:, 1])(s)]
    p[:, 0] = np.maximum(p[:, 0], 1e-5); b.lathe(p, c, mat, n)
def noise2(sh, cell, seed, octv=3): f = G.fbm(sh[0], sh[1], cell, seed, octv); return f/(np.abs(f).max()+1e-6)
def done(b, name, grip=(0, 0, 0), **pr):
    """MB -> object with origin at the grip point"""
    ob = b.obj('prop_'+name, _col(), None); ob.data.transform(Matrix.Translation(-Vector(grip))); ob.data.update(); ob['near'] = 1; ob['prop'] = name
    for k, v in pr.items(): ob[k] = v
    return ob
def bounds(ob): V = np.empty(len(ob.data.vertices)*3, 'f4'); ob.data.vertices.foreach_get('co', V); return V.reshape(-1, 3)
def lay(ob, x=0., y=0., z=0., yaw=0., lift=0., flat=True, roll=0.):
    """put a prop down: flat=True front side up on the table, its top edge pointing away from the camera; centre at x, y; lowest point at z"""
    M = Matrix.Rotation(math.radians(yaw), 4, 'Z') @ Matrix.Rotation(math.radians(roll), 4, 'Y') @ Matrix.Rotation(math.radians((-90 if flat else 0)+lift), 4, 'X'); V = bounds(ob) @ np.array(M.to_3x3()).T; lo, hi = V.min(0), V.max(0)
    ob.matrix_world = Matrix.Translation((x-(lo[0]+hi[0])/2, y-(lo[1]+hi[1])/2, z-lo[2])) @ M; bpy.context.view_layer.update(); return ob
def onpt(ob, u, v, w, h):
    """world position of the point (u, v) in 0..1 image coordinates (v downwards) of a document of size w x h"""
    g = Vector(ob.get('mitte', (0, 0, 0))); return ob.matrix_world @ (g+Vector(((u-.5)*w, 0, (.5-v)*h)))
# ------------------------------------------------------------------ phone, computers
def handy(screen_img=None, strength=1.5, case=None, **k):
    img = k.get('screen', screen_img) or graphic('anruf'); b = MB(1); w, h, d = .0715, .1486, .0079; fr = pbr('rahmen', '#3b3e44', .3, 1., var=.1); gl = pbr('frontglas', '#050506', .05, coat=1., var=0, rvar=.02); bk = pbr('rueckglas', '#2a3038', .22, coat=.8, var=.05)
    slab(b, w, h, d, .0112, .0021, gl, fr, bk, k=14); s = screen(img, strength); plane_img(b, w-.0046, h-.0046, .0092, s, (0, -d/2-.00004, 0), k=14)
    o = np.linspace(0, 2*math.pi, 25)[:-1]; b.raw(np.c_[.0019*np.cos(o), np.full(24, -d/2-.00008), .0019*np.sin(o)+h/2-.0082], [list(range(24))], gl, np.zeros((24, 2)))
    for z in (.028, .014): b.box((w/2+.0002, 0, z+.012), (.0012, .0026, .011), fr, bevel=.0004)
    slab(b, .030, .032, .0022, .007, .0008, bk, fr, bk, c=(-.017, d/2+.0008, h/2-.021), rot=rz(180))
    for x, z in ((-.024, .061), (-.010, .061), (-.024, .047)): b.tube([(x, d/2+.0015, z), (x, d/2+.0032, z)], .0054, fr, 32); b.tube([(x, d/2+.0030, z), (x, d/2+.0034, z)], .0043, gl, 32)
    if case: slab(b, w+.0022, h+.0022, d*.82, .0122, .0025, pbr('huelle'+case, case, .55, bump=.1), c=(0, .0012, 0), k=14)
    return done(b, 'handy', (0, 0, -.018), mitte=(0, 0, .018))
def laptop(screen_img=None, winkel=108, strength=1.5, **k):
    """notebook; origin = centre of the bottom, screen faces -Y"""
    img = k.get('screen', screen_img) or graphic('folie'); b = MB(2); w, dp = .325, .225; al = pbr('alu', '#a9abb0', .42, 1., var=0, rvar=0, bump=.05, bscale=3000); key = pbr('taste', '#17181b', .5, bump=.1); kb = pbr('tastfeld', '#26282c', .6)
    slab(b, w, dp, .013, .010, .003, al, al, al, c=(0, 0, .0075), rot=rx(-90)); slab(b, w-.045, .100, .0006, .003, .0002, kb, c=(0, .035, .0141), rot=rx(-90))
    for r in range(5):
        n = 13; q = (w-.055)/n
        for i in range(n): b.box((-(w-.055)/2+(i+.5)*q+(0 if r % 2 else 0), .035+.038-r*.0185, .0150), (q-.0026, .0160, .0012), key, bevel=.0006)
    b.box((0, -.0185-.004, .0150), (.115, .0130, .0012), key, bevel=.0006); slab(b, .105, .062, .0005, .004, .0002, pbr('pad', '#9b9da2', .3, 1., var=.03), c=(0, -.070, .0141), rot=rx(-90))
    a = 180-winkel; T = rx(90-winkel); H = .212; o = np.array((0, dp/2-.004, .014)); m = o+T @ np.array((0, 0, H/2)); T2 = rx(-(winkel-90)); m = o+T2 @ np.array((0, 0, H/2))
    slab(b, w, H, .0055, .010, .0018, pbr('blende', '#0b0b0d', .15, coat=.8), al, al, c=m, rot=T2); plane_img(b, w-.012, (w-.012)*9/16, .003, screen(img, strength, True), m+T2 @ np.array((0, -.0029, .004)), T2); b.tube([(-.12, dp/2-.004, .013), (.12, dp/2-.004, .013)], .005, kb, 16)
    return done(b, 'laptop', (0, 0, 0), mitte=tuple(m+T2 @ np.array((0, -.0029, .004))), neig=winkel-90)
def monitor(screen_img=None, strength=1.5, **k):
    """desktop screen; origin = foot, screen faces -Y"""
    img = k.get('screen', screen_img) or graphic('monitor_depot'); b = MB(3); w, h = .56, .36; pl = black(); z = .33
    slab(b, w, h, .018, .008, .004, pl, pl, pl, c=(0, 0, z)); plane_img(b, w-.014, h-.020, .001, screen(img, strength, True), (0, -.0092, z+.003)); al = pbr('alu', '#a9abb0', .42, 1., var=0, rvar=0); b.box((0, .035, .17), (.055, .02, .30), al, bevel=.004); slab(b, .24, .19, .008, .02, .003, al, c=(0, .03, .004), rot=rx(-90)); b.box((.25, -.0095, z-h/2+.006), (.004, .001, .001), pbr('led', '#7dffb0', .3), bevel=.0002)
    return done(b, 'monitor', (0, 0, 0), mitte=(0, -.0092, z+.003))
# ------------------------------------------------------------------ paper
SIZES = dict(a4=(.210, .297), brief=(.176, .250), bon=(.058, None), zettel=(.076, .076), karte=(.105, .148), quer=(.210, .149), a5=(.148, .210), bild=(None, None))
def sheet(b, w, h, mat, back=None, curl=.0, wave=.0, fold=None, crumple=0., seed=1, thick=.00012, corner=None, n=72, c=(0, 0, 0), rot=None, roll=0.):
    """paper with bending: curl = arc height (m) along the height, wave = soft unevenness (m), fold = [(position 0..1 from top, angle deg), ..] crease with the parts tilted,
    crumple = fine dents (m), corner = lifted corner height, roll = receipt curl radius^-1"""
    ny = max(24, int(n*min(3, h/w))) if h > w else n; ny = min(ny, 200); s = np.linspace(0, 1, ny+1); t = np.linspace(0, 1, n+1); H = np.zeros((ny+1, n+1)); L = s*h      # s from the top
    ang = np.zeros(ny+1); Z = L.copy()
    if fold:
        fs = [f if isinstance(f, (tuple, list)) else (f, 14) for f in fold]; e = [0]+[f[0] for f in fs]+[1]; A = [0.]*(len(e)-1)
        for i in range(len(e)-1): A[i] = [fs[0][1], 0, -fs[-1][1]][min(i, 2)] if len(fs) > 1 else (fs[0][1]/2, -fs[0][1]/2)[i]
        a = np.interp(s, *zip(*[q for i in range(len(A)) for q in ((e[i]+.006, A[i]), (e[i+1]-.006, A[i]))])); ang += np.radians(a)
    if roll: ang += np.radians(roll)*np.sign(s-.5)*np.clip((np.abs(s-.5)*2-.25)/.75, 0, 1)**1.6*-1
    dy = np.gradient(L); up = np.cumsum(-np.sin(ang)*dy); Z = np.cumsum(np.cos(ang)*dy)-dy[0]; up -= up.min(); Z = Z-(Z[-1]-h)/2; H += up[:, None]
    if curl: H += curl*(np.abs(s-.5)*2)[:, None]**2.2
    if wave: H += wave*(noise2(H.shape, 26, seed, 2)*.5+.5)
    if crumple:
        g = np.random.default_rng(seed)   # facets: max of random planes gives sharp creases
        X, Y = np.meshgrid(t-.5, (s-.5)*h/w); F = np.zeros_like(X)
        for k in range(14): q = g.random(2)-.5; a = g.random()*2*math.pi; D = (X-q[0])*math.cos(a)+(Y-q[1]*h/w)*math.sin(a); F += np.abs(D)*g.normal(0, 1)*np.exp(-((X-q[0])**2+(Y-q[1]*h/w)**2)/.10)
        H += crumple*(F-F.min())/(np.ptp(F)+1e-6)
    if corner:
        X, Y = np.meshgrid(t, s); D = np.clip((X+Y-1.45)/.55, 0, 1); H += corner*D**2
    P3 = np.stack([np.broadcast_to((t-.5)*w, H.shape), -H, np.broadcast_to(h/2-Z[:, None], H.shape)], -1); uv = np.stack(np.broadcast_arrays(t[None], 1-s[:, None]), -1); T = lambda V: (V if rot is None else (V.reshape(-1, 3) @ np.asarray(rot).T).reshape(V.shape))+np.asarray(c, float)
    b.grid(T(P3), mat, uv, True, flip=False)
    if back: Q = P3.copy(); Q[..., 1] += thick; b.grid(T(Q), back, uv, True, flip=True)
def papier(img=None, size='a4', fold=None, curl=.0015, wave=.0012, crumple=0., corner=None, seed=1, kind=None, roll=0., **k):
    """any sheet: img = png; size = a4|brief|bon|zettel|karte|quer|a5 or (w, h) in m"""
    img = img or graphic('brief', handschrift=False); from PIL import Image; iw, ih = Image.open(img).size; w, h = SIZES[size] if isinstance(size, str) else size; h = h or w*ih/iw; b = MB(seed); kind = kind or ('thermo' if size == 'bon' else 'papier')
    if size == 'bon': roll = roll or 16; curl = 0
    if size == 'zettel': corner = corner if corner is not None else .006
    sheet(b, w, h, imgmat(img, kind), pbr('papierback', '#f1eee6', .75), curl, wave, fold, crumple, seed, roll=roll, corner=corner); return done(b, 'papier', (0, 0, -h/2+min(.03, h*.2)), mitte=(0, 0, h/2-min(.03, h*.2)), w=w, h=h)
def umschlag(text='Lena Berger\nLindenweg 4\n12345 Lindental', fenster=False, offen=False, farbe='#ece6d6', marke=True, groesse=390, **k):
    """marke=False: handed over in person, no stamp, the text fills the front (groesse = size of the writing, smaller for longer words)"""
    w, h = .22, .11; p = os.path.join(OUT, 'umschlag_'+G.hashlib.md5((text+farbe+'v2'+('' if marke else 'p' if groesse == 390 else f'p{groesse}')).encode()).hexdigest()[:10]+'.png')
    if not os.path.exists(p):
        os.makedirs(OUT, exist_ok=True); im = G.paper(1760, 880, G.hexc(farbe), 3, 1.5)
        if not marke: G.handwrite(im, (330, -110) if groesse == 390 else (240, round(470-1.45*groesse)), text, 'hand', groesse, (26, 38, 92), None, .95, 5); im.save(p)
    if not os.path.exists(p):
        G.handwrite(im, (560, 330), text, 'hand', 168, (26, 38, 92), None, .95, 2); d = G.ImageDraw.Draw(im); d.rectangle([1500, 70, 1690, 300], fill=(222, 214, 196), outline=(250, 248, 240), width=14); g = G.Image.open(G.foto_datei('meer')).resize((160, 200)); im.paste(g, (1515, 85)); G.stempel_auf(im, 'LINDENTAL', (1450, 190), (60, 60, 70), 60, -12).save(p)
    b = MB(1); m = pbr('kuvert', farbe, .7, bump=.2); slab(b, w, h, .0022, .002, .0009, imgmat(p), m, m)
    for q in (((-w/2, h/2), (w/2, h/2), (0, -.008)),): b.raw(np.array([(x, .00125, z) for x, z in q]), [[0, 1, 2]], m, np.zeros((3, 2)))
    if offen: b.raw(np.array([(-w/2, .001, h/2), (w/2, .001, h/2), (0, .012, h/2+.062)]), [[0, 1, 2]], m, np.zeros((3, 2)))
    return done(b, 'umschlag', (0, 0, -h/2+.02), mitte=(0, 0, h/2-.02))
def geldbuendel(b, betrag, n, seed=1, c=(0, 0, 0), spread=1.):
    g = np.random.default_rng(seed); w, h = [x/1000 for x in G.NOTE[betrag][2:]]
    for i in range(n): sheet(b, w, h, imgmat(graphic('geldschein', betrag=betrag, seed=int(seed*10+i % 4))), imgmat(graphic('geldschein', betrag=betrag, seed=int(seed*10+i % 4))), curl=.0006+.002*g.random(), wave=.0012, seed=seed*7+i, n=40, c=(c[0]+g.normal(0, .004*spread), c[1]-i*.0007, c[2]+g.normal(0, .003*spread)), rot=ry(g.normal(0, 4*spread)))
def geld(betrag=50, scheine=None, faecher=True, **k):
    """notes: betrag is split into notes, or scheine=[50, 20, ..]; fanned out, held at the lower end"""
    if scheine is None:
        scheine = []; r = int(betrag)
        for v in (200, 100, 50, 20, 10, 5):
            while r >= v and len(scheine) < 9: scheine.append(v); r -= v
        scheine = scheine or [5]
    b = MB(5); n = len(scheine)
    for i, v in enumerate(sorted(scheine, reverse=True)):
        w, h = [x/1000 for x in G.NOTE[v][2:]]; a = (i-(n-1)/2)*min(13, 60/max(n, 1))*(1 if faecher else .12); m = imgmat(graphic('geldschein', betrag=v, seed=i+1)); Rr = ry(a) @ ry(-90 if faecher else 0); c = ry(a) @ np.array((0, 0, w/2-.02 if faecher else 0)); c[1] = -i*.0012; sheet(b, w, h, m, m, curl=.002, wave=.0014, seed=i+3, n=40, c=c, rot=Rr)
    return done(b, 'geld', (0, 0, 0))
# ------------------------------------------------------------------ dishes and food
def _mug(b, c, mat, r=.041, h=.092, drink='kaffee', handle=180, rim=None, sc=1.):
    r, h = r*sc, h*sc; t = .0032*sc; c = np.asarray(c, float); lathe(b, [(0, .003), (r*.72, .003), (r*.76, 0), (r*.86, .002), (r*.95, h*.10), (r, h*.30), (r, h*.8), (r, h-.002), (r-t*.45, h), (r-t, h-.002), (r-t, h*.3), (r-t*1.5, h*.09), (r*.6, .008), (0, .007)], c, mat)
    if drink: col = dict(kaffee='#1f0f07', milchkaffee='#a87447', tee='#8a4310', wasser='#dfe8ea', suppe='#b7672a')[drink]; lathe(b, [(r-t+.0002, h*.86+.0008), (r*.86, h*.86), (0, h*.86)], c, pbr('getr_'+drink, col, .06, var=.25, rvar=.02, vscale=90, spec=.35), k=3)
    if drink == 'kaffee':   # small bubbles at the rim
        g = np.random.default_rng(3)
        for i in range(26): a = g.normal(1, .9); sph(b, c+np.array((math.cos(a)*(r-t-.0016), math.sin(a)*(r-t-.0016), h*.86+.0004)), .0005+.0009*g.random(), pbr('schaum', '#8a5a34', .2, var=.2), 10, 6)
    if handle is not None:
        a = np.linspace(-1.28, 1.28, 26); q = rz(handle); p = np.c_[r*.93+np.cos(a)*r*.70-r*.20, np.zeros(26), h*.52+np.sin(a)*h*.36]; b.tube(p @ q.T+c, .0052*sc*(1+.35*np.abs(np.linspace(-1, 1, 26))**3), mat, 20, ref=q @ np.array((0, 1., 0)))
def tasse(farbe='#e9e4d8', drink='kaffee', untertasse=False, **k):
    b = MB(1); m = china(farbe); z = .012 if untertasse else 0; _mug(b, (0, 0, z), m, drink=drink)
    if untertasse: lathe(b, [(0, .004), (.03, .003), (.034, 0), (.038, .002), (.066, .012), (.0745, .0165), (.0752, .0178), (.074, .0184), (.062, .0145), (.034, .0075), (0, .0075)], (0, 0, 0), m)
    return done(b, 'tasse', (-.062, 0, .048+z), mitte=(.062, 0, 0))
def glas(drink='wasser', **k):
    b = MB(1); r, h = .034, .125; g = glass(); lathe(b, [(0, .001), (r*.8, .0005), (r*.88, .003), (r*.95, h*.4), (r, h-.001), (r-.0008, h), (r-.0018, h-.001), (r*.9, h*.4), (r*.8, .014), (0, .011)], (0, 0, 0), g)
    if drink: lathe(b, [(0, .0112), (r*.795, .0142), (r*.899, h*.4), (r*.93, h*.72), (r*.90, h*.715), (0, h*.715)], (0, 0, 0), glass('getr'+drink, dict(wasser=(.96, .98, 1), saft=(.95, .55, .08), wein=(.35, .01, .03), cola=(.12, .04, .02))[drink]))
    return done(b, 'glas', (0, 0, .055))
def _plate(b, c, r=.135, mat=None): lathe(b, [(0, .004), (r*.55, .004), (r*.60, 0), (r*.64, .002), (r*.80, .010), (r*.97, .0195), (r, .0225), (r*.99, .0242), (r*.95, .0225), (r*.74, .0125), (r*.66, .0075), (0, .0072)], c, mat or china(), 128)
@cached
def food(name, a, b_, c_=None, rough=.35, scale=60, bump=.6, dist=.0012, sss=.25, coat=.2, wet=.0, stripes=None):
    """organic surface: three colours by noise, bump, subsurface, moist highlights; stripes = grill marks (spacing m)"""
    m, n = new_mat('p_food_'+name); ps = n('ShaderNodeTexCoord').outputs['Object']; t = n.noise(ps, scale, 6, .68, .6); t2 = n.noise(ps, scale*3.1, 5, .7); c = n.mix(n.ramp(t, .34, .66), srgb(a), srgb(b_)); c = n.mix(n.ramp(t2, .52, .72), c, srgb(c_ or b_)); h = n.m('ADD', n.m('MULTIPLY', t, .7), n.m('MULTIPLY', t2, .5))
    if stripes:
        s = n('ShaderNodeSeparateXYZ', None, _0=n.add(ps, n.scale(n('ShaderNodeTexNoise', None, Vector=ps, Scale=45).outputs[1], .004))).outputs; q = n.m('ADD', n.m('MULTIPLY', s[0], .80), n.m('MULTIPLY', s[1], .6)); w = n.m('ABSOLUTE', n.m('SUBTRACT', n.m('FRACT', n.m('DIVIDE', q, stripes)), .5)); g = n.m('MULTIPLY', n.ramp(w, .06, .15, 1, 0), n.ramp(t2, .30, .52, .25, 1)); c = n.mix(g, c, srgb('#140a06')); h = n.m('SUBTRACT', h, n.m('MULTIPLY', g, .7))
    finish(n, P(n, Base_Color=c, Roughness=n.ramp(t2, .3, .7, max(.05, rough-.16), rough+.16), Normal=n.bump(h, dist, bump), Subsurface_Weight=sss, Subsurface_Radius=(.004, .0018, .0009), Subsurface_Scale=1., Coat_Weight=coat, Coat_Roughness=.12)); return m
def _steak_piece(b, c, a, bb, h, mat, seed=1, rot=None, cut=None):
    """flat organic slab: polar height field, closed below"""
    n, m = 140, 26; th = np.linspace(0, 2*math.pi, n+1); g = np.random.default_rng(seed); ph = g.random(5)*6; Rt = 1+.10*np.cos(th+ph[0])+.07*np.cos(2*th+ph[1])+.035*np.cos(3*th+ph[2])+.02*np.cos(5*th+ph[3])+.010*np.cos(11*th+ph[4]); s = np.linspace(0, 1, m); top = []
    for q, sg in ((s, 1), (s[::-1], -1)):
        k = q[:, None]*Rt; z = np.sqrt(np.clip(1-q**5, 0, 1))[:, None]; X = np.stack([k*np.cos(th)*a, k*np.sin(th)*bb, np.broadcast_to(z*(h if sg > 0 else -h*.35), k.shape)], -1)
        if sg > 0: X[..., 2] += h*.13*(np.sin(X[..., 0]*95+seed)*np.cos(X[..., 1]*80+1)+.6*np.sin(X[..., 0]*190+X[..., 1]*160))*z
        top.append(X)
    X = np.concatenate(top); X = X if rot is None else X @ np.asarray(rot).T; b.grid(X+np.asarray(c, float), mat, X[..., :2], True, flip=False)
@cached
def fleisch():
    """cut face of a medium steak: uv.x = 0 centre .. 1 crust"""
    m, n = new_mat('p_fleisch'); s = n('ShaderNodeSeparateXYZ', None, _0=uvn(n)).outputs; ps = n('ShaderNodeTexCoord').outputs['Object']; fib = n.noise(n.scale(ps, (1, 1, .35)), 420, 4, .6, .4); big = n.noise(ps, 130, 3); r = n.m('ADD', s[0], n.m('MULTIPLY', n.m('SUBTRACT', big, .5), .22))
    c = n.mix(n.ramp(r, .35, .80), srgb('#a0323a'), srgb('#b06a5c')); c = n.mix(n.ramp(r, .74, .92), c, srgb('#7d5340')); c = n.mix(n.ramp(r, .94, 1.0), c, srgb('#2b150c')); c = n.mix(n.ramp(fib, .45, .75, 0, .5), c, n.mix(1, c, (.55, .42, .42), 'MULTIPLY')); c = n.mix(n.ramp(n.noise(ps, 210, 2), .66, .72, 0, .55), c, srgb('#e6c0a8'))
    finish(n, P(n, Base_Color=c, Roughness=.52, Normal=n.bump(fib, .0004, .5), Specular_IOR_Level=.3, Subsurface_Weight=.25, Subsurface_Radius=(.004, .0015, .0010), Subsurface_Scale=1., Coat_Weight=0.)); return m
def _steak_loft(b, x0, x1, a, bb, h, crust, T, seed=1):
    """piece of a steak between x0 and x1 (cut faces show the inside); T = function placing local points"""
    nt = 90; t = np.linspace(0, 2*math.pi, nt+1); xs = np.linspace(x0, x1, max(6, int((x1-x0)/.0018))); g = np.random.default_rng(seed); f = g.random(6)*6; S = []
    for x in xs:
        q = np.clip(1-abs(x/a)**2.6, 0, 1)**.5; yw = bb*q*(1+.08*math.sin(x*70+f[0])+.05*math.sin(x*150+f[1])); zh = h*.5*q**.45*(1+.10*math.sin(x*110+f[2])); c, s = np.cos(t), np.sin(t); y = yw*np.sign(c)*np.abs(c)**.72+.006*math.sin(x*45+f[3])*q; z = zh*np.sign(s)*np.abs(s)**.62*(1+.07*np.sin(y*150+x*90+f[4])+.05*np.sin(y*330-x*210+f[5]))+h*.5; S.append(np.c_[np.full(nt+1, x)+.0006*np.sin(t*5+x*300), y, z])
    S = np.array(S); b.grid(T(S.reshape(-1, 3)).reshape(S.shape), crust, S[..., :2], True, flip=True); fm = fleisch()
    for e, fl in ((0, True), (-1, False)):
        if abs((x0, x1)[e]) > a*.97: continue
        R_ = S[e]; m = R_.mean(0); k = np.linspace(0, 1, 14); X = m+k[:, None, None]*(R_-m); X[..., 0] += (.0007*np.sin(X[..., 1]*400)*np.sin(X[..., 2]*500))*(1-k[:, None]**4); b.grid(T(X.reshape(-1, 3)).reshape(X.shape), fm, np.stack([np.broadcast_to(k[:, None], X.shape[:2]), np.zeros(X.shape[:2])], -1), True, flip=not fl)
def _leaf(b, c, L, W, mat, rot, seed, ruf=.22, cup_=.35, arch=.5):
    n, m = 30, 22; u = np.linspace(0, 1, n)[:, None]; v = np.linspace(-1, 1, m)[None]; g = np.random.default_rng(seed); wd = W*np.sin(np.clip(u*1.02+.03, 0, 1)*math.pi)**.55*(.55+.5*u); e = np.abs(v)**2.2
    x = v*wd*(1-.10*e); rf = ruf*W*e*(np.sin(u*17+g.random()*6+v*2)+.6*np.sin(u*31+g.random()*6))*np.clip(u*2.5, 0, 1); z = cup_*W*np.abs(v)**1.7+rf-arch*L*(u-.35)**2; y = u*L+.12*W*e*np.sin(u*23+g.random()*6)
    X = np.stack(np.broadcast_arrays(x, y, z), -1); b.grid(X @ np.asarray(rot).T+np.asarray(c, float), mat, np.stack(np.broadcast_arrays(v*.5+.5, u), -1), True)
@cached
def leafmat(name, col, rib='#d8e0a8', edge=None):
    m, n = new_mat('p_blatt_'+name); s = n('ShaderNodeSeparateXYZ', None, _0=uvn(n)).outputs; ps = n('ShaderNodeTexCoord').outputs['Object']; d = n.m('ABSOLUTE', n.m('SUBTRACT', s[0], .5)); t = n.noise(ps, 90, 5)
    ve = n.m('SINE', n.m('ADD', n.m('MULTIPLY', s[1], 62), n.m('MULTIPLY', d, -58))); vein = n.ramp(ve, .86, 1); c = n.mix(n.ramp(t, .3, .7), srgb(col), [x*.55 for x in srgb(col)[:3]]); c = n.mix(n.m('MULTIPLY', vein, .45), c, srgb(rib))
    if edge: c = n.mix(n.ramp(d, .22, .47), c, srgb(edge))
    c = n.mix(n.m('MAXIMUM', n.m('MULTIPLY', n.ramp(d, .015, .11, 1, 0), n.ramp(s[1], .55, 1, 1, .2)), n.ramp(s[1], .0, .34, .95, 0)), c, srgb(rib)); a = P(n, Base_Color=c, Roughness=.26, Normal=n.bump(n.m('ADD', n.noise(ps, 160, 3), n.m('MULTIPLY', vein, -.5)), .0012, .7), Coat_Weight=.35, Coat_Roughness=.1)
    finish(n, n('ShaderNodeMixShader', None, _0=.32, _1=a, _2=n('ShaderNodeBsdfTranslucent', None, Color=c))); return m
def hair_strand(b, a, e, seed=2, r=.00030, col='#120a06', amp=.010):
    """a single hair from a to e (x, y), draped over everything already in the builder b"""
    from mathutils.bvhtree import BVHTree
    o = b.obj('tmp_haar', _col()); bvh = BVHTree.FromPolygons([v.co.copy() for v in o.data.vertices], [tuple(q.vertices) for q in o.data.polygons]); me = o.data; bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
    g = np.random.default_rng(seed); t = np.linspace(0, 1, 160); a, e = np.array(a, float), np.array(e, float); d = e-a; q = np.array((-d[1], d[0]))/np.linalg.norm(d); w = amp*(np.sin(t*5.2+g.random()*2)*(.5+.6*t)+.35*np.sin(t*13+g.random()*6)); xy = a+t[:, None]*d+w[:, None]*q
    z = np.array([(h[0].z if (h := bvh.ray_cast(Vector((x, y, .3)), Vector((0, 0, -1))))[0] else 0.) for x, y in xy]); k = 9; m = np.array([z[max(0, i-k):i+k+1].max() for i in range(160)]); f = np.hanning(2*k+1); m = np.convolve(np.pad(m, k, 'edge'), f/f.sum(), 'valid')
    b.tube(np.c_[xy, np.maximum(m, z)+r*1.3], r, pbr('haar', col, .3, coat=.3), 8)
def teller_steak(haar=False, beilage='pommes', **k):
    """steak plate. beilage pommes|kartoffeln; haar=True: a long dark hair from the meat to the rim"""
    b = MB(4); _plate(b, (0, 0, 0)); g = np.random.default_rng(4); z = .0075
    st = food('steak', '#3b1c0e', '#6b3819', '#1f0c06', .46, 120, 1., .0024, .06, .18, stripes=.0165); o = np.array((-.024, -.030, z+.0005)); Q = rz(14); A, B_, H = .078, .044, .023
    _steak_loft(b, -A*.995, .010, A, B_, H, st, lambda V: V @ Q.T+o, 3)
    for i in range(4):     # slices, leaning on each other
        xa = .012+i*.0125; W_ = .0112; c0 = np.array((xa+W_/2, 0, 0)); K = ry(30+5*i) @ rz(g.normal(0, 3)); _steak_loft(b, xa, xa+W_, A, B_, H, st, lambda V, c0=c0, K=K, i=i: ((V-c0) @ K.T+c0+(.004+i*.0065, -.001*i, .0050-.0002*i)) @ Q.T+o, 3)
    ju = pbr('sauce', '#3a1508', .07, coat=.8, var=.4); _steak_piece(b, (-.004, -.034, z+.0002), .088, .056, .0012, ju, 9)
    b.box((-.048, -.032, z+.0265), (.017, .015, .0065), food('butter', '#ecd078', '#f3e0a0', None, .25, 30, .2, .0006, .5, .4), rot=rz(28) @ rx(4), bevel=.0025)
    for i in range(16): p = np.array((-.048, -.032, z+.0302))+g.normal(0, 1, 3)*(.0045, .0045, .0003); b.box(p, (.0022, .0009, .0003), pbr('kraut', '#3c6a24', .4), rot=rz(g.random()*180), bevel=.0001)
    if beilage == 'pommes':
        fr = food('pommes', '#e0a545', '#c67f26', '#f0c870', .42, 80, .7, .0010, .35, .15)
        for i in range(46): q = g.normal(0, 1, 2)*(.030, .019)+(.030, .062); lv = max(0, 1-np.hypot((q[0]-.03)/.055, (q[1]-.062)/.038)); q = np.clip(q, (-.062, .018), (.085, .098)); b.box((q[0], q[1], z+.006+lv*.030*g.random()+.004*lv), (.052+.022*g.random(), .0085, .0085), fr, rot=rz(g.random()*180) @ ry(g.normal(0, 13)) @ rx(g.random()*90), bevel=.0014)
    else:
        kt = food('kartoffel', '#d99a3c', '#b8701f', '#efc873', .35, 55, .6, .001, .4, .3)
        for i in range(9): a = i*2.4; r = .010+.012*math.sqrt(i); sph(b, (.035+r*1.5*math.cos(a), .058+r*math.sin(a), z+.014+(.014 if i < 3 else 0)), .017, kt, noise=.05, seed=i, sq=(1.2, .9, .85), rot=rz(i*50))
    bo = food('bohne', '#3f6f22', '#5c8f34', '#2f5418', .3, 60, .3, .0006, .25, .35)
    for i in range(11): t = np.linspace(0, 1, 14); q = np.c_[t*.075-.0375, .006*np.sin(t*3+i), np.full(14, 0)] @ rz(68+g.normal(0, 9)).T; b.tube(q+np.array((.072+(i % 4)*.0078-.012, -.018+g.normal(0, .004), z+.0045+(i//4)*.0068)), .0036*np.sin(np.linspace(.35, math.pi-.35, 14))**.4, bo, 12)
    to = food('tomate', '#b3160c', '#c92a14', '#8f0e08', .12, 25, .1, .0004, .35, .9)
    for x, y in ((.086, .036), (.098, .014)): sph(b, (x, y, z+.0145), .0135, to, 36, 24, sq=(1, 1, .92)); b.box((x, y, z+.0272), (.012, .0022, .001), pbr('kraut', '#3c6a24', .4), rot=rz(40), bevel=.0004); b.box((x, y, z+.0275), (.012, .0022, .001), pbr('kraut', '#3c6a24', .4), rot=rz(100), bevel=.0004)
    if haar: hair_strand(b, (-.052, -.018), (-.018, -.112))
    return done(b, 'teller_steak', (-.12, 0, .015), mitte=(.12, 0, 0))
def teller_salat(haar=False, **k):
    """mixed salad in a bowl; haar=True: a long dark hair from the salad over the rim"""
    b = MB(6); g = np.random.default_rng(6); r = .105; lathe(b, [(0, .004), (.045, .004), (.048, 0), (.054, .002), (r*.80, .026), (r*.97, .050), (r, .056), (r*.985, .0575), (r*.95, .054), (r*.77, .030), (.05, .009), (0, .008)], (0, 0, 0), china(), 128)
    mats = [leafmat('kopf', '#6f9a2c'), leafmat('dunkel', '#345f1e', '#a9c07a'), leafmat('lollo', '#587d28', '#c9d692', '#5a1420'), leafmat('hell', '#a9bd55', '#eef0cf')]
    for i in range(44):
        a = i*2.39996; q = math.sqrt((i+.5)/44)*.070; L = .044+.022*g.random(); b_ = g.random(); _leaf(b, (q*math.cos(a), q*math.sin(a), .034+.026*(1-(q/.09)**2)+.008*b_), L, .026+.010*g.random(), mats[i % 4], rz(math.degrees(a)-90+g.normal(0, 55)) @ rx(-6+g.normal(0, 16)) @ ry(g.normal(0, 26)), i+3)
    to = food('tomate', '#b3160c', '#c92a14', '#8f0e08', .12, 25, .1, .0004, .35, .9); cu = graphic_cucumber()
    for x, y, z in ((.040, -.030, .066), (-.045, .012, .070), (.012, .050, .066), (.058, .026, .060)): sph(b, (x, y, z), .0145, to, 36, 24, sq=(1, 1, .93)); b.box((x-.002, y-.004, z+.0133), (.010, .002, .0008), pbr('kraut', '#3c6a24', .4), rot=rz(30) @ rx(18), bevel=.0003)
    for i, (x, y, z, a, e) in enumerate(((-.018, -.045, .068, 10, 24), (.004, -.056, .062, 60, 20), (-.050, -.030, .064, 100, -22), (.030, .020, .078, 20, 14), (-.012, .030, .080, 200, -12))): slab(b, .037, .037, .0032, .0184, .0004, imgmat(cu, 'plastik'), pbr('gurke', '#274a1a', .3), c=(x, y, z), rot=rz(a) @ rx(-90+e), k=16)
    on = pbr('zwiebel', '#a8577f', .2, coat=.5, var=.5, vscale=120, sss=.3)
    for i in range(6): t = np.linspace(0, 2*math.pi, 40); a = g.random()*6; q = .055*math.sqrt(g.random()); b.tube((np.c_[np.cos(t)*.014, np.sin(t)*.012, .001*np.sin(3*t)] @ (rx(g.normal(0, 22)) @ ry(g.normal(0, 22))).T)+(q*math.cos(a), q*math.sin(a), .0775+.004*g.random()), .0011, on, 8, caps=False)
    if haar: hair_strand(b, (-.012, .008), (.030, -.104), 4, .00042)
    return done(b, 'teller_salat', (-r, 0, .04), mitte=(r, 0, 0))
def graphic_cucumber():
    p = os.path.join(OUT, 'gurke2.png')
    if not os.path.exists(p):
        os.makedirs(OUT, exist_ok=True); n = 512; yy, xx = np.mgrid[-1:1:n*1j, -1:1:n*1j]; r = np.hypot(xx, yy); th = np.arctan2(yy, xx); base = np.array((206, 222, 146)); a = np.full((n, n, 3), base, float); a += (G.fbm(n, n, 60, 1)*5)[..., None]; core = np.clip((.56+.03*np.cos(3*th)-r)*12, 0, 1)[..., None]; a = a*(1-core*.5)+np.array((160, 188, 92))*core*.5
        for i in range(27): t = i*2*math.pi/27+.05*math.sin(i*7); q = .40+.06*math.sin(i*5); dx = (xx-q*math.cos(t))*math.cos(t)+(yy-q*math.sin(t))*math.sin(t); dy = -(xx-q*math.cos(t))*math.sin(t)+(yy-q*math.sin(t))*math.cos(t); m = np.clip((1-np.hypot(dx/.085, dy/.030))*4, 0, 1)[..., None]; a = a*(1-m*.8)+np.array((240, 238, 204))*m*.8
        e = np.clip((r-.90)*18, 0, 1)[..., None]; a = a*(1-e)+np.array((62, 104, 40))*e; cv2.imwrite(p, a[..., ::-1].clip(0, 255).astype('u1'))
    return p
def tablett(belegt=False, **k):
    b = MB(1); r = .17; m = pbr('tablett', '#23201d', .38, bump=.3, bscale=900); lathe(b, [(0, .002), (r*.95, .002), (r, .006), (r+.004, .020), (r+.002, .0215), (r-.003, .020), (r-.006, .007), (r*.93, .0045), (0, .0045)], (0, 0, 0), m)
    if belegt: _mug(b, (-.05, .03, .0045), china(), sc=.85); _mug(b, (.06, .02, .0045), china(), sc=.85); lathe(b, [(0, .0005), (.03, 0), (.031, .10), (.030, .1005), (.0292, .10), (.028, .01), (0, .008)], (0, -.07, .0045), glass())
    return done(b, 'tablett', (0, 0, 0))
# ------------------------------------------------------------------ small things
def schluessel(anhaenger=None, n=2, **k):
    """key ring; anhaenger = text on a paper tag"""
    b = MB(1); g = np.random.default_rng(2); t = np.linspace(0, 2*math.pi, 48); b.tube(np.c_[.0125*np.cos(t), .0006*np.sin(t*.5), .0125*np.sin(t)], .0009, steel(), 12, caps=False)
    for j in range(n):
        m = (steel(), brass(), pbr('nickel', '#cfccc4', .2, 1., var=.2))[j % 3]; a = (-16, 17, 48)[j % 3]; Q = ry(a); c0 = Q @ np.array((0, 0, -.0265)); c0[1] = -.0012+.0026*j; T = lambda x: Q @ np.asarray(x, float)+c0
        o = np.linspace(0, 2*math.pi, 41); out = np.c_[.0125*np.cos(o)*(1+.05*np.cos(2*o)), .0118*np.sin(o)]; inn = np.c_[.0036*np.cos(o), .0036*np.sin(o)+.0062]; hd = .0011; rings = [(inn, -hd), (inn*1+(out-inn)*.05, -hd-.0002), (inn+(out-inn)*.93, -hd-.0002), (out, -hd), (out, hd), (inn+(out-inn)*.93, hd+.0002), (inn*1+(out-inn)*.05, hd+.0002), (inn, hd), (inn, -hd)]
        Pn = np.array([np.c_[q[:, 0], np.full(41, y), q[:, 1]] for q, y in rings]); b.grid((Pn.reshape(-1, 3) @ Q.T+c0).reshape(Pn.shape), m, None, True, flip=True)
        b.box(T((0, 0, -.0265)), (.0078, .0020, .034), m, rot=Q, bevel=.0004); b.box(T((-.0008, -.0010, -.0265)), (.0016, .0006, .033), pbr('nut', '#55565a', .4, 1.), rot=Q, bevel=.0002)
        for i in range(6): b.box(T((.0040, 0, -.0155-i*.0044)), (.0012+.0030*g.random(), .0019, .0026), m, rot=Q @ ry(45), bevel=.0003)
    if anhaenger:
        p = graphic('klingelschild', name=anhaenger, hand=True, w=900, h=420); Q = ry(-52); c0 = Q @ np.array((0, 0, -.0400)); c0[1] = .004; slab(b, .024, .052, .0022, .005, .0009, pbr('anh', '#2d5d8f', .35, coat=.3), c=c0, rot=Q); plane_img(b, .044, .0185, .001, imgmat(p, 'karte'), c0+(0, -.00115, 0), Q @ ry(90))
    return done(b, 'schluessel', (0, 0, 0), mitte=(0, 0, -.03))
def paket(an='Lena Berger', strasse='Lindenweg 4', ort='12345 Lindental', w=.30, h=.16, d=.22, etikett=None, hinweis=None, beschaedigt=False, filzstift=None, **k):
    """parcel: label on top; origin = centre of the bottom.  filzstift='Küche': moving box, felt pen on all four sides instead of the label"""
    b = MB(1); m = cardboard(); n = 34; g = noise2((n+1, n+1), 9, 4)
    def face(o, u, v, uw, vw):
        s = np.linspace(0, 1, n+1); S, T = np.meshgrid(s, s, indexing='ij'); e = np.minimum(np.minimum(S, 1-S)*uw, np.minimum(T, 1-T)*vw); rd = .0035; dn = np.where(e < rd, rd-np.sqrt(np.clip(rd**2-(rd-e)**2, 0, None)), 0); nr = np.cross(u, v); bl = (.0035+(.010 if beschaedigt else 0))*np.sin(S*math.pi)*np.sin(T*math.pi)*(.5+.5*g)
        X = np.asarray(o, float)+S[..., None]*uw*np.asarray(u, float)+T[..., None]*vw*np.asarray(v, float)+(bl-dn)[..., None]*nr; b.grid(X, m, np.stack([S*uw, T*vw], -1), True)
    x, y = w/2, d/2; face((-x, -y, 0), (1, 0, 0), (0, 0, 1), w, h); face((x, -y, 0), (0, 1, 0), (0, 0, 1), d, h); face((x, y, 0), (-1, 0, 0), (0, 0, 1), w, h); face((-x, y, 0), (0, -1, 0), (0, 0, 1), d, h); face((-x, y, 0), (1, 0, 0), (0, -1, 0), w, d); tw_ = .05
    seam = pbr('naht', '#3a2a1a', .9)
    for s in (-1, 1): face((-x, -y if s < 0 else .0006, h), (1, 0, 0), (0, 1, 0), w, y-.0006)
    b.box((0, 0, h-.004), (w-.01, .003, .004), seam, bevel=.0002); tp = pbr('klebeband', '#a87b45', .16, coat=.9, var=.12, rvar=.05, vscale=140); q = np.linspace(-x-.0004, x+.0004, 60); zz = h+.0044+.0004*np.sin(q*160); path = np.c_[np.r_[[-x-.0008]*8, q, [x+.0008]*8], np.r_[np.linspace(h-.06, h-.003, 8), zz, np.linspace(h-.003, h-.06, 8)]]; path[8:12, 1] -= np.array((.0036, .0018, .0008, .0002)); path[-12:-8, 1] -= np.array((.0002, .0008, .0018, .0036)); Y = np.linspace(-tw_/2, tw_/2, 9); X = np.stack([np.broadcast_to(path[:, :1], (len(path), 9)), np.broadcast_to(Y, (len(path), 9)), np.broadcast_to(path[:, 1:], (len(path), 9))], -1); b.grid(X, tp, None, True)
    if filzstift:
        q = os.path.join(OUT, f"filz_{G.hashlib.md5(filzstift.encode()).hexdigest()[:10]}.png")
        if not os.path.exists(q): im = G.Image.new('RGB', (900, 420), (255, 255, 255)); G.handwrite(im, (70, 20), filzstift, 'hand', min(300, int(1700/len(filzstift))), (20, 20, 24), None, 1., 3); a = im.convert('L').point(lambda v: 255-v); o = G.Image.new('RGBA', im.size, (24, 22, 22, 0)); o.putalpha(a); os.makedirs(OUT, exist_ok=True); o.save(q)
        fm = bpy.data.materials.new('filzstift'); fm.use_nodes = True; nt = fm.node_tree; bs = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = bpy.data.images.load(q); ti.extension = 'CLIP'; nt.links.new(ti.outputs['Alpha'], bs.inputs['Alpha']); bs.inputs['Base Color'].default_value = (.012, .011, .012, 1); bs.inputs['Roughness'].default_value = .6
        for a, L_, o_ in ((0, w, y), (180, w, y), (90, d, x), (-90, d, x)): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); W_ = L_*.72; H_ = W_*.467; b.quad([(c*u+s*(o_+.008), s*u-c*(o_+.008), v) for u, v in ((-W_/2, h*.52-H_/2), (W_/2, h*.52-H_/2), (W_/2, h*.52+H_/2), (-W_/2, h*.52+H_/2))], fm, [(0, 0), (1, 0), (1, 1), (0, 1)])
        return done(b, 'paket', (0, 0, 0))
    p = etikett or graphic('etikett', an=an, strasse=strasse, ort=ort, hinweis=hinweis); L = .15 if w > .22 else w*.6; sheet(b, L, L*2/3, imgmat(p, 'aufkleber'), None, wave=.0004, c=(w*.10, -d*.27, h+.0052), rot=rz(-3) @ rx(-90), n=40)
    return done(b, 'paket', (0, 0, 0), etik=(w*.10, -d*.27, h+.005))
def papiertuete(w=.26, h=.34, d=.12, aufdruck=None, farbe='#b98f61', **k):
    """paper carrier bag with twisted handles; origin at the handles"""
    b = MB(1); m = pbr('tuete'+farbe, farbe, .75, var=.12, bump=.5, bscale=700, vscale=14); g = np.random.default_rng(3); nz, nu = 60, 64; z = np.linspace(0, 1, nz); per = [(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)]; X = np.zeros((nz, nu*4+1, 3))
    N = [noise2((nz, nu), 14, 5+i) for i in range(4)]
    for i in range(4):
        p, q = np.array(per[i]), np.array(per[(i+1) % 4]); t = np.linspace(0, 1, nu, endpoint=False); e = (q-p)/np.linalg.norm(q-p); nr = np.array((e[1], -e[0])); L = np.linalg.norm(q-p); xy = p+t[:, None]*(q-p); bulge = np.sin(t*math.pi)[None]*(.010*np.sin(z*math.pi*.9+.2)[:, None]); gus = -(.030*np.clip(1-np.abs(t-.5)*2, 0, 1))[None]*z[:, None]**1.5 if i % 2 else 0; off = bulge+gus+.0045*N[i]*np.sin(t*math.pi)[None]; X[:, i*nu:(i+1)*nu, :2] = xy[None]+off[..., None]*nr; X[:, i*nu:(i+1)*nu, 2] = z[:, None]*h
    X[:, -1] = X[:, 0]; b.grid(X, m, np.stack(np.broadcast_arrays(np.linspace(0, 2*(w+d), nu*4+1)[None], z[:, None]*h), -1), True); Y = X*np.array((.994, .99, 1)); b.grid(Y, m, None, True, flip=True); b.quad([(-w/2, d/2, .001), (w/2, d/2, .001), (w/2, -d/2, .001), (-w/2, -d/2, .001)], m)
    for s in (-1, 1): t = np.linspace(0, math.pi, 60); q = np.c_[-np.cos(t)*w*.19, np.full(60, s*(d/2-.004))*(1-.55*np.sin(t)), h-.03+np.sin(t)**.7*.115]; b.tube(q+.0006*np.c_[np.sin(t*60), np.cos(t*60), 0*t], .0022, m, 10); b.box((0, s*(d/2-.0035), h-.030), (w*.52, .0012, .038), m, bevel=.0004)
    if aufdruck: plane_img(b, w*.72, w*.36, .001, imgmat(aufdruck, 'papier'), (0, -d/2-.0125, h*.5))
    return done(b, 'papiertuete', (0, 0, h+.08))
def ordner(text='Rechnungen', farbe='#27425f', **k):
    b = MB(1); w, h, d = .075, .318, .285; m = pbr('ordner'+farbe, farbe, .5, bump=.5, bscale=900, var=.15); b.box((0, 0, h/2), (w, d, h), m, bevel=.003); p = graphic('klingelschild', name=text, hand=True, w=1200, h=420); plane_img(b, .165, .055, .001, imgmat(p, 'karte'), (0, -d/2-.0004, h*.60), ry(90)); t = np.linspace(0, 2*math.pi, 40); b.tube(np.c_[.0125*np.cos(t), np.full(40, -d/2-.0006), .0125*np.sin(t)+.05], .0022, steel(), 10, caps=False); return done(b, 'ordner', (0, 0, h*.5))
def stift(farbe='#1d3a7a', offen=True, **k):
    """ball pen, tip down (-Z); origin where the fingers hold it"""
    b = MB(1); m = pbr('stift'+farbe, farbe, .22, coat=.6); lathe(b, [(0, 0), (.0005, .0004), (.0009, .004), (.0019, .010)], (0, 0, 0), steel(), 24); lathe(b, [(.0020, .010), (.0040, .024), (.0046, .032), (.0046, .085), (.0046, .118)], (0, 0, 0), m, 32); lathe(b, [(.0047, .078), (.0050, .079), (.0050, .083), (.0047, .084)], (0, 0, 0), steel(), 32, 0); lathe(b, [(.0046, .118), (.0044, .130), (.003, .132), (.0022, .133), (.0022, .139), (0, .1395)], (0, 0, 0), steel(), 32, 2); b.box((0, -.0062, .112), (.003, .0012, .040), steel(), bevel=.0005); return done(b, 'stift', (0, 0, .028))
def kalender(img=None, **k):
    """wall calendar with spiral binding, back at y=0; k -> kalenderblatt()"""
    img = img or graphic('kalenderblatt', **k); w, h = .297, .42; b = MB(1); sheet(b, w, h, imgmat(img, 'karte'), pbr('papierback', '#f1eee6', .75), wave=.003, curl=0, corner=.012, n=60, c=(0, -.004, 0)); slab(b, w, h*.995, .0016, .001, .0004, pbr('pappe_grau', '#8d8a84', .8), c=(0, -.001, 0)); wi = pbr('spirale', '#1b1b1e', .3, .6)
    for i in range(34):
        x = -w/2+.012+i*(w-.024)/33
        if abs(x) < .014: continue
        t = np.linspace(-.5, 4.9, 16); b.tube(np.c_[np.full(16, x), -.0040-.0062*np.cos(t)*.9, h/2-.001+.0062*np.sin(t)], .0006, wi, 6)
    t = np.linspace(0, math.pi, 20); b.tube(np.c_[.012*np.cos(t), np.full(20, -.003), h/2+.004+.016*np.sin(t)], .0009, wi, 8); b.tube([(0, .004, h/2+.0185), (0, -.012, h/2+.0195)], .0012, steel(), 12); return done(b, 'kalender', (0, 0, 0), w=w, h=h)
def schild(img=None, w=.42, h=.28, **k):
    """cardboard sign, held at the lower edge"""
    img = img or graphic('schild', **k); b = MB(1); m = cardboard(); sheet(b, w, h, imgmat(img, 'pappe'), None, wave=.004, curl=.003, n=50, c=(0, -.0022, 0)); sheet(b, w, h, m, None, wave=.004, curl=.003, n=50, rot=rz(180), c=(0, .0022, 0)); 
    for a, L, s in ((0, w, (0, -h/2)), (0, w, (0, h/2)), (1, h, (-w/2, 0)), (1, h, (w/2, 0))): b.box((s[0], -.003, s[1]), (L, .006, .0015) if not a else (.0015, .006, L), m, bevel=.0004)
    return done(b, 'schild', (0, 0, -h/2+.03), mitte=(0, 0, h/2-.03))
def keksdose(farbe='#8e2f2c', offen=True, kekse=9, text='Kekse', **k):
    """round biscuit tin, lid leaning beside it when offen"""
    b = MB(3); g = np.random.default_rng(3); r, h = .098, .072; m = pbr('dose'+farbe, farbe, .24, .55, coat=.5, var=.12); gm = brass(); lathe(b, [(0, .001), (r-.004, .001), (r, .004), (r, h-.006), (r+.0012, h-.003), (r, h), (r-.0012, h-.002), (r-.0012, .004), (0, .003)], (0, 0, 0), m, 128, 2)
    for z in (.010, h-.012): lathe(b, [(r+.0002, z-.002), (r+.0008, z), (r+.0002, z+.002)], (0, 0, 0), gm, 128, 2)
    im = graphic('klingelschild', name=text, hand=True, w=900, h=420); a = np.linspace(-.42, .42, 30); q = np.stack([np.broadcast_to((r+.0007)*np.sin(a), (8, 30)), np.broadcast_to(-(r+.0007)*np.cos(a), (8, 30)), np.broadcast_to(np.linspace(.055, .017, 8)[:, None], (8, 30))], -1); b.grid(q, imgmat(im, 'karte'), np.stack(np.broadcast_arrays(np.linspace(0, 1, 30)[None], np.linspace(1, 0, 8)[:, None]), -1), True)
    if offen:
        lc = np.array((.135, .055, .098)); prof = np.array([(0, 0), (r*.9, 0), (r+.002, .002), (r+.003, .016), (r+.001, .0165), (r, .004), (0, .002)]); t = np.linspace(0, 2*math.pi, 129); X = np.stack([prof[:, :1]*np.cos(t), prof[:, :1]*np.sin(t), np.repeat(prof[:, 1:], 129, 1)], -1) @ (rz(-35) @ rx(72)).T; b.grid(X+lc-(0, 0, X[..., 2].min()+lc[2]), m, None, True, flip=True)
        pap = pbr('backpapier', '#e6dcc8', .6, bump=.3); t = np.linspace(0, 2*math.pi, 200); X = np.stack([np.stack([(r-.004-.010*q)*np.cos(t), (r-.004-.010*q)*np.sin(t), h*.55+q*0-.0+(1-q)*(.030+.010*np.sin(t*19)+.006*np.sin(t*7))], -1) for q in np.linspace(0, 1, 6)]); X[..., :2] *= (1+.035*np.sin(t*23)[None])[..., None]; X[..., :2] *= np.minimum(1, (r-.003)/np.hypot(X[..., 0], X[..., 1]))[..., None]; b.grid(X, pap, None, True)
        ck = food('keks', '#c58a45', '#a5672c', '#dba963', .62, 70, .9, .0018, .1, 0.); ch = pbr('schoko', '#2a140b', .22, coat=.3)
        for i in range(kekse+5):
            a = i*2.4; q = .062*math.sqrt((i % (kekse+1))/(kekse+1)); c = np.array((q*math.cos(a), q*math.sin(a), h*.50+.010*(i > 4)+.012*(i > 9))); T = rz(g.random()*360) @ rx(g.normal(0, 13)) @ ry(g.normal(0, 10)); _steak_piece(b, c, .029, .029, .0062, ck, i+20, T)
            for j in range(9): a2, r2 = g.random()*6.28, .023*math.sqrt(g.random()); sph(b, c+T @ np.array((r2*math.cos(a2), r2*math.sin(a2), .0066)), .0026+.0012*g.random(), ch, 12, 8, .12, i*9+j, sq=(1, 1, .7))
    else: lathe(b, [(r+.001, h-.014), (r+.0032, h-.013), (r+.003, h+.002), (r*.95, h+.0045), (0, h+.005)], (0, 0, 0), m, 128, 3)
    return done(b, 'keksdose', (0, 0, h*.5))
def bilderrahmen(img=None, w=.15, h=.20, holz='nuss', steht=True, **k):
    """framed picture; origin = centre of the lower edge"""
    img = img or G.foto_datei('platz'); b = MB(1); m = wood(holz) if holz in ('nuss', 'eiche', 'dunkel', 'hell') else pbr('rahmen'+holz, holz, .35, coat=.3); f = .019; mt = pbr('passepartout', '#f1ede2', .8, bump=.2); W, H = w+2*f, h+2*f
    for (x, z, L, a) in ((0, H/2-f/2, W, 0), (0, -H/2+f/2, W, 180), (-W/2+f/2, 0, H, -90), (W/2-f/2, 0, H, 90)):   # mitred profile
        pr = np.array([(-f/2, .008), (-f/2, -.006), (-f/2+.003, -.009), (f*.18, -.0075), (f/2-.002, -.003), (f/2, .001)]); q = -ry(a)[:, 0]; X = []
        for e in (-1, 1): X.append(np.stack([e*(L/2-(p[0]+f/2)) *np.array((1, 0, 0))+np.array((0, p[1], -p[0])) for p in pr]))
        X = np.array(X) @ ry(a).T+(x, 0, z); b.grid(X, m, np.stack([np.array([[-L/2]*6, [L/2]*6]), np.broadcast_to(pr[:, 0]+x+z*2, (2, 6))], -1), False)
    pw, ph = w-.030, h-.034; b.quad([(-w/2, .001, -h/2), (w/2, .001, -h/2), (w/2, .001, h/2), (-w/2, .001, h/2)], mt); slab(b, pw+.003, ph+.003, .001, .0005, .0003, pbr('schnitt', '#fbfaf5', .8), c=(0, .0006, 0)); plane_img(b, pw, ph, .0003, imgmat(img, 'foto'), (0, -.0001, 0)); b.quad([(-w/2, -.0015, -h/2), (w/2, -.0015, -h/2), (w/2, -.0015, h/2), (-w/2, -.0015, h/2)], thin_glass()); slab(b, W-.004, H-.004, .003, .002, .001, pbr('mdf', '#6b4a30', .8), c=(0, .0085, 0))
    if steht: b.box((0, .045, -H*.17), (.045, .003, H*.68), pbr('mdf', '#6b4a30', .8), rot=rx(-22), bevel=.001)
    return done(b, 'bilderrahmen', (0, 0, -H/2), mitte=(0, 0, H/2))
@cached
def thin_glass():
    m, n = new_mat('p_scheibe'); fr = n('ShaderNodeFresnel', None, IOR=1.5); finish(n, n('ShaderNodeMixShader', None, _0=fr, _1=n('ShaderNodeBsdfTransparent', None, Color=(.97, .98, .97)), _2=n('ShaderNodeBsdfGlossy', None, Roughness=.02))); return m
def _hand(b, a, L, w, mat, y, tail=.2, cut=True):
    """tapered clock hand at angle a (deg clockwise from 12)"""
    X = np.array([(-w*.42, 0, -L*tail), (w*.42, 0, -L*tail), (w*.5, 0, 0), (w*.28, 0, L), (-w*.28, 0, L), (-w*.5, 0, 0)]) @ ry(a).T; f = X+(0, y-.0009, 0); bk = X+(0, y, 0); b.raw(np.concatenate([f, bk]), [[0, 1, 2, 3, 4, 5]]+[[i, i+6, (i+1) % 6+6, (i+1) % 6] for i in range(6)], mat, np.zeros((30, 2)))
def _zeit(z):
    if isinstance(z, str): p = [int(q) for q in z.replace('.', ':').split(':')]; return p[0] % 12+p[1]/60+(p[2] if len(p) > 2 else 0)/3600, p[1]+(p[2] if len(p) > 2 else 0)/60, (p[2] if len(p) > 2 else 22)
    return z % 12, (z % 1)*60, 22
def uhr(zeit='14:32', stil='modern', r=.15, rahmen='#1b1c1f', text='', **k):
    """wall clock, back at y=0, time 'HH:MM[:SS]'"""
    b = MB(1); fr = brass() if rahmen == 'messing' else wood('dunkel') if rahmen == 'holz' else pbr('uhrrahmen'+rahmen, rahmen, .25, coat=.5); prof = [(r*.985, .0), (r*1.085, .0), (r*1.10, .006), (r*1.10, .026), (r*1.075, .036), (r*1.035, .038), (r*1.0, .033), (r*.985, .022)]; t = np.linspace(0, 2*math.pi, 161); from scipy.interpolate import make_interp_spline
    p = np.array(prof); X = np.stack([p[:, :1]*np.cos(t), -np.repeat(p[:, 1:], 161, 1), p[:, :1]*np.sin(t)], -1); X = np.concatenate([X[i:i+1]*(1-q)+X[i+1:i+2]*q for i in range(len(p)-1) for q in np.linspace(0, 1, 5)[:-1]]+[X[-1:]]); b.grid(X, fr, np.stack(np.broadcast_arrays(t[None]*r, np.arange(len(X))[:, None]*.002), -1), True, flip=False)
    o = outline(2*r*.995, 2*r*.995, r*.995, 40); b.raw(np.c_[o[:, 0], np.full(len(o), -.010), o[:, 1]], [list(range(len(o)))], imgmat(graphic('zifferblatt', stil=stil, text=text), 'karte'), np.c_[o[:, 0]/(2*r)+.5, o[:, 1]/(2*r)+.5]); hh, mm, ss = _zeit(zeit); bl = pbr('zeiger', '#141417', .35, .2); _hand(b, hh*30, r*.52, r*.062, bl, -.0135); _hand(b, mm*6, r*.80, r*.043, bl, -.0160); _hand(b, ss*6, r*.86, r*.013, pbr('sek', '#b5201c', .35), -.0180, .25); b.tube([(0, -.010, 0), (0, -.0195, 0)], r*.036, bl, 40)
    t2 = np.linspace(0, .999, 10); q = np.stack([np.stack([r*.99*s*np.cos(t), np.full(161, -.027-.006*math.sqrt(1-s*s)), r*.99*s*np.sin(t)], -1) for s in t2]); b.grid(q, thin_glass(), None, True, flip=True); return done(b, 'uhr', (0, 0, 0))
def _blatt(b, c, L, W, mat, a, seed=0, bend=.5):
    """carved wooden leaf"""
    u = np.linspace(0, 1, 34)[:, None]; v = np.linspace(-1, 1, 21)[None]; w = W*np.sin(u**.8*math.pi)**.75*(1+.16*np.sign(np.sin(u*26))*np.abs(np.sin(u*26))**.6*1.); y = -(.0075*(1-v**2)**.6+.0030*np.cos(u*30-np.abs(v)*4.)*(1-np.abs(v))**.3-.0035*np.exp(-(v/.07)**2)+bend*L*.10*np.sin(u*math.pi)); X = np.stack(np.broadcast_arrays(v*w, y, u*L), -1); b.grid(X @ ry(a).T+np.asarray(c, float), mat, np.stack(np.broadcast_arrays(u*L, v*W), -1), True)
def kuckucksuhr(zeit='12:00', kuckuck=True, pendel=6., teile=False, **k):
    """black-forest style cuckoo clock (own design), back at y=0; kuckuck=True: door open, bird out; teile=True: returns [clock, closed door, bird, pendulum] for moving pictures"""
    b = MB(2); B0 = b; m = wood('dunkel'); m2 = texmat('schnitz', 'Wood048_1K-JPG_Color.jpg', 'Wood048_1K-JPG_NormalGL.jpg', .35, '#7a4a2c', (.32, .5), .3, .9, .75, coat=.15); cr = pbr('bein', '#e8dcc0', .45, var=.2); dk = pbr('innen', '#120b07', .8); w, h, d = .17, .15, .105
    b.box((-w/2+.006, -d/2, 0), (.012, d, h), m, bevel=.002); b.box((w/2-.006, -d/2, 0), (.012, d, h), m, bevel=.002); b.box((0, -d/2, -h/2), (w+.012, d+.01, .012), m, bevel=.003); b.box((0, -.004, .02), (w, .008, h+.05), dk, bevel=.001)
    o = [(-w/2, -h/2), (w/2, -h/2), (w/2, h/2), (0, h/2+.078), (-w/2, h/2)]; dw, dz0, dz1 = .023, h/2-.004, h/2+.040; f = -d+.004     # front with door opening
    for q in ([(-w/2, -h/2), (w/2, -h/2), (w/2, dz0), (-w/2, dz0)], [(-w/2, dz0), (-dw, dz0), (-dw, dz1), (-w/2+.0, h/2)], [(dw, dz0), (w/2, dz0), (w/2, h/2), (dw, dz1)], [(-w/2, h/2), (-dw, dz1), (dw, dz1), (w/2, h/2), (0, h/2+.078)]): V = np.array([(x, f, z) for x, z in q]); b.raw(V, [list(range(len(q)))], m, V[:, [0, 2]]*(1, 1))
    for s in (-1, 1): a = math.degrees(math.atan2(.078, w/2)); L = math.hypot(.078, w/2)+.034; mid = np.array((s*(w/4+.010), -d/2-.006, h/2+.039-.004+.010)); b.box(mid, (L, d+.030, .010), m, rot=ry(s*a), bevel=.002); [b.box(mid+ry(s*a) @ np.array(((i-3.5)*L/8.2, -d/2-.012, .007)), (L/8.8, .012, .006), m2, rot=ry(s*a), bevel=.002) for i in range(8)]
    for x, z, L, W, a in ((0, h/2+.080, .062, .021, 0), (-.012, h/2+.078, .070, .020, -58), (.012, h/2+.078, .070, .020, 58), (-w/2-.006, h/2+.004, .066, .019, -150), (w/2+.006, h/2+.004, .066, .019, 150), (-w/2-.004, -.010, .066, .019, 172), (w/2+.004, -.010, .066, .019, -172), (-.010, -h/2-.002, .072, .021, -105), (.010, -h/2-.002, .072, .021, 105), (0, -h/2+.004, .050, .020, 180)): _blatt(b, (x, f-.004, z), L, W, m2, a)
    R0 = .054; zc = -.012; t = np.linspace(0, 2*math.pi, 97); X = np.array([np.stack([q*np.cos(t), np.full(97, f-y), zc+q*np.sin(t)], -1) for q, y in ((R0, 0), (R0, .006), (R0-.004, .009), (R0*.62, .007), (R0*.58, .004), (0.0001, .004))]); b.grid(X, m2, X[..., [0, 2]], True); from bpy import data
    p = os.path.join(OUT, 'kuckuck_dial.png')
    if not os.path.exists(p):
        n = 1200; im = G.Image.new('RGBA', (n, n), (60, 34, 20, 0)); c = n/2; D = G.ImageDraw.Draw(im)
        for i in range(1, 13): a = math.radians(i*30); z = 'I II III IV V VI VII VIII IX X XI XII'.split()[i-1]; q = G.Image.new('RGBA', (300, 170), (236, 224, 196, 0)); G.ImageDraw.Draw(q).text((150, 85), z, font=G.F('serif7', 118), fill=(236, 224, 196, 255), anchor='mm'); q = q.resize((225, 170)).rotate(-i*30, expand=True, resample=G.Image.BICUBIC); im.alpha_composite(q, (int(c+470*math.sin(a)-q.width/2), int(c-470*math.cos(a)-q.height/2)))
        os.makedirs(OUT, exist_ok=True); im.save(p)
    dm, n = new_mat('p_kdial'); im = n('ShaderNodeTexImage', dict(image=bpy.data.images.load(p, check_existing=True), extension='CLIP')); n.set(im, 'Vector', uvn(n)); finish(n, n('ShaderNodeMixShader', None, _0=im.outputs[1], _1=n('ShaderNodeBsdfTransparent'), _2=P(n, Base_Color=im.outputs[0], Roughness=.4))); q = R0*1.0; b.raw(np.array([(-q, f-.0095, zc-q), (q, f-.0095, zc-q), (q, f-.0095, zc+q), (-q, f-.0095, zc+q)]), [[0, 1, 2, 3]], dm, [(0, 0), (1, 0), (1, 1), (0, 1)]); hh, mm, _ = _zeit(zeit); _hand(b, hh*30, R0*.56, .0062, cr, f-.0110); _hand(b, mm*6, R0*.86, .0050, cr, f-.0130); b.tube([(0, f-.004, zc), (0, f-.0150, zc)], .0034, cr, 20)
    dh = dz1-dz0; b.box((0, -.05, (dz0+dz1)/2), (.055, .002, .06), dk); a = -112 if kuckuck and not teile else 0; b = MB(3) if teile else b; Bt = b; T = rz(a); dc = np.array((-dw, f-.002, (dz0+dz1)/2)); b.box(dc+T @ np.array((dw, 0, 0)), (2*dw-.001, .004, dh-.001), m2, rot=T, bevel=.001)
    if kuckuck:
        b = MB(4) if teile else b; Bv = b; by = f-.030; bz = dz0+.013; bd = pbr('vogel', '#4f7a8c', .4, var=.4, vscale=120, bump=.4); br = pbr('vogelbrust', '#d9c08a', .45, var=.2); b.box((0, f+.012, dz0+.002), (.010, .075, .003), m2, bevel=.001); sph(b, (0, by+.006, bz), .0115, bd, noise=.02, sq=(.85, 1.35, .95), rot=rx(-18)); sph(b, (0, by-.001, bz-.0015), .0100, br, sq=(.82, 1.1, .9), rot=rx(-18)); sph(b, (0, by-.0065, bz+.0125), .0078, bd)
        b.tube([(0, by-.013, bz+.0135), (0, by-.0225, bz+.0150)], [.0024, .0002], pbr('schnabel', '#d58a1e', .35), 12); b.tube([(0, by-.013, bz+.0115), (0, by-.0205, bz+.0085)], [.0021, .0002], pbr('schnabel', '#d58a1e', .35), 12); b.box((0, by+.026, bz+.004), (.009, .020, .002), bd, rot=rx(20), bevel=.0008)
        for s in (-1, 1): sph(b, (s*.0060, by-.0100, bz+.0145), .0014, pbr('auge', '#050505', .05, coat=1), 12, 8); _blatt(b, (s*.0100, by+.002, bz+.002), .024, .006, bd, 0) if 0 else sph(b, (s*.0095, by+.010, bz+.001), .0085, bd, sq=(.35, 1.5, .8), rot=rx(-15))
    b = MB(5) if teile else B0; Bp = b; q = ry(pendel); top = np.array((0, f+.018, -h/2)); e = top+q @ np.array((0, 0, -.20)); b.tube([top, e], .0013, brass(), 10); _blatt(b, e+q @ np.array((0, -.003, .030)), .060, .026, m2, 180+pendel); b = B0
    for x, L in ((-.040, .29), (.040, .22)):
        n = int(L/.0085)
        for i in range(n): t = np.linspace(0, 2*math.pi, 13); X = np.c_[.0021*np.cos(t), 0*t, .0052*np.sin(t)] @ rz(90*(i % 2)).T; b.tube(X+(x, f+.045, -h/2-i*.0085), .0006, brass(), 6, caps=False)
        z0 = -h/2-L; prof = [(0, 0), (.006, -.004), (.0125, -.022), (.0140, -.045), (.0105, -.068), (0, -.082)]; t = np.linspace(0, 2*math.pi, 65); s = np.linspace(0, 1, 60); rr_ = np.interp(s, np.linspace(0, 1, 6), [p_[0] for p_ in prof]); zz = np.interp(s, np.linspace(0, 1, 6), [p_[1] for p_ in prof]); T_, S_ = np.meshgrid(t, s); sc = (np.sin(T_*8+np.floor(S_*13)*math.pi)*.5+.5)*(1-(S_*13 % 1))*.0030; X = np.stack([(rr_[:, None]+sc)*np.cos(T_), (rr_[:, None]+sc)*np.sin(T_), np.broadcast_to(zz[:, None], T_.shape)], -1); b.grid(X+(x, f+.045, z0), pbr('zapfen', '#4a2f1c', .42, .3, var=.4), None, True)
    if teile: return [done(q, 'kuckucksuhr', (0, 0, 0)) for q in (b, Bt, Bv, Bp)]
    return done(b, 'kuckucksuhr', (0, 0, 0))
def klingel(namen=('Berger', 'Haddad', 'Vogt'), hand=(), leuchtet=None, gedrueckt=None, **k):
    """door bell panel, back at y=0.  hand = indices with handwritten labels, gedrueckt = index of the pressed button"""
    b = MB(1); n = len(namen); p = .034; W, H = .118, n*p+.075; me = texmat('klingelblech', 'Metal009_1K-JPG_Color.jpg', 'Metal009_1K-JPG_NormalGL.jpg', .25, '#d9d6cf', (.28, .42), .35); m, nt = None, None; bm = pbr('blech', '#aeada9', .33, 1., var=.12, rvar=.1, bump=.15, bscale=300, vscale=50); slab(b, W, H, .006, .006, .002, bm, c=(0, -.003, 0), uv='m')
    for s in (-1, 1):
        for q in (-1, 1): sph(b, (s*(W/2-.008), -.006, q*(H/2-.008)), .0032, steel(), sq=(1, .5, 1)); b.box((s*(W/2-.008), -.0078, q*(H/2-.008)), (.0045, .0006, .0007), black(), rot=ry(35*s+20*q), bevel=.0001)
    for i, t in enumerate(namen):
        z = H/2-.060-(i-.0)*p+.004; im = graphic('klingelschild', name=t, hand=i in hand, seed=i+1); slab(b, .072, .024, .0030, .002, .0008, pbr('halter', '#3a3a3d', .3, .5), c=(-.013, -.0068, z)); plane_img(b, .067, .0193, .0008, imgmat(im, 'karte'), (-.013, -.00835, z)); plane_img(b, .068, .0205, .0008, thin_glass(), (-.013, -.0090, z)); y = -.0070 if gedrueckt == i else -.0100; x = .042; t_ = np.linspace(0, 2*math.pi, 49); X = np.array([np.stack([x+r*np.cos(t_), np.full(49, yy), z+r*np.sin(t_)], -1) for r, yy in ((.0112, -.006), (.0112, -.0080), (.0104, -.0086), (.0092, -.0082), (.0090, -.0070))]); b.grid(X, steel(), None, True); X = np.array([np.stack([x+r*np.cos(t_), np.full(49, yy), z+r*np.sin(t_)], -1) for r, yy in ((.0086, -.006), (.0086, y+.0006), (.0078, y), (.004, y+.0006), (.0001, y+.0008))]); b.grid(X, pbr('knopf', '#c9c7c0', .3, .8, var=.2) if i != leuchtet else pbr('knopf_an', '#ffd27a', .3), None, True)
    for i in range(7): b.box((0, -.0062, H/2-.012-i*.0036), (.05, .0006, .0014), black(), bevel=.0002)
    return done(b, 'klingel', (0, 0, 0), H=H, p=p)
def ausweis(img=None, **k):
    img = img or graphic('ausweis', **k); b = MB(1); slab(b, .0856, .054, .0009, .0032, .0002, imgmat(img, 'plastik'), pbr('karte', '#dfe5e8', .3)); return done(b, 'ausweis', (.03, 0, -.018), mitte=(-.03, 0, .018))
def preisschild(img=None, w=.055, **k):
    img = img or graphic('preisschild', **k); h = w*1.5; b = MB(1); slab(b, w, h, .0008, .004, .0002, imgmat(img, 'karte'), pbr('karton', '#e8dfc9', .7)); z = h/2-.0085; t = np.linspace(0, 2*math.pi, 33); b.tube(np.c_[.0030*np.cos(t), np.full(33, -.0006), z+.0030*np.sin(t)], .0007, brass(), 10, caps=False); o = np.linspace(0, 2*math.pi, 25)[:-1]; b.raw(np.c_[.0026*np.cos(o), np.full(24, -.0005), z+.0026*np.sin(o)], [list(range(24))], black(), np.zeros((24, 2)))
    for s in (-1, 1): q = np.linspace(0, 1, 40); b.tube(np.c_[s*.006*np.sin(q*math.pi)+.002*np.sin(q*9)*s, -.0012*s*(1-q)-.0010+.0*q, z+q*.075], .00055, pbr('faden', '#d8cbb0', .8, bump=.8, bscale=2000), 8)
    return done(b, 'preisschild', (0, 0, z), mitte=(0, 0, -z))
def schulheft(img=None, img_links=None, **k):
    """open exercise book lying: right page = img; origin = centre of the spine"""
    img = img or graphic('schulheft', **k); left = img_links or graphic('schulheft', text=' ', seed=3); w, h = .148, .210; b = MB(1); s = np.linspace(0, 1, 60); z = .0045*np.exp(-s*7)*0+.007*np.sin(np.clip(s*1.15, 0, 1)*math.pi)**.8*np.exp(-s*1.2)+.0012
    for sg, im in ((1, img), (-1, left)):
        for q in range(5):
            X = np.stack(np.broadcast_arrays(sg*s[None]*w*(1-.004*q), -(z[None]*(1-.13*q)-.0004*q), np.linspace(h/2, -h/2, 24)[:, None]), -1); u = np.stack(np.broadcast_arrays(s[None] if sg > 0 else 1-s[None], np.linspace(1, 0, 24)[:, None]), -1); b.grid(X, imgmat(im) if q == 0 else pbr('papierback', '#f1eee6', .75), u, True, flip=sg < 0)
    slab(b, 2*w+.006, h+.006, .0008, .003, .0003, pbr('heft', '#2f6aa0', .5), c=(0, .0004, 0)); return done(b, 'schulheft', (0, 0, 0), w=w, h=h)
def buch(farbe='#6b2f2a', w=.13, h=.20, d=.028, **k):
    b = MB(1); m = pbr('buch'+farbe, farbe, .6, bump=.8, bscale=1300, var=.12); pg = pbr('seiten', '#e4d9bf', .8, var=.15, vscale=8); b.box((0, 0, h/2), (w-.004, d-.005, h-.006), pg, bevel=.0005); [b.box((0, s*(d/2-.0013), h/2), (w, .0026, h), m, bevel=.0008) for s in (-1, 1)]; b.box((-w/2, 0, h/2), (.0026, d, h), m, bevel=.001); return done(b, 'buch', (0, 0, h/2))
def pflanze(seed=1, h=.22, **k):
    """small pot plant for the background"""
    b = MB(seed); g = np.random.default_rng(seed); lathe(b, [(0, 0), (.038, 0), (.040, .003), (.050, .075), (.051, .080), (.048, .080), (.046, .066), (0, .066)], (0, 0, 0), pbr('topf', '#b9b2a6', .7, bump=.3)); m = leafmat('pflanze', '#3f6a2c', '#86a860')
    for i in range(34): a = i*2.4; e = g.uniform(15, 68); _leaf(b, (.01*math.cos(a), .01*math.sin(a), .066+.05*g.random()), h*g.uniform(.5, .85), .020, m, rz(math.degrees(a)) @ rx(e), i, .05, .3, .9)
    return done(b, 'pflanze', (0, 0, 0))
def _dose(farbe='#a33a2c', w=.07, h=.12, d=.05, **k): b = MB(1); b.box((0, 0, h/2), (w, d, h), pbr('ware'+farbe, farbe, .35, coat=.3, var=.1), bevel=.004); b.box((0, -d/2-.0002, h*.55), (w*.8, .0006, h*.4), pbr('ware2', '#efe9da', .5), bevel=.0002); return done(b, 'ware', (0, 0, h/2))
def zettel(img=None, **k): return papier(img or graphic('zettel', **k), 'zettel')
def bon(img=None, **k): return papier(img or graphic('bon', **k), 'bon')
def geldscheine(**k): return geld(**k)
def mantel(**k): import props_mantel; return props_mantel.mantel(**k)
MAKE = dict(mantel=mantel, handy=handy, papier=papier, umschlag=umschlag, tasse=tasse, tablett=tablett, geld=geld, schluessel=schluessel, paket=paket, papiertuete=papiertuete, laptop=laptop, monitor=monitor, ordner=ordner, stift=stift, kalender=kalender, schild=schild, teller_steak=teller_steak, teller_salat=teller_salat, glas=glas, keksdose=keksdose,
            bilderrahmen=bilderrahmen, uhr=uhr, kuckucksuhr=kuckucksuhr, klingel=klingel, ausweis=ausweis, preisschild=preisschild, schulheft=schulheft, buch=buch, pflanze=pflanze, ware=_dose, zettel=zettel, bon=bon)
def make(kind, **data):
    """prop as one mesh object in collection PROPS (flag near=1).  Origin = grip point, front faces -Y"""
    if kind not in MAKE:
        import props_dinge as D         # extra objects of the scripts: mantel, tastenhandy, blechdose, kuvert ...
        if kind == 'mantel': data.pop('stoff', None); return D.ding('mantel_haengend', **{'L': .95, **data})
        if kind in D.DINGE: return D.ding(kind, **data)
    if kind not in MAKE: raise KeyError(f'make {kind!r}: unknown, use one of {sorted(MAKE)}')
    return MAKE[kind](**data)
if __name__ == '__main__':
    import props_insert as I; a = sys.argv[1:]; print(I.insert(a[0], a[1], a[2], int(a[3]), int(a[4]), int(a[5]), **(json.loads(a[6]) if len(a) > 6 else {})))
def insert(kind, variant, out, w=720, h=1280, spp=24, **data):
    """finished close-up still -> png path.  Resets the open scene.  See props_insert.py"""
    import props_insert; return props_insert.insert(kind, variant, out, w, h, spp, **data)
