"""Figuren fuer "Sie sucht ihr Kind. Auf dem Plakat bin ich." (plakat).
Aufruf: MH_DATA=<ordner> python3 bau/plakat.py [lea frau fahrer leafrau leafahrer t1 t2 t3 t4 t5]  ->  web/modelle/pl-<name>.glb
frau und fahrer tragen den Regler 'zulea' (Kopfform wird zu Leas Kopf), dazu die Teile 'fleck' (Leberfleck), 'haarelea' (Leas Haar) und 'haareeigen'.
leafrau und leafahrer sind Lea selbst in Mantel und Jacke der beiden, zu gross (Stufe 5)."""
import sys, os, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fundbuero import *
from fundbuero import auf_flaeche, fuell, hose, schuhe, halstuch
import fundbuero as _fb, koepfe
from koepfe import k
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/pl-')
_fb.LINKS['an'] = False
D = np.radians; BLOND, BLOND2, BLONDW = '#e8d29a', '#f6e8bf', '#b89a5e'
LEAK = k(dict(kopf=[('rund', .28), ('oval', .55)], kiefer=[('spitz', .40), ('weich', .35)], augen=[('gross', .75), ('riesig', .30)], nase=[('stups', .55), ('schmal', .35)], mund=[('klein', .45), ('herz', .25)], ohr=('klein', .6), wange=('pausbacken', .30), stirn=('niedrig', .55), koerper=('schmal', .35)),
    dict(jung=1, form='normal', brauen=.036, braue='#94703f', lidform='rund', lid=.026, nase='punkte', wimpern=3, ecken=0, kinn=0, unter=0, mund=.010),
    dict(haut='#f3cdb0', lippe='#e09c8c', wange='#efae98', ringstark=0), augen=dict(rp=.17, ri=.52, iris='#6fae5c', rand='#2c4a26'), mund=dict(zahn='#fbf8f0'))
koepfe.KOEPFE.update({
 'plakat.lea': LEAK, 'plakat.wesena': LEAK, 'plakat.wesenb': LEAK, 'plakat.leafrau': LEAK, 'plakat.leafahrer': LEAK,
 'plakat.frau': k(dict(kopf=[('oval', .8), ('lang', .28)], kiefer=[('weich', .55)], augen=[('mittel', .7), ('tief', .25)], nase=[('gerade', .7), ('lang', .30)], mund=[('voll', .35)], ohr=('anliegend', .6), wange=('hoch', .25), stirn=('hoch', .30), koerper=('schmal', .7)),
    dict(form='normal', brauen=.030, braue='#2c1d18', lidform='mandel', nase='fluegel', falten=0, ringe=1, ecken=0, kinn=0, wimpern=2), dict(haut='#e6bfa4', lippe='#a8646a', wange='#dba493', ringstark=.34, ring='#76566a'), augen=dict(rp=.13, ri=.43, iris='#5a3820', rand='#20120c'), mund=dict(zahn='#f3ecdc')),
 'plakat.fahrer': k(dict(kopf=[('eckig', .7), ('breit', .3)], kiefer=[('kantig', .6), ('breit', .3)], augen=[('gross', .55), ('haengend', .15)], nase=[('breit', .6), ('gross', .25)], mund=[('duenn', .4), ('breit', .4)], ohr=('gross', .7), wange=('haengend', .2), koerper=[('rundruecken', .35), ('v', .35)]),
    dict(form='gerade', brauen=.040, braue='#514a44', lidform='normal', nase='breit', falten=1, ringe=1, ecken=0, kinn=0), dict(haut='#cf9d7c', lippe='#94584c', wange='#c4836a', ringstark=.28, ring='#6d4a4c'), augen=dict(rp=.13, ri=.43, iris='#5e3c22', rand='#22140c'), mund=dict(zahn='#ece4cf')),
 'plakat.t1': k(dict(kopf=('rund', .5), kiefer='kurz', augen='epikanthus', nase=('flach', .4), mund=('herz', .6), ohr='klein'), dict(jung=1, form='gerade', brauen=.042, braue='#14110f', lidform='mandel', nase='punkte', ecken=0, kinn=0), dict(haut='#ecc6a0', lippe='#c0606a'), augen=dict(rp=.15, ri=.46, iris='#33201a', rand='#120c0a')),
 'plakat.t2': k(dict(kopf=[('oval', .5), ('breit', .2)], kiefer=('weich', .4), augen=('mittel', .6), nase=('gerade', .4), mund=[('breit', .4), ('voll', .3)], ohr=('klein', .4), wange=('hoch', .35)), dict(jung=1, form='normal', brauen=.042, braue='#7a3c22', lidform='mandel', nase='stups', ecken=0, kinn=0), dict(haut='#eec0a2', lippe='#c26a5c', wange='#e08f78'), augen=dict(rp=.15, ri=.45, iris='#5c84a8', rand='#263c50')),
 'plakat.t3': k(dict(kopf=('oval', .7), kiefer=('spitz', .3), augen=('mandel', .7), nase=('breit', .55), mund=('voll', .8), ohr='klein', wange=('hoch', .6)), dict(jung=1, form='bogen', brauen=.042, braue='#120d0b', lidform='mandel', nase='breit', wimpern=4, ecken=0, kinn=0), dict(haut='#7d4d34', lippe='#7c3b3c', wange='#8c5038'), augen=dict(rp=.15, ri=.46, iris='#3a2216', rand='#120a07')),
 'plakat.t4': k(dict(kopf=('lang', .5), kiefer=('lang', .3), augen=('mittel', .6), nase=('gerade', .6), mund=('duenn', .2), ohr=('gross', .3)), dict(jung=1, form='normal', brauen=.050, braue='#4a3020', lidform='normal', nase='gerade', ecken=0, kinn=0), dict(haut='#dba883', lippe='#b0625a'), augen=dict(rp=.14, ri=.44, iris='#8a6a34', rand='#3c2c16')),
 'plakat.t5': k(dict(kopf=('oval', .6), kiefer=('spitz', .3), augen=('mittel', .6), nase=('schmal', .5), mund=('voll', .4), ohr=('klein', .5), wange=('hoch', .3)), dict(jung=1, form='normal', brauen=.044, braue='#a8803c', lidform='zart', nase='fluegel', kinn=0, ecken=0), dict(haut='#f0cdb4', lippe='#c47070'), augen=dict(rp=.14, ri=.44, iris='#7f98a4', rand='#34444c')),
})
FP = {}
def fp(fn): FP[fn.__name__] = fn; return fn
def fleck(f, name='fleck'):
    """Dunkler Leberfleck unter dem linken Auge (x > 0), eigenes Teil, damit er zugeschaltet werden kann"""
    alt, f.st = f.st, Striche(); a = np.linspace(0, 2*np.pi, 9)[:-1]; f.st.flaeche([(.40 + .043*np.cos(q), 7.030 + .038*np.sin(q)) for q in a], '#2e140d', .012); t = f.st.teil(f.V, f.Nk, f.W, f.M, f.kopf); f.st = alt; f.dazu(name, t); return t
def sommersprossen_(f, n=34, seed=3):
    rng = np.random.default_rng(seed)
    for _ in range(n):
        x = rng.normal(0, .26); y = 7.02 + rng.normal(0, .055) - .10*abs(x)
        if abs(x) > .56 or (x > .27 and y > 6.93) or (abs(x) < .07 and y < 6.98): continue
        r = rng.uniform(.007, .012); f.st.flaeche([(x - r, y), (x, y + r), (x + r, y), (x, y - r)], '#c98f68', .006)

def locken(f, name='haare', M=None, seed=5, lang=1.0, n1=760, mit_kappe=True):
    """Dichte, weiche Korkenzieherlocken: jede Straehne laeuft kurz ueber den Kopf und faellt dann als Spirale. Aussen einzelne lose Haare, keine Zacken."""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); st = dict(V=[], T=[], C=[], n=0); c0, c1, cw = hexc(BLOND), hexc(BLOND2), hexc(BLONDW)
    ans = lambda a: np.interp(abs((a + 180) % 360 - 180), [0, 25, 45, 60, 75, 95, 120, 180], [36, 34, 27, 12, 2, -8, -30, -42])
    if mit_kappe:
        na, ne = 72, 14; G = []; T = []; C = []
        for i in range(na):
            a = 360*i/na; e0 = ans(a)
            for j in range(ne + 1): G.append(K.p(D(a), D(e0 + (90 - e0)*j/ne), .07*min(1, j/3 + .02) + .20*gs(e0 + (90 - e0)*j/ne, 45, 75))); u = min(1, j/3); C.append((hexc('#e3c092')*(1 - u) + cw*.92*u))
        for i in range(na):
            for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
        st['V'].append(np.array(G)); st['T'] += T; st['C'].append(np.array(C)); st['n'] = len(G)
    def rohr(P, R, C):   # weicher Strang mit sechs Kanten
        P = np.asarray(P); L = len(P); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); h = np.array([.31, .17, .93]); u = np.cross(tg, h); u /= np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-9); q = np.cross(tg, u); m = 5; n0 = st['n']
        V = np.stack([P + R[:, None]*(np.cos(w)*u + np.sin(w)*q) for w in np.arange(m)*2*np.pi/m], 1).reshape(-1, 3); st['V'].append(V); st['C'].append(np.repeat(C, m, 0)); st['n'] += len(V)
        for i in range(L - 1):
            for j in range(m): a, b, c, d = n0 + i*m + j, n0 + i*m + (j+1) % m, n0 + (i+1)*m + j, n0 + (i+1)*m + (j+1) % m; st['T'] += [(a, c, b), (b, c, d)]
    g = (1 + 5**.5)/2; i = 0; gesetzt = 0
    while gesetzt < n1 and i < 4000:
        i += 1; e = np.degrees(np.arcsin(1 - 1.62*((i*.7548776662) % 1))); a = (i*360*.5698402910 + rng.uniform(-6, 6)) % 360; ad = abs((a + 180) % 360 - 180); az = (a + 180) % 360 - 180
        if e < ans(a) + 1 or e > 88: continue
        gesetzt += 1
        # Fallrichtung: nach aussen, vorn zur Seite gestrichen (Scheitel links), nie ins Gesicht
        zi = az + rng.normal(0, 9)
        kurz = 1.; sg_ = 1. if az > -14 + (rng.normal(0, 60) if e > 45 else 0) else -1.
        if ad < 60 and e < 58 and rng.uniform() < .34: zi = sg_*rng.uniform(40, 60); kurz = rng.uniform(.50, .80)      # rahmt das Gesicht
        elif abs(zi) < 64: zi = sg_*(62 + rng.uniform(0, 26))
        ed = max(ans(zi) + 2, min(e - 12, 34 - 26*rng.uniform(0, 1))); P = []; off0 = .26*rng.uniform(0, 1)
        n_a = 11; v0, v1 = K.richt(D(az), D(e)), K.richt(D(zi), D(ed)); wv = max(1e-3, np.arccos(np.clip(v0 @ v1, -1, 1))); hebt = .10 if ad < 70 else .06
        for u in np.linspace(0, 1, n_a): v = (np.sin((1 - u)*wv)*v0 + np.sin(u*wv)*v1)/np.sin(wv); P.append(K.p(np.arctan2(v[0], v[2]), np.arcsin(np.clip(v[1], -1, 1)), .05 + .24*gs(e, 40, 72)*(1 - .45*u) + off0*gs(u, .1, .6)*(1 - .5*gs(e, 50, 75)) + hebt*(1 - .9*gs(e, 40, 66))*np.sin(np.pi*min(1, u*1.05))**.9 + .05*np.sin(u*13 + i)*gs(u, .1, .4)))
        aus = np.array([np.sin(D(zi)), 0, np.cos(D(zi))]); quer = np.array([aus[2], 0, -aus[0]]); p0 = P[-1]; ziel = K.c[1] - S*(1.62*lang*kurz + rng.uniform(-.42, .16)*lang) - (.10*S if ad > 120 else 0); fall = max(.35*S, p0[1] - ziel); m = max(10, int(fall/S*24)); r_ = S*rng.uniform(.050, .095); dr = rng.choice([-1, 1])*rng.uniform(7.5, 10.)/S; ph = rng.uniform(0, 6.28); baus = S*(.16 + .12*rng.uniform(0, 1))
        if kurz < 1: baus *= .35
        ac = [p0 + np.array([0, -fall*u, 0]) + aus*baus*np.sin(u*np.pi*.72) - aus*S*.10*u**2 for u in np.linspace(0, 1, m + 1)[1:]]
        # Mitte des Halses freihalten: nichts laeuft in Hals oder Schulter
        c2 = np.array([K.c[0], 0, K.c[2] - .10*S])
        for q in ac:
            d = q - c2; d[1] = 0; l = np.linalg.norm(d); mi = S*(.74 if q[1] < K.c[1] - .9*S else .60)
            if l < mi: q += d/max(l, 1e-6)*(mi - l)
        A = np.vstack([P, ac]); L = len(A); s_ = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(A, axis=0), axis=1))]); am = r_*(.35 + .65*gs(np.linspace(0, 1, L), .12, .50))*gs(np.linspace(0, 1, L), .0, .16)*(1 - .35*gs(np.linspace(0, 1, L), .85, 1.))
        ns_ = int(s_[-1]/S*24); si = np.linspace(0, s_[-1], ns_); Q = np.stack([np.interp(si, s_, A[:, j]) for j in range(3)], 1); am = np.interp(si, s_, am); tg = np.gradient(Q, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); u1 = np.cross(tg, quer); u1 /= np.maximum(np.linalg.norm(u1, axis=1, keepdims=True), 1e-9); u2 = np.cross(tg, u1); w = si*dr + ph
        Q = Q + u1*(am*np.cos(w))[:, None] + u2*(am*np.sin(w))[:, None]; t = np.linspace(0, 1, ns_); R = S*rng.uniform(.014, .026)*np.minimum(1, .45 + t*4)*np.clip((1 - t)/.42, .02, 1)**.8; hell = np.clip(.18 + .55*t + .28*np.cos(w - 1.0)*gs(t, .2, .5) + rng.uniform(-.15, .15), 0, 1)[:, None]; tief = (1 - gs(t, .0, .30))[:, None]*.55
        C = (c0*(1 - hell) + c1*hell)*(1 - tief) + cw*tief; rohr(Q, R, C*rng.uniform(.93, 1.05))
    V = np.vstack(st['V']); return f.dazu(name, Teil(V, np.array(st['T']), np.vstack(st['C']), np.tile(f.nur('Head'), (len(V), 1)), M, kante=.22))

LEAM = dict(gender=.05, age=.395, muscle=.38, weight=.42, height=.60)
def glatt_gesicht(f, nur_traenen=0, **o):   # keine Stirnlinie, keine Zornfalte, kein Strich neben dem Mund, auch nicht im Gefuehl
    alt = f.st.strich
    def strich(P, *a, **k):
        w = k.get('wachs') or (a[6] if len(a) > 6 else None)
        if w and 'traene' in w:
            if a and isinstance(a[0], float) and (abs(P[0][0]) > .36 or a[1] == '#ffffff' or a[0] > .06 or a[2] == 18): return
            a = (.013, *a[1:]) if a else a
        if w and any(q.split('_')[0] in ('b', 'laecheln', 'n', 'wut', 'angst') for q in w) and 'traene' not in w and not nur_traenen: return
        return alt(P, *a, **k)
    f.st.strich = strich; f.striche_gesicht(**(o or dict(jung=1))); f.st.strich = alt; return f
def leakopf(f): glatt_gesicht(f); sommersprossen_(f); f.augen().mund(); luecke(f, 1); fleck(f); locken(f); return f
def luecke(f, an):
    """Kleine Zahnluecke: die beiden oberen Schneidezaehne ruecken auseinander. an=1 fest, an=0 als Regler 'luecke'"""
    for t in f.teile['mund']:
        if t.kante != .22: continue
        q = komponenten(np.asarray(t.T), t.V); wo = np.zeros(len(t.V), int); wo[np.asarray(t.T).ravel()] = np.repeat(q, 3); mi = {z: t.V[wo == z].mean(0) for z in np.unique(wo)}; vorn = max(v_[2] for v_ in mi.values()); oben = [z for z, v_ in mi.items() if np.abs(t.M.get('kiefer', np.zeros_like(t.V))[wo == z]).max() < 1e-6 and v_[2] > vorn - .10*f.kopf]; d = np.zeros_like(t.V)
        for z in oben: x = mi[z][0]; d[wo == z, 0] = np.sign(x)*.0165*f.kopf*np.exp(-(abs(x)/(.16*f.kopf))**4)
        if an: t.V = t.V + d
        else: t.M['luecke'] = d
@fp
def lea():
    f = Figur(dict(name='Lea', makro=LEAM, kopf=1.10)); leakopf(f); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    hose(f, '#23242b', .09); schuhe(f, '#8a4526', '#2b2b30'); boden = f.V[:, 1].min()
    # weisser Pullover (Kragen und Saum schauen heraus), darueber hellblaue Steppjacke
    t = fuell(f, lambda V: rumpfmaske(f, V, .60) & (V[:, 1] < ny + .22), .10, '#f1eee6', glatt=6, falten=.02); glatt_n(t, 4); saum(f, t, '#dcd6c8', .055)
    m = lambda V: rumpfmaske(f, V, .42) & (V[:, 1] < ny - .05) | armteil(f, V, .96); t = fuell(f, m, .30, '#8fc4e2', glatt=9); arm = t.W[:, [i for i, n in enumerate(f.kn) if 'Arm' in n or 'Hand' in n]].sum(1); V = t.V; y = V[:, 1]
    el, ha = f.g('LeftForeArm'), f.g('LeftHand'); sh = f.g('LeftArm'); ax = ha - sh; La = np.linalg.norm(ax); ax = ax/La; sa = (np.stack([abs(V[:, 0]), V[:, 1], V[:, 2]], 1) - sh) @ ax; wulst = np.where(arm > .5, np.abs(np.sin(sa*np.pi/.80)), np.abs(np.sin((y - hy)*np.pi/.80)))**.6; N = np.asarray(normalen(V, t.T)); t.V = V + N*(.17*(wulst - .55))[:, None]
    C = np.tile(hexc('#8fc4e2'), (len(V), 1)); t.C = C; glatt_n(t, 2); f.teile['kleidung'].remove(t); f.dazu('jackelea', t); saum(f, t, '#5f97b8', .075)
    ys = np.linspace(hy - .30, ny - .55, 40); auf_flaeche(f, np.tile([-.075, -.06, .0, .06, .075], (40, 1)), np.tile(ys[:, None], (1, 5)), '#3c5f78', np.tile([-.05, .03, .045, .03, -.05], (40, 1)), .7, 'leiste', [t])
    halstuch_steh(f, '#8fc4e2', '#5f97b8'); return f
def halstuch_steh(f, farbe, rand):   # gepolsterter Stehkragen, vorn offen
    c = np.asarray(f.g('Neck'), float); sk = f.kopf*f.masst(); n, m = 46, 10; V = []; T = []; C = []
    for j in range(m):
        u = j/(m - 1); p = np.sin(u*np.pi)
        for i in range(n):
            a = np.radians(5 + 350*i/(n - 1)); r = .66 + .10*u + .055*np.abs(np.sin(u*np.pi*2)); V.append(c + sk*np.array([np.sin(a)*r*1.05, -.40 + .84*u - .16*(1 + np.cos(a))/2, np.cos(a)*r + .10*(1 + np.cos(a))/2 + .03])); C.append(hexc(farbe))
    for j in range(m - 1):
        for i in range(n - 1): a, b = j*n + i, j*n + i + 1; T += [(a, b, a + n), (b, b + n, a + n)]
    V = np.array(V); ZV = np.vstack([V, V - np.asarray(normalen(V, np.array(T)))*.09*sk]); T = np.array(T); TT = [T, T[:, ::-1] + len(V)]; L = [j*n for j in range(m)][::-1] + list(range(n)) + [j*n + n - 1 for j in range(m)]; R = []
    for rand_ in (list(range((m-1)*n, m*n)), [j*n for j in range(m)], [j*n + n - 1 for j in range(m)]):
        for a, b in zip(rand_, rand_[1:]): R += [(a, b, a + len(V)), (b, b + len(V), a + len(V)), (b, a, a + len(V)), (b + len(V), b, a + len(V))]
    f.dazu('kragen', Teil(ZV, np.vstack([*TT, np.array(R)]), np.vstack([C, C]), np.tile(f.nur('Spine2')*.6 + f.nur('Neck')*.4, (len(ZV), 1)), kante=.7))

# ------------------------------------------------------------ Mantel der Frau, Jacke des Fahrers. gr = Zugabe, wenn Lea sie traegt
CREME, CREMER, MOOS, MOOSR = '#dccfae', '#a99a78', '#4f5d34', '#333d22'
def frauenmantel(f, gr=0., eng=0):
    import fundbuero_naehen as na; alt = na.armteil
    if eng: na.armteil = lambda f_, V, x: alt(f_, V, .60)   # kurze enge Aermel, darunter bleibt die Haut des Arms
    kuerze(f, f.V[:, 1].min() + 4.7 - gr*.9 + .55); ny, hy = f.g('Neck')[1], f.g('Hips')[1]; langmantel(f, CREME, CREMER, 4.7 - gr*.9, .66 + gr*.3, .15 + gr*.15, falten=.02 + gr*.03, aerm=(.66 if eng else .98 + gr*.42), weitA=(.10 if eng else .36 + gr*.08), rx=1.48 + gr*.34, rz=1.18 + gr*.26, hoch=-.10, bein=.55); na.armteil = alt; kl = f.teile['kleidung']; grund = [t for t in kl if len(t.V) > 800]
    for t in grund: glatt_n(t, 40)
    ys = np.linspace(hy + 1.02, ny - .75, 80); auf_flaeche(f, np.tile([-.40, -.40, .0, .30, .31, .31], (80, 1)), np.tile(ys[:, None], (1, 6)), '#e3d7b8', np.tile([-.06, .035, .05, .045, .03, -.06], (80, 1)), .8, 'leiste', grund); P = np.vstack([t.V for t in kl] + [f.teile['leiste'][0].V])
    for i in range(1, 4):
        x, y = -.05, hy + .62 + i*.72; q = P[np.hypot(P[:, 0] - x, P[:, 1] - y) < .22]; f.an('Spine1' if i > 2 else 'Spine' if i else 'Hips', dreh([(0, .10), (.05, .09), (.06, .11), (.15, .085), (.165, .05), (.16, 0)], 22, p=[x, y, q[:, 2].max() - .012], farbe='#17161a', rot=rotx(90)), name='knopf')
    if not gr: kragen(f, '#cbbd98', .42, .40, auf=13, r0=.60 + gr*.10, r1=.67 + gr*.10)
    guertel(f, '#c8b98f', gr)
def kuerze(f, y):   # unter dem Mantel nichts, was durchstossen kann: Hose, Rock und Beine enden knapp ueber dem Saum
    arm = [i for i, n in enumerate(f.kn) if 'Arm' in n or 'Hand' in n]; oben = f.g('Hips')[1] + .6
    for art in ('kleidung', 'rock', 'koerper', 'haut'):
        for t in f.teile.get(art, []):
            if art == 'kleidung' and t.V[:, 1].max() > f.g('Spine2')[1]: continue
            w = np.asarray(t.W)[:, arm].sum(1); weg = (t.V[:, 1] > y) & (t.V[:, 1] < (99 if art == 'rock' else oben)) & (w < .05); T = np.asarray(t.T); t.T = T[~weg[T].any(1)]
def guertel(f, farbe, gr):   # Stoffguertel ueber der Naht, vorn geknotet
    hy = f.g('Hips')[1]; y0 = hy + .92; P = np.vstack([t.V for t in f.teile['kleidung']] + [t.V for t in f.teile['leiste']]); W_ = f.nur('Spine'); c = f.g('Spine')[[0, 2]]; n = 90; R = []
    P = P[(abs(P[:, 1] - y0) < .34) & (abs(P[:, 0]) < 1.9 + gr*.4)]; d = P[:, [0, 2]] - c; w = np.arctan2(d[:, 0], d[:, 1]); l = np.linalg.norm(d, axis=1); gut = l < 1.95 + gr*.5; w, l = w[gut], l[gut]
    for i in range(n): a = 2*np.pi*i/n; q = np.abs(np.angle(np.exp(1j*(w - a)))) < .11; R.append(l[q].max() if q.any() else 1.4)
    R = np.array(R)
    for _ in range(5): R = np.maximum(R, .5*(np.roll(R, 1) + np.roll(R, -1)))
    R = R + .045; V = []; T = []; pr = [(-.17, -.05), (-.17, .02), (-.08, .045), (.08, .045), (.17, .02), (.17, -.05)]; m = len(pr)
    for i in range(n):
        a = 2*np.pi*i/n
        for y, o in pr: V.append((c[0] + np.sin(a)*(R[i] + o), y0 + y, c[1] + np.cos(a)*(R[i] + o)))
    for i in range(n):
        for j in range(m - 1): a, b = i*m + j, ((i+1) % n)*m + j; T += [(a, b, a+1), (a+1, b, b+1)]
    f.dazu('guertel', Teil(np.array(V), np.array(T), hexc(farbe), np.tile(W_*.7 + f.nur('Hips')*.3, (len(V), 1)), kante=.8)); z = c[1] + R[0]
    K = [quader(.26, .30, .14, (.10, y0, z + .06), farbe), quader(.17, 1.15, .05, (.02, y0 - .62, z + .07), farbe, rotz(5)), quader(.17, .95, .05, (.24, y0 - .52, z + .06), farbe, rotz(-9))]
    for q in K: f.dazu('guertel', Teil(q[0], q[1], q[2], np.tile(W_*.5 + f.nur('Hips')*.5, (len(q[0]), 1)), kante=.8))
def cordjacke(f, gr=0., eng=0):
    ny, hy = f.g('Neck')[1], f.g('Hips')[1]; m = lambda V: rumpfmaske(f, V, .72) & (V[:, 1] < ny - .02) | armteil(f, V, .60 if eng else .97); t = fuell(f, m, .20 + gr*.16, MOOS, glatt=8, falten=.03 + gr*.03); leib = (t.W[:, [i for i, n in enumerate(f.kn) if 'Arm' in n or 'Hand' in n]].sum(1) < .35); t.V[leib] = kasten(f, t.V, 1.70 + gr*.10, 1.42 + gr*.05, None, 0)[leib]
    if gr: t.V, t.W = aermel(f, t.V, t.W, .70 if eng else 1.42, .10 if eng else .48)
    a_ = np.arctan2(t.V[:, 0], t.V[:, 2] + .1); C = np.tile(hexc(MOOS), (len(t.V), 1)); t.C = C; glatt_n(t, 40); f.teile['kleidung'].remove(t); f.dazu('jackecord', t); saum(f, t, MOOSR, .075); V = t.V
    ys = np.linspace(V[leib][:, 1].min() + .10, ny - .60, 44); auf_flaeche(f, np.tile([-.13, -.12, .0, .12, .13], (44, 1)), np.tile(ys[:, None], (1, 5)), '#445030', np.tile([-.05, .035, .045, .035, -.05], (44, 1)), .8, 'leiste', [t]); P = np.vstack([V, f.teile['leiste'][0].V])
    for i in range(5):
        y = hy - .35 + i*.72; q = P[np.hypot(P[:, 0], P[:, 1] - y) < .2]
        if len(q): f.an('Spine1' if i > 2 else 'Spine' if i else 'Hips', dreh([(0, .06), (.05, .055), (.085, .04), (.09, 0)], 16, p=[0, y, q[:, 2].max() - .01], farbe='#6a4a2a', rot=rotx(90)), name='knopf')
    for x in (-.88, .88):   # aufgesetzte Taschen
        yy = np.linspace(hy + .02, hy + .72, 8); xx = np.linspace(-.36, .36, 6); auf_flaeche(f, x + np.tile(xx, (8, 1)), np.tile(yy[:, None], (1, 6)), '#465330', np.pad(np.full((6, 4), .055), 1, constant_values=-.03), .9, 'tasche', [t])
    if not gr: kragen(f, '#5a6a3c', .44, .60, auf=17, r0=.64 + gr*.14, r1=.72 + gr*.14)
def zu_lea(f):
    """Regler 'zulea': Kopf (samt Strichen, Augen, Gebiss) wird zu Leas Kopf. Leas Locken liegen als eigenes Teil bereit"""
    L = Figur(dict(name='Lea', id='plakat.lea', makro=LEAM, kopf=1.10)); w = f.W0[:, f.names.index('mixamorig:Head')] ; w = gs(w, .35, .95)[:, None]; a, b = f.g('Head'), L.g('Head'); d = (L.V - b + a - f.V)*w; f.M['zulea'] = d; ML = d
    return L, d
def folge(f, t, name, P, d):   # Haar folgt der Kopfform: naechste Hautstellen des Kopfes geben die Verschiebung vor
    from scipy.spatial import cKDTree
    w = f.W0[:, f.names.index('mixamorig:Head')]; i = np.where((w > .6) & (np.linalg.norm(d, axis=1) > 0))[0]; e, k_ = cKDTree(P[i]).query(np.asarray(t.V), k=24); g = 1/(e + .12)**2; g /= g.sum(1, keepdims=True); t.M[name] = (d[i][k_]*g[..., None]).sum(1)
def eigen_folgt(f, d):
    for t in f.teile['haareeigen']: folge(f, t, 'zulea', f.V, d)
def zu_teile(f, L, d):
    a, b = f.g('Head'), L.g('Head')
    for n, g_ in (('augen', None),):
        for i, t in enumerate(f.teile[n][:2]): g2 = gruppe('helper-l-eye' if i == 0 else 'helper-r-eye'); c0 = f.V[g2].mean(0); c1 = L.V[g2].mean(0) - b + a; k0 = np.ptp(f.V[g2][:, 0]); k1 = np.ptp(L.V[g2][:, 0]); t.M['zulea'] = (c1 + (t.V - c0)*(k1/k0)) - t.V
    li = [493, 523, 474, 520]; v0 = f.V[li].mean(0); v1 = L.V[li].mean(0) - b + a
    for t in f.teile['mund']: t.M['zulea'] = np.tile(v1 - v0, (len(t.V), 1)) + (t.V - v0)*(L.ks/f.ks - 1)
    L.kf = Kopfform(L.V, L.J, L.kopf*L.masst()); alt = f.kf if hasattr(f, 'kf') else None; L.kf.c = L.kf.c - b + a; f.kf = L.kf; t = locken(f, 'haarelea'); f.kf = alt
    folge(f, t, 'zufremd', f.V + d, -d); wz = f.g('Head') + (L.kf.c - a) + np.array([0, .35, 0]); t.M['kurz'] = (wz + (t.V - wz)*np.array([.62, .55, .62])) - t.V   # eingerollt unter dem eigenen Haar
@fp
def frau():
    f = Figur(dict(name='Die Frau', makro=dict(gender=.04, age=.62, muscle=.38, weight=.36, height=.60), kopf=1.10)); L, d = zu_lea(f)
    glatt_gesicht(f, 1, falten=1).augen().mund(); luecke(f, 0); fleck(f); zu_teile(f, L, d); f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    glatthaar(f, '#4a2f23', '#b07f5e'); eigen_folgt(f, d); hose(f, '#17161b', .05, bis=.95, weit=.0); schuhe(f, '#141317', '#17161b'); rock(f, '#5c1f25'); frauenmantel(f); return f
def rock(f, farbe):
    hy = f.g('Hips')[1]; b = f.V[:, 1].min(); n, m = 72, 14; c = f.g('Spine')[[0, 2]]; V = []; T = []; W = []
    for j in range(m + 1):
        u = j/m; y = hy + .3 + (b + 3.0 - hy - .3)*u
        for i in range(n): a = 2*np.pi*i/n; r = 1.02 + .42*u + .05*u*np.sin(a*12); V.append((c[0] + np.sin(a)*r*1.06, y, c[1] + np.cos(a)*r*.86)); lk = 'LeftUpLeg' if np.sin(a) > 0 else 'RightUpLeg'; q = gs(u, .1, .8)*min(1, abs(np.sin(a))*1.6)*.6; W.append(f.nur('Hips')*(1 - q) + f.nur(lk)*q)
    for j in range(m):
        for i in range(n): a, e = j*n + i, j*n + (i+1) % n; T += [(a, a+n, e), (e, a+n, e+n)]
    f.dazu('rock', Teil(np.array(V), np.array(T), hexc(farbe), np.array(W), kante=.9))
def glatthaar(f, farbe, hell, seed=8):
    """glattes, kinnlanges Haar mit Mittelscheitel, hinter die Ohren fallend, Spitzen leicht nach innen"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); st = dict(V=[], T=[], C=[], n=0); c0, c1 = hexc(farbe), hexc(hell); f.haar(dict(stirn=41, pony=41, seite=2, hinten=-34, dicke=.035, farbe=farbe, breite=9, wild=.05, scheitel=0, reihen=1, kante=.15), seed=2); f.teile['haareeigen'] = f.teile.pop('haare')
    # Seitenscheitel links (az0), viele schmale Straehnen in vier Lagen, ungleich lang, vorn faellt je eine weiche Partie neben die Stirn
    az0 = 13.
    for sg in (1, -1):
        for lage in range(4):
            n = 66
            for i in range(n):
                x = float(np.clip((i + rng.uniform(-.5, .5))/(n - 1), 0, 1)); q = np.clip(x + .015*lage, 0, 1); vorn = i < 9 and lage < 3; e0 = (43 if vorn else 45) + q*85; az, el = (az0*(1 - q), e0) if e0 <= 90 else (180, 180 - e0); a1 = sg*((40 + 2.2*i if vorn else 58 + 118*x) + rng.normal(0, 2.5)); e1 = (10 if vorn else 3) - 10*x + rng.normal(0, 1.5); v0, v1 = K.richt(D(az), D(el)), K.richt(D(a1), D(e1)); w = np.arccos(np.clip(v0 @ v1, -1, 1)); P = []; N = []; off = .115 - .022*lage + rng.uniform(-.018, .022); wel = rng.uniform(-.02, .02)
                for u in np.linspace(0, 1, 13): v = (np.sin((1-u)*w)*v0 + np.sin(u*w)*v1)/np.sin(w); v = v + np.array([0, wel*np.sin(u*np.pi*2), 0]); v /= np.linalg.norm(v); a, e = np.arctan2(v[0], v[2]), np.arcsin(np.clip(v[1], -1, 1)); P.append(K.p(a, e, .030 + off*np.sin(np.pi*min(1, u*.66 + .10))**.8)); N.append(v)
                aus = np.array([np.sin(D(a1)), 0, np.cos(D(a1))]); p0 = P[-1]; fall = 1.12*S*(1 - .08*x)*rng.uniform(.90, 1.06)*(rng.uniform(.70, 1.0) if vorn else 1); ein = rng.uniform(.10, .26); quer = np.array([aus[2], 0, -aus[0]])*rng.normal(0, .03)*S
                for u in np.linspace(.1, 1, 9): P.append(p0 + np.array([0, -fall*u, 0]) + aus*S*(.055*np.sin(u*np.pi) - ein*u**3) + quer*u*u); N.append(aus)
                band(f, P, N, rng.uniform(.085, .13)*S, .026*S, None, farbe, rng, st); Lp = len(P); u = np.linspace(0, 1, Lp); m = np.clip(.02 + .62*np.exp(-((u - .40)/.10)**2)*rng.uniform(.5, 1.1) + rng.uniform(-.05, .26)*(rng.uniform() < .5), 0, 1); st['C'][-1] = np.tile((c0*(1 - m[:, None]) + c1*m[:, None])*rng.uniform(.62, 1.18), (5, 1))
    V = np.vstack(st['V']); f.dazu('haareeigen', Teil(V, np.array(st['T']), np.vstack(st['C']), np.tile(f.nur('Head'), (len(V), 1)), kante=.25))
@fp
def fahrer():
    f = Figur(dict(name='Der Fahrer', makro=dict(gender=1, age=.68, muscle=.50, weight=.56, height=.58), kopf=1.10)); L, d = zu_lea(f)
    f.striche_gesicht(falten=2).augen().mund(); luecke(f, 0); fleck(f); zu_teile(f, L, d); f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    f.haar(dict(stirn=60, pony=57, seite=-8, hinten=-36, dicke=.05, farbe='#8b8783', reihen=3, breite=8, wild=.35, scheitel=20, kante=.25, luecke=0)); f.teile['haareeigen'] = f.teile.pop('haare'); eigen_folgt(f, d); hose(f, '#4a3628', .11); schuhe(f, '#2f2119', '#2c2a2c')
    ny = f.g('Neck')[1]; t = fuell(f, lambda V: rumpfmaske(f, V, .5) & (V[:, 1] < ny + .10), .08, '#9a9c9e', glatt=6); glatt_n(t, 4); kragen(f, '#a9abac', .30, .18, auf=20, r0=.58, r1=.60); f.teile['hemdkragen'] = f.teile.pop('kragen'); cordjacke(f); return f
@fp
def leafrau():
    f = Figur(dict(name='Lea', makro=LEAM, kopf=1.10)); leakopf(f); hose(f, '#17161b', .05, bis=.95, weit=.0); schuhe(f, '#141317', '#17161b'); rock(f, '#5c1f25'); frauenmantel(f, 1.); return f
@fp
def leafahrer():
    f = Figur(dict(name='Lea', makro=LEAM, kopf=1.10)); leakopf(f); hose(f, '#4a3628', .24, bis=.80, weit=.22); schuhe(f, '#2f2119', '#2c2a2c'); ny = f.g('Neck')[1]; t = fuell(f, lambda V: rumpfmaske(f, V, .5) & (V[:, 1] < ny + .02), .12, '#9a9c9e', glatt=6); glatt_n(t, 4); cordjacke(f, 1.); return f
# Das Wesen am Schluss: dieselben Kleider, Aermel zu kurz und eng am Arm, die Arme selbst werden in wesen-plakat.js zu lang
@fp
def wesena():
    f = Figur(dict(name='Lea', id='plakat.lea', makro=LEAM, kopf=1.10)); leakopf(f); hose(f, '#17161b', .05, bis=.95, weit=.0); schuhe(f, '#141317', '#17161b'); rock(f, '#5c1f25'); frauenmantel(f, 1., 1); return f
@fp
def wesenb():
    f = Figur(dict(name='Lea', id='plakat.lea', makro=LEAM, kopf=1.10)); leakopf(f); hose(f, '#4a3628', .24, bis=.80, weit=.22); schuhe(f, '#2f2119', '#2c2a2c'); ny = f.g('Neck')[1]; t = fuell(f, lambda V: rumpfmaske(f, V, .5) & (V[:, 1] < ny + .02), .12, '#9a9c9e', glatt=6); glatt_n(t, 4); cordjacke(f, 1., 1); return f
# ------------------------------------------------------------ fruehere Toechter: nur Bruestbilder
KLEID = ['pulli']
def tochter(f, pulli):
    if KLEID[0] == 'frau': hose(f, '#17161b', .05, bis=.95, weit=.0); schuhe(f, '#141317', '#17161b'); frauenmantel(f, .5); return f
    if KLEID[0] == 'fahrer': hose(f, '#4a3628', .15, bis=.9, weit=.1); schuhe(f, '#2f2119', '#2c2a2c'); cordjacke(f, .5); return f
    ny = f.g('Neck')[1]; hose(f, '#2a2c38', .1); t = fuell(f, lambda V: rumpfmaske(f, V, .75) & (V[:, 1] < ny + .12) | armteil(f, V, .96), .13, pulli, glatt=6, falten=.025); glatt_n(t, 4); saum(f, t, pulli, .06); return f
def _t(alter=.44, w=.4, h=.45, kopf=1.10, **o): return dict(makro=dict(gender=.05, age=alter, muscle=.4, weight=w, height=h), kopf=kopf, **o)
@fp
def t1(): f = Figur(_t()); f.striche_gesicht(jung=1).augen().mund(); f.haar(dict(stirn=30, pony=16, seite=-4, hinten=-40, lang=1.5, langvorn=1.3, dicke=.08, farbe='#17141a', breite=8, wild=.15, reihen=3, kante=.25)); return tochter(f, '#b8433a')
@fp
def t2(): f = Figur(_t(alter=.52, w=.44, h=.5, kopf=1.06)); f.striche_gesicht(jung=1).augen().mund(); f.haar(dict(stirn=40, pony=33, seite=-10, hinten=-42, dicke=.20, farbe='#5e2814', breite=9, wild=.5, scheitel=0, reihen=4, kante=.3)); zoepfe(f, '#6d3018'); return tochter(f, '#e0b23a')
@fp
def t3(): f = Figur(_t()); f.striche_gesicht(jung=1).augen().mund(); f.haar(dict(stirn=46, pony=42, seite=4, hinten=-32, dicke=.30, farbe='#1a1311', breite=11, wild=1.6, reihen=4, kante=.2, bausch=1.)); return tochter(f, '#d8d2c2')
@fp
def t4(): f = Figur(_t(h=.6)); f.striche_gesicht(jung=1).augen().mund(); f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); scheitelhaar(f, '#5a3a24', '#8a6040', seed=6, teil=20); f.haar(dict(stirn=47, pony=47, seite=8, hinten=-30, dicke=.05, farbe='#4f3320', breite=9, wild=.1, scheitel=20, reihen=2, kante=.2), seed=4); brille(f, '#26262c'); return tochter(f, '#3f6a5a')
@fp
def t5(): f = Figur(_t(w=.45)); f.striche_gesicht(jung=1).augen().mund(); f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); scheitelhaar(f, '#c99f55', '#ecd08c', seed=9, teil=-26, lang=1.35); f.haar(dict(stirn=47, pony=47, seite=8, hinten=-30, dicke=.05, farbe='#b98f48', breite=9, wild=.1, scheitel=-26, reihen=2, kante=.2), seed=4); return tochter(f, '#5a5f8a')
def zoepfe(f, farbe):
    K = f.kf; S = K.skal; rng = np.random.default_rng(4); st = dict(V=[], T=[], C=[], n=0)
    for sg in (1, -1):
        p0 = K.p(D(sg*104), D(-26), .10)
        for s_ in range(3):
            u = np.linspace(0, 1, 60); w = u*2*np.pi*4.2 + s_*2.094; P = np.stack([p0[0] + sg*S*(.06*np.sin(u*np.pi) + .10*u) + S*.115*np.cos(w), p0[1] - 1.5*S*u, p0[2] + S*(.55*u) + S*.045*np.sin(2*w)], 1); N = np.tile([sg*.5, 0, .86], (60, 1)); band(f, P, N, .25*S, .09*S, None, farbe, rng, st)
    V = np.vstack(st['V']); h = gs(p0[1] - V[:, 1], .3*S, 1.4*S)[:, None]; f.dazu('zoepfe', Teil(V, np.array(st['T']), np.vstack(st['C']), f.nur('Head')*(1 - h*.8) + f.nur('Spine2')*h*.8, kante=.3))

def baum(n):
    m = re.match(r'(t\d)(frau|fahrer)$', n); KLEID[0] = m[2] if m else 'pulli'; f = FP[m[1] if m else n](); p = AUS + n + '.glb'; f.fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(FP))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, repr(e)); print(''.join(traceback.format_exception(e))[-1500:])
