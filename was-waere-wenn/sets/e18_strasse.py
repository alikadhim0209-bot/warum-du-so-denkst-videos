"""Folge 18 "Schritte": Wohnstrasse mit Tueren.  Ansichten: m = Miras altes Haus, Nacht, leer (01, 07-10) · d = DUs Haus, Nacht (08, 09) · t = DUs Haus, Tag (02)
a = DUs Strasse am Abend, alle Haustueren offen (12) · n = Miras neues Haus, Nacht (12)
Meter: x rechts, y nach hinten, z hoch. Strasse laengs x. Haustuer der Ansicht (0, 0), Front y 0 schaut nach -y. Gehweg z 0 bei y -3..0, Fahrbahn z -.07 bei y -8..-3,
Gehweg gegenueber y -11..-8, Haeuserreihe gegenueber Front y -11 (schaut nach +y). Nachbartueren x = +-7, +-14, +-21, +-28 auf beiden Seiten; Frau Lindner: Tuer x -1.6, Fenster Mitte (1, -11, 1.75).
zustand(haupt=, lindner=, fenster=, nachbar={(x, seite): grad}, ampel=) stellt Tueren und Fluegel (Grad, 0 = zu); fuer vorher= in den Fahrten."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g1hilfe import *
import bl
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'm'
NACHT = VIEW != 't'
bl.reset(18)
R = random.Random(180 + 'mdtan'.index(VIEW if VIEW not in 'ta' else 'd'))           # d, t und a sind dieselbe Strasse
RL = random.Random(7)                                                              # welches Fenster leuchtet


# ================================================================ Netzbau: alles landet in wenigen Netzen (schneller Aufbau)
class ort:
    """with ort(x, y, z, rot): alles darin wird gedreht (um z) und verschoben"""
    M_ = [Matrix.Identity(4)] if 'Matrix' in globals() else []

    def __init__(self, x=0, y=0, z=0, rot=0, kipp=(0, 0)):
        self.m = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Rotation(math.radians(kipp[1]), 4, 'Y') @ Matrix.Rotation(math.radians(kipp[0]), 4, 'X')

    def __enter__(self):
        ort.M_.append(ort.M_[-1] @ self.m)

    def __exit__(self, *e):
        ort.M_.pop()


def welt(x, y, z):
    return tuple(ort.M_[-1] @ Vector((x, y, z)))


class Netz:
    def __init__(self):
        self.d, self.n, self.V = {}, 0, []

    def add(self, V, Fs, m, glatt=False):
        m = M(m); T = np.array(ort.M_[-1]); V = np.asarray(V, 'f8') @ T[:3, :3].T + T[:3, 3]
        self.V.append(V); L = self.d.setdefault(m.name, (m, []))[1]
        for F_ in Fs:
            L.append((np.asarray(F_, 'i4') + self.n, glatt))
        self.n += len(V)

    def bau(self, name='netz'):
        me = bpy.data.meshes.new(name); V = np.concatenate(self.V).astype('f4'); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel())
        I, S, MI, G_ = [], [], [], []; k = 0
        for i, (m, L) in enumerate(self.d.values()):
            me.materials.append(m)
            for F_, g in L:
                n, w = F_.shape; I.append(F_.ravel()); S.append(k + np.arange(n) * w); k += n * w; MI.append(np.full(n, i)); G_.append(np.full(n, g))
        I, S, MI, G_ = [np.concatenate(q) for q in (I, S, MI, G_)]
        me.loops.add(len(I)); me.loops.foreach_set('vertex_index', I.astype('i4')); me.polygons.add(len(S)); me.polygons.foreach_set('loop_start', S.astype('i4'))
        me.polygons.foreach_set('material_index', MI.astype('i4')); me.polygons.foreach_set('use_smooth', G_); me.update(calc_edges=True)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o


def _vorlage():
    """Kiste mit Fase: 24 Punkte, 6 Flaechen, 12 Kanten, 8 Ecken; Umlaufsinn nach aussen"""
    C = [(a, b, c) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]; ix = {c: i for i, c in enumerate(C)}
    P_ = np.array([[(c[k] * (.5 if k == a else .4)) for k in range(3)] for c in C for a in range(3)]); Q4 = []
    for a in range(3):
        b, c = [k for k in range(3) if k != a]
        for s in (-1, 1):
            q = []
            for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                t = [0, 0, 0]; t[a], t[b], t[c] = s, u, v; q.append(ix[tuple(t)] * 3 + a)
            Q4.append(q)
        for u in (-1, 1):
            for v in (-1, 1):
                t = [0, 0, 0]; t[b], t[c] = u, v; t[a] = -1; i = ix[tuple(t)] * 3; t[a] = 1; j = ix[tuple(t)] * 3; Q4.append([i + b, j + b, j + c, i + c])
    T3 = [[i * 3, i * 3 + 1, i * 3 + 2] for i in range(8)]

    def aus(f):
        p = P_[f]; return f if np.dot(np.cross(p[1] - p[0], p[2] - p[0]), p.mean(0)) > 0 else f[::-1]
    return np.array(C, 'f8'), np.array([aus(f) for f in Q4]), np.array([aus(f) for f in T3])


_C, _Q4, _T3 = _vorlage(); _S = _C.repeat(3, 0); _A = np.tile(np.eye(3), (8, 1))
N = Netz()
WO = [N]                                                                            # aktuelles Ziel (Tuerblaetter bekommen ein eigenes Netz)


def K(x, y, z, sx, sy, sz, m, b=.008):
    """Kiste wie bl.box (z = Unterkante) mit Fase b"""
    h = np.array((sx, sy, sz)) / 2; b = min(b, h.min() * .8); V = _S * (h - b * (1 - _A)) + (x, y, z + sz / 2); WO[-1].add(V, (_Q4, _T3), m)


def KK(x0, x1, y0, y1, z0, z1, m, b=.0008):
    K((x0 + x1) / 2, (y0 + y1) / 2, z0, x1 - x0, y1 - y0, z1 - z0, m, b)


_IK = {}


def _kugelform(sub, art):
    if (sub, art) not in _IK:
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1); V = np.array([v.co[:] for v in bm.verts]); F_ = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free()
        if art:
            V = V * np.array([1 + .3 * mn.noise(Vector(v) * 2.2 + Vector((art * 9.1, art * 3.3, 1))) for v in V])[:, None]
        _IK[sub, art] = V, F_
    return _IK[sub, art]


def B(x, y, z, r, m, s=(1, 1, 1), laub=False, sub=3):
    V, F_ = _kugelform(sub, R.randint(1, 6) if laub else 0); WO[-1].add(V * r * np.array(s) + (x, y, z), (F_,), m, True)


def Z(x, y, z, r, h, m, r2=None, n=16):
    r2 = r if r2 is None else r2; a = np.arange(n) / n * 6.28319; c = np.stack([np.cos(a), np.sin(a)], 1); i = np.arange(n); j = (i + 1) % n
    V = np.concatenate([np.c_[c * r, np.zeros(n)], np.c_[c * r2, np.full(n, h)]]) + (x, y, z); WO[-1].add(V, (np.stack([i, j, j + n, i + n], 1),), m, True)
    V = np.concatenate([V, [(x, y, z), (x, y, z + h)]]); WO[-1].add(V, (np.stack([j, i, np.full(n, 2 * n)], 1), np.stack([i + n, j + n, np.full(n, 2 * n + 1)], 1)), m)


def RO(P_, r, m, n=8, zu=False):
    P_ = [Vector(p) for p in P_]; k = len(P_); V = []
    for i, p in enumerate(P_):
        t = (P_[(i + 1) % k] - P_[i - 1]) if zu else (P_[min(i + 1, k - 1)] - P_[max(i - 1, 0)]); t.normalize()
        a = t.cross(Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((0, 1, 0))).normalized(); b = t.cross(a); V += [p + (a * math.cos(w) + b * math.sin(w)) * r for w in [q / n * 6.28319 for q in range(n)]]
    F_ = [(i * n + q, i * n + (q + 1) % n, ((i + 1) % k) * n + (q + 1) % n, ((i + 1) % k) * n + q) for i in range(k if zu else k - 1) for q in range(n)]
    WO[-1].add([tuple(v) for v in V], (np.array(F_),), m, True)


def ring(x, y, z, r, d, m, n=22):
    RO([(x + math.cos(a) * r, y, z + math.sin(a) * r) for a in [i / n * 6.28319 for i in range(n)]], d, m, 6, True)


def VE(pts, y0, y1, m):
    """Vieleck (x, z), konvex, zwischen y0 und y1"""
    n = len(pts); V = [(p[0], y0, p[1]) for p in pts] + [(p[0], y1, p[1]) for p in pts]; i = np.arange(n); j = (i + 1) % n
    WO[-1].add(V, (np.stack([i, j, j + n, i + n], 1), np.stack([np.zeros(n - 2, int), i[1:-1], i[2:]], 1), np.stack([np.full(n - 2, n), i[2:] + n, i[1:-1] + n], 1)), m)


def lochwand(x0, x1, y0, y1, z0, z1, L, m):
    """Wand mit rechteckigen Loechern L = [(x0, x1, z0, z1)]"""
    X = sorted({x0, x1, *[v for l in L for v in l[:2]]}); Z_ = sorted({z0, z1, *[v for l in L for v in l[2:]]})
    for a, b in zip(X, X[1:]):
        lauf = None
        for c, d in zip(Z_, Z_[1:]):
            if any(l[0] - 1e-6 <= a and b <= l[1] + 1e-6 and l[2] - 1e-6 <= c and d <= l[3] + 1e-6 for l in L):
                if lauf is not None:
                    KK(a, b, y0, y1, lauf, c, m, 0)
                lauf = None
            elif lauf is None:
                lauf = c
        if lauf is not None:
            KK(a, b, y0, y1, lauf, z1, m, 0)


# ================================================================ Stoffe
def hell(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[i:i + 2], 16) * k))) for i in (1, 3, 5))


def putz(c):
    return mat(c, .92, noise=.1, noise_scale=1.6, bump=.12)


def lack(c):
    return mat(c, .42, noise=.08, noise_scale=3)


WEISS, STEIN, DUNKEL, EISEN = mat('#f3ead8', .6), mat('#c9beac', .85, noise=.12, noise_scale=6), mat('#1c2036', .9), mat('#3a4058', .5, .4)
MESS = mat('#f0b93a', .32, .55); ZINK = mat('#9aa6b4', .45, .4, noise=.12)
LICHT = {'warm': mat('#ffc46a', .5, emit=.85), 'gold': mat('#ffae50', .5, emit=.85), 'rosa': mat('#ffc48c', .5, emit=.8), 'kalt': mat('#a8c8ff', .5, emit=.7)}
VORH = {'warm': mat('#ffe9c2', .9, emit=.46), 'gold': mat('#ffd08e', .9, emit=.42), 'rosa': mat('#ff9f86', .9, emit=.4), 'kalt': mat('#cfe0ff', .9, emit=.4)}
AUS = mat('#7fa6dc' if NACHT else '#8fc4e6', .1, emit=.16 if NACHT else .22); AUSV = mat('#a9b8dc' if NACHT else '#f6f1e6', .9, emit=.06)
LAUB = [mat(c, .9, noise=.35, noise_scale=5, bump=.6) for c in ('#4f9e35', '#5aa83c', '#3f8a3a')]
BLU = [mat(c, .7) for c in ('#ff5f7a', '#ffd23e', '#ffffff', '#ff8a3e', '#b98af0')]


# ================================================================ Bauteile
def fenster(x, z, w, h, licht=None, laeden=None, kasten=False, sprossen=True):
    """Fenster im Loch (Front y 0): Rahmen .07 tief drin, Zimmerahnung dahinter. licht: Name aus LICHT oder None"""
    m, v = (LICHT[licht], VORH[licht]) if licht in LICHT else (AUS, AUSV)
    if licht == 'leer':                                                             # dunkel, ohne Gardinen, heller Bildfleck an der Wand
        K(x, .24, z, w, .02, h, mat('#46598c', .5, emit=.10), 0); K(x + .06, .225, z + h * .42, w * .34, .012, h * .34, mat('#8fa0c8', .8, emit=.12), 0); rahmen(x, z, w, h, sprossen); drumherum(x, z, w, h, laeden, False); return
    K(x, .2, z, w, .02, h, m, 0)
    for s in (-1, 1):                                                               # Gardinen in Falten
        for i in range(4):
            K(x + s * (w / 2 - .045 - i * .062), .165 - .012 * (i % 2), z, .064, .02, h, v, .006)
    if licht and RL.random() < .6:
        B(x + w * .08, .17, z + h * .64, .1, mat('#fff3cf', .5, emit=1.8), (1, .15, .8), sub=2); K(x + w * .08, .17, z + h * .74, .012, .01, h * .26, DUNKEL, 0)
    elif licht:
        Z(x, .16, z + .02, .07, .13, mat('#b5653a', .8), .09, 10); B(x, .16, z + .27, .15, mat('#4f8a44', .9), (1, .25, 1), True, 2)
    rahmen(x, z, w, h, sprossen); drumherum(x, z, w, h, laeden, kasten)


def rahmen(x, z, w, h, sprossen=True, y=.1, mit=True):
    for s in (-1, 1):
        K(x + s * (w / 2 - .035), y, z, .07, .08, h, WEISS)
    K(x, y, z + .001, w - .02, .074, .07, WEISS); K(x, y, z + h - .071, w - .02, .074, .07, WEISS)
    if mit:
        K(x, y, z, .06, .07, h, WEISS)
    if sprossen:
        K(x, y, z + h * .62, w, .05, .035, WEISS)


def drumherum(x, z, w, h, laeden=None, kasten=False, m=WEISS):
    for s in (-1, 1):
        K(x + s * (w / 2 + .045), -.012, z - .02, .09, .05, h + .04, m)
    K(x, -.02, z + h, w + .22, .07, .1, m); K(x, -.055, z - .08, w + .26, .2, .07, STEIN, .012)
    if laeden:
        a, b = lack(laeden), lack(hell(laeden, .82))
        for s in (-1, 1):
            q = x + s * (w / 2 + .3); K(q, -.035, z - .02, .4, .045, h + .04, a)
            n = int(h / .115)
            for i in range(n):
                K(q, -.062, z + .05 + i * (h - .08) / n, .3, .016, .07, b, .006)
            K(q, -.064, z + h * .48, .32, .025, .06, a)
    if kasten:
        K(x, -.2, z - .06, w + .02, .2, .18, mat('#9a5a38', .8, noise=.2), .015); blueten(x - w / 2, x + w / 2, -.2, z + .14, 9)


def blueten(x0, x1, y, z, n):
    m = R.sample(BLU, 2)
    for i in range(n):
        q = x0 + (x1 - x0) * (i + .5) / n; B(q, y, z + .02, .1, LAUB[i % 3], (1, .9, .9), True, 2)
        for _ in range(3):
            B(q + R.uniform(-.08, .08), y - R.uniform(.02, .11), z + R.uniform(.02, .14), .035, m[R.randrange(2)], sub=1)


def dachflaeche(P0, U, V_, lu, lv, m):
    """Ziegelflaeche: P0 Traufecke, U laengs First, V_ den Hang hinauf (Einheitsvektoren)"""
    P0, U, V_ = [np.array(q, 'f8') for q in (P0, U, V_)]; n_ = np.cross(U, V_); n_ = n_ if n_[2] > 0 else -n_
    nu = max(8, int(lu / .062)); u = np.linspace(0, lu, nu + 1); we = .028 * np.sin(u / .25 * 6.28319); rn = max(2, int(lv / .33)); P_ = []
    for j in range(rn):
        for v, h in ((j / rn * lv, .10), ((j + 1) / rn * lv, .045)):
            P_.append(P0 + u[:, None] * U + v * V_ + (h + we)[:, None] * n_)
    A_ = np.concatenate(P_); k = nu + 1; i, j = np.meshgrid(np.arange(nu), np.arange(2 * rn - 1)); q = (j * k + i).ravel(); F_ = np.stack([q, q + 1, q + k + 1, q + k], 1); N.add(A_, (F_,), m, False)
    L = [P0 + a * lu * U + b * lv * V_ + c * n_ for a in (0, 1) for b in (0, 1) for c in (-.06, .06)]          # Brett darunter
    N.add(L, (np.array([(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]),), mat('#6e4a34', .8))


def dach(x0, x1, d, ho, roof, giebel, wm):
    m = mat(roof, .85, noise=.28, noise_scale=2.5, bump=.2); w = x1 - x0; cx = (x0 + x1) / 2
    if giebel:                                                                      # Giebel zur Strasse
        rh = w * .46; VE([(x0, ho), (x1, ho), (cx, ho + rh)], 0, d, wm); l = math.hypot(w / 2, rh); a, b = w / 2 / l, rh / l; u = .22
        dachflaeche((x0 - a * u, -.35, ho - b * u), (0, 1, 0), (a, 0, b), d + .6, l + u, m); dachflaeche((x1 + a * u, -.35, ho - b * u), (0, 1, 0), (-a, 0, b), d + .6, l + u, m)
        RO([(cx, -.37, ho + rh + .07), (cx, d + .25, ho + rh + .07)], .09, m)
        for s in (-1, 1):
            RO([(cx, -.36, ho + rh - .02), (cx + s * (w / 2 + a * u), -.36, ho - b * u - .02)], .055, WEISS, 4)
    else:
        rh = d * .4; l = math.hypot(d / 2, rh); a, b = d / 2 / l, rh / l; u = .4
        N.add([(x0, 0, ho), (x0, d, ho), (x0, d / 2, ho + rh), (x1, 0, ho), (x1, d, ho), (x1, d / 2, ho + rh)], (np.array([(0, 1, 2), (3, 5, 4)]),), wm)
        dachflaeche((x0 - .15, -a * u, ho - b * u), (1, 0, 0), (0, a, b), w + .3, l + u, m); dachflaeche((x0 - .15, d + a * u, ho - b * u), (1, 0, 0), (0, -a, b), w + .3, l + u, m)
        RO([(x0 - .17, d / 2, ho + rh + .07), (x1 + .17, d / 2, ho + rh + .07)], .09, m); RO([(x0 - .15, -.44, ho - .22), (x1 + .15, -.44, ho - .22)], .065, ZINK)
    q = x0 + w * R.choice((.24, .76)); K(q, d * .62, ho + .4, .55, .55, rh + .2, mat('#b5654a', .9, noise=.25, noise_scale=6), .01); K(q, d * .62, ho + rh + .6, .68, .68, .1, STEIN)
    return rh


TUER, FEN = {}, {}                                                                 # (Tuer-x, Seite) -> Blatt; Seite 1 = unsere, -1 = gegenueber


def blatt(key, c, stil, scheibe, auf_licht, watt=55):
    """Blatt .955 x 2.04 als eigenes Objekt, Band links (vom Betrachter aus), schwingt ins Haus. scheibe: Stoff hinter Glas"""
    n = Netz(); WO.append(n); ort.M_.append(Matrix.Identity(4)); W = .955; m, m2, m3 = lack(c), lack(hell(c, .8)), lack(hell(c, 1.18))

    def feld(a, b, z0, z1):
        for s in (-1, 1):
            K((a + b) / 2, s * .026, z0, b - a, .02, z1 - z0, m2, .009); K((a + b) / 2, s * .033, z0 + .045, b - a - .09, .02, z1 - z0 - .09, m3 if stil != 'latten' else m, .012)

    def glas(a, b, z0, z1, kreuz=True):
        for s in (-1, 1):
            K((a + b) / 2, s * .027, z0 - .04, b - a + .08, .024, z1 - z0 + .08, m2, .01); K((a + b) / 2, s * .036, z0, b - a, .012, z1 - z0, scheibe, 0)
            if kreuz:
                K((a + b) / 2, s * .042, z0, .025, .014, z1 - z0, m2, .004); K((a + b) / 2, s * .042, (z0 + z1) / 2 - .012, b - a, .014, .025, m2, .004)
    K(W / 2, 0, .012, W, .05, 2.035, m, .008)
    if stil == 'feld':
        feld(.1, W - .1, .16, .86); [feld(a, b, 1.0, 1.52) for a, b in ((.1, .45), (.505, W - .1))]; glas(.16, W - .16, 1.66, 1.88, False)
    elif stil == 'glas':
        feld(.1, W - .1, .16, .82); glas(.18, W - .18, 1.02, 1.86)
    elif stil == 'latten':
        for i in range(7):
            for s in (-1, 1):
                K(.03 + (i + .5) * (W - .06) / 7, s * .03, .03, (W - .06) / 7 - .012, .014, 2.0, m3 if i % 2 else m, .006)
        for s in (-1, 1):
            K(W / 2, s * .04, .22, W - .08, .02, .11, m2); K(W / 2, s * .04, 1.05, W - .08, .02, .11, m2)
        glas(W / 2 - .13, W / 2 + .13, 1.45, 1.75)
    elif stil == 'rund':
        feld(.1, W - .1, .16, .95)
        for s in (-1, 1):
            VE([(W / 2 + .27 * math.cos(a), 1.48 + .27 * math.sin(a)) for a in [i / 28 * 6.28319 for i in range(28)]], s * .02, s * .036, m2); VE([(W / 2 + .21 * math.cos(a), 1.48 + .21 * math.sin(a)) for a in [i / 28 * 6.28319 for i in range(28)]], s * .02, s * .042, scheibe)
            K(W / 2, s * .044, 1.27, .025, .014, .42, m2, .004); K(W / 2, s * .044, 1.468, .42, .014, .025, m2, .004)
    else:                                                                           # 'bogen': schmale Scheiben oben
        feld(.1, .45, .16, .86); feld(.505, W - .1, .16, .86); [glas(.13 + i * .24, .34 + i * .24, 1.05, 1.82, False) for i in range(3)]
    for s in (-1, 1):
        K(W - .075, s * .03, .93, .05, .014, .22, MESS, .005); RO([(W - .075, s * .03, 1.07), (W - .075, s * .085, 1.07), (W - .2, s * .09, 1.07)], .013, MESS); B(W - .075, s * .036, .98, .011, DUNKEL, sub=1)
    K(W / 2, -.032, .965, .27, .014, .075, MESS, .005) if stil != 'latten' else None    # Briefschlitz
    ort.M_.pop(); WO.pop(); o = n.bau('tuer_%s_%s' % key); L = []
    o.location = welt(-W / 2, .12, 0); dreh = math.atan2(ort.M_[-1][1][0], ort.M_[-1][0][0]); o.rotation_euler = (0, 0, dreh)
    if auf_licht:
        point(*welt(0, 1.7 if key == (0, 1) else 1.2, 2.2), watt, auf_licht, .12); q = bpy.context.scene.collection.objects[-1]; q.hide_render = True; L.append(q)
        if VIEW in 'adn' or key == (-1.6, -1) or key == (-7, 1):                    # Lichtbahn durch die offene Tuer auf den Gehweg
            l = bpy.data.lights.new('bahn', 'SPOT'); l.energy = 430; l.color = rgb('#ffb85c')[:3]; l.spot_size = math.radians(100); l.spot_blend = .4; l.shadow_soft_size = .06; q = bpy.data.objects.new('bahn', l); bpy.context.scene.collection.objects.link(q)
            a, b = Vector(welt(0, .42, 2.0)), Vector(welt(0, -1.5, 0)); q.location = a; q.rotation_euler = (b - a).to_track_quat('-Z', 'Y').to_euler(); q.hide_render = True; L.append(q)
    TUER[key] = dict(ob=o, dreh=dreh, licht=L)


def tuerrahmen(c, stufe=True):
    for s in (-1, 1):
        K(s * .565, -.015, 0, .13, .09, 2.09, c); K(s * .565, -.02, 0, .16, .11, .16, STEIN)
        K(s * .49, .12, 0, .02, .1, 2.07, WEISS, .004)
    K(0, -.02, 2.07, 1.32, .1, .14, c); K(0, -.05, 2.21, 1.42, .18, .055, c, .012); K(0, .12, 2.05, 1.0, .1, .02, WEISS, .004)
    if stufe:
        K(0, .11, -.05, .98, .36, .072, STEIN, .01)


def flur(b, d, wand_, boden, art, warm=True, h=2.55):
    """Flur hinter der Tuer: x +-b, y .3..d; Boden z 0"""
    w = putz(wand_); w2 = mat(hell(wand_, .78), .7); KK(-b, b, .3, d, -.1, 0, mat(boden, .55, wood=True)); KK(-b - .1, b + .1, d, d + .1, 0, h, w); KK(-b, b, .3, d, h, h + .1, mat('#f7efe0', .9))
    for s in (-1, 1):
        KK(*sorted((s * b, s * (b + .1))), .3, d, 0, h, w); KK(*sorted((s * (b - .02), s * b)), .3, d, 0, .95, w2); KK(*sorted((s * (b - .04), s * b)), .3, d, .95, 1.0, WEISS); KK(*sorted((s * (b - .035), s * b)), .3, d, 0, .11, WEISS)
    KK(-b, b, d - .02, d, 0, .95, w2); KK(-b, b, d - .04, d, .95, 1.0, WEISS)
    for z in (h,):
        KK(-b, -.5, .302, .315, 0, z, w); KK(.5, b, .302, .315, 0, z, w); KK(-.5, .5, .302, .315, 2.07, z, w)
    if art == 'leer':
        for x, z, q, r in ((-.35, 1.35, .34, .44), (.45, 1.5, .26, .3)):
            K(x, d - .003, z, q, .012, r, mat(hell(wand_, 1.3), .9), 0); K(x, d - .012, z + r + .04, .012, .02, .012, EISEN, 0)
        RO([(0, d * .55, h), (0, d * .55, h - .42)], .006, DUNKEL, 5); B(0, d * .55, h - .47, .05, mat('#cfd6e6', .3), sub=2); return
    m = mat(R.choice(('#c2473d', '#3f7f8f', '#d99a3a', '#7a5aa0')), 1, noise=.15, noise_scale=20); K(0, (d + .7) / 2, 0, .72, d - 1.0, .014, m); K(0, (d + .7) / 2, .001, .56, d - 1.15, .016, mat('#f3dcae', 1))
    if art == 'kisten':
        for x, y, z, s in ((b - .32, d - .35, 0, .5), (b - .34, d - .37, .5, .4), (b - .85, d - .3, 0, .42), (-b + .3, d - .3, 0, .46)):
            K(x, y, z, s, s, s * .92, mat('#c9975e', .9, noise=.08), .008); K(x, y - s / 2 - .002, z + s * .3, .07, .01, s * .62, mat('#e8d2a0', .5), 0)
    else:
        x = -b + .42; K(x, d - .03, 0, .02, .02, .02, WEISS, 0)
        if d > 2.5:                                                                 # Zimmertuer hinten
            K(.35, d - .03, 0, .98, .06, 2.08, WEISS); K(.35, d - .055, .01, .82, .05, 1.98, lack('#e9c79a')); [K(.35, d - .085, z, .56, .02, q, lack('#f3d9b0'), .01) for z, q in ((.2, .6), (1.0, .8))]; B(.66, d - .1, 1.02, .035, MESS, sub=2)
        else:
            K(0, d - .03, 1.25, .62, .04, .5, mat('#8a5a33', .6)); K(0, d - .055, 1.3, .52, .02, .4, mat(R.choice(('#7fb6d9', '#f2a65a', '#8fc48a')), .8), 0); B(.1, d - .062, 1.5, .08, mat('#fff3c8', .8), (1, .1, 1), sub=2)
    s = -1; q = s * (b - .05); KK(*sorted((q, q + s * .05)), 1.45, min(d - .2, 2.5), 1.62, 1.72, mat('#8a5a33', .6))     # Garderobe links hinter dem Blatt
    for i, c in enumerate(R.sample(('#e2557a', '#2f7f8f', '#e0a23a', '#4f6fa8', '#6a9c40'), 3)):
        y = 1.62 + i * .24
        if y < d - .2:
            B(q - s * .07, y, 1.3, .14, mat(c, .95), (.55, .8, 2.3), sub=2)
    for i in range(3):                                                              # Schuhe rechts
        for u in (0, .11):
            B(b - .16, .75 + i * .3 + u, .05, .05, mat(R.choice(('#e2453a', '#3f6fb0', '#2f3550', '#ffffff')), .6), (2.2, .85, .95), sub=2)
    B(0, d * .5, h - .1, .15, mat('#fff0c8', .5, emit=2.2 if NACHT else .5), (1, 1, .55), sub=2)


def wandlampe(x, z, an):
    K(x, -.02, z, .09, .04, .16, EISEN); RO([(x, -.03, z + .1), (x, -.16, z + .14), (x, -.18, z + .08)], .012, EISEN, 6); Z(x, -.18, z - .13, .055, .2, mat('#ffe0a0', .4, emit=2.6 if an else .12), .08, 8); Z(x, -.18, z + .07, .11, .06, EISEN, .03, 8)


# ---------- Kleinkram am Haus (Mitte x, vor der Wand)
def tonne(x, y, c, rot=0):
    with ort(x, y, 0, rot):
        m, m2 = lack(c), lack(hell(c, .8)); V = [(a * w, b * w * 1.05, z) for z, w in ((.1, .23), (.92, .29)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        N.add(V, (np.array([(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0), (4, 5, 6, 7)]),), m); K(0, -.02, .92, .64, .68, .07, m2, .03); K(0, .33, .9, .5, .06, .07, m2, .02); K(0, -.3, .55, .24, .02, .14, mat('#f6efe0', .7))
        for s in (-1, 1):
            with ort(s * .24, .24, .1, 90):
                ring(0, 0, 0, .075, .028, DUNKEL, 12)


def rad(x, y, c, rot=0):
    with ort(x, y, 0, rot, (7, 0)):
        m = lack(c)
        for s in (-.5, .5):
            ring(s, 0, .33, .31, .022, DUNKEL); ring(s, 0, .33, .285, .008, ZINK)
            for i in range(6):
                a = i * .5236; RO([(s - math.cos(a) * .28, 0, .33 - math.sin(a) * .28), (s + math.cos(a) * .28, 0, .33 + math.sin(a) * .28)], .003, ZINK, 3)
        for p in ([(-.5, 0, .33), (-.08, 0, .31), (.34, 0, .78), (-.2, 0, .74), (-.5, 0, .33)], [(-.08, 0, .31), (-.24, 0, .86)], [(.5, 0, .33), (.33, 0, .95)]):
            RO(p, .018, m, 6)
        K(-.25, 0, .86, .26, .13, .055, mat('#5a3a2a', .7), .02); RO([(.24, -.24, 1.0), (.33, -.1, .97), (.33, .1, .97), (.24, .24, 1.0)], .014, EISEN, 6); ring(-.08, -.03, .31, .08, .012, ZINK, 14); K(.5, 0, .72, .3, .3, .18, mat('#b98a4e', .9, noise=.3, noise_scale=30), .03); B(.36, -.05, .82, .035, mat('#fff3c8', .4, emit=.4), sub=1)


def topf(x, y, g=1., art=0):
    Z(x, y, 0, .13 * g, .28 * g, mat(R.choice(('#d9713f', '#4f86a8', '#e8d9b8', '#a85a78')), .75, noise=.1), .18 * g, 18); Z(x, y, .26 * g, .195 * g, .05 * g, mat('#c9beac', .8), .2 * g, 18)
    if art == 1:                                                                    # Buchsbaum: zwei Kugeln
        Z(x, y, .28 * g, .02, .5 * g, mat('#6d4a30', .9), n=8); B(x, y, .55 * g, .22 * g, LAUB[2], laub=True); B(x, y, .95 * g, .16 * g, LAUB[2], laub=True)
    else:
        c = R.choice(BLU)
        for i in range(6):
            a = i * 1.05; B(x + math.cos(a) * .11 * g, y + math.sin(a) * .11 * g, .4 * g + R.uniform(0, .1), .13 * g, LAUB[i % 2], laub=True, sub=2); B(x + math.cos(a) * .16 * g, y + math.sin(a) * .16 * g, .5 * g + R.uniform(0, .1), .045, c, sub=2)


def bank(x, y, c):
    m = mat(c, .7, wood=True)
    for i in range(3):
        K(x, y - .16 + i * .15, .43, 1.3, .13, .045, m); K(x, y + .2, .56 + i * .14, 1.3, .035, .11, m)
    for s in (-.52, .52):
        K(x + s, y, 0, .06, .4, .43, EISEN); K(x + s, y + .22, .3, .05, .04, .65, EISEN)


def brief(x, c):
    K(x, -.07, 1.0, .3, .13, .36, lack(c), .02); K(x, -.085, 1.35, .33, .17, .04, lack(hell(c, .8)), .012); K(x, -.14, 1.27, .22, .015, .035, DUNKEL, .003); K(x, -.14, 1.08, .16, .012, .06, mat('#fff6e0', .6), .003)


def hecke(x0, x1, y, h, t=.32):
    n = max(2, int((x1 - x0) / .27))
    for i in range(n):
        for z in np.arange(.15, h, .3):
            B(x0 + (x1 - x0) * (i + .5) / n + R.uniform(-.04, .04), y + R.uniform(-.05, .05), z, t * R.uniform(.8, 1.05), LAUB[R.randrange(3)], laub=True, sub=2)


def baum(x, y, h, s):
    Z(x, y, -.1, .2 * s, h * .6, mat('#6d4a30', .95, noise=.3), .11 * s, 12); m = R.choice(LAUB)
    for i in range(7):
        a = i * .9 + R.random(); r = R.uniform(.25, .85) * s; B(x + math.cos(a) * r, y + math.sin(a) * r, h * R.uniform(.62, .95), R.uniform(.75, 1.05) * s, m, laub=True)
    B(x, y, h * .8, 1.2 * s, m, laub=True)


def kram(art, x, i):
    c = ('#3f7f4a', '#4f6fa8', '#d9a53a', '#5a5f70', '#b5563c')[i % 5]
    if art == 't':
        tonne(x, -.42, c, 4)
    elif art == 'T':
        tonne(x - .36, -.42, c, -3); tonne(x + .36, -.44, ('#d9a53a', '#5a5f70')[i % 2], 5)
    elif art == 'r':
        rad(x, -.3, ('#e2453a', '#3f9fb0', '#ffb02e', '#8a5ac0')[i % 4])
    elif art == 'p':
        topf(x, -.32, 1.15, 0)
    elif art == 'k':
        topf(x, -.3, 1.25, 1)
    elif art == 'b':
        bank(x, -.36, ('#c98a4c', '#5f9a8a')[i % 2])
    elif art == 'h':
        hecke(x - .6, x + .6, -.3, .55, .24)


def haus(x0, x1, c, i, key, licht_an=.55, fertig=None):
    """Putzhaus, Tuermitte im Ursprung, Front y 0 nach -y, x0..x1 (vom Haus aus). c = (Putz, Dach, Tuer, Tuerstil, Laeden, Stockwerke, Giebel, Kleinkram links/rechts)
    fertig: (Loecher, Funktion) fuer Haupthaus und Frau Lindner"""
    wall, roof, tc, stil, sh, fl, gie, kr = c; d = 6.6; wm = putz(wall); H1 = 2.95; FH = 2.55; ho = H1 + fl * FH + R.choice((-.1, 0, .15)); L = [(-.5, .5, 0, 2.07)]; W_ = []
    lampe = lambda: R.choice(('warm', 'warm', 'gold', 'rosa', 'kalt')) if RL.random() < licht_an else None
    if fertig:
        L += fertig[0]
    else:
        for a, b in ((x0 + .25, -.72), (.72, x1 - .25)):
            p = b - a; s = .78 if sh else .3
            for q in ([(a + b) / 2] if p > 1.0 + 2 * s * .6 else []):
                W_.append((q, .95, min(1.15, p - 2 * s * .7), 1.25, 1))
    n = max(2, round((x1 - x0) / 2.4))
    for f in range(fl):
        for k in range(n):
            W_.append((x0 + (x1 - x0) * (k + .5) / n, H1 + .62 + f * FH, .95, 1.2, 0))
    L += [(x - w / 2, x + w / 2, z, z + h) for x, z, w, h, _ in W_]; lochwand(x0, x1, 0, .3, 0, ho, L, wm)
    KK(x0, x0 + .3, .3, d, 0, ho, wm, 0); KK(x1 - .3, x1, .3, d, 0, ho, wm, 0); KK(x0, x1, d - .2, d, 0, ho, wm, 0); KK(x0 + .3, x1 - .3, .3, d - .2, 2.75, 2.9, wm, 0)
    so = mat(hell(wall, .62), .9, noise=.12, noise_scale=5)
    for a, b in ((x0, -.63), (.63, x1)):
        KK(a - .0, b, -.035, 0, -.05, .42, so, .01)
    K((x0 + x1) / 2, -.03, H1 - .12, x1 - x0, .08, .13, mat(hell(wall, 1.12), .85)); K((x0 + x1) / 2, -.03, ho - .16, x1 - x0, .1, .15, WEISS)
    if i % 3 == 0:                                                                  # Eckquader
        for s, e in ((1, x0), (-1, x1)):
            for j in range(int((ho - .7) / .42)):
                b = .4 if j % 2 else .26; K(e + s * b / 2, -.012, .46 + j * .42, b, .05, .39, mat(hell(wall, 1.12), .85), .012)
    for x, z, w, h, eg in W_:
        fenster(x, z, w, h, 'leer' if fertig and key == (0, 1) and VIEW == 'm' else lampe(), sh, (i + int(x * 3) + eg) % 3 == 0)
    rh = dach(x0, x1, d, ho, roof, gie, wm)
    if gie:                                                                         # rundes Dachfenster
        cx = (x0 + x1) / 2; z = ho + rh * .36; P_ = [(math.cos(a), math.sin(a)) for a in [j / 24 * 6.28319 for j in range(24)]]
        VE([(cx + .42 * a, z + .42 * b) for a, b in P_], -.05, .02, WEISS); VE([(cx + .33 * a, z + .33 * b) for a, b in P_], -.065, 0, LICHT['warm'] if NACHT and RL.random() < .5 else AUS); K(cx, -.07, z - .33, .05, .03, .66, WEISS); K(cx, -.07, z - .025, .66, .03, .05, WEISS)
    tuerrahmen(WEISS if i % 2 else STEIN); q = x1 - .13 if i % 3 else x0 + .13
    RO([(q, -.1, ho - .2), (q, -.1, .12), (q, -.24, .04)], .045, ZINK)
    if fertig:
        fertig[1]()
    else:
        sch = LICHT['warm'] if NACHT and RL.random() < .55 else AUS; blatt(key, tc, stil, sch, '#ffc873')
        flur(.95, 2.1, R.choice(('#f6cf8c', '#f3b48a', '#cfe0b0', '#f2dca8', '#e8b6b0', '#a9d0cf')), '#b5763f', 'voll'); K(0, -.42, 0, .74, .42, .016, mat(R.choice(('#8a5a3a', '#4f5a78', '#7a3f3a')), 1, noise=.3, noise_scale=40))
        K(-.82, -.012, 1.5, .2, .025, .2, mat('#2f5f9c', .35), .006); text(str(abs(key[0]) + (2 if key[1] < 0 else 1)), *welt(-.82, -.03, 1.6), .14, '#fff6e2', rot=(90, 0, 0 if key[1] > 0 else 180), extrude=.003)
        K(.8, -.015, 1.14, .1, .03, .15, MESS, .006); B(.8, -.03, 1.22, .02, mat('#e2352c', .4), sub=2); brief(-.82, ('#c9463a', '#3f6fb0', '#e0b03a', '#4f8a5a')[i % 4]); wandlampe(.8, 1.75, NACHT and i % 2 == 0)
    for s, a in zip((-1, 1), kr):
        for j, u in enumerate(a):
            kram(u, s * (1.35 + .95 * j) if u in 'pk' else s * (1.75 + 1.1 * j), i + j)


# ================================================================ Boden
def pflaster(c, c2, fuge, b, h, off=.5, rauh=.85):
    m = bpy.data.materials.new('pf'); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = rauh
    tc, br, no, mx, bp = [nt.nodes.new('ShaderNode' + q) for q in ('TexCoord', 'TexBrick', 'TexNoise', 'Mix', 'Bump')]; br.offset = off
    for k, v in (('Color1', rgb(c)), ('Color2', rgb(c2)), ('Mortar', rgb(fuge)), ('Scale', 1), ('Mortar Size', .012), ('Mortar Smooth', .3), ('Brick Width', b), ('Row Height', h)):
        br.inputs[k].default_value = v
    no.inputs['Scale'].default_value = 2.2; mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .35
    L = nt.links.new; L(tc.outputs['Object'], br.inputs['Vector']); L(tc.outputs['Object'], no.inputs['Vector']); L(br.outputs['Color'], mx.inputs[6]); L(no.outputs[0], mx.inputs[7]); L(mx.outputs[2], p.inputs['Base Color'])
    bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .02; bp.invert = True; L(br.outputs['Fac'], bp.inputs['Height']); L(bp.outputs[0], p.inputs['Normal']); return m


gitter([-60, 60], [-40, -11.3, .3, 30], lambda x, y: -.12, mat('#4f8a3c', .95, noise=.3, noise_scale=1.5))
gitter([-60, 60], [-3.12, 0.32], lambda x, y: 0, pflaster('#c4b8a8', '#a99e96', '#6f6870', .6, .4)); gitter([-60, 60], [-11.32, -7.88], lambda x, y: 0, pflaster('#c4b8a8', '#a99e96', '#6f6870', .6, .4))
gitter([-60, 60], [-8, -7.55, -3.45, -3], lambda x, y: -.07, [pflaster('#8d8894', '#76727f', '#4f4c58', .17, .15), mat('#6d6c7c', .72, noise=.16, noise_scale=1.3, bump=.12)], lambda x, y: int(-7.55 < y < -3.45))
for y in (-3.06, -7.94):                                                            # Bordsteine
    for i in range(-45, 46):
        K(i * 1.0, y, -.2, .985, .16, .206, STEIN, .018)
for x in (-9.4, 11.8):                                                              # Gullys, Kanaldeckel
    K(x, -3.3, -.08, .5, .32, .018, EISEN); [K(x - .18 + i * .09, -3.3, -.066, .03, .26, .008, DUNKEL, 0) for i in range(5)]
Z(4.2, -5.6, -.075, .34, .014, EISEN, n=28); Z(4.2, -5.6, -.065, .27, .012, mat('#4a5068', .5, .4), n=28)

# ================================================================ Haeuser
#       Putz      Dach       Tuer      Stil      Laeden     St Giebel Kram
HA = [('#f0b9a0', '#8a4a3a', '#2f6f8f', 'glas', '#5f86a8', 1, 0, ('p', 'r')), ('#cfe0c4', '#c65a3a', '#d9822f', 'latten', None, 1, 1, ('b', 'k')),
      ('#f2dca4', '#5f6f9a', '#a83f4a', 'rund', '#3f8a7a', 1, 0, ('k', 'T')), ('#d5c6e6', '#7a4a4a', '#3f7f5a', 'feld', '#7a5aa8', 2, 1, ('t', 'p')),
      ('#f6e8cc', '#c65a3a', '#3f62b0', 'bogen', '#c2553f', 1, 0, ('r', 'k')), ('#a9cdd8', '#8a4a3a', '#e0a92f', 'glas', '#f3ead8', 1, 1, ('h', 'p')),
      ('#eec88a', '#5f6f9a', '#7a4fa0', 'latten', '#5a7a4a', 1, 0, ('pp', 'b')), ('#e8a894', '#6a4a4a', '#f0d9a8', 'rund', None, 2, 1, ('k', 't')),
      ('#dfe6ea', '#c65a3a', '#c2433a', 'feld', '#4a78b8', 1, 0, ('T', 'p')), ('#f4c9b8', '#5f6f9a', '#3f8a8f', 'bogen', '#a85a4a', 1, 1, ('p', 'r')),
      ('#bcd6b0', '#8a4a3a', '#8a4a2f', 'glas', '#f3ead8', 1, 0, ('b', 'k')), ('#f0dcc0', '#7a4a4a', '#d9607a', 'latten', '#6a9a8a', 1, 1, ('k', 'T')),
      ('#c4cfe8', '#c65a3a', '#e2783a', 'rund', '#4f5f98', 2, 0, ('r', 'p')), ('#f3d27a', '#6a4a4a', '#2f7f6f', 'feld', '#8a4a3a', 1, 0, ('p', 'h')),
      ('#e6bfd0', '#5f6f9a', '#5a6fc0', 'glas', None, 1, 1, ('t', 'k')), ('#d8d0b8', '#8a4a3a', '#b8402f', 'bogen', '#3f6f5a', 1, 0, ('k', 'b'))]
DREH = dict(m=0, d=5, t=5, a=5, n=10)[VIEW]; HA = HA[DREH:] + HA[:DREH]
if VIEW == 'n':
    HA = [(*c[:6], 1 - c[6], c[7][::-1]) for c in HA]
HAUPT = dict(m=('#a3bfcc', '#6a5a72', '#d8623c', 'feld', None, 1, 0, ('', '')), n=('#eaa88e', '#5a6a94', '#3568b0', 'glas', '#f3ead8', 1, 1, ('', ''))).get(VIEW, ('#f5cc74', '#c65a3a', '#2f8060', 'rund', '#3f8a66', 1, 0, ('', '')))
LIND = ('#f6d3a4', '#8a4a3a', '#7a55a8', 'bogen', '#9a78c4', 1, 0, ('', '')) if VIEW == 'm' else dict(d=('#f3c4a6', '#5f6f9a', '#b5483a', 'bogen', '#5f8fa8', 1, 0, ('', '')), n=('#cfd8ee', '#c65a3a', '#d98a2f', 'bogen', '#4f7f6f', 1, 0, ('', ''))).get(VIEW if VIEW == 'n' else 'd')
AMBW = VIEW == 'a'
VOLL = {'m': .5, 'a': .8, 'd': .6, 'n': .6, 't': 0}[VIEW]


def glasstoff():
    return mat('#bcd4ff', .05, alpha=.1)


def zimmer(x0, x1, d, wand_, boden, h=2.6):
    w = putz(wand_); KK(x0, x1, .3, d, -.1, 0, mat(boden, .55, wood=True)); KK(x0, x1, d, d + .08, 0, h, w); KK(x0 - .08, x0, .3, d, 0, h, w); KK(x1, x1 + .08, .3, d, 0, h, w); KK(x0, x1, .3, d, h, h + .1, mat('#f2ecdf', .9))
    KK(x0, x1, d - .03, d, 0, .12, WEISS); KK(x0, x0 + .03, .3, d, 0, .12, WEISS); KK(x1 - .03, x1, .3, d, 0, .12, WEISS)


HX0, HX1, HD = -3.75, 3.6, 3.7                                                      # Haupthaus, Zimmertiefe
HF = [(-2.35, 1.2), (2.4, 1.15)]                                                    # Fenster links, rechts (Mitte, Breite), z .92..2.22


def haupt():
    an = VIEW in 'dan'
    for i, (x, w) in enumerate(HF):
        rahmen(x, .92, w, 1.3); K(x, .1, .95, w - .08, .008, 1.24, glasstoff(), 0); drumherum(x, .92, w, 1.3, HAUPT[4], VIEW != 'm' and i == 0)
    zl, zr = (HX0 + .3, -1.3, HD), (1.3, HX1 - .3, HD)
    if VIEW == 'm':                                                                 # leer: Tapete mit hellen Bildflecken, Haken, nackte Birne
        for (a, b, d), t, fl in ((zl, '#8d7f86', ((-2.95, 1.25, .62, .8), (-2.0, 1.45, .42, .5), (-1.6, .95, .3, .38))), (zr, '#7f8f84', ((1.85, 1.3, .5, .64), (2.75, 1.15, .75, .95)))):
            zimmer(a, b, d, t, '#8a6a4e'); f = mat('#f7ead0', .9, emit=.10)
            for x, z, w, h in fl:
                K(x, d - .004, z, w, .012, h, f, 0); K(x, d - .015, z + h + .05, .014, .03, .014, EISEN, 0)
            K(a + .004, d - 1.2, 1.2, .012, .55, .7, f, 0); K(b - .004, d - 1.4, 1.3, .012, .45, .6, f, 0)
            x = (a + b) / 2; RO([(x, 2.1, 2.6), (x + .01, 2.1, 2.1)], .007, DUNKEL, 5); B(x + .01, 2.1, 2.04, .055, mat('#dfe6f4', .25), sub=2); Z(x + .01, 2.1, 2.08, .03, .07, WEISS, n=10)
            point(x, 1.5, 2.2, 26, '#c4ccff', .35)
        K(2.95, HD - .35, 0, .48, .42, .36, mat('#c9975e', .9, noise=.08))                 # ein vergessener Karton
    else:
        for (a, b, d), t, c in ((zl, '#f2c27a' if VIEW != 'n' else '#a9d0c4', '#e2674a'), (zr, '#9fc7c0' if VIEW != 'n' else '#f0cf9a', '#f0b24a')):
            zimmer(a, b, d, t, '#b5763f'); x = (a + b) / 2; v = mat(c, .95, noise=.1, noise_scale=9)
            for wx, w in HF:
                if a < wx < b:
                    for s in (-1, 1):
                        [K(wx + s * (w / 2 + .02 - j * .07), .36 - .02 * (j % 2), .8, .075, .03, 1.55, v, .01) for j in range(4)]
                    RO([(wx - w / 2 - .15, .37, 2.36), (wx + w / 2 + .15, .37, 2.36)], .014, MESS, 6)
            K(x, d - .03, 1.3, .8, .04, .6, mat('#8a5a33', .6)); K(x, d - .055, 1.35, .7, .02, .5, mat('#7fb6d9', .8), 0); B(x + .14, d - .06, 1.68, .08, mat('#ffe9a0', .8), (1, .1, 1), sub=2)
            K(x, d - .3, 0, 1.4, .5, .42, mat(c, .9), .05); K(x, d - .12, .4, 1.4, .18, .42, mat(c, .9), .06)                           # Sofa
            q = b - .3; Z(q, d - .5, 0, .02, 1.45, EISEN, n=8); Z(q, d - .5, 1.4, .2, .28, mat('#ffe2a8', .7, emit=1.7 if NACHT else .2), .13, 18)
            K(a + .16, 1.9, 0, .3, 1.0, 1.7, mat('#a86a3a', .6, wood=True)); [K(a + .32, 1.5 + j * .09, .95, .03, .075, .28, mat(('#e2453a', '#3f7fb0', '#f0b93a', '#4f9a5a')[j % 4], .7), .004) for j in range(9)]
            point(x, 1.7, 2.1, 125 if NACHT else 60, '#ffc678' if NACHT else '#fff0d8', .25)
    blatt((0, 1), HAUPT[2], HAUPT[3], LICHT['warm'] if an else mat('#33447e', .12, emit=.12) if VIEW == 'm' else AUS, None if VIEW == 't' else '#9fb4ff' if VIEW == 'm' else '#ffcb80', 10 if VIEW == 'm' else 46)
    flur(1.12, HD - .3, dict(m='#8f8a96', n='#f2d6b4').get(VIEW, '#f8d79a'), '#a8703f', dict(m='leer', n='kisten').get(VIEW, 'voll'))
    if VIEW != 'm':
        K(0, -.45, 0, .8, .46, .02, mat('#8a5a3a', 1, noise=.3, noise_scale=40), .008); wandlampe(-.9, 1.82, NACHT); topf(-1.35, -.34, 1.2, 1)
        if NACHT:
            point(*welt(-.9, -.42, 1.72), 14, '#ffce86', .08)
        rad(2.75, -.34, '#e2453a') if VIEW == 'n' else tonne(3.15, -.42, '#4f6fa8', 3)
        if VIEW != 'n':
            topf(1.75, -.34, 1.05); brief(-1.45 + .0, '#c9463a') if False else None
        K(-.9, -.012, 1.36, .22, .025, .22, mat('#2f5f9c', .35), .006); text('1' if VIEW != 'n' else '4', -.9, -.03, 1.47, .15, '#fff6e2', extrude=.003)
    else:
        wandlampe(-.9, 1.82, False); K(-.9, -.012, 1.36, .22, .025, .22, mat('#2f5f9c', .35), .006); text('3', -.9, -.03, 1.47, .15, '#fff6e2', extrude=.003)
        for x, y, s in ((-1.55, -.36, .42), (-1.52, -.38, .3)):                      # zwei Kartons bleiben stehen
            K(x, y, 0 if s > .4 else .4, s, s, s * .9, mat('#c9975e', .9, noise=.08)); K(x, y - s / 2 - .003, .1 if s > .4 else .44, .07, .012, s * .6, mat('#e8d2a0', .5), 0)


def lindner():
    """Zimmer hinter dem Fenster: vom Haus aus Mitte x -2.6 (Welt 1.0)"""
    m = -2.6; a, b, d = m - 1.5, m + 1.35, 3.6; T_ = '#e9b8a8' if VIEW == 'm' else '#c4d8c0'; zimmer(a, b, d, T_, '#a8703f'); drumherum(m, 1.15, 1.3, 1.2, LIND[4])
    for i in range(10):                                                             # Streifentapete mit Tupfen
        x = a + .14 + i * .29; K(x, d - .003, .12, .11, .008, 2.46, mat(hell(T_, 1.14), .9), 0); [B(x + .145, d - .006, .45 + j * .36 + (i % 2) * .18, .028, mat('#c9566e', .9), (1, .2, 1), sub=1) for j in range(6)]
    for s in (-1, 1):
        K(m + s * .675, .1, 1.15, .05, .1, 1.2, WEISS)
        [K(m + s * (.62 + .1 - j * .07), .42 - .02 * (j % 2), .95, .075, .03, 1.5, mat('#fff1dc', .95), .01) for j in range(4)]        # Gardine
    K(m, .1, 1.151, 1.28, .094, .035, WEISS); K(m, .1, 2.314, 1.28, .094, .035, WEISS); K(m, .42, 2.4, 1.75, .06, .1, mat('#fff1dc', .95))
    hz = mat('#8a5230', .55, wood=True); x = m - .35                                 # Bett laengs der Rueckwand
    K(x, d - .5, .18, 1.95, .92, .16, hz, .02); K(x - .98, d - .5, 0, .07, .98, 1.05, hz, .03); K(x + .98, d - .5, 0, .07, .98, .7, hz, .03); K(x, d - .5, .34, 1.88, .88, .2, mat('#fdf6ea', .95), .05); K(x - .68, d - .5, .53, .42, .7, .16, mat('#ffffff', .95), .07)
    for i in range(6):
        for j in range(4):
            K(x - .3 + i * .21, d - .83 + j * .22, .5, .205, .215, .075, mat(('#a884d0', '#f0c0cc', '#8fb8c8', '#f6dfa8')[(i + j * 2) % 4], .95), .018)
    q = m + 1.05; K(q, d - .3, 0, .42, .42, .58, hz, .02); Z(q, d - .3, .58, .06, .2, mat('#5f8fa8', .5), .04, 14); Z(q, d - .3, .78, .17, .22, mat('#ffe2a8', .7, emit=2.0 if NACHT else .2), .1, 18)
    for u, z, w, h, c in ((m - .75, 1.45, .5, .62, '#7fa6c8'), (m + .05, 1.55, .36, .42, '#e8b46a'), (m + .62, 1.42, .3, .38, '#8fb07a')):
        K(u, d - .03, z, w, .04, h, mat('#c99a3e', .4, .4)); K(u, d - .055, z + .045, w - .09, .02, h - .09, mat('#fbf3e0', .9), 0); B(u, d - .062, z + h * .5, w * .24, mat(c, .9), (1, .1, 1.25), sub=2)
    K(a + .2, 1.6, 0, .36, .9, .82, hz, .015); Z(a + .2, 1.45, .82, .05, .16, mat('#5f8fa8', .5), .08, 12); B(a + .2, 1.45, 1.1, .14, LAUB[1], laub=True, sub=2); Z(a + .2, 1.85, .82, .09, .12, mat('#d9713f', .7), n=12)
    point(*welt(m + .5, 1.5, 2.35), 62 if NACHT else 110, '#ffc678' if NACHT else '#fff0d8', .25)
    for s in (-1, 1):                                                               # zwei Fluegel, gehen nach innen auf
        n = Netz(); WO.append(n); ort.M_.append(Matrix.Identity(4)); e = -s; W = .645
        for u in (.03, W - .03):
            K(e * u, 0, .035, .06, .045, 1.13, WEISS)
        for z, h in ((.035, .06), (1.105, .06), (.72, .03)):
            K(e * W / 2, 0, z + .001, W - .01, .041 if h > .04 else .03, h, WEISS)
        K(e * W / 2, 0, .06, W - .08, .006, 1.06, glasstoff(), 0); B(e * (W - .04), .04, .55, .02, MESS, (1, 1, 2), sub=2) if s < 0 else None
        ort.M_.pop(); WO.pop(); o = n.bau('fluegel'); o.location = welt(m + s * .65, .1, 1.15); o.rotation_euler = (0, 0, math.pi); FEN[s] = o
    blatt((-1.6, -1), LIND[2], LIND[3], LICHT['warm'] if NACHT else AUS, '#ffc873', 60); flur(.95, 2.3, '#e8c8dc' if VIEW == 'm' else '#f2dca8', '#a8703f', 'voll')
    K(0, -.45, 0, .8, .46, .016, mat('#7a55a8', 1, noise=.3, noise_scale=40)); topf(.95, -.33, 1.1); topf(-.95, -.33, .9); wandlampe(.85, 1.8, False); bank(-2.6, -.38, '#8a5a9a'); brief(1.5, '#8a5ac0')


gr = [-31.8, -24.6, -17.3, -10.4, HX0, HX1, 10.7, 17.2, 24.4, 31.6]                  # Hausgrenzen unsere Seite; dazwischen stehen die Tueren -28..28
gf = [-31.6, -24.3, -17.6, -10.6, -5.1, 2.7, 10.5, 17.6, 24.5, 31.9]
LUECKE = {-10.4: .8, 17.2: .9, -24.6: .7}; LUECKF = {-10.6: .9, 10.5: .8, 24.5: .7}
for j, dx in enumerate(range(-28, 29, 7)):
    a, b = gr[j] + LUECKE.get(gr[j], 0) / 2, gr[j + 1] - LUECKE.get(gr[j + 1], 0) / 2
    with ort(dx, 0):
        if dx == 0:
            haus(a, b, HAUPT, 1, (0, 1), 0 if VIEW == 'm' else VOLL, ([(x - w / 2, x + w / 2, .92, 2.22) for x, w in HF], haupt))
        else:
            haus(a - dx, b - dx, HA[(j if dx < 0 else j - 1)], j, (dx, 1), VOLL)
    a, b = gf[j] + LUECKF.get(gf[j], 0) / 2, gf[j + 1] - LUECKF.get(gf[j + 1], 0) / 2; tx = -1.6 if dx == 0 else dx
    with ort(tx, -11, 0, 180):
        if dx == 0:
            haus(tx - b, tx - a, LIND, 2, (tx, -1), VOLL, ([(-3.25, -1.95, 1.15, 2.35)], lindner))
        else:
            haus(tx - b, tx - a, HA[8 + (j if dx < 0 else j - 1)], j + 1, (tx, -1), VOLL)
for L_, y in ((LUECKE, .5), (LUECKF, -11.5)):                                       # Gartentuerchen in den Luecken, dahinter Gruen
    for x, w in L_.items():
        for i in range(int(w / .12)):
            K(x - w / 2 + .07 + i * .12, y, 0, .08, .03, 1.15, WEISS)
        K(x, y, .3, w, .04, .07, WEISS); K(x, y, .85, w, .04, .07, WEISS); hecke(x - w / 2, x + w / 2, y * 1.0 + (5.5 if y > 0 else -5.5), 2.2, .5)

# ---------- Strassenenden, Laternen, Baeume
for x, y, rot, i in ((47, -12, -90, 3), (47, -4.5, -90, 9), (47, 3, -90, 12)):       # rechts schliesst eine Querreihe ab
    with ort(x, y, 0, rot):
        haus(-3.4, 3.4, HA[i], i, (x, y), VOLL)
for x, y, h, s in ((-40, 3, 6.5, 1.7), (-44, -6, 7, 1.9), (-40, -14, 6.2, 1.7), (-50, 1, 7.5, 2), (-50, -12, 7, 2), (38, 4, 6, 1.5), (38, -15, 6, 1.5), (-10.4, 9, 8.6, 1.8), (17.2, 9, 8, 1.7), (3.6, 10, 9.6, 2), (-24, 9, 8, 1.8), (-10.6, -20, 8.6, 1.9), (10.5, -20, 8.8, 1.9), (-3, -21, 9.6, 2), (24, -20, 8, 1.7), (-19, -21, 9, 1.8)):
    baum(x, y, h, s)
LAT = [(-24.4, -2.72), (-10.4, -2.72), (3.95, -2.72), (17.2, -2.72), (30.8, -2.72), (-17.5, -8.28), (-3.6, -8.28), (10.6, -8.28), (24.4, -8.28)]
for x, y in LAT:
    Z(x, y, 0, .06, 3.0, mat('#2f3550', .6)); Z(x, y, 0, .13, .3, mat('#2f3550', .6), .07); B(x, y, 3.15, .2, mat('#fff1b8', emit=5 if NACHT else .6)); Z(x, y, 3.3, .22, .12, mat('#2f3550', .6), .03)
    if NACHT and abs(x) < 26:
        point(x, y, 2.88, 210 if VIEW != 'a' else 110, '#ffce86', .22)
AMPEL = {}
if VIEW == 'm':                                                                     # Fussgaengerampel mit Zebrastreifen auf dem Weg vom Bach (07)
    for i in range(8):
        K(-13.0, -3.75 - i * .56, -.075, 2.4, .34, .012, mat('#e8e6e0', .8), .002)
    for y, dr in ((-2.7, 0), (-8.3, 180)):
        with ort(-11.6, y, 0, dr):
            Z(0, 0, 0, .05, 2.6, EISEN); K(0, -.02, 2.0, .26, .2, .62, DUNKEL, .02)
            for f, z, c in (('rot', 2.46, '#ff3b2e'), ('gruen', 2.16, '#3fe070')):
                Z_ = Netz(); WO.append(Z_)
                for s in (-1, 1):
                    B(0, -.02 + s * .1, z, .1, mat(c, .4, emit=3.2), (1, .3, 1), sub=2)
                B(-.13, -.02, z, .1, mat(c, .4, emit=3.2), (.3, 1, 1), sub=2); B(.13, -.02, z, .1, mat(c, .4, emit=3.2), (.3, 1, 1), sub=2)
                WO.pop(); AMPEL.setdefault(f, []).append(Z_.bau('ampel_' + f))
    x = 22.0                                                                        # Umzugslaster, Heck zu uns
    with ort(x, -5.45):
        P_, P2 = mat('#f3e3c0', .7, noise=.05), mat('#3f7f9a', .6); K(3.0, 0, .95, 6.0, 2.4, 2.65, P_, .05); K(3.0, 0, .95, 6.03, 2.43, .32, P2, .03); K(3.0, 0, .62, 6.0, 1.0, .33, DUNKEL); K(7.1, 0, .6, 1.9, 2.25, 1.9, P2, .16); K(7.75, 0, 1.55, .7, 2.0, .8, mat('#22305a', .1), .05)
        for s in (-1, 1):
            K(7.0, s * 1.12, 1.6, .9, .05, .7, mat('#22305a', .1), .02)
            for u in (1.2, 2.3, 7.0):
                V = [(u + .46 * math.cos(q), .39 + .46 * math.sin(q)) for q in [i / 24 * 6.28319 for i in range(24)]]; VE(V, s * 1.18 - .14, s * 1.18 + .02, DUNKEL); VE([(u + (p - u) * .5, .39 + (z - .39) * .5) for p, z in V], s * 1.18 - .1, s * 1.18 + .035, ZINK)
            K(-.03, s * .92, .68, .07, .42, .2, DUNKEL); K(-.07, s * .92, .7, .04, .36, .16, mat('#ff2a1e', .4, emit=5.5)); K(-.02, s * .02 + s * .57, 1.32, .03, 1.1, 2.2, mat('#fdf0d2', .7), .012); RO([(-.05, s * .1, 1.4), (-.05, s * .1, 3.4)], .018, ZINK, 6)
            point(*welt(-.5, s * .9, .75), 26, '#ff3020', .12)
        K(-.06, 0, .5, .1, 2.2, .12, EISEN)
    text('@alis.clips_22', x + 3, -5.45 - 1.215, 2.5, .62, '#c2433a', rot=(90, 0, 0), extrude=.004); text('@alis.clips_22', x + 3, -5.45 + 1.215, 2.5, .62, '#c2433a', rot=(90, 0, 180), extrude=.004); text('22', x - .04, -5.45, 2.65, .95, '#c2433a', rot=(90, 0, -90), extrude=.004)
N.bau('strasse')
huegelring(75, 125, 9, '#5f9a5a' if not NACHT else '#3a5f7a', 3, -1)

# ================================================================ Klingel: rechts neben der Tuer, Mitte (.95, -.03, 1.22), Platte 16 x 24 cm, Knopf 7 cm
KM = mat('#f7c64a', .3, .45)
KL = (.95, -.03, 1.22)
box(.95, -.008, 1.085, .186, .02, .27, mat('#8a5a24', .5, .4), .008); box(.95, -.022, 1.10, .16, .026, .24, KM, .011, seg=4); box(.95, -.0345, 1.113, .136, .006, .214, mat('#ffd76a', .3, .45), .003)
cyl(.95, -.040, 1.22 - .008, .047, .016, mat('#c98a24', .3, .6), rot=(90, 0, 0), bevel=.004, seg=64); cyl(.95, -.046, 1.22 - .006, .0385, .012, mat('#4a1a18', .6), rot=(90, 0, 0), seg=64)
KNOPF = ball(.95, -.048, 1.22, .035, mat('#f0281e', .22, emit=.12), (1, .42, 1), sub=5)
for sx in (-1, 1):
    for sz in (-1, 1):
        ball(.95 + sx * .062, -.037, 1.22 + sz * .101, .0062, mat('#b87a20', .35, .5), (1, .5, 1), sub=3); box(.95 + sx * .062, -.0405, 1.2193 + sz * .101, .008, .001, .0014, DUNKEL, 0, 0)
box(.95, -.038, 1.122, .1, .006, .032, mat('#fff6e0', .6), .002)
if VIEW != 'm':
    text(dict(n='MIRA').get(VIEW, 'DU'), .95, -.0415, 1.1375, .022, '#3a2a30', extrude=.0005)
G_ = [(-.018, 0), (.018, 0), (.0135, .008), (.012, .02), (.006, .028), (-.006, .028), (-.012, .02), (-.0135, .008)]     # kleine Glocke ueber dem Knopf
prism(G_, .003, mat('#8a4a18', .5), (.95, -.0385, 1.287)); ball(.95, -.0385, 1.2845, .0045, mat('#8a4a18', .5), sub=2)
if NACHT:
    point(.75, -.75, 1.75, 5.5, '#ffd79a', .12)

# ================================================================ Zustand
AUF = 98


def zustand(haupt=None, lindner=None, fenster=0, nachbar=None, ampel='rot'):
    """Tueren und Fluegel stellen (Grad). Ohne Angabe: in Ansicht a alles offen, sonst alles zu. nachbar = {(x, seite): grad}, seite 1 = unsere, -1 = gegenueber"""
    g = AUF if VIEW == 'a' else 0; W = {k: g for k in TUER}; W.update(nachbar or {})
    if haupt is not None:
        W[0, 1] = haupt
    if lindner is not None:
        W[-1.6, -1] = lindner
    for k, w in W.items():
        t = TUER[k]; t['ob'].rotation_euler = (0, 0, t['dreh'] + math.radians(w))
        for l in t['licht']:
            l.hide_render = w < 8
    for s, o in FEN.items():
        o.rotation_euler = (0, 0, math.pi - s * math.radians(fenster))
    for f, L in AMPEL.items():
        for o in L:
            o.hide_render = f != ampel


zustand()
EX = 0
if VIEW == 'a':
    himmelrund([(0, '#f09a8a'), (.07, '#c884a8'), (.2, '#6f6cc0'), (.5, '#3a469c'), (1, '#283482')], .68); bl._sun((52, 0, -28), 1.1, '#b9c0ff', 2.5); bl._sun((50, 0, 160), .5, '#c0a8ff', 4); EX = .3
elif NACHT:
    himmelrund([(0, '#7a86d0'), (.12, '#4a5fb8'), (.5, '#2c3f94'), (1, '#223078')], 1.0); bl._sun((52, 0, -28), 1.7, '#b9c9ff', 2.5); bl._sun((50, 0, 160), 1.3, '#b4bcff', 4); EX = .34
else:
    bl._sun((50, 0, 160), 1.5, '#dce8ff', 12); Z_ = sonne(42, (.55, .84), 4.0, '#fff0d0', .35); himmelrund([(0, '#e4f5ff'), (.12, '#b0dfff'), (.5, '#52a9f2'), (1, '#3f92e2')], .85, Z_, '#fff2c4', 90, .75); wolken([(30, 130, 44, 11), (-50, 125, 48, 12), (-120, 10, 40, 10), (40, -130, 46, 12)], k=.5)
if NACHT:                                                                           # Sterne rundum, ein Netz
    S_ = Netz(); WO.append(S_); m = mat('#fff6d8', emit=1.5)
    for i in range(220):
        a, e = RL.uniform(0, 6.283), RL.uniform(.14, 1.1); B(math.cos(a) * math.cos(e) * 200, math.sin(a) * math.cos(e) * 200, math.sin(e) * 200, RL.uniform(.16, .36), m, sub=1)
    WO.pop(); licht_egal(S_.bau('sterne'))
AN = {'tuer': (0, 0, 0), 'klingel': KL, 'du': (.75, -1.0, 0), 'drin': (0, .9, 0), 'bach': (-30, -1.5, 0), 'lindner': (1.0, -11.5, .25), 'lindnerfenster': (1.0, -11, 1.75), 'lindnertuer': (-1.6, -11, 0), 'laster': (22, -5.45, 0),
      'handschuh': (-5.0, -1.5, 0), 'ampel': (-13, -2.6, 0), 'laterne': (3.95, -2.72, 0)}
AN.update({'n%s%d' % ('m' if x < 0 else 'p', abs(x)): (x, 0, 0) for x in range(-28, 29, 7) if x}); AN.update({'g%s%d' % ('m' if x < 0 else 'p', abs(x)): (x, -11, 0) for x in range(-28, 29, 7) if x})
AN.update({'reihe%d' % i: (12 - 2 * i, -2, 0) for i in range(13)})
camera((3.4, -3.4, 1.5), (.4, -.4, 1.15), 30)
if __name__ == '__main__':
    render('e18_strasse', VIEW, AN, exposure=EX)
