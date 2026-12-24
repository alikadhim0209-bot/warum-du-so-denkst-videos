"""Folge 10, wichtigste Kulisse: Schnitt durch eure Wohnungstuer. Links Treppenhauspodest, rechts euer Flur, beide Boeden z 0.
Ansichten: a Tag, Tuer ganz und zu | b Schnitt (alles y < -.02 an Wand und Tuer weggeschnitten) | c Nacht | d Tuer offen.
Welt: Tuer in der Ebene x 0, y -.5..+.45, 2,05 m hoch, Klinke y -.36 z 1.05, Schlitz Mitte (0, 0, .95), 34 x 11 cm. Podest x -3.4..0, erste Stufe nach unten bei x -1.9.
Flur x 0..4.2, Rueckwand y 1.4: Haken frei fuer die Uniform (1.3, 1.35, z 1.72), Badtuer x 2.3, Mamas Zimmertuer x 3.5, Fenster rechts.
Fahrten und Standorte: sets/fahrten/e10_tuer.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e10_g1hilfe import *

YH, YV, XL, XR, H = 1.4, -3.2, -3.4, 4.2, 3.1
TAPETE, TAP2 = '#f3bd7d', '#f8cd97'


def treppenhaus(v):
    creme = mat(CREME, .9, noise=.04, noise_scale=1.3)
    box((XL - .1) / 2, YH + .1, -1.6, -XL + .1, .2, H + 2.0, creme, 0)
    box(XL - .1, (YV + YH) / 2, -1.6, .2, YH - YV + .2, H + 2.0, creme, 0)
    plattenboden(-1.9, -.0, YV, YH, .3)
    # Stufen nach unten
    st, st2 = mat('#c98746', .45, wood=True), mat('#fff0d2', .6)
    box(-1.88, (-.75 + YH) / 2, -.045, .14, YH + .75, .05, st, .016)
    for i in range(1, 7):
        x = -1.9 - (i - .5) * .29
        box(x + .02, (-.75 + YH) / 2, -.18 * i - .045, .33, YH + .75, .045, st, .016)
        box(-1.9 - (i - 1) * .29 - .02, (-.75 + YH) / 2, -.18 * i - .02, .03, YH + .75, .17, st2, 0)
    box(-1.86, (YV - .75) / 2, -1.6, .06, -.75 - YV, 1.55, st2, 0)
    box(-2.7, -.78, -1.7, 1.6, .05, 1.2, st2, 0)
    sockel([(XL, -.93, -1.9, 0), (-1.9, 0, -.08, 0)], YH, -1)
    # Handlauf an der Wand und Gelaender vorn
    rw, bl_ = mat('#a5602c', .4, wood=True), mat('#fff3dc', .5)
    tube([(-.95, YH - .07, .93), (-1.85, YH - .07, .93), (XL, YH - .07, .93 - .93)], .024, rw)
    for x, z in ((-1.1, .93), (-1.85, .93), (-2.7, .43)):
        tube([(x, YH - .07, z), (x, YH, z - .03)], .01, mat(MESSING, .3, .6))
    yg = -.75
    box(-1.83, yg, 0, .1, .1, .74, rw, .02); box(-1.83, yg, .74, .13, .13, .035, rw, .012)       # niedrig: darf DUs Beine nicht verdecken
    tube([(-1.86, yg, .69), (XL, yg, .69 - .93)], .034, rw)
    for i in range(10):
        x = -2.0 - i * .145
        cyl(x, yg, -.18 * (int((-1.9 - x) / .29) + 1), .017, .69 - (-1.86 - x) * .62 + .18 * (int((-1.9 - x) / .29) + 1), bl_, seg=12)
    # Fenster ueber der Treppe, Lampe, Klingel, Pflanze
    bau(lambda: fensterblick(.8, .95), -2.35, YH, 1.35)
    cyl(-1.35, YH - .1, 2.12, .09, .02, mat(MESSING, .3, .6)); ball(-1.35, YH - .1, 2.02, .105, mat('#fff1cc', .5, emit=.9), sub=3); tube([(-1.35, YH, 2.2), (-1.35, YH - .1, 2.2), (-1.35, YH - .1, 2.13)], .012, mat(MESSING, .3, .6))
    bild(-.98, YH, 1.36, .4, .52, 1)
    # Klingel mit leerem Namensschild an der Rueckwand neben der Tuer
    box(-.42, YH - .012, 1.3, .2, .024, .16, mat(MESSING, .3, .6), .01); box(-.445, YH - .027, 1.335, .11, .008, .085, '#fffaf0', .004); cyl(-.352, YH - .034, 1.36, .016, .016, mat('#d9604a', .4), rot=(90, 0, 0), seg=18)
    # Fussmatte
    bau(lambda: (box(0, 0, 0, .5, .8, .022, mat('#a9713c', 1, noise=.35, noise_scale=60), .008), box(0, 0, .004, .4, .7, .022, mat('#c98d50', 1, noise=.3, noise_scale=60), .004),
                 [box(q * .1, 0, .008, .03, .62, .022, mat('#7f4f2a', 1, noise=.3, noise_scale=60), .003) for q in (-1, 0, 1)]), -.42, -.02, 0)
    # Aushangbrett an der Wohnungswand vorn (nur wenn die Wand steht), ohne Schrift
    if v != 'b':
        bau(lambda: (box(0, -.012, 0, .62, .024, .46, mat('#a5662f', .5, wood=True), .012), box(0, -.02, .035, .55, .02, .39, mat('#d8b07a', .95, noise=.2, noise_scale=40), 0),
                     [(box(q, -.034, z, w_, .004, h_, mat(c, .9), .001, 0), ball(q, -.04, z + h_ - .02, .011, mat('#d9604a', .4), sub=2)) for q, z, w_, h_, c in ((-.16, .1, .17, .25, '#fffaf0'), (.05, .2, .15, .17, '#cfe0ec'), (.19, .08, .13, .19, '#ffe3a8'), (.04, .07, .12, .1, '#f6c9bd'))]), -.08, -1.32, 1.3, -90)
    # Schirmstaender mit zwei Schirmen
    cyl(-1.32, 1.18, 0, .1, .4, mat('#5f8fb0', .4), r2=.12)
    for a, c in ((-6, '#d8432f'), (7, '#f2b63c')):
        cyl(-1.32 + a * .004, 1.18, .2, .033, .5, mat(c), rot=(0, a, 0), r2=.018); tube([(-1.32 + a * .009, 1.18, .68), (-1.32 + a * .011, 1.18, .82), (-1.28 + a * .013, 1.18, .86), (-1.25 + a * .012, 1.18, .81)], .011, '#8a4b2d')


LICHT = []                                                         # Lichtspalte (Leuchtstreifen und Lampen), n_...0 schaltet Mamas aus


def zimmertuer(x, farbe, farbe2, watt, schild, nacht_):
    w, b, h = mat(LEISTE, .55), .78, 2.0
    for s in (-1, 1):
        box(x + s * (b / 2 + .045), YH - .02, 0, .1, .07, h + .09, w, .01)
    box(x, YH - .024, h, b + .2, .076, .1, w, .01)
    box(x, YH - .012, .03, b, .03, h - .03, mat(farbe, .55), .008)
    for z, q in ((.16, .62), (.98, .84)):
        box(x, YH - .03, z, b - .22, .016, q, mat(farbe2, .55), .006); box(x, YH - .034, z + .045, b - .31, .016, q - .09, mat(farbe, .55), .006)
    br = mat(MESSING, .28, .7)
    box(x - b / 2 + .07, YH - .034, .92, .045, .014, .2, br, .004); tube([(x - b / 2 + .07, YH - .04, 1.03), (x - b / 2 + .07, YH - .09, 1.03), (x - b / 2 + .19, YH - .095, 1.03)], .013, br)
    # Lichtspalt: unten durchgehend, seitlich ein Haar
    m = mat('#ffd68a', 1, emit=2.6 if nacht_ else 1.5)
    L = [box(x, YH - .004, .003, b - .01, .012, .03, m, 0)]
    if nacht_:
        L.append(box(x + b / 2 - .003, YH - .02, .03, .006, .02, h - .04, mat('#ffcf80', 1, emit=1.6), 0))
    L.append(streifenlicht(x, YH - .035, .024, b - .04, .02, watt, '#ffc470', (68, 0, 0)))
    if schild == 'tropfen':
        P = [(math.sin(t) * .05, -math.cos(t) * .05) for t in [k / 14 * 4.4 - 2.2 for k in range(15)]] + [(0, .1)]
        cyl(x, YH - .06, 1.6, .095, .012, mat('#fff6e2', .6), rot=(90, 0, 0)); prism(P, .012, mat('#3f8fd0', .4), (x, YH - .072, 1.59))
    else:                                                          # Stickrahmen mit Bluete
        cyl(x, YH - .052, 1.6 - .01, .11, .014, mat('#fff6e2', .9), rot=(90, 0, 0)); tube([(x + math.sin(t) * .112, YH - .06, 1.597 + math.cos(t) * .112) for t in [k / 28 * 6.283 for k in range(28)]], .009, mat('#c98746', .5), True)
        for k in range(6):
            ball(x + math.sin(k * 1.047) * .04, YH - .062, 1.6 + math.cos(k * 1.047) * .04, .024, mat('#d8566e', .9), scale=(1, .25, 1), sub=2)
        ball(x, YH - .066, 1.6, .02, mat('#f2b63c', .9), scale=(1, .3, 1), sub=2)
    return L


def wohnung(v):
    na = v == 'c'
    tp = mat(TAPETE, .9, noise=.04, noise_scale=1.3)
    box((.0 + XR + .1) / 2, YH + .101, 0, XR + .1, .2, H, tp, 0)                              # ab x 0: sonst liegt sie bei x -.1..-.08 in der Flaeche der Treppenhauswand (schwarzer Strich)
    box(XR + .1, (YV + YH) / 2, 0, .2, YH - YV + .2, H, tp, 0)
    flaechen([((.08 + i * .3, YH - .002, 1.0), (.08 + i * .3 + .14, YH - .002, 1.0), (.08 + i * .3 + .14, YH - .002, H), (.08 + i * .3, YH - .002, H)) for i in range(14)], mat(TAP2, .9))
    flaechen([((XR - .002, YV + i * .3, 1.0), (XR - .002, YV + i * .3 + .14, 1.0), (XR - .002, YV + i * .3 + .14, H), (XR - .002, YV + i * .3, H)) for i in range(15)], mat(TAP2, .9))
    tupf = []
    for i in range(14):                                            # kleine Blueten auf den Streifen
        for j in range(7):
            x, z = .08 + i * .3 + .22, 1.2 + j * .28 + (.14 if i % 2 else 0)
            tupf.append([(x + math.cos(t) * .02 * (1 if k % 2 else .5), YH - .003, z + math.sin(t) * .02 * (1 if k % 2 else .5)) for k, t in enumerate([q / 10 * 6.283 for q in range(10)])])
    flaeche(tupf, mat('#fff0d4', .9))
    w = mat('#fbeed3', .6)
    # weisse Vertaefelung zwischen den Tueren
    for a, b in ((.08, 1.8), (2.8, 3.0), (4.0, XR)):
        box((a + b) / 2, YH - .012, 0, b - a, .024, .95, w, 0); box((a + b) / 2, YH - .026, .95, b - a, .06, .05, w, .012); box((a + b) / 2, YH - .024, 0, b - a, .05, .13, w, .01)
        n = max(1, round((b - a) / .43))
        for i in range(n):
            q = (b - a) / n
            if q > .3:
                box(a + (i + .5) * q, YH - .026, .2, q - .1, .016, .66, mat('#f3e0ba', .6), .006); box(a + (i + .5) * q, YH - .03, .24, q - .18, .016, .58, w, .005)
    box(XR - .012, (YV + YH) / 2, 0, .024, YH - YV, .95, w, 0); box(XR - .026, (YV + YH) / 2, .95, .06, YH - YV, .05, w, .012); box(XR - .024, (YV + YH) / 2, 0, .05, YH - YV, .13, w, .01)
    dielen(.0, XR, YV, YH, '#c78a50')
    laeufer(1.45, 3.85, -.62, .28, '#b8485f', '#f6dcae', '#5f8fb0')
    LICHT.append(zimmertuer(2.3, '#8fbfd2', '#a8d0df', 1.6 if na else 1.2, 'tropfen', False) if not na else zimmertuer(2.3, '#8fbfd2', '#a8d0df', 0, 'tropfen', False))
    if na:
        for o in LICHT[0][:1]:
            bpy.data.objects.remove(o)
        LICHT[0] = []
    LICHT.append(zimmertuer(3.5, '#d98f86', '#e6a89f', 9 if na else 1.2, 'rahmen', na))
    # Hakenleiste mit Hutablage, Haken bei x 1.3 bleibt frei fuer die Uniform
    ho = mat('#a5662f', .5, wood=True)
    box(.95, YH - .02, 1.66, 1.42, .04, .13, ho, .012); box(.95, YH - .13, 1.93, 1.46, .26, .03, ho, .01)
    for x in (.3, 1.6):
        prism([(0, 0), (.22, 0), (0, -.14)], .025, ho, (x, YH - .02, 1.93), (0, 0, -90), .004)
    for x in (.45, .82, 1.3, 1.56):
        br = mat(MESSING, .28, .7)
        cyl(x, YH - .044, 1.7, .022, .008, br, rot=(90, 0, 0), seg=18); tube([(x, YH - .04, 1.72), (x, YH - .1, 1.7), (x, YH - .12, 1.73)], .009, br); ball(x, YH - .12, 1.738, .014, br, sub=2)
    bau(lambda: mantel('#e6b23c', '#4a6fa5', .74, .19, 1, '#fff3dc', seed=2), .45, YH - .12, 1.69)
    tube([(.82 + math.sin(t) * .05, YH - .12, 1.6 + math.cos(t) * .12) for t in [k / 14 * 6.283 for k in range(14)]], .03, mat('#d9795c', .95), True)   # Schal
    for s in (-1, 1):
        box(.82 + s * .045, YH - .12, 1.1, .075, .03, .42, mat('#d9795c', .95), .012)
        for q in range(3):
            box(.82 + s * .045, YH - .122, 1.15 + q * .12, .078, .031, .045, '#fff3dc', .008)
    # Hutablage: Korb, Hut, Schachtel, Muetze
    cyl(.42, YH - .13, 1.96, .13, .13, mat('#c99a5c', .9, noise=.3, noise_scale=30), r2=.15); ball(.38, YH - .15, 2.1, .06, mat('#8fbfd2', .9), sub=3); ball(.47, YH - .12, 2.1, .06, mat('#d8566e', .9), sub=3)
    cyl(.8, YH - .13, 1.96, .15, .015, mat('#efe0c0', .9)); cyl(.8, YH - .13, 1.97, .09, .1, mat('#efe0c0', .9), r2=.075, bevel=.02); cyl(.8, YH - .13, 1.975, .092, .025, '#d8432f')
    box(1.13, YH - .13, 1.96, .28, .2, .15, mat('#7a94c0', .8), .015); box(1.13, YH - .13, 2.08, .3, .22, .045, mat('#f2dcae', .8), .012)
    ball(1.47, YH - .14, 1.99, .11, mat('#8a5f9a', .95), scale=(1, .9, .7), sub=3); ball(1.47, YH - .14, 2.07, .03, mat('#fff3dc', 1), sub=2)
    # Schuhe auf der Matte
    box(.72, YH - .19, 0, 1.2, .3, .012, mat('#7a6a5a', 1, noise=.3, noise_scale=50), .005)
    for i, c in enumerate(('#3f7fb8', '#d8432f', '#8a5a3a', '#f2b63c')):
        for s in (0, .1):
            ball(.27 + i * .28 + s, YH - .2, .055, .066, mat(c, .6), scale=(.62, 1.5, .7), sub=3); box(.27 + i * .28 + s, YH - .2, .008, .078, .19, .022, '#fff3dc', .008)
    # Schluesselbrett innen neben der Tuer, Bild, Wandlampe
    bau(lambda: (box(0, -.012, 0, .34, .024, .2, ho, .01), [(tube([(q, -.024, .06), (q, -.05, .05)], .005, mat(MESSING, .3, .6)), tube([(q + math.sin(t) * .016, -.05, .035 + math.cos(t) * .016) for t in [k / 10 * 6.283 for k in range(10)]], .0035, mat('#c9ccd6', .3, .7), True), box(q, -.05, -.06, .012, .006, .08, mat('#c9ccd6', .3, .7), .001)) for q in (-.1, 0, .1)],
                 ball(0, -.024, .14, .03, mat('#d8432f', .8), scale=(1, .3, 1), sub=2)), .08, .92, 1.38, 90)
    if v != 'b':
        bau(lambda: bild(0, 0, 0, .56, .42, 3), .08, -1.2, 1.35, 90)
    # Fenster rechts, Kommode mit Telefon und Blumen darunter
    bau(lambda: fensterblick(.95, 1.0, na), XR, -.15, 1.2, -90)
    vo = mat('#e8a06a' if not na else '#d98f5c', .95, noise=.06)
    for s in (-1, 1):
        tuch(lambda u, q, s=s: (XR - .11 + math.sin(u * 5 * 6.283) * .025, -.15 + s * .52 + (u - .5) * .26, 1.02 + q * 1.3), 40, 6, vo)
    tube([(XR - .11, -.88, 2.34), (XR - .11, .58, 2.34)], .015, mat(MESSING, .3, .6))
    bau(lambda: (box(0, -.19, .08, .92, .36, .7, mat('#fbeed3', .6), .015), box(0, -.19, .78, .98, .4, .035, ho, .012), [box(s * .22, -.375, z, .4, .016, .29, mat('#f3e0ba', .6), .008) for s in (-1, 1) for z in (.13, .45)],
                 [ball(s * .22, -.392, z, .016, mat(MESSING, .3, .6), sub=2) for s in (-1, 1) for z in (.28, .6)], [box(s * .4, -.19 + q * .13, 0, .05, .05, .09, ho, .008) for s in (-1, 1) for q in (-1, 1)]), XR, -.15, 0, -90)
    cyl(XR - .22, -.38, .815, .05, .12, mat('#d98f86', .5), r2=.065, bevel=.01)
    for i, c in enumerate(('#ffffff', '#d8566e', '#f2b63c', '#8fbfd2', '#ffffff')):
        a = i * 1.26
        x, y = XR - .22 + math.cos(a) * .06, -.38 + math.sin(a) * .06
        tube([(XR - .22, -.38, .92), (x, y, 1.06 + .02 * (i % 2))], .005, '#5f8f6a'); ball(x, y, 1.08 + .02 * (i % 2), .035, mat(c, .8), scale=(1, 1, .7), sub=2)
    box(XR - .2, .05, .815, .16, .2, .06, mat('#4a5f8a', .4), .02); tube([(XR - .2, -.06, .9), (XR - .2, -.04, .915), (XR - .2, .14, .915), (XR - .2, .16, .9)], .02, mat('#4a5f8a', .4))
    # Topfpflanze in der Ecke rechts hinten (bleibt klein, Blaugruen)
    bau(lambda: plant(0, 0, .62, '#d9795c', '#5a9a80'), 4.02, 1.2)


def trennwand(v):
    s = v == 'b'
    cr, tp = mat(CREME, .9, noise=.04, noise_scale=1.3), mat(TAPETE, .9, noise=.04, noise_scale=1.3)
    vorn = []
    for x, m in ((-.04, cr), (.04, tp)):
        kiste(x, (TY1 + YH + .06) / 2, 0, .08, YH + .06 - TY1, H, m, 0)                                    # hinter der Tuer
        kiste(x, ((-.02 if s else TY0) + TY1) / 2, TZ, .08, TY1 - (-.02 if s else TY0), H - TZ, m, 0)
        if not s:
            vorn.append(kiste(x, (TY0 - 2.0) / 2, 0, .08, 2.0 + TY0, H, m, 0))
    alt = neu(lambda: sockel([(TY1 + .11, 0, YH, 0)] + ([] if s else [(-2.0, 0, TY0 - .11, 0)]), -.08, -1, 'y'))
    w = mat('#fbeed3', .6)
    for a, b in [(TY1 + .11, YH)] + ([] if s else [(-2.0, TY0 - .11)]):
        vorn += [box(.092, (a + b) / 2, 0, .024, b - a, .95, w, 0), box(.106, (a + b) / 2, .95, .06, b - a, .05, w, .012), box(.104, (a + b) / 2, 0, .05, b - a, .13, w, .01)]
        for x, z in ((-.095, 1.0),):
            vorn.append(box(x, (a + b) / 2, z, .03, b - a, .03, mat(LEISTE, .55), .008))
    if not s:
        vorn.append(kiste(0, -2.004, 0, .16, .01, H, mat(SCHNITT, .8), 0))
        licht_durch(vorn + alt)
    else:                                                                                   # Schnittflaeche der Wand ueber der Tuer
        kiste(0, -.026, TZ + .1, .162, .012, H - TZ - .1, mat(SCHNITT, .8), 0)
        kiste(0, -.031, TZ - .004, .224, .014, .114, mat(SCHNITT, .8), 0)
    zarge(.08, s)


def bauen(v):
    global LICHT
    reset(10); fein(); LICHT = []
    bpy.context.scene.cycles.max_bounces = 6
    treppenhaus(v); wohnung(v); trennwand(v)
    if v == 'd':
        BLATT = bau(lambda: tuerblatt())
        T = Matrix.Translation((0, TY1, 0)) @ Matrix.Rotation(math.radians(98), 4, 'Z') @ Matrix.Translation((0, -TY1, 0))
        for o in BLATT:
            o.matrix_basis = T @ o.matrix_basis
    else:
        tuerblatt(v == 'b')
    if v in 'ab':
        light_room(sun=(48, 0, -26), power=2.1, ambient=.62, fill=50, h=3.4, y=-1.6)
        point(-.9, .2, 2.6, 14, '#fff0d8', .3)
        point(2.4, -.2, 2.6, 16, '#ffd9a0', .3)
    elif v == 'c':
        light_room()
        nacht(mond=.9, himmel=('#2a3b8c', '#4055ac'), amb=.6, rot=(50, 0, 32))
        LICHT[1] += neu(lambda: point(3.5, 1.1, .1, 1.6, '#ffc470', .06))
    else:
        light_room(sun=(48, 0, -26), power=.6, ambient=.4, fill=16, h=3.4, y=-1.6)
        o = streifenlicht(1.5, .0, 1.7, .9, 1.7, 150, '#ffd594', (0, 78, 0))
        point(1.7, -.3, 2.4, 60, '#ffd08a', .2)


ANK = {'podest': (-.62, 0, 0), 'matte': (-.42, -.02, 0), 'klinke': (-.08, -.36, 1.05), 'schlitz': (0, 0, .95), 'mama': (.62, .05, 0), 'uniform': (1.3, 1.35, 0), 'bad': (2.3, 1.3, 0), 'zimmer': (3.5, 1.3, 0), 'nachts': (3.05, .85, 0), 'stufe': (-1.9, 0, 0), 'treppab': (-3.3, 0, -.9)}
for v in 'abcd':
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    bauen(v)
    camera((0, -4.3, 1.15) if v in 'ab' else (1.4, -3.0, 1.4) if v == 'c' else (-2.5, -2.2, 1.45), (0, .1, .95) if v in 'ab' else (3.2, .9, .8) if v == 'c' else (-.2, .1, 1.05), 29)
    render('e10_tuer', v, ANK, exposure=.0 if v != 'c' else .1)
