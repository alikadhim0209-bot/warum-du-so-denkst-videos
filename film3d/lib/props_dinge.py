"""More props for the episode inserts: table sign, tins with exact cookies or money, drawer with lock, jar, knitted scarf, open coat, coats on hooks, keypad phone, stopwatch, till, cake box, noodle plate ...
Every function returns one mesh object (origin on the table, front = -Y); built with the helpers of props.py.  z0 = height of the top where things can lie."""
import os, math, json
import numpy as np, bpy
import props as p, props_gfx as G, props_texte as X
from props import MB, pbr, texmat, lathe, slab, plane_img, imgmat, sheet, sph, rx, ry, rz, done, steel, brass, china, black, graphic, noise2, food, _steak_piece, _plate, cardboard, wood
from world import srgb
GRUEN = '#33453a'; BLAU = '#243a5e'
def karte_img(text, w=1500, h=1000, **k): return graphic('karte', text=text, w=w, h=h, **k)
def tischschild(img=None, w=.090, h=.066, leer=False, **k):
    """tent sign: printed front, plain back; leer=True shows the blank side"""
    b = MB(1); c = pbr('schildkarton', '#f0ece0', .6, bump=.1, var=.03); a = 14
    for s in (-1, 1):
        T = rz(0 if s < 0 else 180) @ rx(-a); o = np.array((0, s*math.sin(math.radians(a))*h/2, math.cos(math.radians(a))*h/2+.0006)); slab(b, w, h, .0012, .002, .0004, imgmat(img, 'karte') if (s < 0 and img and not leer) else c, c, c, c=o, rot=T)
    return done(b, 'tischschild', (0, 0, h), h=h)
def keks(b, c, r=.029, seed=1, halb=False, rot=None):
    """round chocolate chip cookie; halb = broken in the middle, ragged edge"""
    ck = food('keks', '#c58a45', '#a5672c', '#dba963', .62, 70, .9, .0018, .1, 0.); ch = pbr('schoko', '#2a140b', .22, coat=.3); g = np.random.default_rng(seed); rot = np.eye(3) if rot is None else rot; c = np.asarray(c, float)
    if not halb: _steak_piece(b, c, r, r, .0066, ck, seed+20, rot)
    else:
        th = np.linspace(0, math.pi, 90); s = np.linspace(0, 1, 26); ph = g.random(3)*6; R_ = r*(1+.05*np.cos(2*th+ph[0])+.03*np.cos(5*th+ph[1])); K = s[:, None]*R_; zz = .0066*np.sqrt(np.clip(1-s**5, 0, 1))[:, None]; jag = lambda x: .0018*np.sin(x*700+1)+.0012*np.sin(x*1900); x = K*np.cos(th); y = K*np.sin(th)+np.clip(1-np.sin(th)*3, 0, 1)*0+jag(x)*np.exp(-K*np.sin(th)*300)
        b.grid(np.stack([x, y, zz+.0009*np.sin(x*190)*np.cos(y*170)*(zz > 0)], -1) @ rot.T+c, ck, None, True, flip=False); xe = np.linspace(-r*1.0, r*1.0, 70); hz = .0066*np.sqrt(np.clip(1-(np.abs(xe)/r)**5, 0, 1)); b.grid(np.stack([np.stack([xe, jag(xe)+.0008*np.sin(xe*2600)*q, hz*q], -1) for q in np.linspace(0, 1, 6)]) @ rot.T+c, food('krume', '#d9ad6a', '#c08d4a', '#e8c88c', .85, 200, 1.4, .002, .1, 0.), None, True)
    for j in range(9):
        a, q = g.random()*(math.pi if halb else 6.28), .82*r*math.sqrt(g.uniform(.05 if not halb else .15, 1)); sph(b, c+rot @ np.array((q*math.cos(a), q*math.sin(a), .0068)), .0026+.0012*g.random(), ch, 12, 8, .12, seed*9+j, sq=(1, 1, .7))
def blechdose(kekse=4, geld=None, farbe='#7d8f86', kruemel=False, r=.088, h=.050, deckel=True, **k):
    """low round tin, open. kekse = exact number (.5 = half a cookie); geld = 'voll' | 'halb' filled with notes instead"""
    b = MB(3); g = np.random.default_rng(3); r, h = (.105, .085) if geld else (r, h); m = pbr('dose'+farbe, farbe, .28, .55, coat=.45, var=.18, rvar=.1); si = pbr('dose_innen', '#b9b4a8', .3, .9, var=.1); gm = brass()
    lathe(b, [(0, .001), (r-.004, .001), (r, .004), (r, h-.006), (r+.0012, h-.003), (r, h), (r-.0012, h-.002)], (0, 0, 0), m, 128, 2); lathe(b, [(r-.0012, h-.002), (r-.0012, .006), (r-.004, .003), (0, .003)], (0, 0, 0), si, 128, 2)
    for z in (.008, h-.012): lathe(b, [(r+.0002, z-.0016), (r+.0008, z), (r+.0002, z+.0016)], (0, 0, 0), gm, 128, 2)
    if deckel: lc = np.array((-r*1.62, r*1.35, 0)); prof = np.array([(0, .015), (r*.9, .015), (r+.002, .013), (r+.003, 0), (r+.001, 0), (r, .012), (0, .0135)]); t = np.linspace(0, 2*math.pi, 129); L = np.stack([prof[:, :1]*np.cos(t), prof[:, :1]*np.sin(t), np.repeat(prof[:, 1:], 129, 1)], -1); b.grid(L+lc, m, None, True, flip=True)
    if geld:
        n = 34; lo = {'voll': .052, 'halb': .012}.get(geld, .05)
        for i in range(n):
            v = 20 if i % 6 else 10; w_, h_ = [x/1000 for x in G.NOTE[v][2:]]; mt = imgmat(graphic('geldschein', betrag=v, seed=i % 5+1)); a = g.random()*360; q = .040*math.sqrt(g.random()); lift = lo+(.034 if geld == 'voll' else .020)*i/n; T = rz(a) @ rx(-90+g.normal(0, 11)) @ rz(g.normal(0, 5)); nb = MB(i); sheet(b, w_, h_, mt, mt, curl=.006+.008*g.random(), wave=.0028, crumple=.0007, seed=i+4, n=44, c=(q*math.cos(a), q*math.sin(a), lift), rot=T)
    else:
        pap = pbr('backpapier', '#e6dcc8', .6, bump=.3); t = np.linspace(0, 2*math.pi, 200); Y = np.stack([np.stack([(r-.0025-.0045*q)*np.cos(t)*(1+.02*np.sin(t*23)), (r-.0025-.0045*q)*np.sin(t)*(1+.02*np.sin(t*23)), h*.12+(1-q)*(h*.62+.004*np.sin(t*19)+.003*np.sin(t*7))], -1) for q in np.linspace(0, 1, 6)]); Y[..., :2] *= np.minimum(1, (r-.0018)/np.hypot(Y[..., 0], Y[..., 1]))[..., None]; b.grid(Y, pap, None, True); lathe(b, [(0, .0056), (r*.55, .0060), (r-.006, .0062)], (0, 0, 0), pap, 96, 2)
        P = {4: ((-.034, .034), (.036, .032), (-.032, -.035), (.035, -.036)), 3: ((-.034, .030), (.036, .030), (.0, -.036)), 2: ((-.034, 0), (.036, 0)), 1: ((.030, .010),)}.get(int(kekse) if kekse >= 1 else 0, ((0, 0),))
        if kekse == .5: keks(b, (-.004, -.006, .0070), seed=5, halb=True, rot=rz(-20))
        elif kekse: [keks(b, (x, y, .0075), seed=i+1, rot=rz(i*70)) for i, (x, y) in enumerate(P)]
        for i in range(34 if kruemel else 10 if kekse < 4 else 0): a, q = g.random()*6.28, .062*math.sqrt(g.random()); sph(b, (q*math.cos(a), q*math.sin(a), .0074), .0008+.0013*g.random()**2, food('krume', '#d9ad6a', '#c08d4a', '#e8c88c', .85, 200, 1.4, .002, .1, 0.), 8, 6, .3, i)
    return done(b, 'blechdose', (0, 0, h*.5), r=r, h=h)
def vorratsglas(text='MEHL', r=.052, h=.155, rest=True, **k):
    """empty storage jar with a paper label, dust of flour at the bottom, cork lid"""
    b = MB(2); gl = p.glass(); lathe(b, [(0, .001), (r*.92, .0005), (r, .006), (r, h*.82), (r*.86, h*.92), (r*.86, h), (r*.86-.0022, h), (r*.86-.0022, h*.92), (r-.0024, h*.81), (r-.0024, .010), (r*.9, .006), (0, .006)], (0, 0, 0), gl, 128, 5); lathe(b, [(0, h-.012), (r*.82, h-.012), (r*.90, h+.016), (r*.88, h+.019), (0, h+.019)], (0, 0, 0), food('kork', '#b98a58', '#9a6d40', '#d0a878', .85, 160, .8, .001, 0., 0.), 96, 2)
    if rest: q = np.linspace(0, 1, 26)[:, None]; t = np.linspace(0, 2*math.pi, 97); z = .0072+.0035*noise2((26, 97), 7, 3)*(1-q*.4)+.006*np.clip(np.cos(t-2.4), 0, 1)*q**3; z[:, -1] = z[:, 0]; b.grid(np.stack([q*(r-.003)*np.cos(t), q*(r-.003)*np.sin(t), z], -1), pbr('mehl', '#f3efe6', .95, bump=.6, bscale=900, var=.04), None, True, flip=True)
    im = karte_img(text, 1500, 760); a = np.linspace(-.86, .86, 40); Z = np.linspace(h*.60, h*.60-r*1.72*760/1500, 10); b.grid(np.stack([np.broadcast_to((r+.0004)*np.sin(a), (10, 40)), np.broadcast_to(-(r+.0004)*np.cos(a), (10, 40)), np.broadcast_to(Z[:, None], (10, 40))], -1), imgmat(im, 'karte'), np.stack(np.broadcast_arrays(np.linspace(0, 1, 40)[None], np.linspace(1, 0, 10)[:, None]), -1), True)
    return done(b, 'vorratsglas', (0, 0, h*.5), h=h)
def strick(farbe=BLAU, tile=.034):
    import wardrobe as W; c = srgb(farbe)[:3]; return W.fabric_mat('p_strick'+farbe+str(tile), 'knit', c, seams=False, melange=.25, tile=tile, vary=.12)
def schal(farbe=BLAU, w=.20, d=.155, h=.034, schief=0., seed=1, lagen=4, tile=.040, **k):
    """folded hand-knitted scarf (serpentine folds, soft edges, fringes); schief = crooked, uneven stitches"""
    b = MB(seed); g = np.random.default_rng(seed); th = h/lagen; R_ = th/2; path = []; nrm = []
    for i in range(lagen):      # centre line, front folds at -Y
        z = th*(i+.5); xs = np.linspace(-d/2+R_, d/2-R_, 26); xs = xs if i % 2 == 0 else xs[::-1]; path += [(x, z) for x in xs]
        if i < lagen-1: s = 1 if i % 2 == 0 else -1; path += [(s*(d/2-R_)+s*R_*math.cos(a), z+R_+R_*math.sin(a)) for a in np.linspace(-math.pi/2, math.pi/2, 9)[1:-1]]
    P = np.array(path); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.c_[-T[:, 1], T[:, 0]]; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); m = strick(farbe, tile); nx = 70; u = np.linspace(-1, 1, nx); e = np.sqrt(np.clip(1-np.abs(u)**14, 0, 1)); wob = noise2((len(P), nx), 16, seed)*.0022+noise2((len(P), nx), 5, seed+3)*.0006; warp = schief*.009*np.sin(L*33+1)+schief*.006*np.sin(L*77); wd = w/2*(1+schief*.05*np.sin(L*21+2))
    for s in (1, -1):
        off = s*(th*.47*e[None]+wob*(s > 0)); Y = P[:, :1]+N[:, :1]*off; Z = P[:, 1:]+N[:, 1:]*off+.0018*np.sin(u*3+seed)[None]; Xx = u[None]*wd[:, None]+warp[:, None]; sk = schief*.10*np.sin(L*18)[:, None]; b.grid(np.stack([Xx, Y, np.maximum(Z, .0004)], -1), m, np.stack([Xx+sk*(Y), np.broadcast_to(L[:, None], Xx.shape)+schief*.012*np.sin(Xx*46+L[:, None]*9)], -1), True, flip=s > 0)
    for end, (yy, zz), dr in ((0, P[0], -1), (1, P[-1], -1 if lagen % 2 == 0 else 1)):
        if zz < h*.5: continue
        for i in range(26): x = (i-12.5)/13*w/2*.96; q = np.linspace(0, 1, 8); b.tube(np.c_[x+g.normal(0, .0016)*q, yy+dr*(.004+q*.026), np.maximum(.0015, zz-q**2*min(zz, .022)+.001*np.sin(q*9+i))], .0013, m, 7)
    return done(b, 'schal', (0, 0, h), h=h)
def schalstapel(anzahl=8, farbe=BLAU, je=6, **k):
    """list of (object, x, y, z, yaw) for stacks of folded scarves"""
    out = []; g = np.random.default_rng(4); cols = ('#243a5e', '#28406a', '#203454', '#2b4268'); n = 0; s = 0
    while n < anzahl:
        x = ((s % 3)-1)*.225; y = (s//3)*.19
        for j in range(min(je, anzahl-n)): out.append((x+g.normal(0, .004), y+g.normal(0, .004), j*.0325, g.normal(0, 2.5), cols[(n+s) % 4], n+1)); n += 1
        s += 1
    return out
def wolle(farbe=GRUEN):
    import wardrobe as W; return W.fabric_mat('p_wolle'+farbe, 'wool', srgb(farbe)[:3], seams=False, vary=.16)
def _tuch(b, x0, x1, y0, y1, mat, z=.004, amp=.010, n=110, seed=1, f=None, uvs=1.):
    x, y = np.meshgrid(np.linspace(x0, x1, n), np.linspace(y0, y1, n), indexing='ij'); c = n/120 if n > 150 else 1; Z = z+amp*(.55*noise2((n, n), 34*c, seed)+.30*noise2((n, n), 15*c, seed+3)+.55); 
    if f: x, y, Z = f(x, y, Z)
    b.grid(np.stack([x, y, Z], -1), mat, np.stack([x, y], -1)*uvs, True); return x, y, Z
def mantel_offen(farbe=GRUEN, futter='#3d2227', **k):
    """lying open coat: wool at the left and right, satin lining with a seam that is undone; z of the opening ~ .012, opening centre = origin, things slide out towards -Y"""
    b = MB(2); wo = wolle(farbe); m, nt = None, None; st = pbr('futter'+futter, futter, .44, .06, var=.10, bump=.12, bscale=2200, rvar=.05, spec=.5)
    def falten(x, y): w = lambda a, k, s: (.5+.5*np.sin((x*math.cos(a)+y*math.sin(a)+.010*np.sin(y*9+s))*k+s))**2; return .0030*w(.22, 48, 1.)*(.4+.6*np.sin(y*7+1)**2)+.0016*w(-.30, 71, 2.4)*(.5+.5*np.sin(y*6+x*8+4))
    _tuch(b, -.55, .55, -.55, .60, wo, .001, .007, 130, 3)
    sl = lambda x: .012*np.sin(x*22+.5)      # seam line
    def lower(x, y, Z): return x, y, Z+falten(x, y)*np.clip((.02-y)/.05, 0, 1)
    _tuch(b, -.135, .150, -.40, .05, st, .010, .008, 260, 7, lower)
    def upper(x, y, Z):     # flap: front edge follows the seam and gapes in the middle
        t = (y-y.min())/(y.max()-y.min()); gap = np.exp(-(x/.090)**4); y2 = sl(x)+t*(.46-sl(x)); edge = np.exp(-(t/.10)); return x, y2+.018*gap*edge, Z+.004+gap*edge*.021+.0022*np.sin(x*150+2*np.sin(x*30))*edge+falten(x, y2+.3)*np.clip(t*7, 0, 1)
    _tuch(b, -.135, .150, 0, .46, st, .012, .008, 260, 12, upper); g = np.random.default_rng(5)
    for s, x0 in ((-1, -.122), (1, .136)):       # wool facing (lapels) over the lining edges
        def facing(x, y, Z, s=s, x0=x0): u = (x-x.min())/(x.max()-x.min()); u = u if s > 0 else 1-u; return x0+s*(.004+u*.40)+.010*np.sin(y*9+s), y, .021+.006*np.sin(math.pi*np.clip(u*4, 0, 1))+Z*.8-.016*np.clip(u*1.6-.4, 0, 1)-.013*np.exp(-u*70)
        X, Y, H = _tuch(b, 0, 1, -.50, .60, wo, .004, .010, 260, 20+s, facing); P = np.stack([X, Y, H], -1).reshape(-1, 3); from scipy.spatial import cKDTree; tr = cKDTree(P[:, :2]); garn = pbr('naht_ton', '#43574a', .75)
        def auf(x, y): dd, ii = tr.query((x, y), 4); return float((P[ii, 2]/(dd+1e-5)).sum()/(1/(dd+1e-5)).sum())
        for i in range(120):   # tone-on-tone top stitching, pulled into the cloth
            y = -.46+i*.0078; q = np.linspace(0, 1, 5); yy = y+.0056*q; xx = x0+s*.011+.010*np.sin(yy*9+s); b.tube(np.c_[xx, yy, [auf(u_, v_) for u_, v_ in zip(xx, yy)]+.0003*np.sin(math.pi*q)-.0001], .00042, garn, 6)
    for i in range(15):       # torn threads at the opening
        x = g.uniform(-.10, .10); L = g.uniform(.008, .024); q = np.linspace(0, 1, 8); a = g.normal(-1.5, .7); zz = .034-.013*q+.004*np.sin(q*5+i); b.tube(np.c_[x+L*q*np.cos(a)+.002*np.sin(q*7+i), sl(x)+.016+L*q*np.sin(a), zz], .00035, pbr('naht_h', '#c9b98e', .7), 5)
    for i, yy in enumerate((-.24, .10)): lathe(b, [(0, .0045), (.006, .004), (.0095, .005), (.0110, .003), (.0112, 0)], (.170, yy, .036), pbr('knopf', '#2a1c12', .25, coat=.5), 48)
    return done(b, 'mantel_offen', (0, 0, 0))
def mantel_haengend(farbe='#2f3135', kapuze=False, nass=False, L=1.0, B=.44, kind='wool', knoepfe=True, **k):
    """garment hanging on a hook at the origin, back at y=0, hanging down"""
    b = MB(3); g = np.random.default_rng(3 if not nass else 8)
    if kind == 'wool': m = wolle(farbe)
    else: m = pbr('regen'+farbe, farbe, .16, coat=1., var=.05, rvar=.04, bump=.03, bscale=60)
    nu, nv = 200, 130; v = np.linspace(0, 1, nv)[:, None]; u = np.linspace(-1, 1, nu)[None]; sh = np.clip(v/.10, 0, 1)**.55; W = B*(.16+.42*sh+.13*v)*.62; dep = .030+.050*np.clip(v*4, 0, 1)+.030*v; x = W*u; prof = np.clip(1-np.abs(u)**2.6, 0, 1)**.5
    fold = (.020*np.sin(u*9+1.2+v*1.0)+.013*np.sin(u*17+v*2.2))*np.clip(v*1.8-.15, 0, 1)+.004*noise2((nv, nu), 14, 5); y = -(dep*prof+fold*prof)-.004; z = -v*L-.05*np.clip(1-v/.12, 0, 1)*0-.055*np.abs(u)**1.4*np.exp(-v*9)+.010*np.sin(u*6)*v; b.grid(np.stack([x, y, np.broadcast_to(z, x.shape)], -1), m, np.stack([x*1.25, np.broadcast_to(-v*L, x.shape)], -1), True)
    for s in (-1, 1):       # sleeves
        t = np.linspace(0, 1, 60); P = np.c_[s*(B*.315+.055*t**.7+.010*np.sin(t*4)), -.035-.035*np.sin(t*2.6), -.10-t*L*.60]; rr = .052-.012*t+.004*np.sin(t*22)*np.exp(-((t-.45)/.2)**2); rr[-1] = .034; b.tube(P, rr, m, 40, caps=True)
    if knoepfe:
        q = np.linspace(.12, .97, 60); xs = np.full(60, .012); yy = np.interp(q, v[:, 0], y[:, nu//2]); b.tube(np.c_[xs, yy-.002, -q*L], .0022, m, 8)
        for i in range(4 if not nass else 5): qv = .28+i*.15; yy = np.interp(qv, v[:, 0], y[:, nu//2+4]); b_ = rx(90); c = np.array((-.012, yy-.004, -qv*L)); sph(b, c, .0125, pbr('knopf', '#17130f' if not nass else '#d8dde0', .25, coat=.5), sq=(1, .35, 1))
    if not kapuze:
        for s in (-1, 1): b.grid(np.array([[(s*(.012+.085*a_*(1-b__*.9)+.018*b__), -.050-.030*math.sin(a_*2.2)-.045*b__**.6, -.012-.27*b__+.010*a_) for a_ in np.linspace(0, 1, 16)] for b__ in np.linspace(0, 1, 24)]), m, np.array([[(a_*.1, b__*.27) for a_ in np.linspace(0, 1, 16)] for b__ in np.linspace(0, 1, 24)]), True, flip=s > 0)
        b.tube(np.c_[.080*np.cos(np.linspace(math.pi*.02, math.pi*.98, 30)), -.030-.032*np.sin(np.linspace(0, math.pi, 30)), .004+.030*np.sin(np.linspace(0, math.pi, 30))-.02], .015, m, 16)
    else: t = np.linspace(0, math.pi, 40); [b.tube(np.c_[(.105-.02*q)*np.cos(t)*1., -.060-.020*q-.02*np.sin(t), -.035-(.115-.02*q)*np.sin(t)], .020-.002*q, m, 18) for q in range(3)]
    if nass:
        dr = p.glass('tropfen', (1, 1, 1))
        for i in range(260): a, q = g.uniform(-.92, .92), g.uniform(.05, .99); iu, iv = int((a+1)/2*(nu-1)), int(q*(nv-1)); r_ = .0012+.0035*g.random()**2.5; sph(b, (x[iv, iu], y[iv, iu]-r_*.3, z[iv, iu] if z.ndim == 2 and z.shape[1] == nu else -q*L), r_, dr, 12, 8, sq=(1, .6, 1.35))
        for i in range(9): iu = int(g.uniform(.12, .88)*nu); r_ = .0045; sph(b, (x[-1, iu], y[-1, iu], -L-.006), r_, dr, 14, 10, sq=(1, 1, 1.6))
    b.tube([(0, .0, .03), (0, -.045, .028), (0, -.062, .042), (0, -.060, .058)], .006, steel(), 16); lathe(b, [(0, .0), (.02, 0), (.02, .006), (0, .007)], (0, 0, 0), steel()); return done(b, 'mantel_h', (0, 0, 0))
def tastenhandy(img=None, **k):
    """old keypad phone, front face up when laid flat; img = small screen picture 4:3"""
    b = MB(1); w, h, d = .050, .118, .0165; m = pbr('altplastik', '#3c4650', .42, coat=.15, var=.06, bump=.12, bscale=900); s_ = pbr('altsilber', '#a9adb0', .3, .5, var=.08); kb = pbr('gummitaste', '#d8dadb', .5, var=.04); slab(b, w, h, d, .013, .0045, m, m, m, k=12); slab(b, .044, .043, .0010, .004, .0004, black(), c=(0, -d/2-.0002, .028)); im = img or graphic('tastendisplay', name='Unbekannt'); plane_img(b, .037, .034, .0012, p.screen(im, 1.0), (0, -d/2-.0009, .029)); b.box((0, -d/2-.0002, .0535), (.014, .0008, .0016), black(), bevel=.0003); lab = '1 2 3 4 5 6 7 8 9 * 0 #'.split()
    for i, c in ((-1, '#3a9a55'), (1, '#b53a34')): slab(b, .013, .0068, .0020, .003, .0008, pbr('ruf'+c, c, .4), c=(i*.0145, -d/2-.0008, -.0015))
    slab(b, .011, .0100, .0022, .0045, .0009, s_, c=(0, -d/2-.0008, -.0015))
    for i, t in enumerate(lab): r, c = divmod(i, 3); f = X._druck('taste_'+str(ord(t)), lambda t=t: _taste(t)); slab(b, .0128, .0088, .0022, .0028, .0008, imgmat(f, 'plastik'), kb, c=((c-1)*.0147, -d/2-.0009, -.0140-r*.0107))
    return done(b, 'tastenhandy', (0, 0, -.02), mitte=(0, 0, .01))
def _taste(t): im = G.Image.new('RGB', (260, 180), (216, 218, 219)); G.ImageDraw.Draw(im).text((130, 92), t, font=X.F('inter7', 130), fill=(30, 34, 42), anchor='mm'); return im
def stoppuhr(zeit='00:11', **k):
    """digital stopwatch lying, ring on top"""
    b = MB(1); m = pbr('uhrgehaeuse', '#1c1f24', .38, coat=.2, bump=.1, bscale=1200); a = pbr('uhrring', '#d8b12c', .35, coat=.3); slab(b, .070, .066, .017, .024, .005, m, m, m, k=16); slab(b, .062, .042, .0016, .010, .0006, a, c=(0, -.0088, .004), k=12); plane_img(b, .054, .0235, .003, imgmat(graphic('stoppuhr', zeit=zeit), 'plastik'), (0, -.0098, .005)); plane_img(b, .056, .0255, .003, p.thin_glass(), (0, -.0104, .005))
    for x, c in ((-.022, '#c8382c'), (0, '#c9ccd0'), (.022, '#c9ccd0')): sph(b, (x, 0, .034 if x else .037), .0065, pbr('knopf'+c, c, .35, coat=.3), sq=(1, .9, .8))
    t = np.linspace(0, 2*math.pi, 40); b.tube(np.c_[.009*np.cos(t), 0*t, .0475+.009*np.sin(t)], .0013, steel(), 12, caps=False); [slab(b, .0125, .006, .002, .002, .0007, pbr('knopfg', '#8c9096', .4), c=(x, -.0092, -.0235)) for x in (-.012, .012)]; return done(b, 'stoppuhr', (0, 0, 0))
def muenze(b, wert, c, rot=None, seed=1):
    """euro-like coin with only the number; wert in cent"""
    r, h, rim, mid = {200: (.01288, .0022, 'n', 'g'), 100: (.01163, .0023, 'g', 'n'), 50: (.01213, .0024, 'g', 'g'), 20: (.01113, .0021, 'g', 'g'), 10: (.00988, .0019, 'g', 'g'), 5: (.0106, .0017, 'k', 'k')}[wert]; im = X._druck(f'muenze_{wert}', lambda: _muenzbild(wert, rim, mid)); T = np.eye(3) if rot is None else rot; c = np.asarray(c, float); sm = dict(n=pbr('nickel', '#c4c2bc', .25, 1., var=.2), g=brass(), k=pbr('kupfer', '#a8623c', .3, 1., var=.3))[rim]; bm = MB(1); pr = [(r-.0014, h), (r-.0007, h+.0002), (r, h-.0003), (r, .0003), (r-.0005, 0), (0, 0)]; t = np.linspace(0, 2*math.pi, 73); P = np.array(pr); G_ = np.stack([P[:, :1]*np.cos(t), P[:, :1]*np.sin(t), np.repeat(P[:, 1:], 73, 1)], -1); b.grid(G_ @ T.T+c, sm, None, True)
    q = np.linspace(0, 2*math.pi, 73)[:-1]; o = np.c_[(r-.0012)*np.cos(q), (r-.0012)*np.sin(q), np.full(72, h)]; b.raw(o @ T.T+c, [list(range(72))], _muenzmat(im, wert), np.c_[np.cos(q)*.5+.5, np.sin(q)*.5+.5], False)
def _muenzmat(im, w):
    n_ = f'p_muenze{w}'; m = bpy.data.materials.get(n_)
    if m and n_ in p._mc.get('_m', ()): return m
    m = bpy.data.materials.new(n_); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(im); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .30; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .8; bu.inputs['Distance'].default_value = .0008; nt.links.new(t.outputs[0], b.inputs['Base Color']); nt.links.new(t.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal']); p._mc.setdefault('_m', []).append(n_); return m
def _muenzbild(w, rim, mid):
    C = dict(n=(196, 194, 188), g=(206, 164, 82), k=(178, 104, 66)); im = G.Image.new('RGB', (512, 512), C[rim]); d = G.ImageDraw.Draw(im)
    if rim != mid: d.ellipse([86, 86, 426, 426], fill=C[mid]); d.ellipse([82, 82, 430, 430], outline=(110, 96, 70), width=6)
    dk = tuple(int(v*.42) for v in C[mid]); d.text((256, 226), str(w//100 if w >= 100 else w), font=X.F('inter9', 270 if w >= 100 else 230), fill=dk, anchor='mm'); d.text((256, 378), 'EURO' if w >= 100 else 'CENT', font=X.F('inter7', 66), fill=dk, anchor='mm'); return im
def muenzen(werte=(200, 200, 50, 20, 10), abstand=.0275, haufen=False, **k):
    b = MB(1); g = np.random.default_rng(6)
    for i, w in enumerate(werte): muenze(b, w, (g.normal(0, .017), g.normal(0, .013), .0001+i*.0011) if haufen else ((i-(len(werte)-1)/2)*abstand, g.normal(0, .0008), .0001), rz(g.normal(0, 9)) if not haufen else rz(g.random()*360) @ rx(g.normal(0, 5)), i)
    return done(b, 'muenzen', (0, 0, 0))
def scheine(b, v, c, rot, seed=1, curl=.0035, wave=.003, crumple=.0014, n=50): w, h = [x/1000 for x in G.NOTE[v][2:]]; m = imgmat(graphic('geldschein', betrag=v, seed=seed % 5+1)); sheet(b, w, h, m, m, curl=curl, wave=wave, crumple=crumple, seed=seed, n=n, c=c, rot=rot)
def geldstapel(betrag=2000, v=100, seed=1, **k):
    """loose pile of notes of one value, exact number of notes"""
    b = MB(1); g = np.random.default_rng(seed); n = int(betrag/v)
    for i in range(n): scheine(b, v, (g.normal(0, .0045), g.normal(0, .0035), .0002+i*.00062), rz(g.normal(0, 4.5)) @ rx(-90), 3, curl=.0016, wave=.0005, crumple=.00012, n=26)
    return done(b, 'geldstapel', (0, 0, 0), h=n*.00062)
def buendel(b, v, c, yaw=0, n=50, seed=1):
    """banded bundle of notes"""
    w, h = [x/1000 for x in G.NOTE[v][2:]]; T = rz(yaw); c = np.asarray(c, float); H = n*.00016+.004; mt = imgmat(graphic('geldschein', betrag=v, seed=seed % 5+1)); g = np.random.default_rng(seed)
    for i in range(int(H/.0006)): b.box(c+T @ np.array((g.normal(0, .0005), g.normal(0, .0004), .0003+i*.0006)), (w-.0006*g.random(), h-.0005*g.random(), .00045), pbr('scheinrand'+str(i % 3), ('#d9d6c6', '#b7c3b2', '#cfc9b4')[i % 3], .8), rot=T, bevel=.0001)
    sheet(b, w, h, mt, None, curl=.0006, wave=.0008, seed=seed, n=30, c=c+(0, 0, H), rot=T @ rx(-90)); bd = pbr('banderole', '#e8e2d2', .7, bump=.1); b.box(c+(0, 0, H/2+.0006), (.030, h+.0016, H+.0016), bd, rot=T, bevel=.0004)
def geldbuendel(betrag=18000, **k):
    """18 bundles look: exact = 100 notes of 50 = 5000 -> here 9 bundles of 20 x 100"""
    b = MB(1); n = max(1, round(betrag/2000)); P = [(-.082, -.045, 0, 4), (.080, -.047, 0, -5), (-.080, .046, 0, -3), (.083, .045, 0, 6), (-.078, -.004, 1, 12), (.080, -.002, 1, -9), (.0, .0, 2, 3), (-.02, -.10, 0, 14), (.012, .004, 3, -8)]
    for i in range(n): x, y, l, a = P[i % 9]; buendel(b, 100, (x, y, .0002+l*.0135), a, 45, i+1)
    return done(b, 'geldbuendel', (0, 0, 0))
def kuvert(img=None, w=.22, h=.135, farbe='#ece6d6', geld=0, dick=.004, scheinwert=50, knick=0., offen=False, seed=1, raus=.045, **k):
    """envelope lying, writing side up (img fills the front), notes stick out at the top edge"""
    b = MB(2); m = pbr('kuvert'+farbe, farbe, .7, bump=.2, var=.06); g = np.random.default_rng(seed); th = dick; n = 70; u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n), indexing='ij'); pil = (np.clip(1-np.abs(u)**4, 0, 1)*(np.clip(1-np.abs(v)**4, 0, 1) if not geld else np.where(v < 0, np.clip(1-np.abs(v)**4, 0, 1), 1)))**.5; cr = knick*(.0016*noise2((n, n), 11, seed)+.0014*np.abs(noise2((n, n), 6, seed+2))); Z = .0006+(.0016 if geld else 0)+th*pil+.0008*noise2((n, n), 20, seed+4)*pil+cr; q = np.stack([u*w/2, v*h/2, Z], -1); b.grid(q, imgmat(img, 'papier') if img else m, np.stack([u*.5+.5, v*.5+.5], -1), True); b.grid(np.stack([u*w/2, v*h/2, np.full_like(u, .0003)], -1), m, None, False, flip=True)
    if geld:
        k_ = min(14, int(geld)); hw = min(G.NOTE[scheinwert][2]/1000, w*.86)
        for i in range(k_): scheine(b, scheinwert, (g.normal(0, .006)+(i-(k_-1)/2)*.0016, h/2-.036+raus+g.normal(0, .004), .0007+i*th*.62/k_), rz(g.normal(0, 3.2)) @ rx(-90), seed, curl=.0008, wave=.0004, crumple=.0001, n=30)
        b.grid(np.array([[(x*w/2, h/2+.0002, z) for z in (0, .0006)] for x in np.linspace(-1, 1, 30)]), m)
    if offen: b.raw(np.array([(-w/2, h/2, .001), (w/2, h/2, .001), (0, h/2+.060, .010)]), [[0, 1, 2]], m, np.zeros((3, 2))); b.raw(np.array([(-w/2, h/2, .0009), (w/2, h/2, .0009), (0, h/2+.060, .0099)]), [[2, 1, 0]], m, np.zeros((3, 2)))
    return done(b, 'kuvert', (0, 0, 0), w=w, h=h, mitte=(0, 0, th))
def schluessel_nr(nummer='47', **k):
    """one small locker key with a round numbered tag, lying flat in the XZ plane (front -Y)"""
    b = MB(1); b2 = p.schluessel(n=1); b2.name = 'ring'; im = X._druck('marke_'+nummer, lambda: _marke(nummer)); t = np.linspace(0, 2*math.pi, 65)[:-1]; r = .0175; c = np.array((.0, -.0022, .029)); m = brass(); T = rx(90)
    X_ = np.array([(r*math.cos(a), r*math.sin(a)) for a in t]); pr = [(r-.0005, -.0013), (r, -.0009), (r, .0009), (r-.0005, .0013)]; b.grid(np.array([np.c_[q*np.cos(np.r_[t, t[:1]]), np.full(65, y), q*np.sin(np.r_[t, t[:1]])] for q, y in pr])+c, m, None, True); b.raw(np.c_[X_[:, 0]*.98, np.full(64, -.0013), X_[:, 1]*.98]+c, [list(range(64))], _muenzmat(im, 'n'+nummer), np.c_[X_/r*.5+.5], False); o = b.obj('marke', p._col()); o.name = 'marke'; return p_join([b2, o], 'schluessel')
def _marke(n): im = G.Image.new('RGB', (512, 512), (206, 164, 82)); d = G.ImageDraw.Draw(im); d.ellipse([22, 22, 490, 490], outline=(120, 88, 36), width=10); d.ellipse([232, 440, 280, 488], fill=(40, 30, 16)); d.text((256, 246), n, font=X.F('inter9', 310), fill=(58, 40, 14), anchor='mm'); return im
def p_join(obs, name):
    for o in bpy.context.view_layer.objects: o.select_set(False)
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    with bpy.context.temp_override(active_object=obs[0], selected_objects=obs, selected_editable_objects=obs): bpy.ops.object.join()
    obs[0].name = name; return obs[0]
def schluessel_rot(**k):
    """key with a red tag"""
    b2 = p.schluessel(n=1); b = MB(1); rot = pbr('anhrot', '#c0201c', .32, coat=.4, var=.05); Q = ry(-38); c = Q @ np.array((0, 0, -.036)); c[1] = .0038; slab(b, .021, .046, .0035, .006, .0012, rot, rot, rot, c=c, rot=Q); o = b.obj('anh', p._col()); return p_join([b2, o], 'schluessel')
def schublade(offen=.27, w=.46, h=.135, t=.40, schluessel=False, farbe='#8f7a62', **k):
    """desk with one drawer pulled out towards -Y by `offen` m.  Front plate at y=-offen, floor of the drawer z=.012; lock in the middle of the front"""
    b = MB(1); m = wood('eiche'); d2 = pbr('schubboden', '#cbb692', .55, var=.08); f = -offen; th = .013; b.box((0, f-.010, h/2), (w+.03, .020, h+.02), m, bevel=.0025); b.box((0, f+t/2, .006), (w-.01, t, .008), d2, bevel=.001)
    for s in (-1, 1): b.box((s*(w/2-th/2), f+t/2, h*.42), (th, t, h*.78), d2, bevel=.0015)
    b.box((0, f+t-.006, h*.42), (w-.02, .012, h*.78), d2, bevel=.0015); b.box((0, .25, h+.035), (w+.5, .5, .032), m, bevel=.004); [b.box((s*(w/2+.14), .25, -.2), (.24, .5, .72), m, bevel=.004) for s in (-1, 1)]; b.box((0, .25, -.012), (w+.05, .5, .018), m, bevel=.002); b.box((0, .30, h/2), (w, .01, h+.02), black()); b.box((0, .02, -.28), (w+.05, .02, .50), pbr('schattenholz', '#3a2c20', .8))
    for s in (-1, 1): b.tube([(s*.115-.035, f-.020, h*.42), (s*.115-.032, f-.040, h*.42), (s*.115+.032, f-.040, h*.42), (s*.115+.035, f-.020, h*.42)], .0042, steel(), 16)
    lathe_y(b, [(.0125, 0), (.0125, .003), (.0112, .0045), (.0048, .0045), (.0045, .002), (0, .002)], (0, f-.020, h*.62), brass()); b.box((0, f-.0225, h*.62), (.0022, .0035, .0085), black(), bevel=.0003); return done(b, 'schublade', (0, 0, 0), f=f, lz=h*.62)
def lathe_y(b, prof, c, mat, n=64):
    t = np.linspace(0, 2*math.pi, n+1); P = np.array(prof, float); b.grid(np.stack([P[:, :1]*np.cos(t), np.repeat(-P[:, 1:], n+1, 1), P[:, :1]*np.sin(t)], -1)+np.asarray(c, float), mat, None, True, flip=True)
def schluessel_im_schloss(**k):
    """key sticking in a lock at the origin (pointing +Y), red tag hanging down"""
    b = MB(1); s = steel(); b.box((0, -.010, 0), (.0022, .022, .0070), s, bevel=.0003); o = np.linspace(0, 2*math.pi, 41); R_, r = .0118, .0042; pr = [(r, -.0011), (R_, -.0011), (R_, .0011), (r, .0011), (r, -.0011)]
    b.grid(np.array([np.c_[np.full(41, x), -.031+q*np.cos(o), q*np.sin(o)] for q, x in pr]), s, None, True); rg = np.linspace(0, 2*math.pi, 40); b.tube(np.c_[.0095*np.cos(rg), -.033+0*rg, -.0140+.0095*np.sin(rg)], .0008, s, 10, caps=False); rot = pbr('anhrot', '#c0201c', .32, coat=.4, var=.05); slab(b, .022, .046, .0035, .006, .0012, rot, rot, rot, c=(0, -.034, -.0445), rot=rx(3) @ ry(4)); return done(b, 'schluessel_s', (0, 0, 0))
def geschlossen_laptop(w=.325, d=.225, **k): b = MB(2); al = pbr('alu', '#a9abb0', .42, 1., var=0, rvar=0, bump=.05, bscale=3000); slab(b, w, d, .0165, .011, .0045, al, al, al, c=(0, 0, .0085), rot=rx(-90)); return done(b, 'laptop_zu', (0, 0, 0), h=.0168)
def kasse(img=None, **k):
    """open cash drawer with compartments and coins, display behind; drawer centre = origin"""
    b = MB(2); m = pbr('kassenlack', '#2b2e33', .45, coat=.2, bump=.15, bscale=1500); i_ = pbr('ladeneinsatz', '#43474e', .55, bump=.1); W, D = .40, .26; b.box((0, 0, .004), (W, D, .008), i_, bevel=.002); [b.box((s*W/2, 0, .025), (.008, D, .05), m, bevel=.002) for s in (-1, 1)]; [b.box((0, s*D/2, .025), (W, .008, .05), m, bevel=.002) for s in (-1, 1)]; b.box((0, -.02, .022), (W, .005, .036), i_, bevel=.001); g = np.random.default_rng(5)
    for j in range(1, 5): b.box((-W/2+j*W/5, -.075, .020), (.005, .105, .032), i_, bevel=.001); b.box((-W/2+j*W/5, .055, .020), (.005, .145, .032), i_, bevel=.001)
    for j, v in enumerate((200, 100, 50, 20, 10)):
        for q in range(15): muenze(b, v, (-W/2+(j+.5)*W/5+g.uniform(-.020, .020), -.075+g.uniform(-.030, .030), .009+.0011*q), rz(g.random()*360) @ rx(g.normal(0, 12)), q)
    for j, v in enumerate((50, 20, 20, 10, 5)):
        for q in range(4): scheine(b, v, (-W/2+(j+.5)*W/5+g.normal(0, .002), .055, .012+q*.0016), rz(90+g.normal(0, 2)) @ rx(-90), q+j, curl=.002, n=24)
    b.box((0, D/2+.13, .050), (W+.05, .24, .12), m, bevel=.008); T = rx(-28); c = np.array((0, D/2+.075, .160)); slab(b, .34, .135, .022, .010, .004, m, m, m, c=c, rot=T)
    if img: plane_img(b, .318, .1187, .003, p.screen(img, 1.05, True), c+T @ np.array((0, -.0114, 0)), T)
    return done(b, 'kasse', (0, 0, 0), disp=tuple(c))
def geldboerse(farbe='#7a2e2c', **k):
    """small open purse with a few coins"""
    b = MB(1); m = texmat('boerse', 'leather_col.jpg', 'leather_nor.jpg', .12, farbe, (.35, .55), .6); slab(b, .115, .080, .010, .012, .0045, m, m, m, c=(0, 0, .006), rot=rx(-90), uv='m'); slab(b, .115, .075, .008, .012, .0035, m, m, m, c=(0, .072, .030), rot=rx(-28), uv='m'); lathe(b, [(.0, .0035), (.030, .004), (.036, .010), (.039, .010), (.040, .008)], (0, 0, .004), pbr('boersenfutter', '#c9b393', .8), 48); g = np.random.default_rng(2); [muenze(b, v, (g.uniform(-.017, .017), g.uniform(-.014, .014), .0095+i*.001), rx(g.normal(0, 9)), i) for i, v in enumerate((50, 20, 10, 5, 10))]; return done(b, 'boerse', (0, 0, 0))
def kuchenschachtel(**k):
    """white box, lid with a window, small chocolate cake inside"""
    b = MB(2); m = pbr('schachtel', '#f2efe8', .55, bump=.1, var=.03); W, D, H = .20, .20, .105; b.box((0, 0, .002), (W, D, .003), m); [b.box((s*W/2, 0, H/2), (.0022, D, H), m, bevel=.0006) for s in (-1, 1)]; b.box((0, D/2, H/2), (W, .0022, H), m, bevel=.0006); fr = .026
    for c, s in (((0, 0, .010), (W, .0022, .020)), ((0, 0, H-.008), (W, .0022, .016)), ((-W/2+.011, 0, H/2+.002), (.022, .0022, H-.036)), ((W/2-.011, 0, H/2+.002), (.022, .0022, H-.036))): b.box(np.array(c)-(0, D/2, 0), s, m, bevel=.0005)
    for c, s in (((0, -D/2+fr/2, H), (W, fr, .0022)), ((0, D/2-fr/2, H), (W, fr, .0022)), ((-W/2+fr/2, 0, H), (fr, D-2*fr, .0022)), ((W/2-fr/2, 0, H), (fr, D-2*fr, .0022))): b.box(c, s, m, bevel=.0005)
    f = p.thin_glass(); b.quad([(-W/2, -D/2, H-.0005), (W/2, -D/2, H-.0005), (W/2, D/2, H-.0005), (-W/2, D/2, H-.0005)], f); b.quad([(-W/2, -D/2+.001, 0), (W/2, -D/2+.001, 0), (W/2, -D/2+.001, H), (-W/2, -D/2+.001, H)], f); ck = food('schokokuchen', '#2e170d', '#3f2112', '#1f0f08', .35, 50, .6, .0015, .1, .5); lathe(b, [(0, .004), (.068, .004), (.072, .010), (.072, .056), (.068, .064), (0, .066)], (0, 0, 0), ck, 96, 4)
    for i in range(8): a = i*math.pi/4; lathe(b, [(0, 0), (.011, 0), (.012, .004), (.008, .010), (.004, .014), (0, .019)], (.054*math.cos(a), .054*math.sin(a), .064), pbr('sahne', '#f6efe2', .4, sss=.3, var=.02), 24); sph(b, (.054*math.cos(a), .054*math.sin(a), .086), .0058, pbr('kirsche', '#8f1018', .12, coat=.8))
    return done(b, 'kuchenschachtel', (0, 0, H/2), h=H)
def toertchen(**k):
    """fine plate, brown tartlet with a high white foam cap and a mint leaf"""
    b = MB(4); _plate(b, (0, 0, 0), .125); z = .0075; tk = food('toertchen', '#7a4a22', '#5a3216', '#96622f', .6, 60, .9, .0018, .1, .1); lathe(b, [(0, 0), (.034, 0), (.037, .003), (.0385, .020), (.036, .024), (0, .024)], (0, 0, z), tk, 96, 3); fm = pbr('schaumkrone', '#fbfbfa', .55, sss=.35, bump=.35, bscale=500, var=.01); t = np.linspace(0, 2*math.pi*5.2, 420); q = np.linspace(0, 1, 420); rad = .026*(1-q)**.75+.001; b.tube(np.c_[rad*np.cos(t), rad*np.sin(t), z+.030+.046*q], .0098*(1-.62*q)+.0008, fm, 20); lathe(b, [(0, 0), (.027, 0), (.028, .008), (.018, .030), (.004, .046), (0, .047)], (0, 0, z+.022), fm, 48, 3)
    mi = p.leafmat('minze', '#3f8f3a', '#9ccf7a'); [p._leaf(b, (.006, -.008, z+.070), .024, .014, mi, rz(a) @ rx(24), i+3, .12, .3, .5) for i, a in enumerate((205, 140))]
    sa = pbr('sauce_rot', '#7e1220', .08, coat=.8); g = np.random.default_rng(3); [sph(b, (.070*math.cos(a), .070*math.sin(a), z+.0012), r_, sa, 20, 8, sq=(1, 1, .28)) for a, r_ in ((-2.3, .0062), (-2.0, .0048), (-1.75, .0036), (-1.55, .0026))]; return done(b, 'toertchen', (0, 0, 0))
def spruehdose(img=None, r=.026, h=.165, **k):
    b = MB(1); w = pbr('dosenweiss', '#eef0f0', .25, .2, coat=.5, var=.02); lathe(b, [(0, .001), (r-.002, .001), (r, .004), (r, h*.82), (r-.002, h*.85), (r*.72, h*.90), (r*.70, h*.90)], (0, 0, 0), w, 96, 2); lathe(b, [(r*.70, h*.89), (r*.72, h), (r*.62, h+.008), (0, h+.009)], (0, 0, 0), pbr('kappe', '#d9dcde', .35), 64, 2); b.box((0, -r*.66, h-.001), (.008, .010, .006), pbr('kappe', '#d9dcde', .35), bevel=.001)
    if img: a = np.linspace(-1.45, 1.45, 60); Z = np.linspace(h*.74, h*.12, 10); b.grid(np.stack([np.broadcast_to((r+.0003)*np.sin(a), (10, 60)), np.broadcast_to(-(r+.0003)*np.cos(a), (10, 60)), np.broadcast_to(Z[:, None], (10, 60))], -1), imgmat(img, 'plastik'), np.stack(np.broadcast_arrays(np.linspace(0, 1, 60)[None], np.linspace(1, 0, 10)[:, None]), -1), True)
    return done(b, 'spruehdose', (0, 0, h/2))
def _schmiermat(seed):
    """thin smeared sauce as a picture with alpha"""
    def f():
        n = 1000; g = np.random.default_rng(seed+3); a = np.zeros((n, n), 'f4'); import cv2
        for i in range(15):
            x, y = g.uniform(230, 770, 2); an = g.normal(.7, .5); L = g.uniform(80, 330); c = g.uniform(-.9, .9); t = np.linspace(0, 1, 60); pt = np.stack([x+L*(t-.5)*np.cos(an+c*t), y+L*(t-.5)*np.sin(an+c*t)], 1); lay = np.zeros_like(a); [cv2.circle(lay, (int(u), int(v)), int(3+26*math.sin(math.pi*min(1, q*1.1))*g.uniform(.6, 1)), 1., -1) for (u, v), q in zip(pt, t)]; a = np.maximum(a, lay*g.uniform(.35, .85))
        st = cv2.GaussianBlur(g.standard_normal((n, n)).astype('f4'), (0, 0), sigmaX=22, sigmaY=2.2); st = cv2.warpAffine(st/st.std(), cv2.getRotationMatrix2D((n/2, n/2), -40, 1.4), (n, n)); a = cv2.GaussianBlur(a, (0, 0), 3)*np.clip(.55+.32*st+.18*G.fbm(n, n, 12, 3, 2), 0, 1); [cv2.circle(a, tuple(int(v) for v in g.uniform(180, 820, 2)), int(g.uniform(2, 9)), .9, -1) for _ in range(38)]
        im = np.zeros((n, n, 4), 'u1'); im[..., :3] = np.array((150, 44, 14)); im[..., 3] = (a*255).clip(0, 235); return G.Image.fromarray(im, 'RGBA')
    im = X._druck(f'schmier{seed}', f); m = bpy.data.materials.new('p_schmier'); m.use_nodes = True; nt = m.node_tree; bs = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(im); nt.links.new(t.outputs[0], bs.inputs['Base Color']); nt.links.new(t.outputs[1], bs.inputs['Alpha']); bs.inputs['Roughness'].default_value = .16; return m
def nudeln(fuellung='voll', kraut=False, seed=1, r=.135, **k):
    """plate of spaghetti with tomato sauce: voll | halb (clean half) | leer (traces of sauce)"""
    b = MB(seed); g = np.random.default_rng(seed); _plate(b, (0, 0, 0), r); z = .0085; nu_ = food('nudel', '#e3bd6a', '#d6a852', '#f0d490', .35, 40, .1, .0003, .35, .4); so = food('tomatensosse', '#7d1206', '#952208', '#560b03', .24, 90, 1.2, .0022, .03, .6); R_ = r*.66
    if fuellung == 'leer':
        disc = np.linspace(0, 2*math.pi, 129); qq = np.linspace(0, 1, 12)[:, None]; b.grid(np.stack([qq*r*.93*np.cos(disc), qq*r*.93*np.sin(disc), .0078+np.interp(qq*.93, [0, .66, .74, .95], [0, .0004, .0056, .0154])+0*disc], -1), _schmiermat(seed), np.stack([qq*np.cos(disc)*.5+.5, qq*np.sin(disc)*.5+.5], -1), True, flip=True)
        for i in range(3): a = g.random()*6.28; t = np.linspace(0, 1, 24); q0 = R_*.7; b.tube(np.c_[q0*math.cos(a)+.03*t, q0*math.sin(a)+.012*np.sin(t*5+i), np.full(24, z+.001)], .0011, nu_, 10)
        return done(b, 'nudeln', (0, 0, 0))
    half = fuellung == 'halb'; H = .034 if not half else .026; dome = lambda x, y: H*np.clip(1-(np.hypot(x, y)/R_)**2, 0, 1)**.7
    for i in range(210 if not half else 170):
        a = g.random()*6.28; q = R_*.80*math.sqrt(g.random()); x0, y0 = q*math.cos(a), q*math.sin(a); t = np.linspace(-1, 1, 34); r0 = g.uniform(.018, .045); a0 = g.random()*6.28; sp = g.uniform(1.2, 2.8); x = x0+r0*np.cos(a0+t*sp); y = y0+r0*np.sin(a0+t*sp); e = np.hypot(x, y); f = np.minimum(1, R_/np.maximum(e, 1e-6)); x, y = x*f, y*f
        if half: x = np.where(x > .004, .004-(x-.004)*.55, x)+.0015*np.sin(t*9+i)
        lay = g.random(); zz = z+dome(x*(1 if not half else 1), y)*(.30+.70*lay)*(1 if not half else np.clip((.010-x)/.03, .22, 1))+.0015*np.sin(t*4+i); b.tube(np.c_[x, y, zz], .00095, nu_, 9)
    c = (-.030 if half else 0, 0); n = 60; th = np.linspace(0, 2*math.pi, 97); q = np.linspace(0, 1, n)[:, None]; Rm = R_*(.50 if not half else .40)*(1+.12*np.sin(3*th+1)+.08*np.sin(5*th)+.05*np.sin(9*th+2)); X_ = c[0]+q*Rm*np.cos(th)*(1 if not half else .72); Y = c[1]+q*Rm*np.sin(th)*(1 if not half else 1.25); N = noise2((n, 97), 6, seed); N[:, -1] = N[:, 0]; b.grid(np.stack([X_, Y, z+dome(X_, Y)*(1 if not half else .95)+.006*np.sqrt(np.clip(1-q**4, 0, 1))+.0035*N*(1-q**3)-.002], -1), so, None, True, flip=True)
    if half: [_steak_piece(b, (x, y, z-.0007), a, b_, .0005, pbr('sosse_duenn', '#b23c1c', .2, coat=.6, var=.4), i, rz(i*50)) for i, (x, y, a, b_) in enumerate(((.035, .03, .012, .003), (.05, -.025, .008, .003), (.028, -.045, .010, .0025)))]
    mi = p.leafmat('basil', '#3a7a2c', '#8fbf6a'); [p._leaf(b, (c[0]+.004, -.004, z+H+.004), .028, .018, mi, rz(a) @ rx(16), i+5, .1, .4, .6) for i, a in enumerate((200, 80) if not half else ())]; return done(b, 'nudeln', (0, 0, 0))
def gabel(**k):
    b = MB(1); m = pbr('stahl_glatt', '#b9babd', .22, 1., var=0, rvar=.03); y = np.linspace(-.095, .02, 20); b.grid(np.array([[(s*(.0045+.0035*np.clip((-q-.02)/.075, 0, 1)), q, .0035) for q in y] for s in (-1, 1)]), m); b.box((0, -.035, .0024), (.012, .12, .0030), m, bevel=.0012); b.tube([(0, .02, .003), (0, .035, .004), (0, .045, .005)], [.004, .0032, .006], m, 16)
    for i in range(4): u = (i-1.5)*.0062; b.tube([((i-1.5)*.003, .043, .005), (u, .055, .0045), (u, .085, .0070), (u, .096, .0090)], [.0018, .0015, .0012, .0007], m, 10)
    return done(b, 'gabel', (0, 0, 0))
def gurke(b, c, r=.022, rot=None): cu = p.graphic_cucumber(); slab(b, 2*r, 2*r, .0042, r*.995, .0005, imgmat(cu, 'plastik'), pbr('gurke', '#274a1a', .3), c=c, rot=(np.eye(3) if rot is None else rot) @ rx(-90), k=16)
def affenteller(inhalt='gurke', daneben=False, stein=True, r=.075, **k):
    """small white plate with a cucumber slice or a grape, grey stone beside it"""
    b = MB(1); _plate(b, (0, 0, 0), r); at = (.082, -.058, .0024) if daneben else (0, 0, .0072)
    if inhalt == 'gurke': gurke(b, at, .023, rz(20))
    elif inhalt: traube(b, (at[0], at[1], at[2]+.0105))
    if stein: sph(b, (-.088, -.045, .0125), .019, food('stein', '#7d7e7e', '#66686a', '#94948f', .85, 90, 1., .0015, 0., 0.), 48, 32, .13, 4, sq=(1.15, .85, .68))
    return done(b, 'affenteller', (0, 0, 0))
def traube(b, c, r=.0115): sph(b, c, r, food('traube', '#9db552', '#87a43c', '#b9c874', .16, 14, .05, .0002, .6, .5), 40, 28, sq=(1.22, 1, 1), rot=rz(30)); c = np.asarray(c, float); b.tube([c+rz(30) @ np.array((r*1.18, 0, 0)), c+rz(30) @ np.array((r*1.55, .001, .003))], .0009, pbr('stiel', '#6b5a2c', .7), 8)
def einzeln(was='gurke', **k):
    b = MB(1); gurke(b, (0, 0, .0024), .023) if was == 'gurke' else traube(b, (0, 0, .0108)); return done(b, was, (0, 0, 0))
def klorolle(**k):
    """toilet paper on a wall holder, axis along X, back at y=0"""
    b = MB(1); pa = pbr('klopapier', '#f4f2ee', .95, bump=.5, bscale=500, var=.02); s = steel(); r = .054; t = np.linspace(0, 2*math.pi, 97); c = np.array((0, -.075, -.06)); pr = [(-.048, .019), (-.048, r-.002), (-.046, r), (.046, r), (.048, r-.002), (.048, .019)]; b.grid(np.array([np.c_[np.full(97, x), q*np.cos(t), q*np.sin(t)] for x, q in pr])+c, pa, None, True); zz = np.linspace(0, 1, 30); b.grid(np.array([np.c_[np.full(30, x), -r-.0008+.003*np.sin(zz*3)*zz, -zz*.075] for x in np.linspace(-.047, .047, 16)])+c, pa, None, True); b.tube([(-.07, 0, 0), (-.07, -.075, -.004), (-.07, -.075, -.06), (.062, -.075, -.06)], .0045, s, 16); lathe_y(b, [(0, .008), (.018, .008), (.02, 0)], (-.07, 0, 0), s); return done(b, 'klorolle', (0, 0, 0))
def haekelhut(farbe='#d88aa0', **k):
    """crocheted cover for a spare roll (doll-less hat with brim)"""
    b = MB(1); m = strick(farbe); t = np.linspace(0, 2*math.pi, 161); pr = [(0, .118), (.02, .117), (.045, .110), (.056, .095), (.058, .06), (.060, .02), (.066, .010), (.080, .004), (.088, .002)]; P = np.array(pr); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); s = np.linspace(0, L[-1], 60); R_ = np.interp(s, L, P[:, 0]); Z = np.interp(s, L, P[:, 1]); w = np.clip((s-L[5])/(L[-1]-L[5]), 0, 1)[:, None]; b.grid(np.stack([(R_[:, None]+.0012*np.cos(t*30))*np.cos(t), (R_[:, None]+.0012*np.cos(t*30))*np.sin(t), Z[:, None]+w*.006*np.sin(t*13)], -1), m, np.stack(np.broadcast_arrays(t[None]*.055, s[:, None]), -1), True, flip=True); sph(b, (0, 0, .127), .013, strick('#f0e3d0'), noise=.06); a = np.linspace(0, 2*math.pi, 90); b.tube(np.c_[.0605*np.cos(a), .0605*np.sin(a), np.full(90, .022)], .0032, strick('#f0e3d0'), 10, caps=False); return done(b, 'haekelhut', (0, 0, 0))
def karton(img=None, w=.13, h=.19, d=.07, farbe='#e9e6dc', leer=False, **k):
    """plain carton with printed front"""
    b = MB(1); m = pbr('karton'+farbe, farbe, .5, coat=.15, bump=.1, var=.03); b.box((0, 0, h/2), (w, d, h), m, bevel=.0022)
    if img: plane_img(b, w*.985, h*.985, .001, imgmat(img, 'karte'), (0, -d/2-.0003, h/2))
    return done(b, 'karton', (0, 0, h/2), h=h, d=d)
def fertiggericht(img=None, **k):
    """flat torn sleeve lying, black empty tray sticks out at the right"""
    b = MB(2); m = pbr('huelle', '#e8e3d6', .5, coat=.2, var=.04); W, D, H = .20, .150, .036; b.box((0, 0, .001), (W, D, .0014), m); [b.box((0, s*D/2, H/2), (W, .0014, H), m, bevel=.0004) for s in (-1, 1)]; x = np.linspace(-W/2, W/2, 50); y = np.linspace(-D/2, D/2, 50); g = np.random.default_rng(3); tear = W/2-.012-.010*np.abs(np.sin(y*140))-.006*np.sin(y*330); P = np.stack([np.minimum(x[:, None], tear[None]), np.broadcast_to(y, (50, 50)), H+.010*np.clip((x[:, None]-W/2+.05)/.05, 0, 1)**2*(1+.5*np.sin(y*60))], -1); b.grid(P, imgmat(img, 'karte') if img else m, np.stack(np.broadcast_arrays((np.minimum(x[:, None], tear[None])+W/2)/W, (y[None]+D/2)/D), -1), True)
    kb = pbr('schale', '#1d1e20', .35, coat=.2); q = .095
    for s in (-1, 1): b.box((q, s*.062, .016), (.13, .0016, .028), kb, rot=rx(s*8)); b.box((q+s*.062, 0, .016), (.0016, .122, .028), kb, rot=ry(-s*8))
    b.box((q, 0, .003), (.122, .118, .0016), kb); b.box((q, 0, .016), (.0022, .118, .024), kb)
    for c, s in (((q, .068, .031), (.146, .012, .0014)), ((q, -.068, .031), (.146, .012, .0014)), ((q+.068, 0, .031), (.012, .146, .0014))): b.box(c, s, kb, bevel=.0004)
    [_steak_piece(b, (q+a, c, .0042), .014, .005, .0008, pbr('sosse_duenn', '#b23c1c', .2, coat=.6, var=.4), i, rz(i*40)) for i, (a, c) in enumerate(((.03, .02), (.02, -.03), (.045, -.01)))]; fo = pbr('folie', '#c9cfd2', .15, .3, coat=.6); sheet(b, .07, .10, fo, fo, curl=.02, wave=.012, crumple=.006, seed=4, n=40, c=(q+.075, .02, .045), rot=rz(30) @ rx(-60)); return done(b, 'fertiggericht', (0, 0, 0))
def museumslabel(img, w=.15, h=.10, **k): b = MB(1); slab(b, w, h, .005, .001, .0006, imgmat(img, 'karte'), pbr('acryl', '#f2f2ef', .3), c=(0, -.0026, 0)); return done(b, 'label', (0, 0, 0))
def kopfhoerer(**k):
    b = MB(1); m = pbr('khplast', '#1a1b1e', .4, coat=.2); po = pbr('polster', '#26262a', .8, bump=.4); t = np.linspace(-.2, math.pi+.2, 50); b.tube(np.c_[.078*np.cos(t), .018+0*t, .095*np.sin(t)], .006, m, 16)
    for s in (-1, 1): T = rz(s*90); o = np.linspace(0, 2*math.pi, 60); b.tube(np.c_[np.full(60, s*.064), .018+.030*np.cos(o), -.022+.036*np.sin(o)], .011, po, 18, caps=False); sph(b, (s*.082, .018, -.022), .036, m, sq=(.35, .95, 1.1))
    return done(b, 'kopfhoerer', (0, 0, 0))
def mischpult(**k):
    b = MB(1); m = pbr('pult', '#202226', .45, coat=.1, bump=.2, bscale=1500); b.box((0, 0, .015), (.20, .14, .030), m, bevel=.004); g = np.random.default_rng(3)
    for i in range(5):
        x = -.075+i*.0375; b.box((x, -.030, .0305), (.0022, .055, .0012), black()); b.box((x, -.030+g.uniform(-.018, .018), .035), (.011, .017, .010), pbr('fader', '#d5d7da', .4), bevel=.002)
        for j in range(2): lathe(b, [(.0065, 0), (.006, .010), (.005, .012), (0, .012)], (x, .022+j*.026, .030), pbr('dreh'+str(j), ('#c9502c', '#3f7fb0')[j], .4), 24, 0)
        sph(b, (x+.010, .009, .0305), .0016, pbr('ledg', '#6dff9a', .3))
    return done(b, 'mischpult', (0, 0, 0))
def essensbox(w=.115, h=.052, **k):
    b = MB(1); m = pbr('kraft', '#c9a676', .75, bump=.3, bscale=600, var=.1); b.box((0, 0, h*.45), (w, w*.86, h*.9), m, bevel=.006); b.box((0, 0, h*.93), (w+.006, w*.86+.006, h*.14), pbr('kraftd', '#e6dcc6', .6, bump=.2), bevel=.003); return done(b, 'essensbox', (0, 0, 0))
def klebestift(**k): b = MB(1); m = pbr('kleber', '#e6e2d2', .4, coat=.3); r = .0105; lathe_x(b, [(0, 0), (r, 0), (r, .062), (r*.94, .063), (r*.94, .070), (r*.80, .070), (r*.78, .078), (0, .079)], m); lathe_x(b, [(r+.0003, .012), (r+.0003, .050)], pbr('klebeband_b', '#2f8f8a', .4)); return done(b, 'klebestift', (0, 0, 0), r=r)
def lathe_x(b, prof, mat, n=48): t = np.linspace(0, 2*math.pi, n+1); P = np.array(prof, float); z0 = P[:, 0].max(); b.grid(np.stack([np.repeat(P[:, 1:], n+1, 1), P[:, :1]*np.cos(t), P[:, :1]*np.sin(t)+z0], -1), mat, None, True, flip=False)
def stift_liegend(kappe=False, farbe='#1d3a7a', dick=False, **k):
    """pen lying along +X, tip at the origin; kappe=True: cap on the tip side with clip; dick = felt marker"""
    b = MB(1); s = 1.75 if dick else 1.; r = .0046*s; m = pbr('stiftl'+farbe, farbe, .25, coat=.6)
    if kappe: lathe_x(b, [(0, .002), (r*.8, .002), (r*1.16, .006), (r*1.18, .052), (r, .0525), (r, .135), (r*.7, .139), (0, .139)], m); b.box((.030, 0, r*1.18*2+.0008), (.040, .0030, .0010), steel(), bevel=.0004); b.box((.0505, 0, r*1.18), (.0022, r*2.46, r*2.46), steel(), bevel=.0007*s)
    else: lathe_x(b, [(0, 0), (.0008*s if not dick else .0022, .001), (.0020*s, .010 if not dick else .007), (r, .024), (r, .135), (r*.7, .139), (0, .139)], m); lathe_x(b, [(.0009*s, .0008), (.00195*s, .0095)], steel() if not dick else black())
    return done(b, 'stift_l', (0, 0, 0), r=r)
def kappe(farbe='#1d3a7a', **k): b = MB(1); r = .0054; lathe_x(b, [(0, 0), (r*.7, 0), (r, .004), (r, .050), (r*.85, .050), (r*.85, .010)], pbr('stiftl'+farbe, farbe, .25, coat=.6)); b.box((.028, 0, r*2+.0008), (.040, .0030, .0010), steel(), bevel=.0004); return done(b, 'kappe', (0, 0, 0))
def bleistift(L=.15, **k):
    """pencil, tip at origin, body along +Z"""
    b = MB(1); o = np.linspace(0, 2*math.pi, 7); r = .0036; b.grid(np.array([np.c_[r*np.cos(o), r*np.sin(o), np.full(7, z)] for z in (.020, L)]), pbr('bleistift', '#c9982a', .35, coat=.4), None, False, flip=False); lathe(b, [(.0036, .020), (.0012, .0055)], (0, 0, 0), pbr('holzspitze', '#d9b487', .7), 24, 0); lathe(b, [(.0012, .0055), (.0003, 0)], (0, 0, 0), pbr('mine', '#2c2c30', .4), 24, 0); lathe(b, [(.0038, L), (.0038, L+.010), (.0034, L+.018), (0, L+.019)], (0, 0, 0), pbr('radierer', '#c98a86', .7), 24, 1); return done(b, 'bleistift', (0, 0, .03))
def topf(**k):
    b = MB(1); s = steel(); r = .095; lathe(b, [(0, .002), (r-.004, .002), (r, .006), (r, .115), (r+.003, .118), (r-.002, .118), (r-.002, .008), (0, .008)], (0, 0, 0), s, 96, 2); lathe(b, [(r-.002, .098), (0, .098)], (0, 0, 0), p.glass('wasser_t', (.95, .97, 1))); [b.tube([(q*r, -.03, .092), (q*(r+.028), -.028, .096), (q*(r+.028), .028, .096), (q*r, .03, .092)], .0055, black(), 14) for q in (-1, 1)]; return done(b, 'topf', (0, 0, 0))
def brot(**k): b = MB(1); _steak_piece(b, (0, 0, .012), .115, .058, .060, food('brot', '#a9662c', '#8a4d1e', '#d9b07a', .7, 26, .9, .003, .1, 0.), 5); return done(b, 'brot', (0, 0, 0))
def milch(**k): b = MB(1); m = pbr('milchkarton', '#eef0f2', .4, coat=.3, var=.02); b.box((0, 0, .095), (.070, .070, .19), m, bevel=.002); b.box((0, 0, .216), (.070, .004, .022), m, bevel=.001); [b.quad([(-.035, s*.035, .19), (.035, s*.035, .19), (.035, 0, .212), (-.035, 0, .212)], m) for s in (-1, 1)]; plane_img(b, .069, .10, .001, imgmat(X._druck('milch', lambda: G.Image.fromarray(np.asarray(X.karte('MILCH', 700, 1000, rand=False, farbe='#cfe0ee')))), 'karte'), (0, -.0353, .09)); return done(b, 'milch', (0, 0, 0))
def _kartenbild(wert=None, farbe='herz', w=590, h=910):
    """face of a playing card (own drawing); wert None = back"""
    im = G.Image.new('RGB', (w, h), (246, 243, 234)); d = G.ImageDraw.Draw(im)
    if wert is None:
        d.rounded_rectangle([34, 34, w-34, h-34], 26, fill=(124, 32, 36)); [d.line([(x, 60), (x+h, 60+h)], fill=(196, 130, 122), width=5) for x in range(-h, w, 46)]; [d.line([(x, 60), (x-h, 60+h)], fill=(196, 130, 122), width=5) for x in range(0, w+h, 46)]
        q = G.Image.new('L', (w, h), 0); G.ImageDraw.Draw(q).rounded_rectangle([46, 46, w-46, h-46], 20, fill=255); o = G.Image.new('RGB', (w, h), (246, 243, 234)); o.paste(im, (0, 0), q); return o
    col = (176, 28, 32) if farbe in ('herz', 'karo') else (26, 26, 30)
    def sym(x, y, r, um=False):
        s = -1 if um else 1; P = lambda *a: [(x+u*r, y+s*v*r) for u, v in a]
        if farbe == 'karo': d.polygon(P((0, -1), (.72, 0), (0, 1), (-.72, 0)), fill=col); return
        k = 1 if farbe == 'herz' else -1; a = np.linspace(0, 2*math.pi, 60); d.polygon(P(*[(math.sin(b)**3, -k*(13*math.cos(b)-5*math.cos(2*b)-2*math.cos(3*b)-math.cos(4*b))/16) for b in a]), fill=col)
        if farbe == 'pik': d.polygon(P((0, .1), (.30, 1.05), (-.30, 1.05)), fill=col)
    f = X.F('inter7', 128)
    for um in (0, 1):
        e = G.Image.new('RGB', (150, 150), (246, 243, 234)); G.ImageDraw.Draw(e).text((75, 75), str(wert), font=f, anchor='mm', fill=col); e = e.rotate(180) if um else e; im.paste(e, (w-175, h-180) if um else (25, 30)); sym(w-100 if um else 100, h-222 if um else 222, 40, um)
    if str(wert).isdigit():
        n = int(wert); L = {7: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1), (0, -.5)], 8: [(-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1), (0, -.5), (0, .5)], 9: [(a, b) for a in (-1, 1) for b in (-1, -.34, .34, 1)]+[(0, 0)], 10: [(a, b) for a in (-1, 1) for b in (-1, -.34, .34, 1)]+[(0, -.67), (0, .67)]}.get(n, [(0, 0)]); [sym(w/2+a*105, h/2+b*255, 62, b > 0) for a, b in L]
    else: sym(w/2, h/2, 150)
    return im
def _kartendatei(*a):
    d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'cache', 'gfx'); os.makedirs(d, exist_ok=True); fn = os.path.join(d, 'karte_'+'_'.join(map(str, a or ('rueck',)))+'.png'); _kartenbild(*a).save(fn); return fn
def spielkarten(stapel=24, offen=(('7', 'herz'), ('10', 'pik'), ('9', 'karo'), ('8', 'pik'), ('A', 'herz')), blatt=(1, 1), abstand=.36, seed=2, **k):
    """card game on a table: face-down pile, face-up cards beside it, a face-down hand of cards in front of the players at -X and +X (blatt = which of the two). z = 0 is the table top"""
    b = MB(2); g = np.random.default_rng(seed); W, H = .059, .091; mt = lambda *a: imgmat(_kartendatei(*a), 'karte'); hi = mt(); rand = pbr('kartenrand', '#ece7da', .6); dn = rx(-90)
    def karte(m, x, y, z, yaw): slab(b, W, H, .0004, .004, .0001, m, rand, rand, c=(x, y, z+.0003), rot=rz(yaw) @ dn, k=5, nb=1)
    for i in range(stapel): karte(hi if i == stapel-1 else rand, g.normal(0, .0006), .055+g.normal(0, .0006), i*.00042, 88+g.normal(0, 1.2))
    for i, (w_, f_) in enumerate(offen): karte(mt(w_, f_), g.normal(0, .010)+(i-(len(offen)-1)/2)*.050, -.075+g.normal(0, .008), i*.0005, g.normal(0, 9))
    for s, an in zip((-1, 1), blatt):
        for i in range(5 if an else 0): a = (i-2)*9; karte(hi, s*(abstand-.030*math.cos(math.radians(a))), (i-2)*.017, i*.0005, 90*s+a*s)
    return done(b, 'spielkarten', (0, 0, 0))
DINGE = {k: v for k, v in list(globals().items()) if callable(v) and getattr(v, '__module__', '') == __name__ and not k.startswith('_') and k not in ('keks', 'muenze', 'scheine', 'buendel', 'gurke', 'traube', 'strick', 'wolle', 'lathe_x', 'lathe_y', 'p_join', 'schalstapel', 'karte_img')}
def kaefig_tuch(**k): import props_kaefig as Q; return Q.kaefig_tuch(**k)      # covered bird cage
def feder(**k): import props_kaefig as Q; return Q.feder(**k)
def rahmen_krumm(**k): import props_rahmen as Q; return Q.rahmen_krumm(**k)      # crooked self-made picture frame, hangs at y = 0
DINGE.update(kaefig_tuch=kaefig_tuch, feder=feder, rahmen_krumm=rahmen_krumm)
def ding(name, **k): return DINGE[name](**k)
