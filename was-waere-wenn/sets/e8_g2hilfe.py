"""Folge 8, Kulissen Gruppe 2: gemeinsame Helfer fuer e8_gondel, e8_strasse, e8_klasse, e8_wartezimmer, e8_garten, e8_kueche. Keine eigene Kulisse.
  Netz()                 sammelt viele einfache Flaechen je Material zu einem Objekt (ganze Stadt = ein Objekt)
  kahl(x, y, h)          kahler Baum aus Aesten, auf Wunsch mit ein paar gelben Blaettern
  laub(x0, y0, x1, y1)   Blaetter auf dem Boden
  riesenrad(...)         Riesenrad von weitem (fertig oder im Aufbau mit Kran)
  wasserturm(...)        der Wasserturm der Stadt (34 m, blaue Kappe)
  F(name, {...})         Fahrten rechnen (wie e7_g2hilfe.fahrten). Probe mit Testfiguren: E7_PROBE=<ordner> ...
Testfigur: (x, y, z, hoehe, blick, farbe[, sitzhoehe])"""
import bpy, bmesh, math, os, random, sys
import bl
from bl import mat, box, ball, cyl, tube, prism, rgb, M, ROOT, Vector
from e7_g2hilfe import quelle, himmel, sonnen_weg, kopie, verschmelzen, fahrten as F  # noqa: F401
import e7_g2hilfe as _g7

LAUB = ('#d99a2e', '#c9772c', '#e2b23c', '#b8562c', '#a8783c', '#d0632f')
RADFARBEN = ('#e2453a', '#2f8fdc', '#f2b632', '#37a86b', '#ff8a3c', '#a05fc8')
DU, EDDA = (1.70, '#1f7d72'), (1.54, '#ff8a1f')


def misch(a, b, k):
    a, b = a.lstrip('#'), b.lstrip('#')
    return '#' + ''.join('%02x' % round(int(a[i:i + 2], 16) * (1 - k) + int(b[i:i + 2], 16) * k) for i in (0, 2, 4))


class Netz:
    """Viele Vielecke zu einem Objekt. m = Material oder Farbe."""
    def __init__(s, glatt=False):
        s.v, s.f, s.mi, s.ms, s.nr, s.glatt = [], [], [], [], {}, glatt

    def _m(s, m):
        m = M(m)
        if m not in s.nr:
            s.nr[m] = len(s.ms); s.ms.append(m)
        return s.nr[m]

    def poly(s, pts, m):
        n = len(s.v)
        s.v += [tuple(p) for p in pts]
        s.f.append(tuple(range(n, n + len(pts))))
        s.mi.append(s._m(m))

    def netz(s, V, FF, m):
        n, i = len(s.v), s._m(m)
        s.v += [tuple(p) for p in V]
        s.f += [tuple(n + q for q in f) for f in FF]
        s.mi += [i] * len(FF)

    def quader(s, x, y, z, sx, sy, sz, m, rot=0, deckel=None):
        a = math.radians(rot); ca, sa = math.cos(a), math.sin(a)
        V = [(x + dx * sx * ca - dy * sy * sa, y + dx * sx * sa + dy * sy * ca, z + dz * sz) for dz in (0, 1) for dx, dy in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))]
        s.netz(V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)] + ([(4, 5, 6, 7)] if deckel is None else []) + [(3, 2, 1, 0)], m)
        if deckel is not None:
            s.poly(V[4:], deckel)

    def kugel(s, x, y, z, r, m, scale=(1, 1, 1), sub=1, lumpy=0, _p={}):
        k = (sub, lumpy)
        if k not in _p:
            bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
            r0 = random.Random(5)
            _p[k] = ([tuple(v.co * (1 + (r0.uniform(-lumpy, lumpy) if lumpy else 0))) for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces]); bm.free()
        V, FF = _p[k]
        s.netz([(x + v[0] * r * scale[0], y + v[1] * r * scale[1], z + v[2] * r * scale[2]) for v in V], FF, m)

    def dreh(s, x, y, prof, m, seg=16):
        """Drehkoerper: prof = [(r, z), ...] von unten nach oben."""
        V = [(x + r * math.cos(i / seg * 6.2832), y + r * math.sin(i / seg * 6.2832), z) for r, z in prof for i in range(seg)]
        s.netz(V, [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i) for j in range(len(prof) - 1) for i in range(seg)], m)

    def fertig(s):
        me = bpy.data.meshes.new('netz')
        me.from_pydata(s.v, [], s.f)
        for m in s.ms:
            me.materials.append(m)
        me.polygons.foreach_set('material_index', s.mi)
        if s.glatt:
            me.polygons.foreach_set('use_smooth', [True] * len(s.f))
        me.update()
        o = bpy.data.objects.new('netz', me)
        bpy.context.scene.collection.objects.link(o)
        return o


def _stange(N, a, b, r0, r1, m, seg=6):
    """Kegelstumpf von a nach b in ein Netz."""
    a, b = Vector(a), Vector(b)
    d = (b - a).normalized(); u = d.orthogonal().normalized(); w = d.cross(u)
    V = [tuple(p + (u * math.cos(i / seg * 6.2832) + w * math.sin(i / seg * 6.2832)) * r) for p, r in ((a, r0), (b, r1)) for i in range(seg)]
    N.netz(V, [(i, (i + 1) % seg, seg + (i + 1) % seg, seg + i) for i in range(seg)], m)


def kahl(x, y, h=4.5, r=.13, c='#7a5638', blatt=0, z=0, seed=0, farben=LAUB, tiefe=5, gab=.42, blattr=.07):
    """Kahler Baum. blatt = Anzahl haengen gebliebener Blaetter."""
    R = random.Random(seed or int(x * 91 + y * 17 + h * 100))
    N, enden = Netz(True), []
    m = mat(c, .9, noise=.25, noise_scale=9)

    def ast(p, d, L, r, n):
        q = p + d * L
        _stange(N, p, q, r, r * .72, m, 8 if n > 3 else 6 if n > 1 else 4)
        N.kugel(q.x, q.y, q.z, r * .74, m)
        if n < 3:
            enden.append((p + q) / 2)
        if n == 0:
            enden.append(q); return
        for i in range(3 if n > 1 else 2):
            a = i * 2.1 + R.random() * 1.4 + n
            u = d.orthogonal().normalized(); w = d.cross(u)
            e = (d + (u * math.cos(a) + w * math.sin(a)) * R.uniform(gab, gab * 1.75) + Vector((0, 0, .12))).normalized()
            ast(q, e, L * R.uniform(.62, .82), r * .66, n - 1)
    ast(Vector((x, y, z - .05)), Vector((R.uniform(-.05, .05), R.uniform(-.05, .05), 1)).normalized(), h * .34, r, tiefe - 1)
    N.fertig()
    if blatt:
        B = Netz()
        for i in range(blatt):
            p = R.choice(enden); _blatt(B, p.x + R.uniform(-.12, .12), p.y + R.uniform(-.12, .12), p.z + R.uniform(-.14, .06), blattr * R.uniform(.8, 1.3), mat(R.choice(farben), .8), R, 1.2)
        B.fertig()
    return enden


def _blatt(N, x, y, z, r, m, R=random, kipp=.35):
    """Ein Blatt (Raute mit Knick)."""
    a = R.random() * 6.283; ca, sa = math.cos(a), math.sin(a)
    k1, k2 = R.uniform(-kipp, kipp), R.uniform(-kipp, kipp)
    P = [(-1, 0), (-.25, -.62), (.45, -.5), (1.05, 0), (.45, .5), (-.25, .62)]
    N.poly([(x + (p * ca - q * sa) * r, y + (p * sa + q * ca) * r, z + r * (p * k1 + q * k2 + .18 * abs(q))) for p, q in P], m)


def laub(x0, y0, x1, y1, n=300, r=.055, z=.012, farben=LAUB, frei=(), seed=3, dicht=None):
    """Lose Blaetter auf dem Boden. frei = [(x, y, radius)], dicht = (x, y, streuung) sammelt sie dort."""
    R, N = random.Random(seed), Netz()
    ms = [mat(c, .85) for c in farben]
    for _ in range(n):
        if dicht:
            x, y = R.gauss(dicht[0], dicht[2]), R.gauss(dicht[1], dicht[2])
        else:
            x, y = R.uniform(x0, x1), R.uniform(y0, y1)
        if any((x - a) ** 2 + (y - b) ** 2 < c * c for a, b, c in frei):
            continue
        _blatt(N, x, y, z + R.uniform(0, .02), r * R.uniform(.7, 1.35), R.choice(ms), R)
    return N.fertig()


def laubhaufen(x, y, r=.8, h=.5, n=1500, seed=4, blattr=.07):
    """Dichter Laubhaufen: Kern und viele Blaetter obenauf."""
    R, N = random.Random(seed), Netz()
    ball(x, y, 0, 1, mat('#a8652c', .95, noise=.3, noise_scale=9), (r * .93, r * .8, h * .93), lumpy=.1)
    ms = [mat(c, .85) for c in LAUB]
    for _ in range(n):
        a, q = R.random() * 6.283, math.sqrt(R.random())
        q2 = q * R.uniform(.96, 1.12)
        z = h * math.sqrt(max(0, 1 - q * q)) * R.uniform(.96, 1.05)
        _blatt(N, x + math.cos(a) * r * q2, y + math.sin(a) * r * .87 * q2, max(.015, z), blattr * R.uniform(.7, 1.4), R.choice(ms), R, .8)
    return N.fertig()


def wasserturm(x, y, z=0, s=1.0, licht=False, dunst=None, k=0):
    """34 m hoch: Schaft aus Ziegeln, heller Kessel, blaue Kappe. Vorderseite -y."""
    f = lambda c: misch(c, dunst, k) if dunst else c
    N = Netz(True)
    N.dreh(x, y, [(4.3 * s, z), (4.2 * s, z + 1.2 * s), (3.4 * s, z + 1.3 * s), (3.0 * s, z + 19 * s)], mat(f('#c9704e'), .9, noise=.12, noise_scale=.8), 28)
    for h in (6.5, 12.5):
        N.dreh(x, y, [(3.35 * s, z + h * s), (3.5 * s, z + h * s + .1 * s), (3.5 * s, z + (h + .6) * s), (3.2 * s, z + (h + .7) * s)], mat(f('#f3dcb4'), .8), 28)
    N.dreh(x, y, [(3.0 * s, z + 18.6 * s), (5.3 * s, z + 21.2 * s), (5.5 * s, z + 21.4 * s)], mat(f('#a8573c'), .9), 32)
    N.dreh(x, y, [(5.5 * s, z + 21.4 * s), (5.6 * s, z + 21.5 * s), (5.6 * s, z + 27.6 * s), (5.4 * s, z + 27.7 * s)], mat(f('#fbefd6'), .8), 32)
    N.dreh(x, y, [(5.66 * s, z + 24.0 * s), (5.7 * s, z + 24.1 * s), (5.7 * s, z + 24.9 * s), (5.66 * s, z + 25 * s)], mat(f('#e8a23c'), .8), 32)
    N.dreh(x, y, [(6.2 * s, z + 27.4 * s), (6.2 * s, z + 27.8 * s), (5.2 * s, z + 29.6 * s), (3.2 * s, z + 31.3 * s), (1.1 * s, z + 32.2 * s), (.9 * s, z + 33.0 * s), (.15 * s, z + 34 * s), (.05 * s, z + 35.4 * s)], mat(f('#2f78c4'), .5), 32)
    N.fertig()
    W = Netz()
    g = mat('#ffd98a', emit=1.7) if licht else mat(f('#5a6f9a'), .3)
    for i in range(12):
        a = -math.pi + i / 11 * math.pi
        r = 5.63 * s
        c, d = math.cos(a), math.sin(a)
        W.poly([(x + c * r - d * u * s, y + d * r + c * u * s, z + v * s) for u, v in ((-.42, 22.1), (.42, 22.1), (.42, 23.5), (-.42, 23.5))], g)
    for h in (3.0, 8.6, 14.6):
        r = (3.42 - .02 * h) * s
        W.poly([(x + u * s, y - r, z + (h + v) * s) for u, v in ((-.4, 0), (.4, 0), (.4, 1.6), (-.4, 1.6))], g)
    W.fertig()


def riesenrad(x, y, z=0, r=20.5, nabe=22, rot=0, fertig=True, lichter=False, dunst=None, k=0, kran=True, dick=1.0):
    """Das Riesenrad der Folge von weitem (Nabe 22 m hoch, 24 Gondeln in sechs Farben). fertig=False: obere Boegen, Speichen und die meisten Gondeln fehlen noch, daneben ein Kran mit gelber Gondel am Haken."""
    f = lambda c: misch(c, dunst, k) if dunst else c
    a0 = math.radians(rot); ca, sa = math.cos(a0), math.sin(a0)
    P = lambda u, v, h: (x + u * ca - v * sa, y + u * sa + v * ca, z + h)
    N, W, G = Netz(True), mat(f('#f6f1e6'), .5), mat(f('#e0a93a'), .5)
    da = lambda w: fertig or not (28 < (w % 360) < 152)                     # Winkel ab +x, im Bau fehlt oben ein Stueck
    n = 72
    for v in (-1.3, 1.3):
        for i in range(n):
            w0, w1 = i / n * 360, (i + 1) / n * 360
            if da(w0) and da(w1):
                p, q = [(math.cos(math.radians(w)), math.sin(math.radians(w))) for w in (w0, w1)]
                _stange(N, P(p[0] * r, v, nabe + p[1] * r), P(q[0] * r, v, nabe + q[1] * r), .24 * dick, .24 * dick, W)
                _stange(N, P(p[0] * r * .82, v, nabe + p[1] * r * .82), P(q[0] * r * .82, v, nabe + q[1] * r * .82), .13 * dick, .13 * dick, G)
        for i in range(24):
            w = i * 15 + 7.5
            if da(w):
                p = (math.cos(math.radians(w)), math.sin(math.radians(w)))
                _stange(N, P(0, v, nabe), P(p[0] * r, v, nabe + p[1] * r), .11 * dick, .11 * dick, W)
        for s in (-1, 1):
            _stange(N, P(s * 9.5, v * 2.6, 0), P(0, v * 1.7, nabe + .6), .55, .42, mat(f('#2f6fbf'), .5), 10)
        _stange(N, P(-6.2, v * 2.3, 8), P(6.2, v * 2.3, 8), .25, .25, mat(f('#2f6fbf'), .5))
    _stange(N, P(0, -3, nabe), P(0, 3, nabe), .9, .9, mat(f('#e2453a'), .5), 14); N.kugel(*P(0, -3.1, nabe), 1.0, mat(f('#ffd23e'), .4), sub=2)
    N.quader(*P(0, 0, 0), 24, 9, .9, mat(f('#8a6a4a'), .9), rot)

    def gondel(u, v, h, c):
        c = mat(f(c), .5)
        N.dreh(*P(u, v, 0)[:2], [(.7, z + h - 1.9), (1.2, z + h - 1.6), (1.25, z + h - .9), (1.2, z + h - .85)], c, 12)
        N.dreh(*P(u, v, 0)[:2], [(1.45, z + h + .28), (1.4, z + h + .34), (.7, z + h + .75), (.05, z + h + .95)], c, 12)
        _stange(N, P(u, v, h - 1.6), P(u, v, h + .5), .07, .07, W)
        for s in (-1, 1):
            _stange(N, P(u + s * 1.1, v, h - 1), P(u + s * 1.1, v, h + .4), .05, .05, W)
    for i in range(24):
        w = i * 15
        if fertig or (da(w) and 200 < w % 360 < 340 and i % 2 == 0):
            gondel(math.cos(math.radians(w)) * r, 0, nabe + math.sin(math.radians(w)) * r, RADFARBEN[i % 6])
    if not fertig and kran:
        K = mat(f('#ff8a2e'), .6)
        kx = 25.5
        for s in (-1, 1):
            for t in (-1, 1):
                _stange(N, P(kx + s * .9, t * .9, 0), P(kx + s * .9, t * .9, 43), .16, .16, K)
        for i in range(15):
            for t in (-1, 1):
                _stange(N, P(kx - .9, t * .9, i * 2.87), P(kx + .9, t * .9, i * 2.87 + 2.87), .09, .09, K); _stange(N, P(kx + .9, t * .9, i * 2.87), P(kx - .9, t * .9, i * 2.87 + 2.87), .09, .09, K)
        for h, d in ((43, .2), (44.8, .16)):
            _stange(N, P(kx + 11, 0, h if d == .2 else 43.4), P(kx - 29, 0, h if d == .2 else 43.4), d, d, K)
        for i in range(20):
            _stange(N, P(kx + 11 - i * 2, 0, 43), P(kx + 10 - i * 2, 0, 44.6), .08, .08, K); _stange(N, P(kx + 10 - i * 2, 0, 44.6), P(kx + 9 - i * 2, 0, 43), .08, .08, K)
        _stange(N, P(kx + 10.5, 0, 44.6), P(kx - 29, 0, 44.6), .14, .14, K)
        N.quader(*P(kx + 9, 0, 40.6), 3.4, 2, 2.4, mat(f('#9aa3b5'), .9), rot); N.quader(*P(kx, -1.4, 40.6), 2, 1.8, 2.3, mat(f('#ffd23e'), .6), rot); N.quader(*P(kx, 0, 0), 5, 5, 1.2, mat(f('#9aa3b5'), .9), rot)
        _stange(N, P(5.5, 0, 43), P(5.5, 0, 36.4), .06, .06, mat('#3a3f55')); gondel(5.5, 0, 35.4, '#f2b632')
    N.fertig()
    if lichter:
        L = Netz(True)
        for i in range(96):
            w = i / 96 * 6.2832
            L.kugel(*P(math.cos(w) * r, -1.6, nabe + math.sin(w) * r), .3, mat(('#ffe08a', '#ff8a5c', '#8ad0ff', '#ffb0d0')[i % 4], emit=4))
        L.fertig()
