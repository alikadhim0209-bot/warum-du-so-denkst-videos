"""Figuren fuer "Sein Klopfen": python3 klopfen.py  (MH_DATA setzen, siehe hol_daten.sh)"""
import sys
from alle import *

def rauschen(P, k, seed=0):
    r = np.random.default_rng(seed); q = np.zeros(len(P))
    for i in range(5): d = r.normal(size=3); d /= np.linalg.norm(d); q += np.sin((P*k) @ d*(1 + .7*i) + r.uniform(0, 6.3))/(1 + .5*i)
    return q/2.2

def band(f, seite, farben, alt=False, weit=0):
    """Freundschaftsband: geflochtener Ring knapp hinter dem Handgelenk, Knoten und zwei lose Enden."""
    A, B = f.g(seite + 'ForeArm'), f.g(seite + 'Hand'); ax = (B - A)/np.linalg.norm(B - A); u = np.cross(ax, [0, 0, 1.]); u /= np.linalg.norm(u); v = np.cross(ax, u); c = B - ax*.34
    ok = np.zeros(len(f.V), bool); ok[np.unique(koerper())] = True; d = f.V - c; l = d @ ax; q = d[ok & (abs(l) < .32) & (np.linalg.norm(d - np.outer(l, ax), axis=1) < .75)]
    w = np.arctan2(q @ v, q @ u); r = np.hypot(q @ u, q @ v); n = 60; V = []; T = []; C = []; W = f.nur(seite + 'ForeArm')
    def rad(a): g = np.exp(-((w - a + np.pi) % (2*np.pi) - np.pi)**2/.16); return (r*g).sum()/g.sum() + weit
    def rohr(P, dick, farb):
        P = np.array(P); o = len(V); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); m = 7
        for i, p in enumerate(P):
            e1 = np.cross(tg[i], ax + .01); e1 /= np.linalg.norm(e1); e2 = np.cross(tg[i], e1)
            for j in range(m): a = 2*np.pi*j/m; V.append(p + dick*(np.cos(a)*e1 + np.sin(a)*e2)); C.append(hexc(farb(i)))
        for i in range(len(P) - 1):
            for j in range(m): a, b = o + i*m + j, o + i*m + (j+1) % m; T.extend([(a, b, a+m), (b, b+m, a+m)])
    for s in range(6):   # sechs Schnuere, je zwei kreuzen sich
        P = []
        for i in range(n + 1): a = 2*np.pi*i/n; ph = a*7 + s*np.pi/3*2; P.append(c + ax*(-.125 + .05*s + .028*np.sin(ph)) + (rad(a) + .045 + .022*np.cos(ph))*(np.cos(a)*u + np.sin(a)*v))
        rohr(P, .040, lambda i, s=s: farben[(s + (i//5) % 2*2) % len(farben)])
    hin = -v if v[2] < 0 else v   # Knoten zur Vorderseite
    a0 = np.arctan2(hin @ v, hin @ u) + .5; R = rad(a0); rd = np.cos(a0)*u + np.sin(a0)*v; k = c + rd*(R + .09)
    for i in range(3): rohr([k + ax*(.09*np.cos(t)) + (np.cross(rd, ax))*(.09*np.sin(t)) + rd*.02*i for t in np.linspace(0, 6.3, 14)], .045, lambda _, i=i: farben[i % len(farben)])
    for sx, L in ((1, .42), (-1, .30 if not alt else .16)): rohr([k + np.cross(rd, ax)*(L*t) + ax*(sx*.10*t) + rd*(.03 - .05*t) for t in np.linspace(0, 1, 8)], .034, lambda i, sx=sx: farben[1 if sx > 0 else 0])
    V_ = np.array(V); f.dazu('band', Teil(V_, np.array(T), np.array(C), np.tile(W, (len(V_), 1)), kante=.5)); return f

FRISCH = ['#e8322c', '#ffc62e', '#17a89a']; VERWITTERT = ['#a8443c', '#b89a4c', '#4c8078']

def rinde(f, dunkel='#3d3a35', hell='#a5a297', seed=1, st=.55):
    """Haut wie nasses Holz: Maserung laengs der Glieder"""
    V = f.V; arm = f.W0[:, [i for i, n in enumerate(f.names) if any(k in n for k in ('Arm', 'Hand'))]].sum(1)[:, None]; P = V*np.array([4.2, .55, 4.2])*(1 - arm) + V*np.array([.6, 5., 5.])*arm
    n = rauschen(P, 1.5, seed); C = f.hautfarbe; a = np.clip(n*1.2 - .05, 0, 1)[:, None]*st; b = np.clip(-n*1.1 - .25, 0, 1)[:, None]*st*.55
    ko = f.W0[:, f.names.index('mixamorig:Head')][:, None]; a = a*(1 - ko*.45); C[:] = C*(1 - a) + hexc(dunkel)*a; C[:] = C*(1 - b) + hexc(hell)*b; return f

def riss(f, ab, unten, seed=0, loch=.62, zack=.55, arm=None):
    """Kleidung zerfetzen: Saum gezackt abreissen, Loecher; ab = Nummer des ersten Teils. arm = Laenge am Arm (Anteil x)"""
    for t in f.teile['kleidung'][ab:]:
        c = np.asarray(t.V)[np.asarray(t.T)].mean(1); n = rauschen(c, 2.1, seed); z = rauschen(c*[1, .15, 1], 5.5, seed + 3)
        w = (n < loch) & (c[:, 1] > unten + zack*z)
        if arm is not None: w &= abs(c[:, 0]) < arm + .35*rauschen(c*[.1, 1, 1], 6, seed + 5)
        t.T = np.asarray(t.T)[w]
    return f


def dreck(f, seed=0):
    """Stoff wie ein Jahr im Wald: ausgewaschen, unten und in Flecken dunkel vor Naesse"""
    lo = f.V[:, 1].min()
    for k in ('kleidung', 'kapuze'):
        for t in f.teile.get(k, []):
            P = np.asarray(t.V); C = np.array(t.C, float); C = np.tile(C, (len(P), 1)) if C.ndim == 1 else C; g = C.mean(1, keepdims=True); C = (C*.62 + g*.38)*.74
            a = np.clip(rauschen(P, .9, seed)*.9 + .35, 0, 1)[:, None]*.6; C = C*(1 - a) + hexc('#2a2720')*a; t.C = C
    return f

LANG = dict(Neck=2.0, Arm=1.4, ForeArm=1.62, UpLeg=1.2, Leg=1.32, Hand=1.28)
HOLZ = dict(lippe='#4a4642', ring='#1d1b1c', ringstark=1.25, mund='#0b0909', nagel='#26221d', nagelrand='#15120f')

@figur
def bruder():      # der Fahrer, Anfang 20: dunkle Locken, senfgelbes T-Shirt, Freundschaftsband links
    f = Figur(dict(name='Du', makro=dict(gender=1, age=.43, muscle=.5, weight=.42, height=.52), form={**GROSS, 'head/head-oval': .6, 'nose/nose-scale-vert-incr': .3, 'nose/nose-width2-incr': .3, 'chin/chin-width-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .4, 'lr:cheek/cheek-bones-incr': .4}, strecken=dict(Neck=1.12), farben=dict(haut='#c8956f', lippe='#a35c50', wange='#b87860', ringstark=.55, ring='#7a5450')))
    f.striche_gesicht(form='angst', jung=1, ringe=1, brauen=.068, braue='#1c1412').augen(rp=.13, ri=.40, iris='#4a6b3a').mund(zahn='#f3eddf')
    f.haar(dict(pony=16, seite=0, hinten=-34, langvorn=0, lang=0, farbe='#2a1a14', breite=13, wild=2.2, dicke=.19, reihen=3, scheitel=12, bausch=.9))
    f.kleid('toigo_wool_pants', ['#2c3f63']).kleid('shoes05', ['#d8d2c6', '#8a2f2a']).kleid('toigo_basic_tucked_t-shirt', ['#d99a24'], lift=.07, falten=.03)
    return band(f, 'Left', FRISCH)

@figur
def holz1():       # der Kahle: sehr hoch, eingefallen, Reste eines karierten Hemds
    f = Figur(dict(name='Der Erste', makro=dict(gender=1, age=.74, muscle=.25, weight=.06, height=.95), form={**GROSS, 'head/head-fat-decr': 1., 'head/head-scale-vert-incr': 1.1, 'lr:cheek/cheek-volume-decr': 1.4, 'mouth/mouth-scale-horiz-incr': .9, 'nose/nose-volume-decr': .8}, kopf=1.02, strecken={**LANG, 'Neck': 2.4}, farben=dict(haut='#8b887e', **HOLZ)))
    rinde(f, seed=1); f.striche_gesicht(falten=3, ringe=3, stirn=3, brauen=0, krank=1).augen(weiss='#15110f', pupille='#efe9d2', iris='#15110f', rp=.075, ri=.2, glanz=False).mund(zahn='#8d8567', gross=1.2)
    f.kleid('toigo_wool_pants', ['#2a2d31'], weg=False, lift=.06); k = len(f.teile['kleidung']); riss(f, 0, f.V[:, 1].min() + 3.6, 2, .7, .9)
    f.kleid('male_casualsuit02', ['#7a2f2b', '#3a2b2a'], 2, weg=False, lift=.07, ueber=9.2); return riss(f, k, f.g('Hips')[1] + .3, 4, .52, .7, 3.4)

@figur
def holz2():       # die Frau mit den nassen Haaren, Reste eines hellen Kleids
    f = Figur(dict(name='Die Zweite', makro=dict(gender=.1, age=.55, muscle=.25, weight=.08, height=.9), form={**GROSS, 'head/head-oval': 1., 'lr:cheek/cheek-volume-decr': 1.3, 'mouth/mouth-scale-horiz-incr': .9}, kopf=1.05, strecken=LANG, farben=dict(haut='#94938c', **HOLZ)))
    rinde(f, seed=7); f.striche_gesicht(falten=2, ringe=3, brauen=0, krank=1).augen(weiss='#d9d6c8', pupille='#0c0a0a', iris='#cfcbbb', rp=.05, ri=.2, glanz=False, adern=True).mund(zahn='#8d8567', gross=1.2)
    f.haar(dict(pony=46, seite=-24, hinten=-48, langvorn=3.4, lang=3.6, farbe='#14150f', breite=11, wild=1.5, dicke=.05, reihen=2, stirn=44, bausch=.1, scheitel=0))
    f.kleid('toigo_camisole_top', ['#b9b29c'], weg=False, lift=.08); riss(f, 0, f.g('Hips')[1] - .1, 9, .68, .5); k = len(f.teile['kleidung'])
    rock(f, 6.5, .35, '#aaa38c', falten=1); return riss(f, k, f.V[:, 1].min() + 8.2, 12, .66, 1.5)

@figur
def holz3():       # breit, Schaedel kantig, Kapuzenrest, Regenjacke in Fetzen
    f = Figur(dict(name='Der Dritte', makro=dict(gender=1, age=.6, muscle=.55, weight=.2, height=.9), form={**GROSS, 'head/head-square': 1.2, 'lr:cheek/cheek-volume-decr': 1., 'chin/chin-width-incr': .9, 'chin/chin-prominent-incr': .8, 'mouth/mouth-scale-horiz-incr': .9}, kopf=1.0, strecken={**LANG, 'Neck': 1.5}, farben=dict(haut='#77766f', **HOLZ)))
    rinde(f, seed=12); f.striche_gesicht(falten=3, ringe=3, stirn=2, brauen=0, krank=1).augen(weiss='#171310', pupille='#efe9d2', iris='#171310', rp=.09, ri=.2, glanz=False).mund(zahn='#8d8567', gross=1.2)
    f.kleid('toigo_wool_pants', ['#33302a'], weg=False, lift=.06); riss(f, 0, f.V[:, 1].min() + 5.2, 21, .7, .9); k = len(f.teile['kleidung'])
    f.kleid('toigo_fisherman_sweater', ['#4c6b2c'], weg=False, lift=.10, falten=.05); riss(f, k, f.g('Hips')[1] + .2, 23, .55, .8, 4.2); return kapuze(f, '#4c6b2c', '#23301a')

@figur
def holz4():       # klein-koepfig, strohige Haarreste, gestreifter Pullover in Fetzen
    f = Figur(dict(name='Die Vierte', makro=dict(gender=.6, age=.8, muscle=.2, weight=.05, height=.85), form={**GROSS, 'head/head-triangular': 1., 'lr:cheek/cheek-volume-decr': 1.5, 'nose/nose-hump-incr': 1., 'mouth/mouth-scale-horiz-incr': .9}, kopf=1.0, strecken={**LANG, 'Neck': 2.1}, farben=dict(haut='#857f72', **HOLZ)))
    rinde(f, dunkel='#3a322a', seed=31); f.striche_gesicht(falten=3, ringe=3, stirn=1, brauen=0, krank=1).augen(weiss='#c9c3a8', pupille='#0c0a0a', iris='#b9b294', rp=.06, ri=.2, glanz=False, adern=True).mund(zahn='#8d8567', gross=1.2)
    f.haar(dict(pony=30, seite=-12, hinten=-40, langvorn=.9, lang=1.2, farbe='#6b6350', breite=16, wild=2.6, dicke=.04, reihen=1, stirn=52, bausch=.2, luecke=26))
    f.kleid('toigo_wool_pants', ['#4a4238'], weg=False, lift=.06); riss(f, 0, f.V[:, 1].min() + 4.4, 33, .7, .9); k = len(f.teile['kleidung'])
    st = lambda P, C, i: np.where((np.floor(P[:, 1]*1.6) % 2 == 0)[:, None], hexc('#2c4a63'), hexc('#9a9582'))
    f.kleid('toigo_fisherman_sweater', ['#2c4a63'], weg=False, lift=.10, falten=.05, muster=st); return riss(f, k, f.g('Hips')[1] + .1, 35, .52, .8, 5.0)

@figur
def milo():        # der Fuenfte: noch fast ein Mensch, blonde Straehnen, Reste einer roten Collegejacke, verwittertes Band RECHTS (Spiegelbild des Fahrers)
    f = Figur(dict(name='Milo', makro=dict(gender=1, age=.45, muscle=.35, weight=.12, height=.8), form={**GROSS, 'head/head-oval': .8, 'lr:cheek/cheek-volume-decr': 1., 'lr:eyes/eye-scale-incr': 2.0}, kopf=1.08, strecken=dict(Neck=1.6, Arm=1.3, ForeArm=1.45, UpLeg=1.15, Leg=1.25, Hand=1.2), farben=dict(haut='#a19c90', **{**HOLZ, 'lippe': '#6a5450', 'ringstark': 1.0, 'ring': '#383038'})))
    rinde(f, seed=41, st=.42); f.striche_gesicht(form='angst', falten=1, ringe=2, brauen=.05, braue='#5a4c34').augen(weiss='#e4dfce', pupille='#0c0a0a', iris='#5f8fae', rp=.12, ri=.36, glanz=True).mund(zahn='#a8a081')
    f.haar(dict(pony=12, seite=-16, hinten=-42, langvorn=.5, lang=.5, farbe='#b09255', breite=14, wild=2.0, dicke=.08, reihen=2, scheitel=-14, bausch=.2))
    f.kleid('toigo_wool_pants', ['#2f3f5a'], weg=False, lift=.06); riss(f, 0, f.V[:, 1].min() + 3.0, 43, .75, .8); k = len(f.teile['kleidung'])
    f.kleid('toigo_fisherman_sweater', ['#9c2b2b'], weg=False, lift=.10, falten=.05); riss(f, k, f.g('Hips')[1] + .1, 45, .66, .6, 3.6); return band(f, 'Right', VERWITTERT, alt=True)

@figur
def milodamals():  # Milo vor einem Jahr, nur auf dem Foto: gleiche Haare, gleicher roter Pullover, gleiches Band
    f = Figur(dict(name='Milo damals', makro=dict(gender=1, age=.43, muscle=.45, weight=.36, height=.55), form={**GROSS, 'head/head-oval': .8, 'lr:cheek/cheek-bones-incr': .3}, strecken=dict(Neck=1.12), farben=dict(haut='#ecc7a8', lippe='#c06a60', wange='#e09a86', ringstark=.25, ring='#b08478')))
    sommersprossen(f); f.striche_gesicht(jung=1, ringe=0, brauen=.055, braue='#8a6a34').augen(rp=.12, ri=.38, iris='#5f9fce').mund(zahn='#f6f1e4', gross=1.1)
    f.haar(dict(pony=12, seite=-10, hinten=-36, langvorn=0, lang=0, farbe='#d8a548', breite=14, wild=1.8, dicke=.14, reihen=3, scheitel=-14))
    f.kleid('toigo_wool_pants', ['#2f4a78']).kleid('shoes05', ['#e8e4da', '#3a3a3a']).kleid('toigo_fisherman_sweater', ['#c2302c'], lift=.10, falten=.05); return band(f, 'Right', FRISCH, weit=.16)

for _n in ('holz1', 'holz2', 'holz3', 'holz4', 'milo'): F[_n] = (lambda g, i: lambda: dreck(g(), i))(F[_n], len(_n) + ord(_n[-1]))

if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(bau, sys.argv[1:] or ('bruder', 'holz1', 'holz2', 'holz3', 'holz4', 'milo', 'milodamals')): print(*r, 'KB', flush=True)
