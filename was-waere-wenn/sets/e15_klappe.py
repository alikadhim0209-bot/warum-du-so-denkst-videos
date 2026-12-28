"""Folge 15, Teil E: Klappenhaus innen (Kap. 07-11). Masse und Hoehen: sets/E15_E.md.
Raum x -2..2, y 0..4, H 2,5. Nullpunkt = Boden, Tuerloch vorn Mitte (-.6, 0). Links Fenster zur tiefen Stadt, rechts Fenster zum Fluss, hinten Achse fuer das Rad und unten links der Eisenkasten mit Bolzenloch.
Ansicht d = Donnerstag, Sturm, warme Lampe, alt und nass; m = naechster Montag, Morgensonne vom Stadtfenster, geputzt.
Kein Wasser (malt die Engine), kein Glas. Gruppen: v l r h (Waende), decke, rad, hoerer (beide nur in Standbildern), lampe, stuhl, ofen, regal, telefon, stadt, ufer."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_bhilfe import *
import numpy as np
import e11_ahilfe as A

XW, YB, H, TW = 2., 4., 2.5, .3
TX, FS, FF = -.6, (1.3, 2.5, .9, 1.9), (1.5, 2.7, .65, 1.65)          # Tuer; Fenster Stadt, Fluss (y0, y1, z0, z1)
RAD, KAST, BOLZ = (0, 3.55, 1.2), (-1.25, -.65, .25, .95), (-.95, 3.80, .60)
LECK = [(2, .8, .70), (2, 2.1, .42), (2, 3.1, .55)]
ROT, STRASSE, STRICH = 1.15, -2.25, .45

_cam0 = bl.camera
def _cam(*a, **k):                                                    # die Fahrt ins Bolzenloch braucht eine sehr nahe Vorderkante
    o = _cam0(*a, **k); o.data.clip_start = .008; o.data.clip_end = 400; return o
bl.camera = _cam


def ziegelstoff(neu_):
    """Backstein mit abblaetternder Kalkfarbe; unten dunkel und nass."""
    k = A.Knoten('ziegel'); at = k.n('Attribute', attribute_name='ton').outputs['Fac']
    c = k.rampe(at, (0, '#8f4632'), (.3, '#b15f42'), (.55, '#c4714e'), (.8, '#a6563f'), (1, '#d08a62'))
    f = k.rauschen(14, 5); c = k.mix(k.r('MULTIPLY', k.rampe(f, (.35, 1.), (.7, 0.)), .35), c, rgb('#5d2f28'))
    p = k.n('SeparateXYZ'); k.l(k.n('NewGeometry').outputs['Position'], p.inputs[0]); z = p.outputs[2]
    g = k.r('ADD', k.rauschen(1.5, 6), k.r('MULTIPLY', z, .13 if not neu_ else .17))
    kalk = k.rampe(g, (.66 if not neu_ else .60, 0.), (.70 if not neu_ else .63, 1.))
    c = k.mix(k.r('MULTIPLY', kalk, .86 if not neu_ else .95), c, rgb('#d9cdb4' if not neu_ else '#f1e6cf'))
    dr = k.rampe(k.rauschen(3, 4, (1, 1, .25)), (.4, 0.), (.75, 1.)); c = k.mix(k.r('MULTIPLY', dr, .30 if not neu_ else .10), c, rgb('#4b4036'))
    nass = k.rampe(k.r('ADD', z, k.r('MULTIPLY', k.r('SUBTRACT', k.rauschen(1.7, 3), .5), .9)), (.12, 1.), (.85, 0.))
    if not neu_:
        c = k.mix(k.r('MULTIPLY', nass, .5), c, rgb('#33302e'))
    c = k.mix(k.r('MULTIPLY', k.r('MULTIPLY', nass, k.rampe(k.rauschen(5, 4), (.45, 0.), (.6, 1.))), .4 if not neu_ else .15), c, rgb('#5f7440'))
    k.l(c, k.b.inputs['Base Color'])
    if neu_: k.b.inputs['Roughness'].default_value = .85
    else: k.l(k.r('SUBTRACT', .88, k.r('MULTIPLY', nass, .5)), k.b.inputs['Roughness'])
    b = k.n('Bump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .006; k.l(k.rauschen(55, 4), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal'])
    return k.m


def rost(c='#6d4a3b', c2='#b2622f', k_=.5, rough=.62, metal=.35):
    return A.lack(c, c2, k_, rough, metal, scale=6)


def ziegelwand(achse, a0, a1, fest, nach, loecher, zm, zk, seed, h=H):
    """Moertelwand mit Loechern (u0, u1, z0, z1), davor echte Ziegel im Laeuferverband, jeder ein wenig anders."""
    wand(a0, a1, fest + (-.0 * nach), h, zm, loecher, t=-nach * TW, achse=achse)
    r = random.Random(seed); L = []; bh, bl_, fg = .071, .24, .012; n = int(h / (bh + fg)) + 1
    for j in range(n):
        z = j * (bh + fg) + .004; u = a0 - (j % 2) * (bl_ + fg) / 2
        while u < a1:
            s = [(max(u, a0), min(u + bl_, a1))]; u += bl_ + fg
            for l0, l1, z0, z1 in loecher:
                if z < z1 - .001 and z + bh > z0 + .001:
                    s = [q for p0, p1 in s for q in ((p0, min(p1, l0 - .004)), (max(p0, l1 + .004), p1)) if q[1] - q[0] > .03]
            for p0, p1 in s:
                if z + bh > h: continue
                d = r.uniform(.006, .016) + (.012 if r.random() < .04 else 0); m, w = (p0 + p1) / 2, p1 - p0
                if r.random() < .012: continue                         # fehlender Ziegel: Moertel sichtbar
                q = (m, fest + nach * d / 2, z, w, d + .04, bh) if achse == 'x' else (fest + nach * d / 2, m, z, d + .04, w, bh)
                L.append(q + (r.uniform(-.4, .4),))
    A.kisten(L, zk, .005, seed=seed)


def fenster(achse, fest, nach, u0, u1, z0, z1, m, rotstrich=False):
    """Fensterrahmen ohne Glas, eine senkrechte Sprosse, Sturz und Bank aus Stein."""
    W_ = an_wand(achse, fest, nach); s = A.holz('#cbbf9f' if NEU else '#a39a80', rough=.8)
    for a, b in ((u0, u0 + .05), (u1 - .05, u1)) + ((((u0 + u1) / 2 - .018, (u0 + u1) / 2 + .018),) if rotstrich else ()): W_(a, b, -.16, -.10, z0, z1, s, .006)
    for a, b in ((z0, z0 + .05), (z1 - .05, z1)): W_(u0, u1, -.165, -.095, a, b, s, .006)
    st = mat('#a79d8d', .85, noise=.2, noise_scale=5, bump=.3); W_(u0 - .12, u1 + .12, -.02, .045, z1, z1 + .15, st, .012); W_(u0 - .06, u1 + .06, -.1, .07, z0 - .07, z0, st, .012)
    if rotstrich:                                                       # roter Strich auf beiden Leibungen
        for a, b in ((u0, u0 + .004), (u1 - .004, u1)): W_(a - .001, b + .001, -.095, .0, ROT - .018, ROT + .018, mat('#e02a1e', .6), 0)
        for a, b in ((u0, u0 + .05), (u1 - .05, u1)): W_(a - .001, b + .001, -.166, -.094, ROT - .018, ROT + .018, mat('#e02a1e', .6), 0)


def blaustrich(c):
    """Abgeblaetterter blauer Strich: Farbe blaettert auf die Wandfarbe ab."""
    k = A.Knoten('strich'); f = k.rauschen(3.2, 6); k.l(k.mix(k.rampe(f, (.60, 0.), (.66, 1.)), rgb('#1f63c8'), rgb(c)), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .85; return k.m


def haus3(x, y, rot, w, d, h, c, roof, seed):
    random.seed(seed); z0 = STRASSE
    def f():
        house(0, 0, w, d, h, c, roof, 0, 2, 3, True, random.choice([None, '#5f7f6a', '#7a4a3a', '#4f6a86']), .6 if not NEU else 0)
        z = STRICH - STRASSE; m = blaustrich(c)
        box(0, 0, z - .075, w + .05, d + .05, .15, m, 0)
        box(0, 0, 0, w + .06, d + .06, .35, mat('#8b8378', .9, noise=.2), .01)                                                    # Sockel
        cyl(w / 2 - .12, -d / 2 - .07, 0, .05, h, mat('#7d8a8c', .5, .5), seg=10); box(w * .2, .4, h + w * .2, .6, .6, 1.2, mat('#a2543c', .9, noise=.2), .02)
    bau(f, x, y, z0, rot)


def laterne(x, y):
    m = mat('#2c3440', .5, .5); cyl(x, y, STRASSE, .05, 3.0, m, seg=10); cyl(x, y, STRASSE, .11, .3, m, seg=10); ball(x, y, STRASSE + 3.12, .17, mat('#ffe0a0', emit=.4 if NEU else 5.), sub=3); cyl(x, y, STRASSE + 3.24, .2, .1, m, r2=.03, seg=12)


def baum(x, y, z, s, cols, kahl=False):
    cyl(x, y, z - .5, .18 * s, 2.4 * s, mat('#5a4433', .95, noise=.3), r2=.1 * s, seg=8)
    c = mat(random.choice(cols), .95, noise=.35, noise_scale=1.5, bump=.6)
    for i in range(5):
        a = random.random() * 6.28; ball(x + math.cos(a) * .8 * s, y + math.sin(a) * .8 * s, z + s * random.uniform(1.9, 3.4), s * random.uniform(.9, 1.3), c, (1, 1, .85), lumpy=.35, sub=3)


def draussen():
    gras = ('#5f8a45', '#7ea653', '#4f7a41') if NEU else ('#4a6748', '#5c7a50', '#3e5a44')
    with grp('stadt'):
        # Boeschung vom Dammweg hinunter zur Strasse, Stadtboden
        def hoehe(x, y):
            z = np.interp(x, [-60, -6.1, -2.3, .4, 2.4], [STRASSE, STRASSE, -.35, ROT, ROT]); z = z + .05 * A.fbm(x * 1.1, y * 1.1, 3) * (x > -6.3)
            weg = np.maximum(STRASSE - .1, -.32 - np.maximum(0, -y - 2.3) * .33)        # Schneise fuer die Treppe
            return np.where((x > -2.25) & (x < -.52) & (y < -1.9), np.minimum(z, weg), z)
        for xa, xb, ya, yb, nx, ny in ((-60, -2.3, -60, 60, 200, 160), (-2.3, 2.35, -60, -2.0, 30, 160), (-2.3, 2.35, 4.35, 60, 30, 160), (.72, 2.35, -2.02, .0, 14, 14)):
            X, Y = np.meshgrid(np.concatenate([np.linspace(xa, max(xa, -8), 20, endpoint=False), np.linspace(max(xa, -8), xb, nx)]) if xa < -8 else np.linspace(xa, xb, nx), np.linspace(ya, yb, ny)); Z = hoehe(X, Y); n, m_ = X.shape
            i = np.arange(n * m_).reshape(n, m_); Fq = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
            if ya > 1: G.setdefault('hinten', [])
            o = A.roh(np.stack([X, Y, Z], -1).reshape(-1, 3), Fq, A.punktfarbe(rough=.95, noise=.35, scale=1.5, bump=.6, bscale=7), 4, 'hang', True)
            if ya > 1: G['hinten'].append(o)
            xx = X.ravel(); g = A.misch(A.hexf(gras[0]), A.hexf(gras[1]), np.clip(.5 + A.fbm(xx * .7, Y.ravel() * .7, 5), 0, 1)); A.farbe(o, A.misch(g, A.hexf('#8a8478' if NEU else '#5f6166'), (xx < -6.2) * .9))
        A.halme(2600, lambda r, n: (r.uniform(-6, -2.4, n), r.uniform(-6, 9, n)), hoehe, gras, h=(.08, .22), je=4)
        # Weite: Wiesen und Baumreihen, damit unter dem Horizont kein Himmel steht
        wm = mat(gras[2], .95, noise=.35, noise_scale=.3); box(-68, 0, STRASSE - .25, 140, 420, .2, wm, 0); prism([(-7, STRASSE), (1, ROT), (2.3, ROT), (2.3, -4)], 130, wm, (0, -124, 0)); random.seed(31)
        for i in range(44): baum(-62 + i * 1.5, -62 - (i % 3) * 5 + random.uniform(-1, 1), np.interp(-62 + i * 1.5, [-6, 0], [STRASSE, ROT]), random.uniform(1.5, 2.3), gras)
        # Pflaster: Strasse auf uns zu, Gehwege
        stra = mat('#6f727a' if NEU else '#4c515b', .75 if NEU else .22, noise=.25, noise_scale=1.2, bump=.4); box(-27, 2, STRASSE, 41, 4.4, .02, stra, 0); box(-8.2, 0, STRASSE, 3.0, 90, .018, stra, 0)
        for s in (-1, 1): box(-28.6, 2 + s * 2.9, STRASSE, 36, 1.4, .13, mat('#a59d8f' if NEU else '#7b7a78', .8 if NEU else .4, noise=.15), .02)
        W_ = [('#e8c98f', '#b9553a'), ('#d9a48a', '#8d4a3c'), ('#c9d3c0', '#a65a40'), ('#efe0c0', '#7b4a40'), ('#b9cbd6', '#a34d38'), ('#e3b56d', '#8a4636')]
        n = 0
        for j, x in enumerate((-12.8, -19.4, -26.2, -33, -40, -47)):
            for s in (-1, 1):
                c, r_ = W_[(j * 2 + (s > 0)) % 6]; haus3(x, 2 + s * (3.7 + 2.6), 0 if s > 0 else 180, 6.0, 5.0, 5.2 + (j * 7 + s) % 3 * .25, c, r_, 40 + n); n += 1
        for j, y in enumerate((-5.4, -12.4, -19.6, -27, 12.6, 19.8, 27)):
            c, r_ = W_[(j + 3) % 6]; haus3(-13.4 - (4 if j in (0, 4) else 0) * 0, y - (3.6 if y < 0 else -3.0), 90, 6.0, 5.0, 5.3, c, r_, 80 + j)
        # Turmuhr: d 16:20, m 8:00
        box(-51, 2.6, STRASSE, 7, 7, 5, mat('#b58a6a', .9, noise=.1), .03); [box(-42.46, 2 + a, STRASSE + z, .06, .7, 1.3, mat('#2e3644', .5), .02) for a in (-.7, .7) for z in (3.2, 5.2)]; cyl(-42.44, 2, STRASSE + 7.9, .75, .08, mat('#f4ead0', .6, emit=.0 if NEU else .7), rot=(0, 90, 0)); [A.netz([(-42.36, 2 + math.sin(w) * L + math.cos(w) * q * e, STRASSE + 8.0 - .06 + math.cos(w) * L - math.sin(w) * q * e) for L, e in ((-.08, -1), (-.08, 1), (l, 1), (l, -1))], [(0, 1, 2, 3)], mat('#23211f', .6)) for w, l, q in ((math.radians(240 if NEU else 130), .36, .05), (math.radians(0 if NEU else 120), .58, .035))]; box(-42.42, 2, STRASSE, .1, 1.3, 2.4, mat('#5a3a28', wood=True), .02)
        box(-44, 2, STRASSE + 0, 3, 3, 9.5, mat('#b98f74', .9, noise=.15), .03); box(-44, 2, STRICH - .075, 3.06, 3.06, .15, blaustrich('#b98f74'), 0); cyl(-44, 2, STRASSE + 9.5, 2.3, 4.5, mat('#5b7f78', .7), r2=.05, seg=4, rot=(0, 0, 45))        # Kirchturm am Strassenende
        for x, y in ((-9.5, -.9), (-9.5, 4.9), (-16, -.9), (-22.6, 4.9), (-29, -.9), (-36, 4.9), (-9.6, -9), (-9.6, -17), (-9.6, 11)): laterne(x, y)
        for x, y in ((-7.0, 5.6), (-6.9, -6.2), (-7.1, -14)): baum(x, y, STRASSE, .75, gras)
        # Auto, Bank, Muelltonnen, Fahrradstaender
        for x, y, c in ((-15.2, 3.7, '#b5493c'), (-24, .4, '#4f7a96')):
            box(x, y, STRASSE + .28, 3.7, 1.55, .5, mat(c, .3, noise=.05), .12); box(x + .1, y, STRASSE + .75, 1.9, 1.4, .5, mat('#22303a', .2), .16); box(x + .1, y, STRASSE + 1.2, 1.7, 1.35, .06, mat(c, .3), .02)
            for a in (-1.15, 1.15):
                for b in (-.72, .72): cyl(x + a, y + b, STRASSE + .22, .3, .16, mat('#1d2026', .8), rot=(90, 0, 0), seg=20)
        for i in range(3): box(-10.9 - i * .6, 5.0, STRASSE + .1, .5, .55, 1.0, mat(['#4c6a4a', '#5a5f68', '#7a5a34'][i], .6), .04)
    with grp('vorn'):
        # Absatz vor der Tuer, Stufen hinunter, Mauer zum Damm
        st = mat('#a29a8c' if NEU else '#7d7a75', .8 if NEU else .32, noise=.25, noise_scale=4, bump=.4); A.kisten([(-1.9 + (i + .5) * .5 + r_.uniform(-.004, .004), -.36 - j * .54, -.12, .485, .525, .12 + r_.uniform(-.006, .004)) for r_ in [random.Random(4)] for i in range(5) for j in range(4)], st, .012)
        box(-.65, -1.15, -.5, 2.6, 2.3, .4, mat('#4d4740', .9), 0)
        A.kisten([(-1.35 + .02 * (i % 2), -2.55 - i * .52, -.2 - .17 * (i + 1), 1.5, .54, .3) for i in range(13)], st, .015)
        hh = lambda x: float(np.interp(x, [-2.3, .4, 2.4], [-.35, ROT, ROT])); rr = random.Random(5); q = []       # Stuetzmauern: quer hinter dem Absatz, laengs neben der Treppe
        for j in range(8):
            z = -.2 + j * .19; x = -.52 + (j % 2) * -.12
            while x < 2.35:
                b = rr.uniform(.26, .44); xm = max(x + b / 2, -.5)
                if z < hh(xm) - .02: q.append((xm, -2.06 + rr.uniform(-.02, .02), z, b - .012, .28, min(.178, hh(xm) + .05 - z)))
                x += b
            for i in range(20):
                y = -2.3 - (i + .5 * (j % 2)) * .42; zz = z - max(0, -y - 2.3) * .33
                if zz + .1 < hh(-.5) + .06: q.append((-.52 + rr.uniform(-.02, .02), y, zz - .1, .24, .41, .19))
        A.kisten(q, mat('#a09787' if NEU else '#86817a', .85 if NEU else .5, noise=.3, bump=.4), .02)
        ms = [(.68 + rr.uniform(-.03, .03), -.1 - (i + .5 * (j % 2)) * .42 , -.1 + j * .2, .3, .40, .19, rr.uniform(-3, 3)) for rr in [random.Random(9)] for i in range(18) for j in range(6)]; A.kisten(ms, mat('#8d8578', .9, noise=.3, bump=.4), .03)
        for y in (-.5, -2.3, -4.1): tube([(-1.85, y, -.1 - max(0, -y - 2.2) * .33), (-1.85, y, .95 - max(0, -y - 2.2) * .33)], .025, rost(), False)
        tube([(-1.85, -.4, .95), (-1.85, -2.3, .92), (-1.85, -4.1, .32), (-1.85, -8, -.95)], .022, rost()); tube([(-1.85, -.4, .5), (-1.85, -2.3, .47), (-1.85, -4.1, -.12), (-1.85, -8, -1.4)], .015, rost())
    with grp('ufer'):
        # Fluss: Mauer, Bett, drueben Uferhuegel mit Wald
        box(2.36, 16, -4, .1, 24, 4 + ROT, mat('#7f7a70', .9, noise=.3, bump=.4), 0); box(2.36, -30, -4, .1, 60, 4 + ROT, mat('#7f7a70', .9, noise=.3, bump=.4), 0); box(2.36, 2.1, -4, .1, 4.2, 4.6, mat('#6f6a60', .9, noise=.3, bump=.4), 0)
        box(16, 0, -4.2, 29, 160, .2, mat('#4f5348', .95, noise=.4, bump=.5), 0)
        X, Y = np.meshgrid(np.concatenate([np.linspace(24, 36, 40), np.linspace(38, 90, 20)]), np.linspace(-80, 85, 130)); w = np.interp(X, [24, 28.4, 31, 45, 90], [-4, 0, 1.9, 3.6, 7]); Z = w + .5 * A.fbm(X * .15, Y * .15, 8) + .12 * A.fbm(X, Y, 2); n, m_ = X.shape; i = np.arange(n * m_).reshape(n, m_)
        o = A.roh(np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), A.punktfarbe(rough=.95, noise=.3, scale=.8, bump=.5, bscale=3), 4, 'ufer', True); A.farbe(o, A.misch(A.hexf('#8a8270'), A.hexf('#6b9163' if not NEU else gras[0]), np.clip((Z.ravel() - .3) / 1.4, 0, 1)))
        random.seed(12); wc = ('#4c7a45', '#628f4b', '#3f6b48', '#7b9a4a') if NEU else ('#4f7a60', '#5f8a68', '#476f62', '#719062')
        for i in range(66): y = -60 + i * 1.95 + random.uniform(-.7, .7); x = 33 + (i % 3) * 3.4 + random.uniform(-1, 1); baum(x, y, 2.2 + (i % 3) * .5, random.uniform(1.2, 1.9), wc)


def oberrad():
    """Das Rad, nur fuer Standbilder."""
    x, y, z = RAD; m = rost('#4f5a5c', k_=.55); R = .55
    tube([(x + math.cos(a) * R, y, z + math.sin(a) * R) for a in [i / 48 * 6.283 for i in range(48)]], .032, m, True)
    for i in range(6):
        a = i * math.pi / 3 + .2; c, s = math.cos(a), math.sin(a); tube([(x, y, z), (x + c * R, y, z + s * R)], .02, m); tube([(x + c * R, y, z + s * R), (x + c * (R + .13), y, z + s * (R + .13))], .024, m)
    cyl(x, y, z - .06, .09, .12, m, rot=(90, 0, 0), bevel=.01)


def mechanik():
    ei, gr = rost('#596062', k_=.45), rost('#4a6a5c' if not NEU else '#4f8a72', k_=.42 if not NEU else .2)
    # Lagerplatte, Achsstummel, Spindel nach oben, Kegelradkasten, Gestaenge zum Eisenkasten
    box(0, 3.965, .82, .62, .07, .78, gr, .015); box(0, 3.90, 1.02, .34, .10, .36, gr, .02)
    cyl(0, 3.80, RAD[2] - .15, .042, .30, ei, rot=(90, 0, 0), bevel=.006); cyl(0, 3.845, RAD[2] - .04, .11, .08, ei, rot=(90, 0, 0), bevel=.012); cyl(0, 3.655, RAD[2] - .012, .028, .024, mat('#a8a49a', .35, .85), rot=(90, 0, 0), seg=6)
    for a in (-.25, .25):
        for z in (.90, 1.52): cyl(a, 3.925, z - .02, .028, .035, ei, rot=(90, 0, 0), seg=6)
    cyl(0, 3.90, 1.38, .03, 1.1, mat('#8c877c', .4, .8), seg=20); [cyl(0, 3.90, 1.42 + i * .045, .037, .012, ei, seg=20) for i in range(23)]
    box(0, 3.90, 2.28, .3, .16, .16, gr, .02)
    x0, x1, z0, z1 = KAST; xm, bx, by, bz = (x0 + x1) / 2, *BOLZ; r = .055
    # Eisenkasten mit rundem Loch
    n = 32; V, Fc = [], []
    ex = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]
    def rand(a):                                                        # Strahl vom Loch zum Rechteckrand
        c, s = math.cos(a), math.sin(a); t = min([(x1 - bx) / c if c > 1e-6 else (x0 - bx) / c if c < -1e-6 else 9, (z1 - bz) / s if s > 1e-6 else (z0 - bz) / s if s < -1e-6 else 9]); return bx + c * t, bz + s * t
    W = sorted([i / n * 2 * math.pi for i in range(n)] + [math.atan2(q[1] - bz, q[0] - bx) % (2 * math.pi) for q in ex]); N_ = len(W)
    for a in W: V += [(bx + math.cos(a) * r, by, bz + math.sin(a) * r), (*((rand(a)[0], by, rand(a)[1])),)]
    for i in range(N_): j = (i + 1) % N_; Fc.append((2 * i, 2 * i + 1, 2 * j + 1, 2 * j))
    A.netz(V, Fc, gr)
    for a, b, c, d in ((x0, x0 + .02, z0, z1), (x1 - .02, x1, z0, z1), (x0, x1, z0, z0 + .02), (x0, x1, z1 - .02, z1)): box((a + b) / 2, 3.91, c, b - a, .215, d - c, gr, 0)
    for a in (x0 + .05, x1 - .05):
        for z in (z0 + .05, z1 - .05, (z0 + z1) / 2): cyl(a, by - .01, z - .012, .02, .024, ei, rot=(90, 0, 0), seg=6)
    tube([(bx + math.cos(a) * (r + .012), by - .004, bz + math.sin(a) * (r + .012)) for a in [i / 32 * 6.283 for i in range(32)]], .012, ei, True)
    box(xm + .0, by - .006, z1 - .15, .30, .008, .08, mat('#c9b27a', .5, .5, noise=.2), .003); text('BOLZEN', xm, by - .013, z1 - .11, .052, '#3a2f26', extrude=.001)
    tube([(x1 - .1, 3.92, z1 - .02), (x1 - .1, 3.92, 1.12), (-.3, 3.92, 1.12)], .03, ei)
    # Rohr im Loch: 1,25 m tief, innen verrostet, Ringe, am Ende der Bolzen
    ro = rost('#7a4630', '#c06a34', .8, .8, .1); rng = np.random.default_rng(5); nr, na = 60, 40; V, Fc = [], []
    for i in range(nr + 1):
        y = by + 1.25 * i / nr; rr = r * (1 + .5 * min(1, i / 6)) * (1 + .03 * (i % 7 == 0))
        for j in range(na): a = j / na * 6.2832; q = rr * (1 - .07 * rng.random()); V.append((bx + math.cos(a) * q, y, bz + math.sin(a) * q))
    for i in range(nr):
        for j in range(na): k = (j + 1) % na; Fc.append((i * na + j, i * na + k, (i + 1) * na + k, (i + 1) * na + j))
    A.netz(V, Fc, ro, True); cyl(bx, by + 1.26, bz - .01, .1, .02, ro, rot=(90, 0, 0))
    bo = rost('#8a5a3c', '#d2732f', .9, .7, .3); cyl(bx, by + 1.20, bz - .06, .046, .12, bo, rot=(90, 0, 0), seg=6, bevel=.006, smooth=False); cyl(bx, by + 1.125, bz - .015, .03, .03, bo, rot=(90, 0, 0), seg=24, bevel=.005)
    for i in range(26): a, q = random.random() * 6.28, random.uniform(.035, .075); ball(bx + math.cos(a) * q, by + random.uniform(1.14, 1.24), bz + math.sin(a) * q, random.uniform(.005, .013), bo, lumpy=.4, sub=2)
    for t, w in ((.45, .10), (.95, .26)): point(bx, by + t, bz + r * .9, w, '#ffd0a0', .01)


def telefon():
    x, y, z = -1.95, 3.15, 1.2; sw = mat('#23211f', .28, noise=.1); ms = mat('#c79a45', .35, .8)
    W_ = an_wand('y', -XW, 1); br = A.holz('#8a5a36'); W_(y - .19, y + .19, .02, .05, z - .28, z + .30, br, .01); W_(y - .24, y + .24, .02, .24, z - .33, z - .29, br, .008)
    W_(y - .12, y + .12, .05, .15, z - .2, z + .16, sw, .03)
    cyl(x + .12, y, z - .075 + .0, .085, .02, ms, rot=(0, 90, 0), bevel=.004); cyl(x + .132, y, z - .075, .07, .01, mat('#f2ead6', .5), rot=(0, 90, 0))
    for i in range(10): a = math.radians(-40 + i * 30); cyl(x + .139, y + math.cos(a) * .054, z - .066 + math.sin(a) * .054, .0105, .006, mat('#23211f', .5), rot=(0, 90, 0), seg=12)
    cyl(x + .14, y, z - .07, .024, .008, ms, rot=(0, 90, 0))
    for s in (-1, 1):
        tube([(x + .06, y + s * .06, z + .15), (x + .1, y + s * .085, z + .185), (x + .14, y + s * .085, z + .215)], .009, ms); ball(x + .06, y + s * .05, z + .26, .04, ms, (1, 1, .7), sub=3)
    W_(y - .1, y + .1, .24, .245, z - .33, z - .29, mat('#e9dcb8', .9), 0)


def hoerer():
    x, y, z = -1.83, 3.15, 1.43; sw = mat('#23211f', .28)
    tube([(x, y - .12, z), (x, y, z + .02), (x, y + .12, z)], .016, sw)
    for s in (-1, 1): cyl(x, y + s * .125, z - .045, .034, .05, sw, r2=.024)


def stuhl():
    h = A.holz('#a4703f', rough=.6)
    A.kisten([(0, -.13 + i * .13, .435, .42, .12, .03) for i in range(4)] and [(-.14 + i * .14, 0, .435, .13, .42, .03) for i in range(3)], h, .006)
    for a in (-.18, .18):
        for b in (-.18, .18): box(a, b, 0, .04, .04, .44 if a > 0 else .92, h, .006)
    for a in (-.18, .18): box(a, 0, .2, .025, .34, .035, h, .004); box(0, a, .27, .34, .025, .035, h, .004)
    for z in (.62, .8): box(-.18, 0, z, .022, .36, .08, h, .006)


def ofen():
    e = mat('#2b2a2c', .55, .5, noise=.2)
    cyl(0, 0, .14, .19, .55, e, bevel=.02); cyl(0, 0, .69, .22, .03, e, bevel=.008); [cyl(math.cos(a) * .14, math.sin(a) * .14, 0, .02, .16, e, seg=10) for a in (.8, 2.4, 3.9, 5.5)]
    box(0, -.185, .34, .18, .03, .2, e, .01); box(0, -.202, .40, .1, .01, .07, mat('#ff9a3c', emit=0 if NEU else 2.2), 0); cyl(0, .04, .72, .055, 1.9, e, seg=20); cyl(0, .04, 1.3, .065, .04, e, seg=20)
    cyl(.05, -.05, .72, .075, .13, mat('#4d6f86' if not NEU else '#5f9ac0', .4), r2=.065, bevel=.01); tube([(.12, -.05, .82), (.17, -.05, .80), (.13, -.05, .74)], .008, '#22242a')


def inventar():
    W_ = an_wand('x', 0, 1); hz = A.holz('#8f6238', rough=.75)
    with grp('regal'):                                                  # Vorderwand rechts der Tuer
        for z in (1.05, 1.42, 1.79): W_(.25, 1.25, .02, .24, z, z + .03, hz, .005)
        for u in (.32, 1.18): W_(u - .02, u + .02, .02, .045, .95, 1.98, hz, .005)
        r = random.Random(3); st = [('#b5493c', .11), ('#4f7a96', .14), ('#c9a54a', .09), ('#6d7a4c', .13), ('#8a8f94', .12)]
        for j, z in enumerate((1.08, 1.45, 1.82)):
            u = .36
            while u < 1.13:
                c, h = r.choice(st); q = r.uniform(.035, .06)
                if r.random() < .3: box(u + .05, .13, z, .11, .15, .09 + .05 * r.random(), A.holz('#a97a48'), .006, r.uniform(-9, 9)); u += .18
                else: cyl(u + q, .13, z, q, h, mat(c, .5, .15, noise=.25), bevel=.006, seg=20); cyl(u + q, .13, z + h, q * .7, .012, mat('#9a9488', .4, .7), seg=16); u += q * 2 + r.uniform(.02, .07)
    for u in (-1.35, -1.52, -1.69): cyl(u, .04, 1.62, .012, .08, mat('#8a7a5a', .5, .7), rot=(90, 0, 0), seg=10)                   # Haken neben der Tuer
    W_(-1.8, -1.24, .02, .04, 1.60, 1.70, hz, .006)
    with grp('mantel'):
        c = mat('#7a6a3a' if not NEU else '#c9a23a', .7, noise=.12); tuch(lambda u, v: (-1.52 + (u - .5) * (.16 + .30 * v), .07 + .04 * math.sin(u * 16) * v + .03, 1.62 - .8 * v), 24, 14, c)
        tube([(-1.35 + .11 * math.cos(a), .06, 1.52 + .13 * math.sin(a)) for a in [i / 24 * 6.283 for i in range(24)]], .016, mat('#cdb588', 1), True); tube([(-1.35 + .09 * math.cos(a), .085, 1.50 + .12 * math.sin(a)) for a in [i / 24 * 6.283 for i in range(24)]], .016, mat('#c2a878', 1), True)
    # Schild ueber dem Rad, Kalender, Dienstplan (nur EIN Name, zwanzig Zeilen), Thermometer
    bau(lambda: (box(0, 0, 0, .86, .025, .27, A.lack('#2f5f8f' if not NEU else '#2f6fb0', '#a4532c', .35 if not NEU else .05, .5, .1, 7), .01), text('KLAPPE 4', 0, -.016, .135, .175, '#f3ead2', extrude=.002), *[cyl(a, -.018, .128, .012, .014, mat('#8a8276', .4, .7), rot=(90, 0, 0), seg=8) for a in (-.39, .39)]), .62, 3.97, 1.86, 0, 1, (0, 0 if NEU else 1.6))
    def zettel(w, h, c='#eee3c8'): box(0, 0, 0, w, .006, h, mat(c, .95, noise=.1, noise_scale=8), 0)
    def kalender(): zettel(.24, .34); box(0, -.006, .24, .24, .006, .10, mat('#b5493c', .8), 0); [box(-.085 + (i % 7) * .028, -.005, .19 - (i // 7) * .035, .016, .003, .018, mat('#5a5148', .9), 0) for i in range(31)]; cyl(0, -.006, .32, .008, .012, '#6a6a6a', rot=(90, 0, 0), seg=8)
    bau(kalender, 1.22, 3.975, 1.22, 0, 1.15, (0, -2))
    def plan(): zettel(.30, .40, '#e6d8b4'); [(box(-.05, -.005, .335 - i * .03, .15, .003, .007, mat('#3f4a6a', .9), 0), box(.09, -.005, .335 - i * .03, .05, .003, .007, mat('#3f4a6a', .9), 0)) for i in range(11)]
    bau(plan, .72, 3.975, 1.32, 0, 1.0, (0, 1.5))
    # Pegelbrett neben dem Flussfenster
    P_ = an_wand('y', XW, -1); P_(2.84, 2.98, .02, .045, .40, 1.95, mat('#ece4d0', .7, noise=.12, noise_scale=6), .006)
    for i in range(30):
        z = .45 + i * .05
        if abs(z - ROT) > .02: P_(2.84, 2.84 + (.09 if i % 5 == 0 else .05), .045, .048, z - .006, z + .006, mat('#2b2a2c', .8), 0)
    P_(2.80, 3.02, .02, .052, ROT - .022, ROT + .022, mat('#e02a1e', .55), .002); pt = lambda s, z, q, c: text(s, 1.949, 2.92, z, q, c, rot=(90, 0, -90), extrude=.001)
    pt('3', .80, .09, '#2b2a2c'); pt('4', 1.27, .11, '#e02a1e'); pt('2', .52, .09, '#2b2a2c')
    bau(lambda: (box(0, 0, 0, .06, .02, .26, '#c9a86a', .008), box(0, -.012, .04, .012, .008, .19, '#f4efe0', 0), box(0, -.017, .04, .006, .004, .10, '#d23a2c', 0)), -1.98, 2.72, 1.35, 90)
    # Oellampe, Eimer, Schemel mit Werkzeug, Besen
    def oel(): cyl(0, 0, 0, .06, .06, mat('#a5472f', .4, .3), bevel=.01); cyl(0, 0, .06, .045, .10, mat('#f7e9c0', .2, emit=0.05 if NEU else 1.4), r2=.03, seg=20); cyl(0, 0, .16, .045, .03, mat('#a5472f', .4, .3), r2=.02); tube([(-.06, 0, .05), (-.075, 0, .17), (0, 0, .25), (.075, 0, .17), (.06, 0, .05)], .004, '#4a4440')
    bau(oel, .52, .13, 1.45)
    def eimer(): cyl(0, 0, 0, .10, .22, mat('#8b949a', .45, .7, noise=.2), r2=.135, seg=28); tube([(-.135, 0, .21), (-.1, -.12, .13), (.1, -.12, .13), (.135, 0, .21)], .005, '#5a5f66')
    bau(eimer, 1.68, .32, 0, 20)
    bau(lambda: (box(0, 0, 0, .46, .24, .2, A.holz('#7f5a35'), .008), tube([(-.18, 0, .2), (-.18, 0, .31), (.18, 0, .31), (.18, 0, .2)], .014, A.holz('#6b4a2c')), box(.03, -.02, .2, .3, .03, .025, rost(), .004, 14), box(-.05, .05, .2, .24, .025, .02, mat('#4f7a96', .5, .3), .004, -9)), .45, .28, 0, 6)
    tube([(-1.86, .14, .1), (-1.9, .05, 1.35)], .013, A.holz('#b98a52')); bau(lambda: tuch(lambda u, v: ((u - .5) * (.14 + .1 * v), .02 * math.sin(u * 30), .2 - .2 * v), 24, 4, mat('#c2a15a', 1)), -1.855, .15, 0, 20)
    # Rohr und Kabel
    ro = rost('#6b6660', k_=.5); tube([(1.93, 3.93, 0), (1.93, 3.93, 2.5)], .035, ro); tube([(-1.95, 3.94, 2.3), (1.93, 3.94, 2.3)], .022, ro); [cyl(1.93, 3.93, z, .048, .05, ro, seg=16) for z in (.4, 1.5)]
    tube([(-1.955, 3.15, 1.5), (-1.965, 3.17, 2.0), (-1.96, 3.12, 2.42)], .006, '#2a2624')
    if not NEU:
        spinnwebe = leihen(globals(), 'e3b_haus', ['spinnwebe'])['spinnwebe']
        for x, y, z, r_, s in ((-1.97, 3.94, 2.35, 0, .55), (1.96, 3.92, 2.36, -90, .5), (-1.97, .05, 2.34, 90, .5), (1.95, .06, 2.4, 180, .45), (.46, 3.9, 2.34, 0, .3)): bau(lambda: spinnwebe(s), x, y, z, r_)


def bau_haus():
    zm = mat('#9d9384' if NEU else '#7f776b', .95, noise=.25, noise_scale=8, bump=.4); zk = ziegelstoff(NEU)
    with grp('v'):
        ziegelwand('x', -XW, XW, 0, 1, [(TX - .5, TX + .5, 0, 2.07)], zm, zk, 11)
        with grp('tuerloch'): loch('haus', TX, 0, 180, '#4f6f5c', '#5d806b', 'latten')
        W_ = an_wand('x', 0, 1); s = mat('#a79d8d', .85, noise=.2, bump=.3); W_(TX - .62, TX + .62, -.05, .04, 2.07, 2.22, s, .012); box(TX, -.15, -.02, 1.0, .34, .03, s, .006)
    with grp('l'):
        ziegelwand('y', 0, YB, -XW, 1, [FS], zm, zk, 12); fenster('y', -XW, 1, *FS, s)
    with grp('r'):
        ziegelwand('y', 0, YB, XW, -1, [FF], zm, zk, 13); fenster('y', XW, -1, *FF, s, True)
        for _, y, z in LECK:                                            # Leckstellen: ausgebrochene Fuge, nasser Fleck, Kalkfahne
            r = random.Random(int(y * 10)); dn = mat('#1b1817', .35)
            for i in range(5): ball(XW - .024, y + r.uniform(-.06, .06), z + r.uniform(-.022, .022), r.uniform(.022, .036), dn, (.5, 1.5, .8), lumpy=.4, sub=2)
            if NEU: tuch(lambda u, v: (XW - .02, y + (u - .5) * (.24 + .02 * math.sin(v * 9)), z - .1 + .2 * v), 6, 6, mat('#e9dfc8', .95, noise=.05))                                       # zugemoertelt
    with grp('h'):
        ziegelwand('x', -XW, XW, YB, -1, [(BOLZ[0] - .12, BOLZ[0] + .12, BOLZ[2] - .12, BOLZ[2] + .12)], zm, zk, 14)
        mechanik()
    with grp('decke'):
        A.kisten([(-2.2 + (i + .5) * .22, YB / 2, H, .212, YB + .6, .03) for i in range(20)], A.holz('#8f6c48', achse='y'), .003); box(0, 2, H + .04, 4.8, 4.8, .1, '#3a2c22', 0)
        for y in (.7, 2.0, 3.3): box(0, y, H - .14, 4.0, .13, .14, A.holz('#6f4c30', achse='x'), .012)
    # Boden: ungleiche Steinplatten
    r = random.Random(6); L = []; y = 0
    while y < YB:
        d = min(r.uniform(.34, .5), YB - y); x = -XW
        while x < XW: w = min(r.uniform(.4, .75), XW - x); L.append((x + w / 2, y + d / 2, -.1, max(.02, w - .012), max(.02, d - .012), .1 + r.uniform(-.007, .0), 0, r.uniform(-.25, .25), r.uniform(-.25, .25))); x += w
        y += d
    k = A.Knoten('boden'); at = k.n('Attribute', attribute_name='ton').outputs['Fac']; c = k.rampe(at, (0, '#7d766c' if not NEU else '#a89f90'), (.5, '#8f877b' if not NEU else '#b9b0a0'), (1, '#6e6a66' if not NEU else '#9b958b')); f = k.rauschen(2.1, 5)
    c = k.mix(k.r('MULTIPLY', k.rampe(f, (.4, 0.), (.62, 1.)), .42 if not NEU else .12), c, rgb('#3d3a38')); k.l(c, k.b.inputs['Base Color']); k.l(k.rampe(f, (.42, .75), (.56, .13 if not NEU else .5)), k.b.inputs['Roughness'])
    b = k.n('Bump'); b.inputs['Strength'].default_value = .35; b.inputs['Distance'].default_value = .008; k.l(k.rauschen(26, 5), b.inputs['Height']); k.l(b.outputs[0], k.b.inputs['Normal'])
    A.kisten(L, k.m, .008); box(0, 2, -.14, 4.6, 4.6, .05, '#2c2926', 0)
    with grp('telefon'): telefon()
    with grp('stuhl'): bau(stuhl, .95, 1.9, 0, 0)
    with grp('ofen'): bau(ofen, 1.58, 3.52, 0, -35)
    with grp('kram'): inventar()
    bpy.context.view_layer.update()                                     # alles an der Vorderwand: verschwindet mit ihr
    G['vk'] = [o for o in G['kram'] if max((o.matrix_world @ Vector(c)).y for c in o.bound_box) < .5]
    G['hk'] = [o for o in G['kram'] if min((o.matrix_world @ Vector(c)).y for c in o.bound_box) > 3.6]
    with grp('rad'): oberrad()
    with grp('hoerer'): hoerer()


def licht():
    if NEU:
        A.sonne(172, 22, 5.0, '#ffe2b4', 1.2); A.himmel([(0, '#fbe6c4'), (.12, '#cfe6f0'), (.5, '#7fb6de')], .75, None)
        flaechenlicht(-1.9, 1.9, 1.5, 1.1, .9, 30, '#ffe8c4', (.5, 2.2, .8)); flaechenlicht(1.9, 2.1, 1.3, 1.1, .9, 22, '#dcebff', (-.5, 2, .9)); point(0, 1.7, 2.1, 26, '#fff0dc', .5)
        with grp('lampe'): haengelampe(.15, 1.75, 2.12, H, '#3f7d6c', .19, .3, 0)
    else:
        A.himmel([(0, '#8b98a3'), (.08, '#75838f'), (.3, '#4d5a68'), (.8, '#45515e')], 1.15, None); A.sonne(-60, 55, 1.7, '#c3d2e0', 25)
        flaechenlicht(-1.9, 1.9, 1.5, 1.1, .9, 20, '#a9c0d8', (.3, 2.2, .8)); flaechenlicht(1.9, 2.1, 1.3, 1.1, .9, 20, '#a3bccf', (-.5, 2, .9)); flaechenlicht(TX, .1, 1.2, .9, 1.8, 12, '#a9c0d8', (TX, 3, .9))
        with grp('lampe'): haengelampe(.15, 1.75, 2.12, H, '#3f6d5c', .19, 6, 0)
        point(.15, 1.75, 2.02, 80, '#ffcf92', .09); point(1.5, 3.25, .42, 1.6, '#ff9a4a', .08)
        point(.15, 1.2, 2.3, 26, '#ffd9ac', .5); point(0, 3.7, 2.05, 7, '#ffdcb0', .4)


# Standorte
ANK = {'mitte': (0, 1.9, 0), 'rad': RAD, 'du': (-.35, 3.05, 0), 'opa': (.42, 3.05, 0), 'tuer': (TX, .12, 0), 'tuerinnen': (TX, .55, 0), 'telefon': (-1.95, 3.15, 1.2), 'dutelefon': (-1.42, 2.95, 0), 'stuhl': (.95, 1.9, 0), 'sitz': (.95, 1.9, .465), 'bolzen': BOLZ,
       'fensterstadt': (-1.45, 1.9, 0), 'fensterfluss': (1.4, 2.1, 0), 'leck1': LECK[0], 'leck2': LECK[1], 'leck3': LECK[2], 'opaleck': (1.42, 1.0, 0), 'lampe': (.15, 1.75, 2.1)}
for v in ('d', 'm'):
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    G.clear(); LOCH.clear(); reset(15); fein(); A._eig.clear(); NEU = v == 'm'; OFFEN.add('haus')
    bpy.context.scene.cycles.max_bounces = 5; RIEGEL_IMMER = False
    draussen(); bau_haus(); licht()
    camera((-.35, -1.75, 1.5), (0, 3.2, 1.05), 22)
    if '--fahrt' in sys.argv:
        for o in gruppen('rad', 'hoerer') + ([] if PROBE else gruppen('probetuer')): bpy.data.objects.remove(o)
        G.pop('rad'); G.pop('hoerer')
    else:
        for o in gruppen('v'): o.visible_camera = False
    render('e15_klappe', v, ANK, exposure=.1)
