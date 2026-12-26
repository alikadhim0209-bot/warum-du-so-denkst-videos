"""Figuren fuer den Film "Mama, warum siehst du so aus". Aufruf: MH_DATA=<ordner> python3 mama.py [name ...]  ->  web/modelle/mm-<name>.glb
Baut nur auf alle.py/figur.py auf (nichts dort geaendert). Grunddaten CC0 (MakeHuman). Bausteine Kasack/Hose aus station4.py.
Regler: mm-falsch und mm-doppel haben die Mimik 'maul' (0..1, Mund senkrecht bis zum Schluesselbein) und 'rutsch' (0..1, Gesicht rutscht vom Schaedel).
Der lange Hals ist keine Mimik, sondern eine Knochenkette Neck > Hals1 > Hals2 > Hals3 > Head: bewegt wird sie in web/wesen-mama.js (Regler hals 0..1)."""
import sys, os
import figur as _fig
from alle import *
from PIL import Image, ImageDraw, ImageFont
FM = {}
def fig(fn): FM[fn.__name__] = fn; return fn
BLAU, SAUM = '#2f62a8', '#1f4680'

# ------------------------------------------------------------------ Bausteine aus station4.py
def armmaske(f, V, bis):      # Aermel bis Anteil 'bis' des Oberarms (0..1), >1 = in den Unterarm
    ok = np.zeros(len(V), bool)
    for s in ('Left', 'Right'):
        a, e, h = f.g(s + 'Arm'), f.g(s + 'ForeArm'), f.g(s + 'Hand'); d = e - a; t = ((V - a) @ d)/(d @ d); nah = region(f, s + 'Arm', s + 'Shoulder', ab=.5)
        if bis > 1: u = h - e; t2 = ((V - e) @ u)/(u @ u); nah = region(f, s + 'Arm', s + 'Shoulder', s + 'ForeArm', ab=.5); ok |= nah & (t2 < bis - 1)
        else: ok |= nah & (t < bis)
    return ok
def kasack(f, farbe, ab=.16, aermel=.72, lang=.55, saum=None, mu=None, falten=.035):
    """Schlupfhemd: Rumpf + kurze Aermel, Saum ueber die Huefte, V-Ausschnitt"""
    hy = f.g('Hips')[1]; ny = f.g('Neck')[1]; sf = hexc(saum or ton(farbe, .8))
    def m(V):
        aus = (V[:, 1] > ny - .05 - .95*np.clip(1 - np.abs(V[:, 0])/.52, 0, 1)) & (V[:, 2] > 0) | (V[:, 1] > ny + .12)
        return (armmaske(f, V, aermel) | region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'UpLeg', ab=.5)) & (V[:, 1] > hy - lang) & ~aus
    f.huelle(m, lambda P: ab + .17*np.clip((hy + 1.3 - P[:, 1])/1.3, 0, 1)*(np.abs(P[:, 0]) < 2.2), farbe, glatt=7, falten=falten, mu=mu, weg=False); t = f.teile['kleidung'][-1]; P = t.V
    # Koerper darunter entfernen, aber den Ausschnitt stehen lassen
    V = f.V; inn = m(V) & (V[:, 1] > hy - lang + .25) & (V[:, 1] < ny - 1.25) & region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'UpLeg', ab=.8); f.weg |= set(np.where(inn)[0].tolist())
    # Raender als feste Borte: dunklerer Streifen am offenen Netzrand
    borte(f, t, sf, .035); return f
def ton(h, d): c = hexc(h); return '#' + ''.join('%02x' % int(np.clip((x if x <= .0031308 else x)*255, 0, 255)) for x in np.clip(srgb(c)*d, 0, 1))
def srgb(c): return np.where(c <= .0031308, c*12.92, 1.055*np.maximum(c, 0)**(1/2.4) - .055)
def borte(f, t, farbe, r):
    """Rohr entlang aller offenen Kanten eines Kleidungsstuecks (Saumnaht mit Dicke)"""
    from collections import defaultdict
    E = defaultdict(int); D = {}
    for a, b, c in t.T:
        for p, q in ((a, b), (b, c), (c, a)): k = (min(p, q), max(p, q)); E[k] += 1
    G = defaultdict(list); [(G[a].append(b), G[b].append(a)) for (a, b), n in E.items() if n == 1]; offen = set(G); V = []; T = []; W = []
    while offen:
        s = offen.pop(); L = [s]; 
        while True:
            n = [x for x in G[L[-1]] if x in offen]
            if not n: break
            offen.discard(n[0]); L.append(n[0])
        if len(L) < 8: continue
        P = t.V[L]; w = t.W[L]
        for _ in range(4): P = .5*P + .25*(np.roll(P, 1, 0) + np.roll(P, -1, 0))
        t.V[L] = P; n = len(L); tg = np.roll(P, -1, 0) - np.roll(P, 1, 0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); u = t.N[L]; u = u - tg*(u*tg).sum(1, keepdims=True); u /= np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-9); q = np.cross(tg, u); o = len(V); K = 6
        for i in range(n):
            for k in range(K): a = 2*np.pi*k/K; V.append(P[i] + r*(u[i]*np.cos(a) + q[i]*np.sin(a)*1.6)); W.append(w[i])
        for i in range(n):
            for k in range(K): a, b, c, d = o+i*K+k, o+i*K+(k+1) % K, o+((i+1) % n)*K+k, o+((i+1) % n)*K+(k+1) % K; T += [(a, b, c), (b, d, c)]
    if V: f.dazu('kleidung', Teil(np.array(V), np.array(T), np.tile(farbe, (len(V), 1)), np.array(W), kante=.6))
def hose(f, farbe, ab=.16, bis=.75, mu=None, falten=.05, umschlag=None, oben=.1):
    """weite Schlupfhose bis kurz ueber den Knoechel. bis = dm ueber der Sohle"""
    b = f.V[:, 1].min(); hy = f.g('Hips')[1]
    def d(P): return ab*(1 + .5*np.clip((hy - P[:, 1])/(hy - b), 0, 1))
    f.huelle(lambda V: region(f, 'Leg', 'UpLeg', 'Hips', 'Foot', ab=.6) & (V[:, 1] > b + bis) & (V[:, 1] < hy + oben), d, farbe, glatt=6, falten=falten, mu=mu); t = f.teile['kleidung'][-1]; borte(f, t, hexc(umschlag or ton(farbe, .8)), .03)
    if umschlag:
        for s in ('Left', 'Right'):
            c0 = f.g(s + 'Leg'); q = t.V[(t.V[:, 1] < b + bis + .75) & (np.sign(t.V[:, 0]) == np.sign(c0[0]))]; c = np.array([(q[:, 0].max() + q[:, 0].min())/2, 0, (q[:, 2].max() + q[:, 2].min())/2]); rx, rz = np.ptp(q[:, 0])/2 + .05, np.ptp(q[:, 2])/2 + .05; V = []; T = []; n = 28; pr = [(-.02, .02), (.07, 0), (.10, .10), (.10, .52), (.05, .60), (-.03, .58)]
            for r, y in pr:
                for k in range(n): a = 2*np.pi*k/n; V.append([c[0] + np.sin(a)*(rx + r), b + bis - .08 + y + .03*np.sin(a*2 + (1 if s == 'Left' else 2)), c[2] + np.cos(a)*(rz + r)])
            for i in range(len(pr)-1):
                for k in range(n): a, e = i*n+k, i*n+(k+1) % n; T += [(a, e, a+n), (e, e+n, a+n)]
            f.an(s + 'Leg', (np.array(V), np.array(T), np.tile(hexc(umschlag), (len(V), 1))), name='umschlag', kante=1.)
    return f
def tasche(f, x, y, b, h, farbe, naht):
    """aufgesetzte Tasche, folgt der Kleidung. y = dm unter dem Hals"""
    P = np.vstack([t.V for t in f.teile['kleidung']]); y0 = f.g('Neck')[1] - y; n, m = 9, 8; V = []; T = []; C = []
    def z(px, py): d = np.hypot(P[:, 0]-px, P[:, 1]-py); q = P[(d < .30) & (P[:, 2] > 0), 2]; return np.quantile(q, .8) if len(q) else np.nan
    Z = np.array([[z(x + b*(i/(n-1) - .5), y0 - h*j/(m-1)) for j in range(m)] for i in range(n)])
    a, b_ = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m), indexing='ij'); g = ~np.isnan(Z); A = np.stack([a*0+1, a, b_, a*a, b_*b_, a*b_], -1); Z = A @ np.linalg.lstsq(A[g], Z[g], rcond=None)[0] + .03
    for _ in range(0): Z[1:-1, 1:-1] = .5*Z[1:-1, 1:-1] + .125*(Z[2:, 1:-1] + Z[:-2, 1:-1] + Z[1:-1, 2:] + Z[1:-1, :-2])
    for i in range(n):
        for j in range(m): rand = i in (0, n-1) or j == m-1; V.append((x + b*(i/(n-1) - .5), y0 - h*j/(m-1), Z[i, j] + (.015 if rand else .055))); C.append(hexc(naht if j == 0 or rand else farbe))
    for i in range(n-1):
        for j in range(m-1): a = i*m+j; T += [(a, a+1, a+m), (a+1, a+m+1, a+m)]
    f.an('Spine2' if y < 1.9 else 'Spine', (np.array(V), np.array(T), np.array(C)), name='tasche%d' % round(x*10 + y*100)); return f

def stoppeln(f):
    rng = np.random.default_rng(6)
    for i in range(360):
        x = rng.uniform(-.56, .56); y = rng.uniform(6.12, 6.84); ax = abs(x)
        if ax < .30 and 6.42 < y < 6.74: continue
        if ax < .30 and y > 6.82: continue
        if ax > .30 and (y < 6.12 + (ax - .30)*1.4 or (y > 6.60 and ax < .42)): continue
        f.st.strich([(x, y), (x*1.01, y - .028)], .010, ['#8a6a44', '#a5814f', '#7a5c3c'][i % 3], 3, 'ende')


# ------------------------------------------------------------------ neue Bausteine
def glattstufe(x, a, b): u = np.clip((x - a)/(b - a), 0, 1); return u*u*(3 - 2*u)
def schrift(gr):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, gr)
    return ImageFont.load_default(gr)
def rechtecke(im, gmax=10):
    """Bild (RGBA) in gleichfarbige Rechtecke zerlegen -> [(x0,y0,x1,y1,farbe)]; Durchsichtiges faellt weg"""
    A = np.asarray(im.convert('RGBA')).astype(int); h, w = A.shape[:2]; frei = A[..., 3] > 127; R = []
    for y in range(h):
        for x in range(w):
            if not frei[y, x]: continue
            c = A[y, x, :3]; x1 = x
            while x1 < w and x1 - x < gmax and frei[y, x1] and (A[y, x1, :3] == c).all(): x1 += 1
            y1 = y + 1
            while y1 < h and y1 - y < gmax and frei[y1, x:x1].all() and (A[y1, x:x1, :3] == c).all(): y1 += 1
            frei[y:y1, x:x1] = False; R.append((x, y, x1, y1, '#%02x%02x%02x' % tuple(c)))
    return R
def druck(f, im, lage, W, name='druck'):
    """Aufdruck: lage(u, v) -> Punkt, u,v in 0..1 (v von oben). W = Gewichtszeile oder Funktion der Punkte"""
    w, h = im.size; V = []; T = []; C = []
    for x0, y0, x1, y1, c in rechtecke(im):
        o = len(V); V += [lage(x/w, y/h) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]; T += [(o, o+2, o+1), (o, o+3, o+2)]; C += [hexc(c)]*4
    V = np.array(V); f.dazu(name, Teil(V, T, np.array(C), W(V) if callable(W) else np.tile(W, (len(V), 1)), art='tusche', kante=0)); return f
def flaeche_auf(f, x0, y0, b, h, vorn=True, heben=.05, quelle='kleidung'):
    """glatte Flaeche auf der Kleidung: liefert z(x, y) als Ausgleichsflaeche 2. Grades"""
    P = np.vstack([t.V for t in f.teile[quelle]]); m = (abs(P[:, 0] - x0) < b*.6) & (abs(P[:, 1] - y0) < h*.8) & ((P[:, 2] > 0) if vorn else (P[:, 2] < .2)); q = P[m]
    G = {}
    for p in q: k = (round(p[0]/.18), round(p[1]/.18)); G[k] = p if k not in G or (p[2] > G[k][2]) == vorn else G[k]
    q = np.array(list(G.values())); a, c = q[:, 0] - x0, q[:, 1] - y0; A = np.stack([a*0 + 1, a, c, a*a, c*c, a*c], -1); k = np.linalg.lstsq(A, q[:, 2], rcond=None)[0]; r = q[:, 2] - A @ k; e = r.max() if vorn else r.min(); e = np.clip(e, -.12, .12)
    return lambda x, y: float(np.array([1, x-x0, y-y0, (x-x0)**2, (y-y0)**2, (x-x0)*(y-y0)]) @ k + e*.6 + (heben if vorn else -heben))
def rohr(P, r, K=6):
    P = np.array(P, float); n = len(P); tg = np.gradient(P, axis=0); tg /= np.maximum(np.linalg.norm(tg, axis=1, keepdims=True), 1e-9); r = np.broadcast_to(r, n); V = []; T = []; u = np.cross(tg[0], [.3, .2, 1.]); u /= np.linalg.norm(u)
    for i in range(n):
        u = u - tg[i]*(u @ tg[i]); u /= np.linalg.norm(u); q = np.cross(tg[i], u)
        for k in range(K): a = 2*np.pi*k/K; V.append(P[i] + r[i]*(u*np.cos(a) + q*np.sin(a)))
    for i in range(n-1):
        for k in range(K): a, b = i*K+k, i*K+(k+1) % K; T += [(a, b, a+K), (b, b+K, a+K)]
    return np.array(V), np.array(T)
def knoten(f, farbe, seed=2):
    """lose hochgesteckt: gedrehter Haarknoten am Hinterkopf aus einzelnen Straengen, dazu geloeste Straehnen im Nacken und an den Schlaefen"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); p = K.p(np.pi, np.radians(30), .30); n = K.richt(np.pi, np.radians(30)); x = np.array([1., 0, 0]); y = np.cross(n, x); V = []; T = []; C = []; o = 0
    def dazu(P, r, h=1.):
        nonlocal o; a, t = rohr(P, r); V.append(a); T.append(t + o); C.append(np.tile(col*h, (len(a), 1))); o += len(a)
    kern = dreh([(.36*S*np.sin(t), -.26*S*np.cos(t)) for t in np.linspace(0, np.pi, 8)], 14, p=p + n*.02*S, farbe=farbe, rot=np.array([x, n, np.cross(x, n)]).T); f.an('Head', kern, name='knoten', kante=.6)
    for i in range(9):
        a0 = i*2*np.pi/9 + rng.uniform(-.2, .2); R = S*rng.uniform(.30, .40); hh = S*rng.uniform(.10, .24); L = np.linspace(0, 1, 16); dazu([p + (x*np.cos(a0 + 3.6*u) + y*np.sin(a0 + 3.6*u))*R*(1 - .55*u) + n*(-.10*S + (hh + .10*S)*np.sin(u*np.pi*.62)) for u in L], S*.105*np.sin(np.pi*np.clip(L*.86 + .10, 0, 1))**.6 + .004, rng.uniform(.82, 1.15))
    for i in range(6):   # abstehende Spitzen
        a0 = i*1.1 + .4; L = np.linspace(0, 1, 9); d = x*np.cos(a0) + y*np.sin(a0); dazu([p + d*S*(.28 + .30*u) + n*S*(.10 + .10*u - .12*u*u) + np.array([0, -.10*u*u*S, 0]) for u in L], S*.035*(1 - L)**.7 + .003, 1.1)
    for a, e, l, b in ((168, -36, .75, .05), (190, -37, .95, -.06), (204, -34, .6, .04), (70, 14, 1.35, .03), (-68, 12, 1.55, -.03), (62, 18, 1.0, .05)):   # geloeste Straehnen
        q = K.p(np.radians(a), np.radians(e), .02); r = K.richt(np.radians(a), 0); L = np.linspace(0, 1, 12); dazu([q + np.array([b*np.sin(u*3)*S, -l*u*S, 0]) + r*S*(.03 + .07*np.sin(u*np.pi) - (.16*u if abs(a) < 90 else 0)) for u in L], S*.050*(1 - L)**.6 + .003, 1.05)
    V = np.vstack(V); f.an('Head', (V, np.vstack(T), np.vstack(C)), name='knoten', kante=.6); return f
def ausweis(f, lang=3.3, x=.12, foto='#c98f70', haar='#5a3a26', blass=False):
    """Band um den Hals, Klammer, Karte mit Foto und Aufschrift ST. MARY'S / Pflege"""
    ny = f.g('Neck')[1]; yk = ny - lang; P = np.vstack([t.V for t in f.teile['kleidung']]); hb = f.V[region(f, 'Spine2', 'Neck', 'Shoulder', ab=.5)]
    def z(px, py): q = np.vstack([P, hb]); d = np.hypot(q[:, 0]-px, q[:, 1]-py); q = q[(d < .26) & (q[:, 2] > -.1), 2]; return np.quantile(q, .93) if len(q) else np.nan
    wk = lambda V: (lambda u: u*f.nur('Spine2') + (1-u)*f.nur('Spine1'))(glattstufe(V[:, 1:2], ny - 2.9, ny - 1.6))
    for sg in (1, -1):
        L = np.linspace(0, 1, 30); X = x + sg*(.62*(1 - L)**.8 + .02); Y = ny + .10 - L*(lang - .30) - 0*L; Z = np.array([z(a, b) for a, b in zip(X, Y)]); ok = ~np.isnan(Z); Z = np.interp(L, L[ok], Z[ok])
        for _ in range(5): Z[1:-1] = np.maximum(Z[1:-1], .5*Z[1:-1] + .25*(Z[2:] + Z[:-2]))
        Z += .05; c = f.g('Neck') + np.array([0, .38, 0]); hr = f.V[(abs(f.V[:, 1] - c[1] - .10) < .16) & region(f, 'Neck', 'Head', ab=.45)]; bogen = []
        for w_ in np.linspace(180, 62, 9): d_ = np.array([np.sin(np.radians(w_))*sg, 0, np.cos(np.radians(w_))]); g_ = hr[((hr - c) @ d_) > np.linalg.norm((hr - c)[:, [0, 2]], axis=1)*.9]; e_ = ((g_ - c) @ d_).max() if len(g_) else .7; bogen.append(c + d_*(e_ + .07) + [0, .10 - .45*(180 - w_)/118*.6, 0])
        Q = np.vstack([bogen, np.stack([X, Y, Z], 1)[2:]]); Q[1:-1] = .5*Q[1:-1] + .25*(Q[2:] + Q[:-2]); tg = np.gradient(Q, axis=0); nr = np.where((np.arange(len(Q)) < 9)[:, None], np.stack([Q[:, 0], 0*Q[:, 0], Q[:, 2] - c[2]], 1), [0, 0, 1.]); s = np.cross(tg, nr); s /= np.maximum(np.linalg.norm(s, axis=1, keepdims=True), 1e-9); n = len(Q); V = np.vstack([Q - s*.05, Q + s*.05]); T = [t for i in range(n-1) for t in ((i, i+1, i+n), (i+1, i+n+1, i+n))]
        f.dazu('band', Teil(V, T, hexc('#c9b98a' if not blass else '#b9ad86'), wk(V), kante=.7))
    zk = np.nanmax([z(x + a, yk - b) for a in (-.25, 0, .25) for b in (0, .4, .8)]) + .07; w = wk(np.array([[0, yk - .4, 0]]))[0]
    f.dazu('ausweis', Teil(*(lambda q: (q[0], q[1], q[2]))(quader(.10, .20, .05, (x, yk + .16, zk), '#a9adb5')), np.tile(w, (24, 1)), kante=.6))
    b, h = .62, .94; q = quader(b, h, .035, (x, yk - h/2 + .06, zk), '#f4f2ec'); f.dazu('ausweis', Teil(q[0], q[1], q[2], np.tile(w, (24, 1)), kante=.8))
    im = Image.new('RGB', (124, 188), '#f4f2ec'); d = ImageDraw.Draw(im); d.fontmode = '1'; d.rectangle((0, 0, 124, 40), fill='#2a5fa0'); t = "ST. MARY'S"; s = schrift(19); d.text((62 - d.textlength(t, font=s)/2, 9), t, font=s, fill='#ffffff')
    d.rectangle((32, 50, 92, 124), fill='#a9c4d6'); d.ellipse((42, 56, 82, 104), fill=haar); d.rectangle((40, 108, 84, 124), fill=BLAU); d.rectangle((56, 96, 68, 112), fill=foto); d.ellipse((47, 64, 77, 104), fill=foto); d.pieslice((44, 57, 80, 88), 180, 360, fill=haar); d.rectangle((54, 82, 57, 85), fill='#1c1414'); d.rectangle((67, 82, 70, 85), fill='#1c1414'); d.rectangle((57, 94, 67, 95), fill='#8e4040')
    t = 'Pflege'; s = schrift(24); d.text((62 - d.textlength(t, font=s)/2, 129), t, font=s, fill='#1b2a44'); [d.rectangle((14 + i*4 + (i % 3), 164, 15 + i*4 + (i % 3) + (i % 2), 180), fill='#1b2a44') for i in range(24)]
    return druck(f, im, lambda u, v: (x + (u - .5)*b*.96, yk + .06 - .02 - v*(h - .04), zk + .024), w, 'ausweisbild')

def muttergrund(name, haut, falsch=False, **o):   # id = Eintrag in koepfe.py
    """gemeinsames Aussehen von Mama und der Falschen: gleiche Frisur, gleicher Kittel"""
    d = dict(name=name, makro=dict(gender=0, age=.60, muscle=.4, weight=.46, height=.5), form={**GROSS, 'head/head-oval': .7, 'nose/nose-point-up': .3, 'chin/chin-width-decr': .3, 'mouth/mouth-lowerlip-volume-incr': .4, 'mouth/mouth-upperlip-volume-incr': .3, 'lr:cheek/cheek-bones-incr': .5}, strecken=dict(Neck=1.12), farben=haut); d.update(o); return Figur(d)
def mutterkleid(f, zerrissen=False):
    hose(f, BLAU, .15, .95, umschlag=None); kasack(f, BLAU, .17, .78, .70, saum=SAUM, falten=.045); tasche(f, .70, 1.45, .62, .62, '#2b5b9d', SAUM); tasche(f, .82, 3.85, .88, .76, '#2b5b9d', SAUM); tasche(f, -.82, 3.85, .88, .76, '#2b5b9d', SAUM); return f
HAAR = '#5b3823'
def mutterhaar(f, weich=False): f.haar(dict(pony=16 if weich else 21, seite=-12 if weich else -2, hinten=-10, langvorn=.12 if weich else 0, lang=0, farbe=HAAR, breite=20, wild=.5 if weich else .9, dicke=.17 if weich else .15, scheitel=24, stirn=40)); feinhaar(f, HAAR); return knoten(f, HAAR)
def feinhaar(f, farbe, seed=5):
    """weicher Haaransatz: feine, nach hinten gestrichene Straehnen wachsen spitz aus Stirn und Schlaefen und decken die gerade Kante"""
    K = f.kf; S = K.skal; rng = np.random.default_rng(seed); col = hexc(farbe); V = []; T = []; C = []; o = 0
    for i in range(150):
        a = (i + rng.uniform(-.4, .4))/149*200 - 100; ad = abs(a); r0 = np.interp(ad, [0, 14, 34, 52, 66, 82, 100], [23, 22, 24, 17, 6, -3, -8]) + rng.uniform(-6, 4)*(1 if ad > 8 else .6); n = 13; L = np.linspace(0, 1, n); hoch = rng.uniform(26, 44)
        A = np.radians(a + np.sign(a)*L*rng.uniform(4, 16)*(ad > 6)); E = np.radians(np.minimum(r0 + hoch*L, 80)); D = .012 + .115*glattstufe(L, .0, .55) + .02*np.sin(L*np.pi) - .10*glattstufe(L, .78, 1.)
        P = [K.p(x, y, d) for x, y, d in zip(A, E, D)]; v, t = rohr(P, S*rng.uniform(.030, .052)*np.sin(np.pi*np.clip(L*.90 + .03, 0, 1))**.9 + .0015, 5); V.append(v); T.append(t + o); C.append(np.tile(col*rng.uniform(.80, 1.22), (len(v), 1))); o += len(v)
    for a, e, l, b in ((47, 17, .42, .05), (-50, 16, .36, -.04), (60, 11, .80, .05), (-58, 12, .66, -.06)):   # einzelne lose Haerchen
        q = K.p(np.radians(a), np.radians(e), .03); r = K.richt(np.radians(a), 0); L = np.linspace(0, 1, 11); v, t = rohr([q + np.array([b*np.sin(u*2.4)*S, -l*u*S + .06*S*np.sin(u*np.pi), 0]) + r*S*(.05 + .10*np.sin(u*np.pi) - .02*u) for u in L], S*.017*(1 - L)**.5 + .002, 5); V.append(v); T.append(t + o); C.append(np.tile(col*1.05, (len(v), 1))); o += len(v)
    f.an('Head', (np.vstack(V), np.vstack(T), np.vstack(C)), name='knoten', kante=.0); return f
def turnschuhe(f, oben, sohle):
    """schlichte helle Turnschuhe: einfarbig, nur die Sohle abgesetzt"""
    b = f.V[:, 1].min(); f.kleid('shoes05', [oben, sohle], teilung=lambda P: P[:, 1] < b + .26); A, B = f.teile['kleidung'][-2:]; k = lambda t: [tuple(x) for x in np.round(t.V*1e4).astype(int).tolist()]; ka, kb = k(A), k(B); g = set(ka) & set(kb)
    for t, kk in ((A, ka), (B, kb)): t.V[[x in g for x in kk], 1] = b + .26   # gerade Sohlenkante
    return f

# ------------------------------------------------------------------ Regler maul und rutsch
def maulregler(f, tief=1.25):
    """Unterkiefer sinkt bis zum Schluesselbein, die Wangen ziehen mit. Vor mund() aufrufen."""
    V0 = base()[0]; d = target(EXPR + 'mouth-open'); m = np.clip(-d[:, 1]/np.quantile(-d[d[:, 1] < 0, 1], .97), 0, 1); hw = f.W0[:, f.names.index('mixamorig:Head')]
    m = glattstufe(m, .02, .92)*glattstufe(hw, .30, .98)
    ey = f.J['Auge_L'][0][1]; S = f.kopf; my = f.V[f.hinten].mean(0)[1]; T = koerper(); E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); deg = np.zeros(len(m)); np.add.at(deg, E.ravel(), 1)
    zu = np.zeros(len(m), bool); zu[f.hinten] = True; lip = (abs(V0[:, 0]) < .34) & (V0[:, 1] > 6.44) & (V0[:, 1] < 6.78) & (V0[:, 2] > .9)
    for _ in range(10): a = np.zeros_like(m); np.add.at(a, E[:, 0], m[E[:, 1]]); np.add.at(a, E[:, 1], m[E[:, 0]]); g = .5*m + .5*a/np.maximum(deg, 1); m = np.where(lip | zu | (hw < .6), m, g)
    x, y, z = f.V.T; r = np.zeros_like(f.V); r[:, 1] = -tief*S*m; r[:, 0] = -x*.16*m; r[:, 2] = (.10 - .05*np.clip((y - my + .5), 0, 1))*S*m
    # Oberlippe und Wangen: leicht hoch und nach innen gezogen, Gesicht wird laenger
    ob = np.exp(-((x/(.42*S))**2) - ((y - my - .16*S)/(.22*S))**2)*(z > f.V[f.hinten].mean(0)[2])*(1 - m)*glattstufe(hw, .8, 1); r[:, 1] += .19*S*ob
    q = f.hinten; r[q, 0] += -x[q]*.12; r[q, 1] += .10*tief*S*m[q]; zl = f.V[[557, 574, 591, 608], 2].max() - .42*S; r[q, 2] = m[q]*np.maximum(0, zl - f.V[q, 2])*.95 - .16*S*(1 - m[q]); li = [557, 574, 591, 608]; r[q, 1] = np.maximum(r[q, 1], np.minimum(0, (f.V[li, 1] + r[li, 1]).mean() + .02*S - f.V[q, 1])); f.M['maul'] = r; f._maul = m; return f   # Rachenwand bleibt innerhalb des Kiefers
def maulgebiss(f):
    """Gebiss beim langen Maul: obere Reihe bleibt am Schaedel, untere Reihe und Zunge sinken und kippen als EIN starres Stueck mit der Unterlippe. Nach mund() aufrufen.
    Was hinter den sichtbaren Zaehnen schon im Schwarzen liegt (Weisheitszaehne, Zungengrund), rueckt nach vorn, damit es nicht aus dem Hals schaut."""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    q = [557, 574, 591, 608]; d = f.M['maul'][q].mean(0); g = 0.; S = f.kopf
    unten = [(t, np.abs(t.M['kiefer']).max(1) > 1e-6 if 'kiefer' in t.M else np.zeros(len(t.V), bool)) for t in f.teile['mund']]; P = np.vstack([t.V[m] for t, m in unten]); c = np.array([0, P[:, 1].mean(), P[:, 2].max()]); R = rotx(np.degrees(g)); mask = rutschfeld(f, f.V[q].mean(0)[None])[0]
    for t, m in unten: r = np.zeros_like(t.V); r[m] = (t.V[m] - c) @ R.T + c + d*[0, 1, 1] + [0, .12*S, -.02*S] - t.V[m]; r[m, 2] += np.maximum(0, c[2] - .26*S - t.V[m, 2]); t.M = {**t.M, 'maul': r, 'rutsch': np.tile(mask, (len(t.V), 1))}
    return f
def zahnschatten(f):
    """Untere Backenzaehne verschwinden frueher im Dunkeln, sonst steht schraeg gesehen ein einzelner Zahn hell im Mund."""
    for t in f.teile['mund'][:1]: u = np.abs(t.M['kiefer']).max(1) > 1e-6; b = (np.clip((t.V[u, 2].max() - t.V[:, 2])/f.ks[2]/.10 - .25, 0, 1)*.9*u)[:, None]; t.C = t.C*(1 - b) + hexc(f.f['mund'])*b
    return f
def rutschfeld(f, P, st=1.):
    """Verschiebung der Gesichtsmaske an Punkten P: gleitet am Schaedel nach unten und zur Seite, unten sackt sie durch"""
    K = f.kf; S = K.skal; q = P - K.c; a = np.arctan2(q[:, 0], q[:, 2]); e = np.arcsin(q[:, 1]/np.maximum(np.linalg.norm(q, axis=1), 1e-9)); m = glattstufe(np.cos(a), .05, .75)*glattstufe(-np.degrees(e), -52, -8)*glattstufe(q[:, 1], -2.0*S, -1.5*S)
    r = np.zeros_like(P); r[:, 1] = -.46*S*m*st; r[:, 0] = .08*S*m*st + .10*S*m*np.sin(q[:, 1]*2.2/S); r[:, 2] = .06*S*m*st; return r
def rutschregler(f):
    f.M['rutsch'] = rutschfeld(f, f.V)*glattstufe(f.W0[:, f.names.index('mixamorig:Head')], .6, 1)[:, None]
    for t in f.teile.get('augen', []): t.M = {**t.M, 'rutsch': np.tile(rutschfeld(f, t.V.mean(0)[None] + [0, 0, .3]) + [0, 0, .035], (len(t.V), 1))}
    return f

# ------------------------------------------------------------------ Hals als Knochenkette: glb() wird vor dem Schreiben ergaenzt
_mund = Figur.mund
def mund_(f, *a, **k): return zahnschatten(_mund(f, *a, **k))
Figur.mund = mund_
_glb = _fig.glb; HK = ('Hals1', 'Hals2', 'Hals3')
def teilen(t, wo, auch=None):
    """Dreiecke, die 'wo' beruehren, einmal vierteln (gemeinsame Kanten bleiben dicht)"""
    T = t.T; an = wo[T].any(1); ed = {}; neu = []; n = len(t.V)
    def mi(a, b):
        k = (min(a, b), max(a, b))
        if k not in ed: ed[k] = n + len(neu); neu.append(k)
        return ed[k]
    for a, b, c in T[an]: mi(a, b), mi(b, c), mi(c, a)
    if auch is not None:   # Kanten, die das Nachbarnetz teilt, mitteilen (sonst reisst die Naht)
        K = [tuple(x) for x in np.round(t.V*2e4).astype(int).tolist()]
        for a, b, c in T:
            for p, q in ((a, b), (b, c), (c, a)):
                if (min(K[p], K[q]), max(K[p], K[q])) in auch: mi(p, q)
    R = []
    for a, b, c in T:
        k = [ed.get((min(p, q), max(p, q))) for p, q in ((a, b), (b, c), (c, a))]; s = sum(x is not None for x in k)
        if s == 0: R.append((a, b, c)); continue
        if s == 3: R += [(a, k[0], k[2]), (k[0], b, k[1]), (k[2], k[1], c), (k[0], k[1], k[2])]; continue
        poly = [a] + ([k[0]] if k[0] is not None else []) + [b] + ([k[1]] if k[1] is not None else []) + [c] + ([k[2]] if k[2] is not None else [])
        j = next(i for i, x in enumerate(poly) if x >= n); poly = poly[j:] + poly[:j]; R += [(poly[0], poly[i], poly[i+1]) for i in range(1, len(poly)-1)]
    if not neu: return t
    I = np.array(neu); g = lambda X: np.vstack([X, (X[I[:, 0]] + X[I[:, 1]])/2]); N = g(t.N); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
    return Teil(g(t.V), np.array(R), g(t.C), g(t.W), {k: g(v) for k, v in t.M.items()}, N, t.art, t.kante)
def mit_hals(out, bones):
    """fuegt Hals1..3 zwischen Neck und Head ein und verteilt die Gewichte der Halshaut darauf. Kleidung am Hals folgt dem Rumpf"""
    ix = {n.replace('mixamorig:', ''): i for i, (n, _, _) in enumerate(bones)}; iN, iH = ix['Neck'], ix['Head']; pN, pH = bones[iN][2], bones[iH][2]; nb = len(bones); out2 = []
    y0, y1 = pN[1] - .010, pH[1] + .012
    out = [list(x) for x in out]; haut = [x for x in out if x[0] in ('kopf', 'koerper')]
    for _ in range(2):
        Z = [(t.W[:, iN] > .02) & (t.V[:, 1] > y0 - .02) & (t.V[:, 1] < y1 + .02) for _, t, _ in haut]; auch = set()
        for z, (_, t, _) in zip(Z, haut):
            K = [tuple(x) for x in np.round(t.V*2e4).astype(int).tolist()]
            for a, b, c in t.T[z[t.T].any(1)]:
                for p, q in ((a, b), (b, c), (c, a)): auch.add((min(K[p], K[q]), max(K[p], K[q])))
        for z, x in zip(Z, haut): x[1] = teilen(x[1], z, auch)
    for nm, t, mx in out:
        w = t.W; s = w[:, iN] + w[:, iH]
        W = np.hstack([w, np.zeros((len(w), 3))]); da = s > 1e-4
        if nm in ('kopf', 'koerper'):
            hw = w[:, iH]/np.maximum(s, 1e-9); u = np.maximum(glattstufe(t.V[:, 1], y0, y1)*.25 + .75*np.clip((t.V[:, 1] - y0)/(y1 - y0), 0, 1), glattstufe(hw, .55, .97)); k = u*4; ke = [iN, nb, nb+1, nb+2, iH]; W[:, [iN, iH]] = 0
            for j, b in enumerate(ke): W[:, b] += s*np.clip(1 - np.abs(k - j), 0, 1)*da
        t.W = W; out2.append((nm, t, mx))
    out2 = halsbasis(out2, iN, pN[1]); b2 = list(bones); L = [pN + (pH - pN)*q for q in (.25, .5, .75)]; b2 += [('Hals1', iN, L[0]), ('Hals2', nb, L[1]), ('Hals3', nb+1, L[2])]; n, _, p = b2[iH]; b2[iH] = (n, nb+2, p); return out2, b2
def halsbasis(out, iN, y):
    """Gewichte am Halsansatz ueber Kopf- und Koerpernetz gemeinsam glaetten: der gebeugte Hals laeuft weich in die Brust statt zu knicken"""
    ii = [i for i, (nm, _, _) in enumerate(out) if nm in ('kopf', 'koerper')]; ts = [out[i][1] for i in ii]; V = np.vstack([t.V for t in ts]); W = np.vstack([t.W for t in ts]); n0 = np.cumsum([0] + [len(t.V) for t in ts]); _, inv = np.unique(np.round(V*2e4).astype(int), axis=0, return_inverse=True); inv = inv.ravel(); n = inv.max() + 1
    X = np.zeros((n, W.shape[1])); X[inv] = W; Y = np.zeros(n); Y[inv] = V[:, 1]; T = np.vstack([inv[t.T + o] for t, o in zip(ts, n0)]); E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]; deg = np.maximum(np.bincount(E.ravel(), minlength=n), 1)[:, None]; m = (glattstufe(Y, y - .075, y - .035)*(1 - glattstufe(Y, y + .005, y + .035)))[:, None]
    for _ in range(40): A = np.zeros_like(X); np.add.at(A, E[:, 0], X[E[:, 1]]); np.add.at(A, E[:, 1], X[E[:, 0]]); X = X + .6*m*(A/deg - X)
    for j, i in enumerate(ii): nm, t, mx = out[i]; t.W = X[inv[n0[j]:n0[j+1]]]
    if len(ii) == 2:   # an der Naht zum Koerpernetz darf sich kein Regler bewegen, sonst klafft sie
        naht = np.isin(inv[n0[0]:n0[1]], inv[n0[1]:n0[2]]); g = np.isin(inv[n0[1]:n0[2]], inv[n0[0]:n0[1]])
        for t, q in zip(ts, (naht, g)):
            for k in t.M: t.M[k] = np.where(q[:, None], 0, t.M[k])
    return out
def rumpf_zuerst(bones):   # glb erwartet beliebige Reihenfolge: Eltern werden ueber den Index gefunden
    return bones
def glb_hals(pfad, out, bones, extras): out, bones = mit_hals(out, bones); _glb(pfad, out, bones, {**extras, 'hals': 1})

# ------------------------------------------------------------------ Polizei
UNI, UNIH, WEST = '#24365f', '#1b2745', '#14161d'
def uniform(f, dienst='4712'):
    """dunkelblaue Uniform mit langen Aermeln, Schutzweste mit POLICE vorn und hinten, Funkgeraet links an der Schulter, Koppel, Stiefel"""
    hy, ny, b = f.g('Hips')[1], f.g('Neck')[1], f.V[:, 1].min(); f.kleid('toigo_ankle_boots_male', ['#0e0f13'], lift=.03); hose(f, UNIH, .21, .50, falten=.06, umschlag=None, oben=.62)
    for t in f.teile['kleidung'][:-2]:   # Stiefelschaft endet unter dem Hosenbein, sonst sticht er am Rist durch
        t.T = t.T[t.V[t.T][:, :, 1].max(1) < b + .78]
    f.huelle(lambda V: (armmaske(f, V, 1.90) | region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'UpLeg', ab=.5)) & (V[:, 1] > hy - .45) & (V[:, 1] < ny + .02), .15, UNI, glatt=6, falten=.045); borte(f, f.teile['kleidung'][-1], hexc('#192645'), .045); kragenring(f, '#2a3e6c', .40, 14, .60, .82)
    f.huelle(lambda V: region(f, 'Spine2', 'Neck', 'Shoulder', ab=.5) & (V[:, 1] > ny - .8) & (V[:, 1] < ny + .34), .06, '#e8ebee' if 0 else '#10131b', glatt=2, weg=False)
    def west(V): return region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', 'Shoulder', ab=.6) & (V[:, 1] > hy + .95) & (V[:, 1] < ny - .10 - .55*np.clip(1 - np.abs(V[:, 0])/.62, 0, 1)*(V[:, 2] > 0)) & (abs(V[:, 0]) < 1.55 - .45*glattstufe(V[:, 1], ny - 1.6, ny - .7))
    f.huelle(west, .36, WEST, glatt=9, falten=.0, weg=False); w = f.teile['kleidung'][-1]; borte(f, w, hexc('#2b2f3a'), .05); P = w.V
    im = Image.new('RGBA', (128, 34), '#1d212b'); d = ImageDraw.Draw(im); d.fontmode = '1'; s = schrift(29); d.rectangle((0, 0, 127, 33), outline='#3a4050'); d.text((64 - d.textlength('POLICE', font=s)/2, 1), 'POLICE', font=s, fill='#eef1f4')
    f.teile['weste'] = [Teil(P, w.T, w.C, w.W)]; br = np.ptp(P[P[:, 1] > ny - 2.2][:, 0]); wv = lambda V: (lambda u: u*f.nur('Spine2') + (1-u)*f.nur('Spine1'))(glattstufe(V[:, 1:2], ny - 2.6, ny - 1.4))
    y1 = ny - 1.28; b1, h1 = min(1.75, br*.66), .44; z = flaeche_auf(f, 0, y1, b1, h1, True, .04, 'weste'); druck(f, im, lambda u, v: ((u - .5)*b1, y1 + (.5 - v)*h1, z((u - .5)*b1, y1 + (.5 - v)*h1)), wv, 'schildvorn')
    y2 = ny - 1.15; b2, h2 = min(2.05, br*.78), .54; zr = flaeche_auf(f, 0, y2, b2, h2, False, .04, 'weste'); druck(f, im, lambda u, v: ((.5 - u)*b2, y2 + (.5 - v)*h2, zr((.5 - u)*b2, y2 + (.5 - v)*h2)), wv, 'schildhinten')
    del f.teile['weste']; q = lambda x, y, r=.25: P[(np.hypot(P[:, 0]-x, P[:, 1]-y) < r) & (P[:, 2] > 0), 2].max()
    # Taschen auf der Weste mit Klappe, Dienstmarke, Naehte
    for x, y, br_, ho in ((-.62, ny - 2.28, .52, .62), (0, ny - 2.32, .46, .56)):
        zz = q(x, y); f.an('Spine1', quader(br_, ho, .17, (x, y, zz + .05), '#1b1e27'), name='westentasche', kante=.8); f.an('Spine1', quader(br_ + .04, ho*.36, .20, (x, y + ho*.36, zz + .06), '#262a35'), name='westentasche', kante=.8); f.an('Spine1', quader(.09, .07, .03, (x, y + ho*.24, zz + .17), '#5a606e'), name='westentasche', kante=.4)
    x, y = .50, ny - .86; zz = q(x, y) + .05; st = [(np.sin(a)*(.17 if i % 2 else .115), np.cos(a)*(.17 if i % 2 else .115)) for i, a in enumerate(np.linspace(0, 2*np.pi, 15)[:-1])]; V = [(x, y, zz + .05)] + [(x + p, y + r*1.12, zz) for p, r in st]; f.an('Spine2', (np.array(V), np.array([(0, 1 + (i+1) % 14, 1 + i) for i in range(14)]), np.tile(hexc('#d2b25a'), (15, 1))), name='marke', kante=.7); f.an('Spine2', dreh([(0, .03), (.06, .02), (.07, 0)], 12, p=(x, y, zz + .035), farbe='#e9dcae', rot=rotx(90)), name='marke', kante=.3)
    # Funkgeraet links an der Weste (Bildseite rechts), Handmikrofon an der Schulter, Wendelkabel
    x, y = .66, ny - 2.32; zz = q(.62, y) + .08; f.an('Spine2', quader(.30, .72, .20, (x, y, zz), '#0c0d11'), name='funk', kante=.9); f.an('Spine2', dreh([(0, 0), (.035, 0), (.030, .36), (0, .38)], 8, p=(x + .09, y + .34, zz), farbe='#0a0b0e'), name='funk', kante=.6); f.an('Spine2', dreh([(0, 0), (.05, 0), (.05, .09), (0, .09)], 10, p=(x - .07, y + .36, zz), farbe='#3a3f4a'), name='funk', kante=.5); f.an('Spine2', quader(.20, .13, .02, (x, y + .16, zz + .11), '#7fae8a'), name='funkanzeige', kante=.2)
    for i in range(4): f.an('Spine2', quader(.20, .02, .02, (x, y - .06 - i*.055, zz + .108), '#33373f'), name='funk', kante=0)
    a = f.g('LeftArm'); X = np.array([a[0]*.62, 0, 0]); K = np.vstack([t.V for t in f.teile['kleidung']]); m = K[(abs(K[:, 0] - X[0]) < .2)]; top = m[:, 1].max(); c = np.array([X[0], top - .16, m[m[:, 1] > top - .35][:, 2].max() + .06]); R = rotx(-24); f.an('Spine2', quader(.24, .30, .13, c, '#0e1014', R), name='mikro', kante=.9)
    for i in range(3): f.an('Spine2', quader(.15, .018, .02, c + R @ np.array([0, .07 - i*.05, .07]), '#454b57', R), name='mikro', kante=0)
    L = np.linspace(0, 1, 120); A, B = c + R @ np.array([0, -.15, 0]), np.array([x - .02, y + .36, zz + .02]); G = A + (B - A)*L[:, None] + np.stack([.05*np.cos(L*2*np.pi*13), -.10*np.sin(L*np.pi), .05*np.sin(L*2*np.pi*13) + .07*np.sin(L*np.pi)], 1); V, T = rohr(G, .016, 5); f.an('Spine2', (V, T, np.tile(hexc('#1a1c22'), (len(V), 1))), name='kabel', kante=.3)
    # Koppel mit Schnalle, Holster rechts, Handschellen- und Magazintasche
    f.huelle(lambda V: region(f, 'Spine', 'Hips', 'UpLeg', ab=.5) & (V[:, 1] > hy + .10) & (V[:, 1] < hy + .84), .38, '#0d0e12', glatt=3, weg=False); k = f.teile['kleidung'][-1].V; yy = (k[:, 1].max() + k[:, 1].min())/2; kz = lambda x, vo=True: (lambda s: s[:, 2].max() if vo else s[:, 2].min())(k[abs(k[:, 0] - x) < .15]); f.an('Hips', quader(.34, .26, .05, (0, yy, kz(0) + .03), '#a9adb5'), name='schnalle', kante=.8)
    for x_, br_, ho in ((.62, .30, .36), (.98, .24, .34), (-.60, .26, .34)): f.an('Hips', quader(br_, ho, .18, (x_, yy, kz(x_) + .05), '#17191f'), name='koppeltasche', kante=.8)
    xr = k[:, 0].min() - .08; f.an('Hips', quader(.17, .72, .34, (xr, yy - .36, .02 + k[:, 2].mean()), '#0b0c10', rotz(-4)), name='holster', kante=.9); f.an('Hips', quader(.13, .30, .20, (xr - .01, yy + .10, k[:, 2].mean() - .06), '#1f222a', rotx(-14)), name='holster', kante=.9)
    # Aermelabzeichen
    for sd, sg in (('Left', 1), ('Right', -1)):
        p, e = f.g(sd + 'Arm'), f.g(sd + 'ForeArm'); d = (e - p)/np.linalg.norm(e - p); n = np.array([-d[1]*sg, abs(d[0]), 0]); n = np.cross([0, 0, 1.], d)*sg; n /= np.linalg.norm(n); n = n if n[1] > 0 else -n; m = p + d*np.linalg.norm(e - p)*.36; q_ = K[(np.linalg.norm(np.cross(K - m, n), axis=1) < .16)]; h = ((q_ - m) @ n).max() + .02; o = m + n*h; t = np.cross(n, d); S = [(-.17, .17), (.17, .17), (.17, -.05), (0, -.20), (-.17, -.05)]; V = [o - d*v_ + t*u for u, v_ in S]; V2 = [o + n*.006 - d*v_*.72 + t*u*.72 for u, v_ in S]; T = [(0, 1, 2), (0, 2, 3), (0, 3, 4)]; f.an(sd + 'Arm', (np.array(V), np.array(T), np.tile(hexc('#c9a54c'), (5, 1))), name='abzeichen', kante=.4); f.an(sd + 'Arm', (np.array(V2), np.array(T), np.tile(hexc('#16233f'), (5, 1))), name='abzeichen', kante=.2)
    return f
def helm(f, farbe='#1a2136', visier=True):
    """Einsatzhelm: glatte Schale mit Rand, Nackenschutz, Kinnriemen, Visier hochgeklappt"""
    if not hasattr(f, 'kf'): f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    K = f.kf; S = K.skal; D = np.radians; V = []; T = []; na, ne = 56, 16
    def ab(a): return np.interp(abs((np.degrees(a) + 180) % 360 - 180), [0, 48, 70, 100, 180], [31, 28, -6, -20, -34])
    rr = lambda a, e, o: max(K.r(a, e), .97*S*(1 + .10*np.cos(a)**2)) + o*S
    for i in range(na):
        a = 2*np.pi*i/na
        for j in range(ne + 1): u = j/ne; e = D(ab(a) + (90 - ab(a))*u); V.append(K.c + K.richt(a, e)*rr(a, e, .25 + (.05*max(0, 1 - j/1.5))))
    for i in range(na):
        for j in range(ne): a, b = i*(ne+1)+j, ((i+1) % na)*(ne+1)+j; T += [(a, b, a+1), (a+1, b, b+1)]
    V = np.array(V); f.an('Head', (V, np.array(T), np.tile(hexc(farbe), (len(V), 1))), name='helm'); R = V[[i*(ne+1) for i in range(na)] + [0]]; v, t = rohr(R, .045*S, 6); f.an('Head', (v, t, np.tile(hexc('#0c0e14'), (len(v), 1))), name='helmrand')
    im = Image.new('RGBA', (120, 30), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.fontmode = '1'; s = schrift(27); d.text((60 - d.textlength('POLICE', font=s)/2, 0), 'POLICE', font=s, fill='#eef1f4')
    if not visier: druck(f, im, lambda u, v: (lambda a, e: K.c + K.richt(a, e)*rr(a, e, .275))(D((u - .5)*50), D(52 - v*13)), f.nur('Head'), 'helmschrift')
    if visier:
        G = []; n, m = 30, 8     # Scheibe steht hochgeklappt vor der Stirn
        for i in range(n + 1):
            a = D(-74 + 148*i/n)
            for j in range(m + 1): u = j/m; e = D(38 + 40*u); G.append(K.c + K.richt(a, e)*(rr(a, D(45), .44 + .16*(1-u))) )
        G = np.array(G); T = [t for i in range(n) for j in range(m) for t in ((i*(m+1)+j, (i+1)*(m+1)+j, i*(m+1)+j+1), (i*(m+1)+j+1, (i+1)*(m+1)+j, (i+1)*(m+1)+j+1))]; f.an('Head', (G, np.array(T), np.tile(hexc('#a9cbe0'), (len(G), 1))), art='glas', name='visier', kante=0)
        for L in ([i*(m+1) for i in range(n+1)], [i*(m+1) + m for i in range(n+1)], list(range(m+1)), [n*(m+1) + j for j in range(m+1)]): v, t = rohr(G[L], .030*S, 5); f.an('Head', (v, t, np.tile(hexc('#0c0e14'), (len(v), 1))), name='visierrand', kante=.6)
        for sg in (1, -1): a = D(78*sg); f.an('Head', dreh([(0, .09), (.13, .08), (.16, 0), (.16, -.08)], 14, p=K.c + K.richt(a, D(24))*rr(a, D(24), .33), farbe='#2b303c', rot=rotz(-90*sg)), name='gelenk', kante=.7)
    for sg in (1, -1):   # Kinnriemen
        P = [K.p(D(sg*84), D(-14), .12), K.p(D(sg*70), D(-38), .07), K.p(D(sg*40), D(-58), .06), K.p(D(sg*0), D(-66), .07)]; Q = kurve(P, 14); v, t = rohr(Q, .035*S, 5); f.an('Head', (v, t, np.tile(hexc('#101218'), (len(v), 1))), name='riemen', kante=.5)
    return f

# ------------------------------------------------------------------ Figuren
WARM = dict(jung=1, ringe=0, wimpern=3, form='bogen', brauen=.034, braue='#5b3a26', falten=0, nase='punkte', lid=.026, unter=.007, mund=.011, lidform='rund', kinn=0)
@fig
def mama():       # Ende 30, muede und warm, braune Haare lose hochgesteckt, blauer Pflegekittel, Ausweis, helle Turnschuhe
    f = muttergrund('Mama', id='mama.mama', haut=dict(haut='#e8c3a6', lippe='#c0716a', wange='#dd9682', ringstark=.18, ring='#a87a74'), makro=dict(gender=0, age=.47, muscle=.38, weight=.44, height=.5))   # weich und jung genug, dass sie warm wirkt; keine harten Falten
    f.striche_gesicht(**WARM).augen(rp=.15, ri=.44, iris='#6f4a28').mund(zahn='#f2ebda')
    mutterhaar(f, weich=True); mutterkleid(f); turnschuhe(f, '#efeee8', '#c3c9d0'); return ausweis(f)

@fig
def falsch():     # die erste Falsche: gleiche Kleidung und Frisur, Gesicht zu lang, blass, Augen zu weit auseinander, Arme und Finger zu lang
    fi = {f'Hand{n}{i}': 1.42 for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}; fi.update({f'HandThumb{i}': 1.25 for i in (2, 3)})
    f = muttergrund('Mama?', id='mama.falsch', haut=dict(haut='#cfcabd', lippe='#8f6a66', wange=None, ringstark=1.05, ring='#4e4353', mund='#120508'), strecken=dict(Neck=1.18, Arm=1.10, ForeArm=1.26, Hand=1.12, **fi), kopfform=(.97, 1.13, 1.0),
        form={**GROSS, 'head/head-oval': .9, 'head/head-scale-vert-incr': .9, 'head/head-fat-decr': .5, 'lr:eyes/eye-trans-out': 1.5, 'lr:cheek/cheek-volume-decr': .7, 'chin/chin-height-incr': .8, 'mouth/mouth-lowerlip-volume-incr': .4, 'mouth/mouth-upperlip-volume-incr': .3, 'mouth/mouth-scale-horiz-incr': .5})
    maulregler(f); f.striche_gesicht(ringe=3, wimpern=0, form='duenn', brauen=.036, braue='#4a2c1c', falten=1, mund=.008).augen(weiss='#e9e6da', rp=.07, ri=.27, iris='#6b5a44').mund(zahn='#d8d0b4', gross=1.25); maulgebiss(f)
    mutterhaar(f); rutschregler(f); mutterkleid(f); turnschuhe(f, '#e4e3dc', '#b9bfc6'); f.glb = glb_hals; return ausweis(f, foto='#c98f70')

@fig
def cop1():       # Fahrer: kraeftig, Schnurrbart, kurzes dunkles Haar
    f = Figur(dict(name='Fahrer', makro=dict(gender=1, age=.62, muscle=.72, weight=.80, height=.56), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.4, 'head/head-square': .9, 'neck/neck-double-incr': .5, 'nose/nose-volume-incr': .8, 'nose/nose-width2-incr': .5, 'chin/chin-width-incr': .8, 'lr:cheek/cheek-volume-incr': .4}, farben=dict(haut='#d6a283', lippe='#a0604f', wange='#c4755e', ringstark=.55, ring='#7c5350')))
    f.striche_gesicht(falten=2, ringe=2, stirn=1, brauen=.095, braue='#2a1c15').augen(rp=.12, ri=.35, iris='#4d5b46').mund(zahn='#ece4cf')
    for sx in (1, -1):
        for k in range(30): x = .008 + .33*k/29; y = 6.80 - .07*(k/29)**2; f.st.strich([(sx*x, y + .04), (sx*(x + .018), y - .03), (sx*(x + .042), y - .115 - .05*(k/29))], .042, ['#2e2019', '#4a3427', '#1d1411'][k % 3], 7, 'ende', heben=.030 + .010*(k % 3))
    f.haar(dict(pony=44, seite=0, hinten=-26, farbe='#2a1c15', dicke=.07, wild=.5, reihen=2, stirn=48, breite=13)); return uniform(f)

@fig
def cop2():       # Beifahrer: jung, schlank, Schirmkappe, blond
    f = Figur(dict(name='Beifahrer', makro=dict(gender=.95, age=.42, muscle=.48, weight=.28, height=.62), form={**GROSS, 'head/head-oval': .8, 'nose/nose-point-up': .4, 'nose/nose-scale-horiz-decr': .5, 'chin/chin-width-decr': .5, 'lr:ears/ear-wing-incr': .6}, strecken=dict(Neck=1.06), farben=dict(haut='#eac8b0', lippe='#b96c62', wange='#dd937e', ringstark=.35, ring='#96707c')))
    f.striche_gesicht(ringe=1, brauen=.055, braue='#8a5f2e', form='angst').augen(rp=.12, ri=.39, iris='#4f86b0').mund(zahn='#f5f0e2')
    f.haar(dict(pony=26, seite=-8, hinten=-34, farbe='#b98645', wild=.7, dicke=.09, reihen=2)); uniform(f)
    hut(f, [(1.17, -.16), (1.19, .02), (1.19, .30), (1.10, .56), (.70, .78), (0, .84)], ['#16203c', '#1b2849', '#1b2849', '#1b2849', '#1b2849'], e=28); schirm(f, '#111930', l=.62); K = f.kf
    im = Image.new('RGBA', (110, 28), (0, 0, 0, 0)); d = ImageDraw.Draw(im); d.fontmode = '1'; s = schrift(25); d.text((55 - d.textlength('POLICE', font=s)/2, 0), 'POLICE', font=s, fill='#eef1f4'); return druck(f, im, lambda u, v: (lambda a, e: K.c + K.richt(a, e)*(K.r(a, np.radians(28))*np.cos(np.radians(28))*1.19/np.cos(e) + .09*K.skal))(np.radians((u - .5)*50), np.radians(43 - v*11)), f.nur('Head'), 'kappenschrift')

@fig
def cop3():       # Einsatzleiter: grauhaarig, Helm mit hochgeklapptem Visier
    f = Figur(dict(name='Einsatzleiter', makro=dict(gender=1, age=.76, muscle=.56, weight=.46, height=.60), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.4, 'head/head-rectangular': .8, 'nose/nose-hump-incr': .8, 'nose/nose-scale-vert-incr': .3, 'chin/chin-prominent-incr': .5, 'lr:cheek/cheek-bones-incr': .8, 'lr:cheek/cheek-volume-decr': .5}, farben=dict(haut='#dcb399', lippe='#9d665a', wange='#c67f6d', ringstark=.7, ring='#755662')))
    f.striche_gesicht(falten=3, ringe=2, stirn=0, form='boese', brauen=.075, braue='#a7a29a').augen(rp=.11, ri=.33, iris='#6f8a99').mund(zahn='#e6dcc4')
    rng = np.random.default_rng(6)
    for i in range(300):
        x = rng.uniform(-.56, .56); y = rng.uniform(6.12, 6.84); ax = abs(x)
        if (ax < .30 and 6.42 < y < 6.74) or (ax < .30 and y > 6.82) or (ax > .30 and (y < 6.12 + (ax - .30)*1.4 or (y > 6.60 and ax < .42))): continue
        f.st.strich([(x, y), (x*1.01, y - .030)], .011, ['#8d8880', '#aaa59b', '#77726b'][i % 3], 3, 'ende')
    f.haar(dict(stirn=30, pony=26, seite=-18, hinten=-36, farbe='#a9a59d', dicke=.05, wild=.5, reihen=2, breite=12)); uniform(f); return helm(f)

@fig
def cop4():       # jung, dunkle Haut, kurzes Kraushaar
    f = Figur(dict(name='Officer', makro=dict(gender=1, age=.43, muscle=.60, weight=.42, height=.55, african=1), form={**GROSS, 'head/head-round': .5, 'chin/chin-width-decr': .2, 'mouth/mouth-lowerlip-volume-incr': .4, 'lr:ears/ear-scale-incr': .3}, farben=dict(haut='#6b4634', lippe='#7a453e', wange='#7e4c3a', ringstark=.30, ring='#452720')))
    f.striche_gesicht(ringe=0, brauen=.065, braue='#120b0a', form='angst').augen(weiss='#f4efe6', rp=.13, ri=.40, iris='#3a2214').mund(zahn='#f6f1e6')
    f.haar(dict(pony=36, seite=2, hinten=-22, farbe='#17110f', wild=.2, dicke=.10, reihen=2, stirn=40, breite=10)); return uniform(f)

@fig
def kind():       # das Ich: im Film nur Haende, Aermel und einmal der Ruecken auf dem Foto. Masse von Armen und Haenden wie in den Griffen (griffe-mama.js) vorausgesetzt
    f = Figur(dict(name='Ich', makro=dict(gender=.95, age=.42, muscle=.4, weight=.35), form={**GROSS}, farben=dict(haut='#e6c2a8', lippe='#bd7468', wange='#dc9680')))
    f.striche_gesicht().augen(rp=.13, ri=.40, iris='#6b4a2a').mund(); f.haar(dict(pony=16, seite=-4, hinten=-24, farbe='#5b3823', wild=1.0, dicke=.10, breite=14, scheitel=-18))
    f.kleid('toigo_wool_pants', ['#4a4f5c']).kleid('shoes05', ['#8e2f2f', '#e6e2d8']).kleid('toigo_fisherman_sweater', ['#22345e'], lift=.10, falten=.05); return kapuze(f, '#22345e', '#1a294a', unten=True)

# ------------------------------------------------------------------ mm-doppel: zwei Oberkoerper in einem zerrissenen Kittel
# Aufbau: Leib A (Bildseite rechts, x < 0) und Leib B (x > 0) wachsen seitlich ineinander. Aeussere Arme (A rechts, B links) sind die Vorderbeine, innere Arme (A links, B rechts)
# greifen vorn aus der Brust. A rechtes Bein und B linkes Bein sind die Hinterbeine. Knochen von B heissen B_..., Mimik von B 'B_...'.
GR, AB = 1.42, 1.12          # Groesse gegenueber einem Menschen, halber Abstand der Leiber in dm
def leib(aussen, schuh, seed):
    innen = 'Left' if aussen == 'Right' else 'Right'; st = dict(Neck=1.5, UpLeg=1.18, Leg=1.22, Foot=1.1, ToeBase=1.25)
    for s_, a, u, h, fi in ((aussen, 1.75, 1.95, 1.25, 1.55), (innen, 1.15, 1.30, 1.12, 1.40)):
        st.update({s_ + 'Arm': a, s_ + 'ForeArm': u, s_ + 'Hand': h, **{f'{s_}Hand{n}{i}': fi for n in ('Index', 'Middle', 'Ring', 'Pinky') for i in (1, 2, 3)}, **{f'{s_}HandThumb{i}': 1.3 for i in (2, 3)}})
    f = muttergrund('Das Doppelwesen', id='mama.leib', haut=dict(haut='#c3bfb2', lippe='#7d5c5a', wange=None, ringstark=1.15, ring='#3f3546', mund='#0d0306'), strecken=st, kopfform=(.97, 1.13, 1.0),
        form={**GROSS, 'head/head-oval': .9, 'head/head-scale-vert-incr': .9, 'head/head-fat-decr': .7, 'lr:eyes/eye-trans-out': 1.7, 'lr:cheek/cheek-volume-decr': .9, 'chin/chin-height-incr': .8, 'mouth/mouth-lowerlip-volume-incr': .4, 'mouth/mouth-upperlip-volume-incr': .3, 'mouth/mouth-scale-horiz-incr': .6})
    f.kf = Kopfform(f.V, f.J, f.kopf*f.masst())
    maulregler(f, 1.35); f.striche_gesicht(ringe=3, wimpern=0, form='duenn' if seed == 2 else 'angst', brauen=.036, braue='#4a2c1c', falten=2, mund=.008).augen(weiss='#e9e6da', rp=.06, ri=.25, iris='#6b5a44').mund(zahn='#cfc6a8', gross=1.35); maulgebiss(f)
    f.haar(dict(pony=21, seite=-14, hinten=-40, langvorn=.7, lang=.9, farbe=HAAR, breite=15, wild=1.7, dicke=.12, scheitel=24, stirn=40, bausch=.2), seed); knoten(f, HAAR, seed); rutschregler(f)
    if schuh: turnschuhe(f, '#cfccc2', '#a4a8ad')
    return f
def fange(f, pre):
    """Figur zusammenbauen lassen, aber nicht schreiben: liefert (Netze, Knochen)"""
    r = {}; _fig.glb = lambda pfad, out, bones, ex: r.update(o=out, b=bones); f.fertig(''); _fig.glb = _glb; o, b = mit_hals(r['o'], r['b']); return o, [(pre + n.replace('mixamorig:', '') if pre else n, q, p) for n, q, p in b]
def abstandsfeld(P, V, N, rand):
    from scipy.spatial import cKDTree
    d, i = cKDTree(V).query(P, k=4, workers=-1); w = 1/np.maximum(d, 1e-4)**2; w /= w.sum(1, keepdims=True); s_ = ((P[:, None] - V[i])*N[i]).sum(2); s_ = (s_*w).sum(1); s_ = np.where(rand[i[:, 0]], np.abs(d[:, 0]), s_); return np.clip(s_, -d[:, 0], d[:, 0]), i[:, 0]
def vereint(LA, LB, maske, ab, k=.75, h=.115, glatt=5):
    """Kleidung als weiche Vereinigung beider Leiber. LA/LB = (Punkte, Normalen, Gewichte, Schnittrand). maske(P) schneidet zu"""
    from skimage.measure import marching_cubes
    Q = np.vstack([LA[0], LB[0]]); lo, hi = Q.min(0) - .6, Q.max(0) + .6; n = np.ceil((hi - lo)/h).astype(int); G = np.stack(np.meshgrid(*[lo[i] + h*np.arange(n[i]) for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
    a, _ = abstandsfeld(G, *LA[:2], LA[3]); b, _ = abstandsfeld(G, *LB[:2], LB[3]); u = np.clip(.5 + .5*(b - a)/k, 0, 1); D_ = b*(1-u) + a*u - k*u*(1-u); V, T, _, _ = marching_cubes((D_ - (ab(G) if callable(ab) else ab)).reshape(n), 0, spacing=(h, h, h)); V = V + lo
    E = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); deg = np.zeros(len(V)); np.add.at(deg, E.ravel(), 1); nb = lambda X: (lambda A: A/deg.reshape(-1, *[1]*(X.ndim-1)))((lambda A: (np.add.at(A, E[:, 0], X[E[:, 1]]), np.add.at(A, E[:, 1], X[E[:, 0]]), A)[2])(np.zeros_like(X)))
    for _ in range(glatt): V = .5*V + .5*nb(V)
    a, ia = abstandsfeld(V, *LA[:2], LA[3]); b, ib = abstandsfeld(V, *LB[:2], LB[3]); g = 1/(1 + np.exp(np.clip((a - b)/.28, -30, 30))); W = np.hstack([LA[2][ia]*g[:, None], LB[2][ib]*(1-g)[:, None]])
    for _ in range(8): W = .5*W + .5*nb(W)
    N = normalen(V, T); 
    if (N*(V - Q.mean(0))).sum() < 0: T = T[:, ::-1]; N = -N
    ok = maske(V); T = T[ok[T].all(1)]; r = komponenten(T, V) if len(T) else []; T = T[np.isin(r, [i for i in range(int(r.max()) + 1) if (r == i).sum() > 400])]; u_, inv = np.unique(T, return_inverse=True); return V[u_], inv.reshape(-1, 3), N[u_], W[u_]
def randnah(V, T, C, farbe, n=2):
    """Rissraender dunkel und ausgefranst"""
    E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); e, z = np.unique(E, axis=0, return_counts=True); m = np.zeros(len(V)); m[e[z == 1].ravel()] = 1
    for _ in range(n): q = m.copy(); np.maximum.at(q, e[:, 0], m[e[:, 1]]*.6); np.maximum.at(q, e[:, 1], m[e[:, 0]]*.6); m = q
    return C*(1 - m[:, None]) + hexc(farbe)*m[:, None]
def rausch(P, s_=1.): return (np.sin(P[:, 0]*2.3*s_ + 1.3*np.sin(P[:, 1]*1.7*s_)) + np.sin(P[:, 1]*2.9*s_ + 1.9*np.sin(P[:, 2]*2.1*s_ + P[:, 0]*1.1*s_)) + np.sin(P[:, 2]*3.1*s_ - P[:, 0]*1.7*s_))/3
def kralle(f, seite_, n, lang):
    """gebogene dunkle Kralle an der Fingerspitze -> (Netz, Wurzelpunkt, Richtung)"""
    a, b = f.g(f'{seite_}Hand{n}3', 0), f.g(f'{seite_}Hand{n}3', 1); d = (b - a)/np.linalg.norm(b - a); p0 = f.g(f'{seite_}Hand{n}2'); innen = d - (a - p0)/np.linalg.norm(a - p0); innen = innen - d*(innen @ d); innen /= max(np.linalg.norm(innen), 1e-6); o = b - d*.16; L = np.linspace(0, 1, 11); P = [o + d*lang*u + innen*lang*.34*u*u for u in L]; V, T = rohr(P, .088*(1 - L)**.75 + .002, 7); C = hexc('#0c0a0d')*(1 + 2.2*(1 - np.repeat(L, 7))[:, None]*[1, .95, .9]); return V, T, C, o

def doppel(pfad):
    A, B = leib('Right', False, 2), leib('Left', True, 7); G = koerper(); names = A.names; rng = np.random.default_rng(3)
    dA, dB = np.array([-AB, 0, 0]), np.array([AB, 0, .22]); vers = {'': dA, 'B_': dB}; teile_ = []; knochen = []
    # Kleidung: beide Leiber ohne die inneren Glieder
    def leibdaten(f, innen, dv, arm=True):
        weg = (region(f, 'LeftArm', 'LeftForeArm', 'RightArm', 'RightForeArm', *[x[10:] for x in names if 'Hand' in x], ab=.5) if not arm else np.zeros(len(f.V), bool)) | region(f, innen + 'UpLeg', innen + 'Leg', innen + 'Foot', innen + 'ToeBase', ab=.5) | (region(f, innen + 'Arm', innen + 'ForeArm', *[x[10:] for x in names if (innen + 'Hand') in x], ab=.5)) | region(f, 'Head', ab=.6); T = G[~weg[G].any(1)]; u, inv = np.unique(T, return_inverse=True); r = np.zeros(len(f.V), bool); r[G[weg[G].any(1) & ~weg[G].all(1)].ravel()] = True
        return f.V[u] + dv, normalen(f.V, G)[u], f.W0[u], r[u]
    LA, LB = leibdaten(A, 'Left', dA), leibdaten(B, 'Right', dB); hy, ny, bo = A.g('Hips')[1], A.g('Neck')[1], A.V[G].reshape(-1, 3)[:, 1].min(); nW = len(names)
    ell = {s_: (f.g(s_ + 'Arm') + d, f.g(s_ + 'ForeArm') + d) for s_, f, d in (('Right', A, dA), ('Left', B, dB))}
    def oben(P):
        m = P[:, 1] > hy - .75 + .75*rausch(P*[1.6, 0, 1.6]); hx = np.minimum(np.abs(P[:, 0] - dA[0]), np.abs(P[:, 0] - dB[0])); m &= ~((P[:, 1] > ny - .15 - 1.05*np.clip(1 - hx/.62, 0, 1)*(P[:, 2] > 0) + .10*rausch(P, 2)) & (hx < .95)); m &= P[:, 1] < ny + .5
        for s_, (a, e) in ell.items(): d = e - a; t = ((P - a) @ d)/(d @ d); aus = (P[:, 0]*np.sign(a[0]) > abs(a[0])); m &= ~(aus & (t > .50 + .12*rausch(P, 2.2)))
        riss = rausch(P, .9) + .5*rausch(P + 5, 2.4); return m & ~((riss > .88) & (P[:, 1] < ny - 1.0))
    def unten(P): return (P[:, 1] < hy + .55) & (P[:, 1] > bo + 2.1 + .8*rausch(P, 1.3) + (P[:, 0] > 0)*(-.9)) & ~((rausch(P + 3, .8) + .5*rausch(P, 2.2) > .95) & (P[:, 1] < hy - 1.2))
    V, T, N, W = vereint(LA, LB, oben, lambda P: .17 + .10*np.clip(rausch(P, 1.4), 0, 1)); C = np.tile(hexc(BLAU), (len(V), 1))*(1 - .10*np.clip(rausch(P=V, s_=.7), 0, 1))[:, None]; C = randnah(V, T, C, '#142a4c'); teile_.append(('kleidung0', V, T, N, W, C, {'art': 'stoff', 'kante': 1, 'mu': ['schmutz', '#241c1a', 1.1]}))
    LA, LB = leibdaten(A, 'Left', dA, False), leibdaten(B, 'Right', dB, False); V, T, N, W = vereint(LA, LB, unten, .13); C = randnah(V, T, np.tile(hexc('#2b5a9a'), (len(V), 1)), '#142a4c'); teile_.append(('kleidung1', V, T, N, W, C, {'art': 'stoff', 'kante': 1, 'mu': ['schmutz', '#241c1a', 1.3]}))
    # Aermelreste der inneren Arme
    for f, s_ in ((A, 'Left'), (B, 'Right')): f.huelle(lambda V: armmaske(f, V, .62), .16, BLAU, glatt=5, falten=.04, weg=False); borte(f, f.teile['kleidung'][-1], hexc('#142a4c'), .03)
    # Krallen: aeussere Haende lang, innere kuerzer
    KR = []
    for f, au, inn, pre in ((A, 'Right', 'Left', ''), (B, 'Left', 'Right', 'B_')):
        for s_, l in ((au, 1.0), (inn, .72)):
            for n in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
                v, t, c, o = kralle(f, s_, n, l*(.8 if n in ('Thumb', 'Pinky') else 1.)); KR.append((pre, s_, n, v, t, c, o))
    # Schwarzes an den Beinen: waechst mit 'schwarz' von oben nach unten
    schw = []
    for f, s_, pre in ((A, 'Right', ''), (B, 'Left', 'B_')):
        k, h, fu = f.g(s_ + 'UpLeg'), f.g(s_ + 'Leg'), f.g(s_ + 'Foot'); Pb = f.V[region(f, s_ + 'UpLeg', s_ + 'Leg', s_ + 'Foot', ab=.6)]; Wb = f.W0[region(f, s_ + 'UpLeg', s_ + 'Leg', s_ + 'Foot', ab=.6)]; from scipy.spatial import cKDTree; tr = cKDTree(Pb); Nb = f.Nk[region(f, s_ + 'UpLeg', s_ + 'Leg', s_ + 'Foot', ab=.6)]
        for q in range(9):
            a = rng.uniform(0, 2*np.pi); y0 = h[1] + rng.uniform(-.6, 1.6); y1 = fu[1] + rng.uniform(-.1, 1.4); n = 26; L = np.linspace(0, 1, n); X = []
            for u in L:
                y = y0 + (y1 - y0)*u; c_ = h + (k - h)*(y - h[1])/(k[1] - h[1]) if y > h[1] else h + (fu - h)*(y - h[1])/(fu[1] - h[1]); w_ = a + .35*np.sin(u*5 + q); d = np.array([np.sin(w_), 0, np.cos(w_)]); ii = tr.query(c_ + d*.55, k=5)[1]; X.append(Pb[ii].mean(0) + Nb[ii].mean(0)*(.20 if y > bo + 2.4 else .05))
            X = np.array(X); X[1:-1] = .5*X[1:-1] + .25*(X[2:] + X[:-2]); r = rng.uniform(.035, .075)*(.7 + .5*np.sin(L*9 + q)**2)*np.minimum(1, L*6 + .3); r[-4:] *= [1.2, 1.7, 1.9, 1.0]; v, t = rohr(X, r, 6); _, ii = tr.query(v); ii = tr.query(np.repeat(X, 6, 0))[1]; schw.append((pre, v, t, Wb[ii], np.tile(X[0] - (X[0] - h)*[.5, 0, .5], (len(v), 1))))
    # alles zusammenfuehren (dm -> m, Groesse GR)
    boden = [None]; ges = []; bones = []; versatz = {}
    for f, pre in ((A, ''), (B, 'B_')):
        innen = 'Left' if pre == '' else 'Right'; weg = region(f, innen + 'UpLeg', innen + 'Leg', innen + 'Foot', innen + 'ToeBase', ab=.5); f.falsch = weg[G].any(1); f.teile = {k: [t for t in L if not (k in ('kleidung', 'naegel') and pre + k == 'x')] for k, L in f.teile.items()}
        if pre: f.teile['kleidung'] = [t for t in f.teile['kleidung'] if t.V[:, 1].max() > hy or t.V[:, 0].mean()*(1 if innen == 'Right' else -1) > -9]
        o, b = fange(f, pre); vm = (f.g('Hips') + vers[pre])*.1 - b[0][2]; nb0 = len(bones)
        bones += [(n, (q + nb0) if q >= 0 else (0 if pre else -1), p + vm) for n, q, p in b]; ges.append((pre, o, vm, nb0, len(b)))
    nB = len(bones); ix = {n.replace('mixamorig:', ''): i for i, (n, _, _) in enumerate(bones)}; spalte = lambda pre: [ix[pre + n.replace('mixamorig:', '')] for n in names]; out = []
    for pre, o, vm, nb0, m in ges:
        for nm, t, mx in o:
            if pre and nm.startswith('kleidung'):   # Schuh des fehlenden inneren Beins weglassen
                h = t.V[t.T].mean(1); t.T = t.T[(h[:, 0] + 0 > -.02) | (h[:, 1] > .40)]
            W = np.zeros((len(t.V), nB)); W[:, nb0:nb0 + m] = t.W; t.W = W; t.V = t.V + vm; t.M = {pre + k: v for k, v in t.M.items()}; out.append((pre + nm if not (pre and nm.startswith('mund')) else nm + 'b', t, mx))
    sp = spalte('') + spalte('B_')
    for nm, V, T, N, W, C, mx in teile_: w = np.zeros((len(V), nB)); w[:, sp] = W; out.append((nm + 'v', Teil(V*.1, T, C, w, N=N), mx))
    K0 = Teil(np.zeros((0, 3)), np.zeros((0, 3), int), np.zeros((0, 3)), np.zeros((0, nB)), N=np.zeros((0, 3))); L = []
    for pre, s_, n, v, t, c, o in KR:   # jede Kralle haengt an einem eigenen Knochen: Kralle_<Seite><Finger> bzw. B_Kralle_...
        i = len(bones); bones.append((f'{pre}Kralle_{s_}{n}', ix[f'{pre}{s_}Hand{n}3'], (o + vers[pre])*.1)); L.append((v + vers[pre], t, c, i))
    # Stofffetzen am Saum mit eigenen Knochen Fetzen1..10
    FZ = []; Vk = teile_[0][1]; saum = Vk[(Vk[:, 1] < hy + .1)]
    for j in range(10):
        a = 2*np.pi*(j + .3)/10; d = np.array([np.sin(a), 0, np.cos(a)]); p = saum[np.argmax(saum @ d - .4*abs(saum @ np.cross(d, [0, 1, 0])))] - d*.03; i = len(bones); bones.append((f'Fetzen{j+1}', ix['Hips'] if p[0] < 0 else ix['B_Hips'], p*.1)); l = rng.uniform(1.3, 2.6); b_ = rng.uniform(.22, .42); q = np.cross(d, [0, 1., 0]); n = 12; v = []; t = []
        for u in np.linspace(0, 1, n): w_ = b_*(1 - .75*u**1.6)*(1 + .25*np.sin(u*14 + j)); m_ = p + np.array([0, .25 - l*u, 0]) + d*.10*np.sin(u*3 + j) + q*.12*np.sin(u*4 + j*2)*u; v += [m_ - q*w_, m_ + d*.03, m_ + q*w_]
        for r_ in range(n-1): t += [x for k in (0, 1) for x in ((3*r_+k, 3*r_+k+1, 3*r_+k+3), (3*r_+k+1, 3*r_+k+4, 3*r_+k+3))]
        FZ.append((np.array(v), np.array(t), i))
    nB2 = len(bones)
    for _, t, _ in out: t.W = np.hstack([t.W, np.zeros((len(t.V), nB2 - nB))])
    ein = lambda n, i: np.tile(np.eye(nB2)[i], (n, 1))
    out.append(('krallen', zusammen([Teil(v*.1, t, c, ein(len(v), i)) for v, t, c, i in L]), {'art': 'stoff', 'kante': .8})); out.append(('fetzen', zusammen([Teil(v*.1, t, hexc('#28548f'), ein(len(v), i)) for v, t, i in FZ]), {'art': 'stoff', 'kante': 1, 'mu': ['schmutz', '#241c1a', 1.3]}))
    S_ = []
    for pre, v, t, w, x0 in schw: W = np.zeros((len(v), nB2)); W[:, spalte(pre)] = w; dv = vers[pre]; S_.append(Teil((x0 + dv)*.1, t, hexc('#07060a'), W, {'schwarz': (v - x0)*.1}, normalen(v, t)))
    out.append(('schwarz', zusammen(S_), {'art': 'stoff', 'kante': .5}))
    b0 = min(t.V[:, 1].min() for nm, t, _ in out if nm in ('koerper', 'B_koerper')); mv = lambda P: (P - [0, b0, 0])*GR
    for _, t, _ in out: t.V = mv(t.V); t.M = {k: v*GR for k, v in t.M.items()}
    bones = [(n, q, mv(p)) for n, q, p in bones]; ey = float(bones[ix['Auge_L']][2][1]); _glb(pfad, out, bones, {'name': 'Das Doppelwesen', 'augenhoehe': ey, 'hoehe': float(max(t.V[:, 1].max() for _, t, _ in out)), 'hals': 1, 'doppel': 1})

def baum(n):
    p = AUS + 'mm-' + n + '.glb'
    if n == 'doppel': doppel(p); return n, os.path.getsize(p)//1024
    f = FM[n]()
    if isinstance(f, Figur): _fig.glb = getattr(f, 'glb', _glb); f.fertig(p)
    return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    L = sys.argv[1:] or list(FM) + ['doppel']
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in L]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1500:])
