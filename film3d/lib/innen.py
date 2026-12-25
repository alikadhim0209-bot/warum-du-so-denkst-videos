"""innen.py - shared kit for the indoor sets (set_wohnung, set_flur): materials, furniture, windows, lamps, clutter.

Furniture frame: origin on the floor (or wall surface), front looks to local -Y, x = right, z = up.  F(x, y, z, heading) gives the matrix
(heading as in the contract: 0 = faces -Y, 90 = +X, 180 = +Y, -90 = -X).  All builders take a world.MB `b` in that frame."""
import bpy, os, math
import numpy as np
from mathutils import Matrix, Vector
import world
from world import MB, NT, new_mat, finish, P, uvn, posn, srgb, wb, sstep, fbm
AI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'innen'); TI = os.path.join(AI, 'tex'); GI = os.path.join(AI, 'glb')
CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cache', 'work', 'innen')
def F(x, y, z=0., heading=0.): return Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(heading), 4, 'Z')
def rz(a): return np.array(Matrix.Rotation(a, 3, 'Z'))
def rx(a): return np.array(Matrix.Rotation(a, 3, 'X'))
def ry(a): return np.array(Matrix.Rotation(a, 3, 'Y'))
def flag(obs, **k):
    for o in (obs if isinstance(obs, (list, tuple)) else [obs]):
        for a, v in k.items(): o[a] = v
    return obs
def ti(f): return os.path.join(TI, f)

# ------------------------------------------------------------------ materials
def fabric(name, col, tex='fabric.linen', scale=2.2, rough=.85, normal=.8, vary=.25, sheen=.25, contrast=1., pattern=None, trans=0.):
    """tinted woven cloth.  pattern: None | ('stripe', col2, period, share) | ('check', col2, period)"""
    m, n = new_mat('i_'+name); uv = uvn(n); v = n.scale(uv, scale); ps = posn(n); t = n.grey(n.img(ti(tex+'_diff.jpg'), v)); mean = {'fabric.linen': .40, 'fabric.velvet': .16, 'floor.carpet-wool': .19, 'fabric.boucle': .33}.get(tex, .3)
    k = n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', n.m('DIVIDE', t, mean), 1), contrast), 1); c = n.rgb(srgb(col) if isinstance(col, str) else col)
    if pattern:
        s = n('ShaderNodeSeparateXYZ', None, _0=uv); f = lambda o: n.m('LESS_THAN', n.m('FRACT', n.m('DIVIDE', o, pattern[2])), pattern[3] if len(pattern) > 3 else .5)
        w = f(s.outputs[0]) if pattern[0] == 'stripe' else n.m('MULTIPLY', n.m('ADD', f(s.outputs[0]), f(s.outputs[1])), .5); c = n.mix(w, c, srgb(pattern[1]))
    c = n.mix(1, c, n('ShaderNodeCombineColor', None, _0=k, _1=k, _2=k), 'MULTIPLY'); c = n.mix(n.m('MULTIPLY', n.ramp(n.noise(ps, 7, 3), .35, .7), vary), c, n.mix(1, c, (.72, .70, .68), 'MULTIPLY'))
    nm = n.bump(n.noise(ps, 14, 3), .006, .35, n.nmap(ti(tex+'_nor_gl.jpg'), v, normal)); b = P(n, Base_Color=c, Roughness=rough, Normal=nm, Sheen_Weight=sheen, Sheen_Roughness=.5, Specular_IOR_Level=.25)
    if trans: b = n('ShaderNodeMixShader', None, _0=trans, _1=b, _2=n('ShaderNodeBsdfTranslucent', None, Color=c, Normal=nm))
    finish(n, b); return m
def painted(name, col, rough=.75, dirt=.12, bump=.0005, scale=95):
    """wall / ceiling paint with roller texture, soft marks and tiny tone drift"""
    m, n = new_mat('i_'+name); ps = posn(n); c = n.rgb(srgb(col)); c = n.mix(n.m('MULTIPLY', n.ramp(n.noise(ps, 1.1, 4), .35, .7), dirt), c, n.mix(1, c, (.80, .77, .71), 'MULTIPLY')); c = n.mix(n.m('MULTIPLY', n.ramp(n.noise(ps, 5, 6, .7), .55, .8), dirt*.7), c, n.mix(1, c, (.75, .72, .68), 'MULTIPLY'))
    finish(n, P(n, Base_Color=c, Roughness=n.ramp(n.noise(ps, 3, 3), .3, .7, rough-.08, rough+.08), Specular_IOR_Level=.35, Normal=n.bump(n.m('ADD', n.noise(ps, scale, 3), n.m('MULTIPLY', n.noise(ps, 6, 2), 2.5)), bump*2, .5))); return m
def lacquer(name, col, rough=.35, wear=.15, coat=0., metal=0., bump=.0003):
    m, n = new_mat('i_'+name); ps = posn(n); g = n.noise(ps, 4, 6, .7); c = n.rgb(srgb(col) if isinstance(col, str) else col); c = n.mix(n.m('MULTIPLY', n.ramp(g, .5, .75), wear), c, n.mix(1, c, (.62, .57, .50), 'MULTIPLY'))
    finish(n, P(n, Base_Color=c, Metallic=metal, Roughness=n.ramp(n.noise(ps, 9, 5, .7), .3, .75, max(rough-.08, .02), rough+.14), Coat_Weight=coat, Coat_Roughness=.12, Normal=n.bump(n.noise(ps, 35, 2), bump, .5))); return m
def brushed(name, col, rough=.3):
    m, n = new_mat('i_'+name); ps = posn(n); g = n.noise(n.scale(ps, (4, 4, 260)), 1, 2); finish(n, P(n, Base_Color=srgb(col), Metallic=1., Roughness=n.m('ADD', n.ramp(n.noise(ps, 5, 4), .3, .7, rough-.03, rough+.05), n.m('MULTIPLY', g, .06)), Normal=n.bump(g, .00015, .3))); return m
def wood(name, tint=(1, 1, 1), tex='wall.oak', scale=(1.0, 1.0), rough=.42, turn=None, dark=1., vary=.3, bump=.35):
    """wood grain along UV u (MB.box puts u on the longest side); random offset per box comes from MB"""
    m, n = new_mat('i_'+name); uv = uvn(n); ps = posn(n); s = n('ShaderNodeSeparateXYZ', None, _0=uv); turn = tex.startswith('wall.') if turn is None else turn; a, bb = (s.outputs[1], s.outputs[0]) if turn else (s.outputs[0], s.outputs[1])
    v = n('ShaderNodeCombineXYZ', None, _0=n.m('MULTIPLY', a, scale[0]), _1=n.m('MULTIPLY', bb, scale[1])).outputs[0]
    c = n.mix(1, n.img(ti(tex+'_diff.jpg') if os.path.exists(ti(tex+'_diff.jpg')) else tex+'_Color.jpg', v), tuple(x*dark for x in tint), 'MULTIPLY'); c = n.mix(n.m('MULTIPLY', n.ramp(n.noise(ps, 2.2, 4), .35, .7), vary), c, n.mix(1, c, (.66, .60, .54), 'MULTIPLY'))
    nm = n.nmap(ti(tex+'_nor_gl.jpg') if os.path.exists(ti(tex+'_nor_gl.jpg')) else tex+'_NormalGL.jpg', v, bump); finish(n, P(n, Base_Color=c, Roughness=n.ramp(n.noise(ps, 6, 5, .7), .3, .7, rough-.08, rough+.12), Normal=nm)); return m
def planks(name, tint=(1.05, .92, .76), w=.145, L=1.9, dark=1., rough=.36, tex='floor.oak', rot=False):
    """floor boards from world position: every board has its own piece of grain, tone, gloss; bevelled joints.  No repeat."""
    m, n = new_mat('i_'+name); ps = posn(n); s = n('ShaderNodeSeparateXYZ', None, _0=ps); x, y = (s.outputs[1], s.outputs[0]) if rot else (s.outputs[0], s.outputs[1])
    r = n.m('DIVIDE', y, w); row = n.m('FLOOR', r); wn = lambda v: n('ShaderNodeTexWhiteNoise', dict(noise_dimensions='3D'), Vector=v); h = wn(n('ShaderNodeCombineXYZ', None, _0=row, _1=3.7)).outputs[0]
    q = n.m('DIVIDE', n.m('ADD', x, n.m('MULTIPLY', h, 7.3)), L); cid = n.m('FLOOR', q); rnd = wn(n('ShaderNodeCombineXYZ', None, _0=row, _1=cid, _2=1.3)); sc = n('ShaderNodeSeparateColor', None, _0=rnd.outputs[1])
    v = n('ShaderNodeCombineXYZ', None, _0=n.m('ADD', n.m('MULTIPLY', x, .85), n.m('MULTIPLY', sc.outputs[0], 9)), _1=n.m('ADD', n.m('MULTIPLY', n.m('FRACT', r), w*.85), n.m('MULTIPLY', sc.outputs[1], 9))).outputs[0]
    g = n.img(ti(tex+'_diff.jpg'), v); lum = n.m('DIVIDE', n.grey(g), .22); c = n.mix(.5, g, n.mix(1, n.rgb((.30, .205, .125)), n('ShaderNodeCombineColor', None, _0=lum, _1=lum, _2=lum), 'MULTIPLY'))
    c = n.mix(1, c, tuple(t*dark for t in tint), 'MULTIPLY'); tn = n.m('ADD', .72, n.m('MULTIPLY', sc.outputs[2], .5)); c = n.mix(1, c, n('ShaderNodeCombineColor', None, _0=tn, _1=n.m('MULTIPLY', tn, .985), _2=n.m('MULTIPLY', tn, .96)), 'MULTIPLY')
    e = lambda t, k: n.m('MULTIPLY', n.m('MINIMUM', n.m('FRACT', t), n.m('SUBTRACT', 1, n.m('FRACT', t))), k); d = n.m('MINIMUM', e(r, w), e(q, L)); gap = n.ramp(d, .0006, .0024); c = n.mix(gap, n.mix(1, c, (.12, .10, .08), 'MULTIPLY'), c)
    wear = n.noise(ps, 1.3, 5, .65); scr = n.noise(n.scale(ps, (3, 60, 1) if not rot else (60, 3, 1)), 3, 4, .7); ro = n.m('ADD', n.ramp(wear, .3, .7, rough-.06, rough+.16), n.m('MULTIPLY', n.ramp(scr, .55, .7), .10)); c = n.mix(n.m('MULTIPLY', n.ramp(wear, .45, .7), .18), c, n.mix(1, c, (.7, .66, .6), 'MULTIPLY'))
    hgt = n.m('ADD', n.ramp(d, .0, .004), n.m('MULTIPLY', n.m('ADD', n.m('MULTIPLY', n.m('FRACT', r), n.m('SUBTRACT', sc.outputs[1], .5)), n.grey(g)), .35)); finish(n, P(n, Base_Color=c, Roughness=ro, Normal=n.bump(hgt, .0012, .7), Coat_Weight=.12, Coat_Roughness=.25)); return m
def tiles(name, col, w, h, grout=(.55, .53, .5), rough=.12, vary=.22, wall=True, bond=.5, gw=.0022, tilt=.35, col2=None, pat=None, wear=.1):
    """glazed / cement tiles from UV metres. each tile with own tone and tilt. pat='schach' = checkerboard col/col2, 'okt' = octagon with small dark squares"""
    m, n = new_mat('i_'+name); uv = uvn(n); ps = posn(n); s = n('ShaderNodeSeparateXYZ', None, _0=uv); r = n.m('DIVIDE', s.outputs[1], h); row = n.m('FLOOR', r); q = n.m('ADD', n.m('DIVIDE', s.outputs[0], w), n.m('MULTIPLY', n.m('MODULO', row, 2), bond)); cl = n.m('FLOOR', q)
    rnd = n('ShaderNodeSeparateColor', None, _0=n('ShaderNodeTexWhiteNoise', dict(noise_dimensions='3D'), Vector=n('ShaderNodeCombineXYZ', None, _0=row, _1=cl, _2=.7)).outputs[1]); u_, v_ = n.m('FRACT', q), n.m('FRACT', r); e = lambda t, k: n.m('MULTIPLY', n.m('MINIMUM', t, n.m('SUBTRACT', 1, t)), k); du, dv = e(u_, w), e(v_, h); d = n.m('MINIMUM', du, dv); c = n.rgb(srgb(col))
    if pat == 'schach': c = n.mix(n.m('MODULO', n.m('ABSOLUTE', n.m('ADD', row, cl)), 2), c, srgb(col2))
    if pat == 'okt': k = n.m('SUBTRACT', n.m('ADD', du, dv), w*.24); ins = n.m('GREATER_THAN', k, 0); c = n.mix(ins, srgb(col2), c); d = n.m('MINIMUM', n.m('MULTIPLY', n.m('ABSOLUTE', k), .707), n.m('MAXIMUM', d, n.m('MULTIPLY', n.m('SUBTRACT', 1, ins), 1)))
    t = n.m('ADD', 1-vary/2, n.m('MULTIPLY', rnd.outputs[0], vary)); c = n.mix(1, c, n('ShaderNodeCombineColor', None, _0=t, _1=t, _2=t), 'MULTIPLY'); w1 = n.noise(ps, 1.6, 6, .68); c = n.mix(n.m('MULTIPLY', n.ramp(w1, .42, .7), wear*2), c, n.mix(1, c, (.60, .55, .47), 'MULTIPLY')); c = n.mix(n.m('MULTIPLY', n.ramp(n.noise(ps, 40, 4), .45, .7), .12), c, n.mix(1, c, (.75, .72, .66), 'MULTIPLY'))
    g = n.ramp(d, gw*.6, gw*1.3); gc = n.mix(n.ramp(w1, .4, .65), grout, tuple(x*.55 for x in grout)); til = n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', rnd.outputs[1], .5), n.m('SUBTRACT', u_, .5)), n.m('MULTIPLY', n.m('SUBTRACT', rnd.outputs[2], .5), n.m('SUBTRACT', v_, .5)))
    hh = n.m('ADD', n.ramp(d, 0, gw*3), n.m('ADD', n.m('MULTIPLY', til, tilt*4), n.m('MULTIPLY', n.noise(ps, 18, 2), .35))); finish(n, P(n, Base_Color=n.mix(g, gc, c), Roughness=n.m('ADD', n.m('MULTIPLY', n.m('SUBTRACT', 1, g), .5), n.ramp(w1, .3, .7, rough, rough+.12)), Normal=n.bump(hh, .0014, .8))); return m
def emit(name, col, k, cam=1.):
    m, n = new_mat('i_'+name); e = n('ShaderNodeEmission', None, Color=col if hasattr(col, '__len__') else wb(col), Strength=k); finish(n, e); m.cycles.emission_sampling = 'NONE'; return m
def picture(name, path, k=0., rough=.35, tint=(1, 1, 1), gloss=.5, haze=0.):
    """image on UV 0..1; k = own glow (screens, view outside)"""
    m, n = new_mat('i_'+name); c = n.mix(1, n.img(os.path.abspath(path), uvn(n), ext='EXTEND'), tint, 'MULTIPLY')
    if haze: c = n.mix(haze, c, (.62, .66, .70))
    if k > 0: e = n('ShaderNodeEmission', None, Color=c, Strength=k); finish(n, e); m.cycles.emission_sampling = 'NONE'
    else: finish(n, P(n, Base_Color=c, Roughness=rough, Specular_IOR_Level=gloss))
    return m
def base_materials(warm=1.):
    M = {}
    def simple(k, col, r, **a): M[k] = lacquer(k, col, r, **a)
    simple('weiss', '#e9e6df', .38); simple('schwarz', '#17171a', .42); simple('gummi', '#121212', .7); simple('grau', '#8b8c8c', .5); simple('creme', '#e4dac6', .4); simple('keramik', '#efece4', .16, wear=.04, coat=.4); simple('keramik_blau', '#33506b', .2, wear=.1, coat=.4); simple('keramik_ocker', '#b9803a', .3, wear=.15); simple('terrakotta', '#a65b3a', .8); simple('rot', '#a02c25', .35); simple('gruen', '#4d6a4c', .4); simple('gelb', '#d9a72c', .4)
    M['stahl'] = brushed('stahl', '#b4b5b6', .30); simple('chrom', '#dadcdd', .08, metal=1., wear=.05); simple('messing', '#b58a45', .28, metal=1., wear=.35); simple('eisen', '#2a2a2c', .5, metal=.6)
    M['eiche'] = wood('eiche', (1.18, 1.02, .82), 'wall.oak', (.55, .55), .45); M['eiche_hell'] = wood('eiche_hell', (1.55, 1.38, 1.16), 'wall.oak', (.6, .6), .5); M['nuss'] = wood('nuss', (.95, .80, .66), 'wall.walnut', (.55, .55), .4); M['brett'] = wood('brett', (1.05, .95, .80), 'floor.oak', (.55, .9), .42)
    m, n = new_mat('i_vcol'); c = n('ShaderNodeAttribute', dict(attribute_name='glow')).outputs[0]; ps = posn(n); finish(n, P(n, Base_Color=n.mix(n.m('MULTIPLY', n.ramp(n.noise(ps, 30, 4, .7), .45, .7), .25), c, n.mix(1, c, (.65, .6, .55), 'MULTIPLY')), Roughness=.55, Normal=n.bump(n.noise(ps, 400, 2), .0003, .3))); M['vcol'] = m     # colour from MB glow=
    m, n = new_mat('i_papier'); finish(n, P(n, Base_Color=n.mix(n.ramp(n.noise(n.scale(posn(n), (1, 1, 1)), 300, 1), .4, .6), srgb('#e3d8bf'), srgb('#cfc2a5')), Roughness=.9)); M['papier'] = m
    m, n = new_mat('i_glas'); fr = n('ShaderNodeFresnel', None, IOR=1.5).outputs[0]; lp = n('ShaderNodeLightPath'); s = n('ShaderNodeMixShader', None, _0=n.m('MULTIPLY', n.m('MULTIPLY', fr, 1.3, clamp=True), n.m('SUBTRACT', 1, lp.outputs['Is Shadow Ray'])), _1=n('ShaderNodeBsdfTransparent', None, Color=(.95, .97, .96)), _2=n('ShaderNodeBsdfGlossy', None, Roughness=.01, Normal=n.bump(n.noise(posn(n), 2, 0), .0012, .2))); finish(n, s); M['glas'] = m
    m, n = new_mat('i_trinkglas'); lp = n('ShaderNodeLightPath'); lw = n('ShaderNodeLayerWeight', None, Blend=.25).outputs[1]; s = n('ShaderNodeMixShader', None, _0=n.ramp(lw, .35, 1., .04, .55), _1=n('ShaderNodeBsdfTransparent', None, Color=(.975, .985, .98)), _2=n('ShaderNodeBsdfGlossy', None, Roughness=.02)); finish(n, n('ShaderNodeMixShader', None, _0=lp.outputs['Is Shadow Ray'], _1=s, _2=n('ShaderNodeBsdfTransparent', None, Color=(.85, .88, .87)))); M['trinkglas'] = m
    m, n = new_mat('i_spiegel'); finish(n, n('ShaderNodeBsdfGlossy', None, Color=(.86, .88, .87), Roughness=.015)); M['spiegel'] = m
    m, n = new_mat('i_ofenglas'); finish(n, P(n, Base_Color=(.008, .008, .009), Roughness=.06, Coat_Weight=.5)); M['ofenglas'] = m
    return M

# ------------------------------------------------------------------ assets
_g = {}
def glb(name):
    if name in _g:
        try: [m.name for m, x in _g[name]]; return _g[name]
        except ReferenceError: pass
    p = os.path.join(GI, name+'.glb'); p = p if os.path.exists(p) else os.path.join(world.GLB, name+'.glb'); old = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); new = [o for o in bpy.data.objects if o not in old]; bpy.context.view_layer.update()
    r = [(o.data, o.matrix_world.copy()) for o in new if o.type == 'MESH']
    for o in new: bpy.data.objects.remove(o)
    _g[name] = r; return r
def place(name, col, X, s=1., pick=None, turn=180):
    """put a CC0 model (they face +Y in the file, so they are turned) with matrix X"""
    out = []; S = Matrix.Diagonal((*s, 1)) if hasattr(s, '__len__') else Matrix.Scale(s, 4)
    for i, (me, mx) in enumerate(glb(name)):
        if pick is not None and i not in pick: continue
        o = bpy.data.objects.new('i_'+name, me); col.objects.link(o); o.matrix_world = X @ Matrix.Rotation(math.radians(turn), 4, 'Z') @ S @ mx; out.append(o)
    return out
_c = None
def cloth(name, kind, mat, col, X, thick=0., sub=1):
    """baked cloth meshes: cush0..3 (lying, z = thickness), throw0 (over a sofa arm: arm centre x=0, seat towards +x)"""
    global _c
    if _c is None: _c = np.load(os.path.join(AI, 'cloth.npz'))
    v, f, uv = _c[kind+'_v'], _c[kind+'_f'], _c[kind+'_uv']; b = MB(1); b.raw(v, f, mat, uv, True); o = b.obj(name, col, X)
    if thick: m = o.modifiers.new('t', 'SOLIDIFY'); m.thickness = thick; m.offset = 1
    if sub: m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = sub
    return o

# ------------------------------------------------------------------ soft shapes
def soft(b, c, s, mat, r=.05, puff=(0, 0, 0), n=16, rot=None, wob=.0, seed=0, sag=None, glow=None):
    """rounded, slightly inflated box (upholstery, bread, soap ...)"""
    h = np.asarray(s, float)/2; r = min(r, h.min()*.98); t = np.linspace(-1, 1, n+1); t = np.sign(t)*(1-(1-np.abs(t))**1.6); rng = np.random.default_rng(seed); ph = rng.random((3, 3))*6
    for a in range(3):
        i, j = [k for k in range(3) if k != a]
        for sg in (-1, 1):
            U, V = np.meshgrid(t, t, indexing='ij'); Q = np.zeros((n+1, n+1, 3)); Q[..., a] = sg*h[a]; Q[..., i] = U*h[i]; Q[..., j] = V*h[j]; In = np.clip(Q, -(h-r), h-r); D = Q-In; L = np.linalg.norm(D, axis=-1, keepdims=True); Q = In+r*D/np.maximum(L, 1e-9)
            for k in range(3):
                o = [x for x in range(3) if x != k]; Q[..., k] += np.sign(Q[..., k])*np.abs(Q[..., k])/h[k]*puff[k]*np.clip(1-(Q[..., o[0]]/h[o[0]])**2, 0, 1)*np.clip(1-(Q[..., o[1]]/h[o[1]])**2, 0, 1)
            if wob: Q += wob*np.sin(Q[..., [1, 2, 0]]*17+ph[0])*np.sin(Q[..., [2, 0, 1]]*13+ph[1])
            if sag is not None: Q = sag(Q)
            uv = np.stack([Q[..., i], Q[..., j]], -1)+rng.random(2)*3; 
            if rot is not None: Q = Q @ np.asarray(rot).T
            fl = (sg > 0) != (a == 1); b.grid(Q+np.asarray(c, float), mat, uv, True, None if glow is None else np.broadcast_to(np.asarray(glow, float), Q.shape), flip=not fl)
def pleats(b, x0, x1, z0, z1, mat, y=0., seed=0, amp=.035, per=.11, nz=26, flare=.25, tie=None, gather=None):
    """hanging cloth with irregular folds; tie=(z, width factor) for held-back curtains"""
    rng = np.random.default_rng(seed); W = x1-x0; nx = max(int(W/.009), 12); u = np.linspace(0, 1, nx); z = np.linspace(0, 1, nz); k = max(round(W/per), 2); warp = u+sum(rng.normal()*.35/k*np.sin(2*np.pi*f*u+rng.random()*6) for f in (1, 2, 3)); am = 1+.45*np.sin(2*np.pi*u*k*.31+rng.random()*6)
    G = np.zeros((nx, nz, 3)); 
    for j, t in enumerate(z):                                                             # t 0 = top
        ph = 2*np.pi*k*warp+.5*np.sin(t*2.6+u*7+seed); a = amp*am*(.75+flare*t); fold = np.sin(ph)+.28*np.sin(2*ph+1+t); wx = x0+W*u+a*.55*np.cos(ph)*.9; 
        if tie: q = math.exp(-((t-tie[0])/.16)**2)*(1-tie[1]); xc = x0 if tie[2] < 0 else x1; wx = wx+(xc-wx)*q
        G[:, j] = np.stack([wx, y+a*fold, np.full(nx, z1+(z0-z1)*t+.004*np.sin(ph))], -1)
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(G[:, 0], axis=0), axis=1))]); uv = np.stack(np.broadcast_arrays(L[:, None], (z1-z0)*z[None]), -1); b.grid(G, mat, uv)
def leaf_plant(b, c, mat, rng, n=22, L=.3, w=.05, up=1.1, bend=1.):
    """arching strap leaves (Gruenlilie / Bogenhanf)"""
    for i in range(n):
        a = i*2.4+rng.normal()*.3; l = L*rng.uniform(.6, 1.1); t = np.linspace(0, 1, 9); e = np.array([math.cos(a), math.sin(a)]); el = up*rng.uniform(.6, 1.1); r = l*(t*math.cos(el)+.45*bend*t**2); z = l*(t*math.sin(el)-.75*bend*t**2.4); ww = w*np.sin(np.pi*np.clip(t*.93+.06, 0, 1))**.6*rng.uniform(.8, 1.1)
        G = np.stack([np.stack([c[0]+r*e[0]-s*ww*e[1], c[1]+r*e[1]+s*ww*e[0], c[2]+z+abs(s)*ww*.35], -1) for s in (-1, 0, 1)], 1); b.grid(G, mat, np.stack(np.broadcast_arrays(t[:, None], np.array([0, .5, 1])[None]), -1))

# ------------------------------------------------------------------ building shell
def wall(b, L, H, ops, mat, th=.30, reveal=None, step=.6):
    """wall surface at local y=0 (visible from -Y), x 0..L; ops = [(x0, x1, z0, z1)]"""
    xs = sorted({0, L, *[o[0] for o in ops], *[o[1] for o in ops]}); zs = sorted({0, H, *[o[2] for o in ops], *[o[3] for o in ops]})
    for x0, x1 in zip(xs, xs[1:]):
        for z0, z1 in zip(zs, zs[1:]):
            if any(o[0]-1e-6 <= x0 and x1 <= o[1]+1e-6 and o[2]-1e-6 <= z0 and z1 <= o[3]+1e-6 for o in ops): continue
            for y in (0, th): b.quad([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], mat, [(x0, z0), (x1, z0), (x1, z1), (x0, z1)])
    r = reveal or mat
    for x0, x1, z0, z1 in ops:
        for q in ([(x0, 0, z0), (x0, th, z0), (x0, th, z1), (x0, 0, z1)], [(x1, th, z0), (x1, 0, z0), (x1, 0, z1), (x1, th, z1)], [(x0, 0, z1), (x0, th, z1), (x1, th, z1), (x1, 0, z1)], [(x0, th, z0), (x0, 0, z0), (x1, 0, z0), (x1, th, z0)]): b.quad(q, r)
def skirting(b, L, ops, mat, h=.10, t=.016):
    x = 0
    for x0, x1 in sorted([(o[0], o[1]) for o in ops if o[2] < .05])+[(L, L)]:
        if x0-x > .02: b.box(((x+x0)/2, -t/2, h/2), (x0-x, t, h), mat, bevel=.004); b.box(((x+x0)/2, -t*.35, h+.006), (x0-x, t*.7, .012), mat, bevel=.004)
        x = x1
def window(b, M, x0, x1, z0, z1, fr='weiss', depth=.16, sill=True, transom=True, handle=True, seed=0, sash=2):
    """casement window in a wall opening; frame set back by depth"""
    f = M[fr]; W = x1-x0; e = .055; y = depth
    for x in (x0+e/2, x1-e/2): b.box((x, y, (z0+z1)/2), (e, .07, z1-z0), f)
    for z in (z0+e/2, z1-e/2): b.box(((x0+x1)/2, y, z), (W-2*e+.002, .068, e), f)
    zt = z0+(z1-z0)*.74 if transom else z1-e*.6
    if transom: b.box(((x0+x1)/2, y-.005, zt), (W-.02, .08, .06), f)
    def leaf(a, c, d, g):
        s = .055
        for x in (a+s/2, c-s/2): b.box((x, y-.025, (d+g)/2), (s, .055, g-d), f, bevel=.006)
        for z in (d+s/2, g-s/2): b.box(((a+c)/2, y-.025, z), (c-a-2*s+.004, .055, s), f, bevel=.006)
        b.quad([(a+s*.8, y-.02, d+s*.8), (c-s*.8, y-.02, d+s*.8), (c-s*.8, y-.02, g-s*.8), (a+s*.8, y-.02, g-s*.8)], M['glas'])
    xs = np.linspace(x0+e*.8, x1-e*.8, sash+1)
    for a, c in zip(xs, xs[1:]):
        leaf(a+.002, c-.002, z0+e*.8, zt-.02)
        if transom: leaf(a+.002, c-.002, zt+.02, z1-e*.8)
    if handle:
        xm = (x0+x1)/2+(.03 if sash == 2 else W/2-.09); zh = z0+(zt-z0)*.45; b.box((xm, y-.057, zh), (.028, .012, .07), M['stahl'], bevel=.004); b.box((xm+.0, y-.082, zh-.045), (.018, .018, .115), M['stahl'], bevel=.006); b.tube([(xm, y-.055, zh), (xm, y-.085, zh)], .008, M['stahl'], 8)
    if sill: b.box(((x0+x1)/2, depth/2-.075, z0-.012), (W+.10, depth+.10, .028), M['fensterbank'] if 'fensterbank' in M else f, bevel=.006)
def radiator(b, M, c, w=1., h=.55, mat='weiss'):
    x, y, z = c; k = int(w/.058)
    for i in range(k):
        for yy in (-.03, .03): b.box((x-w/2+(i+.5)*w/k, y+yy, z+h/2), (w/k*.82, .034, h), M[mat], bevel=.012)
    for zz in (.05, h-.05): b.tube([(x-w/2, y, z+zz), (x+w/2, y, z+zz)], .016, M[mat], 8)
    b.tube([(x+w/2, y, z+h-.05), (x+w/2+.05, y, z+h-.05)], .011, M['stahl'], 8); b.lathe([(.001, 0), (.022, 0), (.024, .02), (.022, .065), (.001, .068)], (x+w/2+.075, y, z+h-.09), M[mat], 14); b.tube([(x+w/2+.075, y, z+h-.09), (x+w/2+.075, y, 0)], .008, M[mat], 8)
def door(b, M, w, h, mat, leaf_mat=None, ang=0., panels=((.12, .80), (.92, 1.86)), hinge=-1, th=.30, frame=True, handle='stahl', y=.0, thick=.042):
    """door in an opening x -w/2..w/2; ang = opening angle in degrees (swings to +y, away from the viewer side)"""
    f = M[mat]; lm = M[leaf_mat or mat]
    if frame:
        for s in (-1, 1): b.box((s*(w/2+.035), -.012, h/2), (.09, .024, h), f, bevel=.003); b.box((s*(w/2-.012), th/2, (h-.024)/2), (.024, th-.002, h-.024), f, bevel=.001)
        b.box((0, -.0125, h+.045), (w+.18, .027, .092), f, bevel=.005); b.box((0, th/2, h-.012), (w-.001, th-.002, .024), f, bevel=.001)
    R = rz(math.radians(-ang*hinge)); O = np.array([hinge*(w/2-.026), y+.03, 0]); lw = w-.052; q = lambda x, yy, z: O+R @ np.array([-hinge*x, yy, z]); r = .11
    def bx(x0, x1, z0, z1, y0, y1, m=lm, bv=.004): b.box(q((x0+x1)/2, (y0+y1)/2, (z0+z1)/2), (x1-x0, y1-y0, z1-z0), m, R, bv)
    H = h-.03; bx(0, r, .008, H, 0, thick); bx(lw-r, lw, .008, H, 0, thick); zs = [.008]+[v for p in panels for v in p]+[H]
    for z0, z1 in zip(zs[::2], zs[1::2]): bx(r, lw-r, z0, z1, 0, thick)
    for z0, z1 in panels:
        bx(r-.004, lw-r+.004, z0-.004, z1+.004, .012, thick-.012)
        for s in (0, 1): bx(r+.055, lw-r-.055, z0+.055, z1-.055, -.001 if s == 0 else thick-.013, .013 if s == 0 else thick+.001, bv=.006)
        for yy in (.004, thick-.004): bx(r, r+.014, z0, z1, yy-.004, yy+.004, bv=.003); bx(lw-r-.014, lw-r, z0, z1, yy-.004, yy+.004, bv=.003); bx(r, lw-r, z0, z0+.014, yy-.004, yy+.004, bv=.003); bx(r, lw-r, z1-.014, z1, yy-.004, yy+.004, bv=.003)
    hz = 1.03; hx = lw-.055
    if handle:
        for sy, y0 in ((-1, 0), (1, thick)):
            b.box(q(hx, y0+sy*.004, hz-.04), (.042, .008, .23), M[handle], R, .006); b.tube([q(hx, y0, hz), q(hx, y0+sy*.045, hz), q(hx-.012, y0+sy*.054, hz), q(hx-.115, y0+sy*.052, hz-.002)], [.009, .009, .010, .008], M[handle], 10); b.box(q(hx, y0+sy*.0085, hz-.105), (.010, .002, .022), M['schwarz'], R, .001)
    return dict(q=q, R=R, lw=lw, h=H, thick=thick)
def switch(b, M, x, z, y=0, socket=False):
    b.box((x, y-.005, z), (.081, .010, .081), M['weiss'], bevel=.004)
    if socket: b.lathe([(.001, 0), (.021, 0), (.021, .009)], (x, z, -y+.010), M['grau'], 18) if False else b.box((x, y-.0105, z), (.042, .002, .042), M['grau'], bevel=.001)
    else: b.box((x, y-.012, z), (.055, .006, .055), M['weiss'], rx(.05), .002)

# ------------------------------------------------------------------ pictures
def pil_picture(kind, seed=0, w=600, h=800):
    """invented wall art -> png path (cached): abstrakt, linien, foto_meer, foto_stadt, foto_abend, botanik, kind (kid's drawing), notiz, spines"""
    from PIL import Image, ImageDraw, ImageFilter
    os.makedirs(CACHE, exist_ok=True); p = os.path.join(CACHE, f'{kind}_{seed}_{w}x{h}.png')
    if os.path.exists(p): return p
    rng = np.random.default_rng(seed+hash_(kind)); pal = [['#e9dfcc', '#b5553a', '#d8a35a', '#2f4a52', '#8a9a84'], ['#ece6da', '#2e3b4e', '#c98b6b', '#a9b7b0', '#d9c08a'], ['#e6ddd0', '#6b7a5a', '#c9a27a', '#3d3a36', '#a44a3a']][seed % 3]
    def bg(c): a = np.asarray(Image.new('RGB', (w, h), c), 'f4'); return Image.fromarray(np.clip(a*(.95+.1*fbm((h, w), 60, rng)[..., None]), 0, 255).astype('u1'))
    if kind == 'abstrakt':
        im = bg(pal[0])
        for i in range(5):
            ov = Image.new('L', (w*2, h*2), 0); d = ImageDraw.Draw(ov); cx, cy, r = rng.uniform(.25, .75)*w*2, rng.uniform(.2, .8)*h*2, rng.uniform(.16, .38)*w*2; t = np.linspace(0, 6.283, 60); q = 1+.22*np.sin(2*t+rng.random()*6)+.12*np.sin(3*t+rng.random()*6); d.polygon([(cx+r*k*math.cos(x), cy+r*k*math.sin(x)*1.15) for x, k in zip(t, q)], fill=235); ov = ov.resize((w, h), Image.LANCZOS); im.paste(bg(pal[1+i % 4]), (0, 0), ov)
        d = ImageDraw.Draw(im); [d.arc([w*.2+i*9, h*.55+i*9, w*.8-i*9, h*1.1-i*9], 180, 360, fill=pal[3], width=3) for i in range(7)]
    elif kind == 'linien':
        im = bg(pal[0]).resize((w*2, h*2)); d = ImageDraw.Draw(im)
        for i in range(26):
            y = h*2*(.16+.68*i/25); x = np.linspace(w*.3, w*1.7, 90); u = (x-w)/(w*.7); a = np.exp(-(u*2.2)**2)*h*.11*(1+.8*np.sin(i*.7+3)); d.line([(x_, y-a_*(abs(math.sin(k*.35+i))+abs(math.sin(k*.17+i*2)))) for k, (x_, a_) in enumerate(zip(x, a))], fill=pal[3], width=4)
        im = im.resize((w, h), Image.LANCZOS)
    elif kind.startswith('foto'):
        import bpy as _b; f, box = {'foto_meer': ('hdr/blouberg_sunrise_2_1k.hdr', (.30, .30, .30)), 'foto_stadt': ('hdr/san_giuseppe_bridge_2k.hdr', (.08, .27, .26)), 'foto_abend': ('hdr/venice_sunset_1k.hdr', (.42, .28, .30)), 'foto_platz': ('hdr/san_giuseppe_bridge_2k.hdr', (.55, .27, .24))}[kind]
        i = _b.data.images.load(os.path.join(AI, '..', f)); W, H = i.size; a = np.empty(W*H*4, 'f4'); i.pixels.foreach_get(a); a = a.reshape(H, W, 4)[::-1, :, :3]; ww = int(box[2]*W); hh = int(ww*h/w); x0, y0 = int(box[0]*W), int(box[1]*H); a = a[y0:y0+hh, x0:x0+ww]; a = a/np.percentile(a, 92)*.75; a = (a/(1+a*.35))**(1/2.2); _b.data.images.remove(i); im = Image.fromarray((np.clip(a, 0, 1)*255).astype('u1')).resize((w, h), Image.LANCZOS)
    elif kind == 'botanik':
        im = bg('#ebe4d3').resize((w*2, h*2)); d = ImageDraw.Draw(im); W, H = w*2, h*2; g = ['#5b6e4d', '#6f7f56', '#48603f', '#7d8a63']
        for k in range(1+seed % 2*2):
            x0 = W*(.5+(k-(seed % 2))*.16); t = np.linspace(0, 1, 30); xs = x0+W*.08*np.sin(t*2+k); ys = H*(.88-.72*t); d.line(list(zip(xs, ys)), fill='#5d6a47', width=7)
            for i in range(3, 29, 2):
                for s in (-1, 1): l = W*.17*math.sin(math.pi*(i+4)/34)+8; an = -.6*s-1.57+s*1.1; e = np.array([math.cos(an), math.sin(an)]); q = np.array([-e[1], e[0]]); u = np.linspace(0, 1, 12); wd = l*.2*np.sin(np.pi*u); c = np.array([xs[i], ys[i]]); d.polygon([tuple(c+e*l*a+q*b_) for a, b_ in zip(u, wd)]+[tuple(c+e*l*a-q*b_) for a, b_ in zip(u[::-1], wd[::-1])], fill=g[int(rng.integers(4))])
        im = im.resize((w, h), Image.LANCZOS)
    elif kind == 'kind':
        im = bg('#f1eee6'); d = ImageDraw.Draw(im); C = ['#c8382e', '#2c62a8', '#e2a51e', '#3f8a45']
        sc = lambda pts, c, k=5: [d.line([(x+rng.normal()*3, y+rng.normal()*3) for x, y in pts], fill=c, width=k) for _ in range(3)]
        X, Y = w/100, h/100; sc([(20*X, 80*Y), (20*X, 50*Y), (55*X, 50*Y), (55*X, 80*Y), (20*X, 80*Y)], C[1]); sc([(16*X, 50*Y), (37*X, 30*Y), (59*X, 50*Y)], C[0]); sc([(5*X, 81*Y), (95*X, 80*Y)], C[3], 9); sc([(78*X+9*X*math.cos(t), 18*Y+9*X*math.sin(t)) for t in np.linspace(0, 6.6, 18)], C[2], 8); sc([(75*X, 62*Y), (75*X, 74*Y), (70*X, 80*Y)], C[0]); sc([(75*X, 74*Y), (80*X, 80*Y)], C[0]); sc([(68*X, 66*Y), (82*X, 65*Y)], C[0]); sc([(75*X+4*X*math.cos(t), 57*Y+4*X*math.sin(t)) for t in np.linspace(0, 6.6, 14)], C[0])
    elif kind == 'notiz':
        from PIL import ImageFont
        im = bg(['#f2e27a', '#f4f1e8', '#bfe0e6'][seed % 3]); d = ImageDraw.Draw(im); y = h*.12; ft = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf', int(h*.10))
        for s in (['Milch', 'Brot', 'Äpfel', 'Batterien'], ['Müll: Dienstag', 'Oma anrufen!', 'Zahnarzt 14 Uhr'], ['Paket', 'beim Nachbarn', 'abholen'])[seed % 3]: d.text((w*.1, y), s, fill='#2b3a6a', font=ft); y += h*.18
    im.convert('RGB').save(p); return p
def hash_(s): return sum(ord(c)*(i+1) for i, c in enumerate(s)) % 9973
def framed(b, M, x, z, w, h, img, frame='eiche', mat_w=.05, bar=.018, y=0., tilt=0.):
    """framed picture on the wall (local y=0), centre x,z, outer size w,h"""
    R = ry(tilt); q = lambda a, yy, c: np.array([x, y+yy, z])+R @ np.array([a, 0, c]); fm = M[frame]
    for s in (-1, 1): b.box(q(s*(w/2-bar/2), -.013, 0), (bar, .024, h), fm, R, .003); b.box(q(0, -.013, s*(h/2-bar/2)), (w-2*bar, .024, bar), fm, R, .003)
    a, c = w/2-bar, h/2-bar; b.quad([q(-a, -.009, -c), q(a, -.009, -c), q(a, -.009, c), q(-a, -.009, c)], M['passepartout'] if mat_w else fm); a, c = a-mat_w, c-mat_w
    b.quad([q(-a, -.0105, -c), q(a, -.0105, -c), q(a, -.0105, c), q(-a, -.0105, c)], picmat(img), [(0, 0), (1, 0), (1, 1), (0, 1)])
_pm = {}
def picmat(path, k=0., **a):
    key = (path, k)
    try:
        if key in _pm: _pm[key].name; return _pm[key]
    except ReferenceError: pass
    _pm[key] = picture('bild_'+os.path.basename(path)[:20], path, k, **a); return _pm[key]

# ------------------------------------------------------------------ clutter
BOOKC = ['#7a2f28', '#24405a', '#d8cdb4', '#38513f', '#b8893a', '#1f2226', '#8a8f91', '#c4643c', '#e5e0d2', '#5b3a52', '#3a6a72', '#a89a7c', '#d0b25a', '#6b2030', '#ece9e2', '#465a7a']
def books(b, M, x0, x1, y, z, rng, hmax=.29, depth=.19, lean=True, fill=1.):
    """row of books, spines towards -Y at about y; returns the end x"""
    x = x0
    while x < x0+(x1-x0)*fill-.02:
        t = float(np.clip(rng.lognormal(-3.7, .45), .010, .055)); h = min(hmax, float(rng.choice([.185, .20, .215, .235, .26, .285]))+rng.normal()*.004); d = depth*rng.uniform(.68, 1.0); c = np.array(srgb(BOOKC[rng.integers(len(BOOKC))])[:3])*rng.uniform(.65, 1.1)
        if x+t > x1: break
        a = 0. if not lean or rng.random() > .07 else -rng.uniform(.10, .2); R = ry(a); yc = y+rng.uniform(0, .02)+d/2; C = np.array([x+t/2+(abs(math.sin(a))*h/2 if a else 0), yc, z+h/2*math.cos(a)]); q = lambda u, v, w: C+R @ np.array([u, v, w])
        b.box(q(0, .004, 0), (t*.86, d-.006, h-.008), M['papier'], R, .001)
        for s in (-1, 1): b.box(q(s*(t/2-.0012), 0, 0), (.0024, d, h), M['vcol'], R, .001, glow=c)
        b.box(q(0, -d/2+.0015, 0), (t, .004, h), M['vcol'], R, .0018, glow=c); k = np.array([.75, .62, .35]) if c.mean() < .25 else np.array([.05, .05, .07]); sp = rng.integers(0, 4)
        if t > .014:
            b.box(q(0, -d/2-.0007, h*rng.uniform(.08, .2)), (t*.5, .0006, h*rng.uniform(.18, .42)), M['vcol'], R, .0002, glow=k*rng.uniform(.6, 1.1))
            if sp < 2: b.box(q(0, -d/2-.0007, h*.40), (t*.94, .0006, h*.035), M['vcol'], R, .0002, glow=k); b.box(q(0, -d/2-.0007, -h*.38), (t*.6, .0006, h*.05), M['vcol'], R, .0002, glow=k)
            elif sp == 2: b.box(q(0, -d/2-.0007, h*.18), (t*.97, .0006, h*.34), M['vcol'], R, .0002, glow=np.array([.75, .7, .6]))
        x += t+.0008+(abs(math.sin(a))*h if a else 0)+(rng.random() < .04)*.02
    return x
def book_stack(b, M, c, rng, n=4, w=.17, d=.24, ang=0.):
    z = c[2]
    for i in range(n):
        t = rng.uniform(.012, .035); a = ang+rng.normal()*.18; R = rz(a); s = rng.uniform(.8, 1.05); col = np.array(srgb(BOOKC[rng.integers(len(BOOKC))])[:3]); q = lambda u, v, k: np.array([c[0], c[1], z+k])+R @ np.array([u, v, 0])
        b.box(q(.002, 0, t/2), (w*s-.008, d*s-.01, t*.84), M['papier'], R, .001); b.box(q(0, 0, .0013), (w*s, d*s, .0026), M['vcol'], R, .001, glow=col); b.box(q(0, 0, t-.0013), (w*s, d*s, .0026), M['vcol'], R, .001, glow=col); b.box(q(-w*s/2+.0015, 0, t/2), (.003, d*s, t), M['vcol'], R, .001, glow=col); z += t
    return z
def mug(b, M, c, mat='keramik', a=0., full='kaffee', s=1.):
    x, y, z = c; b.lathe([(.001, .003), (.034*s, .002), (.040*s, .008), (.041*s, .09*s), (.0375*s, .09*s), (.0365*s, .012), (.001, .010)], c, M[mat], 28); e = np.array([math.cos(a), math.sin(a), 0]); t = np.linspace(-1.35, 1.35, 10); b.tube([np.array([x, y, z+.047*s])+e*(.037+.026*math.cos(k))*s+np.array([0, 0, .026*math.sin(k)*s]) for k in t], .0048*s, M[mat], 8)
    if full and full in M: b.lathe([(.0372*s, .074*s), (.001, .0745*s)], c, M[full], 22)
def glass(b, M, c, r=.033, h=.12, water=.0): b.lathe([(.001, .004), (r*.8, .003), (r, h), (r-.0016, h), (r*.8-.0016, .009), (.001, .009)], c, M['trinkglas'], 24)
def bottle(b, M, c, mat='trinkglas', h=.30, r=.037, cap='schwarz'): b.lathe([(.001, 0), (r, .001), (r, h*.56), (r*.75, h*.67), (r*.36, h*.78), (r*.34, h*.95), (r*.40, h*.955), (r*.40, h*.975), (.001, h*.975)], c, M[mat], 20); b.lathe([(r*.42, h*.95), (r*.42, h), (.001, h)], c, M[cap], 14)
def jar(b, M, c, r=.045, h=.13, fill='vcol', col=(.6, .5, .3), lid='eiche'):
    b.lathe([(r*.97, .003), (r*.97, h*.72), (.001, h*.72)], c, M[fill], 20, glow=np.array(col)); b.lathe([(.001, 0), (r, .001), (r, h)], c, M['trinkglas'], 20); b.lathe([(r*1.04, h), (r*1.04, h+.02), (.001, h+.022)], c, M[lid], 20)
def bowl(b, M, c, r=.13, h=.075, mat='keramik'): b.lathe([(.001, .004), (r*.4, .002), (r*.45, .008), (r*.8, h*.5), (r, h), (r*.97, h+.002), (r*.75, h*.52), (r*.4, .016), (.001, .013)], c, M[mat], 32)
def fruit(b, M, c, rng, n=6, r=.10):
    for i in range(n):
        a = i*2.4; q = r*.62*math.sqrt((i+.3)/n); s = rng.uniform(.033, .04); col = np.array(srgb(['#a8231d', '#c9a227', '#7c9a34', '#d5711f', '#b5382a'][rng.integers(5)])[:3]); z = c[2]+.045+.03*(i % 3 == 2)+(q/r)*.02; t = np.linspace(0, np.pi, 10); b.lathe([(max(s*math.sin(k)*(1+.08*math.cos(k)), .0008), -s*math.cos(k)*.92+(.006 if k > 3 else 0)*-1) for k in t], (c[0]+q*math.cos(a), c[1]+q*math.sin(a), z), M['vcol'], 16, glow=col)
def shoe(b, M, c, ang, col, boot=False, L=.275):
    """one shoe, toe towards local -Y, on the floor at c"""
    x, y, z = c; R = rz(ang); t = np.linspace(0, 1, 20); a = np.linspace(0, 2*np.pi, 21); w = np.interp(t, [0, .06, .28, .55, .80, .95, 1], [.012, .030, .047, .037, .036, .030, .012]); off = .006*np.sin(t*5); q = lambda G: np.asarray(G) @ R.T+np.array([x, y, z]); Y = -L/2+L*t; col = np.array(srgb(col)[:3] if isinstance(col, str) else col)
    for h0, h1, k, cc in ((0, .022, 1.06, np.array([.03, .028, .026]) if col.mean() < .4 else np.array([.62, .60, .55])),): G = np.array([[(off[i]+s*w[i]*k, Y[i], h) for s, h in ((-1, h0), (-1, h1), (1, h1), (1, h0), (-1, h0))] for i in range(20)]); b.grid(q(G), M['vcol'], np.zeros((20, 5, 2)), False, np.broadcast_to(cc, G.shape))
    top = np.interp(t, [0, .1, .3, .48, .62, 1], [.030, .048, .060, .092, .098, .100] if not boot else [.030, .050, .065, .13, .175, .175]); G = np.zeros((20, 21, 3))
    for i in range(20): cx = np.sign(np.cos(a))*np.abs(np.cos(a))**.8; sz = np.sin(a); G[i] = np.stack([off[i]+w[i]*cx*np.where(sz > 0, 1-.30*sz*(t[i] > .4), 1), np.full(21, Y[i]), .020+(top[i]-.020)*np.clip(.5+.62*sz, 0, 1)], -1)
    b.grid(q(G), M['vcol'], np.zeros((20, 21, 2)), True, np.broadcast_to(col, G.shape)); e = np.linspace(0, 2*np.pi, 21); zt = (.1005 if not boot else .1755); r = np.linspace(.0, 1, 3); D = np.array([[(.021*k*math.cos(v)+.0, L*(.29+.17*k*math.sin(v)), zt-.012*(1-k)-(.010 if math.sin(v) < -.5 else 0)*k) for k in r] for v in e]); b.grid(q(D), M['vcol'], np.zeros((21, 3, 2)), True, np.broadcast_to(np.array([.012, .011, .010]), D.shape))
    lc = np.clip(col*2.2+.03, 0, .8)
    for j in range(4): yy = -L*(.13-.055*j); zz = np.interp((yy+L/2)/L, t, top)+.0025; b.tube(q([(-.019, yy, zz-.005), (0, yy-.004, zz+.001), (.019, yy, zz-.005)]), .0021, M['vcol'], 5, glow=lc)
def shade_lamp(b, M, c, H=.42, r0=.10, r1=.15, hs=.19, base='messing', shade='schirm', foot=.075):
    """table lamp; bulb position returned"""
    x, y, z = c; b.lathe([(.001, 0), (foot, .001), (foot, .012), (foot*.5, .022), (.012, .035), (.010, H-hs*.75), (.001, H-hs*.7)], c, M[base], 24); b.lathe([(r1, H-hs), (r0, H), (r0-.003, H), (r1-.003, H-hs)], c, M[shade], 40)
    for a in range(3): t = a*2.094; b.tube([(x, y, z+H-.02), (x+r0*math.cos(t), y+r0*math.sin(t), z+H-.012)], .0015, M[base], 5)
    return (x, y, z+H-hs*.45)
def floor_lamp(b, M, c, H=1.62, base='schwarz', shade='schirm', r0=.15, r1=.215, hs=.27):
    x, y, z = c; b.lathe([(.001, 0), (.15, .001), (.15, .014), (.02, .024), (.011, .03), (.011, H-hs*.7), (.001, H-hs*.65)], c, M[base], 30); b.lathe([(r1, H-hs), (r0, H), (r0-.003, H), (r1-.003, H-hs)], c, M[shade], 48)
    for a in range(3): t = a*2.094+.4; b.tube([(x, y, z+H-.03), (x+r0*math.cos(t), y+r0*math.sin(t), z+H-.02)], .002, M[base], 5)
    return (x, y, z+H-hs*.45)
def shade_mat(name, col, glow, k=2700):
    """lamp shade: cloth that lights up by itself (its lamp is a separate point light inside)"""
    m, n = new_mat('i_'+name); ps = n('ShaderNodeTexCoord').outputs['Object']; uv = uvn(n); t = n.grey(n.img(ti('fabric.linen_diff.jpg'), n.scale(uv, 3))); c = n.mix(1, srgb(col), n.m('DIVIDE', t, .42), 'MULTIPLY'); bs = P(n, Base_Color=c, Roughness=.9)
    if glow: bs = n('ShaderNodeAddShader', None, _0=bs, _1=n('ShaderNodeEmission', None, Color=n.mix(1, c, wb(k), 'MULTIPLY'), Strength=glow))
    finish(n, bs); m.cycles.emission_sampling = 'NONE'; return m
def bulb_light(col, X, p, power, k=2700, r=.045, name='lampe'):
    q = X @ Vector(p); return world.lamp_light(col, q, power, k, r, name)
def coat(b, M, c, w, L, mat, seed=0, d=.13):
    """garment on a hook, seen from the front: hanging folds, closed volume"""
    rng = np.random.default_rng(seed); th = np.linspace(0, 2*np.pi, 73); z = np.linspace(0, 1, 26); ph = rng.random(4)*6; G = np.zeros((len(th), len(z), 3))
    for j, t in enumerate(z):
        ww = w*(.16+.84*sstep(0, .22, t))*(1+.12*t)/2; dd = d*(.45+.55*sstep(0, .2, t))/2; f = 1+(.05+.10*t)*np.sin(9*th+ph[0]+1.2*t)+(.04+.08*t)*np.sin(5*th+ph[1]-t)+.05*np.sin(14*th+ph[2])*t; G[:, j] = np.stack([c[0]+ww*np.sign(np.cos(th))*np.abs(np.cos(th))**.8*f+.02*np.sin(t*3+ph[3]), c[1]-dd+dd*np.sin(th)*f, np.full(len(th), c[2]-L*t)+.012*np.sin(3*th+ph[1])*t], -1)
    G[-1] = G[0]; b.grid(G, mat, np.stack(np.broadcast_arrays(th[:, None]*w/3, L*z[None]), -1))
    for s in (-1, 1):                                                                            # sleeves
        t = np.linspace(0, 1, 12); b.tube([(c[0]+s*(w*.36+.05*math.sin(k*2.2)), c[1]-d*.62-.01*math.sin(k*5), c[2]-.13-L*.68*k) for k in t], np.interp(t, [0, .2, 1], [.045, .06, .047]), mat, 14)
def chair(b, M, X, mat='eiche', seat='sitz', h=.45):
    """simple Scandinavian wooden chair, front = -Y, origin on the floor under the seat centre"""
    m = M[mat]
    for s in (-1, 1): b.tube([(s*.185, -.185, 0), (s*.175, -.17, h-.02)], [.013, .0175], m, 10); b.tube([(s*.185, .215, 0), (s*.175, .19, h*.6), (s*.178, .195, h), (s*.180, .235, h+.22), (s*.176, .268, h+.40)], [.013, .018, .0185, .016, .012], m, 10); b.box((s*.178, .01, h-.055), (.018, .36, .035), m, bevel=.005)
    b.box((0, -.17, h-.05), (.34, .018, .04), m, bevel=.005); b.box((0, .19, h-.05), (.34, .018, .04), m, bevel=.005)
    U, V = np.meshgrid(np.linspace(-1, 1, 25), np.linspace(-1, 1, 25), indexing='ij'); k = 1-.10*np.abs(U)**4*np.abs(V)**4; sx = .215*(1+.05*-V); top = h-.012*np.exp(-((U*.9)**2+(V-.15)**2)*1.6)-.004*np.maximum(-V, 0)**4*2; T = np.stack([sx*U*k, .21*V*k+.0, top+.0], -1); b.grid(T, M[seat], T[..., :2]); B = T.copy(); B[..., 2] = h-.030; b.grid(B, m, B[..., :2], flip=True)
    e = np.concatenate([T[:, 0], T[-1, 1:], T[::-1, -1][1:], T[0, ::-1][1:]]); eb = e.copy(); eb[:, 2] = h-.030; b.grid(np.stack([e, eb], 1), M[seat], flip=True)
    for zz, hh in ((h+.355, .085), (h+.225, .05)): x = np.linspace(-1, 1, 15); yb = .235+(zz-h-.22)*.18; b.grid(np.array([[(.178*a, yb+.035*(1-a*a)+dy, zz+dz) for dy, dz in ((-.008, -hh/2), (-.010, 0), (-.008, hh/2), (.006, hh/2), (.008, 0), (.006, -hh/2), (-.008, -hh/2))] for a in x]), m, np.array([[(a*.18, dz) for dz in np.linspace(0, .2, 7)] for a in x]), flip=False)
def sofa(b, M, w=2.25, mat='sofa', legs='eiche', seat=.45, d=.92, seats=2, seed=0):
    """fabric sofa, front = -Y, origin on the floor under the middle of the SEAT mark line (y=0 = where people sit)"""
    m = M[mat]; aw = .17; yb = .50; yf = yb-d; z0 = .13; iw = w-2*aw
    soft(b, (0, (yf+yb)/2, z0+.075), (w-.02, d-.03, .16), m, .03, n=10)                                                          # base
    for s in (-1, 1): soft(b, (s*(w/2-aw/2), (yf+yb)/2, z0+.235), (aw, d, .47), m, .055, (.008, .004, .010), 18, wob=.0015, seed=seed+s)
    soft(b, (0, yb-.10, z0+.34), (iw+.04, .20, .66), m, .07, (0, .01, .008), 18, wob=.002, seed=seed+5); cw = iw/seats
    for i in range(seats):
        x = -iw/2+cw*(i+.5); dent = lambda Q, k=i: Q-np.stack([0*Q[..., 0], 0*Q[..., 0], .022*np.exp(-((Q[..., 0]/.21)**2+((Q[..., 1]-.02)/.2)**2))*(Q[..., 2] > 0)], -1)
        soft(b, (x, yf+.34, seat-.075), (cw-.006, .70, .175), m, .052, (.0, .012, .018), 28, wob=.0022, seed=seed+10+i, sag=dent); soft(b, (x+.01*(i-.5), yb-.265, seat+.185), (cw-.016, .185, .43), m, .075, (.0, .035, .015), 26, rx(-.17), .003, seed+20+i)
        for z in (seat+.008, seat-.150): t = np.linspace(0, 2*np.pi, 60); sg = lambda v, p: np.sign(v)*np.abs(v)**p; b.tube(np.stack([x+(cw/2-.018)*sg(np.cos(t), .22), yf+.34+(.338)*sg(np.sin(t), .22), np.full(60, z-.006)], -1), .0032, m, 6, caps=False)
    for x in (-w/2+.09, w/2-.09):
        for y in (yf+.08, yb-.08): b.lathe([(.001, 0), (.014, 0), (.023, z0+.01), (.001, z0+.01)], (x, y, 0), M[legs], 14)

# ------------------------------------------------------------------ outside, scene settings, actor light
def backdrop(col, X, img, k, w=11., h=8.25, dist=6., z=1.4, tint=(1, 1, 1), haze=0.):
    """glowing photo of the street behind a window (X = wall frame); lets sun and shadow rays through"""
    b = MB(3); b.quad([(-w/2, dist, z-h/2), (w/2, dist, z-h/2), (w/2, dist, z+h/2), (-w/2, dist, z+h/2)], picture('aussen', img, k, tint=tint, haze=haze), [(0, 0), (1, 0), (1, 1), (0, 1)]); o = b.obj('aussen', col, X); o.visible_shadow = False; o.visible_diffuse = False; return o
def sun(col, d, power, k=5200, angle=.8, name='sonne'):
    l = bpy.data.lights.new(name, 'SUN'); l.energy = power; l.color = wb(k); l.angle = math.radians(angle); o = bpy.data.objects.new(name, l); col.objects.link(o); o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); return o
def cycles_setup(world_col=(.02, .022, .026), k=1., bounces=6):
    sc = bpy.context.scene; w = bpy.data.worlds.new('w_innen'); sc.world = w; w.use_nodes = True; w.node_tree.nodes.clear(); n = NT(w.node_tree); bg = n('ShaderNodeBackground', None, Color=world_col, Strength=k); n.t.links.new(bg.outputs[0], n('ShaderNodeOutputWorld').inputs[0])
    sc.render.engine = 'CYCLES'; sc.render.compositor_device = 'CPU'; cy = sc.cycles; cy.max_bounces = bounces; cy.diffuse_bounces = 4; cy.glossy_bounces = 3; cy.transmission_bounces = 4; cy.transparent_max_bounces = 12; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 4; cy.sample_clamp_direct = 0; cy.use_light_tree = True; cy.blur_glossy = .5
def new_set():
    c = bpy.data.collections.get('SET') or bpy.data.collections.new('SET')
    if c.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(c)
    return c
def actor_light(target, heading, cam, sources, key=30., fill=9., rim=26., fill_k=5200, rim_k=3200, soft_=1.):
    """soft key from the side of the strongest motivated source (list of (position, kelvin, weight)), fill from the other side of the camera, rim from behind"""
    T = Vector(target); a = math.radians(heading); face = Vector((math.sin(a), -math.cos(a), 0)); c = Vector(cam)-T; c.z = 0; c = c.normalized() if c.length > .01 else face
    f = face*.6+c*.6; f = f.normalized() if f.length > .15 else c; col = bpy.data.collections.get('ACTOR_LIGHT') or bpy.data.collections.new('ACTOR_LIGHT')
    if col.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(col)
    def score(s): d = Vector(s[0])-T; L = max(d.length, .5); return s[2]/L*(1.15+(d/L).dot(f))
    src = max(sources, key=score); d = Vector(src[0])-T; s = 1 if f.x*d.y-f.y*d.x > 0 else -1; rot = lambda v, g: Vector((v.x*math.cos(g)-v.y*math.sin(g), v.x*math.sin(g)+v.y*math.cos(g), 0)); r = 1.75; kd = rot(f, s*math.radians(46)); fd = rot(c, -s*math.radians(38)); rd = rot(-c, s*math.radians(-32))
    return [world.area(col, T+kd*r+Vector((0, 0, .55)), T, .95*soft_, 1.2*soft_, key, src[1], 'a_key'), world.area(col, T+fd*2.4+Vector((0, 0, .5)), T, 2.2, 2., fill, fill_k, 'a_fill', False), world.area(col, T+rd*1.6+Vector((0, 0, 1.05)), T, .5, .7, rim, rim_k, 'a_rim', False)]

def join(objs, name):
    """merge objects into the first one (so that a wall and everything on it is hidden together)"""
    a = objs[0]
    for o in objs:
        if o.data.users > 1: o.data = o.data.copy()
    with bpy.context.temp_override(active_object=a, object=a, selected_objects=objs, selected_editable_objects=objs): bpy.ops.object.join()
    a.name = name; return a
