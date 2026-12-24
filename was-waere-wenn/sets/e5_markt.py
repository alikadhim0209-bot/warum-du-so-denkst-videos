"""Folge 5: Marktplatz als Sommerinsel im Schnee (Umbau von markt a). Zustand = erster Buchstabe der Fahrt:
a Mittag, Hitze aus der Mitte | b derselbe Platz am Abend, Himmel violett, Mitte glueht | c Sonntag: verschneit, bedeckt, Gasse fuer die Schlange.
DU sitzt bei (0, -6) auf der Kiste (z .4). Kreidestrich Radius RK um die Mitte, innen leer, dahinter Liegestuehle, dann Schneemauer 1.2 m."""
import sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bl
from bl import *
from bl import _world, _sun
from e5_winter import *
ZU = zustand('abc')
MX, MY, RK = 0.0, -6.0, 10.0
_Q = open(os.path.join(ROOT, 'sets', 'markt.py')).read()
_ALT = (
    ("cobbles(-3.3, 3.3, 9, 34.4,", "0 and cobbles(-3.3, 3.3, 9, 34.4,"), ("cobbles(-11.5, 11.5, 34.4, 49.5,", "0 and cobbles(-11.5, 11.5, 34.4, 49.5,"),
    ("hgrid(-90, 90, -110, 110, 1.6, mat('#79b84a', 1, noise=.25, noise_scale=.25), -.12)", "hgrid(-90, 90, -110, 110, 1.6, schnee(), -.12)"),
    ("& ~((x > 11.6) & (y < 8.4) & (y > -9.2))", ''),
    ("\nGER = [", "\nblossoms = lambda *a, **k: None\nGER = ["),
    ("mat('#4f9a3c', .9, noise=.3, noise_scale=9)", 'schnee()'),
    ("\ndef giebel(", "\n_dach0 = dach\n\n\ndef dach(w, d, z, rh, cols, over=.4, tile=.3):\n    _dach0(w, d, z, rh, cols, over, tile)\n    firstschnee(w, d, z, rh, over)\n\n\ndef giebel("),
)
if ZU == 'b':
    _ALT += (("mat('#5f9fc4', .15, emit=.08)", "mat('#ffc46a', .4, emit=.95)"),)
SCHNEE[0] = {'a': '#eaf1ff', 'b': '#d9d2f6', 'c': '#e8edf9'}[ZU]


def firstschnee(w, d, z, rh, over):
    """Schnee auf dem Fachwerkdach (Masse wie dach() in markt.py)"""
    hw, k, D = w / 2 + over, rh / (w / 2), d + 2 * over
    zr, L, t = z + rh + .1, hw * math.hypot(1, rh / (w / 2)), min(.26, .1 + w * .025)
    for s in (-1, 1):
        n = Vector((s * k, 0, 1)).normalized()
        o = box(0, 0, 0, L - .22, D - .06, t, schnee(), .1)
        c = Vector((s * hw / 2, 0, zr - k * hw / 2)) + n * (.1 + t / 2) + Vector((-s, 0, k)).normalized() * .1
        o.location, o.rotation_euler = c, (0, s * math.atan(k), 0)
    o = ball(0, 0, zr + .16, 1, schnee(), scale=(.3, D / 2 - .02, .17), lumpy=.06, sub=4)


def _funktion(name):
    m = re.search(r'\ndef %s\(.*?(?=\n\n\n|\n(?:def|with|for|#) )' % name, _Q, re.S)
    return m.group(0) + '\n'


# ---------- Platz, Haeuser (aus markt.py, verschneit) ----------
_s = _Q[:_Q.index("# ------------------------------------------------------------------ Buehne")]
for _a, _b in _ALT:
    assert _a in _s, _a
    _s = _s.replace(_a, _b)
exec(compile(_s, 'markt.py', 'exec'), globals())
exec(compile(_funktion('kegel') + _funktion('laterne') + _funktion('fass') + _funktion('kiste'), 'markt.py', 'exec'), globals())
exec(compile(_Q[_Q.index("with At(-.3, 52.6, ZTOP):       # Kirche"):_Q.index("baum(-4.7, 36.4, ZTOP, 6.5, 1.5")], 'markt.py', 'exec'), globals())
hgrid(-12.5, 12.5, 9.35, 62, .55, schnee(), .17)                                 # Strasse, Gehwege, Kirchplatz unter Schnee
cyl(-.3, 51.2, ZTOP + 10.4, 2.35, 4.2, schnee(), r2=.12, seg=8, rot=(0, 0, 22.5))
with At(-9.3, 36.5, ZTOP, 90):
    haus(6, 5, 1, '#ffd98f', BRN, T1, '#2f7f78', False, 3)
with At(10.2, 36.5, ZTOP, -90):
    haus(6, 5, 1, '#f7bfa0', ROT, T2, '#fff0d8', True, 3)
kahl(-4.7, 36.4, 6.5, 1.5, z=ZTOP, seed=1); kahl(7.0, 41.0, 6.0, 1.5, z=ZTOP, seed=2)
for s in (-1, 1):
    laterne(s * 4.85, 10.5, .14); laterne(s * 4.7, 24.0, H(24.0) + .12)
    ball(s * 4.85, 10.5, 4.28, .2, schnee(), scale=(1, 1, .5))
for x, y, d_ in ((15.2, -5.6, 5), (15.4, 2.2, 5.4), (15.0, 8.6, 5)):
    kahl(x, y, d_, 1.1, seed=int(x * 10 + y))
# Markise der Baeckerei traegt Schnee
box(-9.55, 10.32, 2.52, 5.2, .7, .12, schnee(), .05).rotation_euler = (math.radians(28), 0, 0)


def fern(x, y, r, h, c, z=0):
    ball(x, y, z - h * .15, 1, mat(c, 1, noise=.10, noise_scale=1.1), scale=(r, r * .8, h), sub=5, lumpy=.12)


HF = {'a': ('#cfdcf4', '#bccdea', '#dde7f8'), 'b': ('#8d7fc4', '#7b6cb4', '#a08fd0'), 'c': ('#cdd6e6', '#bcc7da', '#dbe2ee')}[ZU]
for i, (a, dist, r, h) in enumerate(((80, 125, 48, 26), (112, 130, 45, 32), (52, 135, 50, 30), (140, 120, 45, 24), (20, 120, 45, 24), (180, 115, 45, 20), (-10, 110, 40, 20), (215, 120, 42, 17), (245, 130, 46, 19), (275, 125, 44, 16), (305, 128, 48, 21), (335, 118, 42, 18))):
    a = math.radians(a)
    fern(math.cos(a) * dist, math.sin(a) * dist + 10, r, h, HF[i % 3])
WC = {'a': ('#a9c6c8', '#94b6bd', '#bed5d6'), 'b': ('#5a5594', '#4c4884', '#6a63a4'), 'c': ('#9fb4bb', '#8da4ad', '#b2c4c9')}[ZU]
wald = [proto(lambda c=c: (ball(0, 0, 2.6, 2.1, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), ball(1.0, .3, 1.7, 1.5, mat(c, 1, noise=.3, noise_scale=2), lumpy=.25, sub=3), ball(0, 0, 3.5, 1.7, schnee(), lumpy=.2, sub=3, scale=(1, 1, .75)))) for c in WC]
for i in range(130):
    a, d_ = rs.uniform(0, 6.283), rs.uniform(38, 78)
    x, y = math.cos(a) * d_ * .95, math.sin(a) * d_ + 6
    if abs(x) < 24 and -28 < y < 62:
        continue
    put(wald[i % 3], x, y, H(y) if abs(x) < 40 else H(y) * .8, rs.uniform(0, 360), rs.uniform(.8, 1.5))
for x in (-19, -12, -5, 3, 9, 16, 22):
    put(wald[int(x) % 3], x, -31 + rs.uniform(-1.5, 1.5), 0, rs.uniform(0, 360), 1.35)
if ZU != 'c':
    for x, y, z, s in ((-40, 120, 47, 5), (22, 130, 58, 5.5), (62, 110, 40, 4.5), (-80, 90, 45, 5), (28, -130, 45, 5.5), (-75, -80, 42, 4.5), (110, 32, 42, 5)):
        for o in neu(cloud, x, y, z, s):
            o.data.materials[0] = mat('#ffffff' if ZU == 'a' else '#e8a9c8', 1, emit=.35)


def polar(r0, r1, h, m, nr=24, na=220, w0=0, w1=360):
    V, F = [], []
    for j in range(nr + 1):
        r = r0 + (r1 - r0) * j / nr
        for i in range(na + 1):
            a = math.radians(w0 + (w1 - w0) * i / na)
            V.append((MX + math.cos(a) * r, MY + math.sin(a) * r, h(a, r)))
    F = [(j * (na + 1) + i, j * (na + 1) + i + 1, (j + 1) * (na + 1) + i + 1, (j + 1) * (na + 1) + i) for j in range(nr) for i in range(na)]
    o = _netz_(V, F, m)
    if o.data.polygons[0].normal.z < 0:
        o.data.flip_normals()
    return o


def proto(fn):
    """wie in markt.py, nimmt aber auch eigene Netze mit"""
    obs = neu(fn)
    for st in _stack:
        for o in [o for o in st if o in obs]:
            st.remove(o)
    return merge(obs)


from e5_winter import _netz as _netz_
frei = lambda x, y: math.hypot(x - MX, y - MY)

# ---------- die Kiste ----------
def obstkiste():
    """umgedreht, Oberkante z .4"""
    m, m2 = mat('#d2935a', wood=True), mat('#b97a42', wood=True)
    for i in range(4):
        box(-.27 + i * .18, 0, .375, .165, .5, .025, m, .008)
    for s in (-1, 1):
        for z in (.02, .15, .28):
            box(0, s * .24, z, .72, .02, .1, m, .008); box(s * .35, 0, z, .02, .5, .1, m, .008)
        for q in (-1, 1):
            box(s * .32, q * .21, 0, .05, .05, .38, m2, .006)
    text('OBST', .0, -.256, .2, .12, '#8a3f22', extrude=.002)
stelle(obstkiste, MX, MY, 0, 8)

if ZU in 'ab':
    # ---------- Kreidestrich, gebrochen wie von Hand ----------
    kr = mat('#fffdf4', .95, emit=.12 if ZU == 'a' else .05)
    V, F = [], []
    n = 760
    for i in range(n):
        a = i / n * 2 * math.pi
        if mn.noise(Vector((a * 30, 3.3, 0))) > .42:
            continue
        j = len(V)
        for a_ in (a, a + 2 * math.pi / n):
            m_ = RK + .05 * mn.noise(Vector((math.cos(a_) * 6, math.sin(a_) * 6, 1)))
            for q in (-.085, .085):
                rr = m_ + q * (1 + .4 * mn.noise(Vector((a_ * 60, q * 40, 5))))
                V.append((MX + math.cos(a_) * rr, MY + math.sin(a_) * rr, .017))
        F.append((j, j + 1, j + 3, j + 2))
    o = _netz_(V, F, kr)
    if o.data.polygons[0].normal.z < 0:
        o.data.flip_normals()

    # ---------- Sommer am Rand: Liegestuehle, Schirme, Kleinkram ----------
    def liege(c1, c2):
        def f():
            hz = mat('#d9a05c', .6, wood=True)
            for s in (-1, 1):
                tube([(s * .3, -.62, .03), (s * .3, .55, .86)], .02, hz)
                tube([(s * .27, .5, .03), (s * .27, -.35, .46)], .018, hz)
            for y, z in ((-.62, .05), (.55, .86), (-.35, .46), (.5, .04)):
                tube([(-.3, y, z), (.3, y, z)], .017, hz)
            P = [(-.35, .46), (-.2, .3), (0, .3), (.2, .48), (.4, .7), (.56, .88)]
            for i in range(7):
                x = -.255 + i * .085
                V = [(x + q, y, z) for y, z in P for q in (-.0425, .0425)]
                _netz_(V, [(k * 2, k * 2 + 1, k * 2 + 3, k * 2 + 2) for k in range(5)], mat(c1 if i % 2 else c2, .9))
        return f

    def schirm(c1, c2):
        def f():
            cyl(0, 0, 0, .2, .06, mat('#c9ccd6', .5), bevel=.02); cyl(0, 0, 0, .025, 2.35, mat('#fff4e2', .5), seg=12)
            n, R, z0, z1 = 12, 1.2, 1.92, 2.42
            for i in range(n):
                a, b = i / n * 2 * math.pi, (i + 1) / n * 2 * math.pi
                m = mat(c1 if i % 2 else c2, .85)
                p, q = (math.cos(a) * R, math.sin(a) * R), (math.cos(b) * R, math.sin(b) * R)
                _netz_([(0, 0, z1), (p[0] * .55, p[1] * .55, z0 + .33), (q[0] * .55, q[1] * .55, z0 + .33), (*p, z0), (*q, z0), (*p, z0 - .13), (*q, z0 - .13), (0, 0, z1 - .02)],
                       [(0, 1, 2), (1, 3, 4, 2), (3, 5, 6, 4)], m, False)
            ball(0, 0, z1 + .03, .05, mat('#ffc02e', .5), sub=3)
        return f

    def tuch(c1, c2):
        def f():
            for i in range(7):
                box(-.36 + i * .12, 0, .012, .121, 1.7, .014, mat(c1 if i % 2 else c2, .95), .003)
        return f

    def wasserball():
        ball(0, 0, .2, .2, mat('#ffffff', .4)); ball(.02, -.02, .205, .197, mat('#e8483c', .4), scale=(1, 1, .55)); ball(0, 0, .2, .203, mat('#2f9ad8', .4), scale=(.45, 1, 1))

    def kuehlbox():
        box(0, 0, 0, .5, .32, .32, mat('#2f9ad8', .5), .04); box(0, 0, .32, .52, .34, .08, mat('#ffffff', .5), .03); tube([(-.2, 0, .3), (-.2, 0, .52), (.2, 0, .52), (.2, 0, .3)], .014, '#ffffff')

    def reifen():
        o = tube([(math.cos(i / 24 * 6.283) * .34, 0, .42 + math.sin(i / 24 * 6.283) * .34) for i in range(24)], .11, mat('#ff7fae', .4), True)
        for i in range(4):
            a = i * 1.571 + .4; ball(math.cos(a) * .34, 0, .42 + math.sin(a) * .34, .116, mat('#fff2dc', .4), sub=3)

    LF = [('#e8483c', '#fff2dc'), ('#2f9ad8', '#fff2dc'), ('#ffc02e', '#fff2dc'), ('#43a84f', '#fff2dc'), ('#ff7fae', '#fff2dc'), ('#ff8a3c', '#ffe9b8')]
    LG, SG, TG = [proto(liege(*c)) for c in LF], [proto(schirm(*c)) for c in LF], [proto(tuch(*c)) for c in LF]
    KG = [proto(f) for f in (wasserball, kuehlbox, reifen)]
    FREI = [(-24, 6.5), (51, 8), (241.5, 11), (90, 5)]                       # Winkel, die frei bleiben: Jule, Eiswagen, Papa am Strich, Blick zur Strasse

    def platz(a, r, me, rot=0, s=1.0, z=.0):
        w = math.radians(a)
        put(me, MX + math.cos(w) * r, MY + math.sin(w) * r, z, a - 270 + rot, s)
    q = random.Random(12)
    k = 0
    for a in np.arange(0, 360, 6.4):
        a = float(a)
        if any(abs((a - b + 180) % 360 - 180) < c for b, c in FREI):
            continue
        k += 1
        platz(a + q.uniform(-.6, .6), 11.0 + q.uniform(-.2, .25), (TG if k % 7 == 3 else LG)[q.randrange(6)], q.uniform(-14, 14), 1.05)
        if k % 2:
            platz(a + 3.2, 11.75 + q.uniform(-.1, .15), SG[q.randrange(6)], q.uniform(0, 30), q.uniform(.95, 1.08))
        elif k % 5:
            platz(a + 2.6, 12.0, LG[q.randrange(6)], q.uniform(-14, 14), 1.05)
        if k % 4 == 1:
            platz(a + 3.3, 10.75, KG[(k // 4) % 3], q.uniform(-40, 40), 1.0)
    for a in (-17.5, -30.5):
        platz(a, 11.5, SG[1 if a > -20 else 2], 0, 1.0)

    # ---------- Eiswagen ----------
    def eiswagen():
        rosa, creme = mat('#ff9fc0', .5), mat('#fff6e4', .5)
        box(0, 0, .32, 1.9, .8, .7, rosa, .06); box(0, 0, 1.0, 2.04, .94, .07, creme, .02); box(0, -.405, .42, 1.7, .02, .46, creme, .03)
        text('EIS', 0, -.425, .66, .42, mat('#e8483c', .5), extrude=.012)
        for s in (-1, 1):
            tube([(s * .62 + math.cos(i / 24 * 6.283) * .32, -.46, .33 + math.sin(i / 24 * 6.283) * .32) for i in range(24)], .035, mat('#3b3f55', .6), True)
            for i in range(8):
                b = i * .785; tube([(s * .62, -.46, .33), (s * .62 + math.cos(b) * .3, -.46, .33 + math.sin(b) * .3)], .012, mat('#ffc02e', .4))
            ball(s * .62, -.48, .33, .06, mat('#ffc02e', .4), sub=3)
            for y in (-.38, .38):
                cyl(s * .92, y, 1.05, .022, 1.2, creme, seg=12)
        for i in range(6):
            x = -.72 + i * .29
            cyl(x, .05, 1.06, .11, .05, mat('#c9ccd6', .3, .6)); ball(x, .05, 1.12, .1, mat(('#ff7fae', '#fff0c0', '#8a4a2a', '#a7e0b0', '#ffa02e', '#b48af0')[i], .7), lumpy=.15, sub=3, scale=(1, 1, .75))
        for i in range(4):
            cyl(-.8 + i * .07, -.3, 1.07, .008, .13, mat('#d99545', .7), r2=.035, seg=12)
        n = 11
        for i in range(n):
            x = -1.15 + (i + .5) * 2.3 / n
            m = mat('#ff9fc0' if i % 2 else '#fff6e4', .85)
            for s in (-1, 1):
                o = box(0, 0, 0, 2.3 / n, .72, .04, m, 0); o.location, o.rotation_euler = (x, s * .33, 2.33), (math.radians(-s * 20), 0, 0)
            box(x, -.66, 2.06, 2.3 / n, .03, .16, m, 0); cyl(x, -.66, 0, 1.15 / n, .028, m, seg=14, rot=(90, 0, 0)).location.z = 2.06
        cyl(0, 0, 2.42, .03, .5, mat('#e0a050', .7, noise=.2, noise_scale=20), r2=.24, seg=20)
        for x, z, c in ((-.1, 3.0, '#ff7fae'), (.12, 3.0, '#fff0c0'), (.0, 3.2, '#8a4a2a')):
            ball(x, 0, z, .2, mat(c, .6), lumpy=.08, sub=4)
    stelle(eiswagen, 7.15, 2.45, 0, -40)
    # Tafel mit Eissorten, Handtuchleine
    stelle(lambda: (box(0, 0, .1, .6, .04, .85, mat('#8a5a33', wood=True), .015), box(0, -.025, .2, .5, .01, .66, '#2f5f50', 0), [box(-.05, -.034, .72 - i * .13, .3, .004, .03, ('#ffb7c9', '#fff0c0', '#a7e0b0', '#ffc08a')[i], 0) for i in range(4)],
                    [ball(-.0 + .17, -.034, .735 - i * .13, .028, ('#ff7fae', '#ffe28a', '#7cc68a', '#ff9d5c')[i], scale=(1, .2, 1), sub=2) for i in range(4)]), 5.5, 2.9, 0, -26)

    # ---------- Schneemauer rundherum, dahinter Schnee bis an die Haeuser ----------
    def mauer(a, r):
        x, y = math.cos(a), math.sin(a)
        h = 1.2 * (1 + .16 * mn.noise(Vector((x * 5, y * 5, 1))) + .1 * mn.noise(Vector((x * 14, y * 14, 4))))
        i0 = 12.62 + .14 * mn.noise(Vector((x * 7, y * 7, 9)))
        t = max(0, min(1, (r - i0) / .42))
        z = h * (1 - (1 - t) ** 2.6) ** .62
        if r > 13.5:
            z = h + (.5 - h) * min(1, (r - 13.5) / 1.6) + .12 * rausch(x * r, y * r, .5)
        return z if t > 0 else -.03
    polar(12.5, 13.6, mauer, schnee(), 22, 420)
    polar(13.6, 30, mauer, schnee(), 26, 200)
    for i in range(46):                                                     # Schaufeln und Haeufchen auf der Mauer
        a = q.uniform(0, 6.283)
        ball(MX + math.cos(a) * 13.2, MY + math.sin(a) * 13.2, 1.14, q.uniform(.12, .3), schnee(), scale=(1.2, 1.2, .6), lumpy=.2, sub=3)
    for a in (118, 28, 200):
        w = math.radians(a); x, y = MX + math.cos(w) * 12.55, MY + math.sin(w) * 12.55
        stelle(lambda: (cyl(0, 0, .5, .02, 1.05, mat('#c98548', .7, wood=True), seg=10), box(0, 0, .12, .34, .03, .42, mat('#e8483c', .5), .012), box(0, 0, 1.53, .16, .035, .035, mat('#c98548', wood=True), .01)), x, y, 0, a - 90, 1.0, (-14, 0, 0))
    # nasser Rand: Schmelzwasser vor der Mauer
    polar(12.05, 12.75, lambda a, r: .006 + .004 * math.sin(a * 40), mat('#6f6a74', .12), 2, 300)
else:
    # ---------- Sonntag: alles verschneit, Mitte noch etwas freier, getretene Gasse zur Baeckerei ----------
    WEG = [(0, -4.6), (-1.6, -2.0), (-3.6, 1.8), (-5.4, 5.6), (-6.15, 9.6)]

    def wegabstand(x, y):
        b = 9
        for (x0, y0), (x1, y1) in zip(WEG, WEG[1:]):
            dx, dy = x1 - x0, y1 - y0
            t = max(0, min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)))
            b = min(b, math.hypot(x - x0 - dx * t, y - y0 - dy * t))
        return b

    def platzschnee(x, y):
        r, w = frei(x, y), wegabstand(x, y)
        z = .40 + .10 * rausch(x, y, .5) + .04 * rausch(x, y, 2.2)
        z += .25 * max(0, (r - 13) / 6)
        m = min(1, max(0, (r - 3.4 - 1.0 * rausch(x, y, .9, 7)) / 1.6))       # Rest des Kreises
        g = min(1, max(0, (w - .8 - .2 * rausch(x, y, 1.3, 3)) / .4))
        z *= m * (.07 + .93 * g)
        z += .15 * math.exp(-((w - 1.5) / .26) ** 2) * m
        return z - .012 + (.035 * rausch(x, y, 5) if g < .5 else 0)
    feld(-16, -20, 16, 9.8, platzschnee, .13)
    feld(-40, -60, 40, -19.9, lambda x, y: .2, 2)
    q = random.Random(5)
    # vergessen vom Samstag: ein Liegestuhl und ein zugeklappter Schirm mit Schneehaube
    def rest():
        hz = mat('#d9a05c', .6, wood=True)
        for s in (-1, 1):
            tube([(s * .3, -.62, .03), (s * .3, .55, .86)], .02, hz); tube([(s * .27, .5, .03), (s * .27, -.35, .46)], .018, hz)
        P = [(-.35, .46), (-.2, .3), (0, .3), (.2, .48), (.4, .7), (.56, .88)]
        for i in range(7):
            x = -.255 + i * .085
            _netz_([(x + q_, y, z) for y, z in P for q_ in (-.0425, .0425)], [(k * 2, k * 2 + 1, k * 2 + 3, k * 2 + 2) for k in range(5)], mat('#e8483c' if i % 2 else '#fff2dc', .9))
        ball(0, -.03, .38, .27, schnee(), scale=(1, .9, .4), lumpy=.15, sub=3)
    stelle(rest, 5.9, -1.6, .2, -38, 1.05)
    cyl(6.9, -.9, 0, .03, 2.3, mat('#fff4e2', .5), seg=12); cyl(6.9, -.9, 1.15, .13, 1.15, mat('#2f9ad8', .9), r2=.03, seg=14); ball(6.9, -.9, 2.3, .12, schnee(), scale=(1, 1, .7), sub=3)
    # Schneemann, Schlitten, Haufen am Rand
    def schneemann():
        ball(0, 0, .42, .46, schnee(), lumpy=.05); ball(0, 0, 1.03, .33, schnee(), lumpy=.05); ball(0, 0, 1.5, .24, schnee(), lumpy=.04)
        cyl(0, -.3, 1.48, .03, .2, mat('#ff8a3c', .7), r2=.004, rot=(90, 0, 0), seg=10)
        for x in (-.08, .08):
            ball(x, -.21, 1.57, .025, '#2b2b38', sub=2)
        for z in (.95, 1.1):
            ball(0, -.33, z, .028, '#2b2b38', sub=2)
        tube([(math.cos(i / 16 * 6.283) * .2, math.sin(i / 16 * 6.283) * .2, 1.3) for i in range(16)], .045, mat('#e8483c', .95), True)
        cyl(0, 0, 1.68, .24, .03, '#2f3550'); cyl(0, 0, 1.7, .16, .22, '#2f3550')
        for s in (-1, 1):
            tube([(s * .28, 0, 1.12), (s * .62, -.05, 1.38), (s * .7, -.08, 1.55)], .016, '#6b4327')
    stelle(schneemann, 3.6, 3.4, .22, 24)
    for i in range(26):
        a = q.uniform(0, 6.283); r = q.uniform(13, 15)
        haufen(MX + math.cos(a) * r, min(8.6, MY + math.sin(a) * r), .25, q.uniform(.5, 1.0), q.uniform(.4, .8), q.uniform(.25, .5), .2, 3)
    for s, y in ((-1, -.6), (1, -9.8)):
        laterne(s * 12.6, y, 0); ball(s * 12.6, y, 4.28, .2, schnee(), scale=(1, 1, .5))


# ---------- Licht ----------
def glutlicht(p, c='#ffb45e', z=2.3):
    """DU als Waerme- und Lichtquelle: faellt nur linear ab, damit der Rand noch hell ist"""
    l = bpy.data.lights.new('glut', 'POINT')
    l.shadow_soft_size, l.color, l.energy = .5, rgb(c)[:3], p
    l.use_nodes = True
    nt = l.node_tree
    e = nt.nodes.get('Emission') or nt.nodes.new('ShaderNodeEmission')
    f = nt.nodes.new('ShaderNodeLightFalloff')
    f.inputs['Strength'].default_value = 1
    nt.links.new(f.outputs['Linear'], e.inputs['Strength'])
    o = bpy.data.objects.new('glut', l)
    o.location = (MX, MY, z)
    bpy.context.scene.collection.objects.link(o)


if ZU == 'a':
    light_day(sun=(36, 0, -40), power=2.4, sky='#4fa8ee', sky2='#d6ecff', ambient=.72, warm='#fff0dc', soft=2.0)
    glutlicht(330)
elif ZU == 'b':
    _sun((66, 0, 50), .9, '#b79cff', 4); _world('#43379a', '#f0a0b4', .62)
    glutlicht(420, '#ffa04a')
    for s in (-1, 1):
        point(s * 4.85, 9.9, 3.5, 120, '#ffc070', .2)
else:
    _sun((38, 0, -30), 1.7, '#f4f6ff', 22); _world('#b9c8de', '#e6ecf5', .95)
AN = {'du': (0, -6, .4), 'strich_papa': (-4.88, -15.02, 0), 'glas_halt': (-1.8, -8.6, 0), 'jule': (9.6, -1.6, 0), 'becker': (-1.6, -8.4, 0), 'eiswagen': (7.75, 3.15, 0), 'eis_kunde': (6.45, 1.35, 0), 'schlange1': (0, -4.7, 0), 'schlange2': (-1.6, -2.0, 0),
      'schlange3': (-3.6, 1.8, 0), 'schlange4': (-5.4, 5.6, 0), 'baeckerei': (-6.15, 9.6, .17), 'umarmer': (.35, -6.75, 0), 'liege1': (1.2, 5.0, 0), 'liege2': (-3.7, 4.4, 0)}
camera((3.6, -18.8, 6.0), (0, -3, .4), 26)
render('e5_markt', 'a', AN, exposure={'a': .0, 'b': .15, 'c': -.02}[ZU])
