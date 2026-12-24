"""Figuren fuer "Das Logbuch": jette, enno, tom. Aufruf: python3 leuchtturm.py [name ...]"""
from alle import *
from figur import Teil, normalen, dreiecke, base, gruppe, Kopfform
F.clear()

def schnitt(t, feld, a=0., b=None, heben=.02, farbe=None, name='besatz', f=None, M=False):
    """Schneidet aus einem Netz sauber den Bereich a <= feld <= b heraus (gerade Kanten) und legt ihn etwas darueber."""
    V, T, W, N = t.V, np.asarray(t.T), t.W, normalen(t.V, np.asarray(t.T)); C = t.C if np.ndim(t.C) == 2 else np.tile(t.C, (len(V), 1)); mk = list(t.M) if M and t.M else []; X = np.hstack([V, W, N, C] + [t.M[k] for k in mk]); nw = W.shape[1]; q = feld(V); fe = list(q) if isinstance(q, (list, tuple)) else [q - a] + ([b - q] if b is not None else []); P = []; TT = []
    ok = np.ones(len(T), bool)
    for q in fe: ok &= q[T].max(1) > 0
    for tr in T[ok]:
        poly = [(X[i], [q[i] for q in fe]) for i in tr]
        for k in range(len(fe)):
            neu = []
            for i in range(len(poly)):
                p, q = poly[i], poly[(i+1) % len(poly)]; u, v = p[1][k], q[1][k]
                if u >= 0: neu.append(p)
                if (u >= 0) != (v >= 0): s = u/(u-v); neu.append((p[0] + (q[0]-p[0])*s, [x + (y-x)*s for x, y in zip(p[1], q[1])]))
            poly = neu
            if not poly: break
        if len(poly) > 2:
            o = len(P); P += [p for p in poly]; TT += [(o, o+i, o+i+1) for i in range(1, len(poly)-1)]
    Y = np.array([p[0] for p in P]); fw = np.array([min(p[1]) for p in P]); v, w, n, c = Y[:, :3], Y[:, 3:3+nw], Y[:, 3+nw:6+nw], Y[:, 6+nw:9+nw]; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
    h = heben(fw, v) if callable(heben) else np.full(len(v), heben); mm = {k: Y[:, 9+nw+3*i:12+nw+3*i] for i, k in enumerate(mk)}
    r = Teil(v + n*h[:, None], np.array(TT), hexc(farbe) if farbe else c, w, mm, n); f.dazu(name, r); return r

def oberflaeche(f, x, y, z0=0., d=.16):   # vorderster Punkt der Kleidung
    P = np.vstack([t.V for t in f.teile['kleidung']]); q = P[(np.hypot(P[:, 0]-x, P[:, 1]-y) < d) & (P[:, 2] > z0)]; return q[:, 2].max() if len(q) else np.nan

def geflecht(f, P, r, farbe, band, kn=('Head', 'Spine2')):
    """geflochtener Zopf entlang einer Kurve: drei Straehnen, die sich abwechseln"""
    from figur import kurve
    K = kurve(P, 90); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(K, axis=0), axis=1))]; L = s[-1]; tg = np.gradient(K, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); aus = np.array([.35, .1, 1.]); a = np.cross(tg, aus); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(a, tg); Wk = f.nur(kn[0])[None], f.nur(kn[1])[None]; rng = np.random.default_rng(3)
    for k in range(3):
        ph = s/(r*3.4)*2*np.pi/1.5 + k*2*np.pi/3; dick = r*(1 - .45*(s/L)**2)*np.clip((L-s)/(.35*r) + .55, 0, 1); M = K + a*(np.sin(ph)*dick*.62)[:, None] + b*(np.sin(2*ph)*dick*.34)[:, None]; V = []; T = []; C = []; n = 12
        for i in range(len(M)):
            for j in range(n): w = 2*np.pi*j/n; V.append(M[i] + (a[i]*np.cos(w)*.62 + b[i]*np.sin(w)*.52)*dick[i]); C.append(hexc(farbe)*(1 + .16*np.sin(w*3 + k)))
        for i in range(len(M)-1):
            for j in range(n): p, q = i*n+j, i*n+(j+1) % n; T += [(p, p+n, q), (q, p+n, q+n)]
        u = np.repeat(np.clip(s/L*2.6 - .15, 0, 1), n)[:, None]; u = u*u*(3-2*u); f.dazu('zopf', Teil(np.array(V), np.array(T), np.array(C), Wk[0]*(1-u) + Wk[1]*u, kante=.7))
    e, d = K[-1], tg[-1]; W1 = np.repeat(f.nur(kn[1])[None], 1, 0)
    for i in range(9):   # Quaste
        w = 2*np.pi*i/9; o = e + (a[-1]*np.cos(w) + b[-1]*np.sin(w))*r*.28; sp = e + d*r*rng.uniform(2.0, 2.9) + (a[-1]*np.cos(w) + b[-1]*np.sin(w))*r*.55; q = np.cross(d, o-e); q /= np.linalg.norm(q)+1e-9; V = np.array([o - q*r*.28, o + q*r*.28, (o+sp)/2 + q*r*.24, (o+sp)/2 - q*r*.24, sp]); f.dazu('zopf', Teil(V, np.array([(0, 1, 2), (0, 2, 3), (3, 2, 4)]), hexc(farbe)*.9, np.repeat(W1, 5, 0), kante=.5))
    R = np.array([a[-1], d, b[-1]]).T; v, t, c = dreh([(r*.42, -.22*r), (r*.56, -.1*r), (r*.56, .2*r), (r*.42, .32*r)], 14, p=e, farbe=band, rot=R); f.dazu('zopf', Teil(v, t, c, np.repeat(W1, len(v), 0), kante=.8))

def jacke(f, farbe, ab, bis, weite, dunkel, taschen=True):
    mantel(f, farbe, ab, bis, weite); oben, unten = f.teile['kleidung'][-3:-1] if len(f.teile['kleidung']) > 2 else f.teile['kleidung'][-2:]
    return f

def weiter(f, farbe, d=.14):
    for t in f.teile['kleidung']:
        if len(t.V) > 300 and np.allclose(np.asarray(t.C).reshape(-1, 3)[0], hexc(farbe), atol=1e-3) and t.V[:, 1].max() < f.g('Neck')[1] - 1: n = t.V*[1, 0, 1]; n -= n.mean(0); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), .1); u = np.clip((t.V[:, 1:2].max() - .25 - t.V[:, 1:2])/1.1, 0, 1); t.V += n*(d + .16*np.clip(-n[:, 2:3], 0, 1))*(.15 + .85*u)

@figur
def jette():
    f = Figur(dict(name='Jette', makro=dict(gender=0, age=.54, muscle=.5, weight=.58, height=.56), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.45, 'head/head-square': .45, 'chin/chin-width-decr': .2, 'nose/nose-hump-incr': .35, 'nose/nose-scale-vert-incr': .2, 'mouth/mouth-scale-horiz-incr': .5, 'lr:cheek/cheek-bones-incr': .9, 'mouth/mouth-lowerlip-volume-incr': .4}, farben=dict(haut='#dcb397', lippe='#b4685c', wange='#cc7f68', ringstark=.55, ring='#8d5b5c')))
    sommersprossen(f); sommersprossen(f); f.striche_gesicht(ringe=2, wimpern=2, brauen=.066, braue='#7a3418').augen(rp=.12, ri=.36, iris='#54707a').mund(zahn='#f1e9d6')
    f.haar(dict(pony=26, seite=-10, hinten=-38, farbe='#9c4420', wild=1.25, dicke=.15, breite=11, scheitel=16, stirn=36, bausch=.2, reihen=3))
    strumpf(f, '#8b8f94'); f.kleid('toigo_wool_pants', ['#2b3346'], falten=.02, ueber=3.9); f.kleid('scailman_semitransparent_water_boots', ['#17181c'], lift=.10, weg=False, name2='stiefel'); f.teile['stiefel'][-1].V[:, [0]] += 0
    kragenring(f, '#22345c', .34, 0, .52, .66); mantel(f, '#dfa51d', .17, 6.7, .13); weiter(f, '#dfa51d'); kapuze(f, '#dfa51d', '#8f6a14', unten=True); besatz(f, '#dfa51d', '#b27f12')
    y = f.g('Neck')[1]; K = f.kf; S = K.skal; z = lambda x, yy: np.nan_to_num(oberflaeche(f, x, yy), nan=.8)
    geflecht(f, [K.p(np.pi*.86, np.radians(-22), .06), [.62*S, y + .52, -.62], [1.06*S, y + .30, -.10], [1.02, y - .12, .62], [.80, y - .72, z(.8, y - .72) + .16], [.70, y - 1.45, z(.7, y - 1.45) + .15], [.66, y - 2.15, z(.66, y - 2.15) + .14]], .20, '#9c4420', '#22345c'); return f

def besatz(f, farbe, dunkel):   # Blende, Taschenklappen, Buendchen, Saum
    J = [t for t in f.teile['kleidung'] if np.ptp(t.V[:, 1]) > 1.5 and len(t.V) > 800 and np.allclose(np.asarray(t.C).reshape(-1, 3)[0], hexc(farbe), atol=1e-3)]; h = f.g('Hips')[1]; rund = lambda V, cx, cy, bx, by: np.minimum(bx - abs(abs(V[:, 0]) - cx), by - abs(V[:, 1] - cy)) - (V[:, 2] < .1)*9
    r4 = lambda x0, x1, y0, y1: lambda V: [V[:, 0] - x0, x1 - V[:, 0], V[:, 1] - y0, y1 - V[:, 1], V[:, 2] - .2]
    for t in J:
        for fe, hb, c in ((r4(-.13, .09, -99, 99), .05, farbe), *[(r4(m - .32, m + .32, h - .62, h - .36), .06, farbe) for m in (.72, -.72)], *[(r4(m - .32, m + .32, h - .65, h - .62), .035, dunkel) for m in (.72, -.72)]):
            try: schnitt(t, fe, heben=hb, farbe=c, name='besatz', f=f)
            except (ValueError, IndexError): pass
        for sd in ('Left', 'Right'):
            a, b = f.g(sd + 'ForeArm'), f.g(sd + 'Hand'); d = b - a; L = np.linalg.norm(d); d = d/L; g = lambda x, y: lambda V: [(V - a) @ d - x, y - (V - a) @ d, .85 - np.linalg.norm((V - a) - ((V - a) @ d)[:, None]*d, axis=1)]
            try: schnitt(t, g(L*.80, L*1.2), heben=.045, farbe=farbe, f=f); schnitt(t, g(L*.785, L*.80), heben=.03, farbe=dunkel, f=f)
            except (ValueError, IndexError): pass

@figur
def enno():
    f = Figur(dict(name='Enno', makro=dict(gender=1, age=.60, muscle=.48, weight=.22, height=.62), form={**GROSS, 'lr:eyes/eye-scale-incr': 1.35, 'head/head-rectangular': .5, 'head/head-fat-decr': .8, 'nose/nose-scale-vert-incr': .5, 'nose/nose-hump-incr': .4, 'lr:cheek/cheek-volume-decr': 1.0, 'lr:cheek/cheek-bones-incr': .9, 'lr:eyes/eye-bag-incr': 1.0}, strecken=dict(Neck=1.12), farben=dict(haut='#d3b39c', lippe='#97605a', wange='#b98672', ringstark=1.15, ring='#5a4150')))
    f.striche_gesicht(falten=1, ringe=3, stirn=1, brauen=.085, braue='#1d1512').augen(rp=.12, ri=.33, iris='#4b5a3e', adern=True).mund(zahn='#dfd3b4')
    f.haar(dict(stirn=46, pony=31, seite=-14, hinten=-36, dicke=.10, farbe='#241a17', reihen=3, breite=12, wild=1.7, scheitel=-20)); dichterbart(f, '#2a1d18')
    f.kleid('toigo_wool_pants', ['#3d3a38'], falten=.03).kleid('toigo_ankle_boots_male', ['#241a14'])
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.55) & (V[:, 1] > f.g('Hips')[1] + .25), .10, '#a7a9a6', falten=.05, glatt=4, mu=['streifen', '#5f6a78', 3.4]); kragenring(f, '#b9bab5', .30, 20, .64, .84)
    h = f.teile['kleidung'][-2] if len(f.teile['kleidung'][-1].V) < 500 else f.teile['kleidung'][-1]; yh = f.g('Hips')[1]
    for sx in (1, -1):
        for zz, mitte in ((1, lambda y: .42 + .05*np.sin((y - yh)*.6)), (-1, lambda y: .06 + (y - yh - .4)*.155)):
            schnitt(h, lambda V: [V[:, 0]*sx - mitte(V[:, 1]) + .085, .085 - V[:, 0]*sx + mitte(V[:, 1]), V[:, 2]*zz + .06, V[:, 1] - yh - .3], heben=.05, farbe='#5a2f22', f=f)
    for sx in (1, -1):
        for y in (yh + .55,): f.an('Spine', quader(.22, .16, .05, (sx*.44, y, np.nan_to_num(oberflaeche(f, sx*.44, y), nan=.9) + .05), '#b9a26a'), name='schnalle', kante=.8)
    return f

def dichterbart(f, farbe):
    """Vollbart als eigene Schicht auf der Haut (bewegt sich mit dem Kiefer), dazu Haarstriche"""
    from figur import koerper
    V0 = base()[0]; T = koerper(); m = (V0[:, 1] > 5.9) & (V0[:, 1] < 7.6) & (V0[:, 2] > -.35); T = T[m[T].all(1)]; weg = set(getattr(f, 'hinten', [])) if len(getattr(f, 'hinten', [])) else set(); T = T[~np.isin(T, list(weg)).any(1)] if weg else T
    def feld(i):
        x, y, z = abs(V0[i, 0]), V0[i, 1], V0[i, 2]; linie = np.interp(x, [0, .10, .24, .36, .46, .56, .66, .9], [6.84, 6.855, 6.80, 6.74, 6.80, 6.98, 7.30, 7.34]); lippe = np.sqrt((x/.33)**2 + ((y - 6.60)/np.where(y > 6.6, .155, .135))**2) - 1; return np.minimum(np.minimum(linie - y, lippe*.2), np.minimum(np.minimum(y - 6.10, z - .12), (.655 - x)*.8))
    u, inv = np.unique(T, return_inverse=True); t = Teil(f.V[u], inv.reshape(-1, 3), hexc(farbe), f.W[u], {k: v[u] for k, v in f.M.items()}); w = feld(u); rng = np.random.default_rng(2)
    r = schnitt(t, lambda V: w, 0., None, lambda q, v: .012 + .17*np.clip(q/.16, 0, 1)**.7*(1 + .22*np.sin(v[:, 0]*31 + np.sin(v[:, 1]*13)*2)), farbe, 'bart', f, M=True)
    for i in range(330):
        x = rng.uniform(-.47, .47); y = rng.uniform(6.24 + .0, 6.95); q = np.array([[abs(x)]]); ax = abs(x); linie = np.interp(ax, [0, .10, .24, .36, .46, .56, .66], [6.84, 6.855, 6.80, 6.74, 6.80, 6.98, 7.30]); lip = np.sqrt((x/.33)**2 + ((y - 6.60)/.15)**2)
        if y > linie + .03 or lip < 1.05: continue
        f.st.strich([(x, y), (x*1.02, y - .06), (x*1.03, y - .12)], .017, ['#17100e', '#3b2a22', '#4a352a'][i % 3], 5, 'ende', heben=.03 + .16*min(1, max(0, (linie - y)/.16)))

@figur
def tom():
    f = Figur(dict(name='Tom', makro=dict(gender=.95, age=.47, muscle=.42, weight=.30, height=.60), form={**GROSS, 'head/head-oval': .8, 'nose/nose-point-up': .35, 'nose/nose-scale-horiz-decr': .5, 'chin/chin-width-decr': .5, 'mouth/mouth-scale-horiz-incr': 1.0, 'lr:cheek/cheek-bones-incr': .4, 'lr:ears/ear-wing-incr': .5}, strecken=dict(Neck=1.18), farben=dict(haut='#eccbb4', lippe='#cf8f80', wange='#e39a86', ringstark=.25, ring='#a87c80')))
    f.striche_gesicht(ringe=1, brauen=.055, braue='#a87a35').augen(rp=.12, ri=.37, iris='#4f7fa8').mund(zahn='#f6f1e6', gross=1.1)
    f.haar(dict(pony=30, seite=0, hinten=-24, farbe='#d9ad55', wild=3.0, dicke=.24, breite=15, bausch=1.2, reihen=3)); locken(f, '#d9ad55'); brille(f, '#2a2d33'); bv = f.teile['brille'][-1].V; kx = .66; bv[:, 0] = np.sign(bv[:, 0])*np.where(abs(bv[:, 0]) > kx, kx + (abs(bv[:, 0]) - kx)*.3, abs(bv[:, 0]))
    f.kleid('toigo_wool_pants', ['#4a5563'], falten=.02).kleid('shoes05', ['#d8d8d4', '#3a4048']).kleid('toigo_fisherman_sweater', ['#e8e2d4'], lift=.06, name2='pulli', weg=False)
    kragenring(f, '#e8e2d4', .32, 0, .56, .78); mantel(f, '#e2571c', .17, 7.6, .06); weiter(f, '#e2571c'); J = [t for t in f.teile['kleidung'] if len(t.V) > 800 and np.allclose(np.asarray(t.C).reshape(-1, 3)[0], hexc('#e2571c'), atol=1e-3)]; h = f.g('Hips')[1]; o = f.g('Neck')[1]
    besatz(f, '#e2571c', '#9a3208')
    for t in J:
        torso = lambda x, y: lambda V: [V[:, 1] - x, y - V[:, 1], 1.5 - abs(V[:, 0])]
        for a in (o - 1.75, h + .62):
            for x, y, hb, c in ((a - .05, a + .36, .035, '#e8e94a'), (a + .04, a + .27, .05, '#dfe5e8')):
                try: schnitt(t, torso(x, y), heben=hb + .04, farbe=c, name='streifen', f=f)
                except (ValueError, IndexError): pass
        for sd in ('Left', 'Right'):
            a, b = f.g(sd + 'Arm'), f.g(sd + 'ForeArm'); d = b - a; L = np.linalg.norm(d); d = d/L; g = lambda x, y: lambda V: [(V - a) @ d - x, y - (V - a) @ d, .8 - np.linalg.norm((V - a) - ((V - a) @ d)[:, None]*d, axis=1)]
            for x, y, hb, c in ((L*.62, L*.90, .035, '#e8e94a'), (L*.68, L*.84, .05, '#dfe5e8')):
                try: schnitt(t, g(x, y), heben=hb, farbe=c, name='streifen', f=f)
                except (ValueError, IndexError): pass
    return f

def locken(f, farbe):   # viele kleine Ringellocken auf der Haube
    K = f.kf; S = K.skal; rng = np.random.default_rng(8); n = 300; g = np.pi*(3 - 5**.5)
    for i in range(n):
        y = 1 - 1.25*i/n; e = np.arcsin(np.clip(y, -1, 1)); a = (i*g) % (2*np.pi); d = abs((np.degrees(a) + 180) % 360 - 180); lim = np.interp(d, [0, 40, 62, 85, 110, 180], [40, 38, 18, 8, -14, -30])
        if np.degrees(e) < lim: continue
        p = K.p(a, e, .30 + .08*rng.random()); r = rng.uniform(.10, .16)*S; R = roty(np.degrees(a) + rng.uniform(-50, 50)) @ rotx(-np.degrees(e) + rng.uniform(-40, 40)); V = []; T = []; m, k = 22, 6
        for u in range(m):
            w = u/(m-1)*2*np.pi*1.15; rr = r*(1 - .38*u/(m-1)); c = np.array([np.cos(w)*rr, np.sin(w)*rr, .10*S*u/(m-1)]); t = np.array([-np.sin(w), np.cos(w), 0]); q = np.array([np.cos(w), np.sin(w), 0]); di = .064*S*np.sin(np.pi*min(1, (u + 1.2)/(m*.32)))**.5 if u < m*.16 else .064*S*max(.15, 1 - (u/(m-1))**3)
            for j in range(k): z = 2*np.pi*j/k; V.append(p + R @ (c + (q*np.cos(z) + np.array([0, 0, 1])*np.sin(z))*di))
        for u in range(m-1):
            for j in range(k): A, B = u*k+j, u*k+(j+1) % k; T += [(A, A+k, B), (B, A+k, B+k)]
        f.an('Head', (np.array(V), np.array(T), np.tile(hexc(farbe)*rng.uniform(.84, 1.12), (len(V), 1))), name='locken', kante=.6)

def bau(n): f = F[n](); f.fertig(AUS + 'turm-' + n + '.glb'); return n, os.path.getsize(AUS + 'turm-' + n + '.glb')//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(3) as ex:
        for q in [ex.submit(bau, n) for n in sys.argv[1:] or list(F)]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', ''.join(traceback.format_exception(e))[-1300:])
