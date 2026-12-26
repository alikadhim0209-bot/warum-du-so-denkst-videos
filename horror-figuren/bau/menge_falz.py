"""Das Gefaltete fuer "Menge: null": ein einziges Netz aus kissendicken Koerperteilen mit Knickgitter, flach ausgebreitet gebaut (Meter, Null = unterstes Scharnier, y hoch, +z vorn) und an den Knicken mit Knochen versehen.
Aufruf: python3 bau/menge_falz.py -> web/modelle/me-falz.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter, map_coordinates, distance_transform_edt
from mensch import glb, Teil, normalen, hexc
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/me-falz.glb')
h = .006; X = np.arange(-1.86, 1.861, h); Y = np.arange(-.06, 2.16, h); x, y = np.meshgrid(X, Y, indexing='ij'); ax = abs(x); rng = np.random.default_rng(5)
ss = lambda a, b, t: (lambda u: u*u*(3 - 2*u))(np.clip((t - a)/(b - a), 0, 1))
def rausch(z, seed): return gaussian_filter(np.random.default_rng(seed).normal(size=x.shape), z/h)*(z/h)*3.5
def smax(a, b, k): u = np.clip(.5 + .5*(a - b)/k, 0, 1); return b*(1 - u) + a*u + k*u*(1 - u)
# ---------------------------------------- Umriss: o > 0 innen (Abstand zum Rand, Meter)
hw = np.interp(y, [-.05, 0, .10, .30, .48, .60, .80, .94, 1.08, 1.28, 1.38, 1.43, 1.47, 1.62, 1.66], [.17, .175, .160, .172, .150, .112, .104, .138, .188, .222, .205, .11, .046, .038, .044])
rumpf = np.minimum(hw - ax, np.minimum(y + .05, 1.68 - y)); rumpf = gaussian_filter(rumpf, 2.2)
ya = 1.315 - .035*ss(.2, .7, ax) + .012*np.sin(ax*7); ha = np.interp(ax, [.10, .22, .34, .60, .72, .84, 1.04, 1.18, 1.22, 1.32, 1.36], [.10, .080, .052, .038, .046, .044, .032, .027, .040, .062, .050])
arm = np.minimum(ha - abs(y - ya), np.minimum(ax - .06, 1.37 - ax)); o = smax(rumpf, arm, .05)
fi = np.full(x.shape, -9.)   # vier platte lange Finger und ein Daumen
for k, (dy, w, l) in enumerate([(.050, .20, .37), (.018, .06, .45), (-.016, -.05, .43), (-.048, -.17, .34), (.056, .85, .20)]):
    a0 = 1.32 if k < 4 else 1.24; px, py = ax - a0, y - (1.28 + dy); c, s = np.cos(w), np.sin(w); u = px*c + py*s; q = -px*s + py*c - .012*np.sin(u*9 + k); b = np.interp(u, [-.03, 0, l*.33, l*.40, l*.66, l*.72, l*.93, l], [.018, .0175, .0145, .0165, .0125, .0145, .011, .004]); fi = np.maximum(fi, np.minimum(b - abs(q), np.minimum(u + .03, l + .004 - u)))
o = smax(o, fi, .014)
hy = y - 1.86; kopf = np.minimum(np.interp(hy, [-.25, -.225, -.19, -.13, -.07, .0, .05, .11, .17, .215, .240], [.03, .062, .098, .128, .142, .160, .158, .166, .150, .098, .03]) + .009*np.sin(hy*31 + (x > 0)*1.7) - ax, .235 - abs(hy))*.86; kopf = gaussian_filter(kopf, 2.5); o = smax(o, kopf, .035); K = ss(1.60, 1.68, y)*(ax < .3)
o = o + .0075*rausch(.045, 1)*.5*(1 - .55*K); d = np.where(o > 0, o, 0)
# ---------------------------------------- halbe Dicke, Knickgitter, Falten
T = np.where(ax < .24, .030, np.interp(ax, [.24, .7, 1.2, 1.34, 1.42], [.028, .022, .017, .0125, .0095])); T = np.where(K > 0, T*(1 - K) + .024*K, T); T = np.where((y > 1.44) & (y < 1.60) & (ax < .1), .022, T); T = gaussian_filter(T, 2)
H = T*np.sqrt(np.clip(1 - (1 - np.clip(d/T, 0, 1))**2, 0, 1))
def linie(a, b): return np.exp(-(a/b)**2)
gx = x + .010*rausch(.07, 2)*.4; gy = y + .010*rausch(.07, 3)*.4
kn = np.zeros(x.shape); 
for c in (-.115, .0, .115): kn = np.maximum(kn, linie(gx - c, .0042)*(ax < .26)*(1 - K)*(.9 if c else .7))
for c in (.16, .32, .62, .78, 1.10, 1.25): kn = np.maximum(kn, linie(gy - c, .0042)*(ax < .24)*.8)
for c in (.36, .50, .62, .84, .96, 1.08, 1.26): kn = np.maximum(kn, linie(gx*np.sign(x) - c + .15*(y - 1.29), .0040)*(ax > .24)*.8)
kn = np.maximum(kn, linie(gy - ya, .0036)*(ax > .25)*(ax < 1.2)*.7)
sch = np.zeros(x.shape)   # Scharniere: tiefe, weiche Knicke
for c in (.0, .48, .94): sch = np.maximum(sch, linie(y - c, .015)*(ax < .26))
sch = np.maximum(sch, linie(y - 1.44, .014)*(ax < .14)); sch = np.maximum(sch, linie(y - 1.62, .012)*(ax < .10))
for c in (.225, .72, 1.18, 1.335, 1.47, 1.60): sch = np.maximum(sch, linie(ax - c, .012 if c < 1.3 else .007)*(1 if c < 1.3 else .75)*(y > 1.0))
kf = np.maximum.reduce([linie(gx, .0045), linie(hy - .135 + .06*gx, .0035)*.7, linie(hy + .02 - .05*gx, .003)*.45, linie(ax - .092 - .1*(hy), .003)*.5])*K
zer = np.zeros(x.shape)   # Knitter: schmale Taeler zwischen zufaelligen Zellen
P = np.stack([rng.uniform(X[0], X[-1], 5200), rng.uniform(Y[0], Y[-1], 5200)], 1)
from scipy.spatial import cKDTree
D2 = cKDTree(P).query(np.stack([x + .012*rausch(.03, 7)*.3, y], -1).reshape(-1, 2), k=2)[0]; z2 = (D2[:, 1] - D2[:, 0]).reshape(x.shape); zer = linie(z2, .0030)*(.35 + .65*(rausch(.12, 8) > .1)); zer = gaussian_filter(zer, .7)
bu = rausch(.035, 9)*.0011 + rausch(.012, 10)*.0005
rip = np.zeros(x.shape)   # platt gedrueckte Rippen und Rueckgrat zeichnen sich ab
for i in range(6): c = 1.24 - i*.055; rip = np.maximum(rip, linie(y - c + .10*ax**1.1 + .02, .010)*ss(.02, .05, ax)*ss(.21, .15, ax))
rip *= (y > .90)
vorn = H - .0085*kn*(H > .006) - .014*sch*(H/.03) - .0066*zer*np.clip(H/.012, 0, 1) + (bu + .0100*rip)*np.clip(H/.015, 0, 1) - .0085*kf
hint = H - .0080*kn*(H > .006) - .014*sch*(H/.03) - .0066*zer*np.clip(H/.012, 0, 1) + bu*np.clip(H/.015, 0, 1) + .008*linie(ax, .012)*(.6 + .4*np.sin(y*95))*(y < 1.6)*(y > .05)
# ---------------------------------------- Timos Weste: viel zu klein, der Rand in die Haut eingewachsen
oben = 1.36 - .02*np.sin(ax*30); vo = np.minimum.reduce([y - (.735 + .012*np.sin(x*21)), oben - y, hw*.985 - .004 - ax + .03*(y < 1.05), (ax - .055*ss(1.02, 1.36, y)) + (y < 1.05)*.2, .205 - ax + 0*y])
vo = np.minimum(vo, np.hypot((ax - .245)/.8, (y - 1.24)/1.7)*.8 - .055); vo = gaussian_filter(vo, 1.6); W_ = ss(-.001, .003, vo); wulst = np.exp(-((vo + .009)/.0075)**2)*(H > .008); vorn = vorn + .0035*W_*(H > .01) + .0105*wulst - .004*np.exp(-((vo - .002)/.003)**2); hint = hint + .0030*W_*(H > .01) + .008*wulst
st = ((abs(y - .845) < .026) | (abs(y - 1.075) < .026))*W_; sr = ((abs(y - .845) < .031) | (abs(y - 1.075) < .031))*W_
# ---------------------------------------- Gesicht auf der Innenseite: Augen platt, Nase umgeknickt, Mund ueber den Knick
ex, ey = .074, .050; eyr = np.where(x < 0, .018, .056); er = np.hypot((ax - ex)/np.where(x < 0, .050, .045), (hy - eyr - .10*(ax - ex))/np.where(x < 0, .026, .032)); hoe = ss(1.05, .85, er)*K; lid = np.exp(-((er - 1.17)/.14)**2)*K; vorn = vorn - .013*hoe + .0062*lid; vorn += .003*np.exp(-((er - 1.55)/.10)**2)*K
for q in (1.62, 1.95, 2.3, 2.7): vorn -= .0034*np.exp(-((er - q)/.07)**2)*K*(hy < .05)
wi = np.arctan2(hy - eyr, ax - ex); vorn -= .0030*np.clip(np.sin(wi*13 + er*2), 0, 1)**3*K*ss(1.1, 1.4, er)*ss(2.6, 1.6, er)
nz = np.interp(hy, [-.075, -.055, .02, .07], [0, 1, .55, 0]); nx = x + .020*np.sin((hy + .03)*30) - .012; vorn += .016*np.clip(1 - (abs(nx)/(.030*nz + .001))**2.2, 0, 1)*(nz > 0)*K; nl = np.maximum(linie(np.hypot((nx - .013)/1.9, (hy + .052)), .0045), linie(np.hypot((nx + .017)/2.2, (hy + .050)), .0042))*K; vorn -= .007*nl
my = -.128 - .022*np.cos(ax*14) + .05*ax; mh = .027*np.clip(np.sin(np.pi*np.clip((ax - .020)/.112, 0, 1)), 0, 1)**.65; mo = 1 - abs(hy - my)/np.maximum(mh, 1e-4); mun = ss(-.05, .25, mo)*(mh > .002)*K; lip = np.exp(-((np.abs(hy - my) - mh - .007)/.0065)**2)*(ax < .142)*K; mw = np.hypot((ax - .076)/.075, (hy - my)/.040); ma_ = np.arctan2(hy - my, ax - .076); vorn -= .0036*np.clip(np.sin(ma_*17), 0, 1)**2*K*ss(1.0, 1.25, mw)*ss(2.3, 1.4, mw); vorn = vorn - .014*mun + .0062*lip - .004*linie(hy - my, .0025)*(ax < .024)*K
vorn = np.where(H > .003, np.maximum(vorn, .0012), vorn); hint = np.where(H > .003, np.maximum(hint, .002), hint)
# ---------------------------------------- Netz
Z = np.arange(-.054, .0541, h); f = np.empty((*x.shape, len(Z)), 'f4')
for k, z in enumerate(Z): f[..., k] = np.where(o > -.02, (vorn - z if z > 0 else hint + z), -.02); f[..., k] = np.minimum(f[..., k], np.maximum(o, -.03) + np.where(H > 0, H, 0)*.9)
V, F, _, _ = marching_cubes(f, 0); g = V[:, :2].T; V = V*h + [X[0], Y[0], Z[0]]
from scipy.sparse.csgraph import connected_components; from scipy.sparse import coo_matrix
E = np.vstack([F[:, [0, 1]], F[:, [1, 2]]]); n, lb = connected_components(coo_matrix((np.ones(len(E)), E.T), (len(V), len(V))), False); gr = np.bincount(lb).argmax(); ok = lb == gr; F = F[ok[F].all(1)]; I, inv = np.unique(F, return_inverse=True); V = V[I]; F = inv.reshape(-1, 3); g = g[:, I]; print('Teile', n, 'Punkte', len(V), 'Dreiecke', len(F))
hol = lambda a: map_coordinates(np.asarray(a, float), g, order=1, mode='nearest'); vs = V[:, 2] > 0
fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F if (fn[:, 2]*V[F].mean(1)[:, 2]).sum() > 0 else F[:, ::-1]
U, V1 = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0), V
for _ in range(2): A = np.zeros_like(V); dg = np.bincount(U.ravel(), minlength=len(V)); np.add.at(A, U[:, 0], V[U[:, 1]]); np.add.at(A, U[:, 1], V[U[:, 0]]); V = .55*V + .45*A/dg[:, None]
# Farbe: feuchtes altes Packpapier
c0, c1, c2, dk, hl, gra = [hexc(q) for q in ('#a3937a', '#7d6e5e', '#b8ab92', '#33271f', '#d9cfb4', '#83857e')]
m = lambda a, b, t: a*(1 - t[:, None]) + b*t[:, None]
r1, r2, r3 = hol(rausch(.10, 21)), hol(rausch(.03, 22)), hol(rausch(.16, 23)); C = m(np.tile(c0, (len(V), 1)), c1, np.clip(.4 + r1*.6, 0, 1)); C = m(C, c2, np.clip(r2*.5, 0, .5)); C = m(C, gra, np.clip(r3*.9 - .1, 0, .65)); knk = np.clip(np.maximum(hol(kn), hol(kf)) + .8*hol(sch) + .55*hol(zer), 0, 1); C = m(C, dk, knk*.78)
hk = np.clip(hol(gaussian_filter(np.maximum(kn, zer*.7), 2.2))*1.5 - knk, 0, 1); C = m(C, hl, hk*.5); C = m(C, dk, np.clip(1 - hol(H)/.012, 0, 1)*.30)
w, s1, s2, wu = hol(W_), hol(st), hol(sr), hol(wulst); ori = m(np.tile(hexc('#c9642c'), (len(V), 1)), hexc('#8f5130'), np.clip(.35 + r2*.7, 0, .9)); ori = m(ori, dk, knk*.5); C = m(C, ori, w); C = m(C, hexc('#b99a3c'), s2*.9); C = m(C, m(np.tile(hexc('#c4c8c4'), (len(V), 1)), hexc('#7d8078'), np.clip(r2*.6 + knk*.6, 0, 1)), s1); C = m(C, hexc('#8c6350'), np.clip(wu*(1 - w), 0, 1)*.75)
vz = vs*1.; C = m(C, hexc('#1c100f'), np.clip(hol(mun)*1.2, 0, 1)*vz); C = m(C, hexc('#8b5a52'), hol(lip)*.8*vz); C = m(C, hexc('#7a5348'), hol(lid)*.75*vz); C = m(C, hexc('#241512'), np.clip(hol(hoe)*1.1, 0, 1)*vz); C = m(C, hexc('#1a100e'), hol(nl)*vz)
# ---------------------------------------- Knochen und Gewichte (scharfe Knicke)
B = [('Fuss', -1, (0, 0, 0)), ('Becken', 0, (0, 0, 0)), ('Bauch', 1, (0, .48, 0)), ('Brust', 2, (0, .94, 0)), ('Hals', 3, (0, 1.44, 0)), ('Kopf', 4, (0, 1.62, 0)), ('KopfL', 5, (0, 1.86, .022)), ('KopfR', 5, (0, 1.86, .022))]
for s, n in ((1, 'L'), (-1, 'R')): b = len(B); B += [('Arm' + n, 3, (s*.225, 1.31, 0)), ('Elle' + n, b, (s*.72, 1.285, 0)), ('Hand' + n, b + 1, (s*1.18, 1.28, 0)), ('FA' + n, b + 2, (s*1.335, 1.28, 0)), ('FB' + n, b + 3, (s*1.47, 1.28, 0)), ('FC' + n, b + 4, (s*1.60, 1.28, 0))]
B = [(n, p, np.array(q, float)) for n, p, q in B]; nm = [b[0] for b in B]; W = np.zeros((len(V), len(B))); vx, vy, va = V[:, 0], V[:, 1], abs(V[:, 0])
def kette(t, st, w):   # Anteile entlang der Kette
    L = [np.ones(len(t))]
    for c in st: k = ss(c - w, c + w, t); L.append(k)
    return [L[i] - (L[i + 1] if i + 1 < len(L) else 0) for i in range(len(L))]
R = kette(vy, [0, .48, .94, 1.44, 1.62], .016); armt = ss(.205, .25, va)*(vy > 1.05)*(vy < 1.62)
for i, q in enumerate(R[:-1]): W[:, i] = q*(1 - armt)
kp = R[-1]*(1 - armt); lr = ss(-.007, .007, vx); W[:, 6] = kp*lr; W[:, 7] = kp*(1 - lr); hk = 1 - ss(1.62, 1.70, vy); W[:, 5] += (W[:, 6] + W[:, 7])*hk; W[:, 6] *= 1 - hk; W[:, 7] *= 1 - hk
for s, n in ((1, 'L'), (-1, 'R')):
    b = nm.index('Arm' + n); q = kette(va, [.72, 1.18, 1.335, 1.47, 1.60], .012); 
    for i in range(6): W[:, b + i] = q[i]*armt*(vx*s > 0)
teile = [('haut', Teil(V, F, C, W, N=normalen(V, F)), {'art': 'stoff', 'kante': 1})]
# ---------------------------------------- Augen und Zaehne als eigene Netze an den Kopfhaelften
def eins(n, k): w = np.zeros((k, len(B))); w[:, nm.index(n)] = 1; return w
zf = float(hol(vorn)[(va > .07) & (va < .085) & (abs(vy - 1.91) < .01) & vs].mean()); L = []
for s, n in ((1, 'KopfL'), (-1, 'KopfR')):
    nr, na = 26, 56; Q = []; q_ = []
    for i in range(nr + 1):
        for j in range(na):
            r = i/nr; a = 2*np.pi*j/na; u, v = r*np.cos(a), r*np.sin(a); Q.append([s*(ex + (.044 if s > 0 else .049)*u), 1.86 + (.056 if s > 0 else .018) + .0046*u + (.0315 if s > 0 else .0255)*v, zf + .001 + .0135*(1 - r**2.4) - .0025*np.exp(-((u + .1)/.5)**2)*(1 - r)]); iu, iv = u*.046/.0205 + .12, v*.0285/.0175; ir = np.hypot(iu, iv); pu = np.hypot(iu/.62, iv/.30)
            c = hexc('#d8d2b4')*(1 - .20*r**3) ; ad = np.sin(a*9 + 5*r + s)*np.sin(a*4 + 2)*(r > .5); c = c*(1 - .16*(ad > .5)) + hexc('#8f7a5a')*.16*(ad > .5)
            if ir < 1: c = hexc('#9fa59a')*(1 - .28*abs(np.sin(np.arctan2(iv, iu)*11))) if ir < .86 else hexc('#3a3b36')
            if pu < 1: c = hexc('#070606')
            if np.hypot((u + .28)/.13, (v - .42)/.16) < 1: c = np.ones(3)
            q_.append(c)
    t = [z for i in range(nr) for j in range(na) for z in ((i*na + j, (i+1)*na + j, (i+1)*na + (j+1) % na), (i*na + j, (i+1)*na + (j+1) % na, i*na + (j+1) % na))]; t = np.array(t); t = t if s > 0 or True else t; Q = np.array(Q); f0 = np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]])[:, 2].sum(); t = t if f0 > 0 else t[:, ::-1]; L.append(Teil(Q, t, np.array(q_), eins(n, len(Q))))
from mensch import zusammen
teile.append(('augen', zusammen(L), {'art': 'auge', 'kante': .7})); L = []
for s, n in ((1, 'KopfL'), (-1, 'KopfR')):
    for ob in (1, -1):
        for k in range(6 if ob > 0 else 5):
            xx = .034 + k*.0168 + (0 if ob > 0 else .009); m0 = -.128 - .022*np.cos(xx*14) + .05*xx; mm = .027*np.sin(np.pi*np.clip((xx - .020)/.112, 0, 1))**.65; rx = xx; ry = 1.86 + m0 + ob*(mm + .001); w = (.30*(k - 2)*.55 + rng.uniform(-.22, .22) + .1); le = (.034 if ob > 0 else .027)*rng.uniform(.82, 1.12); br = .0078*rng.uniform(.9, 1.12); di = np.array([np.sin(w)*.8, -ob*np.cos(w)]); q = np.array([di[1], -di[0]]); Q = []; q_ = []; nu, nv = 9, 12
            for i in range(nu + 1):
                u = i/nu; b = br*(.80 + .25*np.sin(u*2.2))*(1 - max(0, (u - .72)/.28)**2.2*.55); 
                for j in range(nv): a = 2*np.pi*j/nv; p = np.array([rx, ry]) + di*le*(u - .12) + q*b*np.cos(a); Q.append([s*p[0], p[1], zf + .0035 + .0032*np.sin(a)*(1 - .5*max(0, u - .8)*5*.8) + .0020*np.sin(np.pi*u)]); q_.append(hexc('#e4d9b4')*(1 - .30*(1 - u)**3) if u > .10 else hexc('#7b4f47'))
            for e, i in ((0, 0), (1, nu)): Q.append(np.mean(Q[i*nv:(i+1)*nv], 0)); q_.append(q_[i*nv])
            t = [z for i in range(nu) for j in range(nv) for z in ((i*nv+j, i*nv+(j+1) % nv, (i+1)*nv+j), (i*nv+(j+1) % nv, (i+1)*nv+(j+1) % nv, (i+1)*nv+j))]; c = (nu+1)*nv; t += [(c, (j+1) % nv, j) for j in range(nv)] + [(c+1, nu*nv+j, nu*nv+(j+1) % nv) for j in range(nv)]; Q = np.array(Q); t = np.array(t); f0 = np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]]); t = t if (f0*(Q[t].mean(1) - Q.mean(0))).sum() > 0 else t[:, ::-1]; L.append(Teil(Q, t, np.array(q_), eins(n, len(Q))))
teile.append(('zaehne', zusammen(L), {'art': 'stoff', 'kante': .6}))
glb(AUS, teile, B, {'name': 'Das Gefaltete', 'zf': zf}); print('fertig', os.path.getsize(AUS)//1024, 'KB, Gesicht vorn z', round(zf, 4))
