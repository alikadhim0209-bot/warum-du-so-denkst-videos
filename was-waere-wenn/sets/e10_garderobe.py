"""Folge 10: Garderobe im Rathaus. Ansicht a Tag (Theke zu), b Mittwoch/Donnerstag abends: dunkel, eine Tischlampe, ein warmer Kegel im Mittelgang, Theke in der Mitte aufgeklappt.
Welt: Raum x -4..4.4, y -3..3.6, H 3.4, z 0. Theke y .25..75, x -2.2..1.8, Platte z .95, Klappe x -.7...7. Dahinter vier Hakenreihen y 1.6, 2.2, 2.8, 3.4, Mittelgang x -.45...45.
Haken 17: (-2.7, 1.5, z 2.35), ringsum frei. Eingang links (x -4, y -.45..1.05, offen). Rechts hinter der offenen Fluegeltuer (Rahmen y .7, x 2.1..4.3) der Saal: Bogenfenster x 3.2, Tisch (3.6, 2.75), Stuehle.
Fahrten und Standorte: sets/fahrten/e10_garderobe.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e10_g1hilfe import *

XL, XR, YV, YH, H, TW = -4.0, 4.4, -3.0, 3.6, 3.4, 2.0
HONIG, DUNKEL, TAP, STR = '#cf8f45', '#9a5a2c', '#f6e3bd', '#d98672'
FARBEN = ('#8a4b3a', '#c0744e', '#5f7396', '#3c5c7c', '#c79a4b', '#7d6a8f', '#a85a66', '#6b7f8a', '#d3b184', '#56506e')


def tapete(a0, a1, fest, nach, achse):
    """Wand: Holzsockel z 0..1.05, darueber creme Tapete mit rotem Streifen."""
    P = (lambda u, d, z: (u, fest + nach * d, z)) if achse == 'x' else (lambda u, d, z: (fest + nach * d, u, z))
    n = max(1, round((a1 - a0) / .32))
    b = (a1 - a0) / n
    flaeche([[P(a0 + i * b + .1, .002, 1.05), P(a0 + i * b + .15, .002, 1.05), P(a0 + i * b + .15, .002, H), P(a0 + i * b + .1, .002, H)] for i in range(n)] +
            [[P(a0 + i * b + .165, .002, 1.05), P(a0 + i * b + .175, .002, 1.05), P(a0 + i * b + .175, .002, H), P(a0 + i * b + .165, .002, H)] for i in range(n)], mat(STR, .9))
    h, h2 = (mat(HONIG, .5, wood=True), mat('#dba35c', .5, wood=True)) if achse == 'x' else (mat('#c4853d', .5), mat('#d59a52', .5))

    def L(u0, u1, d, z0, z1, m, bv=.008):
        box(*((((u0 + u1) / 2, fest + nach * d / 2) if achse == 'x' else (fest + nach * d / 2, (u0 + u1) / 2)) + (z0,) + ((u1 - u0, d) if achse == 'x' else (d, u1 - u0)) + (z1 - z0, m, bv)))
    L(a0, a1, .024, 0, 1.0, h, 0); L(a0, a1, .06, 1.0, 1.06, h, .012); L(a0, a1, .05, 0, .14, h, .01)
    k = max(1, round((a1 - a0) / .6))
    for i in range(k):
        q = (a1 - a0) / k
        if q > .25:
            L(a0 + i * q + .06, a0 + (i + 1) * q - .06, .04, .22, .9, h2, .008)


def bogenfenster(w, h, nacht_):
    """Rundbogenfenster, Mitte x 0, Unterkante z 0, schaut nach -y."""
    r = w / 2
    bog = [(-r, 0), (r, 0)] + [(r * math.cos(t), h - r + r * math.sin(t)) for t in [k / 20 * math.pi for k in range(21)]]
    prism(bog, .01, verlauf([(0, '#4a5fb0'), (1, '#1c2a68')], .7) if nacht_ else verlauf([(0, '#eef7fd'), (1, '#8ccdf5')], .9), (0, -.02, 0))
    for a, b, f, p, c, y in ((.24, .05, 5, 1, '#22306a' if nacht_ else '#a8c9b0', -.028), (.14, .03, 4, 3, '#182352' if nacht_ else '#7fa898', -.034)):
        prism([(-r, 0), (r, 0)] + [(r - w * i / 16, h * (a + b * math.sin(i / 16 * f + p))) for i in range(17)], .004, mat(c, emit=.35), (0, y, 0))
    f = mat('#fff8ea', .55)
    tube([(-r, -.04, 0)] + [(-r * math.cos(t), -.04, h - r + r * math.sin(t)) for t in [k / 24 * math.pi for k in range(25)]] + [(r, -.04, 0)], .045, f)
    box(0, -.04, 0, .04, .05, h, f, .008); box(0, -.04, h - r, w, .05, .04, f, .008); box(0, -.04, (h - r) / 2, w, .05, .04, f, .008); box(0, -.1, -.07, w + .24, .24, .06, f, .014)


def huelle(na):
    wa, h = mat(TAP, .9, noise=.04, noise_scale=1.3), mat(HONIG, .5, wood=True)
    box((XL + XR) / 2, YH + .1, 0, XR - XL + .4, .2, H, wa, 0)
    box(XR + .1, (YV + YH) / 2, 0, .2, YH - YV, H, wa, 0)
    wand(YV, YH, XL, H, wa, [(-.45, 1.05, 0, 2.2)], t=-.2, achse='y')
    tapete(XL, TW - .05, YH, -1, 'x'); tapete(TW + .05, XR, YH, -1, 'x')
    tapete(YV, -.6, XL, 1, 'y'); tapete(1.2, YH, XL, 1, 'y'); tapete(YV, YH, XR, -1, 'y')
    # Vorderwand (nur fuer die Kamera, sie steht innen): Fenster, Sockel
    def vorn():
        box((XL + XR) / 2, YV - .1, 0, XR - XL, .2, H, wa, 0)
        tapete(XL, XR, YV, 1, 'x')
        for x in (-2.7, -.9, 1.7):
            bau(lambda: bogenfenster(1.0, 1.75, na), x, YV, 1.2, 180)
            for s in (-1, 1):
                tuch(lambda u, q, s=s, x=x: (x + s * .66 + (u - .5) * .3, YV + .12 + math.sin(u * 5 * 6.283) * .025, .5 + q * 2.55), 40, 6, mat('#5f7396', .95))
            tube([(x - .85, YV + .12, 3.07), (x + .85, YV + .12, 3.07)], .015, mat(MESSING, .3, .6))
    licht_egal(neu(vorn))
    dielen(XL, XR, YV, YH, '#c88f4e', .2)
    box(XL - 1.5, .3, -.1, 3, 5, .1, mat('#d9b583', .5), 0)                                              # Vorraum
    laeufer(-3.9, 2.0, -.78, .12, '#3f6f8f', '#f0cf8a', '#d9795c')
    # Eingang links: Rahmen, zwei offene Fluegel, heller Vorraum
    w = mat('#b8743a', .5, wood=True)
    for y in (-.5, 1.1):
        box(XL + .02, y, 0, .07, .13, 2.28, w, .012)
    box(XL + .02, .3, 2.2, .075, 1.76, .14, w, .012); prism([(-.9, 0), (.9, 0), (0, .3)], .06, w, (XL + .02, .3, 2.34), (0, 0, 90), .01)
    licht_egal([box(XL - 2.6, .3, -.1, .1, 6, H, mat('#f2d9ae' if not na else '#4a4f80', .9, emit=.25 if not na else .05), 0)])
    bau(lambda: bogenfenster(1.0, 1.7, na), XL - 2.55, .3, 1.0, 90)
    for y, a in ((-.44, 180 + 8), (1.04, -8)):
        def fl():
            box(.36, 0, .02, .72, .05, 2.14, w, .01)
            for s in (-1, 1):
                box(.36, s * .028, .2, .5, .016, .75, mat('#cb8a4c', .5, wood=True), .007); box(.36, s * .028, 1.1, .5, .016, .9, mat('#fff0c8', .4, emit=.12), .007)
            ball(.64, -.05, 1.05, .028, mat(MESSING, .3, .6), sub=3); ball(.64, .05, 1.05, .028, mat(MESSING, .3, .6), sub=3)
        bau(fl, XL - .06, y, 0, a)
    # Decke mit Balken: nur Kamera
    de = neu(lambda: (box((XL + XR) / 2, (YV + YH) / 2, H, XR - XL + .4, YH - YV + .4, .1, mat('#f3dcb0', .9), 0), [box((XL + XR) / 2, y, H - .14, XR - XL, .16, .16, h, .015) for y in (-1.9, -.4, 1.1, 2.6)]))
    licht_egal(de)
    # Trennwand zum Saal, davor Rahmen mit offenen Fluegeln
    box(TW, (.75 + YH) / 2, 0, .1, YH - .75, H, wa, 0)
    tapete(.8, YH, TW - .05, -1, 'y'); tapete(.8, YH, TW + .05, 1, 'y')
    kr, go = mat('#fff3dc', .5), mat(MESSING, .3, .6)
    for x in (TW + .02, XR - .06):
        box(x, .72, 0, .16, .2, 2.7, kr, .02); box(x, .72, 0, .2, .24, .16, kr, .015); box(x, .72, 2.62, .22, .26, .1, kr, .02); box(x, .615, .3, .05, .012, 2.2, go, .004)
    box((TW + XR) / 2, .72, 2.7, XR - TW + .1, .2, H - 2.7, kr, 0); box((TW + XR) / 2, .6, 2.7, XR - TW + .1, .06, .05, go, .01)
    for x, a in ((TW + .12, 97), (XR - .16, 83)):
        def fl2(s=1 if a > 90 else -1):
            box(.5, 0, .02, .98, .045, 2.64, kr, .01)
            for t in (-1, 1):
                for z0, z1 in ((.2, .95), (1.15, 2.45)):
                    box(.5, t * .025, z0, .74, .014, z1 - z0, mat('#f0dcb4', .5), .006); box(.5, t * .03, z0 + .05, .64, .014, z1 - z0 - .1, kr, .005)
                box(.93, t * .035, 1.0, .05, .014, .2, go, .004); ball(.93, t * .06, 1.06, .026, go, sub=3)
        bau(fl2, x, .78, 0, a)


def reihe(y, x0, x1, nr, seed, schritt=.37):
    """Eine Hakenreihe: Balken auf Pfosten, Messinghaken mit runder Nummer, Maentel."""
    h, br = mat(HONIG, .5, wood=True), mat(MESSING, .28, .7)
    r = random.Random(seed)
    for x in (x0, x1):
        box(x, y + .06, 0, .09, .09, 2.06, h, .015); ball(x, y + .06, 2.1, .06, h, sub=3)
    box((x0 + x1) / 2, y + .06, 1.76, x1 - x0, .05, .2, h, .012); box((x0 + x1) / 2, y + .06, 1.98, x1 - x0, .16, .03, mat(DUNKEL, .5, wood=True), .01)
    box((x0 + x1) / 2, y + .06, .16, x1 - x0, .1, .05, h, .012)
    n = round((x1 - x0 - .2) / schritt)
    for i in range(n):
        x = x0 + .1 + (i + .5) * (x1 - x0 - .2) / n
        cyl(x, y + .028, 1.87 - .045, .045, .012, br, rot=(90, 0, 0), seg=24).location.z = 1.88
        text(str(nr + i), x, y + .02, 1.88, .055, '#5a3414', extrude=.002)
        tube([(x, y + .03, 1.8), (x, y - .06, 1.77), (x, y - .075, 1.81)], .009, br)
        k = (seed * 3 + i * 7 + nr) % 10                                # alle zehn Farben gemischt, nie zwei gleiche nebeneinander
        c = FARBEN[k]
        bau(lambda: mantel(c, FARBEN[(k + 3) % 10] if r.random() < .35 else None, r.uniform(.9, 1.12), r.uniform(.19, .22), r.choice((0, 0, 0, 1, 2)), r.choice(('#f0c24a', '#fff3dc', '#5a3a2a')), FARBEN[(k + 5) % 10] if r.random() < .2 else None, seed=r.randrange(9)),
            x, y - .075 + (.03 if i % 2 else -.03), 1.765, r.uniform(-16, 16))
    return nr + n


def haken17():
    """Kraeftige Saeule mit dem grossen Haken 17, Hakenspitze (-2.7, 1.5, 2.35)."""
    h, br = mat(HONIG, .5, wood=True), mat(MESSING, .28, .7)
    x = -2.7
    box(x, 1.68, 0, .5, .08, 2.86, h, .02); box(x, 1.634, .2, .34, .02, 1.7, mat('#dba35c', .5, wood=True), .01); box(x, 1.68, 2.86, .62, .16, .06, mat(DUNKEL, .5, wood=True), .015); box(x, 1.68, 0, .62, .18, .12, h, .015)
    cyl(x, 1.63, 2.6, .1, .02, br, rot=(90, 0, 0), seg=32).location.z = 2.66
    text('17', x, 1.615, 2.66, .12, '#5a3414', extrude=.003)
    box(x, 1.63, 2.3, .09, .02, .22, br, .01)
    tube([(x, 1.63, 2.42), (x, 1.53, 2.34), (x, 1.49, 2.33), (x, 1.46, 2.36), (x, 1.455, 2.41)], .02, br); ball(x, 1.455, 2.42, .03, br, sub=3)
    tube([(x, 1.63, 2.47), (x, 1.55, 2.5), (x, 1.53, 2.54)], .014, br); ball(x, 1.53, 2.55, .022, br, sub=3)


def theke(offen):
    h, h2, pl, br = mat(HONIG, .5, wood=True), mat('#dba35c', .5, wood=True), mat(DUNKEL, .35, wood=True), mat(MESSING, .3, .65)
    T = [(-2.2, -.7), (.7, 1.8)] + ([] if offen else [(-.7, .7)])
    for a, b in T:
        box((a + b) / 2, .5, 0, b - a - .004, .42, .9, h, .008); box((a + b) / 2, .5, .905, b - a - .004 + (.04 if abs(a) + abs(b) > 2 else 0), .52, .045, pl, .014)
        box((a + b) / 2, .28, 0, b - a - .01, .04, .11, pl, .008)
        n = max(1, round((b - a) / .5))
        for i in range(n):
            q = (b - a) / n
            x = a + (i + .5) * q
            box(x, .285, .17, q - .08, .02, .64, h2, .008); box(x, .278, .23, q - .2, .02, .52, h, .007)
        tube([(a + .03, .2, .16), (b - .03, .2, .16)], .018, br)
        for x in (a + .08, b - .08):
            tube([(x, .2, .16), (x, .29, .16)], .012, br)
    if offen:                                                      # Klappe umgelegt: liegt rechts auf der Theke; links ein Haken
        box(1.06, .5, .952, .7, .5, .04, pl, .012); box(1.06, .5, .99, .56, .36, .008, mat('#a8652f', .5), .003)
    else:
        for s in (-1, 1):
            box(s * .7, .5, .951, .03, .3, .006, br, .002)
    # Messingstange oben am Rand, Klingel, Schale mit Marken, Kleiderbuerste, Blumen
    if not offen:
        cyl(-.25, .5, .95, .055, .012, pl); ball(-.25, .5, .975, .045, br, scale=(1, 1, .75), sub=3); ball(-.25, .5, 1.012, .009, br, sub=2)
    cyl(-1.85, .52, .95, .1, .05, mat('#5f8fb0', .4), r2=.14, bevel=.008)
    r = random.Random(2)
    for i in range(9):
        cyl(-1.85 + r.uniform(-.06, .06), .52 + r.uniform(-.05, .05), .985 + i * .003, .03, .006, br, seg=20, rot=(r.uniform(-14, 14), r.uniform(-14, 14), 0))
    # Tischlampe
    x = -1.35
    cyl(x, .55, .95, .085, .025, br, bevel=.008); cyl(x, .55, .97, .013, .3, br)
    cyl(x, .55, 1.24, .15, .17, mat('#f2c46a', .7, emit=2.0 if offen else .15), r2=.085)
    cyl(x, .55, 1.232, .152, .014, br); cyl(x, .55, 1.408, .087, .012, br)
    # Blumenvase am rechten Ende (Platz fuer die Messingspule bei x 1.35 bleibt frei)
    if not offen:
        x = .92
        cyl(x, .58, .95, .04, .15, mat('#fff3dc', .4), r2=.055, bevel=.01)
        for i, c in enumerate(('#ffffff', '#f2b63c', '#d9795c', '#ffffff', '#8fbfd2', '#f2b63c')):
            a = i * 1.05
            tube([(x, .58, 1.08), (x + math.cos(a) * .07, .58 + math.sin(a) * .06, 1.22 + .03 * (i % 2))], .005, '#5f8f7a'); ball(x + math.cos(a) * .07, .58 + math.sin(a) * .06, 1.24 + .03 * (i % 2), .038, mat(c, .8), scale=(1, 1, .7), sub=2)


def stuhl(c='#a85a66'):
    """Saalstuhl, Lehne hinten (+y)."""
    w, p = mat('#fff3dc', .5), mat(c, .9, noise=.06)
    for sx in (-1, 1):
        for y in (-.17, .19):
            cyl(sx * .18, y, 0, .018, .44, w, seg=14)
        cyl(sx * .18, .19, .44, .018, .5, w, seg=14); ball(sx * .18, .19, .95, .026, w, sub=2)
    box(0, .01, .43, .43, .43, .03, w, .012); box(0, 0, .455, .39, .38, .045, p, .02); box(0, .19, .58, .33, .04, .32, p, .02); box(0, .19, .9, .36, .03, .035, w, .01)


def saal(na):
    bau(lambda: bogenfenster(1.25, 2.1, na), 3.2, YH, .95)
    for s in (-1, 1):
        tuch(lambda u, q, s=s: (3.2 + s * .8 + (u - .5) * .32, YH - .12 + math.sin(u * 5 * 6.283) * .028, .12 + q * 2.95), 40, 6, mat('#c98a96', .95))
    tube([(2.2, YH - .12, 3.09), (4.25, YH - .12, 3.09)], .018, mat(MESSING, .3, .6))
    # Tisch mit weissem Tuch, Blumen, Buch
    tx, ty = 3.6, 2.75
    box(tx, ty, .74, 1.16, .62, .03, mat('#fff8ea', .8), .012)
    tuch(lambda u, q: (tx - .582 + 1.164 * u, ty - .312 - math.sin(u * 44) * .009 * (1 - q), .3 + q * .45), 60, 4, mat('#fff3df', .85))
    for s in (-1, 1):
        tuch(lambda u, q, s=s: (tx + s * (.582 + math.sin(u * 22) * .008 * (1 - q)), ty - .31 + u * .62, .3 + q * .45), 24, 4, mat('#fff3df', .85))
    for sx in (-1, 1):
        for sy in (-1, 1):
            cyl(tx + sx * .5, ty + sy * .24, 0, .028, .74, mat('#fff3dc', .5), seg=16)
    cyl(tx - .32, ty, .77, .05, .17, mat('#8fbfd2', .4), r2=.07, bevel=.01)
    r = random.Random(8)
    for i in range(14):
        a, q = r.uniform(0, 6.28), r.uniform(.02, .15)
        ball(tx - .32 + math.cos(a) * q, ty + math.sin(a) * q * .8, 1.05 + r.uniform(-.06, .1), .05, mat(r.choice(('#ffffff', '#fff0c0', '#f2b63c', '#e89a9a')), .8), sub=2)
    box(tx + .22, ty - .05, .77, .34, .24, .035, mat('#7a94c0', .7), .01); box(tx + .22, ty - .05, .8, .3, .21, .012, '#fff8ea', .004)
    # Stuehle an den Seiten
    for x, y, a in ((2.33, 3.2, 20), (4.12, 1.5, -90), (4.12, 2.05, -90)):
        bau(lambda: stuhl(), x, y, 0, a)
    # Blumengirlande ueber dem Durchgang
    for i in range(38):
        t = i / 37
        x = 2.15 + t * 2.1
        z = 2.66 - .16 * math.sin(t * 2 * math.pi) ** 2
        ball(x, .56, z + r.uniform(-.02, .02), r.uniform(.035, .055), mat(r.choice(('#ffffff', '#fff0c0', '#f2b63c', '#e89a9a', '#7fa898', '#7fa898')), .8), sub=2)


def ausstattung(na):
    for y, a in ((-2.3, -90), (-1.72, -90), (-1.14, -90)):                                     # Wartestuehle rechts vorn
        bau(lambda: stuhl('#5f7396'), 4.1, y, 0, a)
    bau(lambda: bild(0, 0, 0, .95, .7, 1), XR, -1.7, 1.5, -90)
    bau(lambda: bild(0, 0, 0, .8, .62, 3), XL, -1.75, 1.5, 90)
    bau(lambda: plant(0, 0, .95, '#d9795c', '#5a9a80'), -3.62, -2.4)
    # Hutregal ganz oben an der Rueckwand, darueber zwei Oberlichter
    box(-1.95, YH - .14, 2.26, 3.9, .26, .035, mat(DUNKEL, .5, wood=True), .01)
    r = random.Random(12)
    for i in range(11):
        x, c = -3.75 + i * .36, r.choice(FARBEN)
        if i % 3 == 2:
            box(x, YH - .14, 2.3, .28, .2, .18, mat(c, .8), .015); box(x, YH - .14, 2.45, .3, .22, .045, mat('#f2dcae', .8), .012)
        else:
            cyl(x, YH - .14, 2.297, .145, .014, mat(c, .9)); cyl(x, YH - .14, 2.305, .09, .11, mat(c, .9), r2=.075, bevel=.02); cyl(x, YH - .14, 2.31, .092, .028, r.choice(('#d8432f', '#f2dcae', '#2f3a5a')))
    for x in (-3.0, -1.55, 1.2):
        bau(lambda: fensterblick(.95, .55, na, kreuz=False), x, YH, 2.66)
    # Haengelampen
    for x, y in ((-2.2, -.9), (.6, -.9)):
        haengelampe(x, y, 2.45, H, '#3f6f8f', .22, 2.0 if not na else .0, 0)
    haengelampe(0, 2.1, 2.5, H, '#3f6f8f', .2, 5.0 if na else 1.5, 0)
    # Leiter und Schirmstaender am Rand
    cyl(-3.7, 1.42, 0, .12, .45, mat('#5f8fb0', .4), r2=.14)
    for i, (a, c) in enumerate(((-7, '#a85a66'), (6, '#c79a4b'), (0, '#3c5c7c'))):
        q = -3.7 + (i - 1) * .05
        cyl(q, 1.42 + .03 * (i % 2), .2, .033, .56, mat(c), rot=(0, a, 0), r2=.018); tube([(q + a * .005, 1.42, .74), (q + a * .008, 1.42, .9), (q + .04 + a * .008, 1.42, .94), (q + .07 + a * .008, 1.42, .89)], .011, '#8a4b2d')


def bauen(v):
    na = v == 'b'
    reset(10); fein()
    bpy.context.scene.cycles.max_bounces = 6
    huelle(na); saal(na); ausstattung(na); theke(na); haken17()
    n = reihe(1.6, -2.1, -.5, 1, 1)
    n = reihe(1.6, .5, 1.86, n, 2)
    n = 18
    for j, y in enumerate((2.2, 2.8, 3.4)):
        n = reihe(y, -3.86, -.5, n, 10 + j); n = reihe(y, .5, 1.86, n, 20 + j)
    if na:
        light_room()
        nacht(mond=.55, himmel=('#25357f', '#3a4c9e'), amb=.62, rot=(48, 0, -28))
        point(-1.35, .4, 1.5, 26, '#ffc878', .12); point(-1.35, .55, 1.12, 5, '#ffc878', .05)
        l = bpy.data.lights.new('keg', 'SPOT')
        l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = 150, rgb('#ffcf86')[:3], math.radians(62), .5, .1
        o = bpy.data.objects.new('keg', l); o.location = (0, 2.1, 2.45); bpy.context.scene.collection.objects.link(o)
        point(0, 1.95, 1.75, 7, '#ffcf86', .25)
    else:
        light_room(sun=(48, 0, -28), power=1.9, ambient=.6, fill=60, h=3.3, y=-1.2)
        point(0, 2.0, 2.4, 22, '#ffe2b0', .3); point(3.2, 2.0, 2.7, 26, '#fff0d8', .3); point(-2.6, 2.4, 2.6, 14, '#ffe2b0', .3); point(-3.2, -.9, 2.7, 22, '#fff0d8', .3); point(XL - 1.3, -.8, 2.4, 40, '#fff0d8', .3)


ANK = {'mama': (.45, -.2, 0), 'kunde': (-.45, -.2, 0), 'mamahinten': (.4, 1.0, 0), 'du4': (0, -.9, 0), 'braut1': (3.2, 1.7, 0), 'braut2': (4.0, 1.7, 0), 'alt': (2.7, 2.9, 0), 'du': (-.4, -.4, 0), 'gang': (0, 2.1, 0), 'spule': (1.35, .5, .95), 'haken17': (-2.7, 1.46, 2.36), 'lampe': (-1.35, .55, 1.3), 'eingang': (-3.3, .3, 0)}
for v in 'ab':
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    bauen(v)
    camera((-2.9, -2.7, 1.6), (.3, 1.4, 1.2), 26)
    render('e10_garderobe', v, ANK, exposure=.08 if v == 'a' else .1)
