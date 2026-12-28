"""Own close-ups of this film. From film3d/:  python3 episodes/nichts-ist-los.inserts.py [s5 s9 ..] [w=720] [spp=28] [out=dir]
film=1: moving close-ups -> inserts/<slug>/<shot>/NNNN.jpg (nur=0,12: only these frames)"""
import sys, os, math, json, time, traceback
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R, R+'/lib']; os.chdir(R)
import numpy as np, bpy
from mathutils import Matrix, Vector
import props as p, props_regie as Q, props_insert as I, props_dinge as PD, inserts
from props import MB, pbr
SL = 'nichts-ist-los'; WEISS = '#e9e4d8'
def tasse(S, x, y, yaw, **k): I.lay(p.make('tasse', farbe=WEISS, untertasse=True, **k), x, y, flat=False, yaw=yaw)
def deko(): I.lay(p.make('glas'), .13, .24, flat=False)
def lache(b, m, x, y, z, r, seed, h=.0011, el=(1., 1.), rot=0.):
    """flat puddle with a rounded edge"""
    g = np.random.default_rng(seed); t = np.linspace(0, 2*math.pi, 73); e = 1+sum(g.normal()*.11/k**.7*np.cos(k*t+g.random()*6) for k in range(2, 7)); e[-1] = e[0]; P = []
    for s, q in ((1., 0), (.985, .45), (.95, .8), (.88, 1), (.5, 1.05), (.001, 1.05)): u, v = r*s*e*np.cos(t)*el[0], r*s*e*np.sin(t)*el[1]; P.append(np.stack([x+u*math.cos(rot)-v*math.sin(rot), y+u*math.sin(rot)+v*math.cos(rot), np.full_like(t, z+h*q)], -1))
    b.grid(np.array(P), m, None, True)
def kaffee(): return pbr('lache', '#3a1a08', .05, coat=1., var=.05)
def tasse_laut(S, d):
    """cup put down hard: coffee has jumped onto the saucer and the table"""
    tasse(S, 0, .02, 205); m = kaffee(); b = MB(3); lache(b, m, .030, -.032, .0128, .017, 4, .0014, (1.6, .8), .75); g = np.random.default_rng(8)
    for x, y, r in ((.056, -.080, .0165), (.026, -.092, .0075), (.090, -.058, .0065), (.018, -.083, .0030), (.076, -.090, .0024), (.092, -.078, .0018), (.052, -.103, .0020), (-.020, -.094, .0020)): lache(b, m, x, y, .0004, r, int(r*1e5), min(.0013, r*.22), (1.15, .9), g.random()*3)
    b.obj('kaffee', S.col); keks(S, -.058, -.068); deko(); Q.kam(S, (.012, -.012, .034), .215, 31, 6, 85, .14)
def tasse_voll(S, d):
    """untouched cup, biscuit still beside it"""
    tasse(S, 0, .02, 210); b = MB(5); PD.keks(b, (.082, -.046, .0065), .024, 6); b.obj('keks', S.col); deko(); Q.kam(S, (.020, .002, .036), .215, 34, -8, 85, .14)
def keks(S, x, y): b = MB(5); PD.keks(b, (x, y, .0065), .024, 6); b.obj('keks', S.col)      # every coffee comes with the same biscuit
def tassen_beide(S, d):
    tasse(S, -.078, .03, 200); tasse(S, .078, .012, 330); keks(S, -.026, -.066); keks(S, .100, -.092); deko(); Q.kam(S, (0, .006, .034), .325, 32, 3, 85, .14)
def ausweis(S, d):
    """Lena's new staff badge on the table, beside her saucer"""
    img = karte(); o = p.make('ausweis', img=img); I.lay(o, 0, -.004, yaw=-7); tasse(S, -.050, .125, 200); Q.kam(S, (.0, -.004, .004), .108, 52, 4, 85, .16)
def karte():
    from PIL import Image, ImageDraw; import props_gfx as G
    W, H = 1370, 864; im = Image.new('RGB', (W, H), (236, 239, 240)); d = ImageDraw.Draw(im); d.rectangle([0, 0, W, 175], fill=(38, 84, 112)); d.text((60, 90), 'NEU IM TEAM', font=G.F('inter9', 118), fill=(248, 250, 250), anchor='lm')
    q = Image.open(f'{R}/episodes/{SL}.passbild.jpg').convert('RGB').resize((440, 560), 1); im.paste(q, (60, 240)); d.text((560, 380), 'Lena', font=G.F('inter9', 235), fill=(20, 26, 34), anchor='lm'); d.text((568, 585), 'Erster Tag:', font=G.F('inter', 100), fill=(70, 84, 98), anchor='lm'); d.text((568, 715), 'heute', font=G.F('inter7', 125), fill=(20, 26, 34), anchor='lm')
    f = f'{R}/cache/gfx/{SL}_ausweis.png'; os.makedirs(os.path.dirname(f), exist_ok=True); im.save(f); return f
EIGEN = dict(ausweis=ausweis, tasse_laut=tasse_laut, tasse_voll=tasse_voll, tassen_beide=tassen_beide)
# ---------------------------------------------------------------- moving pictures
def teile(o, *namen):
    """vertex numbers and rest positions of the parts of o with these materials"""
    m = o.data; i = {k for k, q in enumerate(m.materials) if q and any(q.name.startswith('p_'+n) for n in namen)}; v = np.array(sorted({a for f in m.polygons if f.material_index in i for a in f.vertices}), int); c = np.empty(len(m.vertices)*3, 'f4'); m.vertices.foreach_get('co', c); c = c.reshape(-1, 3)
    if not len(v): raise RuntimeError(f'{o.name}: none of {namen} in {[q.name for q in m.materials if q]}')
    return v, c
def schreib(o, c): o.data.vertices.foreach_set('co', c.astype('f4').ravel()); o.data.update()
def tassen(): return sorted([o for o in bpy.data.objects if o.get('prop') == 'tasse'], key=lambda o: o.matrix_world.translation.x)
def schwapp(o, hz=2.4, ph=0.):
    """coffee surface swings in the cup: setter(seconds, height at the rim in m)"""
    o.data = o.data.copy(); v, c = teile(o, 'getr_', 'schaum'); q = c[v]; m = (q[:, :2].min(0)+q[:, :2].max(0))/2; r = (q[:, 0].max()-q[:, 0].min())/2; x, y = ((q[:, :2]-m)/r).T; rr = np.hypot(x, y)
    def set_(t, a, b=0.):
        w = 2*math.pi*hz; k = c.copy(); k[v, 2] += a*(x*math.cos(w*t+ph)+.55*y*math.sin(w*t*.97+ph+.6))+b*np.cos(rr*7.-w*1.6*t)*(1-.6*rr); schreib(o, k)
    return set_
def kippen(o):
    """cup rocks on its foot until it stands still: setter(degrees, axis)"""
    m = o.matrix_world.copy(); V = np.array(o.bound_box); q = m @ Vector(V.mean(0)); q.z = min((m @ Vector(a)).z for a in V)
    def set_(gx, gy): o.matrix_world = Matrix.Translation(q) @ (Matrix.Rotation(math.radians(gx), 4, 'X') @ Matrix.Rotation(math.radians(gy), 4, 'Y')) @ Matrix.Translation(-q) @ m
    return set_
def streif(S, x0, x1, y, n, watt, breit=16., farbe=(1, .80, .56)):
    """soft patch of light wanders over the table (somebody passes the lamp)"""
    l = bpy.data.lights.new('streif', 'SPOT'); l.energy = watt; l.color = farbe; l.spot_size = math.radians(breit); l.spot_blend = 1.; l.shadow_soft_size = .05; o = bpy.data.objects.new('streif', l); bpy.context.scene.collection.objects.link(o); von = Vector((0, .35, 1.1))
    def set_(f): z = Vector((x0+(x1-x0)*f/n, y, 0)); w = von+Vector((z.x*.8, 0, 0)); o.matrix_world = Matrix.Translation(w) @ (z-w).to_track_quat('-Z', 'Y').to_matrix().to_4x4()
    return set_
def laenge(id): a, b = json.load(open(f'episodes/{SL}.timing.json'))['shots'][id]; return round((b-a)*24)
def b_s5(S, d, rec):
    n = laenge('s5'); o = tassen()[0]; w = schwapp(o, 2.4); k = kippen(o); l = bpy.data.objects['kaffee']; v0 = np.array([q.co for q in l.data.vertices], 'f4'); N = 73*6; P = v0.reshape(-1, N, 3) if len(v0) % N == 0 else None
    def set_(f):
        t = f/24; w(t, .0052*math.exp(-t/1.3), .0006*math.exp(-t/.8)); a = 1.6*math.exp(-t/.28); k(a*math.cos(2*math.pi*4.2*t), .7*a*math.sin(2*math.pi*4.2*t))
        if P is not None: m = P.mean(1, keepdims=True); g = .72+.28*(1-math.exp(-t/.25)); q = P.copy(); q[..., :2] = m[..., :2]+(P-m)[..., :2]*g; schreib(l, q.reshape(-1, 3))
    return list(range(0, n+3, 2)), set_, None
def b_s9(S, d, rec):
    n = laenge('s9'); w = schwapp(tassen()[0], .9); q = streif(S, -.22, .20, -.01, n, 60.)
    def set_(f): w(f/24, .0007, .0003); q(f)
    return list(range(0, n+4, 4)), set_, None
def b_s10(S, d, rec):
    n = laenge('s10'); o = next(q for q in bpy.data.objects if q.get('prop') == 'uhr'); o.data = o.data.copy(); v, c = teile(o, 'sek')
    def set_(f): a = -math.radians(6*f/24); k = c.copy(); x, z = c[v, 0], c[v, 2]; k[v, 0] = x*math.cos(a)-z*math.sin(a); k[v, 2] = x*math.sin(a)+z*math.cos(a); schreib(o, k)
    return list(range(0, n+3, 2)), set_, None
def b_s12(S, d, rec):
    n = laenge('s12'); q = streif(S, -.075, .075, -.004, n, 45., 6.); return list(range(0, n+3, 3)), q, None
def b_s22(S, d, rec):
    n = laenge('s22'); a, b = tassen(); wa, wb = schwapp(a, 2.3, 1.), schwapp(b, 2.4); k = kippen(b); q = streif(S, -.25, .22, 0, n, 45.)
    def set_(f): t = f/24; wa(t, .0010*math.exp(-t/2.5)); wb(t, .0050*math.exp(-t/1.8)+.0006, .0005*math.exp(-t)); g = 1.2*math.exp(-t/.25); k(g*math.cos(26*t), .6*g*math.sin(26*t)); q(f)
    return list(range(0, n+3, 2)), set_, None
BEW = dict(s5=b_s5, s9=b_s9, s10=b_s10, s12=b_s12, s22=b_s22)
def rauch(B, f, c, br, ho, st, seed=3):
    """steam over the cup, drawn into the finished frame: c = middle of the coffee (0..1), br/ho = width/height as a share of the picture width, st = strength"""
    import cv2; H, W = B.shape[:2]; h, w = int(ho*W), int(br*W); t = f/24; y, x = np.mgrid[0:h, 0:w].astype('f4'); u = 1-y/h; v = (x/w-.5)*2; T = rauch.T
    if T is None: g = np.random.default_rng(seed); T = rauch.T = sum(cv2.GaussianBlur(np.tile(g.random((512, 512)).astype('f4'), (3, 3)), (0, 0), s)[512:1024, 512:1024]*s*a for s, a in ((26, 1.), (12, .5), (6, .2))); T -= T.mean(); T /= T.std()
    def L(X, Y): return cv2.remap(T, (X % 511).astype('f4'), (Y % 511).astype('f4'), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    k = 512/W; dx = L(x*k*.5+90, (y*k*.5+t*42))*.16*u; e = np.exp(-((v+dx*1.6-.10*np.sin(u*5-t*1.8))/(.30+.30*u))**2); d = np.clip(L((x+dx*w)*k*1.7, y*k*.75+t*95)*.5+.42, 0, 1.5); a = e*d*np.clip(u/.10, 0, 1)*np.clip((1-u)/.65, 0, 1)**1.4*np.clip((1-np.abs(v))/.2, 0, 1)*st
    a = cv2.GaussianBlur(a.astype('f4'), (0, 0), W/300)[..., None]; x0, y0 = int(c[0]*W-w/2), int(c[1]*H-h); ya = max(0, -y0); R_ = B[y0+ya:y0+h, x0:x0+w]; R_[:] = R_+(np.array((205, 214, 222), 'f4')-R_)*np.clip(a[ya:], 0, .75); return B
rauch.T = None
DAMPF = dict(s5=((.43, .335), .34, .62, .50, .50))      # s9: the coffee is cold, no steam      # middle of the coffee, width, height, strength at the start and at the end
def film(s, w, spp, nur, od):
    """renders the key frames, then fills in every frame for the shots with steam"""
    import props_bewegt as V, cv2; id = f"{SL}/{s['id']}"; V.B[id] = BEW[s['id']]; out = f"{od}/{id}"; V.film(dict(slug=SL, shot=s['id'], insert=s['insert']), out, w, spp, nur)
    if s['id'] not in DAMPF: return
    ks = sorted(int(q[:-4]) for q in os.listdir(out) if q[:-4].isdigit()); c, br, ho, s0, s1 = DAMPF[s['id']]; K = {k: cv2.imread(f'{out}/{k:04d}.jpg').astype('f4') for k in ks}; n = laenge(s['id'])
    if nur is None and s['id'] == 's9': ks = list(range(0, max(ks)+1))      # slow changes of light: simple blend between the key frames
    for f in ks:
        a = max(k for k in K if k <= f); b = min(k for k in K if k >= f); B = K[a].copy() if a == b else K[a]+(K[b]-K[a])*(f-a)/(b-a); cv2.imwrite(f'{out}/{f:04d}.jpg', np.clip(rauch(B, f, c, br, ho, s0+(s1-s0)*min(1, f/n)), 0, 255).astype('u1'), [1, 92])
if __name__ == '__main__':
    A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a); e = json.load(open(f'episodes/{SL}.json'))
    for s in e['shots']:
        if s['type'] != 'insert' or (A and s['id'] not in A): continue
        t = time.time(); k = s['insert']['data'].get('eigen')
        if k: Q.R[f"{SL}/{s['id']}"] = EIGEN[k]
        if O.get('film'):
            try: film(s, int(O.get('w', 720)), int(O.get('spp', 18)), [int(q) for q in O['nur'].split(',')] if 'nur' in O else None, O.get('out') or R+'/inserts'); print('OK', s['id'], round(time.time()-t), 's', flush=True)
            except Exception: traceback.print_exc(); print('FEHLER', s['id'], flush=True)
            continue
        try: inserts.eins(dict(slug=SL, shot=s['id'], insert=s['insert']), f"{O.get('out') or R+'/inserts'}/{SL}/{s['id']}.jpg", int(O.get('w', 720)), int(O.get('spp', 28))); print('OK', s['id'], round(time.time()-t), 's', flush=True)
        except Exception: traceback.print_exc(); print('FEHLER', s['id'], flush=True)
