"""Kueche (Folge 6), Umbau von sets/kueche.py (bleibt unveraendert). Der Blick aus dem Fenster wechselt mit der Ansicht:
sw tiefschwarz (#0b0a14, keine Sterne, keine Spiegelung), tg Morgenlicht, nur Himmel, kr Kreisverkehr mit Bronzepferd-Bein, kn dasselbe abends, st leere Raenge, sf Flutlicht und volle Raenge
(Fenster offen), ta nur Gelb, ei weiss, me Meer, bm Baumarkt mit Ziegelpaletten.
Fenster Mitte (.1, 2.5, 1.69), 1.36 x 1.1 m, Fensterbrett leer. Die schmalen Vorhaenge in 3D sitzen genau dort, wo das Requisit e6_vorhang offen haengt.
Tisch (1.95, .7) fuer vier: drei Stuehle und vorn ein Schemel. Topf, Wasserkocher, Tassen, Handy sind Requisiten, die Herdplatte ist frei."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bl
from mathutils import Matrix
import e6_haus_bau as H6
from e6_g2hilfe import quelle, ansichten, licht_egal

ALLE = ('sw', 'tg', 'kr', 'kn', 'st', 'sf', 'ta', 'ei', 'me', 'bm')
SCHWARZ = '#0b0a14'


def _bau():
    s = quelle('kueche', [
        ("box(WX + sx * WW / 4, YB + .1, WZ + WH * .56, WW / 2, .04, .035, F, .008)", "None if ANS == 'sf' else box(WX + sx * WW / 4, YB + .02, WZ + WH * .56, WW / 2, .04, .035, F, .008)"),
        ("box(WX, YB + .1, WZ, .06, .05, WH, F, .01)", "None if ANS == 'sf' else box(WX, YB + .02, WZ, .06, .05, WH, F, .01)"),
        ("tube([(WX - .88, YB - .1, 2.36), (WX + .88, YB - .1, 2.36)], .016, BRASS)", "vorhang3d()"),
        ("    ball(WX + sx * .9, YB - .1, 2.36, .03, BRASS, sub=2)", "    pass"),
        ("    cyl(cx, YB - .1, 2.08 + .05 * math.cos(i * .8) ** 2, .056, .3, mat('#f0604d' if i % 2 else '#ffe9c4', .95), r2=.045)", "    pass"),
        ("        cyl(WX + sx * (.8 - i * .07), YB - .1, 1.2, .045, 1.05, mat('#f0604d' if i % 2 else '#ffe9c4', .95), r2=.04)", "        pass"),
        ("    pot(WX - .46 + i * .31, YB - .07, WZ - .01, c, l, tall=.12 + .06 * (i % 2))", "    pass"),
        ("box(1.03, 2.38, 1.84, .4, .2, .035", "box(1.14, 2.38, 1.84, .34, .2, .035"), ("box(1.03, 2.38, 2.14, .4, .2, .035", "box(1.14, 2.38, 2.14, .34, .2, .035"),
        ("cyl(.91 + i * .115, 2.38, 1.875", "cyl(1.04 + i * .1, 2.38, 1.875"), ("pot(1.0, 2.38, 2.175", "pot(1.12, 2.38, 2.175"),
        ("group(leaf, DX + DW / 2 + .01, YB - .05, 0, -52)", "group(leaf, DX - DW / 2 + .02, YB + .05, 0, 0)"),
        ("    box(0, .18, .82, .42, .045, .1, m, .02)", "    box(0, .18, .823, .426, .052, .1, m, .02)"),
        ("TX, TY = 1.98, .62", "TX, TY = 1.95, .7"), ("lampe(2.0, .75, 1.98)", "lampe(1.95, .7, 2.1)"),
        ("    for i in range(22):\n        a, q", "    for i in range(0):\n        a, q"),
        ("    cyl(TX + .05, TY + .05, .745", "    0 and cyl(TX + .05, TY + .05, .745"), ("        ball(TX + dx, TY + dy, .765 + dz", "        0 and ball(TX + dx, TY + dy, .765 + dz"),
        ("    cyl(TX - .27, TY - .12", "    0 and cyl(TX - .27, TY - .12"),
        ("    group(chair, TX - .1, TY + .72, 0, 8)\n    group(chair, TX + .74, TY - .02, 0, -82)", "    group(chair, 1.1, .7, 0, 90); group(chair, 2.8, .7, 0, -90); group(chair, 1.95, 1.5, 0, 0); group(schemel, 1.95, -.1)")],
        bis='# ---------- Kaffeetafel (Ansicht c) ----------')
    i, j = s.index('# Draussen vor dem Fenster'), s.index('# Kacheln\n')
    return s[:i] + s[j:]


def vorhang3d():
    """Stange und schmale Vorhaenge wie das Requisit e6_vorhang mit auf: 1 (Mitte (.1, 2.3, 1.69), 1.5 x 1.1 m)."""
    zt = 1.69 + .565
    tube([(WX - .885, YB - .17, zt), (WX + .885, YB - .17, zt)], .016, mat('#c98a4a', .6))
    for s in (-1, 1):
        ball(WX + s * .895, YB - .17, zt, .034, mat('#c98a4a', .6), sub=3)
        box(WX + s * .85, YB - .09, zt - .012, .02, .17, .024, mat('#c98a4a', .6), .004)
        for i in range(5):
            cyl(WX + s * (.79 - i * .034), YB - .16 + .008 * (i % 2), zt - 1.12, .028, 1.12, mat('#ffb84a' if i % 2 == 0 else '#f7a93a', .95), r2=.024, seg=18)
        for i in range(4):
            for q in (0, 1):
                ball(WX + s * (.77 - q * .075), YB - .19, zt - .16 - i * .27 - q * .12, .013, mat('#fff0d8', .9), scale=(.6, .4, 1), sub=2)


def schemel():
    m = mat('#d98b45', .6, wood=True)
    cyl(0, 0, .43, .19, .045, m, bevel=.012); cyl(0, 0, .47, .165, .03, mat('#e8604c', .95), bevel=.012)
    for sx in (-1, 1):
        for sy in (-1, 1):
            tube([(sx * .1, sy * .1, .44), (sx * .16, sy * .16, .015)], .02, m)
    tube([(-.13, -.13, .2), (.13, -.13, .2), (.13, .13, .2), (-.13, .13, .2)], .012, m, True)


def tritt():
    """Tritthocker, oben z .25."""
    m = mat('#5fb0d8', .6)
    box(0, 0, .21, .4, .3, .04, m, .015)
    for s in (-1, 1):
        box(s * .16, 0, 0, .035, .26, .215, m, .012)
    box(0, .1, .08, .3, .025, .08, m, .008)


def ringsum():
    """Vierte Wand, rechte und linke Wand moeblieren: beide Tischkameras sehen dorthin."""
    L = gegenwand(-3.4, 7.0, H, WALL, sockel=mat('#5fae8a', .55), sockelh=.9, leiste='#fff3dc', bilder=[(-1.9, 1.5, .5, .4, '#8fd0ff'), (-1.25, 1.62, .4, .5, '#ffb38a'), (2.5, 1.45, .56, .62, '#a9e0b0')])
    with cap() as c:
        box(.6, -3.17, .08, 1.9, .42, .82, mat(GREEN, .55), .01); box(.6, -3.17, .9, 1.98, .48, .05, mat(OAK, .5, wood=True), .012)
        for i in range(4):
            box(-.1 + i * .47, -2.95, .14, .45, .03, .7, mat(GREEN2, .5), .012); ball(-.1 + i * .47 + .15, -2.92, .72, .02, BRASS, sub=3)
        for z in (1.5, 1.95):
            box(.6, -3.25, z, 1.7, .22, .035, mat(OAK, wood=True), .01)
        for i, q in enumerate(('#5fb0d8', '#ffc24a', '#f0604d', '#5fae8a', '#fff1d2', '#5fb0d8')):
            cyl(-.05 + i * .26, -3.25, 1.535, .05, .1, mat(q, .4), r2=.06, bevel=.006); cyl(-.05 + i * .26, -3.31, 2.11, .12, .015, mat(q, .3), rot=(80, 0, 0), bevel=.004)
        group(lambda: plant(0, 0, 1.15, '#e07a3f'), -3.05, -3.0)
        group(lambda: picture(0, 0, 1.55, .62, .5, '#8fd0ff', '#ffe28a'), 3.495, -.15, 0, -90); group(lambda: picture(0, 0, 1.62, .4, .5, '#a9e0b0', '#fff3d6', frame='#fff3dc'), 3.495, .5, 0, -90)
        group(lambda: picture(0, 0, 1.75, .5, .4, '#ffd98a', '#e8553c'), 3.495, -1.0, 0, -90)
        # linke Wand: Bord mit Dosen, Bild, Obstkiste; Teppich
        box(-3.4, .35, 1.45, .2, 1.1, .035, mat(OAK, wood=True), .01)
        for i, q in enumerate(('#5fb0d8', '#f0604d', '#ffc24a', '#5fae8a')):
            cyl(-3.4, -.02 + i * .25, 1.485, .06, .16, mat(q, .4), r2=.065, bevel=.006)
        group(lambda: picture(0, 0, 1.5, .5, .6, '#ffb38a', '#fff3d6', frame='#fff3dc'), -3.495, -.75, 0, 90)
        box(-3.28, .35, 0, .36, .95, .5, mat('#d99a56', .7, wood=True), .02)
        for i, q in enumerate(('#e8432f', '#ffc21f', '#8ccb3e', '#ff9a2e', '#e8432f', '#8ccb3e', '#ffc21f', '#ff9a2e')):
            ball(-3.35 + (i % 2) * .16, .05 + i // 2 * .2, .54, .085, mat(q, .4), sub=3)
        for k in range(3):
            cyl(-1.35, -.6, .001 + k * .004, 1, .012, mat(('#3f8fc9', '#fbe9c8', '#5fb0d8')[k], 1, noise=.12, noise_scale=30), seg=64).scale = (.95 - .25 * k, .7 - .2 * k, 1)
    licht_egal(c.o)


def welt(name, bis):
    g = {'__name__': 'x', '__file__': __file__}
    exec(compile(quelle(name, bis=bis), name + '.py', 'exec'), g)
    return g


def aussen(fn, z):
    """fn() baut in Hauskoordinaten (Nullpunkt Tuerschwelle, vorn = -y); danach so drehen, dass das Kuechenfenster des Hauses (2.9, 0, 1.75) unser Fenster ist."""
    return H6.gruppe(fn, 3.0, 2.78, z, 180)


def fluegel():
    """Zwei nach aussen geoeffnete Fensterfluegel."""
    def f(s):
        w, h = WW / 2 - .01, WH - .02
        for z in (0, h - .05):
            box(s * w / 2, 0, z, w, .045, .05, F, .008)
        for x in (.025, w - .025):
            box(s * x, 0, 0, .05, .045, h, F, .008)
        box(s * w / 2, 0, h * .56, w, .03, .035, F, .006)
    for s in (-1, 1):
        group(lambda: f(s), WX - s * (WW / 2), YB + .2, WZ + .01, s * 68)


def tafel_wand(c, y=2.9, e=0.0):
    """Eine einzige Farbe vor dem Fenster."""
    o = box(WX, y, -1.5, 14, .05, 8, mat(c, 1, emit=e), 0)
    o.visible_shadow = False
    return o


def meer():
    terrain(90, 30, mat('#f3dcae', .95, noise=.12, noise_scale=1.5), x=0, y=15.5, z=0, amp=.12, scale=.3)
    w = mat('#2f9fd0', .25, noise=.2, color2='#54bfe0', noise_scale=.22, emit=.12)
    box(0, 160, -.1, 700, 300, .3, w, 0)
    for i in range(4):
        o = box(0, 10.4 + i * 1.5, .195, 90, .3 - .05 * i, .02, mat('#ffffff', .8, emit=.25), .01)
        o.visible_shadow = False
    for i in range(170):
        a = random.random()
        y = 13 + 120 * a * a
        o = ball(random.uniform(-.75, .75) * (y + 3), y, .2, .12 + y * .010, mat('#eafaff', .5, emit=.5), scale=(random.uniform(2, 5), .4, .1), sub=2)
        o.visible_shadow = False
    for x, y, z, s in ((-22, 120, 20, 5), (24, 130, 30, 6)):
        cloud(x, y, z, s)


def baumarkt():
    box(0, 25, -.1, 90, 45, .1, mat('#7a8096', .9, noise=.12, noise_scale=1.2), 0)
    for i in range(9):
        box(-12 + i * 3, 15.5, .002, .12, 5, .004, mat('#f3f0e2', .9), 0)
    holz = mat('#e0b070', .8, wood=True)

    def palette(n):
        for k in range(3):
            box(0, -.45 + k * .45, 0, 1.24, .1, .1, holz, .01)
        for k in range(5):
            box(-.52 + k * .26, 0, .1, .2, 1.04, .03, holz, .006)
        for r in range(n):
            for k in range(9):
                for q in (0, 1):
                    prism([(-.056, 0), (.056, 0), (.05, .1), (.02, .135), (-.02, .135), (-.05, .1)], .5, mat(random.choice(('#cf5638', '#b84a30', '#d8623f', '#c45034')), .85, noise=.12), (-.5 + k * .125 + random.uniform(-.006, .006), -.25 + q * .5, .13 + r * .142), bevel=.012)
        for x in (-.32, .32):
            for y in (-.512, .512):
                box(x, y, .1, .035, .01, .04 + n * .142, mat('#3f7fd1', .5), 0)
            box(x, 0, .13 + n * .142, .035, 1.03, .008, mat('#3f7fd1', .5), 0)
    for x, y, n in ((-2.05, 6.3, 8), (-.35, 6.5, 7), (1.35, 6.2, 9), (-3.0, 9.4, 9), (-1.1, 9.6, 8), (.75, 9.4, 9), (2.6, 9.5, 8), (-4.6, 12.6, 9), (-2.4, 12.8, 9), (-.2, 12.6, 9), (2.0, 12.8, 8), (4.2, 12.6, 9)):
        group(lambda: palette(n), x, y, 0, random.uniform(-7, 7))
    box(0, 34, 0, 60, 14, 6.2, mat('#ff8a2e', .8, noise=.05), .05); box(0, 26.9, 4.9, 60, .3, 1.5, mat('#fff0d8', .7), .03); box(0, 26.9, 0, 60, .3, 1.0, mat('#3f4a70', .8), .02)
    text('BAUMARKT', .1, 26.7, 5.05, 1.35, mat('#d8432f', .5), extrude=.05)
    for i in range(12):
        box(-22 + i * 4, 26.95, 1.5, 2.6, .1, 2.2, mat('#bfe6f5', .2), .03)
    for x in (-7.5, 8.5):
        tree(x, 21, 4.4, '#5aa83e')


for ANS in ansichten(ALLE):
    TAG = ANS not in ('sw', 'kn', 'sf')
    bl.reset(11)
    exec(compile(_bau(), 'kueche.py', 'exec'), globals())
    for _o in FLUR.o + GARTEN2.o:
        bpy.data.objects.remove(_o)
    bpy.context.view_layer.update()
    for _o in TA.o:                                       # Tisch etwas groesser, damit vier Platz haben
        _o.matrix_world = Matrix.Translation((TX, TY, 0)) @ Matrix.Diagonal((1.13, 1.13, 1, 1)) @ Matrix.Translation((-TX, -TY, 0)) @ _o.matrix_world
    box(DX, YB + .1, -.05, DW, .3, .065, mat('#a8683a', wood=True), .01); box(DX, YB + .24, 0, 1.4, .05, 2.4, '#3d2f2a', 0)
    group(tritt, .45, 1.62)
    ringsum()
    A6 = {'tisch': (1.95, .7, 0), 'tischplatte': (1.95, .7, .745), 'stuhll': (1.1, .7, 0), 'stuhlr': (2.8, .7, 0), 'stuhlh': (1.95, 1.5, 0), 'schemel': (1.95, -.1, 0), 'fenster': (.1, 1.45, 0), 'hocker': (.45, 1.62, .25),
          'herd': (HX, 1.45, 0), 'topf': (HX + .02, 2.12, .925), 'arbeit': (-.98, 2.1, .92), 'vorhang': (WX, 2.32, 1.69), 'lampe': (1.95, .7, 2.1), 'mitte': (.1, .2, 0), 'tuer': (DX, 2.1, 0), 'spuele': (WX, 1.45, 0)}
    AUS_L = []
    # ---------- Blick aus dem Fenster ----------
    if ANS == 'sw':
        o = box(WX, YB + .13, WZ - .2, WW + .4, .02, WH + .4, mat(SCHWARZ, 1), 0)
        for n_ in o.data.materials[0].node_tree.nodes:
            if n_.type == 'BSDF_PRINCIPLED':
                n_.inputs['Specular IOR Level'].default_value = 0
    elif ANS in ('kr', 'kn'):
        K = welt('e6_kreisel', "WANT = sys.argv")
        K['AUS'] = (-140, 38, 142, -32)                   # keine Ausfahrt genau vor dem Fenster

        def draussen():
            K['strassen'](); K['insel'](); K['rundherum'](ANS == 'kn')
        aussen(draussen, -.16)
        H6.gruppe(K['denkmal'], -5.95, 4.75, -1.22)
        A6.update({'spurinnen': (.1, 9.25, -.16), 'spuraussen': (.1, 12.2, -.16), 'pferdebein': (.1, 4.8, 1.1)})
    elif ANS in ('st', 'sf'):
        K = welt('e6_stadion', "WANT = sys.argv")
        aussen(lambda: (K['raenge'](ANS == 'sf'), K['feld'](True), K['masten'](ANS == 'sf')), -.16)
        for k_ in range(9):                               # Rasenstreifen vor dem Fenster etwas hoeher, damit man ihn ueber dem Fensterbrett sieht
            box(.1, 6 + k_ * 1.9, -.1, 60, 1.9, .42, mat('#6fc24e' if k_ % 2 else '#5fb244', .95, noise=.1), 0)
        if ANS == 'sf':
            fluegel()
        A6['rasen'] = (.1, 12, .32)
    elif ANS == 'ta':
        c = cyl(WX + .6, 14.6, -6, 9.5, 24, mat('#ffc91f', .35, noise=.03, noise_scale=.3), seg=160); c.visible_shadow = False
        tafel_wand('#ffc91f', 30)
    elif ANS == 'ei':
        tafel_wand('#ffffff', 16, .95)
        terrain(40, 14, mat('#ffffff', .95, emit=.35), x=0, y=9, z=.1, amp=.25, scale=.4)
        A6['eisberg'] = (.1, 7.5, .3)
    elif ANS == 'me':
        meer()
    elif ANS == 'bm':
        baumarkt(); A6['palette'] = (-.35, 6.5, 0)
    elif ANS == 'tg':
        for x, y, z, s in ((-6, 60, 22, 4), (13, 60, 27, 4)):
            cloud(x, y, z, s)
        hedge(-12, 12, 12, 12, 1.0, .8, '#6fb04a'); tree(4.4, 15, 4.2, '#66b548'); tree(-4.0, 16, 4.6, '#5aa83e')
        box(0, 30, -.1, 90, 55, .1, mat('#8ccb58', .95, noise=.2), 0)
    # ---------- Licht ----------
    for k in list(bl._mats):                              # Lampe ueber dem Tisch
        if k[0] == '#fff1c0' and k[3] == 3:
            bl._mats[k].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .6 if TAG else 4
    if ANS == 'sw':
        bl._world('#ffdcb0', '#ffdcb0', .34)
        area(0, -.8, 2.7, 3, 50, '#ffdcab'); point(1.95, .7, 1.95, 32, '#ffc67a', .14); point(HX, 2.2, 1.66, 5, '#ffd08a'); bl._sun((48, 0, 30), .7, '#ffd9a8', 6)
        EX = .08
    elif ANS == 'kn':
        bl._world('#4a4f9a', '#c98a9a', .6)
        area(0, -.8, 2.7, 3, 50, '#ffdcab'); point(1.95, .7, 1.95, 32, '#ffc67a', .14); point(HX, 2.2, 1.66, 5, '#ffd08a')
        bl._sun((50, 0, 140), 1.1, '#a9b4ff', 3); area(WX, 5.2, 4.4, 3.0, 60, '#ffd9a8')
        EX = .12
    elif ANS == 'sf':
        bl._world('#1c2464', '#5a5aa8', .55)
        area(0, -.8, 2.7, 3, 46, '#ffe4be'); point(1.95, .7, 1.95, 26, '#ffc67a', .14); point(HX, 2.2, 1.66, 4, '#ffd08a')
        bl._sun((50, 0, 150), 2.6, '#f4f8ff', 1.0); bl._sun((48, 0, -150), 1.6, '#f4f8ff', 1.0)
        EX = .05
    else:
        sky = {'ei': ('#ffffff', '#ffffff'), 'ta': ('#ffe28a', '#fff0c0')}.get(ANS, ('#6cbcf8', '#dcf0ff'))
        bl._world(*sky, .7 if ANS != 'ta' else .55)
        bl._sun({'tg': (62, 0, 152), 'me': (54, 0, 150)}.get(ANS, (52, 0, 148)), {'tg': 3.4, 'ei': 1.0, 'ta': 1.8}.get(ANS, 2.8), '#ffe9c4' if ANS == 'tg' else '#fff3dc', 1.6)
        bl._sun((52, 0, -30), 1.0, '#fff0dc', 6)
        area(0, -.8, 2.7, 3, 34, '#fff0d8'); area(WX, 2.42, 1.7, 1.0, 12, {'ta': '#ffd84a', 'ei': '#f4faff'}.get(ANS, '#fff0d0'), rot=(90, 0, 180))
        EX = .02
    camera((.55, -.9, 1.45), (0, 2.3, 1.35), 30)
    render('e6_kueche', ANS, A6, exposure=EX)
