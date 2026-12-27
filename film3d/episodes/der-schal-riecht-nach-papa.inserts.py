"""Own close-ups of this film. From film3d/:  python3 episodes/der-schal-riecht-nach-papa.inserts.py [s5 s6 ..] [w=720] [spp=28] [out=dir]      still
 ... film=1 [spp=14] [nur=0,20,40]      moving: inserts/<slug>/<shot>/NNNN.jpg over the whole length of the shot (every 2nd frame at 24 fps)"""
import sys, os, math, json, time, traceback
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props_bewegt as V, wardrobe as W; import props as p, props_gfx as G, props_regie as Q, props_insert as I, props_dinge as D, innen, inserts
from props import MB, pbr, lay, graphic, rx, ry, rz
SL = 'der-schal-riecht-nach-papa'; BLAU = '#38536b'
def schal(S, x, y, z, yaw=0., boden=None, seed=1, b=.150, l=1.12, hoch=0., bild=-1):
    """the knitted scarf put down loosely: cloth simulation (falls in folds onto `boden`, default the table z = 0), same rib knit as the worn one (people_schal); cached in cache/"""
    from wardrobe import _grid_faces; vx = .0075; n, m = int(b/vx), int(l/vx); u = (np.arange(n)/(n-1)-.5)*b; t = np.arange(m)/(m-1)*l; f = f'{R}/cache/schal_liegend_{seed}_{n}_{m}_{"t" if boden is None else boden.name}{int(hoch*100)}c.npz'
    F = _grid_faces(n, m); uv = np.array([(i*vx, j*vx) for i in range(n) for j in range(m)]); g = np.random.default_rng(seed); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z')
    if os.path.exists(f): AL = np.load(f)['q'].astype(float)
    else:
        A, H = .150, .030; ph = t/(2*A+H)*1.0; k = np.floor(ph); fr = ph-k; Y = np.where(k % 2 == 0, -A+2*A*np.clip(fr*1.15, 0, 1), A-2*A*np.clip(fr*1.15, 0, 1)); Z = hoch+.015+(k+np.clip((fr-.85)/.15, 0, 1))*H        # accordion that sinks down
        sh = g.normal(0, .010, int(k.max())+2); kk = np.clip(ph, 0, k.max()+1); sx = np.interp(kk, np.arange(len(sh)), sh); dr = np.interp(kk, np.arange(len(sh)), g.normal(0, .07, len(sh)))
        P = np.array([(sx[j]+u[i]*math.cos(dr[j]), Y[j]+u[i]*math.sin(dr[j]), Z[j]+.004*math.sin(u[i]*40+j*.05)) for i in range(n) for j in range(m)]); me = bpy.data.meshes.new('sl'); me.from_pydata(P.tolist(), [], F); o = bpy.data.objects.new('sl', me); S.col.objects.link(o); o.matrix_world = M; sc = bpy.context.scene
        if boden is None: b_ = MB(1); b_.box((0, 0, -.05), (2, 2, .1), p.black()); st = b_.obj('st', S.col)
        else: st = boden
        cm0 = st.modifiers.new('c', 'COLLISION'); st.collision.thickness_outer = .003; st.collision.cloth_friction = 20; st.collision.damping = .9
        cm = o.modifiers.new('cloth', 'CLOTH'); s = cm.settings; q = W.CLOTH['scarf']; s.quality = 8; s.mass = q['mass']; s.tension_stiffness = s.compression_stiffness = q['tension']; s.shear_stiffness = q['shear']; s.bending_stiffness = q['bend']; s.air_damping = 4
        c = cm.collision_settings; c.collision_quality = 4; c.distance_min = .003; c.use_self_collision = True; c.self_distance_min = .0055; c.friction = 15; c.self_friction = 15; N = 55; cm.point_cache.frame_end = N; sc.frame_start = 1; sc.frame_end = N
        AL = []
        for q in range(1, N+1): sc.frame_set(q); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; AL.append(np.array([v.co for v in e.vertices]))
        AL = np.array(AL); bpy.data.objects.remove(o); (bpy.data.objects.remove(st) if boden is None else st.modifiers.remove(st.modifiers['c'])); sc.frame_set(1); np.savez_compressed(f, q=AL.astype('f4'))
    Vx = AL[bild]; me = bpy.data.meshes.new('schal'); me.from_pydata(Vx.tolist(), [], F); ul = me.uv_layers.new(name='UVMap'); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); ul.data.foreach_set('uv', uv[vi].ravel()); me.polygons.foreach_set('use_smooth', [True]*len(F)); o = bpy.data.objects.new('schal', me); S.col.objects.link(o); o.matrix_world = M
    i_, j_ = np.divmod(np.arange(n*m), m); hd = np.minimum(np.minimum(i_, n-1-i_), np.minimum(j_, m-1-j_))*vx; W._attr(me, 'hem_d', hd.astype(float)); W._attr(me, 'seam_d', np.full(n*m, 9.)); h = type('H', (), dict(name='lieg')); import people_schal as PS; mt = PS._mat(h, PS.BLAU); me.materials.append(mt)
    q = o.modifiers.new('solid', 'SOLIDIFY'); q.thickness = .0046; q.offset = 0; q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2
    zz = [(i, e, d, .045+g.normal(0, .004), g.normal(0, .004), g.normal(0, .003)) for e, d in ((0, -1), (m-1, 1)) for i in range(n)]; w = np.linspace(0, 1, 9)[:, None]; name = [None]
    def fransen(P):      # fringes at the two ends, hanging down to what lies below
        if name[0]: bpy.data.objects.remove(bpy.data.objects[name[0]])
        Q_ = P.reshape(n, m, 3); fr = MB(3)
        for i, e, d, L, ax, ay in zz: c = Q_[i, e]; r = c-Q_[i, e-d*4]; r = r/(np.linalg.norm(r)+1e-9); r[2] = min(r[2], 0); K = c+r*w*L+np.c_[ax*w, ay*w, 0*w]; K[:, 2] = np.maximum(c[2]-w[:, 0]**1.5*min(.03, max(c[2]-.003, 0)), .002 if boden is None else -9); fr.tube(K, .0017, mt, 7)
        fo = fr.obj('fransen', S.col); fo.matrix_world = M; W._attr(fo.data, 'hem_d', np.full(len(fo.data.vertices), .05)); W._attr(fo.data, 'seam_d', np.full(len(fo.data.vertices), 9.)); name[0] = fo.name
    def zeig(q): q = min(max(q, 0), len(AL)-1.001); a = int(q); P = AL[a]*(1-q+a)+AL[a+1]*(q-a); me.vertices.foreach_set('co', P.astype('f4').ravel()); me.update(); fransen(P)
    fransen(Vx); S.zeig = zeig; bpy.context.view_layer.update(); return o
def laub(S, d=.75):
    """leaves of a plant between sun and table: never in the picture, only their moving shadow"""
    so = next((o for o in S.col.objects if o.type == 'LIGHT' and o.data.type == 'SUN'), None)
    if so is None: return lambda f: None
    R_ = so.matrix_world.to_3x3() if so.matrix_world.to_3x3() != Matrix.Identity(3) else so.rotation_euler.to_matrix(); g = np.random.default_rng(11); L = []; m = p.black()
    for i in range(16):
        b = MB(1); t = np.linspace(0, 2*np.pi, 25); q = np.linspace(0, 1, 5); a_, b_ = .040+g.random()*.022, .015+g.random()*.008; b.grid(np.stack([np.outer(q, np.cos(t))*a_+a_, np.outer(q, np.sin(t))*b_, np.outer(q, 0*t)], -1), m, None, True); o = b.obj('blatt', S.col); o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
        L.append((o, Vector((g.uniform(-.20, .20), g.uniform(-.17, .17), 0)), g.uniform(0, 6.28), g.uniform(0, 6.28), g.uniform(.7, 1.3)))
    def f_(f):
        t = f/24
        for o, c, a, ph, k in L: s_ = .016*math.sin(2.1*t+c.x*7)+.007*math.sin(4.3*t*k+ph); o.matrix_world = R_.to_4x4() @ Matrix.Translation((c.x+s_, c.y+.5*s_, d)) @ Matrix.Rotation(a+.22*math.sin(3.1*t*k+ph), 4, 'Z')
    f_(0); return f_
def s5(S, d):
    """Emil's own week plan, felt pen; the draught lifts it a little"""
    img = graphic('zettel', text='Montag:\nPapa weg\n\nFreitag:\nPAPA DA!', farbe='weiss', font='hand7', tinte=(28, 60, 140), seed=3); S.blatt = Q.blatt(S, img, .15, {}, yaw=4, pitch=64, breite=.178, curl=.003, wave=.0012); S.laub = laub(S)
def b5(S, d, rec):
    o = S.blatt; M = np.array(o.matrix_world); L0 = np.empty(len(o.data.vertices)*3, 'f4'); o.data.vertices.foreach_get('co', L0); L0 = L0.reshape(-1, 3).astype(float); W0 = L0 @ M[:3, :3].T+M[:3, 3]; y0, y1 = W0[:, 1].min(), W0[:, 1].max(); x0, x1 = W0[:, 0].min(), W0[:, 0].max(); v = (W0[:, 1]-y0)/(y1-y0); u = (W0[:, 0]-x0)/(x1-x0)
    def set_(f):
        S.laub(f); t = f/24; w1 = (.5-.5*math.cos(2*math.pi*t/1.7))*(.75+.25*math.sin(1.3*t)); k = np.clip((v+.45*u-.55)/.9, 0, 1)**1.8; P = W0.copy(); P[:, 2] += .030*w1*k+.0025*k*(1+np.sin(9*v-7*t)); P[:, 1] -= .008*w1*k; o.data.vertices.foreach_set('co', ((P-M[:3, 3]) @ np.linalg.inv(M[:3, :3]).T).astype('f4').ravel()); o.data.update()
    return V.schritte((0, LEN['s5'], 2)), set_, None
def s6(S, d):
    """the scarf lies folded on a child's pillow"""
    bpy.data.objects.remove(bpy.data.objects['tisch']); la = innen.fabric('laken', '#cfd8e2', 'fabric.linen', 3., .5, .6, .2, 0, .8); bz = innen.fabric('bezug', '#e8e4da', 'fabric.linen', 3., .5, .6, .2, 0, .8, pattern=('stripe', '#7f9bb8', .030, .22))
    b = MB(2); x, y = np.meshgrid(np.linspace(-.8, .8, 160), np.linspace(-.7, .8, 160), indexing='ij'); z = -.055+.006*np.sin(x*9+y*4)*np.sin(y*7-x*3)+.004*np.sin(x*23-y*11); b.grid(np.stack([x, y, z], -1), la, np.stack([x, y], -1), True); b.obj('laken', S.col)
    k = MB(3); innen.soft(k, (0, .05, .010), (.62, .42, .10), bz, r=.045, puff=(.0, .0, .035), n=40, wob=.004, seed=2, sag=lambda P: P-np.stack([0*P[..., 0], 0*P[..., 0], .046*np.exp(-((P[..., 0]/.17)**2+((P[..., 1])/.11)**2))*(P[..., 2] > 0)], -1)); ki = k.obj('kissen', S.col); schal(S, 0, .045, .100, yaw=72, boden=ki, hoch=.03); S.laub = laub(S); Q.kam(S, (.035, .035, .075), .42, 42, 7, 85, .10)
def b6(S, d, rec):
    def set_(f): S.zeig(20); S.laub(f)      # lies still, only the shadow of the leaves moves
    return V.schritte((0, LEN['s6'], 2)), set_, None
def flasche(S, x, y, yaw=0., aufkleber=False):
    """square shoulder bottle, blue glass, silver cap, paper label"""
    b = MB(2); gl = p.glass('flasche_blau', (.30, .52, .92)); fl = p.glass('wasser_blau', (.10, .30, .80)); sil = p.steel(); W_, T_, H_ = .056, .030, .098
    p.lathe(b, [(.0085, H_-.002), (.0085, H_+.008), (.0112, H_+.008), (.0118, H_+.010), (.0118, H_+.030), (.0108, H_+.032), (0, H_+.032)], (0, 0, 0), sil, 64); o = b.obj('flasche', S.col); k = MB(2); k.box((0, 0, H_/2), (W_, T_, H_), gl); k = k.obj('korpus', S.col); q = k.modifiers.new('b', 'BEVEL'); q.width = .0085; q.segments = 20; [setattr(f, 'use_smooth', True) for f in k.data.polygons]
    im = etikett(); e = MB(1); w, h = .040, .042; X, Z = np.meshgrid(np.linspace(-w/2, w/2, 8), np.linspace(0, h, 8), indexing='ij'); e.grid(np.stack([X, np.full_like(X, -T_/2-.0004), Z+.015], -1), p.imgmat(im, 'karte'), np.stack([X/w+.5, Z/h], -1), True); L = [o, k, e.obj('etikett', S.col)]
    if aufkleber:
        a = MB(1); r = .0155; n = 48; t = np.linspace(0, 2*np.pi, n+1); q = np.linspace(0, 1, 6); X = (np.outer(q, np.cos(t))*r); Z = np.outer(q, np.sin(t))*r; a.grid(np.stack([X+.0115, np.full_like(X, -T_/2-.0009), Z+.0168], -1), p.imgmat(sticker(), 'karte'), np.stack([X/(2*r)+.5, Z/(2*r)+.5], -1), True); L.append(a.obj('sticker', S.col))
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z')
    iw, it = W_/2-.0045, T_/2-.0045; fb = MB(1); fb.box((0, 0, .038), (2*iw, 2*it, .067), fl); fo = fb.obj('fluessig', S.col); L.append(fo); q = fo.modifiers.new('b', 'BEVEL'); q.width = .003; q.segments = 3
    fv = np.array([v.co for v in fo.data.vertices]); ob_ = fv[:, 2] > .05
    def schwapp(f, a0, tau=2.0):
        t = f/24; a = a0*math.exp(-t/tau)*math.cos(2*math.pi*1.9*t); P = fv.copy(); P[ob_, 2] += fv[ob_, 0]*math.tan(math.radians(a)); fo.data.vertices.foreach_set('co', P.astype('f4').ravel()); fo.data.update()
    S.schwapp = schwapp
    for q in L: q.matrix_world = M
    bpy.context.view_layer.update()
def _bild(n, w, h, bg, texte):
    from PIL import Image, ImageDraw; import props_texte as X; im = Image.new('RGB', (w, h), bg); dr = ImageDraw.Draw(im); [dr.text((w/2, y), t, font=X.F('inter7', s), fill=f, anchor='mm') for t, y, s, f in texte]; f = f'{R}/cache/gfx/{SL}_{n}.png'; os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f); return f
def etikett(): return _bild('etikett', 880, 1040, (236, 232, 220), [('RASIER-', 300, 170, (16, 40, 84)), ('WASSER', 480, 170, (16, 40, 84)), ('klassisch herb', 700, 84, (90, 88, 84)), ('100 ml', 860, 72, (90, 88, 84))])
def sticker(): return _bild('sticker', 800, 800, (238, 104, 22), [('IM', 270, 150, (255, 255, 255)), ('ANGEBOT', 440, 148, (255, 255, 255))])
def s13(S, d): flasche(S, -.022, .0, -10); S.laub = laub(S); Q.kam(S, (-.022, 0, .058), .150, 10, 0, 85, .16)
def b13(S, d, rec):
    def set_(f): S.laub(f); S.schwapp(f, 3, .8)      # just put down
    return V.schritte((0, LEN['s13'], 2)), set_, None
def s14(S, d): flasche(S, 0, 0, 7, True); S.laub = laub(S); Q.kam(S, (.004, 0, .064), .118, 6, 0, 85, .14)
def b14(S, d, rec):
    def set_(f): S.laub(f+106); S.schwapp(f, 0, 1.)      # rests, water level
    return V.schritte((0, LEN['s14'], 2)), set_, None
def s18(S, d): Q.b_klingel(S, dict(d, druck=False, wer='viktor' if 'viktor' in Q.WER else 'jonas', aermel='#2b303c', schraeg=d.get('schraeg', True))); S.sun(k=3., az=-150, el=28); S.exp -= .25; S.laub = laub(S)
def b18(S, d, rec):
    """Viktor's finger comes, presses on the word 'klingelt', leaves again"""
    H = V.fest(V.gruppe(rec, 'hand')); z = DRUCK
    def set_(f): S.laub(f); k = 1-V.weich(f, z-24, z-3)+.75*V.weich(f, z+12, LEN['s18']+4); g = V.weich(f, z-2, z+1)-V.weich(f, z+8, z+12); V.setze(H, Matrix.Translation((.030*k, -.050*k+.0175*g+.004*(1-k)*(1-g), -.022*k)))
    return V.schritte((0, LEN['s18'], 2)), set_, None
EIGEN = dict(s5=(s5, b5), s6=(s6, b6), s13=(s13, b13), s14=(s14, b14), s18=(s18, b18))
_t = json.load(open(f'episodes/{SL}.timing.json')); LEN = {k: round(b*24)-round(a*24) for k, (a, b) in _t['shots'].items()}; DRUCK = round(_t['lines']['l18']['words'][-1]['start']*24)-round(_t['shots']['s18'][0]*24)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json'))
    for k, (f, b) in EIGEN.items(): Q.R[f'{SL}/{k}'] = f; V.B[f'{SL}/{k}'] = b
    for s in e['shots']:
        if s['type'] != 'insert' or (A and s['id'] not in A): continue
        t = time.time()
        e_ = dict(slug=SL, shot=s['id'], insert=s['insert']); z = f"{O.get('out') or R+'/inserts'}/{SL}/{s['id']}"
        if O.get('film'): V.film(e_, z, int(O.get('w', 720)), int(O.get('spp', 14)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None); print('FILM', s['id'], round(time.time()-t), 's', flush=True); continue
        try: inserts.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out') or R+'/inserts'}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 28))); print('OK', s['id'], round(time.time()-t), 's', flush=True)
        except Exception: traceback.print_exc(); print('FEHLER', s['id'], flush=True)
