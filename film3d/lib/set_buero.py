"""set_buero.py - German company office, open plan with a glazed partition, third floor above an old-town street.

    import set_buero as S
    s = S.build('buero'|'abend'|'bank', screen=None)      # after common.reset(); -> dict(col, marks, cams, exposure, lights, variant)
    S.light_actor(target, heading, cam, variant)          # key / fill / rim / catch for one face
    S.hide_wild(cam, target)                              # hides wild walls (whole groups) between camera and actor, restores the rest
    S.use_cam(s, 'chef')                                  # makes a camera from s['cams']

Room: x -5..3.5 (window front at +X), y -8..9.5, ceiling 2.85.  Main desk at the origin, glass partition at y=2.75, second office behind it,
entrance / copier / lounge zone at y < -3.  'bank': advisor desk plus a 1.05 m service counter, cash machine, waiting seats.
Flags: obj['near']=1 desk, things on it and marked chairs, obj['marks']='chef,gast,steht,neben' = near only when somebody acts on one of these marks (else part of the plate); obj['wild']=1 + obj['gruppe'].
Assets: assets/buero (CC0 or drawn by make_tex.py / rendered by make_aussicht.py) and assets/world."""
import bpy, os, math, time as _time
import numpy as np
from mathutils import Matrix, Vector
import world as w
from world import MB, NT, P, new_mat, finish, uvn, posn, srgb, area, wb, text
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'buero'); T = lambda f: os.path.abspath(os.path.join(A, 'tex', f)); G = lambda f: os.path.abspath(os.path.join(A, 'gen', f+'.jpg')); GL = lambda f: os.path.abspath(os.path.join(A, 'glb', f))
X0, X1, Y0, Y1, H, YG = -5.0, 3.5, -8.0, 9.5, 2.85, 2.75
Rz = lambda a: np.array(Matrix.Rotation(a, 3, 'Z')); Rx = lambda a: np.array(Matrix.Rotation(a, 3, 'X')); Ry = lambda a: np.array(Matrix.Rotation(a, 3, 'Y'))

MARKS = dict(chef=(0, .78, .47, 0, 'sit'), gast=(-.34, -.98, .47, 180, 'sit'), steht=(-1.42, .42, 0, 14, 'stand'), neben=(-1.06, -1.16, 0, 122, 'stand'), platz2=(.75, 5.25, .47, 0, 'sit'), kollege=(1.98, 4.92, 0, 300, 'stand'), schlange=(-1.55, -2.55, 0, 152, 'stand'), beamer=(-1.95, 2.0, 0, 340, 'stand'))
CAMS = dict(totale=((-2.35, -4.15, 1.42), (.22, .9, 1.02), 27, 5.6), chef=((.42, -1.75, 1.30), (0, .74, 1.10), 50, 2.8), gast=((.48, 1.62, 1.34), (-.32, -.95, 1.10), 50, 2.8), steht=((-.72, -2.35, 1.52), (-1.40, .42, 1.36), 50, 2.8), platz2=((1.25, 2.55, 1.32), (.76, 5.2, 1.10), 50, 2.8),
    schlange=((-.95, .10, 1.55), (-1.54, -2.52, 1.40), 50, 2.8), beamer=((-2.15, -2.35, 1.45), (-2.72, 2.2, 1.38), 34, 4.0), zwei=((-2.55, -.35, 1.25), (.05, -.08, 1.02), 30, 4.0), schulter_chef=((-.02, 1.75, 1.42), (-.34, -.95, 1.12), 42, 2.8), schulter_gast=((-.80, -1.95, 1.38), (.0, .76, 1.12), 45, 2.8))

# ------------------------------------------------------------------ materials
def materials(variant):
    M = {}; bank = variant == 'bank'; eve = variant == 'abend'
    def tex(name, file, base=None, rough=(.35, .55), scale=1.0, nor=None, ns=.5, metal=0, tint=1.0, var=.10, coat=0, sheen=0):
        """image material with metre UVs, large tonal drift and roughness wear so that nothing looks tiled"""
        m, n = new_mat('b_'+name); uv = n.scale(uvn(n), scale); ps = posn(n); c = n.img(T(file), uv)
        if base: c = n.mix(1, n.rgb(srgb(base)), n.mix(tint, (1, 1, 1), n.ramp(n.grey(c), .0, 1.0, .35, 1.55)), 'MULTIPLY')
        r = n('ShaderNodeObjectInfo').outputs['Random']; big = n.noise(n.add(ps, n.scale(n('ShaderNodeCombineXYZ', None, _0=r), 9)), 1.7, 4); c = n.mix(1, c, n.ramp(big, .3, .7, 1-var, 1+var), 'MULTIPLY')
        k = dict(Base_Color=c, Roughness=n.ramp(n.noise(ps, 9, 5), .3, .7, *rough), Metallic=metal, Coat_Weight=coat, Coat_Roughness=.15, Sheen_Weight=sheen)
        if nor: k['Normal'] = n.nmap(T(nor), uv, ns)
        finish(n, P(n, **k)); M[name] = m; return m
    def plain(name, h, rough=.45, metal=0, grain=0, dust=.12, trans=0, spec=.5):
        m, n = new_mat('b_'+name); ps = posn(n); c = srgb(h); t = n.noise(ps, 14, 5); up = n('ShaderNodeSeparateXYZ', None, _0=n('ShaderNodeNewGeometry').outputs['Normal']).outputs[2]
        col = n.mix(n.m('MULTIPLY', n.ramp(up, .7, 1), n.ramp(n.noise(ps, 6, 4), .35, .75, 0, dust)), n.mix(n.ramp(t, .3, .8), c, [x*.86 for x in c[:3]]), srgb('#b9b2a6')); col = col if not metal else c; k = dict(Base_Color=col, Metallic=metal, Roughness=n.ramp(n.noise(ps, 22, 4), .3, .7, max(.04, rough-.07), min(1, rough+.09)) if not metal else rough, Specular_IOR_Level=spec)
        if grain: k['Normal'] = n.bump(n.noise(ps, 1400, 2), .0004, grain)
        if trans: k['Transmission_Weight'] = trans
        finish(n, P(n, **k)); M[name] = m; return m
    def printed(name, path, rough=.55, emit=0, coat=0, uvs=1, cam=1):
        m, n = new_mat('b_'+name); c = n.img(path, uvn(n), ext='EXTEND')
        k = dict(Base_Color=c if not emit else (.012, .012, .013, 1), Roughness=rough, Coat_Weight=coat, Coat_Roughness=.08)
        if emit: k.update(Emission_Color=c, Emission_Strength=emit)
        finish(n, P(n, **k)); M[name] = m; return m
    def wallpaint(name, h, acc=None):
        m, n = new_mat('b_'+name); ps = posn(n); z = n('ShaderNodeSeparateXYZ', None, _0=ps).outputs[2]; c = srgb(h); big = n.noise(ps, .9, 5, .6); c = n.mix(n.ramp(big, .3, .75), c, [x*.93 for x in c[:3]])
        sc = n.m('MULTIPLY', n.ramp(z, .55, .05), n.ramp(n.noise(n.scale(ps, (1, 1, 3.5)), 5, 6, .65), .5, .72, 0, .30)); c = n.mix(sc, c, srgb('#8c857a')); c = n.mix(n.ramp(n.noise(n.scale(ps, (3, 3, .8)), 2.2, 6, .7), .62, .8, 0, .10), c, srgb('#9b9286'))
        finish(n, P(n, Base_Color=c, Roughness=.78, Normal=n.bump(n.noise(ps, 260, 3, .6), .0009, .55, n.bump(n.noise(ps, 3.5, 3), .01, .15)))); M[name] = m
    wallpaint('wand', '#e6e2da'); wallpaint('akzent', '#205450' if bank else '#53666f'); wallpaint('wand2', '#d8d2c6')
    # carpet tiles 50 x 50 cm, quarter-turned at random, each with its own tone (bank: large stone tiles)
    m, n = new_mat('b_boden'); ps = posn(n); s = .60 if bank else .50; cell = n('ShaderNodeVectorMath', dict(operation='FLOOR'), _0=n.scale(ps, (1/s, 1/s, 0))); fr = n('ShaderNodeVectorMath', dict(operation='FRACTION'), _0=n.scale(ps, (1/s, 1/s, 0))).outputs[0]
    wn = n('ShaderNodeTexWhiteNoise', dict(noise_dimensions='3D'), Vector=cell); r1 = wn.outputs[0]; rc = wn.outputs[1]; ang = n.m('MULTIPLY', n.m('FLOOR', n.m('MULTIPLY', r1, 4)), math.pi/2)
    vr = n('ShaderNodeVectorRotate', dict(rotation_type='Z_AXIS'), Vector=ps, Angle=ang); uv = n.add(vr.outputs[0], n.scale(rc, 3)); sp = n('ShaderNodeSeparateXYZ', None, _0=fr); e = lambda o: n.m('MINIMUM', o, n.m('SUBTRACT', 1, o)); edge = n.m('MINIMUM', e(sp.outputs[0]), e(sp.outputs[1]))
    traffic = n.ramp(n.noise(ps, .7, 5, .6), .35, .7)
    if bank:
        t = n.img(T('terrazzo_col.jpg'), n.scale(uv, .9)); c = n.mix(1, srgb('#8e877b'), n.ramp(n.grey(t), .08, .32, .72, 1.25), 'MULTIPLY'); c = n.mix(1, c, n.ramp(r1, 0, 1, .92, 1.06), 'MULTIPLY'); j = n.ramp(edge, .002, .0045); c = n.mix(j, srgb('#77736b'), c)
        finish(n, P(n, Base_Color=c, Roughness=n.m('ADD', n.ramp(n.noise(ps, 7, 6, .7), .3, .75, .16, .34), n.m('MULTIPLY', n.m('SUBTRACT', 1, j), .3)), Normal=n.bump(j, .001, .5, n.bump(n.noise(ps, 2.2, 2), .004, .12))))
    else:
        t = n.img(T('Carpet011_1K-JPG_Color.jpg'), n.scale(uv, 1.6)); c = n.mix(1, srgb('#4f4c49'), n.ramp(n.grey(t), .15, .70, .25, 1.85), 'MULTIPLY'); stripe = n.noise(n.scale(vr.outputs[0], (1, 60, 1)), 1.0, 2); c = n.mix(1, c, n.ramp(stripe, .35, .65, .93, 1.05), 'MULTIPLY'); c = n.mix(1, c, n.ramp(r1, 0, 1, .86, 1.10), 'MULTIPLY')
        c = n.mix(1, c, n.mix(traffic, (1.05, 1.05, 1.06), (.86, .85, .83)), 'MULTIPLY'); spot = n.ramp(n.noise(ps, 3.1, 3), .74, .80, 0, .35); c = n.mix(spot, c, srgb('#35322e')); j = n.ramp(edge, .0, .006); c = n.mix(1, c, n.mix(j, (.55, .55, .55), (1, 1, 1)), 'MULTIPLY')
        finish(n, P(n, Base_Color=c, Roughness=.95, Sheen_Weight=.12, Specular_IOR_Level=.2, Normal=n.nmap(T('Carpet011_1K-JPG_NormalGL.jpg'), n.scale(uv, 1.6), 1.0)))
    M['boden'] = m
    m, n = new_mat('b_decke'); ps = posn(n); uv = n.scale(ps, 1/3.75); q = 1/.625; cell = n('ShaderNodeVectorMath', dict(operation='FLOOR'), _0=n.scale(ps, (q, q, 0))); r = n('ShaderNodeTexWhiteNoise', dict(noise_dimensions='3D'), Vector=cell).outputs[0]
    c = n.mix(1, n.img(T('OfficeCeiling001_1K-JPG_Color.jpg'), uv), n.ramp(r, 0, 1, .80, .90), 'MULTIPLY'); c = n.mix(n.ramp(n.noise(ps, .55, 3), .70, .74, 0, .22), c, srgb('#b69a6c')); vo = n.ramp(n.noise(ps, 210, 2), .60, .70); c = n.mix(n.m('MULTIPLY', vo, .35), c, (.25, .25, .25)); finish(n, P(n, Base_Color=c, Roughness=.9, Normal=n.nmap(T('OfficeCeiling001_1K-JPG_NormalGL.jpg'), uv, 1.0))); M['decke'] = m
    # wood, laminate, metal, plastic, cloth
    tex('eiche', 'grey-oak_col.jpg', '#b78f63', (.34, .52), 1.0, 'grey-oak_nor.jpg', .5); tex('nuss', 'walnut_col.jpg', '#6e4a31', (.28, .46), .8, 'walnut_nor.jpg', .5, coat=.15); tex('leder', 'leather_col.jpg', '#1b1a1a', (.36, .55), 2.2, 'leather_nor.jpg', .8); tex('leder_br', 'leather_col.jpg', '#6a4128', (.36, .55), 2.2, 'leather_nor.jpg', .8)
    for k, h in dict(stoff='#2c3138', stoff_gr='#6d7274', stoff_ak='#2a5a55' if bank else '#7d4a36', stoff_bl='#34414f', lamelle='#d9d4c8').items(): tex(k, 'Fabric019_1K-JPG_Color.jpg', h, (.8, .95), 5.0, 'Fabric019_1K-JPG_NormalGL.jpg', .7, sheen=.15, tint=.8)
    plain('weiss', '#dcdad5', .42); plain('hell', '#c3c1bc', .45, grain=.3); plain('grau', '#7d8084', .45, grain=.4); plain('dunkel', '#2a2c2f', .5, grain=.6); plain('schwarz', '#131415', .42, grain=.5); plain('gummi', '#191919', .75); plain('metall_w', '#cfcecb', .38, grain=.25); plain('metall_d', '#26282a', .42, grain=.35); plain('alu', '#b5b7b8', .30, .95, dust=0); plain('chrom', '#d4d5d6', .10, 1.0, dust=0); plain('karton', '#a98a62', .85); plain('karton_g', '#8b8f8c', .8)
    plain('papier', '#e9e6de', .8, dust=0); plain('keramik', '#e2ddd3', .16, dust=0); plain('keramik_b', '#28435c', .16, dust=0); plain('keramik_g', '#a34a3c' if not bank else '#205450', .16, dust=0); plain('kaffee', '#1d0f07', .06, dust=0); plain('rot', '#a2181b', .28); plain('gelb', '#e3c53c', .7, dust=0); plain('gruen', '#4b7d3f', .6); plain('blau', '#22457c', .45); plain('orange', '#c9672a', .5); plain('messing', '#a88445', .3, 1.0); plain('teal', '#205450', .4); plain('erde', '#2a1d14', .95)
    for i in range(4): printed(f'schirm{i}', G(f'schirm_{i}'), .22, 1.1 if eve else 1.5)
    printed('folie', None or M.get('_s') or G('folie'), .3, 1.0); printed('panel', G('kopierer'), .2, 1.2); printed('automat', G('automat'), .2, 1.6)
    for k in ('papiere', 'ordner', 'whiteboard', 'kalender', 'bild_0', 'bild_1', 'bild_2', 'plakat_0', 'plakat_1', 'loescher', 'diskretion', 'flyer'): printed(k, G(k), .5 if k != 'whiteboard' else .14)
    printed('notausgang', G('notausgang'), .4, .9)
    # panes: thin, only reflect (no refraction, no noise), slightly green edge
    def glass(name, tint, f0=.05, streak=0):
        m, n = new_mat('b_'+name); fr = n('ShaderNodeLayerWeight', None, Blend=.18).outputs['Fresnel']; ps = posn(n); f = n.m('MULTIPLY', n.m('ADD', fr, f0*.4), 1.0, clamp=True); lp = n('ShaderNodeLightPath'); f = n.m('MULTIPLY', f, n.m('SUBTRACT', 1, lp.outputs['Is Shadow Ray'])); gl = n('ShaderNodeBsdfGlossy', None, Color=(.95, .97, .97), Roughness=.015); x = n('ShaderNodeMixShader', None, _0=f, _1=n('ShaderNodeBsdfTransparent', None, Color=tint), _2=gl)
        if streak: x = n('ShaderNodeMixShader', None, _0=n.ramp(n.noise(ps, 1.6, 6, .7), .5, .85, 0, streak), _1=x, _2=n('ShaderNodeBsdfDiffuse', None, Color=(.7, .72, .72)))
        finish(n, x); M[name] = m
    glass('glas', (.955, .975, .965), .05, .05); glass('fglas', (.95, .97, .965), .05, .03); glass('trinkglas', (.93, .96, .95), .2)
    m, n = new_mat('b_milch'); finish(n, n('ShaderNodeMixShader', None, _0=.42, _1=n('ShaderNodeBsdfTransparent'), _2=n('ShaderNodeMixShader', None, _0=.5, _1=n('ShaderNodeBsdfDiffuse', None, Color=(.85, .88, .88)), _2=n('ShaderNodeBsdfTranslucent', None, Color=(.85, .88, .88))))); M['milch'] = m
    m, n = new_mat('b_schirmstoff'); m.cycles.emission_sampling = 'NONE'; finish(n, P(n, Base_Color=srgb('#d8cdb8'), Roughness=.9, Emission_Color=tuple(wb(2700, 4300))+(1,), Emission_Strength=1.6 if eve else 0)); M['schirmstoff'] = m
    for nm, k, e in (('led', 4200 if not eve else 3500, 5.0 if not eve else 4.2), ('led_aus', 4200, .0), ('warm', 2800, 9.0)):
        m, n = new_mat('b_'+nm); m.cycles.emission_sampling = 'NONE'; finish(n, P(n, Base_Color=(.8, .8, .78, 1), Roughness=.5, Emission_Color=tuple(wb(k, 4700))+(1,), Emission_Strength=e)); M[nm] = m
    return M

# ------------------------------------------------------------------ kit of parts (every part: front = local -Y, origin on its footprint)
def blob(b, c, s, mat, e=.32, R=None, fn=None, n=22, m=36):
    """rounded cushion (superellipsoid), fn deforms the local points"""
    a = np.linspace(-np.pi/2, np.pi/2, n); t = np.linspace(0, 2*np.pi, m+1); pw = lambda v, q: np.sign(v)*np.abs(v)**q; AA, TT = np.meshgrid(a, t, indexing='ij'); r = np.abs(np.cos(AA))**(e*1.5); Q = np.stack([r*pw(np.cos(TT), e), r*pw(np.sin(TT), e), pw(np.sin(AA), e*1.5)], -1)*np.asarray(s, float)/2
    ax = np.argsort(s)[::-1][:2]; uv = Q[..., sorted(ax)].copy()+b.rng.random(2)*3; uv[..., 1] += Q[..., np.argsort(s)[0]]
    if fn: Q = fn(Q)
    if R is not None: Q = Q @ np.asarray(R).T
    b.grid(Q+np.asarray(c, float), mat, uv, flip=True)
def iq(b, p, mat, u=(0, 1), v=(0, 1)): b.quad(p, mat, [(u[0], v[0]), (u[1], v[0]), (u[1], v[1]), (u[0], v[1])])
def card(b, x0, x1, z0, z1, y, mat, u=(0, 1), v=(0, 1)): iq(b, [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], mat, u, v)      # upright, faces -Y
def sheet(b, M, c, a, k, s=1.0, curl=.004):
    """A4 page k of the atlas lying flat, top edge pointing to local +Y"""
    g = np.linspace(-.5, .5, 7); U, V = np.meshgrid(g, g, indexing='ij'); r = b.rng.random(3); z = curl*(np.abs(U*2)**3*r[0]+np.abs(V*2)**3*r[1]+.4*np.sin(V*3+r[2]*6)**2); Q = np.stack([U*.21*s, V*.297*s, z], -1) @ Rz(a).T+np.asarray(c, float); uv = np.stack([(U+.5+k % 4)/4, (V+.5+(1-k//4))/2], -1); b.grid(Q, M['papiere'], uv)
def bent(pts, r, k=7):
    """polyline with rounded corners"""
    P_ = [np.array(p, float) for p in pts]; out = [P_[0]]
    for a, c, d in zip(P_, P_[1:], P_[2:]):
        u, v = a-c, d-c; q = min(r, np.linalg.norm(u)*.49, np.linalg.norm(v)*.49); u, v = c+u/np.linalg.norm(u)*q, c+v/np.linalg.norm(v)*q; out += [(1-t)**2*u+2*t*(1-t)*c+t*t*v for t in np.linspace(0, 1, k)]
    return np.array(out+[P_[-1]])
class Parts:
    def __init__(self, M): self.M = M
    def desk(self, b, wd=1.8, d=.8, top='eiche', leg='metall_d', panel=True):
        M = self.M; b.box((0, 0, .7175), (wd, d, .025), M[top], bevel=.0025)
        for s in (-1, 1):
            x = s*(wd/2-.10); b.box((x, 0, .020), (.06, d-.06, .03), M[leg], bevel=.006); b.box((x, .04, .36), (.05, .08, .66), M[leg], bevel=.006); b.box((x, 0, .69), (.05, d-.14, .03), M[leg], bevel=.004)
            for q in (-1, 1): b.lathe([(.001, 0), (.018, 0), (.018, .006)], (x, q*(d/2-.06), 0), M['gummi'], 12)
        b.box((0, .06, .675), (wd-.24, .04, .045), M[leg], bevel=.004)
        if panel: b.box((0, -d/2+.09, .47), (wd-.30, .018, .40), M[leg if leg != 'metall_d' else 'grau'], bevel=.002)
        b.box((.1, .06, .60), (wd-.7, .12, .006), M['metall_d'], bevel=.001); b.box((.1, .12, .625), (wd-.7, .006, .05), M['metall_d'], bevel=.001); b.lathe([(.033, .7305), (.036, .7325), (.038, .7305)], (wd*.28, d/2-.10-.62*0, 0), M['dunkel'], 20); b.lathe([(.001, .7308), (.033, .7308)], (wd*.28, d/2-.10, 0), M['schwarz'], 20)
    def drawers(self, b, mat='weiss'):
        M = self.M; b.box((0, 0, .315), (.42, .58, .52), M[mat], bevel=.004)
        for k, (z, h) in enumerate(((.525, .09), (.40, .145), (.215, .215))): b.box((0, -.297, z), (.405, .018, h-.006), M[mat], bevel=.002); b.box((0, -.309, z+h/2-.022), (.13, .008, .010), M['alu'], bevel=.002)
        for x in (-.16, .16):
            for y in (-.22, .22): b.tube([(x-.012, y, .026), (x+.012, y, .026)], .026, M['gummi'], 12)
    def chair(self, b, cloth='stoff', arms=True, high=False):
        """swivel chair, sitter faces -Y, seat top .47 under a sitter, pelvis at the origin"""
        M = self.M; y = -.045
        for k in range(5):
            a = k*2*np.pi/5+.3; d = np.array([math.cos(a), math.sin(a), 0]); b.tube([np.array([0, y, .115]), np.array([0, y, .11])+d*.12, np.array([0, y, .078])+d*.315], [.030, .024, .017], M['dunkel'], 8); p = np.array([0, y, .030])+d*.315; e = np.array([-d[1], d[0], 0]); 
            for s in (-1, 1): b.tube([p+e*s*.010, p+e*s*.027], .029, M['schwarz'], 14)
            b.box(p+[0, 0, .026], (.05, .05, .022), M['dunkel'], Rz(a), .008)
        b.lathe([(.001, .09), (.040, .09), (.040, .14), (.028, .15), (.028, .28), (.017, .285), (.017, .40)], (0, y, 0), M['schwarz'], 20); b.box((0, y, .405), (.22, .26, .035), M['dunkel'], bevel=.012); b.tube([(.08, y+.05, .40), (.24, y+.06, .395), (.27, y+.06, .39)], [.006, .006, .010], M['schwarz'], 8)
        blob(b, (0, y, .447), (.50, .49, .085), M[cloth], .30, fn=lambda Q: Q+np.stack([Q[..., 0]*0, Q[..., 0]*0, -.35*np.clip(-Q[..., 1]-.13, 0, 1)**1.5+.12*Q[..., 0]**2-.012*np.exp(-((Q[..., 0]/.15)**2+((Q[..., 1]-.05)/.15)**2))*(Q[..., 2] > 0)], -1)); b.box((0, y, .418), (.44, .43, .018), M['schwarz'], bevel=.008)
        h = .66 if high else .54; zc = .60+h/2
        blob(b, (0, .225, zc), (.46, .065, h), M[cloth], .30, Rx(-.13), fn=lambda Q: Q+np.stack([Q[..., 0]*0, -.95*Q[..., 0]**2*1.0-.035*np.exp(-((Q[..., 2]+h*.28)/.12)**2)+(.007*sum(np.exp(-((Q[..., 2]-q*h)/.006)**2) for q in (-.12, .10, .30))*(Q[..., 1] < 0) if high else 0), Q[..., 0]*0], -1), n=90 if high else 22)
        b.tube([(0, y+.12, .395), (0, .235, .405), (0, .285, .48), (0, .285, .72), (0, .305, .86)], [.024, .024, .022, .020, .016], M['schwarz'], 10); b.box((0, .272, .74), (.16, .03, .20), M['schwarz'], Rx(-.13), .012)
        if arms:
            for s in (-1, 1): b.tube(bent([(s*.12, y+.03, .402), (s*.315, y+.03, .41), (s*.315, y+.03, .655)], .05), .014, M['schwarz'], 8); blob(b, (s*.315, y+.0, .672), (.085, .25, .032), M['schwarz'], .45, n=10, m=20)
    def freischwinger(self, b, cloth='leder'):
        """cantilever visitor chair"""
        M = self.M
        for s in (-1, 1): b.tube(bent([(0, .245, .0125), (s*.262, .245, .0125), (s*.262, -.27, .0125), (s*.262, -.235, .435), (s*.255, .225, .425), (s*.250, .315, .90), (0, .325, .905)], .055), .0125, M['chrom'], 12)
        blob(b, (0, -.02, .447), (.485, .47, .062), M[cloth], .26, fn=lambda Q: Q+np.stack([Q[..., 0]*0, Q[..., 0]*0, -.5*np.clip(-Q[..., 1]-.15, 0, 1)**1.6-.008*np.exp(-((Q[..., 0]/.16)**2+(Q[..., 1]/.16)**2))*(Q[..., 2] > 0)], -1)); blob(b, (0, .262, .725), (.485, .046, .40), M[cloth], .26, Rx(-.17), fn=lambda Q: Q+np.stack([Q[..., 0]*0, -.35*Q[..., 0]**2, Q[..., 0]*0], -1))
        for s in (-1, 1): b.tube(bent([(s*.262, -.18, .44), (s*.285, -.17, .64), (s*.275, .19, .655)], .05), .010, M['chrom'], 8); blob(b, (s*.283, -.0, .663), (.046, .28, .022), M['schwarz'], .45, n=10, m=18)
    def monitor(self, b, scr='schirm0', wd=.555, arm=False):
        """24 inch, screen faces -Y, stands on z=0"""
        M = self.M; h = wd*9/16; z = .155+h/2; b.box((0, .010, z), (wd+.014, .022, h+.020), M['schwarz'], bevel=.004); blob(b, (0, .032, z), (wd*.62, .040, h*.62), M['schwarz'], .3, n=10, m=20); card(b, -wd/2, wd/2, z-h/2+.002, z+h/2, -.0016, M[scr]); b.box((0, .060, .145), (.055, .022, .25), M['schwarz'], bevel=.006); b.box((0, .05, .009), (.25, .19, .014), M['schwarz'], bevel=.006); b.box((wd/2-.03, -.0018, z-h/2-.0045), (.008, .001, .002), M['led'], bevel=.0002)
    def keyboard(self, b, mat='schwarz'):
        M = self.M; b.box((0, 0, .010), (.44, .135, .014), M[mat], bevel=.005); r = b.rng
        for j, row in enumerate(((1.0,)*15, (1.4,)+(1,)*12+(1.6,), (1.7,)+(1,)*11+(2.3,), (1.2,)+(1,)*11+(2.8,), (1.4, 1.2, 1.2, 5.6, 1.2, 1.2, 1.2, 2))):
            x = -.212; k = .285/sum(row)
            for q in row: b.box((x+q*k/2, .047-j*.0215, .0195), (q*k-.0028, .0182, .006), M[mat], bevel=.0016); x += q*k
            for q in range(3): b.box((.088+q*.0192, .047-j*.0215, .0195), (.0164, .0182, .006), M[mat], bevel=.0016) if j not in (3,) or q == 1 else None
            for q in range(4): b.box((.152+q*.0192, .047-j*.0215, .0195), (.0164, .0182, .006), M[mat], bevel=.0016)
    def mouse(self, b, mat='schwarz'):
        blob(b, (0, 0, .015), (.062, .108, .036), self.M[mat], .7, n=12, m=22, fn=lambda Q: Q*np.array([1, 1, 1])+np.stack([0*Q[..., 0], 0*Q[..., 0], np.where(Q[..., 2] < 0, -Q[..., 2]*.7, 0)], -1)); b.box((0, -.0-.025, .032), (.006, .018, .008), self.M['dunkel'], bevel=.002); b.box((0, -.0, .0015), (.235, .195, .002), self.M['gummi'], bevel=.0006)
    def phone(self, b):
        M = self.M; R = Rx(-.20*-1); b.box((0, 0, .030), (.20, .21, .030), M['dunkel'], Rx(.22), .008); b.box((-.068, 0, .057), (.052, .205, .030), M['schwarz'], Rx(.22), .013)
        for q in (-1, 1): blob(b, (-.068, q*.080, .049+q*.018), (.058, .056, .036), M['schwarz'], .5, Rx(.22), n=10, m=16)
        b.box((.035, .055, .062), (.105, .062, .006), M['hell'], Rx(.22), .002); b.box((.035, .055, .0652), (.092, .048, .001), M['grau'], Rx(.22), .0003)
        for i in range(4):
            for j in range(3): q = Rx(.22) @ np.array([.008+j*.024, -.004-i*.021, .0165]); b.box((q[0], q[1], q[2]+.030), (.018, .014, .005), M['hell'], Rx(.22), .002)
        a = np.linspace(0, 1, 160); b.tube([(-.10-.05*math.sin(math.pi*t)+.006*math.cos(t*150), -.085+.15*t, .012+.006*math.sin(t*150)+.0*t) for t in a], .0018, M['schwarz'], 5)
    def mug(self, b, mat='keramik', full=True):
        M = self.M; b.lathe([(.001, .002), (.034, .002), (.038, .006), (.0405, .03), (.041, .094), (.0395, .096), (.0375, .094), (.037, .03), (.033, .008), (.001, .008)], (0, 0, 0), M[mat], 28); a = np.linspace(-1.35, 1.35, 11); b.tube([(.038+.026*math.cos(t), 0, .050+.028*math.sin(t)) for t in a], [.0052]*11, M[mat], 8)
        if full: b.lathe([(.0378, .076), (.030, .0752), (.001, .0752)], (0, 0, 0), M['kaffee'], 24)
    def pens(self, b, seed=0):
        M = self.M; g = np.random.default_rng(seed); b.lathe([(.001, .002), (.040, .002), (.040, .10), (.038, .10), (.038, .006), (.001, .006)], (0, 0, 0), M['metall_d'], 24)
        for k, c in enumerate(('blau', 'rot', 'schwarz', 'gelb', 'alu', 'schwarz', 'gruen')): a = g.uniform(0, 6.28); d = np.array([math.cos(a), math.sin(a), 0]); L = g.uniform(.135, .175); p = -d*.022+[0, 0, .01]; e = d*.034; v = e-p+[0, 0, .10]; v /= np.linalg.norm(v); b.tube([p, p+v*L*.96, p+v*L], [.0042, .0042, .0028], M[c], 8)
    def papers(self, b, n=5, seed=0, k0=0, spread=.03):
        g = np.random.default_rng(seed); b.rng = g
        for k in range(n): sheet(b, self.M, (g.normal()*spread, g.normal()*spread, .0006+k*.0012), g.normal()*.10+(.0 if k < n-1 else .06), (k0+n-1-k) % 8)
    def stack(self, b, h=.045, seed=0, k0=6):
        """pile of loose sheets with a printed page on top"""
        g = np.random.default_rng(seed); z = 0; n = max(3, int(h/.006))
        for k in range(n): t = h/n; b.box((g.normal()*.004, g.normal()*.005, z+t/2), (.21, .297, t*.98), self.M['papier'], Rz(g.normal()*.02), .0006); z += t
        b.rng = g; sheet(b, self.M, (0, 0, z+.001), g.normal()*.03, k0)
    def ordner(self, b, x, y, z, i, R=None, d=.285, wd=.076, h=.318):
        """lever-arch file standing, spine to -Y, x = its centre"""
        M = self.M; R = np.eye(3) if R is None else R; o = np.array([x, y, z]); c = [M['schwarz'], M['rot'], M['blau'], M['gruen'], M['gelb'], M['dunkel']][[0, 0, 1, 2, 0, 0, 0, 3, 4, 0, 2, 2, 5, 0, 1, 0][i % 16]]; q = lambda *p: o+R @ np.array(p)
        for s in (-1, 1): b.box(q(s*(wd/2-.0015), d/2, h/2), (.003, d, h), c, R, .0008)
        b.box(q(0, .0015, h/2), (wd, .003, h), c, R, .0008); b.box(q(0, d*.52, h*.47), (wd-.012, d*.86, h*.90), M['papier'], R, .001); u = (i % 16)/16
        iq(b, [q(-wd/2, -.0006, 0), q(wd/2, -.0006, 0), q(wd/2, -.0006, h), q(-wd/2, -.0006, h)], M['ordner'], (u+.001, u+.0615))
    def ordner_row(self, b, x0, x1, y, z, seed, fill=.9, kinds=range(16)):
        g = np.random.default_rng(seed); x = x0+.004; kinds = list(kinds); last = 0
        while x < x1-.085:
            r = g.random()
            if r < 1-fill: 
                x += g.uniform(.05, .16)
                if x < x1-.18: a = g.uniform(.10, .20); self.ordner(b, x+.075, y+g.uniform(0, .01), z+.0085*a*10*.45, kinds[g.integers(len(kinds))], Ry(-a)); x += .115+.318*math.sin(a)*.98
                continue
            self.ordner(b, x+.039, y+g.uniform(0, .018), z, kinds[int(g.integers(len(kinds)))]); x += .0785+g.uniform(0, .002)
    def shelf(self, b, wd=1.0, n=5, seed=0, d=.36, body='weiss', fill=.92, doors=0, mix=True):
        """filing shelf, n rows of folders (35 cm pitch); doors = rows closed at the bottom"""
        M = self.M; g = np.random.default_rng(seed); t = .019; p = .352; hh = .06+n*p+t
        for s in (-1, 1): b.box((s*(wd/2-t/2), 0, hh/2), (t, d, hh), M[body], bevel=.0015)
        b.box((0, d/2-.004, hh/2), (wd-.02, .006, hh-.02), M[body], bevel=.001); b.box((0, .02, .03), (wd-2*t, d-.06, .06), M['dunkel'])
        for k in range(n+1): b.box((0, 0, .06+k*p+t/2-(t if k == n else 0)*0), (wd-2*t-.001, d-.012, t), M[body], bevel=.0015)
        for k in range(n):
            z = .06+k*p+t+.0005; a, c = -wd/2+t+.004, wd/2-t-.004
            if k < doors: continue
            r = g.random() if mix else 1
            if r < .16:      # archive boxes
                x = a+.01
                while x < c-.26: q = g.uniform(.09, .26); b.box((x+q/2, .02, z+.13), (q-.006, .28, .26), M[('karton', 'karton_g')[g.integers(2)]], bevel=.003); b.box((x+q/2, -.121, z+.15), (min(.07, q-.03), .002, .09), M['papier'], bevel=.0003); x += q
            elif r < .30:    # books, a plant, open space
                x = a+.01; 
                while x < a+(c-a)*.55: q = g.uniform(.014, .042); hb = g.uniform(.19, .29); b.box((x+q/2, -.03, z+hb/2), (q-.001, .19, hb), M[('blau', 'rot', 'papier', 'gruen', 'dunkel', 'orange', 'hell', 'teal')[g.integers(8)]], bevel=.002); x += q
                b.box((x+.05, -.03, z+.09), (.018, .19, .20), M['blau'], Ry(-.42), .002); self.vase(b, (c-.12, 0, z)) if g.random() < .5 else [b.box((c-.17, 0, z+.018+j*.034), (.23, .30, .032), M[('papier', 'karton', 'papier')[j]], Rz(g.normal()*.05), .002) for j in range(3)]
            else: self.ordner_row(b, a, c, -d/2+.028, z, seed*31+k, fill)
        if doors:
            for s in (-1, 1): b.box((s*(wd/4-.002), -d/2-.004, .06+doors*p/2+.01), (wd/2-.006, .018, doors*p-.01), M[body], bevel=.002); b.box((s*.05, -d/2-.018, .06+doors*p*.62), (.010, .014, .13), M['alu'], bevel=.003)
        return hh
    def vase(self, b, c): b.lathe([(.001, .001), (.035, .001), (.055, .05), (.058, .10), (.035, .16), (.024, .19), (.030, .205), (.027, .205), (.020, .19), (.001, .17)], c, self.M['keramik_b'], 24)
    def tray(self, b, seed=0):
        M = self.M; g = np.random.default_rng(seed)
        for k in range(3):
            z = .004+k*.068; b.box((0, 0, z), (.26, .335, .003), M['dunkel'], bevel=.001)
            for s in (-1, 1): b.box((s*.129, 0, z+.018), (.003, .335, .038), M['dunkel'], bevel=.001); [b.box((s*.120, q*.15, z+.036), (.010, .010, .068), M['dunkel'], bevel=.002) for q in (-1, 1)] if k < 2 else None
            b.box((0, .166, z+.018), (.26, .003, .038), M['dunkel'], bevel=.001); h = g.uniform(.008, .035); b.box((g.normal()*.004, -.01, z+.002+h/2), (.21, .297, h), M['papier'], Rz(g.normal()*.03), .001); b.rng = g; sheet(b, M, (g.normal()*.006, -.012, z+h+.004), g.normal()*.04, int(g.integers(8)))
    def lamp(self, b, on=False):
        M = self.M; b.lathe([(.001, .0), (.085, .0), (.088, .008), (.08, .018), (.02, .022), (.001, .022)], (0, 0, 0), M['metall_d'], 28); p = [(0, 0, .02), (0, .13, .33), (0, -.10, .56)]; b.tube(p[:2], .008, M['metall_d'], 10); b.tube(p[1:], .007, M['metall_d'], 10); b.lathe([(.001, -.013), (.013, -.013), (.013, .013), (.001, .013)], p[1], M['alu'], 14)
        R = Rx(.45); pr = np.array([(.012, .07), (.024, .06), (.034, .03), (.070, -.05), (.0685, -.05), (.032, .028), (.001, .045)]); th = np.linspace(0, 2*np.pi, 29); Q = np.stack([pr[:, :1]*np.cos(th), pr[:, :1]*np.sin(th), np.repeat(pr[:, 1:], 29, 1)], -1) @ R.T+np.array([0, -.12, .545]); b.grid(Q, M['metall_d'], flip=True); th = th[:-1]; q = np.stack([.045*np.cos(th), .045*np.sin(th), 0*th-.028], -1) @ R.T+np.array([0, -.12, .545]); b.raw(q[::-1], [list(range(28))], M['warm' if on else 'led_aus'], np.zeros((28, 2)))
    def bin(self, b): b.lathe([(.001, .003), (.105, .003), (.135, .30), (.132, .30), (.103, .010), (.001, .010)], (0, 0, 0), self.M['dunkel'], 28); g = np.random.default_rng(3); [blob(b, (g.normal()*.05, g.normal()*.05, .16+k*.035), (.09, .08, .07), self.M['papier'], .6, Rz(k), n=7, m=9) for k in range(4)]
    def radiator(self, b, L=1.6, h=.50):
        M = self.M; b.box((0, 0, .13+h/2), (L, .012, h), M['metall_w'], bevel=.004); b.box((0, .085, .13+h/2), (L, .012, h), M['metall_w'], bevel=.004); n = int(L/.05)
        for k in range(n): x = -L/2+(k+.5)*L/n; b.box((x, -.008, .13+h/2), (.026, .010, h-.05), M['metall_w'], bevel=.004)
        for k in range(int(L/.018)): b.box((-L/2+k*.018+.01, .042, .13+h-.004), (.004, .075, .004), M['metall_w'], bevel=.0008)
        b.tube([(L/2-.04, .04, 0), (L/2-.04, .04, .14)], .009, M['metall_w'], 10); b.tube([(L/2-.10, .04, 0), (L/2-.10, .04, .14)], .009, M['metall_w'], 10); b.tube([(L/2+.0, .04, .13+h-.05), (L/2+.10, .04, .13+h-.05)], .019, M['weiss'], 14)
    def copier(self, b):
        M = self.M; b.box((0, 0, .42), (.60, .64, .76), M['hell'], bevel=.012); b.box((0, .01, .04), (.56, .58, .06), M['dunkel'])
        for k in range(4): b.box((0, -.325, .16+k*.145), (.575, .02, .137), M['weiss'], bevel=.004); b.box((0, -.338, .205+k*.145), (.20, .012, .020), M['dunkel'], bevel=.004)
        b.box((0, .02, .83), (.58, .56, .06), M['dunkel'], bevel=.004); b.box((0, .06, .95), (.60, .54, .18), M['hell'], bevel=.012); b.box((-.02, .10, 1.085), (.56, .46, .10), M['weiss'], bevel=.02); b.box((-.06, .10, 1.155), (.34, .32, .012), M['hell'], Ry(.08), .003); b.rng = np.random.default_rng(4); sheet(b, M, (-.05, .10, 1.166), 1.6, 1); sheet(b, M, (.02, .0, .868), 1.5, 3)
        R = Rx(-.9); o = np.array([.17, -.27, 1.06]); b.box(o, (.27, .03, .19), M['schwarz'], R, .006); q = [o+R @ np.array(v) for v in ((-.115, -.0157, -.075), (.115, -.0157, -.075), (.115, -.0157, .075), (-.115, -.0157, .075))]; iq(b, q, M['panel'])
    def plant_tall(self, b, seed=0, h=1.7):
        """rubber plant / ficus: glossy leaves on several stems in a square planter"""
        pass

# ------------------------------------------------------------------ assembly
def planter(S, name, loc, rot, s, wild=None, tone='metall_w'):
    """leaves of the scanned plant in a plain office planter"""
    L = w.place(name, S.col, (loc[0], loc[1], loc[2]+(.0 if 'tall' in name else .12)), rot, s, only='leaves'); [S.tag(o, 0, wild) for o in L]; h = (.46 if 'tall' in name else .36)*s; r = .19*s; b = MB(9); b.lathe([(.001, 0), (r*.86, 0), (r*.88, .01), (r, h-.01), (r, h), (r-.018, h), (r-.02, h-.04), (.001, h-.04)], (0, 0, 0), S.M[tone], 40); b.lathe([(r-.02, h-.045), (r*.5, h-.03), (.001, h-.025)], (0, 0, 0), S.M['erde'], 20); S.add(b, 'topf', loc, wild=wild)
class Set:
    def __init__(self, variant): self.col = bpy.data.collections.new('SET'); bpy.context.scene.collection.children.link(self.col); self.M = materials(variant); self.P = Parts(self.M); self.me = {}; self.tmp = bpy.data.collections.new('b_tmp')
    def tag(self, o, near=0, wild=None, zone=None):
        if near: o['near'] = 1
        if near and zone: o['marks'] = dict(chef='chef,gast,steht,neben', platz2='platz2', theke='steht,beamer')[zone]   # near only in shots with somebody on one of these marks
        if wild: o['wild'] = 1; o['gruppe'] = wild
        return o
    def put(self, kind, loc, rot=0, near=0, wild=None, zone=None, **k):
        """instance of a kit part (mesh shared between equal parts)"""
        key = (kind, tuple(sorted(k.items())))
        if key not in self.me: b = MB(len(self.me)+1); getattr(self.P, kind)(b, **k); o = b.obj('b_'+kind, self.tmp); self.me[key] = o.data; bpy.data.objects.remove(o)
        o = bpy.data.objects.new('b_'+kind, self.me[key]); self.col.objects.link(o); o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z'); return self.tag(o, near, wild, zone)
    def add(self, b, name, loc=(0, 0, 0), rot=0, **k): return self.tag(b.obj('b_'+name, self.col, Matrix.Translation(loc) @ Matrix.Rotation(rot, 4, 'Z')), **k)
    def glb(self, name, loc, rot=0, s=1.0, own=True, wild=None, near=0, zone=None): return [self.tag(o, near, wild, zone) for o in w.place(GL(name) if own else name, self.col, loc, rot, s)]
def cable(b, M, pts, r=.003, mat='gummi', sag=0): P_ = bent(pts, .08, 6); b.tube(P_, r, M[mat], 6)

def build(variant='buero', screen=None):
    t0 = _time.time(); w._glb.clear(); bank, eve = variant == 'bank', variant == 'abend'; S = Set(variant); M, c, rg = S.M, S.col, np.random.default_rng(12); sc = bpy.context.scene
    if screen or bank:
        im = bpy.data.images.load(os.path.abspath(screen) if screen else G('folie_bank')); next(n for n in M['folie'].node_tree.nodes if n.type == 'TEX_IMAGE').image = im
    shell(S, variant); windows(S, variant, rg); ceiling(S, variant); partition(S, variant)
    main_desk(S, variant); back_office(S, variant); front_zone(S, variant); side_wall(S, variant)
    L = lights(S, variant); marks = dict(MARKS); cams = dict(CAMS)
    if bank: marks['steht'] = (-1.95, .40, 0, 4, 'stand'); cams['steht'] = ((-1.35, -2.4, 1.52), (-1.93, .40, 1.36), 50, 2.8)
    cy = sc.cycles; cy.max_bounces = 7; cy.diffuse_bounces = 4; cy.glossy_bounces = 4; cy.transmission_bounces = 4; cy.transparent_max_bounces = 16; cy.caustics_reflective = False; cy.caustics_refractive = False; cy.sample_clamp_indirect = 3; cy.use_light_tree = True; cy.blur_glossy = .5
    bpy.context.view_layer.update(); print(f'set_buero {variant}: {_time.time()-t0:.1f}s, {len(c.objects)} objects, {sum(len(o.data.polygons) for o in c.objects if o.type == "MESH")} faces'); return dict(col=c, marks=marks, cams=cams, exposure=.3 if bank else .85 if eve else .5, lights=L, variant=variant)

def shell(S, variant):
    M = S.M; b = MB(1); b.quad([(X0, Y0, 0), (X1, Y0, 0), (X1, Y1, 0), (X0, Y1, 0)], M['boden']); S.add(b, 'boden')
    def wall(name, p, q, mat, ops=(), th=.15):
        """wall from p to q (seen side = left of the walking direction), openings (u0,u1,v0,v1)"""
        p, q = np.array(p, float), np.array(q, float); L = np.linalg.norm(q-p); a = math.atan2(q[1]-p[1], q[0]-p[0]); b = MB(3); us = sorted({0, L}|{o[0] for o in ops}|{o[1] for o in ops}); vs = sorted({0, H}|{o[2] for o in ops}|{o[3] for o in ops})
        for u0, u1 in zip(us, us[1:]):
            for v0, v1 in zip(vs, vs[1:]):
                if not any(o[0] < (u0+u1)/2 < o[1] and o[2] < (v0+v1)/2 < o[3] for o in ops): b.bb(u0, u1, -th, 0, v0, v1, mat, bevel=.0001)
        for u0, u1 in zip(us, us[1:]):
            if not any(o[0] < (u0+u1)/2 < o[1] and o[2] < .05 for o in ops): b.bb(u0, u1, 0, .013, 0, .06, M['weiss' if variant == 'bank' else 'grau'], bevel=.002)
        return S.add(b, name, (*p, 0), a, wild=name)
    wall('wand_hinten', (X1, Y1), (X0, Y1), M['akzent'] if variant != 'bank' else M['wand2']); wall('wand_links', (X0, Y1), (X0, Y0), M['wand'], [(13.2, 14.16, 0, 2.08)]); wall('wand_vorn', (X0, Y0), (X1, Y0), M['wand'], [(1.3, 2.26, 0, 2.08), (2.26, 2.9, 0, 2.08)])
    # doors: corridor door (left wall), entrance with glazed side light (front wall)
    for gr, loc, rot, side in (('wand_links', (X0, Y1-13.2, 0), -math.pi/2, 0), ('wand_vorn', (X0+1.3, Y0, 0), 0, 1)):
        b = MB(5); 
        for x in (0, .96)+((1.6,) if side else ()): b.box((x, -.06, 1.04), (.07, .20, 2.08), M['metall_d'], bevel=.004)
        b.box((.48+.32*side, -.06, 2.10), (1.03+.64*side, .20, .07), M['metall_d'], bevel=.004); b.box((.48, -.05, 1.03), (.90, .042, 2.03), M['eiche'], bevel=.003); b.box((.855, -.024, 1.02), (.045, .012, .22), M['alu'], bevel=.004); b.tube(bent([(.855, -.02, 1.05), (.855, .035, 1.05), (.735, .035, 1.05)], .02), .0095, M['alu'], 10); b.lathe([(.001, -.0), (.0085, 0), (.0085, .012), (.001, .012)], (.855, .97, -.018), M['dunkel'], 12, 1)
        if side: b.quad([(1.0, -.05, .03), (1.56, -.05, .03), (1.56, -.05, 2.06), (1.0, -.05, 2.06)], M['glas'])
        S.add(b, 'tuer', loc, rot, wild=gr)
        b = MB(6); b.quad([(-.6, -1.6, -.0), (2.6, -1.6, 0), (2.6, -1.6, 2.6), (-.6, -1.6, 2.6)], M['wand2']); b.quad([(-.6, -1.6, 0), (2.6, -1.6, 0), (2.6, 0, 0), (-.6, 0, 0)], M['boden']); S.add(b, 'flur', loc, rot, wild=gr)

def windows(S, variant, rg):
    M = S.M; Z0, Z1 = .80, 2.58; bays = [(-7.7, -5.15), (-4.85, -2.3), (-2.0, .55), (.85, 2.62), (2.9, 5.35), (5.65, 9.2)]; b = MB(11)
    b.bb(X1, X1+.30, Y0, Y1, 0, Z0-.03, M['wand'], bevel=.0001); b.bb(X1, X1+.30, Y0, Y1, Z1+.02, H, M['wand'], bevel=.0001); ys = [Y0]+[y for q in bays for y in q]+[Y1]
    for y0, y1 in zip(ys[::2], ys[1::2]): b.bb(X1, X1+.30, y0, y1, Z0-.03, Z1+.02, M['wand'], bevel=.003)
    S.add(b, 'fensterwand', wild='fenster')
    for i, (y0, y1) in enumerate(bays):
        b = MB(20+i); L = y1-y0; n = max(2, round(L/1.05)); x = X1+.17; m = M['metall_w']; b.box((X1+.09, (y0+y1)/2, Z0-.018), (.30, L+.02, .028), M['weiss'], bevel=.006)
        for z in (Z0+.035, Z1-.03): b.box((x, (y0+y1)/2, z), (.075, L, .07), m, bevel=.004)
        for k in range(n+1): b.box((x, y0+.035+k*(L-.07)/n, (Z0+Z1)/2), (.071, .07, Z1-Z0-.004), m, bevel=.004)
        g = MB(40+i)
        for k in range(n):
            a, e = y0+.07+k*(L-.07)/n, y0+k*(L-.07)/n+(L-.07)/n; mid = Z1-.42 if i % 2 == 0 and False else None
            for z in (Z0+.095, Z1-.09): b.box((x-.022, (a+e)/2, z), (.051, e-a-.09, .055), m, bevel=.005)
            for y in (a+.022, e-.022): b.box((x-.022, y, (Z0+Z1)/2), (.055, .055, Z1-Z0-.13), m, bevel=.005)
            g.quad([(x, a, Z0+.07), (x, e, Z0+.07), (x, e, Z1-.06), (x, a, Z1-.06)], M['fglas']); yy = a+.022 if k % 2 else e-.022; b.box((x-.055, yy, Z0+.80), (.012, .030, .07), M['alu'], bevel=.003); b.tube(bent([(x-.055, yy, Z0+.80), (x-.095, yy, Z0+.80), (x-.095, yy, Z0+.69)], .015), .0085, M['alu'], 8)
        S.add(b, f'fenster{i}', wild='fenster'); S.add(g, f'scheibe{i}', wild='fenster')
        # vertical blinds, pushed together at the sides, some strips hanging loose
        b = MB(60+i); b.box((X1-.045, (y0+y1)/2, Z1+.075), (.05, L+.10, .035), M['alu'], bevel=.003); w_ = .118; pos = []
        for s, cnt in ((y0+.02, rg.integers(4, 8)), (y1-.02, rg.integers(5, 10))): pos += [(s+(1 if s < (y0+y1)/2 else -1)*(q*.030+rg.uniform(0, .008)), rg.uniform(1.2, 1.5)) for q in range(cnt)]
        if i in (1, 4): pos += [(y0+.42+q*.105, .95+rg.normal()*.06) for q in range(5)]
        for y, a in pos:
            zz = np.linspace(Z0-.12, Z1+.055, 9); d = np.array([math.sin(a), math.cos(a)])*w_/2; tw = rg.normal()*.05; Q = np.array([[(X1-.045+d[0]*u*(1+tw*(z-Z1)), y+d[1]*u+.006*math.sin(z*2+y*9)*(Z1-z), z) for u in (-1, 0, 1)] for z in zz]); Q[:, 1, 0] += .006; b.grid(Q, M['lamelle'], np.array([[(u*w_/2, z) for u in (-1, 0, 1)] for z in zz]))
        b.tube([(X1-.075, y1-.05, Z1+.05), (X1-.075, y1-.05, 1.25)], .0022, M['weiss'], 5); S.add(b, f'lamellen{i}', wild='fenster')
        S.put('radiator', (X1-.085, (y0+y1)/2+.1, 0), -math.pi/2, L=round(min(L-.5, 1.8), 1), wild='fenster')
    for y, nm, s, r in ((-6.9, 'plant.table', 1.1, 0), (-3.1, 'plant.table', 1.35, 2.1), (-3.42, 'plant.table', 1.0, .7), (2.35, 'plant.table', 1.25, 1.2), (6.2, 'plant.table', 1.4, 3.0), (6.6, 'plant.table', 1.1, 5.0), (3.4, 'plant.table', 1.2, 4.0)): S.glb(nm, (X1+.04, y, Z0-.004), r, s, False, wild='fenster')
    b = MB(80); S.P.stack(b, .06, 4); S.add(b, 'fb_stapel', (X1+.03, 1.35, Z0-.004), 1.5, wild='fenster'); b = MB(81); [S.P.ordner(b, -.02+k*.08, 0, 0, i, d=.22) for k, i in enumerate((0, 2, 9))]; S.add(b, 'fb_ordner', (X1-.02, 5.0, Z0-.004), -math.pi/2, wild='fenster')

def ceiling(S, variant):
    M = S.M; b = MB(100); b.quad([(X0, Y1, H), (X1, Y1, H), (X1, Y0, H), (X0, Y0, H)], M['decke']); S.add(b, 'decke', wild='decke'); q = .625; S.panels = []; eve = variant == 'abend'; b = MB(101)
    for i, x in enumerate((-3.4375, -.9375, 1.5625)):
        for j, y in enumerate(np.arange(-7.1875, 9.3, 2.5)):
            on = (not eve) or ((i, j) in ((0, 1), (0, 5), (2, 5), (0, 6), (2, 6), (1, 3), (0, 3))); b.box((x, y, H-.004), (.615, .615, .012), M['metall_w'], bevel=.003); b.box((x, y, H-.0085), (.575, .575, .006), M['led' if on else 'led_aus'], bevel=.001)
            if on: S.panels.append((x, y))
    for x, y in ((-2.1875, -3.4375), (.3125, 1.5625), (-2.1875, 6.5625)):
        for k in range(7): r = .27-k*.036; b.box((x, y-r, H-.006), (2*r, .012, .012), M['metall_w'], bevel=.002); b.box((x, y+r, H-.006), (2*r, .012, .012), M['metall_w'], bevel=.002); b.box((x-r, y, H-.006), (.012, 2*r, .012), M['metall_w'], bevel=.002); b.box((x+r, y, H-.006), (.012, 2*r, .012), M['metall_w'], bevel=.002)
    for x, y in ((.3125, -4.0), (-2.2, 1.0), (.94, 7.2)): b.lathe([(.001, H-.05), (.03, H-.048), (.05, H-.03), (.055, H-.005), (.055, H)], (x, y, 0), M['weiss'], 24)
    for x, y in ((-.6, -1.6), (.9, 3.9), (-3, 4.2)): b.lathe([(.001, H-.035), (.012, H-.03), (.006, H-.02), (.02, H-.008), (.03, H)], (x, y, 0), M['alu'], 14)
    S.add(b, 'deckenteile', wild='decke')

def partition(S, variant):
    M = S.M; m = M['metall_d']; b = MB(110); xw = -2.32; b.bb(X0, xw, YG, YG+.12, 0, H, M['akzent'], bevel=.002); b.bb(X0, xw, YG-.013, YG, 0, .06, M['grau'], bevel=.002); S.add(b, 'trennwand', wild='trennwand')
    b = MB(111); g = MB(112); y = YG+.06; xs = [xw, -1.28, -.24, .80, 1.84, 2.78, X1]
    for x in xs: b.box((x+(.025 if x == xw else -.025 if x == X1 else 0), y, H/2), (.05, .07, H), m, bevel=.004)
    b.box(((xw+X1)/2, y, H-.025), (X1-xw, .07, .05), m, bevel=.004)
    for k, (a, e) in enumerate(zip(xs, xs[1:])):
        if k == 4: b.box(((a+e)/2, y, 2.12), (e-a, .07, .05), m, bevel=.004); g.quad([(a, y, 2.14), (e, y, 2.14), (e, y, H-.05), (a, y, H-.05)], M['glas']); continue
        b.box(((a+e)/2, y, .03), (e-a, .07, .06), m, bevel=.004); b.box(((a+e)/2, y, .90), (e-a, .055, .035), m, bevel=.004); g.quad([(a, y, .05), (e, y, .05), (e, y, H-.05), (a, y, H-.05)], M['glas'])
        for z0, z1 in ((1.10, 1.16), (1.19, 1.205)): g.quad([(a+.03, y-.004, z0), (e-.03, y-.004, z0), (e-.03, y-.004, z1), (a+.03, y-.004, z1)], M['milch'])
    S.add(b, 'glasrahmen', wild='glaswand'); S.add(g, 'glasscheiben', wild='glaswand')
    b = MB(113); R = -1.92                                                       # glass door standing open into the back office
    b.quad([(.03, 0, .02), (.86, 0, .02), (.86, 0, 2.08), (.03, 0, 2.08)], M['glas']); [b.box((x, 0, 1.05), (.05, .035, 2.06), m, bevel=.004) for x in (.045, .855)]; [b.box((.45, 0, z), (.80, .035, .06), m, bevel=.004) for z in (.05, 2.05)]
    for s in (-1, 1): b.tube(bent([(.85, 0, 1.04), (.85, s*.05, 1.04), (.73, s*.05, 1.04)], .02), .009, M['alu'], 10)
    S.add(b, 'glastuer', (2.76, y+.02, 0), math.pi+R, wild='glaswand')
    # wall screen on the solid part, with cable duct
    b = MB(114); wd = 1.50; h = wd*9/16; cx, z = -3.42, 1.46; b.box((cx, YG-.045, z), (wd+.024, .045, h+.024), M['schwarz'], bevel=.004); card(b, cx-wd/2, cx+wd/2, z-h/2, z+h/2, YG-.0686, M['folie']); b.box((cx+.4, YG-.008, .60), (.035, .016, 1.08), M['weiss'], bevel=.003); b.box((cx+.4, YG-.006, .30), (.16, .012, .085), M['weiss'], bevel=.004); [b.lathe([(.001, 0), (.019, 0), (.021, .004), (.0215, 0)], (cx+.36+k*.075, .30, 0), M['hell'], 18, 1) for k in range(0)]; S.add(b, 'wandschirm', wild='trennwand')

def clutter(S, z, seed, zone, x0=0, y0=0, rot=0, big=True): pass

def main_desk(S, variant):
    M = S.M; bank, eve = variant == 'bank', variant == 'abend'; Z = .7302; n = dict(near=1, zone='chef')
    S.put('desk', (0, -.02, 0), wd=1.9, d=.82, top='nuss' if not bank else 'eiche', leg='metall_d' if not bank else 'metall_w', **n); S.put('chair', (0, .78, 0), .0, cloth='leder' if not bank else 'stoff', high=not bank, **n); S.put('freischwinger', (-.34, -.98, 0), math.pi, cloth='leder' if not bank else 'stoff_ak', near=1, zone='chef'); S.put('freischwinger', (.52, -1.10, 0), math.pi+.42, cloth='leder' if not bank else 'stoff_ak', **n)
    S.put('monitor', (.60, .06, Z), math.pi-.55*-1-1.10+0, scr='schirm0', **n); S.put('keyboard', (.42, .19, Z), math.pi-.28, **n); S.put('mouse', (.13, .22, Z), math.pi-.1, **n)
    S.put('phone', (-.70, .10, Z), math.pi+.35, **n); S.put('mug', (-.40, .02, Z), 2.6, mat='keramik_b' if not bank else 'keramik_g', **n); S.put('pens', (.80, -.28, Z), 0, seed=1, **n); S.put('papers', (-.06, -.10, Z), math.pi+.12, n=4, seed=3, k0=0, **n); S.put('stack', (-.62, -.22, Z), .1, h=.04, seed=2, **n)
    b = MB(120); S.P.ordner(b, 0, 0, 0, 10); o = S.add(b, 'ordner_liegend', (0, 0, 0), **n); o.matrix_world = Matrix.Translation((.66, -.42+.36, Z+.0)) @ Matrix.Rotation(0, 4, 'Z') @ Matrix.Rotation(0, 4, 'X'); bpy.data.objects.remove(o)
    S.put('lamp', (-.80, .28, Z), 2.3, on=True, **n) if not bank else None
    b = MB(121); g = np.random.default_rng(5)                                    # small things: sticky notes, pen on the paper, stapler, clips, glasses, name plate
    b.tube([(.03, -.03, .0075), (.10, -.14, .0075)], .0042, M['schwarz'], 8); b.tube([(.10, -.14, .0075), (.106, -.149, .0075)], [.004, .001], M['alu'], 8)
    for k in range(3): b.box((.30, -.17, .002+k*.0036), (.076, .076, .0034), M['gelb'], Rz(.2), .0006)
    b.box((.50, -.22, .012), (.04, .13, .018), M['dunkel'], Rz(.6), .006); b.box((.50, -.22, .035), (.034, .13, .016), M['dunkel'], Rz(.6) @ Rx(.10), .006)
    for k in range(9): p = np.array([-.24+g.normal()*.03, -.30+g.normal()*.02, .001]); a = g.uniform(0, 6); d = np.array([math.cos(a), math.sin(a), 0]); e = np.array([-d[1], d[0], 0]); b.tube(bent([p-d*.011, p+d*.011, p+d*.011+e*.006, p-d*.013+e*.006, p-d*.013-e*.002, p+d*.008-e*.002], .003, 3), .0005, M['alu'], 4)
    b.box((0, -.385, .0235), (.24, .030, .047), M['schwarz' if not bank else 'teal'], Rx(-.35), .002); b.box((0, -.4005, .026), (.20, .002, .030), M['papier'], Rx(-.35), .0004); S.add(b, 'kleinkram', (0, 0, Z), **n)
    b = MB(122); zc = .60; cable(b, M, [(.62, .16, Z+.02), (.55, .28, Z+.004), (.53, .30, Z+.004), (.53, .30, .62), (.20, .05, .62)], .0032); cable(b, M, [(-.70, .20, Z+.01), (-.55, .33, Z+.004), (.0, .36, Z+.004), (.50, .30, Z+.004), (.53, .29, .64)], .0025); cable(b, M, [(.30, .05, .62), (.62, .10, .45), (.70, .12, .015), (1.3, .35, .006), (2.2, .6, .006), (X1-.02, .75, .012), (X1-.02, .75, .25)], .004, 'gummi'); cable(b, M, [(.34, .05, .62), (.64, .06, .40), (.73, .08, .02), (1.35, .43, .006), (2.3, .72, .006), (X1-.02, .85, .02), (X1-.02, .85, .25)], .0035, 'grau')
    b.box((.1, .06, .63), (.36, .055, .042), M['weiss'], bevel=.005); S.add(b, 'kabel', **n); b = MB(123); b.box((X1-.006, .80, .27), (.012, .24, .085), M['weiss'], bevel=.003); S.add(b, 'dose', wild='fenster')
    b = MB(124); b.lathe([(.001, 0), (.14, 0), (.145, .01), (.02, .025), (.011, .04), (.011, 1.62), (.001, 1.62)], (0, 0, 0), M['metall_d'], 28); b.lathe([(.13, 1.34), (.185, 1.34), (.150, 1.66), (.148, 1.66), (.182, 1.342)], (0, 0, 0), M['schirmstoff'], 36); S.add(b, 'stehlampe', (3.02, 2.32, 0), wild='glaswand')
    S.put('drawers', (.62, .10, 0), math.pi, mat='weiss', near=1, zone='chef'); S.put('bin', (1.22, .55, 0))
    if bank: counter(S)

def counter(S):
    M = S.M; b = MB(130); n = dict(near=1, zone='theke'); x0, x1, y = -2.95, -1.12, -.30; b.box(((x0+x1)/2, y+.06, .50), (x1-x0, .10, 1.0), M['teal'], bevel=.004); b.box(((x0+x1)/2, y+.16, 1.035), (x1-x0+.06, .46, .034), M['eiche'], bevel=.004); b.box(((x0+x1)/2, y+.36, .735), (x1-x0, .56, .026), M['weiss'], bevel=.003)
    for x in (x0+.012, x1-.012): b.box((x, y+.36, .52), (.024, .58, 1.0), M['weiss'], bevel=.003)
    for k in range(4): b.box((x0+.23+k*.457, y+.004, .52), (.445, .014, .90), M['eiche' if k % 2 else 'teal'], bevel=.003)
    b.box(((x0+x1)/2, y+.02, .05), (x1-x0-.03, .07, .10), M['dunkel']); b.box(((x0+x1)/2, y-.004, .985), (x1-x0, .010, .012), M['led'], bevel=.002); S.add(b, 'theke', **n)
    b = MB(131)
    for k, x in enumerate((-2.80, -2.68)):                                       # flyers in acrylic holders, card reader, pen on a chain
        b.box((x, y+.13, 1.054), (.115, .07, .004), M['trinkglas']); b.quad([(x-.052, y+.115, 1.056), (x+.052, y+.115, 1.056), (x+.052, y+.150, 1.262), (x-.052, y+.150, 1.262)], M['flyer'], [(k*.25, 0), (k*.25+.25, 0), (k*.25+.25, 1), (k*.25, 1)]); b.box((x, y+.140, 1.155), (.104, .012, .20), M['papier'], Rx(-.17), .001)
    b.box((-1.42, y+.10, 1.082), (.085, .15, .030), M['dunkel'], Rx(.30), .008); b.box((-1.42, y+.128, 1.106), (.062, .05, .002), M['hell'], Rx(.30), .0005); [b.box((-1.442+i*.022, y+.088-j*.017, 1.0965-j*.0052), (.016, .012, .006), M['hell'], Rx(.30), .002) for i in range(3) for j in range(4)]
    b.lathe([(.001, 1.052), (.03, 1.052), (.028, 1.064), (.01, 1.068), (.001, 1.068)], (-1.68, y+.06, 0), M['dunkel'], 20); b.tube([(-1.68, y+.06, 1.066), (-1.66, y+.052, 1.19)], .005, M['teal'], 8); cable(b, M, [(-1.70, y+.06, 1.06), (-1.75, y+.0, 1.056), (-1.70, y-.02, 1.056), (-1.665, y+.05, 1.10)], .0012, 'alu'); S.add(b, 'theke_dinge', **n)
    S.put('monitor', (-2.42, y+.50, .748), math.pi+.35, scr='schirm3', wd=.50, **n); S.put('keyboard', (-2.05, y+.45, .748), math.pi, **n); S.put('stack', (-1.45, y+.42, .748), .2, h=.03, seed=9, k0=0, **n)

def back_office(S, variant):
    """second office behind the glass: platz2, two more desks, shelves, tea kitchen"""
    M = S.M; Z = .7302; n = dict(near=1, zone='platz2'); x, y = .75, 4.42; eve = variant == 'abend'
    S.put('desk', (x, y, 0), wd=1.6, d=.8, top='eiche', leg='metall_w', **n); S.put('chair', (x, 5.25, 0), 0, cloth='stoff_bl', **n); S.put('monitor', (x-.48, y+.02, Z), math.pi+.52, scr='schirm1', **n); S.put('keyboard', (x-.22, y+.20, Z), math.pi+.15, mat='hell', **n); S.put('mouse', (x+.10, y+.22, Z), math.pi, mat='hell', **n); S.put('mug', (x+.42, y+.06, Z), 1.0, mat='keramik_g', **n); S.put('papers', (x+.20, y-.12, Z), math.pi-.2, n=5, seed=8, k0=4, **n); S.put('pens', (x+.66, y-.18, Z), 0, seed=6, **n); S.put('phone', (x+.60, y+.14, Z), math.pi-.4, **n); S.put('tray', (x-.62, y-.18, Z), math.pi, seed=2, **n)
    b = MB(140); [S.P.ordner(b, (k-1)*.08, 0, 0, i) for k, i in enumerate((8, 4, 7))]; S.add(b, 'ordner3', (x+.20, y-.02-.34, Z), 0) if False else None
    S.put('drawers', (x+.54, y+.12, 0), math.pi, mat='weiss', near=1, zone='platz2'); S.put('bin', (x-1.0, y+.5, 0))
    # block of two desks further back, facing each other
    for (dx, dy, r, scr, cl) in ((2.05, 7.55, math.pi/2, 2, 'stoff'), (1.22, 7.55, -math.pi/2, 3, 'stoff_ak')):
        S.put('desk', (dx, dy, 0), r, wd=1.6, d=.8, top='eiche', leg='metall_w', panel=False); q = 1 if r > 0 else -1; S.put('monitor', (dx+q*.18, dy+.1*q, Z), r+math.pi, scr=f'schirm{scr}'); S.put('monitor', (dx+q*.16, dy-.50*q, Z), r+math.pi+.3*q*-1, scr=f'schirm{(scr+1) % 4}'); S.put('keyboard', (dx-q*.06, dy, Z), r+math.pi, mat='hell' if q > 0 else 'schwarz'); S.put('tray', (dx+q*.1, dy+.62*q, Z), r+math.pi, seed=5+q); S.put('mug', (dx-q*.1, dy+.42*q, Z), 1, mat='keramik'); S.put('papers', (dx-q*.12, dy-.42*q, Z), r+math.pi, n=4, seed=11+q, k0=2, spread=.05); S.put('chair', (dx-q*.86, dy+.1, 0), r+math.pi+.35*q, cloth=cl); S.put('pens', (dx+q*.25, dy-.7*q, Z), 0, seed=8+q)
    b = MB(141); b.box((0, 0, .98), (.03, 1.6, .42), M['stoff_gr'], bevel=.008); S.add(b, 'akustik', (1.635, 7.55, 0)); b = MB(142); g = np.random.default_rng(2); [sheet(b, M, (0, 0, 0), 0, k) for k in range(0)]; 
    # filing wall at the back and along the left
    for k, (px, sd) in enumerate(((-.55, 1), (.47, 2), (1.49, 3), (2.51, 4))): S.put('shelf', (px, Y1-.19, 0), 0, wd=1.0, n=6, seed=sd, body='weiss', doors=2 if k in (1, 2) else 0, wild='wand_hinten')
    for k, (py, sd) in enumerate(((5.0, 5), (6.02, 6))): S.put('shelf', (X0+.19, py, 0), math.pi/2, wd=1.0, n=5, seed=sd, body='eiche', doors=1, wild='wand_links')
    # tea kitchen
    b = MB(143); b.box((0, 0, .44), (2.2, .60, .80), M['weiss'], bevel=.003); b.box((0, -.01, .90), (2.24, .64, .038), M['nuss'], bevel=.004); b.box((0, .02, .04), (2.16, .54, .08), M['dunkel']); [b.box((-.825+k*.55, -.309, .47), (.543, .018, .74), M['weiss'], bevel=.002) for k in range(4)]; [b.box((-.825+k*.55, -.326, .80), (.16, .014, .010), M['alu'], bevel=.003) for k in range(4)]
    b.box((0, .15, 1.80), (2.2, .34, .62), M['weiss'], bevel=.003); [b.box((-.825+k*.55, -.026, 1.80), (.543, .018, .61), M['weiss'], bevel=.002) for k in range(4)]; b.box((0, .292, 1.20), (2.2, .012, .56), M['hell'], bevel=.001)
    b.box((-.72, .06, 1.10), (.28, .38, .36), M['schwarz'], bevel=.014); b.box((-.72, -.10, 1.03), (.16, .10, .20), M['dunkel'], bevel=.006); b.box((-.72, -.137, 1.21), (.12, .006, .05), M['schirm2'], bevel=.001); b.box((-.72, -.13, .935), (.20, .13, .02), M['alu'], bevel=.003); b.tube(bent([(.55, .18, .92), (.55, .18, 1.20), (.55, -.04, 1.20), (.55, -.04, 1.14)], .06), .011, M['chrom'], 12); b.lathe([(.001, .925), (.05, .925), (.06, .93), (.06, 1.10), (.045, 1.14), (.001, 1.15)], (.12, .10, 0), M['alu'], 24)
    S.add(b, 'teekueche', (-3.55, Y1-.31, 0), wild='wand_hinten'); [S.put('mug', (-3.75+.13*k, Y1-.36+.05*(k % 2), .92), k, mat=q, full=False, wild='wand_hinten') for k, q in enumerate(('keramik', 'keramik_g', 'keramik_b', 'keramik'))]
    b = MB(144); m = M['alu']; b.box((0, 0, 1.45), (1.56, .022, 1.06), m, bevel=.004); card(b, -.75, .75, .95, 1.95, -.0125, M['whiteboard']); b.box((0, -.05, .915), (.9, .07, .012), m, bevel=.002); [b.tube([(-.2+k*.13, -.055, .929), (-.09+k*.13, -.05, .929)], .008, M[q], 8) for k, q in enumerate(('blau', 'rot', 'schwarz'))]; b.box((.32, -.05, .938), (.13, .055, .034), M['dunkel'], bevel=.005); S.add(b, 'whiteboard', (X0+.02, 8.0, 0), math.pi/2, wild='wand_links')
    planter(S, 'plant.floor-tall', (-1.62, 3.35, 0), .6, 1.15); planter(S, 'plant.floor-02', (2.95, 9.0-.35, 0), 2.0, 1.3); planter(S, 'plant.floor-tall', (3.05, 3.9, 0), 2.6, 1.0); planter(S, 'plant.floor-tall', (-1.35, 9.05, 0), 4.2, 1.3)
    # round meeting table in the back left
    b = MB(145); b.lathe([(.001, .705), (.44, .705), (.45, .712), (.45, .728), (.445, .732), (.001, .732)], (0, 0, 0), M['weiss'], 48); b.lathe([(.001, .0), (.27, .0), (.275, .008), (.05, .03), (.032, .06), (.032, .70), (.08, .705)], (0, 0, 0), M['metall_d'], 32); S.add(b, 'rundtisch', (-2.6, 6.1, 0)); S.put('freischwinger', (-3.35, 6.25, 0), math.pi/2+.1, cloth='stoff_gr'); S.put('freischwinger', (-2.35, 5.3, 0), .2, cloth='stoff_gr') if False else None; S.put('freischwinger', (-1.88, 5.88, 0), -math.pi/2-.15, cloth='stoff_gr'); S.put('papers', (-2.6, 6.1, .733), .8, n=3, seed=21, k0=5); S.put('mug', (-2.42, 6.32, .733), 2, mat='keramik')

def front_zone(S, variant):
    M = S.M; bank = variant == 'bank'
    b = MB(150)                                                                  # exit sign above the entrance, clock, extinguisher
    b.box((X0+2.1, Y0+.045, 2.42), (.42, .05, .22), M['weiss'], bevel=.006); iq(b, [(X0+2.29, Y0+.0715, 2.325), (X0+1.91, Y0+.0715, 2.325), (X0+1.91, Y0+.0715, 2.515), (X0+2.29, Y0+.0715, 2.515)], M['notausgang']); cx, cz = -.55, 2.25
    b.lathe([(.001, .0), (.165, .0), (.17, .012), (.165, .032), (.15, .034), (.148, .026), (.001, .026)], (0, 0, 0), M['dunkel'], 48) if False else None
    a = np.linspace(0, 2*np.pi, 49)[:-1]; q = np.stack([cx-.150*np.cos(a), 0*a+Y0+.030, cz+.150*np.sin(a)], -1); b.raw(q, [list(range(48))], M['papier'], np.zeros((48, 2))); b.tube([(cx-.158*math.cos(t), Y0+.022, cz+.158*math.sin(t)) for t in np.linspace(0, 2*np.pi, 49)], .012, M['dunkel'], 8, caps=False)
    for k in range(12): t = k*math.pi/6; b.box((cx+.13*math.sin(t), Y0+.032, cz+.13*math.cos(t)), (.007, .002, .026 if k % 3 else .036), M['schwarz'], Ry(t), .0004)
    for t, L, r in ((-(10.3)/12*2*math.pi, .075, .005), (-(.32)*2*math.pi, .115, .0035)): b.box((cx+math.sin(t)*L/2, Y0+.034, cz+math.cos(t)*L/2), (r*2, .002, L), M['schwarz'], Ry(t), .0004)
    b.lathe([(.001, .0), (.078, .0), (.08, .02), (.08, .40), (.06, .46), (.022, .48), (.022, .52), (.001, .52)], (X0+3.15, Y0+.13, .42), M['rot'], 28); b.box((X0+3.15, Y0+.13, .97), (.05, .10, .05), M['schwarz'], bevel=.008); cable(b, M, [(X0+3.15, Y0+.18, .96), (X0+3.27, Y0+.20, .90), (X0+3.25, Y0+.20, .55)], .010); iq(b, [(X0+3.25, Y0+.004, 1.45), (X0+3.05, Y0+.004, 1.45), (X0+3.05, Y0+.004, 1.65), (X0+3.25, Y0+.004, 1.65)], M['loescher']); b.box((X0+1.14, Y0+.006, 1.08), (.082, .012, .082), M['weiss'], bevel=.003); b.box((X0+1.14, Y0+.013, 1.08), (.062, .006, .062), M['weiss'], Rx(.06), .002); S.add(b, 'wanddinge', wild='wand_vorn')
    if bank: return bank_front(S)
    S.put('copier', (X0+.40, -6.15, 0), math.pi/2, wild='wand_links')
    for k, (px, sd) in enumerate(((-.40, 11), (.62, 12))): S.put('shelf', (px, Y0+.19, 0), math.pi, wd=1.0, n=5, seed=sd, body='eiche', doors=1, wild='wand_vorn') if k or True else None
    planter(S, 'plant.floor-tall', (-1.62, Y0+.36, 0), .4, 1.25, 'wand_vorn', 'dunkel')
    b = MB(154); b.box((0, 0, 0), (.92, .02, .66), M['eiche'], bevel=.004); b.box((0, -.0095, 0), (.87, .006, .61), M['karton'], bevel=.001); g = np.random.default_rng(8)
    for k, (px, pz) in enumerate(((-.30, .12), (-.08, .13), (.16, .10), (.34, .14), (-.27, -.17), (.02, -.16), (.29, -.17))): a = g.normal()*.05; q = Ry(a); W_, H_ = .085, .12; p = [np.array([px, -.0135, pz])+q @ np.array(v) for v in ((-W_, 0, -H_), (W_, 0, -H_), (W_, 0, H_), (-W_, 0, H_))]; u = (k % 4)/4; v = .5 if k < 4 else 0; iq(b, p, M['papiere'], (u, u+.25), (v, v+.5)); b.lathe([(.001, 0), (.006, 0), (.006, .008), (.001, .009)], (px, pz, -.022), M[('rot', 'blau', 'gelb')[k % 3]], 10, 1) if False else b.box((px, -.018, pz+.105), (.012, .012, .012), M[('rot', 'blau', 'gelb')[k % 3]], bevel=.004)
    S.add(b, 'pinnwand', (-4.32, Y0+.012, 1.55), math.pi, wild='wand_vorn')
    b = MB(155); b.box((0, 0, .50), (.32, .34, 1.0), M['weiss'], bevel=.02); b.box((0, -.10, .84), (.24, .16, .20), M['grau'], bevel=.01); b.box((-.05, -.19, .90), (.02, .03, .05), M['blau'], bevel=.004); b.box((.05, -.19, .90), (.02, .03, .05), M['rot'], bevel=.004); b.lathe([(.06, 1.0), (.065, 1.05), (.135, 1.10), (.138, 1.20), (.130, 1.22), (.138, 1.24), (.138, 1.36), (.12, 1.41), (.001, 1.42)], (0, 0, 0), M['trinkglas'], 36); S.add(b, 'wasserspender', (X0+.22, -7.2, 0), math.pi/2, wild='wand_links')
    # lounge at the window
    S.glb('sofa.two-seat', (2.0, Y0+.55, 0), math.pi, 1.0, wild='wand_vorn'); S.glb('table.coffee-rect', (2.05, Y0+1.5, 0), math.pi/2+.06); S.glb('chair.arm-modern', (.85, Y0+2.05, 0), math.pi/2+.35, .95); S.put('papers', (2.15, Y0+1.5, .392), .5, n=3, seed=31, k0=1, spread=.05); S.put('mug', (1.78, Y0+1.42, .392), 1, mat='keramik'); planter(S, 'plant.floor-tall', (3.05, -6.35, 0), 1.0, 1.2)
    b = MB(151); b.box((0, 0, 0), (.62, .02, .86), M['schwarz'], bevel=.004); iq(b, [(-.28, -.0105, -.40), (.28, -.0105, -.40), (.28, -.0105, .40), (-.28, -.0105, .40)], M['bild_1']); S.add(b, 'bild', (1.62, Y0+.012, 1.62), math.pi, wild='wand_vorn'); b = MB(152); b.box((0, 0, 0), (.62, .02, .86), M['schwarz'], bevel=.004); iq(b, [(-.28, -.0105, -.40), (.28, -.0105, -.40), (.28, -.0105, .40), (-.28, -.0105, .40)], M['bild_0']); S.add(b, 'bild', (2.42, Y0+.012, 1.62), math.pi, wild='wand_vorn')
    # low cabinet row as divider with plants, coat rack
    for k, px in enumerate((1.05, 2.07)): S.put('shelf', (px, -4.55, 0), 0, wd=1.0, n=2, seed=15+k, body='weiss', doors=0, mix=False, fill=.85)
    S.glb('plant.table', (1.2, -4.55, .784), .5, 1.6, False); S.glb('plant.table', (2.25, -4.58, .784), 2.5, 1.4, False); S.put('tray', (1.72, -4.55, .784), 0, seed=7); b = MB(153); b.lathe([(.001, 0), (.19, 0), (.195, .012), (.03, .03), (.016, .05), (.016, 1.74), (.022, 1.76), (.001, 1.78)], (0, 0, 0), M['metall_d'], 28)
    for k in range(6): a = k*math.pi/3; d = np.array([math.cos(a), math.sin(a), 0]); b.tube([np.array([0, 0, 1.60]), d*.10+[0, 0, 1.63], d*.15+[0, 0, 1.70]], .008, M['metall_d'], 8)
    coat(b, M, (0, -.13, 1.62), 'stoff', 0); coat(b, M, (.12, .06, 1.62), 'leder_br', 2.1); S.add(b, 'garderobe', (-3.95, -6.75, 0))
def coat(b, M, c, mat, rot):
    """a jacket hanging on a hook: draped sheet with folds"""
    z = np.linspace(0, -.86, 26); t = np.linspace(-1, 1, 34); Zz, Tt = np.meshgrid(z, t, indexing='ij'); s = np.clip(-Zz/.18, 0, 1)**.6; wd = .05+.17*s+.05*(-Zz); a = Tt*np.pi*.92; x = wd*np.sin(a)*1.05; y = -(.03+.075*s+.05*-Zz)*np.cos(a)+.016*np.sin(a*7+Zz*3)*s+.010*np.sin(a*13+1)*(-Zz); b.grid(np.stack([x, y, Zz+.03*np.cos(a*2)*s], -1) @ Rz(rot).T+np.array(c), M[mat], np.stack([Tt*.5, Zz], -1), flip=True)
    for q in (-1, 1): b.tube([Rz(rot) @ np.array([q*(.16+.03*k), -.01+.02*math.sin(k*1.3), -.10-.115*k])+np.array(c) for k in range(6)], [.052, .062, .060, .055, .050, .047], M[mat], 12)

def bank_front(S):
    M = S.M; b = MB(160); x, y = -.35, Y0+.24                                    # cash machine
    b.box((x, y, .98), (.72, .46, 1.96), M['teal'], bevel=.02); b.box((x, y+.235, 1.42), (.60, .02, .62), M['dunkel'], bevel=.01); iq(b, [(x+.21, y+.2462, 1.30), (x-.21, y+.2462, 1.30), (x-.21, y+.2462, 1.62), (x+.21, y+.2462, 1.62)], M['automat']); b.box((x, y+.28, 1.05), (.60, .13, .035), M['alu'], Rx(-.18), .006); b.box((x, y+.24, .88), (.44, .03, .05), M['schwarz'], bevel=.004); b.box((x-.22, y+.25, 1.22), (.12, .02, .03), M['led'], bevel=.004)
    for i in range(4):
        for j in range(3): b.box((x+.055-j*.05, y+.255+.030*i, 1.069+.0055*i*-1), (.036, .022, .008), M['hell'], Rx(-.18), .003)
    S.add(b, 'automat', wild='wand_vorn'); text('GELDAUTOMAT', .075, M['weiss'], S.col, Matrix.Translation((x, y+.232, 1.83)) @ Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Rotation(math.pi/2, 4, 'X'), bold=True, family='Inter-Bold', depth=.002); S.tag(bpy.data.objects[[o.name for o in S.col.objects][-1]], wild='wand_vorn')
    planter(S, 'plant.floor-tall', (-1.02, Y0+.34, 0), .4, 1.2, 'wand_vorn')
    for px, k in ((.75, 0), (1.62, 1), (-4.32, 1)): b = MB(161+k); b.box((0, 0, 0), (.74, .025, 1.04), M['alu'], bevel=.004); iq(b, [(-.35, -.0132, -.50), (.35, -.0132, -.50), (.35, -.0132, .50), (-.35, -.0132, .50)], M[f'plakat_{k}']); S.add(b, 'plakat', (px, Y0+.014, 1.50), math.pi, wild='wand_vorn')
    # waiting row
    b = MB(165); n = 4; b.box((0, .02, .36), (n*.56, .07, .045), M['metall_d'], bevel=.005)
    for q in (-1, 1): b.box((q*.85, .02, .19), (.05, .06, .34), M['metall_d'], bevel=.004); b.box((q*.85, 0, .02), (.06, .56, .03), M['metall_d'], bevel=.006)
    for k in range(n): x_ = (k-(n-1)/2)*.57; blob(b, (x_, -.03, .435), (.50, .46, .06), M['stoff_ak'], .28, Rx(.06)); blob(b, (x_, .235, .68), (.50, .05, .40), M['stoff_ak'], .28, Rx(-.20))
    S.add(b, 'wartebank', (X0+.42, -4.35-.2, 0), math.pi/2); S.glb('table.coffee-rect', (2.2, Y0+1.75, 0), .05); S.glb('chair.arm-modern', (1.35, Y0+1.9, 0), math.pi/2+.2, .95); S.glb('chair.arm-modern', (2.95, Y0+2.15, 0), -math.pi/2-.3, .95); S.put('papers', (2.2, Y0+1.7, .392), .3, n=4, seed=31, k0=5, spread=.05); planter(S, 'plant.floor-tall', (3.0, Y0+.55, 0), 1.0, 1.35); planter(S, 'plant.floor-tall', (X0+.42, -6.25, 0), 2.0, 1.2); planter(S, 'plant.floor-02', (X0+.45, -2.75, 0), 2.0, 1.25)
    b = MB(166)                                                                  # belt barrier + discretion sign, brochure stand
    P_ = [(-2.55, -1.75), (-2.55, -3.45), (-.75, -3.65)]
    for x, y in P_: b.lathe([(.001, 0), (.165, 0), (.17, .012), (.04, .035), (.025, .05), (.025, .90), (.034, .905), (.034, .965), (.001, .97)], (x, y, 0), M['alu'], 28)
    for p, q in zip(P_, P_[1:]): t = np.linspace(0, 1, 12); L = math.dist(p, q); xy = np.array([np.array(p)+(np.array(q)-p)*u for u in t]); sag = -.03*np.sin(np.pi*t); b.grid(np.array([[(*xy[i], .915+sag[i]), (*xy[i], .960+sag[i])] for i in range(12)]), M['teal'], np.array([[(u*L, 0), (u*L, .05)] for u in t]))
    b.box((-.75, -3.65, 1.16), (.31, .012, .23), M['alu'], bevel=.003); b.tube([(-.75, -3.65, .96), (-.75, -3.65, 1.06)], .009, M['alu'], 10); iq(b, [(-.90, -3.657, 1.053), (-.60, -3.657, 1.053), (-.60, -3.657, 1.267), (-.90, -3.657, 1.267)], M['diskretion']); iq(b, [(-.60, -3.643, 1.053), (-.90, -3.643, 1.053), (-.90, -3.643, 1.267), (-.60, -3.643, 1.267)], M['diskretion']); S.add(b, 'absperrung')
    b = MB(167); b.box((0, 0, .02), (.46, .36, .03), M['metall_d'], bevel=.005); b.tube([(0, .08, .03), (0, .08, 1.62)], .016, M['metall_d'], 12)
    for r in range(4):
        z = .62+r*.27; b.box((0, .02, z), (.46, .06, .008), M['trinkglas'], bevel=.001)
        for k in range(4): x_ = -.165+k*.11; u = ((k+r) % 4)*.25; b.box((x_, .036, z+.108), (.099, .016, .205), M['papier'], Rx(-.12), .001); b.quad([(x_-.05, -.002+.018, z+.005), (x_+.05, -.002+.018, z+.005), (x_+.05, .040, z+.213), (x_-.05, .040, z+.213)], M['flyer'], [(u, 0), (u+.25, 0), (u+.25, 1), (u, 1)])
    S.add(b, 'prospekte', (-1.55, -6.9, 0), math.pi+.2); o = S.add(MB_sign(M, 'BERATUNG', S), 'schild_a', (0, .1, 2.42)); o = S.add(MB_sign(M, 'SERVICE', S), 'schild_b', (-2.03, -.1, 2.42))
def MB_sign(M, s, S):
    b = MB(170); b.box((0, 0, 0), (1.05, .05, .24), M['teal'], bevel=.006); [b.tube([(q*.42, 0, .12), (q*.42, 0, H-2.42)], .0025, M['alu'], 6) for q in (-1, 1)]; x, y = (0, .1) if s == 'BERATUNG' else (-2.03, -.1)
    for r in (0, math.pi): text(s, .14, M['weiss'], S.col, Matrix.Translation((x, y, 2.42)) @ Matrix.Rotation(r, 4, 'Z') @ Matrix.Translation((0, -.0265, 0)) @ Matrix.Rotation(math.pi/2, 4, 'X'), bold=True, family='Inter-Bold', depth=.0015)
    return b

def side_wall(S, variant):
    """left wall beside the main desk: filing shelves, sideboard with prints, calendar, pinboard"""
    M = S.M; bank = variant == 'bank'; wl = dict(wild='wand_links')
    if not bank: [S.put('shelf', (X0+.19, py, 0), math.pi/2, wd=1.0, n=6, seed=sd, body='weiss', doors=1 if k == 1 else 0, **wl) for k, (py, sd) in enumerate(((-2.75, 21), (-1.73, 22), (-.71, 23)))]
    else: [S.put('shelf', (X0+.19, py, 0), math.pi/2, wd=1.0, n=4, seed=sd, body='eiche', doors=2, **wl) for py, sd in ((-1.0, 22), (.02, 23))]
    S.glb('cabinet.wood-modern', (X0+.29, 1.35, 0), math.pi/2, .88, **wl); S.glb('plant.table', (X0+.26, .75, .60), 1.0, 1.7, False, **wl); b = MB(180); S.P.stack(b, .05, 14, 1); S.add(b, 'stapel', (X0+.28, 1.35, .60), 1.4, **wl); b = MB(181); [S.P.ordner(b, k*.08, 0, 0, i) for k, i in enumerate((1, 12, 3))]; S.add(b, 'ordner3', (X0+.16, 1.80, .60), math.pi/2, **wl)
    b = MB(182); b.box((0, 0, 0), (.62, .02, .86), M['eiche'], bevel=.004); iq(b, [(-.28, -.0105, -.40), (.28, -.0105, -.40), (.28, -.0105, .40), (-.28, -.0105, .40)], M['bild_2']); S.add(b, 'bild', (X0+.012, 1.05, 1.60), math.pi/2, **wl); b = MB(183); iq(b, [(-.15, -.004, -.325), (.15, -.004, -.325), (.15, -.004, .325), (-.15, -.004, .325)], M['kalender']); S.add(b, 'kalender', (X0, 1.85, 1.55), math.pi/2, **wl)

# ------------------------------------------------------------------ light
def lights(S, variant):
    eve, bank = variant == 'abend', variant == 'bank'; col = S.col; L = {}; W = bpy.data.worlds.new('w_buero'); bpy.context.scene.world = W; W.use_nodes = True; W.node_tree.nodes.clear(); n = NT(W.node_tree); d = n('ShaderNodeTexCoord').outputs['Generated']
    e = n('ShaderNodeTexEnvironment', dict(image=bpy.data.images.load(T('aussicht_abend.exr' if eve else 'aussicht_tag.exr'), check_existing=True))); n.set(e, 'Vector', d); bg = n('ShaderNodeBackground', None, Color=e.outputs[0], Strength=1.0 if eve else 2.4); n.t.links.new(bg.outputs[0], n('ShaderNodeOutputWorld').inputs[0])
    for i, (y0, y1) in enumerate(((-7.7, -5.15), (-4.85, -2.3), (-2.0, .55), (.85, 2.62), (2.9, 5.35), (5.65, 9.2))):   # sky light entering through each window bay
        y = (y0+y1)/2; a = area(col, (X1-.10, y, 1.70), (X1-3.0, y, 1.05), y1-y0-.1, 1.65, (16 if eve else 92)*(y1-y0)/2.5, 9500 if eve else 5200, f'fenster_{i}', False); a.data.spread = math.radians(150); a['wild'] = 0; L[f'fenster_{i}'] = a
    if not eve: s = bpy.data.lights.new('sonne', 'SUN'); s.energy = 11.0; s.angle = .012; s.color = (1, .90, .76); o = bpy.data.objects.new('sonne', s); col.objects.link(o); o.rotation_euler = Vector((-.86, .30, -.43)).to_track_quat('-Z', 'Y').to_euler(); L['sonne'] = o
    for k, (x, y) in enumerate(S.panels): a = area(col, (x, y, H-.02), (x, y, 0), .57, .57, 38 if eve else 6 if not bank else 9, 3600 if eve else 4300, f'decke_{k}', False); L[f'decke_{k}'] = a
    if not bank: p = bpy.data.lights.new('tischlampe', 'SPOT'); p.energy = 75 if eve else 5; p.color = wb(2800); p.spot_size = 1.9; p.spot_blend = .7; p.shadow_soft_size = .04; o = bpy.data.objects.new('tischlampe', p); col.objects.link(o); q = Matrix.Translation((-.80, .28, .7302)) @ Matrix.Rotation(2.3, 4, 'Z') @ Vector((0, -.135, .50)); o.location = q; o.rotation_euler = (Vector((-.45, .02, .73))-q).to_track_quat('-Z', 'Y').to_euler(); L['tischlampe'] = o
    if eve: a = w.lamp_light(col, (3.02, 2.32, 1.30), 42, 2800, .11, 'stehlampe'); L['stehlampe'] = a
    return L
def light_actor(target, heading, cam, variant='buero', strength=1.0):
    """soft window key (turned towards the camera side so that the face is modelled, never flat), room fill, rim from behind, small catch light"""
    c = bpy.data.collections.get('B_ACTOR_LIGHT') or bpy.data.collections.new('B_ACTOR_LIGHT')
    if c.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(c)
    T_, C = Vector(target), Vector(cam); h = math.radians(heading); f = Vector((math.sin(h), -math.cos(h), 0)); v = C-T_; v.z = 0; v.normalize(); r = Vector((-v.y, v.x, 0)); r = r if r.x >= 0 else -r; s = r if abs(r.x) > .25 else Vector((v.y, -v.x, 0)); eve = variant == 'abend'; k = strength
    key = (s*.85+v*.62+f*.15).normalized(); rim = (-v*.9-s*.55).normalized(); fill = (-s*.7+v*.8).normalized()
    if eve: return [area(c, T_-s*0+(-s*.8+v*.62).normalized()*1.55+Vector((0, 0, .45)), T_, .9, .9, 24*k, 3000, 'b_key'), area(c, T_+(s*.75+v*.6).normalized()*2.4+Vector((0, 0, .4)), T_, 1.6, 1.8, 9*k, 7500, 'b_fill', False), area(c, T_+(-v*.8+s*.7).normalized()*1.7+Vector((0, 0, .75)), T_, .5, .9, 20*k, 7000, 'b_rim', False)]
    return [area(c, T_+key*1.75+Vector((0, 0, .50)), T_, 1.2, 1.5, 26*k, 5200, 'b_key'), area(c, T_+fill*2.4+Vector((0, 0, .5)), T_, 2.0, 2.0, 6*k, 4500, 'b_fill', False), area(c, T_+rim*1.8+Vector((0, 0, .95)), T_, .5, 1.0, 15*k, 5000, 'b_rim', False)]

# ------------------------------------------------------------------ camera helpers
def hide_wild(cam, target, col=None):
    """hides every wild group that blocks the view from cam to a 60 cm wide area around target; everything else becomes visible again"""
    col = col or bpy.data.collections['SET']; C, T_ = Vector(cam), Vector(target); v = (T_-C).normalized(); r = v.cross(Vector((0, 0, 1))).normalized()*.3; rays = [T_+a+Vector((0, 0, z)) for a in (-r, r*0, r) for z in (-.3, 0, .25)]; bad = set()
    for o in col.objects:
        if not o.get('wild') or o.type != 'MESH' or o['gruppe'] in bad: continue
        q = [o.matrix_world @ Vector(k) for k in o.bound_box]; lo = [min(p[i] for p in q)-.03 for i in range(3)]; hi = [max(p[i] for p in q)+.03 for i in range(3)]
        for e in rays:
            d = e-C; t0, t1 = 0.0, .97
            for i in range(3):
                if abs(d[i]) < 1e-6: t0 = t0 if lo[i] <= C[i] <= hi[i] else 9; continue
                a, b = sorted(((lo[i]-C[i])/d[i], (hi[i]-C[i])/d[i])); t0, t1 = max(t0, a), min(t1, b)
            if t0 < t1: bad.add(o['gruppe']); break
    for o in col.objects:
        if o.get('wild'): o.hide_render = o['gruppe'] in bad
    return bad
def use_cam(s, name, focus=None):
    from common import camera
    loc, tgt, lens, f = s['cams'][name]; c = camera(loc, focus or tgt, lens, f, 'cam_'+name); c.data.clip_start = .05; return c
