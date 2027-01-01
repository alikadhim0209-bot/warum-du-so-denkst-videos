"""Figuren fuer "Das Zimmer hinterm Schrank, soll das mit?" (Horror Stories, Kennwort umzug). NELE 31, Latzhose, rotes Haarband. ROLF 48, Moebelpacker, Glatze, grau-brauner Vollbart, oranges Firmenhemd.
TIMO 26, der echte Kollege, Locken, graues T-Shirt, Klebeband ueber dem Mund (eigenes Netz 'klebeband'). FALSCH: traegt Timos orange Jacke und Neles gelbe Bommelmuetze, man sieht ihn nur von oben. NELEM: Nele mit Muetze (nur fuer das Foto im Regal).
Aufruf: MH_DATA=<ordner> python3 bau/k1_umzug.py [nele rolf timo falsch nelem]  ->  web/modelle/k1-umzug-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import dutt
from gondel import jacke, muetze
from k1_schneekugel import vollbart
from k1_opa import knopfleiste
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-umzug-')
ORANGE, GELB = '#e0641c', '#f0b81e'
NELE = k(dict(kopf=[('raute', .30), ('rund', .30)], kiefer=[('weich', .3), ('kurz', .25)], augen=[('gross', .62), ('haengend', .18)], nase=[('stups', .30), ('breit', .15)], mund=[('breit', .30), ('voll', .45)], ohr=('rund', .4), wange=('hoch', .45), koerper=[('birne', .2)]),
    dict(jung=1, schoen=1, lidform='rund', form='gerade', brauen=.050, braue='#3b2418', nase='fluegel', wimpern=3, ecken=0, kinn=0, ringe=1), dict(haut='#d9a37c', lippe='#b0524c', wange='#d9785c', wangestark=.22, rosig=.7, ring='#8a5a58', ringstark=.26, nagel='#d39a82'), augen=dict(rp=.17, ri=.48, iris='#6b3d1c'))
K['k1_umzug.nele'] = NELE; K['k1_umzug.nelem'] = NELE
K['k1_umzug.rolf'] = k(dict(kopf=[('eckig', .35), ('breit', .35)], kiefer=[('breit', .35)], augen=[('mittel', .55), ('schlupf', .30)], nase=[('gross', .30), ('knolle', .30)], mund=[('breit', .3)], ohr=[('abstehend', .3), ('gross', .25)], stirn=('wulst', .35), wange=('pausbacken', .2), koerper=[('fass', .55), ('stiernacken', .5)]),
    dict(schoen=1, lidform='schlupf', form='gerade', brauen=.085, braue='#6d4f38', nase='fluegel', falten=1, stirn=2, ringe=1, ecken=0, kinn=0), dict(haut='#d99a78', lippe='#a25c50', wange='#cf6a50', wangestark=.26, rosig=.9, ring='#8d5c58', ringstark=.36, nagel='#cf9a82'), augen=dict(rp=.15, ri=.44, iris='#5f8fb0'))
K['k1_umzug.timo'] = k(dict(kopf=[('lang', .3), ('dreieck', .3)], kiefer=[('spitz', .2), ('grube', .25)], augen=[('riesig', .45), ('mandel', .2)], nase=[('breit', .35), ('flach', .15)], mund=[('voll', .5)], ohr=('klein', .4), wange=('hoch', .4), koerper=[('schmal', .4), ('langbeinig', .3)]),
    dict(jung=1, schoen=1, lidform='rund', form='gerade', brauen=.060, braue='#17110e', nase='fluegel', ecken=0, kinn=0, ringe=1), dict(haut='#a86f4a', lippe='#8a4840', wange='#a85a42', wangestark=.16, rosig=.4, ring='#5e3a34', ringstark=.40, nagel='#b98a70'), augen=dict(rp=.13, ri=.44, iris='#3a2114'))
K['k1_umzug.falsch'] = k(dict(kopf=[('lang', .3)], kiefer=[('spitz', .3)], nase=[('schmal', .3)], koerper=[('schmal', .6)]), dict(form='duenn', brauen=.03, braue='#8a8078', ecken=0, kinn=0), dict(haut='#cdb3a0', nagel='#b9a498'))

def stoff(f): return np.vstack([t.V for t in f.teile['kleidung']]), np.vstack([t.W for t in f.teile['kleidung']])
def tshirt(f, farbe, lift=0.):   # kurze Aermel bis ueber den Ellbogen, Saum gerade
    hy, ny, el = f.g('Hips')[1], f.g('Neck')[1], abs(f.g('LeftForeArm')[0]); sh = abs(f.g('LeftArm')[0]); ob = region(f, 'Spine', 'Spine1', 'Spine2', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'Shoulder', 'Hips', ab=.5); un = hy - .30; L = {sg: (f.g(s_ + 'Arm'), f.g(s_ + 'ForeArm')) for sg, s_ in ((1, 'Left'), (-1, 'Right'))}
    def lang(P):   # 0 Schulter, 1 Ellbogen
        o = np.zeros(len(P))
        for sg, (a, b) in L.items(): d = b - a; q = P[:, 0]*sg > abs(a[0])*.92; nah = np.linalg.norm(np.cross(P[q] - a, d/np.linalg.norm(d)), axis=1) < 1.1; o[q] = np.where(nah, ((P[q] - a) @ d)/(d @ d), np.where(abs(P[q, 0]) > abs(b[0]), 2., 0.))
        return o
    def form(P): P = P.copy(); q = P[:, 1] < un + .20; rumpf = lang(P) < .35; P[q & rumpf, 1] = un; return P
    def ab(P): return .135 + lift + .07*np.clip((lang(P) - .3)/.4, 0, 1)
    return f.huelle(lambda V: ob & (V[:, 1] > un) & (V[:, 1] < ny + .22) & (lang(V) < .80), ab, farbe, glatt=6, falten=.03, form=form)
def latzhose(f, farbe, naht):   # Latz vorn, Traeger ueber die Schultern; folgt dem Hemd
    P, W = stoff(f); ny, hy = f.g('Neck')[1], f.g('Hips')[1]; y1, y0 = ny - 1.55, hy + .25; vo = P[:, 2] > 0; Pv, Wv = P[vo], W[vo]; nx, nz = 31, 34; V = []; ww = []; C = []
    for r, y in enumerate(np.linspace(y1, y0, nz)):
        u = r/(nz - 1); b = .72 + .62*np.clip((u - .45)/.55, 0, 1)**1.5
        for c, x in enumerate(np.linspace(-b, b, nx)):
            d = np.hypot(Pv[:, 0] - x, Pv[:, 1] - y); n = d < .26; i = np.argmin(d); V.append([x, y, Pv[n, 2].max() if n.any() else Pv[i, 2]]); ww.append(Wv[i]); C.append(hexc(naht if (r in (1, 2) or c in (1, nx - 2)) and 0 < r else farbe))
    V = np.array(V).reshape(nz, nx, 3); Z = V[:, :, 2]
    for _ in range(8): Z[1:-1, 1:-1] = np.maximum(Z[1:-1, 1:-1]*.999, (Z[:-2, 1:-1] + Z[2:, 1:-1] + Z[1:-1, :-2] + Z[1:-1, 2:])/4)
    V[:, :, 2] = Z + .065; V = V.reshape(-1, 3); ww = np.array(ww).reshape(nz, nx, -1)
    for _ in range(6): ww[1:-1] = (ww[:-2] + ww[1:-1]*2 + ww[2:])/4; ww[:, 1:-1] = (ww[:, :-2] + ww[:, 1:-1]*2 + ww[:, 2:])/4
    T = [t for r in range(nz - 1) for c in range(nx - 1) for a in [r*nx + c] for t in ((a, a + nx, a + 1), (a + 1, a + nx, a + nx + 1))]; f.dazu('latz', Teil(V, np.array(T), np.array(C), ww.reshape(nz*nx, -1), kante=.8))
    Q = V.reshape(nz, nx, 3); nx2, nz2 = 15, 12; B = []; BC = []   # Tasche auf dem Latz
    for r in range(nz2):
        for c in range(nx2): x = -.40 + .80*c/(nx2 - 1); y = y1 - .42 - .62*r/(nz2 - 1); d = np.hypot(V[:, 0] - x, V[:, 1] - y); i = np.argsort(d)[:4]; B.append([x, y, V[i, 2].mean() + .035]); BC.append(hexc(naht if r in (1,) or c in (0, nx2 - 1) or r == nz2 - 1 else farbe)*(1 if r in (1,) else 1.08))
    T = [t for r in range(nz2 - 1) for c in range(nx2 - 1) for a in [r*nx2 + c] for t in ((a, a + nx2, a + 1), (a + 1, a + nx2, a + nx2 + 1))]; B = np.array(B); wi = [np.argmin(np.hypot(V[:, 0] - b[0], V[:, 1] - b[1])) for b in B]; f.dazu('latz', Teil(B, np.array(T), np.clip(np.array(BC), 0, 1), ww.reshape(nz*nx, -1)[wi], kante=.7))
    for sg in (1, -1):   # Traeger: Mittellinie als Winkel um die Brustmitte, Radius = aeusserster Stoffpunkt
        yc, n = ny - 1.9, 60; th = np.linspace(-.02, np.pi*1.16, n); m = 5; V = []; ww = []
        for j, t in enumerate(th):
            x0 = np.interp(t, [0, 1.2, 1.9, 3.6], [.60, .84, .84, .30])
            for q in np.linspace(-.13, .13, m):
                x = x0 + q; D = np.array([np.sin(t), np.cos(t)]); s_ = abs(P[:, 0]*sg - x) < .16; p = P[s_]; r_ = np.hypot(p[:, 1] - yc, p[:, 2]); a = np.arctan2(p[:, 1] - yc, p[:, 2]); da = abs((a - t + np.pi) % (2*np.pi) - np.pi); g = da < .13; r = r_[g].max() if g.any() else np.nan; V.append([sg*x, yc + D[0]*r, D[1]*r]); e = np.argmin(np.where(s_, 0, 9) + np.hypot(P[:, 1] - V[-1][1], P[:, 2] - V[-1][2])) if r == r else 0; ww.append(W[e])
        V = np.array(V).reshape(n, m, 3); R = np.hypot(V[:, :, 1] - yc, V[:, :, 2])
        for q in range(m): z = R[:, q]; g = ~np.isnan(z); R[:, q] = np.interp(range(n), np.where(g)[0], z[g])
        for _ in range(8): R[1:-1] = np.maximum(R[1:-1]*.997, (R[:-2] + 2*R[1:-1] + R[2:])/4)
        R = R.max(1, keepdims=True)*.5 + R*.5 + .065; V[:, :, 1] = yc + np.sin(th)[:, None]*R; V[:, :, 2] = np.cos(th)[:, None]*R; ww = np.array(ww).reshape(n, m, -1)
        for _ in range(8): ww[1:-1] = (ww[:-2] + ww[1:-1]*2 + ww[2:])/4
        T = [(t if sg > 0 else t[::-1]) for r in range(n - 1) for c in range(m - 1) for a in [r*m + c] for t in ((a, a + 1, a + m), (a + 1, a + m + 1, a + m))]; f.dazu('latz', Teil(V.reshape(-1, 3), np.array(T), np.array([hexc(farbe if 0 < c < m - 1 else naht) for _ in range(n) for c in range(m)]), ww.reshape(n*m, -1), kante=.7))
        p = V[2, m//2]; VV, TT, CC = quader(.24, .17, .05, p + [0, .02, .03], '#c9a24a'); f.dazu('schnalle', Teil(VV, TT, CC, np.tile(ww[2, 2], (len(VV), 1)), kante=.5))
    return f
def strick(f): hut(f, [(1.16, -.24), (1.21, -.21), (1.225, -.12), (1.22, .02), (1.18, .07), (1.17, .10), (1.19, .18), (1.16, .32), (1.08, .46), (.94, .57), (.74, .67), (.50, .74), (.25, .77), (0, .78)], [GELB]*3 + ['#fff3d0'] + [GELB]*10, e=24, neig=-10, n=60); return bommel(f, '#fff3d0')
def bommel(f, farbe):
    K_ = f.kf; S = K_.skal; p = K_.p(np.pi, np.radians(84), .60); r = np.random.default_rng(3); V, T, C = dreh([(.30*S*np.sin(t)*(1 + .10*np.sin(t*9)), -.30*S*np.cos(t)) for t in np.linspace(0, np.pi, 18)], 26, p=p, farbe=farbe); V = V + (V - p)*r.uniform(-.10, .14, (len(V), 1)); f.an('Head', (V, T, C*r.uniform(.86, 1.06, (len(V), 1))), name='bommel', kante=.6); return f
def bandana(f, farbe, hell):   # schmales Haarband mit Knoten, darf von vorn nicht wie eine Muetze aussehen
    hut(f, [(1.06, -.01), (1.205, .0), (1.225, .03), (1.225, .10), (1.205, .13), (1.06, .14)], [farbe]*6, e=17, neig=-20, n=64, name='bandana', kante=.7); K_ = f.kf; S = K_.skal; p = K_.p(np.radians(14), np.radians(50), .34)
    V, T, C = dreh([(.13*S*np.sin(t), -.11*S*np.cos(t)) for t in np.linspace(0, np.pi, 10)], 14, p=p, farbe=farbe); f.an('Head', (V, T, C), name='bandana', kante=.6)
    for sg in (1, -1):   # zwei Zipfel: flache Ohren
        V, T, C = dreh([(.155*S*np.sin(t)*(1 - .35*np.cos(t)), -.20*S*np.cos(t)) for t in np.linspace(0, np.pi, 14)], 18, farbe=farbe); w = np.radians(-58*sg); R_ = np.array([[np.cos(w), -np.sin(w), 0], [np.sin(w), np.cos(w), 0], [0, 0, 1.]]); f.an('Head', ((V*[1, 1, .42]) @ R_.T + p + [sg*.22*S, .09*S, 0], T, C), name='bandana', kante=.5)
    return f
def klebeband(f, farbe='#b98d54'):   # breites Paketband quer ueber dem Mund, liegt auf der Haut
    from scipy.spatial import cKDTree
    hau = np.unique(koerper()); hau = hau[(f.W0[hau, f.names.index('mixamorig:Head')] > .3) & ~np.isin(hau, f.hinten)]; P0 = base()[0][hau]; vo = (P0[:, 2] > .15) & (P0[:, 1] > 6.1) & (P0[:, 1] < 7.1); H = hau[vo]; P0 = P0[vo]; nx, ny_ = 41, 13; V = []; W = []; C = []; r = np.random.default_rng(5); baum = cKDTree(P0[:, :2]*[.8, 1])
    for j in range(ny_):
        for i in range(nx): x = -.58 + 1.16*i/(nx - 1); y = 6.63 + .19*(1 - 2*j/(ny_ - 1)); d, q = baum.query([x*.8, y], k=40); w = np.exp(-(d/.085)**2) + 1e-9; w /= w.sum(); V.append((f.V[H[q]]*w[:, None]).sum(0) + (f.Nk[H[q]]*w[:, None]).sum(0)*.075); C.append(hexc(farbe)*(1 + .035*np.sin(i*1.1 + j*.7)))
    V = np.array(V).reshape(ny_, nx, 3)
    for _ in range(10): V[:, 1:-1] = (V[:, :-2] + 2*V[:, 1:-1] + V[:, 2:])/4; V[1:-1] = (V[:-2] + 2*V[1:-1] + V[2:])/4
    b3 = cKDTree(f.V[hau]); V = V.reshape(-1, 3)
    for _ in range(6): d, q = b3.query(V); n_ = f.Nk[hau[q]]; h = ((V - f.V[hau[q]])*n_).sum(1); V = V + n_*np.maximum(0, .045 - h)[:, None]; G_ = V.reshape(ny_, nx, 3); G_[:, 1:-1] = (G_[:, :-2] + 4*G_[:, 1:-1] + G_[:, 2:])/6; V = G_.reshape(-1, 3)
    V = V.reshape(ny_, nx, 3); T = [t for a_ in range(ny_ - 1) for c in range(nx - 1) for a in [a_*nx + c] for t in ((a, a + nx, a + 1), (a + 1, a + nx, a + nx + 1))]; f.dazu('klebeband', Teil(V.reshape(-1, 3), np.array(T), np.clip(np.array(C), 0, 1), np.tile(f.nur('Head'), (nx*ny_, 1)), kante=.9)); return f

def nele_(f, mitmuetze=False):
    f.striche_gesicht(); f.st.strich([(.36, 6.80), (.366, 6.795), (.372, 6.80)], .020, '#6b3d2a', 8, 'mitte')   # Muttermal
    f.augen(weiss='#f8f3ec', licht=.13).mund(zahn='#f8f4ea'); f.haar(dict(weich=1, welle=.14, schwung=.55, stirn=35, pony=27, seite=-10, hinten=-26 if not mitmuetze else -44, langvorn=.55, lang=.0 if not mitmuetze else .8, farbe='#5e3a20', breite=8, wild=1.5, scheitel=-14, dicke=.13, bausch=.35, reihen=4, kante=.4))
def nele():
    f = Figur(dict(id='k1_umzug.nele', name='Nele', kopf=1.06, makro=dict(gender=0, age=.47, muscle=.50, weight=.46, height=.48), farben=dict())); nele_(f); dutt(f, '#5e3a20', .46, 62); bandana(f, '#c22f2c', '#e9dcc4')
    f.kleid('toigo_wool_pants', ['#3d5f8f']).kleid('shoes01', ['#e9e4d8', '#c22f2c']); tshirt(f, '#f2e9d6'); kragenring(f, '#f2e9d6', .16, 0, .50, .66); latzhose(f, '#3d5f8f', '#d9a35a'); f.fertig(AUS + 'nele.glb')
def nelem():
    f = Figur(dict(id='k1_umzug.nelem', name='Nele', kopf=1.06, makro=dict(gender=0, age=.47, muscle=.50, weight=.46, height=.48), farben=dict())); nele_(f, True)
    f.kleid('toigo_wool_pants', ['#33415c']); f.kleid('toigo_fisherman_sweater', ['#2f6d6a']); jacke(f, '#2f6d6a'); kragenring(f, '#255a57', .42, 0, .56, .78); strick(f); f.fertig(AUS + 'nelem.glb')
def kinnbart(f, farben):   # wie vollbart, aber Ohr und Schlaefe bleiben frei, Uebergang weich
    P = base()[0]; x, y, z = abs(P[:, 0]), P[:, 1], P[:, 2]; weich = lambda a, b, v: np.clip((v - a)/(b - a), 0, 1)
    halt = f.hautfarbe.copy(); vollbart(f, farben); m = weich(.24, .52, z)*(1 - weich(6.78, 7.02, y))*.72; f.hautfarbe[:] = halt*(1 - m[:, None]) + f.hautfarbe*m[:, None]; return f
def rolf():
    f = Figur(dict(id='k1_umzug.rolf', name='Rolf', kopf=1.05, makro=dict(gender=1, age=.61, muscle=.70, weight=.66, height=.66), farben=dict()))
    f.striche_gesicht(); kinnbart(f, ['#7a5a45', '#8a6c52', '#57402f', '#a99682']); f.augen(weiss='#f4eee6', licht=.10).mund(zahn='#efe8d8'); f.haar(dict(glatze=True, stirn=50, dicke=.02, farbe='#c99a7c', weich=1, kante=.1)); f.teile.pop('haare', None)
    f.kleid('toigo_wool_pants', ['#4a5560']).kleid('toigo_ankle_boots_male', ['#4b3427']); tshirt(f, ORANGE, .02); f.fertig(AUS + 'rolf.glb')
def timo():
    f = Figur(dict(id='k1_umzug.timo', name='Timo', kopf=1.05, makro=dict(gender=1, age=.45, muscle=.52, weight=.38, height=.62), farben=dict()))
    f.striche_gesicht().augen(weiss='#faf6ee', licht=.16).mund(zahn='#faf6ec'); f.haar(dict(weich=1, welle=.22, schwung=.1, stirn=34, pony=30, seite=6, hinten=-22, dicke=.20, farbe='#1d1512', reihen=5, breite=7, wild=1.5, kante=.4, scheitel=4, bausch=.3))
    f.kleid('toigo_wool_pants', ['#4a5560']).kleid('toigo_ankle_boots_male', ['#4b3427']); tshirt(f, '#9aa3a8'); klebeband(f); f.fertig(AUS + 'timo.glb')
def falsch():
    f = Figur(dict(id='k1_umzug.falsch', name='Falsch', kopf=1.04, makro=dict(gender=1, age=.55, muscle=.45, weight=.30, height=.66), farben=dict()))
    f.striche_gesicht().augen().mund(); f.haar(dict(weich=1, stirn=36, pony=30, seite=-20, hinten=-40, dicke=.08, farbe='#4a4038', reihen=3, breite=9)); f.kleid('toigo_wool_pants', ['#2e3338']).kleid('toigo_ankle_boots_male', ['#2a211b']); f.kleid('toigo_fisherman_sweater', ['#2e3338']); jacke(f, ORANGE); kragenring(f, '#33404c', .30, 0, .50, .70); strick(f); f.fertig(AUS + 'falsch.glb')
FN = dict(nele=nele, rolf=rolf, timo=timo, falsch=falsch, nelem=nelem)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
