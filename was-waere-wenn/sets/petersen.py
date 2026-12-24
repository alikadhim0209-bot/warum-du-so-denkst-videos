"""Haus von Herrn Petersen (Folge 4). a = Kueche mit zwei Stuehlen, Fenster, Flur mit Koffer; b = Hauseingang mit Treppe, Lampe, Gartentor, Gehweg.
Varianten nach dem ersten Buchstaben der Fahrt (sets/fahrten/petersen.py): t = Tag, n = Nacht, e = Epilog (Nacht, Lampe an), a = Abend."""
from bl import *
import bl

W, H, YB = 5.2, 2.75, 2.2
ART = (sys.argv[sys.argv.index('--fahrt') + 1] if '--fahrt' in sys.argv else 't')[0]
NACHT = ART in 'nexy'  # y = Epilog wie x (Koffer leer auf dem Schrank), aber beide Stuehle an ihrem Platz; yr... = ohne Petersens Stuhl


def gruppe(fn, x, y, z=0, rot=0, kipp=(0, 0)):
    alt = set(bpy.data.objects)
    fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler = (x, y, z), (math.radians(kipp[0]), math.radians(kipp[1]), math.radians(rot))
    bpy.context.scene.collection.objects.link(e)
    neu = [o for o in bpy.data.objects if o not in alt and o is not e]
    for o in neu:
        if o.parent is None:
            o.parent = e
    return neu


def stuhl(c='#c9703a'):
    """Kuechenstuhl, Sitz z .45, Lehne bei y = +.19 (Blick nach -y)."""
    w = mat(c, .55, wood=True)
    for x in (-.18, .18):
        box(x, -.17, 0, .045, .045, .44, w, .01)
        box(x, .19, 0, .045, .045, .95, w, .01)
    box(0, 0, .43, .44, .43, .045, mat('#e9b46a', .6, wood=True), .016)
    for z in (.6, .74, .87):
        box(0, .19, z, .34, .03, .07, w, .01)
    box(0, -.17, .2, .34, .03, .03, w, .006)


def dielen(x0, x1, y0, y1, c, s=.3):
    n = int((x1 - x0) / s)
    for i in range(n):
        k = 1 - random.choice([0, .06, .12, .18])
        q = '#%02x%02x%02x' % tuple(int(int(c[j:j + 2], 16) * k) for j in (1, 3, 5))
        box(x0 + (i + .5) * (x1 - x0) / n, (y0 + y1) / 2, -.1, (x1 - x0) / n - .008, y1 - y0, .1, mat(q, .6, wood=True), .004)
    box((x0 + x1) / 2, (y0 + y1) / 2, -.16, x1 - x0, y1 - y0, .08, '#4a2f1e', 0)


def bild_leuchtturm(x, y, z, w=.6, h=.8, rot=0):
    def f():
        box(0, 0, -h / 2, w, .04, h, mat('#8a5a33', wood=True), .012)
        box(0, -.022, -h / 2 + .05, w - .1, .01, h - .1, mat('#9fd4f0', .9), 0)
        box(0, -.03, -h / 2 + .05, w - .1, .01, h * .22, mat('#3f7fa8', .9), 0)
        prism([(-.09, 0), (.09, 0), (.055, h * .5), (-.055, h * .5)], .012, mat('#ffffff', .9), (0, -.036, -h * .28))
        for i in range(2):
            box(0, -.044, -h * .2 + i * h * .17, .15 - i * .03, .006, h * .08, mat('#e2453a', .9), 0)
        box(0, -.036, h * .22, .1, .012, .07, mat('#ffe28a', emit=.8), 0)
        prism([(-.07, 0), (.07, 0), (0, .07)], .012, mat('#e2453a'), (0, -.036, h * .22 + .07))
    gruppe(f, x, y, z, rot)


def koffer():
    m = mat('#8a4f2c', .7, noise=.12)
    box(0, 0, 0, .74, .26, .52, m, .05)
    for x in (-.24, .24):
        box(x, 0, -.002, .06, .275, .53, mat('#5a3420', .7), .02)
        box(x, -.142, .34, .08, .02, .07, mat('#e0b050', .3, .6), .008)
    tube([(-.1, 0, .52), (-.09, 0, .6), (.09, 0, .6), (.1, 0, .52)], .016, '#5a3420')
    box(0, 0, .515, .7, .235, .012, mat('#d8d2c4', 1, noise=.25, noise_scale=14), .004)                  # Staub
    for x, z, c in ((-.08, .2, '#3f7fa8'), (.08, .12, '#e2453a')):
        box(x, -.134, z, .15, .006, .1, c, .003)


# ================================================================ a: Kueche
def kueche():
    reset(41)
    wand, holz, creme = mat('#f3dfae', .9, noise=.05, noise_scale=1.5), mat('#4f8fb0', .6), '#fff6e2'
    dielen(-W / 2, W / 2, -2.6, 4.2, '#c98f58')
    TL, TR, TH = 1.35, 2.3, 2.1                                                                          # Tuer zum Flur in der Rueckwand
    box((-W / 2 + TL) / 2, YB + .08, 0, TL + W / 2, .16, H, wand, 0)
    box((TR + W / 2) / 2, YB + .08, 0, W / 2 - TR, .16, H, wand, 0)
    box((TL + TR) / 2, YB + .08, TH, TR - TL, .16, H - TH, wand, 0)
    for x in (TL - .03, TR + .03):
        box(x, YB - .02, 0, .1, .24, TH + .05, creme, .015)
    box((TL + TR) / 2, YB - .02, TH, TR - TL + .16, .24, .1, creme, .015)
    for s in (-1, 1):
        box(s * (W / 2 + .1), .8, 0, .2, 7.0, H, wand, 0)
    # Holzpaneel unten
    for a, b in ((-W / 2, TL - .09), (TR + .09, W / 2)):
        n = max(1, int((b - a) / .2))
        for i in range(n):
            box(a + (i + .5) * (b - a) / n, YB - .02, 0, (b - a) / n - .012, .03, .95, holz, .006)
        box((a + b) / 2, YB - .035, .95, b - a, .07, .05, creme, .01)
    for s in (-1, 1):
        for i in range(23):
            box(s * (W / 2 - .02), -2.5 + i * .2, 0, .03, .188, .95, holz, .006)
        box(s * (W / 2 - .035), -.2, .95, .07, 4.8, .05, creme, .01)
    # Fenster ueber der Spuele
    fx = -.35
    box(fx, YB - .02, 1.18, 1.2, .1, 1.05, creme, .02)
    box(fx, YB - .06, 1.24, 1.08, .06, .93, mat('#1f2f6a', .3, emit=.35) if NACHT else mat('#aee0ff', .3, emit=.85), 0)
    if NACHT:
        for x, z in ((-.7, 2.02), (-.1, 1.95), (.02, 1.72), (-.55, 1.7)):
            ball(x, YB - .1, z, .012, mat('#ffffff', emit=2), sub=2)
    else:
        prism([(-.5, 0), (.5, 0), (.5, .2), (.1, .32), (-.3, .2)], .01, mat('#7cc24a', emit=.3), (fx, YB - .095, 1.25))
    box(fx, YB - .1, 1.24, .05, .05, .93, creme, .01); box(fx, YB - .1, 1.75, 1.08, .05, .045, creme, .01)
    box(fx, YB - .15, 1.12, 1.4, .3, .06, creme, .015)
    for s in (-1, 1):
        for i in range(4):
            cyl(fx + s * (.42 + i * .07), YB - .2, 1.55, .035, .75, mat('#e2453a' if i % 2 else '#fff0dc', .95), r2=.03)
    tube([(fx - .75, YB - .2, 2.32), (fx + .75, YB - .2, 2.32)], .016, '#8a5a33')
    # Unterschraenke, Spuele, Herd
    for x, w in ((-2.05, .95), (-1.05, .95), (-.1, .9), (.75, .75)):
        if x == -1.05:
            continue
        box(x, YB - .33, .06, w - .02, .56, .8, mat('#eef3f2', .5), .012)
        box(x, YB - .625, .12, w - .1, .03, .68, mat('#dbe6e8', .5), .012)
        ball(x + w * .32, YB - .65, .66, .022, mat('#e0b050', .3, .6), sub=3)
    box(-.45, YB - .33, .86, 4.2, .62, .05, mat('#c98748', .5, wood=True), .012)
    box(-1.05, YB - .34, .0, .72, .6, .93, mat('#f7f2e6', .35), .025)                                  # Herd
    box(-1.05, YB - .66, .2, .56, .03, .4, mat('#3a3f55', .3), .012); tube([(-1.29, YB - .69, .66), (-.81, YB - .69, .66)], .014, mat('#cfd6e0', .3, .6))
    for i in range(4):
        cyl(-1.28 + i * .15, YB - .665, .78, .03, .03, '#e2453a', rot=(90, 0, 0))
    for x, y in ((-1.22, -.2), (-.88, -.2), (-1.22, -.48), (-.88, -.48)):
        cyl(x, YB + y, .93, .11, .015, '#3a3f55')
    cyl(-1.2, YB - .45, .945, .13, .2, mat('#e2453a', .35), bevel=.015); tube([(-1.32, YB - .55, 1.1), (-1.5, YB - .7, 1.13)], .016, '#3a3040')      # Milchtopf
    box(-.35, YB - .36, .9, .56, .4, .02, mat('#cfd6e0', .3, .6), .01); tube([(-.35, YB - .12, .9), (-.35, YB - .12, 1.12), (-.35, YB - .3, 1.12), (-.35, YB - .3, 1.05)], .016, mat('#cfd6e0', .3, .6))
    # Regal links oben mit Tassen, Dosen, Steuerrad
    for z in (1.5, 1.95):
        box(-1.95, YB - .14, z, 1.1, .24, .035, mat('#c98748', wood=True), .01)
    for i, c in enumerate(('#4f8fb0', '#e2453a', '#ffd23e', '#ffffff', '#4f8fb0')):
        cyl(-2.36 + i * .2, YB - .14, 1.535, .055, .13 + .04 * (i % 2), mat(c, .4), bevel=.008)
        cyl(-2.36 + i * .2, YB - .14, 1.985, .05, .1, mat(c, .4), r2=.06, bevel=.006)
    def rad():
        for i in range(24):
            a, b = i / 24 * 6.283, (i + 1) / 24 * 6.283
            tube([(math.cos(a) * .27, 0, math.sin(a) * .27), (math.cos(b) * .27, 0, math.sin(b) * .27)], .026, mat('#9a5a2e', wood=True))
        for i in range(8):
            a = i / 8 * 6.283
            tube([(0, 0, 0), (math.cos(a) * .36, 0, math.sin(a) * .36)], .015, mat('#b8703a', wood=True))
        cyl(0, 0, -.02, .06, .05, mat('#e0b050', .3, .6), rot=(90, 0, 0))
    gruppe(rad, .82, YB - .07, 1.72)
    # rechte Wand: Leuchtturm, Barometer, kleine Kommode; linke Wand: Schiffe
    bild_leuchtturm(W / 2 - .02, .9, 1.62, .62, .82, -90)
    cyl(W / 2 - .03, .2, 1.6, .13, .04, mat('#e0b050', .3, .6), rot=(0, 90, 0)); cyl(W / 2 - .06, .2, 1.6, .1, .03, '#ffffff', rot=(0, 90, 0))
    gruppe(lambda: picture(0, 0, 1.6, .7, .5, '#8fd0ff', '#ffffff'), -W / 2 + .02, .5, 0, 90)
    gruppe(lambda: picture(0, 0, 1.7, .4, .5, '#f0c070', '#4f8fb0'), -W / 2 + .02, -.3, 0, 90)
    # Tisch
    TX, TY = .3, .2
    box(TX, TY, .70, 1.2, .84, .045, mat('#c98748', .5, wood=True), .015)
    box(TX, TY, .742, 1.02, .87, .008, mat('#e8f0f2', .9), .002)
    for i in range(6):
        box(TX - .45 + i * .18, TY, .7455, .07, .872, .006, mat('#4f8fb0', .9), 0)
    for sx in (-.5, .5):
        for sy in (-.33, .33):
            box(TX + sx, TY + sy, 0, .07, .07, .7, mat('#a8653a', wood=True), .012)
    # Stuehle: DU links (wird in den Fahrten verschoben), Petersen rechts
    S1 = gruppe(stuhl, TX - (.62 if ART == 'x' else .98), TY, 0, 90)                                                             # Lehne nach -x: Blick nach +x
    S2 = gruppe(stuhl, TX + (60 if ART == 'y' and 'yr' in sys.argv[sys.argv.index('--fahrt') + 1] else .98), TY, 0, -90)
    # Teppich, Pendellampe
    cyl(TX, TY, .0, 1.5, .012, mat('#d9e4ea', .95, noise=.1), bevel=.004); cyl(TX, TY, .002, 1.32, .013, mat('#4f8fb0', .95, noise=.1), bevel=.004); cyl(TX, TY, .004, 1.2, .014, mat('#d9e4ea', .95, noise=.1), bevel=.004)
    tube([(TX, TY, 2.0), (TX, TY, H)], .012, '#3a3f55')
    cyl(TX, TY, 1.86, .3, .2, mat('#e2453a', .4), r2=.08); ball(TX, TY, 1.86, .09, mat('#fff1c4', emit=3), sub=3)
    # Flur mit Koffer, Garderobe, Haustuer
    for y0, y1 in ((YB + .16, 4.2),):
        fl = mat('#8fb4bc' if NACHT else '#a9ccd0', .9, noise=.05)
        box(TL - .35, (y0 + y1) / 2, 0, .1, y1 - y0, H, fl, 0); box(W / 2 - .015, (y0 + y1) / 2, 0, .03, y1 - y0, H, fl, 0)
        box(1.9, y1 + .06, 0, 2.2, .12, H, fl, 0)
    box(1.5, 4.12, 0, .95, .08, 2.05, mat('#2f6378', .5), .02); cyl(1.5, 4.06, 1.55, .17, .05, mat('#ffe9b0' if not NACHT else '#2c3a80', .3, emit=.5), rot=(90, 0, 0))
    if ART in 'xy':                                                                                        # Epilog: Koffer liegt offen und leer auf dem Schrank
        hz = mat('#a8653a', wood=True); box(2.02, 3.5, 0, 1.0, .44, 1.36, hz, .02); box(2.02, 3.5, 1.36, 1.08, .5, .05, mat('#8a4f2c', wood=True), .01)
        for _s in (-1, 1): box(2.02 + _s * .245, 3.27, .1, .46, .02, 1.18, mat('#c07a48', wood=True), .012); ball(2.02 + _s * .05, 3.25, .75, .025, mat('#e0b050', .3, .6), sub=2)
        kf, kd = mat('#8a4f2c', .7, noise=.12), mat('#c9a878', .9); z = 1.41
        box(2.02, 3.46, z, .78, .36, .02, kd, 0)
        for _s in (-1, 1): box(2.02 + _s * .39, 3.46, z, .03, .38, .15, kf, .008); box(2.02, 3.46 + _s * .18, z, .8, .03, .15, kf, .008)
        q = box(2.02, 3.68, z + .13, .8, .05, .4, kf, .02); box(2.02, 3.645, z + .16, .72, .012, .34, kd, 0)
    else:
        gruppe(koffer, 2.02, 3.35, 0, -14)
    tube([(2.35, 3.9, 0), (2.35, 3.9, 1.75)], .025, '#8a5a33')
    cyl(2.35, 3.85, 1.0, .17, .7, mat('#f2c23a', .7), r2=.08)                                             # Oelzeug
    # Licht
    if NACHT:
        bl._world('#5a6fc0', '#4a5cb0', .34)
        point(TX, TY - .1, 1.75, 62, '#ffc67a', .2); area(TX, -1.4, 2.6, 2.2, 34, '#ffdca8'); area(1.8, 3.1, 2.7, .9, 24, '#ffd08a')
    else:
        light_room(sun=(52, 0, 35), power=2.1, ambient=.6, fill=46, h=2.65); area(1.8, 3.1, 2.7, .9, 30, '#fff0d0'); point(TX, TY - .1, 1.7, 12, '#ffcf8a', .2)
    return S1, S2, TX, TY


# ================================================================ b: Hauseingang (Front y = 0, Blick nach +y)
def eingang():
    reset(43)
    dunkel = NACHT
    LAMPE = ART == 'e' or ART == 'a'
    terrain(160, 160, mat('#5aa040', .95, noise=.2, noise_scale=1.2), z=-.04, res=4)
    # Haus
    wand = mat('#eef2ee', .9, noise=.04, noise_scale=2, bump=.04)
    HW, HH = 7.4, 4.9
    box(0, 3.0, 0, HW, 6.0, HH, wand, .02)
    box(0, -.02, 0, HW + .06, .12, .6, mat('#3f6f9a', .8, noise=.08), .02)
    for s in (-1, 1):
        for i in range(11):
            w = .4 if i % 2 else .27
            box(s * (HW / 2 - w / 2 + .03), -.01, .62 + i * .39, w, .07, .355, '#ffffff', .02)
    D, RH = 3.6, 2.5
    prism([(-D, 0), (D, 0), (0, RH)], HW + .8, mat('#c2503c', .85, noise=.2, noise_scale=7), (0, 3.0, HH), (0, 0, 90))
    sl = math.atan2(RH, D)
    for r in range(9):
        for i in range(34):
            k = (r + .5) * .42
            o = box(-HW / 2 - .3 + i * .244 + (r % 2) * .12, -.6 + k * math.cos(sl), 0, .236, .46, .05, random.choice([mat(c, .85) for c in ('#c85540', '#b8492f', '#d1604a')]), .02, seg=2)
            o.location.z = HH + k * math.sin(sl) + .05; o.rotation_euler = (sl + .06, 0, 0)
    box(0, -.5, HH - .1, HW + .7, .3, .1, '#ffffff', .02)
    ge = mat('#26356e', .2, emit=.25) if dunkel else mat('#8fc8ea', .12, emit=.3)
    if ART in 'ea':
        ge = mat('#ffd98a', .3, emit=1.1)
    def fen(x, z, w, h, g=ge):
        box(x, -.01, z, w, .06, h, g, 0)
        for dx in (-w / 2, w / 2):
            box(x + dx, -.05, z - .03, .09, .12, h + .06, '#ffffff', .015)
        for zz in (z - .06, z + h - .03):
            box(x, -.05, zz, w + .1, .13, .09, '#ffffff', .015)
        box(x, -.05, z, .05, .08, h, '#ffffff', .01); box(x, -.05, z + h * .55, w, .08, .05, '#ffffff', .01)
        for s in (-1, 1):
            box(x + s * (w / 2 + .3), -.05, z - .05, .42, .06, h + .1, mat('#3f6f9a', .6), .015)
            for i in range(8):
                o = box(x + s * (w / 2 + .3), -.09, z + .02 + i * h / 8, .34, .02, h / 8 * .8, mat('#355f86', .6), .005)
        box(x, -.25, z - .32, w + .1, .26, .22, mat('#9a5a30', wood=True), .02)
        for i in range(26):
            ball(x + random.uniform(-w / 2, w / 2), -.27 + random.uniform(-.1, .1), z - .06 + random.uniform(-.04, .1), random.uniform(.035, .06), random.choice(['#4fa03a', '#6fbf45', '#e2453a', '#ffffff', '#e2453a']), sub=2)
    zu = mat('#26356e', .2, emit=.25) if dunkel else mat('#8fc8ea', .12, emit=.3)
    fen(-2.4, 1.15, 1.2, 1.2); fen(2.4, 1.15, 1.2, 1.2); fen(-2.4, 3.15, 1.1, 1.1, zu); fen(2.4, 3.15, 1.1, 1.1, zu); fen(0, 3.3, .8, .95, zu)
    # Treppe: drei Stufen, Podest z .48, Tuer
    PZ = .48
    st = [mat(c, .9, noise=.1, noise_scale=8) for c in ('#cfc6b8', '#d8d0c2')]
    box(0, -.55, 0, 1.9, 1.1, PZ, st[0], .03)
    for i in range(2):
        box(0, -1.1 - .16 - i * .32, 0, 1.9, .34, PZ * (2 - i) / 3, st[i % 2], .03)
    for s in (-1, 1):
        for y, z in ((-.12, PZ), (-1.02, PZ), (-1.68, 0)):
            cyl(s * .88, y, z, .022, .9, '#2f3550')
        tube([(s * .88, -.12, PZ + .9), (s * .88, -1.02, PZ + .9), (s * .88, -1.68, .92)], .026, '#2f3550')
    box(0, -.06, PZ, 1.2, .12, 2.2, '#ffffff', .02)
    offen = ART in 'eat' and not (ART in 'at' and '--fahrt' in sys.argv and 'zu' in sys.argv[sys.argv.index('--fahrt') + 1])
    tm = mat('#2f6378', .5)
    def tuer():
        box(.48, 0, 0, .96, .07, 2.04, tm, .02)
        for z in (.18, .72):
            box(.48, -.045, z, .7, .03, .44, mat('#26536a', .5), .015)
        cyl(.48, -.03, 1.5, .2, .05, mat('#e0b050', .3, .6), rot=(90, 0, 0)); cyl(.48, -.05, 1.5, .16, .05, mat('#ffe2a0' if ART in 'ea' else '#8fc8ea' if ART == 't' else '#26356e', .2, emit=.4), rot=(90, 0, 0))
        tube([(.86, -.04, 1.02), (.86, -.12, 1.02), (.74, -.12, 1.02)], .018, mat('#e0b050', .3, .6)); box(.86, -.04, .92, .06, .02, .22, mat('#e0b050', .3, .6), .008)
    if offen:                                                                                            # Flur dahinter: helle Nische
        box(0, -.115, PZ, .98, .012, 2.04, mat('#3a2f3a' if ART == 't' else '#f0b860', 1, emit=0 if ART == 't' else .55), 0)
        prism([(-.49, 0), (.49, 0), (.32, .3), (-.32, .3)], .006, mat('#9a6a40', 1, emit=.15), (0, -.125, PZ))
        box(.2, -.13, PZ + .3, .5, .006, 1.35, mat('#7fa9b0' if ART == 't' else '#e8a850', 1, emit=.25), 0)
        gruppe(tuer, -.49, -.14, PZ, -105)
    else:
        gruppe(tuer, -.48, -.12, PZ, 0)
    # Lampe ueber der Tuer
    tube([(0, -.05, 2.98), (0, -.3, 3.02), (0, -.42, 2.92)], .022, '#2f3550')
    cyl(0, -.42, 2.8, .2, .12, '#2f3550', r2=.05)
    ball(0, -.42, 2.74, .105, mat('#ffe9a8', emit=7) if LAMPE else mat('#d8dce8', .15, emit=.1), sub=4)
    if ART == 'n':
        gruppe(stuhl, 1.05, -2.05, .22, 28, (0, 90))
        for i in range(9):
            o = ball(.42 + random.uniform(-.16, .16), -2.55 + random.uniform(-.12, .12), .06, random.uniform(.02, .04), mat('#eaf2ff', .1, emit=.35), scale=(1, .7, .25), sub=2)
        cyl(.55, -2.42, .05, .03, .07, mat('#c9b070', .3, .7), rot=(90, 0, 30))
    if ART == 'e' and 'es' in sys.argv[sys.argv.index('--fahrt') + 1]:
        gruppe(stuhl, 0, -.55, PZ, 180)
    # Rettungsring, Hausnummer 14, Anker
    def ring():
        for i in range(32):
            a, b = i / 32 * 6.283, (i + 1.1) / 32 * 6.283
            tube([(math.cos(a) * .24, 0, math.sin(a) * .24), (math.cos(b) * .24, 0, math.sin(b) * .24)], .065, mat('#e2453a' if (i // 4) % 2 else '#ffffff', .6))
    gruppe(ring, 1.18, -.1, 1.95)
    box(-1.08, -.06, 2.0, .3, .05, .26, '#2f6fd6', .02); text('14', -1.08, -.1, 2.13, .19, '#ffffff')
    # Vorgarten, Weg
    for i in range(7):
        box((-1) ** i * .04, -2.05 - i * .42, -.02, .95, .38, .05, mat(random.choice(['#d8c6a6', '#cdb994', '#e0cfae']), .9), .03)
    def gras(x0, x1, y0, y1, n):
        grass(x0, y0, x1, y1, n, '#6fbf45', .1); grass(x0, y0, x1, y1, n // 2, '#4fa233', .13)
    gras(-6, -.6, -4.75, -.1, 2600); gras(.6, 6, -4.75, -.1, 2600)
    flowers(-3.6, -.7, -1.2, -.2, 40, ('#ff6f91', '#ffd23e', '#ffffff'), .4); flowers(1.2, -.7, 3.6, -.2, 40, ('#4f8fd0', '#ffffff', '#ffd23e'), .4)
    for x, r in ((-3.3, .5), (3.3, .5)):
        bush(x, -.9, r, '#4a9a3a')
    cyl(3.0, -3.2, 0, .3, .1, '#8a5a33'); [tube([(3.0 + math.cos(i * .524) * .0, -3.2, .1), (3.0, -3.2, 1.6)], .04, '#ffffff') for i in range(1)]                        # Fahnenmast mit Wimpel
    prism([(0, 0), (.5, .13), (0, .26)], .012, mat('#e2453a'), (3.04, -3.2, 1.3))
    # Zaun, Tor (offen nach innen), Hecke
    for a, b in ((-6, -.72), (.72, 6)):
        n = int((b - a) / .2)
        for i in range(n + 1):
            x = a + (b - a) * i / n
            prism([(-.055, 0), (.055, 0), (.055, .72), (0, .8), (-.055, .72)], .035, mat('#ffffff', .7), (x, -4.85, .06), bevel=.006)
        for z in (.22, .58):
            box((a + b) / 2, -4.81, z, b - a, .035, .07, '#ffffff', .008)
    for x in (-.72, .72):
        box(x, -4.85, 0, .16, .16, 1.1, '#ffffff', .02); ball(x, -4.85, 1.17, .1, '#3f6f9a')
    def tor():
        for i in range(6):
            box(.12 + i * .2, 0, .08, .1, .035, .75 + .1 * math.sin(i / 5 * 3.14), mat('#3f6f9a'), .008)
        for z in (.25, .65):
            box(.62, .03, z, 1.26, .03, .07, mat('#3f6f9a'), .008)
    gruppe(tor, .64, -4.8, 0, 100)
    # Gehweg, Bordstein mit weisser Linie, Strasse
    ms = [mat(c, .9, noise=.07, noise_scale=9) for c in ('#d2ba98', '#dcc3a0', '#e2cba8')]
    for j in range(3):
        for i in range(30):
            box(-7.4 + i * .5 + (j % 2) * .25, -5.2 - j * .5, -.06, .484, .484, .06 + random.uniform(-.003, .003), random.choice(ms), .012, seg=2)
    box(0, -5.7, -.1, 16, 1.6, .06, '#8f7d66', 0)
    for i in range(16):
        box(-7.5 + i, -6.55, -.16, .985, .18, .165, mat(random.choice(['#c3c1c4', '#b8b6ba']), .9, noise=.08), .025)
    box(0, -6.55, .004, 16, .085, .006, mat('#ffffff', .8, emit=.25 if dunkel else 0), 0)                # Schneckenlinie
    box(0, -10.5, -.2, 60, 7.7, .1, mat('#737a92', .95, color2='#656b83', noise=.1, noise_scale=1.4, bump=.12), 0)
    for i in range(-5, 6):
        box(i * 1.9, -9.0, -.1, 1.0, .11, .006, mat('#f3f0e2', .9), 0)
    # Laterne mit Schaumstoff
    LX, LY = -2.7, -5.9
    lamp_post(LX, LY, 3.6, on=dunkel)
    schaum(LX, LY)
    if dunkel:
        point(LX, LY - .1, 3.5, 60, '#ffcf8a', .2)
    # Nachbarn, Baeume
    for x, w, wa, ro, sh in ((-9.2, 6.6, '#f7b0a0', '#a9483a', '#fff0d8'), (9.2, 6.6, '#bfe0a0', '#c65a3a', '#fff0d8'), (-18, 6.6, '#ffe09a', '#a9483a', '#3f7fd1'), (18, 6.6, '#a8d4ea', '#cf5638', '#fff0d8')):
        house(x, 3.4, w, 6, 5.4, wa, ro, 0, 2, 3, True, sh)
    for x, y, h, s in ((-5.0, 2.2, 5.6, 1.3), (5.1, 2.6, 5.8, 1.3), (-13.6, 3, 6, 1.4), (13.6, 3, 6, 1.4)):
        tree(x, y, h, '#4f9e35', s=s)
    for x in range(-30, 34, 6):
        tree(x, 15 + random.uniform(-1, 1), 7.5, '#458f33', s=1.9)
    hedge(-6.2, -4.6, -6.2, -.4, 1.1, .6); hedge(6.2, -4.6, 6.2, -.4, 1.1, .6)
    # Licht
    if dunkel:
        nacht()
    elif ART == 'a':
        bl._sun((70, 0, -48), 1.9, '#ff9a5a', 4); bl._world('#4f6fc8', '#ff9f7a', .62)
    else:
        light_day(sun=(50, 0, -34), power=3.2, ambient=.7, sky='#5db4f5', sky2='#cfeaff', soft=1.5)
    if ART == 'n':
        point(-1.6, -3.4, 2.6, 26, '#b8c8ff', .5); point(1.8, -3.6, 2.4, 16, '#ffd9a0', .5)
        bpy.context.scene.view_settings.exposure = .15
    if LAMPE:
        point(0, -.6, 2.62, 46 if dunkel else 18, '#ffc66a', .12)
    return PZ


def krankenflur():
    """c: Krankenhausflur, Stuhlreihe an der Rueckwand (y = 1.5), Blick nach +y; x -6..6."""
    reset(47)
    w1, w2 = mat('#e6f0e6', .9, noise=.03), mat('#8fc4b4', .7)
    for i in range(26):
        for j in range(7):
            box(-6.25 + i * .5, -1.75 + j * .5, -.05, .49, .49, .05, mat('#dfe6e2' if (i + j) % 2 else '#c4d6d0', .35), .004)
    box(0, 0, -.12, 13.4, 4.4, .06, '#8a8f9a', 0)
    box(0, 1.6, 0, 13.4, .2, 2.9, w1, 0); box(0, 1.485, 0, 13.4, .03, 1.05, w2, 0); box(0, 1.47, 1.05, 13.4, .06, .07, mat('#d8a868', .6, wood=True), .012)
    for s in (-1, 1):
        box(s * 6.4, -.2, 0, .2, 3.6, 2.9, w1, 0); box(s * 6.29, -.2, 0, .03, 3.6, 1.05, w2, 0)
    box(0, -.2, 2.9, 13.4, 3.8, .08, '#f4f8f4', 0)
    for x in (-4.5, -1.5, 1.5, 4.5):
        box(x, -.1, 2.84, 1.3, .3, .06, mat('#fffbe8', emit=2.2), .01); area(x, -.1, 2.8, 1.2, 26, '#fff4dc')
    # Tueren mit Nummern
    for x, n in ((-5.2, '3'), (5.15, '4')):
        box(x, 1.46, 0, 1.2, .06, 2.15, '#ffffff', .02); box(x, 1.43, 0, 1.04, .05, 2.08, mat('#e8b86a', .5, wood=True), .012); box(x + .4, 1.38, 1.0, .04, .05, .14, mat('#aeb6c6', .3, .7), .01)
        box(x, 1.39, 1.62, .26, .02, .2, '#4f8fb0', .008); text(n, x, 1.37, 1.72, .15, '#ffffff')
    # Stuehle
    def st(c):
        box(0, 0, .42, .5, .46, .06, mat(c, .5), .03); o = box(0, .22, .52, .5, .06, .42, mat(c, .5), .03); o.rotation_euler = (math.radians(-8), 0, 0)
        for s in (-1, 1):
            tube([(s * .2, -.18, 0), (s * .2, -.18, .42)], .014, '#5a6a72'); tube([(s * .2, .18, 0), (s * .2, .18, .42)], .014, '#5a6a72')
    for i in range(12):
        gruppe(lambda: st('#4f8fb0' if i % 3 else '#e8a23a'), -3.85 + i * .7, 1.12)
    # Uhr: fuenf Uhr, Bilder, Pflanze, Schild
    cyl(0, 1.46, 2.2, .24, .05, '#4f8fb0', rot=(90, 0, 0)); cyl(0, 1.44, 2.2, .2, .05, mat('#ffffff', emit=.1), rot=(90, 0, 0))
    for a, l, b in ((150, .11, .02), (0, .16, .014)):
        prism([(-b, -.02), (b, -.02), (b * .7, l), (-b * .7, l)], .012, mat('#26233a'), (0, 1.405, 2.225), (0, a, 0))
    for x, c in ((-3.0, '#ffd98a'), (-1.5, '#a9e0b0'), (1.5, '#ffb38a'), (3.0, '#9fd4f0')):
        picture(x, 1.49, 1.75, .7, .5, c, '#ffffff')
    plant(4.35, 1.1, 1.3, '#d9714a')
    plant(-4.4, 1.1, 1.1, '#4f8fb0')
    bl._world('#eaf2f4', '#eaf2f4', .55)
    bl._sun((40, 0, -24), 1.0, '#fff4e2', 6)


def main():
    global STUEHLE, TX, TY, PZ
    v = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
    if v == 'a':
        *STUEHLE, TX, TY = kueche()
        camera((0, -4.2, 1.45), (0, 1, 1.05), 29)
        render('petersen', 'a', {'mitte': (0, -.6, 0), 'du': (TX - .98, TY, 0), 'petersen': (TX + .98, TY, 0), 'tisch': (TX, TY, .75), 'koffer': (2.02, 3.35, 0), 'flur': (1.8, 2.8, 0)})
    elif v == 'c':
        krankenflur()
        camera((0, -4.4, 1.5), (0, 1, 1.2), 28)
        render('petersen', 'c', {'mitte': (0, -.2, 0), 'stuhl': (0, 1.05, 0)})
    else:
        PZ = eingang()
        camera((0, -9.6, 1.6), (0, 0, 1.55), 30)
        render('petersen', 'b', {'tuer': (0, -.5, PZ), 'weg': (0, -2.6, 0), 'tor': (0, -4.6, 0), 'gehweg': (0, -5.6, 0), 'laterne': (-2.7, -5.9, 0), 'strasse': (0, -7.6, -.1)})


main()
