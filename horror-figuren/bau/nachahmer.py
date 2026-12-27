"""Figuren fuer "Der Nachahmer sitzt auf deinem Platz": du, nach (der Nachahmer), wahr (sein wahres Gesicht), mutter, opa, schwester, junge (Rueckblende).
Aufruf: MH_DATA=<ordner> python3 bau/nachahmer.py [figur ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
from alle import kragenring, brille, mantel, kapuze, schnauzer, halbglatze, region, GROSS
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/nachahmer-')
K_ = koepfe.k; PI = np.pi

# ------------------------------------------------------------------ Koepfe
DH = '#e6b797'; DGES = dict(kopf=[('schmal', .5), ('oval', .5)], kiefer=[('kantig', .55), ('lang', .3)], augen=[('mittel', 1.1)], nase=[('gerade', .5), ('lang', .3)], mund=[('breit', .3)], ohr=('abstehend', .45), wange=[('hoch', .5)], koerper=('schmal', .7))
DSTR = dict(jung=1, lidform='zart', form='gerade', brauen=.085, braue='#1c120e', nase='fluegel', ecken=0, kinn=0); DAUG = dict(rp=.15, ri=.43, iris='#5a3a1e', weiss='#f3eee6')
for n in ('du', 'nach'): koepfe.KOEPFE['nachahmer.' + n] = K_(DGES, DSTR, dict(haut=DH, lippe='#c08470', wange='#e2a68a', ringstark=.5, ring='#8a5a68'), augen=DAUG)
koepfe.KOEPFE['nachahmer.wahr'] = K_({**DGES, 'augen': [('riesig', 1.25), ('vorstehend', .35)], 'mund': [('breit', 2.1), ('duenn', .8)], 'wange': [('hohl', 1.1)]},
    dict(jung=1, lidform='rund', form='normal', brauen=.050, braue='#1c120e', nase='punkte', ecken='hoch', kinn=0, lid=.022, unter=.016), dict(haut='#dcb399', lippe='#8c4a48', ringstark=.85, ring='#6a3040', mund='#12060a'), augen=dict(rp=.055, ri=.27, iris='#5a3a1e', weiss='#f6f1ea'), mund=dict(zahn='#e9e0c8', gross=1.35))
koepfe.KOEPFE['nachahmer.junge'] = K_(dict(kopf=[('rund', .5), ('oval', .3)], kiefer=[('weich', .5)], augen=[('gross', .6)], nase=[('stups', .5)], mund=[('voll', .2)], ohr=('abstehend', .5), wange=('pausbacken', .4)),
    dict(jung=1, lidform='rund', form='normal', brauen=.045, braue='#1c120e', nase='punkte', ecken='hoch', kinn=0, unter=0), dict(haut='#e9ba99', lippe='#c06a60', wange='#e48f78'), augen=DAUG)
koepfe.KOEPFE['nachahmer.mutter'] = K_(dict(kopf=[('breit', .45), ('rund', .5)], kiefer=[('breit', .5), ('kurz', .3)], augen=[('mittel', 1.), ('haengend', .3)], nase=[('knolle', .45), ('gerade', .3)], mund=[('breit', .4), ('voll', .3)], ohr=('klein', .4), wange=('pausbacken', .5)),
    dict(form='bogen', brauen=.045, braue='#6b625c', lidform='haengend', nase='knolle', falten=1, ringe=1, stirn=1, ecken=0, kinn=0), dict(haut='#dca88a', lippe='#a84a4c', wange='#d07c68', ringstark=.3, ring='#96606a'), augen=dict(rp=.14, ri=.41, iris='#5f7f6a'))
koepfe.KOEPFE['nachahmer.opa'] = K_(dict(kopf=['hager', ('lang', .8)], kiefer=[('lang', .5), ('grube', .4)], augen=['tief', ('schlupf', .5)], nase=[('haken', .55), ('lang', .4)], mund='duenn', ohr=[('gross', .9), ('lang', .6)], wange=('hohl', .9), koerper='rundruecken'),
    dict(form='gerade', brauen=.075, braue='#dcd8d0', lidform='schlupf', nase='haken', falten=3, stirn=3, ringe=1, ecken=0, kinn=0, hohl=1), dict(haut='#c9977b', lippe='#9a5f55', ringstark=.35, ring='#7a5058'), augen=dict(rp=.13, ri=.38, iris='#4d6f86', weiss='#ece4d6'))
koepfe.KOEPFE['nachahmer.schwester'] = K_(dict(kopf=[('rund', .7)], kiefer=[('kurz', .5), ('weich', .5)], augen=[('gross', .85), ('weit', .2)], nase=('winzig', .6), mund=('herz', .5), ohr=('rund', .5), wange=('pausbacken', .6)),
    dict(jung=1, lidform='rund', form='kurz', brauen=.036, braue='#6b3f1e', nase='punkte', wimpern=3, ecken=0, kinn=0, unter=0), dict(haut='#edc3a6', lippe='#c8666a', wange='#e88f80'), augen=dict(rp=.16, ri=.45, iris='#4f6a2c'))

# ------------------------------------------------------------------ Bauhelfer
def knubbel(p, b, h, t, e=.45, farbe='#555', rot=None, nu=22, nv=14):
    """Weich gerundeter Kasten."""
    s = lambda x: np.sign(x)*np.abs(x)**e; V = []; T = []
    for j in range(nv + 1):
        v = -PI/2 + PI*j/nv
        for i in range(nu): a = 2*PI*i/nu; V.append((b/2*s(np.cos(v))*s(np.cos(a)), h/2*s(np.sin(v)), t/2*s(np.cos(v))*s(np.sin(a))))
    for j in range(nv):
        for i in range(nu): a, c, d, f = j*nu+i, j*nu+(i+1) % nu, (j+1)*nu+i, (j+1)*nu+(i+1) % nu; T += [(a, d, c), (c, d, f)]
    V = np.array(V); V = V if rot is None else V @ np.asarray(rot).T; return V + np.asarray(p, float), np.array(T), np.tile(hexc(farbe), (len(V), 1))
def band(P, N, br, d, farbe):
    """Flaches Band durch Punkte P, N = Richtung nach aussen."""
    P = kurve(np.array(P, float), 26); N = np.array(N, float); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); V = []; T = []
    for i, q in enumerate(P):
        n = N if N.ndim == 1 else N[i]; s = np.cross(tg[i], n); s /= max(1e-6, np.linalg.norm(s)); n = np.cross(s, tg[i])
        for a, b in ((-1, 0), (-1, 1), (1, 1), (1, 0)): V.append(q + s*a*br/2 + n*b*d)
    for i in range(len(P) - 1):
        for k in range(4): a, b = i*4+k, i*4+(k+1) % 4; T += [(a, a+4, b), (b, a+4, b+4), (a, b, a+4), (b, b+4, a+4)]
    return np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))
def locken(f, farbe, seed=3, gr=1., tief=0.):
    """Dichte dunkle Locken: viele kleine Kringel auf der Haube."""
    f.haar(dict(pony=30, seite=-6, hinten=-36, farbe=farbe, wild=1.4, dicke=.24*gr, breite=16, stirn=40, reihen=2, bausch=.9), seed); K = f.kf; S = K.skal; rng = np.random.default_rng(seed); c0 = hexc(farbe); D = np.radians; n = 230; ga = PI*(3 - 5**.5)
    for i in range(n):
        y = 1 - 1.62*(i + .5)/n; e = np.arcsin(np.clip(y, -1, 1)); a = (i*ga + PI) % (2*PI) - PI; d = abs(np.degrees(a)); lo = np.interp(d, [0, 35, 58, 78, 100, 125, 180], [34, 31, 14, 2, -10, -28, -36]) - tief
        if np.degrees(e) < lo: continue
        q = K.p(a, e, (.20 + .07*rng.uniform())*gr); r = S*gr*rng.uniform(.13, .185); ax = K.richt(a, e); u = np.cross(ax, [0, 1, .3]); u /= np.linalg.norm(u); w = np.cross(ax, u); ph = rng.uniform(0, 6.3); V = []; T = []; N = 11; M = 6
        for k in range(N):   # Kringel: offener Ring, Enden duenner
            t = ph + 5.2*k/(N - 1); m = q + (u*np.cos(t) + w*np.sin(t))*r*.62 + ax*r*.55*(k/(N - 1) - .3); rad = r*.50*(.45 + .55*np.sin(PI*(k + .6)/N)); b = u*np.cos(t) + w*np.sin(t)
            for j in range(M): g = 2*PI*j/M; V.append(m + (b*np.cos(g) + ax*np.sin(g))*rad)
        for k in range(N - 1):
            for j in range(M): A, B, C_, E_ = k*M+j, k*M+(j+1) % M, (k+1)*M+j, (k+1)*M+(j+1) % M; T += [(A, C_, B), (B, C_, E_)]
        T = np.array(T); V = np.array(V); nn = normalen(V, T); m = V.mean(0); T = T[:, ::-1] if ((V - m)*nn).sum() < 0 else T
        f.dazu('haare', Teil(V, T, np.tile(c0*rng.uniform(.80, 1.35), (len(V), 1)), np.tile(f.nur('Head'), (len(V), 1)), kante=.5))
    return f
def zeichen_hand(f, seite, art='narbe'):
    """Narbe (oder Pflaster) auf dem Handruecken."""
    h = f.g(seite + 'Hand'); F_ = f.g(seite + 'HandMiddle1') - h; l = np.linalg.norm(F_); F_ /= l; X = f.g(seite + 'HandIndex1') - f.g(seite + 'HandPinky1'); X -= F_*(X @ F_); X /= np.linalg.norm(X); N = np.cross(F_, X); N = N if N[1] > 0 else -N; w = f.W0[:, f.names.index('mixamorig:' + seite + 'Hand')] > .4; Q = f.V[w]
    def auf(u, x):
        p = h + F_*l*u + X*x; r = Q - p; d = np.linalg.norm(r - np.outer(r @ N, N), axis=1); k = np.argsort(d)[:9]; o = (Q[k] @ N).max(); return p + N*(o - p @ N + .012)
    if art == 'narbe':
        L = [auf(.30 + .62*t, .17 - .34*t + .05*np.sin(t*5)) for t in np.linspace(0, 1, 7)]; f.an(seite + 'Hand', band(L, N, .085, .018, '#c9636a'), name='narbe', kante=.7); f.an(seite + 'Hand', band([p + N*.012 for p in L], N, .026, .016, '#8a2f3c'), name='narbe', kante=0)
        for t in (.2, .42, .64, .84): a = auf(.30 + .62*t - .055, .17 - .34*t - .085); b = auf(.30 + .62*t + .055, .17 - .34*t + .085); f.an(seite + 'Hand', band([a + N*.02, (a + b)/2 + N*.03, b + N*.02], N, .024, .014, '#a84a54'), name='narbe', kante=0)
    else:
        L = [auf(.28 + .60*t, .16 - .30*t) for t in np.linspace(0, 1, 6)]; f.an(seite + 'Hand', band(L, N, .30, .022, '#f6d9ac'), name='pflaster', kante=.12); f.an(seite + 'Hand', band([L[2] + N*.02, (L[2] + L[3])/2 + N*.022, L[3] + N*.02], N, .20, .02, '#fffaf0'), name='pflaster', kante=0)
def rucksack(f, farbe='#2f6f86', dunkel='#1d4555'):
    c = (f.g('Spine1') + f.g('Neck'))/2; q = f.V[(f.W0[:, f.names.index('mixamorig:Spine2')] > .3) & (abs(f.V[:, 0]) < 1)]; zh = q[:, 2].min() - .28; zv = q[:, 2].max() + .30; y = c[1] - .35; kn = 'Spine2'
    f.an(kn, knubbel((0, y, zh - .62), 2.75, 3.9, 1.35, .42, farbe), name='rucksack'); f.an(kn, knubbel((0, y - .75, zh - 1.30), 2.1, 1.75, .62, .40, dunkel), name='rucksack', kante=.9); f.an(kn, knubbel((0, y + 1.55, zh - .68), 2.55, .95, 1.5, .5, dunkel), name='rucksack', kante=.9)
    f.an(kn, band([(-.35, y + 2.0, zh - .25), (-.2, y + 2.4, zh - .3), (.2, y + 2.4, zh - .3), (.35, y + 2.0, zh - .25)], (0, 0, -1), .16, .07, dunkel), name='riemen'); f.an(kn, band([(-.75, y - .35, zh - 1.64), (0, y - .33, zh - 1.66), (.75, y - .35, zh - 1.64)], (0, 0, -1), .05, .03, '#d9c27a'), name='riemen', kante=0)
    ys = f.g('LeftArm')[1] + .50
    for s in (1, -1): f.an(kn, band([(.75*s, y + 1.6, zh), (.86*s, ys + .22, zh + .55), (.90*s, ys + .24, c[2] + .15), (.92*s, ys - .35, zv - .28), (.98*s, ys - 1.35, zv + .02), (1.30*s, ys - 2.4, zv - .55), (1.42*s, y - 1.3, zh + .25)], [(0, 0, 1)]*26 if 0 else (0*s, .25, 1), .34, .08, dunkel), name='riemen')
def fuchs(f, y0, br):
    """Fuchsgesicht vorn auf dem Pulli, der Brust angelegt."""
    P = np.vstack([t.V for t in f.teile['kleidung']]); P = P[(P[:, 2] > 0) & (abs(P[:, 0]) < br*1.2)]; n = 34
    def zz(x, y): d = np.hypot(P[:, 0] - x, P[:, 1] - y); k = np.argsort(d)[:10]; return P[k, 2].max() + .035
    def farbe(u, v):   # u, v in -1..1
        a = abs(u); kopf = v < .42 - .10*a and v > -.95 + 1.15*a**1.15; ohr = v >= .30 - .1*a and a > .30 and v < .42 + 2.0*(a - .30) and v < .42 + 2.6*(.92 - a)
        if np.hypot(a - .36, (v - .08)*1.1) < .10: return '#1c1412'
        if np.hypot(u*.9, v + .80) < .13: return '#1c1412'
        if ohr and a > .46 and a < .76 and v < .78 - abs(a - .62)*1.8 and v > .42: return '#3a221a'
        if kopf and v < .02 - .3*a + .55*max(0, a - .28) and a > .10 + .35*max(0, v + .2): return '#fbf3e4'
        return '#e07a2c' if kopf or ohr else None
    V = []; T = []; C = []
    for i in range(n):
        for j in range(n):
            u, v = (i + .5)/n*2 - 1, (j + .5)/n*2 - 1; c = farbe(u, v)
            if not c: continue
            o = len(V); h = 1/n
            for du, dv in ((-h, -h), (h, -h), (h, h), (-h, h)): x, y = (u + du)*br, y0 + (v + dv)*br; V.append((x, y, zz(x, y))); C.append(hexc(c))
            T += [(o, o+1, o+2), (o, o+2, o+3)]
    V = np.array(V); f.dazu('fuchs', Teil(V, np.array(T), np.array(C), np.tile(f.nur('Spine2')*.55 + f.nur('Spine1')*.45, (len(V), 1)), kante=.4))
def fuesse_um(f):
    """Fuesse zeigen nach hinten."""
    for s in ('Left', 'Right'):
        p = f.g(s + 'Foot').copy(); k = [f.kn.index('mixamorig:' + s + x) for x in ('Foot', 'ToeBase')]; r = lambda V, m: np.where(m[:, None], (V - p)*[-1, 1, -1] + p + [0, 0, -.25], V)
        for t in f.teile['kleidung']:
            m = t.W[:, k].sum(1) > .5; m &= t.V[:, 1] < p[1] + .9
            if m.mean() > .15: t.V = r(t.V, m); t.N = None if getattr(t, 'N', None) is None else np.where(m[:, None], t.N*[-1, 1, -1], t.N)
        m = f.W[:, k].sum(1) > .5; f.V[:] = r(f.V, m); f.Nk = np.where(m[:, None], f.Nk*[-1, 1, -1], f.Nk)

# ------------------------------------------------------------------ Figuren
def _du(nm, ruck, narbe, um=False, wahr=False):
    f = Figur(dict(id='nachahmer.' + nm, name=nm, kopf=1.08, makro=dict(gender=1, age=.47, muscle=.40, weight=.24, height=.58)))
    f.striche_gesicht()
    if wahr:   # am Haaransatz schlecht angenaeht, der Mund reisst zu weit
        S = f.st; P = [(-.60, 7.72), (-.50, 7.90), (-.30, 8.02), (0, 8.05), (.30, 8.01), (.50, 7.89), (.60, 7.70)]; S.strich(P, .034, '#5b2230', 44, 'mitte', heben=.012); Q = kurve(np.array(P), 17)
        for i, (x, y) in enumerate(Q): d = .055 + .02*(i % 3); nx = x*.55; S.strich([(x - nx*.10 + .012*(-1)**i, y - d), (x, y), (x + nx*.10, y + d)], .017, '#17090d', 8, 'mitte', heben=.02)
        for s in (1, -1):
            S.strich([(.30*s, 6.62), (.40*s, 6.67), (.50*s, 6.77), (.57*s, 6.92)], .030, '#4b1a24', 24, 'ende', heben=.012)
            S.strich([(.17*s, 7.23), (.31*s, 7.13), (.48*s, 7.20)], .022, '#8c2c36', 24, 'mitte', heben=.010); S.strich([(.17*s, 7.34), (.31*s, 7.45), (.48*s, 7.36)], .022, '#8c2c36', 24, 'mitte', heben=.010)
    f.augen(**({} if not wahr else {})).mund(zahn='#f3ecdc')
    if not wahr: f.an('Head', knubbel((0, f.V[494, 1] + .0, f.V[494, 2] - .20), .001, .001, .001), name='mund') if 0 else None
    locken(f, '#2a1a12', 3)
    f.kleid('toigo_wool_pants', ['#2f3a4e']).kleid('toigo_ankle_boots_male', ['#4a3222'])
    hy = f.g('Hips')[1]
    for t in f.teile['kleidung']: m = t.V[:, 1] > hy - 1.5; t.V[m] = t.V[m]*[.90, 1, .84]   # Hose unter dem Mantel schmaler, sonst sticht sie hinten durch
    mantel(f, '#efb41c', .24, 7.7, .08); kragenring(f, '#c98f10', .20, .06, .56, .64); kapuze(f, '#efb41c', '#c98f10', unten=True); zeichen_hand(f, narbe)
    for y in (0, 1, 2, 3): q = f.g('Hips')[1] + .35 + y*.95; P = f.teile['kleidung'][-1].V; m = P[(abs(P[:, 0]) < .3) & (abs(P[:, 1] - q) < .45)]; z = m[:, 2].max() if len(m) else 1.5; f.an('Spine1' if y > 1 else 'Hips', dreh([(0, 0), (.11, 0), (.11, .05), (0, .07)], 12, p=(-.16, q, z + .02), farbe='#3a3f46', rot=rotx(90)), name='knopf', kante=.5)
    if ruck: rucksack(f)
    if um: fuesse_um(f)
    f.fertig(AUS + nm + '.glb')
def du(): _du('du', True, 'Left')
def nach(): _du('nach', False, 'Right', um=True)
def wahr(): _du('wahr', False, 'Right', um=True, wahr=True)
def junge():
    f = Figur(dict(id='nachahmer.junge', name='Junge', kopf=1.10, makro=dict(gender=.75, age=.235, muscle=.4, weight=.42, height=.5)))
    f.striche_gesicht().augen().mund(zahn='#f6f0e2', gross=.9); locken(f, '#38231a', 5, .95)
    f.kleid('toigo_wool_pants', ['#3f6a8c']).kleid('shoes05', ['#c8412f', '#f0ede4']).kleid('elvs_crude_t-shirt_male', ['#f2c230'], lift=.06); zeichen_hand(f, 'Left', 'pflaster'); f.fertig(AUS + 'junge.glb')
def mutter():
    f = Figur(dict(id='nachahmer.mutter', name='Mutter', kopf=1.07, makro=dict(gender=0, age=.64, muscle=.42, weight=.74, height=.50)))
    f.striche_gesicht().augen().mund(zahn='#efe7d6'); f.haar(dict(pony=30, seite=-10, hinten=-34, farbe='#8f8d8b', wild=1.0, dicke=.17, breite=13, bausch=.8, scheitel=-24, reihen=4, stirn=38), 12); brille(f, '#7a2430')
    f.kleid('toigo_wool_pants', ['#54483f']).kleid('toigo_flats', ['#3a2622']).kleid('toigo_fisherman_sweater', ['#1f5238'], lift=.12, falten=.05); kragenring(f, '#e8dcc6', .30, .10, .66, .84); f.fertig(AUS + 'mutter.glb')
def opa():
    f = Figur(dict(id='nachahmer.opa', name='Opa', kopf=1.07, makro=dict(gender=1, age=.93, muscle=.26, weight=.22, height=.56)))
    f.striche_gesicht().augen().mund(zahn='#e2d8ba'); f.haar(dict(stirn=70, pony=66, seite=2, hinten=-30, dicke=.05, farbe='#e6e2da', reihen=1, breite=10, luecke=30), 4); halbglatze(f, '#e6e2da'); schnauzer(f, '#d8d4cc')
    f.kleid('toigo_wool_pants', ['#4b4a50']).kleid('shoes03', ['#2c1d17']).kleid('toigo_fisherman_sweater', ['#c9cfd6'], lift=.02, falten=.03)
    o = f.g('Neck')[1]; h = f.g('Hips')[1]; f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', 'Neck', ab=.55) & (abs(abs(V[:, 0]) - .72) < .30) & (V[:, 1] > h + .1) & (V[:, 1] < o + .4), .30, '#8c2a22', glatt=2, weg=False)
    e = [f.V[gruppe('helper-l-eye')].mean(0)][0]; q = f.V[f.W0[:, f.names.index('mixamorig:Head')] > .9]; q = q[(q[:, 1] < e[1] + .25) & (q[:, 1] > e[1] - .5)]; x = q[:, 0].max(); z = q[q[:, 0] > x - .12][:, 2].mean()
    for s in (1, -1): f.an('Head', knubbel(((x - .08)*s, e[1] + .20, z - .14), .13, .42, .17, .7, '#cdb9a4', rot=rotx(-20)), name='hoer', kante=.8)
    f.fertig(AUS + 'opa.glb')
def schwester():
    f = Figur(dict(id='nachahmer.schwester', name='Schwester', kopf=1.10, makro=dict(gender=.15, age=.225, muscle=.4, weight=.45, height=.46)))
    f.striche_gesicht().augen().mund(zahn='#f8f4ea', gross=.9); HF = '#9a5a2a'; f.haar(dict(pony=16, seite=-6, hinten=-34, farbe=HF, wild=.5, dicke=.12, breite=14, scheitel=0, reihen=3, stirn=36), 6); K = f.kf; S = K.skal
    for s in (1, -1):   # zwei geflochtene Zoepfe
        p = K.p(np.radians(112*s), np.radians(-14), .12); n = 8
        for i in range(n): u = i/(n - 1); f.an('Head', knubbel(p + np.array([s*(.14 + .22*np.sin(u*1.9)) + .055*(-1)**i, -.24*i, .02*i])*S, (.34 - .10*u)*S, .34*S, (.32 - .10*u)*S, .85, HF, nu=12, nv=8), name='zopf', kante=.7)
        e = p + np.array([s*(.14 + .22*np.sin(1.9)), -.24*n + .02, .02*n])*S; f.an('Head', knubbel(e, .26*S, .13*S, .26*S, .8, '#d8443a', nu=12, nv=8), name='gummi', kante=.7); f.an('Head', knubbel(e + np.array([0, -.20, 0])*S, .20*S, .36*S, .20*S, .9, HF, nu=12, nv=8), name='zopf', kante=.7)
    f.kleid('toigo_wool_pants', ['#5a3f6b']).kleid('shoes05', ['#b8453c', '#ece6da']).kleid('toigo_fisherman_sweater', ['#3f7f8a'], lift=.09, falten=.03); kragenring(f, '#f0e4cc', .22, .06, .56, .70); fuchs(f, f.g('Spine2')[1] - .02, .62); f.fertig(AUS + 'schwester.glb')
ALLE = dict(du=du, nach=nach, wahr=wahr, junge=junge, mutter=mutter, opa=opa, schwester=schwester)
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x](); print(x, os.path.getsize(AUS + x + '.glb')//1024, 'KB', flush=True)
