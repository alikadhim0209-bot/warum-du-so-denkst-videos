"""Bereitet die Vergleichsszene fuer Bloodshot vor (alles selbst gebaut, keine fremden Modelle oder Bilder).
Aufruf: python3 backen.py <ordner> [nur: figuren|licht|kacheln]
Schreibt: wesen.bin, mann.bin (Form + Gewichte + Knochen je Bild), licht.bin (Lichtnetz je Bild), kacheln.bin (Texturen)."""
import sys, os, numpy as np
from multiprocessing import Pool
AUS = sys.argv[1]; NUR = sys.argv[2] if len(sys.argv) > 2 else ''; os.makedirs(AUS, exist_ok=True)
FPS, N = 30, 240; BODEN = -2.7; f32 = np.float32
A = lambda *v: np.array(v, float)
ein = lambda v: v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def zw(t, a, b): x = np.clip((t - a)/(b - a), 0, 1); return x*x*x*(x*(6*x - 15) + 10)
mix = lambda a, b, k: a + (b - a)*k
# ---------- Wasser: dieselbe Formel steht in hallenbad.blood ----------
def _wellen():   # 16 Wellen, kreuz und quer, damit das Lichtnetz Zellen bildet und kein Gitter
    r = np.random.default_rng(5); W = []
    for i in range(16): l = 2.3*(.155**(i/15)); W.append((.0031*l**1.05*(1.15 if l < .8 else 1), l, i*2.399963 + r.uniform(-.3, .3), r.uniform(0, 6.28)))
    return W
WELLEN = _wellen()   # Hoehe, Laenge, Richtung, Phase (stehen auch in licht.bin, der Film liest sie dort)
RX, RZ, RT, RV = .25, 1.0, .30, 2.05      # Ring: Mitte, Start, Tempo (m/s)
def hoehe(x, z, t):
    h = 0*x; hx = 0*x; hz = 0*x
    for a, l, w, p in WELLEN:
        k = 2*np.pi/l; kx, kz = k*np.cos(w), k*np.sin(w); q = kx*x + kz*z - np.sqrt(9.81*k)*t + p; h += a*np.sin(q); c = a*np.cos(q); hx += c*kx; hz += c*kz
    s = t - RT
    if s > 0:
        r = np.sqrt((x - RX)**2 + (z - RZ)**2 + .01); d = r - RV*s; k = 2*np.pi/.62; g = .032*min(1, s/.25)/np.sqrt(.35 + r); e = np.exp(-(d/.36)**2); h += g*e*np.cos(k*d); dr = g*e*(-k*np.sin(k*d) - 2*d/.36**2*np.cos(k*d)); hx += dr*(x - RX)/r; hz += dr*(z - RZ)/r
    return h, hx, hz
# ---------- Lichtnetz: Strahlen der Deckenlampe durchs Wasser auf den Boden ----------
LAMPE, ZIEL, WINKEL, G = A(.5, 5.6, 3.3), A(.5, BODEN, 3.3001), 42., 384
def lichtnetz(i, n=1100):
    t = i/FPS; tan = np.tan(np.radians(WINKEL)); u = (np.arange(n) + .5)/n*2 - 1; X, Z = np.meshgrid(u*tan*1.08, u*tan*1.08); H = LAMPE[1]
    def netz(ruhig):
        x = LAMPE[0] + X*H; z = LAMPE[2] + Z*H; h, hx, hz = hoehe(x, z, t) if not ruhig else (0*x, 0*x, 0*x)
        d = ein(np.stack([X, -np.ones_like(X), Z], -1)); nn = ein(np.stack([-hx, np.ones_like(X), -hz], -1)); c = -(d*nn).sum(-1); e = 1/1.333; k = np.sqrt(1 - e*e*(1 - c*c)); r = e*d + (e*c - k)[..., None]*nn
        s = (h - BODEN)/-r[..., 1]; fx, fz = x + r[..., 0]*s, z + r[..., 2]*s; T = H - BODEN; U = ((fx - LAMPE[0])/T/tan*.5 + .5)*G - .5; V = ((fz - LAMPE[2])/T/tan*.5 + .5)*G - .5
        iu, iv = np.floor(U).astype(int), np.floor(V).astype(int); a, b = U - iu, V - iv; B = np.zeros(G*G)
        for du, dv, w in ((0, 0, (1-a)*(1-b)), (1, 0, a*(1-b)), (0, 1, (1-a)*b), (1, 1, a*b)):
            p, q = iu + du, iv + dv; m = (p >= 0) & (p < G) & (q >= 0) & (q < G); B += np.bincount((q[m]*G + p[m]), w[m], G*G)
        return B.reshape(G, G)
    from scipy.ndimage import gaussian_filter as gf
    K = gf(netz(False), .8)/np.maximum(gf(netz(True), 3), 1e-3); return np.clip(K**1.7/5*255, 0, 255).astype(np.uint8)   # 255 = fuenffach hell
# ---------- Figur: glatte Form aus Kapseln, Kacheln laufen um die Glieder ----------
class Figur:
    def __init__(s): s.k = []; s.j = {}
    def knochen(s, name, a, b, ra, rb, pol, stoff, flach=1., gewicht=1): s.j[name] = len(s.k); s.k.append(dict(n=name, a=A(*a), b=A(*b), ra=ra, rb=rb, pol=A(*pol), stoff=stoff, flach=flach))
    def bauen(s, vox, kachel, k=.03, extra=None):
        from skimage.measure import marching_cubes
        lo = np.min([np.minimum(q['a'], q['b']) - max(q['ra'], q['rb'])*1.5 for q in s.k], 0) - .05; hi = np.max([np.maximum(q['a'], q['b']) + max(q['ra'], q['rb'])*1.5 for q in s.k], 0) + .05
        n = np.ceil((hi - lo)/vox).astype(int) + 1; D = np.full(n, 9., f32); ax = [lo[i] + np.arange(n[i])*vox for i in range(3)]
        for q in s.k:   # nur der Kasten um den Knochen
            m = max(q['ra'], q['rb'])*1.6 + k*3; i0 = np.maximum(((np.minimum(q['a'], q['b']) - m - lo)/vox).astype(int), 0); i1 = np.minimum(((np.maximum(q['a'], q['b']) + m - lo)/vox).astype(int) + 2, n); sl = tuple(slice(a, b) for a, b in zip(i0, i1))
            P = np.stack(np.meshgrid(*[ax[i][sl[i]] for i in range(3)], indexing='ij'), -1); d = s.abst(q, P); kk = k*q.get('weich', 1); E = D[sl]; h = np.clip(.5 + .5*(E - d)/kk, 0, 1); D[sl] = E*(1 - h) + d*h - kk*h*(1 - h)
        if extra: extra(D, ax)
        V, T, _, _ = marching_cubes(D, 0, spacing=(vox,)*3); V = V + lo; T = T[:, ::-1]
        def grad(P):
            from scipy.ndimage import map_coordinates as mc
            q = ((P - lo)/vox).T; return ein(np.stack([mc(D, q + np.eye(3)[i][:, None]*.8, order=1, mode='nearest') - mc(D, q - np.eye(3)[i][:, None]*.8, order=1, mode='nearest') for i in range(3)], -1))
        NN = grad(V); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); 
        if (f*NN[T[:, 0]]).sum() < 0: T = T[:, ::-1]
        dist = np.stack([np.maximum(s.abst(q, V), -.02) for q in s.k], 1); W = np.exp(-np.maximum(dist - dist.min(1, keepdims=True), 0)/.016); idx = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, idx, 1); w /= w.sum(1, keepdims=True); haupt = idx[:, 0]
        lab = np.sort(haupt[T], 1)[:, 1]   # Kacheln je Knochen
        ver, tri, uv, src, nr = {}, [], [], [], []
        stoffe = [q['stoff'] for q in s.k]
        for q_i, q in enumerate(s.k):
            d = ein(q['b'] - q['a']); p = ein(q['pol'] - d*(q['pol'] @ d)); c = np.cross(d, p); q['rahmen'] = np.stack([d, p, c], 1)
        erg = {}
        R_ = np.stack([q['rahmen'] for q in s.k]); a_ = np.stack([q['a'] for q in s.k]); um = np.array([max(3, round(2*np.pi*(q['ra'] + q['rb'])/2/kachel)) for q in s.k])
        TV = V[T]; L = np.einsum('tij,tvi->tvj', R_[lab], TV - a_[lab][:, None]); ang = np.arctan2(L[..., 2], L[..., 1])/(2*np.pi); ang = np.where((ang.max(1) - ang.min(1) > .5)[:, None] & (ang < 0), ang + 1, ang); UV = np.stack([ang*um[lab][:, None]/24, (L[..., 0]/kachel + lab[:, None]*5)/24], -1)
        for st in sorted(set(stoffe)):
            m = np.array([stoffe[l] == st for l in lab]); key = np.concatenate([T[m].reshape(-1, 1), np.round(UV[m].reshape(-1, 2)*4096).astype(int)], 1); _, e, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); vi = T[m].reshape(-1)[e]
            erg[st] = (V[vi], NN[vi], UV[m].reshape(-1, 2)[e], inv.reshape(-1, 3), idx[vi], w[vi])
        s.teile = erg; return s
    @staticmethod
    def abst(q, P):
        ba = q['b'] - q['a']; L = np.linalg.norm(ba); pa = P - q['a']; h = np.clip((pa @ ba)/(L*L), 0, 1); r = pa - h[..., None]*ba
        if q['flach'] != 1: p = ein(q['pol'] - ba*(q['pol'] @ ba)/(L*L)); x = r @ p; r = r + (x*(1/q['flach'] - 1))[..., None]*p; R = mix(q['ra'], q['rb'], h); return (np.linalg.norm(r, axis=-1) - R)*min(1, q['flach']*1.2)
        return np.linalg.norm(r, axis=-1) - mix(q['ra'], q['rb'], h)
    def stell(s, P):   # P: name -> (a, b, pol) in der Welt -> 3x4 je Knochen
        M = np.zeros((len(s.k), 3, 4))
        for i, q in enumerate(s.k):
            a, b, pol = P[q['n']]; d = ein(b - a); p = pol - d*(pol @ d); p = ein(p); R = np.stack([d, p, np.cross(d, p)], 1) @ q['rahmen'].T; M[i, :, :3] = R; M[i, :, 3] = a - R @ q['a']
        return M
    def schreib(s, datei, M):
        with open(datei, 'wb') as f:
            f.write(np.array([len(s.teile), len(s.k), len(M)], np.uint32).tobytes())
            for st in sorted(s.teile): V, NN, UV, T, J, W = s.teile[st]; f.write(np.array([len(V), T.size], np.uint32).tobytes()); f.write(np.concatenate([V, NN, UV], 1).astype(f32).tobytes()); f.write(T.astype(np.uint32).tobytes()); f.write(np.concatenate([J.astype(f32), W], 1).astype(f32).tobytes()); print(datei, 'Teil', st, len(V), 'Punkte', len(T), 'Dreiecke')
            f.write(np.asarray(M, f32).tobytes())
SEITEN = (('L', -1), ('R', 1)); FING = [('1', -.030, .115), ('2', -.010, .130), ('3', .011, .124), ('4', .031, .100)]
def mensch(H, duenn, hand=1., lang=1., stoffe=('0',)*6):
    """Grundfigur blickt nach -z, Arme waagerecht. H = Groesse; stoffe: Rumpf, Arm, Hand, Kopf, Bein, Fuss"""
    f = Figur(); g = H/1.8; r = lambda v: v*g*duenn; rumpf, arm, ha, ko, bein, fuss = stoffe; hy = .93*g; M = dict(g=g, oa=.285*g*lang, ua=.27*g*lang, os=.44*g, us=.43*g, sb=.165*g, hb=.088*g, hand=hand, h=.175*g*hand)
    f.knochen('becken', (0, hy, 0), (0, hy + .13*g, 0), r(.118), r(.112), (0, 0, -1), rumpf, .74); f.knochen('bauch', (0, hy + .13*g, 0), (0, hy + .30*g, 0), r(.106), r(.122), (0, 0, -1), rumpf, .70); f.knochen('brust', (0, hy + .30*g, 0), (0, hy + .50*g, 0), r(.138), r(.118), (0, 0, -1), rumpf, .68)
    f.knochen('hals', (0, hy + .50*g, .01*g), (0, hy + .63*g, 0), r(.056), r(.050), (0, 0, -1), ko); f.knochen('kopf', (0, hy + .665*g, -.022*g), (0, hy + .775*g, .004*g), .068*g, .084*g, (0, 0, -1), ko, 1.12)
    for s_, v in SEITEN:
        y = hy + .475*g; x = v*M['sb']; f.knochen(s_+'schulter', (v*.03*g, y - .02*g, 0), (x, y, 0), r(.055), r(.056), (0, 0, -1), rumpf); f.knochen(s_+'oberarm', (x, y, 0), (x + v*M['oa'], y, 0), r(.050), r(.037), (0, 1, 0), arm); x2 = x + v*M['oa']; f.knochen(s_+'unterarm', (x2, y, 0), (x2 + v*M['ua'], y, 0), r(.039), r(.027), (0, 1, 0), arm); x3 = x2 + v*M['ua']
        h = hand*g; f.knochen(s_+'hand', (x3, y, 0), (x3 + v*.085*h, y, 0), .030*h, .040*h, (0, 1, 0), ha, .42)
        for n, dz, l in FING:
            x4 = x3 + v*.088*h; L = l*.72*h; f.knochen(s_+'f'+n+'a', (x4, y, dz*h), (x4 + v*L*.52, y, dz*h*1.25), .0092*h, .0082*h, (0, 1, 0), ha); f.knochen(s_+'f'+n+'b', (x4 + v*L*.52, y, dz*h*1.25), (x4 + v*L, y, dz*h*1.35), .0082*h, .0062*h, (0, 1, 0), ha)
        f.knochen(s_+'daumen', (x3 + v*.025*h, y, -.030*h), (x3 + v*.085*h, y, -.085*h), .0115*h, .0085*h, (0, 1, 0), ha)
        xh = v*M['hb']; f.knochen(s_+'schenkel', (xh, hy - .01*g, 0), (xh, hy - M['os'], 0), r(.082), r(.052), (0, 0, -1), bein); f.knochen(s_+'wade', (xh, hy - M['os'], 0), (xh, hy - M['os'] - M['us'], 0), r(.056), r(.034), (0, 0, -1), bein); yf = hy - M['os'] - M['us']
        f.knochen(s_+'fuss', (xh, yf - .02*g, .025*g), (xh, yf - .045*g, -.15*g), .036*g, .030*g, (0, 1, 0), fuss, .7); f.knochen(s_+'zehen', (xh, yf - .045*g, -.15*g), (xh, yf - .05*g, -.205*g), .030*g, .022*g, (0, 1, 0), fuss, .6)
    for q in f.k: q['weich'] = .22 if 'f1' in q['n'] or 'f2' in q['n'] or 'f3' in q['n'] or 'f4' in q['n'] or 'daumen' in q['n'] else (.6 if 'hand' in q['n'] or 'kopf' in q['n'] else 1)
    f.m = M; return f
def ik(a, z, l1, l2, pol):
    d = z - a; L = np.linalg.norm(d); D = min(L, (l1 + l2)*.995); e = d/L; z = a + e*D; c = (l1*l1 + D*D - l2*l2)/(2*l1*D); p = ein(pol - e*(pol @ e)); return a + e*l1*c + p*l1*np.sqrt(max(0, 1 - c*c)), z
def dreh(v, ax, w): ax = ein(ax); return v*np.cos(w) + np.cross(ax, v)*np.sin(w) + ax*(ax @ v)*(1 - np.cos(w))
def rumpf(f, P, hu, vor, auf, neig, kopf, seit=0.):   # hu = Becken, vor = Blickrichtung, neig = (Becken, Bauch, Brust, Hals) nach vorn in Grad, kopf = (nick, dreh, schief)
    re = np.cross(vor, auf); M = f.m; g = M['g']; ri = lambda w: dreh(auf, re, -np.radians(w)); q = hu; J = {}
    for n, l, w in zip(('becken', 'bauch', 'brust'), (.13, .17, .20), neig): e = dreh(ri(w), vor, seit*.3); b = q + e*l*g; P[n] = (q, b, dreh(vor, re, -np.radians(w))); J[n] = (q, b, e); q = b
    e = ri(neig[3]); hv = dreh(vor, re, -np.radians(neig[3])); nb = q + e*.13*g; P['hals'] = (q - e*0, nb, hv)
    ke = ri(neig[3]*.3 + kopf[0]); kv = dreh(vor, re, -np.radians(neig[3]*.3 + kopf[0])); ke, kv = [dreh(dreh(x, auf, np.radians(kopf[1])), vor, np.radians(kopf[2])) for x in (ke, kv)]; kc = nb + ke*.035*g + kv*.022*g; P['kopf'] = (kc, kc + ke*.11*g - kv*.026*g, kv)
    be = J['brust'][2]; bb = J['brust'][0]; sch = {}
    for s_, v in SEITEN: a = bb + be*.155*g + re*v*.03*g; sch[s_] = bb + be*.175*g + re*v*M['sb']; P[s_+'schulter'] = (a, sch[s_], J and P['brust'][2])
    return sch, re
def arm(f, P, s_, v, sch, ziel, pol, fd, hn, kralle=(0., 0., 0., 0.), spreiz=1.):   # fd Fingerrichtung, hn Handruecken
    M = f.m; h = M['hand']*M['g']; el, hg = ik(sch, ziel, M['oa'], M['ua'], pol); hoch = ein(np.cross(ein(hg - sch), np.cross(pol, ein(hg - sch)))); P[s_+'oberarm'] = (sch, el, hoch); P[s_+'unterarm'] = (el, hg, hn*.5 + hoch); fd = ein(fd); hn = ein(hn - fd*(hn @ fd)); se = np.cross(fd, hn)*-v   # zur Daumenseite: -z in Ruhe
    P[s_+'hand'] = (hg, hg + fd*.085*h, hn)
    for (n, dz, l), kr in zip(FING, kralle):
        L = l*.72*h; a = hg + fd*.088*h - se*dz*h; w = -dz*5.5*spreiz; d1 = ein(dreh(fd*np.cos(w) + se*np.sin(w), se, 0)); up = np.sin(kr); d1 = ein(d1*np.cos(kr) + hn*np.sin(kr)); b = a + d1*L*.52; d2 = ein(d1 - hn*(.25*np.sin(kr) + .12)); P[s_+'f'+n+'a'] = (a, b, hn); P[s_+'f'+n+'b'] = (b, b + d2*L*.48, hn)
    a = hg + fd*.025*h + se*.030*h; P[s_+'daumen'] = (a, a + ein(fd*.75 + se*.65 - hn*.1)*.081*h, hn)
def bein(f, P, s_, hu, ziel, pol, fd, fn):
    M = f.m; g = M['g']; kn, kn2 = ik(hu, ziel, M['os'], M['us'], pol); d = ein(kn2 - hu); hoch = ein(pol - d*(pol @ d)); P[s_+'schenkel'] = (hu, kn, hoch); P[s_+'wade'] = (kn, kn2, hoch); fd = ein(fd); fn = ein(fn - fd*(fn @ fd)); a = kn2 - fn*.02*g - fd*.025*g; b = kn2 - fn*.045*g + fd*.15*g; P[s_+'fuss'] = (a, b, fn); P[s_+'zehen'] = (b, b + fd*.055*g - fn*.005*g, fn)
# ---------- Das Wesen: sitzt, der Ring trifft, es zieht sich heran, hebt den Kopf ----------
TREFF = RT + np.hypot(.62 - RX, 5.9 - RZ)/RV   # Ring erreicht es
LOS = TREFF + .55; Z0, Z1, X0, X1 = 5.9, 3.1, .62, .92
def wesen_pose(f, t):
    g = f.m['g']; P = {}; U = A(0, 1, 0); dauer = 2.3; u = np.clip((t - LOS)/dauer, 0, 1); gehen = zw(t, LOS, LOS + .35)*(1 - zw(t, LOS + dauer - .1, LOS + dauer + .55)); nach = zw(t, LOS + dauer, LOS + dauer + .9)
    takt = 4; phase = u*takt; i = min(int(phase), takt - 1); q = phase - i; zug = (i + zw(q, .18, .95))/takt   # vier Zuege, jeder mit Ruck
    atm = np.sin(t*1.5)*.006; z = mix(Z0, Z1, zug); x = mix(X0, X1, zug); vor = ein(A(-.12 + .05*np.sin(t*.7), 0, -1)); re = np.cross(vor, U)
    zuck = np.exp(-((t - TREFF - .10)/.07)**2); hu = A(x, BODEN + .145*g/1.4 + .10*gehen + atm*.5, z) + re*.035*np.sin(phase*np.pi)*gehen
    hebt = zw(t, LOS + dauer + .75, LOS + dauer + 2.3)
    neig = (mix(8, 50, gehen), mix(20, 62, gehen), mix(30, 66, gehen) + atm*200, mix(24, 20, gehen) - 30*hebt); kopf = (mix(6, -52, gehen) - 20*zuck - 34*hebt, 7*np.sin(t*.9) + 9*zuck - 6*hebt, 5*np.sin(t*.6) + 10*zuck + 13*hebt)
    sch, _ = rumpf(f, P, hu, vor, U, neig, kopf, seit=.15*np.sin(phase*np.pi)*gehen)
    def kette(s_, v):   # Hand: liegt fest, hebt nur fuer den eigenen Zug
        dz = (Z0 - Z1)/takt; ruh = lambda zz, xx: A(xx, 0, zz) + re*v*.50*g/1.4*1.15 + vor*.20
        pos = ruh(Z0, X0); hub = 0; n = [0, 2] if v < 0 else [1, 3]
        for m in range(takt):
            if m in n: a, b = LOS + dauer*(m - .55)/takt, LOS + dauer*(m + .25)/takt; kk = zw(t, a, b); zz = (m + 1.6)/takt; neu = ruh(mix(Z0, Z1, min(zz, 1)), mix(X0, X1, min(zz, 1))) + vor*(.18 if zz < 1 else .0); pos = pos*(1 - kk) + neu*kk; hub = max(hub, np.sin(np.pi*kk)*.13)
        kk = zw(t, LOS + dauer, LOS + dauer + .45 + (.15 if v > 0 else 0)); hub = max(hub, np.sin(np.pi*kk)*.06); pos = pos*(1 - kk) + ruh(Z1, X1)*kk; return A(pos[0], BODEN + .030*g/1.4 + hub, pos[2]), hub
    for s_, v in SEITEN:
        h, hub = kette(s_, v); fd = ein(vor*.75 + re*v*.55 - U*.25*min(1, hub*8)); tip = (0., 0, 0, 0)
        if v < 0: tip = (1.0*zuck, .25*np.exp(-((t - TREFF - .2)/.06)**2), 0, 0)
        arm(f, P, s_, v, sch[s_], h, U*1. + re*v*.75 + vor*-.25, fd, U + vor*.15*min(1, hub*8), tip, 1.25)
        a = P['becken'][0] + re*v*f.m['hb'] + U*.0; dz = (Z0 - Z1)/takt
        def fuss(): # Fuesse schieben gegengleich nach
            pos = A(X0, 0, Z0) + re*v*.24*g/1.4 + vor*.30*g/1.4; hub = 0; ende = pos
            for m in range(takt):
                if (m % 2 == 0) == (v > 0): aa, b = LOS + dauer*(m - .1)/takt, LOS + dauer*(m + .75)/takt; kk = zw(t, aa, b); zz = min(1, (m + 1.35)/takt); neu = A(mix(X0, X1, zz), 0, mix(Z0, Z1, zz)) + re*v*.26*g/1.4 - vor*.16; pos = pos*(1 - kk) + neu*kk; hub = max(hub, np.sin(np.pi*kk)*.06)
            kk = zw(t, LOS + dauer - .05, LOS + dauer + .6 + (.12 if v > 0 else 0)); hub = max(hub, np.sin(np.pi*kk)*.05); pos = pos*(1 - kk) + (A(X1, 0, Z1) + re*v*.24*g/1.4 + vor*.30*g/1.4)*kk; return A(pos[0], BODEN + .068*g + hub, pos[2])
        bein(f, P, s_, a, fuss(), U*1. + vor*.35 + re*v*.45, vor + re*v*.25, U)
    return f.stell(P)
# ---------- Der Mann: tritt Wasser, erstarrt, wenn es losgeht ----------
MX, MZ = .25, 1.0
def mann_pose(f, t):
    P = {}; g = f.m['g']; U = A(0, 1, 0); ruhe = zw(t, 1.0, TREFF + .6); tr = 1 - .86*ruhe; w = 2*np.pi*.62*t - .35*ruhe*np.sin(t); vor = ein(A(.42, 0, 1)); re = np.cross(vor, U); auf = .018*np.sin(w*2)*tr + .010*np.sin(t*1.7); hu = A(MX + .02*np.sin(t*.8), -.595 + auf, MZ + .015*np.sin(t*.6))
    sch, _ = rumpf(f, P, hu, vor, U, (7, 5, 3, mix(4, 14, ruhe)), (mix(-2, 16, ruhe), -8*np.sin(t*.5), 3*np.sin(t*.7)))
    for s_, v in SEITEN:
        p = w + (0 if v > 0 else np.pi); h = sch[s_] + re*v*(.40 + .07*tr*np.cos(p)) + vor*(.20 + .13*tr*np.sin(p)) + U*(-.17 + .035*tr*np.sin(p*2)); arm(f, P, s_, v, h*0 + sch[s_], h, -U*.8 - vor*.5 + re*v*.35, re*v*.8 + vor*.7 - U*.05, U + re*v*.25*tr*np.sin(p), (.02, -.05, -.08, -.02), 1.1)
        hj = P['becken'][0] + re*v*f.m['hb']; k = np.sin(p); z = hj + U*(-.80*g + .09*tr*(1 + np.cos(p))) + vor*(.06 + .20*tr*k - .10*(1 - tr)*v*.6) + re*v*.05; bein(f, P, s_, hj, z, vor + U*.1 + re*v*.1, vor*.45 - U*.85 + vor*.12*np.cos(p), vor + U*.45)
    return f.stell(P)
def figuren():
    f = mensch(2.55, .80, hand=1.5, lang=1.22)
    def gesicht(D, ax):   # glatte Flaeche statt Augen: flache Mulden, schmaler Nasenruecken, geschlossener Mundspalt
        X, Y, Z = np.meshgrid(*ax, indexing='ij', sparse=True); q = [k for k in f.k if k['n'] == 'kopf'][0]; c = (q['a'] + q['b'])/2; g = f.m['g']; kug = lambda x, y, z, r: np.sqrt((X - x)**2 + (Y - y)**2 + (Z - z)**2) - r
        D[:] = np.where(D < .2, D, D); vz = c[2] - .095*g
        for v in (-1, 1): d = kug(v*.034*g, c[1] + .012*g, vz - .034*g, .038*g); k = .020*g; h = np.clip(.5 - .5*(D + d)/k, 0, 1); D[:] = D*(1 - h) - d*h + k*h*(1 - h)
        d = np.sqrt((X/1.0)**2 + ((Y - c[1] + .012*g)/3.0)**2 + (Z - vz + .004*g)**2) - .0085*g; k = .016*g; h = np.clip(.5 + .5*(D - d)/k, 0, 1); D[:] = D*(1 - h) + d*h - k*h*(1 - h)
        d = np.maximum(np.abs(X) - .027*g, np.sqrt((Y - c[1] + .062*g - 2.*X*X)**2 + (Z - vz - .004*g)**2) - .0036*g); D[:] = np.maximum(D, -d)
    f.bauen(.0085, .046, .03, gesicht); M = [wesen_pose(f, i/FPS) for i in range(N)]; f.schreib(AUS + '/wesen.bin', M)
    m = mensch(1.80, 1.0, stoffe=('0', '1', '2', '3', '0', '2')); m.bauen(.0085, .05, .03); m.schreib(AUS + '/mann.bin', [mann_pose(m, i/FPS) for i in range(N)]); print('Ring trifft', TREFF, 'los', LOS)
# ---------- Kacheln und Schilder ----------
def kacheln():
    from scipy.ndimage import gaussian_filter as gf; from PIL import Image, ImageDraw, ImageFont
    def satz(n, px, grund, streu, fuge, rng, flecken=0., algen=None, fb=.055):
        G_ = n*px; y, x = np.mgrid[0:G_, 0:G_]/px; ix, iy = x.astype(int) % n, y.astype(int) % n; fx, fy = x % 1, y % 1; rx, ry = rng.normal(0, .012, (2, n, n)); e = np.minimum(np.minimum(fx - rx[iy, ix], 1 - fx), np.minimum(fy - ry[iy, ix], 1 - fy)); m = np.clip((e - fb*.55)/(fb*.35), 0, 1)
        t = rng.normal(0, 1, (n, n, 1))*streu + rng.normal(0, .010, (n, n, 3)); C = np.array(grund)*(1 + t[iy, ix]); dunkel = rng.random((n, n)) < flecken; C = np.where(dunkel[iy, ix][..., None], C*np.array([.30, .36, .32]), C)
        r1 = gf(rng.normal(0, 1, (G_, G_)), px*.9, mode='wrap'); r1 /= r1.std(); r2 = gf(rng.normal(0, 1, (G_, G_)), px*.12, mode='wrap'); r2 /= r2.std(); C *= (1 + .035*r1 + .02*r2)[..., None]; F = np.array(fuge)*(1 + .15*r2)[..., None]; C = F*(1 - m[..., None]) + C*m[..., None]
        if algen: a = np.clip((r1 + .55*r2 - algen[0])/.5, 0, 1)*(.55 + .45*(1 - m)); C = C*(1 - a[..., None]*.85) + np.array(algen[1])*a[..., None]*.85*(1 + .3*r2[..., None])
        nx, ny = rng.normal(0, .020, (2, n, n)); H = gf(np.minimum(m, 1)*1., px*.02, mode='wrap')*px*.055; gx = np.roll(H, -1, 1) - np.roll(H, 1, 1); gy = np.roll(H, -1, 0) - np.roll(H, 1, 0); NX = -gx*.5 + nx[iy, ix]*m + .006*r2; NY = gy*.5 + ny[iy, ix]*m; NM = ein(np.stack([NX, NY, np.ones_like(NX)], -1))*.5 + .5; RO = np.clip(.30 + .50*(1 - m) + .05*np.abs(r1) + .03*r2, .08, 1)
        o = lambda a: (np.clip(np.concatenate([a if a.ndim == 3 else np.repeat(a[..., None], 3, 2), np.ones((G_, G_, 1))], -1), 0, 1)*255).astype(np.uint8); return [o(C), o(NM), o(RO)]
    rng = np.random.default_rng(7); B = satz(16, 96, (.80, .74, .56), .05, (.30, .29, .22), rng, .012) + satz(8, 96, (.055, .06, .065), .18, (.16, .16, .14), rng) + satz(24, 56, (.83, .79, .68), .055, (.10, .12, .10), rng, .07, (.75, (.10, .17, .12)), fb=.085)
    def schild(w, h, mal): im = Image.new('RGBA', (w, h), (0, 0, 0, 255)); mal(ImageDraw.Draw(im)); return np.array(im)
    F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
    B.append(schild(512, 256, lambda d: (d.text((256, 70), 'WELLEN IN', font=F(66), fill=(190, 30, 18), anchor='mm'), d.text((256, 178), '– : – –', font=F(84), fill=(120, 14, 8), anchor='mm')))); B.append(schild(256, 96, lambda d: (d.rectangle((0, 0, 256, 96), fill=(6, 120, 52)), d.text((128, 48), 'NOTAUSGANG', font=F(33), fill=(225, 255, 230), anchor='mm'))))
    with open(AUS + '/kacheln.bin', 'wb') as f:
        f.write(np.array([len(B)], np.uint32).tobytes())
        for b in B: f.write(np.array([b.shape[1], b.shape[0]], np.uint32).tobytes()); f.write(b.tobytes())
    Image.fromarray(np.concatenate([B[0][:512, :512], B[6][:512, :512], B[7][:512, :512]], 1)[..., :3]).save(AUS + '/kacheln.png')
if __name__ == '__main__':
    if NUR in ('', 'figuren'): figuren()
    if NUR in ('', 'kacheln'): kacheln()
    if NUR in ('', 'licht'):
        with Pool(4) as p: L = p.map(lichtnetz, range(N), 4)
        with open(AUS + '/licht.bin', 'wb') as f:
            f.write(np.array([N, G, len(WELLEN)], np.uint32).tobytes()); f.write(np.array([(a*np.cos(0), 2*np.pi/l*np.cos(w), 2*np.pi/l*np.sin(w), np.sqrt(9.81*2*np.pi/l), p) for a, l, w, p in WELLEN], f32).tobytes()); f.write(np.array([RX, RZ, RT, RV], f32).tobytes())
            for l in L: q = np.repeat(l[..., None], 4, 2); q[..., 3] = 255; f.write(q.tobytes())
        from PIL import Image; Image.fromarray(np.concatenate([L[0], L[40], L[75]], 1)).save(AUS + '/licht.png'); print('Lichtnetz fertig')
