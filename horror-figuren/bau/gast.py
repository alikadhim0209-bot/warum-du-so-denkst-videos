"""Figuren fuer "Das erste Essen bei ihrer Familie": du, lena, mutter, vater, enno, wahr (Ennos wahre Gestalt), kind (Rueckblende), m1..m7 (die Maenner der Fotowand).
Aufruf: MH_DATA=<ordner> python3 bau/gast.py [figur ...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from figur import *
import koepfe
import monster as MO
from alle import kragenring, brille, vollbart, schnauzer, halbglatze, region, sommersprossen, knoepfe, bart, zopf
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/gast-')
K_ = koepfe.k; PI = np.pi; ROT = '#c4202a'

# ------------------------------------------------------------------ Koepfe
R = koepfe.KOEPFE
R['gast.du'] = K_(dict(kopf=[('rund', .75)], kiefer=[('weich', .4), ('breit', .35)], augen=[('mittel', 1.05), ('haengend', .15)], nase=[('knolle', .35), ('kurz', .3)], mund=[('voll', .25)], ohr=('rund', .5), wange=('pausbacken', .5)),
    dict(jung=1, lidform='rund', form='normal', brauen=.062, braue='#8a4a22', nase='knolle', ecken=0, kinn=0, unter=0), dict(haut='#f0c5a6', lippe='#c27a6a', wange='#e79a80'), augen=dict(rp=.15, ri=.43, iris='#4d7a5a', weiss='#f5f0e8'))
R['gast.lena'] = K_(dict(kopf=[('raute', .55), ('schmal', .3)], kiefer=[('spitz', .45)], augen=[('gross', .75), ('mandel', .4)], nase=[('stups', .35), ('schmal', .3)], mund=[('voll', .35), ('breit', .2)], ohr=('klein', .5), wange=('hoch', .8), koerper=('schmal', .5)),
    dict(jung=1, lidform='mandel', form='bogen', brauen=.050, braue='#14101a', nase='punkte', wimpern=3, ecken=0, kinn=0, unter=0), dict(haut='#ecc6ad', lippe='#b85560', wange='#dd8f80'), augen=dict(rp=.14, ri=.44, iris='#3f7d92', weiss='#f6f1ea'))
R['gast.mutter'] = K_(dict(kopf=[('hager', .6), ('lang', .4)], kiefer=[('kantig', .5), ('lang', .2)], augen=['mittel', ('schlupf', .5), ('saecke', .5)], nase=[('gerade', .8), ('gross', .25)], mund=[('duenn', .7), ('runter', .5)], ohr=('lang', .4), wange=[('hohl', .7), ('hoch', .3)], koerper=('schmal', .3)),
    dict(form='gerade', brauen=.040, braue='#6f6a68', lidform='schlupf', nase='fluegel', falten=2, stirn=2, ringe=2, ecken='runter', kinn=0), dict(haut='#d8a284', lippe='#a0625a', wange='#c4755f', ringstark=.62, ring='#6a4458'), augen=dict(rp=.13, ri=.40, iris='#6d8894', weiss='#ebe3d6'))
R['gast.vater'] = K_(dict(kopf=[('breit', .7), ('rund', .35)], kiefer=[('breit', .8), ('doppel', .5)], augen=['klein', ('tief', .5)], nase=[('breit', .7), ('schief', .35)], mund=[('breit', .4), ('duenn', .4)], ohr=('gross', .5), stirn=('wulst', .5), koerper=['fass', 'stiernacken']),
    dict(form='tief', brauen=.10, braue='#7f7468', lidform='schlupf', nase='breit', falten=2, stirn=2, ecken='runter', kinn=0), dict(haut='#c98c70', lippe='#93584c', wange='#bd6852'), augen=dict(rp=.13, ri=.40, iris='#5b7280', weiss='#eae0d0'))
R['gast.enno'] = K_(dict(kopf=[('lang', .9), ('schmal', .4)], kiefer=[('lang', .4), ('fliehend', .5)], augen=[('vorstehend', .55), ('weit', .8)], nase=[('flach', .6), ('schmal', .5)], mund=[('breit', 1.1), ('duenn', .9)], ohr=('anliegend', .8), wange=('hohl', .8), stirn=('hoch', .5)),
    dict(form='hoch', brauen=.020, braue='#7d8480', lidform='zart', nase='punkte', falten=1, ecken='hoch', kinn=0, hohl=1), dict(haut='#b9c0b4', lippe='#7d7f86', wange='#aab3a8', ringstark=.35, ring='#5d6f78', mund='#0c1216'), augen=dict(rp=.20, ri=.36, iris='#a9b6b4', weiss='#dfe2d4', rand='#6f7c78', pupille='#5f6f72'), mund=dict(zahn='#cfd0b8', gross=.8))
R['gast.wahr'] = K_(dict(kopf=[('lang', .9), ('schmal', .4)], kiefer=[('lang', .4), ('fliehend', .5)], augen=[('riesig', .9), ('vorstehend', .7), ('weit', .9)], nase=[('flach', 1.), ('schmal', .6)], mund=[('breit', 1.5), ('duenn', .9)], ohr=('anliegend', .8), wange=('hohl', 1.4), stirn=('hoch', .5)),
    dict(form='hoch', brauen=0, braue='#7d8480', lidform='zart', nase='punkte', ecken=0, kinn=0, lid=0, unter=0, wimpern=0), dict(haut='#93a59c', lippe='#4a555c', ringstark=1., ring='#2f434c', mund='#06090c'), augen=dict(rp=.26, ri=.40, iris='#c9d6cf', weiss='#dfe4d2', rand='#4d5c58', pupille='#26343a', adern=True), mund=dict(zahn='#c9caa8', gross=.7))
R['gast.kind'] = K_(dict(kopf=[('raute', .4), ('rund', .4)], kiefer=[('weich', .5)], augen=[('gross', .6)], nase=('stups', .5), mund=('voll', .3), ohr=('klein', .4), wange=('pausbacken', .5)),
    dict(jung=1, lidform='rund', form='bogen', brauen=.028, braue='#2a2228', nase='punkte', wimpern=1, ecken=0, kinn=0, unter=0), dict(haut='#e6c5b2', lippe='#cc9488', wange='#d99a8c'), augen=dict(rp=.16, ri=.45, iris='#3f7d92'))
FAHL = dict(ringstark=.45, ring='#5a6f86')
R['gast.m1'] = K_(dict(kopf=('oval', .8), kiefer=('kantig', .8), augen='mittel', nase=('gerade', .7), mund=('voll', .3), ohr='klein'), dict(jung=1, form='gerade', brauen=.075, braue='#1c1614', nase='fluegel', ecken=0, kinn='grube', unter=0), dict(haut='#a9b4ba', lippe='#7a7f8c', **FAHL), augen=dict(iris='#8fa0a6'))
R['gast.m2'] = K_(dict(kopf=('lang', .8), kiefer=('spitz', .6), augen=('eng', .6), nase=('haken', .6), mund='duenn', ohr=('abstehend', .8), wange=('hohl', .7)), dict(jung=1, form='kurz', brauen=.045, braue='#b08c50', nase='haken', ecken=0, kinn=0), dict(haut='#b6bdbf', lippe='#83858e', **FAHL), augen=dict(iris='#9aa8b0'))
R['gast.m3'] = K_(dict(kopf=('breit', .7), kiefer=('breit', .7), augen='schlupf', nase=('breit', .8), mund=('voll', .7), ohr=('kurz', .6), koerper='fass'), dict(jung=1, form='tief', brauen=.09, braue='#17110f', nase='breit', ecken=0, kinn=0), dict(haut='#76807f', lippe='#565a62', **FAHL), augen=dict(iris='#7d8a8c'))
R['gast.m4'] = K_(dict(kopf=('dreieck', .8), kiefer=('fliehend', .5), augen=('gross', .5), nase=('lang', .6), mund=('klein', .6), ohr='normal', stirn=('hoch', .6)), dict(jung=1, form='bogen', brauen=.05, braue='#5a3420', nase=1, ecken=0, kinn=0, stirn=1), dict(haut='#aab5b8', lippe='#7c818c', **FAHL), augen=dict(iris='#91a4a4'))
R['gast.m5'] = K_(dict(kopf=('eckig', .8), kiefer=('grube', .7), augen=('epikanthus', .8), nase=('kurz', .5), mund=('breit', .5), ohr=('anliegend', .5), wange=('hoch', .7)), dict(jung=1, lidform='mandel', form='gerade', brauen=.06, braue='#100c0e', nase='punkte', ecken=0, kinn=0), dict(haut='#aeb5a8', lippe='#7d7f80', **FAHL), augen=dict(iris='#7f8c8c'))
R['gast.m6'] = K_(dict(kopf=('birne', .7), kiefer=('doppel', .6), augen=('klein', .5), nase=('knolle', .8), mund=('herz', .5), ohr=('rund', .7), wange=('haengend', .5), koerper='bauch'), dict(jung=1, form='normal', brauen=.055, braue='#7a4a26', nase='knolle', ecken=0, kinn=0), dict(haut='#b3bbbd', lippe='#868891', **FAHL), augen=dict(iris='#94a6b4'))
R['gast.m7'] = K_(dict(kopf=('raute', .8), kiefer=('vor', .6), augen=('haengend', .8), nase=('schief', .7), mund=('schmoll', .6), ohr=('lang', .6), wange=('flach', .7)), dict(jung=1, lidform='haengend', form='angst', brauen=.05, braue='#2c211c', nase='fluegel', ecken=0, kinn=0), dict(haut='#9ca7ab', lippe='#73788a', **FAHL), augen=dict(iris='#8a9a9c'))

# ------------------------------------------------------------------ Bauhelfer
def knubbel(p, b, h, t, e=.45, farbe='#555', rot=None, nu=22, nv=14):
    s = lambda x: np.sign(x)*np.abs(x)**e; V = []; T = []
    for j in range(nv + 1):
        v = -PI/2 + PI*j/nv
        for i in range(nu): a = 2*PI*i/nu; V.append((b/2*s(np.cos(v))*s(np.cos(a)), h/2*s(np.sin(v)), t/2*s(np.cos(v))*s(np.sin(a))))
    for j in range(nv):
        for i in range(nu): a, c, d, f = j*nu+i, j*nu+(i+1) % nu, (j+1)*nu+i, (j+1)*nu+(i+1) % nu; T += [(a, d, c), (c, d, f)]
    V = np.array(V); V = V if rot is None else V @ np.asarray(rot).T; return V + np.asarray(p, float), np.array(T), np.tile(hexc(farbe), (len(V), 1))
def hausschuhe(f, farbe=ROT):
    """Rote Filzpantoffeln: dicke runde Huelle um den Fuss, helle Sohle, Wollrand oben. Sitzt fest am Fuss, die Spitze geht mit den Zehen mit."""
    y0 = f.V[f.W0[:, [f.names.index('mixamorig:' + s + 'ToeBase') for s in ('Left', 'Right')]].sum(1) > .5][:, 1].min()
    f.weg |= set(np.where(region(f, 'Foot', 'ToeBase', ab=.7))[0].tolist())
    for s in ('Left', 'Right'):
        m = region(f, s + 'Foot', s + 'ToeBase', ab=.5); P = f.V[m]; x = (P[:, 0].min() + P[:, 0].max())/2; zv, zh = P[:, 2].max() + .10, P[:, 2].min() - .10; b = np.ptp(P[:, 0]) + .24; an = f.g(s + 'Foot'); L = zv - zh; ny = 13; na = 36; kf, kt = f.nur(s + 'Foot'), f.nur(s + 'ToeBase'); zt = f.g(s + 'ToeBase')[2]
        V = []; W = []; C = []; T = []
        fo = lambda a: (np.sin(a)*b/2*(.86 + .14*np.cos(a - .4)), (zv + zh)/2 + np.cos(a)*L/2)
        oben = lambda z: y0 + np.interp(z, [zh, zh + .3*L, zh + .5*L, zv - .12*L, zv], [1.02, .98, .95, .56, .34])
        def ring(k, y, fa, sch=1.):
            for i in range(na):
                a = 2*PI*i/na; px, pz = fo(a); pz = (zv + zh)/2 + (pz - (zv + zh)/2)*k; V.append((x + px*k*sch, y(pz) if callable(y) else y, pz)); w = np.clip((pz - zt)/.35 + .5, 0, 1); W.append(kf*(1 - w) + kt*w); C.append(hexc(fa))
        ring(0.02, y0 - .13, '#e9dfcb'); ring(.94, y0 - .13, '#e9dfcb'); ring(1.0, y0 - .06, '#d9cbb0'); ring(1.0, y0 + .02, '#d9cbb0'); ring(1.02, y0 + .03, farbe); ring(1.05, y0 + .18, farbe)
        for u in (.35, .6, .8): ring(1.05 - .16*u**2.2, (lambda u: lambda z: y0 + .18 + (oben(z) - y0 - .18)*u)(u), farbe)
        # Einstieg hinten, geschlossene Kappe vorn
        n0 = len(V)//na
        for q in range(1, 5):
            for i in range(na):
                a = 2*PI*i/na; px, pz = fo(a); zc = an[2] + .05; k = 1 - .16*.64 - .10; u = q/4; X = np.array([px*.86, 0, pz]); ex = np.array([np.sin(a)*b*.36, 0, zc + np.cos(a)*L*.235]); e = X*(1 - u) + ex*u; z = e[2]; yy = oben(z) + .10*np.sin(PI*u*.5) if z < zc + L*.235 else oben(z) + .07*u; V.append((x + e[0], yy, z)); w = np.clip((z - zt)/.35 + .5, 0, 1); W.append(kf*(1 - w) + kt*w); C.append(hexc('#f0e6d4' if q == 4 else farbe))
        for i in range(na): a = 2*PI*i/na; V.append((x + np.sin(a)*b*.33, y0 + .62, an[2] + .05 + np.cos(a)*L*.21)); W.append(kf); C.append(hexc('#e6d9c2'))
        r = len(V)//na
        for j in range(r - 1):
            for i in range(na): q, c, d, e = j*na+i, j*na+(i+1) % na, (j+1)*na+i, (j+1)*na+(i+1) % na; T += [(q, c, d), (c, e, d)]
        V, T = np.array(V), np.array(T); nn = normalen(V, T); T = T[:, ::-1] if ((V - V.mean(0))*nn).sum() < 0 else T
        f.dazu('hausschuh', Teil(V, T, np.array(C), np.array(W), kante=.9))
def vollbart2(f, farben, dicht=520, grund=None):
    """grund: dunkle geschlossene Flaeche unter den Haaren (breite, dicht liegende Striche), damit der Bart auch nachts ein Bart bleibt und keine Kratzer."""
    def drin(x, y): return not ((abs(x) < .28 and 6.45 < y < 6.71) or (abs(x) < .32 and y > 6.84) or (abs(x) >= .32 and y > 6.60 + (abs(x) - .32)*1.35) or (abs(x) > .30 and y < 6.10 + (abs(x) - .30)*1.35))
    rng = np.random.default_rng(11)
    if grund:
        for y in np.arange(6.13, 6.92, .034):
            for x in np.arange(-.56, .561, .05):
                x2 = x + .025*(int(round(y*100)) % 2)
                if drin(x2, y) and drin(x2, y - .03): f.st.strich([(x2, y + .01), (x2*1.01, y - .03), (x2*1.03, y - .07)], .085, grund, 5, 'voll', heben=.008)
    for i in range(dicht):
        x = rng.uniform(-.56, .56); y = rng.uniform(6.10, 6.92)
        if not drin(x, y): continue
        f.st.strich([(x, y), (x*1.01, y - .045), (x*1.04, y - .095)], .024, farben[i % len(farben)], 5, 'ende', heben=.014 + .008*(i % 3))
def brille2(f, farbe):
    """Runde Brille, die sitzt: Glaeser knapp vor dem Auge, Steg auf dem Nasenruecken, Buegel an der Schlaefe entlang hinter das Ohr."""
    ks = f.kopf; V = []; T = []; n0 = f.V[f.V[:, 1] > f.g('Head')[1] - .5]
    def rohr(P, r):
        o = len(V); P = np.array(P); n = len(P); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); u = np.array([.13, .2, 1.])
        for i in range(n):
            a = np.cross(tg[i], u); a /= np.linalg.norm(a); b = np.cross(tg[i], a)
            for k in range(6): V.append(P[i] + r*(a*np.cos(k*np.pi/3) + b*np.sin(k*np.pi/3)))
        for i in range(n-1):
            for k in range(6): a, b = o+i*6+k, o+i*6+(k+1) % 6; T.extend([(a, b, a+6), (b, b+6, a+6)])
    haut = f.V[gruppe('body')]; E = [f.V[gruppe(g)] for g in ('helper-l-eye', 'helper-r-eye')]; OH = [haut[np.unique(np.where((haut[:, 0]*s > 0) & (haut[:, 1] > E[0].mean(0)[1] - .45*ks) & (haut[:, 1] < E[0].mean(0)[1] + .35*ks))[0])] for s in (1, -1)]
    def vorn(x, y, r=.05): q = haut[(abs(haut[:, 0] - x) < r*ks) & (abs(haut[:, 1] - y) < r*ks)]; return q[:, 2].max() if len(q) else -9
    W = []
    for e in E:
        c = e.mean(0); R = np.ptp(e[:, 0])/2*1.62; sx = np.sign(c[0]); t = np.linspace(0, 2*np.pi, 33); zr = max(e[:, 2].max() + .035*ks, max(vorn(c[0] + R*np.cos(a), c[1] - .05 + R*np.sin(a)) for a in t[::2] if abs(np.cos(a)) < .45) - .015*ks)
        kr = lambda a: .16*max(0., np.cos(a)*sx)**1.5*ks     # aussen folgt der Rand der Rundung des Gesichts
        rohr([(c[0] + sx*.02 + R*np.cos(a)*1.05, c[1] - .05 + R*np.sin(a), zr - kr(a)) for a in t], .022*ks)
        x0 = c[0] + sx*(.02 + R*1.05); s = 0 if sx > 0 else 1; seite = OH[s]; ohr = seite[np.argmax(abs(seite[:, 0]))]; zo = ohr[2]; yo = c[1] + .05*ks
        P = [np.array([x0, c[1] + .03, zr - kr(0 if sx > 0 else np.pi)])]
        for u in (.12, .3, .5, .7, .88, 1.0):
            z = P[0][2]*(1 - u) + (zo - .02*ks)*u; q = haut[(abs(haut[:, 2] - z) < .09*ks) & (abs(haut[:, 1] - yo) < .07*ks) & (haut[:, 0]*sx > 0)]; xh = (abs(q[:, 0]).max() if len(q) else abs(x0)) if u < .6 else abs(P[-1][0]) + .012*ks; P.append(np.array([sx*(xh + .022*ks), yo + .03*np.sin(u*3)*ks, z]))
        P.append(P[-1] + np.array([-sx*.02, -.10, -.10])*ks); P.append(P[-1] + np.array([-sx*.03, -.16, -.03])*ks); rohr(P, .019*ks); W.append((c[0] - sx*(R*1.03 - .02), c[1], zr))
    y = W[0][1] + .02*ks; zn = vorn(0, y, .06) + .018*ks; rohr([(W[0][0], y - .02, W[0][2]), (W[0][0]*.45, y + .03*ks, max(zn, W[0][2]*.5 + zn*.5)), (0, y + .035*ks, max(zn, W[0][2])), (W[1][0]*.45, y + .03*ks, max(zn, W[1][2]*.5 + zn*.5)), (W[1][0], y - .02, W[1][2])], .022*ks)
    return f.an('Head', (np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))), name='brille') and f
def flechten(f, farbe, l=8):
    K = f.kf; S = K.skal
    for s in (1, -1):
        p = K.p(np.radians(104*s), np.radians(-16), .10); n = l; kn = 'Head'
        for i in range(n): u = i/(n - 1); f.an(kn, knubbel(p + np.array([s*(.05 + .05*np.sin(u*2.2)) + .05*(-1)**i, -.21*i, -.02 + .05*i])*S, (.27 - .09*u)*S, .30*S, (.25 - .08*u)*S, .85, farbe, nu=12, nv=8), name='zopf', kante=.7)
        e = p + np.array([s*.09, -.21*n + .02, .05*n - .02])*S; f.an(kn, knubbel(e, .17*S, .10*S, .17*S, .8, '#3b4a5c', nu=12, nv=8), name='gummi', kante=.7); f.an(kn, knubbel(e + np.array([0, -.15, 0])*S, .13*S, .26*S, .13*S, .9, farbe, nu=12, nv=8), name='zopf', kante=.7)
def muschelkette(f):
    P = f.teile['kleidung'][-1].V; c = f.g('Neck'); L = []
    for a in np.linspace(-1.15, 1.15, 15): x = np.sin(a)*.62; y = c[1] - .05 - .62*np.cos(a)**1.6*1.0; q = P[(abs(P[:, 0] - x) < .22) & (abs(P[:, 1] - y) < .22)]; z = q[:, 2].max() + .05 if len(q) else c[2] + .7; L.append((x, y, z))
    f.an('Spine2', MO._rohr(np.array(L), .017, hexc('#d8c08a'), 6), name='kette', kante=.4); m = np.array(L[7]) + [0, -.13, .05]; V = [tuple(m + [0, .13, 0])]; T = []; C = [hexc('#f3e6d4')]
    for i in range(13): a = -1.05 + 2.1*i/12; r = .24*(1 + .05*(-1)**i); V.append((m[0] + np.sin(a)*r, m[1] + .13 - np.cos(a)*r, m[2] + .035*np.cos(a*1.3) + .012*(-1)**i)); C.append(hexc('#f3e6d4' if i % 2 else '#d9a99a'))
    for i in range(12): T += [(0, i + 1, i + 2)]
    f.an('Spine2', (np.array(V), np.array(T), np.array(C)), name='muschel', kante=.8)
def schuerze(f, farbe, saum):
    """Latzschuerze als eigenes Tuch: glatt ueber Brust und Schoss gelegt, geht mit den Beinen mit. Dazu Traeger um den Hals und Bindeband."""
    TV = np.vstack([t.V for t in f.teile['kleidung']]); TW = np.vstack([t.W for t in f.teile['kleidung']]); h = f.g('Hips')[1]; o = f.g('Neck')[1]; yo, yt, yu = o - 1.35, h + .45, h - 3.1; ny, nx = 40, 22; V = []; W = []; C = []; m0 = TV[:, 2] > 0; Q, QW = TV[m0], TW[m0]
    for j in range(ny + 1):
        y = yo + (yu - yo)*j/ny; b = np.interp(-y, [-yo, -yt - .25, -yt, -yu], [.62, .74, 1.18, 1.30])
        for i in range(nx + 1):
            x = b*(i/nx*2 - 1); d = np.hypot(Q[:, 0] - x, (Q[:, 1] - y)*.8); k = np.argsort(d)[:24]; V.append([x, y, np.percentile(Q[k, 2], 80)]); W.append(QW[k].mean(0)); C.append(hexc(saum) if j >= ny - 2 or (j < 2) else hexc(farbe))
    V = np.array(V).reshape(ny + 1, nx + 1, 3); W = np.array(W).reshape(ny + 1, nx + 1, -1)
    for _ in range(10):
        for A in (V[..., 2:3], W): B = np.pad(A, ((1, 1), (1, 1), (0, 0)), 'edge'); A[:] = np.maximum(A, 0)*.4 + .15*(B[2:, 1:-1] + B[:-2, 1:-1] + B[1:-1, 2:] + B[1:-1, :-2])
    V[..., 2] += .13 + .03*np.sin(np.linspace(-9, 9, nx + 1))[None]*np.linspace(0, 1, ny + 1)[:, None]; W /= W.sum(-1, keepdims=True); n = (ny + 1)*(nx + 1); P = V.reshape(-1, 3); T = []
    for j in range(ny):
        for i in range(nx): a = j*(nx+1)+i; b_ = a+nx+1; T += [(a, b_, a+1), (a+1, b_, b_+1)]
    hin = P - [0, 0, .05]; T = np.array(T); T2 = T[:, ::-1] + n; f.dazu('schuerze', Teil(np.vstack([P, hin]), np.vstack([T, T2]), np.vstack([C, C]), np.vstack([W.reshape(n, -1)]*2), kante=.9))
    for s in (1, -1):
        L = [V[0, nx if s > 0 else 0] + [-.05*s, 0, .02]]
        for u in (.3, .6, .85): q = L[0]*(1 - u) + np.array([.62*s, o + .02, .15])*u; d = np.hypot(Q[:, 0] - q[0], Q[:, 1] - q[1]); k = np.argsort(d)[:12]; q[2] = max(q[2]*.3, np.percentile(Q[k, 2], 85)) + .06; L.append(q)
        L.append(np.array([.60*s, o + .12, -.25])); f.an('Spine2', MO._rohr(kurve(np.array(L), 16), .055, hexc(saum), 6), name='traeger', kante=.7)
def narbenhand(f):
    """Alte Netzschnitte quer ueber Handruecken und Finger."""
    for s in ('Left', 'Right'):
        h = f.g(s + 'Hand'); F_ = f.g(s + 'HandMiddle1') - h; l = np.linalg.norm(F_); F_ /= l; X = f.g(s + 'HandIndex1') - f.g(s + 'HandPinky1'); X -= F_*(X @ F_); X /= np.linalg.norm(X); N = np.cross(F_, X); N = N if N[1] > 0 else -N; w = f.W0[:, f.names.index('mixamorig:' + s + 'Hand')] > .4; Q = f.V[w]; rng = np.random.default_rng(3 if s == 'Left' else 5)
        for i in range(6):
            u0 = rng.uniform(.25, .9); sch = rng.uniform(-.18, .18); L = []
            for x in np.linspace(-.24, .24, 7): p = h + F_*l*(u0 + sch*x*4) + X*x; d = Q - p; dd = np.linalg.norm(d - np.outer(d @ N, N), axis=1); k = np.argsort(dd)[:9]; L.append(p + N*((Q[k] @ N).max() - p @ N + .006))
            f.an(s + 'Hand', MO._rohr(np.array(L), .013, hexc(['#e6b9a2', '#9a4f44', '#dba48e'][i % 3]), 5), name='narbe', kante=0)
def nass(f, farbe):
    """Dunkle Wasserstellen am Kragen und an den Schultern, langsam auslaufend."""
    o = f.g('Neck')[1]; c = hexc(farbe)
    for t in f.teile['kleidung']:
        y = t.V[:, 1]; a = np.arctan2(t.V[:, 0], t.V[:, 2]); w = np.clip((y - (o - 1.5 + .35*np.sin(a*5) + .25*np.sin(a*11 + 1)))/.5, 0, 1)[:, None]; t.C = t.C*(1 - w*.8) + c*w*.8
def seepocken(f, n, seed=2, kn=('Spine', 'Spine1', 'Spine2', 'Shoulder', 'Arm', 'ForeArm', 'Hand', 'Neck'), gr=1.):
    rng = np.random.default_rng(seed); T = koerper(); W = f.W; Nn = f.Nk; m = np.where(region(f, *kn, ab=.6))[0]; m = m[np.isin(m, np.unique(T))]; zen = rng.choice(m, 14)
    for i in range(n):
        z = zen[i % 14]; d = np.linalg.norm(f.V[m] - f.V[z], axis=1); k = m[np.argsort(d)[min(len(d) - 1, int(rng.exponential(30)))]]; p, N = f.V[k], Nn[k]; r = rng.uniform(.05, .13)*gr; u = np.cross(N, [.3, 1, .2]); u /= np.linalg.norm(u); v = np.cross(N, u); q = 9; V = []; C = []; T_ = []
        for (rr, hh, fa) in ((1., -.02, '#8f9a90'), (.86, .35, '#c9cbb8'), (.55, .95, '#e0dcc6'), (.38, 1.0, '#a9a894'), (.30, .55, '#1a1d1e')):
            for j in range(q): a = 2*PI*j/q; w = 1 + .12*np.sin(j*2.6 + i); V.append(p + (u*np.cos(a) + v*np.sin(a))*r*rr*w + N*r*hh); C.append(hexc(fa))
        for g in range(4):
            for j in range(q): a, b = g*q+j, g*q+(j+1) % q; T_ += [(a, b, a+q), (b, b+q, a+q)]
        f.dazu('pocke', Teil(np.array(V), np.array(T_), np.array(C), np.tile(W[k], (len(V), 1)), kante=.4))
def tang(f, n, seed=5):
    rng = np.random.default_rng(seed); m = np.where(region(f, 'Shoulder', 'Spine2', 'Neck', 'Arm', ab=.6) & (f.Nk[:, 1] > .1))[0]
    for i in range(n):
        k = rng.choice(m); p = f.V[k] + f.Nk[k]*.03; l = rng.uniform(1.0, 3.0); L = []; out = f.Nk[k]*[1, 0, 1]; out /= max(1e-6, np.linalg.norm(out)); br = rng.uniform(.05, .11); V = []; T_ = []; C = []
        for j in range(12): u = j/11; q = p + out*(.10*np.sin(u*2.6)) + np.array([.07*np.sin(u*8 + i), -l*u, .05*np.sin(u*6 + i*2)]); s = np.cross(out, [0, 1, 0]); w = br*(1 - u**2)*(1 + .3*np.sin(u*19 + i)); V += [q - s*w, q + s*w]; C += [hexc('#2a3a20')*(.7 + .5*rng.uniform())]*2
        for j in range(11): a = 2*j; T_ += [(a, a+1, a+2), (a+1, a+3, a+2)]
        V = np.array(V); T_ = np.array(T_); T_ = np.vstack([T_, T_[:, ::-1] + len(V)]); V = np.vstack([V, V - out*.012]); C = C + C
        f.dazu('tang', Teil(np.array(V), np.array(T_), np.array(C), np.tile(f.W[k], (len(V), 1)), kante=.3))

# ------------------------------------------------------------------ Figuren
def du(strasse=False):
    f = Figur(dict(id='gast.du', name='Du', kopf=1.08, makro=dict(gender=1, age=.47, muscle=.46, weight=.52, height=.54)))
    f.striche_gesicht().augen().mund(zahn='#f5efe0'); vollbart2(f, ['#6c361b', '#784021', '#5c2c17', '#844826'], 760, grund='#602f19')
    f.haar(dict(pony=22, seite=-4, hinten=-30, farbe='#b4602c', wild=1.2, dicke=.15, breite=15, scheitel=24, reihen=3, stirn=38, bausch=.6), 5); brille2(f, '#1d2126')
    f.kleid('toigo_wool_pants', ['#565962']); f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Hips', 'Arm', 'ForeArm', ab=.55) & (V[:, 1] > f.g('Hips')[1] - .35) & (V[:, 1] < f.g('Neck')[1] - .02), .19, '#3a7a54', glatt=4, falten=.03, mu=['karo', '#e6d9ae', 1.6]); kragenring(f, '#2a5a40', .30, .16, .50, .72)
    knoepfe(f, '#efe6cc', 5, einreihig=True)
    if strasse: f.kleid('shoes03', ['#3a2a20'])
    else: hausschuhe(f)
    f.fertig(AUS + ('dustr' if strasse else 'du') + '.glb')
def lena():
    f = Figur(dict(id='gast.lena', name='Lena', kopf=1.08, makro=dict(gender=0, age=.45, muscle=.42, weight=.34, height=.50)))
    sommersprossen(f); f.striche_gesicht().augen().mund(zahn='#f7f3e8'); f.haar(dict(pony=20, seite=-14, hinten=-34, farbe='#15121c', wild=1.3, dicke=.13, breite=13, scheitel=-30, reihen=3, stirn=36, langvorn=.15, lang=.12), 9)
    f.kleid('toigo_wool_pants', ['#4a3038']).kleid('toigo_ankle_boots_female', ['#2b2224']).kleid('toigo_fisherman_sweater', ['#e4dcc6'], lift=.10, falten=.04); kragenring(f, '#d6ccb2', .22, .06, .54, .70); muschelkette(f); f.fertig(AUS + 'lena.glb')
def mutter():
    f = Figur(dict(id='gast.mutter', name='Mutter', kopf=1.07, makro=dict(gender=0, age=.68, muscle=.45, weight=.42, height=.52)))
    f.striche_gesicht().augen().mund(zahn='#e8dfc8'); GR = '#8d9096'; f.haar(dict(pony=34, seite=-8, hinten=-36, farbe=GR, wild=.5, dicke=.10, breite=14, scheitel=0, reihen=3, stirn=40), 6); flechten(f, GR)
    f.kleid('toigo_wool_pants', ['#2e3440']).kleid('toigo_flats', ['#241c1e']).kleid('toigo_fisherman_sweater', ['#31506b'], lift=.10, falten=.04); kragenring(f, '#27425a', .20, .06, .56, .72); schuerze(f, '#d9d3c4', '#8a3a3e'); f.fertig(AUS + 'mutter.glb')
def vater():
    f = Figur(dict(id='gast.vater', name='Vater', kopf=1.04, makro=dict(gender=1, age=.74, muscle=.68, weight=.72, height=.56)))
    f.striche_gesicht().augen().mund(zahn='#ddd2b4'); halbglatze(f, '#8b8478'); bart(f, '#7f7468'); narbenhand(f)
    f.kleid('toigo_wool_pants', ['#3a3f38']).kleid('shoes03', ['#241a16']).kleid('toigo_fisherman_sweater', ['#5d2f2a'], lift=.10, falten=.05); kragenring(f, '#4a2522', .30, .06, .60, .80); f.fertig(AUS + 'vater.glb')
def _anzug(f, a='#262c30', b='#3c4a4c', c='#c4c7b8'):
    f.kleid('male_elegantsuit01', [a, c, b]) if False else f.kleid('toigo_male_suit_3', [a, c, b])
def enno():
    f = Figur(dict(id='gast.enno', name='Enno', kopf=1.0, strecken=dict(Neck=1.35, Arm=1.12, ForeArm=1.16, UpLeg=1.10, Leg=1.12, Hand=1.12), makro=dict(gender=1, age=.66, muscle=.42, weight=.26, height=.92)))
    f.striche_gesicht(); f.augen().mund(); f.haar(dict(pony=44, seite=-22, hinten=-46, langvorn=.15, lang=.55, farbe='#1f2829', wild=.45, dicke=.045, breite=9, scheitel=-22, reihen=3, stirn=46, bausch=.05), 3)
    f.kleid('shoes03', ['#14181a']); _anzug(f, '#2a383e', '#3c4d50', '#a3aba0'); nass(f, '#0d1214'); f.fertig(AUS + 'enno.glb')
def wahr():
    f = Figur(dict(id='gast.wahr', name='Enno wahr', kopf=1.12, strecken=dict(Neck=2.1, Arm=1.75, ForeArm=2.0, UpLeg=1.3, Leg=1.5, Hand=1.6), makro=dict(gender=1, age=.7, muscle=.30, weight=.10, height=1.)))
    h = MO.Haft(f); f.striche_gesicht(); f.augen(r=1.25, adern=True).mund(); rng = np.random.default_rng(3)
    # Kiemenspalten am Hals, aufgerissene Mundwinkel, Reihen kleiner Zaehne
    for s in (1, -1):
        MO.spalt(h, [(.26*s, 6.60), (.40*s, 6.70), (.52*s, 6.88), (.57*s, 7.04)], .17, 26, rng, l=.10)
        for k in range(5): y = 7.62 + .07*k; f.st.strich([(s*(.40 - .03*k), y), (s*(.48 - .03*k), y + .03), (s*(.55 - .04*k), y + .01)], .018, '#3f5059', 14, 'mitte', heben=.012)
    for i in range(70):   # feine Risse und Adern unter der Haut
        x = rng.uniform(-.55, .55); y = rng.uniform(6.2, 8.0); f.st.strich([(x, y), (x + rng.normal(0, .05), y + .06), (x + rng.normal(0, .08), y + .13)], .010, ['#55686c', '#6f8284', '#3f5054'][i % 3], 7, 'mitte', heben=.006)
    MO.kiefer_haengt(f, .25)
    for k in ('kiefer', 'schrei'): f.M[k] = f.M[k]
    f.haar(dict(pony=40, seite=-26, hinten=-50, langvorn=1.0, lang=1.9, farbe='#161d1e', wild=1.5, dicke=.045, breite=9, scheitel=-22, reihen=2, stirn=48, bausch=.05, luecke=26), 3)
    _anzug(f, '#1b2124', '#2a3536', '#8f9689'); nass(f, '#0a0e10'); seepocken(f, 190); seepocken(f, 40, 8, ('Head', 'Neck'), .8); tang(f, 34); f.fertig(AUS + 'wahr.glb')
def kind():
    f = Figur(dict(id='gast.kind', name='Kind', kopf=1.10, makro=dict(gender=.15, age=.19, muscle=.4, weight=.45, height=.46)))
    f.striche_gesicht().augen().mund(zahn='#f8f4ea', gross=.9); f.haar(dict(pony=16, seite=-12, hinten=-38, farbe='#15121c', wild=.8, dicke=.10, breite=13, reihen=3, stirn=36, lang=.5, langvorn=.4), 6)
    f.kleid('toigo_wool_pants', ['#4a5a78']).kleid('shoes05', ['#8a3f3a', '#ece6da']).kleid('toigo_fisherman_sweater', ['#c98a3c'], lift=.09); f.fertig(AUS + 'kind.glb')
def _mann(n, makro, haar, oben, hose, bart_=None, br=None, seed=1):
    f = Figur(dict(id=f'gast.m{n}', name=f'Mann {n}', kopf=1.06, makro=dict(gender=1, **makro))); f.striche_gesicht().augen().mund(zahn='#d8d8c8'); f.haar({'wild': .8, **haar}, seed)
    if bart_: vollbart2(f, bart_, 300)
    if br: brille(f, br)
    f.kleid('toigo_wool_pants', [hose]); art, fa = oben[0], oben[1]; f.kleid(art, [fa] if isinstance(fa, str) else fa, lift=.08)
    if len(oben) > 2: kragenring(f, oben[2], .22, .08, .56, .72)
    hausschuhe(f); f.fertig(AUS + f'm{n}.glb')
def m1(): _mann(1, dict(age=.46, muscle=.6, weight=.38, height=.6), dict(pony=30, seite=0, hinten=-26, farbe='#191416', dicke=.10, scheitel=20), ('toigo_fisherman_sweater', '#3b4b63', '#2f3d52'), '#2c2f38', seed=2)
def m2(): _mann(2, dict(age=.5, muscle=.4, weight=.2, height=.72), dict(pony=12, seite=-22, hinten=-44, lang=.7, langvorn=.4, farbe='#b7965a', dicke=.07), ('elvs_crude_t-shirt_male', '#6d7d4e'), '#4b3f36', seed=3)
def m3(): _mann(3, dict(age=.48, muscle=.6, weight=.7, height=.5), dict(pony=40, seite=6, hinten=-20, farbe='#120e10', dicke=.07, breite=12), ('namuhekam_male_polo_shirt', '#8a8f98'), '#23272e', bart_=['#120e10', '#1f1a1c'], seed=4)
def m4(): _mann(4, dict(age=.6, muscle=.35, weight=.3, height=.56), dict(pony=48, seite=-6, hinten=-34, farbe='#5a3a26', dicke=.09, stirn=52), ('toigo_fisherman_sweater', '#6b5a78', '#584a64'), '#3c4146', br='#2a2320', seed=5)
def m5(): _mann(5, dict(age=.42, muscle=.5, weight=.34, height=.48), dict(pony=10, seite=-10, hinten=-32, farbe='#0e0b10', dicke=.12, wild=.4), ('elvs_crude_t-shirt_male', '#a85a3a'), '#2f3a46', seed=6)
def m6(): _mann(6, dict(age=.5, muscle=.35, weight=.85, height=.52), dict(pony=24, seite=-4, hinten=-30, farbe='#7d4c28', dicke=.17, breite=14, wild=1.4), ('toigo_fisherman_sweater', '#4a6b5a', '#3c594a'), '#40382f', seed=7)
def m7(): _mann(7, dict(age=.44, muscle=.42, weight=.28, height=.66), dict(pony=6, seite=-16, hinten=-38, farbe='#2f2420', dicke=.11, langvorn=.3, wild=1.2), ('namuhekam_male_polo_shirt', '#b8a24a'), '#30343c', seed=8)
ALLE = dict(du=du, dustr=lambda: du(True), lena=lena, mutter=mutter, vater=vater, enno=enno, wahr=wahr, kind=kind, m1=m1, m2=m2, m3=m3, m4=m4, m5=m5, m6=m6, m7=m7)
if __name__ == '__main__':
    for x in sys.argv[1:] or ALLE: ALLE[x](); print(x, os.path.getsize(AUS + x + '.glb')//1024, 'KB', flush=True)
