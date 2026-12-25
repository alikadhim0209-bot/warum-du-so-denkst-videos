"""world.py - old-town European street, evening shortly after rain (or day), for vertical 9:16 Cycles stills.

    import world
    W = world.build_world(quality='preview'|'final', time='dusk'|'day')   # after common.reset()
    world.light_people(target=(0, 0, 1.5), portrait=False)                 # motivated key / rim / fill
    world.use_camera(W, 'group')                                           # or 'portrait_street', 'portrait_cafe', 'portrait_right'

Street axis = +Y (bends right after y=14), facades at x=-3.2 (cafe side) and x=+3.6.  People stand around the origin:
x -1.2..1.2, y -0.5..0.8 is free, stone tops there are at z = -1..-3 mm.  Everything is seeded -> deterministic.
Street lamps and bulb strings are real light sources (soft warm pools and streaks on the wet stones); shop rooms are baked and never reach
into a neighbouring bay.  setup_post() adds haze, bloom, vignette and film grain; set grain=0 / vignette=0 there if you grade elsewhere.
Assets: assets/world (CC0 only, see LICENSES.txt).  Nothing happens on import."""
import bpy, os, math
import numpy as np
from mathutils import Matrix, Vector
AW = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'world')
TEX, GLB, HDRW = (os.path.join(AW, d) for d in ('tex', 'glb', 'hdr'))
S0, RAD, OL, OR, KL, KR = 14.0, 30.0, -3.2, 3.6, -1.72, 2.42      # bend start, bend radius, facade offsets, kerb offsets

# ------------------------------------------------------------------ small helpers
def srgb(h, a=1.0):
    """'#rrggbb' -> linear rgba"""
    c = [int(h[i:i+2], 16)/255 for i in (1, 3, 5)]
    return tuple(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c)+(a,)
def kelvin(k):
    """approx. linear rgb of a black body, max = 1"""
    t = k/100; r = 1.0 if t <= 66 else (329.7*(t-60)**-.1332)/255
    g = (99.47*math.log(t)-161.12)/255 if t <= 66 else (288.12*(t-60)**-.0755)/255
    b = 1.0 if t >= 66 else (0 if t <= 19 else (138.52*math.log(t-10)-305.04)/255)
    c = [max(0, min(1, x))**2.2 for x in (r, g, b)]; return tuple(x/max(c) for x in c)
def fbm(shape, cell, rng, octaves=4, gain=.5):
    """tile-free value-noise fBm 0..1 (cell = pixels of the largest blob)"""
    from PIL import Image
    h, w = shape; out = np.zeros(shape, 'f4'); a = 1; tot = 0
    for o in range(octaves):
        c = max(cell/2**o, 1); g = rng.random((int(h/c)+4, int(w/c)+4)).astype('f4')
        im = Image.fromarray(g).resize((int(g.shape[1]*c)+1, int(g.shape[0]*c)+1), Image.BICUBIC)
        out += a*np.asarray(im)[int(c):int(c)+h, int(c):int(c)+w]; tot += a; a *= gain
    return out/tot
def sstep(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def centre(s, off=0.0):
    """street centreline: arc length s, lateral offset (+ = right).  Returns (point xy, tangent xy)"""
    if s <= S0: return np.array([off, s]), np.array([0., 1.])
    th = (s-S0)/RAD; return np.array([RAD-(RAD-off)*math.cos(th), S0+(RAD-off)*math.sin(th)]), np.array([math.sin(th), math.cos(th)])
def street_coords(x, y):
    """inverse of centre(): world xy arrays -> (s, off)"""
    r = np.hypot(x-RAD, y-S0); bend = y > S0
    return np.where(bend, S0+RAD*np.arctan2(y-S0, RAD-x), y), np.where(bend, RAD-r, x)

# ------------------------------------------------------------------ mesh builder
_CH = None
def _chamfer_template():
    global _CH
    if _CH: return _CH
    corners = [(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; vi = {}; vs = []
    for c in corners:
        for a in range(3): vi[c, a] = len(vs); vs.append((c, a))
    P = np.array([[c[k]*(1 if k == a else .8) for k in range(3)] for c, a in vs]); F = []; ax = []
    def add(f, a):
        p = P[f]; n = np.cross(p[1]-p[0], p[2]-p[0])
        F.append(f if n @ p.mean(0) > 0 else f[::-1]); ax.append(a)
    for a in range(3):
        b, c = [k for k in range(3) if k != a]
        for s in (-1, 1):
            f = []
            for sb, sc in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                k = [0]*3; k[a] = s; k[b] = sb; k[c] = sc; f.append(vi[tuple(k), a])
            add(f, a)
        for sb in (-1, 1):
            for sc in (-1, 1):
                k0 = [0]*3; k0[b] = sb; k0[c] = sc; k1 = list(k0); k0[a] = -1; k1[a] = 1
                add([vi[tuple(k0), b], vi[tuple(k1), b], vi[tuple(k1), c], vi[tuple(k0), c]], b)
    for c in corners: add([vi[c, 0], vi[c, 1], vi[c, 2]], 0)
    _CH = (np.array([c for c, a in vs], float), np.array([a for c, a in vs]), F, ax); return _CH
class MB:
    """collects quads/boxes/tubes with material index, metre UVs and an optional 'glow' vertex colour (baked light)."""
    def __init__(self, seed=0): self.V = []; self.G = []; self.I = []; self.N = []; self.M = []; self.S = []; self.U = []; self.n = 0; self.rng = np.random.default_rng(seed); self.mats = []
    def mi(self, m):
        if m not in self.mats: self.mats.append(m)
        return self.mats.index(m)
    def raw(self, V, faces, mat, uv, smooth=False, glow=None):
        """faces: (k,4) int array or list of lists; uv per loop (sum sizes,2)"""
        V = np.asarray(V, float); self.V.append(V); self.G.append(np.zeros((len(V), 3)) if glow is None else np.broadcast_to(glow, (len(V), 3)))
        if isinstance(faces, np.ndarray): sz = np.full(len(faces), faces.shape[1]); ix = faces.ravel()
        else: sz = np.array([len(f) for f in faces]); ix = np.concatenate([np.asarray(f) for f in faces])
        self.I.append(ix+self.n); self.N.append(sz); self.M.append(np.full(len(sz), self.mi(mat))); self.S.append(np.full(len(sz), smooth)); self.U.append(np.asarray(uv, float).reshape(-1, 2)); self.n += len(V)
    def grid(self, P, mat, uv=None, smooth=True, glow=None, mask=None, flip=False):
        """P (n,m,3) points"""
        n, m = P.shape[:2]; i = np.arange(n*m).reshape(n, m); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
        if flip: f = f[:, ::-1]
        if mask is not None: f = f[mask.reshape(-1)]
        uv = P[..., :2] if uv is None else uv; u = uv.reshape(-1, 2)[f.ravel()]
        self.raw(P.reshape(-1, 3), f, mat, u, smooth, None if glow is None else glow.reshape(-1, 3))
    def quad(self, p, mat, uv=None, glow=None):
        p = np.asarray(p, float); e = np.linalg.norm(p[1]-p[0]), np.linalg.norm(p[3]-p[0])
        self.raw(p, np.array([[0, 1, 2, 3]]), mat, [(0, 0), (e[0], 0), e, (0, e[1])] if uv is None else uv, False, glow)
    def box(self, c, s, mat, rot=None, bevel=.004, glow=None):
        """chamfered box, centre c, full size s, optional 3x3 rot.  Grain (UV u) runs along the longest side."""
        T, A, F, AX = _chamfer_template(); h = np.asarray(s, float)/2; b = min(bevel, h.min()*.6)
        P = T*(h-b); P[np.arange(24), A] = T[np.arange(24), A]*h[A]
        o = self.rng.random(2)*7; L = int(np.argmax(h)); uv = []
        for f, a in zip(F, AX):
            k = [i for i in range(3) if i != a]; k = [L, [i for i in k if i != L][0]] if L in k else k
            uv.append(P[f][:, k]+o)
        if rot is not None: P = P @ np.asarray(rot).T
        self.raw(P+np.asarray(c, float), F, mat, np.concatenate(uv), False, glow)
    def bb(self, u0, u1, v0, v1, w0, w1, mat, **k): self.box(((u0+u1)/2, (v0+v1)/2, (w0+w1)/2), (abs(u1-u0), abs(v1-v0), abs(w1-w0)), mat, **k)
    def tube(self, path, r, mat, n=8, glow=None, caps=True, ref=None):
        P = np.asarray(path, float); r = np.broadcast_to(r, len(P)); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)+1e-12
        ref = np.asarray(ref, float) if ref is not None else np.array([0, 0, 1.]) if abs(T[:, 2]).mean() < .8 else np.array([1., 0, 0]); a = np.cross(T, ref); a /= np.linalg.norm(a, axis=1, keepdims=True)+1e-12; b = np.cross(T, a)
        th = np.linspace(0, 2*np.pi, n+1); Q = P[:, None]+r[:, None, None]*(np.cos(th)[None, :, None]*a[:, None]+np.sin(th)[None, :, None]*b[:, None])
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); uv = np.stack(np.broadcast_arrays(L[:, None], th[None]*max(r.max(), .01)), -1)
        self.grid(Q, mat, uv, True, None if glow is None else np.broadcast_to(glow, Q.shape))
        if caps:
            for q in (Q[0, :-1], Q[-1, :-1][::-1]): self.raw(q, [list(range(n))], mat, np.zeros((n, 2)), False, glow)
    def lathe(self, prof, c, mat, n=20, axis=2, glow=None):
        """profile [(r,h),...] turned round an axis through c (axis: 1 = local v/up on facades, 2 = z)"""
        pr = np.asarray(prof, float); th = np.linspace(0, 2*np.pi, n+1); x = pr[:, :1]*np.cos(th); y = pr[:, :1]*np.sin(th); h = np.repeat(pr[:, 1:], n+1, 1)
        Q = np.stack([x, y, h] if axis == 2 else [y, h, x], -1)+np.asarray(c, float)
        self.grid(Q, mat, np.stack(np.broadcast_arrays(th*pr[:, 0].max(), pr[:, 1:]), -1), True, None if glow is None else np.broadcast_to(glow, Q.shape), flip=True)
    def obj(self, name, col, matrix=None):
        V = np.concatenate(self.V); I = np.concatenate(self.I); N = np.concatenate(self.N)
        me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype('f4').ravel())
        me.loops.add(len(I)); me.loops.foreach_set('vertex_index', I.astype('i4')); me.polygons.add(len(N)); me.polygons.foreach_set('loop_start', (np.cumsum(N)-N).astype('i4')); me.update(calc_edges=True)
        me.polygons.foreach_set('material_index', np.concatenate(self.M).astype('i4')); me.polygons.foreach_set('use_smooth', np.concatenate(self.S).astype(bool))
        u = me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv', np.concatenate(self.U).astype('f4').ravel())
        g = np.concatenate(self.G)
        if g.any(): a = me.attributes.new('glow', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[g, np.ones(len(g))].astype('f4').ravel())
        for m in self.mats: me.materials.append(m)
        me.validate(); me.update(); ob = bpy.data.objects.new(name, me); col.objects.link(ob)
        if matrix is not None: ob.matrix_world = matrix
        return ob

# ------------------------------------------------------------------ shader helpers
class NT:
    """tiny node-tree writer: n('ShaderNodeX', dict(prop=..), _0=value_or_socket, Name=...) -> node"""
    def __init__(self, tree): self.t = tree
    def __call__(self, typ, props=None, **inp):
        n = self.t.nodes.new(typ)
        for k, v in (props or {}).items(): setattr(n, k, v)
        for k, v in inp.items(): self.set(n, k, v)
        return n
    def set(self, n, k, v):
        s = n.inputs[int(k[1:])] if k[0] == '_' else n.inputs[k.replace('_', ' ')]
        if isinstance(v, bpy.types.Node): v = v.outputs[0]
        if isinstance(v, bpy.types.NodeSocket): self.t.links.new(v, s)
        elif s.type == 'RGBA' and not hasattr(v, '__len__'): s.default_value = (v, v, v, 1)
        elif s.type == 'RGBA' and len(v) == 3: s.default_value = tuple(v)+(1,)
        else: s.default_value = v
    def m(self, op, a, b=0.0, c=0.0, clamp=False): return self('ShaderNodeMath', dict(operation=op, use_clamp=clamp), _0=a, _1=b, _2=c).outputs[0]
    def mix(self, f, a, b, mode='MIX'):
        n = self('ShaderNodeMix', dict(data_type='RGBA', blend_type=mode)); self.set(n, '_0', f); self.set(n, '_6', a); self.set(n, '_7', b); return n.outputs[2]
    def ramp(self, x, a, b, lo=0.0, hi=1.0): return self('ShaderNodeMapRange', dict(interpolation_type='SMOOTHSTEP'), _0=x, _1=a, _2=b, _3=lo, _4=hi).outputs[0]
    def noise(self, vec, scale, detail=3, rough=.55, dist=0.0): return self('ShaderNodeTexNoise', None, Vector=vec, Scale=scale, Detail=detail, Roughness=rough, Distortion=dist).outputs[0]
    def scale(self, vec, s): return self('ShaderNodeVectorMath', dict(operation='MULTIPLY'), _0=vec, _1=s if hasattr(s, '__len__') else (s, s, s)).outputs[0]
    def add(self, a, b): return self('ShaderNodeVectorMath', dict(operation='ADD'), _0=a, _1=b).outputs[0]
    def img(self, file, vec, data=False, ext='REPEAT'):
        im = bpy.data.images.load(file if os.path.isabs(file) else os.path.join(TEX, file), check_existing=True)
        if data: im.colorspace_settings.name = 'Non-Color'
        n = self('ShaderNodeTexImage', dict(image=im, extension=ext)); self.set(n, 'Vector', vec); return n.outputs[0]
    def nmap(self, file, vec, strength=1.0): return self('ShaderNodeNormalMap', None, Strength=strength, Color=self.img(file, vec, True)).outputs[0]
    def bump(self, h, dist, strength=1.0, normal=None):
        n = self('ShaderNodeBump', None, Strength=strength, Distance=dist, Height=h)
        if normal is not None: self.set(n, 'Normal', normal)
        return n.outputs[0]
    def grey(self, c): return self('ShaderNodeRGBToBW', None, Color=c).outputs[0]
    def rgb(self, c): n = self('ShaderNodeRGB'); n.outputs[0].default_value = tuple(c)[:3]+(1,); return n.outputs[0]
def new_mat(name):
    m = bpy.data.materials.new(name)
    if m.node_tree is None: m.use_nodes = True
    m.node_tree.nodes.clear(); n = NT(m.node_tree); return m, n
def finish(n, bsdf): n.t.links.new(bsdf.outputs[0] if isinstance(bsdf, bpy.types.Node) else bsdf, n('ShaderNodeOutputMaterial').inputs[0])
def P(n, **k): return n('ShaderNodeBsdfPrincipled', None, **k)
def uvn(n): return n('ShaderNodeUVMap').outputs[0]
def posn(n): return n('ShaderNodeNewGeometry').outputs['Position']

# ------------------------------------------------------------------ materials
def make_materials(time):
    dusk = time == 'dusk'; M = {}
    def stone(name, col, scale=.7, dirt=.6, wet=0.0, tex='stone', normal=.6):
        m, n = new_mat('w_'+name); uv = uvn(n); ps = posn(n); v = n.scale(uv, scale)
        if tex == 'stone': t = n.mix(1, n.grey(n.img('plaster-white_col.png', v)), 1.9, 'MULTIPLY'); nm = n.nmap('plaster-clay_nor.png', v, normal)
        else: t = n.mix(1, n.grey(n.img('Concrete034_1K-JPG_Color.jpg', v)), 1.35, 'MULTIPLY'); nm = n.nmap('Concrete034_1K-JPG_NormalGL.jpg', v, normal*1.5)
        big = n.noise(ps, 1.7, 4); streak = n.noise(n.scale(ps, (6, 6, .9)), 1, 5, .65)
        c = n.mix(1, n.rgb(col), t, 'MULTIPLY'); c = n.mix(n.m('MULTIPLY', n.ramp(streak, .45, .75), dirt), c, n.mix(1, c, (.33, .29, .24), 'MULTIPLY'))
        c = n.mix(n.m('MULTIPLY', n.ramp(big, .5, .75), dirt*.7), c, n.mix(1, c, (.42, .42, .36), 'MULTIPLY'))
        finish(n, P(n, Base_Color=c, Roughness=n.ramp(big, .3, .7, .85-.5*wet, .65-.4*wet), Normal=n.bump(n.noise(ps, 60, 4), .0015, .6, nm))); return m
    M['stone'] = stone('stone', srgb('#b9ad97')); M['stone_grey'] = stone('stone_grey', srgb('#8f8d88'), tex='conc'); M['stone_dark'] = stone('stone_dark', srgb('#6f6a63'), tex='conc', dirt=.8)
    M['white'] = stone('white', srgb('#d8d2c4'), dirt=.55)
    def paint(name, col, wood=True, rough=.42, chips=.5):
        m, n = new_mat('w_'+name); uv = uvn(n); ps = posn(n)
        base = n.mix(n.noise(ps, 3, 3), n.rgb([c*.75 for c in col[:3]]), n.rgb([min(1, c*1.15) for c in col[:3]])); grain = n.noise(n.scale(uv, (3, 70, 1)), 1, 3)
        chip = n.m('MULTIPLY', n.ramp(n.noise(n.scale(uv, (5, 38, 1)), 1, 6, .7), .62, .66), n.ramp(n.noise(ps, 2.3, 2), .45, .65)); chip = n.m('MULTIPLY', chip, chips)
        bare = n.mix(n.noise(n.scale(uv, (2, 45, 1)), 1, 4), srgb('#7a6a55'), srgb('#4b4036')) if wood else n.rgb(srgb('#6d4630'))
        c = n.mix(chip, base, bare); c = n.mix(n.ramp(n.noise(n.scale(ps, (7, 7, 1.2)), 1, 5), .5, .8, 0, .55), c, n.mix(1, c, (.35, .32, .28), 'MULTIPLY'))
        h = n.m('ADD', n.m('MULTIPLY', grain, .4), n.m('MULTIPLY', chip, -1))
        finish(n, P(n, Base_Color=c, Roughness=n.m('ADD', n.m('MULTIPLY', chip, .35), n.ramp(n.noise(ps, 11, 3), .3, .7, rough-.1, rough+.15)), Normal=n.bump(h, .0012, .7))); return m
    M['paint'] = paint; M['frame_white'] = paint('frame_white', srgb('#cfc8b8')); M['frame_brown'] = paint('frame_brown', srgb('#4a2f20')); M['frame_green'] = paint('frame_green', srgb('#2c3f36'), chips=.35)
    M['iron'] = paint('iron', srgb('#1c1d1f'), wood=False, rough=.4, chips=.35)
    m, n = new_mat('w_zinc'); ps = posn(n); t = n.noise(n.scale(ps, (12, 12, 2)), 1, 5)
    finish(n, P(n, Base_Color=n.mix(n.ramp(t, .35, .75), srgb('#7d8284'), srgb('#4a4c4a')), Metallic=.75, Roughness=n.ramp(t, .3, .7, .35, .62), Normal=n.bump(n.noise(ps, 25, 2), .002, .3))); M['zinc'] = m
    m, n = new_mat('w_brass'); finish(n, P(n, Base_Color=srgb('#a8854a'), Metallic=1, Roughness=n.ramp(n.noise(posn(n), 40, 3), .3, .7, .2, .5))); M['brass'] = m
    # window glass: thin, no refraction -> no noise.  slightly wavy old panes
    m, n = new_mat('w_glass'); ps = posn(n); bp = n.bump(n.noise(ps, 2.2, 1), .004, .55); fr = n('ShaderNodeFresnel', None, IOR=1.55, Normal=bp)
    dirt = n.ramp(n.noise(ps, 5, 6, .65), .45, .9, 0, .10); gl = n('ShaderNodeBsdfGlossy', None, Color=(.95, .97, 1), Roughness=.02, Normal=bp)
    s = n('ShaderNodeMixShader', None, _0=n.m('MULTIPLY', fr, 1.6, clamp=True), _1=n('ShaderNodeBsdfTransparent', None, Color=(.90, .93, .91)), _2=gl); s = n('ShaderNodeMixShader', None, _0=dirt, _1=s, _2=n('ShaderNodeBsdfDiffuse', None, Color=(.45, .43, .4))); finish(n, s); M['glass'] = m
    # baked interiors: emission only, no light sampling -> noise free
    def glowmat(name, k, diff=None):
        m, n = new_mat('w_'+name); g = n('ShaderNodeAttribute', dict(attribute_name='glow')); ps = posn(n); e = n('ShaderNodeEmission', None, Color=g.outputs['Color'], Strength=n.m('MULTIPLY', n.ramp(n.noise(ps, 3.5, 6, .65), .3, .7, .72, 1.18), k))
        if diff: e = n('ShaderNodeAddShader', None, _0=e, _1=n('ShaderNodeBsdfDiffuse', None, Color=diff))
        finish(n, e); m.cycles.emission_sampling = 'NONE'; return m
    M['room'] = glowmat('room', 1.5 if dusk else .35, (.25, .22, .18)); M['curtain'] = glowmat('curtain', 1.3 if dusk else .3, srgb('#cfc9bb'))
    def emit(name, col, k, sampling='NONE'):
        """emitter that lets shadow rays pass: the real light source sits inside the bulb mesh"""
        m, n = new_mat('w_'+name); finish(n, n('ShaderNodeMixShader', None, _0=n('ShaderNodeLightPath').outputs['Is Shadow Ray'], _1=n('ShaderNodeEmission', None, Color=col, Strength=k), _2=n('ShaderNodeBsdfTransparent'))); m.cycles.emission_sampling = sampling; return m
    M['emit'] = emit; M['bulb'] = emit('bulb', (1, .55, .17, 1), 28 if dusk else 6); M['lamp'] = emit('lamp', kelvin(2500), 22 if dusk else .4); M['candle'] = emit('candle', kelvin(1900), 12 if dusk else 1.5)
    # roof tiles
    m, n = new_mat('w_tiles'); uv = uvn(n); ps = posn(n); cell = n('ShaderNodeTexWhiteNoise', dict(noise_dimensions='2D'), Vector=n('ShaderNodeVectorMath', dict(operation='FLOOR'), _0=n.scale(uv, (1/.21, 1/.33, 1))))
    c = n.mix(cell.outputs[0], srgb('#6b3b2a'), srgb('#96563a')); c = n.mix(n.ramp(n.noise(ps, 1.6, 5), .45, .7), c, srgb('#4a4238')); c = n.mix(n.ramp(n.noise(ps, 7, 5), .6, .72, 0, .8), c, srgb('#5d6040'))
    finish(n, P(n, Base_Color=c, Roughness=n.ramp(n.noise(ps, 3, 2), .3, .7, .3, .6), Normal=n.bump(n.noise(ps, 40, 3), .003, .6))); M['tiles'] = m
    # soil + leaves (litter)
    m, n = new_mat('w_soil'); ps = posn(n); finish(n, P(n, Base_Color=n.mix(n.noise(ps, 30, 4), srgb('#1d1510'), srgb('#4a3a2b')), Roughness=.8, Normal=n.bump(n.noise(ps, 50, 4), .015))); M['soil'] = m
    m, n = new_mat('w_litter'); r = n('ShaderNodeObjectInfo').outputs['Random']; cr = n('ShaderNodeValToRGB', None, _0=r); e = cr.color_ramp; e.elements[0].color = srgb('#3f2414'); e.elements[1].color = srgb('#8a6a1f')
    for p, h in ((.3, '#6b3a16'), (.55, '#a05a18'), (.8, '#b98a2a')): e.elements.new(p).color = srgb(h)
    finish(n, P(n, Base_Color=n.mix(n.noise(posn(n), 90, 3), cr, n.mix(1, cr, (.4, .35, .3), 'MULTIPLY')), Roughness=.22, Coat_Weight=.4)); M['litter'] = m
    m, n = new_mat('w_ivy'); r = n('ShaderNodeObjectInfo').outputs['Random']; uv = uvn(n)
    c = n.mix(r, srgb('#1f3318'), srgb('#4c6a2c')); c = n.mix(n.ramp(r, .9, .97), c, srgb('#7a3b1e')); c = n.mix(n.ramp(n.m('ABSOLUTE', n('ShaderNodeSeparateXYZ', None, _0=uv).outputs[0]), 0, .05, .45, 0), c, srgb('#8a9a5a'))
    a = P(n, Base_Color=c, Roughness=.28); finish(n, n('ShaderNodeMixShader', None, _0=.25, _1=a, _2=n('ShaderNodeBsdfTranslucent', None, Color=c))); M['ivy'] = m
    m, n = new_mat('w_geranium'); r = n('ShaderNodeObjectInfo').outputs['Random']; q = n('ShaderNodeSeparateXYZ', None, _0=uvn(n)).outputs[0]; c = n.mix(r, srgb('#28401c'), srgb('#54692f')); c = n.mix(n.m('MULTIPLY', n.ramp(q, .45, .62), n.ramp(q, .95, .75)), c, n.mix(1, c, (.5, .42, .35), 'MULTIPLY')); c = n.mix(n.ramp(r, .955, .97), c, srgb('#8d7a35'))
    finish(n, n('ShaderNodeMixShader', None, _0=.28, _1=P(n, Base_Color=c, Roughness=.42, Specular_IOR_Level=.35), _2=n('ShaderNodeBsdfTranslucent', None, Color=c))); M['geranium'] = m
    M['china'] = mat_simple('china', srgb('#e4e0d6'), .12); M['coffee'] = mat_simple('coffee', srgb('#1a0d06'), .06); M['paper'] = mat_simple('paper', srgb('#cbbf9f'), .7); M['rubber'] = mat_simple('rubber', srgb('#141414'), .6); M['dark'] = mat_simple('dark', (.006, .006, .007, 1), .9)
    M['castiron'] = mat_simple('castiron', srgb('#3a3836'), .28, .8); M['enamel'] = mat_simple('enamel', srgb('#1c3a6e'), .2); M['chrome'] = mat_simple('chrome', srgb('#b8b8b8'), .18, 1.0); M['leather'] = mat_simple('leather', srgb('#4b2a18'), .38); M['bark'] = mat_simple('bark', srgb('#3a2d22'), .8)
    m, n = new_mat('w_slate'); ps = posn(n); t = n.noise(ps, 6, 6, .7); finish(n, P(n, Base_Color=n.mix(n.ramp(t, .35, .8), srgb('#1b1d1c'), srgb('#4a4d4b')), Roughness=.55)); M['slate'] = m
    m, n = new_mat('w_chalk'); finish(n, n('ShaderNodeMixShader', None, _0=n.ramp(n.noise(posn(n), 160, 3, .7), .36, .5), _1=n('ShaderNodeBsdfTransparent'), _2=n('ShaderNodeBsdfDiffuse', None, Color=(.78, .77, .72)))); M['chalk'] = m
    M['gold'] = mat_simple('gold', srgb('#c9a765'), .35, .6); M['cream'] = mat_simple('cream', srgb('#e2d6bc'), .5)
    def awning(name, a, b, stripe=.16):
        m, n = new_mat('w_'+name); uv = uvn(n); ps = posn(n); x = n('ShaderNodeSeparateXYZ', None, _0=uv).outputs[0]
        st = n.m('GREATER_THAN', n.m('FRACT', n.m('DIVIDE', x, 2*stripe)), .5); c = n.mix(st, a, b); c = n.mix(n.ramp(n.noise(ps, 2.2, 6, .65), .45, .8, 0, .7), c, n.mix(1, c, (.42, .38, .3), 'MULTIPLY'))
        nm = n.nmap('Fabric031_1K-JPG_NormalGL.jpg', n.scale(uv, 5), .5); finish(n, n('ShaderNodeMixShader', None, _0=.35, _1=P(n, Base_Color=c, Roughness=.6, Normal=nm), _2=n('ShaderNodeBsdfTranslucent', None, Color=c))); return m
    M['awning_red'] = awning('awning_red', srgb('#6d1f22'), srgb('#d2c4a6')); M['awning_green'] = awning('awning_green', srgb('#2b4636'), srgb('#cfc6ad'), .11)
    return M
def mat_simple(name, col, rough, metal=0.0):
    m, n = new_mat('w_'+name); ps = posn(n); t = n.noise(ps, 25, 4)
    finish(n, P(n, Base_Color=n.mix(n.ramp(t, .4, .8), col, [c*.7 for c in col[:3]]), Metallic=metal, Roughness=n.ramp(t, .3, .7, max(.03, rough-.06), min(1, rough+.1)))); return m
def facade_mask(name, W, H, openings, bands, rng, peel=.5, ppm=56):
    """R = soot/water streaks, G = fallen plaster, B = rising damp / splash zone, A = 1.  Cracks go into R with G edge."""
    from PIL import Image, ImageDraw
    w, h = int(W*ppm), int(H*ppm); y = (np.arange(h)+.5)/ppm; x = (np.arange(w)+.5)/ppm; X, Y = np.meshgrid(x, y)     # row 0 = ground
    dirt = .8*sstep(.46, .78, fbm((h, w), 150, rng, 6, .6)); fine = fbm((h, w), 20, rng, 4, .6)
    wx = (fbm((h, w), 130, rng, 3)-.5)*26; ix = np.clip(np.arange(w)[None]+wx, 0, w-1).astype(int); c1 = .5*fbm((8, w), 62, rng, 5, .85)[:1]+.5*fbm((8, w), 9, rng, 2, .6)[:1]; col = np.take_along_axis(np.repeat(c1, h, 0), ix, 1); col = np.clip(col+.55*(fbm((h, w), 75, rng, 5, .65)-.5), 0, 1); col2 = np.repeat(fbm((8, w), 40, rng, 3, .7)[:1], h, 0)
    def run(u0, u1, v, L, k):
        d = v-Y; e = sstep(u0-.05, u0+.06, X)*sstep(u1+.05, u1-.06, X); return k*e*(d > 0)*np.exp(-np.maximum(d, 0)/L)
    for u0, u1, v0, v1, *_ in openings:
        if v0 > .4:
            dirt += run(u0-.18, u1+.18, v0-.08, .35+.6*rng.random(), .75)*(.12+.88*sstep(.44, .74, col))*(.55+.9*fine)
            for e in (u0-.17, u1+.17): dirt += run(e-.05, e+.05, v0-.06, .9+.8*rng.random(), .8)*(.5+col2)
    for v in bands: dirt += run(-1, W+1, v, .35+.3*rng.random(), .8)*sstep(.40, .75, .5*col+.5*col2)*(.4+1.1*fine)
    damp = np.exp(-Y/(.35+.55*fbm((h, w), 90, rng, 3)))*1.25; damp = np.clip(damp*(.6+.8*fine), 0, 1)
    pn = fbm((h, w), 95, rng, 6, .55)+.22*np.exp(-Y/.8)+.06*np.exp(-np.minimum(X, W-X)/.25); th = np.quantile(pn, 1-.035*peel) if peel > 0 else 9; pl = sstep(th, th+.012, pn)
    im = Image.new('L', (w, h)); d = ImageDraw.Draw(im)                                             # cracks
    for u0, u1, v0, v1, *_ in openings:
        if rng.random() < .5:
            p = np.array([rng.choice([u0, u1]), rng.choice([v0-.1, v1+.1])]); a = rng.uniform(0, 6.28) if False else (-math.pi/2 if p[1] < v1 else math.pi/2)+rng.normal()*.5
            for k in range(rng.integers(8, 26)): a += rng.normal()*.55; q = p+.07*np.array([math.cos(a), math.sin(a)]); d.line([*(p*ppm), *(q*ppm)], fill=int(255*rng.uniform(.5, 1)), width=1); p = q
    crack = np.asarray(im)/255.
    halo = np.clip(fbm((h, w), 10, rng, 2), 0, 1)*sstep(th-.03, th, pn)*.35
    A = np.stack([np.clip(dirt*(.65+.7*fine)+halo, 0, 1), pl, damp, 1-crack], -1).astype('f4')
    img = bpy.data.images.new(name, w, h, alpha=True, float_buffer=False); img.colorspace_settings.name = 'Non-Color'; img.alpha_mode = 'CHANNEL_PACKED'; img.pixels.foreach_set(A.ravel()); img.update(); img.pack(); return img
def plaster_mat(name, col, mask, W, H, wet=.5, brick='red', rough_plaster=.55):
    """painted plaster with stains, cracks and patches where the brick shows"""
    m, n = new_mat('w_'+name); uv = uvn(n); ps = posn(n)
    k = n('ShaderNodeTexImage', dict(image=mask, extension='EXTEND')); n.set(k, 'Vector', n.scale(uv, (1/W, 1/H, 1))); sp = n('ShaderNodeSeparateColor', None, _0=k.outputs[0]); dirt, peel, damp = sp.outputs[0], sp.outputs[1], sp.outputs[2]; crack = n.m('SUBTRACT', 1, k.outputs[1])
    v1 = n.scale(uv, .42); v2 = n.scale(n.add(uv, (3.3, 1.7, 0)), 1.31)
    t = n.m('ADD', n.m('MULTIPLY', n.grey(n.img('plaster-white_col.png', v1)), 1.5), n.m('MULTIPLY', n.grey(n.img('plaster_grey_04_diff_1k.jpg', v2)), 1.4)); t = n.ramp(t, .25, 1.25, .55, 1.18)
    fade = n.noise(n.scale(ps, (.55, .55, .35)), 1, 5); c = n.mix(fade, n.rgb([x*.80 for x in col[:3]]), n.rgb([min(1, x*1.12+.015) for x in col[:3]])); c = n.mix(1, c, t, 'MULTIPLY')
    c = n.mix(n.ramp(n.noise(ps, 1.1, 5), .55, .68, 0, .35), c, n.rgb([.6*x+.4*(sum(col[:3])/3) for x in col[:3]]))                # washed-out repair patches
    c = n.mix(n.m('MULTIPLY', dirt, .85), c, n.mix(1, c, (.24, .21, .18), 'MULTIPLY')); c = n.mix(n.m('MULTIPLY', damp, .8), c, n.mix(1, c, (.30, .30, .24), 'MULTIPLY')); c = n.mix(n.m('MULTIPLY', crack, .8), c, (.03, .025, .02, 1))
    br = n.mix(1, n.img(f'brick-{brick}_col.png', n.scale(uv, .72 if brick == 'red' else .5)), .75, 'MULTIPLY'); br = n.mix(n.noise(ps, 3, 4), br, n.mix(1, br, (.45, .42, .4), 'MULTIPLY'))
    c = n.mix(peel, c, br)
    nm = n.nmap('plaster-clay_nor.png', n.scale(uv, .55), rough_plaster); nb = n.nmap(f'brick-{brick}_nor.png', n.scale(uv, .72 if brick == 'red' else .5), 1.0)
    nn = n('ShaderNodeMix', dict(data_type='VECTOR')); n.set(nn, '_0', peel); n.set(nn, '_4', nm); n.set(nn, '_5', nb)
    h = n.m('ADD', n.m('MULTIPLY', peel, -1), n.m('MULTIPLY', crack, -.4)); nrm = n.bump(h, .018, 1, n.bump(n.noise(ps, 90, 3), .0012, .5, nn.outputs[1]))
    r = n.m('SUBTRACT', n.ramp(t, .5, 1.2, .72, .9), n.m('MULTIPLY', n.m('MAXIMUM', damp, n.m('MULTIPLY', dirt, .4)), .45*wet)); finish(n, P(n, Base_Color=c, Roughness=r, Normal=nrm)); return m
def brick_mat(name, mask, W, H, tint=(1, 1, 1), brick='red'):
    m, n = new_mat('w_'+name); uv = uvn(n); ps = posn(n); k = n('ShaderNodeTexImage', dict(image=mask, extension='EXTEND')); n.set(k, 'Vector', n.scale(uv, (1/W, 1/H, 1))); sp = n('ShaderNodeSeparateColor', None, _0=k.outputs[0]); s = .72 if brick == 'red' else .5
    c = n.mix(1, n.img(f'brick-{brick}_col.png', n.scale(uv, s)), tuple(tint)+(1,), 'MULTIPLY'); c = n.mix(n.noise(ps, 1.3, 5), n.mix(1, c, (.6, .55, .52), 'MULTIPLY'), c)
    c = n.mix(n.m('MULTIPLY', sp.outputs[0], .8), c, n.mix(1, c, (.28, .25, .23), 'MULTIPLY')); c = n.mix(n.m('MULTIPLY', sp.outputs[2], .8), c, n.mix(1, c, (.35, .36, .3), 'MULTIPLY'))
    finish(n, P(n, Base_Color=c, Roughness=n.m('SUBTRACT', .85, n.m('MULTIPLY', sp.outputs[2], .3)), Normal=n.nmap(f'brick-{brick}_nor.png', n.scale(uv, s), 1.3))); return m

# ------------------------------------------------------------------ building parts (local: u along the street, v up, w out of the wall)
def rotv(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])       # about v
def rotu(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])       # about u
def wall(b, W, H, ops, mat, depth, rng, wob=.012, step=.3):
    """wall sheet with real openings + reveals.  returns displacement function"""
    a = rng.random(6)*6; f = lambda u, v: wob*(np.sin(u*.9+a[0])*np.sin(v*.7+a[1])+.6*np.sin(u*2.1+a[2]+v*.8)+.4*np.sin(v*2.7+a[3]-u))
    def cuts(L, e):
        e = np.unique(np.round([0, L]+e, 4)); return np.concatenate([np.linspace(p, q, max(1, int((q-p)/step))+1)[:-1] for p, q in zip(e, e[1:])]+[[L]])
    U = cuts(W, [x for o in ops for x in o[:2]]); V = cuts(H, [x for o in ops for x in o[2:4] if 0 < x < H]); X, Y = np.meshgrid(U, V, indexing='ij')
    cu, cv = (U[1:]+U[:-1])/2, (V[1:]+V[:-1])/2; mask = np.ones((len(cu), len(cv)), bool)
    for o in ops: mask &= ~(((cu > o[0]) & (cu < o[1]))[:, None] & ((cv > o[2]) & (cv < o[3]))[None])
    Z = f(X, Y); b.grid(np.stack([X, Y, Z], -1), mat, np.stack([X, Y], -1), True, mask=mask)
    for o in ops:
        u0, u1, v0, v1 = o[:4]; d = -depth
        for (p, q) in (((u0, v0), (u0, v1)), ((u0, v1), (u1, v1)), ((u1, v1), (u1, v0)), ((u1, v0), (u0, v0))):
            b.quad([(p[0], p[1], f(*p)), (p[0], p[1], d), (q[0], q[1], d), (q[0], q[1], f(*q))], mat, [(p[0], p[1]), (p[0]+.0, p[1]+.2), (q[0]+.2, q[1]+.2), (q[0], q[1])])
    return f
WARM = np.array(kelvin(2700)); 
def room(b, M, u0, u1, v0, v1, rng, lit, depth=2.6, w0=-.34, tone=None, floor=None, rich=False, span=None, lim=None):
    """box room behind an opening, lighting baked as vertex 'glow' (parallax-correct, noise free)."""
    pad = .5+.5*rng.random(); a0, a1 = u0-pad, u1+.4+.4*rng.random(); a0, a1 = span or ((max(a0, lim[0]+.03), min(a1, lim[1]-.03)) if lim else (a0, a1)); f0 = v0-.75 if floor is None else floor; f1 = v1+.45; d1 = w0-depth
    tone = np.array(tone if tone is not None else rng.choice([(.62, .46, .30), (.58, .54, .45), (.38, .45, .34), (.60, .36, .25), (.40, .44, .52)])); RW = (a1-a0) if rich else 1; nl = max(3, int(RW/1.05)) if rich else 1; l0, l1 = (a0+.3, a1-.3) if span else (u0, u1); LL = [np.array([l0+(l1-l0)*(k+rng.uniform(.25, .75))/nl, f1-(1.0 if rich else .55)-rng.random()*(.4 if rich else .15), w0-depth*rng.uniform(.4, .8)]) for k in range(nl)]
    I = (rng.uniform(.8, 1.15)*(1 if span else .7) if rich else float(np.clip(np.exp(rng.normal()*.62-.25), .16, 2.2))) if lit else .010; I = I*np.array(wb(2850 if rich else rng.choice([2250, 2500, 2750, 2750, 3100, 3600, 5200], p=[.12, .22, .2, .2, .14, .08, .04])))/WARM*np.array([1, .97, .92] if not rich else [1, 1, 1])
    def shade(p, nrm, alb):
        t = .035 if rich else .11
        for L in LL: d = L-p; r2 = (d**2).sum(-1); c = np.clip((d*nrm).sum(-1)/np.sqrt(r2+1e-6), 0, 1); t = t+(.62*c/(r2+.16) if rich else 1.15*c/(r2+.35))
        return np.asarray(t)[..., None]*I*alb*WARM
    def panel(o, e1, e2, nrm, alb, n=7, mat='room'):
        s = np.linspace(0, 1, n); X = np.array(o)+s[:, None, None]*np.array(e1)+s[None, :, None]*np.array(e2); g = shade(X, np.array(nrm, float), np.array(alb)); g = g*(1+.12*(rng.random(g.shape[:2])-.5))[..., None]; g = g*np.where((X[..., 1:2] < f0+1.25) & (abs(nrm[1]) < .5), .33, 1) if rich else g; b.grid(X, M[mat], glow=g)
    N = max(9, int(RW/.28)) if rich else 7; dU, dV, dW = (a1-a0, 0, 0), (0, f1-f0, 0), (0, 0, -depth)
    panel((a0, f0, d1), dU, dV, (0, 0, 1), tone, max(9, N)); panel((a0, f0, w0), dW, dV, (1, 0, 0), tone, min(N, 17)); panel((a1, f0, w0), dW, dV, (-1, 0, 0), tone, min(N, 17)); panel((a0, f1, w0), dU, dW, (0, -1, 0), (.62, .56, .48) if rich else (.8, .78, .74), N); panel((a0, f0, w0), dU, dW, (0, 1, 0), (.3, .2, .12), N)
    def bx(u, v, w, s, alb):
        c = np.array([u, v, w]); g = shade(c+np.array([0, 0, s[2]/2]), np.array([0, .3, .95]), np.array(alb)); b.box(c, s, M['room'], glow=g+.02*I*np.array(alb), bevel=.002)
    for k in range(rng.integers(2, 5)+int(RW*.6)*rich):                                                                                  # pictures
        w, h = rng.uniform(.3, .7), rng.uniform(.3, .6); u, v = a0+.4+max(0, a1-a0-.8)*rng.random(), rng.uniform(v0+.4*(v1-v0), max(v1-.4, v0+.41*(v1-v0))); bx(u, v, d1+.02, (w+.06, h+.06, .03), (.08, .05, .03)); bx(u, v, d1+.04, (w, h, .01), (.55, .50, .40)); [bx(u+rng.uniform(-.25, .25)*w, v+rng.uniform(-.25, .2)*h, d1+.046+.002*j, (w*rng.uniform(.1, .45), h*rng.uniform(.08, .45), .004), rng.uniform(.04, .35)*np.array([1, rng.uniform(.6, 1), rng.uniform(.3, .9)])) for j in range(5)]
    nb = max(3, int(RW/1.9)); 
    for q in range(nb if rich else int(rng.random() < .6)):                                                                # bookshelves
        u = a0+.7+(a1-a0-1.4)*(q+rng.random()*.7)/nb if rich else a0+.6+max(0, a1-a0-1.2)*rng.random(); w = rng.uniform(.8, 1.1); top = min(f1-.4, f0+2.1)
        for v in np.arange(f0+.35, top, .33):
            bx(u, v, d1+.14, (w, .025, .26), (.25, .16, .09)); x = u-w/2+.03
            while x < u+w/2-.05: t = rng.uniform(.02, .055); h = rng.uniform(.16, .27); bx(x+t/2, v+.013+h/2, d1+.16, (t*.92, h, .17), rng.uniform(.03, .5)*rng.uniform(.75, 1.2, 3)*rng.choice([(1, .75, .5), (.45, .5, .55), (.9, .35, .22), (.4, .45, .25), (.9, .85, .7)])); x += t if rng.random() < .93 else .15
    if rich:
        for u, sg in ((a0, 1), (a1, -1)):
            def sh(du, v, w, sz, alb, wm=.0): c = np.array([u+sg*du, v, w]); g = shade(c+[sg*.05, 0, 0], np.array([sg*.9, .1, .4]), np.array(alb, float)); b.box(c, sz, M['room'], glow=(g+(.012+wm)*I*np.array(alb)*WARM), bevel=.002)
            w1 = w0-.35
            while w1 > d1+.5:
                sw = min(rng.uniform(.85, 1.25), w1-d1-.1); kind = rng.integers(0, 3); warm_ = .35 if rng.random() < .4 else 0; tops = np.arange(f0+.12, f0+2.35, .37 if kind else .33)
                for q in (0, sw): sh(.15, f0+1.2, w1-q, (.30, 2.4, .03), (.16, .085, .045))
                for v in tops:
                    sh(.15, v, w1-sw/2, (.28, .025, sw), (.24, .13, .07)); x = .05
                    while x < sw-.08:
                        t, h = (rng.uniform(.02, .055), rng.uniform(.17, .27)) if kind == 0 else (rng.uniform(.06, .10), rng.uniform(.14, .29)) if kind == 1 else (rng.uniform(.09, .24), rng.uniform(.06, .22))
                        if rng.random() < .9: sh(.17, v+.014+h/2, w1-x-t/2, (.17 if kind == 0 else min(t, .16), h, t*.9), rng.uniform(.05, .55)*np.array([(1, .75, .5), (.45, .5, .55), (.9, .35, .22), (.4, .45, .25), (.9, .85, .7), (.25, .12, .06)][rng.integers(0, 6)]), warm_)
                        x += t*(1 if kind == 0 else 1.18)
                w1 -= sw+(.02 if rng.random() < .7 else rng.uniform(.4, .8))
    for u, sg in ((a0, 1), (a1, -1)) if not rich else ():                                                                                     # side walls: frames / bottle shelves
        for w in np.arange(w0-.45, d1+.3, -.62):
            if rng.random() < (.85 if rich else .5):
                v = f0+rng.uniform(1.45, 1.75); x, h = rng.uniform(.3, .5), rng.uniform(.32, .62)
                def sb(du, v, w, sz, alb): c = np.array([u+sg*du, v, w]); g = shade(c, np.array([sg, 0, 0.]), np.array(alb, float)); b.box(c, sz, M['room'], glow=g+.01*I*np.array(alb), bevel=.002)
                if rich and rng.random() < .55:
                    for vv in (v-.15, v+.22):
                        sb(.09, vv, w, (.18, .03, .58), (.2, .12, .07))
                        for z in np.arange(-.25, .26, .075): hh = rng.uniform(.14, .27); sb(.09, vv+.015+hh/2, w+z, (.055, hh, .055), rng.uniform(.05, .6, 3)*rng.choice([(.4, .9, .5), (1, .6, .3), (.9, .9, .8), (.8, .25, .2)]))
                else: sb(.02, v, w, (.03, h+.06, x+.06), (.07, .04, .02)); sb(.04, v, w, (.01, h, x), (.75, .72, .62)); [sb(.046+.002*j, v+rng.uniform(-.25, .2)*h, w+rng.uniform(-.25, .25)*x, (.004, h*rng.uniform(.08, .5), x*rng.uniform(.1, .5)), rng.uniform(.04, .35)*np.array([1, rng.uniform(.6, 1), rng.uniform(.3, .9)])) for j in range(5)]
    for L in LL if lit else ():                                                                                          # pendant lamps
        r = rng.uniform(.13, .22); b.tube([(L[0], f1, L[2]), (L[0], L[1]+r*.6, L[2])], .004, M['dark'], 5); th = np.linspace(.15, np.pi*.62, 8)
        b.lathe(np.c_[r*np.sin(th), r*np.cos(th)], L, M['room'], 18, 1, glow=(3.2 if rich else 3)*I*WARM*np.array([1, .95, .85])); b.lathe([(0.001, -.05), (.035, -.03), (.035, .03), (0.001, .05)], L-np.array([0, .03+.04*rich, 0]), M['room'], 10, 1, glow=(26 if rich else 8)*WARM)
    if rich: furnish(b, M, a0, a1, f0, w0, d1, rng, shade, I)
    return I
def furnish(b, M, a0, a1, f0, w0, d1, rng, shade, I):
    """cafe interior: bar with bottles and a lit shelf, small tables with lamps, wall sconces (all baked, only for looking in from outside)"""
    def bx(c, s, alb, rot=None, bv=.004): c = np.array(c, float); b.box(c, s, M['room'], rot, bv, glow=shade(c+[0, s[1]/2, s[2]/2], np.array([0, .5, .85]), np.array(alb, float))+.012*I*np.array(alb))
    n = max(1, int((a1-a0)/4.5))
    for k in range(n):                                                                                                       # bar blocks
        u = a0+(a1-a0)*(k+.5+rng.normal()*.08)/n; L = rng.uniform(1.8, 2.6); bx((u, f0+.55, d1+.95), (L, 1.1, .5), (.20, .10, .05)); bx((u, f0+1.12, d1+.95), (L+.1, .045, .62), (.42, .26, .15))
        for v in (1.35, 1.72, 2.08):
            b.box((u, f0+v, d1+.12), (L, .03, .22), M['room'], glow=.55*I*WARM*np.array([.5, .3, .16])); b.box((u, f0+v+.02, d1+.03), (L, .012, .012), M['room'], glow=4.5*I*WARM); x = u-L/2+.06
            while x < u+L/2-.06: h = rng.uniform(.17, .30); t = rng.uniform(.055, .085); g = rng.choice([(.5, .16, .04), (.12, .3, .10), (.75, .62, .42), (.45, .06, .04), (.9, .85, .75), (.06, .10, .08)])*rng.uniform(.5, 1.3); b.lathe([(.001, 0), (t/2, 0), (t/2, h*.6), (t*.17, h*.78), (t*.17, h), (.001, h)], (x, f0+v+.015, d1+.13), M['room'], 9, 1, glow=I*WARM*np.array(g)*.8); x += t+rng.uniform(.008, .05)
        for x in np.arange(u-L/2+.25, u+L/2-.2, .55): bx((x, f0+.72, d1+1.55), (.34, .05, .34), (.33, .14, .07)); bx((x, f0+.36, d1+1.55), (.05, .7, .05), (.06, .05, .05))
    for u in np.arange(a0+.7, a1-.5, 1.25):                                                                                   # tables, chairs, table lamps
        w = w0-rng.uniform(.75, 1.7); u = u+rng.normal()*.12; bx((u, f0+.74, w), (.66, .035, .66), (.40, .23, .12)); bx((u, f0+.37, w), (.06, .72, .06), (.05, .05, .05))
        for sg in (-1, 1): x = u+sg*rng.uniform(.52, .66); bx((x, f0+.46, w), (.4, .04, .4), (.28, .14, .07)); bx((x+sg*.19, f0+.72, w), (.03, .42, .38), (.28, .14, .07)); [bx((x+q*.17, f0+.22, w+z*.17), (.03, .46, .03), (.18, .09, .05)) for q in (-1, 1) for z in (-1, 1)]
        c = np.array([u+rng.normal()*.1, f0+.76, w+rng.normal()*.1])
        if rng.random() < .6: b.lathe([(.05, 0), (.012, .02), (.012, .17)], c, M['room'], 10, 1, glow=.6*I*WARM*np.array([.6, .4, .2])); b.lathe([(.095, .15), (.06, .31)], c, M['room'], 16, 1, glow=3.4*I*WARM*np.array([1, .86, .62]))
        else: b.lathe([(.001, 0), (.03, 0), (.034, .07)], c, M['room'], 10, 1, glow=1.6*I*WARM*np.array([1, .7, .35])); b.lathe([(.001, .02), (.008, .035), (.001, .06)], c, M['room'], 6, 1, glow=22*WARM)
    for u in np.arange(a0+.9, a1-.3, 1.5): b.lathe([(.001, -.07), (.06, -.05), (.07, .05), (.05, .09)], (u, f0+2.0, d1+.12), M['room'], 12, 1, glow=5.5*I*WARM)
def curtain(b, M, u0, u1, v0, v1, rng, I, w=-.28, sheer=False, gather=.4):
    n = int((u1-u0)*42)+6; u = np.linspace(0, 1, n); v = np.linspace(0, 1, 9); U, V = np.meshgrid(u, v, indexing='ij'); ph = rng.random()*6; f = rng.uniform(11, 16)/(u1-u0+.3)
    pull = 1-gather*np.sin(np.pi*np.clip(1.15-V, 0, 1))*(.4 if sheer else .9); side = rng.choice([0, 1]); x = (side+(U-side)*pull) if gather else U
    wv = .022*np.sin(U*(u1-u0)*2*np.pi*f/1.0*.35+ph+.5*np.sin(V*3+ph))*(1.2-.5*V); g = I*.66*WARM*np.array([1, .93, .8])*(.6+.55*np.cos(U*(u1-u0)*2*np.pi*f*.35+ph)[..., None]*.6+.25*V[..., None]); b.grid(np.stack([u0+x*(u1-u0), v0+V*(v1-v0), w+wv], -1), M['curtain'], glow=np.clip(g, 0, None))
def shutter(b, u0, u1, v0, v1, mat, ang, hinge, rng, w0=.035):
    """louvred wing hinged at u=hinge, ang = opening angle from the wall (0 = flat on wall)"""
    W = u1-u0; H = v1-v0; sgn = 1 if u0 >= hinge-1e-6 else -1; R = rotv(-sgn*ang); O = np.array([hinge, (v0+v1)/2, w0])
    def bx(x, y, s, r=None, z=0, bv=.003): q = R @ np.array([x, y, z]); b.box(O+q, s, mat, R if r is None else R @ r, bv)
    t = .035
    for x in (.03, W-.03): bx(sgn*x, 0, (.06, H, t))
    for y in (-H/2+.05, 0, H/2-.05): bx(sgn*W/2, y, (W-.12, .1 if y else .06, t))
    for half in (-1, 1):
        n = int((H/2-.13)/.052); ys = np.linspace(.055, H/2-.12, n)
        for y in ys: bx(sgn*W/2, half*y, (W-.12, .046, .009), rotu(.6+rng.normal()*.03+(.5 if rng.random() < .02 else 0)), bv=.001)
def window(b, M, o, st, rng, lit=False):
    """complete casement window in opening o"""
    u0, u1, v0, v1 = o[:4]; W = u1-u0; H = v1-v0; fr = st['frame']; w = -.17; sm = st.get('surround_mat', M['stone'])
    if st.get('surround', True):
        t = st.get('sw', .13); p = .045
        for u in (u0-t/2, u1+t/2): b.box((u, (v0+v1)/2, p/2-.01), (t, H+.002, p+.03), sm, bevel=.008)
        b.box(((u0+u1)/2, v1+t/2, p/2-.01), (W+2*t, t, p+.03), sm, bevel=.008)
        if st.get('hood'): b.box(((u0+u1)/2, v1+t+.05, .06), (W+2*t+.14, .07, .2), sm, bevel=.012); b.box(((u0+u1)/2, v1+t+.10, .05), (W+2*t+.06, .05, .13), sm, bevel=.01)
    b.box(((u0+u1)/2, v0-.045, .02), (W+.32, .09, .26), sm, bevel=.012)
    e = .055
    for u in (u0+e/2, u1-e/2): b.box((u, (v0+v1)/2, w), (e, H, .07), fr)
    for v in (v0+e/2, v1-e/2): b.box(((u0+u1)/2, v, w), (W-2*e, e, .07), fr)
    tr = v0+H*.70 if H > 1.35 else None; top = tr if tr else v1-e
    if tr: b.box(((u0+u1)/2, tr, w+.01), (W-2*e, .075, .085), fr); top = tr-.037
    mid = (u0+u1)/2; ajar = rng.random() < .12
    def leaf(a, c, d, f, ang=0):
        L = c-a; h = f-d; R = rotv(ang); hin = a if ang >= 0 else c; O = np.array([hin, (d+f)/2, w+.012]); q = lambda x, y, z=0: O+R @ np.array([x-hin, y-(d+f)/2, z])
        for x in (a+.022, c-.022): b.box(q(x, (d+f)/2), (.044, h, .05), fr, R)
        for y in (d+.026, f-.022): b.box(q((a+c)/2, y), (L-.088, .05, .05), fr, R)
        if h > .75:
            for k in range(1, st.get('bars', 1)+1): b.box(q((a+c)/2, d+h*k/(st.get('bars', 1)+1)), (L-.09, .022, .03), fr, R, .002)
        jx, jy = rng.normal(size=2)*.006; g = [(a+.04, d+.04), (c-.04, d+.04), (c-.04, f-.04), (a+.04, f-.04)]; b.quad([q(x, y, jx*(x-a)/L*3+jy*(y-d)) for x, y in g], M['glass'])
    leaf(u0+e, mid-.004, v0+e, top, 0); leaf(mid+.004, u1-e, v0+e, top, .0 if not ajar else -.25*rng.random()); b.box((mid, (v0+e+top)/2, w+.05), (.035, top-v0-e, .02), fr)
    if tr: leaf(u0+e, mid-.004, tr+.037, v1-e); leaf(mid+.004, u1-e, tr+.037, v1-e)
    I = room(b, M, u0, u1, v0, v1, rng, lit, lim=st.get('lim'))
    k = rng.random()
    if k < .42: curtain(b, M, u0-.05, mid-W*.12, v0-.1, v1, rng, I, gather=.55); curtain(b, M, mid+W*.12, u1+.05, v0-.1, v1, rng, I, gather=.55)
    elif k < .75: curtain(b, M, u0-.02, u1+.02, v0-.05, v1, rng, I, sheer=True, gather=0)
    if k > .6 and rng.random() < .7: b.box((rng.uniform(u0+.2, u1-.2), v0+.12, -.27), (.13, .16, .13), M['room'], glow=.5*I*np.array([.5, .25, .15])*WARM+.003)
    if st.get('shutter'):
        sw = W/2+.01
        for hinge, a, c in ((u0-.01, u0-.01-sw, u0-.01), (u1+.01, u1+.01, u1+.01+sw)):
            ang = abs(rng.normal())*.09+.02 if rng.random() < .85 else rng.uniform(.5, 1.6)
            shutter(b, a, c, v0+.01, v1-.01, st['shutter'], ang, hinge, rng, .035 if not st.get('surround', True) else .075)
def cornice(b, W, v, mat, k=1.0, dent=False):
    for dv, h, d in ((0, .10*k, .10*k), (.10*k, .06*k, .16*k), (.16*k, .12*k, .27*k), (.28*k, .05*k, .33*k)): b.box((W/2, v+dv+h/2, d/2-.02), (W+.02, h, d+.04), mat, bevel=.012)
    if dent:
        for u in np.arange(.15, W-.05, .24): b.box((u, v+.05*k, .11*k), (.11, .10*k, .12*k), mat, bevel=.006)
def balcony(b, M, u0, u1, v, rng, d=.85):
    b.box(((u0+u1)/2, v-.08, d/2), (u1-u0, .14, d+.05), M['stone'], bevel=.02); b.box(((u0+u1)/2, v-.02, d/2+.01), (u1-u0+.08, .05, d+.1), M['stone'], bevel=.015)
    for u in (u0+.2, u1-.2):
        for k in range(4): b.box((u, v-.2-.1*k, (d*.75-.2*k)/2), (.14, .11, d*.75-.2*k), M['stone'], bevel=.02)
    I = M['iron']; z = d-.02; h = .95
    def rail(p, q):
        p, q = np.array(p, float), np.array(q, float); L = np.linalg.norm(q-p)
        for y, r in ((h, .02), (h-.09, .009), (.1, .011)): b.tube([p+[0, y, 0], q+[0, y, 0]], r, I, 7)
        for t in np.linspace(0, 1, int(L/.115)+1):
            x = p+(q-p)*t; b.tube([x+[0, .02, 0], x+[0, h, 0]], .0075, I, 5, caps=False)
        for t in (np.arange(int(L/.115))+.5)/int(L/.115):
            x = p+(q-p)*t; a = np.linspace(0, 2*np.pi, 11); e = (q-p)/L; b.tube([x+e*.04*math.cos(s)+np.array([0, h-.045+.04*math.sin(s), 0]) for s in a], .004, I, 4, caps=False)
    rail((u0, v, 0), (u0, v, z)); rail((u0, v, z), (u1, v, z)); rail((u1, v, z), (u1, v, 0))
def roof(b, W, H, M, rng, eave=.42, run=5.0, pitch=.86):
    """pan-tile roof as displaced sheet + ridge, gutter, chimneys"""
    nu = max(12, int(W/.21)*7); L = run/math.cos(pitch); nr = int(L/.33); rows = np.concatenate([np.linspace(k*.33, k*.33+.325, 3) for k in range(nr)]); u = np.linspace(-.05, W+.05, nu)
    U, R = np.meshgrid(u, rows, indexing='ij'); ph = (U/.21) % 1; wave = np.where(ph < .62, np.sin(ph/.62*np.pi)*.045, -np.sin((ph-.62)/.38*np.pi)*.022); fr = (R % .33)/.33; rr = np.floor(R/.33+1e-6); jit = np.random.default_rng(int(H*100)).normal(size=(400, 80))[np.floor(U/.21).astype(int) % 400, rr.astype(int) % 80]
    h = wave+.035*(1-fr)+jit*.005+.02*np.sin(U*.8)*np.sin(R*.9); s, c = math.sin(pitch), math.cos(pitch); b.grid(np.stack([U, H+R*s+h*c, eave-R*c+h*s], -1), M['tiles'], np.stack([U, R], -1), True, flip=True)
    top = H+nr*.33*s; zt = eave-nr*.33*c; b.tube([(x, top+.02, zt) for x in np.linspace(-.05, W+.05, 12)], .10, M['tiles'], 8); b.quad([(W, H, eave-2*nr*.33*c), (0, H, eave-2*nr*.33*c), (0, top, zt), (W, top, zt)], M['tiles'])
    b.box((W/2, H-.03, eave/2), (W+.05, .04, eave+.05), M['frame_brown'])                                                          # soffit
    th = np.linspace(np.pi, 2*np.pi, 9); uu = np.linspace(-.02, W+.02, 9); G = np.stack([np.repeat(uu[:, None], 9, 1), H+.02+.075*np.sin(th)[None]+.012*np.sin(uu*1.3)[:, None], eave+.07+.075*np.cos(th)[None].repeat(9, 0)], -1); b.grid(G, M['zinc']); b.tube([(x, H+.02+.012*math.sin(x*1.3), eave+.145) for x in uu], .011, M['zinc'], 6)
    for k in range(rng.integers(1, 3)):
        x = rng.uniform(.7, W-.7); z = zt+rng.uniform(.3, 1.2); y = H+(eave-z)/c*s; b.box((x, y+.35, z), (.62, 1.9, .45), M['brickm'], bevel=.01); b.box((x, y+1.33, z), (.74, .08, .57), M['stone_grey'], bevel=.01)
        for q in (-.14, .14): b.lathe([(.075, 0), (.085, .28), (.07, .3), (.06, .02)], (x+q, y+1.37, z), M['tiles'], 10, 1)
    return lambda x, r: (x, H+r*s, eave-r*c)
def dormer(b, M, at, st, rng, lit):
    x, y, z = at; w, h = 1.15, 1.35; side = M['zinc']
    b.box((x, y+h/2, z-.03), (w+.24, h+.1, .1), M['frame_white'], bevel=.01) if False else None
    window(b, M, (x-.42, x+.42, y+.2, y+h), dict(st, shutter=None, hood=False, surround=False), rng, lit) if False else None
    for q in (-1, 1): b.box((x+q*(w/2), y+h/2, z-.7), (.08, h, 1.5), side, bevel=.01)
    fr = M['frame_white']
    for q in (-1, 1): b.box((x+q*.47, y+h/2, z+.05), (.13, h, .1), fr)
    b.box((x, y+.12, z+.05), (.85, .24, .1), fr); b.box((x, y+h-.05, z+.05), (1.05, .12, .1), fr); b.box((x, y+.7, z+.05), (.05, 1.0, .06), fr); b.box((x, y+.85, z+.05), (.85, .035, .05), fr)
    b.quad([(x-.42, y+.24, z+.03), (x+.42, y+.24, z+.032), (x+.42, y+h-.1, z+.034), (x-.42, y+h-.1, z+.03)], M['glass'])
    g = (.55*WARM if lit else np.array([.004, .005, .007])); b.quad([(x-.45, y+.2, z-.3), (x+.45, y+.2, z-.3), (x+.45, y+h, z-.3), (x-.45, y+h, z-.3)], M['room'], glow=np.array([g*.6, g*.7, g*1.3, g]))
    a = .55
    for q in (-1, 1): b.box((x+q*.36, y+h+.2, z-.62), (.86, .05, 1.75), M['tiles'], np.array([[math.cos(a), q*math.sin(a), 0], [-q*math.sin(a), math.cos(a), 0], [0, 0, 1]]), .01)
    b.raw([(x-.6, y+h-.02, z+.08), (x+.6, y+h-.02, z+.08), (x, y+h+.38, z+.08)], [[0, 1, 2]], fr, [(0, 0), (1, 0), (.5, .4)])
def door(b, M, o, col, rng, lit=True, step=True):
    u0, u1, v0, v1 = o[:4]; W = u1-u0; H = v1-v0; w = -.2; fl = v0+min(2.12, H-.35); sm = M['stone']; t = .17
    for u in (u0-t/2, u1+t/2): b.box((u, (v0+v1)/2, .04), (t, H, .13), sm, bevel=.012)
    b.box(((u0+u1)/2, v1+t/2, .04), (W+2*t, t, .13), sm, bevel=.012); b.box(((u0+u1)/2, v1+t+.04, .08), (W+2*t+.16, .08, .24), sm, bevel=.015)
    if step: b.box(((u0+u1)/2, .07, .16), (W+.3, .15, .5), M['stone_grey'], bevel=.02)
    b.box(((u0+u1)/2, fl+.03, w), (W, .07, .1), col)
    for u in (u0+.035, u1-.035): b.box((u, (v0+v1)/2, w), (.07, H, .1), col)
    two = W > 1.25; L = [(u0+.07, (u0+u1)/2), ((u0+u1)/2, u1-.07)] if two else [(u0+.07, u1-.07)]
    for a, c in L:
        b.box(((a+c)/2, (v0+fl)/2, w), (c-a-.006, fl-v0-.01, .045), col)
        for y0, y1 in ((.14, .72), (.86, 1.32), (1.44, 1.96)):
            for s, k in ((0, .016), (.045, -.0), (.075, .02)):
                if s == .045: continue
                b.box(((a+c)/2, v0+(y0+y1)/2, w+.022+k/2), (c-a-.2-2*s, y1-y0-2*s, k+.01), col, bevel=.008)
    b.tube([(L[-1][0]+.07, v0+1.0, w+.03), (L[-1][0]+.07, v0+1.02, w+.08), (L[-1][0]+.16, v0+1.02, w+.085)], .011, M['brass'], 8); b.box((L[-1][0]+.07, v0+1.0, w+.028), (.045, .2, .01), M['brass'])
    b.quad([(u0+.07, fl+.07, w), (u1-.07, fl+.07, w), (u1-.07, v1, w), (u0+.07, v1, w)], M['glass'])
    for u in np.linspace(u0, u1, 5)[1:-1]: b.box((u, (fl+v1)/2, w+.01), (.022, v1-fl, .03), col, bevel=.002)
    g = (.75 if lit else .01)*WARM; b.quad([(u0-.1, fl, w-.5), (u1+.1, fl, w-.5), (u1+.1, v1+.2, w-.5), (u0-.1, v1+.2, w-.5)], M['room'], glow=np.array([g*.5, g*.5, g, g]))
def shopfront(b, M, o, col, rng, lit=True, door_at=1, name='', deep=4.0, display=True, transom=True, span=None, lim=None):
    """wooden shop front with stall riser, big panes, recessed glazed door and fascia board"""
    u0, u1, v0, v1 = o[:4]; w = -.12; fas = .42; g1 = v1-fas; n = 3 if u1-u0 > 2.9 else 2; E = np.linspace(u0+.1, u1-.1, n+1); ri = .52
    for u in (u0+.05, u1-.05): b.box((u, (v0+g1)/2, w+.05), (.16, g1-v0, .16), col, bevel=.01); b.box((u, v0+.15, w+.07), (.2, .3, .2), col, bevel=.012); b.box((u, g1-.06, w+.07), (.2, .1, .2), col, bevel=.012)
    b.box(((u0+u1)/2, g1+fas/2, .02), (u1-u0+.14, fas, .1), col, bevel=.01); b.box(((u0+u1)/2, v1+.03, .06), (u1-u0+.24, .07, .24), col, bevel=.015); b.box(((u0+u1)/2, g1+.01, .05), (u1-u0+.18, .045, .15), col, bevel=.01)
    for k in range(n):
        a, c = E[k], E[k+1]; isd = k == door_at; ww = w-(.0 if not isd else .0); y0 = v0 if isd else v0+ri
        for u in (a, c): b.box((u, (v0+g1)/2, ww), (.07, g1-v0, .09), col)
        tz = g1-.5 if transom else g1
        if transom: b.box(((a+c)/2, tz, ww), (c-a, .06, .08), col)
        b.box(((a+c)/2, g1-.03, ww), (c-a, .06, .08), col)
        if transom:
            for u in np.linspace(a, c, 4)[1:-1]: b.box((u, (tz+g1)/2, ww), (.028, g1-tz, .04), col, bevel=.003)
        if isd:
            for u in (a+.09, c-.09): b.box((u, (v0+tz)/2+.02, ww+.02), (.10, tz-v0-.06, .05), col)
            b.box(((a+c)/2, v0+.2, ww+.02), (c-a-.2, .38, .05), col); b.box(((a+c)/2, tz-.09, ww+.02), (c-a-.2, .1, .05), col); b.tube([(a+.09, v0+.95, ww+.05), (a+.09, v0+.97, ww+.1), (a+.09, v0+1.25, ww+.1), (a+.09, v0+1.27, ww+.05)], .012, M['brass'], 8)
        else:
            b.box(((a+c)/2, v0+ri/2, ww), (c-a, ri, .06), col); b.box(((a+c)/2, v0+ri/2, ww+.035), (c-a-.22, ri-.2, .03), col, bevel=.012); b.box(((a+c)/2, y0+.02, ww+.05), (c-a, .05, .2), col, bevel=.01)
        j = rng.normal(size=2)*.004; b.quad([(a+.03, y0, ww), (c-.03, y0, ww+j[0]), (c-.03, tz, ww+j[1]), (a+.03, tz, ww)], M['glass'])
        if transom: b.quad([(a+.03, tz, ww), (c-.03, tz, ww-j[0]), (c-.03, g1, ww), (a+.03, g1, ww+j[1])], M['glass'])
    I = np.ones(3)*.9 if span == 'shared' else room(b, M, u0+.3, u1-.2, v0+.6, v1-.2, rng, lit, depth=deep, w0=-.2, floor=v0+.02, tone=(.46, .31, .20), rich=True, span=span, lim=lim)
    if display and lit:                                                                                                    # goods in the window
        for k in range(n):
            if k == door_at: continue
            a, c = E[k]+.1, E[k+1]-.1; b.box(((a+c)/2, v0+ri-.05, -.45), (c-a, .04, .5), M['room'], glow=.22*WARM*np.array([.6, .4, .25]))
            x = a+.05
            while x < c-.12:
                t = rng.uniform(.07, .2); h = rng.uniform(.1, .42); g = rng.uniform(.08, .8, 3)*rng.choice([(1, .75, .5), (.8, .9, .7), (1, .5, .35), (.9, .9, .9)])*WARM*.30
                if rng.random() < .5: b.box((x+t/2, v0+ri-.03+h/2, -.4-rng.random()*.2), (t, h, t), M['room'], rotv(rng.normal()*.4), glow=g)
                else: b.lathe([(.001, 0), (t*.45, 0), (t*.5, h*.4), (t*.2, h*.7), (t*.22, h), (.001, h)], (x+t/2, v0+ri-.03, -.42-rng.random()*.15), M['room'], 14, 1, glow=g)
                x += t+rng.uniform(.03, .15)
    return I
def lantern(b, M, c, s=1.0, bracket=None):
    """old-town lantern hanging below point c (axis=v).  returns lamp centre"""
    I = M['iron']; x, y, z = c; r0, r1, h = .10*s, .155*s, .34*s; cy = y-.62*s
    for a in range(4):
        q = a*math.pi/2+math.pi/4; q2 = q+math.pi/2; p = lambda r, v, k: np.array([x+r*math.cos(k), v, z+r*math.sin(k)]); R = 1.414
        b.tube([p(r0*R, cy, q), p(r1*R, cy+h, q)], .009*s, I, 5); b.tube([p(r1*R, cy+h, q), p(r1*R, cy+h, q2)], .012*s, I, 5); b.tube([p(r0*R, cy, q), p(r0*R, cy, q2)], .011*s, I, 5); b.quad([p(r0*R, cy, q), p(r0*R, cy, q2), p(r1*R, cy+h, q2), p(r1*R, cy+h, q)], M['glass'])
        b.raw([p(r1*R*1.12, cy+h, q), p(r1*R*1.12, cy+h, q2), p(.05*s, cy+h+.15*s, q2), p(.05*s, cy+h+.15*s, q)], np.array([[0, 1, 2, 3]]), I, np.zeros((4, 2)))
    b.lathe([(.05*s, 0), (.05*s, .06*s), (.075*s, .07*s), (.02*s, .11*s), (.025*s, .13*s), (.001, .15*s)], (x, cy+h+.14*s, z), I, 12, 1); b.tube([(x, cy+h+.28*s, z), (x, y, z)], .008*s, I, 6)
    b.lathe([(.001, 0), (.03*s, .02*s), (.042*s, .08*s), (.03*s, .15*s), (.001, .17*s)], (x, cy+.08*s, z), M['lamp'], 12, 1)
    if bracket is not None:                                                                                                  # wrought arm back to wall at w=0
        b.tube([(x, y, -.02), (x, y, z+.06)], .014*s, I, 7); a = np.linspace(0, 1, 14); b.tube([(x, y-.42*(1-t)**2*1.0, z*t) for t in a], .010*s, I, 6); b.box((x, y-.2, .01), (.06, .62, .02), I)
        t = np.linspace(0, 4.2*np.pi/2, 20); b.tube([(x, y-.11+.09*(1-q/9)*math.sin(q), z*.42+.09*(1-q/9)*math.cos(q)) for q in t], .006, I, 5)
    return np.array([x, cy+.16*s, z])
def text(s, size, mat, col, matrix, font='/usr/share/fonts', depth=.004, align='CENTER', bold=False, family='Caladea'):
    """extruded text lying in local XY plane"""
    import glob
    c = bpy.data.curves.new('txt', 'FONT'); c.body = s; c.size = size; c.extrude = depth; c.align_x = align; c.align_y = 'CENTER'; c.resolution_u = 4
    k = [f for f in glob.glob(font+'/**/*.[to]tf', recursive=True) if family.lower() in f.lower() and ('bold' in f.lower()) == bold and 'italic' not in f.lower()]
    if k: c.font = bpy.data.fonts.load(sorted(k)[0], check_existing=True)
    o = bpy.data.objects.new('txt', c); col.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); bpy.data.curves.remove(c)
    me.materials.clear(); me.materials.append(mat); o = bpy.data.objects.new('sign_'+s[:8], me); col.objects.link(o); o.matrix_world = matrix; return o

# ------------------------------------------------------------------ whole buildings
def tile_sheet(b, M, O, eu, er, W, L, seed=0):
    """pan tiles on an arbitrary slope: origin O (eave corner), eu along the eave, er up the slope"""
    O, eu, er = (np.array(x, float) for x in (O, eu, er)); en = np.cross(eu, er); nr = int(L/.33); rows = np.concatenate([np.linspace(k*.33, k*.33+.325, 3) for k in range(nr)]); u = np.linspace(0, W, max(12, int(W/.21)*7)); U, R = np.meshgrid(u, rows, indexing='ij')
    ph = (U/.21) % 1; h = np.where(ph < .62, np.sin(ph/.62*np.pi)*.045, -np.sin((ph-.62)/.38*np.pi)*.022)+.035*(1-(R % .33)/.33)+np.random.default_rng(seed).normal(size=(400, 80))[np.floor(U/.21).astype(int) % 400, np.floor(R/.33+1e-6).astype(int) % 80]*.005
    b.grid(O+U[..., None]*eu+R[..., None]*er+h[..., None]*en, M['tiles'], np.stack([U, R], -1), True)
def building(col, M, name, P0, P1, sp, seed):
    """sp: floors=[ground h, h1, h2..], n=window columns, ww/wh window size, colour, ground=[(kind,u0,u1,v1,opts)], shutter colour, frame, lit prob, wall='plaster'|'brick', timber, gable, balcony=[(floor,col)], quoins, hood, dormers"""
    rng = np.random.default_rng(seed); P0, P1 = np.array(P0, float), np.array(P1, float); W = np.linalg.norm(P1-P0); t = (P1-P0)/W; b = MB(seed)
    mtx = Matrix(((t[0], 0, t[1], P0[0]), (t[1], 0, -t[0], P0[1]), (0, 1, 0, 0), (0, 0, 0, 1)))
    F = sp['floors']; H = sum(F); n = sp['n']; ww, wh = sp.get('ww', 1.02), sp.get('wh', 1.62); lit = sp.get('lit', .45)+.12; fr = M[sp.get('frame', 'frame_white')]
    sh = M['paint'](name+'_sh', srgb(sp['shutter']), chips=.8) if sp.get('shutter') else None; ops = []; wins = []
    v = F[0]; pitch = W/n
    for f, fh in enumerate(F[1:], 1):
        h = wh*(1.0 if f == 1 else .93 if f == 2 else .72)
        for k in range(n):
            c = (k+.5)*pitch+sp.get('shift', 0); v0 = v+.82*(fh/3.0)
            bal = (f, k) in sp.get('balcony', []); o = (c-ww/2, c+ww/2, v+.12 if bal else v0, v0+h); ops.append(o); wins.append((o, f, k, bal))
        v += fh
    G = []
    for g in sp.get('ground', []): o = (g[1], g[2], g[4].get('v0', 0.0) if len(g) > 4 else 0.0, g[3]); ops.append(o); G.append((g[0], o, g[4] if len(g) > 4 else {}))
    bands = [F[0]-.1, H-.05]; mask = facade_mask(name+'_mask', W, H+.01, ops, bands, rng, sp.get('peel', .6))
    mat = plaster_mat(name+'_wall', srgb(sp['colour']), mask, W, H, brick=sp.get('brick', 'red')) if sp.get('wall', 'plaster') == 'plaster' else brick_mat(name+'_wall', mask, W, H, sp.get('tint', (1, 1, 1)), sp.get('brick', 'red'))
    M['brickm'] = M.get('brickm') or brick_mat('chimney', mask, W, H, (.8, .75, .72)); f = wall(b, W, H, ops, mat, .24, rng, .014)
    D = 10.0
    for u, s, y0 in ((0, 1, sp.get('open0', 0)), (W, -1, sp.get('open1', 0))): b.quad([(u, y0, -D), (u, y0, 0), (u, H, 0), (u, H, -D)][::s], mat, [(-D % W, y0), (0, y0), (0, H), (-D % W, H)][::s])      # party walls (open0/1: rooms run through behind them)
    st = dict(frame=fr, shutter=sh, surround=sp.get('surround', True), hood=False, bars=sp.get('bars', 1), surround_mat=M[sp.get('trim', 'stone')])
    for o, fl, k, bal in wins:
        s = dict(st, hood=sp.get('hood') and fl == 1, shutter=None if bal and rng.random() < .3 else sh, lim=(k*pitch+sp.get('shift', 0), (k+1)*pitch+sp.get('shift', 0))); window(b, M, o, s, rng, rng.random() < lit)
        if bal: balcony(b, M, o[0]-.42, o[1]+.42, o[2]-.02, rng)
    gs = sorted(o[:2] for q, o, z in G); ends = [0]+[(p[1]+q[0])/2 for p, q in zip(gs, gs[1:])]+[W]                               # rooms never reach into the neighbouring bay
    for kind, o, opt in G:
        i = gs.index(o[:2]); lim = (ends[i], ends[i+1])
        if kind == 'door': door(b, M, o, M['paint'](name+'_door', srgb(opt.get('colour', '#3a4a3c')), chips=.6), rng, rng.random() < .8)
        elif kind == 'shop': shopfront(b, M, o, M['paint'](name+'_shop', srgb(opt.get('colour', '#23352c')), chips=.45), rng, opt.get('lit', True), opt.get('door_at', 1), span=opt.get('span'), deep=opt.get('deep', 4.0), lim=lim)
        elif kind == 'win': window(b, M, o, dict(st, hood=False, lim=lim), rng, opt.get('lit', rng.random() < .5))
    x = 0; mz = M[sp.get('plinth', 'stone_grey')]                                                                          # plinth, broken by ground openings
    for a, c in sorted([(o[0], o[1]) for k, o, q in G if o[2] < .5])+[(W, W)]:
        a2 = a-(.19 if a < W else 0); y = x
        while y < a2-.02: e = min(a2, y+rng.uniform(.7, 1.3)); e = a2 if a2-e < .3 else e; b.box(((y+e)/2, .27+rng.normal()*.004, .02+rng.normal()*.004), (e-y-.006, .56, .10), mz, bevel=.012); y = e
        x = c+(.19 if a < W else 0)
    if sp.get('band', True): b.box((W/2, F[0]-.08, .02), (W, .16, .12), M[sp.get('trim', 'stone')], bevel=.015); b.box((W/2, F[0]+.01, .04), (W, .05, .17), M[sp.get('trim', 'stone')], bevel=.012)
    if sp.get('quoins'):
        y = .6; k = 0
        while y < H-.4: 
            for u, s in ((0, 1), (W, -1)): L = .44 if k % 2 else .27; b.box((u+s*L/2, y+.17, .015), (L, .335, .07), M[sp.get('trim', 'stone')], bevel=.014)
            y += .345; k += 1
    if sp.get('timber'):                                                                                                    # half-timbering above the ground floor
        T = M['timber']; y = F[0]
        for i, fh in enumerate(F[1:]):
            y1 = y+fh; edge = [0]+sorted(sum([[o[0], o[1]] for o, fl, k, q in wins if fl == i+1], []))+[W]
            for yy in (y+.08, y1-.1): b.box((W/2, yy, .035), (W, .2, .1), T, bevel=.012)
            for u in edge: b.box((min(max(u, .09), W-.09)+(0 if u in (0, W) else (-.08 if edge.index(u) % 2 else .08)), (y+y1)/2, .03), (.17, fh, .09), T, np.array(Matrix.Rotation(rng.normal()*.008, 3, 'Z')), .012)
            sill = [o for o, fl, k, q in wins if fl == i+1][0]
            for yy in (sill[2]-.09, sill[3]+.09): b.box((W/2, yy, .025), (W, .14, .08), T, bevel=.01)
            for q in range(0, len(edge)-1, 2):
                a, c = edge[q]+.1, edge[q+1]-.1
                if c-a > .35:
                    d = np.array([c-a, (sill[2]-.1)-(y+.15)]); s = 1 if (q//2+i) % 2 else -1; b.box(((a+c)/2, y+.13+d[1]/2, .02), (np.hypot(*d), .13, .07), T, np.array(Matrix.Rotation(s*math.atan2(d[1], d[0]), 3, 'Z')), .01)
                    b.box(((a+c)/2, (sill[2]+sill[3])/2, .02), (.13, sill[3]-sill[2], .07), T, bevel=.01)
            y = y1
    if sp.get('gable'):
        hg = W*.62; a = math.atan2(hg, W/2); L = math.hypot(W/2, hg)+.5; k = 9; p = [(0, H, 0), (W, H, 0), (W/2, H+hg, 0)]; b.raw(p, [[0, 1, 2]], mat, [(0, H*.6), (W, H*.6), (W/2, H*.6+hg*.4)])
        o = (W/2-.4, W/2+.4, H+.5, H+1.6); b.bb(o[0]-.1, o[1]+.1, o[2]-.1, o[3]+.1, .0, .06, M['timber']); b.quad([(o[0], o[2], .07), (o[1], o[2], .07), (o[1], o[3], .07), (o[0], o[3], .07)], M['room'], glow=.5*WARM); b.quad([(o[0], o[2], .085), (o[1], o[2], .085), (o[1], o[3], .086), (o[0], o[3], .085)], M['glass'])
        b.bb(o[0], o[1], (o[2]+o[3])/2-.02, (o[2]+o[3])/2+.02, .07, .1, fr); b.bb(W/2-.025, W/2+.025, o[2], o[3], .07, .1, fr)
        if sp.get('timber'):
            for y in (H+.06, H+hg*.42): w = W*(1-(y-H)/hg); b.box((W/2, y+.02, .035), (w, .18, .09), M['timber'], bevel=.012)
            for q in (-1, 1):
                for x in (.95, 1.9): y1 = H+hg*(1-x/(W/2)); b.box((W/2+q*x, (H+y1)/2, .03), (.15, max(.1, y1-H), .08), M['timber'], bevel=.01)
        ca, sa = math.cos(a), math.sin(a)
        tile_sheet(b, M, (-.5*ca, H-.5*sa, -D), (0, 0, 1), (ca, sa, 0), D+.4, L, seed) if False else None
        tile_sheet(b, M, (-.5*ca, H-.5*sa, .4), (0, 0, -1), (ca, sa, 0), D+.4, L, seed); tile_sheet(b, M, (W+.5*ca, H-.5*sa, -D), (0, 0, 1), (-ca, sa, 0), D+.4, L, seed+1)
        for q in (-1, 1): b.box((W/2+q*(W/4+.14*ca), H+hg/2-.14*sa-.06, .36), (L, .2, .05), M['timber'], np.array(Matrix.Rotation(-q*a, 3, 'Z')), .01)
    else:
        cornice(b, W, H-.02, M[sp.get('trim', 'stone')], sp.get('ck', .8), sp.get('dent')); at = roof(b, W, H+.26*sp.get('ck', .8)+.02, M, rng)
        for u in np.linspace(0, W, sp.get('dormers', 0)+2)[1:-1]: dormer(b, M, at(u, 1.0), st, rng, rng.random() < .5)
        for u in [W-.16]:                                                                                                       # downpipe with swan neck and clips
            top = H+.26*sp.get('ck', .8); r = np.cumsum(rng.normal(size=9))*.004; p = [(u, top, .47), (u, top-.18, .44), (u, top-.45, .2), (u, top-.6, .12)]+[(u+r[i], y, .115) for i, y in enumerate(np.linspace(top-.9, .55, 9))]; b.tube(p, .048, M['zinc'], 10)
            for y in np.arange(1.0, top-1, 1.9): b.lathe([(.056, -.02), (.058, .02)], (u+r[4], y, .115), M['zinc'], 10, 1); b.box((u, y, .05), (.02, .03, .1), M['iron'])
            b.tube([(u, .56, .115), (u, .1, .115), (u, .04, .2)], .055, M['iron'], 10)
    ob = b.obj('bld_'+name, col, mtx); return dict(obj=ob, matrix=mtx, W=W, H=H, wins=wins, f=f)

# ------------------------------------------------------------------ scattering
def scatter(name, col, pts, rots, scls, idx, srccol):
    """instances of the objects of collection srccol on points (geometry nodes)"""
    me = bpy.data.meshes.new(name); me.vertices.add(len(pts)); me.vertices.foreach_set('co', np.asarray(pts, 'f4').ravel()); ob = bpy.data.objects.new(name, me); col.objects.link(ob)
    for k, v, t in (('rot', rots, 'FLOAT_VECTOR'), ('scl', scls, 'FLOAT_VECTOR'), ('idx', idx, 'INT')):
        a = me.attributes.new(k, t, 'POINT'); a.data.foreach_set('vector' if t != 'INT' else 'value', np.asarray(v, 'f4' if t != 'INT' else 'i4').ravel())
    g = bpy.data.node_groups.new(name, 'GeometryNodeTree'); g.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry'); n = NT(g)
    i, o = n('NodeGroupInput'), n('NodeGroupOutput'); A = lambda k, t: n('GeometryNodeInputNamedAttribute', dict(data_type=t), Name=k).outputs[0]
    ci = n('GeometryNodeCollectionInfo'); ci.inputs['Collection'].default_value = srccol; ci.inputs['Separate Children'].default_value = True; ci.inputs['Reset Children'].default_value = True
    e = n('FunctionNodeEulerToRotation', None, _0=A('rot', 'FLOAT_VECTOR')); q = n('GeometryNodeInstanceOnPoints')
    n.set(q, 'Points', i.outputs[0]); n.set(q, 'Instance', ci.outputs[0]); q.inputs['Pick Instance'].default_value = True; n.set(q, 'Instance_Index', A('idx', 'INT')); n.set(q, 'Rotation', e.outputs[0]); n.set(q, 'Scale', A('scl', 'FLOAT_VECTOR')); n.set(o, '_0', q.outputs[0])
    ob.modifiers.new('scatter', 'NODES').node_group = g; return ob
def stone_material(n, m, wetness, warm=0):
    ps = posn(n); oi = n('ShaderNodeObjectInfo').outputs['Random']; tc = n('ShaderNodeTexCoord').outputs['Object']; off = n('ShaderNodeCombineXYZ', None, _0=n.m('MULTIPLY', oi, 91), _1=n.m('MULTIPLY', oi, 37), _2=0); v = n.add(tc, off)
    cr = n('ShaderNodeValToRGB', None, _0=oi); e = cr.color_ramp; e.elements[0].color = srgb('#5b5a58'); e.elements[1].color = srgb('#6e6a64')
    for p, h in ((.18, '#7d7a75'), (.34, '#66635f'), (.5, '#8b8378'), (.62, '#5a5c60'), (.74, '#7e6b5e'), (.86, '#6a5148'), (.93, '#96928a')): e.elements.new(p).color = srgb(h)
    grain = n.noise(v, 170, 3, .7); blot = n.noise(v, 22, 4); c = n.mix(n.ramp(grain, .3, .7), n.mix(1, cr, (.55, .55, .56), 'MULTIPLY'), n.mix(1, cr, (1.35, 1.32, 1.28), 'MULTIPLY')); c = n.mix(n.ramp(blot, .45, .8, 0, .6), c, n.mix(1, c, (.55, .5, .45), 'MULTIPLY'))
    wet = n.m('MULTIPLY', n.m('MULTIPLY', n.ramp(n.noise(ps, .62, 5, .6), .36, .56, .42, 1), n.ramp(n.noise(v, 5, 3), .25, .55, .70, 1)), wetness)                                             # large wet / drying areas
    wet = n.m('MAXIMUM', wet, n.m('MULTIPLY', n.ramp(n('ShaderNodeSeparateXYZ', None, _0=n('ShaderNodeObjectInfo').outputs['Location']).outputs[2], -.0035, -.0085), wetness))        # soaked rim round every puddle
    c = n.mix(wet, c, n.mix(1, c, (.25, .25, .255), 'MULTIPLY')); c = n.mix(n.ramp(n.noise(ps, 1.4, 4), .55, .75, 0, .35), c, n.mix(1, c, (.6, .62, .45), 'MULTIPLY'))
    film = n.noise(v, 28, 3); r = n.mix(wet, .62, n.ramp(film, .3, .72, .07, .27)); r = n.grey(r)
    nr = n.bump(n.m('ADD', n.m('MULTIPLY', grain, .25), blot), .0035, n.m('SUBTRACT', .8, n.m('MULTIPLY', wet, .55))); finish(n, P(n, Base_Color=c, Roughness=r, Normal=nr, Specular_IOR_Level=.5, Coat_Weight=n.m('MULTIPLY', wet, .6), Coat_Roughness=.09)); return m
def ground_height(x, y):
    """stone-top height field (m).  0..-3 mm in the acting area, up to -22 mm in puddle zones"""
    def nz(x, y, f, s): return sum(np.sin(x*f*a+y*f*b+c+s) for a, b, c in ((1, .35, 0), (-.6, 1.05, 1.7), (.25, -1.4, 4.1), (1.35, .9, 2.6)))/4
    s, off = street_coords(x, y); p = sstep(.26, .86, nz(x, y, 1.05, 3.0)+.45*nz(x, y, 3.1, 1.0)+.20*nz(x, y, 8.3, 2.0))
    for px, py, rx, ry in ((-.85, -1.75, .75, .62), (1.25, -2.5, .6, .5), (1.15, 2.9, .75, 1.0), (-.75, 6.2, .6, 1.5), (1.3, 9.6, .5, 1.8)): p = np.maximum(p, sstep(1.35, .35, np.hypot((x-px)/rx, (y-py)/ry)+.42*nz(x, y, 3.1, px*3)+.22*nz(x, y, 7.7, py)))
    act = sstep(1.0, 1.5, np.abs(x)/1.15)+sstep(1.0, 1.9, np.abs(y-.15)/.62); act = np.clip(act, 0, 1)
    gut = np.exp(-((off-KR+.17)/.16)**2)+.8*np.exp(-((off-KL-.17)/.15)**2)
    return -.0015-.0012*nz(x, y, 9, 0)-act*(.0195*p+.013*np.clip(gut, 0, 1))
WATER = -.0125
def street(col, M, quality, wet=1.0):
    """cobbles in segmental arcs, gutter setts, kerbs, slabs, joints, puddle water, leaves"""
    rng = np.random.default_rng(11); src = bpy.data.collections.new('w_stones'); m, n = new_mat('w_cobble'); stone_material(n, m, wet)
    for k in range(14):                                                                                                     # stone variants ~1x1 (scaled), 6 cm deep
        r = np.random.default_rng(100+k); N = 13; t = np.linspace(-1, 1, N); t = np.sign(t)*np.abs(t)**.72; X, Y = np.meshgrid(t, t, indexing='ij'); q = r.uniform(6, 12); R = (np.abs(X)**q+np.abs(Y)**q)**(1/q); mx = np.maximum(np.abs(X), np.abs(Y)); s = np.where(R > 0, mx/np.maximum(R, 1e-6), 1); x, y = X*s*.5, Y*s*.5
        a = r.random(8)*6; ed = 1+.045*np.sin(3*np.arctan2(y, x)+a[0])+.035*np.sin(5*np.arctan2(y, x)+a[1])+.02*np.sin(9*np.arctan2(y, x)+a[6]); x *= ed; y *= ed
        z = -.0038*mx**r.uniform(4, 8)*r.uniform(.6, 1.5)-.0030*(mx > .93)+.0021*np.sin(x*6+a[2])*np.sin(y*5+a[3])+.0010*np.sin(x*17+a[4]+y*11)+.0016*(x*math.cos(a[5])+y*math.sin(a[5])); z -= z.max(); b = MB(k); top = np.stack([x, y, z], -1); b.grid(top, m)
        ring = np.concatenate([top[:-1, 0], top[-1, :-1], top[:0:-1, -1], top[0, :0:-1]]); ring = np.vstack([ring, ring[:1]]); lo = ring*[1.0, 1.0, 1]; lo[:, 2] = -.022; lo2 = ring*[.93, .93, 1]; lo2[:, 2] = -.06; b.grid(np.stack([ring, lo, lo2], 1), m, flip=False); b.obj(f'stone{k:02d}', src)
    Pp, Rr, Ss = [], [], []; Wd = 1.18; Ra = Wd/math.sqrt(2); st = .103; na = 13; yy = np.arange(-9, 47, st); far = 46
    for band in range(-2, 22):
        xc = KL+.36+Wd*(band+.5); a = (np.arange(na)+.5)/na*math.pi/2-math.pi/4
        for j, y0 in enumerate(yy):
            aa = a+rng.normal(size=na)*.008+(j % 2)*.5*(a[1]-a[0])*.6; x = xc+Ra*np.sin(aa)+rng.normal(size=na)*.002; y = y0+(band % 2)*st/2+Ra*(np.cos(aa)-.854)+rng.normal(size=na)*.0025; s, off = street_coords(x, y)
            ok = (off > KL+.33) & (off < KR-.33) & (s < far)
            if ok.any(): Pp.append(np.stack([x, y], 1)[ok]); Rr.append(-aa[ok]); Ss.append(np.stack([np.full(na, Ra*math.pi/2/na-.0075), st*np.cos(aa)-.0065], 1)[ok])
    for off0, w in ((KL+.085, .155), (KL+.245, .145), (KR-.085, .155), (KR-.245, .145)):                                     # gutter setts
        s = -9.0
        while s < far: L = rng.uniform(.15, .24); p, t = centre(s+L/2, off0); Pp.append(p[None]+rng.normal(size=2)*.002); Rr.append([-math.atan2(t[0], t[1])]); Ss.append([[w-.008, L-.008]]); s += L*(1 if s < S0 else 1/(1-off0/RAD))
    Pp = np.concatenate(Pp); Rr = np.concatenate(Rr)+rng.normal(size=len(Pp))*.03; Ss = np.concatenate(Ss)*(1+rng.normal(size=(len(Pp), 2))*.03); q = len(Pp); sw = rng.integers(0, 4, q)
    act = (np.abs(Pp[:, 0]) < 1.3) & (np.abs(Pp[:, 1]-.15) < .85); z = ground_height(Pp[:, 0], Pp[:, 1])-np.abs(rng.normal(size=q))*np.where(act, .0008, .0022); shore = np.clip((-.004-z)/.006, 0, 1)*np.clip((z+.021)/.006, 0, 1); z = z+shore*rng.normal(size=q)*.0042*(~act); tilt = rng.normal(size=(q, 2))*np.where(act, .008, .026)[:, None]
    # quarter turns of the variants: swap scale axes accordingly
    S3 = np.where((sw % 2)[:, None] == 1, Ss[:, ::-1], Ss); scatter('cobbles', col, np.c_[Pp, z], np.c_[tilt, Rr+sw*math.pi/2], np.c_[S3, rng.uniform(.8, 1.2, q)], rng.integers(0, 14, q), src)
    # joints
    b = MB(5); xs = np.arange(-2.3, 13, .12 if quality == 'preview' else .08); ys = np.arange(-12, 48, .12 if quality == 'preview' else .08); X, Y = np.meshgrid(xs, ys, indexing='ij'); m, n = new_mat('w_joint'); ps = posn(n); moss = n.ramp(n.noise(ps, 1.1, 5, .65), .52, .68)
    c = n.mix(n.noise(ps, 45, 4), srgb('#2a241d'), srgb('#5d5343')); c = n.mix(moss, c, n.mix(n.noise(ps, 60, 3), srgb('#26321a'), srgb('#5c6b30'))); c = n.mix(wet*.7, c, n.mix(1, c, (.4, .4, .4), 'MULTIPLY'))
    finish(n, P(n, Base_Color=c, Roughness=.62-.25*wet, Normal=n.bump(n.noise(ps, 220, 4), .006))); b.grid(np.stack([X, Y, ground_height(X, Y)-.0092+.0016*np.sin(X*31)*np.sin(Y*27)+.0016*np.sin(X*7.3+Y*3)*np.sin(Y*5.1-X*2)], -1), m); b.obj('joints', col)
    if wet > .1:                                                                                                            # water: fresnel mirror over clear film
        m, n = new_mat('w_water'); ps = posn(n); bp = n.bump(n.noise(ps, 5, 2), .0011, .35); fr = n('ShaderNodeFresnel', None, IOR=1.333, Normal=bp); gl = n('ShaderNodeBsdfGlossy', None, Color=(1, 1, 1), Roughness=.012, Normal=bp)
        finish(n, n('ShaderNodeMixShader', None, _0=fr, _1=n('ShaderNodeBsdfTransparent', None, Color=(.88, .88, .86)), _2=gl)); b = MB(6); S, O = np.meshgrid(np.linspace(-12, 47, 60), np.linspace(KL, KR, 6), indexing='ij'); Q = np.array([[centre(s, o)[0] for s, o in zip(a, c)] for a, c in zip(S, O)]); b.grid(np.dstack([Q, np.full(S.shape, WATER)]), m, flip=True); b.obj('water', col)
    # kerbs + slabs
    b = MB(7); ks = M['kerb']; fl = M['slab']; up = .035
    def slab(s, L, off, w, h, mat, bev, tilt=.004):
        p, t = centre(s+L/2, off); R = np.array([[t[1], t[0], 0], [-t[0], t[1], 0], [0, 0, 1]]) @ np.array(Matrix.Rotation(rng.normal()*tilt, 3, 'X') @ Matrix.Rotation(rng.normal()*tilt, 3, 'Y') @ Matrix.Rotation(rng.normal()*tilt, 3, 'Z')); b.box((p[0], p[1], h/2-.10+h/2-.0+rng.normal()*.0015), (w, L-.007, .2 if False else h+.0), mat, R, bev)
    for off, sg, wall_o in ((KL, -1, OL), (KR, 1, OR)):
        s = -11.0
        while s < 46: L = rng.uniform(.75, 1.15); slab(s, L*(1 if s < S0 else (RAD-off)/RAD), off+sg*.075, .15, .10+up, ks, .014); s += L
        o = off+sg*.155; row = 0
        while abs(wall_o-o) > .05:
            w = min(rng.uniform(.38, .55), abs(wall_o-o)); w = abs(wall_o-o) if abs(wall_o-o)-w < .2 else w; s = -11.0-rng.random()
            while s < 46: L = rng.uniform(.45, .95); slab(s, L*(1 if s < S0 else (RAD-off)/RAD), o+sg*w/2, w-.007, .10+up, fl, .006, .003); s += L
            o += sg*w; row += 1
        P2 = np.array([[(*centre(s, o2)[0], .006) for o2 in (off+sg*.02, wall_o+sg*.3)] for s in np.linspace(-11.5, 47, 60)]); b.grid(P2, M['soil'], flip=sg < 0)
    b.obj('pavement', col)
    # wet autumn leaves
    ls = bpy.data.collections.new('w_leaves')
    for k in range(5):
        r = np.random.default_rng(60+k); b = MB(k); a = np.linspace(0, 1, 9); w = np.sin(a*np.pi)**.8*(.32+.08*np.sin(a*19+k))*(1.0 if k % 2 else .75); u = np.linspace(-1, 1, 5); A, U = np.meshgrid(a, u, indexing='ij'); X = U*w[:, None]; Z = .10*np.abs(U)*w[:, None]*2+.05*np.sin(A*5+k)+.05*np.sin(U*3+A*4+k*2); b.grid(np.stack([X, A-.5, Z], -1), M['litter']); b.tube([(0, -.5, .02), (0.03, -.8, .06)], .012, M['litter'], 5); b.obj(f'leaf{k}', ls)
    q = 330; s = rng.uniform(-4, 26, q); o = np.where(rng.random(q) < .62, np.where(rng.random(q) < .55, KR-np.abs(rng.normal(size=q))*.2-.02, KL+np.abs(rng.normal(size=q))*.2+.02), rng.uniform(OL+.1, OR-.1, q)); xy = np.array([centre(a, c)[0] for a, c in zip(s, o)]); keep = ~((np.abs(xy[:, 0]) < .95) & (np.abs(xy[:, 1]) < .8)); xy = xy[keep]; o = o[keep]; q = len(xy); pv = (o < KL) | (o > KR); z = np.where(pv, up+.003, np.maximum(ground_height(xy[:, 0], xy[:, 1]), WATER)+.003); sc = rng.uniform(.045, .085, q)
    scatter('litter', col, np.c_[xy, z], np.c_[rng.normal(size=(q, 2))*.14, rng.random(q)*6.28], np.c_[sc, sc, sc], rng.integers(0, 5, q), ls)

# ------------------------------------------------------------------ props
_glb = {}
def load_glb(name, col):
    """import once, return list of (mesh, matrix) relative to floor centre"""
    if name in _glb:
        try: [m.name for m, x in _glb[name]]; return _glb[name]
        except ReferenceError: pass
    old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(GLB, name+'.glb')); new = [o for o in bpy.data.objects if o not in old]; bpy.context.view_layer.update()
    r = [(o.data, o.matrix_world.copy()) for o in new if o.type == 'MESH']
    for o in new: bpy.data.objects.remove(o)
    _glb[name] = r; return r
def place(name, col, loc, rot=0.0, s=1.0, only=None, tilt=0.0, pick=None):
    X = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X') @ Matrix.Scale(s, 4); out = []
    for i, (me, mx) in enumerate(load_glb(name, col)):
        if only and not any(only in m.name for m in me.materials): continue
        if pick is not None and i not in pick: continue
        o = bpy.data.objects.new('p_'+me.name, me); col.objects.link(o); o.matrix_world = X @ mx; out.append(o)
    return out
def world_mb(b, name, col, loc=(0, 0, 0), rot=0.0, tilt=(0, 0)): return b.obj(name, col, Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(tilt[0], 4, 'X') @ Matrix.Rotation(tilt[1], 4, 'Y'))
def foliage(name, col, M, blobs, seed=17):
    """small-leaved flowering plants (geranium-like) as instances.  blobs: (x, y, z, rx, ry, rz, flower index 0..2 or None, density)"""
    rng = np.random.default_rng(seed); src = bpy.data.collections.new('w_foliage')
    for k in range(4):                                                                                                       # round scalloped leaves
        b = MB(k); a = np.linspace(0, 2*np.pi, 22); q = np.linspace(0, 1, 5); A, Q = np.meshgrid(a, q, indexing='ij'); R = Q*(1+.07*np.cos(A*7+k)*Q-.42*np.exp(-((A-np.pi)/.22)**2)*Q); z = (.22+.08*k)*Q**2*(.7+.5*np.sin(A*2+k))+.05*np.cos(A*7)*Q; b.grid(np.stack([R*np.cos(A), R*np.sin(A)+.0, z], -1)*.5, M['geranium'], np.stack([Q, A], -1)); b.obj(f'gl{k}', src)
    for k, h in enumerate(('#a3141d', '#c8506a', '#d9cfc6')):                                                                # flower: five petals
        m, n = new_mat('w_petal%d' % k); c = n.mix(n('ShaderNodeObjectInfo').outputs['Random'], srgb(h), [x*.55 for x in srgb(h)[:3]]); finish(n, n('ShaderNodeMixShader', None, _0=.35, _1=P(n, Base_Color=c, Roughness=.5), _2=n('ShaderNodeBsdfTranslucent', None, Color=c))); b = MB(k)
        for j in range(5):
            t = j/5*2*np.pi+k; e, g = np.array([math.cos(t), math.sin(t), 0]), np.array([-math.sin(t), math.cos(t), 0]); U, V = np.meshgrid(np.linspace(0, 1, 4), np.linspace(-1, 1, 4), indexing='ij'); w = .30*np.sin(np.pi*(.12+.80*U))**.7; b.grid(U[..., None]*.55*e+(V*w)[..., None]*g+np.array([0, 0, 1])*(.16*U**2+.05*V**2)[..., None], m)
        b.obj(f'hfl{k}', src)
    p, ro, sc, ix = [], [], [], []
    for x, y, z, rx, ry, rz, fl, dens in blobs:
        n = int(260*dens); d = rng.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; d[:, 2] = np.where(d[:, 2] < -.35, -d[:, 2], d[:, 2]); rad = rng.uniform(.45, 1.0, n)**.5*(1+.22*np.sin(d[:, 0]*5+x*9)*np.sin(d[:, 1]*4+y*7)); q = d*rad[:, None]*[rx, ry, rz]; p.append(q+[x, y, z]); th = np.arccos(np.clip(d[:, 2]*.6+.4, -1, 1)); ph = np.arctan2(d[:, 1], d[:, 0])
        ro.append(np.stack([np.zeros(n)+rng.normal(size=n)*.35, th*.9+rng.normal(size=n)*.35, ph], 1)); sc.append(rng.uniform(.028, .062, n)); ix.append(rng.integers(0, 4, n))
        if fl is None: continue
        for j in range(int(9*dens)+3):
            e = rng.normal(size=3); e[2] = abs(e[2])+.3; e /= np.linalg.norm(e); c = np.array([x, y, z])+e*np.array([rx, ry, rz])*rng.uniform(1.0, 1.25); n = rng.integers(6, 17); g = rng.normal(size=(n, 3)); g /= np.linalg.norm(g, axis=1)[:, None]; g[:, 2] = np.abs(g[:, 2])*.8; p.append(c+g*rng.uniform(.018, .03)); ro.append(np.stack([np.zeros(n), np.arccos(np.clip(g[:, 2], -1, 1)), np.arctan2(g[:, 1], g[:, 0])], 1)); sc.append(rng.uniform(.018, .027, n)); ix.append(np.full(n, 4+fl))
    p, ro, sc, ix = (np.concatenate(v) for v in (p, ro, sc, ix)); return scatter(name, col, p, ro, sc[:, None].repeat(3, 1), ix, src)
def cup(b, M, c, full=True, cap=True):
    x, y, z = c; b.lathe([(.001, .004), (.04, .003), (.072, .012), (.074, .015), (.04, .008), (.001, .008)], c, M['china'], 24); s = 1.0 if cap else .78
    b.lathe([(.001, .010), (.022*s, .010), (.026*s, .016), (.038*s, .04), (.043*s, .066), (.0405*s, .066), (.035*s, .04), (.02*s, .016), (.001, .016)], c, M['china'], 24)
    if full: b.lathe([(.038*s, .055), (.001, .0552)], c, M['coffee'], 20)
    a = np.linspace(-1.35, 1.35, 9); b.tube([(x+(.036+.022*math.cos(t))*s, y, z+.040+.017*math.sin(t)) for t in a], .0032, M['china'], 6); b.box((x-.05, y+.02, z+.016), (.012, .1, .002), M['chrome'], np.array(Matrix.Rotation(.5, 3, 'Z')), .0008)
def table_set(col, M, loc, rot, seed, chairs=True):
    rng = np.random.default_rng(seed); L = load_glb('outdoor.table-set', col); X = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z')
    for i, (me, mx) in enumerate(L):
        t = 'table' in me.materials[0].name
        if not t and not chairs: continue
        J = Matrix() if t else Matrix.Translation((rng.normal()*.04, rng.normal()*.05, 0)) @ Matrix.Rotation(rng.normal()*.16, 4, 'Z'); o = bpy.data.objects.new('p_set', me); col.objects.link(o); o.matrix_world = X @ J @ mx
        if t: bb = [mx @ Vector(c) for c in me.vertices[0:0]]; top = max((mx @ v.co).z for v in me.vertices); cy = sum((mx @ v.co).y for v in me.vertices)/len(me.vertices); cx = sum((mx @ v.co).x for v in me.vertices)/len(me.vertices)
    b = MB(seed); z = top+.001
    cup(b, M, (cx-.12+rng.normal()*.03, cy-.14, z)); cup(b, M, (cx+.1, cy+.16+rng.normal()*.03, z), cap=False)
    b.lathe([(.001, 0), (.034, 0), (.036, .01), (.036, .085), (.0335, .085), (.033, .012), (.001, .012)], (cx+.14, cy-.06, z), M['glass'], 20); b.lathe([(.001, .012), (.03, .012), (.03, .035), (.001, .035)], (cx+.14, cy-.06, z), M['cream'], 16); b.lathe([(.001, 0), (.0045, .006), (.004, .014), (.001, .026)], (cx+.14, cy-.06, z+.037), M['candle'], 8)
    b.box((cx-.02, cy+.02, z+.07), (.10, .003, .14), M['paper'], np.array(Matrix.Rotation(.22, 3, 'X') @ Matrix.Rotation(.4, 3, 'Z')), .0008); b.lathe([(.001, 0), (.04, .001), (.045, .02), (.042, .02), (.001, .006)], (cx-.17, cy+.12, z), M['china'], 16)
    b.obj('tableware', col, X); return X
def a_board(col, M, loc, rot):
    b = MB(31); W, H = .62, 1.02
    for s in (1, -1):
        R = np.array(Matrix.Rotation(-s*.17, 3, 'X')); q = lambda x, y, z: R @ np.array([x, y, z])+np.array([0, -s*.17, 0])
        for x in (-W/2, W/2): b.box(q(x, 0, H/2), (.045, .024, H), M['frame_brown'], R)
        for z in (.14, H-.02): b.box(q(0, 0, z), (W, .024, .05), M['frame_brown'], R)
        b.box(q(0, 0, .57), (W-.04, .012, .84), M['slate'], R, .002)
    X = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z'); b.obj('a_board', col, X); F = Matrix.Translation((0, -.17, 0)) @ Matrix.Rotation(-.17, 4, 'X') @ Matrix.Translation((0, -.0085, 0)) @ Matrix.Rotation(math.pi/2, 4, 'X')
    for s, z, sz in (('Heute', .88, .115), ('Kürbissuppe', .73, .075), ('Apfelkuchen', .625, .075), ('Zwetschgendatschi', .525, .058), ('heiße Schokolade', .43, .06), ('~  4,50  ~', .31, .075)): text(s, sz, M['chalk'], col, X @ F @ Matrix.Translation((0, z, 0)) @ Matrix.Rotation(.02*math.sin(z*50), 4, 'Z'), depth=0, family='Caladea')
def bicycle(col, M, loc, rot, lean, paint, basket=True):
    """classic city bike, local x = forward, wheel contact z=0"""
    b = MB(41); R = .335; f, r = np.array([.56, 0, R]), np.array([-.50, 0, R]); p = paint; ch = M['chrome']; a = np.linspace(0, 2*np.pi, 49)
    for c in (f, r):
        circ = lambda q: np.stack([c[0]+q*np.cos(a), 0*a, c[2]+q*np.sin(a)], 1); b.tube(circ(R-.017), .018, M['rubber'], 8, caps=False); b.tube(circ(R-.040), .010, ch, 6, caps=False)
        for k in range(32): t = k/32*2*np.pi; t2 = t+(.42 if k % 2 else -.42); s = .028*(1 if k % 4 < 2 else -1); b.tube([c+[.022*math.cos(t2), s, .022*math.sin(t2)], c+[(R-.045)*math.cos(t), 0, (R-.045)*math.sin(t)]], .0011, ch, 3, caps=False)
        b.tube([c+[0, -.05, 0], c+[0, .05, 0]], .02, ch, 8)
        t = np.linspace(.25, 2.6, 16) if c is f else np.linspace(.3, 3.2, 18); G = np.stack([np.stack([c[0]+(R+.022)*np.cos(t), 0*t+w, c[2]+(R+.022-.25*abs(w))*np.sin(t)], 1) for w in (-.028, -.015, 0, .015, .028)], 1); b.grid(G, p); b.grid(G*[1, 1, 1]-np.array([0, 0, .002]), p, flip=True)
    bb = np.array([-.06, 0, .29]); st = np.array([-.20, 0, .80]); hd, hl = np.array([.36, 0, .90]), np.array([.42, 0, .70]); T = lambda P, r, m=p, n=9: b.tube(P, r, m, n)
    T([bb, st], .015); T([st+(bb-st)*.12, hd+(hl-hd)*.2], .014); T([bb, hl], .017); T([hd, hl], .018); T([(-.20-.14*0, 0, .80), (-.24, 0, .94)], .012, ch)
    for s in (-1, 1):
        T([bb+[0, .02*s, 0], r+[.1, .05*s, .005], r+[0, .058*s, 0]], .009); T([st+[.0, .015*s, -.05], r+[0, .058*s, 0]], .007); T([hl+[.0, .03*s, -.02], hl+[.05, .05*s, -.16], f+[0, .055*s, 0]], .010)
        T([r+[0, .065*s, .02], r+[.0, .075*s, .36]], .004, ch, 5); T([st+[-.02, .06*s, -.08], (-.78, .065*s, .71)], .005, ch, 5)
        T([(.34, .0, .985), (.35, .14*s, 1.03), (.28, .25*s, 1.05), (.12, .29*s, 1.03)], .011, ch); T([(.21, .275*s, 1.042), (.08, .297*s, 1.028)], .016, M['leather'])
    for x in (-.72, -.6, -.48, -.36, -.26): T([(x, -.063, .715), (x, .063, .715)], .004, ch, 5)
    T([hd, (.34, 0, .985)], .013, ch); q = bb; b.lathe([(.075, -.003), (.092, 0), (.075, .003)], (0, 0, 0), ch, 4) if False else None
    t = np.linspace(0, 2*np.pi, 25); T(np.stack([q[0]+.09*np.cos(t), 0*t-.045, q[2]+.09*np.sin(t)], 1), .005, ch, 6); T([q+[0, -.05, 0], q+[.13, -.07, -.10]], .009, ch); T([q+[0, .05, 0], q+[-.13, .07, .10]], .009, ch); b.box(q+[.13, -.115, -.10], (.09, .085, .02), M['rubber']); b.box(q+[-.13, .115, .10], (.09, .085, .02), M['rubber'])
    b.box((-.27, -.045, .325), (.5, .012, .07), p, np.array(Matrix.Rotation(-.07, 3, 'Y')), .005)                              # chain guard
    sx = np.linspace(0, 1, 9); sw = np.interp(sx, [0, .4, .75, 1], [.09, .075, .03, .018]); V = np.linspace(-1, 1, 7); X, Y = np.meshgrid(sx, V, indexing='ij'); b.grid(np.stack([-.36+.27*X, Y*sw[:, None], .965+.02*np.cos(X*3)-.045*np.abs(Y)**2.5], -1), M['leather'], flip=True); b.grid(np.stack([-.36+.27*X, Y*sw[:, None]*.9, .925+.0*X], -1), M['leather'])
    b.lathe([(.001, 0), (.045, 0), (.05, .03), (.03, .06), (.001, .065)], (.44, 0, .93), ch, 14)
    if basket:
        for z, rr in ((.80, .13), (.87, .145), (.94, .16), (1.0, .175)):
            c = np.array([.60, 0, z]); T([c+[x*rr*.85, y*rr*1.15, 0] for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1), (-1, -1))], .006, M['bark'], 5)
        for k in np.linspace(-1, 1, 8):
            for ax in (0, 1):
                for s in (-1, 1): u = np.array([k, s])[::1 if ax else -1]; T([(.60+u[0]*.13*.85, u[1]*.13*1.15, .80), (.60+u[0]*.175*.85, u[1]*.175*1.15, 1.0)], .004, M['bark'], 4)
        b.box((.6, 0, .80), (.22, .3, .01), M['bark'])
    T([bb+[-.02, .03, 0], (-.12, .16, .02)], .008, ch); return b.obj('bicycle', col, Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z') @ Matrix.Rotation(lean, 4, 'X'))
def blade_sign(col, M, bld, u, v, lines, board, w=.75, h=.55, shape='rect'):
    """projecting sign on wrought-iron arm, readable along the street"""
    b = MB(int(u*100)); I = M['iron']; x0 = .28; b.tube([(u, v+h/2+.12, 0), (u, v+h/2+.12, x0+w+.05)], .014, I, 8); b.tube([(u, v+h/2+.5, 0), (u, v+h/2+.14, x0+w*.8)], .009, I, 6); b.box((u, v+h/2+.28, .012), (.05, .6, .02), I)
    t = np.linspace(0, 7, 26); b.tube([(u, v+h/2+.27+.10*(1-q/9)*math.sin(q), .2+.10*(1-q/9)*math.cos(q)) for q in t], .006, I, 5); b.lathe([(.001, -.02), (.02, 0), (.001, .02)], (u, v+h/2+.12, x0+w+.06), M['gold'], 10, 1)
    for z in (x0+.1, x0+w-.1): b.tube([(u, v+h/2, z), (u, v+h/2+.12, z)], .005, I, 5)
    if shape == 'round': b2 = np.linspace(0, 2*np.pi, 41); b.tube([(u, v+h/2*math.sin(q), x0+w/2+w/2*math.cos(q)) for q in b2], .018, M['gold'], 8, caps=False); [b.raw([(u+s*.012, v+h/2*math.sin(q), x0+w/2+w/2*math.cos(q)) for q in b2[:-1][::s]], [list(range(40))], board, np.zeros((40, 2))) for s in (1, -1)]
    else: b.box((u, v, x0+w/2), (.04, h, w), board, bevel=.012); b.box((u, v, x0+w/2), (.034, h+.05, w+.05), M['gold'], bevel=.008)
    b.obj('sign', col, bld['matrix'])
    for s in (-1, 1):                                                                                                        # text on both faces
        F = Matrix.Translation((u+s*.0225, 0, x0+w/2)) @ Matrix.Rotation(s*math.pi/2, 4, 'Y')
        for tx, y, sz, bo in lines: text(tx, sz, M['gold'], col, bld['matrix'] @ F @ Matrix.Translation((0, v+y, 0)), depth=.002, bold=bo)
def string_lights(col, M, rows):
    """rows: list of (p, q) wall points; catenary cable with bulbs"""
    b = MB(51); rng = np.random.default_rng(52); n = 0
    for p, q in rows:
        p, q = np.array(p, float), np.array(q, float); L = np.linalg.norm(q-p); sag = .055*L*rng.uniform(.8, 1.3); C = lambda t: p+(q-p)*t-np.array([0, 0, 4*sag*t*(1-t)]); b.tube([C(t) for t in np.linspace(0, 1, 26)], .0055, M['rubber'], 5)
        for t in np.arange(.35/L, 1-.25/L, .52/L): 
            c = C(t+rng.normal()*.004); s = rng.normal(size=2)*.006; b.lathe([(.013, 0), (.015, -.03), (.012, -.045)], c, M['rubber'], 8)
            if rng.random() < .96: b.lathe([(.001, -.098), (.013, -.093), (.0215, -.077), (.020, -.060), (.011, -.045)], c+np.array([*s, 0]), M['bulb'], 12)
            n += 1
    return b.obj('string_lights', col)
def lamp_light(col, p, power, k=2500, r=.07, name='street_lamp'):
    l = bpy.data.lights.new(name, 'POINT'); l.energy = power; l.color = wb(k); l.shadow_soft_size = r; o = bpy.data.objects.new(name, l); o.location = p; col.objects.link(o); o.visible_camera = False; return o
def area(col, loc, target, sx, sy, power, k, name, glossy=True):
    l = bpy.data.lights.new(name, 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = power; l.color = wb(k) if not hasattr(k, '__len__') else k; o = bpy.data.objects.new(name, l); col.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; o.visible_glossy = glossy; return o
def wb(k, ref=4300):
    """black body colour as seen by a camera white-balanced to ref kelvin"""
    a = np.array(kelvin(k))/np.maximum(np.array(kelvin(ref)), 1e-3); return tuple(a/a.max())
WARM = np.array(wb(2750))
def pedestrians(col, M):
    """a few far passers-by, dark coats, only meant as (blurred) silhouettes"""
    try: from human import Human, tex
    except Exception as e: print('world: no pedestrians', e); return []
    coat = mat_simple('coat', srgb('#1a1c22'), .8); coat2 = mat_simple('coat2', srgb('#3a2c24'), .8); skin = mat_simple('pskin', srgb('#9a6f58'), .5); hair = mat_simple('phair', srgb('#1c130d'), .5); out = []
    walk = {'upperleg01.L': (-23, 0, 0), 'lowerleg01.L': (7, 0, 0), 'upperleg01.R': (15, 0, 0), 'lowerleg01.R': (27, 0, 0), 'upperarm01.L': (13, 45, 0), 'upperarm01.R': (-15, -45, 0), 'lowerarm01.L': (-12, 0, 0), 'lowerarm01.R': (-24, 0, 0)}   # X+ = backwards
    for i, (s, off, rot, g, fit, sh, mt) in enumerate(((21.5, 1.0, 200, 1, 'outfit_toigo_male_double-breasted_suit', 'shoes_shoes01', coat), (22.0, .35, 192, 0, 'outfit_toigo_female_double-breasted_suit', 'shoes_shoes03', coat2), (30, -.7, 20, 1, 'outfit_male_elegantsuit01', 'shoes_shoes01', coat))):
        h = Human(f'ped{i}', macro=dict(gender=g, age=.6, muscle=.5, weight=.55, proportions=.6)); h.proxy(fit, 'outfit'); h.proxy(sh, 'shoes'); h.proxy('hair_short02' if g else 'hair_bob01', 'hair', sub=0)
        for k, m in (('body', skin), ('outfit', mt), ('shoes', coat), ('hair', hair)): h.parts[k].data.materials.append(m)
        for o in h.parts.values():
            for md in o.modifiers:
                if md.type == 'SUBSURF': md.levels = md.render_levels = 0                                                       # far away: keep memory low
        sg = -1 if i % 2 else 1; h.pose({k.replace('.L', '.#').replace('.R', '.L').replace('.#', '.R') if sg < 0 else k: (v[0], v[1]*sg, v[2]) for k, v in walk.items()}); p, t = centre(s, off); h.rig.location = (p[0], p[1], -.02); h.rig.rotation_euler[2] = math.radians(rot); out.append(h)
    for h, m, g in zip(out, (coat, coat2, coat), (1, 0, 1)):
        q = MB(7); z = np.linspace(.42 if g else .5, 1.42, 12); a = np.linspace(0, 2*np.pi, 33); wz = np.interp(z, [.4, .95, 1.1, 1.35, 1.42], [.27, .205, .19, .225, .12]); G = np.array([[(w*1.0*math.cos(t)*(1+.035*math.sin(5*t+v*3)*(v < .95)), .72*w*math.sin(t)*(1+.05*math.sin(3*t+v*4))+.01, v) for t in a] for v, w in zip(z, wz)]); q.grid(G, m, flip=True); o = q.obj(h.name+'_coat', col); o.parent = h.rig; h.parts['coat'] = o
    out[0].pose({'upperarm01.L': (-18, 40, 0), 'lowerarm01.L': (-100, 0, 0)}); bpy.context.view_layer.update(); hb = out[0].rig.pose.bones; hp = out[0].rig.matrix_world @ hb['wrist.L' if 'wrist.L' in hb else 'lowerarm02.L'].tail
    b = MB(61); c = np.array([hp.x, hp.y, 2.02]); a = np.linspace(0, 2*np.pi, 17); r = np.linspace(0, 1, 6); A, Rr = np.meshgrid(a, r, indexing='ij'); rr = .56*Rr*(1-.06*np.abs(np.sin(A*4))*Rr); b.grid(np.stack([c[0]+rr*np.cos(A), c[1]+rr*np.sin(A), c[2]+.26*(1-Rr**2)], -1), coat); b.tube([c+[0, 0, .3], (hp.x, hp.y, hp.z-.08)], .010, M['iron'], 6); b.obj('umbrella', col)
    return out

# ------------------------------------------------------------------ sky, lights, post
def sky(time, rot=0.0, strength=1.0):
    w = bpy.data.worlds.new('w_sky'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes.clear(); n = NT(w.node_tree); tc = n('ShaderNodeTexCoord').outputs['Generated']; mp = n('ShaderNodeMapping'); n.set(mp, 'Vector', tc); mp.inputs['Rotation'].default_value[2] = math.radians(rot)
    im = bpy.data.images.load(os.path.join(HDRW, 'kloofendal_48d_partly_cloudy_puresky_2k.hdr'), check_existing=True); e = n('ShaderNodeTexEnvironment', dict(image=im)); n.set(e, 'Vector', mp.outputs[0]); bg = n('ShaderNodeBackground'); n.t.links.new(bg.outputs[0], n('ShaderNodeOutputWorld').inputs[0])
    if time == 'day': n.set(bg, 'Color', e.outputs[0]); bg.inputs['Strength'].default_value = 1.15*strength; return w
    x = n('ShaderNodeSeparateXYZ', None, _0=tc); z = x.outputs[2]; az = n.m('ADD', n.m('MULTIPLY', x.outputs[1], .5), n.m('MULTIPLY', x.outputs[0], .25)); cr = n('ShaderNodeValToRGB', None, _0=n.m('SQRT', n.m('MAXIMUM', z, 0))); el = cr.color_ramp; el.interpolation = 'B_SPLINE'
    el.elements[0].color = (.66, .50, .36, 1); el.elements[1].color = (.022, .082, .235, 1)
    for p, c in ((.22, (.46, .44, .42)), (.38, (.23, .325, .45)), (.58, (.095, .20, .40)), (.8, (.042, .125, .31))): el.elements.new(p).color = c+(1,)
    s = n('ShaderNodeSeparateColor', None, _0=e.outputs[0]); cl = n.ramp(n.m('DIVIDE', s.outputs[0], n.m('MAXIMUM', s.outputs[2], .001)), .42, .95); lum = n.ramp(n.grey(e.outputs[0]), .15, 1.6)
    cloud = n.mix(lum, (.055, .095, .16, 1), (.30, .28, .29, 1)); c = n.mix(n.m('MULTIPLY', cl, .6), cr, cloud); c = n.mix(1, c, n.mix(n.ramp(az, -.5, .6), (.62, .74, 1, 1), (1.12, 1.0, .95, 1)), 'MULTIPLY'); c = n.mix(n.ramp(z, -.02, .0), (.03, .03, .035, 1), c)
    n.set(bg, 'Color', c); lp = n('ShaderNodeLightPath'); n.set(bg, 'Strength', n('ShaderNodeMix', None, _0=lp.outputs['Is Camera Ray'], _2=n('ShaderNodeMix', None, _0=lp.outputs['Is Glossy Ray'], _2=strength, _3=strength*.80), _3=strength*.42)); return w
def film_grain(n, im, ic, k):
    """luminance grain, proportional to the signal (gaussian-ish, slightly soft)"""
    t = n('CompositorNodeSceneTime').outputs['Frame']; px = ic.outputs['Pixel']; g = 0
    for sc_, w, sd in ((1.0, .5, 3.1), (1.0, .5, 47.7), (.55, .55, 11.3)):
        v = n('ShaderNodeVectorMath', dict(operation='FLOOR'), _0=n.scale(px, sc_)); q = n('ShaderNodeTexWhiteNoise', dict(noise_dimensions='4D'), Vector=v); n.set(q, 'W', n.m('ADD', t, sd)); g = n.m('ADD', g, n.m('MULTIPLY', n.m('SUBTRACT', q.outputs[0], .5), w))
    return n.mix(1, im, n.m('ADD', 1, n.m('MULTIPLY', g, k*2)), 'MULTIPLY')
def setup_post(time='dusk', haze=1.0, bloom=1.0, dispersion=.004, vignette=1.0, grain=1.0):
    """compositor: depth haze (mist pass) + lens bloom/halation + vignette + film grain + a trace of lateral colour.  Runs after denoising.
    Grain changes with the frame number.
    Works for every camera; call again with other values to retune, or scene.render.use_compositing=False to disable."""
    sc = bpy.context.scene; vl = bpy.context.view_layer; vl.use_pass_mist = True; ms = sc.world.mist_settings; ms.start = 11; ms.depth = 95; ms.falloff = 'LINEAR'
    old = sc.compositing_node_group; g = bpy.data.node_groups.new('w_post', 'CompositorNodeTree'); sc.compositing_node_group = g; g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); n = NT(g)
    if old and old.name.startswith('w_post'): bpy.data.node_groups.remove(old)
    rl = n('CompositorNodeRLayers'); rl.scene = sc; im = rl.outputs['Image']; mist = rl.outputs['Mist']
    if haze: f = n.m('MULTIPLY', n.m('MINIMUM', n.m('POWER', mist, .8), .55), .13*haze); im = n.mix(f, im, (.34, .42, .50, 1) if time == 'dusk' else (.55, .62, .72, 1))
    if bloom:
        q = n('CompositorNodeGlare'); n.set(q, 'Image', im); q.inputs['Type'].default_value = 'Bloom'; q.inputs['Quality'].default_value = 'High'; q.inputs['Threshold'].default_value = 1.6; q.inputs['Smoothness'].default_value = .4; q.inputs['Strength'].default_value = .20*bloom; q.inputs['Size'].default_value = .55; q.inputs['Maximum'].default_value = 18; q.inputs['Clamp'].default_value = True; im = q.outputs[0]
    if dispersion: d = n('CompositorNodeLensdist'); n.set(d, 'Image', im); d.inputs['Dispersion'].default_value = dispersion; im = d.outputs[0]
    if vignette or grain: ic = n('CompositorNodeImageCoordinates'); n.set(ic, 'Image', rl.outputs['Image'])
    if vignette:
        x = n('ShaderNodeSeparateXYZ', None, _0=ic.outputs['Uniform']); r2 = n.m('ADD', n.m('POWER', n.m('ABSOLUTE', x.outputs[0]), 2), n.m('POWER', n.m('ABSOLUTE', x.outputs[1]), 2))
        im = n.mix(1, im, n.ramp(r2, .0, .42, 1, 1-.38*vignette), 'MULTIPLY')
    if grain:
        im = film_grain(n, im, ic, .055*grain)
    n.set(n('NodeGroupOutput'), '_0', im); sc.render.use_compositing = True; sc.render.compositor_device = 'CPU'; return g
CAMS = dict(group=((0, -6, 1.5), (0, 0, 1.42), 50, 4.0), group_low=((.1, -5.2, 1.05), (0, 0, 1.25), 42, 4.0), portrait_street=((.10, -2.35, 1.62), (0, 0, 1.60), 85, 1.8), portrait_cafe=((1.05, -2.15, 1.60), (0, 0, 1.60), 85, 1.8), portrait_right=((-.95, -2.15, 1.62), (0, 0, 1.60), 85, 1.8))
def use_camera(W, name, focus=None, fstop=None):
    """activate a recommended camera.  focus = world point to focus on (e.g. eye position); the camera is re-aimed for portraits"""
    c = W['cameras'][name]; 
    if focus is not None:
        d = Vector(focus)-Vector(CAMS[name][1]); c.location = Vector(CAMS[name][0])+(d if name.startswith('portrait') else Vector((0, 0, 0))); t = Vector(focus) if name.startswith('portrait') else Vector(CAMS[name][1]); c.rotation_euler = (t-c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.dof.focus_distance = (Vector(focus)-c.location).length
    if fstop: c.data.dof.aperture_fstop = fstop
    bpy.context.scene.camera = c; return c
def light_people(target=(0, 0, 1.45), key='cafe', strength=1.0, portrait=False, time='dusk'):
    """motivated light for characters at target: warm window key (cafe side = -X, or key='lamp' from +X), cool sky fill, warm street-lamp rim.
    Returns dict(key, fill, rim).  Lights are invisible to camera; only the key appears in reflections (eyes)."""
    col = bpy.data.collections.get('W_PEOPLE_LIGHT') or bpy.data.collections.new('W_PEOPLE_LIGHT')
    if col.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(col)
    for o in list(col.objects): bpy.data.objects.remove(o)
    T = Vector(target); s = -1 if key == 'cafe' else 1; k = strength*(1 if time == 'dusk' else .7); f = .78 if portrait else 1.0
    return dict(key=area(col, T+Vector((s*2.3, -1.75, .55))*(.8 if portrait else 1), T, 1.1, 1.5, 74*k*f, 3100, 'key_window'),
                fill=area(col, T+Vector((-s*1.8, -2.6, 2.2)), T, 3.0, 2.2, 17*k*f, 7200, 'fill_sky', False),
                rim=area(col, T+Vector((-s*1.5, 2.3, 1.35)), T, .45, .6, 80*k*f, 2700, 'rim_lamp', False))

# ------------------------------------------------------------------ the set
LEFT = [  # (s0, s1, spec)
 (-11, -4.6, dict(floors=[3.5, 3.0, 2.8], n=2, colour='#a8a48f', shutter='#4c5a4a', ground=[('door', 1.2, 2.3, 2.6, dict(colour='#3c2a20')), ('win', 3.6, 4.7, 2.5, dict(v0=.95))])),
 (-4.6, .5, dict(floors=[3.5, 3.1, 2.9], n=2, colour='#b9a58a', shutter='#5b3b2c', quoins=True, ground=[('win', .7, 1.8, 2.55, dict(v0=.95, lit=True)), ('door', 3.1, 4.2, 2.65, dict(colour='#34463c'))])),
 (.5, 8.7, dict(floors=[3.75, 3.15, 2.9], n=4, colour='#bda37a', shutter='#3f5145', hood=True, dent=True, lit=.5, peel=.7, open1=3.4, ground=[('shop', .55, 4.75, 2.95, dict(colour='#24382e', door_at=1, span=(.15, 10.0), deep=4.6)), ('shop', 5.35, 7.75, 2.95, dict(colour='#24382e', door_at=9, span='shared'))])),
 (8.7, 14.4, dict(floors=[3.5, 3.0, 2.8, 2.4], n=3, colour='#a27362', shutter='#d1c7ae', frame='frame_white', quoins=True, lit=.5, peel=1.2, open0=3.4, balcony=[(1, 1)], ground=[('door', .8, 1.95, 2.75, dict(colour='#27404a')), ('shop', 2.7, 5.2, 2.8, dict(colour='#5a2a24', door_at=0))])),
 (14.4, 20.2, dict(floors=[3.4, 3.0, 2.8], n=3, colour='#cdbd97', shutter='#4a6270', lit=.4, dormers=2, ck=.9, dent=True, ground=[('win', .6, 1.6, 2.5, dict(v0=.9, lit=True)), ('door', 2.4, 3.5, 2.7, dict(colour='#4b2d1f')), ('win', 4.3, 5.3, 2.5, dict(v0=.9))])),
 (20.2, 26.4, dict(floors=[3.6, 3.1, 2.9, 2.6], n=3, wall='brick', colour='#884433', tint=(.92, .82, .78), trim='white', lit=.5, hood=True, ground=[('shop', .7, 3.9, 2.9, dict(colour='#1f2f42', door_at=2)), ('door', 4.7, 5.7, 2.7, dict(colour='#1f2f42'))])),
 (26.4, 32.2, dict(floors=[3.4, 3.0, 2.8], n=3, colour='#b8c0ae', shutter='#6b3a2e', lit=.45, balcony=[(1, 0), (1, 2)], dormers=1, ground=[('shop', .6, 3.2, 2.75, dict(colour='#6a4a20', door_at=1)), ('win', 4.1, 5.1, 2.5, dict(v0=.9, lit=True))])),
 (32.2, 38.6, dict(floors=[3.3, 2.7, 2.6], n=4, ww=.82, wh=1.25, colour='#d9cdb0', frame='frame_brown', timber=True, gable=True, surround=False, trim='stone_dark', lit=.6, ground=[('shop', .6, 3.3, 2.7, dict(colour='#3b2418', door_at=1)), ('door', 4.4, 5.5, 2.55, dict(colour='#3b2418'))])),
 (38.6, 44.8, dict(floors=[3.5, 3.0, 2.8], n=3, colour='#c78f6b', shutter='#39483f', lit=.5, dormers=2, ground=[('win', .8, 1.8, 2.5, dict(v0=.9, lit=True)), ('door', 2.5, 3.6, 2.7, {}), ('win', 4.4, 5.4, 2.5, dict(v0=.9))])),
 (44.8, 52, dict(floors=[3.5, 3.1, 2.8, 2.5], n=3, colour='#a7a9a4', shutter='#5a4a3a', lit=.4, ground=[('door', 1, 2.1, 2.7, {})]))]
RIGHT = [
 (-11, -4.2, dict(floors=[3.5, 3.0, 2.8], n=2, colour='#b79f86', shutter='#43564e', ground=[('win', 1, 2.1, 2.5, dict(v0=.9)), ('door', 3.8, 4.9, 2.7, {})])),
 (-4.2, 2.6, dict(floors=[3.6, 3.1, 2.8], n=3, colour='#cfc4ac', shutter='#6d3f30', quoins=True, ground=[('door', .8, 1.9, 2.7, dict(colour='#5a2a20')), ('win', 3.0, 4.1, 2.55, dict(v0=.9, lit=True)), ('win', 4.9, 6.0, 2.55, dict(v0=.9))])),
 (2.6, 9.3, dict(floors=[3.6, 3.1, 2.9, 2.5], n=3, wall='brick', brick='red', colour='#777777', tint=(.75, .72, .72), trim='stone', lit=.45, open0=3.4, ground=[('shop', .8, 3.9, 2.9, dict(colour='#3d1f22', door_at=2, span=(-2.3, 4.6))), ('door', 5.0, 6.1, 2.7, dict(colour='#2a2420'))])),
 (9.3, 15.6, dict(floors=[3.5, 3.05, 2.8], n=3, colour='#d3b98a', shutter='#41584a', lit=.55, peel=1.0, open1=3.4, balcony=[(1, 1)], ground=[('shop', .7, 3.3, 2.8, dict(colour='#2a3f4c', door_at=0)), ('door', 4.3, 5.4, 2.7, dict(colour='#4a2a1c'))])),
 (15.6, 22, dict(floors=[3.5, 3.0, 2.8], n=3, colour='#a8b0b0', shutter='#734434', lit=.5, dormers=1, ground=[('shop', .8, 4.0, 2.8, dict(colour='#4a3a20', door_at=1)), ('win', 4.8, 5.8, 2.5, dict(v0=.9))])),
 (22, 28.5, dict(floors=[3.4, 3.0, 2.8], n=3, colour='#c7a27a', shutter='#3c4a3f', lit=.5, ground=[('win', 1, 2, 2.5, dict(v0=.9)), ('door', 3, 4, 2.6, {})]))]
def build_world(quality='preview', time='dusk', people=True, post=True, wet=None):
    """Builds the whole set into collection 'WORLD'.  quality: 'preview' (coarser joints) or 'final'.  time: 'dusk' | 'day'.
    people=False leaves out the 3 far pedestrians; post=False leaves the compositor alone; wet 0..1 (default 1 dusk, .55 day).
    Returns dict(collection, buildings, lights, cameras, sky, pedestrians, materials, time)."""
    import time as _t; t0 = _t.time(); dusk = time == 'dusk'; wet = (1.0 if dusk else .55) if wet is None else wet; sc = bpy.context.scene; _glb.clear()
    col = bpy.data.collections.new('WORLD'); sc.collection.children.link(col); M = make_materials(time); B = {}
    M['timber'] = M['paint']('timber', srgb('#33241b'), chips=.7, rough=.65)
    for nm, base, scl in (('kerb', '#8d8a85', 1.4), ('slab', '#8a857b', .9)):                                                    # wet granite / sandstone slabs
        m, n = new_mat('w_'+nm); uv = uvn(n); ps = posn(n); v = n.scale(uv, scl); t = n.grey(n.img('Concrete034_1K-JPG_Color.jpg', v)); r = n('ShaderNodeTexWhiteNoise', dict(noise_dimensions='3D'), Vector=n('ShaderNodeVectorMath', dict(operation='FLOOR'), _0=n.scale(ps, 1.6)))
        c = n.mix(1, n.rgb(srgb(base)), n.ramp(t, .2, .8, .5, 1.25), 'MULTIPLY'); c = n.mix(n.ramp(n.noise(ps, 120, 3), .35, .7, 0, .5), c, n.mix(1, c, (.5, .5, .52), 'MULTIPLY')); wm = n.m('MULTIPLY', n.ramp(n.noise(ps, 1.2, 5), .36, .60, .25, 1), wet); c = n.mix(wm, c, n.mix(1, c, (.38, .38, .39), 'MULTIPLY'))
        finish(n, P(n, Base_Color=c, Roughness=n.grey(n.mix(wm, .7, n.ramp(n.noise(ps, 14, 4), .35, .7, .06, .34))), Normal=n.bump(n.noise(ps, 90, 4), .002, .45, n.nmap('Concrete034_1K-JPG_NormalGL.jpg', v, .7)), Coat_Weight=n.m('MULTIPLY', wm, .4), Coat_Roughness=.05)); M[nm] = m
    for i, (a, c, sp) in enumerate(LEFT): B[f'L{i}'] = building(col, M, f'L{i}', centre(a, OL)[0], centre(c, OL)[0], sp, 200+i)
    for i, (a, c, sp) in enumerate(RIGHT): B[f'R{i}'] = building(col, M, f'R{i}', centre(c, OR)[0], centre(a, OR)[0], sp, 300+i)
    B['back'] = building(col, M, 'back', (5.5, -15), (-5.5, -15), dict(floors=[3.5, 3.0, 2.8], n=5, colour='#b0a48c', shutter='#4a5a50', lit=.5, ground=[('shop', 1, 4.5, 2.8, {}), ('door', 6, 7.1, 2.7, {})]), 400)
    street(col, M, quality, wet)
    # church tower closing the vista
    b = MB(71); w = 4.4; tb = brick_mat('tower', facade_mask('tower_mask', w, 26, [], [20, 25], np.random.default_rng(3), 0), w, 26, (.8, .78, .74), 'white')
    for a in range(4): q = a*math.pi/2; c, s = math.cos(q), math.sin(q); b.quad([(c*x-s*y, s*x+c*y, z) for x, y, z in ((-w/2, -w/2, 0), (w/2, -w/2, 0), (w/2, -w/2, 25), (-w/2, -w/2, 25))], tb, [(0, 0), (w, 0), (w, 25), (0, 25)])
    for z, k in ((14, .3), (20, .35), (25, .6)): b.box((0, 0, z), (w+k, w+k, .35), M['stone'], bevel=.05)
    for a in range(4):
        R = np.array(Matrix.Rotation(a*math.pi/2, 3, 'Z'))
        for x in (-.8, .8):
            b.box(R @ np.array([x, -w/2, 22.2]), (.95, .1, 2.9), M['dark'], R)
            for z in np.arange(21, 23.6, .28): b.box(R @ np.array([x, -w/2-.05, z]), (.95, .2, .05), M['stone_dark'], R)
        b.lathe([(.001, 0), (1.05, 0), (1.05, .1), (1.15, .1), (1.15, -.02)], (0, 0, 0), M['stone'], 24) if False else None
    a = np.linspace(0, 2*np.pi, 9); rr = [(2.9, 25.1), (2.5, 25.9), (1.5, 27.6), (.75, 30), (.12, 36), (.001, 36.4)]; b.grid(np.array([[(r*math.cos(t+.39), r*math.sin(t+.39), z) for t in a] for r, z in rr]), M['copper'] if 'copper' in M else mat_simple('copper', srgb('#4f7a6c'), .6), smooth=False, flip=True); b.obj('tower', col, Matrix.Translation((4.2, 64, 0)) @ Matrix.Rotation(.35, 4, 'Z'))
    # cafe: awning, signs, terrace
    cafe = B['L2']; X = cafe['matrix']; b = MB(81); u = np.linspace(.35, 4.95, 60); r = np.linspace(0, 1, 9); U, Rr = np.meshgrid(u, r, indexing='ij'); sag = -.045*np.sin(np.pi*Rr)*(1+.4*np.sin(U*4.1)); V = 3.42-.62*Rr+sag+.012*np.sin(U*2.7)*Rr; wz = .06+1.55*Rr; aw = M['awning_red']; b.grid(np.stack([U, V, wz], -1), aw, np.stack([U, Rr*1.7], -1), flip=True)
    vr = np.linspace(0, 1, 5); U, Q = np.meshgrid(np.linspace(.35, 4.95, 186), vr, indexing='ij'); drop = .17+.035*np.abs(np.cos(U*np.pi/.32)); b.grid(np.stack([U, 2.80+.012*np.sin(U*2.7)-drop*Q, 1.61+.018*np.sin(U*7)*Q], -1), aw, np.stack([U, Q*.2], -1), flip=True)
    for uu in (.42, 2.65, 4.88): b.tube([(uu, 2.42, .05), (uu, 2.55, .8), (uu, 2.79, 1.58)], .014, M['iron'], 8)
    b.tube([(.3, 2.79, 1.6), (5, 2.79, 1.6)], .02, M['iron'], 8); b.tube([(.3, 3.45, .08), (5, 3.45, .08)], .05, M['zinc'], 10); b.obj('awning', col, X)
    b = MB(82); g = np.random.default_rng(82); pp = [(x, 2.70-.07*abs(math.sin(x*np.pi/.92)), 1.50) for x in np.linspace(.4, 4.9, 90)]; b.tube(pp, .003, M['rubber'], 4)
    for x, y, z in pp[2::4]: b.lathe([(.001, -.052), (.012, -.045), (.014, -.03), (.006, -.012), (.006, .0)], (x, y+g.normal()*.003, z+g.normal()*.004), M['bulb'], 8, 1)
    b.obj('awning_fairy', col, X)
    wall_M = lambda bd, u, v, w=.0: bd['matrix'] @ Matrix.Translation((u, v, w))
    text('CAFÉ MORGENROT', .24, M['gold'], col, wall_M(cafe, 6.55, 2.74, .075), bold=True); text('Kaffeehaus seit 1908', .095, M['cream'], col, wall_M(cafe, 2.65, 2.735, 1.66), depth=.001)
    blade_sign(col, M, cafe, 7.95, 3.35, [('Café', .09, .2, True), ('Morgenrot', -.10, .135, False)], M['paint']('bs1', srgb('#24382e'), chips=.4), .82, .6)
    blade_sign(col, M, B['L3'], 5.3, 3.25, [('Buch', .1, .19, True), ('Lindqvist', -.1, .13, False)], M['paint']('bs2', srgb('#5a2a24'), chips=.4), .7, .55, 'round')
    blade_sign(col, M, B['R3'], 3.7, 3.3, [('Papeterie', .09, .14, True), ('Halmen', -.09, .15, False)], M['paint']('bs3', srgb('#22333e'), chips=.4), .75, .5)
    blade_sign(col, M, B['L5'], .4, 3.4, [('Bäckerei', .09, .15, True), ('Krumbiegel', -.09, .12, False)], M['paint']('bs4', srgb('#1f2f42'), chips=.4), .75, .55)
    text('BUCHHANDLUNG LINDQVIST', .15, M['gold'], col, wall_M(B['L3'], 3.95, 2.59, .075), bold=True); text('BÄCKEREI KRUMBIEGEL', .19, M['cream'], col, wall_M(B['L5'], 2.3, 2.69, .075), bold=True); text('WEINSTUBE ZUM RABEN', .17, M['gold'], col, wall_M(B['L7'], 1.95, 2.49, .075), bold=True); text('Papeterie Halmen', .2, M['cream'], col, wall_M(B['R3'], 2.0, 2.59, .075)); text('BLUMEN', .22, M['cream'], col, wall_M(B['L6'], 1.9, 2.54, .075), bold=True)
    up = .036
    UP = up
    for i, (x, y, r) in enumerate(((-2.42, 1.95, .1), (-2.45, 4.35, -.12), (-2.38, 6.7, .06), (-2.5, 8.9, -.05))): table_set(col, M, (x, y, up), r, 500+i)
    a_board(col, M, (-1.98, 3.15, up), .32)
    blobs = []
    for x, y, r in ((-2.95, .72, 1.57), (-1.98, 8.05, 0), (3.2, 5.0, 1.57)): 
        place('planter.box-long', col, (x, y, up), r)
        for k, d in enumerate((-.42, -.05, .36)): c, s = math.cos(r), math.sin(r); j = 1+.16*math.sin(k*5+x*3); blobs.append((x+c*d, y+s*d, up+.44+.10*j, .20*j, .20*j, .19*j, (0, 2, 1)[k] if x > -2.5 else 2-k, .95))
    b = MB(83)
    for x, y, r in ((-2.95, .72, 1.57), (-1.98, 8.05, 0), (3.2, 5.0, 1.57)): b.box((x, y, up+.39), (1.18, .38, .03), M['soil'], np.array(Matrix.Rotation(r, 3, 'Z')))
    b.obj('planter_soil', col)
    for nm, x, y, r, s in (('plant.floor-tall', -2.9, 5.55, .4, 1.05), ('plant.floor-02', 3.2, 8.6, 2.0, .95), ('plant.floor-tall', 3.25, 9.6, 1.1, 1.2), ('plant.floor-tall', 3.22, 13.6, 2.1, 1.1), ('plant.floor-02', -2.8, 11.3, .2, 1.0), ('plant.floor-tall', -2.85, 12.0, 2.6, 1.25), ('plant.floor-02', 3.15, 1.3, 1.0, 1.0), ('plant.floor-tall', 3.2, 2.0, 2.0, 1.0)): place(nm, col, (x, y, up), r, s)
    bicycle(col, M, (3.02, 11.2, up), math.radians(96), math.radians(-8), M['paint']('bike1', srgb('#2f5a57'), wood=False, rough=.28, chips=.25)); bicycle(col, M, (-2.72, 14.3, up), math.radians(-86), math.radians(-9), M['paint']('bike2', srgb('#7a2620'), wood=False, rough=.28, chips=.25), basket=False)
    for bd, (o, fl, k, bal) in [(bd, w) for bd in ('L2', 'L3', 'L4', 'L6', 'L7', 'R3', 'R4') for w in B[bd]['wins']]:                # flower boxes
        h = hash((bd == 'L2', len(bd), o[0]*10//1, fl, ord(bd[1]))) if False else (fl*7+k*3+ord(bd[1])*5+ord(bd[0])) % 10
        if bal or (fl <= 2 and h < 4):
            v, d = (o[2]+.72, .92) if bal else (o[2]-.02, .13); q = MB(k); q.box(((o[0]+o[1])/2, v+.07, d), (o[1]-o[0]-.06, .16, .17), M['frame_green'], bevel=.01); q.box(((o[0]+o[1])/2, v+.14, d), (o[1]-o[0]-.09, .02, .14), M['soil']); q.obj('flowerbox', col, B[bd]['matrix'])
            for j, uu in enumerate(np.linspace(o[0]+.18, o[1]-.18, 3)): p = B[bd]['matrix'] @ Vector((uu, v+.14, d)); e = .15+.02*((j+k) % 3); blobs.append((p.x, p.y, p.z+.06, e, e, e*.8, ((h+k) % 3 if (j+h) % 4 else None), .42))
    foliage('geraniums', col, M, blobs)
    # ivy on R3 (local u = 6.3-(y-9.3))
    ic = bpy.data.collections.new('w_ivyleaf'); rng = np.random.default_rng(91)
    for k in range(3):
        b = MB(k); t = np.linspace(0, 1, 8); w = np.interp(t, [0, .12, .3, .45, .6, 1], [.12, .42, .5, .30, .34, 0])*(1+.1*k); A, U2 = np.meshgrid(t, np.linspace(-1, 1, 5), indexing='ij'); b.grid(np.stack([U2*w[:, None], .1-A, .12*np.abs(U2)*w[:, None]-.18*A**2+.03*np.sin(A*7+k)], -1), M['ivy'], np.stack([U2*w[:, None], A], -1), flip=True); b.obj(f'ivy{k}', ic)
    pts, ro, sc_ = [], [], []; bd = B['R3']; stems = MB(92)
    for s0 in (4.0, 4.15, 6.15, 6.2, 5.95):
        for br in range(9):
            p = np.array([s0+rng.normal()*.08, .3]); a = math.pi/2+rng.normal()*.18; pth = []
            for q in range(rng.integers(30, 85)):
                a += rng.normal()*.16+(math.pi/2-a)*.05; p = p+.075*np.array([math.cos(a), math.sin(a)]); p[0] = np.clip(p[0], .1, 6.25)
                if any(o[0]-.12 < p[0] < o[1]+.12 and o[2]-.1 < p[1] < o[3]+.1 for o in [w[0] for w in bd['wins']]+[(.6, 3.4, 0, 2.9), (4.2, 5.5, 0, 2.8)]): a += rng.choice([-1, 1])*.5; 
                pth.append((p[0], p[1], .03)); 
                for z in range(4 if quality == 'final' else 3): d = rng.normal(size=2)*.085; pts.append((p[0]+d[0], p[1]+d[1], .05+abs(rng.normal())*.05)); ro.append((rng.normal()*.35+.45, rng.normal()*.4, rng.normal()*.7)); sc_.append(rng.uniform(.05, .10))
            stems.tube(pth, np.linspace(.011, .003, len(pth)), M['bark'], 5)
    stems.obj('ivy_stems', col, bd['matrix']); s3 = np.array(sc_)[:, None].repeat(3, 1); iv = scatter('ivy', col, pts, ro, s3, rng.integers(0, 3, len(pts)), ic); iv.matrix_world = bd['matrix']
    # street furniture: bollards, manhole, gutter grates, street-name plates, posters, letter box
    b = MB(93); rg = np.random.default_rng(94); I_ = M['iron']
    for y in (5.6, 7.9, 10.2, 13.0, 16.2): p, t = centre(y, KR+.32); b.lathe([(.075, 0), (.08, .02), (.06, .06), (.05, .12), (.048, .62), (.062, .64), (.062, .68), (.045, .70), (.052, .78), (.03, .84), (.001, .85)], (p[0], p[1], up), I_, 16)
    b.obj('bollards', col); b = MB(96); g = []
    c = np.array([.55, 3.35]); z = float(ground_height(np.array([.55]), np.array([3.35]))[0])*0-.002; a = np.linspace(0, 2*np.pi, 41); b.lathe([(.001, z), (.29, z), (.292, z-.03)], (*c, 0), M['castiron'], 40); b.lathe([(.302, z-.03), (.304, z+.001), (.335, z+.001), (.337, z-.03)], (*c, 0), M['castiron'], 40)
    for x in np.arange(-.25, .26, .05):
        for y in np.arange(-.25, .26, .05):
            if math.hypot(x, y) < .265 and (round(x*20)+round(y*20)) % 2: b.box((c[0]+x, c[1]+y, z+.002), (.034, .034, .008), M['castiron'], bevel=.003)
    for y in (2.4, 9.2):
        for k in range(9): b.box((KR-.17, y+(k-4)*.045, -.012), (.27, .024, .03), M['castiron'], bevel=.003)
        for q in (-1, 1): b.box((KR-.17+q*.145, y, -.012), (.03, .46, .032), M['castiron'], bevel=.003)
    b.obj('ironwork', col)
    for bd, u, v, tx in (('L3', .75, 3.05, 'Lindengasse'), ('R3', 5.95, 3.0, 'Lindengasse')):
        b = MB(98); b.box((u, v, .02), (.78, .2, .012), M['enamel'], bevel=.004); b.box((u, v, .018), (.80, .22, .010), M['cream'], bevel=.004); b.obj('plate', col, B[bd]['matrix']); text(tx, .115, M['cream'], col, wall_M(B[bd], u, v, .027), depth=.0005)
    b = MB(99); 
    for bd, u, v, w, h, c in (('L3', 2.32, 1.55, .3, .42, '#8a3b22'), ('L3', 2.33, 1.05, .28, .4, '#c8b98a'), ('R2', 4.45, 1.55, .42, .59, '#c7b58c'), ('R2', 4.42, .98, .3, .42, '#3c5a66')):
        b = MB(99); m = mat_simple('poster', srgb(c), .6); R = np.array(Matrix.Rotation(rg.normal()*.03, 3, 'Z')); b.box((u, v, .03), (w, h, .003), m, R, .0005); 
        for k in range(5): q = R @ np.array([-.02*k, h*(.36-.17*k), .003]); b.box((u+q[0], v+q[1], .032), (w*(.8-.12*k), h*(.13 if k == 0 else .045), .001), M['cream' if c != '#c8b98a' and c != '#c7b58c' else 'enamel'], R, .0002)
        b.obj('poster', col, B[bd]['matrix'])
    b = MB(100); b.box((2.3, 1.3, .09), (.3, .4, .14), mat_simple('letter', srgb('#c9a227'), .35), bevel=.02); b.box((2.3, 1.42, .165), (.2, .025, .01), M['dark']); b.obj('letterbox', col, B['L4']['matrix'])
    # lamps, cables, string lights
    b = {k: MB(95) for k in ('L3', 'R3', 'L5', 'R1', 'L7', 'R4')}; lights = {}; 
    for k, u, v, e in (('L3', .25, 4.0, 60), ('R3', 6.1, 4.2, 60), ('L5', 4.4, 4.1, 55), ('R1', .3, 4.1, 45), ('L7', 5.9, 4.0, 45), ('R4', 6.1, 4.1, 55)): c = lantern(b[k], M, (u, v, .78), 1.15, True); p = B[k]['matrix'] @ Vector(c); lights['lamp_'+k] = lamp_light(col, p, 2.1*e if dusk else 0, 2500)
    for k, q in b.items(): q.obj('lantern_'+k, col, B[k]['matrix'])
    rows = []; ys = [(1.8, 3.9), (3.9, 6.4), (6.4, 8.6), (8.6, 11.2), (11.2, 13.6), (16.8, 14.2), (16.8, 19.5)]; hz = lambda y: 4.35+.35*math.sin(y*1.7)
    for i, (y0, y1) in enumerate(ys): p, q = centre(y0, OL+.03 if i % 2 == 0 else OR-.03)[0], centre(y1, OR-.03 if i % 2 == 0 else OL+.03)[0]; rows.append(((*p, hz(y0)), (*q, hz(y1))))
    string_lights(col, M, rows); b = MB(97)
    for (y0, z0), (y1, z1), r, sg in (((5, 7.6), (6.5, 8.1), .008, .2), ((12, 7.2), (11.2, 7.9), .010, .3), ((12.1, 7.3), (15.5, 8.3), .006, .35), ((20, 7.4), (19, 8.0), .009, .25), ((27, 7.5), (22, 7.8), .009, .3)): p, q = np.array([*centre(y0, OL)[0], z0]), np.array([*centre(y1, OR)[0], z1]); b.tube([p+(q-p)*t-np.array([0, 0, 4*sg*t*(1-t)]) for t in np.linspace(0, 1, 20)], r, M['rubber'], 5)
    b.obj('cables', col)
    k = 3.2 if dusk else .12                                                                                                  # window spill
    def spill(bd, u, v, w, sx, sy, e, nm): m = B[bd]['matrix']; lights[nm] = area(col, m @ Vector((u, v, w)), m @ Vector((u, v-1.1, w+2.2)), sx, sy, e*k, 2850, nm, False)
    spill('L2', 2.6, 2.1, -.75, 3.9, 1.0, 120, 'cafe_window'); spill('L2', 6.5, 2.1, -.7, 2.2, 1.0, 60, 'cafe_window2'); spill('L3', 3.9, 2.0, -.7, 2.2, 1.0, 45, 'book_window'); spill('R3', 2.0, 2.0, -.7, 2.4, 1.0, 55, 'paper_window'); spill('R2', 2.3, 2.0, -.7, 2.8, 1.0, 45, 'r2_window'); spill('L5', 2.3, 2.0, -.7, 3.0, 1.0, 70, 'bakery_window'); spill('L7', 1.9, 1.9, -.7, 2.4, 1.0, 50, 'wine_window'); spill('L6', 1.9, 1.9, -.7, 2.4, 1.0, 45, 'flower_window'); spill('R4', 2.4, 1.9, -.7, 2.8, 1.0, 50, 'r4_window')
    lights['awning_glow'] = area(col, X @ Vector((2.6, 2.62, .85)), X @ Vector((2.6, 0, .95)), 3.6, .5, 26*k, 2600, 'awning_glow', False)
    for i, (p, q) in enumerate(rows):                                                                                        # one strip per cable: soft warm streaks on the wet stones
        p, q = Vector(p), Vector(q); L = (q-p).length; c = (p+q)/2-Vector((0, 0, .036*L+.12)); o = area(col, c, c-Vector((0, 0, 1)), L*.92, .07, 6.5*k*(1 if dusk else 0), 2400, f'string_{i}'); o.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(math.atan2(q.y-p.y, q.x-p.x), 4, 'Z'); lights[f'string_{i}'] = o
    nw = bpy.data.collections.new('W_NO_STRIP'); wo = bpy.data.objects.get('water')                                           # puddles mirror the real bulbs, not the helper lights
    if wo:
        for o in (wo, bpy.data.objects.get('string_lights')): nw.objects.link(o)
        for c_ in nw.collection_objects: c_.light_linking.link_state = 'EXCLUDE'
        for k_, o in lights.items():
            if k_[:5] in ('strin', 'lamp_'): o.light_linking.receiver_collection = nw
    w = sky(time, 118 if dusk else 25, 5.4 if dusk else 1.0); cams = {}
    for nm, (l, t, f, fs) in CAMS.items():
        c = bpy.data.cameras.new('w_'+nm); o = bpy.data.objects.new('w_'+nm, c); col.objects.link(o); o.location = l; o.rotation_euler = (Vector(t)-Vector(l)).to_track_quat('-Z', 'Y').to_euler(); c.lens = f; c.sensor_fit = 'AUTO'; c.dof.use_dof = True; c.dof.aperture_fstop = fs; c.dof.focus_distance = (Vector(t)-Vector(l)).length; c.dof.aperture_blades = 9; c.clip_end = 400; cams[nm] = o
    ped = pedestrians(col, M) if people else []
    cy = sc.cycles; cy.max_bounces = 7; cy.diffuse_bounces = 3; cy.glossy_bounces = 4; cy.transmission_bounces = 5; cy.transparent_max_bounces = 14; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 4; cy.sample_clamp_direct = 0; cy.use_light_tree = True; cy.blur_glossy = .4
    if post: setup_post(time)
    print(f'world: built in {_t.time()-t0:.1f}s, {sum(len(o.data.polygons) for o in col.objects if o.type == "MESH")} faces'); return dict(collection=col, buildings=B, lights=lights, cameras=cams, sky=w, pedestrians=ped, materials=M, time=time)
