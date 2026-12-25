"""Folge 8: Rummelplatz mit Riesenrad (Neubau, groesste Kulisse der Folge).
Ansichten: t spaeter Nachmittag (Sonne tief links hinten, Lampen aus) | d gerade nach Sonnenuntergang (alle Lichterketten an) | x Montagabend, abgebaut | z Zaunseite (eigene kleine Kulisse).
Riesenrad: Nabe (0, 6..13, 22), Halbmesser 20.5, 24 Gondeln in der Ebene y 6.9 (etwas hinter dem Requisit e8_gondel auf dem Podest, y 5.0), A-Stuetzen nur hinten (y 10.6 und 12.6), damit vorn alles frei bleibt.
  k = 0 ist unten, im Uhrzeigersinn je 15 Grad. t und d: k 0 fehlt (Requisit). Genau eine Gondel ist gelb: in t die fehlende unterste, in d und x die oberste (k 12). Anker gond0..gond23 = Mitte Gondelboden.
Schalter RAD, GONDELN: Objektlisten. Fahrten mit _frei am Ende (t_tot_frei, d_tot_frei, x_tot_frei) zeigen dasselbe Bild OHNE drehende Teile;
  dazu rechnet  python3 sets/e8_rummel.py --view d --rad  die passenden freigestellten Bilder build/plates/e8_rad_<v>.png (Rad ohne Gondeln, 45 m = Bildbreite, Mitte = Nabe) und e8_rad_<v>_gondel_<farbe>.png.
e8_oben.py liest rummel(v, oben=True) ein (ohne Rad, Stand etwas zur Seite)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from e8_g1hilfe import *

R, NZ, GY, FY = 20.5, 22.0, 6.9, 8.35                       # Halbmesser, Nabenhoehe, Ebene der Gondeln, vordere Felge
AUF = 1.4                                                   # Aufhaengung ueber dem Gondelboden
GELB, ROT, CREME, BLAU = '#f2b632', '#e2453a', '#fff3dc', '#2f7f9a'
BEL = {'t': .1, 'd': .1, 'x': .28}                                       # Belichtung je Ansicht
FARBEN = ('#e2453a', '#2f8fd0', '#3fa56a', '#8a5fc8', '#ff8a3c')      # dazu Gelb: sechs Farben
RAD, GONDELN = [], []
EINZELN = {}                                                # Farbe -> Objekte einer Gondel dieser Farbe und ihr Ort
BIRNEN = {}


def birne(p, c='#ffdc8a'):
    BIRNEN.setdefault(c, []).append(p)


def kette(p, q, durch=.6, ab=.5, cols=('#ffdc8a',), birnen=True):
    """Lichterkette von p nach q"""
    L = math.dist(p, q)
    n = max(3, int(L / ab))
    P = [(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n - durch * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)]
    KABEL.append(P)
    if birnen:
        for i, a in enumerate(P[1:-1]):
            birne((a[0], a[1], a[2] - .08), cols[i % len(cols)])


KABEL = []
_bau_roh = bau


def bau(f, x, y, z=0, rot=0, s=1, **k):
    """wie bau, nimmt auch die gesammelten Birnen und Kabel mit an den Platz"""
    n0, k0 = {c: len(P) for c, P in BIRNEN.items()}, len(KABEL)
    r_ = _bau_roh(f, x, y, z, rot, s, **k)
    a = math.radians(rot)
    q = lambda p: (x + (p[0] * math.cos(a) - p[1] * math.sin(a)) * s, y + (p[0] * math.sin(a) + p[1] * math.cos(a)) * s, z + p[2] * s)
    for c, P in BIRNEN.items():
        i = n0.get(c, 0)
        P[i:] = [q(p) for p in P[i:]]
    KABEL[k0:] = [[q(p) for p in L] for L in KABEL[k0:]]
    return r_


def wimpel(p, q, durch=.5, ab=.42, cols=(ROT, CREME, GELB, BLAU, '#3fa56a')):
    L = math.dist(p, q)
    n = max(3, int(L / ab))
    P = [(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, p[2] + (q[2] - p[2]) * i / n - durch * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)]
    KABEL.append(P)
    G = {}
    for i in range(n):
        a, b = P[i], P[i + 1]
        w = random.uniform(-.08, .08)
        G.setdefault(cols[i % len(cols)], []).append([a, b, ((a[0] + b[0]) / 2 + w, (a[1] + b[1]) / 2 + w, (a[2] + b[2]) / 2 - .42)])
    for c, T in G.items():
        netz([p for t in T for p in t], [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(T))], mat(c, .9), 'wimpel')


def herz(w):
    P = []
    for i in range(28):
        t = i / 28 * 2 * math.pi
        P.append((w * .5 * math.sin(t) ** 3, w * .031 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))))
    return P


def stern(r, n=5, k=.46):
    return [(math.cos(i / n * math.pi + math.pi / 2) * r * (k if i % 2 else 1), math.sin(i / n * math.pi + math.pi / 2) * r * (k if i % 2 else 1)) for i in range(2 * n)]


# ---------- Riesenrad ----------
def gondel(c, schein=0.0):
    """Runde offene Gondel, Boden z 0, Mitte im Ursprung, Halbmesser 1.25"""
    m, w = mat(c, .5, emit=schein), mat(CREME, .6)
    cyl(0, 0, -.16, 1.12, .16, m, r2=1.25, seg=28)
    cyl(0, 0, 0, 1.2, .02, mat('#b9814c', .7, wood=True), seg=28)
    # Bruestung: farbiger Mantel mit hellem Streifen, innen hell
    n = 28
    V, F = [], []
    prof = ((1.25, -.02), (1.29, .28), (1.27, .6), (1.21, .6), (1.2, .02))
    for i in range(n):
        a = i / n * 2 * math.pi
        V += [(math.cos(a) * r_, math.sin(a) * r_, z) for r_, z in prof]
    k = len(prof)
    for i in range(n):
        j = (i + 1) % n
        F += [(i * k + q, j * k + q, j * k + q + 1, i * k + q + 1) for q in range(k - 1)]
    netz(V, F, m, 'wanne', True)
    S = [[(math.cos(i / n * 2 * math.pi) * r_, math.sin(i / n * 2 * math.pi) * r_, z) for i in range(n)] for r_, z in ((1.295, .3),)]
    linien(S, .045, w, 2, True)
    ring = lambda r_, z: [(math.cos(i / n * 2 * math.pi) * r_, math.sin(i / n * 2 * math.pi) * r_, z) for i in range(n)]
    linien([ring(1.26, 1.0)], .035, m, 2, True)
    linien([[(math.cos(a) * 1.25, math.sin(a) * 1.25, .55), (math.cos(a) * 1.26, math.sin(a) * 1.26, 1.0)] for a in [i / 12 * 2 * math.pi for i in range(12)]], .018, w)
    linien([[(math.cos(a) * 1.26, math.sin(a) * 1.26, .5), (math.cos(a) * 1.28, math.sin(a) * 1.28, 2.22)] for a in [math.pi * (.25 + .5 * i) for i in range(4)]], .032, w)
    # Bank hinten im Bogen
    netz(*bogen(.62, 1.14, .45, 25, 155), mat('#c98d55', .7, wood=True), 'bank')
    netz(*bogen(1.12, 1.16, .95, 25, 155, .45), mat('#c98d55', .7, wood=True), 'bank')
    # Dach mit Streifen
    n, prof = 16, ((1.42, 2.12), (1.42, 2.24), (1.12, 2.46), (.6, 2.62), (.12, 2.68))
    for t, mm in ((0, m), (1, w)):
        V, F = [], []
        for i in range(t, n, 2):
            j = len(V)
            for r_, z in prof:
                for a in (i, i + .5, i + 1):
                    V.append((math.cos(a / n * 2 * math.pi) * r_, math.sin(a / n * 2 * math.pi) * r_, z))
            F += [(j + 3 * q + e, j + 3 * q + e + 1, j + 3 * q + e + 4, j + 3 * q + e + 3) for q in range(len(prof) - 1) for e in (0, 1)]
        netz(V, F, mm, 'dach', False)
    cyl(0, 0, 2.14, 1.4, .03, mat('#ffe9c4', .8), seg=28)
    ball(0, 0, 2.74, .11, mat('#e8b93c', .4), sub=2)
    # Halter nach hinten
    box(0, 1.3, .0, .22, .08, 2.3, mat('#dfe6f0', .5, .2), .02)
    walze(0, 1.42, AUF, .11, .4, mat('#8b93a8', .4, .4), 'y', seg=16)


def bogen(r0, r1, z, a0, a1, dz=.0):
    """Ringstueck flach (dz 0) oder als Lehne von z-dz bis z"""
    V, F, n = [], [], 14
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        for r_, h in ((r0, z), (r1, z), (r1, z - (dz or .06)), (r0, z - (dz or .06))):
            V.append((math.cos(a) * r_, math.sin(a) * r_, h))
    for i in range(n):
        F += [(4 * i + q, 4 * i + 4 + q, 4 * i + 4 + (q + 1) % 4, 4 * i + (q + 1) % 4) for q in range(4)]
    return V, F


def speiche(k, halb=0):
    a = math.radians(k * 15 + halb)
    return math.sin(a), -math.cos(a)


def riesenrad(v, an):
    stahl, creme, rot = mat('#e6ebf4', .5, .1), mat('#fff0d4', .55), mat('#e2553f', .55)
    H2 = FY + 1.25
    P = lambda r, w, y: (math.sin(w) * r, y, NZ - math.cos(w) * r)
    kreis = lambda r, y, n=144: [P(r, i / n * 2 * math.pi, y) for i in range(n)]

    def drehend():
        linien([kreis(R, FY), kreis(R, H2)], .15, creme, 3, True)
        linien([kreis(17.6, FY + .05), kreis(17.6, H2 - .05)], .09, rot, 2, True)
        linien([kreis(8.5, FY - .25, 72)], .07, rot, 2, True)
        Z, Q = [], []
        for i in range(48):
            a, b, c = [math.radians(7.5 * (i + d)) for d in (0, 1, .5)]
            for y in (FY, H2):
                Z.append([P(R, a, y), P(17.6, c, y), P(R, b, y)])
            if i % 2 == 0:
                Q += [[P(R, a, FY), P(R, a, H2)], [P(17.6, a, FY), P(17.6, a, H2)]]
        linien(Z, .045, stahl); linien(Q, .07, stahl)
        S = []
        for k in range(24):
            w = math.radians(15 * k)
            S.append([P(1.0, w, FY - .55), P(R - .1, w, FY)])
            S.append([P(1.0, w + .13, H2 + 1.2), P(R - .1, w, H2)])
        linien(S, .06, stahl, 2)
        # Nabe mit Stern
        walze(0, (FY - .9 + 12.9) / 2, NZ, .55, 12.9 - FY + .9, mat('#8b93a8', .4, .4), 'y')
        walze(0, FY - .55, NZ, 1.25, .35, rot, 'y', .06); walze(0, H2 + 1.2, NZ, 1.25, .3, rot, 'y', .05)
        prism(stern(3.1, 12, .55), .12, mat(GELB, .5), (0, FY - .85, NZ))
        prism(stern(2.2, 12, .55), .12, creme, (0, FY - .95, NZ))
        walze(0, FY - 1.0, NZ, .85, .16, rot, 'y', .04)
        # roter Farbklecks an der vierten Speiche links unten (Renate-Seite)
        w = math.radians(-15)
        for r_, q, e in ((17.0, .26, 1.7), (16.55, .16, 1.0), (17.45, .13, 1.0)):
            x, y, z = P(r_, w, FY - .05)
            ball(x + (.1 if q < .2 else 0), y, z, q, mat('#d8231f', .3), scale=(1, .7, e), lumpy=.2, sub=3)
        # Gluehbirnen
        for i in range(120):
            birne(P(R, i / 120 * 2 * math.pi, FY - .2), '#ffdc8a')
        for i in range(72):
            birne(P(17.6, i / 72 * 2 * math.pi, FY - .12), ('#ff7a5a', '#ffdc8a')[i % 2])
        for i in range(36):
            birne(P(8.5, i / 36 * 2 * math.pi, FY - .36), '#ffdc8a')
        for k in range(24):
            for j in range(8):
                r_ = 9.8 + j * 1.0 if j < 8 else 0
                birne(P(r_, math.radians(15 * k), FY - .33), '#ffdc8a' if k % 2 else '#8fd8ff')
        for i in range(24):
            birne(P(2.75 if i % 2 == 0 else 1.6, i / 24 * 2 * math.pi, FY - .98), '#fff1b8')
        birnen(an, .11)
    RAD.extend(neu(drehend))
    # A-Stuetzen hinten, feste Teile
    bl_ = mat(BLAU, .6)
    for y in (10.6, 12.6):
        for s in (-1, 1):
            cyl(0, 0, 0, .34, 1, bl_, seg=20).matrix_basis = _strebe((s * 9.6, y, 0), (s * .25, y, NZ + .3), .36, .26)
            box(s * 9.6, y, 0, 1.5, 1.5, .4, mat('#bdb6aa', .95), .05)
        for z in (7.5, 14.5):
            x = 9.6 * (1 - z / 22.3) + .25
            tube([(-x, y, z), (x, y, z)], .16, bl_)
    for s in (-1, 1):
        for z0, z1 in ((.6, 7.5), (7.5, 14.5), (14.5, 20)):
            a, b = s * (9.6 * (1 - z0 / 22.3) + .1), s * (9.6 * (1 - z1 / 22.3) + .1)
            tube([(a, 10.6, z0), (b, 12.6, z1)], .07, bl_); tube([(a, 12.6, z0), (b, 10.6, z1)], .07, bl_)
    walze(0, 11.6, NZ, .8, 2.9, mat('#5a6480', .5, .3), 'y', .05)
    # Gondeln
    gelbe = 0 if v == 't' else 12
    vor = {}
    n = 0
    for k in range(24):
        if k == 0 and v != 'x':
            continue
        c = GELB if k == gelbe else FARBEN[n % 5]
        n += 1
        if c not in vor:
            vor[c] = neu(lambda: gondel({'t': GELB, 'd': '#f6d02c', 'x': '#ffc222'}[v] if c == GELB else c, {'t': 0, 'd': .3, 'x': .2}[v] if c == GELB else 0))      # abends bleibt Gelb gelb und nicht orange
            for o in vor[c]:
                o.hide_render = True
        s, c_ = speiche(k)
        K_ = kopie(vor[c], s * R, GY, NZ + c_ * R - AUF)
        GONDELN.extend(K_); EINZELN.setdefault(c, (K_, s * R, NZ + c_ * R - AUF))
    for o in [o for L in vor.values() for o in L]:
        o.visible_camera = False
        o.location.z -= 200                                     # Vorlagen aus dem Weg
    return vor


def _strebe(a, b, r1, r2):
    """Matrix, die einen Einheitszylinder (Hoehe 1) zwischen a und b spannt"""
    a, b = Vector(a), Vector(b)
    d = b - a
    return Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, d.length, 1))


def birnen(an, r=.07):
    for c, P in BIRNEN.items():
        tupfen(P, mat(c, .4, emit=5.5) if an else mat('#fff0c8' if c == '#ffdc8a' else c, .35, emit=.22), r, 1, name='birnen')
    BIRNEN.clear()


# ---------- Buden ----------
def tuete(x, y, z, s=1.0):
    """Mandeltuete, rot-weiss"""
    n = 10
    for t, c in ((0, ROT), (1, '#fff6e6')):
        V, F = [], []
        for i in range(t, n, 2):
            a, b, j = i / n * 2 * math.pi, (i + 1) / n * 2 * math.pi, len(V)
            V += [(x + math.cos(w) * r_ * s, y + math.sin(w) * r_ * s, z + h * s) for w, r_, h in ((a, .02, 0), (b, .02, 0), (b, .075, .2), (a, .075, .2))]
            F.append((j, j + 1, j + 2, j + 3))
        netz(V, F, mat(c, .8), 'tuete')
    tupfen([(x + random.uniform(-.045, .045) * s, y + random.uniform(-.045, .045) * s, z + .2 * s) for _ in range(7)], mat('#8a4a22', .5), .03 * s, 1, (1, 1.2, .9), name='mandel')


def symbol(art):
    """Bildschild, Mitte im Ursprung, etwa .9 hoch"""
    if art in ('herz', 'lose'):
        if art == 'herz':
            prism(herz(1.0), .08, mat('#8a4a26', .7), bevel=.02); prism(herz(.78), .1, mat('#ffd0dc', .7), (0, -.01, 0)); prism(herz(.66), .12, mat('#a35a30', .7), (0, -.015, 0))
        else:
            prism(stern(.52), .1, mat('#ffd23e', .5), bevel=.02); prism(stern(.3), .13, mat('#ff8a3c', .5), (0, -.01, 0))
    elif art == 'zucker':
        cyl(0, 0, -.5, .03, .6, '#fff6e6'); ball(0, 0, .15, .36, mat('#ff9fc4', .95), scale=(1, .5, 1.05), lumpy=.18)
    elif art == 'apfel':
        ball(0, 0, 0, .34, mat('#d8231f', .25), scale=(1.05, .5, 1)); cyl(0, 0, .25, .025, .35, '#fff0d0')
    elif art == 'waffel':
        prism([(math.cos(i / 24 * 6.283) * .42, math.sin(i / 24 * 6.283) * .42) for i in range(24)], .1, mat('#d9973f', .8), bevel=.02)
        for q in (-.2, 0, .2):
            box(q, -.06, -.36, .045, .04, .72, mat('#b0702a', .8), .01); box(0, -.06, q - .02, .72, .04, .045, mat('#b0702a', .8), .01)
    elif art == 'dosen':
        for i, (a, b) in enumerate(((-.26, -.4), (0, -.4), (.26, -.4), (-.13, -.1), (.13, -.1), (0, .2))):
            cyl(a, 0, b, .12, .28, mat((ROT, CREME, '#2f8fd0')[i % 3], .4), seg=16)
    elif art == 'ballon':
        for a, b, c in ((-.24, .05, '#e2453a'), (.24, .02, '#2f8fd0'), (0, .24, '#ffd23e')):
            ball(a, 0, b, .22, mat(c, .3), scale=(1, .6, 1.15)); tube([(a, 0, b - .24), (0, 0, -.45)], .008, '#ffffff')
    elif art == 'mandel':
        for a, b, w in ((-.24, -.06, 25), (.22, -.1, -20), (0, .2, 5)):
            o = ball(a, 0, b, .22, mat('#a05a2c', .5, noise=.2, noise_scale=12), scale=(.68, .5, 1.1)); o.rotation_euler = (0, math.radians(w), 0)


def bude(art, c, c2=CREME, w=3.6, d=2.2, an=False, licht=0):
    """Bude, Tresenkante vorn bei y 0, Front nach -y"""
    h = 2.45
    cm, wm, hz = mat(c, .7, noise=.04), mat(c2, .7), mat('#b9814c', .7, wood=True)
    box(0, d / 2, 0, w, d, .1, hz, .01)
    box(0, d - .05, .1, w, .1, h, mat(tint2(c, .82), .8), 0)
    for s in (-1, 1):
        box(s * (w / 2 - .05), d / 2 + .1, .1, .1, d - .25, h, mat(tint2(c, .9), .8), 0)
        box(s * (w / 2 - .05), .08, 0, .12, .12, h + .1, wm, .02)
    box(0, .2, .1, w - .12, .3, .84, cm, .01)
    n = int(w / .4)
    for i in range(0, n + 1, 2):
        box(-w / 2 + .22 + i * (w - .44) / n, .04, .14, .2, .03, .76, wm, .008)
    box(0, .14, .94, w + .12, .52, .07, hz, .02)
    # gestreiftes Dach mit Volant
    n = int(w / .3) | 1
    b, x0 = (w + .5) / n, -(w + .5) / 2
    A, B = [], []
    ya, za, yb, zb = d + .15, h + .95, -.6, h + .18
    for i in range(n):
        a, e = x0 + i * b, x0 + (i + 1) * b
        T = A if i % 2 == 0 else B
        T.append([(a, yb, zb), (e, yb, zb), (e, ya, za), (a, ya, za)])
        T.append([(a, yb, zb - .24), (e, yb, zb - .24), (e, yb, zb), (a, yb, zb)])
        T.append([(a + b * .06, yb, zb - .24), (a + b * .3, yb, zb - .34), (e - b * .3, yb, zb - .34), (e - b * .06, yb, zb - .24)])
    flaechen(A, mat(c, .85)); flaechen(B, mat(c2, .85))
    for s in (-1, 1):
        x = s * (w + .5) / 2
        prism([(-.6, h + .16), (d + .15, h + .1), (d + .15, h + .94)], .03, mat(tint2(c, .8), .85), (x, 0, 0), (0, 0, 90))
    box(0, d / 2, h, w, d, .05, mat('#e9cf9c', .9), 0)
    # Bildschild
    sw = min(2.0, w * .56)
    prism([(-sw / 2, 0), (sw / 2, 0), (sw / 2, .75), (sw * .36, 1.05), (0, 1.2), (-sw * .36, 1.05), (-sw / 2, .75)], .1, wm, (0, -.35, h + .3), bevel=.02)
    prism([(-sw / 2 + .08, .08), (sw / 2 - .08, .08), (sw / 2 - .08, .7), (sw * .33, .97), (0, 1.1), (-sw * .33, .97), (-sw / 2 + .08, .7)], .06, mat(tint2(c, 1.0), .6), (0, -.4, h + .3), bevel=.01)
    bau(lambda: symbol(art), 0, -.48, h + .83, 0, .82)
    for i in range(int((w + .5) / .3)):
        birne((x0 + .15 + i * .3, yb - .03, zb + .03), '#ffdc8a')
    # Regal hinten
    for z in (1.25, 1.75):
        box(0, d - .28, z, w - .3, .32, .05, hz, .01)
    X = lambda k, m_: -w / 2 + .35 + k * (w - .7) / max(1, m_ - 1)
    if art == 'herz':
        for i in range(8):
            z = 1.98 - .1 * (i % 2)
            x = X(i, 8)
            tube([(x, .02, h + .05), (x, .02, z + .12)], .006, '#fff6e6')
            prism(herz(.38), .05, mat('#8a4a26', .8), (x, .02, z), bevel=.008); prism(herz(.27), .06, mat(('#ff9fc4', '#fff6e6', '#ffd23e')[i % 3], .8), (x, .012, z))
        for i in range(7):
            prism(herz(.4), .05, mat('#8a4a26', .8), (X(i, 7), d - .3, 1.55 if i % 2 else 2.05)); prism(herz(.28), .06, mat(('#ffd23e', '#ff9fc4', '#8fd0ff')[i % 3], .8), (X(i, 7), d - .31, 1.55 if i % 2 else 2.05))
    elif art == 'zucker':
        for i in range(7):
            x, y = X(i, 7), .1
            cyl(x, y, 1.0, .015, .3, '#fff6e6', seg=8); ball(x, y, 1.42, .17, mat(('#ffb0d0', '#fff6fa', '#a8dcff')[i % 3], 1), scale=(1, 1, 1.15), lumpy=.18, sub=3)
        for i in range(6):
            ball(X(i, 6), d - .28, 1.5 + .52 * (i % 2), .16, mat(('#ffb0d0', '#a8dcff')[i % 2], 1), lumpy=.18, sub=3)
        cyl(w * .3, .9, .1, .42, .9, mat('#cfd6e2', .3, .5), bevel=.03)
    elif art == 'apfel':
        for i in range(9):
            for y in (.02, .24):
                ball(X(i, 9), y, 1.1, .085, mat('#d8231f' if (i + (y > .1)) % 4 else '#6fae3a', .2), sub=2); cyl(X(i, 9), y, 1.15, .012, .18, '#fff0d0', seg=6)
        for i in range(10):
            ball(X(i, 10), d - .28, 1.39 if i % 2 else 1.89, .09, mat('#d8231f', .3), sub=2)
    elif art == 'dosen':
        for k0 in (-w * .25, w * .25):
            for z0 in (1.3,):
                for r_, m_ in enumerate((4, 3, 2, 1)):
                    for i in range(m_):
                        cyl(k0 + (i - (m_ - 1) / 2) * .22, d - .3, z0 + r_ * .23, .1, .22, mat((ROT, CREME, '#2f8fd0', '#ffd23e')[(i + r_) % 4], .35), seg=14)
        for i in range(4):
            ball(-.3 + i * .16, .1, 1.07, .07, mat('#fff6e6', .7), sub=2)
    elif art in ('lose', 'ballon'):
        for i in range(8):
            z = 1.3 if i % 2 else 1.8
            c3 = ('#ff9fc4', '#8fd0ff', '#ffd23e', '#8fd08a')[i % 4]
            q = random.uniform(.22, .32)
            box(X(i, 8), d - .3, z, q, .22, q, mat(c3, .7), .02); box(X(i, 8), d - .3, z, .05, .23, q + .006, mat(ROT, .7), .005)
        if art == 'ballon':
            for i in range(13):
                a = i * 2.4
                x, y, z = w * .32 + math.cos(a) * .12 * math.sqrt(i), -.35 + math.sin(a) * .1 * math.sqrt(i), 2.1 + random.uniform(-.25, .5)
                KABEL.append([(w * .32, -.1, 1.0), (x, y, z - .2)]); ball(x, y, z, .2, mat(('#e2453a', '#2f8fd0', '#ffd23e', '#3fa56a', '#ff9fc4')[i % 5], .25), scale=(1, 1, 1.2), sub=3)
        else:
            cyl(-.7, .1, 1.0, .15, .26, mat('#8fd0ff', .5), r2=.19); tupfen([(-.7 + random.uniform(-.13, .13), .1 + random.uniform(-.13, .13), 1.27) for _ in range(26)], mat('#fff6e6', .8), .04, 1, name='lose')
    elif art == 'waffel':
        for i in range(5):
            for q in range(4):
                cyl(X(i, 5) * .7, .12, 1.01 + q * .04, .14, .032, mat('#d9973f' if q % 2 else '#c78430', .8), seg=20)
        for i in range(8):
            cyl(X(i, 8), d - .28, 1.3 if i % 2 else 1.8, .07, .2, mat(('#fff6e6', '#ffb0a0')[i % 2], .5), r2=.09, seg=14)
    if licht:
        point(0, .75, h - .25, licht, '#ffcf8a', .25)
        box(0, .5, h - .06, w * .7, .1, .04, mat('#ffe6a8', emit=6), 0)


def tint2(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[i:i + 2], 16) * k))) for i in (1, 3, 5))


def mandelstand(an, x_=False):
    """Vorderkante Theke y 4.0, x 3.4..5.8 (im Ursprung gebaut: Mitte x 0, Theke y 0)"""
    bude('mandel', ROT, '#fff6e6', 2.5, 1.35, an, 55 if an else 0)
    for i in range(9):
        tuete(-1.02 + i * .17, .02, 1.0, 1.05)
    for i in range(6):
        tuete(-1.0 + i * .17, .2, 1.0, 1.05)
    # Kupferkessel mit Mandeln
    k = mat('#c8703a', .3, .7)
    cyl(.72, .16, 1.0, .1, .1, mat('#4a4f66', .6)); cyl(.72, .16, 1.06, .16, .2, k, r2=.3, bevel=.02)
    ball(.72, .16, 1.2, .26, mat('#7a3f1e', .7), scale=(1, 1, .35), sub=3)
    tupfen([(.72 + math.cos(a) * r_, .16 + math.sin(a) * r_, 1.28 - r_ * .16) for a, r_ in [(random.random() * 6.28, .24 * math.sqrt(random.random())) for _ in range(60)]], mat('#9a5528', .45), .03, 1, (1, 1.25, .8), .2, name='mandel')
    tube([(.9, .2, 1.26), (1.08, .12, 1.62)], .018, mat('#b9814c', .7, wood=True))
    for i in range(8):
        tuete(-.95 + i * .27, 1.06, 1.3 if i % 2 else 1.8, 1.1)


# ---------- Hebelkasten, Kasse, Orgeln ----------
HEBEL = []                                    # Stangen und Knaeufe der drei Hebel, fuer t_pulth ausgeblendet (dort zeichnet Teil C sie beweglich)
def hebelkasten(schluessel=True):
    """Mitte im Ursprung, Front nach -y"""
    rot, g = mat('#c9362f', .5), mat(GELB, .5)
    box(0, 0, 0, .92, .56, .1, mat('#4a4f66', .8), .02)
    box(0, 0, .1, .8, .46, .76, rot, .03)
    prism([(-.25, .84), (.25, .84), (.25, 1.06), (-.25, .95)], .84, mat('#fff0d4', .6), rot=(0, 0, 90), bevel=.015)       # schraeges Pult, vorn niedriger
    for z in (.16, .8):
        box(0, -.235, z, .82, .02, .05, g, .008)
    for i, c in enumerate(('#ffc928', '#fbfbf5', '#2f6fe0')):
        x = -.24 + i * .24
        box(x, .02, .985, .1, .3, .035, mat('#39405c', .5), .012).rotation_euler = (math.radians(12), 0, 0)
        HEBEL.append(tube([(x, .04, 1.0), (x, .1, 1.27)], .02, mat('#b9c0cf', .3, .7))); HEBEL.append(ball(x, .105, 1.31, .062, mat(c, .3), sub=3))
        ball(x, -.16, .985, .022, mat(c, .4), scale=(1, 1, .5), sub=2)
    box(.2, -.232, .22, .27, .012, .54, mat('#fff0d4', .6), .005)
    # grosses Schluesselloch mit Messingschild auf der Front, rechts
    ms = mat('#d9a441', .35, .6)
    prism([(math.cos(i / 24 * 6.283) * .1, math.sin(i / 24 * 6.283) * .135) for i in range(24)], .02, ms, (.2, -.238, .53), bevel=.004)
    prism([(math.cos(math.radians(a)) * .032, math.sin(math.radians(a)) * .032 + .03) for a in range(-55, 236, 20)] + [(-.034, -.075), (.034, -.075)], .01, mat('#1c1a30', .9), (.2, -.2505, .53))
    if schluessel:
        tube([(.2, -.24, .56), (.2, -.38, .56)], .016, ms)
        tube([(.2 + math.cos(i / 16 * 6.283) * .055, -.42 - 0 * i, .56 + math.sin(i / 16 * 6.283) * .055) for i in range(16)], .016, ms, True)
        tube([(.2, -.42, .5), (.21, -.42, .43)], .006, '#fff0d0'); box(.21, -.42, .3, .07, .03, .14, mat('#d8231f', .5), .012)
    prism(stern(.11), .02, g, (-.18, -.24, .5), bevel=.004)
    # kleiner Lautsprechertrichter auf Stange
    tube([(.33, .17, 1.0), (.33, .17, 1.72)], .02, mat('#8b93a8', .4, .4)); walze(.33, .06, 1.74, .045, .2, mat('#8b93a8', .5), 'y')
    o = cyl(0, 0, 0, .13, .2, mat(GELB, .5), r2=.05, rot=(-90, 0, 0)); o.location = (.33, -.1, 1.74)


def kasse(an):
    """Haeuschen, Mitte im Ursprung, Front nach -y"""
    c, w = mat('#3f9f98', .7, noise=.04), mat(CREME, .7)
    box(0, 0, 0, 1.7, 1.2, .1, mat('#b9814c', wood=True), .01)
    wand(-.8, .8, -.55, 2.42, c, [(-.45, .45, 1.02, 1.6)], .1)
    box(0, .5, .1, 1.6, .1, 2.32, c, 0)
    for s in (-1, 1):
        box(s * .75, 0, .1, .1, 1.0, 2.32, c, 0); box(s * .78, -.53, 0, .11, .13, 2.45, w, .015)
    box(0, .3, 1.0, 1.4, .05, 1.1, mat('#ffdf9a', .8, emit=.9 if an else .25), 0)                         # innen warm
    box(0, -.62, .97, 1.05, .28, .05, mat('#b9814c', wood=True), .012)
    for s in (-1, 1):
        box(s * .47, -.57, 1.0, .07, .08, .62, w, .01)
    box(0, -.57, 1.6, 1.02, .08, .06, w, .01)
    for i in range(5):
        box(-.6 + i * .3, -.57, .16, .17, .03, .7, mat(GELB if i % 2 else ROT, .7), .01)
    # gestreiftes Zeltdach
    n = 16
    for t, m in ((0, mat(ROT, .8)), (1, mat('#fff6e6', .8))):
        F = []
        for i in range(t, n, 2):
            a, b = [(j / n * 4) for j in (i, i + 1)]
            q = lambda u, r_: {0: (-r_ + 2 * r_ * (u % 1), -r_), 1: (r_, -r_ + 2 * r_ * (u % 1)), 2: (r_ - 2 * r_ * (u % 1), r_), 3: (-r_, r_ - 2 * r_ * (u % 1))}[int(u) % 4]
            e = q(b, 1.08) if b % 1 else {1: (1.08, -1.08), 2: (1.08, 1.08), 3: (-1.08, 1.08), 0: (-1.08, -1.08)}[int(b) % 4]
            a_ = q(a, 1.08)
            k = lambda p, z, s=1: (p[0] * s, p[1] * s * .82, z)
            F += [[k(a_, 2.42), k(e, 2.42), k(e, 2.95, .45), k(a_, 2.95, .45)], [k(a_, 2.95, .45), k(e, 2.95, .45), k(e, 3.55, .02), k(a_, 3.55, .02)], [k(a_, 2.24), k(e, 2.24), k(e, 2.42), k(a_, 2.42)]]
        flaechen(F, m)
    ball(0, 0, 3.6, .09, mat(GELB, .4), sub=2)
    # Schild
    box(0, -.72, 1.72, 1.62, .07, .56, w, .03); box(0, -.765, 1.77, 1.5, .02, .46, mat('#c9362f', .6), .02)
    text('LETZTE FAHRT', 0, -.785, 2.105, .185, mat('#fff6e0', emit=.35), extrude=.006)
    text('16:32', 0, -.785, 1.885, .245, mat('#ffd95a', emit=.45), extrude=.006)
    for i in range(12):
        birne((-.77 + i * .14, -.78, 2.29), '#ffdc8a')
    if an:
        point(0, -.1, 1.9, 22, '#ffcf8a', .2)


ORGEL = ('#d8433a', '#2f8fd0', '#3fa56a', '#8a5fc8', '#ff8a3c')


def orgel(c, k=0):
    """Drehorgel auf Wagen, Front nach -y, Hoehe 1.14, Kurbel rechts hinten"""
    g, w, hz = mat('#e2ab3c', .4, .3), mat('#fff3dc', .6), mat('#9a5a30', .6, wood=True)
    m = mat(c, .45)
    box(0, 0, .42, .84, .52, .06, hz, .015); box(0, 0, .48, .78, .46, .4, m, .02)
    box(0, 0, .88, .86, .54, .05, hz, .015)
    for s in (-1, 1):                                                        # Raeder
        o = [(s * .47, math.cos(i / 24 * 6.283) * .26, .27 + math.sin(i / 24 * 6.283) * .26) for i in range(24)]
        tube(o, .024, mat('#4a3a34', .8), True)
        linien([[(s * .47, .0, .27), (s * .47, math.cos(i / 8 * 6.283) * .25, .27 + math.sin(i / 8 * 6.283) * .25)] for i in range(8)], .011, w)
        walze(s * .47, 0, .27, .045, .08, g, 'x', seg=14)
    tube([(-.47, 0, .27), (.47, 0, .27)], .018, '#4a3a34')
    box(0, .2, .06, .06, .06, .38, hz, .01)
    # Pfeifenfront
    prism([(-.39, 0), (.39, 0), (.39, .1), (.2, .16), (0, .26), (-.2, .16), (-.39, .1)], .12, m, (0, -.12, .92), bevel=.012)
    n = 9
    for i in range(n):
        h = .3 - .018 * abs(i - 4) ** 1.5
        cyl(-.3 + i * .075, -.235, .5, .026, h, mat('#ffe9ae', .3, .4), seg=12)
        ball(-.3 + i * .075, -.255, .54, .012, '#5a3a22', scale=(1, .5, 1.2), sub=1)
    prism(stern(.075), .02, g, (0, -.19, 1.06), bevel=.003)
    for s in (-1, 1):
        ball(s * .3, -.19, 1.0, .035, g, sub=2)
    box(0, -.235, .455, .78, .03, .05, g, .008); box(0, -.235, .84, .78, .03, .04, g, .008)
    # Kurbel hinten rechts, damit der Spieler (dahinter) herankommt
    tube([(.39, .08, .72), (.5, .08, .72)], .016, mat('#b9c0cf', .3, .7)); tube([(.5, .08, .72), (.5, .16, .87)], .014, mat('#b9c0cf', .3, .7)); tube([(.5, .16, .87), (.6, .16, .87)], .024, hz)
    # Blechdose fuer Muenzen
    cyl(-.28, .1, .93, .055, .1, mat('#b9c0cf', .35, .6), seg=16)


def karussell(an):
    """Kinderkarussell, Halbmesser 3.6"""
    cyl(0, 0, .0, 3.5, .38, mat('#fff0d4', .7), bevel=.03, seg=48); cyl(0, 0, .16, 3.53, .1, mat(ROT, .6), seg=48)
    cyl(0, 0, .38, .75, 3.0, mat('#3f9f98', .7), seg=24)
    for i in range(8):
        a = i / 8 * 6.283
        box(math.cos(a) * .74, math.sin(a) * .74, .7, .05, .34, 2.1, mat((GELB, CREME)[i % 2], .6), .02, math.degrees(a))
    n = 24
    prof = ((3.95, 3.1), (3.95, 3.45), (2.4, 4.25), (.9, 5.05), (.1, 5.75))
    for t, m in ((0, mat(ROT, .8)), (1, mat('#fff6e6', .8))):
        F = []
        for i in range(t, n, 2):
            a, b = i / n * 6.2832, (i + 1) / n * 6.2832
            for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
                F.append([(math.cos(a) * r0, math.sin(a) * r0, z0), (math.cos(b) * r0, math.sin(b) * r0, z0), (math.cos(b) * r1, math.sin(b) * r1, z1), (math.cos(a) * r1, math.sin(a) * r1, z1)])
        flaechen(F, m)
    cyl(0, 0, 3.12, 3.9, .04, mat('#ffe6b0', .8, emit=.5 if an else 0), seg=48)
    cyl(0, 0, 5.7, .04, .9, '#fff6e6'); prism([(0, 0), (.7, .17), (0, .34)], .02, mat(GELB), (0, 0, 6.22))
    for i in range(48):
        a = i / 48 * 6.283
        birne((math.cos(a) * 3.99, math.sin(a) * 3.99, 3.28), ('#ffdc8a', '#ff7a5a')[i % 2])
    for i in range(10):
        a = i / 10 * 6.283
        x, y = math.cos(a) * 2.6, math.sin(a) * 2.6
        cyl(x, y, .38, .035, 2.75, mat('#e2ab3c', .3, .5), seg=10)
        c = ('#2f8fd0', '#ffd23e', '#e2453a', '#3fa56a', '#ff9fc4')[i % 5]
        z = .55 + .25 * (i % 2)

        def ding(c=c, i=i):
            if i % 2:                                                          # Auto
                box(0, 0, .1, 1.05, .56, .34, mat(c, .4), .1); box(.05, 0, .4, .5, .46, .26, mat(CREME, .4), .08)
                for s in (-.32, .32):
                    walze(s, 0, .12, .13, .6, mat('#39405c', .7), 'y', seg=16)
            else:                                                              # Tasse
                cyl(0, 0, .05, .3, .5, mat(c, .4), r2=.46, seg=24, bevel=.02); cyl(0, 0, .0, .52, .05, mat(CREME, .5), seg=24)
        bau(ding, x, y, z, math.degrees(a) + 90)
    if an:
        point(0, -2.4, 2.8, 60, '#ffcf8a', .3); point(0, 2.4, 2.8, 30, '#ffcf8a', .3)


def kettenflieger(an):
    cyl(0, 0, 0, 2.2, .3, mat(BLAU, .7), seg=36); cyl(0, 0, .3, .55, 6.6, mat('#ff8a3c', .6), r2=.42, seg=24)
    for i in range(6):
        cyl(0, 0, .9 + i * 1.0, .56 - i * .02, .16, mat(CREME, .6), seg=24)
    n, prof = 20, ((3.5, 6.9), (3.5, 7.4), (1.9, 8.0), (.15, 8.9))
    for t, m in ((0, mat('#2f8fd0', .8)), (1, mat('#fff6e6', .8))):
        F = []
        for i in range(t, n, 2):
            a, b = i / n * 6.2832, (i + 1) / n * 6.2832
            for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
                F.append([(math.cos(a) * r0, math.sin(a) * r0, z0), (math.cos(b) * r0, math.sin(b) * r0, z0), (math.cos(b) * r1, math.sin(b) * r1, z1), (math.cos(a) * r1, math.sin(a) * r1, z1)])
        flaechen(F, m)
    cyl(0, 0, 6.92, 3.45, .05, mat('#ffe6b0', .8, emit=.4 if an else 0), seg=36)
    ball(0, 0, 9.0, .22, mat(GELB, .4), sub=3)
    L = []
    for i in range(14):
        a = i / 14 * 6.283
        x, y = math.cos(a), math.sin(a)
        for s in (-.18, .18):
            L.append([(x * 3.2 - y * s, y * 3.2 + x * s, 6.95), (x * 3.5 - y * s, y * 3.5 + x * s, 2.4)])
        box(x * 3.5, y * 3.5, 2.3, .4, .42, .06, mat((ROT, GELB, '#3fa56a')[i % 3], .6), .02, math.degrees(a)); box(x * 3.7, y * 3.7, 2.35, .05, .42, .42, mat((ROT, GELB, '#3fa56a')[i % 3], .6), .02, math.degrees(a))
        birne((x * 3.55, y * 3.55, 7.15), '#ffdc8a')
    linien(L, .012, mat('#dfe6f0', .4, .4))


def mast(x, y, h=4.6, c='#fff0d4', fahne=None):
    cyl(x, y, 0, .055, h, mat(c, .6), seg=12)
    cyl(x, y, 0, .16, .22, mat('#8a8f9f', .8), r2=.09, seg=16)
    ball(x, y, h + .04, .09, mat(GELB, .4), sub=2)
    if fahne:
        prism([(0, 0), (.95, .12), (.7, .32), (.95, .55), (0, .6)], .02, mat(fahne, .8), (x + .05, y, h - .72), (0, 0, random.uniform(-14, 14)))


def laterne8(x, y, an, h=3.7, watt=70):
    c = mat('#2f3550', .6)
    cyl(x, y, 0, .055, h, c, seg=14); cyl(x, y, 0, .14, .32, c, r2=.07, seg=16)
    ball(x, y, h + .16, .2, mat('#fff1b8', emit=7 if an else .5), sub=3); cyl(x, y, h + .32, .23, .13, c, r2=.03, seg=18)
    if an:
        point(x, y, h - .1, watt, '#ffcf8a', .25)


def abfall(x, y, c='#3f9f98'):
    cyl(x, y, .06, .2, .62, mat(c, .6), r2=.23, bevel=.02, seg=20); cyl(x, y, .66, .25, .07, mat(GELB, .6), bevel=.02, seg=20)
    tupfen([(x + random.uniform(-.14, .14), y + random.uniform(-.14, .14), .74) for _ in range(5)], mat('#fff6e6', .9), .06, 1, name='muell')


# ---------- Gelaende ----------
def gelaende(v, oben=False):
    abend = v != 't'
    wiese = mat('#a8a457', .98, noise=.2, noise_scale=.5)
    terrain_(260, 260, wiese, -.05)
    kies = mat('#d9c7a4', .97, noise=.09, noise_scale=1.1, bump=.12)
    # Platz: weiches Oval, dazu Weg nach vorn und Einfahrt nach rechts hinten
    P = []
    for i in range(72):
        a = i / 72 * 2 * math.pi
        r_ = 1 + .03 * math.sin(3 * a + 1) + .02 * math.sin(7 * a)
        P.append((-2 + 27.5 * r_ * abs(math.cos(a)) ** .8 * (1 if math.cos(a) > 0 else -1), 4.5 + 20.5 * r_ * abs(math.sin(a)) ** .8 * (1 if math.sin(a) > 0 else -1), 0))
    netz(P, [tuple(range(72))], kies, 'platz')
    netz([(-11.5, -14, -.006), (-3.5, -14, -.006), (-4.5, -28, -.006), (-6.5, -46, -.006), (-7.5, -70, -.006), (-16.5, -70, -.006), (-14, -46, -.006), (-12, -28, -.006)], [tuple(range(7, -1, -1))], kies, 'weg')
    netz([(20, -1.2, -.004), (60, -.4, -.004), (60, 5, -.004), (20, 4.6, -.004)], [(0, 1, 2, 3)], kies, 'einfahrt')
    n = 2600 if not oben else 900
    S = [(random.uniform(-19, 10), random.uniform(-6, 9)) for _ in range(n)]
    tupfen([(x, y, .004) for x, y in S[::2]], mat('#b8a27e', .95), .022, 1, (1.2, 1, .6), .5, 'laubz'); tupfen([(x, y, .004) for x, y in S[1::2]], mat('#ece0c6', .95), .02, 1, (1.1, 1, .6), .5, 'laubz')
    # Bretterweg zum Podest
    if not oben:
        y, i = -15.0, 0
        while y < 3.35:
            c = random.choice(('#c79a63', '#bd8f59', '#d0a570', '#b88a55'))
            box(-.3 + random.uniform(-.03, .03), y, -.02, 2.5, .27, .045, mat(c, .8, wood=True), .008, random.uniform(-.5, .5)); y += .29; i += 1
    # Grasrand und Laub
    if not oben:
        halme(-60, -56, 30, -17, 16000, h=.13, frei=lambda x, y: -14.5 + (y + 14) * -.06 < x < -3.5 + (y + 14) * .07 or (y > -19 and abs(x + 2) < 22))
    for x, y, r_ in ((-5.6, 6.2, .5), (3.0, 6.3, .5), (-14.8, 9.2, .8), (9.6, 4.0, .45), (-21, 3.6, .8), (-20.5, -4, .9), (7.0, -5.2, .7), (13, 9.6, .8), (-2.5, 9.3, .8), (6.3, 8.2, .6), (-9.5, 5.6, .7), (-17.8, 5.6, .6)):
        laubecke(x, y, r_, 110, s=.075)
    laubflaeche(-22, -9, 16, 12, 420, frei=lambda x, y: math.hypot(x - 2.7, y - 3.2) < 2.7 or (abs(x) < 1.6 and y > -1))
    if not oben:
        laubflaeche(-22, -46, 6, -12, 900, s=.1)


def terrain_(w, d, m, z):
    return netz([(-w / 2, -d / 2, z), (w / 2, -d / 2, z), (w / 2, d / 2, z), (-w / 2, d / 2, z)], [(0, 1, 2, 3)], m, 'boden')


def ferne(v):
    """Baeume, Haeuser, Huegel rundherum (Blicke zwischen 5 und 172 Grad)"""
    an = 0 if v == 't' else .45
    dunst = v == 't'
    W = ('#eec99a', '#e8b088', '#d8c3a0', '#c9d0c4', '#f0d6a8', '#d9a890') if dunst else ('#b98fa8', '#a884a8', '#9c90b4', '#b89aa4', '#8f86ac', '#a88f9c')
    D = ('#a8553c', '#94483a', '#b0684a') if dunst else ('#6f4460', '#604060', '#7a4c62')
    if v == 'x':
        W, D = ('#6f7ab4', '#6672ac', '#7a80b8', '#5f6aa4'), ('#3f4684', '#464a88', '#39407c')
    rg = random.Random(12)
    a = 4.0
    while a < 174:
        w, r_ = rg.uniform(7, 10.5), rg.uniform(56, 64)
        q = math.radians(a + math.degrees(w / 2 / r_))
        fernhaus(math.cos(q) * r_ - 2, math.sin(q) * r_, w, 7, rg.uniform(6, 10.5), rg.choice(W), rg.choice(D), math.degrees(q) - 90, '#8fb4d0' if dunst else '#4a5a98', an, rg.choice((2, 3, 3)), rg.choice((3, 4)), rg.random() < .6)
        a += math.degrees(w / r_) + rg.choice((.4, .4, 2.5))
    a = 8.0
    while a < 172:                                                             # zweite Reihe, hoeher und blasser
        w, r_ = rg.uniform(9, 14), rg.uniform(80, 92)
        q = math.radians(a)
        fernhaus(math.cos(q) * r_, math.sin(q) * r_, w, 8, rg.uniform(9, 15), rg.choice(W), rg.choice(D), math.degrees(q) - 90, '#9fbcd4' if dunst else '#54649c', an, 4, 4, rg.random() < .7)
        a += math.degrees(w / r_) + rg.uniform(.5, 5)
    # Kirchturm
    c, d_ = rg.choice(W), rg.choice(D)
    box(-46, 74, 0, 5, 5, 19, mat(c, .95), 0); cyl(-46, 74, 19, 4.0, 11, mat('#5f8a8a' if dunst else '#4a5a88', .8), r2=.05, seg=4, rot=(0, 0, 45), smooth=False)
    box(-46, 71.4, 13.6, 2.2, .1, 2.2, mat('#fff3dc', emit=0 if dunst else 1.0), 0)
    for x, y, w, d, h, cc in ((-150, 150, 90, 50, 26, 0), (-60, 190, 110, 50, 32, 1), (50, 200, 120, 50, 27, 0), (150, 150, 90, 60, 33, 1), (200, 60, 60, 90, 24, 0), (-190, 60, 60, 80, 22, 1)):
        huegel(x, y, w, d, h, (('#c4a98c', '#b7a498'), ('#8a6f9c', '#79669a'), ('#3f4a8c', '#364080'))['tdx'.index(v)][cc])
    # Baeume
    T = [neu(lambda s=s: kahlbaum(0, 0, 7.5, 1.1, s, c='#8a6650' if dunst else '#5f4a6a')) for s in (1, 4, 9)]
    for L in T:
        for o in L:
            o.hide_render = True
    for i in range(24):
        q = math.radians(6 + i * 7.1 + rg.uniform(-2, 2))
        r_ = rg.uniform(33, 44)
        for o in kopie(T[i % 3], math.cos(q) * r_ - 2, math.sin(q) * r_ * .95 + 2, 0, rg.uniform(0, 360), 1, rg.uniform(.85, 1.25)):
            pass
    for x, y, s, k in ((-37, -20, 1.2, 0), (-46, -8, 1.3, 1), (14, -31, 1.15, 2), (24, -22, 1.2, 0), (33, -10, 1.2, 1), (-33, -33, 1.05, 2)):
        kopie(T[k], x, y, 0, rg.uniform(0, 360), 1, s)
    kahlbaum(-9.4, 14.2, 7.6, 1.0, 21, c='#efe6d6', blaetter=620 if v != 'x' else 160)                          # die eine gelbe Birke


def grundbau(v, an, oben=False, schluessel=True):
    """Podest, Gelaender, Hebelkasten: in allen Ansichten gleich"""
    for i in range(14):
        box(-2.2 + (i + .5) * 3.8 / 14, 4.8, .22, 3.8 / 14 - .012, 1.4, .08, mat(random.choice(('#c99a62', '#bf9059', '#d2a56c')), .8, wood=True), .008)
    box(-.3, 4.8, 0, 3.74, 1.34, .22, mat('#8a5f3c', .8, wood=True), .01)
    box(-.3, 4.08, .2, 3.84, .06, .11, mat(GELB, .5), .01)
    box(-.3, 3.74, 0, 2.2, .66, .15, mat('#b98552', .8, wood=True), .012); box(-.3, 3.42, .1, 2.2, .04, .055, mat(GELB, .5), .008)
    g = mat(GELB, .4)
    X = [-4.6 + i * 4.1 / 4 for i in range(5)]
    tube([(-4.6, 2.6, 0), (-4.6, 2.6, .92), (-4.52, 2.6, 1.02), (-.58, 2.6, 1.02), (-.5, 2.6, .92), (-.5, 2.6, 0)], .042, g)
    tube([(-4.6, 2.6, .55), (-.5, 2.6, .55)], .026, g)
    for x in X:
        cyl(x, 2.6, 0, .036, 1.0, g, seg=14); cyl(x, 2.6, 0, .1, .03, mat('#8a8f9f', .7), seg=16)
    for x in (1.72,):                                                          # kurzes Gelaender rechts am Podest
        tube([(x, 4.2, 0), (x, 4.2, 1.15), (x, 4.3, 1.25), (x, 5.4, 1.25), (x, 5.5, 1.15), (x, 5.5, 0)], .04, g); tube([(x, 4.2, .75), (x, 5.5, .75)], .025, g)
    bau(lambda: hebelkasten(schluessel), 1.9, 3.1)


def rummel(v, oben=False):
    """Alles bauen ausser Licht. v = t, d, x"""
    an = v != 't'
    random.seed(5)
    gelaende(v, oben)
    if not oben:
        ferne(v)
        riesenrad(v, an)
    grundbau(v, an, oben, v != 'x')
    if v != 'x':
        x, y = (4.6, 4.0) if not oben else (6.3, 4.9)
        bau(lambda: mandelstand(an), x, y)
        bau(lambda: kasse(an), *((7.8, 5.2) if not oben else (9.6, 5.6)))
        for i, c in enumerate(ORGEL):
            bau(lambda: orgel(c, i), -12.2 + 1.5 * i, 2.4)
        W = 62 if an else 0
        for art, c, x, y, rot, w in (('apfel', '#3fa56a', -3.6, 16.2, 0, 3.6), ('herz', '#c9365a', 4.6, 16.4, 0, 4.0), ('zucker', '#ff8fb8', 9.6, 16.0, -4, 3.4), ('waffel', '#2f8fd0', 14.2, 15.0, -14, 3.8),
                                     ('dosen', '#ff9a2e', -24.0, .6, 90, 4.0), ('lose', '#8a5fc8', -24.2, 5.8, 82, 4.0), ('ballon', '#3f9f98', -22.4, 10.8, 62, 3.6), ('herz', '#ff8a3c', 19.6, 8.2, -78, 3.8),
                                     ('lose', '#3f9f98', 20.4, -4.6, -96, 4.0), ('apfel', '#e2453a', 19.6, -9.8, -104, 3.6)):
            bau(lambda: bude(art, c, CREME, w, 2.2, an, W), x, y, 0, rot)
        bau(lambda: karussell(an), -15.5, 18.0)
        bau(lambda: kettenflieger(an), 17.5, 23.5)
        # Masten, Lichterketten, Wimpel
        M_ = [(-20.6, -5.2), (-20.4, 8.6), (-11.2, 8.9), (-4.8, 8.8), (9.9, 8.6), (14.8, 9.2), (17.4, -1.6), (15.2, -8.0)]
        for i, (x, y) in enumerate(M_):
            mast(x, y, 4.7, CREME, (ROT, GELB, BLAU, '#3fa56a')[i % 4])
        B = ('#ffdc8a', '#ff9a6a', '#ffdc8a', '#9fdcff')
        for a, b in ((0, 1), (1, 2), (2, 3), (4, 5), (5, 6), (6, 7)):
            kette((*M_[a], 4.55), (*M_[b], 4.55), .75, .5, B)
        kette((5.95, 4.2, 3.0), (7.1, 5.0, 3.0), .18, .3) if not oben else None
        wimpel((-20.4, 8.6, 4.2), (-11.2, 8.9, 4.2), .55); wimpel((9.9, 8.6, 4.2), (14.8, 9.2, 4.2), .4); wimpel((-20.6, -5.2, 4.2), (-20.4, 8.6, 4.2), .6)
        if not oben:
            for x in (-11.8, -3.2):                                            # Eingang vorn, nur in der Totalen zu sehen
                for i in range(7):
                    cyl(x, -26, i * .8, .3, .8, mat(ROT if i % 2 else '#fff6e6', .7), seg=20)
                ball(x, -26, 5.85, .36, mat(GELB, .4), sub=3); prism([(0, 0), (1.5, .3), (0, .65)], .03, mat(BLAU, .8), (x, -26, 6.4)); cyl(x, -26, 6.0, .03, 1.1, '#fff6e6')
            kette((-11.8, -26, 5.3), (-3.2, -26, 5.3), .7, .4, B)
            for s, x0, x1 in ((-1, -44, -12.6), (1, -2.4, 26)):                       # niedriger Seilzaun
                n = int((x1 - x0) / 2.4)
                Q = []
                for i in range(n + 1):
                    x = x0 + (x1 - x0) * i / n
                    cyl(x, -26, -.05, .06, .85, mat('#fff0d4', .7), seg=10)
                    Q += [(x, -26, .72), (x + (x1 - x0) / n / 2, -26, .52)] if i < n else [(x, -26, .72)]
                tube(Q, .03, mat(ROT, .8))
            for x, y in ((-15.5, -30), (-1.8, -31), (-17, -44), (.8, -45)):
                laterne8(x, y, an, watt=120)
            for x, y, r_ in ((-21, -24.6, .9), (-24.5, -25, .7), (-30, -24.4, 1.0), (4, -24.6, .8), (8.5, -24.8, 1.0), (13, -24.4, .8), (-19.5, -39.5, .7), (3.2, -34.6, .6)):
                bl.bush(x, y, r_, '#b58a3e' if r_ < .85 else '#8f9148')
            for x, y, r_, n in ((-18.8, -41.5, .8, 160), (2.8, -40.5, .9, 160), (-17.5, -33, .8, 130), (1.0, -33.6, .8, 130)):
                laubecke(x, y, r_, n, s=.1)
            for x, y, r_ in ((-18.5, -36, 0), (2.4, -38, 0)):
                bl.bench(x, y, 90 if x < -9 else -90, c='#c97a3a', w=1.9)
        for x, y in ((-6.2, 9.4), (11.6, 3.2), (-18.4, -2.6)):
            laterne8(x, y, an)
        abfall(6.35, 3.5) if not oben else None; abfall(-16.2, 9.0, ROT); abfall(10.6, 8.2)
        for x, y, r_ in ((-19.5, 9.8, 20), (12.2, 8.8, -12)):
            bl.bench(x, y, r_, c='#c97a3a', w=1.8)
        # Strohballen und Kisten hinter dem Stand, Kabelbruecke
        for x, y, r_ in ((-7.4, 9.6, 8), (-6.2, 10.0, -14), (11.4, 10.2, 20)):
            box(x, y, 0, 1.0, .5, .45, mat('#e0b757', .95, noise=.25, noise_scale=14), .06, r_)
    else:
        abbau()
    linien(KABEL, .012, mat('#5a4a5a', .8)); KABEL.clear()
    birnen(an, .06)


def kiste(x, y, z, w, d, h, c='#c79a63', rot=0):
    def f():
        box(0, 0, 0, w, d, h, mat(c, .8, wood=True), .012)
        for zz in (.02, h - .12):
            box(0, -d / 2 - .012, zz, w, .025, .1, mat(tint2(c, .82), .8, wood=True), .005)
        for s in (-1, 1):
            box(s * (w / 2 - .06), -d / 2 - .014, 0, .1, .03, h, mat(tint2(c, .82), .8, wood=True), .005)
    return bau(f, x, y, z, rot)


def plane(x, y, w, d, h, c, rot=0):
    """Mit einer Plane zugedeckter Stapel, unten verzurrt"""
    def f():
        rg = random.Random(int(x * 7 + y * 13))
        n, q = 22, 14
        off = rg.random() * 40
        from mathutils import noise as mn

        def p(u, v_):
            a, b = u * 2 - 1, v_ * 2 - 1
            r_ = max(abs(a), abs(b))
            hh = h * (1 if r_ < .62 else max(0, 1 - ((r_ - .62) / .38) ** 1.7)) * (.86 + .22 * mn.noise(Vector((a * 1.6 + off, b * 1.6, 0))))
            k = 1 if r_ < .62 else 1 + .06 * mn.noise(Vector((a * 5, b * 5 + off, 1)))
            s = .62 + (r_ - .62) * .42 if r_ > .62 else r_
            f_ = s / r_ if r_ > 0 else 1
            return a * f_ * w / 2 / .78 * k, b * f_ * d / 2 / .78 * k, max(.01, hh)
        V = [p(i / n, j / q) for j in range(q + 1) for i in range(n + 1)]
        netz(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(q) for i in range(n)], mat(c, .7, noise=.08, noise_scale=2), 'plane', True)
        for s in (-.45, .45):
            linien([[(s * w, -d / 2 * 1.04, .05), (s * w * .8, -d * .3, h * 1.02), (s * w * .8, d * .3, h * 1.02), (s * w, d / 2, .05)]], .018, mat('#fff0d4', .8))
    return bau(f, x, y, 0, rot)


def abbau():
    """Ansicht x: Buden abgebaut, Kisten, Planen, Anhaenger"""
    # Reste des Mandelstands: Gestell, zusammengerollte Markise, Kessel
    for a in (3.5, 5.7):
        for b in (4.1, 5.1):
            cyl(a, b, 0, .05, 2.3, mat(CREME, .7), seg=10)
    tube([(3.5, 5.1, 2.3), (5.7, 5.1, 2.3)], .045, CREME); tube([(3.5, 4.1, 2.3), (5.7, 4.1, 2.3)], .045, CREME)
    for i in range(9):
        walze(3.75 + i * .22, 4.5, .13, .13, .222, mat(ROT if i % 2 else '#fff6e6', .85), 'x', seg=18)
    kiste(5.2, 4.9, 0, .8, .6, .55); kiste(5.15, 4.9, .55, .6, .5, .42, '#b88a55', 8); kiste(6.5, 4.6, 0, .7, .6, .5, '#d0a570', -12)
    cyl(4.35, 5.05, 0, .16, .24, mat('#c8703a', .3, .7), r2=.3, bevel=.02)
    # Kisten und Planen, links und hinten
    for x, y, z, w, d, h, r_ in ((-4.7, 3.7, 0, 1.0, .75, .7, 6), (-5.6, 4.2, 0, .8, .7, .55, -14), (-4.75, 3.75, .7, .7, .6, .5, -8), (-6.9, 6.4, 0, 1.2, .8, .8, 12), (-6.9, 6.5, .8, .8, .6, .55, 2), (-8.2, 5.4, 0, .9, .8, .65, -20),
                                 (3.2, 9.6, 0, 1.2, .9, .8, 4), (4.5, 9.9, 0, 1.0, .8, .6, -9), (3.3, 9.6, .8, .8, .7, .5, 15), (8.6, 4.9, 0, 1.1, .8, .75, 10), (8.7, 4.95, .75, .8, .6, .5, -6), (9.8, 5.6, 0, .9, .8, .6, 24)):
        kiste(x, y, z, w, d, h, random.choice(('#c79a63', '#bd8f59', '#d0a570')), r_)
    for x, y, w, d, h, c, r_ in ((-11.0, 6.5, 3.4, 1.9, 1.5, '#4a7fb0', 10), (-3.4, 15.5, 4.2, 2.2, 1.9, '#5a9a7a', -4), (6.8, 14.6, 4.0, 2.2, 1.7, '#b0605a', 6), (13.5, 9.5, 3.6, 2.4, 1.9, '#4a7fb0', -18), (-18.6, 12, 5.0, 3.2, 2.1, '#8a78b8', 24), (-21, 3, 3.4, 2.4, 1.7, '#5a9a7a', 80), (18.5, 3.6, 4.2, 2.4, 1.8, '#c08a4a', -70)):
        plane(x, y, w, d, h, c, r_)
    # Anhaenger mit Budenteilen
    def haenger():
        box(0, 0, .55, 5.4, 2.1, .16, mat('#5a6480', .7), .03)
        for a in (-1.5, 1.5):
            for s in (-.95, .95):
                walze(a, s, .4, .4, .24, mat('#39405c', .8), 'y', .03, 24); walze(a, s * 1.02, .4, .18, .26, mat('#dfe6f0', .5), 'y', seg=16)
        for i in range(7):                                                      # gestapelte bunte Wandteile
            box(0, -.75 + i * .24, .71, 4.8 - .2 * (i % 2), .1, 1.6 + .15 * (i % 3), mat(('#c9365a', '#3fa56a', '#2f8fd0', '#ff9a2e', '#8a5fc8')[i % 5], .75), .02)
        for a in (-2.6, 2.6):
            for s in (-1, 1):
                box(a, s * 1.0, .7, .08, .08, 1.7, mat('#5a6480', .7), .01)
        tube([(2.7, 0, .6), (4.0, 0, .5)], .06, mat('#5a6480', .7))
        linien([[(q, -1.08, .7), (q, -.8, 2.45), (q, .9, 2.45), (q, 1.08, .7)] for q in (-1.4, 1.4)], .02, mat(GELB, .8))
    bau(haenger, 9.0, 18.5, 0, -8)
    bau(haenger, -14.5, 24, 0, 14)
    # zusammengelegte Wimpel, Kabelrolle, Leiter am Podest
    def rolle_():
        for s in (-.22, .22):
            walze(0, s, .45, .45, .05, mat('#c79a63', wood=True), 'y', .01)
        walze(0, 0, .45, .3, .4, mat('#39405c', .7), 'y')
    bau(rolle_, -2.9, 7.7, 0, 30)
    linien([[(-3.0, 5.7, 0), (-2.55, 6.5, 2.6)], [(-3.45, 5.7, 0), (-3.0, 6.5, 2.6)]] + [[(-3.0 + .45 * k / 9, 5.7 + .8 * k / 9, 2.6 * k / 9), (-3.45 + .45 * k / 9, 5.7 + .8 * k / 9, 2.6 * k / 9)] for k in range(1, 9)], .03, mat('#d0a570', .8, wood=True))
    for x, y in ((-6.2, 9.4), (11.6, 3.2), (-18.4, -2.6), (-15.5, -30), (-1.8, -31)):
        laterne8(x, y, True, watt=110 if y > -20 else 160)
    for i in range(6):                                                         # Abdruecke der Buden im Kies: helle Rechtecke
        x, y, r_ = ((4.6, 16.4, 0), (9.6, 16, -4), (-24, .6, 90), (-24, 5.8, 82), (19.6, 8.2, -78), (-15.5, 18, 0))[i]
        bau(lambda: flaechen([[(-1.8, 0, .006), (1.8, 0, .006), (1.8, 2.2, .006), (-1.8, 2.2, .006)]], mat('#e6d8b8', .97)), x, y, 0, r_)


# ---------- Licht ----------
def licht(v):
    if v == 't':
        sonne((.86, -.42, -.36), 3.7, '#ffd9a0', 1.6)
        sonne((.25, .8, -.55), .95, '#ffe9d2', 20, False)
        himmel([(0, '#ffdca6'), (.07, '#ffd9b0'), (.2, '#dfe0dc'), (.42, '#a3cdee'), (.8, '#6aa6e0')], .7, (-.8, .52, .1), '#ffe9b0', 14, .85)
        for x, y, z, s in ((-90, 170, 72, 7), (-20, 190, 92, 6), (55, 180, 70, 8), (110, 150, 88, 6), (150, 90, 60, 7), (-150, 110, 62, 6)):
            wolke(x, y, z, s, '#ffeeda', .5)
    elif v == 'd':
        sonne((.8, -.5, -.3), .75, '#ffa868', 14)
        sonne((.2, .8, -.6), 1.05, '#c9bdf4', 20, False)
        himmel([(0, '#ff9c50'), (.07, '#ffb476'), (.17, '#f09aa0'), (.32, '#a97fc6'), (.6, '#6a5cb4'), (1, '#4a469c')], .82, (-.8, .52, .05), '#ffc26a', 10, .7)
        for x, y, z, s in ((-90, 170, 66, 7), (30, 190, 80, 8), (130, 130, 62, 7)):
            wolke(x, y, z, s, '#d98aa8', .5)
        point(-.3, 2.0, 4.4, 60, '#ffd6a0', .6); point(-9, -.5, 4.6, 110, '#ffd6a0', .6); point(-16.4, -.6, 4.4, 70, '#ffd6a0', .6); point(3.0, .2, 4.6, 70, '#ffd6a0', .6)
        point(0, 1.6, 22, 900, '#ffd08a', 4)
    else:
        sonne((-.45, .6, -.7), 1.35, '#a9bcff', 3)
        himmel([(0, '#7a86d0'), (.1, '#5f70c4'), (.35, '#3f50a8'), (1, '#2a3a8c')], .85)
        point(-.6, 1.6, 4.2, 80, '#ffd6a0', .6); point(3.0, .4, 4.2, 70, '#ffd6a0', .6); point(-6, 1.5, 4.0, 60, '#ffd6a0', .5)
        point(0, 1.6, 22, 900, '#ffd08a', 4)


# ---------- Ansicht z: Zaunseite ----------
def zaunseite():
    """Lattenzaun y 0 (Latten 1.15 hoch), DU dahinter bei y .55 auf dem Gehweg, dahinter Strasse mit kahlen Baeumen und Haeusern. Sonne kommt hier von rechts vorn (man blickt vom Platz weg)."""
    random.seed(9)
    terrain_(200, 200, mat('#a8a457', .98, noise=.2, noise_scale=.6), -.06)
    netz([(-24, -14, -.004), (24, -14, -.004), (24, -.5, -.004), (-24, -.5, -.004)], [(0, 1, 2, 3)], mat('#d9c7a4', .97, noise=.1, noise_scale=1.2, bump=.12), 'kies')
    tupfen([(random.uniform(-9, 9), random.uniform(-8, -.6), .003) for _ in range(1500)], mat('#b8a27e', .95), .02, 1, (1.2, 1, .6), .5, 'laubz')
    halme(-20, -.75, 20, .25, 5000, h=.13)
    box(0, 1.55, -.1, 60, 2.5, .1, mat('#c9b9a2', .95), 0)                      # Gehweg
    n = int(30 / .62)
    for i in range(n):
        for j in range(4):
            box(-15 + (i + .5 + .5 * (j % 2)) * .62, .62 + j * .62, -.02, .6, .6, .03, mat(random.choice(('#dccbb0', '#d3c1a4', '#e3d4bb')), .95), .008)
    box(0, 2.95, -.1, 60, .22, .13, mat('#b9b4ac', .9), .02)
    box(0, 6.3, -.14, 120, 6.5, .1, mat('#7a7684', .9, noise=.1, noise_scale=1.2), 0)
    for i in range(-9, 10):
        box(i * 3.2, 6.3, -.042, 1.6, .13, .006, mat('#f4efe2', .9), 0)
    box(0, 9.65, -.1, 60, .22, .13, mat('#b9b4ac', .9), .02); box(0, 11.1, -.1, 60, 2.6, .1, mat('#cdbda4', .95, noise=.08), 0)
    # Zaun
    hz = (mat('#fff3dc', .75), mat('#f6e6c8', .75), mat('#fff8e8', .75))
    for i in range(-62, 63):
        x = i * .19
        prism([(-.065, 0), (.065, 0), (.065, 1.06), (0, 1.15), (-.065, 1.06)], .032, hz[i % 3], (x, -.02, .0), (0, 0, random.uniform(-1, 1)), .006)
    for z in (.28, .84):
        box(0, .03, z, 23.8, .045, .09, hz[1], .008)
    for i in range(-5, 6):
        box(i * 2.3 + .6, .09, 0, .1, .1, 1.02, hz[1], .012)
    # Wimpel vom Rummel am Zaun, Laub
    for x, y, r_, n in ((-3.2, -.25, .5, 150), (2.6, -.2, .4, 110), (-6.6, -.3, .5, 120), (6.2, -.3, .6, 140), (-1.2, 2.5, .6, 120), (4.0, 2.6, .5, 110), (-7, 2.5, .6, 120)):
        laubecke(x, y, r_, n)
    laubflaeche(-12, -6, 12, 3, 260); laubflaeche(-20, 3, 20, 13, 420, s=.09)
    # kahle Baeume an der Strasse
    for i, x in enumerate((-13.6, -8.3, -3.4, 2.7, 7.6, 12.8, 18.4, -19)):
        kahlbaum(x, 10.4 + .3 * (i % 2), 6.6 + .5 * (i % 3), 1.0, 30 + i, c='#8a6650', blaetter=70 if i % 3 == 1 else 14)
        box(x, 10.5, -.02, 1.1, 1.1, .05, mat('#8a6a48', .97), .01)
    # Haeuser gegenueber
    bl.house(-14.6, 17.2, 7.0, 5.5, 5.4, '#e8b48c', '#a4503c', cols=3, shutters='#fff3dc', floors=2)
    bl.house(-7.0, 17.6, 6.4, 5.5, 5.8, '#f3d79a', '#b3533a', cols=3, timber=True, floors=2)
    bl.house(.2, 17.2, 6.6, 5.5, 5.2, '#a9c8c4', '#94483a', cols=3, shutters='#d8705a', floors=2)
    bl.house(7.4, 17.6, 6.4, 5.5, 5.8, '#f0cfa8', '#a4503c', cols=3, timber=True, floors=2)
    bl.house(14.8, 17.2, 6.8, 5.5, 5.4, '#d99a80', '#94483a', cols=3, shutters='#5f9a94', floors=2)
    bl.house(22.0, 17.6, 6.4, 5.5, 5.6, '#ead0a0', '#b3533a', cols=3, floors=2); bl.house(-22.0, 17.6, 6.4, 5.5, 5.6, '#c9d0c4', '#a4503c', cols=3, floors=2)
    for a, w, h, c in ((60, 60, 20, '#c4a98c'), (90, 70, 24, '#b7a498'), (120, 60, 20, '#c4a98c'), (35, 60, 22, '#b7a498'), (145, 60, 22, '#b7a498')):
        huegel(math.cos(math.radians(a)) * 130, math.sin(math.radians(a)) * 130, w, 30, h, c)
    laterne8(-5.6, 2.55, False, 3.9); laterne8(9.6, 2.55, False, 3.9)

    def auto(c):
        box(0, 0, .28, 3.7, 1.55, .55, mat(c, .4), .16); box(-.15, 0, .78, 2.1, 1.4, .55, mat('#dfe9f2', .3), .18); box(-.15, 0, 1.27, 1.9, 1.35, .09, mat(c, .4), .04)
        for a in (-1.15, 1.15):
            for s in (-.74, .74):
                walze(a, s, .32, .32, .2, mat('#39405c', .8), 'y', .03, 24); walze(a, s * 1.03, .32, .16, .2, mat('#dfe6f0', .5), 'y', seg=16)
        for s in (-.5, .5):
            ball(-1.85, s, .62, .11, mat('#fff3c8', .4, emit=.3), scale=(.5, 1, 1), sub=2)
    bau(lambda: auto('#c9564a'), 6.9, 8.75); bau(lambda: auto('#4f8fb8'), -9.4, 8.75)
    # Briefkasten und Muelltonne vor den Haeusern, Hecke
    for x0, x1 in ((-11.2, -9.6), (-3.6, -2.4), (3.6, 4.6), (10.8, 12.0)):
        bl.hedge(x0, 13.4, x1, 13.4, .9, .5, '#a07a44')
    sonne((-.62, .7, -.36), 3.5, '#ffd9a0', 1.6)
    sonne((.7, .3, -.6), .7, '#d8e2ff', 20, False)
    himmel([(0, '#ffe4c0'), (.08, '#fbe0c8'), (.22, '#cfdfe8'), (.45, '#9cc8ec'), (.8, '#6aa6e0')], .72)
    for x, y, z, s in ((-70, 170, 60, 6), (20, 190, 72, 7), (80, 160, 58, 6)):
        wolke(x, y, z, s, '#ffeeda', .5)


ANK = {'edda': (-2.25, 2.95, 0), 'du': (-1.2, 2.95, 0), 'koschel': (2.7, 3.2, 0), 'nebenher': (1.0, 3.9, 0), 'gondel': (0, 5.0, .3), 'hebel_gelb': (1.66, 3.2, 1.31), 'hebel_weiss': (1.9, 3.2, 1.31), 'hebel_blau': (2.14, 3.2, 1.31),
       'schluessel': (2.1, 2.68, .56), 'schluesselloch': (2.1, 2.85, .53), 'theke': (4.4, 3.9, 1.02), 'stand': (4.6, 3.3, 0), 'verkaeufer': (4.4, 4.75, .1), 'kasse': (7.8, 4.2, 0), 'schild': (7.8, 4.42, 2.0), 'du_eimer': (-14.5, .6, .34), 'polizist': (-17.2, 1.6, 0),
       'edda13': (-4.3, 2.95, 0), 'feuerwehr': (14, 2, 0), 'nabe': (0, 7.4, 22), 'rad_ebene': (0, FY, 22), 'mama0': (-10, 1.2, 0), 'mama1': (1.2, 2.0, 0), 'fw0': (13, 1.6, 0), 'fw1': (4.0, 2.2, 0), 'sonne_tief': (-400, 260, 14), 'sonne_rand': (-400, 260, 2)}
ANK.update({'orgel%d' % (i + 1): (-12.2 + 1.5 * i, 3.2, 0) for i in range(5)})
for _k in range(24):
    _s, _c = speiche(_k)
    ANK['gond%d' % _k] = (round(_s * R, 3), GY, round(NZ + _c * R - AUF, 3))


def radbilder(v):
    """Drehteile freigestellt (fuer ein drehendes Rad als Requisit)"""
    s = bpy.context.scene
    behalten = set(RAD)
    for o in s.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and o not in behalten:
            o.visible_camera = False
            if max(o.dimensions[:2]) < 60 or o in GONDELN:
                o.hide_render = True                                 # nur der Boden bleibt (Licht von unten)
    s.view_settings.exposure = BEL[v]
    s.render.film_transparent, s.render.image_settings.file_format, s.render.image_settings.color_mode = True, 'PNG', 'RGBA'
    s.cycles.samples = 24
    c = camera((0, -60, NZ), (0, 6, NZ), 50)
    c.data.type, c.data.ortho_scale = 'ORTHO', 45
    s.render.resolution_x = s.render.resolution_y = 2000
    s.render.filepath = os.path.join(bl.OUT, 'e8_rad_%s.png' % v)
    bpy.ops.render.render(write_still=True)
    for o in RAD:
        o.hide_render = True
    for f, (G, x, z) in EINZELN.items():
        for o in G:
            o.visible_camera, o.hide_render = True, False
        c = camera((x, -60, z + 1.3), (x, 6, z + 1.3), 50)
        c.data.type, c.data.ortho_scale = 'ORTHO', 3.6
        s.render.resolution_x = s.render.resolution_y = 360
        s.render.filepath = os.path.join(bl.OUT, 'e8_rad_%s_gondel_%s.png' % (v, f[1:]))
        bpy.ops.render.render(write_still=True)
        for o in G:
            o.visible_camera, o.hide_render = False, True
    print('RADBILDER', v, sorted(EINZELN), flush=True)


if __name__ == '__main__':
    WANT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
    for v in 'tdxz':
        if WANT and v != WANT:
            continue
        reset(5)
        RAD.clear(); GONDELN.clear(); EINZELN.clear(); BIRNEN.clear(); KABEL.clear()
        if v == 'z':
            zaunseite()
            camera((.9, -2.3, 1.45), (0, .4, 1.3), 31)
            render('e8_rummel', v, {'du': (0, .55, 0), 'zaun': (0, -.03, 1.15), 'links': (-3.0, .7, 0), 'rechts': (3.0, .7, 0)}, exposure=-.02)
            continue
        rummel(v)
        licht(v)
        if '--rad' in sys.argv:
            radbilder(v)
            continue
        camera((-14, -58, 1.7), (0, 6, 19), 24)
        render('e8_rummel', v, ANK, exposure=BEL[v])
