"""Figuren fuer "Fuss NICHT auf den Boden!" (Horror Stories, Kennwort supermarkt). FRAU 36 (Birte, Kassiererin), DU 28 (nur Beine und Haende im Bild), KIND (Lotte, gelber Regenmantel), WESEN: erwachsen, in Folie eingeschweisst, ohne Augen.
Aufruf: MH_DATA=<ordner> python3 bau/k1_supermarkt.py [frau du kind wesen]  ->  web/modelle/k1-supermarkt-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import mantel
from gondel import jacke, weiter
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/k1-supermarkt-')
K['k1.supermarkt.frau'] = k(dict(kopf=[('raute', .55), ('oval', .3)], kiefer=[('kantig', .28), ('kurz', .3)], augen=[('gross', .55), ('mandel', .3)], nase=[('schmal', .3), ('lang', .25)], mund=[('voll', .45), ('breit', .25)], ohr=('klein', .5), wange=('hoch', .6), koerper=[('schmal', .3)]),
    dict(schoen=1, lidform='normal', form='gerade', ohne_ecken=1, brauen=.046, braue='#43201a', nase='fluegel', wimpern=3, ringe=0, falten=0, ecken=0, kinn=0), dict(haut='#e9bd9f', lippe='#a9584f', wange='#d98a72', wangestark=.14, rosig=.7, nagel='#c98f80'), augen=dict(rp=.155, ri=.44, iris='#4f6b4a'))
K['k1.supermarkt.kind'] = k(dict(kopf=[('rund', .5)], kiefer=[('kurz', .4), ('weich', .4)], augen=[('gross', .7)], nase=[('stups', .5), ('kurz', .4)], mund=[('klein', .3), ('voll', .3)], ohr=('klein', .4)),
    dict(schoen=1, jung=1, lidform='rund', form='gerade', ohne_ecken=1, brauen=.036, braue='#6a3a22', nase='fluegel', wimpern=2, ecken=0, kinn=0), dict(haut='#f0c7aa', lippe='#c0685e', wange='#e88f7a', wangestark=.22, rosig=.9, nagel='#e2a898'), augen=dict(rp=.16, ri=.48, iris='#4f6b4a'))
def frau():
    f = Figur(dict(id='k1.supermarkt.frau', name='Birte', kopf=1.05, makro=dict(gender=0, age=.53, muscle=.42, weight=.40, height=.50), farben=dict(ring='#7c4a5c', ringstark=.42)))
    f.striche_gesicht()
    for d, s in ((0, .013), (.055, .009)): f.st.strich([(.18 + d*.3, 7.165 - d), (.26, 7.115 - d*1.1), (.36, 7.105 - d), (.46 - d*.6, 7.14 - d*.6)], s, '#8d5560', 18, 'mitte', True)   # Augenringe: seit Dienstag wach
    f.augen(weiss='#f3e9e4', licht=.11).mund(zahn='#f1ebde')
    f.haar(dict(weich=1, welle=.05, schwung=.45, stirn=30, pony=27, seite=-14, hinten=-38, langvorn=.55, lang=.30, farbe='#4e1c17', breite=8, wild=1.1, scheitel=-22, dicke=.15, bausch=.35, reihen=4, kante=.4))
    f.kleid('toigo_wool_pants', ['#2c313c']).kleid('shoes05', ['#3d6f78', '#e4dfd2']).kleid('toigo_fisherman_sweater', ['#d8d3c6', '#d8d3c6'], lift=-.03, falten=.03)
    # Kittel ohne Aermel, weinrot, mit Knopfleiste
    hy, ny = f.g('Hips')[1], f.g('Neck')[1]; ru = region(f, 'Hips', 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'LeftUpLeg', 'RightUpLeg', 'Arm', ab=.45); sch = abs(f.g('LeftArm')[0])
    hals = lambda V: (V[:, 1] > ny - .95 + 1.15*abs(V[:, 0])) & (V[:, 2] > 0)
    f.huelle(lambda V: ru & (V[:, 1] > hy - .95) & (V[:, 1] < ny + .12) & (abs(V[:, 0]) < sch + .42) & ~hals(V), .36, '#7d1f31', glatt=7, falten=.035, weg=False); kragenring(f, '#e4dfd2', .30, 26, .56, .70); f.fertig(AUS + 'frau.glb')
def du():
    f = Figur(dict(id='k1.supermarkt.du', name='Du', kopf=1.0, makro=dict(gender=1, age=.50, muscle=.5, weight=.42, height=.56), farben=dict(haut='#dcae8d', rosig=.7, nagel='#dca58f', ringstark=0)))
    f.striche_gesicht().augen().mund(); f.kleid('toigo_wool_pants', ['#34507a']).kleid('shoes01', ['#9aa0a6', '#e8e6df']).kleid('toigo_fisherman_sweater', ['#2f5a3c'], lift=.03, falten=.04); f.fertig(AUS + 'du.glb')
def kapuze_kind(f, farbe, innen):   # Regenkapuze: glatte Schale um den Kopf, Gesicht frei, Rand mit Wulst
    f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); H = f.kf; S = H.skal; n, m = 48, 20; V = []; C = []; T = []
    def rand(w): return np.radians(52 + 6*np.cos(2*w))   # Oeffnungswinkel um die Blickachse
    for j in range(m + 3):
        for i in range(n):
            w = 2*np.pi*i/n; q = max(0, j - 2)/m; t0 = rand(w) + (np.radians(158) - rand(w))*q; d = np.array([np.sin(t0)*np.cos(w), np.sin(t0)*np.sin(w), np.cos(t0)]); a = np.arctan2(d[0], d[2]); a = a if a >= 0 else max(0., a + 2*np.pi - 1e-7); e = np.arcsin(np.clip(d[1], -1, 1)); off = [.16, .30, .27][min(j, 2)] + .10*np.sin(np.pi*q); r = H.r(a, max(e, np.radians(-24))) + off*S
            p = H.c + d*r; p[2] += .16*S*(1 - q)**3; V.append(p); C.append(hexc(innen if j == 0 else farbe))
    for j in range(m + 2):
        for i in range(n): a, b = j*n + i, j*n + (i + 1) % n; T += [(a, b, a + n), (b, b + n, a + n)]
    f.dazu('kapuze', Teil(np.array(V), np.array(T), np.array(C), np.tile(f.nur('Head'), (len(V), 1)))); return f
def kind():
    f = Figur(dict(id='k1.supermarkt.kind', name='Lotte', kopf=1.10, makro=dict(gender=.05, age=.155, muscle=.45, weight=.5, height=.5), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f8f3ec', licht=.12).mund(zahn='#f8f4ea'); f.haar(dict(weich=1, welle=.03, stirn=34, pony=24, seite=-10, hinten=-30, langvorn=.4, lang=.3, farbe='#8a3f28', breite=9, wild=.5, dicke=.07, bausch=.1, reihen=3, kante=.4))
    f.kleid('toigo_wool_pants', ['#35507c']).kleid('shoes05', ['#b5323a', '#8d2229']); mantel(f, '#f0b81e', .17, 3.0*f.masst() if f.masst() < 1 else 3.0, .10); weiter(f, .05); kapuze_kind(f, '#f0b81e', '#b5830f'); f.fertig(AUS + 'kind.glb')
def wesen():
    f = Figur(dict(id='k1.supermarkt.wesen', name='Wesen', kopf=1.10, kopfform=(.94, 1.10, 1.0), form={'head/head-fat-decr': .8, 'nose/nose-scale-depth-decr': 1.1, 'mouth/mouth-scale-horiz-incr': 1.2, 'mouth/mouth-lowerlip-height-decr': .8, 'mouth/mouth-upperlip-height-decr': .9, 'lr:ears/ear-scale-decr': 1.8, 'lr:ears/ear-wing-decr': 1.4},
        makro=dict(gender=.9, age=.62, muscle=.42, weight=.18, height=.72), strecken=dict(Neck=1.35, Spine1=1.10, Arm=1.45, ForeArm=1.62, UpLeg=1.02, Leg=1.06, **{f'Hand{n}{i}': 1.55 for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}, **{f'HandThumb{i}': 1.3 for i in (2, 3)}), farben=dict(haut='#d9a59b', lippe='#8c4f55', ringstark=0, mund='#1a070b', nagel='#9a7f86')))
    for x in 'lr':   # Augen zugewachsen
        f.V = f.V + f.M['lid_' + x]
        for q in ('lid_', 'auf_', 'kneif_'): f.M[q + x] = f.M[q + x]*0
    V0 = base()[0]; hd = f.W0[:, f.names.index('mixamorig:Head')] > .5; T = koerper(); E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); w = np.zeros(len(V0))
    for sx in (1, -1): w = np.maximum(w, np.clip(1.5 - np.hypot((V0[:, 0] - .31*sx)/.28, (V0[:, 1] - 7.30)/.22), 0, 1))
    w *= hd*(V0[:, 2] > .4); w = w[:, None]; deg = np.zeros(len(V0)); np.add.at(deg, E.ravel(), 1); w[deg == 0] = 0
    for _ in range(120): A = np.zeros_like(f.V); np.add.at(A, E[:, 0], f.V[E[:, 1]]); np.add.at(A, E[:, 1], f.V[E[:, 0]]); f.V = f.V*(1 - w) + w*A/np.maximum(deg, 1)[:, None]
    f.Nk = normalen(f.V, T); f.Ng = f.Nk.copy(); f.mund(zahn='#cdbf9f', fleisch='#4a1c24', zunge='#5a2a34')
    f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); H = f.kf; S = H.skal   # zugedrehter Beutel ueber dem Kopf: eng am Scheitel, dann auffaechernd
    n = 54; prof = [(.62, .02), (.50, .16), (.30, .32), (.15, .46), (.11, .56), (.16, .68), (.30, .84), (.46, .98), (.56, 1.06)]; V = []; C = []; T2 = []; top = H.p(0, np.radians(90), 0)
    for i, (r, y) in enumerate(prof):
        for j in range(n): a = 2*np.pi*j/n; fa = 1 + (.10 + .22*max(0, i - 3)/5)*np.sin(a*9 + i*.5); V.append(top + S*np.array([np.sin(a)*r*fa, y*.9 - .22 + .05*max(0, i - 6)*np.sin(a*5), np.cos(a)*r*fa - .25 - .30*y])); C.append(hexc('#cfdde0')*(.78 + .22*np.sin(a*9 + i*.5)))
    for i in range(len(prof) - 1):
        for j in range(n): a, b = i*n + j, i*n + (j + 1) % n; T2 += [(a, b, a + n), (b, b + n, a + n)]
    f.an('Head', (np.array(V), np.array(T2), np.clip(np.array(C), 0, 1)), name='zopf', kante=.7)
    ho = region(f, 'Hips', 'UpLeg', 'Leg', ab=.5); hy, kn = f.g('Hips')[1], f.g('LeftLeg')[1]; f.huelle(lambda V: ho & (V[:, 1] < hy + .55) & (V[:, 1] > kn - 2.2), .09, '#2b3340', glatt=4, falten=.05)
    ob = region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', 'Hips', 'Arm', ab=.55); ny = f.g('Neck')[1]; ae = abs(f.g('LeftForeArm')[0])*.62 + abs(f.g('LeftArm')[0])*.38
    f.huelle(lambda V: ob & (V[:, 1] > hy - .2) & (V[:, 1] < ny + .05) & (abs(V[:, 0]) < ae), .09, '#c9d2d6', glatt=4, falten=.05); f.fertig(AUS + 'wesen.glb')
FN = dict(frau=frau, du=du, kind=kind, wesen=wesen)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
