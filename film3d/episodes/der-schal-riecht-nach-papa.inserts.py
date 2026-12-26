"""Own close-ups of this film. From film3d/:  python3 episodes/der-schal-riecht-nach-papa.inserts.py [s5 s6 ..] [w=720] [spp=28] [out=dir]"""
import sys, os, math, json, time, traceback
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props as p, props_gfx as G, props_regie as Q, props_insert as I, props_dinge as D, innen, inserts
from props import MB, pbr, lay, graphic, rx, ry, rz
SL = 'der-schal-riecht-nach-papa'; BLAU = '#38536b'
def schal(S, x, y, z, yaw=0., boden=None, seed=1, b=.150, l=1.25):
    """the knitted scarf put down loosely: cloth simulation (falls in folds onto `boden`, default the table z = 0), same rib knit as the worn one (people_schal); cached in cache/"""
    import wardrobe as W; from wardrobe import _grid_faces; vx = .0075; n, m = int(b/vx), int(l/vx); u = (np.arange(n)/(n-1)-.5)*b; t = np.arange(m)/(m-1)*l; f = f'{R}/cache/schal_liegend_{seed}_{n}_{m}_{"t" if boden is None else boden.name}.npz'
    F = _grid_faces(n, m); uv = np.array([(i*vx, j*vx) for i in range(n) for j in range(m)]); g = np.random.default_rng(seed); M = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z')
    if os.path.exists(f): V = np.load(f)['q']
    else:
        A, H = .095, .034; ph = t/(2*A+H)*1.0; k = np.floor(ph); fr = ph-k; Y = np.where(k % 2 == 0, -A+2*A*np.clip(fr*1.15, 0, 1), A-2*A*np.clip(fr*1.15, 0, 1)); Z = .015+(k+np.clip((fr-.85)/.15, 0, 1))*H        # accordion that sinks down
        sh = g.normal(0, .010, int(k.max())+2); kk = np.clip(ph, 0, k.max()+1); sx = np.interp(kk, np.arange(len(sh)), sh); dr = np.interp(kk, np.arange(len(sh)), g.normal(0, .07, len(sh)))
        P = np.array([(sx[j]+u[i]*math.cos(dr[j]), Y[j]+u[i]*math.sin(dr[j]), Z[j]+.004*math.sin(u[i]*40+j*.05)) for i in range(n) for j in range(m)]); me = bpy.data.meshes.new('sl'); me.from_pydata(P.tolist(), [], F); o = bpy.data.objects.new('sl', me); S.col.objects.link(o); o.matrix_world = M; sc = bpy.context.scene
        if boden is None: b_ = MB(1); b_.box((0, 0, -.05), (2, 2, .1), p.black()); st = b_.obj('st', S.col)
        else: st = boden
        cm0 = st.modifiers.new('c', 'COLLISION'); st.collision.thickness_outer = .003; st.collision.cloth_friction = 20; st.collision.damping = .9
        cm = o.modifiers.new('cloth', 'CLOTH'); s = cm.settings; q = W.CLOTH['scarf']; s.quality = 8; s.mass = q['mass']; s.tension_stiffness = s.compression_stiffness = q['tension']; s.shear_stiffness = q['shear']; s.bending_stiffness = q['bend']; s.air_damping = 4
        c = cm.collision_settings; c.collision_quality = 4; c.distance_min = .003; c.use_self_collision = True; c.self_distance_min = .0055; c.friction = 15; c.self_friction = 15; N = 55; cm.point_cache.frame_end = N; sc.frame_start = 1; sc.frame_end = N
        for q in range(1, N+1): sc.frame_set(q)
        e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; V = np.array([v.co for v in e.vertices]); bpy.data.objects.remove(o); (bpy.data.objects.remove(st) if boden is None else st.modifiers.remove(st.modifiers['c'])); sc.frame_set(1); np.savez_compressed(f, q=V.astype('f4'))
    me = bpy.data.meshes.new('schal'); me.from_pydata(V.tolist(), [], F); ul = me.uv_layers.new(name='UVMap'); vi = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); ul.data.foreach_set('uv', uv[vi].ravel()); me.polygons.foreach_set('use_smooth', [True]*len(F)); o = bpy.data.objects.new('schal', me); S.col.objects.link(o); o.matrix_world = M
    i_, j_ = np.divmod(np.arange(n*m), m); hd = np.minimum(np.minimum(i_, n-1-i_), np.minimum(j_, m-1-j_))*vx; W._attr(me, 'hem_d', hd.astype(float)); W._attr(me, 'seam_d', np.full(n*m, 9.)); h = type('H', (), dict(name='lieg')); import people_schal as PS; mt = PS._mat(h, PS.BLAU); me.materials.append(mt)
    q = o.modifiers.new('solid', 'SOLIDIFY'); q.thickness = .0046; q.offset = 0; q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = 2
    fr = MB(3); Q_ = V.reshape(n, m, 3)      # fringes at the two ends, hanging down to what lies below
    for e, d in ((0, -1), (m-1, 1)):
        for i in range(0, n):
            c = Q_[i, e]; r = Q_[i, e]-Q_[i, e-d*4]; r /= np.linalg.norm(r)+1e-9; r[2] = min(r[2], 0); w = np.linspace(0, 1, 9)[:, None]; L = .045+g.normal(0, .004); K = c+r*w*L+np.c_[g.normal(0, .004)*w, g.normal(0, .003)*w, 0*w]; K[:, 2] = np.maximum(c[2]-w[:, 0]**1.5*min(.03, max(c[2]-.003, 0)), .002 if boden is None else -9); fr.tube(K, .0017, mt, 7)
    fo = fr.obj('fransen', S.col); fo.matrix_world = M; W._attr(fo.data, 'hem_d', np.full(len(fo.data.vertices), .05)); W._attr(fo.data, 'seam_d', np.full(len(fo.data.vertices), 9.)); bpy.context.view_layer.update(); return o
def s5(S, d):
    """Emil's own week plan, felt pen on squared paper"""
    img = graphic('zettel', text='Montag:\nPapa weg\n\nFreitag:\nPAPA DA!', farbe='weiss', font='hand7', tinte=(28, 60, 140), seed=3); Q.blatt(S, img, .15, {}, yaw=4, pitch=64, breite=.178, curl=.003, wave=.0012)
def s6(S, d):
    """the scarf lies folded on a child's pillow"""
    bpy.data.objects.remove(bpy.data.objects['tisch']); la = innen.fabric('laken', '#cfd8e2', 'fabric.linen', 3., .5, .6, .2, 0, .8); bz = innen.fabric('bezug', '#e8e4da', 'fabric.linen', 3., .5, .6, .2, 0, .8, pattern=('stripe', '#7f9bb8', .030, .22))
    b = MB(2); x, y = np.meshgrid(np.linspace(-.8, .8, 160), np.linspace(-.7, .8, 160), indexing='ij'); z = -.055+.006*np.sin(x*9+y*4)*np.sin(y*7-x*3)+.004*np.sin(x*23-y*11); b.grid(np.stack([x, y, z], -1), la, np.stack([x, y], -1), True); b.obj('laken', S.col)
    k = MB(3); innen.soft(k, (0, .05, .010), (.62, .42, .10), bz, r=.045, puff=(.0, .0, .035), n=40, wob=.004, seed=2, sag=lambda P: P-np.stack([0*P[..., 0], 0*P[..., 0], .022*np.exp(-((P[..., 0]/.13)**2+((P[..., 1])/.10)**2))*(P[..., 2] > 0)], -1)); ki = k.obj('kissen', S.col); schal(S, 0, .045, .100, yaw=-14, boden=ki); Q.kam(S, (0, .035, .10), .36, 40, 7, 85, .10)
def flasche(S, x, y, yaw=0., aufkleber=False):
    """square shoulder bottle, blue glass, silver cap, paper label"""
    b = MB(2); gl = pbr('flasche_blau', '#0c3f86', .06, coat=1., var=.02); sil = p.steel(); W_, T_, H_ = .056, .030, .098
    p.lathe(b, [(.0085, H_-.002), (.0085, H_+.008), (.0112, H_+.008), (.0118, H_+.010), (.0118, H_+.030), (.0108, H_+.032), (0, H_+.032)], (0, 0, 0), sil, 64); o = b.obj('flasche', S.col); k = MB(2); k.box((0, 0, H_/2), (W_, T_, H_), gl); k = k.obj('korpus', S.col); q = k.modifiers.new('b', 'BEVEL'); q.width = .0085; q.segments = 8; [setattr(f, 'use_smooth', True) for f in k.data.polygons]; q = k.modifiers.new('w', 'WEIGHTED_NORMAL')
    im = etikett(); e = MB(1); w, h = .044, .052; X, Z = np.meshgrid(np.linspace(-w/2, w/2, 8), np.linspace(0, h, 8), indexing='ij'); e.grid(np.stack([X, np.full_like(X, -T_/2-.0004), Z+.020], -1), p.imgmat(im, 'karte'), np.stack([X/w+.5, Z/h], -1), True); L = [o, k, e.obj('etikett', S.col)]
    if aufkleber:
        a = MB(1); r = .0170; n = 48; t = np.linspace(0, 2*np.pi, n+1); q = np.linspace(0, 1, 6); X = (np.outer(q, np.cos(t))*r); Z = np.outer(q, np.sin(t))*r; a.grid(np.stack([X+.019, np.full_like(X, -T_/2-.0009), Z+.078], -1), p.imgmat(sticker(), 'karte'), np.stack([X/(2*r)+.5, Z/(2*r)+.5], -1), True); L.append(a.obj('sticker', S.col))
    M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(math.radians(yaw), 4, 'Z')
    for q in L: q.matrix_world = M
    bpy.context.view_layer.update()
def _bild(n, w, h, bg, texte):
    from PIL import Image, ImageDraw; import props_texte as X; im = Image.new('RGB', (w, h), bg); dr = ImageDraw.Draw(im); [dr.text((w/2, y), t, font=X.F('inter7', s), fill=f, anchor='mm') for t, y, s, f in texte]; f = f'{R}/cache/gfx/{SL}_{n}.png'; os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f); return f
def etikett(): return _bild('etikett', 880, 1040, (236, 232, 220), [('RASIER-', 300, 170, (16, 40, 84)), ('WASSER', 480, 170, (16, 40, 84)), ('klassisch herb', 700, 84, (90, 88, 84)), ('100 ml', 860, 72, (90, 88, 84))])
def sticker(): return _bild('sticker', 800, 800, (238, 104, 22), [('IM', 270, 150, (255, 255, 255)), ('ANGEBOT', 440, 148, (255, 255, 255))])
def s13(S, d): flasche(S, -.022, .0, -10); schal(S, .125, .085, 0, yaw=24); Q.kam(S, (.008, 0, .060), .185, 10, 0, 85, .16)
def s14(S, d): flasche(S, 0, 0, 7, True); schal(S, -.140, .125, 0, yaw=-20); Q.kam(S, (.004, 0, .064), .118, 6, 0, 85, .14)
def s18(S, d):
    """bell board, no hand: the button is pressed in and its name plate glows"""
    o = p.make('klingel', namen=d['zeilen'], gedrueckt=0, leuchtet=0); o.location = (0, -.0005, 0); bpy.context.view_layer.update(); z = o['H']/2-.056; Q.kam(S, (.004, -.01, z-.012), .118, 5, -13, 85, .07)
EIGEN = dict(s18=s18, s5=s5, s6=s6, s13=s13, s14=s14)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json'))
    for k, f in EIGEN.items(): Q.R[f'{SL}/{k}'] = f
    for s in e['shots']:
        if s['type'] != 'insert' or (A and s['id'] not in A): continue
        t = time.time()
        try: inserts.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out') or R+'/inserts'}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 28))); print('OK', s['id'], round(time.time()-t), 's', flush=True)
        except Exception: traceback.print_exc(); print('FEHLER', s['id'], flush=True)
