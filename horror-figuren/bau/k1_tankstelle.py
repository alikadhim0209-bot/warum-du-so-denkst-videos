"""Figuren fuer "Ihre Begleitung hat schon bezahlt. Ich bin allein." (Horror Stories, Kennwort tankstelle). KASSIERER um die 45, muede, Bartstoppeln, rostrotes Hemd (Schild baut film-tankstelle.js). MANN draussen um die 55, schmal, grauer Schnauzbart, graublauer Kittel. DU: nur Jackenaermel und Haende, ohne Alter und Geschlecht. WESEN: lang, wachsweiss, schwarze Augen, Mund mit Haut zugewachsen (die Haut reisst im Film), eigene Haut haengt wie ein Mantel.
Aufruf: MH_DATA=<ordner> python3 bau/k1_tankstelle.py [kassierer mann du wesen]  ->  web/modelle/k1-tankstelle-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from gondel import jacke
from alle import mantel
from monster import Haft, ader, _rohr
from k1_friseur import hemdkragen
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-tankstelle-')
WACHS = '#ddd6c6'
K['k1.tankstelle.kassierer'] = k(dict(kopf=[('lang', .3), ('oval', .35)], kiefer=[('weich', .35), ('breit', .25)], augen=[('tief', .25), ('saecke', .35), ('mittel', .3)], nase=[('lang', .4), ('haken', .25)] , mund=[('breit', .45), ('normal', .4)], ohr=('abstehend', .55), stirn=('hoch', .6), wange=('hohl', .45), koerper=[('schmal', .2)]),
    dict(schoen=1, lidform='haengend', form='gerade', brauen=.060, braue='#40332c', nase=1, ringe=2, falten=1, stirn=1, ecken=0, kinn=0), dict(haut='#d9ab8c', lippe='#a3685c', wange='#c4826a', wangestark=.10, rosig=.45, ring='#6d4c5c', ringstark=.80, nagel='#d0a088'), augen=dict(rp=.13, ri=.42, iris='#6c7a4e'))
K['k1.tankstelle.mann'] = k(dict(kopf=[('eckig', .35), ('dreieck', .3)], kiefer=[('kantig', .4)], augen=[('mittel', .5), ('gross', .3)], nase=[('gross', .3), ('gerade', .35)], mund=[('normal', .7)], ohr=('lang', .45), stirn=('hoch', .3), wange=('hoch', .6), koerper=[('schmal', .5)]),
    dict(schoen=1, lidform='normal', form='gerade', brauen=.080, braue='#a39c92', nase=1, ringe=1, falten=1, stirn=2, ecken=1, kinn=0), dict(haut='#e2b497', lippe='#a86a60', wange='#d0806c', wangestark=.20, rosig=.6, ring='#8a6468', ringstark=.40, nagel='#d6a890'), augen=dict(rp=.13, ri=.44, iris='#4f86b0'))
def stoppeln(f, farbe='#4c4038', n=520):   # Dreitagebart: kurze Punkte auf Kinn und Kiefer, Haut darunter leicht dunkler
    r = np.random.default_rng(9); P = base()[0]; x, y = abs(P[:, 0]), P[:, 1]; w = np.clip((6.90 - y + np.maximum(0, x - .40)*1.4)/.18, 0, 1)*np.clip((P[:, 2] - .05)/.25, 0, 1)*np.clip((y - 5.98)/.14, 0, 1); lip = np.clip(1 - np.hypot(x/.30, (y - 6.60)/.13), 0, 1)*3; w *= np.clip(1 - lip, 0, 1)*f.W0[:, f.names.index('mixamorig:Head')]; f.hautfarbe[:] = f.hautfarbe*(1 - .26*w[:, None]) + hexc('#6a5f5c')*.26*w[:, None]
    for i in range(n):
        x = r.uniform(-.55, .55); y = r.uniform(6.08, 6.92); a = abs(x)
        if (a < .30 and 6.46 < y < 6.73) or (a < .33 and y > 6.84) or (a >= .33 and y > 6.58 + (a - .33)*1.6) or y < 6.10 + max(0, a - .26)*1.35: continue
        f.st.strich([(x, y), (x*1.01, y - .022)], .010, farbe, 3, 'ende')
    return f
def kassierer():
    f = Figur(dict(id='k1.tankstelle.kassierer', name='Kassierer', kopf=1.05, makro=dict(gender=1, age=.60, muscle=.44, weight=.50, height=.60), farben=dict())); stoppeln(f)
    f.striche_gesicht().augen(weiss='#f0e9e0', licht=.105).mund(zahn='#e6dcc4')
    f.haar(dict(weich=1, welle=.05, schwung=.3, stirn=46, pony=44, seite=4, hinten=-22, langvorn=.15, lang=.05, farbe='#3f2f27', breite=8, wild=.9, scheitel=26, dicke=.085, bausch=.10, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#2d3340']).kleid('shoes03', ['#1b191c']).kleid('namuhekam_male_polo_shirt', ['#b4482c', '#e7c46a'], 2, lift=.05, falten=.03); hemdkragen(f, '#8f3822', 1.12); f.teile['stoff'][-1].mu = None; f.fertig(AUS + 'kassierer.glb')
def mann():
    f = Figur(dict(id='k1.tankstelle.mann', name='Mann draussen', kopf=1.03, makro=dict(gender=1, age=.72, muscle=.46, weight=.36, height=.58), farben=dict()))
    f.striche_gesicht().augen(weiss='#f4eee6', licht=.12).mund(zahn='#e9e1cc')
    f.haar(dict(weich=1, welle=.03, schwung=.2, stirn=40, pony=34, seite=0, hinten=-20, langvorn=.35, lang=.05, farbe='#a8a298', breite=7, wild=1.1, scheitel=10, dicke=.07, bausch=.04, reihen=4, kante=.4))
    for sx in (1, -1):   # voller Schnauzbart
        for i in range(30): u = i/29; x = .010 + .315*u; y = 6.815 - .055*u**2; f.st.strich([(sx*x, y + .035), (sx*(x + .020), y - .035), (sx*(x + .048), y - .125 - .035*u)], .042, ['#a8a094', '#c4bdb0', '#857d73'][i % 3], 7, 'ende', heben=.030 + .010*(i % 3))
    f.kleid('toigo_wool_pants', ['#3a3f49']).kleid('shoes05', ['#8a5a34', '#3a2a20']).kleid('toigo_fisherman_sweater', ['#e4dcc8'], falten=.04)
    mantel(f, '#5f7f9c', .27, 4.3, .10); hemdkragen(f, '#52708b', 1.22); f.teile['stoff'][-1].mu = None; f.fertig(AUS + 'mann.glb')
def du():
    f = Figur(dict(id='k1.tankstelle.du', name='Du', kopf=1.0, makro=dict(gender=.5, age=.48, muscle=.45, weight=.42, height=.55), farben=dict(haut='#cf9f80', rosig=.55, nagel='#d8a890', ringstark=0)))
    f.striche_gesicht().augen().mund(); f.haar(dict(weich=1, welle=.05, schwung=.3, stirn=34, pony=30, seite=0, hinten=-24, langvorn=.3, lang=.1, farbe='#1a1a1e', breite=9, wild=.5, scheitel=14, dicke=.11, bausch=.2, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#3c4250']).kleid('shoes03', ['#26221f']).kleid('toigo_fisherman_sweater', ['#d9a441'], lift=.05, falten=.05); jacke(f, '#3d5a86'); f.fertig(AUS + 'du.glb')
def wesen():
    f = Figur(dict(id='k1.tankstelle.wesen', name='Wesen', kopf=1.30, kopfform=(.88, 1.20, 1.0), form={'head/head-fat-decr': 1.0, 'nose/nose-scale-depth-decr': 1.6, 'nose/nose-scale-horiz-decr': 1.0, 'nose/nose-scale-vert-decr': .8, 'mouth/mouth-scale-horiz-incr': 1.6, 'mouth/mouth-lowerlip-height-decr': 1.0, 'mouth/mouth-upperlip-height-decr': 1.0, 'lr:eyes/eye-scale-incr': 1.3, 'lr:ears/ear-scale-decr': 1.0},
        makro=dict(gender=.8, age=.66, muscle=.30, weight=.06, height=.86), strecken=dict(Neck=3.4, Spine1=1.15, Arm=1.35, ForeArm=1.55, Hand=1.1, **{f'Hand{n}{i}': 1.9 for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}, **{f'HandThumb{i}': 1.5 for i in (2, 3)}), farben=dict(haut=WACHS, lippe='#cfc3b2', rosig=.05, wange='#cfc3b2', wangestark=0, ringstark=.55, ring='#8f8378', mund='#1a0c10', nagel='#8f8468')))
    f.striche_gesicht(brauen=.002, braue=WACHS, falten=0, ringe=1, stirn=0).augen(weiss='#15100f', iris='#090708', ri=.60, rp=.40, licht=.07).mund(zahn='#b9a878', fleisch='#4a2026', zunge='#4a2026')
    rng = np.random.default_rng(4); h = Haft(f)
    for s in (1, -1):
        for P in ([(.10*s, 7.95), (.20*s, 7.75), (.33*s, 7.62)], [(.60*s, 7.35), (.55*s, 7.12), (.44*s, 6.95)], [(.50*s, 6.55), (.40*s, 6.38), (.22*s, 6.28)], [(.45*s, 8.05), (.52*s, 7.82), (.60*s, 7.60)]): ader(f, P, rng, .010, '#a79aa0', 3)
    # Haut ueber dem Mund: 21 Streifen, die zusammen eine glatte Flaeche bilden. Jeder ist in der Mitte durchtrennt (zwei Haelften liegen aufeinander); der Morph "riss" zieht sie als Fetzen auseinander. mundhaut0..3 reissen im Film nacheinander.
    n = 21; X = np.linspace(-.40, .40, n + 1); m = 9; oben = lambda x: 6.82 - .55*abs(x)**2; unten = lambda x: 6.33 + .55*abs(x)**2
    for i in range(n):
        x0, x1 = X[i], X[i + 1]; xm = (x0 + x1)/2; lo, lu = rng.uniform(.28, .62), rng.uniform(.28, .62); rand = np.clip((.40 - abs(xm))/.12, 0, 1)
        for seite, l in ((0, lo), (1, lu)):
            V, N, W, T, C = [], [], [], [], []; MM = {}; R_ = []
            for j in range(m):
                q = j/(m - 1); g = .5*q if seite == 0 else 1 - .5*q
                for e, x in ((0, x0), (1, x1)):
                    yo, yu = oben(x), unten(x); y = yo + (yu - yo)*g; p, nn, w, _ = h.punkt(x, y); _, _, _, Mo = h.punkt(x, yo); _, _, _, Mu = h.punkt(x, yu); 
                    c_ = np.array([p[0], p[1], p[2]]); V.append(c_ + nn*(.012 + .050*np.sin(np.pi*g)*rand)); N.append(nn); W.append(w); glatt = g*g*(3 - 2*g)
                    for a in Mo: MM.setdefault(a, []).append(Mo[a]*(1 - glatt) + Mu[a]*glatt)
                    C.append(hexc(WACHS)*(1 - .05*np.sin(np.pi*g)*((i*7 % 3)/2)))
            V = np.array(V); an = V[:2].copy()   # Anker am Lippenrand
            for j in range(m):
                q = j/(m - 1)
                for e in (0, 1):
                    k_ = 2*j + e; quer = (V[2*j] + V[2*j + 1])/2; ziel = an[e] + (V[k_] - an[e])*l; ziel = ziel + (quer - V[k_])*q**1.5*.95 + np.array([0, 0, .05 + .05*np.sin(i*2.1)])*q; R_.append(ziel - V[k_])
            for j in range(m - 1): a_ = 2*j; T += [(a_, a_ + 2, a_ + 1), (a_ + 1, a_ + 2, a_ + 3)] if seite == 0 else [(a_, a_ + 1, a_ + 2), (a_ + 1, a_ + 3, a_ + 2)]
            D = {a: np.array(v) for a, v in MM.items() if np.abs(np.array(v)).max() > 1e-4}; D['riss'] = np.array(R_)
            f.dazu(f'mundhaut{(i*3) % 4}', Teil(V, np.array(T), np.clip(np.array(C), 0, 1), np.array(W), D, np.array(N), art='stoff', kante=0))
    f.kleid('toigo_wool_pants', ['#cbc3b3']); mantel(f, WACHS, .10, 1.2, .05); f.teile.pop('leiste', None); f.fertig(AUS + 'wesen.glb')
FN = dict(kassierer=kassierer, mann=mann, du=du, wesen=wesen)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
