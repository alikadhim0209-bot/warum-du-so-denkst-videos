"""Figuren fuer "Er will etwas abholen, das ich erst morgen verliere" (fundbuero).
Aufruf: MH_DATA=<ordner> python3 bau/fundbuero.py [nele fremder ruth reisender]  ->  web/modelle/fb-<name>.glb
Beim Fremden passen die Teile nicht zusammen: rechte Hand gross, alt, behaart; linke Hand schmal, jung, gruener Lack (Ruths Hand); ein Auge braun, eines hellblau."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fundbuero_naehen import *
from fundbuero_naehen import _platte_glatt
import koepfe, figur as _fig
from koepfe import k
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/fb-')
GRUEN, GRUENR = '#1f5a3c', '#2f7a52'
LINKS = {'an': False}
def _nagel(P, N, W, q, farbe, rand):   # gruener Lack nur an Ruths Hand
    if LINKS['an'] and np.asarray(P)[:, 0].mean() > 0: farbe, rand = hexc(GRUEN), hexc(GRUENR)
    return _platte_glatt(P, N, W, q, farbe, rand)
_fig.nagelplatte = _nagel
koepfe.KOEPFE.update({
 'fundbuero.nele': k(dict(kopf=[('dreieck', .45), ('oval', .35)], kiefer=[('spitz', .30), ('kurz', .25)], augen=[('gross', .72), ('mandel', .18)], nase=[('kurz', .30), ('schmal', .35)], mund=[('voll', .55), ('herz', .20)], ohr=('klein', .6), wange=('hoch', .45), stirn=('niedrig', .30), koerper=('schmal', .4)),
    dict(jung=1, form='normal', brauen=.036, braue='#94692f', lidform='rund', nase='fluegel', wimpern=4, ecken=0, kinn=0, unter=.007), dict(haut='#eec39c', lippe='#c4625c', wange='#ecae8c', ringstark=0), augen=dict(rp=.15, ri=.46, iris='#7a5a2a', rand='#3a2712')),
 'fundbuero.fremder': k(dict(kopf=[('lang', .40), ('schmal', .55)], kiefer=[('lang', .35), ('kantig', .35)], augen=[('mittel', .75), ('tief', .35)], nase=[('gerade', .55), ('schmal', .70), ('lang', .20)], mund=[('duenn', .55), ('breit', .35)], ohr=('anliegend', .8), wange=[('hoch', .60), ('hohl', .35)], stirn=('hoch', .15), koerper=[('schmal', .95)]),
    dict(form='gerade', brauen=.040, braue='#57525a', lidform='zart', nase='gerade', falten=1, ringe=1, stirn=0, ecken=0, kinn=0, hohl=.8), dict(haut='#cfb199', lippe='#9a645e', ringstark=.42, ring='#6d5566', wange='#cfae9e'), augen=dict(rp=.12, ri=.42, iris='#5a3418', rand='#1d120c'), mund=dict(zahn='#efe9da')),
 'fundbuero.ruth': k(dict(kopf=[('rund', .85)], kiefer=[('weich', .7), ('doppel', .35)], augen=[('mittel', .8), ('haengend', .3)], nase=[('knolle', .45), ('kurz', .3)], mund=[('breit', .5), ('hoch', .5)], ohr=('rund', .6), wange='pausbacken', koerper='birne'),
    dict(form='bogen', brauen=.045, braue='#7a675a', lidform='schlupf', nase='knolle', falten=2, ecken='hoch', kinn=0), dict(haut='#e9bfa4', lippe='#b0525a', wange='#dd8d78', nagel=GRUEN, nagelrand=GRUENR), augen=dict(rp=.14, ri=.44, iris='#7fb3dc', rand='#3d6488')),
 'fundbuero.reisender': k(dict(kopf=[('eckig', .7)], kiefer='breit', augen='klein', nase='gross', mund='breit', ohr=('abstehend', .9), koerper=['v', ('stiernacken', .5)]),
    dict(form='tief', brauen=.07, braue='#4a3a2c', lidform='normal', nase='breit', falten=1, ecken=0, kinn=0), dict(haut='#a9704d')),
})
FB = {}
def fb(fn): FB[fn.__name__] = fn; return fn
def neuhaut(f):   # nach dem Verformen der Haende
    f.Nk = normalen(f.V, _fig.koerper()); f.Ng = f.glatte_normalen()
def handmass(f, s, gr, quer):   # Hand samt Fingergelenken um das Handgelenk skalieren: gr = Laenge, quer = Dicke und Breite
    kn = [i for i, n in enumerate(f.kn) if s + 'Hand' in n]; w = f.W[:, kn].sum(1)[:, None]; h = np.asarray(f.g(s + 'Hand'), float); r = np.asarray(f.g(s + 'HandMiddle1'), float) - h; r /= np.linalg.norm(r)
    def m(P): d = P - h; l = (d @ r)[..., None]*r; return h + l*gr + (d - l)*quer
    f.V = f.V*(1 - w) + m(f.V)*w
    for n in list(f.J):
        if s + 'Hand' in n: f.J[n] = [m(np.asarray(p, float)) for p in f.J[n]]
def fuell(f, m, ab, farbe, **w): f.huelle(m, ab, farbe, **w); return f.teile['kleidung'][-1]
def auf_flaeche(f, X, Y, farbe, h, kante, name, basis):   # Streifen auf den Stoff legen
    n, m = X.shape; V = []; W = []; T = []; A = np.vstack([b.V for b in basis]); WW = np.vstack([b.W for b in basis])
    for i in range(n):
        for j in range(m): x, y = X[i, j], Y[i, j]; g = np.exp(-((A[:, 0] - x)**2 + (A[:, 1] - y)**2)/.16**2)*(A[:, 2] > .15) + 1e-30; V.append((x, y, (A[:, 2]*g).sum()/g.sum() + h[i][j])); W.append(WW[np.argmin(((A - V[-1])**2).sum(1))])
    for i in range(n - 1):
        for j in range(m - 1): a = i*m + j; T += [(a, a+1, a+m), (a+1, a+m+1, a+m)]
    return f.dazu(name, Teil(np.array(V), T, hexc(farbe), np.array(W), kante=kante))
def hose(f, farbe, ab, bis=.95, weit=.10):
    t = fuell(f, lambda V: region(f, 'UpLeg', 'Leg', 'Hips', ab=.6) & (V[:, 1] > V[:, 1].min() + bis), lambda P: ab + weit*gs(P[:, 1], f.g('Hips')[1] - 2, f.V[:, 1].min() + 1), farbe, glatt=6, falten=.015); glatt_n(t, 5); return t

def scheitelhaar(f, farbe, hell, seed=3, teil=-30, lang=1.55, ohr=-1):
    """schulterkurzes Haar mit Seitenscheitel: Straehnen laufen vom Scheitel ueber den Kopf und fallen dann, eine Seite hinters Ohr"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); D = np.radians; st = dict(V=[], T=[], C=[], n=0); c0, c1 = hexc(farbe), hexc(hell)
    def lage(q, a1, e1, fall, off, b, dick, welle, ein):
        # q 0..1 entlang des Scheitels von der Stirn bis zum Hinterkopf
        e0 = 47 + q*86; ar, er_ = (teil, e0) if e0 <= 90 else (teil + 180, 180 - e0); v0, v1 = K.richt(D(ar), D(er_)), K.richt(D(a1), D(e1)); w = np.arccos(np.clip(v0 @ v1, -1, 1)); P = []; N = []
        for u in np.linspace(0, 1, 13):
            v = (np.sin((1 - u)*w)*v0 + np.sin(u*w)*v1)/np.sin(w); a, e = np.arctan2(v[0], v[2]), np.arcsin(np.clip(v[1], -1, 1)); o = .035 + off*np.sin(np.pi*min(1, u*.62 + .20))**.8; P.append(K.p(a, e, o)); N.append(v)
        aus = np.array([np.sin(D(a1)), 0, np.cos(D(a1))]); quer = np.array([aus[2], 0, -aus[0]]); p0 = P[-1]; ph = rng.uniform(0, 6)
        for u in np.linspace(.10, 1, 10): P.append(p0 + S*(np.array([0, -fall*u, 0]) + aus*(.05*np.sin(u*np.pi) - ein*u**2.4) + quer*(welle*np.sin(u*3.4 + ph)*u))); N.append(aus)
        n = st['n']; band(f, P, N, b*S, dick*S, None, farbe, rng, st); L = len(P); u = np.linspace(0, 1, L); m = np.clip(.10 + .55*np.sin(u*np.pi)**2*rng.uniform(.3, 1) + rng.uniform(-.1, .2), 0, 1); st['C'][-1] = np.tile((c0*(1 - m[:, None]) + c1*m[:, None])*rng.uniform(.90, 1.06), (5, 1))
    for lage_ in range(3):
        for i in range(46):   # lange Seite: von der Schlaefe bis zum Nacken
            x = (i + rng.uniform(-.3, .3))/45; a1 = 58 + 124*x; lage(np.clip(x*1.0 + .02*lage_, 0, 1), a1, 2 - 12*x, lang*(1.0 - .10*x)*rng.uniform(.93, 1.05), .16 - .045*lage_ + .03*np.sin(i*1.7), .30, .045, .05, .16)
        for i in range(34):   # Scheitelseite: flacher, vorn hinter das Ohr gelegt
            x = (i + rng.uniform(-.3, .3))/33; a1 = -(104 + 78*x); lage(np.clip(x, 0, 1), a1, -2 - 8*x, lang*rng.uniform(.90, 1.02), .085 - .02*lage_, .28, .04, .04, .14)
    for a1, e1, fall, off in ((50, 8, 1.15, .20), (46, 14, .85, .23), (54, 5, 1.30, .18), (43, 20, .55, .24)): lage(.0, a1, e1, fall, off, .20, .04, .07, .10)   # lose Straehnen am Gesicht
    lage(.02, -72, 6, .62, .07, .07, .02, .05, .02); lage(.05, -66, 16, .40, .06, .05, .02, .05, .02)
    V = np.vstack(st['V']); f.dazu('haare', Teil(V, np.array(st['T']), np.vstack(st['C']), np.tile(f.nur('Head'), (len(V), 1)), kante=.30))

def schuhe(f, farbe, socke):   # Halbschuhe, darueber eine Socke
    f.kleid('shoes03', [farbe]); t = f.teile['kleidung'][-1]; y0 = f.V[:, 1].min(); h = t.V[:, 1] - y0; C = np.array(t.C, float); C = np.tile(C, (len(t.V), 1)) if C.ndim == 1 else C.copy(); C[h > 1.02] = hexc(socke); t.C = C

@fb
def nele():
    f = Figur(dict(name='Nele', makro=dict(gender=.06, age=.46, muscle=.42, weight=.36, height=.46), kopf=1.10))
    f.striche_gesicht(jung=1).augen().mund(zahn='#fbf8f0'); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    f.st.flaeche([(-.335, 6.705), (-.318, 6.690), (-.335, 6.675), (-.352, 6.690)], '#6b3a24')   # Leberfleck
    f.haar(dict(stirn=47, pony=47, seite=8, hinten=-30, dicke=.05, farbe='#c9983f', breite=9, wild=.1, scheitel=-30, reihen=2, kante=.2), seed=4); scheitelhaar(f, '#cf9d45', '#f0cd80')
    hose(f, '#5a3a26', .10); schuhe(f, '#efece4', '#f6f3ea')
    m = lambda V: rumpfmaske(f, V, .75) & (V[:, 1] < ny + .14) | armteil(f, V, .97)
    t = fuell(f, m, .12, '#dda52c', glatt=6, falten=.025); glatt_n(t, 4); saum(f, t, '#b9841d', .06)
    # Dienstweste: Stueck aus der Pulloverflaeche, etwas nach aussen, V-Ausschnitt, freie Armloecher
    V, y = t.V, t.V[:, 1]; arm = t.W[:, [i for i, n in enumerate(f.kn) if 'Arm' in n or 'Hand' in n]].sum(1)
    ok = (y > hy - .48) & (abs(V[:, 0]) < 1.24 + .45*gs(y, ny - 1.7, ny - 2.6)) & (arm < .85) & (abs(V[:, 0]) > np.where(V[:, 2] > .12, .70*gs(y, ny - 1.95, ny - .75), .66*gs(y, ny - .62, ny - .30)))
    T = np.asarray(t.T); T = T[ok[T].all(1)]; u, inv = np.unique(T, return_inverse=True); Q = V[u] + np.asarray(t.N)[u]*.075
    # Zacken weg: einzelne Randdreiecke entfernen, dann den Rand als Netz glaetten
    from collections import Counter
    T = inv.reshape(-1, 3)
    for _ in range(4):
        E = Counter(tuple(sorted(e)) for t_ in T for e in ((t_[0], t_[1]), (t_[1], t_[2]), (t_[2], t_[0]))); off = np.array([sum(E[tuple(sorted(e))] == 1 for e in ((t_[0], t_[1]), (t_[1], t_[2]), (t_[2], t_[0]))) for t_ in T]); T = T[off < 2]
    E = Counter(tuple(sorted(e)) for t_ in T for e in ((t_[0], t_[1]), (t_[1], t_[2]), (t_[2], t_[0]))); R = np.array([e for e, n_ in E.items() if n_ == 1]); be = np.unique(R)
    for _ in range(40):
        S_ = np.zeros_like(Q); z = np.zeros(len(Q)); np.add.at(S_, R[:, 0], Q[R[:, 1]]); np.add.at(S_, R[:, 1], Q[R[:, 0]]); np.add.at(z, R.ravel(), 1); Q[be] = .4*Q[be] + .6*S_[be]/z[be][:, None]
    u2, inv = np.unique(T, return_inverse=True); Q = Q[u2]; u = u[u2]
    A, An = t.V, np.asarray(t.N)   # ueberall gleich weit vor dem Pullover, auch nach dem Glaetten
    for _ in range(3):
        for i in range(0, len(Q), 400):
            q = Q[i:i+400]; j = np.argsort(((q[:, None] - A[None])**2).sum(2), 1)[:, :4]; h = ((q[:, None] - A[j])*An[j]).sum(2).min(1); q += An[j].mean(1)*np.clip(.075 - h, 0, .2)[:, None]
    w = Teil(Q, inv.reshape(-1, 3), hexc('#1f6470'), t.W[u], kante=1.); glatt_n(w, 4); f.dazu('weste', w); saum(f, w, '#154954', .036, name='weste')
    ys = np.linspace(hy - .40, ny - 1.75, 34); auf_flaeche(f, np.tile([-.10, -.10, .10, .115, .115], (34, 1)), np.tile(ys[:, None], (1, 5)), '#1a5662', np.tile([-.04, .035, .040, .03, -.04], (34, 1)), .7, 'leiste', [w])
    for i in range(4): f.an('Spine1' if i > 1 else 'Spine', dreh([(0, .05), (.062, .04), (.07, 0)], 14, p=[0, hy + .05 + i*.52, w.V[(abs(w.V[:, 0]) < .3) & (abs(w.V[:, 1] - hy - .05 - i*.52) < .3)][:, 2].max(initial=.9) + .04], farbe='#e8dfc6', rot=rotx(90)), name='knopf')
    return f

def halstuch(f, farbe):   # Schal schliesst die Luecke zwischen Hals und Mantel
    c = np.asarray(f.g('Neck'), float); sk = f.kopf*f.masst(); n, m = 40, 9; V = []; T = []
    for j in range(m):
        u = j/(m - 1); r = (.60 - .06*u + .05*np.sin(u*9))*(1 + .22*(1 - u))
        for i in range(n): a = 2*np.pi*i/n; V.append(c + sk*np.array([np.sin(a)*r*1.02, -.62 + .92*u - .20*(1 + np.cos(a))/2 + .03*np.sin(a*3 + u*5), np.cos(a)*r + (.34*(1 - u)*gs(u, .10, .42) + .05)*(1 + np.cos(a))/2 + .05]))
    for j in range(m - 1):
        for i in range(n): a, b = j*n + i, j*n + (i + 1) % n; T += [(a, b, a + n), (b, b + n, a + n)]
    V = np.array(V); w = np.linspace(0, 1, m).repeat(n)[:, None]; f.dazu('tuch', Teil(V, np.array(T), hexc(farbe), f.nur('Neck')*(.35 + .5*w) + f.nur('Spine2')*(.65 - .5*w), kante=.6))
def hut_rund(f, farbe, band_):
    return hut(f, [(1.50, .02), (1.60, .05), (1.62, .10), (1.50, .10), (1.11, .02), (1.11, .10), (1.12, .36), (1.12, .70), (1.05, .94), (.84, 1.12), (.44, 1.20), (0, 1.22)], [farbe, farbe, farbe, farbe, band_, band_, farbe, farbe, farbe, farbe, farbe], e=6, neig=-5, n=56)
@fb
def fremder():
    LINKS['an'] = True
    f = Figur(dict(name='Der Fremde', makro=dict(gender=1, age=.68, muscle=.40, weight=.30, height=.58), kopf=1.10))
    handmass(f, 'Left', .90, .84); handmass(f, 'Right', 1.10, 1.17); neuhaut(f)
    # Haut der beiden Haende
    for s, c, von in (('Left', '#efc6a6', .5), ('Right', '#b98763', .5)):
        w = f.W[:, [i for i, n in enumerate(f.kn) if s + 'Hand' in n]].sum(1); m = gs(w, .25, .75)[:, None]; f.hautfarbe = f.hautfarbe*(1 - m) + hexc(c)*m
    rng = np.random.default_rng(5); ix = np.where(f.W[:, [i for i, n in enumerate(f.kn) if 'RightHand' in n]].sum(1) > .9)[0]
    for i in rng.choice(ix, 60, False): d = np.linalg.norm(f.V - f.V[i], axis=1); f.hautfarbe = f.hautfarbe*(1 - .42*np.exp(-(d/.035)**2)[:, None]) + hexc('#7a4f33')*(.42*np.exp(-(d/.035)**2)[:, None])
    f.striche_gesicht(falten=1).augen().mund()
    L = f.teile['augen'][0]; br, bl = hexc('#5a3418'), hexc('#8cc3ea'); i = np.linalg.norm(L.C - br, axis=1) < 1e-3; L.C[i] = bl; i = np.linalg.norm(L.C - hexc('#1d120c'), axis=1) < 1e-3; L.C[i] = hexc('#3f6c92')   # linkes Auge: Ruths
    f.haar(dict(stirn=44, pony=40, seite=-2, hinten=-36, dicke=.05, farbe='#8f8d92', reihen=3, breite=8, wild=.15, scheitel=30, kante=.3)); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    hose(f, '#22222a', .10); schuhe(f, '#5b3118', '#26242c')
    langmantel(f, '#5d2a52', '#43203c', 4.30, .62, .13, falten=.02, aerm=.99, weitA=.36, rx=1.62, rz=1.28, hoch=-.10, bein=.55)
    kl = f.teile['kleidung']; ys = np.linspace(f.V[:, 1].min() + 4.75, ny - .75, 90); auf_flaeche(f, np.tile([-.56, -.56, .0, .50, .515, .515], (90, 1)), np.tile(ys[:, None], (1, 6)), '#64305a', np.tile([-.06, .035, .05, .045, .03, -.06], (90, 1)), .8, 'leiste', [t for t in kl if len(t.V) > 800])
    P = np.vstack([t.V for t in kl] + [f.teile['leiste'][0].V])
    for i in range(5):
        for x in (-.33, .33):
            y = hy - .15 + i*.78; q = P[np.hypot(P[:, 0] - x, P[:, 1] - y) < .22]; z = q[:, 2].max(); f.an('Spine1' if i > 2 else 'Spine' if i else 'Hips', dreh([(0, .075), (.05, .07), (.085, .045), (.095, 0)], 18, p=[x, y, z - .012], farbe='#c99a3a', rot=rotx(90)), name='knopf')
    halstuch(f, '#a5792f'); kragen(f, '#8d8b8e', .56, .58, auf=7, r0=.62, r1=.68); return hut_rund(f, '#3a2536', '#1e1420')

@fb
def ruth():
    f = Figur(dict(name='Ruth', makro=dict(gender=.03, age=.78, muscle=.35, weight=.62, height=.36), kopf=1.10))
    f.striche_gesicht(falten=2).augen().mund(); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    f.haar(dict(stirn=44, pony=34, seite=-6, hinten=-38, dicke=.24, farbe='#8a6f5a', breite=13, wild=2.0, reihen=4, bausch=1.0)); brille(f, '#b3262c')
    hose(f, '#3c4250', .12); schuhe(f, '#2a2024', '#4a4650')
    t = fuell(f, lambda V: rumpfmaske(f, V, .9) & (V[:, 1] < ny + .05) | armteil(f, V, .95), .20, '#b5523f', glatt=6, falten=.03); glatt_n(t); saum(f, t, '#8a3a2c', .055); return f

@fb
def reisender():
    f = Figur(dict(name='Reisender', makro=dict(gender=1, age=.62, muscle=.55, weight=.62, height=.60)))
    f.striche_gesicht().augen().mund(); f.haar(dict(stirn=66, pony=64, seite=-10, hinten=-34, dicke=.03, farbe='#3a2f28', reihen=2, breite=9, wild=.3, luecke=60, kante=.2))
    hose(f, '#30343c', .10); schuhe(f, '#191619', '#2b2b30'); langmantel(f, '#b9bcc0', '#8f9398', 3.4, .62, .22, falten=.025, aerm=.98, weitA=0, rx=1.95, rz=1.5, hoch=-.08, bein=.6); kragen(f, '#a9adb2', .30, .56, auf=16); return f

def baum(n): f = FB[n](); p = AUS + n + '.glb'; f.fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(FB))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, repr(e)); print(''.join(traceback.format_exception(e))[-1800:])
