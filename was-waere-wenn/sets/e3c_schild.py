"""Ortsrand von Obernicken, Freitagabend, golden (Folge 3, Kapitel 'schild').
Ansicht a = Abend, Totale quer. Ansicht b = derselbe Ort am Tag (Vormittag, Laternen und Fenster aus; Kapitel 'regel').

KOORDINATEN (Meter; x rechts = hinaus ins Weite, -x = zum Dorf, y nach hinten, z hoch; Boden z = 0 bis 14 m um das Schild)
  Landstrasse    y -2..2, laeuft in x-Richtung. Ab |x| > 14 schwingt sie leicht (Mitte = yc(x)) und folgt dem Gelaende gh(x, y).
  GRENZE         x = 0: heller Granitstreifen quer ueber die Strasse (x -.17..  .17). Links davon Dorfpflaster, Bordstein (z .1), Gehweg
                 (y 2.25..3.35, z .1, endet bei x = -.62); rechts davon Asphalt mit broeckeligem Rand, Gras und Loewenzahn bis an die Fahrbahn.
  Ortsschild     Mitte (0, 2.7), Tafel z 1.42..2.36, 1.62 breit, Pfosten bei (-.4, 2.1) und (.35, 3.3). Vorderseite zeigt nach (+x, -y),
                 32 Grad zur Kamera gedreht; Rueckseite (vom Dorf aus gesehen) mit rotem Schraegstrich.
  Zaun           Linie y = 3.4 von x = 1 bis 37, Hoehe 1.08; seitlich von (1, 3.4) nach hinten bis (1, 30). Gatter bei x 12.6..15.4.
  Kuh            (4.6, 5), 1.9 m rundum frei. Traenke (alte Badewanne) bei (9.4, 7.6). Maulwurfshuegel bei (2.6, 9) und (7.2, 11).
  Standplaetze   du nach drei Schritten (2.4, 1.2); drei Schritte zurueck, am Schild (-.55, 1.2); Filz am Schild (-1.75, 1.35); auf dem Weg (-6, .9).
  Laterne        (-9.8, -3.1), Bank (-6.9, 4.15), Hecke hinter dem Gehweg x -38..-11, Obstbaeume bei (-6.5, 11), (-13, 9), (-10.5, 17), (-19, 13).
  Dorf           x -160..-84, y -45..80 auf einem flachen Huegel; Turm (Groesse 1.3, Uhr zum Schild gedreht) bei TURM = (-104, 30).
  Sueden (-y)    Wiese ohne Hindernisse bis y = -12 (Kameraplatz), dahinter Heuballen, Birken, Hecken, Scheune (-34, -75).
  Weite (+x)     Schlaengelstrasse, Felder, Hochsitz (46, 17), Hof (150, 32).
  Sonne          steht vorn rechts (Richtung (.77, -.64)), Schatten fallen nach hinten links Richtung Dorf. Sichtbar im Blick nach (+x, -y).
"""
from bl import *
import numpy as np
from mathutils import noise as _mn

reset(83)
SX_, SY_ = .77, -.64                    # Richtung zur Sonne
TURM, TS = (-104, 30), 1.3
RNG = np.random.default_rng(8)


# ---------- Gelaende ----------
def sm(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def yc(x):
    """Strassenmitte."""
    if x > 14:
        t = x - 14
        return 13 * math.sin(t / 27) * sm(0, 45, t)
    if x < -14:
        t = -14 - x
        return 5 * math.sin(t / 24) * sm(0, 40, t)
    return 0


def gh(x, y):
    """Bodenhoehe: nah flach, fern sanfte Wellen, ringsum ansteigend, Dorf auf flachem Huegel."""
    r = math.hypot(x, y)
    k = sm(15, 60, r)
    if not k:
        return 0
    h = 5.5 * _mn.noise(Vector((x * .013 + 3.1, y * .013, .7))) - 1.0
    h += max(0, r - 95) * .10
    h += 8.5 * math.exp(-((x + 122) ** 2 / 42 ** 2 + (y - 16) ** 2 / 55 ** 2)) - 2.5 * math.exp(-((x - 62) ** 2 + y ** 2) / 45 ** 2)
    return h * k


def mesh(V, F, mats, idx=None, smooth=False):
    me = bpy.data.meshes.new('q')
    me.from_pydata(V, [], F)
    for m in mats:
        me.materials.append(M(m))
    if idx is not None:
        me.polygons.foreach_set('material_index', idx)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new('q', me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


# Felder: Streifen parallel zur Strasse, Farbe je Feld, dazu Maehstreifen
FELD = ['#8fbf3f', '#a9c94a', '#e9c552', '#79ad3c', '#d9b04a', '#9cc648', '#f0d23c', '#86b544', '#b98a55', '#a2c750']
fm = []
for c in FELD:
    fm += [mat(c, .95, noise=.14, noise_scale=.25), mat(tint(c, .92), .95, noise=.14, noise_scale=.25)]
WIESE = len(fm)
fm += [mat('#86bd3c', .95, color2='#74ab36', noise_scale=.8), mat('#90c343', .95, color2='#7fb43b', noise_scale=.7)]
Q = 2.5
N = 124
V = [(i * Q, j * Q, gh(i * Q, j * Q) - .03) for j in range(-N, N + 1) for i in range(-N, N + 1)]
F, I = [], []
XK = sorted([-300, -240, -190, -150, -62, -36, 37.5, 62.5, 95, 130, 175, 225, 300])
YK = sorted([-300, -240, -190, -140, -105, -72, -46, -26, 30, 55, 82, 115, 155, 205, 300])
wahl = {}
for j in range(-N, N):
    for i in range(-N, N):
        x, y = (i + .5) * Q, (j + .5) * Q
        a = (j + N) * (2 * N + 1) + i + N
        F.append((a, a + 1, a + 2 * N + 2, a + 2 * N + 1))
        cx, cy = sum(x > q for q in XK), sum(y > q for q in YK)
        dorf = -150 < x < -62 and -46 < y < 82
        nah = -36 < x < 37.5 and -26 < y < 30
        if nah or dorf:
            I.append(WIESE + (int(y // 5) % 2 if 1 < x < 37 and 3 < y < 30 else 0))
        else:
            if (cx, cy) not in wahl:
                frei = [q for q in range(len(FELD)) if q not in (wahl.get((cx - 1, cy)), wahl.get((cx, cy - 1)), wahl.get((cx - 1, cy - 1)), wahl.get((cx + 1, cy - 1)))]
                wahl[cx, cy] = random.choice(frei)
            quer = (cx + cy) % 2
            I.append(wahl[cx, cy] * 2 + (i // 2 if quer else j // 2) % 2)
mesh(V, F, fm, I, True)


def band(x0, x1, a, b, m, dz=.02, st=1.5):
    """Streifen entlang der Strasse (a, b = Abstand von der Mitte)."""
    n = max(1, int(abs(x1 - x0) / st))
    V = []
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        for d in (a, b):
            V.append((x, yc(x) + d, gh(x, yc(x) + d) + dz + .1 * sm(14, 60, abs(x))))
    F = [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]
    if dz > .05:                                                # erhoehte Streifen bekommen Seitenflaechen
        k = len(V)
        V += [(x, y, z - .45) for x, y, z in V]
        F += [q for i in range(n) for q in ((2 * i, 2 * i + 2, k + 2 * i + 2, k + 2 * i), (2 * i + 1, 2 * i + 3, k + 2 * i + 3, k + 2 * i + 1))]
    return mesh(V, F, [m])


# ---------- Strasse draussen (x > 0): Asphalt mit ausgefranstem Rand ----------
ASP = mat('#8d8791', .95, color2='#7f7a86', noise=.1, noise_scale=1.1, bump=.1)
nx = 130
V, F = [], []
for i in range(nx + 1):
    x = 14.0 * i / nx
    for s in (-1, 1):
        V.append((x, s * (1.97 + .1 * _mn.noise(Vector((x * 2.6, s * 9, 0))) + .05 * _mn.noise(Vector((x * 9, s * 4, 0)))), .012))
for i in range(nx):
    F.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
mesh(V, F, [ASP])
V, F = [], []                                                   # Schotterrand, faellt zur Wiese hin ab
for s in (-1, 1):
    k = len(V)
    for i in range(57):
        x = i * .25
        V += [(x, s * 1.7, .008), (x, s * 2.08, .004), (x, s * (2.45 + .06 * _mn.noise(Vector((x * 3, s * 5, 2)))), -.034)]
    F += [q for i in range(56) for j in (0, 1) for q in [(k + 3 * i + j, k + 3 * i + 3 + j, k + 3 * i + 4 + j, k + 3 * i + 1 + j)]]
mesh(V, F, [mat('#c2a271', 1, noise=.25, noise_scale=7)], smooth=True)
band(14, 290, -2.0, 2.0, ASP, .012)
band(14, 290, -2.5, 2.5, mat('#c2a271', 1, noise=.25, noise_scale=5), .0)
WS = mat('#f4ecd8', .9, noise=.12, noise_scale=14)
for i in range(34):                                             # Mittelstriche, nur draussen
    x = 1.6 + i * 3.6
    band(x, x + 1.7, -.06, .06, WS, .02, .6)
for x, y, w, d in ((5.4, -1.05, 1.5, .8), (9.6, .95, 1.1, .7)):  # Flickstellen
    box(x, y, .004, w, d, .013, mat('#77717f', .95, noise=.1, noise_scale=8), 0, 3)
for _ in range(420):
    x, y = random.uniform(.3, 13), random.uniform(-1.9, 1.9)
    box(x, y, .008, .028, .02, .008, random.choice(['#a59fa8', '#726d7a', '#b5adb0']), 0, random.uniform(0, 90))

# ---------- Dorfpflaster (x < 0), Bordstein, Gehweg ----------
PF = [mat(c, .85, noise=.08, noise_scale=3) for c in ('#cfa98a', '#c49c7f', '#d8b596', '#bb9378', '#c9a48c')]


def platten(x0, x1, y0, y1, tw, td, z, ms, gap=.018, versatz=True):
    V, F, I = [], [], []
    a, b = int(round((x1 - x0) / tw)), int(round((y1 - y0) / td))
    for j in range(b):
        off = tw / 2 if versatz and j % 2 else 0
        for i in range(-1 if off else 0, a):
            p, q = max(x0 + i * tw + off + gap / 2, x0), min(x0 + (i + 1) * tw + off - gap / 2, x1)
            if q - p < .03:
                continue
            c, d = y0 + j * td + gap / 2, y0 + (j + 1) * td - gap / 2
            h, e, n = z - random.random() * .006, .014, len(V)
            V += [(p, c, z - .05), (q, c, z - .05), (q, d, z - .05), (p, d, z - .05), (p + e, c + e, h), (q - e, c + e, h), (q - e, d - e, h), (p + e, d - e, h)]
            F += [(n + 4, n + 5, n + 6, n + 7), (n, n + 1, n + 5, n + 4), (n + 1, n + 2, n + 6, n + 5), (n + 2, n + 3, n + 7, n + 6), (n + 3, n, n + 4, n + 7)]
            I += [random.randrange(len(ms))] * 5
    mesh(V, F, ms, I)


box(-7.08, 0, -.1, 13.84, 4.0, .085, mat('#8f7564', 1), 0)
platten(-14, -.17, -2, 2, .27, .2, .014, PF)
band(-14, -100, -2, 2, mat('#c59f82', .95, color2='#b18a70', noise=.2, noise_scale=2.4), .012)
GR = [mat(tint('#e6ddd0', k), .8, noise=.07, noise_scale=12) for k in (.93, 1, 1.04)]
for i in range(9):                                              # DIE GRENZE: Granitstreifen
    y = -2.0 + (i + .5) * 4 / 9
    box(0, y, -.08, .33, 4 / 9 - .016, .102, GR[i % 3], .012)
for s in (-1, 1):
    x = -14.0
    while x < -.65:                                             # Bordsteine, letzter Stein abgeschraegt am Schild
        w = min(.9, -.5 - x)
        box(x + w / 2, s * 2.12, -.08, w - .015, .19, .2, GR[random.randrange(3)], .025)
        x += .9
    o = box(-.31, s * 2.12, -.1, .4, .19, .19, GR[1], .025)
    o.rotation_euler = (0, math.radians(13), 0)
    y0, y1 = (2.24, 3.36) if s > 0 else (-3.36, -2.24)
    box(-7.31, (y0 + y1) / 2, -.08, 13.38, 1.12, .14, mat('#a08770', 1), 0)
    platten(-14, -.8, y0, y1, .56, .56, .11, [mat(c, .9, noise=.07, noise_scale=8) for c in ('#e2c9a5', '#d9be98', '#e9d2b0')])
    for i in range(3):                                          # Abschluss quer am Gehwegende
        box(-.7, y0 + .19 + i * .375, -.08, .17, .36, .195, GR[i], .02)
    x = -14.0
    while x < -.9:                                              # Rasenkante
        box(x + .45, s * 3.42, -.08, .885, .09, .2, GR[random.randrange(3)], .02)
        x += .9
    band(-14, -100, s * 2.0, s * 2.22, mat('#e6ddd0', .9), .1)
    band(-14, -100, s * 2.22, s * 3.4, mat('#dcc39e', .95, noise=.1, noise_scale=2), .09)
for i in range(3):                                              # verlorene Pflastersteine hinter der Grenze
    box((.42, .75, .5)[i], (-1.75, 1.72, 1.3)[i] if i < 2 else -1.35, .0, .2, .14, .03, PF[i], .012, (12, 40, 70)[i])

# ---------- Ortsschild ----------
GELB, SCHW, ROT = mat('#ffc61a', .55), mat('#1f1d24', .6), mat('#d8261c', .5)
DREH = 90 - 32                                                  # Tafel: 0 = Blickseite nach -y, 90 = nach +x
A = math.radians(DREH)


def T(u, v, z=0):
    """Tafelkoordinaten: u entlang der Tafel (rechts in Leserichtung), v nach vorn."""
    return (u * math.cos(A) + v * math.sin(A), 2.7 + u * math.sin(A) - v * math.cos(A), z)


SB, SZ, SH = 1.62, 1.42, .94
stahl = mat('#a9b0ba', .4, .4)
for u in (-.75, .75):
    x, y, _ = T(u, -.045)
    cyl(x, y, -.1, .038, SZ + SH + .02, stahl, seg=20)
    ball(x, y, SZ + SH - .06, .042, stahl, scale=(1, 1, .7), sub=3)
    cyl(x, y, -.02, .13, .06, mat('#c9c0b4', .95, noise=.15), r2=.1)
    for z in (SZ + .17, SZ + SH - .2):
        box(x, y, z, .12, .1, .045, stahl, .008, DREH)


def platte(b, h, d, v, m, r=.09):
    """Tafel mit runden Ecken."""
    P = []
    for cx, cz, a0 in ((b / 2 - r, h / 2 - r, 0), (-b / 2 + r, h / 2 - r, 90), (-b / 2 + r, -h / 2 + r, 180), (b / 2 - r, -h / 2 + r, 270)):
        P += [(cx + math.cos(math.radians(a0 + k * 11.25)) * r, cz + math.sin(math.radians(a0 + k * 11.25)) * r) for k in range(9)]
    x, y, z = T(0, v, SZ + SH / 2)
    return prism(P, d, m, (x, y, z), (0, 0, DREH))


platte(SB, SH, .026, .02, GELB)
for v, s in ((.035, 1), (.005, -1)):                            # schwarze Linie innen, beidseitig
    platte(SB - .07, SH - .07, .006, v, SCHW, .07)
    platte(SB - .115, SH - .115, .008, v + s * .002, GELB, .052)
x, y, z = T(0, .045, SZ + SH / 2 - .005)
vs = text('Obernicken', x, y, z, .385, SCHW, (90, 0, DREH), .003, 'Baloo2-ExtraBold.ttf')
x, y, z = T(0, -.004, SZ + SH / 2 - .005)
rs = text('Obernicken', x, y, z, .385, SCHW, (90, 0, DREH + 180), .003, vs.data.font.filepath.split('/')[-1])
x, y, z = T(0, -.012, SZ + SH / 2)
o = box(x, y, z, 1.66, .008, .085, ROT, 0, DREH)
o.location.z = z
o.rotation_euler = (0, math.radians(26), A)
o.scale.x = .93

# ---------- Zaun ----------
HZ = [mat(c, .85, wood=True) for c in ('#b98552', '#a97646', '#c6935f')]


def zaun(x0, y0, x1, y1, st=2.0, ohne=()):
    L = math.hypot(x1 - x0, y1 - y0)
    n = max(1, round(L / st))
    w = math.degrees(math.atan2(y1 - y0, x1 - x0))
    P = [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n + 1)]
    for k, (x, y) in enumerate(P):
        if k in ohne or k - n - 1 in ohne:
            continue                                            # Eckpfosten steht schon
        h = 1.08 + random.uniform(-.04, .04)
        z = gh(x, y)
        cyl(x, y, z - .3, .062, h + .3, random.choice(HZ), r2=.055, seg=14, bevel=.012)
        cyl(x, y, z + h, .055, .02, mat('#e0b683', .8), r2=.045, seg=14)
    lauf = 0
    for (a, b), (c, d) in zip(P, P[1:]):
        lauf += 1
        for zz in (.36, .78):
            q = random.uniform(-.025, .025)
            o = box((a + c) / 2, (b + d) / 2, 0, L / n + .16, .045, .13, random.choice(HZ), .014, w)
            za, zb = gh(a, b) + zz + q, gh(c, d) + zz - q
            o.location.z = (za + zb) / 2 + .065
            o.location.x += (.055 + .012 * (lauf % 2)) * math.sin(math.radians(w))
            o.location.y -= (.055 + .012 * (lauf % 2)) * math.cos(math.radians(w))
            o.rotation_euler = (0, -math.atan2(zb - za, L / n), math.radians(w))


zaun(1, 3.4, 12.6, 3.4, 1.93)
zaun(15.4, 3.4, 37, 3.4, 2.16)
zaun(1, 3.4, 1, 29.4, 2, (0,))
zaun(1, 29.4, 37, 29.4, 2.4, (0,))
zaun(37, 3.4, 37, 29.4, 2.4, (0, -1))
for z in (.22, .5, .78, 1.02):                                  # Gatter
    box(14, 3.36, z, 2.66, .04, .1, HZ[2], .012)
o = box(14, 3.33, .6, 2.7, .035, .09, HZ[0], .01)
o.rotation_euler = (0, math.radians(17), 0)
for x in (12.72, 15.28):
    box(x, 3.36, .16, .09, .05, 1.02, HZ[1], .012)

# Traenke: alte Badewanne auf Loewenfuessen, Milchkanne, Leckstein
em = mat('#f3ead9', .35)
n, V, F = 32, [], []
for r, z in ((.62, .1), (.8, .26), (.86, .62), (.92, .66), (.92, .63), (.82, .6), (.76, .3)):
    for i in range(n):
        a = i / n * 6.2832
        V.append((9.4 + math.copysign(abs(math.cos(a)) ** .7, math.cos(a)) * r, 7.6 + math.copysign(abs(math.sin(a)) ** .8, math.sin(a)) * r * .46, z))
for k in range(6):
    for i in range(n):
        F.append((k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i))
F.append(tuple(range(n))[::-1])
mesh(V, F, [em], smooth=True)
cyl(9.4, 7.6, .5, .8, .03, mat('#7fb6cf', .1)).scale.y = .46
for a in (-1, 1):
    for b in (-1, 1):
        ball(9.4 + a * .5, 7.6 + b * .22, .07, .08, mat('#c79a4a', .4, .5), sub=3)
tube([(10.2, 7.6, .6), (10.24, 7.6, .85), (10.1, 7.6, .9), (10.02, 7.6, .82)], .022, mat('#c79a4a', .4, .5))
cyl(11.1, 7.9, 0, .17, .48, mat('#b9c0c9', .35, .6), bevel=.02)
cyl(11.1, 7.9, .48, .16, .1, mat('#b9c0c9', .35, .6), r2=.09)
cyl(11.1, 7.9, .58, .11, .05, mat('#b9c0c9', .35, .6), bevel=.01)
for x, y, r in ((2.6, 9, .3), (3.3, 9.5, .22), (7.2, 11, .32), (12.5, 13, .3), (-3.2, 7.4, .24)):
    ball(x, y, .02, r, mat('#8a5f3c', 1, noise=.3, noise_scale=8), scale=(1, 1, .55), lumpy=.35, sub=3)

# ---------- Laterne, Bank, Kuebel (Dorfseite) ----------
lamp_post(-9.8, -3.12, 3.5, on=True)
bench(-6.9, 4.15, 0, '#c4763c')
for x in (-3.4,):
    cyl(x, 3.0, .1, .24, .36, mat('#d9693a', .8, noise=.08), r2=.31, bevel=.02)
    cyl(x, 3.0, .4, .33, .07, mat('#c95a2f', .8), bevel=.015)
    for i in range(46):
        a, q = random.random() * 6.28, .3 * math.sqrt(random.random())
        o = ball(x + math.cos(a) * q, 3.0 + math.sin(a) * q, .5 + random.uniform(0, .14), .055, random.choice(['#4fa03a', '#6fbf45', '#3d8733']), scale=(1, 1, .5), sub=2)
    for i in range(22):
        a, q = random.random() * 6.28, .3 * math.sqrt(random.random())
        ball(x + math.cos(a) * q, 3.0 + math.sin(a) * q, .64 + random.uniform(-.03, .08), .05, random.choice(['#ff5f7e', '#ffffff', '#ffd23e']), scale=(1, 1, .7), sub=2)


# ---------- Laub ----------
def leafify(objs, size=.09, per=1.0, cols=('#6fbf3a', '#9ad24e', '#4a9a38')):
    """Blaetter auf die Laubkugeln (aus strasse.py)."""
    bpy.context.view_layer.update()
    rng = np.random.default_rng(5)
    VV = [[], [], []]
    for o in objs:
        me = o.data
        n = len(me.vertices)
        co = np.empty(n * 3); me.vertices.foreach_get('co', co)
        no = np.empty(n * 3); me.vertices.foreach_get('normal', no)
        mw = np.array(o.matrix_world)
        co = co.reshape(-1, 3) @ mw[:3, :3].T + mw[:3, 3]
        no = no.reshape(-1, 3) @ np.linalg.inv(mw[:3, :3])
        no /= np.linalg.norm(no, axis=1, keepdims=True) + 1e-9
        ext = co.max(0) - co.min(0)
        k = int(3.14 * (ext[0] * ext[1] + ext[0] * ext[2] + ext[1] * ext[2]) / 3 / (size * size) * .62 * per)
        idx = rng.integers(0, n, k)
        jit = rng.normal(0, ext.mean() * (.075 if n < 200 else .035), (k, 3))
        jit -= no[idx] * (jit * no[idx]).sum(1, keepdims=True) * .8
        p = co[idx] + jit + no[idx] * size * rng.uniform(.1, .5, (k, 1))
        nn = no[idx] + rng.normal(0, .42, (k, 3))
        nn /= np.linalg.norm(nn, axis=1, keepdims=True)
        t = np.cross(nn, rng.normal(0, 1, (k, 3))); t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
        b = np.cross(nn, t)
        s = size * rng.uniform(.6, 1.15, (k, 1))
        q = np.stack([p - t * s * .75, p + b * s * .36 + nn * s * .1, p + t * s * .75, p - b * s * .36 + nn * s * .1], 1)
        c = rng.choice(3, k, p=[.5, .27, .23])
        for j in range(3):
            VV[j].append(q[c == j])
    for j in range(3):
        viele(np.concatenate(VV[j]).reshape(-1, 3), 4, mat(cols[j], .75))


def viele(v, k, m):
    """Viele einzelne k-Ecke auf einmal."""
    n = len(v) // k
    me = bpy.data.meshes.new('viele')
    me.vertices.add(n * k); me.vertices.foreach_set('co', np.asarray(v, 'f4').ravel())
    me.loops.add(n * k); me.loops.foreach_set('vertex_index', np.arange(n * k))
    me.polygons.add(n); me.polygons.foreach_set('loop_start', np.arange(0, n * k, k))
    me.update(calc_edges=True)
    me.materials.append(m)
    ob = bpy.data.objects.new('viele', me)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def made(fn, *a, **k):
    old = set(bpy.data.objects.keys())
    fn(*a, **k)
    return [o for o in bpy.data.objects if o.name not in old and o.type == 'MESH' and len(o.data.vertices) in (162, 642, 2562)]


NAH, MIT = [], []
for x, y, h, s in ((-6.5, 11, 4.3, 1.15), (-13, 9, 4.0, 1.1), (-10.5, 17, 4.6, 1.25), (-19, 13, 4.4, 1.2)):
    ks = made(tree, x, y, h, '#6aa83a', '#8a5a36', s)
    MIT += ks
    for _ in range(26):                                         # Aepfel
        o = random.choice(ks)
        v = random.choice(o.data.vertices)
        if v.normal.z < .5:
            ball(*(o.location + v.co * 1.05), .07, random.choice(['#e8452f', '#f0722f', '#ffb52e']), sub=2)
for x in range(-38, -11, 3):                                    # Hecken folgen dem Gehweg
    for y, h in ((4.6, .95), (-4.6, .85)):
        ks = made(hedge, x, yc(x) + y, x + 2.7, yc(x + 2.7) + y, h, .55, '#5a9a38')
        for o in ks:
            o.location.z += gh(o.location.x, o.location.y) + .05
        NAH += ks
for x, y, r in ((24, 34, 1.1), (6, 34, 1.2), (12, 36, .9), (17, 33, .8), (31, 36, 1.2), (-26, 24, 1.0), (-3, 33, 1.1), (-9, 36, 1.0)):
    NAH += made(bush, x, y, r, '#5f9f3a', 6)
for x, y, h, s in ((-17, -17, 6.4, 1.6), (3, -34, 6.0, 1.5)):  # grosse Baeume im Sueden
    MIT += made(tree, x, y, h, '#6aa53a', '#8a5a36', s)
MIT += made(tree, 25.5, 21, 6.4, '#6aa53a', '#8a5a36', 1.7)      # Schattenbaum auf der Weide
leafify(NAH, .1, 1.5)
leafify(MIT, .13, 1.5)


# ---------- ferne Baeume als Instanzen ----------
def baumnetz(seed, c, hoch=1.0):
    random.seed(seed)
    me = bpy.data.meshes.new('fb')
    bm = bmesh.new()
    from mathutils import Matrix
    bmesh.ops.create_cone(bm, segments=8, radius1=.17, radius2=.1, depth=2.4, matrix=Matrix.Translation((0, 0, 1.1)))
    k = len(bm.faces)
    for i in range(6):
        a = i * 1.05 + random.random()
        r = random.uniform(.8, 1.15) if i else 1.45
        p = Vector((math.cos(a) * .8 * (i > 0), math.sin(a) * .8 * (i > 0), (2.4 + random.uniform(0, 1.4)) * hoch if i else 3.1 * hoch))
        g = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r, matrix=Matrix.Translation(p) @ Matrix.Diagonal((1, 1, hoch, 1)))
        for v in g['verts']:
            v.co += (v.co - p).normalized() * .33 * _mn.noise(v.co * 1.7 + Vector((seed, 0, 0)))
    bm.faces.ensure_lookup_table()
    for f in bm.faces[k:]:
        f.material_index = 1
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(mat('#7a5236', .95))
    me.materials.append(mat(c, .95, color2=tint(c, .78), noise_scale=2.2, bump=.5))
    return me


BN = [baumnetz(1, '#7fae3c'), baumnetz(2, '#6fa23a'), baumnetz(3, '#8fb544'), baumnetz(4, '#a8ac3e'), baumnetz(5, '#6b9a3e', 1.35), baumnetz(6, '#86ac40', 1.2)]
random.seed(19)


def inst(me, x, y, s, z=None, rz=None):
    ob = bpy.data.objects.new('i', me)
    ob.location = (x, y, gh(x, y) - .1 if z is None else z)
    ob.scale = (s, s, s * random.uniform(.9, 1.15))
    ob.rotation_euler = (0, 0, random.random() * 6.28 if rz is None else rz)
    bpy.context.scene.collection.objects.link(ob)
    return ob


def baumreihe(x0, y0, x1, y1, st, s=1.0, luecke=.15, busch=False):
    L = math.hypot(x1 - x0, y1 - y0)
    n = int(L / st)
    for i in range(n + 1):
        if random.random() < luecke:
            continue
        x, y = x0 + (x1 - x0) * i / n + random.uniform(-1, 1), y0 + (y1 - y0) * i / n + random.uniform(-1, 1)
        if abs(y - yc(x)) < 5:
            continue
        q = s * random.uniform(.75, 1.2)
        inst(random.choice(BN), x, y, q, gh(x, y) - (1.7 * q if busch else .1))


def wald(cx, cy, rx, ry, n, s=2.0):
    for _ in range(n):
        a, q = random.random() * 6.28, math.sqrt(random.random())
        x, y = cx + math.cos(a) * rx * q, cy + math.sin(a) * ry * q
        inst(random.choice(BN), x, y, s * random.uniform(.8, 1.25))


for y in (55, 115):                                    # Knicks auf den Feldraendern
    baumreihe(-58, y, 190, y, 6.5, 1.0, .5, True)
for y in (-46, -72, -105, -140):
    baumreihe(-190, y, 200, y, 6.5, 1.0, .42, True)
for x in (62.5, 130):
    baumreihe(x, -130, x, 150, 7, 1.0, .5, True)
for x in (-36, -62):
    baumreihe(x, 30, x, 140, 7, 1.0, .4, True)
    baumreihe(x, -140, x, -30, 7, 1.0, .4, True)
for a in ((-28, 150, 30, 13, 20), (88, 150, 34, 14, 24), (165, 95, 26, 30, 36), (185, -40, 22, 34, 34), (120, -125, 40, 18, 38), (10, -150, 46, 16, 40), (-95, -120, 40, 16, 36), (-80, 165, 30, 16, 22), (30, 215, 60, 16, 34), (-170, 100, 30, 34, 34), (-185, -60, 24, 34, 30), (215, 40, 20, 40, 30)):
    wald(*a)
for x in range(48, 170, 13):                                    # Allee ins Weite, einseitig, luftig
    inst(random.choice(BN[:3]), x + random.uniform(-1.5, 1.5), yc(x) + 5.6, random.uniform(.9, 1.15))
for x in range(-66, -36, 10):
    inst(random.choice(BN[:3]), x, yc(x) - 6.5, random.uniform(.9, 1.1))


# ---------- Dorf ----------
def haus(x, y, w, d, h, wand, dach, rot=0, licht=.25, z=None, steil=.8, kamin=True):
    """Fernes Haus aus wenigen Flaechen: Fenster, Laeden, Dachueberstand, Schornstein. rot in Grad, Giebel nach -y (lokal)."""
    z = gh(x, y) - .6 if z is None else z
    h += .6
    a = math.radians(rot)
    ca, sa = math.cos(a), math.sin(a)
    V, F, I = [], [], []

    def quad(P, i):
        n = len(V)
        V.extend((x + p[0] * ca - p[1] * sa, y + p[0] * sa + p[1] * ca, z + p[2]) for p in P)
        F.append(tuple(range(n, n + len(P))))
        I.append(i)
    W, D, R = w / 2, d / 2, h + w / 2 * steil
    quad([(-W, -D, 0), (W, -D, 0), (W, -D, h), (0, -D, R), (-W, -D, h)], 0)
    quad([(W, D, 0), (-W, D, 0), (-W, D, h), (0, D, R), (W, D, h)], 0)
    quad([(W, -D, 0), (W, D, 0), (W, D, h), (W, -D, h)], 0)
    quad([(-W, D, 0), (-W, -D, 0), (-W, -D, h), (-W, D, h)], 0)
    u, e, t = .5, .45, .22
    for s in (-1, 1):
        A_, B_ = (s * (W + u), h - u * steil), (0, R)
        for dz, i in ((t, 1), (0, 1)):
            quad([(A_[0], -D - e, A_[1] + dz), (A_[0], D + e, A_[1] + dz), (0, D + e, B_[1] + dz), (0, -D - e, B_[1] + dz)], i)
        quad([(A_[0], -D - e, A_[1]), (A_[0], D + e, A_[1]), (A_[0], D + e, A_[1] + t), (A_[0], -D - e, A_[1] + t)], 2)
        for yy in (-D - e, D + e):
            quad([(A_[0], yy, A_[1]), (0, yy, B_[1]), (0, yy, B_[1] + t), (A_[0], yy, A_[1] + t)], 2)

    def fenster(ax, s, c, zz, fw=.95, fh=1.25):
        def P(q, r, o):
            return (q, s * (D + o), r) if ax == 'y' else (s * (W + o), q, r)
        for b, i, o in ((.14, 2, .03), (0, 4 if random.random() < licht else 3, .06)):
            quad([P(c - fw / 2 - b, zz - b, o), P(c + fw / 2 + b, zz - b, o), P(c + fw / 2 + b, zz + fh + b, o), P(c - fw / 2 - b, zz + fh + b, o)], i)
        quad([P(c - .04, zz, .08), P(c + .04, zz, .08), P(c + .04, zz + fh, .08), P(c - .04, zz + fh, .08)], 2)
        for q in (-1, 1):
            quad([P(c + q * (fw / 2 + .38) - .2, zz - .1, .07), P(c + q * (fw / 2 + .38) + .2, zz - .1, .07), P(c + q * (fw / 2 + .38) + .2, zz + fh + .1, .07), P(c + q * (fw / 2 + .38) - .2, zz + fh + .1, .07)], 5)
    st = max(1, int(h / 2.7))
    for f in range(st):
        zz = .6 + f * 2.75 + .95
        for ax, L in (('y', w), ('x', d)):
            n = max(1, int(L / 2.5))
            for s in (-1, 1):
                for i in range(n):
                    fenster(ax, s, (i - (n - 1) / 2) * L / n, zz)
    for s in (-1, 1):
        fenster('y', s, 0, h + .35, .8, 1.0)
    if kamin:
        for q in range(4):
            c, s = [(1, 0), (0, 1), (-1, 0), (0, -1)][q]
            px, py = W * .4, D * .35
            p, r = (px + .35 * (c - s), py + .35 * (s + c)), (px + .35 * (c + s), py + .35 * (s - c))
            quad([(*p, R - 2), (*r, R - 2), (*r, R + .9), (*p, R + .9)], 6)
        quad([(px - .35, py - .35, R + .9), (px + .35, py - .35, R + .9), (px + .35, py + .35, R + .9), (px - .35, py + .35, R + .9)], 2)
    laden = random.choice(['#4f9a8c', '#b5533a', '#5b7fb0', '#7a9a45'])
    return mesh(V, F, [mat(wand, .9), mat(dach, .85, noise=.16, noise_scale=2.5), mat('#fff3dc', .7), mat('#6f97a8', .55), mat('#ffb12e', emit=3.4), mat(laden, .8), mat('#b86a4a', .9)], I)


WAND = ['#ffdf9c', '#f8b796', '#fff0cf', '#f3c57c', '#cfe0c0', '#f6cdb0', '#ffe9b8', '#e9b7a2', '#bcd8d6']
DACH = ['#cf5a38', '#b94c34', '#d96a42', '#a84634', '#c65a3a', '#9c5a48']


def vor_turm(x, y, b):
    """Sichtachse vom Schild zum Turm freihalten."""
    for kx, ky in ((3, 0), (9, -6)):
        dx, dy = TURM[0] - kx, TURM[1] - ky
        L = math.hypot(dx, dy)
        t = ((x - kx) * dx + (y - ky) * dy) / L
        if 0 < t < L + 3 and abs((x - kx) * dy - (y - ky) * dx) / L < b:
            return True
    return False


for x, y in [(-74, -13), (-73, 10), (-76, 22), (-74, 38), (-78, -26), (-84, -7), (-82, 9), (-86, 48), (-83, 61), (-72, 53), (-80, 35), (-92, -20), (-90, -36), (-93, 8), (-97, -4), (-99, 40), (-96, 56), (-104, 14), (-102, 28), (-104, -14),
             (-108, 2), (-110, 44), (-106, 66), (-113, 20), (-114, -24), (-112, 32), (-118, 8), (-121, 52), (-122, -8), (-124, 26), (-130, 14), (-130, 40), (-128, -28), (-134, 0), (-138, 26), (-100, -44), (-66, 66), (-62, 78), (-78, 76), (-92, 72)]:
    x -= 12
    if math.hypot(x - TURM[0], y - TURM[1]) < 9 or abs(y - yc(x)) < 6 or vor_turm(x, y, 7.5):
        continue
    w, d, h = random.uniform(6.5, 9), random.uniform(8, 11), random.choice([5.6, 5.8, 6.2, 8.2])
    haus(x + random.uniform(-1, 1), y + random.uniform(-1, 1), w, d, h, random.choice(WAND), random.choice(DACH), random.choice([0, 90, 90, 80, 10, 100]), .3)
for _ in range(46):
    x, y = random.uniform(-150, -78), random.uniform(-42, 78)
    if not vor_turm(x, y, 4) and abs(y - yc(x)) > 6 and math.hypot(x - TURM[0], y - TURM[1]) > 7:
        inst(random.choice(BN), x, y, random.uniform(.8, 1.25))
if os.path.exists(os.path.join(ROOT, 'sets', 'e3c_turm.py')):
    from e3c_turm import turm
    for o in turm(*TURM, TS, 72):                               # Uhr und Glocke schauen zum Schild
        o.location.z += gh(*TURM) - .3
print('TURM Fuss z %.2f, Dachspitze z %.2f, Glocke z %.2f' % (gh(*TURM) - .3, gh(*TURM) - .3 + 19.7 * TS, gh(*TURM) - .3 + 13.35 * TS))
# Laternen entlang der Dorfstrasse
for i, x in enumerate(range(-20, -84, -13)):
    s = 1 if i % 2 else -1
    y, z = yc(x) + s * 3.1, gh(x, yc(x) + s * 3.1)
    cyl(x, y, z, .06, 3.5, '#2f3550')
    ball(x, y, z + 3.65, .22, mat('#fff1b8', emit=5), sub=3)
    cyl(x, y, z + 3.8, .24, .12, '#2f3550', r2=.03)

# ---------- Weite und Sueden: Hof, Scheune, Hochsitz, Heuballen ----------
haus(150, 32, 9, 13, 5.6, '#fff0cf', '#c65a3a', 80, .3)
haus(160, 46, 9, 16, 5, '#c98a5c', '#a84634', 20, 0, kamin=False)
haus(-34, -75, 9, 14, 4.6, '#c4855a', '#b94c34', 60, 0, kamin=False)
haus(-48, -86, 8, 10, 5.6, '#ffdf9c', '#cf5a38', 20, .3)
haus(60, -92, 8, 11, 5.6, '#f6cdb0', '#c65a3a', 110, .3)
hx, hy = 46, 17                                                 # Hochsitz
hz = gh(hx, hy)
for a in (-1, 1):
    for b in (-1, 1):
        tube([(hx + a * 1.1, hy + b * 1.1, hz - .2), (hx + a * .7, hy + b * .7, hz + 3.6)], .07, HZ[1])
box(hx, hy, hz + 3.5, 1.9, 1.9, .12, HZ[0], .02)
box(hx, hy, hz + 3.6, 1.7, 1.7, .95, HZ[2], .03)
for a in (-1, 1):
    for b in (-1, 1):
        box(hx + a * .78, hy + b * .78, hz + 4.5, .1, .1, .95, HZ[1], .01)
box(hx, hy, hz + 5.4, 2.3, 2.3, .13, mat('#8a5a3c', .9, wood=True), .02)
for i in range(9):
    tube([(hx - 1.35 + i * .05, hy - .3, hz + .3 + i * .38), (hx - 1.35 + i * .05, hy + .3, hz + .3 + i * .38)], .03, HZ[2])


def ballen(x, y, rot, r=.72):
    z = gh(x, y)
    o = cyl(x, y, z, r, 1.25, mat('#ecc65e', .95, noise=.3, noise_scale=9, bump=.4), rot=(90, 0, rot), bevel=.06, seg=36)
    o.location.z = z + r - .04
    a = math.radians(rot)
    for s in (-1, 1):
        for q in (.2, .38, .55):
            cx, cy = x + math.sin(a) * s * .635, y - math.cos(a) * s * .635
            tube([(cx + math.cos(i / 24 * 6.283) * q * math.cos(a), cy + math.cos(i / 24 * 6.283) * q * math.sin(a), z + r - .04 + math.sin(i / 24 * 6.283) * q) for i in range(24)], .018, mat('#c99a3e', .95), True)


for x, y, r in ((-8, -19, 20), (1.5, -23, -35), (9.5, -18.5, 60), (14, -27, 10), (-3, -33, 80), (24, -34, 30), (-20, -30, -20), (6, -41, 45), (32, -25, 75), (-14, -42, 0), (55, -12, 30), (70, -22, 80), (82, 8, 20), (75, -34, 50), (57, 42, 0), (72, 46, 60), (-24, 42, 30), (-10, 47, 80), (3, 44, 10), (14, 48, 50)):
    ballen(x, y, r)


# ---------- Gras und Blumen ----------
def belegt(x, y, rand=0):
    """Strasse, Gehweg."""
    if x < -.45:
        return np.abs(y) < 3.5 + rand
    return np.abs(y) < 2.28 + rand


def nahgh(x, y):
    r = np.hypot(x, y)
    z = np.zeros(len(x))
    for i in np.nonzero(r > 15)[0]:
        z[i] = gh(x[i], y[i])
    return z


def gras(n, x, y, h, wd, cols):
    """n Halme an den Punkten (x, y): schmale, leicht geneigte Dreiecke."""
    ok = ~np.where(x < -.45, np.abs(y - 0) < 3.5, np.abs(y) < 2.22 + .12 * np.sin(x * 5) + .1 * np.sin(x * 13))
    x, y = x[ok], y[ok]
    n = len(x)
    z = nahgh(x, y)
    a = RNG.uniform(0, 6.283, n)
    q = h * RNG.uniform(.5, 1.3, n)
    nx, ny = RNG.normal(0, .3, n) * q, RNG.normal(0, .3, n) * q
    dx, dy = np.cos(a) * wd, np.sin(a) * wd
    P = np.stack([np.stack([x - dx, y - dy, z - .03], 1), np.stack([x + dx, y + dy, z - .03], 1), np.stack([x + nx, y + ny, z + q], 1)], 1)
    c = RNG.integers(0, len(cols), n)
    for j, k in enumerate(cols):
        viele(P[c == j].reshape(-1, 3), 3, mat(k, .9))


GC = ('#8fcb40', '#a8d64c', '#76b63a', '#c6d65a')


def feld(x0, x1, y0, y1, dichte):
    n = int((x1 - x0) * (y1 - y0) * dichte)
    return n, RNG.uniform(x0, x1, n), RNG.uniform(y0, y1, n)


gras(*feld(-11, 13, -9, 10, 190), .085, .011, GC)
gras(*feld(-24, 38, -20, 30, 42), .15, .022, GC)
gras(*feld(-36, 60, -46, 55, 9), .26, .05, GC)
# hoeheres Gras: am Zaun, am Strassenrand draussen, um die Schildpfosten
for x0, x1, y, b, d, h in ((1, 30, 3.45, .16, 70, .3), (.5, 34, 2.55, .2, 60, .17), (.5, 34, -2.6, .22, 60, .19), (-.3, .6, 2.85, .3, 160, .17), (-13, -.7, 3.62, .09, 40, .2), (-13, -.7, -3.62, .09, 40, .2)):
    n = int((x1 - x0) * d)
    gras(n, RNG.uniform(x0, x1, n), RNG.normal(y, b, n), h, .013, GC)
n = 1900
gras(n, RNG.normal(1, .16, n), RNG.uniform(3.4, 29, n), .3, .014, GC)
for cx, cy, s in ((9.4, 7.6, .75), (-6.9, 4.3, .7), (-6.4, 11, .4), (2.2, -4.4, .5), (6.8, 6.9, .35), (3.0, 7.0, .3)):
    gras(260, RNG.normal(cx, s, 260), RNG.normal(cy, s * .6, 260), .26, .014, GC)

from mathutils import Matrix


def blume(c, mitte, r=.045, n=7, stiel=.2, art='blatt'):
    """Ein Bluemchen samt Stiel als Netz (Hoehe 1 = stiel)."""
    me = bpy.data.meshes.new('bl')
    bm = bmesh.new()
    kipp = Matrix.Translation((0, 0, stiel)) @ Matrix.Rotation(random.uniform(.35, .8), 4, 'X')
    if art == 'blatt':
        for i in range(n):
            a = i * 6.2832 / n
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r, matrix=kipp @ Matrix.Translation((math.cos(a) * r * .66, math.sin(a) * r * .66, 0)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Diagonal((.55, .3 if n > 5 else .5, .16, 1)))
        k = len(bm.faces)
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r * .36, matrix=kipp @ Matrix.Translation((0, 0, r * .1)))
    else:
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r, matrix=Matrix.Translation((0, 0, stiel)) @ Matrix.Diagonal((1, 1, .55 if art == 'loewe' else 1, 1)))
        k = len(bm.faces)
    k2 = len(bm.faces)
    bmesh.ops.create_cone(bm, segments=5, radius1=.006, radius2=.004, depth=stiel, matrix=Matrix.Translation((0, 0, stiel / 2)))
    if art != 'blatt':
        for i in range(5):                                      # Blattrosette
            a = i * 1.257 + random.random() * .4
            bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.09, matrix=Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((.075, 0, .02)) @ Matrix.Rotation(-.22, 4, 'Y') @ Matrix.Diagonal((1, .26, .08, 1)))
    bm.faces.ensure_lookup_table()
    for f in bm.faces[k:k2]:
        f.material_index = 1
    for f in bm.faces[k2:]:
        f.material_index = 2
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    for m in (mat(c, .8, emit=.05), mat(mitte, .8), mat('#6aa53a', .9)):
        me.materials.append(m)
    return me


BL = {'marg': blume('#ffffff', '#ffc42e', .05, 9, .24), 'mohn': blume('#f0452f', '#3a2a30', .055, 5, .27), 'korn': blume('#5f86e8', '#8a5fd0', .042, 8, .25), 'rosa': blume('#ff8fb0', '#ffd23e', .04, 6, .18),
      'loewe': blume('#ffd21f', '#ffd21f', .042, stiel=.13, art='loewe'), 'loewe2': blume('#ffc814', '#ffc814', .036, stiel=.08, art='loewe'), 'puste': blume('#fdf8ec', '#ffffff', .034, stiel=.2, art='puste')}


def blumen(n, x0, x1, y0, y1, arten, s=1.0):
    for _ in range(n):
        x, y = random.uniform(x0, x1), random.uniform(y0, y1)
        if bool(belegt(np.array([x])[0], np.array([y])[0], .05)):
            continue
        inst(BL[random.choice(arten)], x, y, s * random.uniform(.8, 1.3), gh(x, y))


LZ = ['loewe'] * 5 + ['loewe2'] * 4 + ['puste']
BUNT = ['marg', 'marg', 'mohn', 'korn', 'rosa', 'loewe']
blumen(230, .4, 14, 3.5, 13, LZ + ['marg', 'rosa'])             # Weide
blumen(150, 1, 36, 6, 28, LZ + ['marg', 'mohn'], 1.5)
blumen(70, .4, 13, 2.3, 3.3, LZ)                                # Wegrand draussen
blumen(80, .4, 13, -3.4, -2.3, LZ + ['marg'])
blumen(170, -10, -.2, 3.6, 12, BUNT)                            # Blumenwiese hinter dem Schild
blumen(110, -30, 0, 8, 30, BUNT, 1.6)
blumen(190, -10, 14, -12, -3.4, BUNT + LZ)                      # Sueden
blumen(150, -30, 34, -28, -8, BUNT, 1.6)
for x, y in ((.36, -1.5), (.3, 1.65), (.33, .3), (.45, -1.95), (.6, 1.98), (1.0, 2.05), (.38, -.55)):    # Loewenzahn in der Fuge direkt hinter der Grenze
    inst(BL['loewe' if y > 0 else 'loewe2'], x if abs(y) > 1.2 else .185, y, .8, .0)
    k = 14
    gras(k, RNG.normal(x if abs(y) > 1.2 else .19, .03, k), np.full(k, 2.3), .07, .007, GC)
    P = np.array([[(x0 - .007, y0, .0), (x0 + .007, y0, .0), (x0 + RNG.normal(0, .02), y0 + RNG.normal(0, .02), RNG.uniform(.04, .09))] for x0, y0 in zip(RNG.normal(x if abs(y) > 1.2 else .19, .02, k), RNG.normal(y, .06, k))])
    viele(P.reshape(-1, 3), 3, mat(GC[0], .9))


# ---------- Huegelketten ringsum ----------
def kette(r, h, c, seed, wellen, base=.45, tief=45, z=-6):
    n, V, F = 240, [], []
    for j in range(9):
        t = j / 8
        for i in range(n):
            a = i / n * 6.28318
            q = _mn.noise(Vector((math.cos(a) * wellen, math.sin(a) * wellen, seed)))
            q2 = _mn.noise(Vector((math.cos(a) * wellen * 3.4, math.sin(a) * wellen * 3.4, seed + 5)))
            k = max(.12, base + q * .75 + q2 * .14)
            R = r + tief * t
            V.append((math.cos(a) * R, math.sin(a) * R, z + (h * k - z) * math.sin(t * math.pi / 2) ** .8))
    for j in range(8):
        for i in range(n):
            F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    mesh(V, F, [mat(c, 1, noise=.1, noise_scale=.05)], smooth=True)


kette(262, 34, '#9dbb58', 2.2, 2.2)
kette(315, 52, '#a5b57a', 6.1, 1.9)
kette(375, 78, '#c3ab95', 9.4, 1.6)

# ---------- Himmel, Wolken, Licht ----------


def himmel(stops, k, g, gc, gp, gs):
    w = bpy.data.worlds.new('w2')
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    N = nt.nodes.new
    out, bg, tc, sp, r = N('ShaderNodeOutputWorld'), N('ShaderNodeBackground'), N('ShaderNodeTexCoord'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    while len(e) < len(stops):
        e.new(.5)
    for q, (p, c) in zip(e, stops):
        q.position = p
    for q, (p, c) in zip(e, stops):
        q.color = rgb(c)
    L = nt.links.new
    L(tc.outputs['Generated'], sp.inputs[0])
    L(sp.outputs['Z'], r.inputs['Fac'])
    dt, pw, ml, mc = N('ShaderNodeVectorMath'), N('ShaderNodeMath'), N('ShaderNodeMath'), N('ShaderNodeMix')
    dt.operation, pw.operation, ml.operation, mc.data_type, pw.use_clamp = 'DOT_PRODUCT', 'POWER', 'MULTIPLY', 'RGBA', True
    dt.inputs[1].default_value = Vector(g).normalized()
    L(tc.outputs['Generated'], dt.inputs[0])
    mxn = N('ShaderNodeMath')
    mxn.operation = 'MAXIMUM'
    L(dt.outputs['Value'], mxn.inputs[0])
    mxn.inputs[1].default_value = 0
    L(mxn.outputs[0], pw.inputs[0])
    pw.inputs[1].default_value = gp
    L(pw.outputs[0], ml.inputs[0])
    ml.inputs[1].default_value = gs
    L(ml.outputs[0], mc.inputs[0])
    L(r.outputs['Color'], mc.inputs[6])
    mc.inputs[7].default_value = rgb(gc)
    L(mc.outputs[2], bg.inputs['Color'])
    lp, mx = N('ShaderNodeLightPath'), N('ShaderNodeMix')
    mx.data_type = 'FLOAT'
    mx.inputs[2].default_value, mx.inputs[3].default_value = k, 1.0
    L(lp.outputs['Is Camera Ray'], mx.inputs[0])
    L(mx.outputs[0], bg.inputs['Strength'])
    L(bg.outputs[0], out.inputs[0])


def sonne_von(x, y, el, power, c, soft):
    d = Vector((x, y, math.tan(math.radians(el)) * math.hypot(x, y)))
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy, l.color, l.angle = power, rgb(c)[:3], math.radians(soft)
    o = bpy.data.objects.new('sun', l)
    o.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return d.normalized()


def ohne_schatten(o):
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return o


for grad, el, s in ((10, 13, 13), (48, 9, 10), (78, 17, 14), (112, 10, 11), (140, 19, 12), (178, 13, 9), (205, 15, 13), (238, 9, 11), (268, 17, 14), (292, 10, 9), (345, 19, 11)):
    a = math.radians(grad)
    R = 520
    m = mat(random.choice(['#fff0e2', '#ffe6d6', '#fff3e6']), 1, emit=.42)
    for i in range(8):
        t = (i - 3.5) / 3.5
        q = t * 2.3 * s
        o = ohne_schatten(ball(math.cos(a) * R - math.sin(a) * q, math.sin(a) * R + math.cos(a) * q, math.tan(math.radians(el)) * R + (1 - t * t) * .35 * s * random.uniform(.4, 1.2),
                               (.42 + .5 * (1 - t * t)) * s * random.uniform(.8, 1.1), m, scale=(1.05, 1.05, .62), lumpy=.08, sub=3))
R = 560
SCHEIBE = ohne_schatten(ball(SX_ * R, SY_ * R, math.tan(math.radians(9.5)) * R, 25, mat('#fff6cf', 1, emit=1.1), sub=5))
himmel([(0, '#ffe6a6'), (.07, '#ffd890'), (.17, '#ffcb94'), (.29, '#f0c3b6'), (.48, '#a9b9e4')], .95, (SX_, SY_, .167), '#fff0b0', 26, .85)
sonne_von(SX_, SY_, 17, 5.0, '#ffc27c', 1.4)
sonne_von(-.6, .55, 42, .9, '#ffd6cf', 50)                       # weiches Gegenlicht, damit Rueckseiten nie absaufen

FENSTER, LAMPE, WOLKEN = mat('#ffb12e', emit=3.4), mat('#fff1b8', emit=5), [mat(c, 1, emit=.42) for c in ('#fff0e2', '#ffe6d6', '#fff3e6')]
ANK = {'schild': (0, 2.7, 0), 'grenze': (0, .4, 0), 'du': (2.4, 1.2, 0), 'amschild': (-.55, 1.2, 0), 'filz': (-1.75, 1.35, 0), 'weg': (-6, .9, 0), 'kuh': (4.6, 5, 0), 'weide': (6.4, 6.4, 0), 'weit': (14, .8, 0)}
camera((2.5, -6.6, 1.55), (1.35, 3, 1.35), 27)
render('e3c_schild', 'a', ANK)


# ---------- Ansicht b: Tag ----------
himmel([(0, '#dff2ff'), (.08, '#bfe4ff'), (.25, '#86c8fb'), (.55, '#4fa6f0')], .72, (.35, -.6, .8), '#ffffff', 12, .0)
for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
    bpy.data.objects.remove(o)
SCHEIBE.hide_render = True
sonne_von(.5, -.8, 44, 3.7, '#fff0d4', 1.5)


def farbe_um(m, c, e=0.0, ec=None):
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = rgb(c)
    b.inputs['Emission Color'].default_value = rgb(ec or c)
    b.inputs['Emission Strength'].default_value = e


farbe_um(FENSTER, '#6f97a8')
farbe_um(LAMPE, '#eef0ea', .1)
for m in WOLKEN:
    farbe_um(m, '#ffffff', .5)
camera((3.9, 2.55, 1.5), (-6, 3.9, 1.95), 28)
render('e3c_schild', 'b', ANK)
