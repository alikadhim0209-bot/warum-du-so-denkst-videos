"""Models for `eigene-stimme`, built once into cache/fakten/eigene-stimme/modelle (about 1-2 min): python3 fakten/eigene-stimme/ohr.py
 ohrblock   coronal cut through the real ear of the head model (cm; X = to the middle of the head, Y = backwards, Z = up, the cut face looks to -Y): auricle, ear canal, middle ear, temporal bone, a bit of brain
 hammer, amboss, steigbuegel   the three ear bones;   kehlkopf   half larynx outline with the two vocal folds (coronal cut), painted cut face"""
import sys, os, math, time
HIER = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HIER)); Z = ROOT+'/cache/fakten/eigene-stimme/modelle'
for p in (ROOT+'/fakten', ROOT, ROOT+'/lib', ROOT+'/fakten/hirnfrost'):
    if p not in sys.path: sys.path.insert(0, p)
import numpy as np, cv2
from scipy import ndimage as nd
import kopf as K
from kopf import sd2, st, smin, smax, kapsel, kette, rauschen
XC = 7.75; H = .035; B = (-9.45, -1.0, -.30, 3.1, -4.8, 2.6); PX = 170
P = dict(
 gang=[(-9.0, -1.75), (-7.6, -1.80), (-6.9, -1.86), (-6.2, -1.82), (-5.6, -1.70), (-5.05, -1.66), (-4.88, -1.72), (-4.52, -2.86), (-4.70, -2.92), (-5.3, -2.66), (-5.9, -2.58), (-6.5, -2.70), (-7.0, -2.74), (-7.7, -2.86), (-9.0, -3.2)],
 mittel=[(-4.86, -1.70), (-4.98, -1.35), (-4.95, -.78), (-4.6, -.50), (-3.95, -.52), (-3.62, -.85), (-3.58, -1.35), (-3.45, -1.75), (-3.42, -2.2), (-3.50, -2.62), (-3.60, -2.95), (-4.0, -3.10), (-4.45, -3.02), (-4.54, -2.86)],
 tube=[(-3.95, -2.85), (-3.55, -2.75), (-2.9, -3.45), (-2.1, -4.15), (-.6, -5.2), (-.9, -5.6), (-2.4, -4.45), (-3.3, -3.65), (-4.05, -3.1)],
 knochen=[(-6.05, -1.62), (-6.35, -1.0), (-6.62, .2), (-6.78, 1.6), (-6.8, 3.6), (-6.18, 3.6), (-6.12, 1.6), (-5.85, .55), (-5.2, .02), (-4.3, -.12), (-3.4, .02), (-2.6, .18), (-1.8, -.25), (.2, -.8), (.2, -3.5), (-1.6, -3.75), (-2.8, -3.9), (-3.9, -3.75), (-4.9, -3.45), (-5.7, -3.3), (-6.15, -3.05), (-6.12, -2.62)])
SCHN = (-2.62, .10, -2.28)                                  # middle of the cochlea
def feld():
    """signed distance to the outer skin on the ear grid"""
    f = Z+'/haut.npy'
    if os.path.exists(f): return np.load(f)
    from scipy.spatial import cKDTree; R = np.load(K.Z+'/roh.npz'); v, t = R['body_v'], R['body_f']; w = np.stack([-v[:, 1], v[:, 0]-XC, v[:, 2]], 1); gx, gy, gz = K.achsen(H, B); T = w[t]; T = T[(T[:, :, 0].min(1) < B[1]+1)]; nx, ny, nz = map(len, (gx, gy, gz)); zaehl = np.zeros((nx+1, ny, nz), 'i2'); eps = 1.37e-5
    for A, Bb, C in zip(T[:, 0], T[:, 1], T[:, 2]):
        j0, j1 = np.searchsorted(gy, (min(A[1], Bb[1], C[1])-eps, max(A[1], Bb[1], C[1])-eps)); k0, k1 = np.searchsorted(gz, (min(A[2], Bb[2], C[2])-eps, max(A[2], Bb[2], C[2])-eps))
        if j1 <= j0 or k1 <= k0: continue
        y = gy[j0:j1, None]+eps; z = gz[None, k0:k1]+eps; det = (Bb[2]-C[2])*(A[1]-C[1])+(C[1]-Bb[1])*(A[2]-C[2])
        if abs(det) < 1e-12: continue
        l1 = ((Bb[2]-C[2])*(y-C[1])+(C[1]-Bb[1])*(z-C[2]))/det; l2 = ((C[2]-A[2])*(y-C[1])+(A[1]-C[1])*(z-C[2]))/det; l3 = 1-l1-l2; m = (l1 >= 0) & (l2 >= 0) & (l3 >= 0)
        if m.any(): x = l1*A[0]+l2*Bb[0]+l3*C[0]; J, Kk = np.nonzero(m); I = np.clip(np.ceil((x[m]-B[0])/H), 0, nx).astype(int); np.add.at(zaehl, (I, J+j0, Kk+k0), 1)
    innen = (np.cumsum(zaehl, 0) % 2 == 1)[:nx]; d = (nd.distance_transform_edt(~innen)-nd.distance_transform_edt(innen)).astype('f4')*H; N = [T.reshape(-1, 3)]; a, b, c = T[:, 0], T[:, 1], T[:, 2]
    for q in range(10): u = np.random.default_rng(q).random((len(T), 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1-u, u); N.append(a+(b-a)*u[:, :1]+(c-a)*u[:, 1:])
    tree = cKDTree(np.concatenate(N)); I = np.nonzero(np.abs(d) < .12); q, _ = tree.query(np.stack([gx[I[0]], gy[I[1]], gz[I[2]]], 1), workers=4); d[I] = np.where(innen[I], -1, 1)*q; d = nd.gaussian_filter(d, .8); np.save(f, d); return d
def netz(f, ax, name, attr=None):
    from skimage.measure import marching_cubes; gx, gy, gz = ax; h = gx[1]-gx[0]; f = np.pad(f, 1, constant_values=.5*h); v, t, _, _ = marching_cubes(f, 0.); t = t[:, ::-1]; v = (v-1)*h+np.array([gx[0], gy[0], gz[0]]); np.savez(f'{Z}/{name}.npz', v=v.astype('f4'), t=t.astype('i4')); print(name, len(v), len(t), flush=True)
def block():
    D = feld(); ax = K.achsen(H, B); gx, gy, gz = ax; X = gx[:, None, None]; Y = gy[None, :, None]; Zz = gz[None, None, :]; s = {k: sd2(q, gx, gz)[:, None, :] for k, q in P.items()}
    kiss = lambda q, r, w: (np.sqrt((np.maximum(r+q, 0)/r)**2+(Y/w)**2)-1)*min(r, w)
    hohl = smin(np.maximum(kiss(s['gang'], .45, .48), -8.9-X), kiss(s['mittel'], .5, .8), .02); hohl = np.minimum(hohl, kiss(s['tube'], .16, .22)); tasche = np.sqrt((X-SCHN[0])**2+(Y/1.0)**2+(Zz-SCHN[2])**2)-.86; hohl = smin(hohl, tasche, .06)
    hohl = smin(hohl, kette(X, Y, Zz, [(-3.05, .0, -1.55), (-2.85, .0, -.95), (-2.75, .0, -.72)], [.40, .50, .36], .15), .1); hohl = smin(hohl, kapsel(X, Y, Zz, (-2.2, .0, -2.1), (-.6, .0, -1.75), .30, .34), .1)
    D = smin(D, smax(-5.6-X, np.abs(Zz+1)-6, .3), .3); rahmen = smax(smax(X-(-1.12), np.abs(Zz-(-1.15))-3.5, .8), Y-2.9, .5); f = np.maximum(smax(D, rahmen, .06), -hohl); f = nd.gaussian_filter(f, .5); j = int(np.searchsorted(gy, -1e-4)); K.Z, alt = Z, K.Z
    K.netz(f, ax, 'ohrblock'); K.Z = alt; R = dict(np.load(Z+'/ohrblock.npz')); v = R['v']; i = [(v[:, a]-B[2*a])/H for a in range(3)]; hh = nd.map_coordinates(hohl.astype('f4'), i, order=1); dd = nd.map_coordinates(D, i, order=1); np.savez(Z+'/ohrblock.npz', **R, hohl=(hh < .05), haut=(dd > -.06) & (hh > .05)); malen(D[:, j], s, ax)
def malen(D2, s, ax):
    gx, gy, gz = ax; srgb = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], 'f4')/255; w, h = int((B[1]-B[0])*PX), int((B[5]-B[4])*PX); px = B[0]+(np.arange(w)+.5)/PX; pz = B[5]-(np.arange(h)+.5)/PX; Xp, Zp = np.meshgrid(px, pz)
    d = nd.map_coordinates(D2, np.meshgrid((px-B[0])/H, (pz-B[4])/H, indexing='ij'), order=3, mode='nearest').T.astype('f4'); q = {k: cv2.resize(sd2(P[k], px[::3], pz[::3]).T, (w, h), interpolation=cv2.INTER_CUBIC) for k in P}; n1, n2, n3 = rauschen((h, w), 4, 1), rauschen((h, w), 13, 2), rauschen((h, w), 45, 3)
    mi = lambda a, b, t: a*(1-t[..., None])+b*t[..., None]; fl = lambda c: np.broadcast_to(srgb(c), (h, w, 3)).copy()
    r = np.random.default_rng(5).standard_normal((h, w)).astype('f4'); fa = cv2.GaussianBlur(r, (0, 0), sigmaX=2.4, sigmaY=48); fa /= fa.std(); im = fl('#c9444a')*(1+.12*np.clip(fa, -2, 2))[..., None]; im = mi(im, srgb('#efb09f'), .4*st(1.1, 2.2, fa)); hoehe = .5+.08*np.clip(fa, -2, 2)
    vv = cv2.distanceTransform((np.abs(rauschen((h, w), 9, 8)) > .10).astype('u1'), cv2.DIST_L2, 3)/PX; fett = fl('#f7c65c')*(1-.16*np.exp(-vv/.015))[..., None]*(1+.04*n2)[..., None]; fd = .42+.05*n3+.25*st(-3.2, -4.2, Zp); im = mi(im, fett, st(-fd-.04, -fd+.02, d)); hoehe -= .1*np.exp(-vv/.02)*st(-fd-.04, -fd+.02, d)
    ohrm = st(-6.75, -7.05, Xp)*st(-3.55, -3.3, Zp); im = mi(im, srgb('#ecc3ae'), ohrm); knorp = np.maximum(st(-.10, -.13, d)*ohrm, st(.30, .27, q['gang'])*st(.07, .10, q['gang'])*st(-6.05, -6.2, Xp)*st(-7.6, -7.3, Xp)*st(-.12, -.2, d)); im = mi(im, srgb('#bfe3ee')*(1+.03*n1)[..., None], knorp)
    # brain over the thin roof, bone with a hard rim and pores
    kn = -q['knochen']; ueber = (Xp > -6.4) & (Zp > np.interp(Xp, [-6.2, -5.85, -5.2, -4.3, -3.4, -2.6, -1.8, 0], [1.6, .5, .0, -.15, .0, .15, -.3, -.85])) & (kn < 0); fu = np.abs(np.sin((Xp+.35*n3)*2.2)+.7*np.sin(Zp*2.6+1.2*np.sin(Xp*1.3)+.3*n3)); hi = fl('#eab0a6')*(1+.02*n1)[..., None]; hi = mi(hi, srgb('#fbe8d2'), st(.32, .5, fu)); hi = mi(hi, srgb('#a4444c'), st(.10, .03, fu)); dk = cv2.distanceTransform(ueber.astype('u1'), cv2.DIST_L2, 5)/PX; hi = mi(hi, srgb('#f0dcc2'), st(.10, .07, dk)); hi = mi(hi, srgb('#93343c'), st(.13, .11, dk)*st(.085, .10, dk)); im = np.where(ueber[..., None], hi, im)
    ho = np.minimum(np.minimum(q['gang'], q['mittel']), np.sqrt((Xp-SCHN[0])**2+(Zp-SCHN[2])**2)-.86); tief = np.minimum(kn, ho); schw = rauschen((h, w), 5.5, 11)+.5*rauschen((h, w), 10, 12); dicht = st(.55, 1.1, np.sqrt((Xp-SCHN[0])**2+(Zp-SCHN[2])**2)-.45); loch = st(.25, .75, schw)*st(.12, .22, tief)*dicht; kb = fl('#f6ecd2')*(1+.02*n1)[..., None]; kb = mi(kb, srgb('#ecc79a'), .7*st(.12, .22, tief)*dicht); kb = mi(kb, srgb('#b9573f'), .75*loch); mk = st(-.008, .008, kn); im = mi(im, kb, mk); hoehe = hoehe*(1-mk)+mk*(.8-.6*loch)
    im = mi(im, srgb('#f2a49c'), st(.085, .06, q['gang'])*(Xp > -7.3)); im = mi(im, srgb('#e4767a'), st(.05, .035, np.minimum(q['mittel'], q['tube']))); haut = fl('#f0b796')*(1+.02*n1)[..., None]; im = mi(im, haut, st(-.115, -.09, d)); im = mi(im, srgb('#d98a6c'), st(-.035, -.015, d))
    cv2.imwrite(Z+'/ohr.png', (np.clip(im[..., ::-1], 0, 1)*255).astype('u1')); cv2.imwrite(Z+'/ohr_h.png', (np.clip(hoehe, 0, 1)*255).astype('u1')); cv2.imwrite(Z+'/ohr_k.png', (np.clip(mk, 0, 1)*255).astype('u1'))
def knoechel():
    """hammer, anvil, stirrup"""
    ax = K.achsen(.016, (-5.0, -3.0, -.62, .62, -2.7, -.5)); X, Y, Zz = ax[0][:, None, None], ax[1][None, :, None], ax[2][None, None, :]; r = np.random.default_rng(2); n = nd.gaussian_filter(r.standard_normal((len(ax[0]), len(ax[1]), len(ax[2]))).astype('f4'), 7); n = n/n.std()*.006
    ha = kette(X, Y, Zz, [(-4.50, .0, -.92), (-4.52, .0, -1.12), (-4.60, .02, -1.42), (-4.70, .02, -1.70), (-4.72, .02, -2.02), (-4.66, .02, -2.32)], [.22, .19, .10, .095, .075, .06], .12); ha = smin(ha, kapsel(X, Y, Zz, (-4.62, .02, -1.48), (-4.86, .04, -1.52), .06, .03), .06); netz(ha+n, ax, 'hammer')
    am = kette(X, Y, Zz, [(-4.18, .0, -.95), (-4.02, .0, -1.10), (-3.96, .0, -1.45), (-3.98, .0, -1.80), (-3.90, .0, -1.98), (-3.80, .0, -2.0)], [.20, .17, .10, .075, .065, .06], .12); am = smin(am, kapsel(X, Y, Zz, (-4.1, .02, -.98), (-3.92, .42, -.88), .14, .05), .1); netz(smax(am, -(np.sqrt((X+4.50)**2+Y**2+(Zz+.92)**2)-.235), .02)+n, ax, 'amboss')
    a = X-(-3.72); yy, zz = Y/1., Zz+2.0; ring = np.abs(np.sqrt((np.maximum(a, 0)/.26)**2*0+(yy/(.045+.62*np.clip(a, 0, .3)**.62))**2)-1)*.12; bogen = np.minimum(kette(X, Y, Zz, [(-3.70, 0, -2.0), (-3.62, .10, -2.0), (-3.50, .17, -2.0), (-3.40, .185, -2.0)], [.05, .042, .038, .045], .04), kette(X, Y, Zz, [(-3.70, 0, -2.0), (-3.62, -.10, -2.0), (-3.50, -.17, -2.0), (-3.40, -.185, -2.0)], [.05, .042, .038, .045], .04)); platte = smax((np.sqrt((yy/.26)**2+(zz/.13)**2)-1)*.13, np.abs(X+3.39)-.028, .02); kopf_ = np.sqrt((X+3.71)**2+Y**2+zz**2)-.075; netz(smin(smin(bogen, platte, .03), kopf_, .04), ax, 'steigbuegel')
# ------------------------------------------------------------------ larynx, coronal cut (cm, x to the side, z up, folds meet at x = 0, z = 0)
KB = (-2.6, 2.6, -3.4, 3.3); KPX = 230
LUFT = [(0, -5), (1.02, -5), (1.02, -2.2), (1.0, -1.5), (.78, -.85), (.38, -.35), (.10, -.08), (.025, .02), (.05, .11), (.25, .17), (.62, .19), (.80, .33), (.74, .62), (.52, .72), (.36, .90), (.38, 1.12), (.66, 1.40), (.98, 1.85), (1.15, 2.5), (1.35, 3.6), (0, 3.6)]
def luftprofil(offen, nz=260):
    """inner wall x(z) as a smooth closed-in polyline: list of (x, z) from below to above; offen = 0..1 opens the folds"""
    q = np.array(LUFT[1:-1], float); g = np.exp(-((q[:, 1]-.0)/.42)**2)*(q[:, 0] < .7); q[:, 0] += g*.36*offen; q[:, 1] += g*.10*offen; pts = np.vstack([q[:1], q, q[-1:]]); out = []
    for i in range(len(pts)-3):
        a, b, c, d = pts[i:i+4]
        for t in np.linspace(0, 1, 14, endpoint=False): out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    out = np.array(out+[pts[-2]]); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(out, axis=0), axis=1))]; u = np.linspace(0, L[-1], nz); return np.stack([np.interp(u, L, out[:, i]) for i in (0, 1)], 1)
def malen_kehl():
    srgb = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], 'f4')/255; w, h = int((KB[1]-KB[0])*KPX), int((KB[3]-KB[2])*KPX); px = KB[0]+(np.arange(w)+.5)/KPX; pz = KB[3]-(np.arange(h)+.5)/KPX; Xp, Zp = np.meshgrid(px, pz); A = np.abs(Xp); mi = lambda a, b, t: a*(1-t[..., None])+b*t[..., None]; fl = lambda c: np.broadcast_to(srgb(c), (h, w, 3)).copy(); n1, n2, n3 = rauschen((h, w), 4, 1), rauschen((h, w), 13, 2), rauschen((h, w), 45, 3)
    def sd(pts, n=6):
        gx = np.linspace(0, KB[1], 340); gz = np.linspace(KB[2], KB[3], 440); f = sd2(pts, gx, gz, n); return nd.map_coordinates(f, [A/(KB[1])*339, (Zp-KB[2])/(KB[3]-KB[2])*439], order=1).astype('f4')
    luft = sd([(x-(x == 0)*1, z) for x, z in LUFT], 6); schild = sd([(1.50, -.55), (1.58, .6), (1.72, 1.8), (1.95, 3.0), (2.2, 3.05), (2.02, 1.8), (1.90, .5), (1.80, -.6), (1.64, -.75)]); ring = sd([(1.22, -1.05), (1.52, -1.0), (1.62, -1.5), (1.55, -2.1), (1.28, -2.15), (1.18, -1.6)]); tr = np.minimum(sd([(1.2, -2.42), (1.45, -2.42), (1.5, -2.7), (1.45, -2.98), (1.2, -2.98), (1.15, -2.7)]), sd([(1.2, -3.2), (1.45, -3.2), (1.5, -3.5), (1.45, -3.8), (1.2, -3.8), (1.15, -3.5)]))
    musk = sd([(.34, .02), (.75, .08), (1.2, .12), (1.44, .1), (1.40, -.75), (1.05, -.72), (.68, -.38)]); r = np.random.default_rng(5).standard_normal((h, w)).astype('f4'); fa = cv2.GaussianBlur(r, (0, 0), sigmaX=2.2, sigmaY=26); fa /= fa.std(); f2 = cv2.GaussianBlur(r, (0, 0), 4.5); f2 /= f2.std()
    im = fl('#e88a86')*(1+.05*n2)[..., None]; im = mi(im, srgb('#f7c65c')*(1+.05*n2)[..., None], st(.35, .75, n3+.4*n2)*st(.95, 1.15, A)*.9); im = mi(im, srgb('#c23a40')*(1+.12*np.clip(fa, -2, 2))[..., None], st(1.52, 1.62, A)*st(.3, 0, Zp)*st(-2.5, -2.2, Zp)); im = mi(im, srgb('#c23a40')*(1+.12*np.clip(fa, -2, 2))[..., None], st(1.98, 2.06, A)); im = mi(im, srgb('#b82f38')*(1+.10*np.clip(f2, -2, 2))[..., None], st(.02, -.02, musk)); im = mi(im, srgb('#f0a49c'), .45*st(1.0, 1.8, f2)*st(.0, -.05, musk))
    kn = np.minimum(np.minimum(schild, ring), tr); im = mi(im, srgb('#f6f3e6'), st(.075, .05, kn)); im = mi(im, srgb('#a9d6e6')*(1+.03*n1)[..., None], st(.01, -.01, kn)); im = mi(im, srgb('#cdeaf2'), .6*st(-.10, -.18, kn))
    rand = -(-luft); im = mi(im, srgb('#f3a6a2'), st(.13, .09, rand)); im = mi(im, srgb('#d9585f'), st(.045, .025, rand)); falte = np.exp(-(((A-.22)/.26)**2+((Zp+.06)/.17)**2)**1.5); im = mi(im, srgb('#fff6e4'), np.clip(1.25*falte, 0, 1)*st(-.02, .02, rand)); hoehe = .5+.08*np.clip(f2, -2, 2)*st(.0, -.05, musk)+.25*st(.02, -.03, kn); cv2.imwrite(Z+'/kehl.png', (np.clip(im[..., ::-1], 0, 1)*255).astype('u1')); cv2.imwrite(Z+'/kehl_h.png', (np.clip(hoehe, 0, 1)*255).astype('u1'))
if __name__ == '__main__':
    os.makedirs(Z, exist_ok=True); t0 = time.time(); w = sys.argv[1:] or ['block', 'knoechel', 'malen_kehl']
    for n in w: globals()[n](); print(n, round(time.time()-t0), 's', flush=True)
