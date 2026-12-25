"""Figuren fuer "Grab zwoelf": Anton Voss (Totengraeber), Uwe (Kollege im Waerterhaus), Der Laeuter.
python3 glocke.py [anton uwe laeuter]  (MH_DATA setzen, siehe hol_daten.sh)  ->  web/modelle/gl-*.glb"""
import sys
from alle import *
from gesicht import form
import monster
from monster import Haft, zahn, loch, faden, lappen, beule, _rohr, _basis
W_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'modelle')

def rauschen(P, k, seed=0):
    r = np.random.default_rng(seed); q = np.zeros(len(P))
    for i in range(5): d = r.normal(size=3); d /= np.linalg.norm(d); q += np.sin((P*k) @ d*(1 + .7*i) + r.uniform(0, 6.3))/(1 + .5*i)
    return q/2.2
def nah(t, p): return t.W[np.argmin(((t.V - p)**2).sum(1))]
def tuch(t):   # Eckpunkte einer Stoffflaeche mit Farbe je Punkt
    C = np.array(t.C, float); return np.tile(C, (len(t.V), 1)) if C.ndim == 1 else C

def ringband(f, t, y0, y1, farbe, neig=0., ab=.035):
    """Umlaufender aufgenaehter Streifen, folgt der Jacke Punkt fuer Punkt (nur Rumpf)."""
    nm = [i for i, n in enumerate(f.kn) if any(n.endswith(k) for k in ('Spine', 'Spine1', 'Spine2', 'Hips'))]; ru = np.asarray(t.W)[:, nm].sum(1) > .55; V = t.V[ru]; Q = []; n = 88; k = 4
    for j in range(k + 1):
        y = y0 + (y1 - y0)*j/k; m = np.array([0, y, np.median(V[abs(V[:, 1] - y) < .4][:, 2])]); a = np.arctan2(V[:, 0], V[:, 2] - m[2]); r = np.hypot(V[:, 0], V[:, 2] - m[2]); R = []
        for i in range(n):
            w = 2*np.pi*i/n; g = np.exp(-(((np.angle(np.exp(1j*(a - w))))/.085)**2 + ((V[:, 1] - y)/.16)**2)) + 1e-12; R.append((r*g).sum()/g.sum())
        R = np.array(R); R = np.maximum(R, (R + np.roll(R, 1) + np.roll(R, -1))/3)
        for i in range(n): w = 2*np.pi*i/n; Q.append(m + np.array([np.sin(w)*(R[i] + ab), 0, np.cos(w)*(R[i] + ab)]))
    Q = np.array(Q); T = []
    for j in range(k):
        for i in range(n): a, b = j*n + i, j*n + (i + 1) % n; T += [(a, b, a + n), (b, b + n, a + n)]
    f.dazu('band', Teil(Q, T, hexc(farbe), np.array([nah(t, q) for q in Q]), kante=.5))

def armband(f, t, seite, u0, u1, farbe, ab=.035):
    """Streifen um den Oberarm oder Unterarm (u = Anteil am Knochen)."""
    kn = 'ForeArm'; A, B = f.g(seite + kn), f.g(seite + 'Hand'); ax = (B - A)/np.linalg.norm(B - A); L = np.linalg.norm(B - A); e1 = np.cross(ax, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); d = t.V - A; l = d @ ax; q = d - np.outer(l, ax); r = np.linalg.norm(q, axis=1); ok = (r < 1.4) & (l > -.6) & (l < L + .5); l, q, r = l[ok], q[ok], r[ok]; a = np.arctan2(q @ e2, q @ e1); V = []; T = []; n = 36; k = 3
    for j in range(k + 1):
        x = L*(u0 + (u1 - u0)*j/k)
        for i in range(n): w = 2*np.pi*i/n; g = np.exp(-((np.angle(np.exp(1j*(a - w)))/.22)**2 + ((l - x)/.14)**2)) + 1e-12; R = (r*g).sum()/g.sum() + ab; V.append(A + ax*x + R*(np.cos(w)*e1 + np.sin(w)*e2))
    for j in range(k):
        for i in range(n): p, b = j*n + i, j*n + (i + 1) % n; T += [(p, b, p + n), (b, b + n, p + n)]
    f.dazu('band', Teil(np.array(V), T, hexc(farbe), np.array([nah(t, q) for q in V]), kante=.5))

def leiste(f, t, farbe, x0, x1, y0, y1, ab=.035, name='leistenstoff', kante=.7):
    """Senkrechte Naht- oder Reissverschlussleiste, folgt der Jacke."""
    ys = np.linspace(y0, y1, 44); z = []
    for y in ys: q = t.V[(abs(t.V[:, 1] - y) < .22) & (abs(t.V[:, 0] - (x0 + x1)/2) < .30)]; z.append(q[:, 2].max() if len(q) else np.nan)
    z = np.array(z); g = ~np.isnan(z); z = np.interp(ys, ys[g], z[g]); z = np.convolve(np.pad(z, 3, 'edge'), np.ones(7)/7, 'valid') + ab; V, W, T = [], [], []
    for y, zz in zip(ys, z):
        w = nah(t, [(x0 + x1)/2, y, zz])
        for x, d in ((x0, -.08), (x0, 0), (x1, 0), (x1, -.08)): V.append((x, y, zz + d)); W.append(w)
    for i in range(43):
        for j in range(3): a, b = i*4 + j, i*4 + 4 + j; T += [(a, a+1, b), (a+1, b+1, b)]
    f.dazu(name, Teil(np.array(V), T, hexc(farbe), np.array(W), kante=kante)); return ys, z

def schulter(f, farbe, w=.98):
    """Schluss zwischen Kragen und Jacke: flacher Ring, der die Halsoeffnung abdeckt"""
    t = [q for q in f.teile['kleidung']][-1]; c = f.g('Neck'); V, T, W = [], [], []; n = 48; sk = f.kopf*f.masst()
    for i in range(n + 1):
        a = 2*np.pi*i/n; v = (1 + np.cos(a))/2
        for r_, y in ((.50, .02 - .20*v), (.78, .04 - .22*v), (w + .10, -.10 - .24*v), (w + .30, -.26 - .26*v)):
            p = c + np.array([np.sin(a)*r_, y, np.cos(a)*r_*.96 + .05*v])*sk; V.append(p); W.append(nah(t, p))
    for i in range(n):
        for j in range(3): a, b = i*4 + j, (i + 1)*4 + j; T += [(a, b, a+1), (a+1, b, b+1)]
    f.dazu('kragen', Teil(np.array(V), T, hexc(farbe), np.array(W), kante=.5))

def rand_glatt(t, y, unten=True, welle=.0, runden=6):
    """Offenen Saum gerade ziehen: Randpunkte auf Hoehe y setzen und im Kreis glaetten (sonst zackig)."""
    T = np.array(t.T); E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); u, n = np.unique(E, axis=0, return_counts=True); R = u[n == 1]; V = t.V; mal = V[R].mean(1)[:, 1]; R = R[(mal < y + .8) & (mal > y - .8)]
    N = {}
    for a, b in R: N.setdefault(a, []).append(b); N.setdefault(b, []).append(a)
    i = np.array(sorted(N)); V[i, 1] = y + welle*np.sin(V[i, 0]*3.1 + V[i, 2]*2.3)
    for _ in range(runden):
        P = V.copy()
        for a in i: P[a] = .5*V[a] + .5*V[N[a]].mean(0)
        V[i] = P[i]
    return t

def nase_zart(f, d=.009):
    """Nasenloecher duenner: von schraeg vorn wirkten sie wie ein schwarzer Fleck."""
    alt = f.st.strich; f.st.strich = lambda P, dicke=.012, *a, **k: alt(P, d if dicke > d and all(6.86 < y < 7.03 and abs(x) < .17 for x, y in P) else dicke, *a, **k)

@figur
def anton():     # Totengraeber, Anfang 50: rotblondes kurzes Haar, Sommersprossen, Koteletten, rostorange Arbeitsjacke mit Leuchtstreifen
    f = Figur(dict(name='Anton Voss', id='glocke.anton', makro=dict(gender=1, age=.55, muscle=.62, weight=.52, height=.58),
        form=form(kopf=[('eckig', .6), ('lang', .35)], kiefer=[('kantig', .45), ('grube', .7)], augen=['mittel', ('haengend', .35)], nase=[('breit', .35), ('lang', .25)], mund=('normal', 1), ohr=('abstehend', .45), wange=('hoch', .4), koerper=('v', .45)),
        farben=dict(haut='#e3ad8b', lippe='#b0655a', wange='#d67f66', ringstark=0, nagel='#eec2ae')))
    sommersprossen(f); nase_zart(f); f.striche_gesicht(form='gerade', brauen=.075, braue='#9a4f22', nase='fluegel', falten=0, stirn=1, ringe=0, lidform='normal', kinn='grube', ecken=0).augen(rp=.13, ri=.40, iris='#3f7f6e').mund(zahn='#f3ecdc')
    f.haar(dict(stirn=46, pony=38, seite=-20, hinten=-30, farbe='#b5602a', dicke=.12, wild=1.1, reihen=3, breite=13, scheitel=24))
    f.kleid('scailman_semitransparent_water_boots', ['#2f4229'], lift=.16); b = f.teile['kleidung'][-1]; bo = f.V[:, 1].min(); bT = np.array(b.T); b.T = bT[(b.V[bT][:, :, 1] < bo + 4.35).all(1)]; rand_glatt(b, bo + 4.35); hoch = b.V[:, 1] > bo + 2.2
    for s, sg in (('Left', 1), ('Right', -1)): q = hoch & (b.V[:, 0]*sg > 0); b.W[q] = f.nur(s + 'Leg')
    f.huelle(lambda V: region(f, 'Hips', 'Spine', 'UpLeg', 'Leg', ab=.6) & (V[:, 1] < f.g('Hips')[1] + .7) & (V[:, 1] > bo + 1.6), lambda P: .09 + .09*np.clip((P[:, 1] - bo - 3)/4, 0, 1), '#474a52', glatt=5, falten=.03); hy, ny = f.g('Hips')[1], f.g('Neck')[1]
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', 'UpLeg', ab=.6) & (V[:, 1] > hy - .95), lambda P: .21 + .07*np.clip((hy + 1.6 - P[:, 1])/2.2, 0, 1), '#d4622a', glatt=8, falten=.035); t = f.teile['kleidung'][-1]; rand_glatt(t, hy - .80, welle=.03)
    ringband(f, t, hy + .55, hy + .95, '#e9ecec'); ringband(f, t, hy + .43, hy + .55, '#f0d83a', ab=.028); ringband(f, t, hy + .95, hy + 1.07, '#f0d83a', ab=.028)
    for s in ('Left', 'Right'): armband(f, t, s, .30, .46, '#e9ecec'); armband(f, t, s, .84, .97, '#38404a', .05)
    leiste(f, t, '#38404a', -.10, .10, hy - .85, ny - .42); kragenring(f, '#38404a', .44, 0, .56, .70); schulter(f, '#d4622a', 1.0); c = f.g('Neck'); q = (f.V[:, 1] < ny + .35) & (f.W0[:, f.names.index('mixamorig:Head')] < .02) & (np.hypot(f.V[:, 0], f.V[:, 2] - c[2]) > .62) & (f.V[:, 1] > hy) & (abs(f.V[:, 0]) < 2.6); f.hautfarbe[q] = hexc('#38404a'); f.hautfarbe[q & (np.hypot(f.V[:, 0], f.V[:, 2] - c[2]) > .80)] = hexc('#d4622a'); return f

@figur
def uwe():       # Kollege, Mitte 60: langes schmales Gesicht, silbernes Haar nach hinten, eckige Brille, brauner Strickpulli mit Hemdkragen
    f = Figur(dict(name='Uwe', id='glocke.uwe', makro=dict(gender=1, age=.76, muscle=.42, weight=.60, height=.60),
        form=form(kopf=[('birne', .7), ('lang', .3)], kiefer=[('weich', .6), ('lang', .35)], augen=['klein', ('tief', .3)], nase=[('haken', .55), ('gross', .3)], mund=('breit', .55), ohr=('lang', .7), wange=('haengend', .45), stirn=('hoch', .6), koerper=[('bauch', .5), ('rundruecken', .5)]),
        farben=dict(haut='#c99474', lippe='#9c5c50', wange='#b9725a', ringstark=0, nagel='#e0b39c')))
    nase_zart(f); f.striche_gesicht(form='bogen', brauen=.07, braue='#b9b4aa', nase='fluegel', falten=2, stirn=2, ringe=0, lidform='rund', kinn=0, ecken=0).augen(rp=.13, ri=.40, iris='#5a3a1e').mund(zahn='#ece2c8')
    f.haar(dict(stirn=52, pony=60, seite=10, hinten=-38, farbe='#d4d3cf', dicke=.15, wild=.55, reihen=3, breite=14, scheitel=0, bausch=.6)); brille(f, '#3a2a20', eckig=True)
    f.kleid('toigo_wool_pants', ['#4a4238']).kleid('shoes03', ['#2a1c14']).kleid('toigo_fisherman_sweater', ['#34463c'], lift=.13, falten=.04)
    kragenring(f, '#dfe6ea', .40, 14, .56, .72); return f

# ------------------------------------------------------------------ Der Laeuter
def wachs(f, seed=3):
    """Leichenwachs: gelbgraue, fettige Haut mit violetten und gruenen Flecken, Erde in den Falten"""
    V, C = f.V, f.hautfarbe; a = np.clip(rauschen(V, 1.1, seed)*1.3 + .1, 0, 1)[:, None]*.55; b = np.clip(rauschen(V, 2.3, seed + 4)*1.4 - .25, 0, 1)[:, None]*.60; c = np.clip(rauschen(V, 5.5, seed + 9)*1.5 - .55, 0, 1)[:, None]*.75
    C[:] = C*(1 - a) + hexc('#7d8a64')*a; C[:] = C*(1 - b) + hexc('#5f4a5c')*b; C[:] = C*(1 - c) + hexc('#2e2318')*c
    ha = f.W0[:, [i for i, n in enumerate(f.names) if 'Hand' in n]].sum(1)[:, None]*np.clip(rauschen(V, 3., seed + 2)*.6 + .75, 0, 1)[:, None]; C[:] = C*(1 - ha*.6) + hexc('#2b2119')*ha*.6

def klumpen(h, x, y, r, farbe, rng, raus=.0):
    p, n, w, M = h.punkt(x, y); a, b = _basis(n); m, k = 9, 6; V, T, C = [], [], []; s0 = rng.uniform(0, 6)
    for i in range(k + 1):
        q = np.pi*i/k
        for j in range(m): t = 2*np.pi*j/m; R = r*(1 + .28*np.sin(3*t + s0 + i) + rng.uniform(-.14, .14)); V.append(p + n*raus + R*(np.sin(q)*np.cos(t)*a + np.sin(q)*np.sin(t)*b + np.cos(q)*n*.8)); C.append(hexc(farbe)*rng.uniform(.8, 1.2))
    for i in range(k):
        for j in range(m): A, B = i*m + j, i*m + (j + 1) % m; T += [(A, A + m, B), (B, A + m, B + m)]
    h.dazu(np.array(V), np.array(T), np.clip(C, 0, 1), w, M, kante=.35)

def wurzel(h, P0, P1, r, farbe, rng, durch=.10):
    """Wurzel, die aus einem Hautpunkt kommt und in einem anderen wieder verschwindet"""
    p, n, w, M = h.punkt(*P0); q, n2, w2, M2 = h.punkt(*P1); u = np.linspace(0, 1, 16); P = p + np.outer(u, q - p) + np.outer(np.sin(u*np.pi), (n + n2)*.5*durch) + np.outer(np.sin(u*11 + rng.uniform(0, 6))*np.sin(u*np.pi), [.03, .02, 0]); V, T, C = _rohr(P, r*(1.15 - .5*u), hexc(farbe), 7); m = len(V) - 1; t = np.r_[np.repeat(u, 7), 1][:, None]
    h.f.dazu('ekelstoff', Teil(V, T, C, w*(1-t) + w2*t, {k: M[k]*(1-t) + M2[k]*t for k in M if max(np.abs(M[k]).max(), np.abs(M2[k]).max()) > 1e-4}, art='stoff', kante=.4))

def muenze(h, x, y, r, seite):
    """Geschwaerzte Muenze, in die Augenhoehle eingewachsen: Haut wulstet sich ueber den Rand"""
    f = h.f; c = f.V[gruppe('helper-l-eye' if seite > 0 else 'helper-r-eye')].mean(0); n = np.array([.16*seite, -.05, 1.]); n /= np.linalg.norm(n); a, b = _basis(n); c = c + n*r*.74; w = f.nur('Head'); M0 = {}
    P = [(0, .035, '#6a5a2e'), (.50, .035, '#7c6a34'), (.52, .055, '#b79a4c'), (.60, .055, '#8a7538'), (.62, .035, '#5d4f28'), (.90, .035, '#6a5a2e'), (.92, .07, '#c2a558'), (1.0, .07, '#8a7538'), (1.02, 0, '#2f2814')]; m = 32; V, T, C = [], [], []
    for q, z, col in P:
        for i in range(m): t = 2*np.pi*i/m; V.append(c + r*q*(np.cos(t)*a + np.sin(t)*b) + n*z*r*2.4); C.append(hexc(col)*(.62 + .38*np.sin(t*2 + 1)))
    for k in range(len(P) - 1):
        for i in range(m): A, B = k*m + i, k*m + (i + 1) % m; T += [(A, A + m, B), (B, A + m, B + m)]
    h.dazu(np.array(V), np.array(T), np.array(C), w, M0, kante=.6)
    # gepraegtes Zeichen: kleine Glocke
    for K in ([(-.20, -.18), (-.16, .10), (0, .26), (.16, .10), (.20, -.18), (-.20, -.18)], [(0, -.18), (0, -.30)]):
        Q = np.array([c + r*1.35*(x_*a*-1 + y_*b*(1 if (b @ [0, 1, 0]) > 0 else -1)) + n*r*.12 for x_, y_ in kurve(K, 18)]); V, T, C = _rohr(Q, r*.035, hexc('#d9bf74'), 6); h.dazu(V, T, C, w, M0, kante=.2)
    for R, d, col in ((1.02, .20, '#8d8263'), (1.24, .15, '#6f5a52')):   # Hautwulst mit Rissen
        Q = np.array([c - n*r*.02*(R > 1.1) + r*R*(1 + .05*np.sin(5*t + seite))*(np.cos(t)*a*1.04 + np.sin(t)*b*.98) for t in np.linspace(0, 2*np.pi, 34)]); V, T, C = _rohr(Q, r*d*(1 + .3*np.sin(np.linspace(0, 40, 34))), hexc(col), 7); h.dazu(V, T, C, w, M0, kante=.4)

def saum_riss(f, ab, unten, seed=0, loch_=.66):
    for t in f.teile['kleidung'][ab:]:
        P = np.asarray(t.V); T = np.asarray(t.T); c = P[T].mean(1); n = rauschen(c, 2.1, seed); z = rauschen(c*[1, .15, 1], 5.5, seed + 3); t.T = T[(n < loch_) & (c[:, 1] > unten + .5*z)]
        C = tuch(t); g = C.mean(1, keepdims=True); C = C*.7 + g*.3; a = np.clip(rauschen(P, 1.0, seed)*.9 + .45 + .5*np.clip((unten + 9.5 - P[:, 1])/5, 0, 1), 0, 1)[:, None]*.78; C = C*(1 - a) + hexc('#3a2b1c')*a; s = np.clip(rauschen(P, 3.1, seed + 7)*1.6 - .7, 0, 1)[:, None]*.7; t.C = C*(1 - s) + hexc('#7f8a6a')*s
    return f

@figur
def laeuter():
    f = Figur(dict(name='Der Laeuter', id='glocke.laeuter', makro=dict(gender=1, age=.82, muscle=.22, weight=.10, height=.92),
        form=form(kopf=['hager', ('lang', .8)], kiefer=[('lang', 1.3), ('fliehend', .4)], augen=['gross', ('weit', .3)], nase=('winzig', 1.5), mund=('breit', 1.5), ohr=('kurz', .8), wange=('hohl', 1.5), stirn=('schlaefen', 1.3), koerper=['schmal', 'rundruecken'], extra={'chin/chin-jaw-drop-incr': 2.0}),
        strecken={'Neck': 1.75, 'Arm': 1.22, 'ForeArm': 1.40, 'Hand': 1.18, **{f'{s}Hand{q}{i}': v for s in ('Left', 'Right') for q, v in (('Index', 3.0), ('Middle', 1.7), ('Ring', 1.55), ('Pinky', 1.5)) for i in (1, 2, 3)}},
        farben=dict(haut='#c4bd98', lippe='#5e4a48', ring='#2a1d20', ringstark=1.2, mund='#0c0705', nagel='#2a2018', nagelrand='#120d09')))
    rng = np.random.default_rng(12); wachs(f)
    f.striche_gesicht(brauen=0, nase=0, falten=3, stirn=3, ringe=0, lid=0.001, unter=0, lidform='zart', ecken=0, kinn=0, hohl=2.2, mund=0); f.mund(zahn='#8f7d4a', gross=1.35, zunge='#241610', fleisch='#2a1512'); monster.kiefer_haengt(f, 1.35)
    for q in ('lid_l', 'lid_r', 'auf_l', 'auf_r', 'kneif_l', 'kneif_r', 'blinzeln', 'weit', 'schmal'):
        if q in f.M: f.M[q] = f.M[q]*0
    f.kf = Kopfform(f.V, f.J, f.kopf*f.masst()); h = Haft(f)
    for s in (1, -1): muenze(h, 0, 0, .262*f.kopf, s)
    # Nase fehlt: zwei schwarze Schlitze mit wulstigem Rand
    f.st.flaeche([(-.015, 7.10), (-.085, 6.98), (-.095, 6.90), (-.035, 6.885), (-.012, 6.96)], '#0a0505', heben=.016); f.st.flaeche([(.015, 7.12), (.075, 6.99), (.090, 6.89), (.030, 6.88), (.010, 6.96)], '#0a0505', heben=.016)
    for P in ([(-.01, 7.13), (-.10, 6.99), (-.115, 6.88), (-.03, 6.862)], [(.01, 7.14), (.095, 7.0), (.112, 6.88), (.03, 6.86), (0, 6.95)]): f.st.strich(P, .026, '#6a5048', 24, 'mitte', heben=.022)
    # Mundwinkel eingerissen, Haut zu Straengen gezogen
    for s in (1, -1):
        f.st.flaeche([(.24*s, 6.70), (.40*s, 6.78), (.515*s, 6.70), (.46*s, 6.50), (.30*s, 6.36), (.22*s, 6.45)], '#120908', heben=.012)
        f.st.strich([(.22*s, 6.72), (.40*s, 6.80), (.53*s, 6.70), (.47*s, 6.48), (.30*s, 6.33)], .034, '#6b3f3c', 30, 'voll', heben=.020)
        for i in range(5): x = .27 + .052*i; monster.faden(h, (x*s, 6.745 + .02*np.sin(i*2)), ((x - .02)*s, 6.43 + .03*i), .017, ['#8d7a5e', '#6e5048', '#9a8a66'][i % 3], durch=.02)
        for i in range(5): zahn(h, (.29 + .042*i)*s, 6.725, (rng.normal(0, .2), -1, .25), rng.uniform(.10, .17), .024, '#93804c', krumm=rng.uniform(-.3, .3)); zahn(h, (.28 + .040*i)*s, 6.45 + .02*i, (rng.normal(0, .2), 1, .25), rng.uniform(.08, .15), .023, '#7f6d3e', krumm=rng.uniform(-.3, .3))
    # Wurzeln wachsen durch Wange, Stirn und Hals
    for A, B, r in (((.46, 7.62), (.60, 7.02), .030), ((-.30, 8.02), (-.52, 7.50), .034), ((-.44, 7.08), (-.30, 6.24), .036), ((.10, 7.92), (.42, 7.70), .022), ((.14, 6.20), (.42, 6.30), .026), ((-.10, 8.12), (.16, 7.80), .026)): wurzel(h, A, B, r, ['#4a3623', '#5b442c'][rng.integers(2)], rng, .14)
    # Loecher in Stirn und Wange (die Maden darin bewegt der Film)
    for x, y, r in ((.24, 7.80, .062), (.345, 7.74, .045), (.30, 7.90, .040), (-.40, 6.90, .075), (-.49, 6.80, .050), (-.46, 7.02, .042), (-.33, 6.83, .036), (-.17, 7.72, .034)): loch(h, x, y, r, '#6f5a50')
    for x, y, r in ((.50, 6.92, .05), (.43, 6.98, .035), (-.06, 7.62, .045), (-.52, 7.34, .05)): beule(h, x, y, r, '#8a7f62', '#cfc68e')
    lappen(h, (.52, 6.62), .40, .15, '#9a9170'); lappen(h, (-.55, 6.60), .30, .13, '#9a9170'); lappen(h, (-.02, 6.14), .34, .17, '#93896a')
    for i in range(16): klumpen(h, rng.uniform(-.40, .40), rng.choice([rng.uniform(6.14, 6.32), rng.uniform(7.85, 8.05)]), rng.uniform(.016, .036), ['#2b1f15', '#3a2a1b', '#1d150e'][i % 3], rng, .01)
    # duenne, klebende Haarstraehnen auf der nackten Kopfhaut
    K = f.kf; S = K.skal
    for i in range(30):
        a = np.radians(rng.choice([-1, 1])*rng.uniform(28, 172)); e = np.radians(rng.uniform(36, 78)); lg = rng.uniform(.8, 2.1)*S; P = [K.p(a, e*(1 - u) + np.radians(-4)*u, .035) for u in np.linspace(0, 1, 9)]; aus = K.richt(a, 0)
        P += [P[-1] + np.array([.03*np.sin(q*5 + i), -lg*q, 0]) + aus*.06*np.sin(q*3) for q in np.linspace(.12, 1, 8)]; V, T, C = _rohr(P, S*.020*np.linspace(1.2, .5, len(P)), hexc(['#55503f', '#3b362a', '#6b6650'][i % 3]), 5); f.an('Head', (V, T, C), name='haare', kante=.3)
    # Hinterkopf: dunkel, erdig, verfilzte Straehnen
    for i in range(46):
        a = np.radians(rng.choice([-1, 1])*rng.uniform(74, 180)); e = np.radians(rng.uniform(30, 84)); lg = rng.uniform(.5, 1.5)*S; P = [K.p(a, e*(1 - u) + np.radians(-14)*u, .030) for u in np.linspace(0, 1, 9)]; aus = K.richt(a, 0)
        P += [P[-1] + np.array([.04*np.sin(q*6 + i), -lg*q, 0]) + aus*.05*np.sin(q*3) for q in np.linspace(.12, 1, 8)]; V, T, C = _rohr(P, S*.030*np.linspace(1.2, .4, len(P)), hexc(['#2b251a', '#1f1a13', '#3a3122'][i % 3]), 5); f.an('Head', (V, T, C), name='haare', kante=.3)
    w = f.W0[:, f.names.index('mixamorig:Head')] + f.W0[:, f.names.index('mixamorig:Neck')]; k = w > .5; kz, ky = f.V[k][:, 2], f.V[k][:, 1].max(); u = (f.V[:, 2] - kz.min())/(kz.max() - kz.min()); ho = np.clip((f.V[:, 1] - (ky - .55*S))/(.3*S), 0, 1)
    hin = np.clip((.64 + .10*ho + .07*rauschen(f.V, 4., 2) - u)/.16, 0, 1)*(w > .3); m = (np.clip(.85 + .4*rauschen(f.V, 3.4, 5), .5, 1)*hin)[:, None]; fl = (np.clip(rauschen(f.V, 5.5, 9)*2 - .3, 0, 1)*hin)[:, None]*.7
    f.hautfarbe[:] = f.hautfarbe*(1 - .94*m) + hexc('#1c160d')*.94*m; f.hautfarbe[:] = f.hautfarbe*(1 - fl) + hexc('#080503')*fl
    # Grabanzug, verfault
    f.kleid('toigo_suit_with_dinner_jacket', ['#3a3540', '#a8a184'], 2, lift=.02); saum_riss(f, 0, f.V[:, 1].min() + .9, 5, .56); f.weg = set(); return f

def baum(n): f = F[n](); p = os.path.join(W_, f'gl-{n}.glb'); f.fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    L = sys.argv[1:] or ['anton', 'uwe', 'laeuter']
    with ProcessPoolExecutor(3) as ex: print(*ex.map(baum, L))
