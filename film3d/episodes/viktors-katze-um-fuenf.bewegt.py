"""Moving close-ups of this film (nothing may stand still): inserts/<slug>/<shot>/NNNN.jpg, edit.py plays them.
From film3d/:  python3 episodes/viktors-katze-um-fuenf.bewegt.py [s2 s5 ..] [w=720] [spp=16] [out=dir] [nur=0,20,40]   (finished pictures are kept: delete them to render again)
The scenes are the ones of viktors-katze-um-fuenf.inserts.py; the cat itself is never in the picture."""
import sys, os, math, json, time, glob, importlib.util
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy, cv2
from mathutils import Matrix, Vector
_s = importlib.util.spec_from_file_location('eigen', R+'/episodes/viktors-katze-um-fuenf.inserts.py'); E = importlib.util.module_from_spec(_s); _s.loader.exec_module(E)
import common, props as p, props_gfx as G, props_regie as Q, props_insert as I, props_bewegt as V
from props import MB, pbr
from props_bewegt import aus, ein, weich, lin, fest, setze, um, dreh, gruppe, bild, schritte
SL = E.SL; TI_ = json.load(open(f'episodes/{SL}.timing.json')); EP = json.load(open(f'episodes/{SL}.json'))
def laenge(i): a, b = TI_['shots'][i]; return round(b*24)-round(a*24)
def bew(i): return V.bew(f'{SL}/{i}')
def fenster(S):
    """the shadow of the window cross wanders over the table, as if curtain and sun moved"""
    o = bpy.data.objects.get('fensterkreuz'); F = fest([o]); l = bpy.data.objects['sonne'].matrix_world.to_3x3(); r, u = l @ Vector((1, 0, 0)), l @ Vector((0, 1, 0))
    return lambda f, N, weit=.085: setze(F, Matrix.Translation(r*weit*(weich(f, -N*.25, N*1.1)-.5)+u*.012*math.sin(f/24*2.3)))
def ecke_hebt(o, hub, von=.55, ecke=(1, -1)):
    """one corner of the sheet breathes in the draught; ecke = which corner seen from the table (x, y)"""
    M = np.array(o.matrix_world); L0 = p.bounds(o).astype('f8').copy(); W = L0 @ M[:3, :3].T+M[:3, 3]; c = W.mean(0); d = (W[:, 0]-c[0])/np.ptp(W[:, 0])*ecke[0]+(W[:, 1]-c[1])/np.ptp(W[:, 1])*ecke[1]; q = np.clip((d-von)/(1-von), 0, 1)**1.7; Mi = np.linalg.inv(M[:3, :3]).T
    def f(h): X = W.copy(); X[:, 2] += hub*h*q; X[:, 0] -= ecke[0]*hub*h*q*.35; X[:, 1] -= ecke[1]*hub*h*q*.35; o.data.vertices.foreach_set('co', ((X-M[:3, 3]) @ Mi).astype('f4').ravel()); o.data.update()
    return f
def hauch(f): t = f/24; return max(0., .50+.38*math.sin(t*4.1-1.2)+.16*math.sin(t*9.3+.5))
# ------------------------------------------------------------------ studio
@bew('s4')
def _(S, d, rec):
    """the pen rolls up to the note and comes to rest, the corner lifts, the light wanders"""
    N = laenge('s4'); L = gruppe(rec, 'stift_liegend', 'stift'); F = fest(L); W = np.concatenate([p.bounds(o) @ np.array(m.to_3x3()).T+np.array(m.translation) for o, m in F]); c = W.mean(0); a = np.linalg.svd((W-c)[::7], full_matrices=False)[2][0]; a[2] = 0; a /= np.linalg.norm(a); n = np.array((-a[1], a[0], 0)); n = n if n[1] > 0 else -n; r = np.ptp(W[:, 2])/2
    blatt = next(o for o in gruppe(rec, 'blatt') if 'bw' in o); E_ = ecke_hebt(blatt, .030, .45); fe = fenster(S); ax = np.cross((0, 0, 1), n)
    def set_(f):
        s = -.050*(1-aus(f, 0, 44))+.0030*math.exp(-max(0, f-44)/9)*math.sin(max(0, f-44)*.42); setze(F, Matrix.Translation(Vector(n*s)) @ um(c, dreh(math.degrees(s/r), ax))); E_(hauch(f)); fe(f, N)
    return schritte((0, N+1, 2)), set_, None
@bew('s20')
def _(S, d, rec):
    N = laenge('s20'); o = next(o for o in gruppe(rec, 'blatt') if 'bw' in o); E_ = ecke_hebt(o, .030, .45); fe = fenster(S)
    def set_(f): E_(hauch(f+7)); fe(f, N, .10)
    return schritte((0, N+1, 2)), set_, None
@bew('s5')
def _(S, d, rec):
    """the second ear plug has just been put down: it rolls, rocks and lies still"""
    N = laenge('s5'); o = sorted((q for q in S.col.objects if q.name.startswith('stoepsel')), key=lambda q: q.matrix_world.translation.x)[1]; F = fest([o]); c = F[0][1].translation.copy(); w = math.radians(38); n = Vector((math.sin(w), -math.cos(w), 0)); ax = Vector((0, 0, 1)).cross(n); r = .0062
    def set_(f):
        s = .034*(1-aus(f, 0, 34))-.0034*math.exp(-max(0, f-34)/12)*math.sin(max(0, f-34)*.36); setze(F, Matrix.Translation(n*s) @ um(c, dreh(math.degrees(s/r), ax)))
    return schritte((0, N+1, 2)), set_, None
@bew('s7')
def _(S, d, rec):
    """the second hand runs up to the twelve: exactly five"""
    N = laenge('s7'); o = next(q for q in bpy.data.objects if q.get('prop') == 'uhr' or q.name.startswith('uhr')); k = next(i for i, m in enumerate(o.data.materials) if m and m.name.split('.')[0].endswith('sek')); z = o.copy(); z.data = o.data.copy(); o.users_collection[0].objects.link(z)
    import bmesh
    for ob, weg in ((o, lambda f: f.material_index == k), (z, lambda f: f.material_index != k)): b = bmesh.new(); b.from_mesh(ob.data); bmesh.ops.delete(b, geom=[f for f in b.faces if weg(f)], context='FACES'); b.to_mesh(ob.data); b.free()
    bpy.context.view_layer.update(); F = fest([z]); W = p.bounds(z); far = W[np.hypot(W[:, 0], W[:, 2]).argmax()]; s0 = math.degrees(math.atan2(far[0], far[2]))
    a = common.area((0, -1.1, .35), (0, 0, 0), .10, 9., (.62, .76, 1.), 'auto'); a.visible_camera = False          # a car drives by outside: its light passes over the wall
    def set_(f):
        setze(F, um((0, 0, 0), dreh(-s0-6*max(0, N-3-f)/24, (0, 1, 0)))); u = lin(f, 2, N-4); q = Vector((-1.3+2.6*u, -1.0, .30)); a.matrix_world = Matrix.Translation(q) @ (Vector((0, 0, 0))-q).to_track_quat('-Z', 'Y').to_matrix().to_4x4(); a.data.energy = .35*math.sin(u*math.pi)**2+.001
    return schritte((0, N+1, 2)), set_, None
def welle(d, x0, x1, y, amp, farbe, w, gap, lauf, schlag=0.):
    """bars that run to the left by `lauf` pixels; every bar keeps its height while it runs"""
    i0 = int(lauf//gap)
    for k in range(i0, i0+int((x1-x0)/gap)+2):
        x = x0+k*gap-lauf
        if x < x0-1 or x+w > x1+1: continue
        a = amp*(.30+.70*abs(math.sin(k*.42)))*np.random.default_rng(1000+k).uniform(.6, 1.)*(1+schlag*math.sin(k*.9)); d.rounded_rectangle((x, y-a, x+w, y+a), w//2, fill=farbe)
def schirm(kind, f):
    fn = f'{E.TMP}/{kind}_{f:03d}.png'; alt = E.schirm(kind); from PIL import Image, ImageDraw; im = Image.open(alt).convert('RGB'); d = ImageDraw.Draw(im); W = im.width; bg = (14, 15, 18); c = W//2; F = G.F
    if kind == 'aufnahme':
        d.rectangle((0, 970, W, 1410), fill=bg); welle(d, 90, W-90, 1190, 190, (240, 82, 70), 14, 26, f*8.7); d.rectangle((0, 1440, W, 1680), fill=bg); d.text((c, 1560), f'00:{12+f//24:02d}', font=F('inter7', 150), fill=(250, 250, 250), anchor='mm')
        k = .5+.5*math.cos(f/24*2*math.pi); d.rounded_rectangle((c-54, 1856, c+54, 1964), 18, fill=tuple(int(q*(.55+.45*k)) for q in (240, 82, 70)))
    else:
        d.rectangle((0, 560, W, 960), fill=bg); x = np.linspace(90, W-90, 500); u = x+f*11.; y = 760+95*np.sin(u*.030)*(.55+.45*np.sin(u*.006+.5)); pts = list(zip(x, y))
        for w, col in ((44, (74, 48, 18)), (18, (255, 178, 60))): d.line(pts, fill=col, width=w, joint='curve')
        d.rectangle((0, 1060, W, 1520), fill=bg); welle(d, 90, W-90, 1290, 210, (120, 150, 190), 14, 26, f*6.5)
    im.save(fn); return fn
def laeuft(i, kind):
    @bew(i)
    def _(S, d, rec):
        N = laenge(i); alt = f'{E.TMP}/{kind}.png'; fe = fenster(S) if S.tag else None
        def set_(f): bild(alt, schirm(kind, f)); fe and fe(f, N, .05)
        return schritte((0, N+1, 1 if kind == 'aufnahme' else 2)), set_, None if S.tag else (.03, .93, .02, .88)
laeuft('s8', 'aufnahme'); laeuft('s16', 'tonspur')
@bew('s17')
def _(S, d, rec):
    """the child's finger comes, presses when the bell rings, once more, and lets go"""
    N = laenge('s17'); H = fest(gruppe(rec, 'hand')); a = TI_['shots']['s17'][0]; t = round((TI_['lines']['l18']['words'][1]['start']-a)*24); t = max(7, t); print('klingelt bei Bild', t, 'von', N)
    def set_(f):
        k = 1-weich(f, -3, t-1); g = weich(f, t-2, t+1)-weich(f, t+7, t+11); e = ein(f, t+12, N+6); setze(H, Matrix.Translation((.030*k+.040*e, -.060*k-.0022*(1-g)-.055*e, -.022*k-.030*e)))
    return schritte((0, N+1, 2), (max(0, t-3), t+2, 1)), set_, None
@bew('s23')
def _(S, d, rec):
    """Lena types, the answer comes with the message tone, and she types on"""
    from PIL import Image, ImageDraw
    N = laenge('s23'); m = G.meta(d['img'])['data']['messages']; ton = 13; pk = [dict(von='er', text='•  •  •', zeit='')]; A = (Q.neu(d['img'], messages=m[:1]), Q.neu(d['img'], messages=m[:1]+pk)); B = (d['img'], Q.neu(d['img'], messages=m+pk)); os.makedirs(E.TMP, exist_ok=True); K = {}
    def tippt(paar, f):
        if paar[0] not in K: q = [np.asarray(Image.open(x).convert('RGB')).astype(int) for x in paar]; ys, xs = np.nonzero(np.abs(q[0]-q[1]).sum(2) > 12); K[paar[0]] = (xs.min(), ys.min(), xs.max(), ys.max())
        x0, y0, x1, y1 = K[paar[0]]; im = Image.open(paar[1]).convert('RGB'); D = ImageDraw.Draw(im); cy = (y0+y1)//2-2; mx = (x0+x1)//2; D.rectangle((x0+40, cy-40, x1-30, cy+40), fill=im.getpixel((int(mx), int(y0+16))))
        for j in range(3): h = max(0, math.sin(f/24*2*math.pi*1.15-j*.9)); cx = mx-60+j*66; D.ellipse((cx-17, cy-17-16*h, cx+17, cy+17-16*h), fill=tuple(int(170-95*h) for _ in range(3)))
        fn = f'{E.TMP}/tippt_{f:03d}.png'; im.save(fn); return fn
    def set_(f): bild(d['img'], tippt(A, f) if f < ton else d['img'] if f < ton+9 else tippt(B, f))
    return schritte((0, N+1, 2), (ton-1, ton, 1), (ton+8, ton+9, 1)), set_, (.02, .98, .02, .93)
# ------------------------------------------------------------------ kitchen floor
KX = E.KX
def mond(weit):
    o = next(q for q in bpy.data.objects if q.name.startswith('mond')); F = fest([o]); return lambda f, N: setze(F, um((KX, 2.98, 0), dreh(weit*(lin(f, 0, N)-.5), (0, 0, 1))))
def napf_objekte(): return sorted((o for o in bpy.data.objects if o.name.startswith('napf')), key=lambda o: o.matrix_world.translation.x)
def korn(name, seed):
    g = np.random.default_rng(seed); b = MB(seed); p.sph(b, (0, 0, 0), .0052*g.uniform(.9, 1.1), pbr('futter%d' % (seed % 3), ('#8a5a34', '#7a4c2a', '#966841')[seed % 3], .85, var=.25, bump=.8, bscale=900, vscale=200), 14, 8, .10, seed*31, np.eye(3), (1, 1, .62)); return b.obj(name, p._col())
def s2():
    N = laenge('s2'); o = napf_objekte()[0]; F = fest([o]); c = F[0][1].translation.copy(); k = korn('korn', 4); mo = mond(75.)
    def set_(f):
        t = f/24; h = 5.0*max(0, 1-t/1.7)**1.6; ph = 3.0+11*t+3*t*t; e = Vector((math.cos(ph), math.sin(ph), 0)); T = um(c+e*.080, dreh(h, e.cross(Vector((0, 0, 1))))); setze(F, T); T0 = T
        a = 2.4+7.5*(1-(1-lin(f, 0, 76))**2.2); r = .0445-.0015*lin(f, 0, 76); k.matrix_world = T0 @ Matrix.Translation(c+Vector((r*math.cos(a), r*math.sin(a), .0185))) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(-a*.0445/.0045, 4, 'X'); mo(f, N)
    return schritte((0, 45, 2), (45, N+2, 3)), set_
def s21():
    N = laenge('s21'); ba = bpy.data.objects['ball']; ba_ = ba; bpy.data.objects.remove(ba_); mo = mond(75.); r = .021; g = np.random.default_rng(5); b = MB(5); m = pbr('wolle', '#a3423a', .95, var=.2, bump=.6, bscale=1500)
    for k in range(26): q = np.linalg.qr(g.normal(size=(3, 3)))[0]; t = np.linspace(0, 2*np.pi, 70); w = g.uniform(-.35, .35); b.tube(np.stack([np.cos(t)*math.cos(w), np.sin(t)*math.cos(w), 0*t+math.sin(w)], -1)*(r*g.uniform(.95, 1.0)) @ q.T, .0013, m, 7, caps=False)
    p.sph(b, (0, 0, 0), r*.95, m, 24, 16); ba = b.obj('ball', p._col()); xe, ye, L = KX+.104, 2.90, .092; F = [None]
    weg = lambda s: (xe+s, ye-.10*s-.020*math.sin(s*11))
    def set_(f):
        s = L*(1-aus(f, 0, 56))+.004*math.exp(-max(0, f-56)/8)*math.sin(max(0, f-56)*.35); x, y = weg(s); ba.matrix_world = Matrix.Translation((x, y, r+.001)) @ Matrix.Rotation(s/r, 4, 'Y')
        if F[0]: bpy.data.objects.remove(F[0])
        u = np.linspace(s, L+.25, 160); q = np.array([weg(v) for v in u]); z = .0015+.010*np.exp(-(u-s)/.010); b = MB(6); b.tube(np.c_[q[:, 0], q[:, 1]+.006*np.sin((u-s)*70)*np.clip((u-s)*30, 0, 1), z], .0013, m, 6); F[0] = b.obj('faden', p._col()); mo(f, N)
    return schritte((0, N+2, 3)), set_
def regen(ziele, von, bis, n, seed=1):
    """kibble is poured from above the picture: real fall with motion blur, one small bounce, then it lies on the heap"""
    g = np.random.default_rng(seed); sc = bpy.context.scene; sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .2
    for i in range(n):
        o = ziele[i % len(ziele)]; c = o.matrix_world.translation; f0, f1 = von[i % len(ziele)], bis[i % len(ziele)]; an = f0+(f1-f0)*((i//len(ziele)+g.random())/(n/len(ziele))); a, q = g.random()*6.28, math.sqrt(g.random())*.040; x, y = c.x+q*math.cos(a), c.y+q*math.sin(a); z1 = .047+.006*(1-(q/.052)**2); k = korn('korn', 100+i); k.rotation_mode = 'XYZ'; w = g.normal(size=3)*4; vx = g.normal(size=2)*.010; rb = 5+int(g.integers(0, 3))
        for f in range(-1, 80):
            t = (f-an)/24
            if t < 0: h = 4.905*t*t; sx = t*2
            elif t < rb/24: h = .030*math.sin(t*24/rb*math.pi); sx = 0
            else: h = 0; sx = 0
            if h > .9: h = .9
            tt = min(t, rb/24); e = lin(f, an, an+rb) if t > 0 else 0; k.location = (x+vx[0]*(e-1 if t > 0 else -1+t*3), y+vx[1]*(e-1 if t > 0 else -1+t*3), z1+h); k.rotation_euler = tuple(w*tt); k.keyframe_insert('location', frame=f); k.keyframe_insert('rotation_euler', frame=f)
    def set_(f): sc.frame_set(f)
    return set_
def s13(): N = laenge('s13'); a, b = napf_objekte(); return schritte((0, N, 1)), regen([a, b], (-6, 4), (N-20, N-3), 210)
def s19(): N = laenge('s19'); return schritte((0, N, 1)), regen([napf_objekte()[2]], (-6,), (N+2,), 80, 9)
BODEN = dict(s2=s2, s13=s13, s19=s19, s21=s21)
TEIL = dict(s13=(0., 1., .34, 1.), s19=(.58, 1., .34, 1.))          # only this part changes (x0, x1, y0, y1 from the lower left); the rest comes from the first picture
def boden(i, od, w, spp, nur):
    sc, ex = E.flat(i); bpy.context.view_layer.update(); fr, set_ = BODEN[i](); os.makedirs(od, exist_ok=True); c = sc.cycles; c.seed = 0; sc.render.use_persistent_data = True; tmp = f'{od}/.{os.getpid()}.png'
    voll = None
    for f in fr if nur is None else nur:
        z = f'{od}/{f:04d}.jpg'
        if os.path.exists(z) and not (i in TEIL and voll is None): continue
        t = time.time(); set_(f); bpy.context.view_layer.update(); r = sc.render; q = TEIL.get(i) if voll is not None else None; r.use_border = bool(q); r.use_crop_to_border = False
        if q: r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = q
        common.render(tmp, w, w*16//9, spp, 0, exposure=ex); im = cv2.imread(tmp)
        if q: h = im.shape[0]; a = np.zeros((h, w), 'f4'); a[int((1-q[3])*h)+(9 if q[3] < 1 else 0):int((1-q[2])*h)-9, int(q[0]*w)+(9 if q[0] else 0):int(q[1]*w)-(9 if q[1] < 1 else 0)] = 1; a = cv2.GaussianBlur(a, (0, 0), 3, borderType=cv2.BORDER_REPLICATE)[..., None]; im = (im*a+voll*(1-a)).round().astype('u1')
        elif i in TEIL: voll = im.copy()
        cv2.imwrite(z, im, [1, 91]); print(f'BILD {i} {f} {time.time()-t:.0f}s', flush=True)
    os.path.exists(tmp) and os.remove(tmp)
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); w, spp = int(O.get('w', 720)), int(O.get('spp', 16)); nur = [int(q) for q in O['nur'].split(',')] if 'nur' in O else None
    for k, f in E.EIGEN.items(): Q.R[f'{SL}/{k}'] = f
    for s in EP['shots']:
        i = s['id']
        if s['type'] != 'insert' or (A and i not in A): continue
        od = f"{O.get('out') or R+'/inserts'}/{SL}/{i}"; t = time.time()
        if i in BODEN: boden(i, od, w, spp, nur)
        else:
            if nur is None:          # resume: only the missing pictures (all of them when a border is used, it needs the first one)
                fr = []; f0 = V.B[f'{SL}/{i}']
                def merk(S, d, rec, f0=f0, fr=fr): r = f0(S, d, rec); fr.extend(r[0]); return r
                V.B[f'{SL}/{i}'] = merk
                n = len(glob.glob(od+'/[0-9]*.jpg')); fertig = os.path.exists(od+'/.fertig')
                if fertig: continue
            V.film(dict(slug=SL, shot=i, insert=s['insert']), od, w, spp, nur)
            if nur is None: open(od+'/.fertig', 'w').close()
        print('OK', i, round(time.time()-t), 's', flush=True)
