"""Figuren fuer "40 Meter hoch: Der Retter klopft. Mach nicht auf!" (Horror Stories). Alle erwachsen: LEA 27, JONAS 23, RETTER 37, FRAU 48.
Aufruf: MH_DATA=<ordner> python3 bau/gondel.py [lea jonas retter frau]  ->  web/modelle/gd-*.glb"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from melden import *
from alle import mantel, brille, kapuze
AUS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../web/modelle/gd-')
ROT, ROTB = '#8f3b1b', '#7e3418'
K['gondel.lea'] = k(dict(kopf=[('dreieck', .45), ('oval', .3)], kiefer=[('spitz', .35), ('weich', .3)], augen=[('gross', .55), ('mandel', .25)], nase=[('stups', .35), ('schmal', .3)], mund=[('voll', .45), ('herz', .3)], ohr=('klein', .5), wange=('hoch', .5), koerper=[('schmal', .3)]),
    dict(jung=1, schoen=1, lidform='rund', form='gerade', brauen=.044, braue=ROTB, nase='fluegel', wimpern=3, ecken=0, kinn=0), dict(haut='#ecc3a6', lippe='#b0605a', wange='#e2937c', wangestark=.20, rosig=.8, nagel='#e0ab98'), augen=dict(rp=.17, ri=.46, iris='#6d8a6a'))
K['gondel.jonas'] = k(dict(kopf=[('schmal', .5), ('dreieck', .25)], kiefer=[('kantig', .35), ('lang', .2)], augen=[('mittel', .6), ('haengend', .25)], nase=[('gerade', .5), ('schmal', .2)], mund=[('normal', 1)], ohr=('abstehend', .35), wange=('flach', .4), koerper=[('schmal', .5), ('langbeinig', .3)]),
    dict(jung=1, schoen=1, lidform='normal', form='gerade', brauen=.056, braue=ROTB, nase='fluegel', ringe=1, ecken=0, kinn=0), dict(haut='#ddc4ba', lippe='#74789e', wange='#c98f8c', wangestark=.12, rosig=.45, ring='#75607c', ringstark=.62, nagel='#a9a4bc'), augen=dict(rp=.16, ri=.42, iris='#6d8a6a'))
K['gondel.retter'] = k(dict(kopf=[('eckig', .45), ('lang', .15)], kiefer=[('kantig', .7), ('grube', .3)], augen=[('mittel', .7), ('tief', .15)], nase=[('gerade', .55), ('gross', .12)], mund=[('normal', 1), ('breit', .2)], ohr=('anliegend', .6), wange=('hoch', .5), koerper=[('v', .8)]),
    dict(schoen=1, form='gerade', brauen=.062, braue='#2a211d', nase='fluegel', lidform='normal', falten=0, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#d9b8a4', lippe='#95655f', wange='#c79884', wangestark=.08, rosig=.3, ring='#6c5a6c', ringstark=.50, nagel='#c9b2ae'), augen=dict(rp=.150, ri=.44, iris='#86a9ba'))
K['gondel.frau'] = k(dict(kopf=[('rund', .5), ('oval', .3)], kiefer=[('weich', .6)], augen=[('mittel', .7), ('weit', .2)], nase=[('kurz', .3), ('gerade', .3)], mund=[('normal', 1), ('duenn', .2)], ohr=('normal', 1), wange=('pausbacken', .25), koerper=[('birne', .3)]),
    dict(schoen=1, lidform='zart', form='gerade', brauen=.042, braue='#8a7558', nase='fluegel', wimpern=1, falten=1, stirn=0, ringe=1, ecken=0, kinn=0), dict(haut='#e4b99d', lippe='#a8645c', wange='#d68c76', wangestark=.18, rosig=.8, ring='#8c6a6c', ringstark=.42, nagel='#d8a894'), augen=dict(rp=.16, ri=.42, iris='#6a5238'))

def muetze(f, farben, neig=-14): return hut(f, [(1.16, -.24), (1.21, -.21), (1.225, -.12), (1.22, .02), (1.18, .07), (1.17, .10), (1.19, .22), (1.175, .38), (1.11, .54), (.99, .68), (.80, .80), (.55, .88), (.28, .92), (0, .93)], farben, e=24, neig=neig, n=60)
def seitenzopf(f, farbe):   # geflochtener Zopf: hinter dem linken Ohr heraus, ueber die Schulter nach vorn auf die Brust
    n, h, a = f.g('Neck'), f.g('Head'), f.g('LeftArm'); c = np.array([[.34, h[1] + .55, -.52], [.62, h[1] + .10, -.44], [.80, n[1] + .22, -.05], [.80, n[1] - .10, .52], [.70, n[1] - .75, .98], [.64, n[1] - 1.50, 1.16], [.62, n[1] - 2.10, 1.18]], float); u = np.linspace(0, len(c) - 1, 74); P = np.stack([np.interp(u, range(len(c)), c[:, i]) for i in range(3)], 1)
    for _ in range(14): P[1:-1] = (P[:-2] + 2*P[1:-1] + P[2:])/4
    ih, ib = f.nur('Head'), f.nur('Spine2'); m = 10
    for s in range(3):   # drei Straehnen, die sich ueberkreuzen
        ph = s*2*np.pi/3; V = []; W = []; C = []
        for i, p in enumerate(P):
            t = i/(len(P) - 1); w = i*.42 + ph; r = .118*(1 - .35*t)*(1 if t < .93 else max(.25, 1 - (t - .93)*9)); q = p + np.array([.115*np.sin(w)*(1 - .3*t), 0, .070*np.sin(2*w)*(1 - .3*t)]); d = P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]; d /= np.linalg.norm(d); x = np.cross(d, [0, 0, 1.]); x /= np.linalg.norm(x) + 1e-9; y = np.cross(d, x); g = np.clip((t - .10)/.30, 0, 1); g = g*g*(3 - 2*g)
            for j in range(m): b = 2*np.pi*j/m; V.append(q + r*(x*np.cos(b) + y*np.sin(b))); W.append(ih*(1 - g) + ib*g); C.append(hexc(farbe)*(1. - .18*(np.sin(w) < -.3) + .10*np.cos(b)))
        T = [(a_, b_, a_ + m) if q_ else (b_, b_ + m, a_ + m) for i in range(len(P) - 1) for j in range(m) for a_, b_ in [(i*m + j, i*m + (j + 1) % m)] for q_ in (1, 0)]
        f.dazu('zopf', Teil(np.array(V), np.array(T), np.clip(np.array(C), 0, 1), np.array(W), kante=.7))
    e = P[-7]; f.dazu('zopfband', Teil(*(lambda v: (v[0], v[1], v[2]))(dreh([(.13, -.07), (.165, -.05), (.165, .05), (.13, .07)], 14, p=e, farbe='#2f6f5c')), np.tile(ib, (14*4, 1)), kante=.6)) if False else None; return f
def kurzbart(f, farben):   # dichter kurzer Bart, Lippen frei
    r = np.random.default_rng(21); P = base()[0]; x, y = abs(P[:, 0]), P[:, 1]; w = np.clip((6.90 - y + np.maximum(0, x - .40)*1.5)/.16, 0, 1)*np.clip((P[:, 2] - .05)/.25, 0, 1)*np.clip((y - 6.02)/.10, 0, 1); lip = np.clip(1 - np.hypot((x)/.30, (y - 6.60)/.13), 0, 1)*3; w *= np.clip(1 - lip, 0, 1)*f.W0[:, f.names.index('mixamorig:Head')]; f.hautfarbe[:] = f.hautfarbe*(1 - .50*w[:, None]) + hexc(farben[0])*.50*w[:, None]
    for i in range(1100):
        x = r.uniform(-.54, .54); y = r.uniform(6.10, 6.92); a = abs(x)
        if a < .27 and 6.47 < y < 6.71: continue
        if a < .33 and y >= 6.71 and y > 6.80: continue
        if a >= .33 and y > 6.56 + (a - .33)*1.7: continue
        if y < 6.10 + max(0, a - .26)*1.35: continue
        f.st.strich([(x, y), (x*1.01, y - .035), (x*1.03, y - .070)], .020, farben[i % len(farben)], 4, 'ende')
    return f
def sprossen(f):
    r = np.random.default_rng(9)
    for i in range(40): x = r.uniform(.03, .50)*(1 if i % 2 else -1); y = 7.02 + r.normal(0, .055) - abs(x)*.05; d = r.uniform(.010, .018); f.st.strich([(x - d*.5, y), (x, y + .002), (x + d*.5, y)], d, '#c98d6c', 8, 'mitte', heben=.007)
def schuerze(f, farbe, band):   # Latzschuerze: Gitter vorn auf dem Stoff, folgt Brust, Bauch und Beinen; Traeger um den Nacken, Baender um die Taille
    P = np.vstack([t.V for t in f.teile['kleidung']]); W = np.vstack([t.W for t in f.teile['kleidung']]); ny, hy, b = f.g('Neck')[1], f.g('Hips')[1], f.V[:, 1].min(); y1, yt, y0 = ny - .95, hy + .95, b + 5.0; vorn_ = P[:, 2] > -.2; P, W = P[vorn_], W[vorn_]; nx, nz = 27, 60; V = []; ww = []
    for y in np.linspace(y1, y0, nz):
        b_ = .98 if y > yt + .5 else .98 + .72*min(1, (yt + .5 - y)/.7)
        for x in np.linspace(-b_, b_, nx): d = np.hypot(P[:, 0] - x, P[:, 1] - y); n = d < .34; z = P[n, 2].max() if n.any() else np.nan; i = np.argmin(d); V.append([x, y, z]); ww.append(W[i])
    V = np.array(V).reshape(nz, nx, 3); Z = V[:, :, 2]
    for r in range(nz): q = Z[r]; g = ~np.isnan(q); Z[r] = np.interp(range(nx), np.where(g)[0], q[g])
    for r in range(1, nz): Z[r] = np.where(V[r, :, 1] < hy - .2, np.maximum(Z[r], Z[r-1] - .035), Z[r])
    for _ in range(10): Z[1:-1, 1:-1] = np.maximum(Z[1:-1, 1:-1]*.999, (Z[:-2, 1:-1] + Z[2:, 1:-1] + Z[1:-1, :-2] + Z[1:-1, 2:])/4)
    V[:, :, 2] = Z + .10 + .030*np.sin(V[:, :, 0]*7)*np.clip((yt - V[:, :, 1])/2, 0, 1); V = V.reshape(-1, 3); ww = np.array(ww).reshape(nz, nx, -1)
    for _ in range(6): ww[1:-1] = (ww[:-2] + ww[1:-1]*2 + ww[2:])/4; ww[:, 1:-1] = (ww[:, :-2] + ww[:, 1:-1]*2 + ww[:, 2:])/4
    T = [t for r in range(nz - 1) for c in range(nx - 1) for a in [r*nx + c] for t in ((a, a + nx, a + 1), (a + 1, a + nx, a + nx + 1))]; f.dazu('kleidung', Teil(V, np.array(T), hexc(farbe), ww.reshape(nz*nx, -1), kante=.8)); return f
def weiter(f, d=.15): t = f.teile['kleidung'][-1]; t.V = t.V + t.N*np.array([1, 0, 1])*d   # Mantelschoss weiter, damit die Hose beim Beugen nicht durchstoesst
def jacke(f, farbe, ab=.24):   # gerade Jacke bis zur Huefte: Rumpf und Aermel aus der Koerperflaeche, Saum glatt, keine Taille, keine Glocke
    hy = f.g('Hips')[1]; ho = region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.6); be = region(f, 'Hips', 'LeftUpLeg', 'RightUpLeg', ab=.5); saum = hy - .62; ny = f.g('Neck')[1]
    f.huelle(lambda V: ho | (be & (V[:, 1] > saum - .35)), ab, farbe, falten=.035, glatt=6); t = f.teile['kleidung'][-1]; P = t.V; arm = t.W[:, [i for i, n in enumerate(f.kn) if re.search('Arm|Hand', n)]].sum(1); ru = arm < .30; a = np.arctan2(P[:, 0], P[:, 2]); r = np.hypot(P[:, 0], P[:, 2]); n = 48; b_ = ((a + np.pi)/(2*np.pi)*n).astype(int) % n; R = np.zeros(n); zone = ru & (P[:, 1] < hy + 1.6)
    for i in range(n): q = zone & (b_ == i); R[i] = r[q].max() if q.any() else 0
    for _ in range(4): R = np.maximum(R, .98*(np.roll(R, 1) + np.roll(R, -1))/2)
    for _ in range(3): R = (np.roll(R, 1) + 2*R + np.roll(R, -1))/4
    u = (a + np.pi)/(2*np.pi)*n - .5; i0 = np.floor(u).astype(int); fr = u - i0; Z = R[i0 % n]*(1 - fr) + R[(i0 + 1) % n]*fr; k = np.clip((hy + 3.0 - P[:, 1])/1.8, 0, 1); k = k*k*(3 - 2*k)*ru; neu = np.maximum(r, Z*.985)*k + r*(1 - k); P[:, 0] *= neu/np.maximum(r, 1e-6); P[:, 2] *= neu/np.maximum(r, 1e-6); P[:, 1] = np.where(ru & (P[:, 1] < saum), saum, P[:, 1])
    ih = f.nur('Hips'); q = np.clip((hy + .3 - P[:, 1])/.6, 0, 1)[:, None]*ru[:, None]; t.W = t.W*(1 - .75*q) + ih*.75*q; t.N = normalen(P, t.T) if hasattr(t, 'T') else t.N; kragenring(f, farbe); return f
def lea():
    f = Figur(dict(id='gondel.lea', name='Lea', kopf=1.06, makro=dict(gender=0, age=.44, muscle=.46, weight=.40, height=.52), farben=dict(ringstark=0))); sprossen(f)
    f.striche_gesicht().augen(weiss='#f7f3ee', licht=.115).mund(zahn='#f7f3ea'); f.haar(dict(weich=1, welle=.05, schwung=.35, stirn=34, pony=30, seite=4, hinten=-26, langvorn=.55, lang=.15, farbe=ROT, breite=9, wild=.5, scheitel=22, dicke=.12, bausch=.25, reihen=4, kante=.4)); seitenzopf(f, '#87391b')
    f.kleid('toigo_wool_pants', ['#2c3036']).kleid('toigo_ankle_boots_male', ['#4b3427']).kleid('toigo_fisherman_sweater', ['#2f6148'], lift=.17, falten=.045); schuerze(f, '#35486f', '#c7bda6'); kragenring(f, '#3a7356', .34, 0, .52, .66); f.fertig(AUS + 'lea.glb')
def jonas():
    f = Figur(dict(id='gondel.jonas', name='Jonas', kopf=1.04, makro=dict(gender=1, age=.43, muscle=.46, weight=.34, height=.58), farben=dict(ringstark=0))); sprossen(f)
    f.striche_gesicht().augen(weiss='#f0ebe6', licht=.09).mund(zahn='#f2ede2'); f.haar(dict(weich=1, stirn=30, pony=24, seite=-4, hinten=-28, dicke=.10, farbe=ROT, reihen=3, breite=9, wild=.9, kante=.4, scheitel=-12))
    f.kleid('toigo_wool_pants', ['#3a3f3a']).kleid('shoes03', ['#3b2f26']).kleid('toigo_fisherman_sweater', ['#8b8577', '#8b8577'], teilung=lambda c, y=f.g('Neck')[1]: 1 - ((abs(c[:, 0]) < 1.25) & (c[:, 1] > y - .95)), nur=[0], weg=False); kragenring(f, '#9a9484', .36, 0, .46, .60); mantel(f, '#3f6494', .20, 7.7, .06); weiter(f); muetze(f, ['#4d555e']*5 + ['#5a636d']*9); f.fertig(AUS + 'jonas.glb')
def retter():
    f = Figur(dict(id='gondel.retter', name='Retter', kopf=1.03, makro=dict(gender=1, age=.56, muscle=.62, weight=.46, height=.64), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#ece9e4', licht=.06).mund(zahn='#f0ebe0'); f.haar(dict(weich=1, stirn=40, pony=36, seite=-2, hinten=-24, dicke=.07, farbe='#2a211d', reihen=3, breite=9, wild=.5, kante=.4, scheitel=16)); kurzbart(f, ['#33281f', '#443529', '#2a2019', '#57473a'])
    f.kleid('toigo_wool_pants', ['#2b2f38']).kleid('toigo_ankle_boots_male', ['#2a211b'], lift=.06).kleid('toigo_fisherman_sweater', ['#272b33', '#272b33'], teilung=lambda c, y=f.g('Neck')[1]: 1 - ((abs(c[:, 0]) < 1.25) & (c[:, 1] > y - .95)), nur=[0], weg=False); kragenring(f, '#272b33', .38, 0, .46, .62)
    jacke(f, '#c9591f')
    R_, D_, W_ = '#c01f28', '#7e151c', '#efece4'   # Bergsteigerhelm: glatte Schale, Randlippe, kurzer Schirm, weisser Streifen
    hut(f, [(1.19, -.25), (1.37, -.25), (1.40, -.20), (1.36, -.14), (1.355, .02), (1.35, .14), (1.345, .16), (1.31, .34), (1.30, .36), (1.23, .52), (1.10, .68), (.90, .81), (.62, .90), (.30, .945), (0, .955)], [D_, D_, D_, R_, R_, R_, W_, W_, R_, R_, R_, R_, R_, R_], e=27, neig=-6, n=64); schirm(f, D_, e=24, l=.42, breit=54, tief=-.16); f.fertig(AUS + 'retter.glb')
def frau():
    f = Figur(dict(id='gondel.frau', name='Frau', kopf=1.05, makro=dict(gender=0, age=.62, muscle=.40, weight=.50, height=.50), farben=dict(ringstark=0)))
    f.striche_gesicht().augen(weiss='#f3eee8', licht=.10).mund(zahn='#f2ede0'); f.haar(dict(weich=1, welle=.06, schwung=.4, stirn=30, pony=18, seite=-6, hinten=-30, langvorn=.45, lang=.35, farbe='#b49d74', breite=9, wild=.8, scheitel=-20, dicke=.17, bausch=.55, reihen=4, kante=.4)); brille(f, '#3a2f2c')
    f.kleid('toigo_wool_pants', ['#2e3138']).kleid('toigo_ankle_boots_male', ['#3a3028']).kleid('toigo_fisherman_sweater', ['#d9d2c0', '#d9d2c0'], teilung=lambda c, y=f.g('Neck')[1]: 1 - ((abs(c[:, 0]) < 1.25) & (c[:, 1] > y - .95)), nur=[0], weg=False); kragenring(f, '#e5dfd0', .34, 0, .46, .60); mantel(f, '#1f7078', .19, 7.6, .08); weiter(f); f.fertig(AUS + 'frau.glb')
FN = dict(lea=lea, jonas=jonas, retter=retter, frau=frau)
if __name__ == '__main__':
    for n in sys.argv[1:] or FN: FN[n](); print('fertig', n, flush=True)
