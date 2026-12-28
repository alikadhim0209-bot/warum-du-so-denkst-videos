"""Folge 10: euer Treppenhaus im Mehrfamilienhaus. Umbau von sets/treppe.py (gleiche Treppe), nur Ansicht a.
Welt: x -4.1..4.4, Rueckwand y 1.2, offen nach -y. Links in der Stirnwand (x -4.1) die Haustuer (y -.17..+.77, Mitte .3), petrolblau, steht handbreit offen; dahinter Gehweg und Morgenhimmel.
Unten Fliesenboden x -4.1..-.8 (z 0), sechs Briefkaesten. Treppe Fuss x -.75, 10 Stufen je .18 hoch, .29 tief, y .08..1.2; Podest x 2.15..4.4, z 1.8.
Rechts in der Stirnwand (x 4.4) eure Wohnungstuer (y .1..1.05, Mitte .6; gleiche Tuer wie in e10_tuer), Schlitz Mitte (4.4, .6, 2.75), Klinke (4.32, .24, 2.85).
Die Haustuer ist als 3D-Blatt da; HAUSTUER = Winkel in Grad (0 zu, 14 = handbreit offen, 95 = auf). Fahrten t_hausoffen, t_hauszu zeigen die anderen Stellungen. Standorte: sets/fahrten/e10_treppe.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e10_g1hilfe import *

XL, XR, B, H = -4.1, 4.4, 1.2, 4.9
N, RUN, RISE, SX = 10, .29, .18, -.75
TOP, LX, SW = N * RISE, SX + N * RUN, 1.12
YF = B - SW                                                        # Vorderkante der Treppe
HY0, HY1, HT = -.17, .77, 2.12                                     # Haustuer
TYM = .575 + .025                                                  # Wohnungstuer: y = Tuerkoordinate + TYM (Schlitz bei y .6)
creme, tr = None, None


def huelle():
    global creme, tr
    creme, tr = mat(CREME, .9, noise=.04, noise_scale=1.3), mat(LEISTE, .55)
    box((XL + XR) / 2, B + .1, 0, XR - XL + .4, .2, H, creme, 0)
    # linke Stirnwand mit Haustuer, rechte mit Wohnungstuer
    wand(-3.4, B + .1, XL, H, creme, [(HY0, HY1, 0, HT)], t=-.18, achse='y')
    wand(-3.4, B + .1, XR, H, creme, [(TY0 + TYM, TY1 + TYM, TOP, TOP + TZ)], t=.16, achse='y')
    # Boeden: Fliesenteppich unten links, sonst ruhige Platten
    musterboden(XL, -.8, -1.68, YF + 1.12, .36)
    plattenboden(-.8, XR, -3.4, .1, .3); plattenboden(XL, -.8, -3.4, -1.68, .3)
    # Sockel unten, an der Treppe schraeg, oben
    sockel([(XL, 0, SX, 0), (SX, 0, LX, TOP), (LX, TOP, XR, TOP)], B, -1)
    sockel([(-3.4, 0, HY0 - .12, 0), (HY1 + .12, 0, B, 0)], XL, 1, 'y')
    sockel([(-3.4, 0, .02, 0)], XR, -1, 'y')
    box(XR - .012, -1.7, 1.0, .03, 3.4, .03, tr, .008)


def treppe_bau():
    st, st2 = mat('#c98746', .45, wood=True), mat('#fff0d2', .6)
    for i in range(1, N + 1):
        x0, z, last = SX + (i - 1) * RUN, i * RISE, i == N
        if not last:
            box(x0 + RUN / 2, B - SW / 2, 0, RUN, SW - .04, z - .04, st2, 0)
            box(x0 + RUN / 2 - .02, B - SW / 2, z - .045, RUN + .05, SW + .04, .045, st, .018)
    box((LX + XR) / 2, B - SW / 2, TOP - .3, XR - LX, SW - .04, .27, st2, 0)
    box(LX - .0, B - SW / 2, TOP - .045, .12, SW + .04, .0465, st, .016)
    plattenboden(LX + .05, XR, YF + .02, B, .3, TOP + .001)
    box((LX + XR) / 2, YF, TOP - .045, XR - LX, .05, .05, st, .012)
    # Wange, Kassetten und Kellertuer unter der Treppe
    sk = mat('#f0dcb4', .7, noise=.04)
    prism([(SX, 0), (XR, 0), (XR, TOP - .05), (LX, TOP - .05), (LX, TOP - RISE), (SX + .02, 0)], .05, sk, (0, YF + .03, 0))
    prism([(SX - .04, 0), (SX + .16, 0), (LX + .05, TOP - .22), (XR, TOP - .22), (XR, TOP - .03), (LX - .03, TOP - .03), (SX - .02, RISE - .06)], .05, mat('#c98746', .5, wood=True), (0, YF - .005, 0), bevel=.01)
    box((SX + .5 + XR) / 2, YF - .01, 0, XR - SX - .5, .05, .13, tr, .012)
    pn, pnf = mat('#e6cb98', .7), mat('#fff0d2', .6)

    def kass(pts):
        c = (sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts))
        prism(pts, .02, pnf, (0, YF - .008, 0), bevel=.008)
        prism([(c[0] + (p[0] - c[0]) * .86, c[1] + (p[1] - c[1]) * .86) for p in pts], .02, pn, (0, YF - .014, 0), bevel=.006)
    sl = lambda x: (x - SX) * RISE / RUN - .3
    kass([(.12, .19), (.7, .19), (.7, sl(.7))]); kass([(.82, .19), (1.36, .19), (1.36, sl(1.36)), (.82, sl(.82))])
    kass([(2.5, .2), (3.05, .2), (3.05, 1.48), (2.5, 1.48)]); kass([(3.15, .2), (3.7, .2), (3.7, 1.48), (3.15, 1.48)]); kass([(3.8, .2), (4.3, .2), (4.3, 1.48), (3.8, 1.48)])
    prism([(1.5, .02), (2.36, .02), (2.36, 1.52), (1.5, min(1.52, sl(1.5) + .05))], .05, mat(F_PETROL, .6), (0, YF - .012, 0), bevel=.012)
    prism([(1.6, .14), (2.26, .14), (2.26, 1.42), (1.6, sl(1.6) - .06)], .02, mat('#4a8aa0', .6), (0, YF - .04, 0), bevel=.006)
    ball(2.27, YF - .075, .8, .03, mat(MESSING, .3, .6), sub=3)
    # Gelaender
    rw, gs = mat('#a5602c', .4, wood=True), mat('#fff3dc', .5)

    def pfosten(x, z, h):
        box(x, YF + .03, z, .11, .11, h, rw, .02); box(x, YF + .03, z + h, .15, .15, .04, rw, .012); ball(x, YF + .03, z + h + .09, .065, rw, sub=3)
    pfosten(SX - .06, 0, 1.06); pfosten(LX + .06, TOP, .84)
    for i in range(1, N):
        for f in (.22, .72):
            x = SX + (i - 1 + f) * RUN
            cyl(x, YF + .03, i * RISE, .018, .97 + (x - SX + .06) * (TOP - .17) / (LX - SX + .12) - i * RISE - .02, gs, seg=12)
    tube([(SX - .06, YF + .03, .97), (LX + .06, YF + .03, TOP + .8)], .038, rw)
    x = LX + .22
    while x < XR - .02:
        cyl(x, YF + .03, TOP, .018, .78, gs, seg=12)
        x += .15
    tube([(LX + .06, YF + .03, TOP + .8), (XR, YF + .03, TOP + .8)], .038, rw)
    tube([(SX - .2, B - .07, .9), (SX + .1, B - .07, .98), (LX + .02, B - .07, TOP + .88), (LX + .25, B - .07, TOP + .9)], .022, rw)       # Handlauf an der Wand
    for x in (0, 1.0, 2.0):
        z = .9 + (x - SX) * RISE / RUN
        tube([(x, B - .07, z), (x, B, z - .03)], .01, mat(MESSING, .3, .6))


HAUSBLATT = []
PFLANZE = []                                                       # steht hinter der offenen Tuer, ein Blatt stach durch


def haustuer(winkel):
    """Haustuer, Angel hinten (y .77), klappt nach innen (+x)."""
    for o in HAUSBLATT:
        bpy.data.objects.remove(o)
    HAUSBLATT.clear()
    for o in PFLANZE:
        o.hide_render = winkel > 60
    b, m, m2 = HY1 - HY0 - .02, mat('#2c6076', .5, noise=.03), mat('#3f7f98', .5)

    def blatt():                                                   # Ebene x 0, Angel bei y 0, Blatt nach -y
        for y0, y1, z0, z1 in ((-b, 0, .015, 1.08), (-b, 0, 1.92, HT - .015), (-b, -b + .17, 1.08, 1.92), (-.17, 0, 1.08, 1.92)):
            box(0, (y0 + y1) / 2, z0, .056, y1 - y0, z1 - z0, m, 0)
        g = mat('#d9eef8', .12, emit=.55)
        box(0, -b / 2, 1.08, .014, b - .34, .84, g, 0)
        for s in (-1, 1):
            box(s * .03, -b / 2, 1.46, .016, b - .34, .045, m2, .005); box(s * .03, -b / 2, 1.08, .0184, .045, .84, m2, .005)   # Tiefen gestaffelt: gleiche Ebenen wurden bei geschlossener Tuer schwarz
            for z0, z1, y0, y1, tf in ((1.04, 1.085, -b + .14, -.14, .0208), (1.915, 1.96, -b + .14, -.14, .0208), (1.04, 1.96, -b + .13, -b + .175, .0232), (1.04, 1.96, -.175, -.13, .0232)):
                box(s * .03, (y0 + y1) / 2, z0, tf, y1 - y0, z1 - z0, m2, .005)
            for y0 in (-b + .1, -b / 2 + .04):
                box(s * .028, y0 + (b / 2 - .14) / 2, .2, .016, b / 2 - .14, .62, m2, .007); box(s * .034, y0 + (b / 2 - .14) / 2, .25, .014, b / 2 - .24, .52, m, .006)
            br = mat(MESSING, .28, .7)
            box(s * .034, -b + .075, .9, .012, .05, .24, br, .005); tube([(s * .04, -b + .075, 1.02), (s * .09, -b + .08, 1.02), (s * .095, -b + .2, 1.02)], .014, br)
        box(.03, -b / 2, .03, .02, b - .06, .09, mat(MESSING, .35, .6), .004)
    HAUSBLATT.extend(bau(blatt, XL - .03, HY1 - .01, 0, winkel))


def draussen():
    """Was man durch die Haustuer sieht: Stufe, Gehweg, Hecke, Himmel."""
    box(XL - 1.6, .3, -.12, 3.2, 7, .1, mat('#d9c7a8', .9, noise=.1), 0); box(XL - .3, .3, -.05, .5, 1.3, .045, mat('#c9b490', .9), .01)
    box(XL - 5.2, .3, -.2, 4, 12, .1, mat('#8b8fa0', .9), 0)
    o = box(XL - 9, .3, -2, .05, 16, 9, verlauf([(0, '#fdeccb'), (.35, '#dff0fa'), (1, '#8ccdf5')], 1.0), 0)
    licht_egal(o)
    licht_egal(neu(lambda: (house(XL - 7.4, 2.6, 3.4, 2, 3.4, '#f0b48a', '#b5533a', 90, 2, 2, False), house(XL - 7.4, -1.6, 3.4, 2, 3.0, '#a9c4dc', '#a5533a', 90, 2, 2, False))))


def ausstattung():
    # Rahmen der Haustuer, Oberlicht, Abtreter
    for y in (HY0 - .05, HY1 + .05):
        box(XL + .012, y, 0, .04, .11, HT + .1, tr, .01)
    box(XL + .012, (HY0 + HY1) / 2, HT, .044, HY1 - HY0 + .21, .11, tr, .01)
    kiste(XL - .09, HY1 + .008, 0, .18, .024, HT, tr, 0); kiste(XL - .09, HY0 - .008, 0, .18, .024, HT, tr, 0); kiste(XL - .09, (HY0 + HY1) / 2, HT - .004, .18, HY1 - HY0, .024, tr, 0)
    box(XL - .02, (HY0 + HY1) / 2, -.02, .3, HY1 - HY0, .024, mat('#8a7a66', .6), .005)
    box(XL + .02, .3, 2.42, .03, .9, .5, tr, .01); box(XL + .036, .3, 2.46, .006, .82, .42, verlauf([(0, '#e8f5fd'), (1, '#8ccdf5')], .9), 0)     # Oberlicht
    for q in (-.14, .14):
        box(XL + .04, .3 + q, 2.44, .012, .03, .46, tr, .004)
    # sechs Briefkaesten an der Rueckwand
    box(-2.45, B - .07, 1.08, 1.22, .1, .82, mat('#a5662f', .5, wood=True), .012)
    for i, c in enumerate(('#d9795c', '#f2b63c', '#5f8fb0', '#d98f86', '#e8a24a', '#8a7fb0')):
        x, z = -2.45 + (i % 3 - 1) * .385, 1.12 + (i // 3) * .38
        box(x, B - .13, z, .36, .04, .35, mat(c, .5), .01); box(x, B - .152, z + .25, .22, .008, .03, '#2a2430', .002); box(x, B - .156, z + .285, .25, .014, .022, mat(MESSING, .3, .6), .003)
        box(x - .06, B - .152, z + .13, .15, .006, .06, '#fffaf0', .002); cyl(x + .11, B - .154, z + .1, .013, .008, mat(MESSING, .3, .6), rot=(90, 0, 0), seg=14)
    box(-2.95, B - .158, 1.76, .16, .1, .005, '#fffaf0', 0, 8)                                             # ein Brief schaut heraus
    # Aushangbrett, Heizkoerper, Schirmstaender, Pflanze, Kinderroller
    bau(lambda: (box(0, -.012, 0, .62, .024, .46, mat('#a5662f', .5, wood=True), .012), box(0, -.02, .035, .55, .02, .39, mat('#d8b07a', .95, noise=.2, noise_scale=40), 0),
                 [(box(q, -.034, z, w_, .004, h_, mat(c, .9), .001, 0), ball(q, -.04, z + h_ - .02, .011, mat('#d9604a', .4), sub=2)) for q, z, w_, h_, c in ((-.16, .1, .17, .25, '#fffaf0'), (.05, .2, .15, .17, '#cfe0ec'), (.19, .08, .13, .19, '#ffe3a8'), (.04, .07, .12, .1, '#f6c9bd'))]), -1.33, B, 1.28)
    for i in range(7):
        box(-2.9 + i * .13, B - .09, .14, .1, .08, .62, mat('#fbeed3', .5), .03)
    tube([(-2.98, B - .09, .2), (-2.02, B - .09, .2)], .02, mat('#fbeed3', .5)); tube([(-2.98, B - .09, .7), (-2.02, B - .09, .7)], .02, mat('#fbeed3', .5))
    PFLANZE.extend(bau(lambda: plant(0, 0, .85, '#d9795c', '#5a9a80'), -3.72, .98))
    cyl(-1.62, 1.0, 0, .1, .4, mat('#e8c98a', .5), r2=.12)
    for a, c in ((-6, '#d8432f'), (7, '#f2b63c')):
        cyl(-1.62 + a * .004, 1.0, .2, .033, .5, mat(c), rot=(0, a, 0), r2=.018); tube([(-1.62 + a * .009, 1.0, .68), (-1.62 + a * .011, 1.0, .82), (-1.58 + a * .013, 1.0, .86), (-1.55 + a * .012, 1.0, .81)], .011, '#8a4b2d')
    # Fenster und Bilder die Treppe hinauf (Landschaften, keine Leute)
    bau(lambda: fensterblick(1.0, 1.25), .1, B, 2.35)
    bild(1.28, B, 2.75, .46, .6, 0); bild(1.92, B, 3.1, .42, .5, 2)
    # Podest: Klingel mit leerem Schild neben der Tuer, Lampe, Fussmatte
    z = TOP
    box(3.98, B - .012, z + 1.3, .2, .024, .16, mat(MESSING, .3, .6), .01); box(3.955, B - .027, z + 1.335, .11, .008, .085, '#fffaf0', .004); cyl(4.048, B - .034, z + 1.36, .016, .016, mat('#d9604a', .4), rot=(90, 0, 0), seg=18)
    bild(3.2, B, z + 1.36, .4, .52, 1)
    for x, zz in ((2.72, z + 2.02), (-1.75, 2.35)):
        cyl(x, B - .1, zz + .1, .09, .02, mat(MESSING, .3, .6)); ball(x, B - .1, zz, .105, mat('#fff1cc', .5, emit=.9), sub=3); tube([(x, B, zz + .18), (x, B - .1, zz + .18), (x, B - .1, zz + .11)], .012, mat(MESSING, .3, .6))
    bau(lambda: (box(0, 0, 0, .46, .7, .022, mat('#a9713c', 1, noise=.35, noise_scale=60), .008), box(0, 0, .004, .37, .61, .022, mat('#c98d50', 1, noise=.3, noise_scale=60), .004),
                 [box(q * .095, 0, .008, .028, .54, .022, mat('#7f4f2a', 1, noise=.3, noise_scale=60), .003) for q in (-1, 0, 1)]), 4.02, .6, z + .003)
    bau(lambda: (zarge(.0), tuerblatt()), XR + .012, TYM, z)
    box(XR + .5, .6, z, .6, 1.4, 2.4, mat('#e8a86a', .9), 0)                                               # dahinter nichts Offenes
    # rechte Stirnwand vorn und Erdgeschoss: Bild, Lampe, Fahrrad, Roller-Ecke, Bilder links
    bau(lambda: bild(0, 0, 0, .7, .54, 3), XR, -.95, z + 1.2, -90); bau(lambda: bild(0, 0, 0, .4, .5, 0), XR, -1.8, z + 1.25, -90)
    bau(lambda: bild(0, 0, 0, .62, .46, 2), XL, -1.05, 1.42, 90)
    bau(lambda: fahrrad(), 3.05, YF - .3, 0, 0, 1.0, (-7, 0))
    box(4.05, -.6, 0, .5, .5, .42, mat('#c98746', .5, wood=True), .02); box(4.05, -.6, .42, .42, .4, .22, mat('#5f8fb0', .8), .03)
    # Deckenstuck, nur Kamera
    licht_egal(box((XL + XR) / 2, -1.2, H - .02, XR - XL + .4, 5.2, .1, mat('#fff3dc'), 0)); box((XL + XR) / 2, B - .04, H - .16, XR - XL, .08, .14, tr, .03)


reset(10); fein()
bpy.context.scene.cycles.max_bounces = 6
huelle(); treppe_bau(); draussen(); ausstattung(); haustuer(14)
light_room(sun=(50, 0, -28), power=2.1, ambient=.58, fill=60, h=4.6, y=-1.5)
point(-1.75, -.1, 3.0, 20, '#fff0d8', .3); point(3.0, -.4, 4.2, 14, '#fff0d8', .3)
streifenlicht(XL - .5, .1, 1.5, .8, 1.6, 40, '#ffe2b0', (0, -70, 0))
ANK = {'du': (2.75, .5, TOP), 'mama': (3.65, .5, TOP), 'rohrbach': (-2.9, .1, 0), 'haustuer': (XL, .3, 0), 'schlitz': (XR, .6, TOP + .95), 'klinke': (XR - .08, .24, TOP + 1.05), 'briefkasten': (-2.45, 1.0, 0), 'unten': (-1.25, -.35, 0),
       'treppe1': (2.1, .3, 2.3), 'treppe2': (-.7, .3, .6), 'treppe3': (-4.0, .3, .8)}
for i in range(1, N):
    ANK['stufe%d' % i] = (SX + (i - .5) * RUN, YF + .5, i * RISE)
camera((-1.2, -5.4, 1.9), (.5, .6, 1.5), 25)
render('e10_treppe', 'a', ANK, exposure=-.1)
