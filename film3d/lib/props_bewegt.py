"""Moving close-ups: inserts/<slug>/<shot>/NNNN.jpg (number = frame at 24 fps), camera fixed, only things in the picture move.
@bew('slug/shot') fn(S, d, rec) -> (frame numbers, setter(frame), border or None).  The scene is the one of the still (props_regie);
rec = [(kind, objects)] in the order they were made.  border = (x0, x1, y0, y1) from the lower left, 0..1: only this part is rendered again.
python3 inserts.py <slug> <shot> film=1 [spp=16] [w=720] [nur=0,12,24]"""
import os, math, re, glob, time, json, shutil
import numpy as np, bpy, cv2
from mathutils import Vector, Matrix
import props as p, props_gfx as G, props_texte as X, props_dinge as D, props_regie as Q, props_insert as I
from props import MB, graphic
B = {}
def bew(*ids): return lambda f: [B.__setitem__(i, f) for i in ids] and f
# ---- time curves (0..1)
def lin(f, a, b): return min(1., max(0., (f-a)/(b-a)))
def aus(f, a, b): return math.sin(lin(f, a, b)*math.pi/2)               # already moving at the start, soft stop
def ein(f, a, b): return 1-math.cos(lin(f, a, b)*math.pi/2)             # soft start
def weich(f, a, b): u = lin(f, a, b); return u*u*(3-2*u)
# ---- things
def gruppe(rec, *kinds): return [o for k, L in rec if k in kinds for o in L]
def fest(L): return [(o, o.matrix_world.copy()) for o in L if o.parent not in L]
def setze(F, M):
    for o, m in F: o.matrix_world = M @ m
def um(c, R): c = Vector(c); return Matrix.Translation(c) @ R.to_4x4() @ Matrix.Translation(-c)
def dreh(a, ax): return Matrix.Rotation(math.radians(a), 3, Vector(ax))
def achsen(S): R = S.c.matrix_world.to_3x3(); return R @ Vector((1, 0, 0)), R @ Vector((0, 1, 0)), R @ Vector((0, 0, 1))       # right, up, towards the camera
def neue(fn):
    a = set(bpy.data.objects); r = fn(); return [o for o in bpy.data.objects if o not in a], r
def anlegen(ob, unten, d=.0005):
    """thin sheet ob follows the surface of `unten` below it; returns a function to call after ob was moved"""
    from mathutils.bvhtree import BVHTree
    M = np.array(unten.matrix_world); V = p.bounds(unten); V = (V @ M[:3, :3].T+M[:3, 3]).tolist(); t = BVHTree.FromPolygons(V, [tuple(f.vertices) for f in unten.data.polygons]); L0 = p.bounds(ob).astype('f8')
    def f():
        bpy.context.view_layer.update(); M = np.array(ob.matrix_world); W = L0 @ M[:3, :3].T+M[:3, 3]; h = [t.ray_cast(Vector((x, y, .1)), Vector((0, 0, -1)))[0] for x, y, _ in W]; z = np.array([q.z if q else np.nan for q in h]); ok = np.isfinite(z); A = np.c_[W[:, :2], np.ones(len(W))]
        if not ok.all(): k = np.linalg.lstsq(A[ok], z[ok], rcond=None)[0]; z = A @ k+(z[ok]-A[ok] @ k).max()      # hangs over the edge: stays stiff
        W[:, 2] = z+d+(W[:, 2]-W[:, 2].min())*.3; ob.data.vertices.foreach_set('co', ((W-M[:3, 3]) @ np.linalg.inv(M[:3, :3]).T).astype('f4').ravel()); ob.data.update()
    return f
def bild(alt, neu):
    """swap a graphic on its material"""
    alt = os.path.abspath(alt); im = bpy.data.images.load(neu, check_existing=True)
    for m in bpy.data.materials:
        for n in (m.node_tree.nodes if m.node_tree else ()):
            if n.type == 'TEX_IMAGE' and n.image and (os.path.abspath(bpy.path.abspath(n.image.filepath)) == alt or n.get('tausch') == alt): n.image.colorspace_settings.name; im.colorspace_settings.name = n.image.colorspace_settings.name; n['tausch'] = alt; n.image = im
def schritte(*t): return sorted({f for a, b, s in t for f in range(a, b+1, s)})
def weg(a, n=22): return (a, a+4, 2), (a+5, a+18, 1), (a+n, a+n, 1)       # pictures for a hand that leaves with ein(f, a, a+n): every frame while it is fast
# ---- run
def film(e, out, w=720, spp=16, nur=None):
    i = e['insert']; id = e['slug']+'/'+e['shot']; d = dict(i.get('data') or {}); d['surface'] = i.get('surface') or 'holztisch'; d['_id'] = id; g = i.get('graphic'); h = w*16//9; rec = []; alt = {}
    if g: d['img'] = graphic(g['kind'], **{**g.get('data', {}), **(dict(form='laptop') if i['kind'] in ('laptop', 'monitor') else dict(quer=True) if d.get('quer') else {})})
    def horch(mod, name, kind=None):
        f = getattr(mod, name); alt[mod, name] = f
        def g_(*a, **k): L, r = neue(lambda: f(*a, **k)); rec.append((kind or (a[0] if a else name), L)); return r
        setattr(mod, name, g_)
    def fertig(S, sc, kind, variant, o_, w_, h_, spp_, bel, korn, t):
        alt_fertig = alt['fertig']; fr, setter, bord = B[id](S, d, rec); os.makedirs(out, exist_ok=True); r = sc.render; tmp = f'{out}/.{os.getpid()}.png'; full = None; os.path.exists(tmp) and os.remove(tmp)
        c = sc.cycles; c.max_bounces = 6; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 6; c.transparent_max_bounces = 10; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.sample_clamp_direct = 30; c.blur_glossy = .5; c.seed = 0; r.use_persistent_data = True
        if nur is None: [os.remove(q) for q in glob.glob(f'{out}/[0-9]*.jpg')]
        schon = {}
        for f in fr if nur is None else nur:
            t0 = time.time(); key = setter(f)           # setter may return a key: same key = same picture
            if key is not None and key in schon: shutil.copy(schon[key], f'{out}/{f:04d}.jpg'); continue
            schon[key] = f'{out}/{f:04d}.jpg'; bpy.context.view_layer.update(); part = bord and full is not None
            r.use_border = bool(part); r.use_crop_to_border = False
            if part: r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = bord
            I._render(tmp, w, h, spp, .95+S.exp+bel, warm=not S.tag and S.ort in ('holz', 'nuss', 'cafe', 'wand')); im = cv2.imread(tmp)
            if part: a = np.zeros((h, w), 'f4'); x0, x1, y0, y1 = bord; a[int((1-y1)*h)+9:int((1-y0)*h)-9, int(x0*w)+9:int(x1*w)-9] = 1; a = cv2.GaussianBlur(a, (0, 0), 3)[..., None]; im = (im*a+full*(1-a)).round().astype('u1')
            elif bord: full = im.copy()
            cv2.imwrite(tmp, im); I._post(tmp, korn); cv2.imwrite(f'{out}/{f:04d}.jpg', cv2.imread(tmp), [1, 90]); print(f'BILD {id} {f} {time.time()-t0:.0f}s', flush=True)
        os.path.exists(tmp) and os.remove(tmp); r.use_border = False; return out
    alt['fertig'] = I._fertig
    try:
        horch(Q, 'hand', 'hand'); horch(Q, 'make'); horch(D, 'ding'); horch(Q, 'blatt', 'blatt'); I._fertig = fertig; return I.insert(i['kind'], i.get('variant') or 'tag', '/tmp/x.png', w, h, spp, **d)
    finally:
        I._fertig = alt.pop('fertig'); [setattr(m, n, f) for (m, n), f in alt.items()]
# ------------------------------------------------------------------ shots
def wackeln(f, a=1.): t = f/24*2*math.pi; return a*(math.sin(t*.9+.4)+.55*math.sin(t*2.1+1.3)+.3*math.sin(t*3.7)), a*(math.sin(t*1.1+2.)+.5*math.sin(t*2.6+.2)+.3*math.sin(t*4.3+1)), a*(math.sin(t*.7+1.1)+.5*math.sin(t*1.9))
@bew(Q.FK+'s1')
def _(S, d, rec):
    """phone comes up in the hand, the clock ticks on"""
    F = fest(gruppe(rec, 'handy', 'hand')); r, u, n = achsen(S); c = Vector((.03, -.05, .05)); vor = Q.neu(d['img'], zeit='00:40')
    def set_(f):
        k = 1-aus(f, 0, 21); setze(F, Matrix.Translation(-u*.030*k+r*.007*k) @ um(c, dreh(-7*k, n))); bild(d['img'], vor if f < 14 else d['img'])
    return schritte((0, 24, 3), (13, 14, 1)), set_, None
@bew(Q.TG+'s1')
def _(S, d, rec):
    """a hand pushes the phone across the table and lets go"""
    P = fest(gruppe(rec, 'handy')); o = P[0][0]; V = np.array(o.matrix_world)@np.c_[p.bounds(o), np.ones(len(o.data.vertices))].T; x, y, z = (V[0].min()+V[0].max())/2, V[1].min(), V[2].max(); w = Q.WER['jonas']; q = lambda a, b: (x+a, y+b, z+.0072)
    H, _h = neue(lambda: Q.hand({2: q(.000, .014), 3: q(.021, .018), 4: q(.040, .010)}, (x+.052, y-.128, z+.050), (-.16, 1, -.22), (-.10, -.18, -1), w, curl={1: (.1, 25, 30, 25), 2: (0, 16, 18, 8), 3: (0, 16, 18, 8), 4: (0, 18, 20, 8), 5: (0, 30, 40, 24)}, arm=.30)); H = fest(H); c = (x, y+.05, 0)
    def set_(f):
        k = 1-aus(f, 0, 24); M = Matrix.Translation((.010*k, -.046*k, 0)) @ um(c, dreh(9*k, (0, 0, 1))); setze(P, M); g = ein(f, 26, 48); setze(H, Matrix.Translation((.030*g, -.150*g, .034*math.sin(min(1, g*2.2)*math.pi/2))) @ M)
    return schritte((0, 24, 3), *weg(26)), set_, None
@bew(Q.FO+'s1')
def _(S, d, rec):
    """the cut-out photo of the eggs is pushed into place and pressed down"""
    o = next(q for q in gruppe(rec, 'blatt') if 'bw' in q); m = G.meta(d['img'])['data']; al = X._sticker; box = {}
    def st(im, src, b, seed=1, ang=0.):
        if seed == 2: box.update(b=[int(v) for v in b], src=src, ang=ang); return
        return al(im, src, b, seed, ang)
    X._sticker = st
    try: leer = X.zettel2(**{k: v for k, v in m.items()}); W, Hh = leer.size; pf = d['img'][:-4]+'_leer.png'; leer.save(pf)
    finally: X._sticker = al
    from PIL import Image; b = box['b']; bw, bh = b[2]-b[0], b[3]-b[1]; ph = Image.open(box['src']).convert('RGB'); s = max(bw/ph.width, bh/ph.height); ph = ph.resize((int(ph.width*s)+1, int(ph.height*s)+1)); x0, y0 = (ph.width-bw)//2, (ph.height-bh)//2; e = max(5, bw//40); st_ = Image.new('RGB', (bw+2*e, bh+2*e), (252, 252, 250)); st_.paste(ph.crop((x0, y0, x0+bw, y0+bh)), (e, e)); sf = d['img'][:-4]+'_ei.png'; st_.save(sf)
    bild(d['img'], pf); k_ = o['bw']/W; c = Q.ecke(o, (b[0]+b[2])/2/W, (b[1]+b[3])/2/Hh); a = Q.p.papier(sf, (st_.width*k_, st_.height*k_), curl=.0012, wave=.0004, kind='foto'); p.lay(a, c.x, c.y, c.z+.0021, yaw=-2+box['ang']); A = fest([a]); eng = anlegen(a, o); c = Vector((c.x, c.y, c.z)); z = c.z+.0098
    H, _h = neue(lambda: Q.hand({2: (c.x+.004, c.y-.002, z), 3: (c.x+.022, c.y+.000, z)}, (c.x+.062, c.y-.128, z+.050), (-.32, .92, -.24), (-.18, -.20, -.96), Q.WER['lena'], curl={1: (.1, 25, 32, 26), 2: (0, 14, 16, 8), 3: (0, 14, 18, 8), 4: (0, 42, 58, 34), 5: (0, 48, 62, 36)}, arm=.30)); H = fest(H)
    def set_(f):
        k = 1-aus(f, 0, 21); M = Matrix.Translation((.020*k, -.030*k, .002*k)) @ um(c, dreh(-16*k, (0, 0, 1))); setze(A, M); eng()
        s = math.sin(lin(f, 21, 33)*2*math.pi)*.007; g = ein(f, 34, 56); setze(H, Matrix.Translation((s+.050*g, -.150*g, .030*math.sin(min(1, g*2.2)*math.pi/2)-.0006*(21 < f < 33))) @ M)
    return schritte((0, 33, 3), *weg(34)), set_, None
def live(an, aus_, versatz=0, zoom=1.09):
    def fn(S, d, rec):
        """live photo: the picture on the phone starts to sway like a hand-held film"""
        b = G.meta(d['img'])['data']; src = X.foto_fuer(b['beschreibung']); im = cv2.imread(src); h, w = im.shape[:2]; os.makedirs(G.OUT, exist_ok=True); ende = aus_
        def set_(f):
            k = weich(f, an, an+5)*(1-weich(f, ende-7, ende)) if an >= 0 else 1-weich(f, ende-7, ende); dx, dy, r = wackeln(f+versatz); z = 1+(zoom-1)*k; M = cv2.getRotationMatrix2D((w/2, h/2), .9*r*k, z); M[0, 2] += dx*k*w*.022; M[1, 2] += dy*k*h*.022; q = cv2.warpAffine(im, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT).astype('f4'); q *= 1+.05*k*math.sin(f*1.7)*math.sin(f*.61)
            pf = f'{G.OUT}/live_{os.getpid()}_{f}.jpg'; cv2.imwrite(pf, q.clip(0, 255).astype('u1'), [1, 95]); bild(d['img'], graphic('foto', beschreibung='', img=pf) if k > 1e-4 else d['img'])
        return schritte((0, ende, 3)), set_, (.09, .97, .24, .74)
    return fn
bew(Q.KU+'s8')(live(6, 105)); bew(Q.KU+'s9')(live(-1, 66, 98))
@bew(Q.KU+'s4')
def _(S, d, rec):
    """door swings open, the cuckoo comes out and bows with every call"""
    alt = gruppe(rec, 'kuckucksuhr') or [o for o in bpy.data.objects if o.get('prop') == 'kuckucksuhr']; [bpy.data.objects.remove(o) for o in set(alt)]; T = p.kuckucksuhr(zeit=d.get('zeit', '21:00'), kuckuck=True, pendel=0, teile=True); v0 = Matrix.Translation((0, -.001, 0)); [setattr(o, 'matrix_world', v0) for o in T]; uhr, tuer, vogel, pend = [fest([o]) for o in T]; f0 = -.105+.004; an = (-.023, f0-.002, 0); piv = (0, f0+.012, .105/2)
    ruf = lambda f, a: math.sin(lin(f, a, a+9)*math.pi)
    def set_(f):
        o = aus(f, 2, 11); r = aus(f, 6, 15); setze(tuer, um(an, dreh(-112*o, (0, 0, 1)))); n = 13*(ruf(f, 16)+ruf(f, 28)+ruf(f, 46)+ruf(f, 58)); setze(vogel, Matrix.Translation((0, .052*(1-r), 0)) @ um(piv, dreh(n, (1, 0, 0)))); setze(pend, um((0, f0+.018, -.0525), dreh(6*math.cos(f/24*2*math.pi/1.1), (0, 1, 0))))
    return schritte((0, 10, 1), (12, 16, 2), (18, 72, 3), (76, 100, 4)), set_, None

def schiebehand(x, y, z, wer, yaw=0., k=1.):
    """hand lying with three finger tips at x, y (height z), pointing away from the camera, turned by yaw round the tips"""
    q = lambda a, b: (x+a*k, y+b*k, z+.0072); H, _h = neue(lambda: Q.hand({2: q(-.020, -.004), 3: q(.000, .000), 4: q(.019, -.008)}, (x+.012*k, y-.142*k, z+.050*k), (-.08, 1, -.22), (-.10, -.18, -1), Q.WER[wer], curl={1: (.1, 25, 30, 25), 2: (0, 16, 18, 8), 3: (0, 16, 18, 8), 4: (0, 18, 20, 8), 5: (0, 30, 40, 24)}, arm=.30)); setze(fest(H), um((x, y, z), dreh(yaw, (0, 0, 1)))); return fest(H)
@bew(Q.PA+'s1')
def _(S, d, rec):
    """the child's pen makes the last full stop and leaves"""
    o = gruppe(rec, 'schulheft')[0]; t = Vector((.1165, -.0825, p.bounds(o).max()*0+.0)); W = np.array(o.matrix_world); V = p.bounds(o) @ W[:3, :3].T+W[:3, 3]; t.z = V[np.hypot(V[:, 0]-t.x, V[:, 1]-t.y).argsort()[:6], 2].max(); H, _h = neue(lambda: Q.schreiben(S, tuple(t), Q.WER['emil'], 'blau')); H = fest(H)
    def set_(f):
        a = weich(f, 0, 4)-weich(f, 6, 10)+weich(f, 10, 14); g = ein(f, 17, 40); w = (1-a)*.006*(f < 15)
        setze(H, Matrix.Translation((.004*w/.006+.110*g, -.120*g, w+.030*math.sin(min(1, g*2.2)*math.pi/2))))
    return schritte((0, 16, 2), *weg(17, 23)), set_, None
@bew(Q.LK+'s1')
def _(S, d, rec):
    """key by key the name disappears"""
    H = fest(gruppe(rec, 'hand')); m = G.meta(d['img'])['data']; n = next(k for k, v in m.items() if v == 'Lena'); B_ = {q: (Q.neu(d['img'], **{n: q}) if q != 'Lena' else d['img']) for q in ('Lena', 'Len', 'Le', 'L', '|')}; T = (10, 19, 28, 37); c = (.10, -.30, .05)
    def set_(f):
        k = sum(math.sin(lin(f, t-4, t+4)*math.pi) for t in T); setze(H, um(c, dreh(-1.9*k+.9, (1, 0, 0)))); bild(d['img'], B_[('Lena', 'Len', 'Le', 'L', '|')[sum(f >= t for t in T)]])
    return schritte((0, 42, 2), *[(t-1, t, 1) for t in T]), set_, None
@bew(Q.ZT+'s1')
def _(S, d, rec):
    """the last cup is pushed into the row"""
    c = [L for k, L in rec if k == 'tasse'][1]; o = c[0]; M = np.array(o.matrix_world); V = p.bounds(o) @ M[:3, :3].T+M[:3, 3]; z1 = V[:, 2].max(); R = (V[:, 1].max()-V[:, 1].min())/2; m = Vector((V[:, 0].max()-R, (V[:, 1].max()+V[:, 1].min())/2, z1*.55)); H = schiebehand(m.x+R+.0030, m.y-.004, m.z, 'ruth', 78); F = fest(c)
    def set_(f):
        k = 1-aus(f, 0, 22); T = Matrix.Translation((.050*k, -.020*k, 0)) @ um(m, dreh(14*k, (0, 0, 1))); setze(F, T); g = ein(f, 24, 46); setze(H, Matrix.Translation((.190*g, -.050*g, .012*g)) @ T)
    return schritte((0, 24, 3), *weg(24)), set_, None
@bew(Q.M+'s1')
def _(S, d, rec):
    """a hand pulls the envelope out of the torn lining"""
    U = fest([o for k, L in rec if k == 'kuvert' for o in L]); c = U[0][1].translation; H = schiebehand(c.x+.052, c.y-.040, c.z+.006, 'lena', 24)
    def set_(f):
        k = 1-aus(f, 0, 27); T = Matrix.Translation((-.003*k, .012*k, -.006*k)) @ um(c, dreh(5*k, (0, 0, 1))); setze(U, T); g = ein(f, 30, 52)+max(0, f-52)*math.pi/44; setze(H, Matrix.Translation((.075*g, -.150*g, .030*math.sin(min(1, g*2.2)*math.pi/2))) @ T)
    return schritte((0, 30, 3), (30, 34, 2), (35, 58, 1)), set_, None
@bew(Q.ZV+'s1')
def _(S, d, rec):
    """the banknote is pushed onto the table"""
    F = fest([o for o in bpy.data.objects if o.name.startswith('hunderter')]); c = F[0][1].translation; H = schiebehand(c.x+.040, c.y-.002, c.z+.003, 'viktor', 62)
    def set_(f):
        k = 1-aus(f, 0, 24); T = Matrix.Translation((.052*k, .012*k, 0)) @ um(c, dreh(-10*k, (0, 0, 1))); setze(F, T); g = ein(f, 26, 48); setze(H, Matrix.Translation((.170*g, -.030*g, .028*math.sin(min(1, g*2.2)*math.pi/2))) @ T)
    return schritte((0, 24, 3), *weg(26)), set_, None
# ------------------------------------------------------------------ types used by several shots
@bew(Q.ZT+'s10', Q.MI+'s11', Q.M+'s11', Q.KU+'s17', Q.VE+'s21', Q.HK+'s7', Q.J+'s2')
def _(S, d, rec):
    """finger comes to the bell button, presses, stays"""
    H = fest(gruppe(rec, 'hand'))
    def set_(f): k = 1-weich(f, 0, 10); g = weich(f, 14, 17)-weich(f, 17, 21); setze(H, Matrix.Translation((.016*k, -.034*k-.004*g, -.012*k)))
    return schritte((0, 22, 2)), set_, None
def klingelt(dauer=30, um_=3):
    def fn(S, d, rec):
        """phone starts to buzz: tiny quick turns and shifts, in bursts"""
        L = gruppe(rec, 'handy', 'tastenhandy'); F = fest(L+(gruppe(rec, 'hand') if d.get('surface') == 'hand' else [])); M = F[0][1]; c = M.translation; n = (M.to_3x3() @ Vector((0, 1, 0))).normalized(); r = (M.to_3x3() @ Vector((1, 0, 0))).normalized(); amp = .5 if d.get('surface') == 'hand' else 1.
        def set_(f):
            i = f//2; an = f < dauer and (f % 24) < 17; s = (1 if i % 2 else -1)*amp if an else 0; setze(F, Matrix.Translation(r*.0007*s) @ um(c, dreh(.55*s, n))); return s
        return schritte((0, dauer, 2)), set_, None
    return fn
bew(Q.FO+'s9', Q.HK+'s2', Q.LA+'s8', Q.B+'s20', Q.Q+'s9')(klingelt())
@bew(Q.ZV+'s4', Q.E+'s5')
def _(S, d, rec):
    """a hand slides money or an envelope across the table"""
    G_ = gruppe(rec, 'kuvert')+[o for o in S.col.objects if o.name.startswith('hunderter')]; H = fest(gruppe(rec, 'hand')+G_)
    def set_(f): k = 1-aus(f, 0, 27); setze(H, Matrix.Translation((.022*k, -.062*k, 0)) @ um((0, 0, 0), dreh(7*k, (0, 0, 1))))
    return schritte((0, 27, 3)), set_, None
@bew(Q.RM+'s16')
def _(S, d, rec):
    """the ten euro note is taken away"""
    H = fest(gruppe(rec, 'hand')+[o for o in S.col.objects if o.name.startswith('zehner')])
    def set_(f): k = ein(f, 4, 32); setze(H, Matrix.Translation((.170*k, -.110*k, .050*k)) @ um((0, 0, 0), dreh(-10*k, (0, 0, 1))))
    return [0]+schritte((4, 12, 2), (13, 32, 1)), set_, None
@bew(Q.VK+'s8')
def _(S, d, rec):
    """the third biscuit is lifted out of the tin"""
    H = fest(gruppe(rec, 'hand')+[o for o in S.col.objects if o.name.startswith('keks3')])
    def set_(f): k = 1-weich(f, 0, 27); setze(H, Matrix.Translation((-.004*k, .006*k, -.052*k)))
    return schritte((0, 27, 3)), set_, None
@bew(Q.SC+'s12')
def _(S, d, rec):
    """a hand holds the banknote out"""
    H = fest(gruppe(rec, 'hand')+[o for o in S.col.objects if o.name.startswith('schein')])
    def set_(f): k = 1-aus(f, 0, 24); setze(H, Matrix.Translation((.075*k, -.030*k, -.030*k)) @ um((0, 0, .245), dreh(-6*k, (0, 1, 0))))
    return schritte((0, 24, 3)), set_, None
@bew(Q.LA+'s14')
def _(S, d, rec):
    """the tea cup is set down"""
    H = fest(gruppe(rec, 'hand', 'tasse')); 
    def set_(f): k = 1-weich(f, 0, 21); setze(H, Matrix.Translation((.012*k, -.010*k, .045*k)) @ um((0, 0, 0), dreh(5*k, (0, 1, 0))))
    return schritte((0, 21, 3)), set_, None
@bew(Q.VE+'s11')
def _(S, d, rec):
    """hand with the coin comes down to the till"""
    H = fest(gruppe(rec, 'hand')+[o for o in S.col.objects if o.name.startswith('muenzehand')])
    def set_(f): k = 1-aus(f, 0, 24); setze(H, Matrix.Translation((.070*k, -.060*k, .035*k)))
    return schritte((0, 24, 3)), set_, None
@bew(Q.VK+'s15')
def _(S, d, rec):
    """the waitress turns the table sign round to the 8"""
    F = fest(gruppe(rec, 'tischschild')); V = np.concatenate([p.bounds(o) @ np.array(m.to_3x3()).T+np.array(m.translation) for o, m in F]); c = (V.min(0)+V.max(0))/2; R = F[0][1].to_3x3(); q = lambda a, b, z: tuple(Vector((c[0], c[1], 0))+R @ Vector((a, b, 0))+Vector((0, 0, z))); h = V[:, 2].max()
    H, _h = neue(lambda: Q.hand({1: q(.046, -.0185, h*.62), 2: q(.036, .0175, h*.74), 3: q(.034, .0215, h*.55), 4: q(.038, .0255, h*.36)}, q(.140, .030, h*.42), (-.97, -.05, .12), (-.10, -.99, .05), Q.WER['lena'], curl={5: (0, 12, 16, 10)}, arm=.30)); H = fest(H)
    def set_(f):
        k = 1-weich(f, -5, 24); T = um((c[0], c[1], 0), dreh(150*k, (0, 0, 1))); setze(F, T); g = ein(f, 28, 50); setze(H, Matrix.Translation((.150*g, -.010*g, .012*g)) @ T)
    return schritte((0, 24, 1), *weg(28)), set_, None
def einsatz(id, i):
    """(frame in the shot at which its i-th spoken line starts, length of the shot)"""
    slug, shot = id.split('/'); R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/episodes/'; T = json.load(open(R+slug+'.timing.json')); E_ = json.load(open(R+slug+'.json')); a, b = T['shots'][shot]; l = next(q for q in E_['shots'] if q['id'] == shot)['lines'][i]; return round((T['lines'][l]['start']-a)*24), round((b-a)*24)
@bew(Q.VK+'s6', Q.KU+'s6', Q.KU+'s12')
def _(S, d, rec):
    """the answer pops up when it is spoken"""
    m = G.meta(d['img'])['data']; t = max(6, einsatz(d['_id'], 1)[0]-3); vor = Q.neu(d['img'], messages=m['messages'][:-1])
    def set_(f): bild(d['img'], vor if f < t else d['img']); return f >= t
    return [0, t-1, t], set_, None
@bew(Q.E+'s9', Q.E+'s22')
def _(S, d, rec):
    """the stop watch runs 00:09, 00:10, 00:11 and is stopped with a finger on the red button"""
    B_ = [n.image.filepath for m in bpy.data.materials if m.node_tree for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and 'stoppuhr' in n.image.filepath]; alt = os.path.abspath(bpy.path.abspath(B_[0])); im = {z: graphic('stoppuhr', zeit=z) for z in ('00:09', '00:10')}; im['00:11'] = alt
    bpy.context.view_layer.update(); o = next(L for k, L in rec if k == "stoppuhr")[0]; t = o.matrix_world @ Vector((-.022, -.0058, .0345))
    H, _h = neue(lambda: Q.hand({2: tuple(t)}, (t.x-.128, t.y+.030, t.z+.052), (.93, -.22, -.30), (-.18, .05, -.98), Q.WER['jonas'], curl={3: (.1, 52, 70, 40), 4: (.1, 58, 72, 40), 5: (.1, 60, 72, 40)})); F = fest(H)
    def set_(f): z = '00:09' if f < 5 else '00:10' if f < 29 else '00:11'; bild(alt, im[z]); k = 1-ein(f, 17, 29); setze(F, Matrix.Translation((-.004*k, .001*k, .011*k))); return z, round(k, 3)
    return [0, 4, 5, 17, 20, 23, 25, 27, 28, 29], set_, None
@bew(Q.PA+'s13')
def _(S, d, rec):
    """the child's hand pushes the half full plate over"""
    F = fest(gruppe(rec, 'nudeln', 'gabel', 'hand'))
    def set_(f): k = 1-aus(f, 0, 27); setze(F, Matrix.Translation((.040*k, -.070*k, 0)) @ um((0, .03, 0), dreh(-8*k, (0, 0, 1))))
    return schritte((0, 27, 3)), set_, None
@bew(Q.SC+'s9')
def _(S, d, rec):
    """the thick pen comes down on the cardboard"""
    F = fest(gruppe(rec, 'stift_liegend', 'hand'))
    def set_(f): k = 1-weich(f, 0, 18); setze(F, Matrix.Translation((.050*k, -.030*k, .030*k)))
    return schritte((0, 18, 3)), set_, None
@bew(Q.VE+'s12')
def _(S, d, rec):
    """the note is written letter by letter"""
    o = next(q for q in gruppe(rec, 'blatt') if 'bw' in q); im = [n.image.filepath for m in o.data.materials if m.node_tree for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and 'bon_' in n.image.filepath][0]; alt = os.path.abspath(bpy.path.abspath(im)); m = G.meta(alt); N = len(m['data']['notiz']); z = round(m['data']['geschrieben']*N); t0 = Q.ecke(o, *m['stift']); H = fest(gruppe(rec, 'hand', 'stift', 'stift_liegend')); a = m['data']['notiz'].index('Hat')+1; K = list(range(a, z+1)); B_ = {k: (Q.neu(alt, geschrieben=(k+.001)/N) if k < z else alt) for k in K}; P_ = [Q.ecke(o, *G.meta(B_[k])['stift'])-t0 for k in K]; e = 5*(len(K)-1)
    def set_(f): u = f/5; i = min(int(u), len(K)-2); v = u-i; q = P_[i]*(1-v)+P_[i+1]*v; bild(alt, B_[K[min(int(u+.35), len(K)-1)]]); setze(H, Matrix.Translation(q+Vector((0, .0022*math.sin(f*2.1)*(f < e), 0))))
    return schritte((0, e, 1)), set_, None
@bew(Q.MI+'s14')
def _(S, d, rec):
    """the long stroke under the signature is drawn"""
    o = next(q for q in gruppe(rec, 'blatt') if 'bw' in q); alt = os.path.abspath(Q.quittung(Q.QT['nein'])); H = fest(gruppe(rec, 'hand', 'stift', 'stift_liegend')); w, h = 1200, 1560
    t0 = Q.ecke(o, .20+.12*4.75*1.06, .885); z1 = ((.20+.12*4.75*1.06)*w-330)/190/4.90+.15/4.90
    def set_(f): u = max(.02, weich(f, 0, 26))*z1; bild(alt, Q.neu(alt, zug=round(u, 3))); setze(H, Matrix.Translation(Q.ecke(o, (330+190*(-.15+4.90*u))/w, (h-345+190*(1.30-.13*u))/h)-t0))
    return schritte((0, 26, 2)), set_, None
@bew(Q.V+'s4')
def _(S, d, rec):
    """the last pencil stroke is drawn"""
    alt = os.path.abspath(graphic('strichkalender', n=d.get('striche', 24), voegel=False, letzter=.62)); l1 = Vector(G.meta(alt)['letzter']); H = fest(gruppe(rec, 'hand', 'bleistift'))
    def set_(f):
        u = max(.02, .62*weich(f, 6, 22)); g = 1-weich(f, 0, 6); im = graphic('strichkalender', n=d.get('striche', 24), voegel=False, letzter=round(u, 3)) if u < .619 else alt; bild(alt, im); l = Vector(G.meta(im)['letzter'])-l1; setze(H, Matrix.Translation((l.x*.297+.008*g, -.012*g, -l.y*.42)))
    return schritte((0, 24, 2)), set_, None
@bew(Q.HH+'s5', Q.HH+'s20')
def _(S, d, rec):
    """the calculator shows its result when it is spoken"""
    t = 46 if d['_id'].endswith('s5') else 8; vor = Q.neu(d['img'], ergebnis='')
    def set_(f): bild(d['img'], vor if f < t else d['img']); return f >= t
    return [0, t-1, t], set_, None
@bew(Q.HH+'s13')
def _(S, d, rec):
    """the note is pulled up out of the menu"""
    F = fest(gruppe(rec, 'hand')+[o for o in bpy.data.objects if 'bw' in o]); r, u, n = achsen(S)
    def set_(f): k = 1-aus(f, 0, 24); setze(F, Matrix.Translation(u*(-.045*k)+r*(.012*k)))
    return schritte((0, 24, 3)), set_, None
