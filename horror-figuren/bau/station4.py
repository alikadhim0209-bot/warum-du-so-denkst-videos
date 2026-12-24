"""Figuren fuer den Langfilm "Station vier". Aufruf: python3 station4.py [name ...]  ->  web/modelle/s4-<name>.glb
Baut nur auf alle.py/figur.py auf (nichts dort geaendert). Grunddaten CC0 (MakeHuman)."""
import sys, os
from alle import *
F4 = {}
def fig(fn): F4[fn.__name__] = fn; return fn

# ------------------------------------------------------------------ Bausteine
def armmaske(f, V, bis):      # Aermel bis Anteil 'bis' des Oberarms (0..1), >1 = in den Unterarm
    ok = np.zeros(len(V), bool)
    for s in ('Left', 'Right'):
        a, e, h = f.g(s + 'Arm'), f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = e - a; t = ((V - a) @ d)/(d @ d); nah = region(f, s + 'Arm', s + 'Shoulder', ab=.5)
        if bis > 1: u = h - e; t2 = ((V - e) @ u)/(u @ u); nah = region(f, s + 'Arm', s + 'Shoulder', s + 'ForeArm', ab=.5); ok |= nah & (t2 < bis - 1)
        else: ok |= nah & (t < bis)
    return ok
def kasack(f, farbe, ab=.16, aermel=.72, lang=.55, saum=None, mu=None, falten=.035):
    """Schlupfhemd: Rumpf + kurze Aermel, Saum ueber die Huefte, V-Ausschnitt"""
    hy = f.g('Hips')[1]; ny = f.g('Neck')[1]; sf = hexc(saum or ton(farbe, .8))
    def m(V):
        aus = (V[:, 1] > ny - .05 - .95*np.clip(1 - np.abs(V[:, 0])/.52, 0, 1)) & (V[:, 2] > 0) | (V[:, 1] > ny + .12)
        return (armmaske(f, V, aermel) | region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'UpLeg', ab=.5)) & (V[:, 1] > hy - lang) & ~aus
    f.huelle(m, lambda P: ab + .17*np.clip((hy + 1.3 - P[:, 1])/1.3, 0, 1)*(np.abs(P[:, 0]) < 2.2), farbe, glatt=7, falten=falten, mu=mu, weg=False); t = f.teile['kleidung'][-1]; P = t.V
    # Koerper darunter entfernen, aber den Ausschnitt stehen lassen
    V = f.V; inn = m(V) & (V[:, 1] > hy - lang + .25) & (V[:, 1] < ny - 1.25) & region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'UpLeg', ab=.8); f.weg |= set(np.where(inn)[0].tolist())
    # Raender als feste Borte: dunklerer Streifen am offenen Netzrand
    borte(f, t, sf, .035); return f
def ton(h, d): c = hexc(h); return '#' + ''.join('%02x' % int(np.clip((x if x <= .0031308 else x)*255, 0, 255)) for x in np.clip(srgb(c)*d, 0, 1))
def srgb(c): return np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 0)**(1/2.4) - .055)
def borte(f, t, farbe, r):
    """Rohr entlang aller offenen Kanten eines Kleidungsstuecks (Saumnaht mit Dicke)"""
    from collections import defaultdict
    E = defaultdict(int); D = {}
    for a, b, c in t.T:
        for p, q in ((a, b), (b, c), (c, a)): k = (min(p, q), max(p, q)); E[k] += 1
    G = defaultdict(list); [(G[a].append(b), G[b].append(a)) for (a, b), n in E.items() if n == 1]; offen = set(G); V = []; T = []; W = []
    while offen:
        s = offen.pop(); L = [s]; 
        while True:
            n = [x for x in G[L[-1]] if x in offen]
            if not n: break
            offen.discard(n[0]); L.append(n[0])
        if len(L) < 8: continue
        P = t.V[L]; w = t.W[L]
        for _ in range(4): P = .5*P + .25*(np.roll(P, 1, 0) + np.roll(P, -1, 0))
        t.V[L] = P; n = len(L); tg = np.roll(P, -1, 0) - np.roll(P, 1, 0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); u = t.N[L]; u = u - tg*(u*tg).sum(1, keepdims=True); u /= np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-9); q = np.cross(tg, u); o = len(V); K = 6
        for i in range(n):
            for k in range(K): a = 2*np.pi*k/K; V.append(P[i] + r*(u[i]*np.cos(a) + q[i]*np.sin(a)*1.6)); W.append(w[i])
        for i in range(n):
            for k in range(K): a, b, c, d = o+i*K+k, o+i*K+(k+1) % K, o+((i+1) % n)*K+k, o+((i+1) % n)*K+(k+1) % K; T += [(a, b, c), (b, d, c)]
    if V: f.dazu('kleidung', Teil(np.array(V), np.array(T), np.tile(farbe, (len(V), 1)), np.array(W), kante=.6))
def hose(f, farbe, ab=.16, bis=.75, mu=None, falten=.05, umschlag=None, oben=.1):
    """weite Schlupfhose bis kurz ueber den Knoechel. bis = dm ueber der Sohle"""
    b = f.V[:, 1].min(); hy = f.g('Hips')[1]
    def d(P): return ab*(1 + .5*np.clip((hy - P[:, 1])/(hy - b), 0, 1))
    f.huelle(lambda V: region(f, 'Leg', 'UpLeg', 'Hips', 'Foot', ab=.6) & (V[:, 1] > b + bis) & (V[:, 1] < hy + oben), d, farbe, glatt=6, falten=falten, mu=mu); t = f.teile['kleidung'][-1]; borte(f, t, hexc(umschlag or ton(farbe, .8)), .03)
    if umschlag:
        for s in ('Left', 'Right'):
            c0 = f.g(s + 'Leg'); q = t.V[(t.V[:, 1] < b + bis + .75) & (np.sign(t.V[:, 0]) == np.sign(c0[0]))]; c = np.array([(q[:, 0].max() + q[:, 0].min())/2, 0, (q[:, 2].max() + q[:, 2].min())/2]); rx, rz = np.ptp(q[:, 0])/2 + .05, np.ptp(q[:, 2])/2 + .05; V = []; T = []; n = 28; pr = [(-.02, .02), (.07, 0), (.10, .10), (.10, .52), (.05, .60), (-.03, .58)]
            for r, y in pr:
                for k in range(n): a = 2*np.pi*k/n; V.append([c[0] + np.sin(a)*(rx + r), b + bis - .08 + y + .03*np.sin(a*2 + (1 if s == 'Left' else 2)), c[2] + np.cos(a)*(rz + r)])
            for i in range(len(pr)-1):
                for k in range(n): a, e = i*n+k, i*n+(k+1) % n; T += [(a, e, a+n), (e, e+n, a+n)]
            f.an(s + 'Leg', (np.array(V), np.array(T), np.tile(hexc(umschlag), (len(V), 1))), name='umschlag', kante=1.)
    return f
def flechtzopf(f, farbe, band='#e9e4da', l=9):
    """dicker Zopf vom Hinterkopf ueber den Nacken: drei ineinandergreifende Straenge"""
    K = f.kf; S = K.skal; o = K.p(np.pi, np.radians(-16), .16); V = []; T = []; W = []; C = []; col = hexc(farbe); wk = f.nur('Head'); wr = f.nur('Spine2'); y1 = f.g('Spine2')[1] - .2; n = 90
    for s in range(3):
        P = []
        for i in range(n):
            u = i/(n-1); a = u*2*np.pi*3.2 + s*2*np.pi/3; w = .20*S*(1 - .45*u); P.append([o[0] + np.sin(a)*w, o[1] + (y1 - o[1])*u, o[2] - .08 - .62*np.sin(min(1, u*1.7)*np.pi/2)*.75 + np.sin(2*a)*w*.42])
        P = np.array(P); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); o0 = len(V)
        for i in range(n):
            u = i/(n-1); q = np.cross(tg[i], [0, 0, 1.]); q /= np.linalg.norm(q); z = np.cross(q, tg[i]); r = .155*S*(1 - .42*u)*(1 if i else .6)
            for k in range(8): a = 2*np.pi*k/8; V.append(P[i] + r*(q*np.cos(a) + z*np.sin(a))); g = np.clip((u - .25)/.6, 0, 1); W.append(wk*(1-g) + wr*g); C.append(col*(.82 + .22*np.cos(a*2 + s)))
        for i in range(n-1):
            for k in range(8): a, b = o0+i*8+k, o0+i*8+(k+1) % 8; T += [(a, b, a+8), (b, b+8, a+8)]
    f.dazu('zopf', Teil(np.array(V), np.array(T), np.array(C), np.array(W), kante=.7)); e = np.array([o[0], y1, o[2] - .08 - .465])
    f.an('Spine2', dreh([(0, .10), (.14*S, .08), (.16*S, 0), (.14*S, -.08), (0, -.10)], 14, p=e, farbe=band), name='zopfband')
    f.an('Spine2', dreh([(.10*S, .0), (.17*S, -.18), (.13*S, -.42), (0, -.62)], 14, p=e + [0, -.05, 0], farbe=farbe), name='zopfende', kante=.7); return f
def uhr(f, seite='Left', band='#2a2a30', ziff='#f3f1ea'):
    h, e = f.g(seite + 'Hand'), f.g(seite + 'ForeArm'); d = (h - e)/np.linalg.norm(h - e); c = h - d*.32; P = f.V[region(f, seite + 'ForeArm', seite + 'Hand', ab=.5)]; q = P[np.abs((P - c) @ d) < .12]; q = q - c - ((q - c) @ d)[:, None]*d; c = c + (q.max(0) + q.min(0))/2; oben = np.array([0, 1., 0]) - d*d[1]; oben /= np.linalg.norm(oben); vorn = np.cross(d, oben); a_, b_ = np.abs(q @ oben).max()*1.0 + .035, np.abs(q @ vorn).max()*1.0 + .035; V = []; T = []; n = 32
    for y, r in ((-.09, 0), (-.09, .045), (.09, .045), (.09, 0)):
        for k in range(n): a = 2*np.pi*k/n; V.append(c + d*y + oben*np.cos(a)*(a_ + r) + vorn*np.sin(a)*(b_ + r))
    for i in range(3):
        for k in range(n): a, b = i*n+k, i*n+(k+1) % n; T += [(a, b, a+n), (b, b+n, a+n)]
    f.an(seite + 'ForeArm', (np.array(V), np.array(T), np.tile(hexc(band), (len(V), 1))), name='uhr', kante=.7); R = np.array([vorn, oben, np.cross(vorn, oben)]).T; p = c + oben*(a_ + .02)
    f.an(seite + 'ForeArm', dreh([(0, 0), (.165, 0), (.175, .02), (.175, .07), (.15, .095), (.14, .085)], 24, p=p, farbe='#b9bcc2', rot=R), name='uhrglas', kante=.7); f.an(seite + 'ForeArm', dreh([(.145, .083), (0, .083)], 24, p=p, farbe=ziff, rot=R), name='uhrblatt', kante=0)
    f.an(seite + 'ForeArm', quader(.018, .006, .10, p + oben*.092 + R @ np.array([0, 0, .04]), '#16161a', R), name='zeiger', kante=0); f.an(seite + 'ForeArm', quader(.075, .006, .018, p + oben*.092 + R @ np.array([.035, 0, 0]), '#16161a', R), name='zeiger', kante=0); return f
def tasche(f, x, y, b, h, farbe, naht):
    """aufgesetzte Tasche, folgt der Kleidung. y = dm unter dem Hals"""
    P = np.vstack([t.V for t in f.teile['kleidung']]); y0 = f.g('Neck')[1] - y; n, m = 9, 8; V = []; T = []; C = []
    def z(px, py): d = np.hypot(P[:, 0]-px, P[:, 1]-py); q = P[(d < .30) & (P[:, 2] > 0), 2]; return np.quantile(q, .8) if len(q) else np.nan
    Z = np.array([[z(x + b*(i/(n-1) - .5), y0 - h*j/(m-1)) for j in range(m)] for i in range(n)])
    a, b_ = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m), indexing='ij'); g = ~np.isnan(Z); A = np.stack([a*0+1, a, b_, a*a, b_*b_, a*b_], -1); Z = A @ np.linalg.lstsq(A[g], Z[g], rcond=None)[0] + .03
    for _ in range(0): Z[1:-1, 1:-1] = .5*Z[1:-1, 1:-1] + .125*(Z[2:, 1:-1] + Z[:-2, 1:-1] + Z[1:-1, 2:] + Z[1:-1, :-2])
    for i in range(n):
        for j in range(m): rand = i in (0, n-1) or j == m-1; V.append((x + b*(i/(n-1) - .5), y0 - h*j/(m-1), Z[i, j] + (.015 if rand else .055))); C.append(hexc(naht if j == 0 or rand else farbe))
    for i in range(n-1):
        for j in range(m-1): a = i*m+j; T += [(a, a+1, a+m), (a+1, a+m+1, a+m)]
    f.an('Spine2' if y < 1.9 else 'Spine', (np.array(V), np.array(T), np.array(C)), name='tasche%d' % round(x*10 + y*100)); return f

# ------------------------------------------------------------------ Figuren
@fig
def lena():       # 26, schmal, rotbrauner Zopf, Sommersprossen, mintgruen, neue weisse Schuhe, Armbanduhr
    f = Figur(dict(name='Lena', makro=dict(gender=0, age=.42, muscle=.4, weight=.34, height=.48), form={**GROSS, 'head/head-oval': .6, 'nose/nose-point-up': .4, 'nose/nose-scale-vert-decr': .4, 'chin/chin-width-decr': .4, 'mouth/mouth-lowerlip-volume-incr': .5, 'mouth/mouth-upperlip-volume-incr': .3}, strecken=dict(Neck=1.18), farben=dict(haut='#ecccb6', lippe='#bd5f60', wange='#e09a86', ringstark=.28, ring='#a87a78')))
    sommersprossen(f); f.striche_gesicht(ringe=1, wimpern=4, form='angst', brauen=.055, braue='#5e2c1a').augen(rp=.13, ri=.41, iris='#4d7a86').mund(zahn='#f6f1e6')
    f.haar(dict(pony=22, seite=2, hinten=-34, langvorn=.35, lang=0, farbe='#8a3f22', breite=16, wild=.5, dicke=.11, scheitel=16)); flechtzopf(f, '#8a3f22')
    hose(f, '#7cc4a6', .13, .98); kasack(f, '#86cfb0', .15, .74, .62, saum='#5fa98b'); tasche(f, .62, 1.35, .62, .66, '#80c8aa', '#5fa98b'); tasche(f, .78, 3.7, .85, .75, '#80c8aa', '#5fa98b'); tasche(f, -.78, 3.7, .85, .75, '#80c8aa', '#5fa98b')
    f.kleid('shoes05', ['#f4f3ee', '#d9dde0']); return uhr(f)

@fig
def vera():       # um 50, gross, hager, dunkles glattes Haar mit grauer Straehne, dunkelblaue Maenner-Dienstkleidung, zu gross
    f = Figur(dict(name='Vera', makro=dict(gender=.08, age=.62, muscle=.35, weight=.20, height=.62), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.6, 'head/head-oval': .9, 'head/head-scale-vert-incr': .3, 'lr:cheek/cheek-bones-incr': 1.0, 'lr:cheek/cheek-volume-decr': .7, 'nose/nose-scale-vert-incr': .3, 'mouth/mouth-scale-horiz-incr': .9, 'chin/chin-width-decr': .4}, strecken=dict(Neck=1.25), farben=dict(haut='#e2cdbf', lippe='#a5555a', wange='#cf958a', ringstark=.55, ring='#7d6470'), mimikstaerke=dict(grinsen=1.2)))
    f.striche_gesicht(falten=2, stirn=1, ringe=1, wimpern=3, form='duenn', brauen=.04, braue='#2a2126').augen(rp=.12, ri=.38, iris='#6a5138').mund(zahn='#f2ebda')
    f.haar(dict(pony=40, seite=-24, hinten=-44, langvorn=1.0, lang=.9, farbe='#251d22', breite=18, wild=.12, dicke=.08, scheitel=-14, stirn=44)); K = f.kf   # graue Straehne: schmales Band auf der Haube
    for t in f.teile['haare']:
        q = t.V - K.c; a = np.degrees(np.arctan2(q[:, 0], q[:, 2])); e = np.degrees(np.arcsin(q[:, 1]/np.linalg.norm(q, axis=1))); m = (np.abs(a + 33) < 7) & (e > 20) & (e < 84); C = np.array(np.broadcast_to(t.C, t.V.shape)).copy(); C[m] = hexc('#c9c3c6'); t.C = C
    hose(f, '#26406f', .24, .95, falten=.07, umschlag='#5a78ab', oben=-.25); kasack(f, '#2a4678', .27, .92, .95, saum='#1a2d52', falten=.06); tasche(f, .80, 1.55, .72, .74, '#2f4d83', '#1a2d52'); tasche(f, .95, 4.1, 1.0, .85, '#2f4d83', '#1a2d52'); tasche(f, -.95, 4.1, 1.0, .85, '#2f4d83', '#1a2d52')
    # Hausschuhe: Filz mit hellem Rand, Ferse offen
    b = f.V[:, 1].min(); fz = {s: f.V[region(f, s + 'Foot', s + 'ToeBase', ab=.6)] for s in ('Left', 'Right')}; m = max(q[:, 2].min() for q in fz.values())
    for s in ('Left', 'Right'):
        q = fz[s]; c = q.mean(0); R = []; n = 30; L = [];  zmin, zmax = q[:, 2].min() - .10, q[:, 2].max() + .13
        for z in np.linspace(zmin, zmax, n): r = q[np.abs(q[:, 2] - np.clip(z, zmin + .14, zmax - .16)) < .16]; u = min(1, 2.6*np.sqrt(max(0, min(z - zmin, zmax - z)))); mx = (r[:, 0].max() + r[:, 0].min())/2; L.append((mx - (np.ptp(r[:, 0])/2 + .09)*u, mx + (np.ptp(r[:, 0])/2 + .09)*u, z))
        V = []; T = []
        for y in (-.16, .03):
            for l, r, z in L: V += [(l, b + y, z), (r, b + y, z)]
        for i in range(n-1):
            a = 2*i; o = 2*n; T += [(o+a, o+a+2, o+a+1), (o+a+1, o+a+2, o+a+3), (a, a+1, a+2), (a+1, a+3, a+2), (a, a+2, o+a), (a+2, o+a+2, o+a), (a+1, o+a+1, a+3), (a+3, o+a+1, o+a+3)]
        f.an(s + 'Foot', (np.array(V), np.array(T), np.tile(hexc('#d8cdb8'), (len(V), 1))), name='sohle')
        V = []; T = []; C = []; z1 = zmax - .02; z0 = zmin + (zmax - zmin)*.42; nz, na = 16, 15     # Filzkappe ueber Spann und Zehen
        for i in range(nz):
            u = i/(nz-1); z = z0 + (z1 - z0)*u; r = q[np.abs(q[:, 2] - min(z, zmax - .30)) < .22]; mx = (r[:, 0].max() + r[:, 0].min())/2; hw = (np.ptp(r[:, 0])/2 + .10)*np.sqrt(max(1e-4, 1 - max(0, (u - .55)/.45)**2.4)); ho = (r[:, 1].max() - b + .13)*np.sqrt(max(1e-4, 1 - max(0, (u - .5)/.5)**2.6))
            for k in range(na): a = np.pi*k/(na-1); V.append((mx + hw*np.cos(a)*(1 if abs(np.cos(a)) < .9 else 1), b + .02 + ho*np.sin(a)**.75, z)); C.append(hexc('#ece2cf') if i < 2 else hexc('#8d4a4a') if (i % 4 and k % 4) else hexc('#b98a62'))
        for i in range(nz-1):
            for k in range(na-1): a = i*na+k; T += [(a, a+1, a+na), (a+1, a+na+1, a+na)]
        f.an(s + 'Foot', (np.array(V), np.array(T), np.array(C)), name='kappe')
    return f

@fig
def tobias():     # 38, kraeftig, kurzes blondes Haar, Dreitagebart, Augenringe, helles Patientenhemd, Schlafanzughose, barfuss
    f = Figur(dict(name='Tobias', makro=dict(gender=1, age=.56, muscle=.62, weight=.60, height=.56), form={**GROSS, 'head/head-square': .7, 'chin/chin-width-incr': .6, 'nose/nose-volume-incr': .4, 'nose/nose-width2-incr': .4, 'lr:eyes/eye-bag-incr': 1.1, 'neck/neck-scale-horiz-incr': .3} if os.path.exists(D + '/targets/neck/neck-scale-horiz-incr.target.gz') else {**GROSS, 'head/head-square': .7, 'chin/chin-width-incr': .6, 'nose/nose-volume-incr': .4, 'nose/nose-width2-incr': .4, 'lr:eyes/eye-bag-incr': 1.1}, farben=dict(haut='#dcb396', lippe='#a5675a', wange='#c98672', ringstark=1.15, ring='#6b4a58')))
    f.striche_gesicht(falten=1, ringe=3, stirn=1, form='angst', brauen=.075, braue='#8a6532').augen(rp=.12, ri=.37, iris='#5b86a8', adern=True).mund(zahn='#ebe3cf'); stoppeln(f)
    f.haar(dict(pony=36, seite=8, hinten=-26, farbe='#c59a4e', wild=1.3, dicke=.09, reihen=3, breite=14, scheitel=8, stirn=44))
    hose(f, '#8d8fa6', .15, .55, mu=['streifen', '#5d5f7c', 3.4]); kasack(f, '#efe9da', .20, .86, .95, saum='#c4b89a', falten=.06, mu=['punkte', '#a9b4c9', 4.2]); return f
def stoppeln(f):
    rng = np.random.default_rng(6)
    for i in range(360):
        x = rng.uniform(-.56, .56); y = rng.uniform(6.12, 6.84); ax = abs(x)
        if ax < .30 and 6.42 < y < 6.74: continue
        if ax < .30 and y > 6.82: continue
        if ax > .30 and (y < 6.12 + (ax - .30)*1.4 or (y > 6.60 and ax < .42)): continue
        f.st.strich([(x, y), (x*1.01, y - .028)], .010, ['#8a6a44', '#a5814f', '#7a5c3c'][i % 3], 3, 'ende')

@fig
def wolff():      # um 60, rund, grauer Schnauzbart, schwarze Wachdienst-Jacke, Muetze, Schluesselbund
    f = Figur(dict(name='Herr Wolff', makro=dict(gender=1, age=.72, muscle=.42, weight=.90, height=.44), form={**GROSS, 'head/head-round': 1.0, 'head/head-fat-incr': .8, 'neck/neck-double-incr': .8, 'nose/nose-volume-incr': 1.0, 'lr:cheek/cheek-volume-incr': .8, 'lr:ears/ear-scale-incr': .4}, farben=dict(haut='#d9a98c', lippe='#a8685a', wange='#c87a66', ringstark=.45, ring='#8a5e58')))
    f.striche_gesicht(falten=2, ringe=1, brauen=.09, braue='#8b867e', stirn=1).augen(rp=.12, ri=.35, iris='#5d6f58').mund(zahn='#e8e0ca'); halbglatze(f, '#8f8a82'); schnauzer(f, '#9c968c')
    f.kleid('toigo_wool_pants', ['#23252d'], lift=.03).kleid('shoes03', ['#121014'])
    f.huelle(lambda V: (armmaske(f, V, 1.88) | region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', ab=.5)) & (V[:, 1] > f.g('Hips')[1] - .45) & (V[:, 1] < f.g('Neck')[1] + .05), .20, '#1c1f27', glatt=6, falten=.05); borte(f, f.teile['kleidung'][-1], hexc('#0f1116'), .05); kragenring(f, '#262a35', .40, 12, .66, .98); f.huelle(lambda V: region(f, 'Spine2', 'Neck', 'Shoulder', ab=.5) & (V[:, 1] > f.g('Neck')[1] - 1.1) & (V[:, 1] < f.g('Neck')[1] + .42), .07, '#dfe5ea', glatt=2, weg=False)
    P = np.vstack([t.V for t in f.teile['kleidung']]); y0, y1 = f.g('Hips')[1] - .4, f.g('Neck')[1] - .35     # Reissverschluss
    for i in range(34): y = y0 + (y1 - y0)*i/33; q = P[(np.abs(P[:, 0]) < .25) & (np.abs(P[:, 1] - y) < .3)]; f.an('Spine1' if i > 14 else 'Spine', quader(.07, .045, .04, (0, y, q[:, 2].max() + .015), '#a9adb5' if i % 2 else '#6e727b'), name='zip', kante=.3)
    tasche(f, .72, 1.45, .80, .75, '#232733', '#0f1116'); tasche(f, -.72, 1.45, .80, .75, '#232733', '#0f1116')
    hut(f, [(1.03, -.14), (1.05, .14), (1.20, .40), (1.16, .54), (0, .60)], ['#12141a', '#1f232d', '#181b23', '#1f232d'], e=30); schirm(f, '#0b0c10'); K = f.kf; f.an('Head', dreh([(0, .05), (.13, .04), (.15, 0)], 10, p=K.p(0, np.radians(38), .30), farbe='#c9ccd3', rot=rotx(80)), name='abzeichen'); return f

@fig
def ines():       # nur auf dem Foto: rundlich, grauhaarig, Brille
    f = Figur(dict(name='Ines', makro=dict(gender=0, age=.72, muscle=.4, weight=.84, height=.4), form={**GROSS, 'head/head-round': 1.0, 'head/head-fat-incr': .7, 'lr:cheek/cheek-volume-incr': .8, 'nose/nose-point-up': .6, 'mouth/mouth-scale-horiz-incr': .8}, farben=dict(haut='#e8c2ab', lippe='#b5606a', wange='#dd8f82', ringstark=.25)))
    f.striche_gesicht(falten=2, ringe=1, wimpern=2, brauen=.05, braue='#8a8480').augen(rp=.12, ri=.36, iris='#5a7a96').mund(zahn='#f2ebda')
    f.haar(dict(pony=30, seite=-14, hinten=-34, langvorn=.2, lang=.15, farbe='#b4afae', wild=2.0, dicke=.24, breite=18, bausch=1.1)); brille(f, '#5a3a2a'); hose(f, '#f1efe8'); kasack(f, '#f1efe8', .16, .8, .6, saum='#9db3cc'); return f.kleid('toigo_mj_cloth_shoes', ['#d9d7d0'])

def bau4(n): f = F4[n](); p = AUS + 's4-' + n + '.glb'; f.fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    L = sys.argv[1:] or list(F4)
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(bau4, n)) for n in L]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1200:])
