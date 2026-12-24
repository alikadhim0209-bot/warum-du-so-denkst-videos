"""Figuren fuer den Film "Spiel mit". Aufruf: MH_DATA=<ordner> python3 spielmit.py [name ...]  ->  web/modelle/sm-<name>.glb
Baut nur auf figur.py/alle.py/mama.py auf (dort nichts geaendert). Grunddaten CC0 (MakeHuman).
sm-frau hat zusaetzlich den Regler 'aermel' (0..1: Mantelaermel rutscht Richtung Ellbogen, darunter alte Druckspuren am Handgelenk)."""
import sys, os
from alle import *
from mama import armmaske, borte, feinhaar
import figur as _fig
_platte = _fig.nagelplatte
def _platte_glatt(P, N, W, q, farbe, rand):   # Nagel bleibt eine starre, glatte Platte knapp ueber der Haut
    t = _platte(P, N, W, q, farbe, rand); n = np.asarray(N).mean(0); t.V = t.V + n/np.linalg.norm(n)*.007; t.W = np.tile(np.asarray(t.W).mean(0), (len(t.V), 1)); return t
_fig.nagelplatte = _platte_glatt
SM = {}
def sm(fn): SM[fn.__name__] = fn; return fn

def unterarm(f, V, s):
    e, h = f.g(s + 'ForeArm'), f.g(s + 'Hand'); u = h - e; return ((V - e) @ u)/(u @ u), e, u
def aermelregler(f, t, bis=.42):
    """Punkte des Aermels am Unterarm schieben sich zum Ellbogen zusammen und bauschen etwas"""
    M = np.zeros_like(t.V)
    for s in ('Left', 'Right'):
        q, e, u = unterarm(f, t.V, s); an = (q > .08) & (np.sign(t.V[:, 0]) == np.sign(e[0])) & (np.linalg.norm(t.V - e - np.outer(np.clip(q, 0, 1.2), u), axis=1) < 1.1)
        z = .08 + (q - .08)*bis; r = t.V - e - np.outer(q, u); w = np.clip((q - .08)/.3, 0, 1)
        M[an] = (np.outer(z - q, u) + r*(.16*w + .10*w*np.sin(q*26))[:, None])[an]
    t.M = {**t.M, 'aermel': M}
def druckspuren(f, stellen=((.80, .035), (.875, .028)), farbe=('#a8584f', '#93504a')):
    """alte, verheilte Druckringe am Handgelenk: flache Baender dicht auf der Haut"""
    for s in ('Left', 'Right'):
        q, e, u = unterarm(f, f.V, s); L = np.linalg.norm(u); a = u/L; x = np.cross(a, [0, 0, 1.]); x /= np.linalg.norm(x); y = np.cross(a, x)
        nah = (q > .6) & (q < 1.05) & (np.linalg.norm(f.V - e - np.outer(q, u), axis=1) < .6) & region(f, s + 'ForeArm', s + 'Hand', ab=.5); P = f.V[nah]; Q = q[nah]; W = f.W[nah]; R = P - e - np.outer(Q, u); w = np.arctan2(R @ y, R @ x); r = np.linalg.norm(R, axis=1)
        for i, (t0, br) in enumerate(stellen):
            n = 48; V = []; T = []; G = []
            for k in range(n):
                g = 2*np.pi*k/n; tt = t0 + .010*np.sin(g*2 + i)
                for z in (-1, 0, 1):
                    tz = tt + z*br*(.5 + .16*np.sin(g*3 + i*2)); d = np.exp(-(np.angle(np.exp(1j*(w - g)))/.22)**2 - ((Q - tz)/.045)**2) + 1e-9; V.append(e + u*tz + (x*np.cos(g) + y*np.sin(g))*((r*d).sum()/d.sum() + (.016 if z == 0 else .010))); G.append((W*d[:, None]).sum(0)/d.sum())
            for k in range(n):
                for z in (0, 1): A, B = k*3 + z, ((k+1) % n)*3 + z; T += [(A, A+1, B), (B, A+1, B+1)]
            V = np.array(V); T = np.array(T); m = V.mean(0); no = np.cross(V[T[0, 1]] - V[T[0, 0]], V[T[0, 2]] - V[T[0, 0]])
            if no @ (V[T[0, 0]] - m) < 0: T = T[:, ::-1]
            f.dazu('male', Teil(V, T, hexc(farbe[i % 2]), np.array(G), kante=0.))

def rolli(f, farbe, hoch=.42, ab=.07):
    ny = f.g('Neck')[1]; f.huelle(lambda V: region(f, 'Spine2', 'Neck', 'Shoulder', ab=.5) & (V[:, 1] > ny - 1.1) & (V[:, 1] < ny + hoch), ab, farbe, glatt=2, weg=False); borte(f, f.teile['kleidung'][-1], hexc(farbe)*.8, .045); return f
def stoppel(f, farben, n=520, lang=.026):
    rng = np.random.default_rng(6)
    for i in range(n):
        x = rng.uniform(-.56, .56); y = rng.uniform(6.12, 6.86); ax = abs(x)
        if ax < .27 and 6.42 < y < 6.74: continue
        if ax > .30 and (y < 6.12 + (ax - .30)*1.4 or (y > 6.60 and ax < .42)): continue
        f.st.strich([(x, y), (x*1.01, y - lang)], .011, farben[i % len(farben)], 3, 'ende')

def kragen_tief(f, ab=.24, weit=1.12):
    """Mantelkragen unter den Kiefer senken und oeffnen, damit das Kinn frei bleibt"""
    c = f.g('Neck'); t = f.teile['kragen'][-1]; h = np.clip((t.V[:, 1] - c[1] + .2)/.5, 0, 1); t.V[:, 1] -= ab*h; t.V[:, [0, 2]] = c[[0, 2]] + (t.V[:, [0, 2]] - c[[0, 2]])*(1 + (weit - 1)*h)[:, None]
def zahnbogen(f):
    """Obere Zaehne: durchgehende Reihe mit glatter Unterkante, kaum Luecken. Untere Zaehne bleiben hinter der Lippe (weggelassen)"""
    t = f.teile['mund'][0]; T = np.asarray(t.T); u = np.zeros(len(t.V), bool)
    for m in t.M.values(): u |= np.abs(m).max(1) > 1e-6
    T = T[~u[T].any(1)]; w = np.arange(len(t.V))
    def wu(i):
        while w[i] != i: w[i] = w[w[i]]; i = w[i]
        return i
    for a, b, c in T: a, b, c = wu(a), wu(b), wu(c); w[b] = a; w[wu(c)] = a
    w = np.array([wu(i) for i in range(len(w))]); L = [np.where(w == r)[0] for r in np.unique(w[T])]; V = t.V.copy(); mx = np.array([V[i, 0].mean() for i in L]); mu = np.array([V[i, 1].min() for i in L]); kl = np.abs(mx) < .34
    k = np.polyfit(np.r_[mx[kl], -mx[kl]], np.r_[mu[kl], mu[kl]], 2); kante = lambda x: np.polyval(k, np.clip(x, -.34, .34))
    for i in L:
        q = V[i]; y0, y1 = q[:, 1].min(), q[:, 1].max(); e = kante(q[:, 0]); r = (q[:, 1] - y0)/(y1 - y0); r = np.clip((r - .30)/.70, 0, 1); q[:, 1] = e + r*(y1 - e); m = q.mean(0); q[:, [0, 2]] = m[[0, 2]] + (q[:, [0, 2]] - m[[0, 2]])*1.07; V[i] = q
    t.V = V; t.T = T
def haar_ueber(f, ab=.13):
    """Haare im Ruecken liegen ueber Kragen und Mantel statt darin"""
    from scipy.spatial import cKDTree
    c = f.g('Neck'); P = np.vstack([t.V for t in f.teile['kleidung'] + f.teile['kragen']]); P = P[(P[:, 2] < c[2] + .15) & (P[:, 1] > c[1] - 4)]; B = cKDTree(P[:, :2])
    for t in f.teile['haare']:
        i = np.where((t.V[:, 1] < c[1] + .75) & (t.V[:, 2] < c[2] + .10))[0]
        for n in i: nb = B.query_ball_point(t.V[n, :2], .30); z = P[nb, 2].min() if nb else 9; t.V[n, 2] = min(t.V[n, 2], z - ab + (t.V[n, 2] - c[2])*.03)
def ohne_traenen(f):
    alt = f.st.strich; f.st.strich = lambda P, dicke=.012, farbe='#0b090c', n=None, form='mitte', beide=False, heben=.012, wachs=None: None if wachs == {'traene': 1} else alt(P, dicke, farbe, n, form, beide, heben, wachs); return alt
def traenen(f, strich):
    """je Auge zwei Spuren, jede aus Stuecken, die nacheinander wachsen (Regler tra0.. bis trd5): die Traene laeuft"""
    for k, sg, x0, l, d in (('tra', 1, .275, .62, .034), ('trb', -1, .285, .58, .034), ('trc', 1, .425, .42, .026), ('trd', -1, .415, .46, .026)):
        P = lambda u: (sg*(x0 + .030*np.sin(u*2.4)), 7.232 - l*u)
        for i in range(6):
            n = k + str(i); f.M[n] = np.zeros_like(f.V); a, b = i/6 - .015, (i + 1)/6 + .02; strich([P(a), P((a + b)/2), P(b)], d, '#a5c9d8', 8, 'voll', False, .022, {n: 1}); strich([(P(a)[0] - .005, P(a)[1]), (P(b)[0] - .005, P(b)[1])], d*.28, '#eef8fb', 6, 'mitte', False, .030, {n: 1})
            if i == 5: x, y = P(1.); strich([(x, y + .07), (x, y + .01), (x, y - .05)], d*1.9, '#a5c9d8', 12, 'mitte', False, .024, {n: 1}); strich([(x - .010, y + .015), (x - .011, y - .02)], d*.5, '#eef8fb', 6, 'mitte', False, .034, {n: 1})

@sm
def frau():        # Mitte 20, kastanienbraune lange Wellen, grosse Augen, weinroter Wollmantel, senfgelber Schal
    f = Figur(dict(name='Die Frau', makro=dict(gender=0, age=.44, muscle=.4, weight=.36, height=.50), form={**GROSS, 'head/head-oval': .7, 'lr:eyes/eye-scale-incr': .7, 'nose/nose-scale-horiz-decr': .3, 'chin/chin-width-decr': .4, 'mouth/mouth-lowerlip-volume-incr': .6, 'mouth/mouth-upperlip-volume-incr': .4, 'lr:cheek/cheek-bones-incr': .6}, strecken=dict(Neck=1.10), farben=dict(haut='#e8c0a6', lippe='#c0706a', wange='#d98a78', ringstark=.18, ring='#8a5f66', nagel='#eec4b4', nagelrand='#f6e6da')))
    st = ohne_traenen(f); f.striche_gesicht(jung=1, wimpern=5, form='angst', brauen=.055, braue='#33201a').augen(rp=.125, ri=.40, iris='#6f8f6a').mund(zahn='#f6f1e6'); f.st.strich = st; traenen(f, st); zahnbogen(f)
    f.haar(dict(pony=27, seite=-14, hinten=-44, langvorn=1.75, lang=1.9, farbe='#4a2a1c', breite=15, wild=.22, dicke=.15, bausch=.2, scheitel=22, stirn=42)); feinhaar(f, '#4a2a1c')
    f.kleid('toigo_wool_pants', ['#2f3442']).kleid('toigo_ankle_boots_female', ['#3a2620']); vor = set(f.weg); n0 = len(f.teile['kleidung']); mantel(f, '#7d1f33', .17, 4.2, .17)
    for t in f.teile['kleidung'][n0:]:
        if np.abs(t.V[:, 0]).max() > 3: aermelregler(f, t); borte(f, t, hexc('#5f1626'), .045); aermelregler(f, f.teile['kleidung'][-1])
    for s in ('Left', 'Right'): q, *_ = unterarm(f, f.V, s); f.weg -= {i for i in np.where((q > .30) & region(f, s + 'ForeArm', s + 'Hand', ab=.5))[0].tolist()} - vor
    c = f.g('Neck'); sk = f.kopf*f.masst()
    for t in f.teile['kleidung'][n0:]:       # Mantelzipfel, die innen im gelben Kragen steckten
        r = np.hypot(t.V[:, 0] - c[0], t.V[:, 2] - c[2]); inn = (r < .74*sk) & (t.V[:, 1] > c[1] - .42*sk); t.T = np.asarray(t.T)[~inn[np.asarray(t.T)].any(1)]
    druckspuren(f); kragenring(f, '#d49a2e', .42, 0, .48, .66); haar_ueber(f); return knoepfe(f, '#2a1014', 4, .22, True)
@sm
def mann():        # Ende 40, sehr gross, schmal, ruhig, grau meliert, langer dunkler Mantel: derselbe an Laterne, Gitterfenster und in der Halle
    f = Figur(dict(name='Der Mann', makro=dict(gender=1, age=.62, muscle=.55, weight=.34, height=.74), form={**GROSS, 'head/head-rectangular': .8, 'head/head-fat-decr': .5, 'nose/nose-scale-vert-incr': .4, 'nose/nose-hump-incr': .5, 'chin/chin-prominent-incr': .5, 'chin/chin-width-incr': .4, 'lr:cheek/cheek-bones-incr': .9, 'lr:cheek/cheek-volume-decr': .7}, farben=dict(haut='#cfa88c', lippe='#8a5a52', ringstark=1.25, ring='#45323a'))); f.K['augen'] = {**(f.K.get('augen') or {}), 'iris': '#2e2622', 'rand': '#0c0a0e', 'pupille': '#050406', 'ri': .27, 'rp': .12}
    f.striche_gesicht(falten=2, ringe=2, stirn=1, brauen=.075, braue='#2a2624').augen(rp=.11, ri=.27, iris='#39332f').mund(zahn='#e6dcc4')
    f.haar(dict(pony=44, seite=-6, hinten=-30, farbe='#4a4644', wild=.25, dicke=.08, reihen=2, stirn=47, breite=11))
    f.kleid('toigo_wool_pants', ['#23242c']).kleid('shoes03', ['#100f12']); rolli(f, '#59616f', .42); mantel(f, '#262b3a', .18, 2.8, .15); kragen_tief(f); return knoepfe(f, '#0f1016', 4, .20, True)
@sm
def kumpel():      # untersetzt, Mitte 30, rostrote Muetze, braune Arbeitsjacke, Vollbart
    f = Figur(dict(name='Der Kumpel', makro=dict(gender=1, age=.54, muscle=.75, weight=.72, height=.46), form={**GROSS, 'head/head-square': .9, 'nose/nose-volume-incr': .9, 'nose/nose-width2-incr': .7, 'chin/chin-width-incr': .8, 'lr:cheek/cheek-volume-incr': .5}, farben=dict(haut='#d9a283', lippe='#94574c', wange='#c47862', ringstark=.7, ring='#6a4a4a'))); f.K['augen'] = {**(f.K.get('augen') or {}), 'iris': '#4a3320', 'ri': .33}
    f.striche_gesicht(falten=1, ringe=2, stirn=2, brauen=.10, braue='#3a2618').augen(rp=.11, ri=.33, iris='#5a4630').mund(zahn='#ddd0aa')
    f.haar(dict(stirn=52, pony=46, seite=-14, hinten=-32, dicke=.07, farbe='#3a2618', reihen=2, breite=12, wild=.8)); stoppel(f, ['#3a2618', '#4a3220', '#2c1c12'], 900, .045)
    f.kleid('toigo_wool_pants', ['#3d4654']).kleid('shoes03', ['#2a1d14']); rolli(f, '#5c6470', .55)
    f.huelle(lambda V: region(f, 'Spine', 'Spine1', 'Spine2', 'Arm', 'ForeArm', 'Shoulder', 'Hips', ab=.6), .19, '#8a5a30', falten=.05, glatt=6); borte(f, f.teile['kleidung'][-1], hexc('#5e3b1e'), .06); kragenring(f, '#6e4624')
    return hut(f, [(1.10, -.20), (1.14, -.02), (1.13, .18), (1.06, .36), (.88, .54), (.50, .66), (0, .70)], ['#7a3324', '#7a3324', '#96422f', '#96422f', '#96422f', '#96422f'], e=22, neig=-10)
@sm
def du():          # Haende, Aermel und (in der Halle) Beine: dunkelblaue Jacke, graue Jeans
    f = Figur(dict(name='Du', makro=dict(gender=.7, age=.45, muscle=.5, weight=.36, height=.55), form={**GROSS}, farben=dict(haut='#d9ab8c', nagel='#e8bda8', nagelrand='#f3e0d2')))
    f.striche_gesicht().augen().mund(); f.haar(dict(pony=30, seite=0, hinten=-30, farbe='#333333')); f.kleid('toigo_wool_pants', ['#566072']).kleid('shoes05', ['#8a3a30', '#e8e2d6'])
    f.huelle(lambda V: (armmaske(f, V, 1.93) | region(f, 'Spine', 'Spine1', 'Spine2', 'Hips', ab=.5)) & (V[:, 1] < f.g('Neck')[1]), .16, '#2c4a80', glatt=6, falten=.06); borte(f, f.teile['kleidung'][-1], hexc('#1f3560'), .075); return f

def baum(n): p = AUS + 'sm-' + n + '.glb'; SM[n]().fertig(p); return n, os.path.getsize(p)//1024
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex:
        for n, q in [(n, ex.submit(baum, n)) for n in (sys.argv[1:] or list(SM))]:
            try: print(*q.result(), 'KB', flush=True)
            except Exception as e:
                import traceback; print('FEHLER', n, ''.join(traceback.format_exception(e))[-1500:])
