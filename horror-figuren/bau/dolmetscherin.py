"""Figuren fuer "Uebersetz das nicht. Er sitzt neben dir." (dolmetscherin).
Aufruf: MH_DATA=<ordner> python3 bau/dolmetscherin.py [samira martin reuter beisitzer]  ->  web/modelle/do-<name>.glb
Der Beisitzer bekommt seinen Kopf (glatt, ohne Augen, ohne Lippen, Ohrabdruecke) erst in web/wesen-dolmetscherin.js. Hier entstehen Koerper, Pullover, Cordhose, nackte Fuesse."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fundbuero import *
from fundbuero import auf_flaeche, fuell, hose, schuhe
import fundbuero as _fb, koepfe
from koepfe import k
from plakat import glatt_gesicht
from zahnarzt import wellenhaar, halsbund
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/do-')
_fb.LINKS['an'] = False; D = np.radians
koepfe.KOEPFE.update({
 'dolmetscherin.samira': k(dict(kopf=[('oval', .95)], kiefer=[('weich', .45), ('spitz', .22)], augen=[('gross', .95), ('mandel', .30)], nase=[('gerade', .30), ('schmal', .45)], mund=[('voll', .62), ('breit', .10)], ohr=('klein', .7), wange=('hoch', .42), stirn=('niedrig', .95), koerper=('schmal', .45)),
    dict(jung=1, form='gerade', brauen=.040, braue='#22150f', lidform='mandel', lid=.028, nase='punkte', wimpern=2, ecken=0, kinn=0, unter=0, mund=.011),
    dict(haut='#c98e66', lippe='#a5524c', wange='#c67d5c', ringstark=0), augen=dict(rp=.17, ri=.50, iris='#3a2014', rand='#160b06'), mund=dict(zahn='#fbf8f0')),
 'dolmetscherin.martin': k(dict(kopf=[('lang', .22), ('oval', .45)], kiefer=[('kantig', .30), ('spitz', .15)], augen=[('gross', .50), ('haengend', .18)], nase=[('haken', .16), ('gerade', .35), ('schmal', .30)], mund=[('voll', .22), ('breit', .22)], ohr=('gross', .25), wange=[('hohl', .22)], stirn=('hoch', .12), koerper=[('schmal', .5), ('rundruecken', .45)]),
    dict(jung=1, form='gerade', brauen=.042, braue='#7d6040', lidform='mandel', lid=.026, nase='punkte', ringe=1, stirn=0, ecken=0, kinn=0), dict(haut='#e6bd9c', lippe='#c99682', wange='#d99f86', ringstark=.34, ring='#8a6468'), augen=dict(rp=.15, ri=.45, iris='#7d99a8', rand='#3a4c58'), mund=dict(zahn='#e6dcc4', zunge='#5a2428', fleisch='#4a1c20')),
 'dolmetscherin.reuter': k(dict(kopf=[('rund', .55), ('breit', .35)], kiefer=[('breit', .45)], augen=[('gross', .55)], nase=[('breit', .42), ('knolle', .20)], mund=[('duenn', .22)], ohr=('gross', .45), wange=('pausbacken', .22), stirn=('normal', 1), koerper=[('bauch', .40), ('fass', .45), ('kurzhals', .45)]),
    dict(form='gerade', brauen=.054, braue='#33261f', lidform='normal', lid=.026, nase='breit', falten=1, ringe=0, ecken=0, kinn=0), dict(haut='#dba988', lippe='#a5675a', wange='#cf8e74', ringstark=.16, ring='#6a4640'), augen=dict(rp=.14, ri=.44, iris='#8a6034', rand='#38230f'), mund=dict(zahn='#ece4d0')),
 'dolmetscherin.beisitzer': k(dict(kopf=[('lang', .30), ('hager', .7), ('schmal', .3)], kiefer=[('lang', .25), ('spitz', .4)], augen=('mittel', .4), nase=('flach', 1), wange=('hoch', .9), mund=('normal', 1), ohr=('klein', 1.0), koerper=[('rundruecken', 1.0), ('langbeinig', 3.0), ('schmal', .9), ('schwanenhals', .7)]),
    dict(form='normal', brauen=.0001, braue='#d8bfa6', nase='gerade', falten=0, ecken=0, kinn=0), dict(haut='#d3b8a2', lippe='#c7a894', wange='#cfb19a', nagel='#b9a07e', nagelrand='#8d7656', ringstark=0)),
})
DO = {}
def do(fn): DO[fn.__name__] = fn; return fn

def zurueckhaar(f, farbe, hell, seed=7, n=250):
    """langes glattes Haar, nach hinten gestrichen und tief im Nacken gebunden: Straehnen vom Haaransatz ueber die Ohrspitze zum Knoten, dann ein Schwanz den Ruecken hinunter. Eine lose Straehne am rechten Ohr."""
    f.haar(dict(stirn=31, pony=31, seite=-4, hinten=-32, dicke=.075, farbe=farbe, breite=9, wild=.05, scheitel=180, reihen=1, kante=.12), seed=2); K = f.kf; S = K.skal; rng = np.random.default_rng(seed); st = dict(V=[], T=[], C=[], n=0); c0, c1 = hexc(farbe), hexc(hell); a_kn, e_kn = 180., -24.
    ans = lambda a: np.interp(abs(a), [0, 22, 42, 56, 66, 74, 82, 92, 104, 122, 150, 180], [23, 23, 19, 9, -3, -14, -13, 0, -12, -27, -36, -38])
    def farb(L, h): u = np.linspace(0, 1, L); m = np.clip(.05 + .52*np.exp(-((u - .30)/.12)**2)*h + rng.uniform(-.05, .10), 0, 1); return np.tile((c0*(1 - m[:, None]) + c1*m[:, None])*rng.uniform(.82, 1.08), (5, 1))
    for lage in range(3):
        for i in range(n):
            a0 = -180 + 360*(i + rng.uniform(-.5, .5) + .33*lage)/n; e0 = ans(a0) + rng.uniform(-1.2, 1.6) + (9*lage if abs(a0) < 100 else 3*lage); v0, v1 = K.richt(D(a0), D(e0)), K.richt(D(a_kn + rng.normal(0, 3)), D(e_kn + rng.normal(0, 3))); d = abs(a0)
            # Umweg: vordere Straehnen laufen erst nach oben hinten, seitliche knapp ueber dem Ohr
            mv_ = K.richt(D(np.sign(a0)*np.interp(d, [0, 40, 70, 100, 180], [30, 78, 98, 122, 178])), D(np.interp(d, [0, 40, 70, 90, 120, 180], [80, 44, 18, 6, -10, -28]))); P = []; N = []; off = .105 + .030*lage + .035*np.exp(-((d - 60)/30)**2) + rng.uniform(-.008, .010)
            for u in np.linspace(0, 1, 17):
                v = (1 - u)**2*v0 + 2*u*(1 - u)*mv_*1.25 + u*u*v1; v /= np.linalg.norm(v); P.append(K.p(np.arctan2(v[0], v[2]), np.arcsin(np.clip(v[1], -1, 1)), .012 + off*np.sin(np.pi*min(1, .06 + u*.66))**.75)); N.append(v)
            band(f, P, N, rng.uniform(.075, .11)*S, .016*S, None, farbe, rng, st); st['C'][-1] = farb(len(P), rng.uniform(.3, 1))
    kn = K.p(D(a_kn), D(e_kn), .05); hk = np.array([0, 0, -1.])
    for i in range(70):   # Schwanz: vom Knoten nach unten, liegt am Ruecken an
        w = rng.uniform(0, 2*np.pi); r = .17*np.sqrt(rng.uniform(0, 1)); P = []; N = []; L = rng.uniform(2.1, 2.7)
        for u in np.linspace(0, 1, 13): b = .55 + .75*np.sin(np.pi*min(1, u*.9 + .08)) - .45*u**4; P.append(kn + S*np.array([np.cos(w)*r*b*1.05, -.02 - L*u, -.10*np.sin(min(1, u*3)*np.pi/2) - .10*u + np.sin(w)*r*b*.7])); N.append(np.array([np.cos(w)*.5, 0, np.sin(w) - .6]))
        band(f, P, N, .085*S, .016*S, None, farbe, rng, st); st['C'][-1] = farb(len(P), rng.uniform(.2, .8))
    for sg in (1, -1):   # Seitenscheitel links: weiche Partien fallen neben der Stirn bis zum Wangenknochen, eine Seite laenger
        for j in range(17):
            q = j/16; P = []; N = []; a0, e0 = 21 + sg*.6, 62 - 26*q; a1 = sg*(66 - 7*q) if sg > 0 else -(68 - 6*q); e1 = (-6 if sg > 0 else -13) + 13*q + rng.uniform(-3, 3); em = np.interp(q, [0, 1], [36, 27])
            for u in np.linspace(0, 1, 22): a = a0 + (a1 - a0)*np.sin(u*np.pi/2)**1.05; e = (1-u)**2*e0 + 2*u*(1-u)*(em + 6) + u*u*e1; P.append(K.p(D(a), D(e), .035 + (.175 - .045*q)*np.sin(np.pi*min(1, .10 + u*.68))**.9)); N.append(K.richt(D(a), D(e)))
            band(f, P, N, rng.uniform(.085, .115)*S, .018*S, None, farbe, rng, st); st['C'][-1] = farb(len(P), .9)
    V = np.vstack(st['V']); hh = f.nur('Head'); W = np.tile(hh, (len(V), 1)); g = gs(kn[1] - V[:, 1], .1*S, 1.3*S)[:, None]*(V[:, 2] < kn[2] + .35*S)[:, None]; W = W*(1 - g) + (f.nur('Spine2')*.75 + f.nur('Neck')*.25)*g; f.dazu('haare', Teil(V, np.array(st['T']), np.vstack(st['C']), W, kante=.22))
    from monster import _rohr   # Haargummi
    P = np.array([kn + S*np.array([np.cos(w)*.185, -.05, np.sin(w)*.15 - .03]) for w in np.linspace(0, 2*np.pi, 26)]); V, T, C = _rohr(P, .045*S, hexc('#2f4f46'), 8); f.dazu('gummi', Teil(V, T, C, np.tile(hh, (len(V), 1)), kante=.4))
    st = dict(V=[], T=[], C=[], n=0); p0 = K.p(D(-62), D(14), .10)   # lose Straehne am rechten Ohr, eigenes Teil, bewegt sich spaeter allein
    for j in range(4):
        P = []; N = []; aus = np.array([np.sin(D(-72)), 0, np.cos(D(-72))])
        for u in np.linspace(0, 1, 14): P.append(p0 + S*(np.array([0, .10*np.sin(u*np.pi)*(u < .3) - (1.22 - .10*j)*u, 0]) + aus*(.05*np.sin(u*np.pi) - .02*u) + np.array([.02*np.sin(u*6 + j), 0, .05*u + .018*j]))); N.append(aus)
        band(f, P, N, (.052 - .006*j)*S, .012*S, None, farbe, rng, st); st['C'][-1] = farb(len(P), .7)
    V = np.vstack(st['V']); f.dazu('straehne', Teil(V, np.array(st['T']), np.vstack(st['C']), np.tile(hh, (len(V), 1)), kante=.22))
def rollkragen(f, farbe, hell):
    c = np.asarray(f.g('Neck'), float); sk = f.kopf*f.masst(); n, pr = 64, [(.10, -.62), (.11, -.36), (.055, -.14), (.045, .06), (.05, .22), (.075, .27), (.115, .24), (.125, .10), (.115, -.05), (.07, -.09)]; V = []; T = []; C = []; m = len(pr)
    for i in range(n):
        a = 2*np.pi*i/n; v = (1 + np.cos(a))/2; ri = .010*np.cos(a*32)
        for j, (dr, y) in enumerate(pr): r = .50 + dr + (ri if j > 2 else 0); V.append(c + sk*np.array([np.sin(a)*r*1.02, y - .02 - .10*v, np.cos(a)*r*1.0 + .075*v + .03 - .05*(1 - v)])); C.append(hexc(farbe)*(1 - .16*(i % 2)) if j > 2 else hexc(farbe))
    for i in range(n):
        for j in range(m - 1): a, b = i*m + j, ((i+1) % n)*m + j; T += [(a, a + 1, b), (a + 1, b + 1, b)]
    f.dazu('bund', Teil(np.array(V), np.array(T), np.array(C), np.tile(f.nur('Spine2')*.45 + f.nur('Neck')*.55, (len(V), 1)), kante=.7))
def hautschmal(f, kn): pass
@do
def samira():
    f = Figur(dict(name='Samira', makro=dict(gender=.04, age=.47, muscle=.42, weight=.38, height=.50), kopf=1.10)); glatt_gesicht(f); f.augen().mund(); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    zurueckhaar(f, '#1f1512', '#5a3c2e'); hose(f, '#2b2f3a', .10); schuhe(f, '#23463a', '#2b2f3a'); hq = f.teile['kleidung'][0]; c = f.g('Hips'); g = gs(hq.V[:, 1], hy - .55, hy - .25); hq.V[:, [0, 2]] = c[[0, 2]] + (hq.V[:, [0, 2]] - c[[0, 2]])*(1 - .22*g)[:, None]
    m = lambda V: rumpfmaske(f, V, .80) & (V[:, 1] < ny + .05) | armteil(f, V, .97); t = fuell(f, m, lambda P: .090 + .08*(1 - gs(P[:, 1], hy - .2, hy + .9)), '#8c2437', glatt=7, falten=.022); glatt_n(t, 5); saum(f, t, '#731c2d', .055); rollkragen(f, '#8c2437', '#a53046'); return f

def kurzhaar(f, farbe, hell, seed=9):
    """kurzes, dichtes, zerdruecktes Haar: vom Wirbel in alle Richtungen, vorn zur Seite, Ohren frei"""
    f.haar(dict(stirn=32, pony=30, seite=-2, hinten=-36, dicke=.08, farbe=farbe, breite=9, wild=.3, scheitel=20, reihen=2, kante=.15), seed=3); K = f.kf; S = K.skal; rng = np.random.default_rng(seed); st = dict(V=[], T=[], C=[], n=0); c0, c1 = hexc(farbe), hexc(hell)
    for l in range(4):
        for i in range(74):
            a1 = 360*(i + rng.uniform(-.5, .5) + .25*l)/74; d = abs((a1 + 180) % 360 - 180); e1 = np.interp(d, [0, 25, 48, 60, 68, 77, 84, 98, 108, 120, 140, 180], [24, 24, 17, 4, -8, -18, -2, 0, -20, -38, -46, -48]) + rng.uniform(-3, 4) + 13*l; a0 = a1*.3 + 150 if d > 60 else rng.uniform(120, 200); v0, v1 = K.richt(D(a0), D(rng.uniform(70, 88))), K.richt(D(a1 + (14 if d < 50 else 0)), D(e1)); w = np.arccos(np.clip(v0 @ v1, -1, 1)); P = []; N = []; q = np.cross(v0, v1); q /= max(np.linalg.norm(q), 1e-6); ph = rng.uniform(0, 6.28); kn = rng.uniform(-.03, .03)
            for u in np.linspace(0, 1, 13): v = (np.sin((1-u)*w)*v0 + np.sin(u*w)*v1)/np.sin(w) + q*(.05*np.sin(u*4 + ph) + kn)*u; v /= np.linalg.norm(v); P.append(K.p(np.arctan2(v[0], v[2]), np.arcsin(np.clip(v[1], -1, 1)), .025 + (.075 + .024*l + rng.uniform(-.004, .004))*np.sin(np.pi*min(1, .18 + u*.68))**.8 + (.03*u**3 if d < 60 else 0))); N.append(v)
            band(f, P, N, rng.uniform(.10, .15)*S, .028*S, None, farbe, rng, st); L = len(P); u = np.linspace(0, 1, L); m = np.clip(.06 + .5*np.exp(-((u - .5)/.18)**2)*rng.uniform(.2, 1) + rng.uniform(-.08, .16), 0, 1); st['C'][-1] = np.tile((c0*(1 - m[:, None]) + c1*m[:, None])*rng.uniform(.84, 1.08), (5, 1))
    V = np.vstack(st['V']); f.dazu('haare', Teil(V, np.array(st['T']), np.vstack(st['C']), np.tile(f.nur('Head'), (len(V), 1)), kante=.22))
def strickjacke(f, farbe, rand, hemd, hemdk):
    ny, hy = f.g('Neck')[1], f.g('Hips')[1]; m = lambda V: rumpfmaske(f, V, .95) & (V[:, 1] < ny - .02) | armteil(f, V, .96); t = fuell(f, m, lambda P: .13 + .10*(1 - gs(P[:, 1], hy - .3, hy + .9)), farbe, glatt=8, falten=.045); glatt_n(t, 6); saum(f, t, rand, .075); yt, yo = hy + 1.75, ny - .26; B = lambda u: .04 + .60*u**.85
    u = np.linspace(0, 1, 34); q = np.linspace(-1, 1, 15); auf_flaeche(f, B(u)[:, None]*q[None]*1.08, np.tile((yt + (yo + .20 - yt)*u)[:, None], (1, 15)), hemd, .034 + .115*np.tile(u[:, None], (1, 15))**6, .5, 'hemd', [t])
    auf_flaeche(f, np.tile([-.035, 0, .035], (24, 1)), np.tile(np.linspace(yt + .05, yo - .30, 24)[:, None], (1, 3)), hemdk, np.tile([.03, .05, .03], (24, 1)), .6, 'hemd', [t])
    for sg in (-1, 1):   # Blende am Ausschnitt, laeuft unten in die Knopfleiste
        u = np.linspace(0, 1, 36); w = np.linspace(0, 1, 6); X = (B(u)[:, None] - .02 + .15*w[None])*sg; Y = np.tile((yt - .03 + (yo + .10 - yt)*u)[:, None], (1, 6)); hh = np.array([.02, .065, .072, .070, .06, -.02])
        if sg < 0: X, Y, hh = X[:, ::-1], Y[:, ::-1], hh[::-1]
        auf_flaeche(f, X, Y, rand, np.tile(hh, (36, 1)), .9, 'leiste', [t])
        continue
        u = np.linspace(0, 1, 12); w = np.linspace(0, 1, 7); X = (.12 + .42*u[:, None]*(.35 + .65*w[None]) + .10*w[None])*sg; Y = yo - .20 + .36*u[:, None] - .30*w[None]*(1 - .5*u[:, None])
        if sg < 0: X, Y = X[:, ::-1], Y[:, ::-1]
        auf_flaeche(f, X, Y, hemdk, np.full((12, 7), .085), 1., 'hemd', [t])
    ys = np.linspace(t.V[:, 1].min() + .12, yt + .02, 50); auf_flaeche(f, np.tile([-.13, -.12, .0, .12, .13], (50, 1)), np.tile(ys[:, None], (1, 5)), rand, np.tile([-.05, .035, .045, .035, -.05], (50, 1)), .8, 'leiste', [t]); P = np.vstack([t.V] + [q.V for q in f.teile['leiste']])
    for i in range(5):   # der zweite von oben fehlt
        if i == 3: continue
        y = yt - .12 - (4 - i)*.50; q = P[np.hypot(P[:, 0], P[:, 1] - y) < .2]
        if len(q): f.an('Spine1' if i > 2 else 'Spine' if i else 'Hips', dreh([(0, .06), (.045, .055), (.075, .04), (.08, 0)], 16, p=[0, y, q[:, 2].max() - .01], farbe='#5a3a20', rot=rotx(90)), name='knopf')
    for x in (-.80, .80): yy = np.linspace(hy + .0, hy + .66, 8); xx = np.linspace(-.34, .34, 6); auf_flaeche(f, x + np.tile(xx, (8, 1)), np.tile(yy[:, None], (1, 6)), rand, np.pad(np.full((6, 4), .055), 1, constant_values=-.03), .9, 'tasche', [t])
    kragen(f, hemdk, .19, .20, auf=27, r0=.60, r1=.70); return t
def stoppeln(f, n, farbe, y0=6.36, sx=.17, sy=.075, seed=3):
    rng = np.random.default_rng(seed)
    for _ in range(n):
        x, y = rng.normal(0, sx), y0 + rng.normal(0, sy)
        if y > 6.46 or y < 6.18 or abs(x) > .34: continue
        f.st.flaeche([(x - .0021, y), (x, y + .0065), (x + .0021, y), (x, y - .0065)], farbe, .004)
def zaehne_glatt(f):
    """Schneidekanten auf eine ruhige Linie bringen, sonst sieht die Reihe in der Naehe zackig aus"""
    t = f.teile['mund'][0]; V = t.V; u = np.abs(np.asarray(t.M['kiefer'])).sum(1) > 1e-9; ab = np.linspace(-1, 1, 19)*np.abs(V[:, 0]).max(); mi = (ab[1:] + ab[:-1])/2
    for unten in (False, True):
        ix = np.flatnonzero(u == unten); sg = 1 if unten else -1; k = np.array([np.max(sg*V[ix][(V[ix, 0] >= a) & (V[ix, 0] <= b), 1], initial=-9e9) for a, b in zip(ab[:-1], ab[1:])]); ok = k > -9e8; p = np.polyfit(mi[ok]**2, k[ok], 1); grenze = np.polyval(p, V[ix, 0]**2) - .018*f.kopf; V[ix, 1] = sg*np.minimum(sg*V[ix, 1], grenze)
    V[:, 2] -= .30*np.clip((V[:, 2].max() - V[:, 2] - .16)/.05, 0, 1)   # Backenzaehne weit nach hinten, sonst stehen sie als dunkle Kloetze in den Mundwinkeln
@do
def martin():
    f = Figur(dict(name='Martin Vogt', makro=dict(gender=.95, age=.58, muscle=.36, weight=.36, height=.55), kopf=1.10)); glatt_gesicht(f); stoppeln(f, 420, '#8b6b4c'); f.augen().mund(); zaehne_glatt(f); f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    kurzhaar(f, '#7d6240', '#b3925f'); hose(f, '#4b3826', .11); schuhe(f, '#1d1a1a', '#3a3a40'); strickjacke(f, '#b98a3a', '#9a6f2b', '#a9c4dc', '#bcd3e6'); return f

def schnauzer(f, farbe, seed=5):
    rng = np.random.default_rng(seed); xs = np.linspace(-.235, .235, 25); o = lambda x: 6.775 - .30*x*x - .06*abs(x)   # dichter Grund, darauf kurze Haare
    f.st.flaeche([(x, o(x) - .004) for x in xs] + [(x, o(x) - (.108 - .055*(abs(x)/.235)**2)) for x in xs[::-1]], farbe, .012)
    for sg in (1, -1):
        for _ in range(210):
            x = rng.uniform(.004, .235); o = 6.775 - .30*x*x - .06*x; y = rng.uniform(o - .075, o); L = rng.uniform(.040, .060); a = np.radians(np.interp(x, [0, .235], [-82, -38]) + rng.normal(0, 6)); f.st.strich([(sg*x, y), (sg*(x + .5*L*np.cos(a)), y + .5*L*np.sin(a)), (sg*(x + L*np.cos(a)), y + L*np.sin(a) - .004)], .010, farbe if rng.uniform() < .72 else '#4a3a31', 5, 'ende', heben=.018)
@do
def reuter():
    f = Figur(dict(name='Reuter', makro=dict(gender=1, age=.66, muscle=.55, weight=.62, height=.56), kopf=1.08)); f.striche_gesicht(falten=1); schnauzer(f, '#2c211c'); f.augen().mund(); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    f.haar(dict(stirn=50, pony=47, seite=-6, hinten=-34, dicke=.05, farbe='#33271f', reihen=3, breite=8, wild=.20, scheitel=25, kante=.25)); t = f.teile['haare'][0]; C = np.array(t.C, float); C = np.tile(C, (len(t.V), 1)) if C.ndim == 1 else C.copy(); c = f.kf.c; q = t.V - c; az = np.degrees(np.abs(np.arctan2(q[:, 0], q[:, 2]))); g = np.exp(-((az - 82)/24)**2)*gs(-q[:, 1], -.35*f.kf.skal, .25*f.kf.skal); C = C*(1 - .75*g[:, None]) + hexc('#a9a49c')*.75*g[:, None]; t.C = C
    hose(f, '#1c2230', .12); schuhe(f, '#17171b', '#1c2230'); m = lambda V: rumpfmaske(f, V, .30) & (V[:, 1] < ny - .02) | armteil(f, V, .30); t = fuell(f, m, lambda P: .10 + .04*gs(P[:, 1], hy, hy + 1), '#24365a', glatt=7, falten=.03); glatt_n(t, 5); saum(f, t, '#1c2b4a', .075, unten=False) if 0 else saum(f, t, '#1c2b4a', .070)
    ys = np.linspace(hy - .02, ny - .42, 60); auf_flaeche(f, np.tile([-.10, -.09, .0, .09, .10], (60, 1)), np.tile(ys[:, None], (1, 5)), '#1f2f50', np.tile([-.05, .060, .068, .060, -.05], (60, 1)), .8, 'leiste', [t]); P = np.vstack([t.V, f.teile['leiste'][0].V])
    for i in range(5): y = hy + .25 + i*.62; q = P[np.hypot(P[:, 0], P[:, 1] - y) < .2]; f.an('Spine1' if i > 1 else 'Spine', dreh([(0, .045), (.035, .04), (.055, .025), (.06, 0)], 14, p=[0, y, q[:, 2].max() - .01], farbe='#8f98a8', rot=rotx(90)), name='knopf')
    for x in (-.62, .62):
        y1 = ny - 1.15; yy = np.linspace(y1 - .62, y1, 8); xx = np.linspace(-.30, .30, 6); auf_flaeche(f, x + np.tile(xx, (8, 1)), np.tile(yy[:, None], (1, 6)), '#213154', np.pad(np.full((6, 4), .040), 1, constant_values=-.03), .9, 'tasche', [t]); yy = np.linspace(y1 - .17, y1 + .03, 5); auf_flaeche(f, x + np.tile(xx*1.04, (5, 1)), np.tile(yy[:, None], (1, 6)), '#1c2b4a', np.pad(np.full((3, 4), .065), 1, constant_values=-.03), .9, 'tasche', [t])
    kragen(f, '#1f2f50', .34, .46, auf=15, r0=.64, r1=.70); c = f.g('Hips'); n = 60; V = []; T = []; B = np.vstack([t.V] + [q.V for q in f.teile['kleidung']]); yb = hy - .02   # Guertel mit Schnalle
    for i in range(n):
        a = 2*np.pi*i/n; d = np.array([np.sin(a), np.cos(a)]); q = B[abs(B[:, 1] - yb) < .16]; r = np.max(np.where(np.abs((q[:, [0, 2]] - c[[0, 2]]) @ np.array([d[1], -d[0]])) < .14, (q[:, [0, 2]] - c[[0, 2]]) @ d, 0)) + .035
        for y_, h_ in ((-.12, 0), (-.11, .05), (.11, .05), (.12, 0)): V.append([c[0] + d[0]*(r + h_), yb + y_, c[2] + d[1]*(r + h_)])
    for i in range(n):
        for j in range(3): a, b_ = i*4 + j, ((i+1) % n)*4 + j; T += [(a, b_, a+1), (a+1, b_, b_+1)]
    f.dazu('guertel', Teil(np.array(V), np.array(T), hexc('#141418'), np.tile(f.nur('Hips'), (len(V), 1)), kante=.8)); z = max(q[2] for q in V); f.an('Hips', quader(.34, .22, .05, (0, yb, z + .02), '#a9adb4'), name='schnalle'); return f

def gerade_pulli(f, t, hy, ny):
    """ausgeleiert: keine Taille. Der Rumpf haengt wie ein Sack von den Schultern, unten am weitesten, vorn eine Beule"""
    W = np.asarray(t.W); arm = W[:, [i for i, n in enumerate(f.kn) if 'Arm' in n or 'Hand' in n]].sum(1); V = t.V; c = f.g('Spine'); y1 = ny - 1.35; m = (1 - gs(arm, .12, .45))*(1 - gs(V[:, 1], y1 - .7, y1 + .3))
    q = (V[:, 1] > y1 - .5) & (V[:, 1] < y1) & (arm < .1); bx = np.percentile(np.abs(V[q, 0]), 97)*1.10; z = V[q, 2]; z0 = (z.max() + z.min())/2; bz = (z.max() - z.min())/2; a = np.arctan2(V[:, 0], V[:, 2] - z0); u = np.clip((y1 - V[:, 1])/(y1 - hy + .6), 0, 1)
    ziel = (np.abs(np.sin(a)/(bx*(1 + .10*u)))**2.6 + np.abs(np.cos(a)/(bz*(1 + .22*u)))**2.6)**(-1/2.6)*(1 + .035*np.sin(a*5 + 3*u) + .03*np.sin(a*9 - 5*u) + .10*np.exp(-((u - .75)/.25)**2)*np.clip(np.cos(a), 0, 1)); r = np.hypot(V[:, 0], V[:, 2] - z0); n = np.maximum(r, ziel); k = 1 + m*(n/np.maximum(r, 1e-6) - 1); V[:, 0] *= k; V[:, 2] = z0 + (V[:, 2] - z0)*k
@do
def beisitzer():
    """zu lang, zu duenn, vom Sitzen krumm. Ausgeleierter brauner Strickpullover, Cordhose an Knien und Gesaess blank, nackte lange Fuesse"""
    f = Figur(dict(name='Der Beisitzer', makro=dict(gender=.9, age=.80, muscle=.22, weight=.12, height=1.0), kopf=1.02)); f.striche_gesicht(falten=0, ecken=0, kinn=0); f.augen().mund(); ny, hy = f.g('Neck')[1], f.g('Hips')[1]
    for s in ('Left', 'Right'): _fb.handmass(f, s, 1.24, .94)
    _fb.neuhaut(f); y0 = f.V[:, 1].min(); zi = f.W[:, [i for i, n in enumerate(f.kn) if 'Foot' in n or 'ToeBase' in n]].sum(1); hz = f.g('LeftFoot')[2]; g = gs(zi, .3, .9); f.V[:, 2] += (f.V[:, 2] - hz)*.20*g
    for n in list(f.J):
        if 'ToeBase' in n: f.J[n] = [np.array([p[0], p[1], p[2] + (p[2] - hz)*.20]) for p in f.J[n]]
    f.Nk = normalen(f.V, _fb._fig.koerper()); f.Ng = f.glatte_normalen()
    hl = f.V[:, 1].min() + 1.35; t = fuell(f, lambda V: region(f, 'UpLeg', 'Leg', 'Hips', ab=.6) & (V[:, 1] > hl), lambda P: .15 + .10*gs(P[:, 1], f.g('Hips')[1] - 2, hl), '#6d5a3c', glatt=7, falten=.05); glatt_n(t, 4)
    C = np.tile(hexc('#6d5a3c'), (len(t.V), 1)); kn = f.g('LeftLeg'); a = np.abs(t.V[:, 0]); d = np.sqrt(((a - abs(kn[0]))/.75)**2 + ((t.V[:, 1] - kn[1] - .1)/1.0)**2 + ((t.V[:, 2] - kn[2] - .75)/.75)**2); g = np.clip(1.25 - d, 0, 1)[:, None]; h = gs(-t.V[:, 2], .2, .9)[:, None]*(gs(t.V[:, 1], hy - 1.2, hy - .2))[:, None]; g = np.maximum(g, h*.8); C = C*(1 - .80*g) + hexc('#b3a07c')*.80*g; t.C = C; saum(f, t, '#574629', .05)
    m = lambda V: rumpfmaske(f, V, 1.15) & (V[:, 1] < ny - .10) | armteil(f, V, .80); t = fuell(f, m, lambda P: .20 + .30*(1 - gs(P[:, 1], hy - .6, hy + 1.5)), '#5f4230', glatt=9, falten=.085); gerade_pulli(f, t, hy, ny); glatt_n(t, 3); saum(f, t, '#4c3324', .10); halsbund(f, '#4c3324', tief=.10, breit=.03, r=.50); return f

def baum(n): f = DO[n](); p = AUS + n + '.glb'; ny = f.g('Neck')[1]; f.fertig(p, sichtbar=(lambda V: (V[:, 1] < ny - .42) | (V[:, 1] > ny + .75)) if n == 'beisitzer' else None); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(DO))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, repr(e)); print(''.join(traceback.format_exception(e))[-1800:])
