"""Figuren fuer "Der Zahnarzt zaehlt 33 Zaehne. Ein Mensch hat 32." (zahnarzt).
Aufruf: MH_DATA=<ordner> python3 bau/zahnarzt.py [jonas kolbe ilmrath helferin]  ->  web/modelle/za-<name>.glb
Kolbe traegt am Hals keinen Kragen vor der Kehle, dort sitzt spaeter der zweite Mund (web/wesen-zahnarzt.js)."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fundbuero import *
from fundbuero import auf_flaeche, fuell, hose, schuhe
import fundbuero as _fb, koepfe
from koepfe import k
from plakat import glatt_gesicht, kuerze
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/za-')
_fb.LINKS['an'] = False
koepfe.KOEPFE.update({
 'zahnarzt.jonas': k(dict(kopf=[('oval', .85)], kiefer=[('kantig', .55), ('grube', .30), ('spitz', .20)], augen=[('gross', .70), ('mandel', .12)], nase=[('gerade', .50), ('schmal', .25)], mund=[('voll', .42)], ohr=('klein', .4), wange=('hoch', .28), stirn=('niedrig', .75), koerper=[('schmal', .30)]),
    dict(jung=1, form='gerade', brauen=.050, braue='#2a1a12', lidform='mandel', lid=.026, nase='punkte', wimpern=0, ecken=0, kinn=0, unter=0, mund=.012),
    dict(haut='#d9a27a', lippe='#b06a58', wange='#d58f6c', ringstark=0), augen=dict(rp=.16, ri=.47, iris='#4a2c18', rand='#1c0f08'), mund=dict(zahn='#fbf8f0')),
 'zahnarzt.kolbe': k(dict(kopf=[('breit', .55), ('flach', .25)], kiefer=[('breit', .30), ('kantig', .25)], augen=[('mittel', .75), ('haengend', .22)], nase=[('gerade', .40), ('breit', .22)], mund=[('duenn', .30), ('breit', .25)], ohr=('rund', .5), wange=[('flach', .35), ('hohl', .15)], stirn=('niedrig', .45), koerper=[('schwanenhals', .65), ('rundruecken', .30), ('fass', .35)]),
    dict(form='gerade', brauen=.040, braue='#9a6638', lidform='haengend', lid=.028, nase='gerade', falten=0, ringe=1, ecken=0, kinn=0), dict(haut='#e8c3a6', lippe='#b47c6c', wange='#dfa88e', ringstark=.44, ring='#7d5a6c', nagel='#d9a596', nagelrand='#e6cfc0'), augen=dict(rp=.13, ri=.42, iris='#a9b8bf', rand='#56656e'), mund=dict(zahn='#efe8d6')),
 'zahnarzt.ilmrath': k(dict(kopf=[('schmal', .5), ('oval', .4)], kiefer=[('spitz', .25)], augen=[('mittel', .7)], nase=[('gerade', .5), ('spitz', .2)], mund=[('breit', .3)], ohr=('klein', .5), wange=('hoch', .6), koerper=('schmal', .5)),
    dict(form='normal', brauen=.034, braue='#77706c', lidform='mandel', nase='gerade', falten=2, ecken=0, kinn=0), dict(haut='#e7bfa2', lippe='#a95a5c', wange='#d99a86', ringstark=.08), augen=dict(rp=.14, ri=.44, iris='#56707e', rand='#25343c')),
 'zahnarzt.helferin': k(dict(kopf=[('rund', .5)], kiefer='kurz', augen=('gross', .6), nase=('stups', .4), mund=('breit', .4), ohr='klein', wange=('pausbacken', .4)), dict(jung=1, form='normal', brauen=.042, braue='#2a1812', lidform='rund', nase='punkte', ecken=0, kinn=0), dict(haut='#b97e58', lippe='#9a4c48'), augen=dict(rp=.15, ri=.45, iris='#3e2616', rand='#160c08')),
})
ZA = {}
def za(fn): ZA[fn.__name__] = fn; return fn

def wellenhaar(f, farbe, hell, seed=11, n=46):
    """Junges, dichtes, welliges Haar: vom Wirbel nach vorn in die Stirn, seitlich kuerzer. Viele schmale Straehnen in vier Lagen."""
    f.haar(dict(stirn=36, pony=33, seite=2, hinten=-36, dicke=.09, farbe=farbe, breite=9, wild=.35, scheitel=10, reihen=3, kante=.15), seed=3); K = f.kf; S = K.skal; D = np.radians; rng = np.random.default_rng(seed); st = dict(V=[], T=[], C=[], n=0); c0, c1 = hexc(farbe), hexc(hell)
    def lage(a0, e0, a1, e1, off, b, dick, welle, spitze=0.):
        v0, v1 = K.richt(D(a0), D(e0)), K.richt(D(a1), D(e1)); w = np.arccos(np.clip(v0 @ v1, -1, 1)); P = []; N = []; ph = rng.uniform(0, 6.28); q = np.cross(v0, v1); q /= max(np.linalg.norm(q), 1e-6)
        for u in np.linspace(0, 1, 15):
            v = (np.sin((1 - u)*w)*v0 + np.sin(u*w)*v1)/np.sin(w); v = v + q*welle*np.sin(u*5.2 + ph)*min(1, u*2); v /= np.linalg.norm(v); a, e = np.arctan2(v[0], v[2]), np.arcsin(np.clip(v[1], -1, 1)); P.append(K.p(a, e, .04 + off*np.sin(np.pi*min(1, .22 + u*.70))**.8 + spitze*u**3)); N.append(v)
        band(f, P, N, b*S, dick*S, None, farbe, rng, st); L = len(P); u = np.linspace(0, 1, L); m = np.clip(.06 + .50*np.exp(-((u - .45)/.16)**2)*rng.uniform(.3, 1) + rng.uniform(-.08, .16), 0, 1); st['C'][-1] = np.tile((c0*(1 - m[:, None]) + c1*m[:, None])*rng.uniform(.84, 1.08), (5, 1))
    for l in range(5):   # Schlaefen, Koteletten vor dem Ohr, hinten bis in den Nacken
        for i in range(n + 14):
            a = 360*(i + rng.uniform(-.4, .4) + .5*(l % 2))/(n + 14); d = abs((a + 180) % 360 - 180)
            if d < 50: continue
            e1 = np.interp(d, [50, 60, 68, 77, 84, 98, 108, 120, 140, 180], [16, 2, -16, -26, -4, -4, -24, -42, -50, -52]) + rng.uniform(-3, 4) + 7*l; lage(a*.4 + 8, 82 - 3*l, a + rng.uniform(-3, 3), e1, .07 + .05*l, .17, .045, .035)
    for l in range(6):   # vorn: dichte Welle zur Seite gestrichen, sie faellt in die Stirn
        for i in range(24):
            x = (i + rng.uniform(-.4, .4))/23; a1 = 60 - 120*x; lage(rng.uniform(60, 140) if x < .5 else rng.uniform(-140, -60), rng.uniform(62, 88), a1 - 14, 20 + 8*abs(x - .45) + rng.uniform(-3, 4) + 6*l, .13 + .035*l, .16, .05, .06, spitze=.04)
    for a1, e1 in ((24, 13), (12, 17), (-4, 12), (-17, 18), (-30, 15), (38, 16)): lage(16, 72, a1, e1, .20, .12, .04, .08, spitze=.05)
    V = np.vstack(st['V']); f.dazu('haare', Teil(V, np.array(st['T']), np.vstack(st['C']), np.tile(f.nur('Head'), (len(V), 1)), kante=.25))

def kapuze(f, farbe, rand):
    """Kapuze liegt hinten im Nacken als weicher Wulst, vorn trifft sie sich am Ausschnitt"""
    c = np.asarray(f.g('Neck'), float); sk = f.kopf*f.masst(); n, m = 60, 14; V = []; T = []; C = []
    for i in range(n + 1):
        a = np.radians(14 + 332*i/n); hi = (1 - np.cos(a))/2; r0 = .60 + .10*hi; rw = .13 + .21*hi**1.5; y0 = -.30 + .16*hi; fa = 1 + .10*np.sin(a*7)*hi
        for j in range(m): w = 2*np.pi*j/m; V.append(c + sk*np.array([np.sin(a)*(r0 + rw*fa*(1 + np.cos(w))*.62), y0 + rw*1.25*np.sin(w) - .30*(1 - hi) - .10*hi*(1 + np.cos(w)), np.cos(a)*(r0 + rw*fa*(1 + np.cos(w))*.62) + .10*(1 - hi) - .06*hi])); C.append(hexc(rand if 2 < j < 5 else farbe))
    for i in range(n):
        for j in range(m): a, b = i*m + j, i*m + (j+1) % m; T += [(a, b, a + m), (b, b + m, a + m)]
    f.dazu('kapuze', Teil(np.array(V), np.array(T), np.array(C), np.tile(f.nur('Spine2')*.75 + f.nur('Neck')*.25, (len(V), 1)), kante=.8))
def kordel(f, farbe, basis):
    ny = f.g('Neck')[1]; A = np.vstack([t.V for t in basis]); vorn = lambda x, y: A[(abs(A[:, 0] - x) < .16) & (abs(A[:, 1] - y) < .16), 2].max(initial=.8)
    from monster import _rohr
    for x, l in ((-.30, 1.15), (.32, 1.0)): ys = np.linspace(ny - .52, ny - .52 - l, 12); P = np.array([[x + .03*np.sin(q*5), q, vorn(x, q) + .05] for q in ys]); V, T, C = _rohr(P, .032, hexc(farbe), 8); f.dazu('kordel', Teil(V, T, C, np.tile(f.nur('Spine2'), (len(V), 1)), kante=.5))
@za
def jonas():
    f = Figur(dict(name='Jonas', makro=dict(gender=.92, age=.44, muscle=.30, weight=.37, height=.56), kopf=1.10)); glatt_gesicht(f); f.augen().mund(); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    for x, y in ((-.62, 6.20), (-.55, 6.05)): pass
    wellenhaar(f, '#33211a', '#7a5138'); hose(f, '#33456b', .11); schuhe(f, '#dcdad2', '#efece4')
    m = lambda V: rumpfmaske(f, V, .62) & (V[:, 1] < ny - .06) | armteil(f, V, .97); t = fuell(f, m, lambda P: .098 + .10*(1 - gs(P[:, 1], hy - .1, hy + 1.1)), '#c2562a', glatt=8, falten=.045); glatt_n(t, 6); saum(f, t, '#9c4320', .085); y = np.linspace(hy + .02, hy + .86, 9); x = np.linspace(-.86, .86, 11); auf_flaeche(f, np.tile(x, (9, 1)), np.tile(y[:, None], (1, 11)), '#b34e26', np.pad(np.full((7, 9), .07), 1, constant_values=-.03), .9, 'tasche', [t])
    for q in f.teile['kleidung']:   # Jeans unter dem Pullover enger, sonst blitzt sie neben der Tasche durch
        if q is t or np.ptp(q.V[:, 1]) < 1: continue
        c = f.g('Hips'); g = gs(q.V[:, 1], hy - .55, hy - .30); q.V[:, [0, 2]] = c[[0, 2]] + (q.V[:, [0, 2]] - c[[0, 2]])*(1 - .20*g)[:, None]
    kapuze(f, '#c2562a', '#a94a24'); kordel(f, '#efe6d6', [t]); return f

def sprossen(f, n, farbe, seed=5):
    rng = np.random.default_rng(seed); g = 0
    while g < n:
        x = rng.normal(0, .34); y = rng.choice([7.02, 6.96, 7.72, 7.10]) + rng.normal(0, .09)
        if abs(x) > .62 or (y > 7.12 and y < 7.66 and abs(x) > .10) or y < 6.80 or (abs(x) < .07 and y < 6.98): continue
        r = rng.uniform(.007, .013); f.st.flaeche([(x - r, y), (x, y + r), (x + r, y), (x, y - r)], farbe, .006); g += 1
def scheitelhaar_kurz(f, farbe, hell, seed=4, teil=30):
    """kurzes, duennes, streng gescheiteltes Haar: Straehnen liegen flach vom Scheitel zu beiden Seiten"""
    f.haar(dict(stirn=45, pony=43, seite=0, hinten=-38, dicke=.03, farbe=farbe, breite=8, wild=.1, scheitel=teil, reihen=1, kante=.15), seed=2); K = f.kf; S = K.skal; D = np.radians; rng = np.random.default_rng(seed); st = dict(V=[], T=[], C=[], n=0); c0, c1 = hexc(farbe), hexc(hell)
    for l in range(3):
        for sg, n in ((1, 40), (-1, 60)):
            for i in range(n):
                x = np.clip((i + rng.uniform(-.5, .5))/(n - 1), 0, 1); e0 = 43 + 84*x; ar, er_ = (teil, e0) if e0 <= 90 else (teil + 180, 180 - e0); a1 = teil + sg*((32 if sg > 0 else 72) + (118 if sg > 0 else 82)*x); d = abs((a1 + 180) % 360 - 180); e1 = np.interp(d, [40, 58, 68, 77, 84, 98, 108, 120, 150, 180], [34, 10, -10, -20, -4, -4, -22, -40, -48, -50]) + rng.uniform(-3, 3) + 6*l
                v0, v1 = K.richt(D(ar), D(er_)), K.richt(D(a1), D(e1)); w = max(.05, np.arccos(np.clip(v0 @ v1, -1, 1))); P = []; N = []
                for u in np.linspace(0, 1, 13): v = (np.sin((1-u)*w)*v0 + np.sin(u*w)*v1)/np.sin(w); v /= np.linalg.norm(v); P.append(K.p(np.arctan2(v[0], v[2]), np.arcsin(np.clip(v[1], -1, 1)), .025 + (.05 + .018*l)*np.sin(np.pi*min(1, .12 + u*.75))**.7)); N.append(v)
                band(f, P, N, .11*S, .02*S, None, farbe, rng, st); L = len(P); u = np.linspace(0, 1, L); m = np.clip(.10 + .45*np.exp(-((u - .35)/.18)**2)*rng.uniform(.2, 1) + rng.uniform(-.08, .18), 0, 1); st['C'][-1] = np.tile((c0*(1 - m[:, None]) + c1*m[:, None])*rng.uniform(.88, 1.06), (5, 1))
    V = np.vstack(st['V']); f.dazu('haare', Teil(V, np.array(st['T']), np.vstack(st['C']), np.tile(f.nur('Head'), (len(V), 1)), kante=.22))
def halsbund(f, farbe, tief=0., breit=.10, r=.535):
    """glatter Halsausschnitt eines Hemds: Bund am Hals, laeuft nach aussen unter das Oberteil"""
    c = np.asarray(f.g('Neck'), float); sk = f.kopf*f.masst(); n = 56; pr = [(0, .045), (.035, .055), (.06, .03), (.10, -.02), (.10 + breit*.5, -.14), (.10 + breit, -.34)]; V = []; T = []; m = len(pr)
    for i in range(n):
        a = 2*np.pi*i/n; v = (1 + np.cos(a))/2
        for dr, y in pr: V.append(c + sk*np.array([np.sin(a)*(r + dr)*1.05, y - .16 - tief - .24*v, np.cos(a)*(r + dr)*.98 + .10*v + .03]))
    for i in range(n):
        for j in range(m - 1): a, b = i*m + j, ((i+1) % n)*m + j; T += [(a, a + 1, b), (a + 1, b + 1, b)]
    f.dazu('bund', Teil(np.array(V), np.array(T), hexc(farbe), np.tile(f.nur('Spine2')*.6 + f.nur('Neck')*.4, (len(V), 1)), kante=.7))
def kittel(f, farbe, rand, enge=1., aerm=.80, bis=4.6, hemd='#2f5140', hemd2='#38604b'):
    """Arztkittel, zu eng und zu kurz an den Armen, oben offen: der Hals bleibt frei"""
    ny, hy = f.g('Neck')[1], f.g('Hips')[1]; vor = {id(t) for t in f.teile['kleidung']}; import fundbuero_naehen as na; alt = na.armteil; na.armteil = lambda f_, V, x: alt(f_, V, aerm)
    langmantel(f, farbe, rand, bis, .72, .17, falten=.025, aerm=aerm, weitA=.30, rx=1.74, rz=1.42, hoch=-.10, bein=.6); na.armteil = alt; kl = [t for t in f.teile['kleidung'] if len(t.V) > 800 and id(t) not in vor]
    rock = [t for t in kl if np.ptp(t.V[:, 1]) > 1 and t.V[:, 1].max() < ny - 1.2]   # Rock setzt weich unter dem Oberteil an, keine Naht in der Taille
    for t in rock: c = f.g('Spine'); d = t.V[:, [0, 2]] - c[[0, 2]]; r = np.linalg.norm(d, axis=1); g = 1 - gs(t.V[:, 1].max() - t.V[:, 1], .0, .55); t.V[:, [0, 2]] = c[[0, 2]] + d*((r - .11*g)/r)[:, None]; y0 = t.V[:, 1].max()
    for t in kl:
        if any(t is q for q in rock): continue
        g = gs(y0 - .16 - t.V[:, 1], 0, .22)*(np.abs(t.V[:, 0]) < 1.9)*(t.W[:, [i for i, n in enumerate(f.kn) if 'Arm' in n or 'Hand' in n]].sum(1) < .3); t.V[:, [0, 2]] = c[[0, 2]] + (t.V[:, [0, 2]] - c[[0, 2]])*(1 - .28*g)[:, None]
    yt, yo, yu = hy + 1.62, ny - .30, min(t.V[:, 1].min() for t in kl) + .10; B = lambda u: .05 + .62*u**.85   # V-Ausschnitt: Spitze yt, oben am Hals yo, halbe Breite B
    for t in kl:   # Halsbund hinten weiss, vorn Hemdfarbe
        pass
    ys = np.linspace(yu, yt + .10, 90); auf_flaeche(f, np.tile([-.13, -.12, .06, .24, .26], (90, 1)), np.tile(ys[:, None], (1, 5)), farbe, np.tile([-.05, .035, .045, .05, -.03], (90, 1)), .9, 'leiste', kl)
    u = np.linspace(0, 1, 34); q = np.linspace(-1, 1, 15); auf_flaeche(f, B(u)[:, None]*q[None]*1.10, np.tile((yt + (yo + .10 - yt)*u)[:, None], (1, 15)), hemd, .045 + .07*np.tile(u[:, None], (1, 15))**4, .5, 'hemd', kl)
    auf_flaeche(f, np.tile([-.035, 0, .035], (24, 1)), np.tile(np.linspace(yt + .05, yo - .55, 24)[:, None], (1, 3)), hemd2, np.tile([.05, .07, .05], (24, 1)), .6, 'hemd', kl)
    for sg in (-1, 1):
        u = np.linspace(0, 1, 40); aus = np.interp(u, [0, .30, .60, .66, .67, .80, 1], [.02, .22, .42, .46, .25, .30, .20]); w = np.linspace(0, 1, 9); X = (B(u)[:, None] - .03 + aus[:, None]*w[None])*sg; Y = np.tile((yt - .04 + (yo + .06 - yt)*u)[:, None], (1, 9)) + (np.where(u < .66, .10*u/.66, -.03)[:, None])*w[None]
        if sg < 0: X, Y = X[:, ::-1], Y[:, ::-1]
        hh = np.array([.075, .10, .105, .10, .095, .09, .085, .075, -.02]); auf_flaeche(f, X, Y, '#f6f7f3', np.tile(hh if sg > 0 else hh[::-1], (40, 1)), 1., 'revers', kl)
        u = np.linspace(0, 1, 14); w = np.linspace(0, 1, 7); X = (.50 - .30*u[:, None] - (.20*(1 - .2*u))[:, None]*(1 - w[None]) + .10)*sg*.92; Y = yo + .08 - .46*u[:, None] - .10*(1 - w[None])   # offener Hemdkragen
        if sg < 0: X, Y = X[:, ::-1], np.broadcast_to(Y, X.shape)[:, ::-1]
        auf_flaeche(f, X, np.broadcast_to(Y, X.shape), hemd2, np.full((14, 7), .085), 1., 'hemd', kl)
    P = np.vstack([t.V for t in kl] + [f.teile['leiste'][0].V])
    for i in range(4): y = yt - .16 - i*.52; q = P[np.hypot(P[:, 0] - .06, P[:, 1] - y) < .22]; f.an('Spine1' if i < 2 else 'Hips', dreh([(0, .06), (.05, .055), (.075, .035), (.08, 0)], 16, p=[.06, y, q[:, 2].max() - .012], farbe='#d8d6cc', rot=rotx(90)), name='knopf')
    for x in (-.86, .86): yy = np.linspace(hy + .02, hy + .74, 8); xx = np.linspace(-.36, .36, 6); auf_flaeche(f, x + np.tile(xx, (8, 1)), np.tile(yy[:, None], (1, 6)), '#efefeb', np.pad(np.full((6, 4), .05), 1, constant_values=-.03), .9, 'tasche', kl)
    return kl
def schild_(f, kl, x=.56, y=None):   # Namensschild, die Schrift legt die Szene als Bild darauf
    ny = f.g('Neck')[1]; y = y or ny - 1.62; P = np.vstack([t.V for t in kl]); q = P[np.hypot(P[:, 0] - x, P[:, 1] - y) < .30]; z = q[:, 2].max() + .035; f.an('Spine2', quader(.86, .26, .035, (x, y, z), '#f2f0e8', roty(16)), name='schild', kante=.8); return x, y, z
@za
def kolbe():
    f = Figur(dict(name='Kolbe', makro=dict(gender=1, age=.56, muscle=.55, weight=.58, height=.50), kopf=1.08)); f.striche_gesicht(falten=1); sprossen(f, 46, '#c08a62'); f.augen().mund(); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    for s in ('Left', 'Right'): w = f.W[:, [i for i, n in enumerate(f.kn) if s + 'Hand' in n]].sum(1); m = gs(w, .4, .9)[:, None]; f.hautfarbe = f.hautfarbe*(1 - m*.55) + hexc('#cf7a66')*m*.55
    f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); scheitelhaar_kurz(f, '#a8642f', '#d2935a'); hose(f, '#5a5d63', .12); schuhe(f, '#2f6fa8', '#d8d8d4')
    kuerze(f, f.V[:, 1].min() + 5.1); kl = kittel(f, '#eceeea', '#d3d6d0'); schild_(f, kl, x=.80)
    a, b = f.kn.index('mixamorig:Neck'), f.kn.index('mixamorig:Spine2')   # Kleidung haengt nie am Hals, sonst zerrt der gekippte Kopf am Kragen
    for n in ('kleidung', 'leiste', 'tasche', 'knopf', 'hemd', 'revers'):
        for t in f.teile.get(n, []): t.W = np.array(t.W); hd = f.kn.index('mixamorig:Head'); t.W[:, b] += t.W[:, a] + t.W[:, hd]; t.W[:, a] = t.W[:, hd] = 0
    return f
@za
def ilmrath():
    f = Figur(dict(name='Dr. Ilmrath', makro=dict(gender=.04, age=.78, muscle=.40, weight=.36, height=.48), kopf=1.08)); f.striche_gesicht(falten=2).augen().mund(); f.haar(dict(stirn=46, pony=36, seite=0, hinten=-26, dicke=.13, farbe='#c9ccd0', breite=9, wild=.5, reihen=3, scheitel=-20, kante=.25)); ny = f.g('Neck')[1]; hose(f, '#2c3038', .1); schuhe(f, '#23242a', '#2b2b30'); brille(f, '#2b2b32'); kittel(f, '#eceeea', '#d3d6d0', aerm=.97, hemd='#5f7a90', hemd2='#7390a6'); return f
@za
def helferin():
    f = Figur(dict(name='Helferin', makro=dict(gender=.05, age=.45, muscle=.4, weight=.45, height=.42), kopf=1.10)); f.striche_gesicht(jung=1).augen().mund(); f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); scheitelhaar(f, '#2c1a14', '#5e3a2a', seed=6, teil=20); f.haar(dict(stirn=47, pony=47, seite=8, hinten=-30, dicke=.05, farbe='#2a1812', breite=9, wild=.1, scheitel=20, reihen=2, kante=.2), seed=4); ny = f.g('Neck')[1]; hose(f, '#e4e6e4', .1); schuhe(f, '#efece4', '#efece4'); t = fuell(f, lambda V: rumpfmaske(f, V, .75) & (V[:, 1] < ny + .02) | armteil(f, V, .10), .14, '#7fb6b0', glatt=6, falten=.02); glatt_n(t, 4); saum(f, t, '#5e938d', .05); return f

def baum(n): f = ZA[n](); p = AUS + n + '.glb'; f.fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(ZA))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, repr(e)); print(''.join(traceback.format_exception(e))[-1800:])
