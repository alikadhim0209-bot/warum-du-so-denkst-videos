"""Haus der Familie als Bauteil (Folge 6). Wird von allen Aussenkulissen eingelesen, rechnet selbst nichts:

    from bl import *
    import e6_haus_bau as H
    reset(3); H.haus(); ... render('e6_x', 't', {**H.ANKER, 'eigener': (x, y, z)})
    in sets/fahrten/e6_x.py:   H.kameras('e6_x', ANSICHT, 'tot halb tuer');  H.Q('e6_x', 't_eigen', ((x,y,z), (x,y,z), 28), (...))

Nullpunkt = Tuerschwelle, Hausfront y = 0, Haus x -3.62..4.78, y 0..7, Wand 5.75 hoch, First 8.75. Vorplatz bei negativem y.
Podest x -1.4..1.4, y -.78..0, z .30; Stufe davor bis y -1.08, z .15. Innenraeume mit Boden z .30 (Flur, Kueche) und 2.75 (Matti, DU).
Schalter: H.stell('tuer', 'zu' | 'offen'), ebenso 'kueche', 'matti', 'du' (jederzeit, auch in der Fahrten-Datei vor fahrt()).
Kameras mit angehaengtem z ('t_tuerz', 'm_tuernz', 'a_kfenz') = dieselbe Fahrt mit geschlossener Tuer bzw. geschlossenem Kuechenfenster;
sie werden nur gerechnet, wenn sie ausdruecklich verlangt sind (nicht bei --fahrt alle)."""
import bl
from bl import *
from mathutils import Matrix, noise as _mn

_HIER = os.path.dirname(os.path.abspath(__file__))
_s = open(os.path.join(_HIER, 'strasse.py')).read()                              # mesh, leafify, made, lines3d, hill, lawn, tint, paving, shutter, picket, lowwall, geranien, bike, tonne
exec(compile(_s[_s.index('# ---------- Helfer'):_s.index('def window(')], 'strasse.py', 'exec'), globals())

HL, HR, HH, HT, FIRST = -3.62, 4.78, 5.75, 7.0, 8.75
WAND, DACH, TUER, LADEN, RAHMEN, MESSING = '#ffcf78', '#cf5638', '#d9482f', '#3f9f98', '#fff0d8', '#e2ab3c'
KX, MX, DUX = 2.88, 2.88, -2.12
DECKE2 = '#c9b0e0'

ANKER = {'tuer': (0, -.45, .30), 'vortuer': (.1, -1.35, 0), 'klingler': (.75, -1.15, 0), 'flurtief': (-.1, .8, .30), 'kueche': (KX, .35, .30),
         'mattifenster': (MX, .30, 3.10), 'dufenster': (DUX, .30, 2.75)}
ANKER.update({'stufe%d' % (i + 1): (-1.3 + i * .65, -.35, .30) for i in range(5)})
ANKER.update({'dach%d' % (i + 1): (round(-3.2 + i * .6, 2), 1.2, 6.95) for i in range(14)})
ANKER.update({'dach%d' % (i + 15): (round(-3.2 + i * .6, 2), 2.6, 8.05) for i in range(14)})

# gemeinsame Kameras: Stuetzen (pos, ziel, linse), Weg eingerechnet
KAM = {
    'tot': [((.6, -14.5, 2.2), (.6, 0, 3.9), 28)],
    'halb': [((-5.2, -8.2, 1.5), (.8, 0, 1.9), 28), ((-4.4, -8.2, 1.5), (.8, 0, 1.9), 28)],
    'tuer': [((-1.9, -3.9, 1.35), (.2, 0, 1.2), 30), ((-1.4, -3.9, 1.35), (.2, 0, 1.2), 30)],
    'tuern': [((.9, -2.3, 1.25), (-.1, 0, 1.25), 32), ((.6, -2.3, 1.25), (-.1, 0, 1.25), 32)],
    'kfen': [((1.2, -3.6, 1.5), (2.9, 0, 1.75), 32), ((1.6, -3.6, 1.5), (2.9, 0, 1.75), 32)],
    'mfen': [((1.5, -3.2, 3.6), (3.7, .2, 3.95), 30)],
    'raus': [((-1.2, -.6, 1.5), (1.5, -9, 1.1), 28), ((-.9, -.6, 1.5), (1.5, -9, 1.1), 28)]}


# ---------- Fahrten ----------
OHNE_TIEFE = ('lawn', 'laub', 'gr')                                                # Halme: gezeichnet, aber ohne Tiefe (sonst lauter Mini-Luecken)
_geo_roh = bl._geometrie


def _geometrie():
    weg = [o for o in bpy.context.scene.objects if o.name.split('.')[0] in OHNE_TIEFE and o.visible_camera]
    for o in weg:
        o.visible_camera = False
    bpy.context.view_layer.update()
    r = _geo_roh()
    for o in weg:
        o.visible_camera = True
    return r


bl._geometrie = _geometrie


def _will(id, streng=False):
    w = sys.argv[sys.argv.index('--fahrt') + 1].split(',') if '--fahrt' in sys.argv else []
    return id in w or (not streng and 'alle' in w)


def Q(name, id, *S, **k):
    f = '--final' in sys.argv
    if _will(id):
        bl.fahrt(name, id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if f else 0, 'samples': 7 if f else 4, **k})


def kameras(name, view, ids, **k):
    for i in ids.split():
        Q(name, '%s_%s' % (view, i), *KAM[i], **k)
        z = '%s_%sz' % (view, i)
        if _will(z, True):
            stell('kueche' if i == 'kfen' else 'tuer', 'zu')
            Q(name, z, *KAM[i], **k)
            stell('kueche' if i == 'kfen' else 'tuer', 'offen')


# ---------- kleine Helfer ----------
def neu(fn, *a, **k):
    """fn ausfuehren, alle dabei entstandenen Objekte zurueckgeben."""
    alt = set(bpy.data.objects.keys())
    fn(*a, **k)
    return [o for o in bpy.data.objects if o.name not in alt]


def gruppe(fn, x=0, y=0, z=0, rot=0, s=1.0):
    """fn() baut im Ursprung (Vorderseite -y), danach alles gemeinsam drehen, skalieren, verschieben."""
    L = neu(fn)
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o in L:
        o.matrix_basis = T @ o.matrix_basis
    return L


def sicht(L, an):
    for o in L:
        o.hide_render = not an
        o.visible_camera = bool(an)


def lochwand(x0, x1, z0, z1, y, d, loecher, m):
    """Wand in der Ebene y (Aussenseite) mit Dicke d nach hinten. loecher = [(x0, z0, x1, z1)]. Ein Netz, keine Fugen."""
    X = sorted({x0, x1, *[v for l in loecher for v in (l[0], l[2])]})
    Z = sorted({z0, z1, *[v for l in loecher for v in (l[1], l[3])]})
    V, F = [], []

    def q(*p):
        i = len(V)
        V.extend(p)
        F.append((i, i + 1, i + 2, i + 3))
    for a, b in zip(X, X[1:]):
        for c, e in zip(Z, Z[1:]):
            if any(l[0] <= a and b <= l[2] and l[1] <= c and e <= l[3] for l in loecher):
                continue
            q((a, y, c), (b, y, c), (b, y, e), (a, y, e))
            q((b, y + d, c), (a, y + d, c), (a, y + d, e), (b, y + d, e))
    for a, c, b, e in loecher + [(x0, z0, x1, z1)]:
        q((a, y, c), (a, y + d, c), (a, y + d, e), (a, y, e))
        q((b, y + d, c), (b, y, c), (b, y, e), (b, y + d, e))
        q((a, y, c), (b, y, c), (b, y + d, c), (a, y + d, c))
        q((a, y + d, e), (b, y + d, e), (b, y, e), (a, y, e))
    return mesh(V, F, m, 'wand')


def window(x, y, z, w=1.1, h=1.3, frame='#fffaf0', glass='#bfe6ff', rot=0, lit=False, cross=True, sill=True):
    """Fenster ohne deckungsgleiche Flaechen, auch gedreht und erleuchtet."""
    def f():
        fm = mat(frame, .5)
        if lit:
            box(0, 0, 0, w, .05, h, mat('#ffcf7a', .6, emit=1.0, color2='#ffb65a', noise_scale=1.3), 0)
            for s in (-1, 1):
                prism([(-w * .13, 0), (w * .13, 0), (w * .06, h), (-w * .13 if s < 0 else -w * .06, h)], .006, mat('#ff9a4a', .9, emit=.45), (s * w * .36, -.03, 0))
        elif lit is None:
            box(0, 0, 0, w, .05, h, mat('#0b0a14', .9), 0)
        else:
            box(0, 0, 0, w, .05, h, mat(glass, .12, emit=.22), 0)
            prism([(-.05, 0), (.12, 0), (.42, h * .9), (.25, h * .9)], .004, mat('#d6f0ff', .2, emit=.4), (-w * .3, -.028, .05))
        rahmen(w, h, fm)
        if cross:
            box(0, -.03, 0, .05, .08, h, fm, .01)
            box(0, -.034, h * .55, w, .09, .05, fm, .01)
        if sill:
            box(0, -.1, -.12, w + .24, .24, .07, fm, .015)
    return gruppe(f, x, y, z, rot)


bl.window = window


def rahmen(w, h, fm):
    for dx in (-w / 2, w / 2):
        box(dx, -.03, -.03, .09, .12, h + .06, fm, .015)
    for zz in (-.06, h - .03):
        box(0, -.034, zz, w + .1, .135, .09, fm, .015)


def fluegel(w, h, glas=None):
    """Fensterfluegel, Band bei x = 0, reicht nach +x."""
    fm = mat('#fffaf0', .5)
    for x in (.035, w - .035):
        box(x, 0, 0, .07, .05, h, fm, .012)
    for z in (0, h - .07, h * .6):
        box(w / 2, 0, z, w - .02, .046, .07 if z != h * .6 else .045, fm, .012)
    box(w / 2, .004, .05, w - .1, .008, h - .1, glas or mat('#cfeaff', .15, alpha=.16), 0)


# ---------- Haus ----------
TEILE = {}


def stell(was, wie):
    """'tuer', 'kueche', 'matti', 'du' -> 'zu' oder 'offen'."""
    sicht(TEILE[was + '_zu'], wie == 'zu')
    sicht(TEILE[was + '_offen'], wie != 'zu')


def _raum(x0, x1, y1, z0, z1, wand, boden, sockel=None):
    m = mat(wand, .95, noise=.05)
    box((x0 + x1) / 2, y1 + .05, z0, x1 - x0 + .2, .1, z1 - z0, m, 0)
    box(x0 - .05, (y1 + .3) / 2, z0, .1, y1 - .3, z1 - z0, m, 0)
    box(x1 + .05, (y1 + .3) / 2, z0, .1, y1 - .3, z1 - z0, m, 0)
    box((x0 + x1) / 2, (y1 + .28) / 2, z0 - .12, x1 - x0 + .2, y1 - .24, .12, mat(boden, .6, wood=True), 0)
    box((x0 + x1) / 2, (y1 + .28) / 2, z1, x1 - x0 + .2, y1 - .24, .08, mat('#e9d3ae', .95), 0)
    if sockel:
        c, h = sockel
        box((x0 + x1) / 2, y1 - .012, z0, x1 - x0, .024, h, mat(c, .7, noise=.05), 0)
        box((x0 + x1) / 2, y1 - .03, z0 + h, x1 - x0, .06, .05, RAHMEN, .01)
        for s, x in ((1, x0), (-1, x1)):
            box(x + s * .012, (y1 + .3) / 2, z0, .024, y1 - .3, h, mat(c, .7, noise=.05), 0)
            box(x + s * .03, (y1 + .3) / 2, z0 + h, .06, y1 - .3, .05, RAHMEN, .01)


def _lampe(x, y, z, deck, c='#ffcf7a', an=1.0):
    cyl(x, y, z + .2, .008, deck - z - .2, '#39415c', seg=8)
    cyl(x, y, z, .2, .2, mat(c, .7, emit=.5 + an), r2=.09)


def _raeume(licht):
    p = {'tag': 1.0, 'licht': 2.1, 'schwarz': .0}[licht]
    e = {'tag': .35, 'licht': 1.4, 'schwarz': 0}[licht]
    # Flur
    _raum(-1.2, .75, 4.8, .30, 2.62, '#f6cf8c', '#c98748', ('#3f8fb0', .92))
    for i in range(8):
        box(-.86, 2.9 + i * .24, .30 + i * .19, .66, .26, .19, mat(tint('#d09a5c', 1 - .02 * (i % 2)), .6, wood=True), .012)
    tube([(-.5, 2.85, 1.25), (-.5, 4.7, 2.6)], .03, '#8a5a33')
    for i in range(5):
        cyl(-.5, 2.95 + i * .4, .35 + i * .3, .018, .95, RAHMEN, seg=10)
    box(.70, 1.7, 1.75, .04, 1.3, .1, mat('#8a5a33', wood=True), .01)               # Garderobe rechts
    for i, c in enumerate(('#3f7fd1', '#5fae6a', '#e8a53a')):
        y = 1.25 + i * .42
        ball(.62, y, 1.72, .025, mat(MESSING, .3, .7), sub=2)
        if i < 2:
            ball(.6, y, 1.32, .27, mat(c, .95, noise=.1), scale=(.32, .6, 1.5), lumpy=.1, sub=3)
    box(.62, 1.75, .30, .24, 1.2, .06, mat('#8a5a33', wood=True), .01)               # leere Schuhbank (Schuhe sind Requisiten)
    box(.62, 1.75, .62, .24, 1.2, .04, mat('#a86a3a', wood=True), .01)
    for y in (1.18, 2.32):
        box(.62, y, .30, .24, .04, .34, mat('#8a5a33', wood=True), .01)
    picture(.1, 4.78, 1.55, .56, .44, '#8fd0ea', '#ffe28a')
    box(-.1, 1.75, .302, .85, 1.9, .014, mat('#b5402f', 1, noise=.1), .006); box(-.1, 1.75, .306, .7, 1.75, .014, mat('#f0c48a', 1), .006)
    _lampe(-.1, 2.3, 2.15, 2.62, an=e)
    # Kueche
    _raum(1.02, 4.42, 3.5, .30, 2.62, '#c9824a', '#a8653a', ('#8a4a30', .9))
    box(2.7, 3.2, .30, 3.2, .55, .86, mat('#3f8f88', .6), .02); box(2.7, 3.18, 1.16, 3.24, .6, .05, mat('#d9a566', .5, wood=True), .012)
    for i in range(5):
        box(1.42 + i * .64, 2.915, .4, .56, .02, .68, mat('#4fa49c', .6), .012); ball(1.6 + i * .64, 2.895, .92, .018, mat(MESSING, .3, .7), sub=2)
    box(2.0, 3.3, 1.75, 1.5, .28, .05, mat('#8a5230', wood=True), .01)
    for i, c in enumerate(('#ffd23e', '#e8553c', '#8fd0ea', '#fff0d8', '#7cc65c')):
        cyl(1.42 + i * .27, 3.28, 1.8, .07, .13, mat(c, .4), bevel=.01)
    box(3.75, 3.3, 1.6, .9, .3, .7, mat('#4fa49c', .6), .02); box(3.75, 3.14, 1.66, .02, .02, .58, '#2f6f68', 0)
    cyl(3.0, 3.15, 1.21, .13, .18, mat('#e8553c', .35), bevel=.02); cyl(2.55, 3.1, 1.21, .1, .02, mat('#f4efe2', .4))
    _lampe(2.5, 1.9, 2.05, 2.62, '#ffb65a', e)
    # Mattis Zimmer
    _raum(1.1, 4.42, 3.5, 2.75, 5.55, '#7fb89a', '#b8763a', ('#4f957c', .9))
    picture(3.35, 3.48, 4.0, .8, .6, '#ffd98a', '#e8553c')
    box(1.95, 3.3, 2.75, 1.0, .35, 1.5, mat('#c98748', .6, wood=True), .02)
    for j in range(2):
        for i in range(4):
            box(1.6 + i * .22, 3.24, 4.27 if j else 3.6, .15, .16, .16, mat(('#e8553c', '#ffd23e', '#4f8fd0', '#ff9a2e')[(i + j) % 4], .6), .02)
    _lampe(2.6, 1.9, 4.9, 5.55, '#ffd98a', e)
    # DUs Zimmer
    _raum(-3.3, -.75, 3.5, 2.75, 5.55, '#6f86b8', '#9a6238', None)
    picture(-2.5, 3.48, 4.05, .6, .8, '#e8a95a', '#ffe28a'); picture(-1.7, 3.48, 4.3, .5, .5, '#e2557a', '#fff3d6')
    box(-1.3, 3.25, 2.75, .8, .4, 2.0, mat('#8a5230', .6, wood=True), .02)
    _lampe(-2.3, 1.9, 4.9, 5.55, '#ffcf7a', e)
    if p:
        for x, y, z, q in ((-.1, 1.7, 2.1, 16), (2.6, 1.6, 2.1, 22), (2.7, 1.5, 4.75, 20), (-2.2, 1.6, 4.7, 14)):
            point(x, y, z, q * p, '#ffd0a0' if licht == 'tag' else '#ffc27a', .2)


def _rose(x):
    """Kletterrose zwischen Klingel und Kuechenfenster, schmal, faengt ueber dem Sockel an."""
    q = lambda z: x + .05 * math.sin(z / .22 * .8)
    tube([(q(i * .22 + .1), -.06, i * .22 + .1) for i in range(23)], .02, '#7a4f2e')
    for i in range(170):
        z = random.uniform(.55, 5.0)
        o = ball(q(z) + random.gauss(0, .075), -.07 - random.uniform(0, .06), z, random.uniform(.04, .065), random.choice(['#4fa03a', '#6fbf45', '#3d8733']), scale=(1, .35, .8), sub=2)
        o.rotation_euler = (random.uniform(-.5, .5), random.uniform(-.8, .8), 0)
    for i in range(24):
        z = random.uniform(1.0, 5.0)
        a = q(z) + random.gauss(0, .07)
        ball(a, -.14, z, .045, '#ff8fae', scale=(1, .7, 1), sub=2); ball(a, -.165, z, .025, '#e2557a', sub=2)


def _dach(schnee):
    rm = mat(DACH, .85, noise=.2, noise_scale=7)
    ms = [mat(tint('#d15a3a', k), .85) for k in (.88, .96, 1.03, 1.1)]
    D, RH, mx, my = HT / 2 + .55, FIRST - HH, (HL + HR) / 2, HT / 2
    prism([(-HT / 2, 0), (HT / 2, 0), (0, RH * HT / 2 / D)], HR - HL - .02, mat(WAND, .9, noise=.05, noise_scale=2.2), (mx, my, HH), (0, 0, 90))   # Giebel in Wandfarbe
    sl, L = math.atan2(RH, D), math.hypot(RH, D)
    for s in (-1, 1):                                                              # zwei Dachflaechen mit Ueberstand
        o = box(mx, my + s * D / 2, 0, HR - HL + .8, L + .04, .1, rm, .02)
        o.location.z = HH + RH / 2 - .04
        o.rotation_euler = (-s * sl, 0, 0)
    for s in (-1, 1):                                                              # Ziegelreihen vorn und hinten
        for r in range(12 if s < 0 else 0):
            for i in range(38):
                k = (r + .5) * .42
                if k > L:
                    continue
                o = box(HL - .28 + i * .2443 + (r % 2) * .12 - .06, 0, 0, .236, .46, .05, random.choice(ms), .02, seg=2)
                o.location = (o.location.x, my + s * (D - k * math.cos(sl)), HH + k * math.sin(sl) + .05)
                o.rotation_euler = (sl + .06, 0, 0)
    cyl(mx, my, 0, .13, HR - HL + .82, mat(tint(DACH, .85), .8), rot=(0, 90, 0), bevel=.03).location.z = FIRST + .0
    for y in (-.3, HT + .3):
        box(mx, y, HH - .12, HR - HL + .7, .5, .1, RAHMEN, .02)
        cyl(mx, y - .32 if y < 0 else y + .32, HH, .09, HR - HL + .9, mat('#a8653f', .4, .3), rot=(0, 90, 0)).location.z = HH + .02
    box(-2.22, 2.6, 6.9, .8, .7, 2.5, mat('#c9764a', noise=.15), .04); box(-2.22, 2.6, 9.38, .94, .84, .12, RAHMEN, .02); cyl(-2.22, 2.6, 9.5, .16, .28, '#8a4a30', r2=.13)
    if schnee:
        sm = mat('#f6fbff', .9, noise=.04, color2='#dcebfa', noise_scale=2)
        for i in range(30):                                                        # dicke Schneekante an der Traufe, nach oben duenner
            x = HL - .3 + i * (HR - HL + .6) / 29
            ball(x, -.42, HH + .13, random.uniform(.2, .27), sm, scale=(1.25, 1.3, .75), lumpy=.15, sub=3)
        o = box(mx, my - D / 2 + .1, 0, HR - HL + .7, L - .35, .13, sm, .06); o.location.z = HH + RH / 2 + .1; o.rotation_euler = (sl, 0, 0)
        cyl(mx, my, 0, .22, HR - HL + .78, sm, rot=(0, 90, 0), bevel=.09).location.z = FIRST + .06
        for i in range(34):                                                        # Eiszapfen
            x = random.uniform(HL - .3, HR + .3)
            cyl(x, -.66, HH - .02, .001, random.uniform(.12, .42), mat('#cfeaff', .2, emit=.12), r2=.028, seg=8).location.z -= .16
        ball(-2.22, 2.6, 9.55, .42, sm, scale=(1.15, 1, .4), lumpy=.1)


def haus(tuer='offen', kueche='offen', matti='offen', du='zu', fenster='tag', schnee=False, nummer=True, rose=True):
    """Das ganze Haus. fenster: 'tag' | 'licht' (alle Lampen an) | 'schwarz' (glatt schwarz, 22 bis 6 Uhr)."""
    vor = random.getstate()
    random.seed(77)                                                                # Haus ueberall auf den Punkt gleich
    lit = {'tag': False, 'licht': True, 'schwarz': None}[fenster]
    WALL = mat(WAND, .9, noise=.05, noise_scale=2.2, bump=.05)
    OK = (KX - .85, .95, KX + .85, 2.35)
    OM = (MX - .8, 3.5, MX + .8, 5.02)
    OD = (DUX - .65, 3.5, DUX + .65, 4.95)
    lochwand(HL, HR, 0, HH, 0, .3, [(-.47, .30, .47, 2.32), OK, OM, OD], WALL)
    for x in (HL + .15, HR - .15):
        box(x, HT / 2 + .14, 0, .299, HT - .28, HH, WALL, 0)
    box((HL + HR) / 2, HT - .15, 0, HR - HL, .3, HH, WALL, 0)
    sk = mat('#c98a5c', .9, noise=.12, noise_scale=5)
    for a, b in ((HL - .04, -.56), (.56, HR + .04)):                               # Sockel
        box((a + b) / 2, -.03, 0, b - a, .1, .55, sk, .03)
    for x in (HL, HR):
        box(x, HT / 2, 0, .1, HT, .55, sk, .03)
    box((HL + HR) / 2, HT + .0, 0, HR - HL, .1, .55, sk, .03)
    for a, b in ((HL - .03, HR + .03),):
        box((a + b) / 2, -.02, 2.63, b - a, .09, .14, RAHMEN, .02)
    for s, x in ((-1, HL), (1, HR)):                                               # Eckquader, um die Ecke
        for i in range(12):
            w = .42 if i % 2 else .28
            box(x - s * (w / 2 - .03), -.01, .56 + i * .435, w, .08, .4, RAHMEN, .025)
            w = .28 if i % 2 else .42
            box(x + s * .005, w / 2 + .01, .56 + i * .435, .08, w, .4, RAHMEN, .025)
    # Podest und Stufe
    box(0, -.38, 0, 2.8, .80, .30, mat('#e0c09a', .9, noise=.08), .03)
    box(0, -.92, 0, 2.2, .34, .15, mat('#d9b48c', .9, noise=.08), .03)
    # Tuer
    rm = mat(RAHMEN, .75)
    for s in (-1, 1):
        box(s * .515, -.02, .30, .09, .18, 2.02, rm, .02)
    box(0, -.025, 2.32, 1.2, .2, .13, rm, .02)
    box(0, .0, .285, .94, .5, .03, mat('#a86a3a', wood=True), .008)                 # Schwelle

    def blatt():                                                                   # Band bei x = 0, reicht nach +x, Aussenseite -y
        m, m2 = mat(TUER, .5), mat('#bd3a26', .5)
        box(.46, 0, 0, .92, .07, 2.0, m, .02)
        for z in (.2, .8):
            box(.46, -.045, z, .66, .025, .48, m2, .02)
            box(.46, -.056, z + .06, .52, .02, .36, m, .015)
        box(.46, -.04, 1.4, .56, .03, .45, mat('#fff0d8', .5), .02)
        box(.46, -.052, 1.44, .48, .02, .37, mat('#0b0a14', .9) if lit is None else mat('#ffcf7a', .5, emit=.9) if lit else mat('#ffe2a0', .2, emit=.3), 0)
        box(.46, -.066, 1.44, .03, .02, .37, '#fff0d8', 0)
        ball(.83, -.075, .92, .04, mat('#ffd23e', .3, .6), sub=3)
        box(.46, -.05, .72, .3, .02, .05, mat(MESSING, .3, .7), .008)                # Briefschlitz
    TEILE['tuer_zu'] = gruppe(blatt, -.46, -.02, .315)
    TEILE['tuer_offen'] = gruppe(blatt, -.44, .28, .315, 82)
    # Vordach
    o = box(0, -.45, 2.62, 1.7, 1.0, .1, mat(DACH, noise=.2, noise_scale=8), .03); o.rotation_euler = (math.radians(14), 0, 0)
    for s in (-1, 1):
        tube([(s * .7, 0, 2.12), (s * .7, -.72, 2.5)], .03, mat('#8a5a33'))
    # Klingelschild, Hausnummer
    me = mat(MESSING, .28, .55, noise=.08, noise_scale=20)
    box(.85, -.012, 1.31, .34, .024, .18, me, .012)
    box(.85, -.02, 1.322, .31, .02, .156, mat('#f0c566', .32, .4), .008)
    text('Standfest', .85, -.034, 1.435, .066, '#3a2a18', extrude=.0015)
    cyl(.85, -.03, 1.345, .02, .014, '#fff6e0', rot=(90, 0, 0), seg=24, bevel=.003).location.z = 1.365
    if nummer:
        box(.85, -.03, 1.78, .28, .05, .24, '#2f6fd6', .02); text('7', .85, -.06, 1.9, .19, '#ffffff')
    if rose:
        _rose(1.25)
    # Fenster unten links und ueber der Tuer: feste Scheiben
    window(DUX, -.02, .95, 1.5, 1.4, glass='#7fbbe0', lit=lit)
    window(0, -.02, 3.5, .8, 1.45, glass='#7fbbe0', lit=lit)
    kg = ('#ff7fa0', '#ffffff', '#ffd23e')
    for x, z, w, h in ((DUX, .95, 1.5, 1.4), (KX, .95, 1.7, 1.4), (DUX, 3.5, 1.3, 1.45)):
        for s in (-1, 1):
            shutter(x + s * (w / 2 + .3), -.05, z - .04, .44, h + .06, LADEN)
        box(x, -.26, z - .34, w, .24, .2, mat('#b5653a', wood=True), .03)
        geranien(x - w * .46, x + w * .46, -.27, z - .17, 14, kg)
    for s in (-1, 1):
        shutter(MX + s * 1.27, -.05, 3.46, .76, 1.62, LADEN)
    box(MX, -.03, 5.02, 1.98, .12, .14, RAHMEN, .02)
    prism([(-.13, 0), (.13, 0), (.18, .22), (-.18, .22)], .15, mat('#c98a5c', .9), (MX, -.04, 5.01), bevel=.015)
    cyl(HR - .4, -.16, 0, .05, HH, mat('#a8653f', .4, .3))
    for z in (1.2, 3.2, 5.0):
        cyl(HR - .4, -.16, z, .062, .05, mat('#8a4f30', .4, .3))
    # Fenster zum Oeffnen: Kueche, Matti, DU
    gl = mat('#0b0a14', .9) if lit is None else mat('#fff0d0', .4, alpha=.05) if lit else None
    for n, (a, b, c, d) in (('kueche', OK), ('matti', OM), ('du', OD)):
        w, h, x = c - a, d - b, (a + c) / 2
        gruppe(lambda: (rahmen(w, h, mat('#fffaf0', .5)), box(0, -.1, -.12, w + .24, .24, .07, mat('#fffaf0', .5), .015), box(0, .15, -.02, w, .3, .03, mat('#fffaf0', .5), .008)), x, 0, b)
        f = lambda s, r: gruppe(lambda: fluegel(w / 2 - .05, h - .1, gl), x + s * (w / 2 - .05), .05 if r == 0 else .26, b + .05, r if s < 0 else 180 - r)
        TEILE[n + '_zu'] = f(-1, 0) + f(1, 0)
        TEILE[n + '_offen'] = f(-1, 98) + f(1, 98)
    if fenster != 'schwarz' or 'offen' in (tuer, kueche, matti, du):
        _raeume(fenster)
    # Seiten: je zwei Fenster, damit keine Flaeche leer bleibt
    for x, r in ((HL + .01, -90), (HR - .01, 90)):
        for y in (2.0, 5.0):
            for z in (.95, 3.5):
                window(x, y, z, 1.0, 1.35, glass='#7fbbe0', rot=r, lit=lit)
                for s in (-1, 1):
                    gruppe(lambda: shutter(0, -.05, 0, .4, 1.4, LADEN), x, y + s * .78, z - .03, r)
    _dach(schnee)
    if schnee:
        sm = mat('#f6fbff', .9, noise=.04, color2='#dcebfa', noise_scale=2)
        for s in (-1, 1):                                                          # Schnee auf Podest und Stufe, Mitte freigetreten
            for i in range(6):
                ball(s * (1.25 - i * .13), -.12 - .1 * (i % 3), .31, .2 - i * .012, sm, scale=(1, 1, .45), lumpy=.15, sub=3)
                ball(s * (1.0 - i * .1), -.95, .15, .16 - i * .014, sm, scale=(1.1, 1, .5), lumpy=.15, sub=3)
        for x, z, w in ((DUX, .84, 1.7), (KX, .84, 1.9), (DUX, 3.39, 1.5), (MX, 3.39, 1.8), (0, 3.39, 1.0)):
            box(x, -.13, z + .02, w, .2, .07, sm, .03)
        o = box(0, -.45, 2.72, 1.72, 1.02, .1, sm, .045); o.rotation_euler = (math.radians(14), 0, 0)
    for n, w in (('tuer', tuer), ('kueche', kueche), ('matti', matti), ('du', du)):
        stell(n, w)
    random.setstate(vor)


# ---------- Boden: Reifenabdruecke, Viereck, Staub ----------
def spur(punkte, x=(1.6, 3.6), boden='#7a5236', rand='#9a6a44', tief=.055, b=.35, anfang=True):
    """Zwei tiefe Reifenabdruecke. punkte = Weg der Wagenmitte [(x, y), ...], beginnt an der Hauswand: spur([(2.6, -.12), (2.6, -5.2)])."""
    P = [Vector(p) for p in punkte]
    W = []                                                                         # gleichmaessig abtasten
    for p, q in zip(P, P[1:]):
        n = max(1, int((q - p).length / .1))
        W += [p.lerp(q, i / n) for i in range(n)]
    W.append(P[-1])
    T = [(W[min(i + 1, len(W) - 1)] - W[max(i - 1, 0)]).normalized() for i in range(len(W))]
    N = [Vector((-t.y, t.x)) for t in T]
    mitte = sum(x) / 2
    for xx in x:
        off = (xx - mitte) * (1 if N[0].x > 0 else -1)
        C = [w + n * off for w, n in zip(W, N)]
        V, F = [], []
        for i, (c, n) in enumerate(zip(C, N)):
            for k in (-b / 2, b / 2):
                p = c + n * k
                V.append((p.x, p.y, .006))
            if i:
                j = 2 * i
                F.append((j - 2, j - 1, j + 1, j))
        mesh(V, F, mat(boden, .97, noise=.16, noise_scale=9), 'spur')
        V, F = [], []                                                              # Profil: schraege Stollen
        for i in range(1, len(C) - 2, 2):
            c, t, n = C[i], T[i], N[i]
            for s in (-1, 1):
                a, q = c + n * s * .02, c + n * s * (b / 2 - .015) + t * .11
                j = len(V)
                V += [(*(a - t * .025), .011), (*(q - t * .025), .011), (*(q + t * .025), .011), (*(a + t * .025), .011)]
                F.append((j, j + 1, j + 2, j + 3))
        mesh(V, F, mat(tint(boden, .72), .97), 'spur')
        V, F = [], []                                                              # aufgeworfene Raender
        prof = ((.0, .0), (.02, 1), (.07, .85), (.14, 0))
        for s in (-1, 1):
            m0 = len(V)
            for i, (c, n) in enumerate(zip(C, N)):
                h = tief * (1 + .45 * _mn.noise(Vector((c.x * 3, c.y * 3, s * 7.0))))
                for u, v in prof:
                    p = c + n * s * (b / 2 + u + .012 * _mn.noise(Vector((c.x * 5, c.y * 5, s))))
                    V.append((p.x, p.y, max(-.004, v * h) if v else -.004))
                if i:
                    j = m0 + 4 * i
                    F += [(j - 4 + k, j - 3 + k, j + 1 + k, j + k) for k in range(3)]
        o = mesh(V, F, mat(rand, .97, noise=.2, noise_scale=8, bump=.4), 'spur')
        bl._smooth(o.data)
        if anfang:                                                                 # runder Wulst, wo der Reifen stand
            c, t, n = C[0], T[0], N[0]
            for i in range(9):
                u = -b / 2 + b * i / 8
                p = c + n * u - t * (.0 + .03 * (1 - (u / b * 2) ** 2))
                ball(p.x, p.y, .0, .05, mat(rand, .97, noise=.2, noise_scale=8, bump=.4), scale=(1, .8, 1.1), lumpy=.2, sub=3)


def viereck(c='#c9a77c', z=0.0, leucht=0.0):
    """Sauberes Viereck, 8.4 x 7 m, scharfe Kanten. leucht: nachts etwas anheben, damit man es sieht."""
    return box((HL + HR) / 2, HT / 2, z - .05, HR - HL, HT, .062, mat(c, .95, emit=leucht), 0)


def staub(c='#e8d8bc', n=60):
    """Broesel und flache Staubhaeufchen entlang der Hauskante (die Wolke selbst ist ein 2D-Effekt)."""
    m = mat(c, 1, noise=.1)
    for i in range(n):
        x = random.choice([random.uniform(HL - .3, HL + .5), random.uniform(HR - .5, HR + .3)])
        ball(x, random.uniform(-.35, .1), .0, random.uniform(.02, .09), m, scale=(1.4, 1, .4), lumpy=.2, sub=2)


def decke_unter_stufe():
    """Zipfel der gefalteten Decke, der unter dem Podest hervorschaut."""
    m = mat(DECKE2, .95, noise=.08, noise_scale=8)
    V, F = [], []
    nx, ny = 14, 8
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny
            V.append((-1.02 + u * (.62 - .34 * v) + .1 * v, -1.05 - v * .36, .055 * (1 - v) + .02 + .022 * math.sin(u * 13 + v * 3) * (1 - v * .6)))
    F = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)]
    o = mesh(V, F, m, 'decke')
    bl._smooth(o.data)
    s = o.modifiers.new('d', 'SOLIDIFY'); s.thickness = .025
    for i in range(7):                                                             # Fransen am Saum
        u = i / 6
        tube([(-1.02 + u * .28 + .1, -1.41, .02), (-1.02 + u * .28 + .1 + .01, -1.47, .008)], .007, '#f1e6fa')


def fussmatte(z=0.0, y=-.55):
    box(0, y, z, .82, .5, .03, mat('#5a3820', 1), .012)
    box(0, y, z + .012, .74, .42, .03, mat('#8a5a34', 1, noise=.25, noise_scale=40), .006)


# ---------- Papas Laster ----------
LK, LA, LS = '#4f8fd0', '#f4ecd8', '#ff9a2e'


def laster(x=2.6, y=0, rot=0, licht=False, innen=True):
    """Papas Laster. Front nach -y, Stossstange an der Stelle (x, y), Raeder bei x -1/+1, 9 m lang, 3.9 hoch. Fahrersitz (0, .9, 1.75), rot dreht um die Stossstange.
    Lenkrad und Fahrer sind Requisiten, die Scheibe ist durchsichtig."""
    def f():
        k, a, st, dk = mat(LK, .4, noise=.03), mat(LA, .6, noise=.03), mat(LS, .5), mat('#2a2f4a', .7)
        ch = mat('#c9ced8', .3, .6)
        B = 2.44
        # Fahrerhaus: Unterteil, Pfosten, Dach
        lochwand(-B / 2, B / 2, .72, 3.12, .12, .1, [(-B / 2 + .14, 1.86, B / 2 - .14, 2.88)], k)
        for s in (-1, 1):
            gruppe(lambda: lochwand(0, 2.0, .72, 3.12, 0, .1, [(.28, 1.9, 1.3, 2.85)], k), s * B / 2, .13 if s > 0 else 2.13, 0, 90 if s > 0 else -90)
            box(s * (B / 2 + .012), 1.0, 1.72, .02, .2, .05, ch, .008)
            box(s * (B / 2 + .004), .92, .95, .012, 1.12, .012, '#3a6fa8', 0)
        box(0, 1.12, 3.1, B + .02, 2.06, .1, k, .045); box(0, .98, 3.18, B * .8, 1.5, .16, k, .07)
        box(0, 2.08, .72, B, .1, 2.4, mat('#5a6a8a', .8), 0)
        box(0, 1.15, .72, B - .1, 2.0, .1, mat('#39415c', .9), 0)
        for s in (-1, 1):                                                           # Eckrundung
            cyl(s * (B / 2 - .055), .175, .72, .062, 2.42, k)
        if innen:
            box(0, .5, 1.42, B - .2, .5, .3, mat('#4a5474', .8), .08)                # Armaturenbrett
            for s in (0, -.78):
                box(s, 1.02, .82, .56, .56, .93, mat('#8a4a3a', .9), .06); box(s, 1.36, 1.68, .56, .16, .82, mat('#9a5644', .9), .06)
            box(0, 2.01, 1.9, B - .3, .04, 1.0, mat('#b98a5a', .95), 0)
            for i in range(8):                                                      # Vorhang der Schlafkoje
                cyl(-1.0 + i * .285, 1.96, 1.85, .05, 1.1, mat('#e2a04a', .95), seg=14)
            point(0, .75, 2.86, 9 if licht else 5, '#ffd9a0', .12)
            tube([(-.35, .32, 2.78), (-.35, .34, 2.58)], .006, '#fff0d8'); prism([(0, 0), (.09, 0), (.045, .16)], .008, '#5fae6a', (-.395, .34, 2.42))   # Duftbaum
        box(0, .17, 1.9, B - .32, .008, .96, mat('#cfeaff', .15, alpha=.10), 0)     # Scheibe
        for x0 in (-.6, .28):
            tube([(x0, .1, 1.88), (x0 + .5, .1, 2.12)], .012, dk)
        box(0, .06, 2.92, B - .3, .2, .1, mat(tint(LK, .8), .5), .03)               # Blende oben
        for i in range(5):
            ball(-.8 + i * .4, .06, 3.2, .045, mat('#ffb52e', .4, emit=1.5 if licht else .3), sub=2)
        # Front: Grill, Streifen, Stossstange, Lichter
        box(0, .1, 1.62, B, .06, .13, st, .02)
        box(0, .1, 1.05, 1.36, .06, .5, dk, .03)
        for i in range(4):
            box(0, .06, 1.1 + i * .115, 1.28, .04, .05, ch, .012)
        box(0, .1, .42, B + .04, .34, .36, mat('#e8ecf2', .5), .06); box(0, -.075, .52, .62, .02, .13, '#f4efe2', .006)
        for s in (-1, 1):
            cyl(s * .93, .07, 1.0, .17, .08, ch, rot=(90, 0, 0), bevel=.01).location.z = 1.16
            cyl(s * .93, .035, 1.0, .14, .06, mat('#ffe9a8', .3, emit=5 if licht else .6), rot=(90, 0, 0), bevel=.01).location.z = 1.16
            box(s * .93, -.075, .54, .26, .02, .1, mat('#ff9a2e', .4, emit=.6), .01)
            tube([(s * 1.2, .2, 2.75), (s * 1.42, .06, 2.72), (s * 1.42, .06, 2.05), (s * 1.2, .2, 2.02)], .018, dk)
            box(s * 1.44, .05, 2.1, .2, .08, .56, dk, .03)
        # Aufbau
        box(0, 5.75, 1.02, 2.5, 6.9, 2.88, a, .04)
        for s in (-1, 1):
            box(s * 1.256, 5.75, 1.9, .012, 6.86, .42, st, 0); box(s * 1.256, 5.75, 1.7, .012, 6.86, .08, mat(LK, .5), 0)
            for yy in (2.36, 9.14):
                box(s * 1.24, yy, 1.02, .05, .08, 2.88, ch, .01)
            box(s * 1.18, 5.6, .5, .05, 2.4, .42, ch, .01)
        for zz in (1.02, 3.84):
            box(0, 5.75, zz, 2.53, 6.93, .07, ch, .01)
        box(0, 5.7, .8, .9, 7.0, .22, dk, .02)
        if licht:
            for s in (-1, 1):
                point(s * .93, -.35, 1.1, 12, '#ffe9a8', .12)
        # Raeder
        for yy, bb in ((1.05, .3), (6.6, .5), (7.75, .5)):
            for s in (-1, 1):
                cyl(s * (1.0 if bb < .4 else .96), yy, 0, .5, bb, mat('#2a2c3a', .95), rot=(0, 90, 0), bevel=.05).location.z = .5
                cyl(s * 1.12, yy, 0, .28, .14, mat('#d9dde6', .4, .3), rot=(0, 90, 0), bevel=.02).location.z = .5
                for q in range(6):
                    ball(s * 1.2, yy + math.cos(q * 1.047) * .17, .5 + math.sin(q * 1.047) * .17, .025, ch, sub=2)
                box(s * 1.08, yy, 1.03 if yy < 2 else 1.0, .34, 1.14, .05, dk, .02)
    return gruppe(f, x, y, 0, rot)


# ---------- Umgebung: Bausteine, die mehrere Orte brauchen ----------
def nachbar(x, w, wall, roof, sh, y=.7, h=5.6, rot=0, lit=.0, d=6, blumen=True):
    """Nachbarhaus wie in strasse.py; (x, y) = Mitte der Vorderkante, rot 180 = Front zur anderen Seite."""
    def f():
        house(0, d / 2, w, d, h, wall, roof, 0, 2, 3, True, sh, lit=lit)
        for fl in range(2):
            for c in range(3):
                if fl or c != 1:
                    xx = (c - 1) * w / 3
                    box(xx, -.22, fl * h / 2 + h / 2 * .32 - .3, .95, .2, .18, mat('#b5653a', wood=True), .03)
                    if blumen:
                        geranien(xx - .42, xx + .42, -.22, fl * h / 2 + h / 2 * .32 - .1, 5, ('#ff7fa0', '#ffd23e', '#ffffff'))
    return gruppe(f, x, y, 0, rot)


def laterne(x, y, an=False, h=4.2, watt=90, c='#ffd98a'):
    lamp_post(x, y, h, on=an)
    if an:
        point(x, y, h - .25, watt, c, .25)


def huegel(liste, dist=125, lump=.2):
    for ang, w, h, c in liste:
        hill(ang, dist, w, h, c, lump=lump)


def wolken(liste, c='#ffffff', e=.5):
    for ang, dist, z, s in liste:
        a = math.radians(ang)
        for i in range(7):
            k = i - 3
            ball(math.cos(a) * dist + k * math.sin(a) * s * .8, math.sin(a) * dist - k * math.cos(a) * s * .8, z + random.uniform(0, .3) * s,
                 s * (1.05 - abs(k) * .17) * random.uniform(.85, 1.1), mat(c, 1, emit=e), lumpy=.1, sub=4)


_ico = {}


def tupfen(P, m, r=.05, sub=1, scale=(1, 1, 1), var=0.0, name='tupfen'):
    """Sehr viele kleine Kugeln als EIN Netz (Blueten, Publikum). P = [(x, y, z)], r Zahl oder Liste, var = Groessenstreuung 0..1."""
    import numpy as np
    if not len(P):
        return None
    if sub not in _ico:
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=max(1, sub), radius=1)
        _ico[sub] = (np.array([v.co[:] for v in bm.verts]), np.array([[v.index for v in f.verts] for f in bm.faces]))
        bm.free()
    v, f = _ico[sub]
    P = np.asarray(P, float).reshape(-1, 3)
    n = len(P)
    R = np.broadcast_to(np.asarray(r, float), (n,)).copy()
    if var:
        R *= np.random.default_rng(3).uniform(1 - var, 1 + var, n)
    V = (v[None] * np.asarray(scale)[None, None]) * R[:, None, None] + P[:, None]
    F = (f[None] + (np.arange(n) * len(v))[:, None, None]).reshape(-1, 3)
    me = bpy.data.meshes.new(name)
    me.vertices.add(n * len(v)); me.vertices.foreach_set('co', V.reshape(-1))
    me.loops.add(len(F) * 3); me.loops.foreach_set('vertex_index', F.reshape(-1))
    me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, len(F) * 3, 3))
    me.update(calc_edges=True)
    bl._smooth(me)
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(M(m))
    return o


def kneten(K, m, voxel=.03, glatt=6):
    """Standbild aus Kugeln und Kegelketten: K = [(x, y, z, r)] oder [((x,y,z,r), (x,y,z,r), ...)] (Kette, Radien laufen weich). Wird zu einer glatten Form verschmolzen."""
    P, R = [], []
    for k in K:
        k = [k] if not isinstance(k[0], (tuple, list)) else list(k)
        for a, b in zip(k, k[1:]):
            L = math.dist(a[:3], b[:3])
            n = max(1, int(L / (min(a[3], b[3]) * .22)))
            for i in range(n):
                u = i / n
                P.append([a[j] + (b[j] - a[j]) * u for j in range(3)]); R.append(a[3] + (b[3] - a[3]) * u)
        P.append(list(k[-1][:3])); R.append(k[-1][3])
    o = tupfen(P, m, R, 3, name='standbild')
    q = o.modifiers.new('r', 'REMESH'); q.mode, q.voxel_size, q.use_smooth_shade = 'VOXEL', voxel, True
    g = o.modifiers.new('s', 'SMOOTH'); g.factor, g.iterations = .5, glatt
    return o


def kreisring(cx, cy, r0, r1, m, z=0.0, a0=0, a1=360, n=160, name='ring'):
    """Flacher Ring oder Ringabschnitt, Winkel in Grad."""
    n = max(2, int(n * abs(a1 - a0) / 360))
    V = [(cx + math.cos(math.radians(a0 + (a1 - a0) * i / n)) * r, cy + math.sin(math.radians(a0 + (a1 - a0) * i / n)) * r, z) for i in range(n + 1) for r in (r0, r1)]
    return mesh(V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], m, name)
