"""Haus von Herrn Petersen innen (Folge 4): ein Modell, Haustuer -> Flur -> Kuechentuer -> Tisch liegen auf einer Achse (x = 0).
Kueche  x -2.4..2.8, y -1.5..2.3 (Strasse liegt bei -y, das Kuechenfenster ist in der Vorderwand rechts vom Flur).
Flur    x -.95...95, y -4.5..-1.62.   Haustuer y = -4.5, Kuechentuer y = -1.5.
Ansichten: a = Kueche Tag (Blick nach hinten: Tisch, Herd, Schrank)   e = Kueche Tag (Blick zum Fenster, Spuele)
           b = Kueche Nacht (Blick zum Fenster, draussen brennt die Lampe)   n = Kueche Nacht (Blick nach hinten)
           c = Flur Tag (aus der Kueche zur Haustuer)   d = Blick von der Haustuer bis in die Kueche (Abendsonne)
Die Stuehle, Tassen, Koffer und Gluehbirne sind Requisiten: ep04-strasse/shots3d/_petersen.js"""
from bl import *
from bl import _sun, _world

reset(44)


# ---------- kleine Helfer ----------
class cap:
    def __enter__(self):
        self.a = set(bpy.data.objects)
        self.o = []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def group(fn, x, y, z=0, rot=0, s=1.0):
    with cap() as c:
        fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler, e.scale = (x, y, z), (0, 0, math.radians(rot)), (s, s, s)
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o


def holz(c, axis='x', rough=.6):
    """Maserung laengs der Achse x, y oder z."""
    if axis == 'x':
        return mat(c, rough, wood=True)
    m = mat(c, rough + (.001 if axis == 'z' else .002), wood=True)
    for n in m.node_tree.nodes:
        if n.type == 'MAPPING':
            n.inputs['Scale'].default_value = (9, 9, 1) if axis == 'z' else (9, 1, 9)
    return m


WAENDE = []


def wandteil(o):
    """Waende und Decke lassen das Licht durch (nachts per licht() abgeschaltet), sonst waere der Raum dunkel."""
    o.visible_shadow = o.visible_diffuse = False
    WAENDE.append(o)
    return o


def wand(richtung, u0, u1, v, h, m, holes=(), t=.12):
    """Wand laengs x (richtung 'x', bei y = v .. v+t) oder laengs y ('y', bei x = v .. v+t) mit Loechern (u0, u1, z0, z1)."""
    def b(a, c, z0, z1):
        if c - a < .001 or z1 - z0 < .001:
            return
        if richtung == 'x':
            wandteil(box((a + c) / 2, v + t / 2, z0, c - a, abs(t), z1 - z0, m, 0))
        else:
            wandteil(box(v + t / 2, (a + c) / 2, z0, abs(t), c - a, z1 - z0, m, 0))
    x = u0
    for a, c, z0, z1 in sorted(holes):
        b(x, a, 0, h)
        b(a, c, 0, z0)
        b(a, c, z1, h)
        x = c
    b(x, u1, 0, h)


PH_ = .98                                       # Hoehe der Vertaefelung
BLAU, BLAU2, BLAU3 = '#5f8fae', '#6d9dbb', '#4d7c9b'


def taefel(richtung, u0, u1, v, nach):
    """Seeblaue Bretter an der Wandflaeche v; nach = +1/-1: Richtung in den Raum."""
    n = max(1, round((u1 - u0) / .17))
    w = (u1 - u0) / n
    P = (lambda u, d, z, a, b_, c, m, bev: box(u, v + nach * d, z, a, b_, c, m, bev)) if richtung == 'x' else (lambda u, d, z, a, b_, c, m, bev: box(v + nach * d, u, z, b_, a, c, m, bev))
    for i in range(n):
        P(u0 + (i + .5) * w, .011, .1, w - .009, .022, PH_ - .1, holz((BLAU, BLAU, BLAU2)[i % 3], 'z', .55), .006)
    P((u0 + u1) / 2, .004, .05, u1 - u0, .008, PH_ - .06, mat(BLAU3, .7), 0)
    P((u0 + u1) / 2, .024, PH_ - .005, u1 - u0, .06, .045, mat('#79a9c5', .5), .012)
    P((u0 + u1) / 2, .02, 0, u1 - u0, .04, .13, mat(BLAU3, .55), .01)


BRASS = mat('#e2ab3c', .3, .7)
CREME = mat('#fbf1dc', .5)
TISCHH = '#c98f52'
CH = mat('#c9d3dc', .2, .8)
EMAILLE = mat('#fbf7ec', .22)
EBLAU = mat('#2f5f9a', .3)

H = 2.65
KL, KR, KV, KH = -2.4, 2.8, -1.5, 2.3             # Kueche links, rechts, vorn, hinten
FB, FV, FH = .95, -4.5, -1.62                     # Flur: halbe Breite, vorn, hinten
GELB = mat('#f3dfa6', noise=.045, noise_scale=1.5)
FLURF = mat('#b9d0d6', noise=.045, noise_scale=1.5)
FX, FW, FZ, FHH = 1.86, 1.2, 1.1, 1.12            # Kuechenfenster
TW = .56                                         # halbe Breite der Kuechentuer
HW = .5                                          # halbe Breite der Haustuer
G = {}

# ---------- Boden, Decke ----------
for i in range(22):
    c = random.choice(('#b9814d', '#b9814d', '#af7844', '#c18a56', '#b37d49'))
    box(-2.31 + i * .24, .34, -.06, .233, 3.96, .06, holz(c, 'y', .62), .004)
for i in range(8):
    c = random.choice(('#b9814d', '#af7844', '#c18a56', '#b37d49'))
    box(-.84 + i * .24, -3.1, -.06, .233, 2.9, .06, holz(c, 'y', .62), .004)
box(.2, .4, -.1, 5.3, 4.1, .05, '#5a3a22', 0)
box(0, -3.1, -.1, 1.95, 3.0, .05, '#5a3a22', 0)
box(0, -1.56, -.05, 2 * TW, .14, .058, holz('#a06a3a'), .006)
with cap() as _g:
    wandteil(box(.2, .4, H, 5.6, 4.2, .1, '#fbf0d4', 0))
    for y in (-.55, 1.55):                        # Deckenbalken
        wandteil(box(.2, y, H - .13, 5.2, .15, .13, holz('#c58a50'), .012))
G['decke'] = _g.o
with cap() as _g:
    wandteil(box(0, -3.06, H, 2.1, 3.1, .1, '#eaf1f0', 0))
G['flurdecke'] = _g.o

# ================================================================ Kueche: Rueckwand
with cap() as _g:
    BX, BZ, BR = -.02, 1.78, .25                   # Bullauge
    wand('x', KL - .12, KR + .12, KH, H, GELB, [(BX - BR, BX + BR, BZ - BR, BZ + BR)])
    ring = []                                      # Zwickel zwischen Loch (Quadrat) und Rund
    for sx in (-1, 1):
        for sz in (-1, 1):
            pts = [(sx * BR, sz * BR)] + [(sx * BR * math.cos(a * math.pi / 16), sz * BR * math.sin(a * math.pi / 16)) for a in range(0, 9)]
            wandteil(prism(pts, .12, GELB, (BX, KH + .06, BZ)))
    taefel('x', KL, KR, KH, -1)
    box(.2, KH - .03, H - .09, 5.2, .06, .09, CREME, .015)
    tube([(BX + (BR + .015) * math.cos(a * math.pi / 24), KH - .02, BZ + (BR + .015) * math.sin(a * math.pi / 24)) for a in range(48)], .042, BRASS, cyclic=True)
    for a in range(8):
        ball(BX + (BR + .018) * math.cos(a * math.pi / 4 + .39), KH - .062, BZ + (BR + .018) * math.sin(a * math.pi / 4 + .39), .014, mat('#c98a2a', .3, .7), sub=2)
    # Bord mit Modellschiff unter dem Bullauge
    box(0, KH - .1, 1.17, 1.02, .2, .035, holz('#b8763f'), .01)
    for sx in (-1, 1):
        prism([(0, 0), (.15, 0), (.13, -.03), (.03, -.14), (0, -.14)], .025, holz('#a4672f', 'z'), (sx * .4, KH - .03, 1.17), (0, 0, -90), bevel=.004)


def schiff():
    """Zweimaster, Bug nach -x."""
    rumpf = holz('#9c5a30')
    prism([(-.2, .085), (-.15, .02), (-.09, 0), (.12, 0), (.165, .03), (.175, .1), (.1, .072), (-.08, .066)], .072, rumpf, (0, 0, .03), bevel=.014)
    prism([(-.196, .087), (-.18, .062), (.17, .072), (.176, .1), (.1, .078), (-.08, .073)], .08, mat('#fbf1dc', .6), (0, 0, .03), bevel=.004)
    box(.13, 0, .1, .07, .05, .035, rumpf, .006)
    for sx in (-.09, .1):
        box(sx, 0, 0, .025, .09, .04, holz('#7a4526'), .005)
    mw = holz('#7a4526', 'z')
    for x, h in ((-.06, .33), (.07, .29)):
        cyl(x, 0, .09, .006, h, mw, r2=.004, seg=8)
    cyl(-.24, 0, .1, .004, .13, mw, rot=(0, 62, 0), seg=8)
    se = mat('#fff6e4', .95)
    for x, z, w, h in ((-.06, .15, .13, .11), (-.06, .275, .1, .085), (.07, .14, .125, .11), (.07, .262, .09, .075)):
        o = prism([(-w / 2, 0), (w / 2, 0), (w * .42, h), (-w * .42, h)], .006, se, (x - .012, -.014, z), (0, 0, 14))
    prism([(0, 0), (.13, .03), (.125, .2)], .004, se, (-.27, 0, .13))
    prism([(0, 0), (.09, 0), (0, .13)], .004, se, (.09, 0, .125))
    prism([(0, 0), (.05, .012), (0, .024)], .003, mat('#d9573f', .9), (-.06, 0, .415))


with cap() as _h:
    group(schiff, -.04, KH - .1, 1.205, -6, 1.18)
    # Muschel, Kompass
    ball(.33, KH - .1, 1.23, .038, mat('#f3cdb0', .5), (1.2, .8, .8), sub=3)
    for k in range(3):
        ball(.35 + k * .022, KH - .1, 1.232 + k * .008, .026 - k * .006, mat('#f8ddc4', .5), sub=2)
    cyl(-.42, KH - .1, 1.205, .036, .05, BRASS, bevel=.006)
    cyl(-.42, KH - .1, 1.255, .031, .004, mat('#fbf7ec', .3))
    # Barometer
    X, Z = .66, 1.72
    cyl(X, KH - .03, Z - .025, .13, .05, holz('#8a4b24'), rot=(90, 0, 0), bevel=.012)
    cyl(X, KH - .055, Z - .01, .102, .02, BRASS, rot=(90, 0, 0), bevel=.004)
    cyl(X, KH - .062, Z - .008, .09, .016, mat('#fffaf0', .3), rot=(90, 0, 0))
    for a in range(9):
        q = math.radians(-120 + a * 30)
        box(X + .072 * math.sin(q), KH - .072, Z + .072 * math.cos(q) - .007, .005, .004, .014, '#2f3550', 0)
    o = box(X + .014, KH - .076, Z - .02, .007, .004, .085, '#d9573f', 0); o.rotation_euler = (0, math.radians(32), 0)
    ball(X, KH - .076, Z, .011, BRASS, sub=2)
    # Seekarte ueber dem Schrank
    X, Z, W_, H_ = -1.52, 1.72, 1.02, .68
    box(X, KH - .02, Z, W_, .04, H_, holz('#8a4b24'), .012)
    box(X, KH - .043, Z + .04, W_ - .08, .01, H_ - .08, '#f7ecd0', 0)
    box(X, KH - .048, Z + .06, W_ - .12, .008, H_ - .12, '#a9d3df', 0)
    k1, k2 = mat('#ecd9a0', .9), mat('#d8c486', .9)
    prism([(-.45, 0), (-.45, .34), (-.36, .4), (-.3, .32), (-.22, .33), (-.2, .22), (-.1, .2), (-.12, .1), (-.02, .07), (.02, 0)], .008, k1, (X, KH - .05, Z + .06))
    prism([(-.45, 0), (-.45, .2), (-.34, .18), (-.26, .1), (-.16, .07), (-.12, 0)], .008, k2, (X, KH - .054, Z + .06))
    prism([(.45, .56), (.45, .3), (.36, .32), (.33, .42), (.24, .45), (.2, .56)], .008, k1, (X, KH - .05, Z + .06))
    for x, z, r in ((.12, .3, .035), (.2, .24, .022), (.06, .4, .018)):
        o = ball(X + x, KH - .053, Z + z, r, k1, (1.3, .15, .8), sub=3)
    for i in range(4):
        box(X, KH - .0535, Z + .16 + i * .12, W_ - .13, .003, .003, '#7fb3c4', 0)
        box(X - .3 + i * .2, KH - .0535, Z + .062, .003, .003, H_ - .124, '#7fb3c4', 0)
    pts = [(-.12, .13), (.0, .2), (.1, .17), (.27, .27), (.28, .38)]
    for (a, b), (c, d) in zip(pts, pts[1:]):       # gestrichelter Kurs
        for t in (.1, .4, .7):
            ball(X + a + (c - a) * t, KH - .057, Z + b + (d - b) * t, .0075, '#d9573f', (1, .3, 1), sub=1)
    for a in range(8):                             # Windrose
        q, r = a * math.pi / 4, .055 if a % 2 == 0 else .03
        prism([(-.008, 0), (.008, 0), (0, r)], .004, '#2f5f7a', (X + .33, KH - .056, Z + .17), (0, math.degrees(q), 0))
G['hinten'] = _g.o + _h.o

# ---------- Schrank (niedriges Buffet; oben Platz fuer den offenen Koffer) ----------
SCHX, SCHY, SCHW, SCHD, SCHH = -1.52, 2.03, 1.34, .5, 1.3
with cap() as _g:
    m, mz = holz('#bd7d45'), holz('#bd7d45', 'z')
    f = SCHY - SCHD / 2
    box(SCHX, SCHY, .1, SCHW, SCHD, SCHH - .14, mz, .014)
    box(SCHX, SCHY - .012, SCHH - .045, SCHW + .08, SCHD + .06, .045, holz('#a86a35'), .014)
    box(SCHX, SCHY - .004, .06, SCHW + .03, SCHD + .02, .07, holz('#a86a35'), .012)
    for sx in (-1, 1):
        for sy in (-1, 1):
            ball(SCHX + sx * (SCHW / 2 - .07), SCHY + sy * .18, .04, .045, holz('#8a5228'), sub=3)
    for i in range(3):
        x = SCHX + (i - 1) * .435
        box(x, f - .008, 1.0, .42, .028, .22, holz('#cb8c52'), .012)
        ball(x, f - .036, 1.11, .021, BRASS, sub=3)
        box(x, f - .008, .16, .42, .028, .82, holz('#cb8c52', 'z'), .012)
        box(x, f - .024, .23, .3, .012, .68, holz('#c08046', 'z'), .008)
        prism([(-.1, 0), (0, .12), (.1, 0), (0, -.12)], .008, holz('#d59a62', 'z'), (x, f - .032, .57), bevel=.003)
        ball(x + (.165 if i < 1 else -.165), f - .036, .62, .017, BRASS, sub=2)
    # links oben: kleine Lampe und zwei Logbuecher, rechts bleibt frei
    x = SCHX - .53
    box(x + .01, SCHY + .1, SCHH, .16, .22, .04, mat('#2f5f7a', .7), .006, 8)
    box(x + .012, SCHY + .1, SCHH + .04, .15, .2, .035, mat('#a8442f', .7), .006, -5)
    # Leuchtturm-Modell darauf
    cyl(x, SCHY + .1, SCHH + .076, .04, .03, mat('#8d97a5', .8), r2=.036)
    for k in range(5):
        cyl(x, SCHY + .1, SCHH + .104 + k * .034, .031 - k * .0026, .034, mat('#d9573f' if k % 2 else '#fff6e8', .6), r2=.0284 - k * .0026)
    cyl(x, SCHY + .1, SCHH + .274, .027, .006, '#2f3550')
    LTM = mat('#ffe08a', .5, emit=.9)
    cyl(x, SCHY + .1, SCHH + .28, .015, .032, LTM)
    cyl(x, SCHY + .1, SCHH + .31, .021, .024, '#d9573f', r2=.003)
G['schrank'] = _g.o

# ---------- Herd, Arbeitsplatte, Regal ----------
HX, HY = 1.22, 1.98
with cap() as _g:
    # alter Herd: Emaille, Fuesse, schwarze Platte, Ofenrohr
    f = HY - .3
    box(HX, HY, .12, .78, .58, .72, EMAILLE, .03)
    box(HX, HY - .01, .83, .84, .64, .045, mat('#2f3244', .35), .012)
    box(HX, KH - .05, .87, .8, .04, .22, EMAILLE, .012)
    for sx in (-1, 1):
        for sy in (-.22, .22):
            cyl(HX + sx * .32, HY + sy, 0, .022, .13, mat('#2f3244', .4), r2=.034)
    for dx, dy, r in ((-.2, -.13, .12), (.19, -.13, .1), (-.2, .14, .09), (.19, .14, .11)):
        cyl(HX + dx, HY + dy, .872, r, .008, mat('#474c61', .5), bevel=.003)
        cyl(HX + dx, HY + dy, .876, r * .62, .007, mat('#5a6078', .5), bevel=.002)
    box(HX, f - .008, .7, .7, .03, .11, mat('#e9f0f2', .3), .01)
    for i in range(4):
        cyl(HX - .24 + i * .16, f - .035, .735, .027, .035, mat('#2f3244', .35), rot=(90, 0, 0), bevel=.005)
        box(HX - .24 + i * .16, f - .062, .752, .006, .006, .022, '#fbf7ec', 0)
    box(HX - .13, f - .01, .22, .44, .035, .42, EMAILLE, .02)
    box(HX - .13, f - .03, .3, .3, .014, .2, mat('#3a4054', .15), .02)
    GLUT = mat('#7d5a48', .5, emit=.05)
    box(HX - .13, f - .036, .32, .24, .008, .07, GLUT, .01)
    tube([(HX - .32, f - .07, .6), (HX + .06, f - .07, .6)], .013, CH)
    box(HX + .25, f - .01, .22, .24, .035, .42, EMAILLE, .02)
    ball(HX + .19, f - .045, .45, .017, CH, sub=2)
    tube([(HX - .4, f - .09, .82), (HX + .4, f - .09, .82)], .013, CH)
    for sx in (-1, 1):
        tube([(HX + sx * .38, f - .09, .82), (HX + sx * .38, f, .82)], .011, CH)
    # Geschirrtuch
    box(HX + .22, f - .105, .5, .2, .014, .33, mat('#fbf1dc', .95), .005)
    for k in (.53, .57, .74):
        box(HX + .22, f - .113, k, .2, .006, .02, mat('#3f6fa8', .95), .002)
    # Milchtopf (Emaille, blauer Rand) mit Milch
    X, Y, Z = HX - .2, HY - .13, .883
    cyl(X, Y, Z, .098, .13, EMAILLE, r2=.102, bevel=.008)
    tube([(X + .102 * math.cos(a * math.pi / 16), Y + .102 * math.sin(a * math.pi / 16), Z + .131) for a in range(32)], .007, EBLAU, cyclic=True)
    cyl(X, Y, Z + .1, .093, .008, mat('#fffdf6', .4))
    tube([(X - .1, Y - .03, Z + .11), (X - .19, Y - .09, Z + .125), (X - .27, Y - .145, Z + .13)], .012, EBLAU)
    cyl(X + .035, Y + .02, Z + .06, .007, .24, holz('#b5703a', 'z'), rot=(14, 22, 0), seg=10)
    # Kessel
    X, Y = HX + .19, HY + .1
    ball(X, Y, .97, .1, EBLAU, (1, 1, .82), sub=4); cyl(X, Y, .878, .088, .05, EBLAU, r2=.1); cyl(X, Y, 1.045, .035, .012, mat('#fbf7ec', .3)); ball(X, Y, 1.07, .014, '#2f3244', sub=2)
    tube([(X - .08, Y - .02, .97), (X - .14, Y - .04, 1.0), (X - .165, Y - .05, 1.05)], .014, EBLAU)
    tube([(X - .07 * math.cos(a * math.pi / 8), Y, 1.03 + .09 * math.sin(a * math.pi / 8)) for a in range(9)], .009, mat('#2f3244', .4))
    # Rohr
    cyl(HX + .02, KH - .13, 1.0, .055, .95, mat('#474c61', .45)); cyl(HX + .02, KH - .13, 1.92, .064, .05, mat('#5a6078', .45))
    cyl(HX + .02, KH - .13, 1.95, .055, .8, mat('#474c61', .45))
    # Unterschrank rechts
    x0, x1 = HX + .44, KR
    box((x0 + x1) / 2, 2.03, .09, x1 - x0, .52, .76, mat('#efe2c3', .6), .01)
    box((x0 + x1) / 2, 2.06, 0, x1 - x0, .46, .1, '#4d7c9b', 0)
    for i in range(2):
        w = (x1 - x0) / 2
        x = x0 + (i + .5) * w
        box(x, 1.762, .12, w - .02, .03, .52, mat('#f7edd3', .5), .012); box(x, 1.746, .18, w - .14, .01, .4, mat('#efe2c3', .5), .006)
        box(x, 1.762, .66, w - .02, .03, .17, mat('#f7edd3', .5), .012)
        ball(x, 1.735, .745, .018, EBLAU, sub=3); ball(x + (.5 - i) * (w - .14), 1.735, .56, .018, EBLAU, sub=3)
    PLZ = .895
    box((x0 + x1) / 2, 2.01, .85, x1 - x0, .6, .045, holz('#c98f52'), .012)
    # Fliesenspiegel
    for j in range(3):
        for i in range(17):
            x = HX - .42 + .06 + i * .118
            if x < KR - .03:
                box(x, KH - .032, 1.01 + j * .118 - (.0 if x > HX + .42 else 0), .112, .018, .112, mat(random.choice(('#fffaf0', '#fffaf0', '#f6efe0', '#e3eef2')), .3), .006, seg=2)
    # Kuchen unter der Glashaube
    X, Y = 2.32, 1.97
    cyl(X, Y, PLZ, .1, .015, EMAILLE); cyl(X, Y, PLZ + .015, .035, .05, EMAILLE, r2=.025); cyl(X, Y, PLZ + .065, .165, .014, EMAILLE, r2=.18, bevel=.004)
    tube([(X + .18 * math.cos(a * math.pi / 20), Y + .18 * math.sin(a * math.pi / 20), PLZ + .078) for a in range(40)], .006, EBLAU, cyclic=True)
    KZ = PLZ + .08
    def torte(a0, a1, r, h, m, z):
        """Tortenstueck a0..a1 Grad (stehendes Prisma)."""
        n = max(3, int(abs(a1 - a0) / 9))
        pts = [(0, 0)] + [(r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
        o = prism(pts, h, m, (X, Y, z + h / 2), (90, 0, 0), bevel=.004)
        return o
    torte(-25, 275, .125, .045, mat('#e2a75c', .9, noise=.15, noise_scale=20), KZ)
    torte(-25, 275, .121, .014, mat('#c23b4e', .6), KZ + .044)
    torte(-25, 275, .126, .035, mat('#efc07c', .95, noise=.25, noise_scale=40), KZ + .057)
    for i in range(46):                            # Streusel
        a, q = math.radians(random.uniform(-20, 270)), .115 * math.sqrt(random.random())
        ball(X + q * math.cos(a), Y - q * math.sin(a), KZ + .098, random.uniform(.009, .016), mat(random.choice(('#f3cd8c', '#e2a75c', '#f7dba4')), .9), sub=1)
    gl = mat('#e8f6fb', .05, alpha=.16)
    HAUBE = [cyl(X, Y, KZ, .15, .13, gl, r2=.15), ball(X, Y, KZ + .13, .15, gl, (1, 1, .55), sub=4)]
    tube([(X + .15 * math.cos(a * math.pi / 20), Y + .15 * math.sin(a * math.pi / 20), KZ + .004) for a in range(40)], .005, mat('#ffffff', .2), cyclic=True)
    tube([(X + .1 * math.cos(a), Y - .105, KZ + .14 + .06 * math.sin(a)) for a in (2.2, 2.45, 2.7, 2.95)], .006, mat('#ffffff', .2, emit=.6))
    ball(X, Y, KZ + .225, .02, BRASS, sub=3)
    # Brotkasten, Dosen
    o = box(2.62, 2.08, PLZ, .3, .24, .2, mat('#6d9dbb', .4), .05)
    box(2.62, 1.955, PLZ + .06, .1, .012, .02, BRASS, .005)
    for i, (c, h) in enumerate((('#fbf7ec', .19), ('#fbf7ec', .16), ('#fbf7ec', .13))):
        x = 1.76 + i * .125
        cyl(x, 2.13, PLZ, .055, h, EMAILLE, bevel=.008); cyl(x, 2.13, PLZ + h, .058, .018, EBLAU, bevel=.005); ball(x, 2.13, PLZ + h + .025, .012, EBLAU, sub=2)
        box(x, 2.073, PLZ + h * .4, .06, .006, .03, EBLAU, 0)
    box(1.95, 1.9, PLZ, .3, .19, .022, holz('#d9a566'), .01, 8)
    # Regal mit Tellern und zwei Haken fuer die zwei Tassen
    box(2.25, KH - .12, 1.62, 1.0, .22, .03, holz('#b8763f'), .01)
    for sx in (-1, 1):
        prism([(0, 0), (.16, 0), (.03, -.13), (0, -.13)], .022, holz('#a4672f', 'z'), (2.25 + sx * .42, KH - .02, 1.62), (0, 0, -90), bevel=.004)
    for i in range(4):
        cyl(1.9 + i * .06, KH - .1, 1.66, .095, .012, mat(('#fbf7ec', '#dcebf2')[i % 2], .3), rot=(0, 78, 0), bevel=.004)
    for i in range(2):
        cyl(2.26, KH - .11, 1.65 + i * .03, .05, .03, EMAILLE, r2=.085, bevel=.004)
    cyl(2.45, KH - .11, 1.65, .045, .13, mat('#c9502f', .4), bevel=.008); cyl(2.45, KH - .11, 1.78, .047, .016, BRASS)
    cyl(2.6, KH - .11, 1.65, .06, .09, mat('#e2a33c', .5), r2=.075, bevel=.006)
    for i in range(9):
        a = i * .8
        ball(2.6 + .055 * math.cos(a), KH - .11 + .04 * math.sin(a), 1.77 + .03 * (i % 3), .042, mat('#5aa84e', .85, noise=.3), sub=2, lumpy=.2)
    for x in (2.02, 2.16):
        tube([(x, KH - .2, 1.62), (x, KH - .2, 1.59), (x, KH - .225, 1.575), (x, KH - .235, 1.595)], .005, BRASS)
    # Uhr: steht immer auf zwoelf nach drei
    X, Z = 2.3, 2.17
    cyl(X, KH - .03, Z - .025, .165, .05, holz('#8a4b24'), rot=(90, 0, 0), bevel=.012)
    cyl(X, KH - .058, Z - .008, .14, .016, mat('#fffaf0', .4), rot=(90, 0, 0))
    for a in range(12):
        q = a * math.pi / 6
        ball(X + .117 * math.sin(q), KH - .068, Z + .117 * math.cos(q), .0085 if a % 3 == 0 else .005, '#2f3550', (1, .3, 1), sub=1)
    for a, L, w in ((72, .1, .009), (96, .066, .013)):
        q = math.radians(a)
        o = box(X + L / 2 * math.sin(q), KH - .072 - (.004 if L > .08 else 0), Z + L / 2 * math.cos(q) - L / 2, w, .005, L, '#2f3550', 0); o.rotation_euler = (0, q, 0)
    ball(X, KH - .078, Z, .012, '#d9573f', sub=2)
G['herd'] = _g.o

# ================================================================ Kueche: linke Wand
with cap() as _g:
    wand('y', KV - .12, KH + .12, KL, H, GELB, t=-.12)
    taefel('y', KV, KH, KL, 1)
    box(KL + .03, .4, H - .09, .06, 3.8, .09, CREME, .015)
    # Buecherregal, halbhoch
    y0, L = .55, .95
    mz = holz('#b8763f', 'z')
    for y in (y0 - L / 2, y0 + L / 2):
        box(KL + .15, y, 0, .27, .03, 1.02, mz, .006)
    for z in (.06, .37, .68, 1.0):
        box(KL + .15, y0, z, .27, L, .028, holz('#c98a50', 'y'), .006)
    box(KL + .025, y0, .05, .015, L, .95, '#94582c', 0)
    cols = ('#2f5f7a', '#a8442f', '#e2b04a', '#4f8a5a', '#efe2c3', '#7a4f86', '#3f6fa8')
    for j, z in enumerate((.09, .4, .71)):
        y = y0 - L / 2 + .05
        i = 0
        while y < y0 + L / 2 - .07:
            w = random.uniform(.028, .05)
            h = random.uniform(.19, .25)
            if j == 1:                             # Leuchtturm-Tagebuecher: alle gleich
                w, h = .042, .23
            if not (j == 0 and y > y0 + .12):
                box(KL + .15, y + w / 2, z, .18, w - .003, h, mat('#2f5f7a' if j == 1 else random.choice(cols), .8), .004)
                box(KL + .245, y + w / 2, z + h * .62, .006, w * .7, .03, mat('#f3dfa6', .8), 0)
            y += w
            i += 1
    cyl(KL + .16, y0 + .29, .09, .1, .16, mat('#d9a25a', .9, noise=.3, noise_scale=30), r2=.12, bevel=.01)
    # obendrauf: Radio, Hochzeitsfoto, Pflanze
    box(KL + .16, y0 + .24, 1.03, .15, .3, .19, holz('#9c5a30', 'y', .4), .03)
    box(KL + .238, y0 + .29, 1.06, .008, .16, .12, mat('#f0cf8a', .95, noise=.25, noise_scale=60), .003)
    SKALA = mat('#ffe2a0', .4, emit=.7)
    box(KL + .238, y0 + .16, 1.13, .008, .07, .045, SKALA, .003)
    for d in (.14, .18):
        cyl(KL + .245, y0 + d, 1.075, .012, .02, mat('#f7e2b4', .4), rot=(0, 90, 0), bevel=.003)
    def foto():
        o = box(0, 0, 0, .15, .02, .2, BRASS, .008)
        box(0, -.011, .015, .12, .006, .17, '#f6ead0', 0)
        for x, c, d in ((-.022, '#2f3550', .0), (.024, '#fffaf0', -.004)):
            prism([(-.026, 0), (.026, 0), (.017, .062), (-.017, .062)], .006, c, (x, -.016 + d, .025))
            ball(x, -.017 + d, .105, .0175, '#efc3a2', (1, .2, 1), sub=2)
        ball(.024, -.0145, .118, .019, '#fffaf0', (1, .1, .8), sub=2)
    e = group(foto, KL + .14, y0 - .08, 1.028, 74)
    group(lambda: plant(0, 0, .8, '#e2a33c'), KL + .17, y0 - .33, 1.028, 0, .5)
    # Bild vom Leuchtturm
    def leuchtturmbild():
        W_, H_ = .62, .74
        box(0, -.02, 0, W_, .04, H_, holz('#8a4b24'), .012)
        box(0, -.043, .035, W_ - .07, .01, H_ - .07, '#f7ecd0', 0)
        box(0, -.048, .06, W_ - .12, .008, H_ - .12, '#bfe0ee', 0)
        box(0, -.05, .06, W_ - .12, .008, .16, '#4f8fb0', 0)
        prism([(-.02, 0), (.25, 0), (.25, .15), (.16, .2), (.06, .17)], .008, '#8a9a78', (0, -.053, .06))
        for k in range(5):
            w0, w1 = .045 - k * .004, .041 - k * .004
            prism([(-w0, 0), (w0, 0), (w1, .066), (-w1, .066)], .008, '#d9573f' if k % 2 else '#fffaf0', (.12, -.058, .25 + k * .066))
        box(.12, -.06, .58, .06, .01, .035, '#ffe08a', 0); prism([(-.037, 0), (.037, 0), (0, .035)], .01, '#a8442f', (.12, -.06, .615))
        for x, z in ((-.14, .52), (-.06, .57), (-.2, .43)):
            tube([(x - .025, -.056, z + .01), (x, -.056, z), (x + .025, -.056, z + .01)], .003, '#ffffff')
    group(leuchtturmbild, KL, y0 + .05, 1.42, 90)
    # Haken an der Wand neben der Tuer: Strickjacke
    box(KL + .02, -.62, 1.6, .03, .5, .09, holz('#b8763f', 'y'), .01)
    for y in (-.78, -.62, -.46):
        tube([(KL + .03, y, 1.63), (KL + .09, y, 1.62), (KL + .1, y, 1.66)], .008, BRASS)
    o = cyl(KL + .1, -.62, .98, .15, .62, mat('#7c8f6a', .98, noise=.2, noise_scale=30), r2=.055, seg=24); o.scale = (.42, 1, 1)
    # Lederhocker / Holzkiste mit Zeitungen
    box(KL + .24, -.62, 0, .34, .46, .3, holz('#a8713f', 'y'), .012)
    for i in range(4):
        box(KL + .24, -.62, .3 + i * .016, .26, .34, .015, mat(('#f4efe2', '#e6ddc6')[i % 2], .95), .002, (-4, 5, 0, 8)[i])
G['links'] = _g.o

# ================================================================ Kueche: rechte Wand
with cap() as _g:
    wand('y', KV - .12, KH + .12, KR, H, GELB)
    taefel('y', KV, KH, KR, -1)
    box(KR - .03, .4, H - .09, .06, 3.8, .09, CREME, .015)
    # alter runder Kuehlschrank
    KS = mat('#dcebe6', .35)
    box(KR - .33, .12, .07, .6, .64, 1.36, KS, .07, seg=5)
    box(KR - .645, .12, .12, .04, .6, 1.0, KS, .03); box(KR - .645, .12, 1.15, .04, .6, .24, KS, .025)
    tube([(KR - .69, -.1, .72), (KR - .7, -.1, .92)], .013, CH); box(KR - .668, -.1, 1.24, .02, .1, .02, CH, .005)
    box(KR - .33, .12, 1.43, .4, .46, .05, mat('#d9a25a', .9, noise=.3, noise_scale=30), .01)
    for i in range(3):
        ball(KR - .3 + (i % 2) * .06, .0 + i * .11, 1.52, .05, mat(('#d9432f', '#e8a23a', '#8ab84a')[i], .4), sub=3)
    for y, z, c in ((.0, .86, '#fff6e4'), (.22, .8, '#fbe2c0')):   # zwei Zettel mit Magnet (Gezeitentabelle)
        o = box(KR - .668, y, z, .004, .12, .17, c, 0, 0)
        for k in range(5):
            box(KR - .671, y, z + .03 + k * .024, .003, .085, .005, '#7f93a5', 0)
        ball(KR - .674, y, z + .155, .011, '#d9573f', (.5, 1, 1), sub=2)
    # Kalender mit Schiff
    y, z = 1.0, 1.4
    box(KR - .012, y, z, .02, .34, .46, '#fffaf0', .004); box(KR - .025, y, z + .22, .008, .3, .21, '#8cc4dd', 0); box(KR - .029, y, z + .22, .006, .3, .06, '#3f7fa0', 0)
    e = prism([(-.07, .03), (.07, .03), (.05, 0), (-.05, 0)], .006, '#a8442f', (KR - .034, y, z + .265), (0, 0, 90)); prism([(-.045, 0), (.05, 0), (0, .1)], .005, '#ffffff', (KR - .034, y, z + .3), (0, 0, 90))
    for a in range(4):
        for b in range(6):
            box(KR - .024, y - .125 + b * .05, z + .035 + a * .042, .004, .03, .022, '#d9573f' if (a, b) == (1, 3) else '#c4d3da', 0)
    # Besen
    cyl(KR - .1, -.72, .12, .013, 1.3, holz('#c98f52', 'z'), rot=(0, 5, 0)); box(KR - .16, -.72, .02, .07, .28, .13, mat('#e2b04a', .95, noise=.3, noise_scale=40), .02)
G['rechts'] = _g.o

# ================================================================ Kueche: Vorderwand mit Fenster, Spuele, Tuerblatt
with cap() as _g:
    wand('x', KL - .12, KR + .12, KV, H, GELB, [(-TW, TW, 0, 2.1), (FX - FW / 2, FX + FW / 2, FZ, FZ + FHH)], t=-.12)
    taefel('x', KL, -TW - .1, KV, 1)
    taefel('x', TW + .1, KR, KV, 1)
    box(.2, KV + .03, H - .09, 5.2, .06, .09, CREME, .015)
    # Fensterrahmen, Bank
    for sx in (-1, 1):
        box(FX + sx * FW / 2, KV - .03, FZ - .02, .09, .2, FHH + .06, CREME, .015)
    box(FX, KV - .08, FZ, .05, .05, FHH, CREME, .008)
    box(FX, KV - .08, FZ + FHH * .64, FW, .045, .04, CREME, .008)
    for zz in (FZ - .03, FZ + FHH - .03):
        box(FX, KV - .03, zz, FW + .07, .2, .08, CREME, .015)
    box(FX, KV + .06, FZ - .05, FW + .24, .24, .045, CREME, .015)
    # Vorhaenge: weiss-blau, seitlich gerafft; Schabracke
    tube([(FX - .84, KV + .1, 2.34), (FX + .84, KV + .1, 2.34)], .017, BRASS)
    for sx in (-1, 1):
        ball(FX + sx * .86, KV + .1, 2.34, .032, BRASS, sub=2)
        for i in range(5):
            cyl(FX + sx * (.78 - i * .062), KV + .1 + .016 * (i % 2), 1.12, .04, 1.2, mat('#fffaf0' if i % 2 else '#8db6cf', .95), r2=.036)
        box(FX + sx * .66, KV + .1, 1.52, .32, .11, .045, mat('#3f6fa8', .9), .015)
    # Topfpflanze, Fernglas auf der Bank
    cyl(FX - .38, KV + .07, FZ - .005, .055, .1, mat('#c9623a', .7), r2=.07, bevel=.006)
    for i in range(16):
        a, q = random.random() * 6.28, random.uniform(0, .075)
        ball(FX - .38 + q * math.cos(a), KV + .07 + q * math.sin(a), FZ + .12 + random.random() * .12, .034, mat('#5aa84e', .8, noise=.3), sub=2, lumpy=.2)
    for i in range(5):
        a = i * 1.25
        ball(FX - .38 + .06 * math.cos(a), KV + .09 + .04 * math.sin(a), FZ + .22 + .03 * (i % 2), .024, mat('#e2557a', .8), sub=2, lumpy=.1)
    for d in (-.036, .036):
        cyl(FX + .33 + d, KV + .07, FZ - .005, .031, .1, mat('#3a3f55', .5), r2=.024, bevel=.004); cyl(FX + .33 + d, KV + .07, FZ + .09, .021, .045, mat('#3a3f55', .5)); cyl(FX + .33 + d, KV + .07, FZ + .13, .025, .015, BRASS)
    box(FX + .33, KV + .07, FZ + .05, .05, .025, .03, '#3a3f55', .006)
    # Spuele: Unterschrank mit Vorhang, Emaillebecken, Ablauf mit Gitter
    sx0, sx1, SY = 1.12, KR, KV + .29
    box((sx0 + sx1) / 2, SY, .09, sx1 - sx0, .5, .56, mat('#efe2c3', .6), .01); box((sx0 + sx1) / 2, SY - .03, 0, sx1 - sx0, .44, .1, '#4d7c9b', 0)
    f = SY + .25
    for a, b in ((sx0, FX + .2 - .34), (FX + .2 + .34, sx1)):
        box((a + b) / 2, SY, .6, b - a, .5, .26, mat('#efe2c3', .6), .006)
    for i in range(3):
        w = (sx1 - sx0) / 3
        x = sx0 + (i + .5) * w
        box(x, f + .012, .12, w - .02, .03, .56 if i == 1 else .7, mat('#f7edd3', .5), .012); box(x, f + .028, .18, w - .14, .01, .44 if i == 1 else .58, mat('#efe2c3', .5), .006); ball(x + (w / 2 - .06) * (1 if i % 2 else -1), f + .04, .58, .018, EBLAU, sub=3)
    PLS = .9
    BXX = FX + .2                                  # Becken rechts unter dem Fenster (in Blickrichtung links)
    for a, b in ((sx0, BXX - .33), (BXX + .33, sx1)):
        box((a + b) / 2, SY + .01, .855, b - a, .58, .045, holz('#c98f52'), .012)
    box(BXX, SY + .27, .7, .68, .06, .215, EMAILLE, .02); box(BXX, SY - .24, .7, .68, .06, .215, EMAILLE, .02)
    for s in (-1, 1):
        box(BXX + s * .315, SY, .7, .05, .5, .215, EMAILLE, .015)
    box(BXX, SY, .69, .62, .46, .03, mat('#dfe5e4', .3), 0)
    tube([(BXX, SY - .22, .9), (BXX, SY - .22, 1.02)] + [(BXX, SY - .22 + .09 * (1 - math.cos(math.pi * k / 8)), 1.02 + .08 * math.sin(math.pi * k / 8)) for k in range(1, 9)] + [(BXX, SY - .04, .99)], .014, BRASS)
    for s in (-1, 1):
        cyl(BXX + s * .09, SY - .22, .9, .014, .05, BRASS); box(BXX + s * .09, SY - .22, .95, .07, .018, .016, BRASS, .006)
    # Abtropfgitter (leer bis auf zwei Teller): Tasse steht bei Anker 'gitter'
    GX, GY = 1.4, SY + .03
    box(GX, GY, PLS, .5, .36, .012, mat('#dfe8ea', .3), .006)
    dr = mat('#8f9db0', .3, .6)
    for y in (GY - .16, GY + .16):
        tube([(GX - .23, y, PLS + .04), (GX + .23, y, PLS + .04)], .006, dr)
        for x in (GX - .22, GX + .22):
            tube([(x, y, PLS + .01), (x, y, PLS + .12)], .006, dr)
        tube([(GX - .23, y, PLS + .12), (GX + .23, y, PLS + .12)] if y < GY else [(GX - .22, y, PLS + .12), (GX - .22, y, PLS + .12001)], .006, dr)
    for i in range(12):
        x = GX - .22 + i * .04
        tube([(x, GY - .16, PLS + .04), (x, GY + .16, PLS + .04)], .0045, dr)
    for x in (GX - .23, GX + .23):
        tube([(x, GY - .16, PLS + .12), (x, GY + .16, PLS + .12)], .006, dr)
    for i in range(2):
        cyl(GX + .11 + i * .06, GY - .03, PLS + .11, .1, .012, mat(('#fbf7ec', '#dcebf2')[i], .3), rot=(0, 76, 0), bevel=.004)
    # Spuelmittel, Buerste, Lappen am Haken
    cyl(BXX + .43, SY - .16, PLS, .033, .14, mat('#7ec07a', .3), bevel=.01); cyl(BXX + .43, SY - .16, PLS + .14, .012, .04, '#fbf7ec')
    cyl(BXX + .54, SY - .15, PLS, .04, .09, EMAILLE, bevel=.006); cyl(BXX + .54, SY - .15, PLS + .02, .007, .2, holz('#c98f52', 'z'), rot=(6, 10, 0)); ball(BXX + .562, SY - .168, PLS + .22, .026, '#fbf1dc', sub=2)
    box(1.36, f + .036, .42, .22, .014, .3, mat('#fbf1dc', .95), .005)
    for k in (.45, .49, .63):
        box(1.36, f + .045, k, .22, .006, .018, mat('#c9502f', .95), .002)
    # Tuerrahmen (Kuechenseite) und Tuerblatt, flach an der Wand
    for s in (-1, 1):
        box(s * (TW + .045), KV + .02, 0, .1, .05, 2.1, CREME, .01)
    box(0, KV + .02, 2.08, 2 * TW + .19, .05, .11, CREME, .01)
    for s in (-1, 1):
        box(s * (TW + .004), KV - .06, 0, .025, .14, 2.1, CREME, .004)
    box(0, KV - .06, 2.085, 2 * TW, .14, .03, CREME, .004)

    def blatt():
        box(.54, 0, .02, 1.08, .045, 2.04, CREME, .01)
        for z, h in ((.16, .72), (1.02, .9)):
            box(.54, -.025, z, .8, .014, h, mat('#efdfba', .5), .01); box(.54, -.032, z + .07, .66, .012, h - .14, mat('#f8ecd2', .5), .01)
        cyl(.99, -.06, 1.0, .011, .06, BRASS, rot=(90, 0, 0)); box(.94, -.085, 1.02, .12, .018, .02, BRASS, .006)
        # Schuerze am Haken
        ball(.54, -.045, 1.78, .018, BRASS, sub=2); tube([(.44, -.05, 1.58), (.54, -.055, 1.79), (.64, -.05, 1.58)], .006, '#3f6fa8')
        for i in range(9):
            w = .15 if abs(i - 4) < 3 else 0
            cyl(.54 + (i - 4) * .048, -.055, .98, .03, .42, mat('#3f6fa8' if i % 2 else '#f4f0e2', .95), r2=.028, seg=16)
            if w:
                cyl(.54 + (i - 4) * .046, -.052, 1.38, .028, .2, mat('#3f6fa8' if i % 2 else '#f4f0e2', .95), r2=.025, seg=16)
        box(.54, -.075, 1.385, .42, .04, .022, '#3f6fa8', .006)
    group(lambda: blatt(), -TW - .02, KV + .085, 0, 176)
    # rechts der Tuer: Lichtschalter; links der Tuer (hinter dem Blatt) nichts
    box(TW + .22, KV + .008, 1.12, .08, .016, .08, '#fffaf0', .006); box(TW + .22, KV + .02, 1.15, .02, .016, .03, '#fffaf0', .004)
    # Schluessel am Haken
    for k in range(2):
        tube([(TW + .2 + k * .05, KV + .012, 1.5), (TW + .2 + k * .05, KV + .03, 1.48), (TW + .2 + k * .05, KV + .035, 1.5)], .004, BRASS)
G['vorn'] = _g.o

# ---------- Tisch (nackte Platte .72 x .95, Oberkante .72) + Haengelampe ----------
TX, TY, TZ = 0.0, .6, .72
with cap() as _g:
    for i in range(4):
        box(TX - .27 + i * .18, TY, TZ - .035, .179, .95, .035, holz((TISCHH, '#c48a4d', TISCHH, '#cd9458')[i], 'y', .5), .005)
    box(TX, TY, TZ - .05, .66, .89, .02, holz('#b57d42', 'y'), .004)
    for sx in (-1, 1):
        box(TX + sx * .3, TY, TZ - .13, .025, .8, .09, holz('#bd8347', 'y'), .004)
        for sy in (-1, 1):
            box(TX + sx * .3, TY + sy * .41, 0, .052, .052, TZ - .04, holz(TISCHH, 'z'), .01)
    for sy in (-1, 1):
        box(TX, TY + sy * .41, TZ - .13, .58, .025, .09, holz('#bd8347'), .004)
G['tisch'] = _g.o
with cap() as _g:
    LZ = 1.93
    tube([(TX, TY, LZ + .2), (TX, TY, H)], .007, '#3a3f55'); cyl(TX, TY, H - .04, .05, .04, CREME, r2=.035)
    cyl(TX, TY, LZ, .2, .13, mat('#3f7296', .4), r2=.06, bevel=.004); cyl(TX, TY, LZ + .13, .055, .07, mat('#3f7296', .4), r2=.03)
    cyl(TX, TY, LZ - .004, .196, .006, mat('#fffaf0', .5))
    tube([(TX + .2 * math.cos(a * math.pi / 24), TY + .2 * math.sin(a * math.pi / 24), LZ + .002) for a in range(48)], .007, mat('#fbf7ec', .3), cyclic=True)
    LBIRNE = mat('#fff0c4', .4, emit=.6)
    ball(TX, TY, LZ - .015, .048, LBIRNE, sub=3)
G['haengelampe'] = _g.o
# Laeufer vor Herd
with cap() as _g:
    box(HX + .1, 1.38, 0, .95, .5, .014, mat('#5f8fae', 1, noise=.15, noise_scale=30), .006)
    for k in (-1, 1):
        box(HX + .1 + k * .38, 1.38, .003, .05, .5, .014, mat('#fbf1dc', 1), .004)
G['matte'] = _g.o

# ================================================================ Flur
with cap() as _g:                                  # linke Wand: Haken mit Oelzeug
    wand('y', FV - .1, FH, -FB, H, FLURF, t=-.1)
    taefel('y', FV, FH, -FB, 1)
    box(-FB + .025, -3.06, H - .08, .05, 2.88, .08, CREME, .012)
    box(-FB + .02, -2.95, 1.62, .035, 1.25, .11, holz('#b8763f', 'y'), .012)
    HAKEN = [-3.45, -3.12, -2.79, -2.46]
    for y in HAKEN:
        tube([(-FB + .035, y, 1.655), (-FB + .11, y, 1.64), (-FB + .125, y, 1.69)], .01, BRASS); ball(-FB + .126, y, 1.7, .016, BRASS, sub=2)

    def oeljacke():
        """haengt am Haken (Ursprung), Rueckseite an der Wand, Vorderseite -y"""
        m, d = mat('#f2b830', .45), mat('#d99a1e', .5)
        o = cyl(0, 0, -.82, .2, .66, m, r2=.13, seg=28); o.scale = (1, .48, 1)
        ball(0, 0, -.17, .145, m, (1.05, .5, .55), sub=4)
        ball(0, -.02, -.1, .085, m, (1, .62, .9), sub=3); ball(0, -.055, -.1, .055, d, (1, .4, .9), sub=3)
        for s in (-1, 1):
            a = cyl(s * .185, -.005, -.72, .05, .56, m, r2=.062, seg=20); a.rotation_euler = (0, math.radians(-s * 6), 0)
            ball(s * .15, -.0, -.19, .06, m, sub=3); box(s * .1, -.096, -.62, .1, .02, .035, d, .006)
        box(0, -.082, -.8, .035, .03, .62, d, .008)
        for i in range(4):
            ball(0, -.105, -.72 + i * .15, .014, '#3a3f55', sub=2)
    group(oeljacke, -FB + .1, HAKEN[1], 1.64, 90)
    # Suedwester
    ball(-FB + .13, HAKEN[0], 1.6, .105, mat('#f2b830', .45), (.72, 1, .85), sub=4)
    o = cyl(-FB + .13, HAKEN[0], 1.545, .165, .014, mat('#e8ab24', .45), r2=.15, bevel=.004); o.scale = (.62, 1, 1); o.rotation_euler = (0, math.radians(14), 0)
    # Schal (blau) am dritten Haken, der vierte ist frei
    for d, l in ((-.034, .74), (.034, .6)):
        n = int(l / .03)
        for k in range(n):
            q = n - k
            cyl(-FB + .1, HAKEN[2] + d, 1.62 - k * .03, .036, .034, mat('#f4f0e2' if q in (3, 4, 7, 8) else '#35608f', .98, noise=.15, noise_scale=60), seg=14).scale = (.45, 1, 1)
        for k in range(4):
            box(-FB + .1, HAKEN[2] + d + (k - 1.5) * .017, 1.62 - n * .03 - .02, .012, .008, .055, '#35608f', .003)
    # Gummistiefel auf Gitterrost
    box(-FB + .19, -3.3, 0, .3, .5, .03, mat('#7a5a3c', .9), .006)
    for y in (-3.4, -3.23):
        cyl(-FB + .16, y, .05, .06, .34, mat('#3f6f58', .4), r2=.066, bevel=.006); o = ball(-FB + .22, y, .075, .062, mat('#3f6f58', .4), (1.5, .92, .75), sub=3); box(-FB + .21, y, .03, .22, .1, .025, '#e8ddb8', .008)
        cyl(-FB + .16, y, .37, .068, .02, '#e8ddb8')
    # kleines Bild (Moewe)
    box(-FB + .015, -2.0, 1.45, .03, .3, .3, holz('#8a4b24', 'y'), .008); box(-FB + .033, -2.0, 1.485, .006, .23, .23, '#cfe4ee', 0)
    tube([(-FB + .04, -2.07, 1.63), (-FB + .04, -2.03, 1.65), (-FB + .04, -2.0, 1.61), (-FB + .04, -1.97, 1.65), (-FB + .04, -1.93, 1.63)], .006, '#ffffff')
G['flurlinks'] = _g.o
with cap() as _g:                                  # rechte Wand: hier steht der Koffer (y -3.15 .. -2.35)
    wand('y', FV - .1, FH, FB, H, FLURF, t=.1)
    taefel('y', FV, FH, FB, -1)
    box(FB - .025, -3.06, H - .08, .05, 2.88, .08, CREME, .012)
    # Fotos ueber dem Koffer: Leuchtturm, Boot, Hochzeit
    def rahmen(y, z, w, h, fn):
        box(FB - .015, y, z, .03, w, h, holz('#8a4b24', 'y'), .01); box(FB - .033, y, z + .025, .006, w - .05, h - .05, '#fbf4e2', 0); fn(FB - .038, y, z)

    def b1(x, y, z):
        box(x, y, z + .05, .005, .3, .36, '#a9cfe0', 0); box(x - .003, y, z + .05, .005, .3, .1, '#4f8fb0', 0)
        for k in range(5):
            w0 = .036 - k * .003
            prism([(-w0, 0), (w0, 0), (w0 - .003, .045), (-w0 + .003, .045)], .005, '#d9573f' if k % 2 else '#fffaf0', (x - .007, y - .04, z + .12 + k * .045), (0, 0, 90))
        box(x - .008, y - .04, z + .345, .006, .045, .025, '#ffe08a', 0)

    def b2(x, y, z):
        box(x, y, z + .04, .005, .24, .18, '#d9c7a0', 0); box(x - .003, y, z + .04, .005, .24, .06, '#8f8468', 0)
        prism([(-.08, .035), (.08, .035), (.055, 0), (-.055, 0)], .005, '#5a4a3a', (x - .007, y, z + .09), (0, 0, 90)); prism([(0, 0), (.06, 0), (0, .08)], .005, '#f7efdc', (x - .007, y, z + .13), (0, 0, 90))

    def b3(x, y, z):
        box(x, y, z + .035, .005, .15, .2, '#e6d6b4', 0)
        for d, c in ((-.024, '#3a3f55'), (.024, '#fffdf6')):
            prism([(-.028, 0), (.028, 0), (.017, .07), (-.017, .07)], .005, c, (x - .006, y + d, z + .04), (0, 0, 90)); ball(x - .008, y + d, z + .13, .02, '#efc9a8', (.2, 1, 1), sub=2)
    rahmen(-2.95, 1.42, .38, .46, b1)
    rahmen(-2.55, 1.6, .32, .26, b2)
    rahmen(-2.5, 1.27, .22, .28, b3)
    # Schirmstaender neben der Haustuer, Schluesselbrett
    cyl(FB - .17, -4.22, 0, .1, .42, mat('#c9623a', .6), r2=.115, bevel=.01)
    for dx, c, r in ((-.03, '#2f5f7a', 7), (.03, '#a8442f', -6)):
        cyl(FB - .17 + dx, -4.22, .1, .025, .55, mat(c, .8), r2=.034, rot=(r, 0, 0)); cyl(FB - .17 + dx, -4.22 - math.radians(r) * .5, .64, .008, .16, holz('#8a4b24', 'z'), rot=(r, 0, 0))
    box(FB - .015, -3.75, 1.4, .025, .3, .12, holz('#b8763f', 'y'), .01)
    for i in range(3):
        tube([(FB - .03, -3.85 + i * .1, 1.44), (FB - .05, -3.85 + i * .1, 1.43), (FB - .05, -3.85 + i * .1, 1.45)], .005, BRASS)
    cyl(FB - .045, -3.85, 1.37, .022, .006, BRASS, rot=(0, 90, 0)); box(FB - .045, -3.85, 1.29, .006, .012, .08, BRASS, .002)
G['flurrechts'] = _g.o
with cap() as _g:                                  # Rahmen der Kuechentuer (Flurseite), Laeufer, Lampe
    box(-(TW + FB) / 2 - .0, FH - .003, 0, FB - TW, .012, H, FLURF, 0); box((TW + FB) / 2, FH - .003, 0, FB - TW, .012, H, FLURF, 0); box(0, FH - .003, 2.1, 2 * TW + .02, .012, H - 2.1, FLURF, 0)
    taefel('x', -FB, -TW - .09, FH - .009, -1); taefel('x', TW + .09, FB, FH - .009, -1)
    for s in (-1, 1):
        box(s * (TW + .045), FH - .03, 0, .1, .05, 2.1, CREME, .01)
    box(0, FH - .03, 2.08, 2 * TW + .19, .05, .11, CREME, .01)
G['flurhinten'] = _g.o
for _o in _g.o[:3]:
    WAENDE.append(_o); _o.visible_shadow = _o.visible_diffuse = False
with cap() as _g:
    for i in range(14):                            # Laeufer: gestreift, mit Fransen
        box(0, -4.1 + .0775 + i * .155, .001, .82, .156, .013, mat(('#3f6f92', '#fbf1dc', '#5f8fae', '#3f6f92', '#c9623a', '#3f6f92', '#5f8fae')[i % 7], 1, noise=.1, noise_scale=30), .003)
    for i in range(16):
        for y in (-4.12, -1.91):
            box(-.39 + i * .052, y, .001, .012, .05, .006, '#fbf1dc', 0)
G['laeufer'] = _g.o
with cap() as _g:                                  # Schiffslaterne an der Flurdecke
    cyl(0, -3.1, H - .05, .06, .05, BRASS, r2=.045); cyl(0, -3.1, H - .1, .085, .05, BRASS, r2=.06)
    FLAMPE = mat('#fff0c4', .4, emit=.5)
    cyl(0, -3.1, H - .24, .062, .14, FLAMPE, r2=.07)
    for a in range(6):
        tube([(.078 * math.cos(a * 1.047), -3.1 + .078 * math.sin(a * 1.047), H - .25), (.078 * math.cos(a * 1.047), -3.1 + .078 * math.sin(a * 1.047), H - .09)], .005, BRASS)
    cyl(0, -3.1, H - .27, .082, .025, BRASS, bevel=.006)
G['flurlampe'] = _g.o

# ================================================================ Haustuer + Hauswand
PUTZ = mat('#f2e6cf', noise=.06, noise_scale=2)
with cap() as _g:
    wand('x', -FB - .1, FB + .1, FV, H, FLURF, [(-HW, HW, 0, 2.1)], t=-.1)
    taefel('x', -FB, -HW - .09, FV, 1); taefel('x', HW + .09, FB, FV, 1)
    box(0, FV + .025, H - .08, 1.9, .05, .08, CREME, .012)
    for s in (-1, 1):
        box(s * (HW + .045), FV + .02, 0, .1, .05, 2.1, CREME, .01)
        box(s * (HW + .06), FV - .15, 0, .13, .06, 2.12, CREME, .012)
        box(s * (HW + .004), FV - .06, 0, .025, .16, 2.1, CREME, .004)
    box(0, FV + .02, 2.08, 1.19, .05, .11, CREME, .01); box(0, FV - .15, 2.08, 1.26, .07, .13, CREME, .012); box(0, FV - .06, 2.085, 1.0, .16, .03, CREME, .004)
    # Aussenhaut
    wandteil(box(-(HW + 2.1) / 2, FV - .14, 0, 2.1 - HW, .05, 3.2, PUTZ, 0)); wandteil(box((HW + 1.05) / 2, FV - .14, 0, 1.05 - HW, .05, 3.2, PUTZ, 0)); wandteil(box(0, FV - .14, 2.1, 1.0, .05, 1.1, PUTZ, 0))
    box(0, FV - .06, -.05, 1.0, .22, .06, mat('#b9b0a0', .8), .006)
G['haustuerwand'] = _g.o


def haustuer():
    """Band bei x=0, Blatt nach +x, Innenseite +y."""
    c, c2 = mat('#3f7296', .45), mat('#35658a', .45)
    w, h = .97, 2.05
    fx0, fx1, fz0, fz1 = .2, .77, 1.18, 1.82       # Fenster
    for a, b, z0, z1 in ((0, fx0, 0, h), (fx1, w, 0, h), (fx0, fx1, 0, fz0), (fx0, fx1, fz1, h)):
        box((a + b) / 2, 0, .015 + z0, b - a, .05, z1 - z0, c, 0)
    for s in (-1, 1):
        box(w / 2, s * .028, .17, .68, .012, .34, c2, .008); box(w / 2, s * .028, .6, .68, .012, .42, c2, .008)
        for z in (fz0 - .03, fz1 - .01):
            box((fx0 + fx1) / 2, s * .03, z, fx1 - fx0 + .08, .02, .05, CREME, .006)
        for x in (fx0, fx1):
            box(x, s * .03, fz0, .05, .02, fz1 - fz0, CREME, .006)
        cyl(.89, s * .045, 1.0, .012, .05, BRASS, rot=(90, 0, 0)); box(.845, s * .07, 1.015, .13, .02, .022, BRASS, .008); box(.89, s * .028, .93, .04, .008, .18, BRASS, .006)
    box((fx0 + fx1) / 2, 0, fz0, .025, .045, fz1 - fz0, CREME, .004); box((fx0 + fx1) / 2, 0, (fz0 + fz1) / 2, fx1 - fx0, .04, .025, CREME, .004)
    box(w / 2, -.032, 1.06, .24, .012, .05, BRASS, .006)
    tube([(fx0 + .02, .05, fz0 + .29), (fx1 - .02, .05, fz0 + .29)], .005, BRASS)   # halbhohe Scheibengardine
    for i in range(9):
        cyl(fx0 + .045 + i * .06, .048, fz0 + .02, .026, .27, mat('#fffaf0', .95), r2=.024, seg=14)
    for z in (.3, 1.7):
        cyl(0, .03, z, .013, .1, BRASS)


G['haustuer'] = group(haustuer, -HW + .012, FV - .03, 0, 0)
HAUSTUER = G['haustuer'][0].parent


def tuer(winkel):
    """Haustuer: 0 = zu, 100 = offen (nach innen, vor die linke Flurwand)."""
    HAUSTUER.rotation_euler = (0, 0, math.radians(winkel))
    bpy.context.view_layer.update()


# ================================================================ Draussen: Strasse, Nachbarhaus, Laterne mit Pulli, Lampe an der Tuer
with cap() as _g:
    HIMMEL = mat('#9ad4f7', 1, emit=1.0)
    next(n for n in HIMMEL.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = 0
    o = box(0, -34, -6, 90, .1, 40, HIMMEL, 0); o.visible_shadow = o.visible_diffuse = False
    box(0, -12.0, -.45, 60, 20, .3, mat('#8f94a3', .95, noise=.12), 0)                # Strasse
    box(0, -7.6, -.36, 60, 2.2, .26, mat('#cfc8bb', .9, noise=.08), .02)              # Gehweg hier
    box(0, -8.72, -.36, 60, .12, .275, mat('#fbfaf5', .8), .01)                       # weisse Linie auf dem Bordstein
    box(0, -16.4, -.36, 60, 2.0, .26, mat('#cfc8bb', .9, noise=.08), .02)
    box(0, -22, -.36, 60, 9.5, .24, mat('#86bd62', .95, noise=.2), 0)
    box(5.6, -4.2, -.4, 9.0, 5.0, .25, mat('#86bd62', .95, noise=.25), 0); box(-6.6, -4.2, -.4, 9.0, 5.0, .25, mat('#86bd62', .95, noise=.25), 0)
    box(0, -5.6, -.4, 1.5, 2.0, .27, mat('#d8cfc0', .9, noise=.1), .01)
    box(0, -4.98, -.2, 1.5, .7, .17, mat('#c9c0b0', .8), .012); box(0, -5.3, -.3, 1.5, .5, .14, mat('#c9c0b0', .8), .012)
    hedge(1.4, -6.3, 9, -6.3, .75, .5, '#5aa24a'); hedge(-9, -6.3, -1.4, -6.3, .75, .5, '#5aa24a')
    grass(1.2, -5.9, 5, -2.2, 260); flowers(1.4, -5.6, 4.2, -4.6, 26)
    # Haus gegenueber
    def haus(x, y, w, h, wandc, dach, tuerx, tc):
        box(x, y, -.15, w, 5, h, mat(wandc, .9, noise=.05), .02)
        o = prism([(-w / 2 - .35, 0), (w / 2 + .35, 0), (w / 2 - .5, 2.1), (-w / 2 + .5, 2.1)], 5.6, mat(dach, .9, noise=.2, noise_scale=6), (x, y, h - .15), bevel=.03)
        fr, gl, li = mat('#fffaf0', .6), mat('#a8d4ea', .2), mat('#ffd98a', .5, emit=.0)
        for zz in (.75, 2.95):
            for i in range(3):
                q = x + (i - 1) * w / 3.2
                if zz < 1 and abs(q - (x + tuerx)) < .7:
                    box(q, y + 2.53, -.12, 1.0, .06, 2.1, mat(tc, .5), .02); box(q, y + 2.52, -.12, 1.2, .05, 2.25, fr, .02); continue
                box(q, y + 2.52, zz, 1.15, .06, 1.3, fr, .02); box(q, y + 2.56, zz + .09, .96, .03, 1.12, gl, 0); box(q, y + 2.58, zz + .09, .05, .03, 1.12, fr, 0); box(q, y + 2.58, zz + .7, .96, .03, .05, fr, 0)
    haus(1.6, -21.0, 8.2, 4.9, '#f6dfb2', '#c65a3a', 0, '#2f9e8f')
    haus(-9.4, -21.4, 7.6, 4.7, '#dfe9d8', '#8a5a4a', 2.3, '#a8442f'); haus(12.4, -21.4, 7.8, 5.1, '#f2c9b4', '#6a5f78', -2.4, '#3f6fa8')
    tree(6.8, -17.8, 4.2); tree(-3.9, -18.6, 3.8, '#5fa83f')
    # Laterne mit Schaumstoff-Pulli
    LAX, LAY = 4.6, -8.35
    cyl(LAX, LAY, -.1, .055, 3.6, mat('#4a5568', .5)); cyl(LAX, LAY, -.05, .16, 1.75, mat('#e9e6df', .95, noise=.12, noise_scale=12), bevel=.05)
    for z in (.35, .95, 1.5):
        cyl(LAX, LAY, z, .167, .045, mat('#c9502f', .8))
    STRLA = mat('#fff1b8', .5, emit=.5)
    ball(LAX, LAY, 3.62, .19, STRLA, sub=3); cyl(LAX, LAY, 3.76, .22, .1, mat('#4a5568', .5), r2=.03)
G['draussen'] = _g.o
with cap() as _g:
    o = box(0, 9.5, -6, 90, .1, 40, HIMMEL, 0); o.visible_shadow = o.visible_diffuse = False
    # Garten hinter dem Haus (Blick durchs Bullauge)
    for i in range(6):
        o = ball(-2.4 + i * .95, 8.4, .9 + (i % 2) * .4, .85, mat('#66ad4c', .9, noise=.3, noise_scale=3), lumpy=.25, sub=3); o.visible_shadow = False
    for i in range(4):
        o = ball(-.35 + i * .3, 9.1, 3.05 + (i % 2) * .1, .24, mat('#ffffff', 1, emit=.25), sub=3); o.visible_shadow = False
G['garten'] = _g.o
# Lampe an der Haustuer: Schiffslaterne an einem Ausleger der Flurecke, so gesetzt, dass man sie vom Kuechentisch aus im Fenster sieht
with cap() as _g:
    LPX, LPY, LPZ = 2.6, -2.6, 1.6
    wandteil(box(1.09, -3.14, -.3, .06, 2.96, 3.4, PUTZ, 0))
    box(1.2, -3.1, 2.95, .5, 3.0, .1, mat('#c65a3a', .9, noise=.2), .02)
    PF = 3.2
    box(PF, LPY, -.3, .1, .1, 2.85, holz('#fbf1dc', 'z'), .012); box((1.1 + PF) / 2 + .1, LPY, 2.5, PF - .85, .1, .1, holz('#fbf1dc'), .012)
    E = mat('#3a3f55', .45, .3)
    tube([(PF, LPY, LPZ + .44), (LPX + .03, LPY, LPZ + .46), (LPX, LPY, LPZ + .42), (LPX, LPY, LPZ + .32)], .018, E); tube([(PF, LPY, LPZ + .16), (PF - .1, LPY, LPZ + .24), (PF - .26, LPY, LPZ + .45)], .012, E)
    cyl(LPX, LPY, LPZ + .24, .15, .12, E, r2=.04); cyl(LPX, LPY, LPZ + .35, .03, .06, E)
    LATERNE = mat('#fff3c8', .4, emit=.45)
    cyl(LPX, LPY, LPZ, .1, .24, LATERNE, r2=.112)
    for a in range(6):
        tube([(LPX + .115 * math.cos(a * 1.047 + .5), LPY + .115 * math.sin(a * 1.047 + .5), LPZ - .01), (LPX + .128 * math.cos(a * 1.047 + .5), LPY + .128 * math.sin(a * 1.047 + .5), LPZ + .25)], .008, E)
    for z in (LPZ - .02, LPZ + .12):
        tube([(LPX + .122 * math.cos(a * math.pi / 12), LPY + .122 * math.sin(a * math.pi / 12), z) for a in range(24)], .008, E, cyclic=True)
    cyl(LPX, LPY, LPZ - .055, .13, .04, E, bevel=.006)
G['laterne'] = _g.o


# ================================================================ Licht
def leucht(m, c, e):
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value, b.inputs['Base Color'].default_value = rgb(c), e, rgb('#000000') if m is HIMMEL else rgb(c)


def spot(ort, ziel, power, c, winkel, weich=.05, rand=.15):
    d = bpy.data.lights.new('spot', 'SPOT')
    d.energy, d.color, d.spot_size, d.spot_blend, d.shadow_soft_size = power, rgb(c)[:3], math.radians(winkel), rand, weich
    o = bpy.data.objects.new('spot', d)
    o.location = ort
    o.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


SPOT, FENSTERM = Vector((3.2, -5.2, 4.35)), Vector((FX - .02, KV, FZ + .56))


def schablone():
    """Blende vor dem Fensterspot: die Waende lassen Licht durch, der Sonnenfleck soll trotzdem die Form des Fensters haben."""
    def durch(x, z, k=.16):
        q = SPOT.lerp(Vector((x, KV, z)), k)
        return q
    x0, x1, z0, z1 = FX - FW / 2 + .1, FX + FW / 2 - .1, FZ + .05, FZ + FHH - .06
    W_ = 2.2
    zm = FZ + FHH * .65
    for a, b, c, d in ((x0 - W_, x0, z0 - W_, z1 + W_), (x1, x1 + W_, z0 - W_, z1 + W_), (x0, x1, z0 - W_, z0), (x0, x1, z1, z1 + W_), (FX - .03, FX + .03, z0, z1), (x0, x1, zm - .025, zm + .025)):
        me = bpy.data.meshes.new('gobo')
        me.from_pydata([durch(a, c), durch(b, c), durch(b, d), durch(a, d)], [], [(0, 1, 2, 3)])
        o = bpy.data.objects.new('gobo', me)
        bpy.context.scene.collection.objects.link(o)
        me.materials.append(mat('#000000'))
        o.visible_camera = o.visible_diffuse = o.visible_glossy = False
        G.setdefault('schablone', []).append(o)


schablone()


def licht(art):
    """'tag', 'abend' (tiefe Sonne durch Fenster und Haustuer) oder 'nacht' (Haengelampe, draussen dunkelblau, Laterne brennt)."""
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    nacht = art == 'nacht'
    for o in G['schablone']:
        o.hide_render = nacht
    for o in WAENDE:
        o.visible_shadow = o.visible_diffuse = nacht
    if nacht:
        _world('#26357c', '#2f3f8c', .22)
        leucht(HIMMEL, '#1c2660', 1.0)
        leucht(LBIRNE, '#fff0c4', 7); leucht(LATERNE, '#ffe39a', 2.2); leucht(STRLA, '#fff1b8', 4); leucht(LTM, '#ffe08a', 1.6); leucht(FLAMPE, '#fff0c4', .12); leucht(GLUT, '#e08a4a', .5); leucht(SKALA, '#ffe2a0', 1.2)
        point(TX, TY, LZ - .1, 66, '#ffe3bd', .13)
        area(TX, TY, 2.55, 2.4, 40, '#ffe8cc')
        area(.2, -.2, 2.5, 3.0, 26, '#ffe6ca')
        point(LPX, LPY, LPZ - .15, 50, '#ffd48a', .08); point(LPX - .1, LPY + .35, LPZ + .15, 14, '#ffd48a', .1)
        point(LAX, LAY, 3.3, 130, '#ffe0a0', .2)
        area(4, -9, 9, 12, 420, '#6f86e8')
        point(0, -3.0, 2.2, 9, '#ffe0b8', .2)
        bpy.context.scene.view_settings.exposure = .12
        return
    abend = art == 'abend'
    leucht(HIMMEL, '#f7c88a' if abend else '#86c8f0', .8)
    leucht(LBIRNE, '#fff0c4', 1.6 if abend else .7); leucht(LATERNE, '#fff3c8', .45); leucht(STRLA, '#fff1b8', .5); leucht(LTM, '#ffe08a', .9); leucht(FLAMPE, '#fff0c4', .6); leucht(GLUT, '#6b5a5c', .1); leucht(SKALA, '#ffe2a0', .7)
    _sun((58, 0, 26) if abend else (52, 0, 30), 1.9 if abend else 2.1, '#ffd19a' if abend else '#fff0d6', 4)
    _world('#fff0dc' if abend else '#fff7ea', '#ffe9cc' if abend else '#fff4e2', .62 if abend else .74)
    area(0, .3, 2.55, 3, 20, '#fff1d8')
    area(0, -3.0, 2.5, 1.4, 9, '#fff4e4')
    if abend:
        point(TX, TY, LZ - .1, 16, '#ffd7a0', .13)
    # Sonnenfleck durchs Kuechenfenster auf Boden und Tischkante
    spot(SPOT, FENSTERM, 4300 if abend else 3600, '#ffd9a0' if abend else '#ffe9bf', 24)
    bpy.context.scene.view_settings.exposure = .3


def sichtbar(namen, an):
    """Teile fuer den Blick von aussen ausblenden (Kamera steht hinter der Wand). namen: Schluessel aus G."""
    for n in namen.split():
        for o in G[n]:
            o.visible_camera = an
            if o.type != 'EMPTY':
                o.hide_render = not an


FLUR = 'flurdecke flurlinks flurrechts flurhinten laeufer flurlampe haustuerwand haustuer laterne draussen'
A = {'petersen': (.64, .6, 0), 'stuhl_p': (.64, .6, 0), 'stuhl_rein': (-.54, .6, 0), 'stuhl_raus': (-.84, .6, 0), 'gast': (-.74, .6, 0), 'tisch': (TX, TY, TZ),
     'tasse_p': (.16, .52, TZ), 'tasse_g': (-.18, .66, TZ), 'gitter': (1.3, KV + .36, .945), 'spuele': (1.75, -.62, 0), 'fenster': (.92, -.85, 0), 'herd': (HX, 1.32, 0), 'topf': (HX - .2, 1.85, 1.0),
     'kuchen': (2.2, 1.42, 0), 'schrank': (SCHX, 1.3, 0), 'schrank_oben': (SCHX + .14, SCHY - .02, SCHH), 'mitte': (-.2, -.45, 0), 'links': (-1.5, .1, 0), 'rechts': (1.55, .35, 0), 'tuer_k': (0, -1.56, 0),
     'koffer': (.76, -2.75, 0), 'flur': (-.1, -2.75, 0), 'flur_vorn': (-.05, -3.75, 0), 'haken': (-.55, -2.9, 0), 'haustuer': (0, -4.55, 0), 'stufe': (0, -5.0, -.03), 'laterne': (LPX, LPY, LPZ + .12)}

if __name__ == '__main__':
    VORN = ((-.62, -3.2, 1.55), (.1, 1.2, .95), 28)
    ZUM_FENSTER = ((-1.95, 2.8, 1.6), (.3, .1, 1.0), 26)
    licht('tag')
    sichtbar(FLUR + ' vorn', False)
    camera(*VORN)
    render('e4b_petersen', 'a', A, exposure=.3)
    sichtbar(FLUR + ' vorn', True)
    sichtbar('hinten schrank', False)
    camera(*ZUM_FENSTER)
    render('e4b_petersen', 'e', A, exposure=.3)
    sichtbar('hinten schrank', True)
    tuer(0)
    camera((-.36, -1.72, 1.55), (.22, -4.1, .92), 20)
    render('e4b_petersen', 'c', A, exposure=.45)
    licht('abend')
    tuer(98)
    camera((.05, -5.75, 1.38), (0, .6, .95), 32)
    render('e4b_petersen', 'd', A, exposure=.3)
    tuer(0)
    licht('nacht')
    sichtbar('hinten schrank', False)
    camera(*ZUM_FENSTER)
    render('e4b_petersen', 'b', A, exposure=.2)
    sichtbar('hinten schrank', True)
    sichtbar(FLUR + ' vorn', False)
    camera(*VORN)
    render('e4b_petersen', 'n', A, exposure=.2)
