"""Folge 17 "Wetter": die ganze Stadt von schraeg oben, immer derselbe Ausschnitt. Gleiche Welt wie e17_garten (Haus (0, 0), Apfelbaum (12, -5), Buehne (-14, -36), Hundert (4, -48)).
Das Wetter endet wie mit dem Lineal am Rand GRENZE: innen der Zustand (--view), draussen immer gruen und trocken.
Ansichten: g gruen | t gelb trocken, Hundert steht | f Brandfleck | b Brand bis kurz vor Zaun 2, dunkel | r Regen | m trockene Nacht | e wieder gruen, Freibad voll.  Masse: sets/E17.md"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g1hilfe import *
import bl
import e8_g2hilfe as g8

VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'g'
reset(17); fein()
DUERR, NASS, BRAND, NACHT = VIEW in 'tfbmr', VIEW in 're', VIEW in 'fbr', VIEW == 'm'
R = random.Random(23)
X0, X1, Y0, Y1 = GRENZE = (-88.0, 78.0, -92.0, 96.0)
HU, STR = (4.0, -48.0), 16.0                               # Hundert; Hauptstrasse laengs x auf y 16
tint = lambda c, k: '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[i:i + 2], 16) * k))) for i in (1, 3, 5))
innen = lambda x, y: X0 < x < X1 and Y0 < y < Y1


def _r(x, y, s=0):
    return mn.noise(Vector((x * .18, y * .18, 3 + s))) + .5 * mn.noise(Vector((x * .7, y * .7, 8 + s)))


def H(x, y):
    d = max(X0 - x, x - X1, Y0 - y, y - Y1, 0); k = min(1, d / 90)
    return k * k * (13 * mn.noise(Vector((x * .008, y * .008, 1.2))) + 9) * min(1, abs(y - STR) / 30 + .12)


def verbrannt(x, y):
    if not BRAND:
        return 0.
    if VIEW == 'f':
        d = math.hypot((x - HU[0]) / 1.35, y - HU[1] - 2) - 7 + _r(x, y) * 3
    else:
        front = (-14.5 if VIEW == 'b' else -9.6) + _r(x, 0) * (2.2 if VIEW == 'b' else .4); mitte = HU[0] + (y + 48) * .12
        d = max(y - front, -56 + _r(x, 5) * 3 - y, abs(x - mitte) - 8 - (y + 52) * .42 + _r(3, y) * 3)
    return max(0., min(1., .5 - d / 1.6))


# ---------- Boden ----------
def grenzkante(x, y):
    return max(0., min(1., .5 + min(x - X0, X1 - x, y - Y0, Y1 - y) / .8))


STADTGRUND = ('#d8b45a', '#c39a48') if DUERR and VIEW != 'r' else ('#9a9a4c', '#7f8640') if VIEW == 'r' else ('#7cc64c', '#62ad3c')
gx = stufen((-420, X0 - 2, 14), (X0 - 2, X0 + 2, .4), (X0 + 2, -44, 3), (-44, 44, .9), (44, X1 - 2, 3), (X1 - 2, X1 + 2, .4), (X1 + 2, 420, 14))
gy = stufen((-260, Y0 - 2, 14), (Y0 - 2, Y0 + 2, .4), (Y0 + 2, -64, 3), (-64, -6, .9), (-6, Y1 - 2, 3), (Y1 - 2, Y1 + 2, .4), (Y1 + 2, 520, 14))
gitter(gx, gy, H, zweierlei(('#6fbf45', '#5aa83a'), STADTGRUND, sk=(.05, .16), stoss=.1), maske=grenzkante)
if BRAND:
    bg = stufen((-34, 44, .7)); bh = stufen((-64, -8, .7)); V = [(x, y, .06 if verbrannt(x, y) > .42 else -.4) for y in bh for x in bg]; n = len(bg)
    me = bpy.data.meshes.new('br'); me.from_pydata(V, [], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(bh) - 1) for i in range(n - 1)]); lk(bpy.data.objects.new('br', me), mat('#2e2524', .6 if NASS else .95, noise=.35, noise_scale=.6, color2='#3f3531'))
N, K = g8.Netz(), g8.Netz(True)                          # K: runde Sachen, glatt
FELD = ('#e8cf6a', '#c9dc6a', '#8fcf58', '#d9c45a', '#79bd4c', '#b7d868')
for i in range(95):                                        # Felder draussen
    x, y = R.uniform(-330, 330), R.uniform(-170, 430)
    if innen(x, y) or (min(abs(x - X0), abs(x - X1)) < 26 and Y0 - 20 < y < Y1 + 20) or (min(abs(y - Y0), abs(y - Y1)) < 22 and X0 - 26 < x < X1 + 26) or abs(y - STR) < 26:
        continue
    w, d, a = R.uniform(14, 30), R.uniform(10, 20), R.uniform(-.2, .2); c = R.choice(FELD); q = 5
    for j in range(q * 2):
        for k_ in range(3):
            u0, u1 = -w + 2 * w * j / (q * 2), -w + 2 * w * (j + 1) / (q * 2); v0, v1 = -d + 2 * d * k_ / 3, -d + 2 * d * (k_ + 1) / 3
            P_ = [(x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a)) for u, v in ((u0, v0), (u1, v0), (u1, v1), (u0, v1))]
            N.poly([(p, q_, H(p, q_) + .35) for p, q_ in P_], mat(tint(c, 1 if j % 2 else .93), .95))
ASP, GEH = mat('#6f7690' if not NASS else '#565e78', .35 if NASS else .9), mat('#d9c6a6' if not NASS else '#b9a88e', .5 if NASS else .9)


def strasse(xa, ya, xb, yb, b=6.0, geh=True, z=.05):
    L = math.hypot(xb - xa, yb - ya); n = max(1, int(L / 6)); nx, ny = -(yb - ya) / L, (xb - xa) / L
    for i in range(n):
        a, c = i / n, (i + 1) / n; p, q = (xa + (xb - xa) * a, ya + (yb - ya) * a), (xa + (xb - xa) * c, ya + (yb - ya) * c)
        for w, m, dz in (((b / 2 + 1.5), GEH, 0), (b / 2, ASP, .05)) if geh else ((b / 2, ASP, .05),):
            N.poly([(p[0] - nx * w, p[1] - ny * w, H(*p) + z + dz), (q[0] - nx * w, q[1] - ny * w, H(*q) + z + dz), (q[0] + nx * w, q[1] + ny * w, H(*q) + z + dz), (p[0] + nx * w, p[1] + ny * w, H(*p) + z + dz)], m)
        if L > 60 and i % 2 == 0:
            m_ = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); N.quader(*m_, H(*m_) + z + .06, 2.6 if abs(ny) > .5 else .2, .2 if abs(ny) > .5 else 2.6, .01, mat('#f0ecdc', .8))


strasse(-150, STR, X1 + 1, STR); strasse(X1 + 1, STR, 330, STR, geh=False, z=.75)
for x in (-58, 38):
    strasse(x, STR + 3, x, 90, 5, z=.03); strasse(x, STR - 3, x, -84, 5, z=.03)
for y in (44, 72):
    strasse(-84, y, 74, y, 5, z=.02)
strasse(-55.5, -84, 35.5, -84, 4.5, z=.02)

# ---------- Haeuser ----------
WD = [('#f6dfb2', '#c65a3a'), ('#f7b8a0', '#a8482f'), ('#a9d8d0', '#b3533a'), ('#ffe09a', '#c65a3a'), ('#c9cdf0', '#8f4a5a'), ('#fbe3b8', '#b9503a'), ('#f2b98a', '#a8482f'), ('#cfe0d0', '#8f4a44'), ('#fff0d2', '#7f5a56')]
GLAS = mat('#8fc4e6', .15, emit=.2) if not NACHT else mat('#2c3c86', .2, emit=.2); WARM = mat('#ffc96e', .3, emit=1.4)


def dach(x, y, z, w, d, h, rot, m, ueber=.5):
    a = math.radians(rot); ca, sa = math.cos(a), math.sin(a); P = lambda u, v, q: (x + u * ca - v * sa, y + u * sa + v * ca, z + q)
    W, D = w / 2 + ueber, d / 2 + ueber; dz = -h * ueber / (w / 2)
    for s in (-1, 1):
        for k in range(4):                                 # Ziegelreihen: leichte Stufen im Ton
            u0, u1 = s * W * (1 - k / 4), s * W * (1 - (k + 1) / 4); q0, q1 = dz + (h - dz) * k / 4, dz + (h - dz) * (k + 1) / 4
            N.poly([P(u0, -D, q0 + .12), P(u0, D, q0 + .12), P(u1, D, q1 + .12), P(u1, -D, q1 + .12)][::s], mat(tint(m, (.9, 1, .94, 1.04)[k]), .5 if NASS else .85, noise=.12, noise_scale=1.2))
        N.poly([P(s * W, -D, dz + .12), P(s * W, D, dz + .12), P(s * W, D, dz - .1), P(s * W, -D, dz - .1)], mat('#fff2dc', .8))
    return P


def bau_haus(x, y, w, d, h, rot, wand_, dach_, z=None, stock=2, fen=3):
    z = H(x, y) if z is None else z; wm = mat(wand_, .9, noise=.06, noise_scale=.6)
    N.quader(x, y, z - .3, w, d, h + .3, wm, rot); rh = w * .4; P = dach(x, y, z + h, w, d, rh, rot, dach_)
    for s in (-1, 1):
        t = [P(-w / 2, s * d / 2, 0), P(w / 2, s * d / 2, 0), P(0, s * d / 2, rh)]; N.poly(t if s < 0 else t[::-1], wm)
    fh = h / stock
    for s in (-1, 1):
        for f in range(stock):
            for c in range(fen):
                u = (c - (fen - 1) / 2) * w / fen
                if f == 0 and c == fen // 2 and s < 0:
                    tueroeff = mat('#8a4b2d', .7); N.poly([P(u - .5, -d / 2 - .04, -h), P(u + .5, -d / 2 - .04, -h), P(u + .5, -d / 2 - .04, -h + 2.1), P(u - .5, -d / 2 - .04, -h + 2.1)], tueroeff); continue
                q = -h + f * fh + fh * .32; g = WARM if NACHT and R.random() < .3 else GLAS
                for (a, b_, o, m) in ((.62, .75, .04, mat('#fffaf0', .7)), (.5, .63, .06, g)):
                    t = [P(u - a, s * (d / 2 + o), q + .63 - b_), P(u + a, s * (d / 2 + o), q + .63 - b_), P(u + a, s * (d / 2 + o), q + .63 + b_), P(u - a, s * (d / 2 + o), q + .63 + b_)]; N.poly(t if s < 0 else t[::-1], m)
        for f in range(stock):
            for c in range(2):
                v = (c - .5) * d / 2; q = -h + f * fh + fh * .32; g = WARM if NACHT and R.random() < .25 else GLAS
                for (a, b_, o, m) in ((.62, .75, .04, mat('#fffaf0', .7)), (.5, .63, .06, g)):
                    t = [P(s * (w / 2 + o), v - a, q + .63 - b_), P(s * (w / 2 + o), v + a, q + .63 - b_), P(s * (w / 2 + o), v + a, q + .63 + b_), P(s * (w / 2 + o), v - a, q + .63 + b_)]; N.poly(t if s > 0 else t[::-1], m)
    cx, cy, cz = P(w * .22, d * .2, rh * .3); N.quader(cx, cy, cz, .7, .7, rh * .75 + .6, mat('#b5654a', .9), rot, mat('#8f8791', .9))


FREI = [(-62, -100, 42, 10), (40, -62, 78, 6)]             # (x0, y0, x1, y1): Wiese und Gaerten, Freibad
PL = []


def setze(x, y, rot, w=None):
    if any(math.hypot(x - a, y - b) < 9.2 for a, b in PL) or (abs(x) < 7.5 and -10 < y < 12) or (abs(x - 12) < 8 and -10 < y < 12):
        return
    PL.append((x, y)); w_, d_ = WD[R.randrange(9)]; bau_haus(x, y, w or R.uniform(6.2, 8.4), R.uniform(6.5, 8.5), R.uniform(4.6, 5.8), rot + R.uniform(-3, 3), w_, d_)


bau_haus(.2, 3.75, 7.5, 9.2, 4.05, 90, '#ffd287', '#c44a32', 0, 1); N.quader(-2.3, .9, 4, 2.1, 2.0, 1.7, mat('#ffd287', .9)); dach(-2.3, .9, 5.7, 2.1, 2.2, 1.1, 0, '#c44a32', .25); N.quader(-2.3, -.13, 4.5, 1.0, .04, 1.0, WARM if NACHT else mat('#fffaf0', .7)); PL.append((0, 3))
N.quader(0, -.88, 0, 1.1, .04, 2.1, mat('#4f9a8f', .6))
bau_haus(12.2, 4.6, 7.2, 5.6, 4.4, 0, '#cfe0d0', '#8f4a44', 0); PL.append((12.2, 4.6))
for x in (-49, -37, -24.5, -11.8, 24, 33):
    if x < 30:
        setze(x, 5, 180)
for x in range(-82, 76, 12):
    if abs(x + 58) > 6 and abs(x - 38) > 6:
        setze(x, 26.5, 0); setze(x + 3, 35, 180); setze(x, 54, 0); setze(x + 2, 62.5, 180); setze(x + 1, 82, 0)
        if x < -64 or 44 < x < 66:
            setze(x, 6, 180)
for y in range(-78, 0, 12):                                # um die Wiese herum
    setze(-68, y, 90); setze(-80, y + 3, -90); setze(-48, y + 1, -90)
    if y < -56 or y > -2:
        setze(48, y, -90); setze(62, y + 2, 90)
for x in range(-36, 30, 13):
    setze(x, -77, 180)


def turm(x, y):
    st = mat('#f3dcb0', .85, noise=.08); N.quader(x, y, 0, 6.4, 6.4, 24, st); N.quader(x, y, 23.4, 7, 7, .8, mat('#fff3dc', .8))
    for s in range(4):
        a = s * math.pi / 2; b = a + math.pi / 2; k = 4.6; N.poly([(x + math.cos(a + .785) * k, y + math.sin(a + .785) * k, 24.2), (x + math.cos(b + .785) * k, y + math.sin(b + .785) * k, 24.2), (x, y, 34)], mat(('#5b7f8f', '#6b8f9f')[s % 2], .7))
        N.quader(x + math.cos(a) * 3.24, y + math.sin(a) * 3.24, 17.6, .06 if s % 2 == 0 else 2.6, 2.6 if s % 2 == 0 else .06, 2.6, mat('#fffaf0', .7))
    bau_haus(x + 13, y, 10, 20, 8, 90, '#f3dcb0', '#c65a3a', 0, 1, 1)


turm(-8, 92 - 18.5) if False else turm(-22, 82)

# ---------- Zwei Gaerten: Zaeune, Baum, Tonnen, Steine, Schuppen ----------
ZW, ZB = mat('#fff6e6', .8), mat('#e3bd8c', .85)
G_ = '#8fc552' if not DUERR else '#dcb95e' if VIEW != 'r' else '#a5a552'
N.poly([(-6.4, -9, .07), (18.2, -9, .07), (18.2, 0, .07), (-6.4, 0, .07)], mat(G_, .95, noise=.15, noise_scale=.8))
for i in range(62):
    x = -6.4 + i * .4
    if abs(x - 2) > .7:
        N.quader(x, -9, 0, .26, .1, 1.15, ZW if VIEW != 'r' or not 6 < x < 17 else mat('#4a3d38', .9))
for i in range(22):
    if i != 10:
        N.quader(6, -8.8 + i * .42, 0, .1, .3, 1.1, ZB)
for i in range(60):
    x = -34 + i * 1.3
    if abs(x - 2) > 1.4 and not (VIEW in 'br' and verbrannt(x, -22) > .4):
        N.quader(x, -22, 0, .16, .16, 1.2, mat('#9a6f42', .9)); N.quader(x + .65, -22, .8, 1.3, .08, .16, mat('#b58450', .9))
lm = [mat(c, .9, noise=.3, noise_scale=2) for c in (('#4a9a3a', '#5fae42', '#3f8a33') if not DUERR else ('#a29a48', '#8f9a42', '#b3a552'))]
for i in range(20):
    for q in range(2):
        K.kugel(-6.9, -8.8 + i * .46, .4 + q * .6, .5, lm[(i + q) % 3], sub=2, lumpy=.12); K.kugel(18.6, -8.8 + i * .46, .45 + q * .65, .52, lm[(i + q + 1) % 3], sub=2, lumpy=.12)
if VIEW != 'g':
    for i in range(7):
        x, y = 16.75, -8.35 + i * .72; c = ('#3f7fa0', '#4f8f5a', '#b5653a', '#3f7fa0', '#5f7f8a', '#4f8f5a', '#3f6f9f')[i]; cyl(x, y, 0, .31, .98, mat(c, .5), seg=20); cyl(x, y, .97, .25, .02, mat('#2a2430', .9) if not NASS else mat('#a9c8dc', .05, .5), seg=20)
N.quader(17, -1.55, 0, 2.1, 2.7, 2, mat('#a8694a', .85)); dach(17, -1.55, 2, 2.1, 2.7, .6, 0, '#6d7a80', .15)
for i in range(14):
    a = i / 14 * 6.283; K.kugel(12 + math.cos(a) * .6, -2.75 + math.sin(a) * .42, .1, .11, mat('#ffffff', .7), sub=1)
N.quader(12, -4.0, .4, 1.8, .5, .08, mat('#a9743f', .8)); N.quader(12, -4.3, .4, 1.8, .08, .55, mat('#a9743f', .8))
for x in (-4.1, 1.1):
    N.quader(x, -4, 0, .09, .09, 2.1, ZW)


def apfelbaum():
    st = mat('#6f5a48', .95); rr = random.Random(4)
    g8._stange(N, (12, -5, 0), (12, -5, 1.8), .28, .2, st, 9); E_ = []
    for i in range(9):
        a = i * .698; p = (12, -5, 1.7); q = (12 + math.cos(a) * 1.0, -5 + math.sin(a) * 1.0, 2.8 + i % 3 * .35); e = (12 + math.cos(a + .2) * 1.9, -5 + math.sin(a + .2) * 1.9, 3.6 + i % 3 * .5); g8._stange(N, p, q, .12, .08, st); g8._stange(N, q, e, .08, .03, st); E_ += [q, e]
        for s in (-1, 1):
            f = (e[0] + s * .5, e[1] + .4 * s, e[2] + .35); g8._stange(N, q, f, .05, .02, st); E_.append(f)
    if not DUERR:
        for e in E_:
            K.kugel(*e, rr.uniform(.6, .95), mat(rr.choice(['#4f9e35', '#5fae3d', '#458f33']), .9, noise=.3, noise_scale=2), sub=2, lumpy=.16)
        K.kugel(12, -5, 3.9, 1.4, mat('#4f9e35', .9), sub=2, lumpy=.16)
    else:
        for e in E_:
            for _ in range(5):
                K.kugel(e[0] + rr.gauss(0, .3), e[1] + rr.gauss(0, .3), e[2] + rr.gauss(0, .2), .09, mat('#b98f3c', .9), sub=1)


apfelbaum()

# ---------- Festwiese ----------
BX, BY = -14, -36
N.quader(BX, BY, 0, 8, 5, 1, mat('#d8463a', .9), 0, mat('#b98450', .8))
for x in (-3.9, 3.9):
    for y in (-2.3, 2.3):
        N.quader(BX + x, BY + y, 1, .2, .2, 4.2, mat('#c9ced8', .4, .5))
N.quader(BX, BY + 2.4, 1, 8, .1, 4, mat('#3f7f9a', .9)); N.quader(BX, BY, 5.2, 8.8, 5.6, .2, mat('#fff3dc', .9)); N.quader(BX, BY - 2.85, 4.4, 7, .08, 1.0, mat('#fffaf0', .9)); text('@alis.clips_22', BX, BY - 2.92, 4.9, .72, '#2a2f6a')
K.kugel(BX, BY + 2.3, 3.1, .8, mat('#ffd23e', .7), (1, .08, 1), sub=2)
if VIEW in 'tf':
    for i, (x, y, c) in enumerate(((-26, -40, '#e2563c'), (-29, -47, '#3f8fc0'), (-28.5, -54, '#ffbf3a'), (17, -37, '#5aa86a'), (21, -43, '#e2563c'))):
        for k in range(6):
            N.quader(x - 1.5 + k * .55, y, 2.3, .55, 2.6, .2, mat(c if k % 2 else '#fff6e4', .9))
        for a in (-1.5, 1.4):
            for b in (-1.1, 1.1):
                N.quader(x + a, y + b, 0, .1, .1, 2.3, ZW)
if VIEW in 'tm':
    st = mat('#e6b44c', .95, noise=.3, noise_scale=3)
    N.quader(HU[0] - 3.35, HU[1], 0, 1.0, 1, 5, st); N.quader(HU[0] - 4.0, HU[1], 3.7, .8, 1, .7, st)
    for c in (-.55, 2.75):
        for i in range(22):
            a = i / 22 * 6.2832; N.quader(HU[0] + c + math.cos(a) * 1.02, HU[1], 2.5 + math.sin(a) * 2.02 - .35, .72, 1, .7, st)
if VIEW == 'f':
    for i in range(22):
        a = i / 22 * 6.2832; N.quader(HU[0] - .55 + math.cos(a) * 1.02, HU[1], 2.5 + math.sin(a) * 2.02 - .35, .72, 1, .7, mat('#241b1a', .95))

# ---------- Freibad ----------
FX, FY = 58, -33
N.quader(FX, FY, .0, 32, 17, .16, mat('#f0dfc0', .9)); N.quader(FX, FY, .02, 26, 11, .2, mat('#fffaf0', .7))
voll = VIEW in 'ge'
N.quader(FX, FY, .04, 25, 10, .2, mat('#3fb4e0' if voll else '#9fd4d8', .08 if voll else .3, .1))
for i in range(1, 5):
    N.quader(FX, FY - 5 + i * 2, .245, 25, .1, .012, mat('#e8f6fb' if voll else '#7fb8c4', .7))
N.quader(FX - 13.6, FY, .1, .5, .8, 2.6, mat('#c9ced8', .5)); N.quader(FX - 12.3, FY, 2.6, 3.2, .6, .12, mat('#ffffff', .6))
N.quader(FX + 4, FY + 11.5, 0, 9, 3.5, 3, mat('#ffe6b0', .9), 0, mat('#3f8fc0', .8)); N.quader(FX - 6, FY + 10, 0, 3, .3, 2.6, mat('#2f4a3f', .8))
for i in range(16):
    x, y = FX - 15 + (i % 8) * 4.2, FY - 11.4 - (i // 8) * 3.4; c = ('#e2563c', '#ffbf3a', '#3f8fc0', '#5aa86a')[i % 4]
    N.quader(x, y, 0, .08, .08, 2.1, ZW)
    for s in range(8):
        a, b = s * .785, (s + 1) * .785; N.poly([(x + math.cos(a) * 1.2, y + math.sin(a) * 1.2, 1.95), (x + math.cos(b) * 1.2, y + math.sin(b) * 1.2, 1.95), (x, y, 2.45)], mat(c if s % 2 else '#fff6e4', .9))
for a, b, c, d in ((FX - 18, FY - 20, FX + 18, FY - 20), (FX - 18, FY + 14.5, FX + 18, FY + 14.5)):
    for i in range(37):
        K.kugel(a + i, b, .5, .62, lm[i % 3], sub=1, lumpy=.15)

# ---------- Ortsschild, Bus, Autos ----------
SX, SY = X1 - .5, STR - 5.6
def _schild():
    for d in (-1.5, 1.5):
        box(d, 0, 0, .16, .16, 4.2, mat('#8b93ad', .5), 0)
    box(0, 0, 2.3, 4.2, .14, 2.1, mat('#2b2a35', .5), .02); box(0, -.03, 2.4, 4.0, .14, 1.9, mat('#ffd21f', .5), .02)
    text('Heiterau', 0, -.12, 3.55, .82, '#2b2a35', extrude=.01); text('2000 Einwohner', 0, -.12, 2.8, .42, '#2b2a35', extrude=.01)


bau(_schild, SX + .4, SY - 1.2, 0, -38, 1.25)


def auto(x, y, c, rot=0, L=4.3):
    a = math.radians(rot); P = lambda u, v: (x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a)); z = H(x, y) + .12
    N.quader(*P(0, 0), z + .3, L, 1.8, .62, mat(c, .35), rot); N.quader(*P(-.2, 0), z + .92, L * .52, 1.6, .55, mat('#3d5068', .2), rot, mat(c, .35))
    for u in (-.32, .32):
        for v in (-.85, .85):
            K.kugel(*P(u * L, v), z + .3, .33, mat('#23222c', .8), (1, .4, 1) if abs(math.sin(a)) < .5 else (.4, 1, 1), sub=1)


for i in range(30):
    x = -146 + i * 7.3 + R.uniform(-1.2, 1.2)
    if R.random() < .3 or min(abs(x + 58), abs(x - 38)) < 7:
        continue
    auto(x, STR + 1.6 * R.choice((-1, 1)), R.choice(['#d8463a', '#3f7fc0', '#ffc93a', '#f4f0e6', '#4f9a8f', '#7a6fb0']))
for x in (-58, 38):
    for i in range(11):
        y = -78 + i * 15 + R.uniform(-3, 3)
        if abs(y - STR) < 8 or min(abs(y - 44), abs(y - 72)) < 6 or R.random() < .3:
            continue
        auto(x + 1.4 * R.choice((-1, 1)), y, R.choice(['#d8463a', '#3f7fc0', '#ffc93a', '#f4f0e6', '#4f9a8f']), 90)

# ---------- Baeume ----------
LB = ('#4f9e35', '#458f33', '#5aa83c', '#68b545'); LD = ('#b09c40', '#98a042', '#c0a848', '#a58f3c')


def baum(x, y, h, s):
    z = H(x, y); in_ = innen(x, y) and DUERR; g8._stange(N, (x, y, z), (x, y, z + h * .6), .2 * s, .13 * s, mat('#7a553a', .9), 6); cs = LD if in_ else LB
    for i in range(6):
        a = R.random() * 6.283; q = R.uniform(.2, .8) * s; K.kugel(x + math.cos(a) * q, y + math.sin(a) * q, z + h * R.uniform(.62, .95), R.uniform(.8, 1.15) * s, mat(R.choice(cs), .92, noise=.3, noise_scale=1.5), sub=2, lumpy=.16)


k = 0
while k < 330:
    x, y = R.uniform(-250, 250), R.uniform(-150, 330)
    if innen(x, y):
        if any(math.hypot(x - a, y - b) < 6.4 for a, b in PL) or abs(y - STR) < 6.5 or min(abs(x + 58), abs(x - 38)) < 6 or min(abs(y - 44), abs(y - 72), abs(y + 84)) < 5 or (-42 < x < 32 and -72 < y < 1) or (38 < x < 77 and -56 < y < -14) or (-7 < x < 20 and y < 12 and y > -10):
            continue
    elif abs(y - STR) < 9 or R.random() < .35 or min(abs(x - X1), abs(x - X0)) < 5:
        continue
    baum(x, y, R.uniform(5, 7.5), R.uniform(1.3, 2.0)); k += 1
for x, y in ((-19, -17), (-22, -9), (-27, -26), (23, -11), (27, -18), (30, -29), (30, -60), (-36, -64), (-40, -50), (24, -70), (6, -70)):
    baum(x, y, R.uniform(5.5, 7), 1.7)
# Nachbarort hinter dem Schild
for i in range(26):
    x, y = 205 + R.uniform(-32, 40), STR + R.choice((-1, 1)) * R.uniform(11, 48); w_, d_ = WD[R.randrange(9)]
    if not any(math.hypot(x - a, y - b) < 10 for a, b in PL):
        PL.append((x, y)); bau_haus(x, y, 7.5, 7.5, 5, R.choice((0, 90)), w_, d_)
N.fertig(); K.fertig()
bau(lambda: (huegelring(330, 420, 34, '#8cc95c', 1, 4), huegelring(400, 520, 62, '#86bd8a', 4, 4, wellen=2.0, base=.45)), 0, 60, 0)

# ---------- Licht ----------
EX = 0
if VIEW in 'gt':
    ZUR = sonne(44, (.5, .86), 4.0 if VIEW == 'g' else 4.4, '#fff0d0' if VIEW == 'g' else '#ffe4ac', .5); himmelrund([(0, '#e4f5ff'), (.12, '#b0dfff'), (.5, '#52a9f2'), (1, '#3f92e2')], .85, ZUR, '#fff2c4', 90, .75)
elif VIEW == 'f':
    sonne(44, (.5, .86), 1.7, '#d5e0f2', 6); himmelrund([(0, '#d5d2cc'), (.1, '#b3bbc8'), (.4, '#7d8aa0'), (1, '#5f6c86')], .95)
elif VIEW == 'b':
    sonne(44, (.5, .86), .8, '#b8c6e6', 8); himmelrund([(0, '#b08a78'), (.08, '#7d7080'), (.3, '#4b5068'), (1, '#363c54')], .95); EX = .3
    for x in (-6, 4, 14):
        point(x, -14.5, 2.2, 900, '#ff7a2e', 1.5)
elif VIEW == 'r':
    sonne(52, (.3, .9), 1.2, '#e2eaf4', 12); himmelrund([(0, '#d5dde0'), (.1, '#b9c6d0'), (.4, '#93a4b4'), (1, '#7f91a4')], 1.05); EX = .05
elif VIEW == 'e':
    ZUR = sonne(32, (.8, .6), 4.0, '#ffe6b4', .5); himmelrund([(0, '#fff3da'), (.12, '#d2e9f6'), (.5, '#7cbcec'), (1, '#58a2de')], .85, ZUR, '#fff0c0', 60, .8)
else:
    himmelrund([(0, '#4a60b0'), (.12, '#34479a'), (.5, '#22307c'), (1, '#1a2464')], .8); bl._sun((48, 0, -34), 1.3, '#a9bcff', 2.5); EX = .25
AN = {'haus': (0, 0, 0), 'baum': (12, -5, 4.5), 'hundert': (4, -48, 0), 'buehne': (-14, -36, 1), 'freibad': (FX, FY, .2), 'schild': (X1, STR - 5.6, 0), 'strasse': (X1, STR, 0), 'nachbarort': (205, STR, 0), 'markt': (-10, 44, 0), 'ecke1': (X0, Y0, 0), 'ecke2': (X1, Y0, 0), 'ecke3': (X1, Y1, 0), 'ecke4': (X0, Y1, 0)}
camera((6, -168, 92), (6, -2, -4), 30)
if __name__ == '__main__':
    render('e17_stadt', VIEW, AN, exposure=EX)
