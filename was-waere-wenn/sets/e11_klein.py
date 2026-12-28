"""Folge 11: kleine Ecken, je Ansicht eine eigene Welt. Nullpunkt ist immer die Mitte der Schwelle des Tuerlochs (Blick nach +y), wenn es eins gibt.
bad = Familienbad von innen, hinter dem Loch der Wohnungsflur | badu = dasselbe, hinter dem Loch die Schul-Umkleide (03: Du machst die Badtuer auf, da liegt er)
umkleide = Schul-Umkleide von innen, Loch in der Rueckwand, Turnbeutel auf der Bank (Gruppe beutel)
schrank = aus dem Kleiderschrank auf das Moebelhaus | moebel = dieselbe Welt, vom Verkaufsraum in den Schrank (Schrankoeffnung y 0, Schrank y 0..1, Raum y < 0)
dusche = Frau Beckers Bad, Duschvorhang offen | duschezu = Vorhang zu | klo = Gang vor einer engen Toilette, Loch dazwischen (Besetzt!)
paris = Strassenbaeckerei, Loch als Ladentuer (2.35, 0) | oma = Hauseingang Daemmerung, Fenster dunkel | omal = Licht an
zimmer = DUs Zimmer Tag | zimmera = Abend | zimmern = Nacht | zimmerk = Rueckblick: Nacht, Tuer steht einen Spalt offen, Holzkeil darunter (Gruppen spalttuer, keil; ohne= entfernt sie)
Fahrten: sets/fahrten/e11_klein.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_haus import *
import e11_klein2 as K2

_u = leihen(globals(), 'e9_umkleide', ['trikot', 'beutel', 'handtuch'])
trikot, beutel, handtuch = _u['trikot'], _u['beutel'], _u['handtuch']
WEISS, CHROM = '#fffaf0', '#c4ccd6'


def kacheln(achse, a, b, fest, nach, h, s, cols, z0=0., loecher=(), leiste='#f2b63c', fuge='#e6ead8', seed=1):
    """Kachelwand mit Fugen, Farben leicht gemischt."""
    W_, Q_, r = an_wand(achse, fest, nach), punkt(achse, fest, nach), random.Random(seed)
    F_ = [[] for _ in cols]
    for p, q in stuecke(a, b, loecher):
        W_(p, q, 0, .008, z0, z0 + h, mat(fuge, .9), 0)
        n, k = max(1, round((q - p) / s)), round(h / s)
        t, tz = (q - p) / n, h / k
        for i in range(n):
            for j in range(k):
                u0, u1, w0, w1 = p + i * t + .003, p + (i + 1) * t - .003, z0 + j * tz + .003, z0 + (j + 1) * tz - .003
                F_[r.choice(range(len(cols))) if r.random() < .5 else 0].append([Q_(u0, .0125, w0), Q_(u1, .0125, w0), Q_(u1, .0125, w1), Q_(u0, .0125, w1)])
        W_(p, q, 0, .022, z0 + h, z0 + h + .04, mat(leiste, .35), .008)
    for f, c in zip(F_, cols):
        if f:
            flaeche(f, mat(c, .22, noise=.05, noise_scale=3))


def waende(x0, x1, y0, y1, H, m, L=(), t=.1, vorn=True):
    """Vier Waende und Decke; hinten y1 mit Tuerloechern L, Gruppen r l h v."""
    with grp('h'):
        lochwand('x', x0 - .1, x1 + .1, y1, -1, H, m, L)
    with grp('l'):
        kiste(x0 - .05, (y0 + y1) / 2, 0, .1, y1 - y0, H, m, 0)
    with grp('r'):
        kiste(x1 + .05, (y0 + y1) / 2, 0, .1, y1 - y0, H, m, 0)
    if vorn:
        with grp('v'):
            kiste((x0 + x1) / 2, y0 - .05, 0, x1 - x0 + .2, .1, H, m, 0)
    licht_durch([box((x0 + x1) / 2, (y0 + y1) / 2, H, x1 - x0 + .2, y1 - y0 + .2, .06, mat('#fff3dc', .9), 0)])


def flurdahinter(v='t'):
    """Stueck Wohnungsflur hinter einer Zimmertuer: Tapete, Vertaefelung, Laeufer, Fotos, Kommode."""
    kasten(3.4, 2.0, 2.6, TAPETE, HOLZ)
    dielen(-1.7, 1.7, .1, 2.1, '#b97a42', .16, .012)
    laeufer(-1.7, 1.7, .62, 1.46, '#2f6f86', '#f3d9a4', '#d9795c', .012)
    streifen('x', -1.7, 1.7, 2.1, -1, 2.6); vertaefelung('x', -1.7, 1.7, 2.1, -1)
    bau(lambda: fotokinder(.4, .32, 1), -.12, 2.1, 1.42); bau(lambda: bild(0, 0, 0, .3, .24, 2), .32, 2.1, 1.5); bau(lambda: bild(0, 0, 0, .26, .3, 1), -.56, 2.1, 1.38)
    h = mat(HOLZ, .5, wood=True)
    box(.62, 1.93, 0, .7, .3, .78, h, .015); box(.62, 1.92, .78, .76, .34, .03, h, .008)
    for z in (.1, .43):
        box(.62, 1.775, z, .6, .014, .29, mat(EICHE, .5, wood=True), .008); ball(.62, 1.76, z + .15, .016, mat(GOLD, .4, .7), sub=2)
    bau(lambda: zimmerpflanze(.42, '#d9795c', '#5a9a70', 3), .8, 1.93, .81); lampenschirm(.45, 1.93, .81, an=1.6 if v != 't' else .5)
    point(0, 1.0, 2.35, {'t': 20, 'a': 24, 'n': 0}[v] or .01, '#ffdcae', .2)


def handtuchhalter(x, y, z, b, cols, rot=0):
    def f():
        tube([(-b / 2, 0, 0), (-b / 2, -.07, 0), (b / 2, -.07, 0), (b / 2, 0, 0)], .01, mat(GOLD, .4, .7))
        n = len(cols); w = (b - .06) / n
        for i, c in enumerate(cols):
            u = -b / 2 + .03 + (i + .5) * w
            for d, L in ((-.092, .56 - .06 * (i % 2)), (-.05, .34)):
                tuch(lambda p, q: (u + (p - .5) * w * .9, d + .008 * math.sin(p * 14 + i) * (1 - q), -L * (1 - q) + .008), 14, 6, mat(c, 1, noise=.06, noise_scale=30))
            box(u, -.1, -.42, w * .9, .006, .03, mat('#fff3dc', 1), 0)
    bau(f, x, y, z, rot)


def waschbecken(c=WEISS, unter=True):
    """Waschbecken an der Wand y 0, Mitte x 0."""
    k = mat(c, .2)
    if unter:
        cyl(0, -.2, 0, .1, .74, k, r2=.075)
    ball(0, -.25, .79, .3, k, scale=(1, .78, .42), sub=5)
    cyl(0, -.25, .8, .285, .062, k, bevel=.022).scale = (1.02, .8, 1); cyl(0, -.26, .858, .235, .006, mat('#cfdcd8', .15)).scale = (1, .74, 1)
    ch = mat(CHROM, .3, .8)
    box(0, -.02, .66, .34, .04, .2, k, .015)
    cyl(0, -.075, .86, .024, .1, ch, bevel=.006); tube([(0, -.075, .95), (0, -.13, .985), (0, -.21, .965), (0, -.215, .945)], .013, ch); box(0, -.06, .965, .02, .09, .014, ch, .005)


def spiegelschrank(w=.6, h=.7, c=EICHE):
    box(0, -.03, 0, w, .06, h, mat(c, .5, wood=True), .014); o = box(0, -.062, .035, w - .07, .006, h - .07, mat('#dfe9ea', .04, .95), 0)
    return o


def becher(c, stifte):
    cyl(0, 0, 0, .036, .095, mat(c, .4), bevel=.006)
    for i, q in enumerate(stifte):
        a = i * 2.1; tube([(0, 0, .05), (math.cos(a) * .03, math.sin(a) * .02, .19)], .0055, mat(q, .5)); box(math.cos(a) * .032, math.sin(a) * .022, .185, .012, .016, .03, WEISS, .003)


def flasche(c, h=.2, r=.03, deckel=WEISS):
    cyl(0, 0, 0, r, h * .8, mat(c, .35), bevel=.01, seg=20); cyl(0, 0, h * .8, r * .55, h * .2, mat(deckel, .4), bevel=.004, seg=16)


# ================================================================ Familienbad
def bad(v):
    x0, x1, y0, H = -1.65, 1.25, -3.0, 2.5
    w = mat('#f3ead6', .9, noise=.05, noise_scale=2)
    waende(x0, x1, y0, 0, H, w, [(0, 1.0)])
    plattenboden(x0, x1, y0, 0, .2, 0, '#e8efe8', '#9cc4c4')
    T = ('#5fa3a8', '#6bb0b2', '#559a9f', '#79b8b4')
    with grp('h'):
        kacheln('x', x0, x1, 0, -1, 1.35, .15, T, loecher=[(0, 1.0)], seed=2); stuck('x', x0, x1, 0, -1, H)
        loch('bad', 0, .05, 0, '#8fbfd2', '#a8d0df'); (bau(lambda: flurdahinter('t')) if v == 'bad' else bau(umkleide_nische))
        bau(lambda: handtuchhalter(0, 0, 0, .56, ('#d9624a', '#f2b63c')), .88, 0, 1.36)
        bau(lambda: (box(0, -.012, 0, .3, .024, .2, mat('#fff3dc', .7), .01), text('BITTE LÜFTEN', 0, -.026, .1, .036, '#4a7f8a', extrude=.001)), -.98, 0, 1.62)
    with grp('l'):
        kacheln('y', y0, 0, x0, 1, 1.35, .15, T, seed=3); stuck('y', y0, 0, x0, 1, H)
        bau(lambda: fensterblick(.8, .7), x0, -1.55, 1.52, 90)
        # Badewanne laengs der linken Wand, Vorhangstange, Ente
        k = mat(WEISS, .18)
        X, Y, L, B = x0 + .39, -1.72, 1.66, .72
        for s in (-1, 1):
            box(X + s * (B / 2 - .035), Y, 0, .07, L, .56, k, .025); box(X, Y + s * (L / 2 - .035), 0, B, .07, .56, k, .025)
        box(X, Y, .1, B - .08, L - .08, .06, k, .02); box(X, Y, .43, B - .14, L - .14, .01, mat('#8fd0dc', .08, noise=.05), 0)
        r = random.Random(3)
        for i in range(70):
            ball(X + r.uniform(-.26, .26), Y + r.uniform(-.7, .25), .445 + r.uniform(0, .05), r.uniform(.025, .07), mat('#ffffff', .5), sub=2)
        ball(X + .1, Y + .5, .485, .055, mat('#ffcf3a', .5), (1, 1.25, .8), sub=3); ball(X + .1, Y + .545, .55, .034, mat('#ffcf3a', .5), sub=3); ball(X + .1, Y + .582, .545, .014, mat('#e8743a', .5), (1, 1.3, .6), sub=2)
        ch = mat(CHROM, .3, .8)
        tube([(x0, Y - .1, .82), (x0 + .1, Y - .1, .82), (x0 + .16, Y - .1, .75)], .018, ch); tube([(x0 + .02, Y + .12, .8), (x0 + .03, Y + .12, 1.5)], .008, ch); ball(x0 + .07, Y + .12, 1.52, .04, ch, (1, 1, .6), sub=3)
        for i, (c, h) in enumerate((('#d9624a', .2), ('#5f9f7a', .24), ('#f2b63c', .17), ('#8a6f9a', .21))):
            bau(lambda: flasche(c, h), x0 + .05, Y - .68 + i * .085, .56)
        bau(lambda: (box(0, 0, 0, .86, .5, .025, mat('#f2c46a', 1, noise=.3, noise_scale=60), .01), box(0, 0, .004, .74, .38, .025, mat('#fff3dc', 1, noise=.2, noise_scale=60), .006)), x0 + 1.08, -1.55, 0, 90 + 5)
    with grp('r'):
        kacheln('y', y0, 0, x1, -1, 1.35, .15, T, seed=4); stuck('y', y0, 0, x1, -1, H)
        bau(waschbecken, x1, -1.25, 0, -90); bau(spiegelschrank, x1, -1.25, 1.22, -90)
        for y, c, st in ((-.86, '#f2b63c', ('#d9624a', '#3f7fb8')), (-1.62, '#5f8fb0', ('#5f9f7a', '#e2557a'))):
            box(x1 - .07, y, 1.05, .13, .2, .018, mat(WEISS, .3), .005); bau(lambda: becher(c, st), x1 - .075, y + .03, 1.068)
        for y in (-1.02, -1.48):                                     # Lampen am Spiegel
            s = ball(x1 - .08, y, 1.98, .05, mat('#fff1cc', .5, emit=1.6), sub=3); s.visible_shadow = False; cyl(x1 - .03, y, 1.98, .03, .05, mat(GOLD, .4, .7), rot=(0, 90, 0))
        bau(lambda: (cyl(0, 0, 0, .2, .52, mat('#d9b06a', .95, noise=.2, noise_scale=30), r2=.23, bevel=.02), [cyl(0, 0, .06 + i * .085, .206 + i * .0045, .02, mat('#c2924e', .95)) for i in range(6)],
                     tuch(lambda p, q: (-.2 + .4 * p, -.1 + .16 * math.sin(p * 5) * q - .13 * (1 - q), .54 - .22 * (1 - q) + .04 * math.sin(p * 9)), 14, 8, mat('#5f8fb0', 1)), ball(.04, .03, .54, .15, mat('#f3e6cc', 1), (1.1, 1, .5), lumpy=.2, sub=3)), x1 - .3, -2.15)
        box(x1 - .16, -2.62, 0, .32, .44, 1.75, mat('#fff3dc', .5), .012)
        for i in range(4):
            box(x1 - .325, -2.62, .06 + i * .42, .014, .39, .39, mat(('#8fc4c4', '#f3e0ba')[i % 2], .5), .008); ball(x1 - .34, -2.47, .26 + i * .42, .014, mat(GOLD, .4, .7), sub=2)
        for i in range(5):
            cyl(x1 - .16, -2.76 + .07 * i, 1.75, .032, .02, WEISS)
        for i, c in enumerate(('#d9624a', '#f2b63c', '#5f8fb0')):
            box(x1 - .16, -2.62, 1.77 + i * .07, .26, .34 - .03 * i, .065, mat(c, 1, noise=.1, noise_scale=40), .025, 3 * i)
    with grp('v'):
        kacheln('x', x0, x1, y0, 1, 1.35, .15, T, seed=5); stuck('x', x0, x1, y0, 1, H)
        bau(klositz, -.55, y0, 0, 180); bau(lambda: bild(0, 0, 0, .4, .32, 1), -.55, y0, 1.6, 180)
    bl._world('#f6eee2', '#f6eee2', .55); bl._sun((58, 0, -112), 3.2, '#ffe6bc', 1.5)
    s = cyl(-.2, -1.5, H - .09, .2, .07, mat('#fff8e8', .5, emit=1.4), bevel=.03); s.visible_shadow = False
    flaechenlicht(-.2, -1.5, H - .14, 1.6, 1.6, 24, '#ffe9c8', (-.2, -1.5, 0)); flaechenlicht(x0 + .12, -1.55, 1.9, .8, .7, 12, '#eaf4ff', (.6, -1.2, .6))
    return dict(cam=((.75, -2.75, 1.5), (-.12, 0, 1.08), 24), ank={'tuer': (0, .05, 0), 'du': (.12, -.75, 0), 'waschbecken': (x1 - .25, -1.25, .86), 'mitte': (0, -1.4, 0), 'spiegel': (x1 - .07, -1.25, 1.55)})


def klositz(c='#fffaf0', sitz='#c98746'):
    """Toilette an der Wand y 0, schaut nach -y."""
    k = mat(c, .2)
    box(0, -.1, .42, .4, .19, .38, k, .035); box(0, -.1, .8, .43, .22, .035, k, .015); cyl(0, -.1, .835, .028, .014, mat(CHROM, .3, .8), bevel=.004)
    cyl(0, -.36, 0, .13, .34, k, r2=.17, bevel=.02).scale = (1, 1.35, 1); ball(0, -.4, .33, .2, k, (1, 1.28, .5), sub=4)
    s = mat(sitz, .45, wood=True)
    cyl(0, -.42, .4, .205, .028, s, bevel=.01).scale = (1, 1.22, 1); o = cyl(0, 0, 0, .2, .025, s, bevel=.01); o.scale = (1, 1.2, 1); o.location = (0, -.215, .66); o.rotation_euler = (math.radians(80), 0, 0)
    cyl(0, -.42, .4285, .125, .002, mat('#dfeef0', .1)).scale = (1, 1.3, 1)


# ================================================================ Schul-Umkleide
def bankhaken(b, seed, cols=(), frei=()):
    """Bank mit Schuhrost und Hakenleiste, Rueckseite y 0, Mitte x 0."""
    h = mat(BUCHE, .5, wood=True); st = mat('#4a7fa8', .5, .2)
    for q in range(3):
        box(0, -.1 - q * .115, .43, b, .1, .035, h, .008)
    for q in range(2):
        box(0, -.14 - q * .14, .15, b, .05, .025, h, .006)
    n = max(2, round(b / 1.1) + 1)
    for i in range(n):
        x = -b / 2 + .08 + i * (b - .16) / (n - 1)
        for y in (-.07, -.36):
            box(x, y, 0, .04, .04, .43, st, .006)
        box(x, -.215, .39, .04, .33, .04, st, .006)
    k = round(b / .3)
    xs = [-b / 2 + .15 + i * (b - .3) / (k - 1) for i in range(k)]
    hakenleiste(b, xs, False)
    r = random.Random(seed)
    for i, x in enumerate(xs):
        if i in frei:
            continue
        q = r.random()
        if q < .34:
            bau(lambda: beutel(*r.choice((('#3f7fb8', '#fff3dc'), ('#f2b63c', '#d9624a'), ('#5f9f7a', '#fff3dc'), ('#8a6f9a', '#f2c46a')))), x, -.17, 1.66, r.uniform(-16, 16), r.uniform(.85, 1))
        elif q < .56:
            bau(lambda: trikot(r.choice(('#5f9f7a', '#d9624a', '#3f7fb8')), '#fff3dc'), x, -.15, 1.63, r.uniform(-8, 8), .8)
        elif q < .74:
            bau(lambda: handtuch(r.choice(('#f2b63c', '#8fc4c4', '#e58aa0')), '#fff6e6'), x + .02, -.12, 1.62, 0, .9)
    for i in range(int(b / .55)):
        if r.random() < .75:
            bau(lambda: schuhpaar(r.choice(('#d9624a', '#3f7fb8', '#f2b63c', '#2f3550', '#5f9f7a')), 0, 0), -b / 2 + .32 + i * .52, -.2, .176, r.uniform(-10, 10))


def turnbeutel():
    """DUs roter Turnbeutel, liegend (der, um den es in Kap. 03 geht)."""
    def f():
        beutel('#d9422f', '#fff3dc'); prism([(math.cos(t) * .05 * (1 if k % 2 else .45), math.sin(t) * .05 * (1 if k % 2 else .45)) for k, t in enumerate([q / 10 * 6.283 for q in range(10)])], .004, mat('#ffd23e', .7), (0, -.132, -.43))
    bau(f, 0, -.3, .11, 0, 1, (76, 0)) if False else bau(f, 0, 0, .65, 0)


def umkleide_nische():
    """Blick durch die Badtuer in die Umkleide: Bank, Haken, darauf der Turnbeutel."""
    kasten(3.6, 2.2, 2.7, '#f6e2b8', mat('#9fb6b0', .4))
    plattenboden(-1.8, 1.8, .1, 2.3, .3, 0, '#c9d8d0', '#a9c4be')
    kacheln('x', -1.8, 1.8, 2.3, -1, 1.2, .15, ('#7fb0cf', '#8cbcd8', '#73a5c6'), leiste='#fff6e6', seed=8)
    for s in (-1, 1):
        kacheln('y', .12, 2.28, s * 1.8, -s, 1.2, .15, ('#7fb0cf', '#8cbcd8', '#73a5c6'), leiste='#fff6e6', seed=9)
    bau(lambda: bankhaken(3.3, 5, frei=(4, 5, 6)), 0, 2.29)
    bau(turnbeutel, .02, 2.03, .43, 6)
    s = cyl(0, 1.2, 2.62, .22, .06, mat('#fff8e8', .5, emit=1.6), bevel=.03); s.visible_shadow = False
    flaechenlicht(0, 1.1, 2.58, 1.4, 1.2, 34, '#fff2dc', (0, 1.2, 0)); spot(0, .7, 2.5, (.02, 2.05, .6), 60, '#fff0d0', 40, .8, .1)


def umkleide(v):
    x0, x1, y0, H = -2.3, 2.0, -3.6, 2.8
    waende(x0, x1, y0, 0, H, mat('#f6e2b8', .9, noise=.05, noise_scale=1.5), [(1.1, 1.0)])
    plattenboden(x0, x1, y0, 0, .3, 0, '#c9d8d0', '#a9c4be')
    T = ('#7fb0cf', '#8cbcd8', '#73a5c6', '#98c6dc')
    with grp('h'):
        kacheln('x', x0, x1, 0, -1, 1.2, .15, T, loecher=[(1.1, 1.0)], leiste='#fff6e6', seed=2); stuck('x', x0, x1, 0, -1, H)
        loch('umkleide', 1.1, .05, 0, '#d98a3c', '#e8a35a'); bau(lambda: flurschule(), 1.1, 0)
        bau(lambda: bankhaken(2.6, 6, frei=(4, 5)), -.9, -.0)
        bau(lambda: (box(0, -.012, 0, .5, .024, .3, mat('#fff6e6', .6), .01), text('SCHUHE AUS!', 0, -.026, .15, .058, '#c8453c', extrude=.001, font='Baloo2-ExtraBold.ttf')), -1.35, 0, 1.98)
    with grp('beutel'):
        bau(turnbeutel, -.42, -.24, .43, 8)
    with grp('l'):
        kacheln('y', y0, 0, x0, 1, 1.2, .15, T, leiste='#fff6e6', seed=3); stuck('y', y0, 0, x0, 1, H)
        for y in (-2.6, -1.3):
            bau(lambda: fensterblick(1.0, .55), x0, y, 1.98, 90)
        bau(lambda: bankhaken(2.6, 11), x0, -1.95, 0, 90)
    with grp('r'):
        kacheln('y', y0, 0, x1, -1, 1.2, .15, T, leiste='#fff6e6', seed=4); stuck('y', y0, 0, x1, -1, H)
        bau(waschbecken, x1, -1.1, 0, -90); bau(lambda: spiegelschrank(.5, .6, '#8fb8c8'), x1, -1.1, 1.24, -90)
        bau(lambda: bankhaken(1.7, 21), x1, -2.6, 0, -90)
        cyl(x1 - .22, -.42, 0, .17, .4, mat('#5f8fb0', .4), r2=.2, bevel=.01); ball(x1 - .22, -.42, .4, .12, mat('#fff6e6', .9), lumpy=.5, sub=3)
    with grp('v'):
        kacheln('x', x0, x1, y0, 1, 1.2, .15, T, leiste='#fff6e6', seed=5)
    with grp('kram'):
        for x, y, r_, c in ((.35, -.75, .115, '#e8743a'), (-1.45, -1.6, .1, '#fff6e6')):
            ball(x, y, r_, r_, mat(c, .7), sub=4)
        bau(lambda: tuch(lambda p, q: (-.2 + .4 * p, -.14 + .28 * q, .012 + .03 * abs(math.sin(p * 6 + q * 4))), 14, 12, mat('#f2b63c', 1)), .15, -1.9, 0, 25)
    bl._world('#eef0ec', '#eef0ec', .55)
    for y in (-.95, -2.6):
        s = cyl(-.15, y, H - .1, .24, .08, mat('#fff8e8', .5, emit=1.5), bevel=.03); s.visible_shadow = False
        flaechenlicht(-.15, y, H - .14, 1.4, 1.0, 26, '#fff2dc', (-.15, y, 0))
    for y in (-2.6, -1.3):
        flaechenlicht(x0 + .13, y, 2.2, 1.0, .5, 16, '#e6f1ff', (.8, y + .3, .3))
    return dict(cam=((1.0, -3.4, 1.55), (-.3, 0, .98), 24), ank={'tuer': (1.1, .05, 0), 'du': (.85, -.65, 0), 'beutel': (-.42, -.24, .43), 'bank': (-.9, -.25, .465)})


def flurschule():
    kasten(3.2, 2.0, 2.8, '#f6d595', mat('#b7c4ba', .3), sockelf='#63b09c')
    for i, c in enumerate(('#d9624a', '#f2b63c', '#5f8fb0', '#5f9f7a')):
        box(-.7 + i * .4, 1.88, 0, .39, .4, 1.7, mat(c, .5), .012); box(-.56 + i * .4, 1.675, .95, .03, .02, .1, mat(CHROM, .4, .7), .004)
    point(0, 1.1, 2.4, 24, '#fff2dc', .3)


# ================================================================ Moebelhaus und Kleiderschrank
def kleider(x, c, L, seed=0):
    """Buegel mit Kleidungsstueck an der Stange (z 1.86), Stange laeuft entlang x, Kleider quer."""
    def f():
        tube([(0, 0, .0), (0, 0, .035), (.018, 0, .055), (0, 0, .075), (-.014, 0, .06)], .004, mat(CHROM, .3, .8)); tube([(-.2, 0, -.07), (0, 0, .0), (.2, 0, -.07)], .009, mat(EICHE, .5, wood=True))
        if c:
            mantel(c, None, L, .19, 0, '#fff3dc', seed=seed)
    bau(f, x, .52, 1.8, 90 + (seed * 37 % 17 - 8))


def schrankbau():
    """Offener Kleiderschrank: innen x -.95..95, y 0..1.0, z .08..2.12; Tueren stehen nach -y offen."""
    ho, hi = mat('#c98746', .5, wood=True), mat('#dca766', .55, wood=True)
    with grp('schrank'):
        for s in (-1, 1):
            box(s * .975, .5, 0, .05, 1.0, 2.2, ho, .006)
        box(0, .5, 0, 1.9, 1.0, .08, hi, .004); box(0, .5, 2.14, 2.0, 1.0, .06, ho, .008); box(0, -.02, 2.17, 2.12, .1, .09, ho, .02)
        box(0, .02, 0, 1.9, .03, .075, mat('#a5662f', .5, wood=True), .004)
        cyl(0, .52, 1.88, .016, 1.9, mat(CHROM, .3, .8), rot=(0, 90, 0)).location.z = 1.88
        for s in (-1, 1):                                              # Leisten im Inneren
            for z in (.55, 1.1, 1.65):
                box(s * .945, .5, z, .012, .96, .02, mat('#b67838', .5, wood=True), .002)
        r = random.Random(4)
        for i, (x, c, L) in enumerate(((-.86, '#8a6f9a', 1.05), (-.77, '#d9624a', .8), (-.68, '#3f7f86', 1.15), (-.585, None, 0), (.6, None, 0), (.68, '#f2b63c', .85), (.77, '#5f8fb0', 1.1), (.86, '#e58aa0', .9))):
            kleider(x, c, L, i)
        for x, c in ((-.7, '#5a3a28'), (.72, '#d9624a')):
            bau(lambda: schuhpaar(c, 0, 0), x, .5, .08, 8)
        bau(lambda: (box(0, 0, 0, .34, .26, .16, mat('#8fb8c8', .9), .012), box(0, 0, .16, .36, .28, .05, mat('#6f9fb8', .9), .01)), .78, .74, .08, -8)
    with grp('rueck'):
        box(0, 1.01, 0, 2.0, .03, 2.2, hi, 0)
        for x in (-.6, -.2, .2, .6):
            box(x, .992, .08, .012, .006, 2.05, mat('#b67838', .6), 0)
    with grp('fluegel'):
        for s in (-1, 1):
            def blatt():
                box(-s * .475, 0, .03, .94, .035, 2.1, ho, .008)
                for z, h in ((.14, .78), (1.02, .98)):
                    for d in (-1, 1):
                        box(-s * .475, d * .019, z, .72, .012, h, hi, .008)
                ball(-s * .88, .045, 1.05, .022, mat(GOLD, .42, .75), sub=3); ball(-s * .88, -.045, 1.05, .022, mat(GOLD, .42, .75), sub=3)
            bau(blatt, s * .985, -.02, 0, s * 112)
        bau(lambda: (box(0, 0, 0, .15, .006, .1, mat('#ffd23e', .7), .004), text('199,-', 0, -.005, .05, .052, '#c8302a', extrude=.001, font='Baloo2-ExtraBold.ttf'), tube([(0, 0, .1), (.0, .01, .17)], .002, '#ffffff')), .62, -.86, .82, 20) if False else None


def preisschild(t, x, y, z, rot=0, s=1.0):
    bau(lambda: (box(0, 0, 0, .3, .012, .19, mat('#ffd23e', .7), .01), text(t, 0, -.008, .095, .1, '#c8302a', extrude=.001, font='Baloo2-ExtraBold.ttf')), x, y, z, rot, s)


def doppelbett(c, c2, holz=EICHE):
    """Kopfende bei y 0, Fuss nach -y, Mitte x 0."""
    h = mat(holz, .5, wood=True)
    box(0, -.03, 0, 1.75, .07, 1.05, h, .03); box(0, -1.05, .1, 1.7, 2.0, .24, h, .02); box(0, -1.05, .3, 1.62, 1.94, .2, mat('#fff6e6', .95), .06)
    tuch(lambda p, q: (-.89 + 1.78 * p, -2.08 + 1.5 * q, .535 + .014 * math.sin(p * 17) * math.sin(q * 11) - .3 * (max(0, abs(p - .5) - .45) / .05) ** 1.5 - .1 * max(0, .06 - q) / .06), 36, 24, mat(c, 1, noise=.07, noise_scale=20))
    box(0, -.72, .525, 1.7, .3, .035, mat(c2, 1), .015)
    for s in (-1, 1):
        o = box(s * .42, -.32, .5, .66, .42, .15, mat('#ffffff', .95), .07); o.rotation_euler.x = .22
        o = box(s * .34, -.52, .54, .4, .3, .13, mat(c2, .95), .06, s * 8); o.rotation_euler.x = .5


def sofa(c, c2):
    m = mat(c, .95, noise=.07, noise_scale=25)
    box(0, -.45, .1, 2.0, .85, .3, m, .06); box(0, -.12, .3, 2.0, .24, .55, m, .09)
    for s in (-1, 1):
        box(s * .98, -.45, .1, .24, .88, .52, m, .08); box(s * .43, -.5, .36, .84, .68, .16, m, .06); o = box(s * .5, -.32, .5, .42, .16, .38, mat(c2, .95), .07, s * 10); o.rotation_euler.x = -.3
        for y in (-.1, -.82):
            cyl(s * .9, y, 0, .025, .1, mat(HOLZ, .5, wood=True))


def moebelhaus(v):
    X0, X1, Y0, H = -6.5, 6.5, -11.0, 3.4
    box((X0 + X1) / 2, (Y0 + 3) / 2, -.1, X1 - X0, 3 - Y0, .1, mat('#d7b98e', .28, noise=.08, noise_scale=1.4), 0)
    F_ = [[(x, Y0, .0012), (x + .006, Y0, .0012), (x + .006, 3, .0012), (x, 3, .0012)] for x in [X0 + i * .8 for i in range(17)]] + [[(X0, y, .0012), (X1, y, .0012), (X1, y + .006, .0012), (X0, y + .006, .0012)] for y in [Y0 + i * .8 for i in range(18)]]
    flaeche(F_, mat('#b3936a', .6))
    wm = mat('#f4e4c8', .9, noise=.04)
    with grp('hinten'):                                                # Wand hinter dem Schrank
        kiste(0, 1.25, 0, 13, .2, H, wm, 0)
        for x, c in ((-4.3, '#8fc4c4'), (4.3, '#e8a08a')):
            box(x, 1.14, 0, 3.2, .03, H, mat(c, .9), 0)
        for x, c, c2 in ((-2.35, '#fff3dc', '#e8d6b0'), (2.35, '#6f9fa8', '#85b2ba'), (4.5, '#b9713c', '#c98746')):    # weitere Schraenke, zu
            box(x, .55, 0, 1.7, .95, 2.15, mat(c, .5, wood=c[1] == 'b'), .015); box(x, .55, 2.15, 1.8, 1.02, .07, mat(c, .5), .015)
            for s in (-1, 1):
                box(x + s * .42, .065, .08, .8, .025, 2.0, mat(c2, .5, wood=c[1] == 'b'), .01); box(x + s * .42, .048, .2, .6, .012, 1.76, mat(c, .5, wood=c[1] == 'b'), .01); ball(x + s * .07, .035, 1.05, .02, mat(GOLD, .42, .75), sub=2)
        preisschild('249,-', -2.35, -.0, 1.55); preisschild('299,-', 2.35, .0, 1.5, 0); preisschild('179,-', 4.5, .0, 1.5)
        box(0, 1.1, 2.55, 3.2, .06, .55, mat('#3f7f86', .6), .03); text('SCHRÄNKE', 0, 1.06, 2.82, .34, '#fff3dc', extrude=.01, font='Baloo2-ExtraBold.ttf')
        for i, (x, c) in enumerate(((-1.75, '#c9965c'), (2.0, '#d9b06a'), (2.7, '#c9965c'))):
            box(x, .55, 2.22, .5, .4, .28 + .06 * i, mat(c, .9), .015, 7 * i)
        bau(lambda: zimmerpflanze(1.3, '#d9795c', '#4f9a72', 5, 1), -4.0, .4); bau(lambda: bild(0, 0, 0, .9, .7, 1), -4.7, 1.12, 1.4)
    # Betten, Sofas, Teppiche, Stehlampen im Raum (Blick aus dem Schrank)
    with grp('raum'):
        for i, (x, c, c2, h) in enumerate(((-3.9, '#5f8fb0', '#f2c46a', EICHE), (-1.35, '#e8a08a', '#8a4f5a', '#8a4f26'), (1.35, '#7fae8a', '#fff3dc', EICHE), (3.9, '#f2c46a', '#3f7f86', '#fff3dc'))):
            bau(lambda: doppelbett(c, c2, h), x, -9.2, 0, 180); preisschild(('399,-', '449,-', '349,-', '499,-')[i], x, -6.95, .62, 180, 1.2)
            bau(lambda: (box(0, 0, 0, .45, .4, .5, mat(h, .5, wood=h != '#fff3dc'), .015), box(0, .2, .1, .37, .02, .3, mat(dunkler(h, 1.1), .5), .01)), x + 1.2, -9.0)
            lampenschirm(x + 1.2, -9.0, .5, c=('#f2c46a', '#e8d0a0')[i % 2])
            bau(lambda: (box(0, 0, 0, 1.9, 1.2, .015, mat(c2, 1, noise=.1, noise_scale=30), .006), box(0, 0, .004, 1.6, .9, .015, mat(c, 1, noise=.1, noise_scale=30), .004)), x, -6.6, .002, 3 * i - 4)
        bau(lambda: sofa('#d9624a', '#f2c46a'), -4.3, -3.4, 0, 90); bau(lambda: sofa('#3f7f86', '#f3e0ba'), 4.4, -3.6, 0, -90)
        for x, y in ((-5.6, -5.0), (5.6, -5.4), (-5.7, -1.9)):
            cyl(x, y, 0, .15, .03, mat('#4a4a55', .5)); cyl(x, y, .03, .013, 1.45, mat(GOLD, .42, .75)); cyl(x, y, 1.42, .22, .3, mat('#f6dca0', .9, emit=.9), r2=.14)
        for x, y, c in ((-3.0, -3.4, EICHE), (3.1, -3.6, HOLZ2)):
            cyl(x, y, .38, .42, .035, mat(c, .5, wood=True), bevel=.01); cyl(x, y, 0, .04, .38, mat(c, .5, wood=True)); cyl(x, y, 0, .24, .025, mat(c, .5, wood=True)); bau(lambda: zimmerpflanze(.35, '#5f8fb0', '#5a9a70', 7), x, y, .415)
        kiste(0, Y0 - .1, 0, 13, .2, H, wm, 0)
        for x, c in ((-3.9, '#d9c0d0'), (-1.35, '#a8c8c0'), (1.35, '#f0c89a'), (3.9, '#a8bcd8')):
            box(x, Y0 + .02, 0, 2.4, .03, H, mat(c, .9), 0); bau(lambda: bild(0, 0, 0, .9, .6, int(x * 3) % 4), x, Y0 + .036, 1.5, 180)
        for s, z in ((-1, 1), (1, 1)):
            kiste(s * 6.6, -4, 0, .2, 14, H, wm, 0)
        for i in range(6):                                             # Teppichrollen und Regal seitlich
            cyl(-6.1, -7.4 + i * .3, 0, .12, 1.6 + .2 * (i % 3), mat(('#d9624a', '#f2c46a', '#5f8fb0', '#8a6f9a', '#7fae8a', '#e8d0a0')[i], 1, noise=.1), bevel=.01)
        box(0, -6.1, 2.55, 2.5, .05, .55, mat('#f2b63c', .6), .03); bau(lambda: text('BETTEN', 0, 0, 0, .36, '#5a2f1c', extrude=.01, font='Baloo2-ExtraBold.ttf'), 0, -6.07, 2.83, 180)
        for s in (-1, 1):
            tube([(s * 1.1, -6.1, 3.08), (s * 1.1, -6.1, H)], .008, '#8a8f9a')
        box(0, -4.6, .0016, .5, 7.5, .001, mat('#e8d9b8', .5), 0)     # Laufweg mit Pfeilen
        for y in (-1.6, -3.4, -5.2):
            prism([(-.16, -.1), (0, .14), (.16, -.1), (0, -.03)], .002, mat('#d9795c', .7), (0, y, .003), (-90, 0, 180))
    licht_egal([box(0, -4, H, 13.4, 15, .1, mat('#efe4d0', .9), 0)])
    for y in (-1.6, -4.8, -8.0):
        for x in (-4, 0, 4):
            s = cyl(x, y, H - .5, .3, .22, mat('#3f7f86', .5), r2=.1); s.visible_shadow = False
            q = ball(x, y, H - .5, .1, mat('#fff1cc', .5, emit=2.2), sub=3); q.visible_shadow = False
            flaechenlicht(x, y, H - .55, 1.2, 1.2, 42, '#ffe6c0', (x, y, 0))
    schrankbau()
    bl._world('#fff0dc', '#fff0dc', .45)
    if v == 'schrank':
        point(0, .7, 1.95, 1.2, '#ffd9a6', .2)
        return dict(cam=((.0, 1.5, 1.4), (0, -4, 1.0), 24), ank={'du': (0, .5, .08), 'ehepaar1': (-.42, -.95, 0), 'ehepaar2': (.42, -1.0, 0), 'oeffnung': (0, 0, 0)}, weg=('rueck', 'hinten'))
    return dict(cam=((-.9, -4.3, 1.6), (.1, .4, 1.1), 27), ank={'du': (0, .5, .08), 'ehepaar1': (-.75, -1.7, 0), 'ehepaar2': (.7, -1.8, 0), 'oeffnung': (0, 0, 0)})


# ================================================================ Frau Beckers Bad
def dusche(v):
    x0, x1, y0, H = -1.6, 1.35, -3.0, 2.5
    waende(x0, x1, y0, 0, H, mat('#f8dcc8', .9, noise=.05, noise_scale=2))
    plattenboden(x0, x1, y0, 0, .22, 0, '#fff0dc', '#e8a08a')
    T, D = ('#f0a898', '#f4b5a5', '#ea9c8c', '#f8c4b4'), ('#a8d4c8', '#b6ddd0', '#98c8bc')
    SX, SY = .3, -1.15                                                  # Duschecke x .3..1.35, y -1.15..0
    with grp('h'):
        kacheln('x', x0, SX, 0, -1, 1.2, .15, T, leiste='#8a4f5a', seed=2); kacheln('x', SX, x1, 0, -1, 2.1, .15, D, leiste='#fff6e6', seed=6); stuck('x', x0, x1, 0, -1, H)
        bau(lambda: fensterblick(.62, .72), -.95, 0, 1.45)
        for s in (-1, 1):
            bau(lambda: vorhang(-.12, .12, 0, .86, mat('#e2557a', .95, noise=.08), 3, .022, -.13), -.95 + s * .4, 0, 1.36)
        tube([(-1.48, -.13, 2.24), (-.42, -.13, 2.24)], .011, mat(GOLD, .42, .75))
        bau(lambda: heizung(), -.95, 0)
    with grp('l'):
        kacheln('y', y0, 0, x0, 1, 1.2, .15, T, leiste='#8a4f5a', seed=3); stuck('y', y0, 0, x0, 1, H)
        bau(lambda: waschbecken('#fbe3d6'), x0, -1.55, 0, 90); bau(lambda: ovalspiegel(), x0, -1.55, 1.28, 90)
        box(x0 + .07, -1.55, 1.12, .14, .7, .02, mat(WEISS, .3), .006)
        bau(lambda: becher('#e2557a', ('#fff3dc',)), x0 + .07, -1.3, 1.14)
        for i, (c, h) in enumerate((('#8a6f9a', .16), ('#f2c46a', .12), ('#e58aa0', .19), ('#5f9f7a', .14))):
            bau(lambda: flasche(c, h, .025, GOLD), x0 + .07, -1.86 + i * .1, 1.14)
        bau(lambda: handtuchhalter(0, 0, 0, .5, ('#e2557a', '#fff3dc')), x0, -.72, 1.32, 90)
        bau(lambda: (box(0, 0, 0, .4, .3, .5, mat('#fff3dc', .5), .012), box(0, -.155, .05, .34, .014, .4, mat('#f0a898', .5), .01), [cyl(-.1 + .07 * i, 0, .5, .022, .05, mat(('#e2557a', '#8fc4c4', '#f2c46a', '#8a6f9a')[i], .7), rot=(0, 0, 0), seg=14) for i in range(4)]), x0 + .17, -2.35, 0, 90)
    with grp('r'):
        kacheln('y', SY, 0, x1, -1, 2.1, .15, D, leiste='#fff6e6', seed=7); kacheln('y', y0, SY, x1, -1, 1.2, .15, T, leiste='#8a4f5a', seed=4); stuck('y', y0, 0, x1, -1, H)
        bau(klositz, x1, -2.3, 0, -90); bau(lambda: bild(0, 0, 0, .34, .42, 3, GOLD), x1, -2.3, 1.45, -90)
        # Haekelpuppe auf der Klorolle
        cyl(x1 - .12, -2.3, .85, .055, .1, WEISS); cyl(x1 - .12, -2.3, .845, .13, .11, mat('#e2557a', 1, noise=.2, noise_scale=40), r2=.05); ball(x1 - .12, -2.3, .99, .038, mat('#f3cfa8', .8), sub=3); ball(x1 - .11, -2.3, 1.015, .04, mat('#8a4f26', .9), (1, 1, .7), sub=3)
    with grp('v'):
        kacheln('x', x0, x1, y0, 1, 1.2, .15, T, leiste='#8a4f5a', seed=5)
    # Duschwanne, Stange, Brause
    with grp('dusche'):
        k, ch = mat(WEISS, .2), mat(CHROM, .3, .8)
        box((SX + x1) / 2, SY / 2, 0, x1 - SX, -SY, .1, k, .02); box((SX + x1) / 2, SY / 2, .1, x1 - SX - .12, -SY - .12, .002, mat('#e4ece6', .25), 0)
        for a in ((SX + .03, SY / 2, .06, -SY), ((SX + x1) / 2, SY + .03, x1 - SX, .06)):
            box(a[0], a[1], .1, a[2], a[3], .05, k, .015)
        cyl(.83, -.55, .102, .045, .004, ch)
        tube([(1.0, -.03, 1.05), (1.0, -.04, 2.05), (1.0, -.12, 2.13), (1.0, -.25, 2.12)], .012, ch); cyl(1.0, -.27, 2.06, .1, .03, ch, r2=.03, bevel=.006); box(1.0, -.04, 1.03, .2, .05, .05, ch, .015); ball(.88, -.05, 1.055, .025, ch, sub=3); ball(1.12, -.05, 1.055, .025, ch, sub=3)
        box(1.22, -.13, 1.1, .2, .13, .02, ch, .006)
        for i, c in enumerate(('#5f9f7a', '#e2557a')):
            bau(lambda: flasche(c, .2 + .03 * i), 1.18 + i * .08, -.12, 1.12)
        tube([(SX, 0, 2.08), (SX, SY + .1, 2.08), (SX + .03, SY + .03, 2.08), (SX + .1, SY, 2.08), (x1, SY, 2.08)], .012, ch)
    with grp('vorhang'):
        vm = mat('#fff3dc', .85, noise=.03)
        def bahn(u0, u1, achse, falten):
            """Vorhangbahn mit tiefen Falten, Blumen im Stoff, Ringe an der Stange."""
            g = lambda p, q: (u0 + (u1 - u0) * p, .035 * math.sin(p * falten * 6.283) * (1.2 - .35 * q) + .008 * math.sin(p * 31 + q * 5) * (1 - q))
            P = lambda p, q, d=0: (g(p, q)[0], SY + g(p, q)[1] - d, .13 + 1.9 * q) if achse == 'x' else (SX + g(p, q)[1] - d, g(p, q)[0], .13 + 1.9 * q)
            tuch(lambda p, q: P(p, q), int(falten * 12), 10, vm)
            r, B_ = random.Random(int(falten * 7)), [[], [], []]
            for i in range(int(abs(u1 - u0) * 46) + int(falten * 3)):
                p, q, s = r.uniform(.03, .97), r.uniform(.04, .96), r.uniform(.03, .05)
                for k_ in range(5):
                    a = k_ * 1.2566 + r.random()
                    w = lambda da, f: (p + math.cos(a + da) * s * f / max(.3, abs(u1 - u0) * 1.6), q + math.sin(a + da) * s * f / 1.9)
                    B_[i % 3].append([P(*max_(w(0, .15)), .0035), P(*max_(w(-.45, .75)), .0035), P(*max_(w(0, 1)), .0035), P(*max_(w(.45, .75)), .0035)])
            for b, c in zip(B_, ('#e2557a', '#5fa3a8', '#f2b63c')):
                flaeche(b, mat(c, .9))
            for i in range(int(falten * 1.4) + 1):
                t = i / int(falten * 1.4 + .001 or 1)
                X = u0 + (u1 - u0) * min(1, t)
                p = (X, SY, 2.065) if achse == 'x' else (SX, X, 2.065)
                tube([(p[0] + (0 if achse == 'x' else math.cos(a) * .022), p[1] + (math.cos(a) * .022 if achse == 'x' else 0), p[2] + math.sin(a) * .026) for a in [j / 10 * 6.283 for j in range(10)]], .003, ch, True)
        max_ = lambda t: (min(1, max(0, t[0])), min(1, max(0, t[1])))
        bahn(-.04, SY + .1, 'y', 7)
        if v == 'duschezu':
            bahn(SX + .06, x1 - .04, 'x', 7)
        else:
            bahn(x1 - .3, x1 - .03, 'x', 5)
    with grp('kram'):
        bau(lambda: (box(0, 0, 0, .8, .5, .03, mat('#e2557a', 1, noise=.35, noise_scale=70), .014), box(0, 0, .006, .62, .32, .03, mat('#fff3dc', 1, noise=.3, noise_scale=70), .012)), .72, -1.55, 0, 3)
        bau(lambda: schuhpaar('#e58aa0', 0, 0), .05, -1.35, 0, 20)
    bl._world('#fbeee2', '#fbeee2', .52); bl._sun((56, 0, 160), 2.6, '#ffe2b4', 1.2)
    s = ball(-.15, -1.6, H - .12, .13, mat('#fff1cc', .5, emit=1.5), sub=3); s.visible_shadow = False
    flaechenlicht(-.15, -1.6, H - .16, 1.5, 1.5, 26, '#ffe6c4', (-.15, -1.6, 0)); flaechenlicht(-.95, -.16, 1.8, .6, .7, 9, '#eaf4ff', (-.2, -2, .5)); point(.8, -.5, 2.3, 5, '#fff2dc', .15)
    return dict(cam=((-.95, -2.8, 1.5), (.45, 0, 1.08), 24), ank={'dusche': (.83, -.6, .1), 'becker': (-.75, -1.5, 0), 'du': (.75, -.65, .1), 'mitte': (0, -1.6, 0), 'schwelle': (.83, -1.15, .15)})


def heizung():
    m = mat('#fff6e6', .4)
    for i in range(9):
        box(-.4 + i * .1, -.07, .2, .078, .07, .62, m, .022)
    tube([(-.46, -.07, .27), (.46, -.07, .27)], .014, m); tube([(-.46, -.07, .76), (.46, -.07, .76)], .014, m)


def ovalspiegel():
    cyl(0, -.02, .32, .3, .03, mat(GOLD, .45, .7), rot=(90, 0, 0)).scale = (1, 1.2, 1); cyl(0, -.04, .32, .265, .012, mat('#dfe9ea', .04, .95), rot=(90, 0, 0)).scale = (1, 1.2, 1)


# ================================================================ Enge Toilette
def klo(v):
    """Gang davor y < 0, Toilette x -.62..62, y .1..1.75 hinter dem Loch (0, 0)."""
    X0, X1, Y0, H = -2.4, 2.4, -3.0, 2.6
    wm = mat('#d9cf9a', .9, noise=.05, noise_scale=1.4)
    waende(X0, X1, Y0, 0, H, wm, [(0, 1.0)])
    dielen(X0, X1, Y0, .1, '#a8703c', .15); laeufer(X0 + .2, X1 - .2, -1.55, -.6, '#5f7a5a', '#f0dca8', '#b5603c')
    with grp('h'):
        streifen('x', X0, X1, 0, -1, H, '#cfc38a', '#8fa36a', [(0, 1.0)]); vertaefelung('x', X0, X1, 0, -1, [(0, 1.0)], w='#7f9a78', w2='#6f8a6a'); stuck('x', X0, X1, 0, -1, H)
        loch('klo', 0, .05, 0, '#4f6f5a', '#5f8068', 'herz')
        bau(lambda: hakenleiste(1.0, (-.36, 0, .36)), -1.45, 0, .05); bau(lambda: mantel('#7a6a4a', None, 1.0, .2, 0, '#e8d6b0', seed=8), -1.81, -.12, 1.74); bau(lambda: mantel('#5f7a86', None, .8, .19, 0, '#fff3dc', seed=2), -1.09, -.12, 1.74)
        cyl(-1.6, -.14, 1.99, .15, .014, mat('#6a5a40', .95)); cyl(-1.6, -.14, 2.0, .095, .09, mat('#6a5a40', .95), r2=.08, bevel=.015)
        bau(lambda: standuhr(), 1.85, 0); bau(lambda: bild(0, 0, 0, .44, .34, 1), 1.1, 0, 1.4); bau(lambda: bild(0, 0, 0, .26, .32, 3), .74, 0, 1.44)
        bau(lambda: schuhpaar('#6a4a34', 0, 0), -1.6, -.2, 0, 6); bau(lambda: schuhpaar('#3f5a4a', 0, 0), -1.2, -.22, 0, -8)
        s = ball(0, -.1, 2.33, .06, mat('#ffe9b8', .5, emit=2), sub=3); s.visible_shadow = False; cyl(0, -.04, 2.33, .05, .08, mat(GOLD, .42, .75), rot=(90, 0, 0))
    # die Toilette selbst
    b, t = 1.24, 1.65
    with grp('klo'):
        w = mat('#f3ead6', .9, noise=.05)
        for s in (-1, 1):
            kiste(s * (b / 2 + .03), .1 + t / 2, 0, .06, t, H, w, 0); kacheln('y', .1, .1 + t, s * b / 2, -s, 1.3, .13, ('#c9dcc0', '#d6e6cc', '#b9d0b0'), leiste='#5f7a5a', seed=3 + s)
        kiste(0, .1 + t + .05, 0, b + .12, .1, H, w, 0); kacheln('x', -b / 2, b / 2, .1 + t, -1, 1.3, .13, ('#c9dcc0', '#d6e6cc', '#b9d0b0'), leiste='#5f7a5a', seed=9)
        plattenboden(-b / 2, b / 2, .1, .1 + t, .155, 0, '#f3e6cc', '#6f8a6a'); licht_durch([box(0, .1 + t / 2, H, b, t, .05, mat('#fff0d8', .9), 0)])
        bau(lambda: klositz(sitz=HOLZ2), 0, .1 + t); bau(lambda: fensterblick(.44, .5), 0, .1 + t, 1.78)
        # Papierhalter, Brett mit Rollen, Kalender, Zeitungskorb, Buerste, Haekelteppich
        cyl(-b / 2 + .08, 1.02, .8, .058, .11, WEISS, rot=(90, 0, 0)); tube([(-b / 2, 1.09, .8), (-b / 2 + .08, 1.09, .8), (-b / 2 + .08, .94, .8)], .007, mat(GOLD, .42, .75)); tuch(lambda p, q: (-b / 2 + .135, .915 + .105 * p, .64 + .16 * q), 4, 4, mat(WEISS, .95))
        box(b / 2 - .1, 1.2, 1.62, .2, .85, .025, mat(HOLZ, .5, wood=True), .006)
        for i in range(6):
            cyl(b / 2 - .1, .86 + (i % 4) * .13 + (.06 if i > 3 else 0), 1.645 + (.105 if i > 3 else 0), .056, .1, WEISS, bevel=.008)
        bau(lambda: (box(0, -.006, 0, .24, .012, .34, mat(WEISS, .8), 0), box(0, -.013, .17, .22, .004, .15, mat('#8fb8c8', .8), 0), prism([(-.11, 0), (.11, 0), (.05, .08), (-.03, .05)], .003, mat('#7fa87a', .8), (0, -.017, .17)), [box(-.09 + (i % 7) * .03, -.014, .13 - (i // 7) * .028, .018, .003, .014, mat('#d9624a' if i % 7 == 6 else '#8a8f9a', .8), 0) for i in range(30)]), -b / 2, .62, 1.42, 90)
        cyl(b / 2 - .16, .5, 0, .12, .28, mat('#b9824a', .95, noise=.2, noise_scale=40), r2=.14, bevel=.01)
        for i, c in enumerate(('#f3e6cc', '#e8dcc0', '#d9e0e0')):
            cyl(b / 2 - .19 + i * .035, .48 + .03 * (i % 2), .08, .022, .36, mat(c, .9), rot=(0, 6 * i - 6, 0), seg=14)
        cyl(b / 2 - .12, 1.52, 0, .05, .14, mat('#5f8fb0', .4), bevel=.008); cyl(b / 2 - .12, 1.52, .1, .009, .32, mat(WEISS, .4))
        cyl(0, .62, .003, .28, .02, mat('#d9795c', 1, noise=.3, noise_scale=60), bevel=.008); cyl(0, .62, .007, .2, .02, mat('#f0dca8', 1, noise=.3, noise_scale=60), bevel=.006); cyl(0, .62, .01, .11, .02, mat('#5f8fb0', 1, noise=.3, noise_scale=60), bevel=.004)
        q = ball(0, .75, 2.36, .07, mat('#fff1cc', .5, emit=2.4), sub=3); q.visible_shadow = False; tube([(0, .75, 2.42), (0, .75, H)], .005, '#4a4a55')
        point(0, .75, 2.24, 15, '#ffe0ac', .08)
    with grp('l'):
        streifen('y', Y0, 0, X0, 1, H, '#cfc38a', '#8fa36a'); vertaefelung('y', Y0, 0, X0, 1, w='#7f9a78', w2='#6f8a6a')
    with grp('r'):
        streifen('y', Y0, 0, X1, -1, H, '#cfc38a', '#8fa36a'); vertaefelung('y', Y0, 0, X1, -1, w='#7f9a78', w2='#6f8a6a')
        bau(lambda: tuer('vier', '#8a5a3a', '#9c6a46', rahmen='#f0dca8'), X1, -1.6, 0, -90)
    bau(lambda: zimmerpflanze(.8, '#b5603c', '#5a8a5a', 6), -2.1, -.32)
    bl._world('#efe2c4', '#efe2c4', .42)
    flaechenlicht(0, -1.6, H - .08, 3, 1.6, 44, '#ffdcaa', (0, -1.2, 0)); point(0, -.3, 2.2, 7, '#ffcf90', .08)
    return dict(cam=((-.75, -2.7, 1.5), (.08, .2, 1.1), 26), ank={'tuer': (0, .05, 0), 'du': (.1, -.7, 0), 'opa': (0, 1.33, 0), 'opasitz': (0, 1.33, .43)})


def standuhr():
    h, g = mat(HOLZ2, .45, wood=True), mat(GOLD, .42, .75)
    box(0, -.16, 0, .46, .3, .4, h, .015); box(0, -.15, .4, .36, .24, 1.0, h, .01); box(0, -.16, 1.4, .46, .3, .5, h, .015); prism([(-.25, 0), (.25, 0), (.1, .11), (-.1, .11)], .3, h, (0, -.16, 1.9), bevel=.01)
    box(0, -.275, .48, .24, .008, .84, mat('#3a2418', .3), 0); cyl(0, -.283, .7, .065, .012, g, rot=(90, 0, 0)); box(0, -.281, .76, .012, .006, .5, g, 0)
    cyl(0, -.312, 1.65, .17, .012, mat('#fff3dc', .6), rot=(90, 0, 0)); cyl(0, -.309, 1.65, .185, .01, g, rot=(90, 0, 0))
    for a, L, t in ((2.0, .09, .014), (5.2, .13, .009)):
        o = box(0, 0, 0, t, .005, L, '#3a2418', 0); o.location = (math.sin(a) * L / 2, -.324, 1.65 + math.cos(a) * L / 2); o.rotation_euler = (0, a, 0)


BAU = {'bad': bad, 'badu': bad, 'umkleide': umkleide, 'schrank': moebelhaus, 'moebel': moebelhaus, 'dusche': dusche, 'duschezu': dusche, 'klo': klo}
K2.anmelden(globals())

for v in BAU:
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    G.clear(); LOCH.clear()
    reset(10); fein()
    bpy.context.scene.cycles.max_bounces = 6
    r_ = BAU[v](v)
    for o in gruppen(*r_.get('weg', ())):
        o.visible_camera = False
    camera(*r_['cam'])
    render('e11_klein', v, r_['ank'], exposure=r_.get('exp', 0.0))
