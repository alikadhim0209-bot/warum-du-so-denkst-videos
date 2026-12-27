"""Folge 11: Wohnung der Familie, Flur und Nils' Zimmer in EINER Welt (Baumodul, keine eigene Kulisse; Kulissen: e11_flur, e11_nils).

Nullpunkt = Mitte der Schwelle von Nils' Tuer, z 0 = Boden. Flur x 0..2.1, y -8.7..1.9, H 2.6. Nils' Zimmer x -4.9..-.1, y -1.4..3.1. Die Wand dazwischen ist 10 cm dick (x -.1..0).
Tuerloecher (1,00 x 2,07): nils (0, 0) links hinten | bad (0, -2.6) links | du (2.1, -4.8) rechts | kammer (2.1, -7.2) rechts | wohnung (1.05, -8.7) Stirnseite vorn.
Fest eingebaut: Wohnzimmer (0, -4.9) links Glastuer, Mama (2.1, -2.3) rechts, Kueche (0, -7.0) links, Blatt offen (Tag und Abend) oder zu (Nacht).
Gruppen in G (fuer ohne=): l linke Wand samt Raeumen dahinter, r rechte Wand, h Fensterwand hinten, v Stirnwand vorn, treppe Treppenhaus, kartons, haken.
Treppenhaus: becker (2.9, -9.85) Blick nach +x, opa (.62, -11.5) Blick nach -y."""
from e11_bhilfe import *

FX, FY0, FY1, FH = 2.1, -8.7, 1.9, 2.6
Y_NILS, Y_BAD, Y_WZ, Y_KU, Y_DU, Y_KA, Y_MA, X_WO = 0, -2.6, -4.9, -7.0, -4.8, -7.2, -2.3, 1.05
Y_BE, X_OP, Y_TH = -9.85, .62, -11.5                                  # Treppenhaus: Frau Beckers Tuer (x 2.9), OPAs Tuer (hintere Wand y -11.5)
TAPETE, TAP2 = '#eebd84', '#f6d3a0'
HOLZ, HOLZ2, EICHE = '#a5662f', '#8a4f26', '#c98746'
GOLD = MESSING


def an(f, seite, u, z=0, d=0):
    """Baut f (Rueckseite y 0, Schauseite -y) an eine Flurwand: l, r, h (Fenster), v (Wohnungstuer). u = Stelle laengs der Wand."""
    x, y, a = {'l': (d, u, 90), 'r': (FX - d, u, -90), 'h': (u, FY1 - d, 0), 'v': (u, FY0 + d, 180)}[seite]
    return bau(f, x, y, z, a)


# ================================================================ Raeume hinter den Loechern
def kasten(b, t, h, wandf, bodenf, decke=True, sockelf=None):
    """Kleiner Raum hinter einem Loch: x -b/2..b/2, y .1...1+t."""
    m = mat(wandf, .9, noise=.04)
    box(0, .1 + t + .03, 0, b + .1, .06, h, m, 0)
    for s in (-1, 1):
        box(s * (b / 2 + .03), .1 + t / 2, 0, .06, t, h, m, 0)
        box(s * (.5 + (b / 2 - .5) / 2), .13, 0, b / 2 - .5, .05, h, m, 0)
    box(0, .1 + t / 2, -.05, b, t + .2, .05, bodenf if not isinstance(bodenf, str) else mat(bodenf, .5, wood=True), 0)
    if sockelf:
        box(0, .1 + t - .01, 0, b, .025, .95, mat(sockelf, .7), 0); box(0, .1 + t - .02, .95, b, .05, .04, mat('#fff3dc', .6), .008)
        for s in (-1, 1):
            box(s * (b / 2 - .01), .1 + t / 2, 0, .025, t, .95, mat(sockelf, .7), 0); box(s * (b / 2 - .02), .1 + t / 2, .95, .05, t, .04, mat('#fff3dc', .6), .008)
    if decke:
        licht_durch([box(0, .1 + t / 2, h, b, t, .05, mat('#fff0d8', .9), 0)])


def nische_bad(v):
    fl = lambda: plattenboden(-.95, .95, .1, 1.7, .2, 0, '#e8efe8', '#9cc4c4')
    kasten(1.9, 1.6, 2.5, '#f3ead6', mat('#8fb4b4', .5))
    fl()
    F_ = []
    for i in range(12):
        for j in range(9):
            F_.append([(-.94 + i * .157, 1.695, .02 + j * .15), (-.94 + i * .157 + .149, 1.695, .02 + j * .15), (-.94 + i * .157 + .149, 1.695, .16 + j * .15), (-.94 + i * .157, 1.695, .16 + j * .15)])
    flaeche(F_, mat('#5fa3a8', .25, noise=.1, noise_scale=3)); box(0, 1.69, 1.37, 1.9, .03, .05, mat('#f2b63c', .4), .006)
    box(-.35, 1.5, .78, .56, .38, .14, mat('#fffaf0', .2), .05); cyl(-.35, 1.55, 0, .07, .78, mat('#fffaf0', .25), r2=.05)
    tube([(-.35, 1.64, .9), (-.35, 1.64, 1.06), (-.35, 1.53, 1.08), (-.35, 1.51, 1.03)], .013, mat('#c9d3dc', .2, .8))
    cyl(-.35, 1.68, 1.42 + .2, .24, .02, mat(GOLD, .3, .6), rot=(90, 0, 0)); cyl(-.35, 1.665, 1.42 + .2, .215, .02, mat('#cfe6ec', .1, emit=.1), rot=(90, 0, 0))
    for k, c in enumerate(('#d9624a', '#f2b63c')):
        box(.3 + k * .3, 1.63, .9, .24, .04, .55, mat(c, .95), .012)
    tube([(.12, 1.64, 1.46), (.78, 1.64, 1.46)], .012, mat(GOLD, .3, .6))


def nische_kammer(v):
    kasten(1.5, 1.2, 2.4, '#d9b98a', '#9a6a40')
    for z in (.95, 1.35, 1.75, 2.12):
        box(0, 1.1, z, 1.46, .32, .03, mat(EICHE, .6, wood=True), .006)
    r = random.Random(3)
    for z in (.98, 1.38, 1.78):
        x = -.66
        while x < .6:
            b = r.uniform(.12, .26); c = r.choice(('#d9624a', '#5f8fb0', '#f2b63c', '#7fa87a', '#f3e6cc', '#8a6f9a'))
            if r.random() < .5:
                box(x + b / 2, 1.1, z, b - .02, .2, r.uniform(.12, .26), mat(c, .8), .02)
            else:
                cyl(x + b / 2, 1.1, z, b * .38, r.uniform(.12, .24), mat(c, .4), bevel=.01)
            x += b
    bau(lambda: besen('#d9624a'), -.45, .85, 0, 10); bau(lambda: besen('#5f8fb0'), -.25, .92, 0, -8)
    cyl(.35, .85, 0, .15, .28, mat('#5f8fb0', .4), r2=.18); tube([(.18, .85, .28), (.2, .85, .5), (.5, .85, .5), (.52, .85, .28)], .006, '#c9ccd6')


def besen(c, l=1.35):
    cyl(0, 0, .16, .014, l, mat(EICHE, .6, wood=True), seg=14); box(0, 0, .12, .34, .06, .06, mat(c, .6), .015)
    for i in range(11):
        box(-.15 + i * .03, 0, .0, .024, .055, .13, mat('#e9cf8c' if i % 2 else '#d9b96a', .95), .004)
    return 1


def nische_du(v):
    kasten(2.2, 2.0, 2.5, '#7fa8cf', '#c98d50', sockelf='#3f77a8')
    r = random.Random(2)
    for i in range(16):
        ball(r.uniform(-1, 1), 2.095, r.uniform(1.15, 2.4), r.uniform(.018, .03), mat('#ffe9a8', .8), scale=(1, .1, 1), sub=1)
    w = mat('#fff3dc', .6)                                        # Bettende mit bunter Decke, Regal
    box(-.45, 1.6, 0, 1.25, .8, .3, w, .03); box(-.45, 1.6, .3, 1.22, .78, .16, mat('#e8a03c', .95), .06); box(-1.05, 1.6, 0, .05, .84, .8, w, .02)
    for i in range(4):
        box(-.8 + i * .28, 1.45 + .1 * (i % 2), .455, .13, .13, .01, mat('#3f77a8', .95), .003)
    box(.75, 1.92, 0, .6, .3, 1.15, w, .015); buecher(.5, 1.0, 1.78, .72, 4); box(.75, 1.76, .1, .5, .02, .24, mat('#d9624a', .7), .01); box(.75, 1.76, .4, .5, .02, .24, mat('#5f9f7a', .7), .01)
    ball(.62, 1.9, 1.27, .11, mat('#5fb0d8', .4), sub=3)
    bau(lambda: fensterblick(.8, .8, v == 'n'), 0, 2.1, 1.3)


def nische_kueche(v):
    """Kueche, wie man sie durch die offene Tuer sieht: gruene Schraenke, rote Lampe, Tisch, Kachelboden."""
    kasten(3.2, 2.6, 2.6, '#f4cd84', mat('#e8c89a', .5))
    plattenboden(-1.6, 1.6, .1, 2.7, .3, 0, '#f6dcae', '#dd8a5c')
    g, g2 = mat('#4c9a78', .55), mat('#5fae8a', .5)
    box(.1, 2.42, .08, 2.4, .52, .8, g, .01); box(.1, 2.4, .88, 2.46, .6, .05, mat(EICHE, .5, wood=True), .012)
    for i in range(5):
        box(-.86 + i * .48, 2.15, .14, .45, .03, .68, g2, .012); ball(-.86 + i * .48 + .16, 2.12, .72, .018, mat(GOLD, .3, .7), sub=2)
    for i, c in enumerate(('#f7efdc', '#ffe3a0', '#f7efdc', '#bfe0c8', '#f7efdc', '#f6c86a', '#f7efdc', '#f7efdc', '#ffe3a0', '#f7efdc', '#f7efdc', '#bfe0c8')):
        for j in range(3):
            box(-1.05 + i * .2, 2.69, .95 + j * .13, .19, .02, .12, mat(c if (i + j) % 3 else '#f7efdc', .3), .004)
    box(.3, 2.52, 1.75, 1.6, .28, .6, g, .01)
    for i in range(3):
        box(-.23 + i * .53, 2.37, 1.78, .5, .03, .54, g2, .012)
    cyl(-.7, 2.4, .93, .1, .17, mat('#d9624a', .3), bevel=.01); cyl(-.7, 2.4, 1.1, .105, .02, mat('#d9624a', .3), bevel=.006); ball(-.7, 2.4, 1.135, .02, '#2f3550', sub=2)
    for i, c in enumerate(('#ffb03a', '#e8d2a4', '#d8432f')):
        cyl(.1 + i * .14, 2.45, .93, .05, .16, mat(c, .4), bevel=.008)
    cyl(-.1, 1.15, .7, .5, .04, mat('#d9a060', .5, wood=True), bevel=.012); cyl(-.1, 1.15, 0, .05, .7, mat(HOLZ, .5)); cyl(-.1, 1.15, 0, .25, .04, mat(HOLZ, .5), bevel=.01)
    cyl(-.1, 1.15, .74, .3, .012, mat('#fff3dc', .9)); ball(-.05, 1.15, .82, .06, mat('#d9624a', .4), sub=3); ball(-.17, 1.18, .82, .055, mat('#8ccb3e', .4), sub=3)
    haengelampe(-.1, 1.15, 1.75, 2.6, '#d9624a', .22, 0 if v == 'n' else 3.0, 0)


def nische_wz(v):
    kasten(2.4, 1.6, 2.5, '#d9c08a', '#b5793f')
    an_ = v != 'n'
    box(0, 1.3, 0, 1.6, .6, .4, mat('#7a5f9f', .9), .08); box(0, 1.55, .3, 1.7, .22, .55, mat('#7a5f9f', .9), .08); box(-.4, 1.35, .42, .34, .12, .32, mat('#f2b63c', .95), .05)
    bild(.3, 1.7, 1.3, .7, .5, 1)
    if an_:
        point(0, .8, 2.0, 10, '#ffcf8a', .2)


def nische_becker(v):
    kasten(1.7, 1.3, 2.5, '#f0c4b0', '#b97a48', sockelf='#b86a78')
    box(-.42, 1.22, 0, .62, .28, .78, mat('#fff3dc', .55), .012); box(-.42, 1.21, .78, .68, .32, .03, mat(HOLZ, .5, wood=True), .01)
    for z in (.12, .45):
        box(-.42, 1.07, z, .54, .016, .28, mat('#f3e0ba', .55), .006); ball(-.42, 1.055, z + .15, .016, mat(GOLD, .4, .7), sub=2)
    lampenschirm(-.6, 1.21, .81, .1, .13, 2.0 if v != 'n' else .05, fuss=.16)
    cyl(-.25, 1.21, .81, .045, .14, mat('#5f8fb0', .4), r2=.055, bevel=.008)
    for i in range(6):
        a = i * 1.05; tube([(-.25, 1.21, .93), (-.25 + math.cos(a) * .07, 1.21 + math.sin(a) * .05, 1.07 + .03 * (i % 2))], .004, '#5f8f6a'); ball(-.25 + math.cos(a) * .07, 1.21 + math.sin(a) * .05, 1.09 + .03 * (i % 2), .036, mat(('#e2557a', '#fff6e6', '#f2b63c')[i % 3], .85), scale=(1, 1, .75), sub=2)
    bau(lambda: bild(0, 0, 0, .5, .38, 2), -.42, 1.4, 1.35); bau(lambda: hakenleiste(.5, (-.14, .14), False), .45, 1.4); bau(lambda: mantel('#c2567a', None, .95, .2, 0, '#fff3dc', seed=6), .31, 1.28, 1.69)
    point(0, .8, 2.2, 9 if v != 'n' else 1, '#ffd9a6', .2)


def nische_opa(v):
    kasten(1.5, 1.1, 2.5, '#cbbd8a', '#8a6040', sockelf='#5f7a5a')
    bau(lambda: hakenleiste(.8, (-.28, 0, .28)), 0, 1.2); bau(lambda: mantel('#7a6a4a', None, 1.0, .2, 0, '#e8d6b0', seed=8), -.28, 1.08, 1.69); cyl(.12, 1.08, 1.95, .13, .014, mat('#6a5a40', .95)); cyl(.12, 1.08, 1.96, .085, .08, mat('#6a5a40', .95), r2=.075, bevel=.02)
    tube([(.3, 1.1, .02), (.33, 1.12, .86), (.36, 1.1, .92), (.42, 1.08, .92), (.44, 1.07, .87)], .012, mat(HOLZ, .5, wood=True)); schuhpaar('#6a4a34', .1, 1.0, .0, 4)
    point(0, .7, 2.2, 5 if v != 'n' else .6, '#ffd9a6', .2)


def treppenhaus(v):
    """Podest vor der Wohnungstuer: y < -8.8. Frau Beckers Tuer (Loch becker) rechts, OPAs Tuer (Loch opa) gegenueber, Treppe nach unten, Fenster, Fliesensockel."""
    y0 = FY0 - .1
    cr = mat(CREME, .9, noise=.04, noise_scale=1.3)
    X0, X1, Y1 = -2.2, 2.9, y0 - 2.7
    # Wohnungswand von aussen (Dicke 10 cm steckt in der Stirnwand)
    for a, b in ((X0, X_WO - .5), (X_WO + .5, X1)):
        kiste((a + b) / 2, y0 + .004, 0, b - a, .01, 2.9, cr, 0)
    kiste(X_WO, y0 + .004, LH_, 1.0, .01, 2.9 - LH_, cr, 0)
    lochwand('y', Y1 - .1, y0, X1, -1, 2.9, cr, [(Y_BE, 1.0)]); lochwand('x', X0 - .1, X1 + .1, Y1, 1, 2.9, cr, [(X_OP, 1.0)])
    kiste((X0 + X1) / 2, Y1 - .05, -1.6, X1 - X0 + .4, .1, 1.58, cr, 0)
    loch('becker', X1 + .05, Y_BE, -90, '#a85a4a', '#bb7060'); loch('opa', X_OP, Y1 - .05, 180, '#4f6f5a', '#5f8068', 'vier')
    bau(lambda: nische_becker(v), X1, Y_BE, 0, -90); bau(lambda: nische_opa(v), X_OP, Y1, 0, 180)
    box(X0 - .1, (y0 + Y1) / 2, -1.6, .2, y0 - Y1, 4.5, cr, 0)
    licht_egal([box((X0 + X1) / 2, (y0 + Y1) / 2, 2.9, X1 - X0 + .4, y0 - Y1, .08, mat('#fbeed3', .9), 0)])
    plattenboden(-.1, X1, Y1, y0, .3)
    st, st2 = mat('#c98746', .45, wood=True), mat('#fff0d2', .6)
    for i in range(1, 8):                                            # Treppe nach unten (links im Rueckblick), entlang -x
        x = -.1 - (i - .5) * .29
        box(x + .02, (Y1 + y0 - 1.2) / 2, -.18 * i - .045, .33, y0 - 1.2 - Y1, .045, st, .014); box(-.1 - (i - 1) * .29 - .02, (Y1 + y0 - 1.2) / 2, -.18 * i - .02, .03, y0 - 1.2 - Y1, .17, st2, 0)
    plattenboden(X0, -.1, y0 - 1.2, y0, .3)
    sockel([(X0, 0, X_WO - .5, 0), (X_WO + .5, 0, X1, 0)], y0, -1)
    sockel([(-.1, 0, X_OP - .5, 0), (X_OP + .5, 0, X1, 0)], Y1, 1)
    sockel([(Y1, 0, Y_BE - .5, 0), (Y_BE + .5, 0, y0, 0)], X1, -1, 'y')
    box(X1 - .01, -9.18, 1.17, .02, .07, .1, mat('#f7e8cb', .5), .008); ball(X1 - .022, -9.18, 1.22, .013, mat('#d9604a', .4), sub=2)
    # Gelaender
    rw, bl_ = mat('#a5602c', .4, wood=True), mat('#fff3dc', .5)
    yg = y0 - 1.2
    for x, y in ((-.06, yg), (-.06, Y1 + .08)):
        box(x, y, 0, .09, .09, .98, rw, .02); ball(x, y, 1.02, .06, rw, sub=3)
    tube([(-.06, yg, .92), (X0, yg, .92)], .03, rw)
    for i in range(14):
        cyl(-.2 - i * .145, yg, 0, .014, .92, bl_, seg=12)
    tube([(-.06, yg, .92), (X0, yg - .0, .92 - 1.33)], .03, rw)
    # Fenster, Wandlampe, Pflanze, Matten, Schirmstaender
    bau(lambda: fensterblick(.9, 1.15, v == 'n'), 2.2, Y1, 1.2, 180)
    bau(lambda: zimmerpflanze(.75, '#5f8fb0', '#5a9a70', 4), 1.42, Y1 + .28)
    for x, y, a, c in ((X_WO, y0 - .42, 0, '#a9713c'), (X1 - .45, Y_BE, 90, '#7f5a6a'), (X_OP, Y1 + .42, 0, '#5a6a7f')):
        bau(lambda: (box(0, 0, 0, .78, .46, .022, mat(c, 1, noise=.35, noise_scale=60), .008), box(0, 0, .004, .68, .36, .022, mat(dunkler(c, 1.2), 1, noise=.3, noise_scale=60), .004), [box(0, q * .09, .008, .6, .028, .022, mat(dunkler(c, .7), 1), .003) for q in (-1, 0, 1)]), x, y, 0, a)
    box(X_WO + .68, y0 - .012, 1.3, .16, .024, .12, mat(GOLD, .3, .6), .01); cyl(X_WO + .72, y0 - .03, 1.345, .015, .014, mat('#d9604a', .4), rot=(90, 0, 0), seg=18); box(X_WO + .655, y0 - .026, 1.33, .07, .006, .06, '#fffaf0', .003)
    cyl(-.55, y0 - .1, 1.95, .09, .02, mat(GOLD, .3, .6)); s = ball(-.55, y0 - .1, 1.86, .1, mat('#fff1cc', .5, emit=1.2 if v != 'n' else .1), sub=3); s.visible_shadow = False
    bau(lambda: bild(0, 0, 0, .5, .4, 2), 2.05, y0, 1.35); bau(lambda: bild(0, 0, 0, .62, .46, 1), -.62, Y1, 1.3, 180); bau(lambda: bild(0, 0, 0, .3, .36, 3), -1.2, Y1, 1.05, 180)
    if v == 't':
        point(1.2, -10.2, 2.4, 24, '#fff2dc', .3); flaechenlicht(2.2, Y1 + .3, 1.8, .9, 1.1, 16, '#fff4de', (1.2, y0, .6))
    else:
        point(1.2, -10.2, 2.4, 26 if v == 'a' else 5, '#ffd9a0' if v == 'a' else '#8fa2ff', .3)


# ================================================================ Flur

def flur(v, kartons=False, nischen=True, treppe=True):
    """v: t Tag, a Abend, n Nacht."""
    tp = mat(TAPETE, .9, noise=.04, noise_scale=1.3)
    LL = [(Y_NILS, 1.0), (Y_BAD, 1.0), (Y_WZ, 1.0), (Y_KU, 1.0)]
    RL = [(Y_DU, 1.0), (Y_KA, 1.0), (Y_MA, 1.0)]
    # Boden, Decke
    with grp('boden'):
        b_ = neu(lambda: dielen(FY0 - .1, FY1, 0, FX, '#c78a50', .15, 0, 5))
        T = Matrix.Rotation(math.radians(90), 4, 'Z')                 # Dielen laufen den Flur entlang: x -> y
        for o in b_:
            o.matrix_basis = Matrix.Translation((FX, 0, 0)) @ T @ o.matrix_basis
        for q in (Y_NILS, Y_BAD, Y_WZ, Y_KU):
            box(-.05, q, -.03, .11, 1.0, .034, mat(HOLZ2, .5, wood=True), .004)
        for q in (Y_DU, Y_KA, Y_MA):
            box(FX + .05, q, -.03, .11, 1.0, .034, mat(HOLZ2, .5, wood=True), .004)
        L = neu(lambda: laeufer(-8.0, .9, -.42, .42, '#2f6f86', '#f3d9a4', '#d9795c'))
        for o in L:
            o.matrix_basis = Matrix.Translation((1.05, 0, 0)) @ T @ o.matrix_basis
    with grp('decke'):
        licht_egal([box(FX / 2, (FY0 + FY1) / 2, FH, FX + .4, FY1 - FY0 + .4, .08, mat('#fbeed3', .9), 0)])
    dach(-5.2, FX + 2.4, FY0 - 3, FY1 + .3, FH + .12)
    # ---------- linke Wand ----------
    with grp('l'):
        lochwand('y', FY0, FY1 + .1, 0, 1, FH, tp, LL)
        streifen('y', FY0, FY1, 0, 1, FH, TAP2, loecher=LL); vertaefelung('y', FY0, FY1, 0, 1, LL); stuck('y', FY0, FY1, 0, 1, FH)
        an(lambda: tuer('glas', '#e9d6ae', '#dcc28f', leucht=.8 if v != 'n' else .0), 'l', Y_WZ)
        # Kueche: Rahmen, Blatt offen in die Kueche hinein (nachts zu)
        an(lambda: tuer('fenster', '#5fae8a', '#7cc0a0', offen=0 if v == 'n' else 78), 'l', Y_KU)
        loch('nils', -.05, Y_NILS, 90, '#7a8f5f', '#8fa574'); loch('bad', -.05, Y_BAD, 90, '#8fbfd2', '#a8d0df')
        if nischen:
            bau(lambda: nische_bad(v), 0, Y_BAD, 0, 90); bau(lambda: nische_kueche(v), 0, Y_KU, 0, 90); bau(lambda: nische_wz(v), 0, Y_WZ, 0, 90)
        ausstattung_l(v)
    # ---------- rechte Wand ----------
    with grp('r'):
        lochwand('y', FY0, FY1 + .1, FX, -1, FH, tp, RL)
        streifen('y', FY0, FY1, FX, -1, FH, TAP2, loecher=RL); vertaefelung('y', FY0, FY1, FX, -1, RL); stuck('y', FY0, FY1, FX, -1, FH)
        an(lambda: tuer('kassette', '#d98f86', '#e6a89f'), 'r', Y_MA)
        an(lambda: (cyl(0, -.045, 1.5 - .006, .1, .012, mat('#fff6e2', .9), rot=(90, 0, 0)), tube([(math.sin(t) * .1, -.05, 1.5 + math.cos(t) * .1) for t in [k / 28 * 6.283 for k in range(28)]], .008, mat(EICHE, .5), True),
                    [ball(math.sin(k * 1.047) * .036, -.055, 1.5 + math.cos(k * 1.047) * .036, .022, mat('#d8566e', .9), scale=(1, .25, 1), sub=2) for k in range(6)], ball(0, -.06, 1.5, .018, mat('#f2b63c', .9), scale=(1, .3, 1), sub=2)), 'r', Y_MA, 0, -.03)
        loch('du', FX + .05, Y_DU, -90, '#4f7fb0', '#6a98c6'); loch('kammer', FX + .05, Y_KA, -90, '#c9a86a', '#d9bc84', 'latten')
        if nischen:
            bau(lambda: nische_du(v), FX, Y_DU, 0, -90); bau(lambda: nische_kammer(v), FX, Y_KA, 0, -90)
        ausstattung_r(v, kartons)
    # ---------- Fensterwand hinten ----------
    with grp('h'):
        x0, x1, z0, z1 = .4, 1.7, 1.0, 2.15
        wand(-.03, FX + .1, FY1, FH, tp, [(x0, x1, z0, z1)], t=.2)
        bau(lambda: aussicht(-3.5, 5.6, FY1 + 1.4, -.15, 5.2, {'t': 't', 'a': 'a', 'n': 'n'}[v]))
        streifen('x', 0, x0 - .05, FY1, -1, FH, TAP2); streifen('x', x1 + .05, FX, FY1, -1, FH, TAP2); vertaefelung('x', 0, FX, FY1, -1, h=.88); stuck('x', 0, FX, FY1, -1, FH)
        fenster(x0, x1, z0, z1, FY1)
        an(lambda: fensterbank(v), 'h', 1.05)
    # ---------- Stirnwand vorn ----------
    with grp('v'):
        lochwand('x', -.1, FX + .1, FY0, 1, FH, tp, [(X_WO, 1.0)])
        streifen('x', 0, FX, FY0, 1, FH, TAP2, loecher=[(X_WO, 1.0)]); vertaefelung('x', 0, FX, FY0, 1, [(X_WO, 1.0)]); stuck('x', 0, FX, FY0, 1, FH)
        loch('wohnung', X_WO, FY0 - .05, 180, '#3f6f8f', '#5a89a8')
        ausstattung_v(v)
    if treppe:
        with grp('treppe'):
            treppenhaus(v)
    # Deckenlampen
    with grp('lampen'):
        for y in (-7.0, -3.7, -.2):
            pendel(1.05, y, v)
    with grp('haken'):
        haken_kluft()
    if kartons:
        with grp('kartons'):
            umzug()


def pendel(x, y, v):
    """Deckenlampe: Glaskugel an kurzer Stange in Messing."""
    br = mat(GOLD, .3, .65)
    cyl(x, y, FH - .035, .075, .035, br, bevel=.01); cyl(x, y, FH - .2, .009, .18, br)
    cyl(x, y, FH - .235, .05, .04, br, r2=.03)
    k = {'t': .25, 'a': 3.2, 'n': .0}[v]
    s = ball(x, y, FH - .33, .125, mat('#fff0cc' if v != 'n' else '#8f98c8', .4, emit=k or .05), sub=4); s.visible_shadow = False


def fenster(x0, x1, z0, z1, y, w='#fff8ea', tief=.2):
    """Rahmen und Sprossen in einem echten Fensterloch, Raumseite bei y (Blick +y)."""
    f = mat(w, .55)
    for x in (x0, x1):
        box(x + (.02 if x == x0 else -.02), y + tief / 2, z0, .05, tief - .01, z1 - z0, f, .006); box(x + (-.045 if x == x0 else .045), y - .012, z0 - .05, .1, .035, z1 - z0 + .1, f, .01)
    for z in (z0, z1 - .05):
        box((x0 + x1) / 2, y + tief / 2, z, x1 - x0, tief - .01, .05, f, .006)
    box((x0 + x1) / 2, y - .012, z1 + .0, x1 - x0 + .19, .04, .1, f, .01)
    c, q = (x0 + x1) / 2, y + tief * .55
    box(c, q, z0, .05, .05, z1 - z0, f, .008); zz = z0 + (z1 - z0) * .64
    box(c, q, zz, x1 - x0, .05, .04, f, .008)
    for s in (-1, 1):
        box(c + s * (x1 - x0) / 4, q, zz, .025, .04, z1 - zz, f, .005)
    ball(c + .04, q - .035, z0 + .45, .016, mat(GOLD, .3, .6), scale=(1, 1, 2), sub=2)
    box(c, y - .1, z0 - .05, x1 - x0 + .3, .26, .05, f, .014)


def fensterbank(v):
    """Unter dem Flurfenster: Truhenbank mit Kissen, auf dem Brett Pflanzen, Vorhaenge."""
    m, h = mat('#fbeed3', .6), mat(HOLZ, .5, wood=True)
    box(0, -.19, .06, 1.24, .36, .36, m, .012); box(0, -.19, 0, 1.2, .32, .07, h, .006); box(0, -.195, .42, 1.3, .39, .035, h, .012)
    for s in (-1, 1):
        box(s * .31, -.375, .11, .54, .016, .26, mat('#f3e0ba', .6), .006); ball(s * .31, -.39, .33, .014, mat(GOLD, .3, .6), sub=2)
    box(0, -.195, .455, 1.2, .34, .07, mat('#d9795c', .95, noise=.08, noise_scale=20), .03)
    for x, c, a in ((-.42, '#f2c46a', 9), (.4, '#5f8fb0', -12)):
        o = box(x, -.11, .52, .34, .11, .32, mat(c, .95, noise=.08, noise_scale=20), .05, a); o.rotation_euler.x = -.28
    # Brett: Kaktus, Blume, Holzschiffchen
    z = 1.0
    cyl(-.42, -.1, z, .05, .09, mat('#d9795c', .7), r2=.065, bevel=.006); ball(-.42, -.1, z + .15, .055, mat('#5a9a62', .8), scale=(.8, .8, 1.5), sub=3); ball(-.42, -.1, z + .235, .02, mat('#e2557a', .8), sub=2)
    cyl(-.22, -.1, z, .045, .08, mat('#5f8fb0', .5), r2=.06, bevel=.006)
    for i in range(6):
        a = i * 1.05; tube([(-.22, -.1, z + .08), (-.22 + math.cos(a) * .05, -.1 + math.sin(a) * .04, z + .17 + .02 * (i % 3))], .004, '#4f8a5a'); ball(-.22 + math.cos(a) * .05, -.1 + math.sin(a) * .04, z + .19 + .02 * (i % 3), .026, mat(('#ffffff', '#f2b63c')[i % 2], .8), scale=(1, 1, .7), sub=2)
    prism([(-.1, 0), (.1, 0), (.15, .06), (-.15, .06)], .07, mat(EICHE, .6, wood=True), (.38, -.1, z), bevel=.008); cyl(.38, -.1, z + .06, .006, .24, mat(HOLZ, .6)); prism([(.0, 0), (.1, .02), (0, .17)], .006, '#fffaf0', (.39, -.1, z + .1)); prism([(-.01, 0), (-.08, .02), (-.01, .13)], .006, '#d9624a', (.38, -.1, z + .1))
    vm = mat('#e6b04c' if v != 'n' else '#c99a52', .95, noise=.05)
    for s in (-1, 1):
        vorhang(s * .92 - .1, s * .92 + .1, .5, 2.33, vm, 3, .03, -.09)
        box(s * .92, -.09, 1.35, .22, .09, .05, mat('#d9795c', .9), .015)
    tube([(-1.04, -.09, 2.35), (1.04, -.09, 2.35)], .014, mat(GOLD, .3, .6))
    for s in (-1, 1):
        ball(s * 1.03, -.09, 2.35, .025, mat(GOLD, .3, .6), sub=3)


def hakenleiste(b, xs, ablage=True):
    ho = mat(HOLZ, .5, wood=True)
    box(0, -.018, 1.66, b, .036, .12, ho, .012)
    if ablage:
        box(0, -.12, 1.92, b + .04, .24, .03, ho, .01)
        for s in (-1, 1):
            prism([(0, 0), (.2, 0), (0, -.13)], .025, ho, (s * (b / 2 - .06), -.02, 1.92), (0, 0, -90), .004)
    br = mat(GOLD, .28, .7)
    for x in xs:
        cyl(x, -.04, 1.7, .022, .008, br, rot=(90, 0, 0), seg=18); tube([(x, -.036, 1.72), (x, -.1, 1.7), (x, -.12, 1.73)], .009, br); ball(x, -.12, 1.738, .014, br, sub=2)


def ausstattung_l(v):
    # Garderobe zwischen Stirnwand und Kueche (y -8.65..-7.55)
    def gard():
        hakenleiste(1.05, (-.42, -.14, .14, .42))
        bau(lambda: mantel('#d9a03c', '#4a6fa5', .82, .19, 1, '#fff3dc', seed=2), -.36, -.12, 1.69)
        bau(lambda: mantel('#7a94c0', None, .98, .2, 0, '#fff3dc', guertel='#4a5f8a', seed=1), -.12, -.13, 1.69)
        bau(lambda: mantel('#a85a66', '#8a4452', .95, .2, 0, '#f0c24a', seed=4), .16, -.12, 1.69)
        tube([(.42 + math.sin(t) * .05, -.12, 1.6 + math.cos(t) * .12) for t in [k / 14 * 6.283 for k in range(14)]], .028, mat('#5f9f7a', .95), True)
        for s in (-1, 1):
            box(.42 + s * .04, -.12, 1.08, .07, .03, .43, mat('#5f9f7a', .95), .012)
            for q in range(3):
                box(.42 + s * .04, -.122, 1.13 + q * .12, .073, .031, .04, '#fff3dc', .008)
        cyl(-.36, -.12, 1.95, .12, .12, mat('#c99a5c', .9, noise=.3, noise_scale=30), r2=.14); ball(-.4, -.14, 2.08, .055, mat('#8fbfd2', .9), sub=3); ball(-.31, -.1, 2.08, .055, mat('#d8566e', .9), sub=3)
        cyl(.02, -.12, 1.95, .14, .014, mat('#efe0c0', .9)); cyl(.02, -.12, 1.96, .085, .09, mat('#efe0c0', .9), r2=.07, bevel=.02); cyl(.02, -.12, 1.965, .087, .024, '#d8432f')
        box(.36, -.12, 1.95, .26, .19, .14, mat('#7a94c0', .8), .015); box(.36, -.12, 2.06, .28, .21, .04, mat('#f2dcae', .8), .012)
        # Schuhregal darunter
        ho = mat(EICHE, .5, wood=True)
        for z in (.12, .36):
            for q in range(3):
                box(0, -.07 - q * .1, z, 1.02, .075, .022, ho, .006)
        for s in (-1, 1):
            for q in (-.04, -.3):
                box(s * .52, q, 0, .035, .035, .56, ho, .008)
            box(s * .52, -.17, .53, .035, .3, .03, ho, .008)
        box(0, -.17, .555, 1.12, .34, .03, ho, .01)
        for z, L_ in ((.142, ('#3f7fb8', '#5a3a2a', '#d8432f', '#8a9a5f')), (.382, ('#f2b63c', '#2f3550', '#c2567a', '#7a5f4a'))):
            for i, c in enumerate(L_):
                schuhpaar(c, -.37 + i * .245, -.17, z, 2)
        box(-.3, -.16, .585, .34, .22, .05, mat('#8a5f3a', .9, noise=.3, noise_scale=30), .015)            # Korb mit Handschuhen
        for i, c in enumerate(('#d8566e', '#f2b63c', '#5f8fb0', '#5f9f7a')):
            ball(-.4 + i * .07, -.16 + .03 * (i % 2), .65, .045, mat(c, .95), scale=(1, 1.2, .7), sub=2)
        schuhpaar('#4f8f6a', .36, -.14, .585, 5, stiefel=True, sohle='#f2b63c')
    an(gard, 'l', -8.06)
    # zwischen Kueche und Wohnzimmer (-6.5..-5.4): Bilder, Barometer
    an(lambda: (bild(-.2, 0, 1.32, .46, .6, 1), bild(.27, 0, 1.58, .3, .34, 3, EICHE), fotokinder(.3, .24, 1)), 'l', -5.95, 0)
    for o in G.get('_', []):
        pass
    # zwischen Wohnzimmer und Bad (-4.4..-3.1): schmales Buecherregal bis auf Hueftoehe, Fotos darueber
    def regal():
        w = mat('#e9d6ae', .6)
        for z in (.05, .4, .75, 1.08):
            box(0, -.1, z, 1.06, .2, .028, w, .006)
        for s in (-1, 1):
            box(s * .53, -.1, 0, .03, .2, 1.1, w, .006)
        box(0, -.006, .03, 1.06, .012, 1.05, mat('#c9a86a', .8), 0)
        buecher(-.5, .1, -.1, .078, 1, h=.26); buecher(.2, .5, -.1, .078, 2, h=.22)
        buecher(-.5, -.12, -.1, .428, 3, h=.27); buecher(.12, .5, -.1, .428, 5, h=.25)
        buecher(-.28, .5, -.1, .778, 6, h=.24)
        ball(0, -.1, .515, .075, mat('#d9795c', .5), sub=3); cyl(-.42, -.1, .778, .05, .15, mat('#5f8fb0', .4), r2=.06, bevel=.01)
        bau(lambda: zimmerpflanze(.38, '#f2c46a', '#5a9a70', 7), -.33, -.1, 1.108, 0, .75)
        cyl(.0, -.1, 1.108, .045, .1, mat('#5fb0d8', .3), r2=.035, bevel=.008)
        lampenschirm(.33, -.1, 1.108, .11, .14, {'t': .3, 'a': 2.2, 'n': .05}[v], fuss=.2)
    an(regal, 'l', -3.75)
    if v == 'a':
        point(.12, -3.42, 1.42, 5, '#ffc070', .08)
    an(lambda: (bau(lambda: fotokinder(.44, .34, 0), -.2, 0, 1.72), bau(lambda: fotokinder(.28, .36, 3, EICHE), .24, 0, 1.7)), 'l', -3.75)
    # zwischen Bad und Nils (-2.1..-.5): Fotowand der Brueder
    an(lambda: (bau(lambda: fotokinder(.46, .36, 4, EICHE), -.42, 0, 1.3), bau(lambda: fotokinder(.34, .27, 2), .08, 0, 1.52), bau(lambda: fotokinder(.3, .38, 1, HOLZ2), .5, 0, 1.28), bau(lambda: bild(0, 0, 0, .3, .24, 2), .08, 0, 1.18), bau(lambda: bild(0, 0, 0, .34, .26, 0, EICHE), -.42, 0, 1.76)), 'l', -1.3)
    # Heizkoerper unter der Fotowand
    def heizung():
        m = mat('#fff6e6', .4)
        for i in range(11):
            box(-.45 + i * .09, -.075, .16, .07, .075, .52, m, .022)
        tube([(-.52, -.075, .22), (.52, -.075, .22)], .014, m); tube([(-.52, -.075, .62), (.52, -.075, .62)], .014, m); cyl(.55, -.075, .58, .025, .08, mat('#fffaf0', .5), rot=(0, 90, 0))
    an(heizung, 'l', -1.3)


def haken_kluft():
    """Zwei kraeftige Haken neben Nils' Tuer (y .82 und 1.14, z 1.86) auf einem Brett: frei fuer die schwarze Kluft (Requisite)."""
    def f():
        ho, br = mat(HOLZ, .5, wood=True), mat(GOLD, .28, .7)
        box(0, -.018, 1.78, .62, .036, .14, ho, .014)
        for x in (-.16, .16):
            cyl(x, -.042, 1.846, .028, .012, br, rot=(90, 0, 0), seg=20).location.z = 1.86
            tube([(x, -.045, 1.87), (x, -.11, 1.835), (x, -.145, 1.84), (x, -.155, 1.875)], .012, br); ball(x, -.155, 1.885, .018, br, sub=2)
            tube([(x, -.045, 1.89), (x, -.09, 1.9), (x, -.105, 1.93)], .009, br); ball(x, -.105, 1.937, .014, br, sub=2)
    an(f, 'l', .98)


def ausstattung_r(v, kartons):
    # zwischen Kammer und DU (-6.7..-5.3): Pinnwand mit Kalender, Sitzhocker, Schultasche
    def pinn():
        box(0, -.012, 1.2, .82, .024, .62, mat(HOLZ, .5, wood=True), .012); box(0, -.024, 1.24, .74, .012, .54, mat('#d8b07a', .95, noise=.2, noise_scale=40), 0)
        for x, z, w_, h_, c in ((-.22, 1.3, .22, .34, '#fffaf0'), (.06, 1.45, .18, .22, '#cfe0ec'), (.24, 1.32, .15, .2, '#ffe3a8'), (.05, 1.28, .14, .12, '#f6c9bd'), (.25, 1.58, .14, .14, '#dcecc8')):
            box(x, -.034, z, w_, .004, h_, mat(c, .9), .001, 0); ball(x, -.04, z + h_ - .02, .01, mat('#d9604a', .4), sub=2)
        box(-.22, -.037, 1.55, .22, .003, .09, '#d9624a', 0)
        for i in range(5):
            for j in range(4):
                box(-.3 + i * .04, -.037, 1.33 + j * .045, .026, .002, .026, '#f2b63c' if (i, j) == (4, 1) else '#b8c4d4', 0)
        for k in range(3):
            box(.06, -.037, 1.49 + k * .04, .13, .002, .008, '#7a8aa8', 0)
    an(pinn, 'r', -6.0)

    def hocker():
        m = mat(EICHE, .5, wood=True)
        cyl(0, -.24, .4, .17, .04, m, bevel=.012); cyl(0, -.24, .44, .15, .03, mat('#d9795c', .95), bevel=.012)
        for a in range(4):
            x, y = math.cos(a * 1.571 + .785), math.sin(a * 1.571 + .785)
            tube([(x * .1, -.24 + y * .1, .41), (x * .15, -.24 + y * .15, .012)], .016, m)
    an(hocker, 'r', -5.6)

    def ranzen():
        box(0, -.14, .02, .36, .2, .38, mat('#3f7fb8', .8), .05); box(0, -.245, .06, .28, .05, .17, mat('#f2b63c', .8), .02); box(0, -.248, .22, .37, .02, .17, mat('#2f5f8f', .8), .03)
        for s in (-1, 1):
            box(s * .1, -.264, .2, .04, .012, .07, mat(GOLD, .3, .6), .004)
        tube([(-.05, -.14, .4), (-.05, -.14, .45), (.05, -.14, .45), (.05, -.14, .4)], .01, '#2f3550')
    an(ranzen, 'r', -6.1)
    # zwischen DU und Mama (-4.3..-2.8): Kommode mit Telefon, Schale, Lampe; darueber grosses Foto
    def kommode():
        w, ho = mat('#5a9a94', .55, noise=.04), mat(HOLZ, .5, wood=True)
        box(0, -.14, .1, 1.1, .27, .68, w, .012); box(0, -.145, .78, 1.16, .31, .035, ho, .012)
        for s in (-1, 1):
            for z in (.13, .35, .57):
                box(s * .27, -.28, z, .5, .016, .19, mat('#6fb0a8', .55), .008); ball(s * .27, -.296, z + .095, .016, mat(GOLD, .3, .6), sub=2)
            for q in (-.03, -.25):
                box(s * .5, q, 0, .045, .045, .11, ho, .008)
        z = .815
        lampenschirm(-.38, -.15, z, .13, .17, {'t': .3, 'a': 2.4, 'n': .05}[v])
        box(.02, -.15, z, .2, .15, .055, mat('#d9624a', .4), .02); tube([(-.08, -.15, z + .085), (-.07, -.15, z + .1), (.11, -.15, z + .1), (.12, -.15, z + .085)], .02, mat('#d9624a', .4)); cyl(.02, -.19, z + .055, .04, .008, mat('#fffaf0', .5))
        cyl(.27, -.15, z, .06, .035, mat('#f2c46a', .4), r2=.09, bevel=.006)
        for i in range(3):
            tube([(.25 + i * .025 + math.sin(t) * .013, -.16 + math.cos(t) * .013, z + .045) for t in [k / 10 * 6.283 for k in range(10)]], .003, mat('#c9ccd6', .3, .7), True)
        cyl(.45, -.14, z, .04, .15, mat('#fff3dc', .4), r2=.055, bevel=.01)
        for i, c in enumerate(('#ffffff', '#d8566e', '#f2b63c', '#ffffff', '#d9795c', '#f2b63c')):
            a = i * 1.05
            tube([(.45, -.14, z + .13), (.45 + math.cos(a) * .07, -.14 + math.sin(a) * .06, z + .28 + .03 * (i % 2))], .004, '#5f8f7a'); ball(.45 + math.cos(a) * .07, -.14 + math.sin(a) * .06, z + .3 + .03 * (i % 2), .036, mat(c, .8), scale=(1, 1, .7), sub=2)
    an(kommode, 'r', -3.55)
    if v == 'a':
        point(FX - .16, -3.17, 1.2, 9, '#ffc070', .08)
    an(lambda: (bau(lambda: fotokinder(.62, .46, 0, HOLZ2), .05, 0, 1.42), bau(lambda: fotokinder(.26, .32, 2, EICHE), .52, 0, 1.45)), 'r', -3.55)
    # gegenueber von Nils: Fotowand (-1.7..1.8), flache Konsole
    an(lambda: (bau(lambda: bild(0, 0, 0, .56, .42, 1), -.55, 0, 1.4), bau(lambda: fotokinder(.36, .46, 3, HOLZ2), -.02, 0, 1.36), bau(lambda: fotokinder(.42, .33, 1), .46, 0, 1.46), bau(lambda: bild(0, 0, 0, .3, .38, 3, EICHE), .92, 0, 1.4)), 'r', -.35)
    if not kartons:
        def konsole():
            ho = mat(EICHE, .5, wood=True)
            box(0, -.13, .74, .9, .25, .03, ho, .01)
            for s in (-1, 1):
                for q in (-.03, -.22):
                    box(s * .41, q, 0, .035, .035, .74, ho, .006)
            box(0, -.13, .2, .86, .22, .022, ho, .006); box(-.18, -.13, .222, .38, .2, .2, mat('#c99a5c', .95, noise=.3, noise_scale=30), .03); box(.24, -.13, .222, .3, .19, .13, mat('#5f8fb0', .9), .02)
            bau(lambda: zimmerpflanze(.55, '#d9795c', '#4f9a72', 3), .25, -.13, .77, 0, .8)
            ball(-.3, -.13, .84, .07, mat('#7a5f9f', .5), sub=3); buecher(-.2, .04, -.13, .77, 8, h=.18)
        an(konsole, 'r', 1.2)


def ausstattung_v(v):
    an(lambda: bild(0, 0, 1.68, .28, .24, 0), 'v', 1.82)
    def schluessel():
        ho = mat(HOLZ, .5, wood=True)
        box(0, -.012, 1.38, .3, .024, .18, ho, .01)
        for q in (-.09, 0, .09):
            tube([(q, -.024, 1.44), (q, -.05, 1.43)], .005, mat(GOLD, .3, .6)); tube([(q + math.sin(t) * .015, -.05, 1.415 + math.cos(t) * .015) for t in [k / 10 * 6.283 for k in range(10)]], .0035, mat('#c9ccd6', .3, .7), True); box(q, -.05, 1.32, .012, .006, .08, mat('#c9ccd6', .3, .7), .001)
    an(schluessel, 'v', 1.82)
    def schirme():
        cyl(0, -.14, 0, .1, .42, mat('#5f8fb0', .4), r2=.12)
        for a, c in ((-6, '#d8432f'), (7, '#f2b63c')):
            cyl(a * .004, -.14, .2, .033, .5, mat(c), rot=(0, a, 0), r2=.018); tube([(a * .009, -.14, .68), (a * .011, -.14, .82), (.04 + a * .013, -.14, .86), (.07 + a * .012, -.14, .81)], .011, '#8a4b2d')
    an(schirme, 'v', .2)
    with grp('boden'):
        bau(lambda: (box(0, 0, .004, .8, .5, .02, mat('#8a6a4a', 1, noise=.35, noise_scale=60), .008), box(0, 0, .01, .7, .4, .02, mat('#b08a5a', 1, noise=.3, noise_scale=60), .004)), X_WO, FY0 + .34)


def umzug():
    """Ab Freitag: Umzugskartons an der rechten Wand gegenueber von Nils' Tuer und vor der Fensterbank links."""
    for x, y, z, a, w, d, h, o, q in ((1.8, 1.05, 0, -92, .55, .42, .4, False, 1), (1.82, .5, 0, -86, .5, .42, .38, True, 0), (1.81, 1.0, .4, -98, .46, .38, .33, False, 2), (.32, 1.42, 0, 12, .46, .4, .36, False, 0), (1.84, -.95, 0, -93, .46, .38, .34, False, 2)):
        bau(lambda: karton(w, d, h, o, zeichen=q), x, y, z, a)
    # im offenen Karton: Schallplatten, Trikot, Holzauto
    for i in range(6):
        box(1.72 + i * .02, .42 + i * .004, .1, .012, .3, .33, mat(('#d9624a', '#2f3550', '#f2b63c', '#5f8fb0', '#7a5f9f', '#5f9f7a')[i], .8), .002, 4)
    ball(1.92, .58, .36, .1, mat('#5f9f7a', .95), scale=(1, 1.3, .7), lumpy=.2, sub=3); cyl(1.86, .32, .3, .02, .3, mat(EICHE, .5, wood=True), rot=(0, 14, 0))
    # Reisetasche, eingerollter Teppich
    cyl(1.93, -.6, 0, .075, 1.35, mat('#c2567a', 1, noise=.15, noise_scale=20), rot=(-3, 3, 0)); cyl(1.965, -.565, 1.34, .05, .02, mat('#f3d9a4', 1), rot=(-3, 3, 0))
    for z in (.4, 1.0):
        cyl(1.93 + .02 * z, -.6 + .03 * z, z, .08, .025, mat('#f3e6cc', .9), rot=(-3, 3, 0))


def flurlicht(v):
    """t: Sonne faellt schraeg durchs Fenster hinten; a: drei Deckenlampen, Tischlampen; n: Mond durchs Fenster, Lichtstreifen unter Nils' Tuer."""
    if v == 't':
        bl._world('#fff4e4', '#fff4e4', .72)
        bl._sun((61, 0, 171), 8.5, '#ffe4b4', .7)
        for y in (-7.4, -4.6, -1.8, .7):
            flaechenlicht(1.05, y, 2.5, 1.2, 2.0, 12, '#fff3e2', (1.05, y, 0))
        flaechenlicht(1.05, 1.8, 1.6, 1.2, 1.1, 22, '#fff6e6', (1.05, -2, .8))
        bau(lambda: point(0, 1.2, 2.3, 34, '#fff0d8', .3), 0, Y_KU, 0, 90)
        for x, y, w in ((-.9, Y_BAD, 9), (3.0, Y_DU, 14), (2.7, Y_KA, 4)):
            point(x, y, 2.1, w, '#fff0d8', .2)
    elif v == 'a':
        bl._world('#e8c8c4', '#e8c8c4', .26)
        bl._sun((66, 0, 172), 1.2, '#ff9f7a', 2)
        flaechenlicht(1.05, 1.8, 1.6, 1.2, 1.1, 7, '#c9a0d8', (1.05, -2, .6))
        for y in (-7.0, -3.7, -.2):
            point(1.05, y, 2.18, 17, '#ffd9a6', .13); spot(1.05, y, 2.1, (1.05, y, 0), 60, '#ffd6a0', 105, .8, .13)
        bau(lambda: point(0, 1.2, 1.7, 42, '#ffcf8c', .15), 0, Y_KU, 0, 90)
        for x, y, w in ((-.9, Y_BAD, 7), (3.0, Y_DU, 10), (2.7, Y_KA, 4)):
            point(x, y, 2.1, w, '#ffcf8c', .2)
        streifenlicht(.02, 0, .03, .03, .84, 1.4, '#ffc470', (0, -70, 0))
    else:
        bl._world('#5468c8', '#5468c8', .5)
        bl._sun((61, 0, 171), 5.5, '#b4c6ff', .6)
        for y in (-6.2, -2.4):
            flaechenlicht(1.05, y, 2.5, 1.4, 3.4, 9, '#93a6ff', (1.05, y, 0))
        for x, y, w in ((-.9, Y_BAD, 3), (3.0, Y_DU, 5), (2.7, Y_KA, 1.5)):
            point(x, y, 2.1, w, '#8fa2ff', .2)
        streifenlicht(.025, 0, .03, .03, .84, 9, '#ffb75a', (0, -72, 0))                # Lichtstreifen unter Nils' Tuer (den hellen Spalt selbst zeichnet die Tuer der Engine)
        point(.12, 0, .07, .9, '#ffb75a', .05)
        L = box(FX - .02, -6.45, .3, .04, .06, .08, mat('#ffe2a0', .5, emit=3.0), .012); G.setdefault('r', []).append(L); point(FX - .1, -6.45, .34, .7, '#ffc070', .03)      # Nachtlicht in der Steckdose


# ================================================================ Nils' Zimmer = halbe Tischlerwerkstatt
NX0, NX1, NY0, NY1, NH = -4.9, -.1, -1.4, 3.1, 2.6
SALB, SALB2 = '#b3cbbb', '#8fb0a2'
BUCHE, STAHLF, BLAUST = '#d9a866', '#c4ccd6', '#7f8ca0'


def nw(f, seite, u, z=0, d=0):
    """Baut f (Rueckseite y 0, Schauseite -y) an eine Wand des Zimmers: w Fensterwand (x -4.9), h Werkzeugwand (y 3.1), b Bettwand (y -1.4), d Tuerwand (x -.1)."""
    x, y, a = {'w': (NX0 + d, u, 90), 'h': (u, NY1 - d, 0), 'b': (u, NY0 + d, 180), 'd': (NX1 - d, u, -90)}[seite]
    return bau(f, x, y, z, a)


def spaene(cx, cy, rx, ry, n=90, z=.0, seed=1, frei=None):
    """Hobelspaene: helle Locken und Flocken, ein Netz je Farbe."""
    r = random.Random(seed)
    Q3 = [[], [], []]
    for i in range(n):
        a, q = r.uniform(0, 6.283), r.random() ** .6
        x, y = cx + math.cos(a) * rx * q, cy + math.sin(a) * ry * q
        if frei and frei(x, y):
            continue
        k, b, R_, dr = r.uniform(.7, 1.9), r.uniform(.012, .026), r.uniform(.012, .026), r.uniform(0, 6.283)
        m = 14 if i % 3 else 5
        ca, sa = math.cos(dr), math.sin(dr)
        L = []
        for j in range(m + 1):
            t = j / m * k * 6.283 if i % 3 else j / m * 1.6
            s = R_ * (1 - .3 * j / m)
            u, h, w = math.cos(t) * s, R_ + math.sin(t) * s, b * (j / m * 1.2 * k)
            L.append((u, h, w))
        for p, q_ in zip(L, L[1:]):
            V = []
            for (u, h, w), e in ((p, 0), (p, b), (q_, b), (q_, 0)):
                V.append((x + ca * u - sa * (w + e), y + sa * u + ca * (w + e), z + h))
            Q3[i % 3].append(V)
    for L, c in zip(Q3, ('#f0d09a', '#e6bd80', '#f7dfb4')):
        if L:
            flaechen(L, mat(c, .85))


def saegemehl(cx, cy, rx, ry, n=500, z=.003, seed=2, c='#ecca92'):
    r = random.Random(seed)
    L = []
    for i in range(n):
        a, q, s = r.uniform(0, 6.283), abs(r.gauss(0, .45)), r.uniform(.003, .009)
        x, y = cx + math.cos(a) * rx * q, cy + math.sin(a) * ry * q
        L.append([(x - s, y, z), (x, y - s, z), (x + s, y, z), (x, y + s, z)])
    flaechen(L, mat(c, .95))


def hobel(l=.24, c=HOLZ2):
    """Handhobel, Spitze nach -x."""
    m = mat(c, .4, wood=True)
    prism([(-l / 2, .0), (l / 2, 0), (l / 2, .045), (l * .1, .06), (-l * .35, .055), (-l / 2, .04)], .062, m, bevel=.006)
    tube([(l * .28, 0, .05), (l * .3, 0, .1), (l * .36, 0, .115), (l * .4, 0, .06)], .012, mat(BUCHE, .5, wood=True)); cyl(-l * .33, 0, .05, .013, .035, mat(BUCHE, .5, wood=True), r2=.018); ball(-l * .33, 0, .095, .02, mat(BUCHE, .5, wood=True), sub=3)
    o = box(.01, 0, .035, .006, .044, .1, mat(STAHLF, .25, .8), .002); o.rotation_euler = (0, .55, 0)
    o = box(.03, 0, .04, .02, .05, .07, m, .004); o.rotation_euler = (0, .55, 0)


def fuchsschwanz(l=.5, c='#d9624a'):
    """Handsaege, haengt flach an der Wand: Griff rechts oben, Blatt nach links."""
    n = 30
    Z = [(-l + l * i / n, -.004 - (.007 if i % 2 else 0) - .0 * i) for i in range(n + 1)]
    prism([(0, .11), (-l, .055)] + Z, .004, mat(STAHLF, .25, .8), (0, -.012, 0))
    gr = mat(c, .5)
    prism(gr_(), .024, gr, (.0, -.014, 0), bevel=.005)


def gr_():
    return [(-.04, -.01), (.07, -.02), (.115, .02), (.12, .1), (.08, .125), (-.03, .118)]


def gestellsaege():
    h, s = mat(BUCHE, .5, wood=True), mat(STAHLF, .25, .8)
    for q in (-1, 1):
        tube([(q * .33, -.02, 0), (q * .31, -.02, .18), (q * .34, -.02, .36)], .013, h); cyl(q * .36, -.02, -.02, .014, .07, h, rot=(0, 90, 0))
    box(0, -.02, .17, .62, .02, .024, h, .005); box(0, -.02, -.012, .64, .003, .022, s, 0)
    tube([(-.33, -.02, .345), (.33, -.02, .345)], .003, '#e6d2a8'); tube([(-.33, -.026, .338), (.33, -.026, .338)], .003, '#e6d2a8'); box(.02, -.03, .2, .012, .008, .16, h, .002)


def zwinge(l=.6, c='#d9624a'):
    """Schraubzwinge, haengt senkrecht: Schiene in z, Buegel nach vorn (-y)."""
    s = mat(BLAUST, .35, .7)
    box(0, -.02, -l, .026, .01, l, s, .002); box(0, -.075, -.03, .026, .12, .026, s, .005)
    z = -l * .55
    box(0, -.07, z, .03, .13, .03, s, .005); cyl(0, -.115, z - .1, .008, .16, mat(STAHLF, .3, .8)); cyl(0, -.115, z + .05, .017, .012, mat(STAHLF, .3, .8)); cyl(0, -.115, z - .2, .017, .11, mat(c, .5, wood=True), r2=.014, bevel=.004)


def stemmeisen(l=.24, b=.018):
    cyl(0, -.03, 0, .014, .11, mat(BUCHE, .45, wood=True), r2=.017, bevel=.004); cyl(0, -.03, .105, .018, .012, mat(MESSING, .3, .6)); box(0, -.03, -l + .1, b, .005, l - .1, mat(STAHLF, .25, .85), .001)


def hobelbank(v):
    """Hobelbank 1,9 x .66, Platte z .88, Arbeitsseite -y, Vorderzange links vorn, Mitte im Ursprung."""
    h, h2, s = mat(BUCHE, .5, wood=True), mat(EICHE, .55, wood=True), mat(STAHLF, .25, .8)
    box(0, -.07, .79, 1.9, .5, .09, h, .01); box(0, .255, .79, 1.9, .16, .025, h2, .004); box(0, .335, .79, 1.9, .03, .09, h, .006)
    for q in (-.93, .93):
        box(q, .255, .79, .04, .19, .09, h, .006)
    for i in range(9):
        box(-.62 + i * .17, -.25, .8795, .022, .022, .002, '#5a3a22', 0)
    for q in (-.62, .62):                                            # Gestell
        for y in (-.24, .24):
            box(q, y, .06, .09, .09, .73, h2, .01)
        box(q, 0, 0, .1, .66, .07, h2, .012); box(q, 0, .7, .09, .56, .09, h2, .01)
    box(0, .1, .3, 1.2, .5, .025, h2, .004); box(0, -.24, .26, 1.2, .035, .12, h2, .006); box(0, .24, .26, 1.2, .035, .12, h2, .006)
    # Vorderzange (links) mit Spindel und Knebel
    box(-.68, -.42, .64, .5, .07, .24, h, .014); cyl(-.68, -.44, .76, .024, .32, s, rot=(90, 0, 0)).location.z = .76
    cyl(-.68, -.6, .76, .035, .05, s, rot=(90, 0, 0)).location.z = .76; cyl(-.68, -.61, .62, .012, .28, h); ball(-.68, -.61, .62, .018, h, sub=2); ball(-.68, -.61, .9, .018, h, sub=2)
    # Hinterzange rechts
    box(.86, -.2, .77, .2, .26, .115, h, .012); cyl(1.06, -.2, .83, .02, .16, s, rot=(0, 90, 0)).location.z = .83; cyl(1.12, -.2, .72, .01, .22, h)
    # Kram in der Beilade und unten
    for i in range(3):
        box(-.4 + i * .42, .12, .325, .36, .34, .17, mat(('#5f8fb0', '#c98746', '#d9624a')[i], .8, wood=i == 1), .012); box(-.4 + i * .42, -.056, .38, .1, .01, .03, mat(MESSING, .3, .6), .003)
    if v == 'l':                                                     # aufgeraeumt: nur Winkel, Bleistift und ein letzter Hobel
        bau(lambda: hobel(), .55, -.05, .88, 24); winkel(.1, .02); return
    bau(lambda: hobel(.3), .1, -.12, .88, 12); bau(lambda: hobel(.16, BUCHE), .62, .02, .88, -30)
    winkel(-.25, .02)
    box(-.68, -.36, .7, .34, .03, .42, mat('#eccb92', .6, wood=True), .004)                                  # Brett in der Zange
    for i, (x, a) in enumerate(((.38, 6), (.46, -4), (.54, 11))):
        o = bau(lambda: stemmeisen(.26, .012 + i * .006), x, -.17, .9, a, kipp=(-90, 0))
    cyl(-.05, .25, .82, .035, .16, mat('#fff3dc', .4), bevel=.008); cyl(-.05, .25, .98, .012, .05, mat('#d9624a', .5), r2=.006)                      # Leimflasche
    cyl(.25, .25, .82, .045, .11, mat('#8fbfd2', .3), bevel=.006)
    for i, c in enumerate(('#d9624a', '#f2b63c', '#2f3550', '#5f9f7a')):
        cyl(.235 + i * .012, .245 + .012 * (i % 2), .86, .0045, .17, mat(c, .6), rot=(i * 5 - 8, i * 6 - 9, 0), seg=8)
    box(.6, .25, .82, .16, .09, .06, mat('#b98a55', .9), .01)
    cyl(-.42, .12, .88 + .035, .042, .1, mat(HOLZ2, .5, wood=True), rot=(0, 90, 15)); cyl(-.31, .15, .915, .013, .2, mat(BUCHE, .5, wood=True), rot=(0, 90, 15))         # Kluepfel
    spaene(.05, -.12, .5, .2, 34, .882, 7); saegemehl(.0, -.1, .7, .24, 160, .8825, 8)


def winkel(x, y):
    o = box(x, y, .881, .02, .2, .012, mat(HOLZ2, .5, wood=True), .002, 20); box(x + .09, y - .05, .882, .2, .03, .003, mat(STAHLF, .25, .8), 0, 20)
    cyl(x + .1, y + .08, .885, .005, .17, mat('#d9624a', .6), rot=(0, 90, 40), seg=8).location.z = .886


def werkzeugwand(v):
    """Bretterwand mit Saegen, Hobeln, Winkeln, Stemmeisen und einer Schiene voll Leimzwingen. Mitte x 0, z ab 0, Breite 2.5."""
    b = mat('#c99a62', .7, wood=True)
    for i in range(9):
        box(0, -.012, i * .15, 2.5, .024, .144, mat(('#c99a62', '#bf9058', '#d2a56c')[i % 3], .7, wood=True), .004)
    leer = v == 'l'
    n = mat('#6a4a34', .6)

    def nagel(x, z):
        cyl(x, -.045, z, .006, .05, mat(BLAUST, .4, .6), rot=(90, 0, 0), seg=10)
    # Umriss der Werkzeuge mit Bleistift (bleibt auch, wenn alles eingepackt ist)
    for x, z, w_, h_ in ((-.78, .98, .6, .18), (.1, .92, .72, .42), (.95, 1.0, .4, .2)):
        tube([(x - w_ / 2, -.026, z), (x + w_ / 2, -.026, z), (x + w_ / 2, -.026, z + h_), (x - w_ / 2, -.026, z + h_)], .0025, '#8a5f38', True)
        nagel(x, z + h_ + .02)
    if not leer:
        bau(lambda: fuchsschwanz(.5, '#d9624a'), -.6, -.03, 1.02); bau(lambda: gestellsaege(), .1, -.03, .95); bau(lambda: fuchsschwanz(.32, '#3f6f8f'), 1.08, -.03, 1.05)
        for i, x in enumerate((-1.12, -1.04)):
            tube([(x, -.03, .9), (x + (.05 if i else -.05), -.03, .62)], .007, mat(BLAUST, .4, .6))
    # Bord mit Hobeln
    box(-.55, -.09, .56, 1.3, .16, .025, n, .006)
    for i, (l, c) in enumerate(((.3, HOLZ2), (.22, BUCHE), (.16, HOLZ), (.24, HOLZ2))):
        if not leer or i == 2:
            bau(lambda: hobel(l, c), -1.05 + i * .31, -.09, .585, 180 if i % 2 else 0)
    # Stemmeisenleiste
    box(.72, -.045, .62, .9, .05, .03, n, .005)
    for i in range(8):
        if not leer or i in (2, 6):
            bau(lambda: stemmeisen(.22 + .012 * (i % 3), .01 + .004 * i), .34 + i * .108, -.03, .645)
    # Leimzwingen
    box(0, -.03, .42, 2.4, .035, .04, mat(BLAUST, .4, .6), .004)
    for i in range(12):
        if leer and i % 4 != 1:
            continue
        L = .34 + .05 * ((i * 5) % 3)
        bau(lambda: zwinge(L, ('#d9624a', '#c98746', '#f2b63c')[i % 3]), -1.12 + i * .204, -.03, .44)


def holzregal(v):
    """Holzlager: drei Konsolen uebereinander mit Brettern und Leisten; am letzten Tag leer bis auf einen Rest. Mitte x 0, Breite 1.5."""
    s = mat('#4f6474', .5, .3)
    for x in (-.55, .55):
        box(x, -.03, .1, .05, .05, 2.1, s, .006)
        for z in (.45, 1.05, 1.62, 2.12):
            box(x, -.2, z, .04, .34, .04, s, .005); box(x, -.36, z + .04, .04, .025, .04, s, .004)
    if v == 'l':
        box(.1, -.2, 1.09, 1.1, .1, .022, mat('#e6c48c', .6, wood=True), .003, 3)
        saegemehl(0, -.2, .6, .12, 120, .004, 9)
        for z in (.49, 1.66):
            box(-.45, -.16, z, .16, .08, .02, mat('#d9a866', .6, wood=True), .003, 12)
        return
    r = random.Random(6)
    for z, n in ((.49, 4), (1.09, 5), (1.66, 4), (2.16, 2)):
        for k in range(n):
            y = -.08
            while y > -.33:
                b = r.uniform(.05, .13)
                if y - b < -.35:
                    break
                L = r.uniform(1.25, 1.75)
                box(r.uniform(-.06, .06), y - b / 2, z + k * .03, L, b - .006, .026, mat(r.choice(('#e6c48c', '#d9a866', '#c98f52', '#b87a45', '#efd5a4')), .6, wood=True), .003)
                y -= b


def tuerblaetter(v):
    """Rohe Tuerblaetter an der Wand, davor Farbdosen Rot, Gruen, Gelb auf Zeitung. Mitte x 0."""
    if v != 'l':
        for x, d, k, c, st in ((-.16, .1, 7.5, '#e6c48c', 'natur'), (.12, .2, 9.5, '#d9b070', 'natur')):
            def blatt():
                m, m2 = mat(c, .6, wood=True), mat(dunkler(c, .9), .6, wood=True)
                box(0, 0, 0, .86, .04, 2.0, m, .006)
                if st == 'natur':
                    for z0, z1 in ((.16, .78), (.98, 1.86)):
                        box(0, -.02, z0, .64, .014, z1 - z0, m2, .006); box(0, -.026, z0 + .05, .54, .01, z1 - z0 - .1, m, .004)
            bau(blatt, x, -d - .12, .004, 0, kipp=(-k, 0))
        # Probestriche auf dem vorderen Blatt
        o = bau(lambda: [prism([(-.07, 0), (.075, .01), (.08, .055), (.0, .06), (-.075, .05)], .003, mat(q, .5), (.02 + .03 * i, 0, -i * .1)) for i, q in enumerate(('#d8432f', '#4f9f5a', '#f2b63c'))], .12, -.215 - .028 - .02, 1.55, 0, kipp=(-9.5, 0))
    # Zeitung und Dosen
    def boden():
        for x, y, a in ((-.28, -.02, 6), (.12, -.08, -9), (.42, .04, 14)):
            bau(lambda: (box(0, 0, 0, .42, .32, .003, mat('#ece4d0', .95), 0), flaechen([((-.18, .1 - i * .035, .0035), (.18 - .06 * (i % 3), .1 - i * .035, .0035), (.18 - .06 * (i % 3), .115 - i * .035, .0035), (-.18, .115 - i * .035, .0035)) for i in range(6)], mat('#b4b0ba', .95))), x, y, .001, a)
        r = random.Random(4)
        for i in range(46):
            cyl(r.uniform(-.5, .6), r.uniform(-.24, .2), .004 + .0002 * i, r.uniform(.004, .022), .002, mat(r.choice(('#d8432f', '#4f9f5a', '#f2b63c')), .4), seg=12)
        for i, (x, y, c) in enumerate(((-.26, .02, '#d8432f'), (.06, -.06, '#4f9f5a'), (.36, .04, '#f2b63c'))):
            cyl(x, y, .004, .085, .17, mat('#b8bfcc', .3, .6), bevel=.006); cyl(x, y, .045, .0865, .085, mat(c, .6)); cyl(x, y, .166, .078, .01, mat(c, .25)); tube([(x + math.cos(t) * .084, y + math.sin(t) * .084, .176) for t in [k / 24 * 6.283 for k in range(24)]], .005, mat('#b8bfcc', .3, .6), True)
            for a, l in ((-1.9, .1), (-1.3, .06), (-2.5, .045)):                       # Nasen
                tube([(x + math.cos(a) * .088, y + math.sin(a) * .088, .172), (x + math.cos(a) * .09, y + math.sin(a) * .09, .172 - l)], .007, mat(c, .3)); ball(x + math.cos(a) * .09, y + math.sin(a) * .09, .172 - l, .01, mat(c, .3), sub=2)
            tube([(x - .084, y, .15), (x - .07, y - .05, .02 + .2), (x + .07, y - .05, .02 + .2), (x + .084, y, .15)], .003, mat('#8a93a5', .4, .6))
            if i != 1:                                                                # Pinsel quer
                bau(lambda: (box(0, 0, 0, .15, .022, .01, mat(EICHE, .5, wood=True), .004), box(.095, 0, -.002, .045, .05, .014, mat(STAHLF, .3, .7), .002), box(.14, 0, -.003, .06, .048, .015, mat(c, .4), .005)), x + .02, y - .01, .182, 35 - i * 50)
        cyl(.62, -.02, .0, .055, .13, mat('#8fb8c4', .15), r2=.06)                   # Glas mit Pinseln
        for i in range(3):
            tube([(.62 + (i - 1) * .02, -.02, .03), (.62 + (i - 1) * .045, -.01 + i * .01, .25)], .007, mat(('#d9624a', EICHE, '#3f6f8f')[i], .5)); box(.62 + (i - 1) * .047, -.01 + i * .01, .25, .034, .014, .05, mat(('#f2b63c', '#d8432f', '#4f9f5a')[i], .6), .004)
    bau(boden, .05, -.62)


def bett(v):
    """Bett laengs der Wand, Kopf links (-x), 2.0 x .92."""
    h = mat(HOLZ, .5, wood=True)
    box(-1.0, -.47, 0, .06, .96, .95, h, .015); box(1.0, -.47, 0, .06, .96, .58, h, .015); box(-1.0, -.47, .95, .09, 1.0, .04, mat(EICHE, .5, wood=True), .01)
    for y in (-.03, -.93):
        box(0, y, .2, 1.95, .035, .17, h, .008)
    box(0, -.48, .27, 1.92, .88, .2, mat('#f6efe0', .95), .05)
    if v == 'l':                                                    # abgezogen, Decke gefaltet
        for i in range(9):
            box(-.85 + i * .21, -.48, .468, .06, .87, .004, mat('#b8c8d4', .95), 0)
        for i in range(3):
            box(.6, -.48, .47 + i * .055, .5, .62, .06, mat(('#3f6f8f', '#4a7d9c', '#3f6f8f')[i], .95, noise=.08), .028)
        box(.58, -.48, .64, .46, .36, .12, mat('#fff6e6', .95), .05)
        return
    box(-.72, -.47, .45, .42, .66, .13, mat('#fff6e6', .95), .06)
    r = random.Random(5)
    box(.2, -.48, .37, 1.5, .96, .15, mat('#3f6f8f', .95, noise=.06), .06)
    for i in range(7):                                               # Flickendecke
        for j in range(5):
            box(-.42 + i * .205, -.87 + j * .19, .515, .198, .183, .012, mat(('#3f6f8f', '#d9a86a', '#a85a4a', '#e8d6b0', '#5f8f7a')[(i * 2 + j * 3) % 5], .95, noise=.1, noise_scale=20), .006)
    for j in range(6):
        box(-.35 + j * .21, -.965, .28, .2, .014, .235, mat(('#e8d6b0', '#a85a4a', '#5f8f7a', '#3f6f8f', '#d9a86a')[j % 5], .95), .005)


def gitarre():
    """Gitarre, steht an die Wand gelehnt, Schauseite -y, Fuss im Ursprung."""
    def f():
        P_ = [(math.sin(t) * (.185 if math.cos(t) < 0 else .14) * (1 - .22 * math.exp(-((math.cos(t) - .12) / .22) ** 2)), .23 - math.cos(t + math.pi) * .235) for t in [k / 40 * 6.283 for k in range(40)]]
        prism(P_, .085, mat('#c9783a', .3, wood=True), (0, 0, 0), bevel=.01); prism([(x * .93, .23 + (z - .23) * .94) for x, z in P_], .004, mat('#eab464', .28, wood=True), (0, -.045, 0))
        cyl(0, -.046, .27 - .003, .052, .006, mat('#8a4b2d', .4), rot=(90, 0, 0)).location.z = .28; cyl(0, -.049, .28, .042, .006, mat('#2a1c1c', .8), rot=(90, 0, 0)).location.z = .28
        box(0, -.052, .12, .12, .014, .022, mat('#4a2a1c', .4), .004); box(0, -.052, .34, .046, .02, .55, mat('#5a3320', .4), .004); box(0, -.045, .88, .066, .018, .13, mat('#7a4526', .4, wood=True), .006)
        for i in range(8):
            box(0, -.063, .42 + i * .055, .044, .002, .003, mat(STAHLF, .3, .8), 0)
        for i in range(6):
            box(-.016 + i * .0064, -.0655, .13, .0012, .001, .8, mat('#f3e6cc', .3, .4), 0)
        for i in range(3):
            for s in (-1, 1):
                cyl(s * .042, -.045, .9 + i * .036, .007, .024, mat('#fffaf0', .4), rot=(0, 90, 0), seg=10)
    bau(f, 0, -.16, .015, 0, kipp=(-9, 0))
    for s in (-1, 1):                                                                # Staender
        tube([(s * .1, -.3, .012), (s * .08, -.2, .06), (0, -.06, .5)], .009, mat('#2f3550', .4, .5))


def poster(k, w=.6, h=.84):
    """Poster ohne Schrift: 0 Gitarre vor Kreisen, 1 Bruecke/Berg, 2 Werkzeugtafel."""
    box(0, -.004, 0, w, .005, h, mat(('#e8b050', '#3f6f8f', '#f3e6cc')[k], .9), 0)
    if k == 0:
        for r_, c, y in ((.24, '#d9624a', -.008), (.18, '#f3e6cc', -.010), (.12, '#3a4a6a', -.012)):
            cyl(0, y, h * .55 - .001, r_, .002, mat(c, .9), rot=(90, 0, 0)).location.z = h * .55
        for i, x in enumerate((-.17, 0, .17)):                          # drei Musiker als Umrisse
            cyl(x, -.0155, .5 + .03 * (i % 2), .035, .002, mat('#2a2f4a', .9), rot=(90, 0, 0)).location.z = .5 + .04 * (i == 1); prism([(-.05, 0), (.05, 0), (.045, .25), (-.045, .25)], .002, mat('#2a2f4a', .9), (x, -.0155, .2 + .04 * (i == 1)))
            tube([(x - .06, -.018, .33), (x + .1, -.018, .4)], .006, mat('#f3e6cc', .9))
        for i in range(3):
            box(-.12 + i * .12, -.008, .07, .1, .002, .03, mat('#d9624a', .9), 0)
    elif k == 1:
        ball(w * .2, -.007, h * .75, .07, mat('#ffd98a', .9), scale=(1, .03, 1), sub=2)
        prism([(-w / 2 + .02, .1), (w / 2 - .02, .1), (w * .3, h * .3), (w * .1, h * .22), (-w * .1, h * .6), (-w * .28, h * .34)], .002, mat('#8fb0c0', .9), (0, -.008, 0)); prism([(-w * .165, h * .49), (-w * .02, h * .44), (-w * .1, h * .6)], .002, mat('#fffaf0', .9), (0, -.010, 0))
        prism([(-w / 2 + .02, .02), (w / 2 - .02, .02), (w / 2 - .02, h * .2), (-w * .1, h * .15), (-w / 2 + .02, h * .24)], .002, mat('#2a4a5f', .9), (0, -.012, 0)); tube([(-w * .1, -.014, .03), (.02, -.014, h * .1), (-.03, -.014, h * .15)], .008, mat('#f3e6cc', .9))
    else:
        for i in range(4):
            for j in range(3):
                x, z = -w * .3 + j * w * .3, h * .16 + i * h * .21
                box(x, -.008, z, .1, .002, .09, mat(('#a85a4a', '#3f6f8f', '#c98746', '#5f8f7a')[(i + j) % 4], .9), 0); box(x, -.008, z - .02, .1, .002, .008, mat('#6a5a4a', .9), 0)
    for sx in (-1, 1):
        for sz in (.02, h - .02):
            ball(sx * (w / 2 - .02), -.01, sz, .008, mat('#d9604a', .4), sub=2)


def buendel():
    """Charlottenburger: gerolltes Buendel im bedruckten Tuch, 55 cm lang, mit Knoten und Riemen, Mitte unten im Ursprung (laengs x)."""
    t = mat('#a8453a', .95, noise=.05, noise_scale=20)
    o = ball(0, 0, .125, .125, t, scale=(1.7, 1, 1), lumpy=.06, sub=4)
    for s in (-1, 1):                                                 # Zipfel und Falten zum Knoten
        for k in range(4):
            ball(s * .19, math.sin(k * 1.57) * .05, .125 + math.cos(k * 1.57) * .05, .045, t, scale=(1.5, .7, .7), sub=2)
        cyl(s * .25, 0, .125 - .02, .035, .04, mat('#8a352c', .95), rot=(0, 90, 0), bevel=.01)
        ball(s * .285, 0, .13, .04, t, scale=(1, 1.4, 1.2), lumpy=.25, sub=3); o = ball(s * .32, .04, .16, .045, t, scale=(.8, .5, 1.5), lumpy=.2, sub=3); o.rotation_euler = (.5, s * .4, 0)
    r = random.Random(1)
    for i in range(34):                                               # gedrucktes Muster
        a, u = r.uniform(-2.9, .3), r.uniform(-.85, .85)
        x = u * .19
        q = .1265 * math.sqrt(max(.05, 1 - (x / .2125) ** 2))
        ball(x, math.cos(a) * q, .125 - math.sin(a) * q, .011, mat(('#f3e6cc', '#f2b63c', '#f3e6cc')[i % 3], .95), scale=(1, 1, 1), sub=1)
    for x in (-.09, .09):
        tube([(x, math.cos(k / 24 * 6.283) * .127, .125 + math.sin(k / 24 * 6.283) * .127) for k in range(24)], .009, mat('#5a3a28', .6), True)
        box(x, -.128, .12, .03, .012, .035, mat(MESSING, .3, .6), .004)
    tube([(-.09, 0, .25), (-.06, 0, .3), (.06, 0, .3), (.09, 0, .25)], .01, mat('#5a3a28', .6))


def wanderstab(l=1.45):
    """Stenz: gedrehter, knorriger Wanderstab, steht senkrecht im Ursprung."""
    h = mat('#9a6236', .45, wood=True)
    for p in (0, 3.1416):
        tube([(math.cos(i * .42 + p) * .011, math.sin(i * .42 + p) * .011, .1 + i * (l - .25) / 44) for i in range(45)], .0125, h)
    cyl(0, 0, 0, .012, .12, h, r2=.017); cyl(0, 0, 0, .014, .03, mat(BLAUST, .4, .6)); ball(0, 0, l - .1, .033, h, scale=(1, 1, 1.5), lumpy=.2, sub=3); ball(.012, 0, l - .03, .028, mat('#b87a45', .45, wood=True), lumpy=.15, sub=3)
    tube([(.0, -.025, l - .16), (.03, -.05, l - .28), (.0, -.03, l - .36)], .004, '#5a3a28')


def nils(v, tuerwand=True, dahinter='flur', bett_=True, himmel=None, aus=False):
    """aus: Lampen und Lichterkette aus (Tag). v: a Abend, l letzter Tag (Sonntag kurz vor sechs), n (nur fuer den Schnitt) wie a ohne Lampe."""
    wa = mat(SALB, .9, noise=.05, noise_scale=1.4)
    leer = v == 'l'
    with grp('nboden'):
        b_ = neu(lambda: dielen(NX0, NX1, NY0, NY1, '#b98650', .17, 0, 8))
        # Zeltplane unter den Farben, Matte vor der Hobelbank
        box(-1.25, 2.35, .0, 1.7, 1.0, .006, mat('#d9cdb4', .95, noise=.12, noise_scale=6), .002, 2)
        r = random.Random(9)
        for i in range(60):
            cyl(-1.25 + r.uniform(-.8, .8), 2.35 + r.uniform(-.46, .46), .005 + i * .00006, r.uniform(.005, .03), .002, mat(r.choice(('#d8432f', '#4f9f5a', '#f2b63c', '#f2b63c')), .5), seg=12)
        box(-3.72, .85, 0, .55, 1.7, .012, mat('#6a7480', 1, noise=.2, noise_scale=40), .005)
        laeufer(-2.75, -1.25, -.28, .38, '#a8503f', '#f0d6a4', '#3f6f8f')
        spaene(-3.7, .9, .75, 1.05, 34 if leer else 190, .012, 3, lambda x, y: x < -4.0); spaene(-3.0, 1.4, 1.0, 1.0, 8 if leer else 60, .001, 5)
        saegemehl(-3.55, .9, .8, 1.1, 200 if leer else 1100, .0135, 4); saegemehl(-2.9, 1.3, 1.1, 1.0, 60 if leer else 360, .002, 6)
    with grp('ndecke'):
        licht_egal([box((NX0 + NX1) / 2, (NY0 + NY1) / 2, NH, NX1 - NX0 + .2, NY1 - NY0 + .2, .08, mat('#f3ead6', .9), 0)] + [box((NX0 + NX1) / 2, y, NH - .12, NX1 - NX0, .14, .12, mat(HOLZ, .5, wood=True), .012) for y in (-.4, .85, 2.1)])
    # Fensterwand mit Hobelbank
    with grp('nw'):
        y0, y1, z0, z1 = .2, 1.6, 1.12, 2.15
        wand(NY0 - .1, NY1 + .1, NX0, NH, wa, [(y0, y1, z0, z1)], t=-.2, achse='y')
        L = aussicht(-6.0, 4.2, 6.2, -.15, 5.4, himmel or {'a': 'a', 'l': 'g', 'n': 'n'}[v], 'y', -1)
        nw(lambda: fenster(-(y1 - y0) / 2, (y1 - y0) / 2, z0, z1, 0), 'w', (y0 + y1) / 2)
        sock('w', NY0, NY1)
        nw(lambda: hobelbank(v), 'w', .85, 0, .42)
        nw(lambda: fensterbrett_nils(v), 'w', .9, 1.12)
        nw(lambda: poster(2, .5, .7), 'w', -.55, 1.35)
        nw(lambda: (box(0, -.14, 1.55, .72, .24, .03, mat(HOLZ, .5, wood=True), .008), box(0, -.14, 1.95, .72, .24, .03, mat(HOLZ, .5, wood=True), .008), None if leer else (buecher(-.33, .1, -.13, 1.58, 11, h=.25), buecher(-.2, .33, -.13, 1.98, 12, h=.22)),
                    [cyl(.18 + .13 * i, -.14, 1.58, .05, .13, mat(('#d9624a', '#5f8fb0')[i], .4), bevel=.006) for i in range(2)]), 'w', 2.35)
    # Werkzeugwand und Holzlager, Tuerblaetter
    with grp('nh'):
        wand(NX0 - .1, 0, NY1, NH, wa, (), t=.1); sock('h', NX0, NX1)
        nw(lambda: werkzeugwand(v), 'h', -3.1, .82) if False else None
        nw(lambda: werkzeugwand(v), 'h', -3.42, .95)
        nw(lambda: holzregal(v), 'h', -1.25, 0, 0) if False else None
        nw(lambda: tuerblaetter(v), 'h', -1.25)
        nw(lambda: werkbord(v), 'h', -3.42)
        if leer:
            nw(lambda: (box(0, -.02, 1.2, 1.1, .02, .8, mat('#a08a5c', .9), 0), ) if False else None, 'h', -1.25)
            nw(lambda: poster(1, .55, .75), 'h', -1.7, 1.3)
    # Bettwand
    with grp('nb'):
        wand(NX0 - .1, 0, NY0, NH, wa, (), t=-.1); sock('b', NX0, NX1)
        if bett_:
            nw(lambda: bett(v), 'b', -2.45)
        nw(lambda: gitarre(), 'b', -3.95) if not leer else nw(lambda: gitarrenkoffer(), 'b', -3.95)
        nw(lambda: poster(0), 'b', -3.35, 1.25)
        nw(lambda: bettbord(v), 'b', -2.3, 1.42)
        if not leer:
            nw(lambda: poster(1, .5, .66), 'b', -4.35, 1.4)
            lichterkette(aus)
        nw(lambda: bau(lambda: fotokinder(.36, .28, 4, EICHE), 0, 0, 0), 'b', -1.18, 1.38)
        # Holzlager: hoch in der Ecke hinter dem Bett
        nw(lambda: holzregal(v), 'b', -4.2, 0) if False else None
        nw(lambda: nachttisch_nils(v), 'b', -.92)
    # Tuerwand
    if tuerwand:
        with grp('nd'):
            lochwand('y', NY0 - .1, NY1 + .1, NX1, -1, NH, wa, [(0, 1.0)], t=.05)
            sock('d', NY0, NY1, [(0, 1.0)])
            nw(lambda: tuerwand_nils(v), 'd', 0)
            nw(lambda: holzregal(v), 'd', 1.55)
            loch('nils', -.05, 0, 90, '#7a8f5f', '#8fa574')
    with grp('nlampen'):
        # Werkstattlampe ueber der Hobelbank, Deckenlampe
        haengelampe(-3.9, .85, 1.95, NH, '#3f6f5f', .24, 0 if v == 'n' or aus else 3.0, 0)
        haengelampe(-1.7, .5, 2.12, NH, '#d9a03c', .2, 0 if v == 'n' or aus else 2.4, 0)
    with grp('nkram'):
        # Buendel auf dem Hocker neben der Tuer, Stab in der Ecke
        if leer:
            for x, y, a, q, z in ((-2.9, 2.62, 4, 1, 0), (-2.35, 2.68, -7, 0, 0), (-2.86, 2.66, -4, 2, .38)):
                bau(lambda: karton(.5, .4, .37, False, zeichen=q), x, y, z, a)
        bau(lambda: hocker_nils(), -.62, -1.02); bau(lambda: buendel(), -.62, -1.02, .5, 14)
        bau(lambda: wanderstab(), -.24, -1.18, 0, 0, kipp=(5, 4))


def sock(seite, a, b, L=()):
    """Fussleiste und dunklerer Wandsockel in Nils' Zimmer."""
    ax, fest, nach = {'w': ('y', NX0, 1), 'h': ('x', NY1, -1), 'b': ('x', NY0, 1), 'd': ('y', NX1, -1)}[seite]
    W_ = an_wand(ax, fest, nach)
    for p, q in stuecke(a, b, L):
        W_(p, q, 0, .012, 0, .92, mat(SALB2, .8, noise=.04)); W_(p, q, 0, .03, .92, .96, mat('#e6d6b4', .6), .008); W_(p, q, 0, .03, 0, .11, mat('#e6d6b4', .6), .008)


def fensterbrett_nils(v):
    cyl(-.5, -.1, 0, .05, .1, mat('#d9795c', .7), r2=.065, bevel=.006)
    for i in range(7):
        a = i * .9; tube([(-.5, -.1, .1), (-.5 + math.cos(a) * .05, -.1 + math.sin(a) * .04, .2 + .02 * (i % 3))], .006, '#5a9a62')
    if v != 'l':
        cyl(.42, -.1, 0, .04, .09, mat('#5f8fb0', .4), bevel=.005); tube([(.46, -.1, .07), (.5, -.1, .055), (.46, -.1, .02)], .007, mat('#5f8fb0', .4))
        box(.1, -.1, 0, .22, .08, .06, mat(BUCHE, .6, wood=True), .004); box(.1, -.142, .015, .05, .004, .03, mat('#fffaf0', .4), 0)      # Wasserwaage/Kloetzchen
    # Holzkeile (wie die drei in DUs Tasche): einer liegt hier
    prism([(-.05, 0), (.05, 0), (.05, .025)], .035, mat('#e6bd80', .6, wood=True), (-.25, -.1, 0))


def werkbord(v):
    """Unter der Werkzeugwand: niedriger Schrank mit Schubladen und Kaesten (x -1.2..1.2), Hoehe .8."""
    m, h = mat('#4f7468', .6), mat(EICHE, .5, wood=True)
    box(.1, -.21, .06, 1.9, .4, .72, m, .012); box(.1, -.21, .78, 1.98, .44, .035, h, .01); box(.1, -.19, 0, 1.8, .34, .07, '#33453f', 0)
    for i in range(4):
        for j in range(3):
            x = -.6 + i * .466
            box(x, -.415, .1 + j * .225, .44, .016, .205, mat('#5f8779', .55), .008); box(x, -.43, .19 + j * .225, .12, .016, .018, mat(MESSING, .3, .6), .004); box(x, -.4245, .235 + j * .225, .08, .004, .03, '#f3e6cc', 0)
    z = .815
    if v == 'l':
        box(-.5, -.2, z, .36, .26, .13, mat('#c98746', .7, wood=True), .01); return
    box(-.6, -.2, z, .4, .24, .16, mat('#d9624a', .5), .015); tube([(-.7, -.2, z + .16), (-.7, -.2, z + .21), (-.5, -.2, z + .21), (-.5, -.2, z + .16)], .01, '#2f3550')
    for i, c in enumerate(('#f3e6cc', '#5f8fb0', '#c98746', '#f2b63c')):
        cyl(-.15 + i * .13, -.2, z, .045, .1 + .02 * (i % 2), mat(c, .4), bevel=.006); cyl(-.15 + i * .13, -.2, z + .1 + .02 * (i % 2), .047, .014, mat(BLAUST, .4, .6))
    # kleines Radio
    box(.72, -.2, z, .34, .15, .19, mat('#e8a03c', .5), .03); cyl(.65, -.28, z + .055, .06, .01, mat('#5a3a28', .8), rot=(90, 0, 0)).location.z = z + .1; box(.8, -.278, z + .11, .11, .006, .03, '#fff3dc', .002); cyl(.8, -.28, z + .06, .016, .014, mat('#fff3dc', .5), rot=(90, 0, 0)); tube([(.85, -.18, z + .19), (.95, -.18, z + .42)], .003, mat(STAHLF, .3, .8))


def gitarrenkoffer():
    k = mat('#3a2f3a', .6)
    def f():
        prism([(-.2, 0), (.2, 0), (.24, .18), (.17, .42), (.19, .6), (.1, .72), (.075, 1.12), (-.075, 1.12), (-.1, .72), (-.19, .6), (-.17, .42), (-.24, .18)], .15, k, bevel=.025)
        for z in (.2, .55, .95):
            box(.2 if z < .8 else .08, -.03, z, .03, .05, .05, mat(MESSING, .3, .6), .006)
        ball(-.02, -.08, .3, .05, mat('#f2b63c', .8), scale=(1, .1, 1), sub=2); box(.05, -.08, .5, .1, .006, .07, '#d9624a', .004)
    bau(f, 0, -.2, .02, 0, kipp=(-8, 0))


def bettbord(v):
    """Bord ueber dem Bett mit Nils' ersten Holzarbeiten: Stuehlchen, Boot, Haus, Keil."""
    h = mat(HOLZ, .5, wood=True)
    box(0, -.11, 0, 1.3, .22, .03, h, .008)
    for s in (-1, 1):
        prism([(0, 0), (.18, 0), (0, -.13)], .025, h, (s * .5, -.01, 0), (0, 0, -90), .004)
    a, b, c = mat(BUCHE, .6, wood=True), mat('#e6c48c', .6, wood=True), mat(HOLZ2, .5, wood=True)
    z = .03
    if v != 'l':
        buecher(-.6, -.32, -.11, z, 21, h=.22)
        box(-.14, -.11, z + .09, .1, .1, .012, a, .002); box(-.14, -.062, z + .1, .1, .01, .12, a, .002)                          # Stuehlchen
        for sx in (-1, 1):
            for sy in (-1, 1):
                box(-.14 + sx * .042, -.11 + sy * .042, z, .011, .011, .092, a, .001)
        prism([(-.07, 0), (.07, 0), (.11, .05), (-.11, .05)], .07, b, (.12, -.11, z), bevel=.006); cyl(.12, -.11, z + .05, .005, .18, c); prism([(0, 0), (.08, .01), (0, .13)], .005, '#fffaf0', (.127, -.11, z + .08))
    box(.38, -.11, z, .13, .1, .1, b, .003); prism([(-.08, 0), (.08, 0), (0, .07)], .115, c, (.38, -.11, z + .1)); box(.38, -.162, z, .03, .004, .055, c, 0)                                            # Haeuschen mit Tuer
    prism([(-.05, 0), (.05, 0), (.05, .028)], .04, b, (.55, -.12, z))


def lichterkette(aus=False):
    """Kette aus kleinen warmen Lampen laengs ueber dem Bett."""
    P_ = []
    for k in range(4):
        x0, x1 = -4.6 + k * 1.05, -4.6 + (k + 1) * 1.05
        for i in range(12):
            u = i / 12
            P_.append((x0 + (x1 - x0) * u, NY0 + .03, 2.28 - .16 * math.sin(u * math.pi)))
    P_.append((-.4, NY0 + .03, 2.28))
    tube(P_, .004, '#4a3a30')
    for i, p in enumerate(P_[1:-1]):
        if i % 2 == 0:
            o = ball(p[0], p[1] + .012, p[2] - .025, .017, mat('#f6e2b4', .35) if aus else mat('#ffdc9a', .4, emit=3.2), scale=(1, 1, 1.35), sub=2); o.visible_shadow = False


def nachttisch_nils(v):
    """Kommode zwischen Bett und Tuerecke entfaellt: hier nur ein Wandbord mit Wecker und Lampe am Kopfende."""
    pass


def tuerwand_nils(v):
    """Neben der Tuer von innen: Haken mit Arbeitsjacke, Lichtschalter, Kalender mit eingekringeltem Sonntag."""
    # Lokales x: +x = -y (rechts neben der Tuer beim Blick aus dem Zimmer ist y -)
    box(.62, -.012, 1.08, .08, .02, .08, '#fffaf0', .01); box(.62, -.024, 1.1, .035, .01, .045, '#f3ead6', .004)
    bau(lambda: hakenleiste(.5, (-.15, .13), False), .98, 0, .1)
    bau(lambda: mantel('#5f7a94', '#4a627a', .72, .19, 0, '#f0c24a', seed=3), .83, -.12, 1.79) if v != 'l' else None
    box(-.78, -.008, 1.42, .34, .01, .44, '#fffaf0', 0); box(-.78, -.014, 1.75, .34, .006, .11, '#a85a4a', 0)
    for i in range(7):
        for j in range(5):
            box(-.91 + i * .043, -.0145, 1.45 + j * .055, .03, .003, .035, '#d8d0c0' if i < 6 else '#e8b8a8', 0)
    tube([(-.652 + math.cos(t) * .028, -.018, 1.578 + math.sin(t) * .03) for t in [k / 16 * 6.283 for k in range(16)]], .004, '#d8432f', True)


def hocker_nils():
    m = mat(EICHE, .55, wood=True)
    box(0, 0, .46, .44, .32, .035, m, .01)
    for sx in (-1, 1):
        for sy in (-1, 1):
            tube([(sx * .15, sy * .1, .465), (sx * .19, sy * .14, .012)], .018, m)
        tube([(sx * .175, -.12, .18), (sx * .175, .12, .18)], .011, m)


def abendmeer():
    """Hinter der offenen Tuer am letzten Tag: Plattform des Leuchtturms, Gelaender, Meer im Abendlicht."""
    L = neu(lambda: (box(14, 0, -9, .1, 70, 22, verlauf([(.0, '#4f6a8a'), (.405, '#5f7a98'), (.41, '#f2b080'), (.5, '#c98a94'), (.75, '#5f6a9f'), (1, '#46548f')], 1.0), 0),
                     box(8, 0, -3.2, 13, 60, .1, mat('#3f6480', .3, noise=.35, noise_scale=1.2, emit=.18), 0)))
    r = random.Random(3)
    L += neu(lambda: [ball(r.uniform(3.5, 13), r.uniform(-9, 9), -3.1, r.uniform(.12, .3), mat('#cfe0ea', .5, emit=.3), scale=(.35, r.uniform(2, 5), .12), sub=2) for i in range(70)])
    licht_egal(L)
    licht_egal([box(1.0, 0, -.12, 2.0, 5, .12, mat('#8f97a0', .7, noise=.12, noise_scale=4), .01)])
    w, ro = mat('#f3ead6', .5), mat('#c9483a', .5)
    for y in [-2.4 + i * .4 for i in range(13)]:
        cyl(1.9, y, 0, .022, 1.02, w if round((y + 2.4) / .4) % 2 else ro, seg=12)
    for z in (.5, 1.02):
        tube([(1.9, -2.6, z), (1.9, 2.6, z)], .026 if z > 1 else .016, ro if z > 1 else w)


def nilslicht(v, meer=False):
    if v == 'a':
        bl._world('#e6d2c8', '#e6d2c8', .46)
        bl._sun((66, 0, -96), 1.0, '#ff9f86', 2)
        dach(NX0 - .3, NX1 + 2.4, NY0 - .3, NY1 + .3, NH + .12)
        flaechenlicht(NX0 + .1, .9, 1.7, 1.3, 1.0, 8, '#c9a0d8', (-1, .8, .6)); flaechenlicht(-2.4, .85, 2.44, 3.6, 3.4, 16, '#ffe2bc', (-2.4, .85, 0))
        point(-3.9, .85, 1.86, 20, '#ffd296', .11); spot(-3.9, .85, 1.95, (-3.95, .85, 0), 95, '#ffd59c', 110, .7, .11)
        point(-1.7, .5, 2.02, 17, '#ffdfb0', .13); spot(-1.7, .5, 2.12, (-1.7, .5, 0), 62, '#ffd8a4', 120, .8, .13)
    elif v == 't':                                                                      # Tag: warme Sonne schraeg durchs Werkstattfenster auf Hobelbank und Laeufer, kuehles Himmelslicht, Lampen aus
        bl._world('#eaf2ff', '#eaf2ff', .62)
        bl._sun((58, 0, -104), 8.5, '#ffe2b0', .7)
        dach(NX0 - .3, NX1 + 2.4, NY0 - .3, NY1 + .3, NH + .12)
        flaechenlicht(NX0 + .1, .9, 1.7, 1.3, 1.0, 34, '#d6e8ff', (-1, .7, .6)); flaechenlicht(-2.4, .85, 2.44, 3.6, 3.4, 26, '#f4f3ee', (-2.4, .85, 0))
        with grp('bahn'):
            for i, y in enumerate((.42, .9, 1.36)):
                lichtbahn([((NX0 + .05, y, 1.2), (NX0 + .05, y, 2.08))], (.823, -.205, -.53), 3.6, '#ffe6bc', (.035, .05, .04)[i])
    elif v == 'l':
        bl._world('#ffecd8', '#ffecd8', .62)
        bl._sun((70, 0, -99), 9.0, '#ffba74', .8)                                       # tiefe Abendsonne durchs Werkstattfenster auf die Tuerwand
        dach(NX0 - .3, NX1 + .1, NY0 - .3, NY1 + .3, NH + .12)
        flaechenlicht(NX0 + .1, .9, 1.7, 1.3, 1.0, 26, '#ffd0a0', (-1, .4, .6))
        point(-3.9, .85, 1.86, 7, '#ffd296', .11)
        point(-1.7, .5, 2.02, 16, '#ffdcae', .13); spot(-1.7, .5, 2.12, (-1.7, .5, 0), 45, '#ffdcae', 120, .8, .13)
        if meer:
            flaechenlicht(1.2, 0, 1.6, 2.0, 1.6, 10, '#a8b4e0', (-1, 0, .8))
        with grp('bahn'):                                                               # Lichtbahn mit Staub (die Koernchen selbst laesst die Engine tanzen)
            d = (.928, -.147, -.342)
            for i, y in enumerate((.38, .72, 1.08, 1.42)):
                lichtbahn([((NX0 + .05, y, 1.2), (NX0 + .05, y, 2.08))], d, 5.1, '#ffd092', (.06, .09, .08, .05)[i])
