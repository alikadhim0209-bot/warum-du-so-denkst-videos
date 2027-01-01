"""Figuren fuer "Das Hoergeraet ist aus. Wer fluestert da?" (Horror Stories, Kennwort hoergeraet).
AYDIN 72 (Herr Aydin), graues Haar, Schnurrbart, graue Weste ueber weissem Hemd. SIE 33 (die Akustikerin), kurze blaue Haare, heller Kittel. LIPPEN: nur ein blasser Mund im Dunkeln. OHR: Ohrmodell fuer die Wand (rechtes und linkes Ohr, rund 1 dm hoch, Ohr schaut nach +z).
Aufruf: MH_DATA=<ordner> python3 bau/k1_hoergeraet.py [aydin sie lippen ohr]  ->  web/modelle/k1-hoergeraet-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import mantel
from k1_friseur import hemdkragen
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-hoergeraet-')
GRAU, BLAU, WESTE = '#8d9097', '#2f6fd0', '#6d757d'
K['k1.hoergeraet.aydin'] = k(dict(kopf=[('eckig', .35), ('breit', .15)], kiefer=[('kantig', .25), ('breit', .2)], augen=[('mittel', .6), ('schlupf', .22)], nase=[('haken', .28), ('gerade', .15)], mund=[('voll', .35), ('breit', .25)], ohr=('lang', .45), stirn=('hoch', .2), wange=('hoch', .5), koerper=[('v', .2)]),
    dict(schoen=1, lidform='normal', form='gerade', ohne_ecken=1, brauen=.074, braue='#4a4644', nase='fluegel', falten=0, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#c9946a', lippe='#9c5d50', wange='#c27a58', wangestark=.16, rosig=.5, ring='#7c5448', ringstark=.34, nagel='#cf9c7c'), augen=dict(rp=.16, ri=.47, iris='#3a2416'))
K['k1.hoergeraet.sie'] = k(dict(kopf=[('raute', .35), ('rund', .2)], kiefer=[('spitz', .35), ('kurz', .2)], augen=[('riesig', .34), ('mandel', .25), ('weit', .08)], nase=[('stups', .22), ('schmal', .3)], mund=[('herz', .45), ('voll', .3)], ohr=('abstehend', .22), wange=('hoch', .6), koerper=[('schmal', .25)]),
    dict(jung=1, schoen=1, lidform='mandel', form='gerade', brauen=.050, braue='#1f2d52', nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#eac0a6', lippe='#b5535c', wange='#de8d80', wangestark=.20, rosig=.55, nagel='#3c4f8c'), augen=dict(rp=.17, ri=.47, iris='#6a8f5a'))
def schnurrbart(f, farben):   # voller, gepflegter Schnurrbart, folgt der Oberlippe und laeuft in zwei kurze Spitzen aus
    rng = np.random.default_rng(3)
    for sx in (1, -1):
        for kk in range(46):
            u = kk/45; x = .008 + .285*u; y = 6.800 - .050*u**1.6; l = .108*(1 - .30*u); d = .012 + .075*u
            f.st.strich([(sx*x, y + .020), (sx*(x + d*.45), y - l*.5), (sx*(x + d), y - l - .012*rng.random())], .034, farben[kk % len(farben)], 8, 'ende', heben=.026 + .012*(kk % 3))
    return f
def bemale(f, t, fn, stufen=5):   # Netz an Farbgrenzen lueckenlos fein teilen, dann bemalen: saubere Kanten ohne zweite Schicht
    _, i0, inv = np.unique(np.round(t.V, 5), axis=0, return_index=True, return_inverse=True); V, N, W, T = t.V[i0], t.N[i0], t.W[i0], inv.reshape(-1)[t.T]; T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
    for _ in range(stufen):
        c = np.round(fn(V, None, 0)*255).astype(int); c = c[:, 0]*65536 + c[:, 1]*256 + c[:, 2]; E = {}; vn, nn, wn = [], [], []; o = len(V); R = []
        def mitte(i, j):
            if c[i] == c[j]: return -1
            e = (min(i, j), max(i, j))
            if e not in E: E[e] = o + len(vn); vn.append((V[i] + V[j])/2); nn.append((N[i] + N[j])/2); wn.append((W[i] + W[j])/2)
            return E[e]
        bunt = (c[T[:, 0]] != c[T[:, 1]]) | (c[T[:, 1]] != c[T[:, 2]])
        for A in T[bunt]:
            m = [mitte(A[i], A[(i + 1) % 3]) for i in range(3)]
            if min(m) >= 0: R += [(A[0], m[0], m[2]), (m[0], A[1], m[1]), (m[2], m[1], A[2]), (m[0], m[1], m[2])]; continue
            k_ = m.index(-1); a_, b_, d_ = A[k_], A[(k_ + 1) % 3], A[(k_ + 2) % 3]; x, y = m[(k_ + 1) % 3], m[(k_ + 2) % 3]; R += [(x, d_, y), (a_, b_, x), (a_, x, y)]
        T = np.vstack([T[~bunt], np.array(R, int)]); V, N, W = np.vstack([V, vn]), np.vstack([N, nn]), np.vstack([W, wn])
    t.V, t.N, t.W, t.T = V, N/np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9), W, T; t.C = fn(V, None, 0); return f
def westenmuster(hoch, tief, farbe, hemd):   # Weste mit V-Ausschnitt aufs Hemd gemalt
    w, h = hexc(farbe), hexc(hemd)
    def m(P, C, i):
        x, y = np.abs(P[:, 0]), P[:, 1]; C = np.tile(h, (len(P), 1)); v = np.clip((hoch - y)/(hoch - tief), 0, 1); auss = .62*(1 - v); armloch = np.interp(y, [hoch - 2.6, hoch - 1.6, hoch - .4, hoch + .4], [1.95, 1.50, 1.28, 1.22]); hinten = P[:, 2] < 0
        an = (x < armloch) & ((x > auss) | hinten); C[an] = w; return C
    return m
def fliege(f, farbe):   # dunkelrote Fliege vor dem Hemdkragen
    c = f.g('Neck') + np.array([0, -.10, .0])*f.kopf; P = np.vstack([t.V for t in f.teile['stoff'] + f.teile['kragen']]); z = P[(abs(P[:, 0]) < .25) & (abs(P[:, 1] - c[1]) < .2), 2].max() + .05; W = f.nur('Spine2')*.6 + f.nur('Neck')*.4
    for sx in (1, -1):
        V, T, C = [], [], []; n, m = 14, 16
        for i in range(n + 1):
            u = i/n; x = .05 + .50*u; h = .075 + .135*np.sin(u*np.pi*.5)**1.5 - .03*max(0, u - .85)/.15; d = .045 + .035*np.sin(u*np.pi)
            for j in range(m): a = 2*np.pi*j/m; V.append((sx*x, c[1] + np.sin(a)*h, z - .10*u*u + np.cos(a)*d + .018*np.sin(a*3)*(1 - u))); C.append(hexc(farbe)*(.80 + .25*np.sin(a*1.5 + 1)**2*u))
        for i in range(n):
            for j in range(m): a, b = i*m + j, i*m + (j + 1) % m; T += [(a, b, a + m), (b, b + m, a + m)] if sx < 0 else [(a, a + m, b), (b, a + m, b + m)]
        o = len(V); V += [(sx*.56, c[1], z - .10), (sx*.04, c[1], z)]; C += [hexc(farbe)*.8]*2; T += [(n*m + j, n*m + (j + 1) % m, o) for j in range(m)]; f.dazu('stoff', Teil(np.array(V), np.array(T), np.clip(np.array(C), 0, 1), np.tile(W, (len(V), 1)), kante=.9))
    d = dreh([(0, .085), (.06, .08), (.085, .05), (.085, -.05), (.06, -.08), (0, -.085)], 18, p=(0, c[1], z + .03), farbe=farbe); f.dazu('stoff', Teil(d[0], d[1], d[2], np.tile(W, (len(d[0]), 1)), kante=.9)); return f
def knoepfe_weste(f, farbe):
    t = f.teile['kleidung'][-1]; P = np.vstack([q.V for q in f.teile['kleidung']]); W = np.vstack([q.W for q in f.teile['kleidung']])
    y1, y0 = f.g('Neck')[1] - 2.15, f.g('Hips')[1] + .25
    for y in np.linspace(y1, y0, 5):
        q = np.where((abs(P[:, 0]) < .2) & (abs(P[:, 1] - y) < .2))[0]; i = q[np.argmax(P[q, 2])]; d = dreh([(0, .03), (.05, .03), (.066, .012), (.066, -.03)], 16, p=(0, y, P[i, 2] + .01), farbe=farbe, rot=rotx(90)); f.dazu('stoff', Teil(d[0], d[1], d[2], np.tile(W[i], (len(d[0]), 1)), kante=.6))
    return f
def aydin():
    f = Figur(dict(id='k1.hoergeraet.aydin', name='Herr Aydin', kopf=1.04, makro=dict(gender=1, age=.78, muscle=.48, weight=.46, height=.54), farben=dict(ringstark=0)))
    f.striche_gesicht()
    for x in (1, -1):   # Lachfalten
        f.st.strich([(.24*x, 6.94), (.315*x, 6.83), (.355*x, 6.70)], .012, '#a06a48', 18, 'mitte', True)
        for a, b in ((7.31, 7.36), (7.25, 7.25), (7.19, 7.15)): f.st.strich([(.565*x, a), (.63*x, b)], .009, '#a06a48', 12, 'mitte', True)
    f.augen(weiss='#f2ece4', licht=.11).mund(zahn='#f0e9da')
    f.haar(dict(weich=1, welle=.05, schwung=.55, stirn=40, pony=42, seite=4, hinten=-26, dicke=.15, bausch=.3, farbe=GRAU, reihen=4, breite=8, wild=.5, kante=.4, scheitel=-26)); schnurrbart(f, ['#8f8d8a', '#b3b1ad', '#77746f'])
    f.kleid('toigo_wool_pants', ['#2e3138']).kleid('shoes03', ['#4a2e20']); ny = f.g('Neck')[1]; f.kleid('toigo_fisherman_sweater', ['#eceae4'], lift=-.02, falten=.035); bemale(f, f.teile['kleidung'][-1], westenmuster(ny - .10, ny - 2.0, WESTE, '#eceae4')); q = (f.V[:, 1] < ny + .12) & (f.V[:, 1] > ny - 2) & (abs(f.V[:, 0]) < 2) & (f.W0[:, f.names.index('mixamorig:Head')] < .25); f.hautfarbe[q] = hexc('#eceae4'); kragenring(f, '#f3f1ea', .30, 0, .50, .60); hemdkragen(f, '#f7f5ee', .94); f.teile['stoff'][-1].mu = None; knoepfe_weste(f, '#3c4249'); fliege(f, '#7c2430'); f.fertig(AUS + 'aydin.glb')
def sie():
    f = Figur(dict(id='k1.hoergeraet.sie', name='Akustikerin', kopf=1.05, makro=dict(gender=0, age=.50, muscle=.44, weight=.40, height=.52), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f7f3ee', licht=.115).mund(zahn='#f7f3ea')
    f.haar(dict(weich=1, welle=.04, schwung=.75, stirn=34, pony=17, seite=-14, hinten=-34, langvorn=.05, dicke=.17, bausch=.45, farbe=BLAU, reihen=4, breite=8, wild=.8, kante=.4, scheitel=30))
    f.kleid('toigo_wool_pants', ['#2b2f45']).kleid('shoes01', ['#e9e4da', '#c9c2b4']); f.kleid('toigo_fisherman_sweater', ['#e8b23a'], falten=.04); mantel(f, '#dfe8ea', .17, 6.4, .06); ny = f.g('Neck')[1]; f.teile['kragen'].pop(); t = f.teile['kleidung'][-2]
    def kittel(P, C, i):   # offener Kragen: gelber Pullover im Ausschnitt, Revers etwas heller, feine Linie daneben
        x, y = np.abs(P[:, 0]), P[:, 1]; v = np.clip((ny + .1 - y)/2.35, 0, 1); a = .60*(1 - v); vorn = (P[:, 2] > 0) & (y > ny - 2.25); C = np.tile(hexc('#dfe8ea'), (len(P), 1)); C[vorn & (x < a + .42*np.sin(np.pi*np.clip(v*.9 + .1, 0, 1)))] = hexc('#a9b7be'); C[vorn & (x < a + .42*np.sin(np.pi*np.clip(v*.9 + .1, 0, 1)) - .035)] = hexc('#f3f8f8'); C[vorn & (x < a)] = hexc('#e8b23a'); return C
    bemale(f, t, kittel); l = f.teile['leiste'][-1]; l.T = l.T[l.V[l.T][:, :, 1].max(1) < ny - 2.1]; kragenring(f, '#e8b23a', .20, 0, .46, .58); hemdkragen(f, '#eef4f5', 1.10); f.teile['stoff'][-1].mu = None; f.fertig(AUS + 'sie.glb')
def lippen():   # nur ein blasser Mund, der nach aussen ins Dunkel auslaeuft: kein Kopf, keine Gestalt
    K['k1.hoergeraet.lippen'] = k(dict(kopf=[('oval', .5)], mund=[('voll', .45), ('breit', .2)], nase=[('gerade', .3)]), dict(jung=1, schoen=1, brauen=.02, braue='#050507', ecken=0, kinn=0), dict(haut='#a9a3a6', lippe='#8d6f78', wange='#a9a3a6', wangestark=0, rosig=0, nagel=None), augen=dict(rp=.1, ri=.4, iris='#050507'))
    f = Figur(dict(id='k1.hoergeraet.lippen', name='Lippen', kopf=1.04, makro=dict(gender=.5, age=.5, muscle=.4, weight=.4, height=.5), farben=dict(ringstark=0)))
    m = f.V[[493, 523, 474, 520]].mean(0); d = np.hypot((f.V[:, 0] - m[0])/.52, (f.V[:, 1] - m[1])/.34); q = np.clip((d - .55)/.45, 0, 1); q = (q*q*(3 - 2*q))[:, None]; f.hautfarbe = f.hautfarbe*(1 - q) + hexc('#050609')*q
    f.mund(zahn='#a29d94', fleisch='#3a2428', zunge='#4a2c32'); f.fertig(AUS + 'lippen.glb', sichtbar=lambda V: (np.hypot((V[:, 0] - m[0])/.56, (V[:, 1] - m[1])/.37) < 1) & (V[:, 2] > m[2] - .9))
def ohr():   # Ohr aus dem Grundkoerper schneiden, fein teilen, glaetten, aufrichten
    f = Figur(dict(id='k1.hoergeraet.ohr', name='Ohr', kopf=1., makro=dict(gender=.6, age=.5, muscle=.5, weight=.5, height=.5), farben=dict(ringstark=0))); V = f.V.copy(); V0 = base()[0]; T = koerper(); hd = f.W0[:, f.names.index('mixamorig:Head')] > .5
    m = (V0[:, 0] > .70) & (V0[:, 1] > 6.70) & (V0[:, 1] < 7.62) & (V0[:, 2] < .80) & (V0[:, 2] > .05) & hd; T = T[m[T].all(1)]
    from collections import defaultdict
    def teile(P, T):   # Loop-Teilung
        E = {}; nb = defaultdict(set); geg = defaultdict(list)
        for a, b, c in T:
            for i, j, l in ((a, b, c), (b, c, a), (c, a, b)): geg[(min(i, j), max(i, j))].append(l); nb[i].add(j); nb[j].add(i)
        rand = {v for e, g in geg.items() if len(g) == 1 for v in e}; rn = defaultdict(list)
        for e, g in geg.items():
            if len(g) == 1: rn[e[0]].append(e[1]); rn[e[1]].append(e[0])
        N = P.copy()
        for v, n in nb.items():
            if v in rand: N[v] = .75*P[v] + .125*sum(P[q] for q in rn[v][:2]) if len(rn[v]) >= 2 else P[v]
            else: kk = len(n); b = (5/8 - (3/8 + .25*np.cos(2*np.pi/kk))**2)/kk; N[v] = (1 - kk*b)*P[v] + b*sum(P[q] for q in n)
        Q = list(N)
        for e, g in geg.items(): E[e] = len(Q); Q.append(.375*(P[e[0]] + P[e[1]]) + .125*(P[g[0]] + P[g[1]]) if len(g) == 2 else (P[e[0]] + P[e[1]])/2)
        R = []; z = lambda i, j: E[(min(i, j), max(i, j))]
        for a, b, c in T: x, y, w = z(a, b), z(b, c), z(c, a); R += [(a, x, w), (x, b, y), (w, y, c), (x, y, w)]
        return np.array(Q), np.array(R)
    u, inv = np.unique(T, return_inverse=True); P = V[u]; T = inv.reshape(-1, 3)
    for _ in range(1): P, T = teile(P, T)
    print('Ohr', len(P), 'Punkte', P.min(0), P.max(0))
    # aufrichten: Aussenseite nach +z, Hoehe 1 dm
    c = (P.min(0) + P.max(0))/2; Q = P - c; n = normalen(P, T).mean(0); n[1] = 0; n /= np.linalg.norm(n); x = np.cross([0, 1, 0], n); Q = np.stack([Q @ x, Q[:, 1], Q @ n], 1); Q /= np.ptp(Q[:, 1]); Q[:, 2] -= Q[:, 2].min()
    import json, struct; N = normalen(Q, T); pos = Q.astype('<f4').tobytes(); no = N.astype('<f4').tobytes(); ix = T.astype('<u4').tobytes(); bi = pos + no + ix
    g = dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name='ohr')], meshes=[dict(primitives=[dict(attributes=dict(POSITION=0, NORMAL=1), indices=2)])], buffers=[dict(byteLength=len(bi))], bufferViews=[dict(buffer=0, byteOffset=0, byteLength=len(pos)), dict(buffer=0, byteOffset=len(pos), byteLength=len(no)), dict(buffer=0, byteOffset=len(pos) + len(no), byteLength=len(ix))],
        accessors=[dict(bufferView=0, componentType=5126, count=len(Q), type='VEC3', min=Q.min(0).tolist(), max=Q.max(0).tolist()), dict(bufferView=1, componentType=5126, count=len(Q), type='VEC3'), dict(bufferView=2, componentType=5125, count=T.size, type='SCALAR')])
    j = json.dumps(g).encode(); j += b' '*(-len(j) % 4); open(AUS + 'ohr.glb', 'wb').write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(j) + 8 + len(bi)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(bi), 0x004E4942) + bi)
FN = dict(aydin=aydin, sie=sie, lippen=lippen, ohr=ohr)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
