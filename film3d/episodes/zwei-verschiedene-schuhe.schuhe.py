"""Only for zwei-verschiedene-schuhe: Lena's two different shoes, Viktor's checked slippers, Jonas' silly t-shirt, and the close-ups that show them.
python3 episodes/zwei-verschiedene-schuhe.schuhe.py actors [shot ids] [res= spp= frames=]      instead of   film.py actors <slug>
python3 episodes/zwei-verschiedene-schuhe.schuhe.py bild s1 [res=540 spp=16 frames=0,12 out=x.png]   close-up -> inserts/<slug>/<shot>(.jpg | /NNNN.jpg)
Everything is changed in this process only, the shared modules stay as they are."""
import os, sys, math, importlib; R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']
import numpy as np, bpy, film, actors as AC, wardrobe as W
from mathutils import Vector, Matrix
SLUG = 'zwei-verschiedene-schuhe'
def _co(me): v = np.empty(len(me.vertices)*3, 'f4'); me.vertices.foreach_get('co', v); return v.reshape(-1, 3)
def _kurve(P, n):
    """smooth curve through the points (row = s, values..), n samples"""
    P = np.array(P, float); t = np.linspace(P[0, 0], P[-1, 0], n); x = P[:, 0]; o = []
    for k in range(1, P.shape[1]):
        y = P[:, k]; d = np.gradient(y, x); i = np.clip(np.searchsorted(x, t, 'right')-1, 0, len(x)-2); H = x[i+1]-x[i]; u = (t-x[i])/H
        o.append((2*u**3-3*u*u+1)*y[i]+(u**3-2*u*u+u)*H*d[i]+(3*u*u-2*u**3)*y[i+1]+(u**3-u*u)*H*d[i+1])
    return np.array(o).T
#        s     lower: y/L z       upper: y/L z      half width      (side view of the last, heel = 0, toe = 1; rings go from the toe tip to the ankle)
STIEFEL = [(0, 1.000, .024, 1.000, .029, .0035), (.05, .985, .0125, .990, .043, .021), (.12, .940, .0095, .955, .0525, .0325), (.24, .840, .0090, .860, .0600, .0415), (.38, .700, .0090, .730, .0710, .0445), (.52, .500, .0150, .590, .0900, .0395),
    (.64, .270, .0290, .490, .1110, .0350), (.74, .070, .0330, .435, .1290, .0335), (.80, .010, .0470, .420, .1400, .0330), (.88, -.005, .0800, .410, .1530, .0325), (1., .010, .1650, .405, .1800, .0345)]
FILZ = [(0, 1.000, .024, 1.000, .030, .004), (.05, .985, .0125, .990, .049, .029), (.12, .940, .0110, .955, .0610, .0420), (.24, .840, .0110, .860, .0690, .0510), (.38, .700, .0110, .730, .0780, .0535), (.52, .500, .0110, .600, .0900, .0490),
    (.66, .250, .0110, .505, .1020, .0440), (.78, .040, .0130, .455, .1100, .0420), (.86, -.010, .0300, .440, .1140, .0415), (1., -.005, .0780, .425, .1180, .0425)]
def _bau(h, side, L, heel, xm, z0, form, sohle, absatz, mats, socke, kragen):
    """one shoe around the foot bones: list of (verts, faces, uv-like 'ruhe', material)"""
    sx = 1 if side == 'L' else -1; n, m = 60, 40; K = _kurve([(k[0]/form[-1][0], *k[1:]) for k in form], n); K[:, 4] = np.maximum(K[:, 4], .001); ph = np.linspace(0, 2*np.pi, m, endpoint=False); out = []
    mitte = lambda q: -sx*.0085*np.clip((q-.45)/.55, 0, 1)**1.5+sx*.003*np.clip(1-np.abs(q-.6)/.25, 0, 1)      # toe turns to the inner side
    welt = lambda x, q, z: np.stack([sx*xm+x+mitte(q), heel-q*L, z0+z], -1)
    c, s_ = np.cos(ph), np.sin(ph); e = np.where(c < 0, 3.6, 2.15); cc = np.sign(c)*np.abs(c)**(2/e); ss = np.sign(s_)*np.abs(s_)**(2/e)
    G = np.array([welt(ss*k[4], (k[0]+k[2])/2+cc*(k[2]-k[0])/2, (k[1]+k[3])/2+cc*(k[3]-k[1])/2) for k in K]); al = np.r_[0, np.cumsum(np.linalg.norm(np.diff((K[:, :2]*[L, 1]+K[:, 2:4]*[L, 1])/2, axis=0), axis=1))]
    rg = np.linalg.norm(np.roll(G, -1, 1)-G, axis=2); bo = np.concatenate([np.zeros((n, 1)), np.cumsum(rg, 1)[:, :-1]], 1); bo = np.where(np.arange(m) <= m//2, bo, bo-rg.sum(1)[:, None])      # true arc from the middle of the instep, so that the check does not run together at the toe
    um = np.stack([bo, np.broadcast_to(al[:, None], (n, m)), np.zeros((n, m))], -1)
    def netz(G, U, mat, zu=True, deckel=False):
        a, b = G.shape[:2]; i = np.arange(a*b).reshape(a, b); j = np.roll(i, -1, 1) if zu else i[:, 1:]; i_ = i if zu else i[:, :-1]; F = np.stack([i_[:-1], j[:-1], j[1:], i_[1:]], -1).reshape(-1, 4).tolist()
        if deckel: F += [i[0].tolist()[::-1], i[-1].tolist()]
        out.append((G.reshape(-1, 3), F, U.reshape(-1, 3), mat))
    netz(G, um, mats[0], deckel=True)
    # sole: outline a little outside the upper, thin in front, heel block behind
    q = np.linspace(-.012, 1.012, 48); u = np.clip((q+.012)/1.024, 0, 1); wi = np.interp(q, [-.012, .02, .08, .25, .45, .68, .84, .94, .985, 1.012], [.006, .0195, .0275, .0290, .0305, .0395, .0385, .0285, .0180, .004])*(1.22 if absatz == 0 else 1.0); wi = np.convolve(np.pad(wi, 2, 'edge'), [.1, .2, .4, .2, .1], 'valid')
    rand = np.r_[np.arange(48), np.arange(48)[::-1]]; seit = np.r_[np.ones(48), -np.ones(48)]; hoch = np.interp(q, [0, .28, .52, .70, 1.], [absatz, absatz*.86, absatz*.22, 0, 0]); spitze = .006*np.clip((q-.82)/.18, 0, 1)**2
    def platte(zu_, zo, br, mat, lo=0, hi=48):
        r = np.r_[np.arange(lo, hi), np.arange(lo, hi)[::-1]]; se = np.r_[np.ones(hi-lo), -np.ones(hi-lo)]; R_ = []
        for z, b in ((zu_, br-.0012), (zu_+.0012, br), (zo-.0012, br), (zo, br-.0012)): R_.append(welt(se*(wi[r]+b), q[r], z[r]))
        R_ = np.array(R_); netz(R_, R_, mat, deckel=True)
    platte(hoch+spitze, hoch+spitze+sohle, .0022, mats[1])
    if absatz: hi = int(np.searchsorted(q, .265)); platte(np.zeros(48), hoch+.0015, .0012, mats[1], 0, hi)
    top = G[-1]; cen = top.mean(0)
    if kragen:      # plush edge around the opening
        r_ = .0078; T = np.roll(top, -1, 0)-np.roll(top, 1, 0); T /= np.linalg.norm(T, axis=1)[:, None]; A_ = top-cen; A_ -= (A_*T).sum(1)[:, None]*T; A_ /= np.linalg.norm(A_, axis=1)[:, None]; B_ = np.cross(T, A_); w = np.linspace(0, 2*np.pi, 14, endpoint=False)
        netz(np.array([[top[i]+r_*(math.cos(x)*A_[i]+math.sin(x)*B_[i]) for i in range(m)] for x in np.r_[w, w[0]]]), np.zeros((15, m, 3)), mats[2])
    if socke:       # sock from inside the shoe up under the trousers
        zz = np.linspace(.055, .24, 26); my = np.interp(zz, [.05, .10, .16, .30], [.30, .235, .20, .20]); ry = np.interp(zz, [.05, .10, .16, .22, .30], [.060, .052, .043, .038, .036]); rx = np.interp(zz, [.05, .10, .16, .22, .30], [.031, .034, .034, .031, .030] if kragen else [.022, .024, .029, .031, .030]); ry = ry if kragen else np.minimum(ry, np.interp(zz, [.05, .165, .19], [.034, .040, .06]))
        S_ = np.array([welt(np.sin(ph)*b, my_-np.cos(ph)*a/L, np.full(m, z)) for z, my_, a, b in zip(zz, my, ry, rx)]); netz(S_, np.stack([np.broadcast_to((ph-np.pi)*.036, (26, m)), np.broadcast_to(zz[:, None], (26, m)), np.zeros((26, m))], -1), socke)
    return out
def neue_schuhe(h, wahl):
    """replaces the soft kit shoes by modelled ones; wahl(side) -> keyword arguments of _bau"""
    alt = h.parts.pop('shoes'); v = _co(alt.data); z0 = float(v[:, 2].min()); V, F, U, M, MI, SE = [], [], [], [], [], []; n = 0
    for side in 'LR':
        s = v[(v[:, 0] > 0) == (side == 'L')]; k = wahl(side); f = s[s[:, 2] < z0+.03]; xm = abs(f[:, 0].mean()); heel = f[:, 1].max()+.004
        for a, b, c, m in _bau(h, side, heel=heel, xm=xm, z0=z0, **k):
            if m not in M: M.append(m)
            V.append(a); U.append(c); F += [[i+n for i in x] for x in b]; MI += [M.index(m)]*len(b); SE += [side]*len(a); n += len(a)
    V = np.vstack(V); me = bpy.data.meshes.new(h.name+'_schuhe'); me.from_pydata(V.tolist(), [], F); [me.materials.append(m) for m in M]; me.polygons.foreach_set('material_index', MI); me.polygons.foreach_set('use_smooth', [True]*len(F))
    a = me.attributes.new('ruhe', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.vstack(U).astype('f4').ravel()); ob = bpy.data.objects.new(h.name+'_schuhe', me); h.col.objects.link(ob); ob.parent = alt.parent; ob.matrix_parent_inverse = alt.matrix_parent_inverse.copy(); ob.matrix_basis = alt.matrix_basis.copy()
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    w = np.clip((V[:, 2]-z0-.105)/.07, 0, 1); w = w*w*(3-2*w); G = {(b, s): ob.vertex_groups.new(name=f'{b}.{s}') for b in ('foot', 'lowerleg02') for s in 'LR'}
    for i, (x, s) in enumerate(zip(w, SE)): G['foot', s].add([i], float(1-x), 'REPLACE'); G['lowerleg02', s].add([i], float(x), 'REPLACE')
    for m in alt.modifiers:
        if m.type == 'ARMATURE': q = ob.modifiers.new('rig', 'ARMATURE'); q.object = m.object; q.use_deform_preserve_volume = m.use_deform_preserve_volume
    q = ob.modifiers.new('subsurf', 'SUBSURF'); q.levels = 0; q.render_levels = 1; h.parts['shoes'] = ob; bpy.data.objects.remove(alt)
def _leder(name, farbe, rough, falten=.0009):
    m = W.leather_mat(name, farbe, rough=rough, grain=1400, depth=.00009, wear=.10, coat=.25); return m
def _socke(name, farbe):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = W._NT(m); p = N.p; at = N.n('Attribute', attribute_name='ruhe'); s = N.n('SeparateXYZ'); N.l(at.outputs['Vector'], s.inputs[0]); r = N.math('SINE', N.math('MULTIPLY', s.outputs[0], 2*math.pi/.0026)); b = N.n('Bump'); b.inputs['Distance'].default_value = .0004; N.l(r, b.inputs['Height']); N.l(b.outputs[0], p.inputs['Normal'])
    p.inputs['Base Color'].default_value = (*farbe, 1); p.inputs['Roughness'].default_value = .95; p.inputs['Sheen Weight'].default_value = .3; return m
def _plusch(name, farbe):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = W._NT(m); p = N.p; t = N.n('TexCoord'); n = N.n('TexNoise'); n.inputs['Scale'].default_value = 420; n.inputs['Detail'].default_value = 4; N.l(t.outputs['Object'], n.inputs['Vector']); N.l(N.mix(N.ss(.35, .65, n.outputs[0]), tuple(x*.6 for x in farbe), farbe), p.inputs['Base Color'])
    b = N.n('Bump'); b.inputs['Distance'].default_value = .003; N.l(n.outputs[0], b.inputs['Height']); N.l(b.outputs[0], p.inputs['Normal']); p.inputs['Roughness'].default_value = 1.; p.inputs['Sheen Weight'].default_value = .8; return m
def lena_schuhe(h):
    so = W.leather_mat('schuh_sohle', (.016, .013, .011), rough=.55, grain=300, depth=.0001); S_ = _socke('socke_lena', (.012, .012, .014)); C = dict(L=_leder('schuh_schwarz', (.0075, .0075, .0085), .24), R=_leder('schuh_braun', (.175, .062, .020), .30)); br = W.leather_mat('schuh_sohle_braun', (.060, .028, .012), rough=.5, grain=300, depth=.0001)
    neue_schuhe(h, lambda s: dict(L=.252, form=STIEFEL[:-1] if h.sit else STIEFEL, sohle=.0085, absatz=.024, mats=(C[s], so if s == 'L' else br), socke=S_, kragen=False))
def _karo(name):
    """felt with a wide brown-red check, laid along the shoe (attribute 'ruhe': around, along)"""
    m = bpy.data.materials.new(name); m.use_nodes = True; N = W._NT(m); p = N.p; at = N.n('Attribute', attribute_name='ruhe'); s = N.n('SeparateXYZ'); N.l(at.outputs['Vector'], s.inputs[0]); x, y, z = s.outputs
    u = x; v = y; T = .036
    band = lambda q, o, w: N.math('LESS_THAN', N.math('ABSOLUTE', N.math('SUBTRACT', N.math('FRACT', N.math('ADD', N.math('DIVIDE', q, T), o)), .5)), w)
    A = N.math('MULTIPLY', N.math('ADD', band(u, 0, .24), band(v, 0, .24)), .5); col = N.mix(A, (.36, .20, .085), (.13, .022, .016))
    th = N.math('MAXIMUM', band(u, .5, .035), band(v, .5, .035)); col = N.mix(N.math('MULTIPLY', th, .8), col, (.62, .50, .30))
    n = N.n('TexNoise'); n.inputs['Scale'].default_value = 900; n.inputs['Detail'].default_value = 3; N.l(at.outputs['Vector'], n.inputs['Vector']); col = N.mix(N.math('MULTIPLY', n.outputs[0], .35), col, (.09, .05, .03))
    b = N.n('Bump'); b.inputs['Distance'].default_value = .0012; b.inputs['Strength'].default_value = .8; N.l(n.outputs[0], b.inputs['Height']); N.l(b.outputs[0], p.inputs['Normal']); N.l(col, p.inputs['Base Color']); p.inputs['Roughness'].default_value = .95; p.inputs['Sheen Weight'].default_value = .5; return m
def viktor_hausschuhe(h):
    fe = _karo('filz_karo'); so = W.leather_mat('filz_sohle', (.050, .036, .024), rough=.85, grain=300, depth=.0002)
    neue_schuhe(h, lambda s: dict(L=.300, form=FILZ, sohle=.0145, absatz=0, mats=(fe, so, _P['p']), socke=_P['s'], kragen=bool(h.sit))) if _P.update(p=_plusch('filz_kragen', (.62, .50, .34)), s=_socke('socke_viktor', (.020, .022, .030))) is None else 0
_P = {}
def _fuesse():
    """set_pose(.., foot_L=(x, y, turn), foot_R=..): own place of the feet for one pose"""
    import motion; P_, L_ = motion._params, motion._lower; cur = [{}]
    def params(h, i): cur[0] = h._mo.pose[i]['over'] if i >= 0 else {}; return P_(h, i)
    def lower(h, r, q, seat): return L_(h, r, dict(q, **{k: v for k, v in cur[0].items() if k.startswith('foot_')}), seat) if not r['sit'] else sitz(h, r, dict(q, **{k: v for k, v in cur[0].items() if k.startswith('foot_')}), seat)
    def sitz(h, r, q, seat):
        L_(h, r, q, seat)
        if h.key == 'lena':      # the kit lets short legs hang a little above the floor: here the soles stand on it
            P = motion.Poser(h)
            for S_ in 'LR': x, y, yaw = q['foot_'+S_]; r['feet'][S_] = (Vector((x, y, P.head('foot.'+S_).z+h.spec.get('sole', .022))), motion._axis('Z', yaw).to_quaternion(), r['feet'][S_][2])
    motion._params, motion._lower = params, lower
_fuesse()
_A = AC.actor
def actor(key, outfit=None, **k):
    h = _A(key, outfit, **k)
    if key == 'lena': lena_schuhe(h)
    if key == 'viktor': viktor_hausschuhe(h)
    return h
AC.actor = actor
# ------------------------------------------------------------------ close-ups
def szene(variant, leute, cam, exp=0., haar=False):
    """leute = [(key, outfit, mark, pose, over)], cam = (loc, target, frame height at target, fstop)"""
    import common, motion, hair; common.reset(); s = dict(set='buero', variant=variant); m, S = film.build_set(s); H = {}; sc = bpy.context.scene
    for key, out, mark, pose, over in leute:
        h = AC.actor(key, out, pose='sitzt' if mark[4] == 'sit' else 'steht', hair=haar); AC.place(h, mark); motion.idle(h, 0, 90, seed=4); motion.set_pose(h, pose, 0, blend=0, **over); H[key] = h
    l, t, hh, fs = cam; l, t = Vector(l), Vector(t); d = (t-l).length; common.camera(l, t, 36*d/hh, fs); film.post_off(sc); return S, H, film.grade(sc, s, S.get('exposure', 0))+exp
def beinlicht(ziel, von, kraft=9, gr=.9, farbe=(1, .95, .88)): import common; o = common.area(Vector(ziel)+Vector(von), ziel, gr, kraft, farbe, 'bein'); o.visible_camera = False; return o
SITZ = {}
def b_s1(): return szene('buero', [('lena', 'buero', (-1.42, .42, 0, 8, 'stand'), 'steht', {})], ((-1.15, -.98, .38), (-1.412, .33, .105), .74, 5.6), exp=.45)+([(-1.4, .36, .15)],)
def b_s22():
    q = szene('buero', [('lena', 'buero', (-2.25, -1.90, 0, 42, 'stand'), 'steht', {}), ('viktor', 'anzug', (-1.70, -1.90, 0, -42, 'stand'), 'steht', {})], ((-1.945, -3.65, 1.10), (-1.945, -1.98, .06), 1.62, 5.6), exp=.45); return q+([(-1.98, -1.9, .1)],)
def b_s4():
    """under the second desk: the brown shoe slides behind the black one"""
    q = szene('buero', [('lena', 'buero', (.75, 5.13, .47, 0, 'sit'), 'sitzt', dict(foot_L=(.075, -.44, 8), foot_R=(-.115, -.47, -8)))], ((.47, 3.30, .20), (.755, 4.66, .080), .65, 5.6), exp=.6); import motion
    motion.set_pose(q[1]['lena'], 'sitzt', 14, blend=16, foot_L=(.060, -.46, 6), foot_R=(-.050, -.37, 4)); return q+([(.75, 4.6, .15)],)
def b_s16():
    """beside the big desk: Viktor's chair rolls back, the slippers come into the light"""
    q = szene('abend', [('viktor', 'anzug', (0, .78, .47, 0, 'sit'), 'haende_tisch', {})], ((-1.55, 1.30, .58), (-.02, .64, .15), 1.04, 4.)); h = q[1]['viktor']; bpy.context.view_layer.update()
    st = [o for o in bpy.data.objects if o.type == 'MESH' and 'chair' in o.name.lower() and abs((sum((o.matrix_world @ Vector(c) for c in o.bound_box), Vector())/8-Vector((0, .8, .5))).length) < .35]; print('Stuhl:', [o.name for o in st])
    for o in [h.rig]+st:
        o.location.y += .075*(o is not h.rig)          # castors behind the heels
        for f, d in ((0, 0), (16, 0), (22, .05), (30, .24), (38, .36), (44, .385)): o.location.y += d; o.keyframe_insert('location', frame=f); o.location.y -= d
    return q+([(0, .8, .15)],)
def b_s20():
    q = szene('buero', [('jonas', 'drinnen', (-1.42, .42, 0, 14, 'stand'), 'steht', {}), ('karim', 'buero', (-.98, 1.75, 0, 40, 'stand'), 'handy_schauen', {})], ((-1.22, -1.75, 1.42), (-1.36, .40, 1.40), 1.06, 4.), haar=True); import motion
    h = q[1]['jonas']; motion.emotion(h, 'verlegen', 0, 1., blend=0); motion.look(h, AC.eyes(h)+Vector((.7, -1, -.15)), 0, blend=0); aufdruck(h)
    S = importlib.import_module('set_buero'); S.light_actor(AC.eyes(h)-Vector((0, 0, .08)), 14, Vector((-1.22, -1.75, 1.42)), 'buero', strength=.65); return q+([],)
def aufdruck(h):
    """a silly bear on the t-shirt, fixed to the rest shape of the cloth"""
    from PIL import Image, ImageDraw, ImageFont; p = f'{film.W}/{SLUG}/baer.png'; os.makedirs(os.path.dirname(p), exist_ok=True); im = Image.new('RGBA', (1000, 1000), (230, 90, 130, 0)); d = ImageDraw.Draw(im); br, he, sw = (150, 86, 40, 255), (232, 190, 140, 255), (35, 22, 16, 255)
    for x in (270, 730): d.ellipse([x-120, 60, x+120, 300], fill=br); d.ellipse([x-65, 115, x+65, 245], fill=he)
    d.ellipse([180, 100, 820, 700], fill=br); d.ellipse([340, 380, 660, 650], fill=he); d.ellipse([440, 400, 560, 480], fill=sw); d.arc([400, 450, 500, 580], 10, 170, fill=sw, width=14); d.arc([500, 450, 600, 580], 10, 170, fill=sw, width=14)
    for x in (380, 620): d.ellipse([x-34, 290, x+34, 358], fill=sw); d.ellipse([x-6, 300, x+16, 322], fill=(255, 255, 255, 255))
    for x in (270, 730): d.ellipse([x-48, 430, x+48, 500], fill=(235, 120, 140, 255))
    F = ImageFont.truetype(film.ROOT+'/assets/fonts/Montserrat-900.ttf', 118); [d.text((500, y), t, font=F, fill=(214, 40, 92, 255), anchor='mm') for y, t in ((780, 'MAMAS'), (905, 'BÄRCHEN'))]; im.save(p)
    o = h.parts['top']; me = o.data; c = _co(me).copy(); a = me.attributes.new('ruhe', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', c.ravel()); vorn = c[:, 1] < np.median(c[:, 1]); mx = float(c[:, 2].max()); print('top rest', c.min(0), c.max(0))
    m = o.active_material; N = W._NT(m); at = N.n('Attribute', attribute_name='ruhe'); s = N.n('SeparateXYZ'); N.l(at.outputs['Vector'], s.inputs[0]); G = .25; zm = mx-.24
    u = N.math('ADD', N.math('DIVIDE', s.outputs[0], G), .5); v = N.math('ADD', N.math('DIVIDE', N.math('SUBTRACT', s.outputs[2], zm), G), .5); k = N.n('CombineXYZ'); N.l(u, k.inputs[0]); N.l(v, k.inputs[1]); t = N.n('TexImage', extension='CLIP'); t.image = bpy.data.images.load(p); N.l(k.outputs[0], t.inputs[0])
    f = N.math('MULTIPLY', t.outputs['Alpha'], N.math('LESS_THAN', s.outputs[1], float(np.median(c[:, 1])))); i = N.p.inputs['Base Color']; alt = i.links[0].from_socket if i.links else tuple(i.default_value); N.l(N.mix(f, alt, t.outputs['Color']), i)
B = dict(s1=b_s1, s4=b_s4, s16=b_s16, s20=b_s20, s22=b_s22)
def bild(sid, res=720, spp=32, frames=None, out=None):
    import common; S, H, ex, L = B[sid](); [beinlicht(p, (-.8, -1.3, 1.3)) for p in L]; ziel = f'{R}/inserts/{SLUG}'; os.makedirs(ziel, exist_ok=True)
    for f in frames or [0]:
        bpy.context.scene.frame_set(f); common.render(out or f'{film.W}/{SLUG}/{sid}_{f:04d}.png', res, res*16//9, spp, 0, exposure=ex)
def probe(out):
    import common, cast; common.reset()
    for k, x in (('lena', -.22), ('viktor', .22)):
        h = cast.build_body(k); h.proxy('shoes_shoes03' if k == 'lena' else 'shoes_shoes01', 'shoes'); (lena_schuhe if k == 'lena' else viktor_hausschuhe)(h); h.body.hide_render = True; h.rig.location.x = x*1.5; h.rig.rotation_euler = (0, 0, .5 if x < 0 else -.5)
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, 0, -.022)); bpy.context.object.data.materials.append(common.simple_mat('b', color=(.12, .12, .13, 1), rough=.9)); common.hdri('monochrome_studio_02_1k.hdr', .7); common.area((-1, -1.4, 1.2), (0, -.1, 0), .8, 25)
    for i, l in enumerate(((0, -1.5, .55), (0, 1.5, .6), (1.6, -.7, .3))): common.camera(l, (0, -.08 if i < 2 else -.1, .06), 62 if i < 2 else 80); common.render(out+f'{i}.png', 760, 380, 12)
if __name__ == '__main__':
    if sys.argv[1] == 'probe': probe(sys.argv[2]); sys.exit()
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=', 1) for a in sys.argv[1:] if '=' in a); fr = O.pop('frames', None); out = O.pop('out', None); O = {k: int(v) for k, v in O.items()}
    if fr and fr != 'mid': fr = [int(x) for x in fr.split(',')]
    if A[0] == 'enden':       # test frames near the start and the end of every shot
        e = film.load(SLUG)
        for s in e['shots']:
            if s['type'] != 'insert' and (len(A) < 2 or s['id'] in A[1:]): a, b = film.frames(e, s); film.actors(e, [s['id']], fr=[4, (b-a)//2//2*2, (b-a-4)//2*2], out=out, **O)
    elif A[0] == 'actors': film.actors(film.load(SLUG), A[1:], fr=fr, out=out, **O)
    elif A[0] == 'fertig':      # final close-ups -> inserts/<slug>
        import cv2; D = f'{R}/inserts/{SLUG}'; T = f'{film.W}/{SLUG}'; F = dict(s4=[0]+list(range(12, 34, 3)), s16=[0]+list(range(14, 46)))
        for k in A[1:] or list(B):
            bild(k, frames=F.get(k), res=720 if k in F else 1080, spp=36)
            for f in F.get(k, []): os.makedirs(f'{D}/{k}', exist_ok=True); cv2.imwrite(f'{D}/{k}/{f:04d}.jpg', cv2.imread(f'{T}/{k}_{f:04d}.png'), [1, 93])
            cv2.imwrite(f'{D}/{k}.jpg', cv2.imread(f'{T}/{k}_{F.get(k, [0])[-1]:04d}.png'), [1, 93])
    else: bild(A[1], frames=fr, out=out, **O)
