"""Figuren fuer "Klassentreffen". Aufruf: MH_DATA=<ordner> python3 klassentreffen.py [name ...]"""
import sys, os, numpy as np
import alle
from alle import *
for _n in list(F): del F[_n]
NAVY = '#24345e'

# ------------------------------------------------------------------ Zubehoer
def naechste(f, P, name='kleidung', k=6):
    """Fuer Punkte (x,y) vorn auf der Kleidung: z und Knochengewichte der naechsten Stoffpunkte"""
    V = np.vstack([t.V for t in f.teile[name]]); W = np.vstack([t.W for t in f.teile[name]]); q = V[:, 2] > 0; V, W = V[q], W[q]; z = []; w = []
    for x, y in P:
        d = np.hypot(V[:, 0]-x, V[:, 1]-y); i = np.argsort(d)[:14]; i = i[V[i, 2] > V[i, 2].max() - .25][:k]; g = 1/(d[i] + .02); g /= g.sum(); z.append((V[i, 2]*g).sum()); w.append((W[i]*g[:, None]).sum(0))
    return np.array(z), np.array(w)

BUCHST = {  # Strichzuege im Feld 0..1 x 0..1
 'A': [[(0, 0), (.5, 1), (1, 0)], [(.2, .38), (.8, .38)]], 'B': [[(0, 0), (0, 1), (.65, 1), (.85, .85), (.85, .65), (.65, .53), (0, .53)], [(.65, .53), (.95, .38), (.95, .15), (.7, 0), (0, 0)]], 'I': [[(.5, 0), (.5, 1)]],
 '2': [[(.05, .78), (.2, .97), (.5, 1), (.8, .95), (.92, .72), (.75, .45), (0, 0), (.95, 0)]], '0': [[(.5, 0), (.12, .15), (0, .5), (.12, .85), (.5, 1), (.88, .85), (1, .5), (.88, .15), (.5, 0)]], '6': [[(.85, .95), (.5, 1), (.12, .75), (0, .35), (.12, .08), (.5, 0), (.88, .1), (.95, .33), (.8, .52), (.5, .58), (.1, .45)]]}
def aufdruck(f, text, y0, h, b, abst, farbe='#e9e2c8', dick=.075, hebe=.035):
    """Druck auf dem Pulli: Baender, die dem Stoff folgen"""
    y0 += f.g('Neck')[1]; n = len(text); g = sum(b*(.45 if c == ' ' else .35 if c == 'I' else 1) + abst for c in text) - abst; x = -g/2
    for c in text:
        w = b*(.45 if c == ' ' else .35 if c == 'I' else 1)
        for zug in BUCHST.get(c, []):
            P = []
            for p, q in zip(zug, zug[1:]): P += [np.array(p)*(1-u) + np.array(q)*u for u in np.linspace(0, 1, 6)[:-1]]
            P.append(np.array(zug[-1])); P = np.array(P)*[w, h] + [x, y0]; tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True) + 1e-9; nn = np.stack([-tg[:, 1], tg[:, 0]], 1); R = np.vstack([P + nn*dick/2, P - nn*dick/2]); z, W = naechste(f, R); m = len(P); T = []
            for i in range(m-1): T += [(i, i+m, i+1), (i+1, i+m, i+m+1)]
            f.dazu('aufdruck', Teil(np.column_stack([R, z + hebe]), np.array(T), hexc(farbe), W, kante=.0))
        x += w + abst
    return f

def enger(f, farbe, h, auf, r0, r1):
    """den weiten Mantelkragen durch einen engeren ersetzen"""
    f.teile['kragen'].pop(); return kragenring(f, farbe, h, auf, r0, r1)

def gleiches_zusammen(f, ab=0):
    """gleichfarbige Kleiderteile zu einem Netz verbinden (sonst zeichnet jedes Muster Umrisse)"""
    L = f.teile['kleidung']; neu = L[:ab]; d = {}
    for t in L[ab:]: d.setdefault(tuple(np.round(np.asarray(t.C[0], float), 3)), []).append(t)
    for q in d.values():
        z = zusammen(q); z.mu = None; z.kante = q[0].kante; z.art = q[0].art; neu.append(z)
    f.teile['kleidung'] = neu; return f

def unterhemd(f, farbe):
    """was unter der Jacke hervorschaut, ist Stoff statt Haut"""
    f.hautfarbe[region(f, 'Spine', 'Spine1', 'Spine2', 'Shoulder', ab=.45)] = hexc(farbe); return f

def wulst(P, r, farbe, n=6):
    """Rohr durch Punkte"""
    P = np.array(P, float); V = []; T = []; tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True) + 1e-9; u = np.array([.13, .97, .2]); R = np.full(len(P), r) if np.ndim(r) == 0 else np.array(r)
    for i in range(len(P)):
        a = np.cross(tg[i], u); a /= np.linalg.norm(a); b = np.cross(tg[i], a)
        for k in range(n): V.append(P[i] + R[i]*(a*np.cos(2*k*np.pi/n) + b*np.sin(2*k*np.pi/n)))
    for i in range(len(P)-1):
        for k in range(n): a, b = i*n+k, i*n+(k+1) % n; T += [(a, b, a+n), (b, b+n, a+n)]
    return np.array(V), np.array(T), np.tile(hexc(farbe), (len(V), 1))

def schnuersenkel(f, farbe):
    """Schnuerung auf dem Rist beider Schuhe: fuenf Querbaender, Schleife mit zwei Schlaufen und losen Enden"""
    S = f.teile['kleidung'][-2:] if len(f.teile['kleidung']) > 1 else f.teile['kleidung']; V = np.vstack([t.V for t in S])
    for sd, sg in (('Left', 1), ('Right', -1)):
        A = f.g(sd + 'Foot'); Z = f.g(sd + 'ToeBase'); q = V[V[:, 0]*sg > 0]; r = (Z - A)*[1, 0, 1]; l = np.linalg.norm(r); r /= l; s = np.array([r[2], 0, -r[0]])
        def ob(u, x):   # Oberkante an Stelle u (0 Knoechel .. 1 Ballen), x quer
            p = A + r*l*u + s*x; d = np.hypot(q[:, 0]-p[0], q[:, 2]-p[2]); k = np.argsort(d)[:8]; return np.array([p[0], q[k, 1].max() + .035, p[2]])
        for i in range(5):
            u = .42 + .14*i; w = .20
            for e in (0, .055): f.an(sd + 'Foot', wulst([ob(u + e*(1 if x > 0 else -1)*.8, x*w) for x in np.linspace(-1, 1, 7)], .030, farbe), name='senkel', kante=.5)
        m = ob(.40, 0) + [0, .05, 0]
        for x in (1, -1):
            f.an(sd + 'Foot', wulst([m, m + s*x*.16 + [0, .10, 0] - r*.04, m + s*x*.33 + [0, .06, 0], m + s*x*.36 + [0, -.04, 0] + r*.06, m + s*x*.20 + [0, -.01, 0] + r*.08, m], .028, farbe), name='senkel', kante=.5)
            f.an(sd + 'Foot', wulst([m, m + s*x*.12 + r*.16 + [0, .03, 0], m + s*x*.26 + r*.26 + [0, -.08, 0]], .026, farbe), name='senkel', kante=.5)
        f.an(sd + 'Foot', dreh([(0, -.05), (.06, -.03), (.06, .03), (0, .05)], 8, p=m, farbe=farbe), name='senkel', kante=.5)
    return f

def kurzbart(f, farben, dicht=420, lang=1.0, wangen=True):
    """kurzer Vollbart, Mund frei"""
    rng = np.random.default_rng(11)
    for i in range(dicht):
        x = rng.uniform(-.52, .52); y = rng.uniform(6.20, 6.88)
        if abs(x) < .30 and 6.44 < y < 6.72: continue
        if abs(x) < .30 and y >= 6.72 and y > 6.83: continue
        if abs(x) > .30 and (y < 6.12 + (abs(x) - .30)*1.4 or (y > 6.62 and abs(x) < .44)): continue
        f.st.strich([(x, y), (x*1.01, y - .045*lang), (x*1.03, y - .085*lang)], .018, farben[i % len(farben)], 4, 'ende')
    return f

def flechtzopf(f, farben, laenge=4.6):
    """dicker geflochtener Zopf: vom Hinterkopf ueber die linke Schulter nach vorn"""
    K = f.kf; S = K.skal; N = f.g('Neck'); a = K.p(np.radians(165), np.radians(-22), .06); vorn = lambda y: naechste(f, [(.62, y)])[0][0]
    y1 = N[1] - .55; P = kurve([a, N + [.55, .10, -.42], N + [.86, -.02, .05], np.array([.78, y1, vorn(y1) + .20]), np.array([.72, y1 - 1.1, vorn(y1 - 1.1) + .20]), np.array([.68, y1 - 2.2, vorn(y1 - 2.2) + .20])], 40); n = 40; d = np.linalg.norm(np.diff(P, axis=0), axis=1); s = np.r_[0, np.cumsum(d)]
    kopf, sp = f.nur('Head'), f.nur('Spine2'); tg = np.gradient(P, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); aus = np.array([.35, 0, 1.]); 
    for st in range(3):   # drei Straenge als liegende Acht
        ph = st*2*np.pi/3; Q = []; R = []
        for i in range(n):
            q = np.cross(tg[i], aus if i > 12 else np.array([1., 0, -.6])); q /= np.linalg.norm(q); o = np.cross(q, tg[i]); w = s[i]*2.9 + ph; r = .17*(1 - .45*(i/(n-1))**1.5); Q.append(P[i] + q*np.sin(w)*r*1.05 + o*np.sin(2*w)*r*.55); R.append(r*.80)
        V, T, C = wulst(kurve(Q, 110), np.interp(np.linspace(0, 1, 110), np.linspace(0, 1, n), R), farben[st % len(farben)], 8); u = np.clip((np.repeat(np.linspace(0, 1, 110), 8) - .10)/.30, 0, 1); W = kopf*(1 - u[:, None]) + sp*u[:, None]; f.dazu('zopf', Teil(V, T, C, W, kante=.7))
    e = P[-1]; f.an('Spine2', dreh([(0, .10), (.13, .09), (.145, 0), (.13, -.09), (0, -.10)], 14, p=e + [0, .02, 0], farbe='#2b2f3a'), name='zopfband')
    for i in range(7): x = (i-3)*.03; f.an('Spine2', wulst([e + [x, -.05, 0], e + [x*2.2, -.28, .02*np.cos(i)], e + [x*1.6, -.52 + .03*abs(i-3), 0]], [.05, .06, .008], farben[i % len(farben)]), name='zopfspitze', kante=.6)
    return f

def taschen(f, farbe, L, n=.05):
    """aufgesetzte Taschen mit Patte. L = [(x, y, b, h), ...]"""
    for x, y, b, h in L:
        y += f.g('Neck')[1]; g = 7; X = [(x + b*(i/(g-1) - .5), y + h*(j/(g-1) - .5)) for j in range(g) for i in range(g)]; z, W = naechste(f, X); 
        for hh, dz, kk in ((None, n, 1.),):
            V = np.column_stack([np.array(X), z + dz]); T = [t for j in range(g-1) for i in range(g-1) for t in ((j*g+i, j*g+i+1, (j+1)*g+i), (j*g+i+1, (j+1)*g+i+1, (j+1)*g+i))]; f.dazu('tasche', Teil(V, np.array(T), hexc(farbe), W, kante=kk))
        X = [(x + b*1.06*(i/(g-1) - .5), y + h*.5 - h*.30*j/3) for j in range(4) for i in range(g)]; z, W = naechste(f, X); V = np.column_stack([np.array(X), z + n + .045]); T = [t for j in range(3) for i in range(g-1) for t in ((j*g+i, (j+1)*g+i, j*g+i+1), (j*g+i+1, (j+1)*g+i, (j+1)*g+i+1))]; f.dazu('tasche', Teil(V, np.array(T), hexc(farbe), W, kante=1.))
    return f

# ------------------------------------------------------------------ die Sieben
@figur
def kai():       # gross, breit, Bauch, kahl, kurzer rotblonder Bart, zu enger Abi-Pulli, braune Stiefel
    f = Figur(dict(name='Kai', makro=dict(gender=1, age=.60, muscle=.55, weight=.93, height=.68), form={**GROSS, 'head/head-square': .7, 'head/head-fat-incr': .7, 'neck/neck-double-incr': .7, 'nose/nose-volume-incr': .7, 'nose/nose-width2-incr': .6, 'lr:cheek/cheek-volume-incr': .6, 'lr:ears/ear-scale-incr': .4, 'mouth/mouth-scale-horiz-incr': .5}, farben=dict(haut='#e6b799', lippe='#b0665a', wange='#d47c68', ringstark=.4, ring='#9a645c')))
    f.striche_gesicht(falten=1, ringe=1, stirn=2, brauen=.085, braue='#8a4a22').augen(rp=.12, ri=.36, iris='#4f7d96').mund(zahn='#f0e8d6', gross=1.1)
    kurzbart(f, ['#a5552a', '#c06a34', '#8f4620'], 1150, 1.25); f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    f.kleid('toigo_wool_pants', ['#4a4234']).kleid('toigo_ankle_boots_male', ['#5b3a20']).kleid('toigo_fisherman_sweater', [NAVY], lift=.07, falten=.02); return aufdruck(f, 'ABI', -1.95, .62, .52, .16) and aufdruck(f, '2006', -2.72, .52, .40, .13)

@figur
def vera():      # schmal, aufrecht, schwarzer kinnlanger Bob, weinroter Hosenanzug, schwarze Schuhe
    f = Figur(dict(name='Vera', makro=dict(gender=0, age=.60, muscle=.42, weight=.24, height=.60), form={**GROSS, 'head/head-oval': .8, 'nose/nose-scale-horiz-decr': .5, 'nose/nose-scale-vert-incr': .3, 'chin/chin-width-decr': .5, 'lr:cheek/cheek-bones-incr': .9, 'lr:cheek/cheek-volume-decr': .5}, strecken=dict(Neck=1.2), farben=dict(haut='#ecd3c2', lippe='#a3202f', wange='#d99a8c', ringstark=.35, ring='#94707e')))
    f.striche_gesicht(falten=0, ringe=1, wimpern=4, brauen=.045, braue='#15121a').augen(rp=.12, ri=.35, iris='#5c6b74').mund(zahn='#f4eee2')
    f.haar(dict(pony=34, seite=-32, hinten=-38, langvorn=.55, lang=.35, farbe='#17141c', breite=22, wild=.15, dicke=.13, bausch=.5, scheitel=-22))
    strumpf(f, '#54393f', 'UpLeg'); return f.kleid('toigo_female_suit', ['#7a1f36', '#1d1a22']).kleid('toigo_flats', ['#121014'])

@figur
def steffi():    # klein, rundlich, kupferrote Locken, gruene Strickjacke, gelbes Kleid, helle Halbschuhe
    f = Figur(dict(name='Steffi', makro=dict(gender=0, age=.58, muscle=.4, weight=.74, height=.30), form={**GROSS, 'head/head-round': 1.0, 'head/head-fat-incr': .3, 'nose/nose-point-up': .6, 'nose/nose-scale-vert-decr': .5, 'lr:cheek/cheek-volume-incr': .6, 'mouth/mouth-lowerlip-volume-incr': .4}, farben=dict(haut='#f0cdb8', lippe='#c0565a', wange='#e08c80', ringstark=.3, ring='#a8787e')))
    sommersprossen(f); f.striche_gesicht(ringe=1, wimpern=4, form='angst', brauen=.052, braue='#7a3517').augen(rp=.13, ri=.40, iris='#4d7f55').mund(zahn='#f4eee0')
    f.haar(dict(pony=26, seite=-30, hinten=-44, langvorn=.9, lang=.8, farbe='#b8512a', wild=3.4, dicke=.27, breite=18, bausch=1.4))
    f.kleid('toigo_flats', ['#d9c9a4']); strumpf(f, '#6e4a3c', 'UpLeg'); unterhemd(f, '#e0b13c'); rock(f, 4.4, .34, '#e0b13c', falten=1, name='kleidung'); kragenring(f, '#e0b13c', .36, 0, .50, .64); mantel(f, '#3f7d4e', .15, 8.3, .05, mu=['streifen', '#376f45', 9.]); return knoepfe(f, '#e9dcb8', 5, einreihig=True)

@figur
def marco():     # hager, gebeugt, schuetteres braunes Haar, Brille, dunkelgraue Arbeitsjacke, Arbeitsschuhe
    f = Figur(dict(name='Marco', makro=dict(gender=1, age=.63, muscle=.36, weight=.16, height=.60), form={**GROSS, 'head/head-oval': 1.0, 'head/head-fat-decr': .6, 'nose/nose-scale-vert-incr': .6, 'nose/nose-hump-incr': .5, 'lr:cheek/cheek-volume-decr': .9, 'chin/chin-width-decr': .5, 'chin/chin-prominent-decr': .5, 'lr:ears/ear-wing-incr': .5}, strecken=dict(Neck=1.2), farben=dict(haut='#dcc0a6', lippe='#99635a', ringstark=.8, ring='#7a6070')))
    f.striche_gesicht(falten=2, ringe=2, stirn=2, form='angst', brauen=.05, braue='#4a3526').augen(rp=.12, ri=.35, iris='#6d5a3a').mund(zahn='#e9dfc6')
    f.haar(dict(stirn=54, pony=48, seite=-4, hinten=-32, dicke=.055, farbe='#5a4230', reihen=2, wild=.7, breite=12, scheitel=24)); brille(f, '#23262c', eckig=True)
    f.kleid('toigo_wool_pants', ['#39414f']).kleid('shoes03', ['#2a2018']); kragenring(f, '#7d3b30', .34, 0, .42, .54); mantel(f, '#50565e', .15, 8.0, .03); unterhemd(f, '#7d3b30'); enger(f, '#50565e', .34, 20, .52, .68); return taschen(f, '#474d55', [(.78, -1.75, .66, .74), (-.78, -1.75, .66, .74)])

@figur
def dennis():    # sportlich, dunkler Teint, schwarzes zurueckgekaemmtes Haar, Dreitagebart, hellgrauer Anzug
    f = Figur(dict(name='Dennis', makro=dict(gender=1, age=.57, muscle=.78, weight=.42, height=.62), form={**GROSS, 'head/head-rectangular': .7, 'chin/chin-width-incr': .6, 'chin/chin-prominent-incr': .5, 'nose/nose-scale-vert-incr': .3, 'lr:cheek/cheek-bones-incr': .6}, strecken=dict(Neck=1.08), farben=dict(haut='#b98660', lippe='#8a5046', wange='#a8674e', ringstark=.4, ring='#6e4a44')))
    f.striche_gesicht(falten=1, ringe=1, stirn=1, brauen=.085, braue='#120e10').augen(rp=.12, ri=.34, iris='#3a2414').mund(zahn='#f8f4ea', gross=1.1)
    f.haar(dict(stirn=40, pony=62, seite=6, hinten=-34, dicke=.10, farbe='#14121a', reihen=3, wild=.12, breite=13)); kurzbart(f, ['#2a1f1c', '#3a2a24'], 330, .35)
    f.kleid('toigo_male_suit_tie_and_jacket', ['#a4a9b1', '#2f4d6e', '#eef0f2', '#2f4d6e'], teile=False); gleiches_zusammen(f); return f.kleid('shoes03', ['#4a2c18'])

@figur
def miriam():    # langer aschblonder Zopf mit erstem Grau, blauer Regenmantel, dunkle Stiefeletten
    f = Figur(dict(name='Miriam', makro=dict(gender=0, age=.61, muscle=.45, weight=.44, height=.50), form={**GROSS, 'head/head-oval': .5, 'nose/nose-scale-horiz-decr': .3, 'chin/chin-height-decr': .2, 'lr:cheek/cheek-bones-incr': .5, 'mouth/mouth-lowerlip-volume-incr': .4}, strecken=dict(Neck=1.1), farben=dict(haut='#ebcbb4', lippe='#b2645c', wange='#d98f7e', ringstark=.45, ring='#957080')))
    f.striche_gesicht(falten=0, ringe=1, wimpern=3, brauen=.05, braue='#7a6448').augen(rp=.12, ri=.37, iris='#4a78a0').mund(zahn='#f3ecdc')
    f.haar(dict(pony=30, seite=-14, hinten=-30, farbe='#b39a6c', wild=.35, dicke=.10, scheitel=-12, breite=15, stirn=38))
    f.kleid('toigo_wool_pants', ['#2f3440']).kleid('toigo_ankle_boots_female', ['#2a2228']); unterhemd(f, '#c9ccd2'); kragenring(f, '#c9ccd2', .44, 0, .50, .68); mantel(f, '#2f68a8', .18, 5.2, .14); kapuze(f, '#2f68a8', '#214a78', unten=True); knoepfe(f, '#dfe6ec', 5, .16, einreihig=True)
    return flechtzopf(f, ['#b39a6c', '#a58c60', '#bfb29a'])

@figur
def felix():     # 19, schlank, wuscheliges mittelbraunes Haar, Abi-Pulli passt, Jeans, weisse Turnschuhe, rote Schnuersenkel
    f = Figur(dict(name='Felix', makro=dict(gender=.92, age=.42, muscle=.45, weight=.32, height=.56), form={**GROSS, 'head/head-oval': .5, 'nose/nose-point-up': .3, 'chin/chin-width-decr': .3, 'mouth/mouth-scale-horiz-incr': .6, 'lr:cheek/cheek-bones-incr': .3}, strecken=dict(Neck=1.12), farben=dict(haut='#eccdb6', lippe='#b8685e', wange='#e0a896', ringstark=.3, ring='#a07c8a')))
    f.striche_gesicht(ringe=1, brauen=.062, braue='#54371f').augen(rp=.13, ri=.40, iris='#6b8a4e').mund(zahn='#f6f1e4')
    f.haar(dict(pony=18, seite=-12, hinten=-38, farbe='#6f4a2a', wild=1.5, dicke=.17, breite=16, langvorn=.15, lang=.2, scheitel=14))
    f.kleid('toigo_wool_pants', ['#4a6a94'], mu={0: ['schmutz', '#38527a', 1.2]}).kleid('shoes05', ['#eceae4', '#d5d8dc']); schnuersenkel(f, '#d0202a'); f.kleid('toigo_fisherman_sweater', [NAVY], lift=.10, falten=.05); return aufdruck(f, 'ABI', -1.85, .56, .44, .14) and aufdruck(f, '2006', -2.52, .46, .34, .11)

if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor, as_completed
    L = sys.argv[1:] or list(F)
    with ProcessPoolExecutor(4) as ex:
        fu = {ex.submit(alle.bau, n): n for n in L}
        for q in as_completed(fu):
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', fu[q], repr(e)); print(''.join(traceback.format_exception(e))[-900:])
