"""Das Gefaltete fuer "Menge: null": ein einziges Netz aus kissendicken Koerperteilen mit Knickgitter, flach ausgebreitet gebaut (Meter, Null = unterstes Scharnier, y hoch, +z vorn) und an den Knicken mit Knochen versehen.
Aufruf: python3 bau/menge_falz.py -> web/modelle/me-falz.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter, map_coordinates, distance_transform_edt
from mensch import glb, Teil, normalen, hexc
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/me-falz.glb')
h = .0046; X = np.arange(-1.86, 1.861, h); Y = np.arange(-.06, 2.16, h); x, y = np.meshgrid(X, Y, indexing='ij'); ax = abs(x); rng = np.random.default_rng(5)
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
    a0 = 1.32 if k < 4 else 1.24; px, py = ax - a0, y - (1.28 + dy); c, s = np.cos(w), np.sin(w); u = px*c + py*s; q = -px*s + py*c - .012*np.sin(u*9 + k); b = np.interp(u, [-.03, 0, l*.33, l*.40, l*.66, l*.72, l*.93, l], [.018, .0175, .0140, .0165, .0118, .0140, .0072, .0016]); fi = np.maximum(fi, np.minimum(b - abs(q), np.minimum(u + .03, (l + .004 - u)*.45)))
o = smax(o, fi, .014)
hy = y - 1.86; kopf = np.minimum(np.interp(hy, [-.25, -.225, -.19, -.13, -.07, .0, .05, .11, .17, .215, .240], [.03, .062, .098, .128, .142, .160, .158, .166, .150, .098, .03]) + .009*np.sin(hy*31 + (x > 0)*1.7) - ax, .235 - abs(hy))*.86; kopf = gaussian_filter(kopf, 2.5); o = smax(o, kopf, .035); K = ss(1.60, 1.68, y)*(ax < .3)
o = o + .0075*rausch(.045, 1)*.5*(1 - .55*K); d = np.where(o > 0, o, 0)
# ---------------------------------------- halbe Dicke, Knickgitter, Falten
T = np.where(ax < .24, .030, np.interp(ax, [.24, .7, 1.2, 1.34, 1.42], [.028, .022, .017, .0125, .0095])); T = np.where(K > 0, T*(1 - K) + .033*K, T); T = np.where((y > 1.44) & (y < 1.60) & (ax < .1), .022, T); T = gaussian_filter(T, 2)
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
oben = 1.355 + .085*ss(.050, .085, ax) - .006*np.sin(ax*60); zack = .055*np.abs(((x*13 + .35*np.sin(x*31)) % 1) - .5) + .030*np.abs(((x*41 + .2*np.sin(x*77)) % 1) - .5) + .010*rausch(.012, 51)
seite = np.minimum(hw*.985 - .002 - ax, .205 - ax); arml = np.hypot((ax - .245)/.8, (y - 1.24)/1.7)*.8 - .055; loch = .5 - .55*rausch(.030, 52)   # Loecher im Stoff
# Vorn aufgerissen: links ein laengerer Rest mit dem Namensschild, rechts nur noch ein Fetzen an der Schulter. Hinten spannt sie ueber den Schultern und ist den Ruecken hinunter geplatzt
uv = np.where(x > 0, .800 + .55*np.clip(ax - .06, 0, 1), 1.215 - .35*np.clip(ax - .10, 0, 1)) + zack*np.where(x > 0, 1.7, 2.2); iv = np.where(x > 0, .012 + .050*ss(1.28, 1.40, y) + .030*ss(1.02, .84, y), .062 + .060*ss(1.36, 1.20, y)) + .010*np.sin(y*60 + 2*np.sin(y*23)) + .006*rausch(.012, 53)
vv = np.minimum.reduce([y - uv, oben - y, seite, ax - iv, arml, loch*.06 + .012]); uh = 1.045 + zack*1.9; ih = .006 + .105*ss(1.27, 1.03, y)**1.2 + .010*np.sin(y*71 + (x > 0)*2.1)
vh = np.minimum.reduce([y - uh, oben - y, seite, ax - ih, arml, loch*.06 + .016]); vv, vh = gaussian_filter(vv, .8), gaussian_filter(vh, .8); W_, Wh_ = ss(-.001, .003, vv), ss(-.001, .003, vh)
wulst = np.exp(-((vv + .009)/.0075)**2)*(H > .008)*(y > uv + .02); wh_ = np.exp(-((vh + .009)/.0075)**2)*(H > .008)*(y > uh + .02); vorn = vorn + .0050*W_*(H > .01) + .0060*wulst - .004*np.exp(-((vv - .002)/.003)**2); hint = hint + .0050*Wh_*(H > .01) + .006*wh_
st = ((abs(y - 1.075) < .026) | (abs(y - .915) < .024) | (abs(y - 1.27 + .9*(ax - .12)) < .0))*np.maximum(W_, Wh_); sr = ((abs(y - 1.075) < .031) | (abs(y - .915) < .029))*np.maximum(W_, Wh_)
# ---------------------------------------- Gesicht auf der Innenseite: der Falz selbst ist das Maul. Zahnfleisch auf beiden Haelften, dicht darueber zwei Augen, tief in die Naht gezogen
li = x > 0; KG = ss(1.60, 1.66, y)*(ax < .3)
def maul(q, links): return np.where(links, .058, .050)*np.clip(np.sin(np.pi*np.clip((.012 - q)/np.where(links, .222, .214), 0, 1)), 0, 1)**.62*(1 + .10*np.sin(q*41 + np.where(links, 0, 1.3)))
mb = maul(hy, li); innen = ss(-.0035, .0045, mb - ax)*K*(mb > .004); rand_ = mb - ax   # > 0 im Maul
rm = np.hypot(ax/.050, (hy + .098)/.112); wm = np.arctan2(hy + .098, ax)
vorn -= .0050*np.clip(np.sin(wm*15 + 1.2*np.sin(rm*3)), 0, 1)**2*K*ss(1.02, 1.25, rm)*ss(2.7, 1.5, rm)          # Haut spannt sich strahlig um das Maul
vorn += .012*np.exp(-((ax - .098)/.030)**2 - ((hy + .010)/.030)**2)*K - .013*np.exp(-((ax - .100)/.028)**2 - ((hy + .085)/.050)**2)*K      # Wangenknochen, eingefallene Wangen
lipp = np.exp(-((rand_ + .0065)/.0060)**2)*K*(mb > .004); vorn += .0085*lipp
zw_ = np.where(li, .5 + .5*np.cos((hy + .004)*2*np.pi/.0225), .5 + .5*np.cos((hy + .015)*2*np.pi/.0225))   # Boegen zwischen den Zaehnen
fl = ss(.001, .007, rand_)*ss(.031, .021, rand_ - .005*zw_)*K*(mb > .004)      # Zahnfleischwulst
grund = np.where(rand_ > .026, -.018, .0105 + .0105*fl*(.35 + .65*zw_)); vorn = vorn*(1 - innen) + grund*innen
ex = np.where(li, .040, .037); eyr = np.where(li, .066, .049); er = np.hypot((ax - ex)/.036, (hy - eyr - .25*(ax - ex))/.029); wi = np.arctan2(hy - eyr, ax - ex); hoe = ss(1.02, .74, er)*K; lid = np.exp(-((er - 1.13)/.15)**2)*K
vorn = vorn*(1 - hoe) - .010*hoe + .0080*lid - .0045*np.exp(-((er - 1.62)/.13)**2)*K
for q in (1.95, 2.3, 2.7): vorn -= .0030*np.exp(-((er - q)/.08)**2)*K*(hy > -.02)*(hy < .15)
vorn -= .0038*np.clip(np.sin(wi*11 + er*2), 0, 1)**3*K*ss(1.15, 1.45, er)*ss(2.6, 1.6, er)
vorn -= .010*linie(gx, .007)*K*(hy > .02) + .006*linie(hy - .150 + .3*gx, .004)*K; mun = innen; nl = np.zeros(x.shape)
# Weste ist ueber die rechte Kopfhaelfte gewachsen, Leuchtstreifen quer ueber der Stirn
kv = gaussian_filter(np.where(x < 0, hy - (.112 - .75*np.clip(ax - .06, 0, 1) + .010*np.sin(ax*70) + .012*rausch(.02, 44)), -.05), 1.2); Wk = ss(-.001, .0035, kv)*K; wk = np.exp(-((kv + .008)/.0065)**2)*K*(x < .004); vorn += .0030*Wk + .0085*wk; hint += .003*Wk; W_ = np.maximum(W_, Wk); Wh_ = np.maximum(Wh_, Wk); wulst = np.maximum(wulst, wk); wh_ = np.maximum(wh_, wk)
kst = (abs(hy - .165 - .25*x) < .016)*Wk; st = np.maximum(st, kst); sr = np.maximum(sr, (abs(hy - .165 - .25*x) < .021)*Wk)
vorn = np.where((H > .003) & (KG < .5), np.maximum(vorn, .0012), vorn); hint = np.where(H > .003, np.maximum(hint, .002), hint)
# ---------------------------------------- Netz
Z = np.arange(-.0552, .0553, h); f = np.empty((*x.shape, len(Z)), 'f4')
for k, z in enumerate(Z): f[..., k] = np.where(o > -.02, np.where(KG > .5, np.minimum(vorn - z, hint + z), vorn - z if z > 0 else hint + z), -.02); f[..., k] = np.minimum(f[..., k], np.maximum(o, -.03) + np.where(H > 0, H, 0)*.9)
V, F, _, _ = marching_cubes(f, 0); g = V[:, :2].T; V = V*h + [X[0], Y[0], Z[0]]
from scipy.sparse.csgraph import connected_components; from scipy.sparse import coo_matrix
E = np.vstack([F[:, [0, 1]], F[:, [1, 2]]]); n, lb = connected_components(coo_matrix((np.ones(len(E)), E.T), (len(V), len(V))), False); gr = np.bincount(lb).argmax(); ok = lb == gr; F = F[ok[F].all(1)]; I, inv = np.unique(F, return_inverse=True); V = V[I]; F = inv.reshape(-1, 3); g = g[:, I]; print('Teile', n, 'Punkte', len(V), 'Dreiecke', len(F))
hol = lambda a: map_coordinates(np.asarray(a, float), g, order=1, mode='nearest'); vs = V[:, 2] > 0
fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); F = F if (fn[:, 2]*V[F].mean(1)[:, 2]).sum() > 0 else F[:, ::-1]
U, V1 = np.unique(np.sort(np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0), V
for _ in range(2): A = np.zeros_like(V); dg = np.bincount(U.ravel(), minlength=len(V)); np.add.at(A, U[:, 0], V[U[:, 1]]); np.add.at(A, U[:, 1], V[U[:, 0]]); V = .55*V + .45*A/dg[:, None]
# Farbe: feuchtes altes Packpapier
c0, c1, c2, dk, hl, gra = [hexc(q) for q in ('#a8835a', '#7a5a3c', '#c3a077', '#2c1c12', '#e2c79c', '#8c8270')]
m = lambda a, b, t: a*(1 - t[:, None]) + b*t[:, None]
r1, r2, r3 = hol(rausch(.10, 21)), hol(rausch(.03, 22)), hol(rausch(.16, 23)); C = m(np.tile(c0, (len(V), 1)), c1, np.clip(.4 + r1*.6, 0, 1)); C = m(C, c2, np.clip(r2*.5, 0, .5)); C = m(C, gra, np.clip(r3*.9 - .1, 0, .65)); knk = np.clip(np.maximum(hol(kn), hol(kf)) + .8*hol(sch) + .55*hol(zer), 0, 1); C = m(C, dk, knk*.78)
hk = np.clip(hol(gaussian_filter(np.maximum(kn, zer*.7), 2.2))*1.5 - knk, 0, 1); C = m(C, hl, hk*.5); C = m(C, dk, np.clip(1 - hol(H)/.012, 0, 1)*.30)
vs = V[:, 2] > 0; w, s1, s2, wu = np.where(vs, hol(W_), hol(Wh_)), hol(st), hol(sr), np.where(vs, hol(wulst), hol(wh_)); s1 = np.minimum(s1, w); s2 = np.minimum(s2, w); ori = m(np.tile(hexc('#d96a28'), (len(V), 1)), hexc('#93502c'), np.clip(.35 + r2*.7, 0, .9)); sm = np.clip(hol(rausch(.05, 41))*.9 + .25, 0, .85)*(V[:, 1] > 1.6); ori = m(ori, hexc('#4a2c1e'), sm); ori = m(ori, dk, knk*.28); C = m(C, ori, w); C = m(C, hexc('#b99a3c'), s2*.9); C = m(C, m(np.tile(hexc('#c4c8c4'), (len(V), 1)), hexc('#7d8078'), np.clip(r2*.6 + knk*.6, 0, 1)), s1); C = m(C, hexc('#8c6350'), np.clip(wu*(1 - w), 0, 1)*.75)
vz = (V[:, 2] > hol(vorn) - .012)*1.; fle = hexc('#7e3f38'); C = m(C, hexc('#8a5344'), hol(lipp)*.85*vz); C = m(C, hexc('#6b3c33'), hol(lid)*.75*vz); C = m(C, hexc('#1a0c0a'), np.clip(hol(hoe)*1.15, 0, 1)*vz)
C = m(C, hexc('#160708'), np.clip(hol(innen)*1.4, 0, 1)*vz); C = m(C, m(np.tile(fle, (len(V), 1)), hexc('#a8645a'), np.clip(hol(zw_), 0, 1)), np.clip(hol(fl)*1.3, 0, 1)*vz)
# ---------------------------------------- Knochen und Gewichte (scharfe Knicke)
B = [('Fuss', -1, (0, 0, 0)), ('Becken', 0, (0, 0, 0)), ('Bauch', 1, (0, .48, 0)), ('Brust', 2, (0, .94, 0)), ('Hals', 3, (0, 1.44, 0)), ('Kopf', 4, (0, 1.62, 0)), ('KopfL', 5, (0, 1.86, .030)), ('KopfR', 5, (0, 1.86, .030))]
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
zf = float(hol(vorn)[(va > .085) & (va < .10) & (abs(vy - 1.86) < .01) & vs].mean()); L = []
# Zaehne wachsen aus dem Wulst: lang, schmal, krumm, unten breit im Fleisch, zur Mitte geneigt; dahinter eine zweite, kleinere Reihe
def zahn(p0, ri, le, br, kr, n, dunkel):
    nu, nv = 13, 12; ri = ri/np.linalg.norm(ri); qu = np.cross(ri, [0, 0, 1.]); qu /= np.linalg.norm(qu); ob = np.cross(qu, ri); Q = []; q_ = []; wx = rng.uniform(0, 6)
    for i in range(nu + 1):
        u = i/nu; b = br*(1.12 - .10*u - .42*u**2.2)*(1 - max(0, (u - .86)/.14)**2*.72); d = br*(.72 - .40*u)*(1 - max(0, (u - .86)/.14)**2*.7); c = p0 + ri*le*(u - .30) - ob*kr*le*u*u + qu*.10*le*np.sin(u*2.6 + wx)*u
        for j in range(nv): a = 2*np.pi*j/nv; Q.append(c + qu*b*np.cos(a)*(1 + .05*np.sin(a*5)) + ob*d*np.sin(a)); f_ = hexc('#cdbb8c')*(1 - .10*np.sin(a*6 + wx)**2); f_ = f_*(1 - .75*np.clip((.42 - u)/.42, 0, 1)**1.2) + hexc('#5a3020')*.75*np.clip((.42 - u)/.42, 0, 1)**1.2; q_.append(f_*(1 - dunkel)*(.93 + .16*u))
    for i in (0, nu): Q.append(np.mean(Q[i*nv:(i+1)*nv], 0) + (ri*le*.012 if i else 0)); q_.append(q_[i*nv])
    t = [z for i in range(nu) for j in range(nv) for z in ((i*nv+j, i*nv+(j+1) % nv, (i+1)*nv+j), (i*nv+(j+1) % nv, (i+1)*nv+(j+1) % nv, (i+1)*nv+j))]; c = (nu+1)*nv; t += [(c, (j+1) % nv, j) for j in range(nv)] + [(c+1, nu*nv+j, nu*nv+(j+1) % nv) for j in range(nv)]; Q = np.array(Q); t = np.array(t); f0 = np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]]); t = t if (f0*(Q[t].mean(1) - Q.mean(0))).sum() > 0 else t[:, ::-1]; return Teil(Q, t, np.array(q_), eins(n, len(Q)))
for s, n in ((1, 'KopfL'), (-1, 'KopfR')):
    for k in range(9):
        yy = (-.004 if s > 0 else -.015) - k*.0225; b0 = float(maul(np.array(yy), np.array(s > 0)))
        if b0 < .020: continue
        L.append(zahn(np.array([s*(b0 - .011), 1.86 + yy, .0120]), np.array([-s*1., rng.uniform(-.25, .25) + (yy + .098)*2.4, .34 + rng.uniform(-.1, .12)]), rng.uniform(.80, 1.12)*b0*.95 + .009, .0070*rng.uniform(.88, 1.15), rng.uniform(.06, .22), n, 0))
        if b0 > .034: L.append(zahn(np.array([s*(b0 - .022), 1.86 + yy - .011, -.004]), np.array([-s*1., rng.uniform(-.4, .4), .55]), .021*rng.uniform(.8, 1.15), .0040, .2, n, .38))
from mensch import zusammen
# Fetzen: ausgefranste Stoffstreifen haengen lose aus den Risskanten (vorn, hinten, an der Schulter)
def fetzen(x0, y0, z0, br, le, sg, sil, seed):
    q = np.random.default_rng(seed); nu, nv = 16, 7; Q, F_ = [], []; ph, dr = q.uniform(0, 6), q.uniform(-.25, .25)
    for i in range(nu + 1):
        u = i/nu; b = br*(1 - .55*u**1.4)*(1 + .14*np.sin(u*17 + ph)); zx = np.abs(((u*5.3 + ph) % 1) - .5)*.010
        for j in range(nv + 1):
            c = j/nv - .5; fr = u*(1 - .16*abs(np.sin(j*2.7 + ph))); Q.append((x0 + c*2*b*.5*2*.5 + dr*le*u*u + .012*np.sin(u*5 + ph)*u + (zx if j in (0, nv) else 0), y0 - le*fr, z0 + sg*(.004 + .026*np.sin(u*2.6 + ph*.2)*u + .006*np.sin(c*7 + u*6 + ph))))
            f = hexc('#d96a28')*(1 - .42*q.random()*(.3 + .7*u)); f = np.where(sil and .28 < u < .52, hexc('#b9bdb8')*(1 - .25*q.random()), f); f = f if .06 < u else hexc('#4a2414'); F_.append(f*(1 - .35*(j in (0, nv))))
    n1 = nv + 1; t = [w for i in range(nu) for j in range(nv) for w in ((i*n1 + j, (i + 1)*n1 + j, i*n1 + j + 1), (i*n1 + j + 1, (i + 1)*n1 + j, (i + 1)*n1 + j + 1))]; t = np.array(t); t = t if sg > 0 else t[:, ::-1]; return Teil(np.array(Q), t, np.array(F_), eins('Brust', len(Q)))
FE = [(.085, .885, .036, .044, .20, 1, 0, 1), (.040, .870, .038, .026, .12, 1, 0, 2), (.120, .915, .030, .026, .15, 1, 0, 3), (-.115, 1.262, .037, .036, .21, 1, 1, 4), (-.150, 1.250, .034, .024, .13, 1, 0, 5), (.150, 1.095, -.036, .046, .22, -1, 1, 7), (-.140, 1.090, -.036, .050, .17, -1, 1, 8), (-.185, 1.100, -.030, .022, .27, -1, 0, 9), (.105, 1.120, -.038, .026, .12, -1, 0, 10)]
teile.append(('fetzen', zusammen([fetzen(*q) for q in FE]), {'art': 'stoff', 'kante': .8}))
teile.append(('zaehne', zusammen(L), {'art': 'stoff', 'kante': .6}))
glb(AUS, teile, B, {'name': 'Das Gefaltete', 'zf': zf}); print('fertig', os.path.getsize(AUS)//1024, 'KB, Gesicht vorn z', round(zf, 4))
