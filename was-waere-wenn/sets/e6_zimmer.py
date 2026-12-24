"""Zwei Kinderzimmer (Folge 6), Grundriss und Helfer aus sets/kinderzimmer.py (bleibt unveraendert).
Mattis Zimmer: mintgruene Blumentapete wie das Requisit e6_tapete, ueber dem Bett freie Wand fuer die Europakarte (Mitte -1.2, 2.38, 1.6; 1.3 x .9 m), Nachttisch fuer drei Wecker,
rechts ein Fenster zum Davorstehen. DUs Zimmer: blau mit Sternen wie in Folge 1, Schreibtisch, Rakete.
Ansichten: m5 5:30 blaugrau mit Lichtkeil aus dem Flur; m6 6:00 hell, vor dem Fenster die leere Strasse mit hellem Rechteck, wo der Laster stand;
ma Mattis Abend, Lampe an, Vorhang zu, vierte Wand; da DU am Abend, Vorhang zu, Lampe an."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e6_haus_bau as H6
from e6_g2hilfe import quelle, ansichten, licht_egal

_KZ = [("'MEINS!'", "''"), ("box(-w / 2, -.035, 1.42, .46, .012, .2, '#ff7a5a', .02)", "box(-w / 2, -.02, 1.42, .1, .004, .1, '#ecd3a0', .001)"),
       ("ang = 74 if night else 0", "ang = TUERWINKEL"), ("B - .03 if night else B - .02, 0, ang", "B - .03, 0, ang")]
exec(compile(quelle('kinderzimmer', _KZ, bis='# ================= a: Tag'), 'kinderzimmer.py', 'exec'))
TUERWINKEL = 74
MINT, CREME, LATTE = '#cfe8dc', '#fff6e6', '#f2dcae'
FX, FZ, FW, FH = 1.7, .78, 1.3, 1.36                      # Mattis Fenster: Mitte, Unterkante, Breite, Hoehe


def blumen(x0, x1, z0, z1, frei=()):
    """Blumentapete (Masse und Farben wie e6_tapete, 400 Einheiten = 1 m)."""
    P = {}

    def kreis(x, z, r, c, y, n=9):
        P.setdefault((c, y), []).append([(x + math.cos(k / n * 6.283) * r, z + math.sin(k / n * 6.283) * r) for k in range(n)])
    r, z = 0, z1 - .1
    while z > z0 + .08:
        x = x0 + (.24 if r % 2 else .11)
        i = 0
        while x < x1 - .05:
            if not any(a < x < b and c < z < d for a, b, c, d in frei):
                f = ('#ff9ec2', '#ffd23e', '#8fb4f0')[(r + i) % 3]
                P.setdefault(('#7fbf96', B - .002), []).append([(x - .006, z - .085), (x + .016, z - .085), (x + .006, z - .02), (x - .006, z - .02)])
                P.setdefault((f, B - .003), []).append([(x + math.cos(k * .10472 + .3) * (.037 + .015 * math.cos(k * .5236)), z + math.sin(k * .10472 + .3) * (.037 + .015 * math.cos(k * .5236))) for k in range(60)])
                kreis(x, z, .015, '#fff6e0', B - .004)
            x += .27; i += 1
        z -= .23; r += 1
    for (c, y), L in P.items():
        me = bpy.data.meshes.new('blume'); bm = bmesh.new()
        for q in L:
            bm.faces.new([bm.verts.new((a, y, b)) for a, b in q])
        bm.to_mesh(me); bm.free(); me.validate()
        _lk(bpy.data.objects.new('blume', me), mat(c, .9))


def tuerblatt():
    w = DX1 - DX0 - .01
    box(-w / 2, 0, .01, w, .045, DH - .02, mat('#fbeccb', .6), .01)
    for zz, hh in ((.18, .72), (1.05, .82)):
        for s in (-1, 1):
            box(-w / 2, s * .024, zz, w - .28, .012, hh, mat('#ecd3a0', .6), .005)
    for s in (-1, 1):
        ball(-w + .08, s * .06, 1.0, .035, mat('#e0a83a', .25, .7), sub=3)


def flur():
    """Flurstueck hinter der Tuer, x -2 bis .99 (rechts davon beginnt Mattis Fenster)."""
    yb, xm, br = B + 1.45, -.505, 2.99
    box(xm, yb + .05, 0, br, .1, H, mat('#f2b866', noise=.05), 0)
    box(xm, yb - .02, 0, br, .03, .95, mat('#c9713e'), 0); box(xm, yb - .03, .95, br, .05, .05, CREME, .01)
    box(xm, B + .87, -.1, br, 1.5, .1, mat('#b5713c', wood=True), 0)
    box(xm, B + .8, .0, br, .8, .015, mat('#c23f4a', 1, noise=.15, noise_scale=20), .005)
    box(xm, B + .87, H - .15, br, 1.45, .1, '#ffe9c0', 0)
    for x in (-2.0, .975):
        box(x, B + .84, 0, .05, 1.4, H, mat('#f2b866'), 0)
    picture(.36, yb, 1.35, .42, .52, '#8fd0ff', '#ffe28a')


def mattibett():
    """Laenge entlang x, Kopfende links, Matratze oben z .58, Decke zum Fussende zurueckgeschlagen."""
    w, w2 = mat('#fff3dc', .6), mat('#7cc6a4', .6)
    box(-1.0, 0, 0, .07, 1.0, .98, w, .03); box(1.0, 0, 0, .07, 1.0, .66, w, .03)
    box(-.962, 0, .52, .02, .74, .34, w2, .02)
    for s in (-1, 1):
        box(0, s * .46, .14, 1.95, .05, .26, w, .015)
        ball(-1.0, s * .46, 1.0, .05, w2, sub=3); ball(1.0, s * .46, .68, .05, w2, sub=3)
    for x in (-.48, .48):
        box(x, -.49, .17, .9, .03, .19, w2, .012); ball(x, -.515, .265, .022, mat('#ffd23e', .4), sub=3)
    box(0, 0, .3, 1.9, .9, .28, mat('#fffaf0', .95), .07)
    box(-.745, .0, .57, .4, .7, .12, mat('#ffe28a', .95), .055)
    box(.52, -.02, .36, .92, .99, .28, mat('#4f9fd0', .98, noise=.08), .09)
    box(.12, -.02, .45, .2, 1.0, .215, mat('#fff0c9', .98), .085)
    for i in range(3):
        for j in range(3):
            x, y = .36 + i * .26 + (j % 2) * .1, -.32 + j * .3
            if x < .92:
                box(x, y, .636, .13, .07, .006, mat('#ffd23e'), .002); box(x + .045, y + .015, .638, .04, .1, .006, mat('#ffd23e'), .002)


def nachttisch():
    w, w2 = mat('#fff3dc', .6), mat('#ffb84a', .6)
    box(-.36, B - .24, 0, .42, .42, .5, w, .02)
    for z in (.08, .28):
        box(-.36, B - .46, z, .34, .02, .17, w2, .012); ball(-.36, B - .475, z + .085, .02, mat('#fffaf0', .4), sub=3)


def fenster(offen):
    """Mattis Fenster (echtes Loch in der Wand). offen: Vorhaenge zur Seite."""
    t = mat('#ffffff', .5)
    for s in (-1, 1):
        box(FX + s * FW / 2, B - .01, FZ - .04, .1, .18, FH + .1, t, .015)
        box(FX + s * .0 + s * .015, B + .02, FZ, .035, .05, FH, t, .008)
    for z in (FZ - .06, FZ + FH - .03):
        box(FX, B - .01, z, FW + .1, .18, .09, t, .015)
    box(FX, B - .1, FZ - .1, FW + .3, .3, .06, t, .015)
    zb = FZ + FH + .16
    tube([(FX - FW / 2 - .25, B - .17, zb), (FX + FW / 2 + .22, B - .17, zb)], .018, mat('#c98746'))
    for s in (-1, 1):
        ball(FX + s * (FW / 2 + .23), B - .17, zb, .035, mat('#c98746'), sub=3)
    m = mat('#ffb84a', .95)
    if offen:
        for s in (-1, 1):
            a = FX + s * (FW / 2 + .2)
            curtain(min(a, a - s * .3), max(a, a - s * .3), FZ - .3, zb - .01, m, 4, .032, B - .17)
    else:
        curtain(FX - FW / 2 - .2, FX + .05, FZ - .3, zb - .01, m, 7, .032, B - .17); curtain(FX - .05, FX + FW / 2 + .2, FZ - .3, zb - .01, m, 7, .032, B - .175)
    # flacher Heizkoerper unter dem Fenster
    for i in range(9):
        box(FX - .44 + i * .11, B - .055, .14, .09, .07, .44, mat('#fffaf0', .5), .02)


def strasse(nacht):
    """Was man aus Mattis Fenster sieht: Vorgarten, leere Fahrbahn, Haeuser. Der Boden steigt nach hinten an, damit man die Strasse gut sieht."""
    def z(y):
        return -2.1 + .2 * (y - 9)

    def band(y0, y1, m, dz=0, x0=-30, x1=30):
        me = bpy.data.meshes.new('b'); me.from_pydata([(x0, y0, z(y0) + dz), (x1, y0, z(y0) + dz), (x1, y1, z(y1) + dz), (x0, y1, z(y1) + dz)], [], [(0, 1, 2, 3)])
        return _lk(bpy.data.objects.new('b', me), m)
    k = .8 if nacht else 1
    c = lambda h: H6.tint(h, k - 1) if nacht else h
    band(2.6, 60, mat('#8ac457', .95, noise=.2, noise_scale=1.2), -.03)
    band(9.2, 11.4, mat('#d9c3a4', .9, noise=.08)); band(18.2, 20.2, mat('#d9c3a4', .9, noise=.08))
    band(11.4, 18.2, mat('#6d748f', .85, color2='#636a86', noise=.12, noise_scale=1.4), .004)
    band(11.35, 11.6, mat('#e6e2da', .9), .05); band(18.0, 18.25, mat('#e6e2da', .9), .05)
    for i in range(14):
        band(14.75, 14.9, mat('#f3f0e2', .9), .012, -14 + i * 2.4, -12.8 + i * 2.4)
    band(12.0, 14.25, mat('#a9afc2', .9, noise=.06, noise_scale=2), .008, 1.1, 8.4)        # trockenes Rechteck: hier stand der Laster
    for i in range(24):
        x = -8 + i * .5
        box(x, 8.9, z(8.9), .3, .05, .9, mat('#fff6e4', .7), .02)
    box(-2.3, 8.95, z(8.9) + .3, 12, .04, .08, mat('#fff6e4', .7), .01); box(-2.3, 8.95, z(8.9) + .62, 12, .04, .08, mat('#fff6e4', .7), .01)
    for x, w, a, b, s in ((-9, 7, '#ffe09a', '#a9483a', '#3f7fd1'), (-1, 6.6, '#f7a48c', '#8a4a5a', '#fff0d8'), (6.6, 6.8, '#9fd2c0', '#d1573a', '#fff0d8'), (14.4, 7, '#cfe0f2', '#a9483a', '#e8a53a'), (22, 7, '#ffe09a', '#8a4a5a', '#3f7fd1')):
        H6.gruppe(lambda: H6.nachbar(x, w, a, b, s, y=0, lit=.25 if nacht else 0), 0, 22, z(20) - .05)
    for x, y, h_ in ((2.7, 21.2, 4.4), (10.6, 21.4, 4.8), (-4.9, 21.4, 4.2)):
        H6.gruppe(lambda: tree(x, 0, h_, '#5aa83e'), 0, y, z(20))
    H6.gruppe(lambda: H6.laterne(0, 0, nacht, 4.0, watt=260), 4.05, 10.3, z(10.3))
    H6.gruppe(lambda: H6.laterne(0, 0, False, 4.0), -7, 10.3, z(10.3))


def regal2(x, y, rot):
    """Weisses Regal mit Lastern."""
    def f():
        w = mat('#fff3dc', .6)
        for z in (0, .42, .84, 1.24):
            box(0, 0, z, 1.3, .34, .04, w, .01)
        for q in (-.64, .64):
            box(q, 0, 0, .04, .34, 1.28, w, .01)
        box(0, .16, 0, 1.3, .02, 1.26, mat('#8fcdb4', .8), 0)
        books(-.58, -.02, .46, 7); books(.05, -.02, .88, 9); books(-.58, -.02, .88, 4)
        for q, z, c in ((-.32, .04, '#ffb84a'), (.32, .04, '#4f9fd0'), (.32, .46, '#ff9ec2')):
            box(q, -.03, z, .54, .3, .27, mat(c, .9), .035); box(q, -.19, z + .15, .16, .02, .05, '#ffffff', .01)
        for q, c in ((-.38, '#e8553c'), (.05, '#4f9fd0')):
            holzlaster(q, -.02, 1.28, c)
        ball(.45, -.02, 1.4, .11, mat('#5db04a', .6), sub=3)
    return place(f, x, y, 0, rot)


def holzlaster(x, y, z, c, s=1.0):
    """Bemalter Holzlaster, 30 cm."""
    def f():
        box(-.05, 0, .045, .2, .11, .12, mat('#fff0d8', .6), .012); box(-.05, 0, .1, .204, .114, .025, mat('#ff9a2e', .6), .004)
        box(.1, 0, .045, .09, .11, .1, mat(c, .5), .02)
        for q in (-.11, -.02, .1):
            for w in (-.06, .06):
                o = cyl(q, w, 0, .03, .02, '#2b2f55', rot=(90, 0, 0)); o.location.z = .032
    place(f, x, y, z, 0, s)


def matti(v):
    abend = v == 'ma'
    room(W, D, H, wall=MINT, floor='#d9a468', wall2=None)
    for o in list(bpy.context.scene.objects):
        if o.location.y > B - .05:
            bpy.data.objects.remove(o)
    wm, low = mat(MINT, noise=.03, noise_scale=1.5), mat(LATTE, .8, noise=.05)
    f0, f1, z1 = FX - FW / 2, FX + FW / 2, FZ + FH
    for a, b, u, o_ in ((-W / 2, DX0, 0, H), (DX1, f0, 0, H), (f1, W / 2, 0, H), (DX0, DX1, DH, H), (f0, f1, 0, FZ), (f0, f1, z1, H)):
        box((a + b) / 2, B + .08, u, b - a, .16, o_ - u, wm, 0)
    for a, b, h_ in ((-W / 2, DX0, 1.0), (DX1, W / 2, FZ - .05)):
        box((a + b) / 2, B - .012, 0, b - a, .025, h_, low, 0); box((a + b) / 2, B - .03, 0, b - a, .06, .13, CREME, .012)
        if h_ == 1.0:
            box((a + b) / 2, B - .03, 1.0, b - a, .05, .06, CREME, .012)
    for a, b in ((DX1, f0), (f1, W / 2)):
        box((a + b) / 2, B - .013, 0, b - a, .025, 1.0, low, 0); box((a + b) / 2, B - .03, 1.0, b - a, .05, .06, CREME, .012)
    for s in (-1, 1):
        box(s * (W / 2 - .012), 0, 0, .025, D, 1.0, low, 0); box(s * (W / 2 - .03), 0, 1.0, .05, D, .06, CREME, .012); box(s * (W / 2 - .03), 0, 0, .06, D, .13, CREME, .012)
    blumen(-W / 2, W / 2, 1.08, H - .12, [(DX0 - .16, DX1 + .16, 0, DH + .16), (f0 - .12, f1 + .12, 0, z1 + .1)])
    ceiling(W, D, H, '#eef6ee')
    for x in (DX0 - .045, DX1 + .045):
        box(x, B - .01, 0, .1, .18, DH + .05, CREME, .012)
    box((DX0 + DX1) / 2, B - .01, DH, DX1 - DX0 + .19, .18, .1, CREME, .012)
    flur(); _vor = set(bpy.data.objects); place(tuerblatt, DX1 - .005, B - .03, 0, TUERWINKEL)
    if os.environ.get('E6A_OHNETUER'):                    # Kap. 3: Tuerblatt nur fuer die Kamera unsichtbar (Licht und Schatten bleiben), es wird gezeichnet
        for o in bpy.data.objects:
            if o not in _vor:
                o.visible_camera = False
    place(mattibett, -1.62, B - .54, 0); nachttisch(); fenster(not abend)
    # rechte Wand: Kommode, Bild; linke Wand: Regal
    regal2(-W / 2 + .19, .3, 90)

    def kommode():
        w = mat('#fff3dc', .6)
        box(0, 0, 0, 1.2, .46, .82, w, .02)
        for i in range(3):
            for s in (-1, 1):
                box(s * .29, -.235, .07 + i * .25, .54, .02, .22, mat(('#ffb84a', '#8fcdb4', '#ff9ec2')[i], .7), .015); ball(s * .29, -.255, .18 + i * .25, .022, mat('#fffaf0', .4), sub=3)
        holzlaster(-.3, 0, .82, '#e8553c', 1.3); plant(.35, .02, .4, '#ff9ec2')
        o = [q for q in bpy.context.scene.objects][-1]
        books(-.02, .06, .82, 4)
    old = set(o.name for o in bpy.data.objects)
    place(kommode, W / 2 - .26, .3, 0, -90)
    place(lambda: picture(0, 0, 1.35, .8, .56, '#ffd98a', '#ff8a4a'), W / 2 - .02, .3, 0, -90)
    place(lambda: picture(0, 0, 1.4, .5, .6, '#8fd0ff', '#ffe28a'), W / 2 - .02, -1.3, 0, -90)
    place(lambda: picture(0, 0, 1.75, .6, .46, '#ffcf5a', '#e8553c'), -W / 2 + .02, .3, 0, 90)
    # Wimpel ueber Tuer und Fenster
    P = [(-.4 + i * .3, B - .07, 2.72 - .1 * math.sin(i / 11 * 6.28) ** 2) for i in range(12)]
    tube(P, .006, '#8a5a33')
    for i, p in enumerate(P[:-1]):
        prism([(-.09, 0), (.09, 0), (0, -.17)], .008, mat(['#ff6f5a', '#ffd23e', '#4f9fd0', '#ff9ec2'][i % 4]), (p[0] + .15, p[1], (p[2] + P[i + 1][2]) / 2))
    rug(-.1, .05, 1.55, .85, '#4f9fd0', '#fff0c9')
    box(2.35, -1.0, 0, .6, .45, .36, mat('#e8553c', .8), .03); box(2.35, -1.0, .36, .64, .49, .05, mat('#ffd23e', .8), .02)
    for i, (x, y, z, c) in enumerate(((2.25, -.45, 0, '#e8553c'), (2.45, -.42, 0, '#5db04a'), (2.35, -.44, .15, '#ffd23e'))):
        box(x, y, z, .15, .15, .15, mat(c), .016, i * 23)
    L = gegenwand(-2.4, W, H, wm, sockel=low, sockelh=1.0, leiste=CREME, bilder=[(-2.2, 1.4, .5, .62, '#ff8a4a'), (-.1, 1.45, .75, .5, '#ffcf5a'), (.95, 1.4, .45, .56, '#8fb4f0')])
    old = set(o.name for o in bpy.data.objects)
    place(lambda: (box(0, 0, 0, 1.25, .55, 2.0, mat('#fff3dc', .6), .02), [box(s * .31, -.285, .08, .58, .02, 1.84, mat('#8fcdb4', .7), .015) for s in (-1, 1)], [ball(s * .06, -.31, 1.0, .025, mat('#ffd23e', .4), sub=3) for s in (-1, 1)],
                   box(-.2, 0, 2.0, .6, .4, .26, mat('#ffb84a', .9), .03)), 2.1, -2.1, 0, 180)
    place(lambda: (box(0, 0, 0, 1.0, .4, .42, mat('#ffb84a', .7), .03), box(0, 0, .42, 1.05, .44, .06, mat('#fff3dc', .7), .02), ball(-.25, 0, .6, .13, mat('#c98746', .95), sub=3), ball(-.25, 0, .8, .1, mat('#c98746', .95), sub=3),
                   [ball(-.25 + s * .07, 0, .88, .035, mat('#c98746', .95), sub=2) for s in (-1, 1)], box(.2, 0, .48, .22, .2, .16, mat('#4f9fd0', .8), .02)), -.1, -2.15, 0, 180)
    licht_egal(L + [o for o in bpy.data.objects if o.name not in old])


def tuerspot(watt, ziel=(.25, .3, 0)):
    l = bpy.data.lights.new('door', 'SPOT')
    l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = watt, rgb('#ffb65e')[:3], math.radians(60), .3, .12
    o = bpy.data.objects.new('door', l)
    o.location = (.35, B + 1.35, 2.25)
    o.rotation_euler = (Vector(ziel) - Vector(o.location)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)


def lampe(x, y, z, watt):
    """warmes Punktlicht (Deckenlampe, nicht im Bild)"""
    point(x, y, z, watt, '#ffc27a', .15)


def zu():
    """Vorhang in DUs Zimmer zuziehen."""
    for a, b in ((-.9, .0), (.0, .9)):
        place(lambda: curtain(a, b, -.2, 1.33, mat('#ffc23e', .95), 7, .034, -.15), 2.05, B - .01 + (0 if a < 0 else -.004), 1.15)


A6 = {'bett': (-1.35, 1.1, 0), 'bettsitz': (-1.3, 1.45, .6), 'tuer': (.46, 1.75, 0), 'mitte': (0, .1, 0), 'karte': (-1.2, 2.38, 1.6), 'wecker': (-.36, 2.14, .5), 'fenster': (1.7, 1.9, 0),
      'boden1': (-.5, .3, 0), 'boden2': (.2, .15, 0), 'flur': (.46, B + .7, 0), 'vorne': (0, -.8, 0), 'vorhang': (FX, B - .17, FZ + FH / 2), 'rechteck': (4.75, 13.1, -1.27)}
for ANS in ansichten(('m5', 'm6', 'ma', 'da')):
    reset(11)
    if ANS == 'da':
        zimmer(True); zu()
        box(-.36, B - .24, 0, .42, .42, .5, mat('#c98746', wood=True), .02); box(-.36, B - .46, .2, .34, .02, .24, mat('#e0a062', wood=True), .01); ball(-.36, B - .48, .32, .022, mat('#e2ab3c', .3, .6), sub=3)
        L = gegenwand(-2.4, W, H, mat('#6fa6d8', noise=.05), sockel=mat('#3b7cc0'), sockelh=1.0, leiste='#fff6e6', bilder=[(-1.0, 1.45, .7, .5, '#ffcf5a'), (.35, 1.4, .5, .62, '#ff8a4a')])
        A6['fenster'] = (1.75, 1.35, 0)
    else:
        matti(ANS)
        if ANS != 'ma':
            strasse(ANS == 'm5')
    if ANS == 'm5':
        bl._world('#3c4a86', '#8f9fd0', .62)
        bl._sun((55, 0, -30), .3, '#9fb2ea', 6)
        area(0, -1.4, 2.8, 3, 26, '#93a6e0')
        area(FX, B - .3, 1.5, 1.0, 14, '#a9bdf0', (90, 0, 180))
        area(.46, B + .75, 2.55, .5, 55, '#ffb45a'); tuerspot(420)
        x = .12
    elif ANS == 'm6':
        bl._world('#7cc4f6', '#d6ecff', .6)
        bl._sun((50, 0, -34), 1.9, '#ffe9c4', 1.6)
        area(0, -1.2, 2.8, 3, 48, '#fff0d8'); area(FX, B + .4, 1.6, 1.2, 26, '#fff3dc', (90, 0, 180)); area(.46, B + .75, 2.55, .5, 26, '#ffe0ae')
        x = 0
    else:
        bl._world('#ffeedd', '#ffeedd', .36)
        bl._sun((50, 0, -34), .8, '#ffd9a8', 5)
        area(0, -1.2, 2.8, 2.6, 50, '#ffe6c8'); lampe(-.9, .2, 2.5, 20)
        area(.46, B + .75, 2.55, .5, 42, '#ffb45a'); tuerspot(150)
        x = .05
    camera((-1.55, -1.6, 1.25), (.45, 1.6, 1.0), 28)
    render('e6_zimmer', ANS, A6, exposure=x)
