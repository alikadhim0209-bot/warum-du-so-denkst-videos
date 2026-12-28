"""Folge 15: die Kleinstadt. EINE Welt, eine Strasse laengs x: links Ladenstrasse (Bausteine e10_strasse), rechts Wohnstrasse (Bausteine strasse, e10), am rechten Ende Damm, Fluss, Bruecke mit Messstab.
Meter, x rechts, y hinten, z hoch. Strasse eben (z 0, nur ein paar cm Unebenheit). Blauer Strich an jedem Haus: STRICH_Z = 2.70, steckt im Putz-Stoff und haengt nur an der Welthoehe -> ueberall exakt gleich hoch.
Der Pegel am Messstab hat seine Null bei z -1.30, darum liegt die rote 4 genau so hoch wie der Strich. Der Fluss steht hinter dem Damm hoeher als die Stadt.
Ansichten (--view, immer angeben): so mo di mi do rot gut flut.   Alles Weitere: sets/E15_stadt.md"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle as _quelle
import e11_ahilfe as A
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'mo'
if '--view' not in sys.argv:
    sys.argv += ['--view', VIEW]

STRICH_Z, STRICH_B = 2.70, .10                                             # Mitte und Breite des blauen Strichs
PEGEL0 = STRICH_Z - 4.0                                                    # Null am Messstab
PEGEL = dict(so=.8, mo=1., di=2., mi=3., do=3.9, rot=4., gut=.8, flut=4.)
MARKEN = dict(so=(), mo=(1,), di=(1, 2), mi=(1, 2, 3), do=(1, 2, 3), rot=(1, 2, 3), gut=(1, 2, 3), flut=())   # die rote 4 ist immer da
NASS = dict(so=0., mo=.75, di=.9, mi=1., do=1., rot=1., gut=0., flut=1.)[VIEW]
FLUSS_Z = PEGEL0 + PEGEL[VIEW]
NACHT = VIEW == 'flut'

_e10 = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e10_strasse.py')).read()


def _teil(a, b):
    return _e10[_e10.index('\n' + a) + 1:_e10.index('\n' + b) + 1]


exec(compile(_e10[:_e10.index('\n# ---------- Boden ----------') + 1], 'e10-kopf', 'exec'), globals())
VIEW = sys.argv[sys.argv.index('--view') + 1]
ST_ = leihen('strasse', ['mesh', 'lines3d', 'tint', 'lowwall', 'picket', 'geranien', 'bike', 'tonne'])
LK = random.Random(9)                                                      # welches Licht: warm, gelblich, kalt
LE = random.Random(4)                                                      # eigene Zufallszahl: die Welt ist in allen Ansichten gleich


def win_mesh(w, h, sh, box_):
    """Fenster wie markt.win_mesh, ein Teil ist erleuchtet."""
    an = LE.random() < .42
    an = an and ('warm', 'kalt', 'warm', 'gold', 'kalt', 'warm')[LK.randrange(6)]
    k = (w, h, sh, box_, an)
    if k in _wp:
        return _wp[k]
    s0 = random.getstate(); random.seed(str(k[:4]))

    def f():
        fr = mat('#efe3cc', .55, noise=.08, noise_scale=5)
        g = mat(dict(warm='#ffc978', gold='#ffb05a', kalt='#a9cdf5')[an], .3, emit=dict(gut=.12, so=.7, flut=1.5).get(VIEW, 1.25) * (.72 if an == 'kalt' else 1)) if an else mat('#4d6e88' if not NACHT else '#1c2440', .06, emit=.03)
        box(0, .0, 0, w, .06, h, g, 0)
        for s in (-1, 1):
            box(s * w * .36, -.032, h * .02, w * .22, .012, h * .96, mat(('#d3e2f4' if an == 'kalt' else '#ffe0ae') if an else '#d9ccb8', .9, emit=.35 if an and VIEW != 'gut' else 0), 0)
        if an:                                                             # Ahnung vom Zimmer: Lampe, Topf
            ball(w * .06, -.036, h * .62, .09, mat('#fff0c4' if an != 'kalt' else '#eef5ff', .5, emit=1.6), (1, .1, .8), sub=2); box(-w * .1, -.036, 0, .12, .012, .16, mat('#8a5a3a', .8), .004); ball(-w * .1, -.04, .22, .1, mat('#5d7a4a', .9), (1, .1, 1), sub=2)
        for s in (-1, 1):
            box(s * w / 2, -.045, -.04, .09, .11, h + .08, fr, .015, seg=2)
        for z in (-.05, h - .04):
            box(0, -.05, z, w + .09, .13, .09, fr, .015, seg=2)
        box(0, -.05, 0, .055, .09, h, fr, .01, seg=1)
        for z in (.36, .68):
            box(0, -.05, h * z, w, .08, .04, fr, .01, seg=1)
        if sh:
            for s in (-1, 1):
                box(s * (w / 2 + .27), -.05, -.03, .4, .06, h + .06, mat(sh, .75, noise=.15, noise_scale=6), .015, seg=2)
                for i in range(7):
                    box(s * (w / 2 + .27), -.09, .06 + i * (h - .1) / 7, .3, .03, .05, mat(sh, .7), .008, seg=1)
        if box_:
            box(0, -.24, -.3, w + .1, .26, .22, mat('#8f5230', .85, wood=True), .025, seg=2)
            ball(0, -.24, -.06, 1, mat('#4a7f3c', .9, noise=.3, noise_scale=9), scale=(w / 2 + .05, .17, .12), lumpy=.35, sub=3)
        else:
            box(0, -.12, -.12, w + .22, .22, .07, fr, .015, seg=2)
    _wp[k] = proto(f); random.setstate(s0)
    return _wp[k]


# ---------- Boden: leicht uneben, in der Mitte gewoelbt, am Bordstein die Rinne ----------
X0, XW, X1 = -44.0, 17.0, 61.0                                             # Pflaster X0..XW, Asphalt XW..X1
Y_N, Y_S = 0.0, -5.2                                                       # Bordsteine


def buckel(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    st = (y < Y_N) & (y > Y_S); q = (y + 2.6) / 2.6
    r = A.fbm(x * .42, y * .42, 3, 3)
    return np.where(st, .020 * r + .026 * (1 - q * q) - .016, .0085 * r - sum(t * np.exp(-((x - a) / b) ** 2 - ((y - c) / d) ** 2) for a, b, c, d, t in ((10.7, 2.0, 1.2, .5, .025), (9.0, 1.75, .6, .36, .02), (43.0, 2.25, 1.0, .4, .023), (45.6, 1.3, .8, .45, .02), (1.7, 1.95, .8, .4, .02), (-6.8, 1.0, .8, .4, .018), (-9.6, 1.1, .7, .4, .018))))   # feste Mulden: vor der Praxis, vor Haus 11, bei d_fragen


def uneben(o):
    if o is None:
        return o
    me = o.data; n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3)
    v[:, 2] += buckel(v[:, 0] + o.location.x, v[:, 1] + o.location.y); me.vertices.foreach_set('co', v.ravel()); me.update(); return o


hgrid(-75, 61, -50, 90, 2.5, mat('#7f9a62', 1, noise=.25, noise_scale=.25), -.2)
uneben(hgrid(X0, XW, Y_S - .1, 0.05, .2, mat('#5f544f', 1, noise=.3), -.066))
uneben(cobbles(X0, XW, Y_S - .05, -.36, lambda x, y: (y < -.36) & (y > Y_S + .36) & (x < XW - .1), ['#a99a8c', '#94887f', '#b8a896', '#8b8280', '#a08f82', '#9c9490'], dz=-.035))
_rin = [(X0 + i * .27, y, .25, .3) for i in range(int((X1 - X0) / .27)) for y in (-.18, Y_S + .18)]          # Rinne aus laengeren Steinen
uneben(slabs(_rin, ['#7d7875', '#8a8480', '#746f70'], .2, -.036))
ASPH = uneben(hgrid(XW, X1, Y_S + .02, -.02, .1, mat('#5c5f69', .9, noise=.1, noise_scale=1.3), -.036))
slabs([(XW, Y_S + .5 + i * .46, .28, .44) for i in range(10)], ['#a9a19a', '#978f8b'], .2, -.022)
KERB = ['#a9a4a0', '#b7b1aa', '#9c9794']
_u = random.Random(8)
for yk in (.1, -5.3):
    box((X0 + X1) / 2, yk, -.24, X1 - X0, .19, .14, mat('#8d8782', .9, noise=.12), 0)
    slabs([(X0 + .5 + i, yk + _u.uniform(-.006, .006), .985, .2) for i in range(int(X1 - X0))], KERB, .22, .004)
for a, b in ((.2, 3.0), (-8.3, -5.4)):
    box((X0 + X1) / 2, (a + b) / 2, -.26, X1 - X0, b - a + .1, .16, mat('#6f6459', 1), 0)
    n = 5; d = (b - a) / n
    uneben(slabs([(X0 + i * .62 + (j % 2) * .31, a + (j + .5) * d, .6, d - .015) for i in range(int((X1 - X0) / .62)) for j in range(n)], ['#b9a68e', '#ab9a85', '#c4b299', '#a3937f', '#b1a493'], .2, .0))


def asphaltstoff(m):
    """Risse, Flicken, Splitt."""
    K = huelle(m); f = K.rauschen(70, 3); g = K.rauschen(.55, 4)
    c = K.rampe(f, (.32, '#3f424b'), (.5, '#5b5e68'), (.7, '#7d7f88'))
    c = K.mix(K.rampe(g, (.42, 0.), (.6, .45)), c, rgb('#474a55'))
    vo = K.n('TexVoronoi', feature='DISTANCE_TO_EDGE'); vo.inputs['Scale'].default_value = .42; mp = K.n('NewGeometry').outputs['Position']
    ad = K.n('VectorMath', operation='ADD'); K.l(mp, ad.inputs[0]); cb = K.n('CombineXYZ'); K.l(K.r('MULTIPLY', K.rauschen(1.7, 4), .9), cb.inputs[0]); K.l(K.r('MULTIPLY', K.rauschen(2.1, 4), .9), cb.inputs[1]); K.l(cb.outputs[0], ad.inputs[1]); K.l(ad.outputs[0], vo.inputs['Vector'])
    riss = K.r('MULTIPLY', K.rampe(vo.outputs[0], (.004, 1.), (.012, 0.)), K.rampe(K.rauschen(.3, 2), (.45, 0.), (.55, 1.)))
    c = K.mix(riss, c, rgb('#24252c')); K.l(c, K.b.inputs['Base Color'])
    b = K.n('Bump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .012; K.l(K.r('SUBTRACT', f, riss), b.inputs['Height']); K.l(b.outputs[0], K.b.inputs['Normal'])


def huelle(m):
    K = A.Knoten.__new__(A.Knoten); K.m = m; K.t = m.node_tree; K.b = next(n for n in K.t.nodes if n.type == 'BSDF_PRINCIPLED'); return K


asphaltstoff(ASPH.data.materials[0])
for x, y in ((-16.4, -.2), (-6.9, -.2), (6.2, -.2), (12.6, -.2), (24.5, -.2), (39.8, -.2), (53, -.2), (2, -5.0), (33, -5.0)):   # Gullys
    box(x, y, -.075, .56, .3, .035, mat('#2a2b31', .8), .006)
    for i in range(7):
        box(x - .21 + i * .07, y, -.05, .028, .25, .018, mat('#5d6069', .5, .7, noise=.3), .004)
for x, y in ((27.6, -2.3), (46.5, -3.4), (-9.6, -2.9)):
    cyl(x, y, -.05, .36, .035, mat('#55585f', .55, .6, noise=.3), bevel=.004); cyl(x, y, -.03, .29, .02, mat('#6b6e75', .5, .6, noise=.3), bevel=.004)

# ---------- Ladenstrasse (e10): die Schilder haengen hoeher, damit der Strich frei bleibt ----------
q = _teil('# ---------- Bildzeichen', '# ---------- links weiter')
for a, b in (("((0, 2.6, 1.0, -.1), (.79, 1.62, .62, -.04))", "((0, 3.34, .8, -.26), (.79, 1.62, .62, -.04))"), ("mat('#ffe0a8', .8, emit=.42)", "mat(LF[n][0], .8, emit=SF * LF[n][1])"), ("mat('#fff0d0', .8, emit=.35)", "mat(LF[n][0], .8, emit=.35 * LF[n][1])"), ("seg=48).location.z = z\n            with Bei(x, y - .06", "seg=48).location.z = z\n            schildlicht(n, x, y, z, k)\n            with Bei(x, y - .06"), ("point(m_, .3, 2.05, 5, '#ffe2b0', .12)", "point(m_, .3, 2.05, SFP * LF[n][1], LF[n][0], .12)")):
    assert q.count(a) == 1, (a, q.count(a)); q = q.replace(a, b)
LF = {1: ('#ffd79a', 1.), 2: ('#cfe4ff', 1.1), 3: ('#ffd096', 1.), 4: ('#ffe2c0', .55), 5: ('#ffd08c', .8), 6: ('#ffc98a', .35), 7: ('#d8e8ff', .9), 8: ('#ffd79a', .3)}   # Friseur und Spielzeug kalt, Buecher und Angelbedarf fast dunkel


def schildlicht(n, x, y, z, k):
    """Leuchtscheibe im runden Schild ueber der Tuer; nicht jeder Laden hat eine."""
    if VIEW in ('gut', 'flut') or n not in (2, 3, 5, 7) or x:
        return
    c = '#e3efff' if n in (2, 7) else '#ffe3b0'
    cyl(x, y - .034, 0, .262 * k, .016, mat(c, .6, emit=.75), rot=(90, 0, 0), seg=48).location.z = z


SF, SFP = dict(gut=.3, so=.55, flut=.0).get(VIEW, .75), dict(gut=5, so=8, flut=.01).get(VIEW, 14)
exec(compile(q, 'e10-laeden', 'exec'), globals())
for i, (x, a) in enumerate(((-31.2, dict(w=6.2, d=6, fl=2, wall='#e8dcb4', roof=ROT, tm=T1, sh='#4a78b8', gable=False, cols=3, door='#b8433a')), (-37.9, dict(w=6.4, d=6, fl=1, wall='#e0b096', roof=BRN, tm=T2, sh='#3d8f96', gable=True, cols=3, door='#3f6fa0')))):
    with At(x, 3.0):
        haus(sides=0, **a)
with At(-44.5, -2.6, 0, 90):                                               # schliesst die Strasse links
    haus(9, 6, 2, '#d9c7a4', BRN, T2, '#4a78b8', True, 4, sides=0)
topf(-28.6, 2.65, 0, 1.1)
# Seitengasse
q = _teil('# ---------- Seitengasse', '# ---------- euer Haus')
exec(compile(q, 'e10-gasse', 'exec'), globals())

# ---------- Zahnarztpraxis (e10 "euer Haus"): rechts neben der Tuer freie Hauswand ----------
q = _teil('# ---------- euer Haus', '# ---------- Waescheplatz')
i = q.index('    for i in range(6):                                                       # sechs Briefkaesten'); q = q[:i] + q[q.index('    # Treppenhaus-Ahnung'):]
for a, b in (("        for x in (6.5, 10.35, 12.85):\n", "        for x in (6.5, 10.35, 12.85) if f else (6.5,):\n"),
             ("box(Dx, y - .5, 2.62, 2.0, 1.1, .1, mat('#3f7f9a', .6), .03)", "box(Dx, y - .27, 2.42, 1.8, .56, .07, mat('#3f7f9a', .6), .02)"),
             ("(Dx + s * .85, y - .02, 2.35), (Dx + s * .85, y - .8, 2.62)", "(Dx + s * .8, y - .02, 2.1), (Dx + s * .8, y - .46, 2.42)"),
             ("point(Dx, y + 1.5, 2.2, 30,", "point(Dx, y + 1.5, 2.2, dict(gut=30, flut=.01).get(VIEW, 60),"),
             ("bench(12.1, 2.62, 0,", "bench(12.7, 2.6, 0,"), ("(9.95, 1.35, ['#ff9ac0', '#ffffff']), ", "")):
    assert q.count(a) == 1, (a, q.count(a)); q = q.replace(a, b)
exec(compile(q, 'e10-praxis', 'exec'), globals())


def zahn(s=1.):
    """Backenzahn als Zeichen, etwa .4 hoch, schaut nach -y."""
    P = [(-.17, .1), (-.15, .17), (-.08, .2), (0, .165), (.08, .2), (.15, .17), (.17, .1), (.15, -.02), (.12, -.17), (.08, -.2), (.045, -.13), (0, -.05), (-.045, -.13), (-.08, -.2), (-.12, -.17), (-.15, -.02)]
    return prism([(a * s, b * s) for a, b in P], .06 * s, mat('#fbf6ea', .3), bevel=.018 * s)


ZINK, SCH = mat('#7f8790', .45, .6, noise=.2), mat('#5f666e', .5, .6)
for x in (.95 + 1.55, -2.65 - .02, -9.87, -17.07, -24.27):                 # Fallrohre zwischen den Laeden, vor dem ueberstehenden Stock
    x = min(x, 2.36); y = 2.6
    cyl(x, y, .1, .042, 5.3, ZINK, seg=20); tube([(x, y, .16), (x, y - .02, .07), (x, y - .2, .04)], .042, ZINK)
    for z in (.9, 2.3, 4.1):
        cyl(x, y, z, .053, .04, SCH, seg=20); box(x, (y + (2.98 if z < 3 else 2.8)) / 2, z + .01, .025, (2.98 if z < 3 else 2.8) - y, .02, SCH, 0)
for x in (5.75, 13.45):                                                    # Praxis: Fallrohre und Rinne
    if x > 6:
        cyl(x, 2.88, .1, .05, 8.55, ZINK, seg=20); tube([(x, 2.88, .16), (x, 2.85, .07), (x, 2.66, .04)], .05, ZINK)
        for z in (1., 2.35, 4.2, 6.2, 8.1):
            cyl(x, 2.88, z, .062, .04, SCH, seg=20)
cyl(9.5, 2.56, 0, .085, 9.8, ZINK, rot=(0, 90, 0)).location.z = 8.72; box(9.5, 2.94, 8.42, 9.2, .2, .14, mat('#e4d6bd', .8, noise=.12, noise_scale=5), .025)
tube([(9.55, 3.0, 3.72), (9.55, 2.2, 3.72)], .02, '#2f3550'); tube([(9.55, 3.0, 3.42), (9.55, 2.5, 3.72)], .012, '#2f3550')
with Bei(9.55, 2.42, 3.42, 90):
    cyl(0, 0, 0, .27, .05, mat('#2f7f8f', .5), rot=(90, 0, 0), seg=48, bevel=.012).location.z = 0; cyl(0, 0, 0, .235, .062, mat('#7fc6d4', .5, emit=0. if VIEW in ('gut', 'flut') else .7), rot=(90, 0, 0), seg=48).location.z = 0
    for s_ in (0, 180):
        with Bei(0, 0, 0, s_):
            o = zahn(.95); o.location = (0, -.045, 0)
box(9.95, 2.955, 1.3, .78, .04, .56, mat('#e9eef0', .35, noise=.05), .012); box(9.95, 2.95, 1.31, .74, .045, .13, mat('#2f7f8f', .5), .006)
with Bei(9.95, 2.925, 1.68):
    zahn(.62)
text('ZAHNARZT', 9.95, 2.922, 1.375, .1, mat('#fff6e2', .5), extrude=.004)
for sx in (-.34, .34):
    cyl(9.95 + sx, 2.93, 1.8, .011, .012, MESS, rot=(90, 0, 0), seg=12)

# ---------- Litfasssaeule mit Minigolf-Plakat ----------
def plakatbild(w, h, fn):
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    im = Image.new('RGB', (w, h)); d = ImageDraw.Draw(im)
    fn(im, d, lambda s: ImageFont.truetype(os.path.join(ROOT, 'fonts', 'LilitaOne.ttf'), s))
    r = np.random.default_rng(3); a = np.asarray(im, 'f4') / 255
    kn = np.asarray(Image.fromarray((r.random((h // 24, w // 24)) * 255).astype('u1')).resize((w, h), Image.BICUBIC), 'f4') / 255   # Knitter
    a = np.clip(a * (.86 + .2 * kn[..., None]) * r.normal(1, .02, (h, w, 1)), 0, 1)
    b = bpy.data.images.new('plakat', w, h); b.pixels.foreach_set(np.concatenate([a[::-1], np.ones((h, w, 1), 'f4')], 2).astype('f4').ravel()); b.pack(); return b


def _golf(im, d, F):
    w, h = im.size
    d.rectangle((0, 0, w, h), fill='#f7d34a'); d.rectangle((14, 14, w - 14, h - 14), outline='#c8402f', width=8)
    d.polygon([(0, h * .72), (w * .5, h * .6), (w, h * .7), (w, h), (0, h)], fill='#4f9a45')
    cx, cy = w * .6, h * .47                                               # Windmuehle
    d.polygon([(cx - 62, h * .72), (cx + 62, h * .72), (cx + 40, cy), (cx - 40, cy)], fill='#fff4dc'); d.polygon([(cx - 52, cy + 4), (cx + 52, cy + 4), (cx, cy - 62)], fill='#c8402f')
    d.ellipse((cx - 22, h * .655, cx + 22, h * .745), fill='#3a2a30'); d.rectangle((cx - 22, h * .70, cx + 22, h * .72), fill='#3a2a30')
    for k in range(4):
        a = .5 + k * math.pi / 2; c, s = math.cos(a), math.sin(a); R, B = 122, 17
        d.polygon([(cx + c * 14 - s * 3, cy + s * 14 + c * 3), (cx + c * R - s * B, cy + s * R + c * B), (cx + c * R + s * B, cy + s * R - c * B), (cx + c * 14 + s * 3, cy + s * 14 - c * 3)], fill='#8a4a30')
    d.ellipse((cx - 11, cy - 11, cx + 11, cy + 11), fill='#3a2a30')
    d.line((w * .22, h * .5, w * .22, h * .8), fill='#fff4dc', width=9); d.polygon([(w * .22, h * .5), (w * .36, h * .54), (w * .22, h * .58)], fill='#c8402f'); d.ellipse((w * .3, h * .785, w * .3 + 34, h * .785 + 34), fill='#ffffff')
    for t, y, s, c in (('MINIGOLF', .135, 100, '#c8402f'), ('Große Wiese', .895, 76, '#fff6e2')):
        d.text((w / 2, h * y), t, font=F(s), fill=c, anchor='mm')


def _zirkus(im, d, F):
    w, h = im.size
    for i in range(12):
        d.rectangle((i * w / 12, 0, (i + 1) * w / 12, h), fill=('#a03a52', '#f0ddc0')[i % 2])
    d.ellipse((w * .1, h * .22, w * .9, h * .78), fill='#2f4f86'); d.text((w / 2, h * .5), 'FLOHMARKT', font=F(78), fill='#ffd45a', anchor='mm')


def _konzert(im, d, F):
    w, h = im.size
    d.rectangle((0, 0, w, h), fill='#2f7f78'); d.ellipse((w * .22, h * .3, w * .78, h * .72), fill='#f3c14a'); d.rectangle((w * .47, h * .1, w * .53, h * .5), fill='#7a4a2b'); d.ellipse((w * .42, h * .45, w * .58, h * .57), fill='#5a3320')
    d.text((w / 2, h * .86), 'BLASMUSIK', font=F(84), fill='#fff2dc', anchor='mm')


def plakat(fn, x, y, z, b, h, r, mitte, px=(560, 800)):
    """Plakat, r = Radius der Saeule (0 = flach an der Wand y, schaut nach -y), mitte = Welt-Grad."""
    im = plakatbild(*px, fn); K = A.Knoten('plakat'); t = K.n('TexImage'); t.image = im; K.l(t.outputs[0], K.b.inputs['Base Color']); K.b.inputs['Roughness'].default_value = .55 if NASS else .8
    n = 20; V = []; uv = []
    for i in range(n + 1):
        u = i / n; f = .012 * math.sin(i * 2.3) * (r > 0) * .2
        for k in (0, 1):
            if r:
                a = math.radians(mitte) + (u - .5) * b / r; V.append((x + math.cos(a) * (r + f), y + math.sin(a) * (r + f), z + k * h))
            else:
                V.append((x + (u - .5) * b, y, z + k * h))
            uv.append((u, k))
    o = A.netz(V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], K.m, True); l = o.data.uv_layers.new()
    for lo in o.data.loops:
        l.data[lo.index].uv = uv[lo.vertex_index]
    return o


LX, LY = 4.05, 1.95
cyl(LX, LY, -.02, .7, .16, mat('#8d8782', .9, noise=.15), bevel=.02); cyl(LX, LY, .12, .6, 2.5, mat('#b9ad98', .9, noise=.2, noise_scale=4), seg=64); cyl(LX, LY, 2.6, .72, .1, mat('#3f5a4e', .6, noise=.15), bevel=.02); cyl(LX, LY, 2.7, .66, .34, mat('#4c6b5d', .6, noise=.2), r2=.12, seg=48); ball(LX, LY, 3.08, .09, MESS, sub=3)
plakat(_golf, LX, LY, .8, .95, 1.4, .606, -116); plakat(_zirkus, LX, LY, .5, .7, 1.0, .606, -193); plakat(_konzert, LX, LY, 1.05, .72, 1.05, .606, -8); plakat(_zirkus, LX, LY, 1.55, .6, .85, .604, -199)


# ---------- Wohnstrasse ----------
YW = 4.6                                                                   # Hausfronten
PUTZ = set()                                                               # Stoffe, die den Strich tragen
TUER = {}                                                                  # Nummer -> Tuermitte x


def putz(c, **k):
    m = mat(c, .92, noise=.06, noise_scale=1.4); PUTZ.add(m); return m


def haustuer(c, nr, glas=True):
    """Blatt .96 x 2.05, Schwelle z .15, Briefschlitz Mitte z 1.10. Front der Wand = y 0, Blatt steht .1 zurueck."""
    m, m2 = A.lack(c, '#8a6a4a', .22, .48, 0., 6., .16), A.lack(ST_.tint(c, .86), '#7a5c40', .3, .5, 0., 6., .16); r = mat('#e6d9c0', .7, noise=.12, noise_scale=5)
    for s in (-1, 1):
        box(s * .555, -.03, .15, .15, .2, 2.12, r, .015); box(s * .555, -.05, .15, .19, .2, .2, r, .012)
    box(0, -.037, 2.2, 1.29, .22, .13, r, .015); box(0, -.06, 2.32, 1.38, .26, .05, r, .012)
    box(0, .06, .16, .96, .05, 2.04, m, .006)
    for s in (-1, 1):
        box(s * .42, .03, .16, .12, .03, 2.04, m, .008)
    for z, h in ((.16, .2), (.98, .26), (2.06, .14)):
        box(0, .03, z, .72, .03, h, m, .008)
    box(0, .035, .42, .62, .02, .5, m2, .012); box(0, .02, .5, .46, .02, .34, m, .012)
    if glas:
        box(0, .04, 1.24, .72, .012, .82, mat('#ffcf86', .25, emit=dict(gut=.1, flut=.3).get(VIEW, .9)), 0); [box(-.33 + i * .06, .036 - .003 * (i % 2), 1.24, .046, .006, .82, mat(('#ffe6bd', '#f6d3a0')[i % 2], .9, emit=dict(gut=.12, flut=.25).get(VIEW, .55)), 0) for i in range(12) if i not in (5, 6)]; box(0, .03, 1.24, .03, .03, .82, m, .004); box(0, .03, 1.66, .72, .03, .03, m, .004)
    else:
        box(0, .035, 1.28, .62, .02, .74, m2, .012); box(0, .02, 1.36, .46, .02, .58, m, .012)
    box(0, .008, 1.045, .40, .018, .11, MESS, .006); box(0, -.002, 1.07, .32, .012, .055, mat('#0e0b10', 1), 0)                     # Briefschlitz: Rahmen, dunkle Oeffnung,
    o = box(0, -.012, 1.10, .33, .008, .05, mat('#c9973c', .32, .75, noise=.12), .003); o.rotation_euler.x = -.5; o.location.y = -.022  # Klappe, steht ein Stueck offen
    ball(.40, -.045, 1.18, .032, MESS, sub=3); cyl(.40, -.02, 1.18, .012, .05, MESS, rot=(90, 0, 0), seg=12).location.z = 1.18; box(.40, .006, 1.09, .055, .012, .2, MESS, .006); cyl(.40, -.004, 1.105, .009, .01, '#17131c', rot=(90, 0, 0), seg=10)
    box(0, -.33, -.04, 1.5, .72, .115, mat('#a99c8d', .9, noise=.2, noise_scale=6, bump=.15), .02); box(0, -.14, .06, 1.3, .36, .095, mat('#b5a898', .9, noise=.2, noise_scale=6, bump=.15), .015)
    box(0, -.42, .076, .74, .36, .016, mat('#6b4a33', 1, noise=.4, noise_scale=40, bump=.4), .004)
    box(.86, -.02, 1.38, .2, .03, .2, mat('#2f5f9c', .35), .008); text(str(nr), .86, -.04, 1.48, .15, mat('#fff6e2', .5), extrude=.003); box(.86, -.02, 1.16, .09, .03, .13, MESS, .006); ball(.86, -.04, 1.225, .017, '#fff6e2', sub=2)
    tube([(-.86, 0, 2.16), (-.86, -.2, 2.2), (-.86, -.2, 2.12)], .013, '#2f3340'); cyl(-.86, -.2, 1.9, .06, .2, mat('#ffd99a', .3, emit=.25 if VIEW in ('gut', 'flut') else 2.2), r2=.085, seg=6, smooth=False); cyl(-.86, -.2, 2.1, .11, .06, '#2f3340', r2=.02, seg=6, smooth=False)


def wohnhaus(x, w, wall, roof, sh, tc, nr, tx=0., fen=(-2., 2.), gable=False, fl=1, sock='#8d8078', glas=True, y=YW, rot=0, d=7.5):
    """Putzhaus, Front bei y nach -y. tx = Tuermitte, fen = Fenster im Erdgeschoss (vom Haus aus), fl = Obergeschosse."""
    G = At(x, y, 0, rot)
    with G:
        wm, sm_, tr = putz(wall), putz(sock), mat('#e4d6bd', .8, noise=.12, noise_scale=5); PUTZ.add(tr); H1, FH = 3.0, 2.7; ho = H1 + fl * FH
        kan = [-w / 2, tx - .5, tx + .5, w / 2]
        box((kan[0] + kan[1]) / 2, .15, 0, kan[1] - kan[0], .3, 2.95, wm, 0); box((kan[2] + kan[3]) / 2, .15, 0, kan[3] - kan[2], .3, 2.95, wm, 0); box(tx, .15, 2.2, 1.0, .3, .75, wm, 0); box(tx, .24, 0, 1.0, .1, 2.2, mat('#2a2228', 1), 0)
        for a, b in ((kan[0], kan[1] - .12), (kan[2] + .12, kan[3])):
            box((a + b) / 2, .1, -.1, b - a + (.04), .28, .62, sm_, .015)
        for s in (-1, 1):
            box(s * (w / 2 - .15), d / 2 + .15, 0, .3, d - .3, 2.95, wm, 0); box(s * (w / 2 - .12), d / 2 + .15, -.1, .3, d - .2, .62, sm_, .015)
        box(0, d / 2, 2.95, w, d, ho - 2.95, wm, 0); box(0, d - .15, 0, w, .3, 2.95, wm, 0)
        box(0, -.02, 2.92, w + .08, .14, .12, tr, .02)
        for s in (-1, 1):
            for j in range(int((ho - .55) / .42)):
                b = .4 if j % 2 else .28; box(s * (w / 2 - b / 2 + .012), .0, .55 + j * .42, b, .05, .4, tr, .012)
        for fx in fen:
            put(win_mesh(.95, 1.25, sh, nr % 2 == 0), fx, -.03, 1.0)
        n = 3
        for f in range(fl):
            for i in range(n):
                fx = (i - (n - 1) / 2) * w / n * .98; bx = (i + nr) % 2 == 0; put(win_mesh(.9, 1.25, sh, bx), fx, -.03, H1 + .72 + f * FH)
                if bx:
                    blossoms(22, fx - .42, fx + .42, -.42, -.16, H1 + .64 + f * FH, H1 + .8 + f * FH, [GER[:1], ['#ffffff', '#ff9ac0'], ['#ffd23e', '#ffffff']][nr % 3], .05)
        if gable:
            rh = w * .5; prism([(-w / 2, 0), (w / 2, 0), (0, rh)], d, wm, (0, d / 2, ho)); put(win_mesh(.7, .95, None, True), 0, -.03, ho + .55)
            with At(0, d / 2):
                dach(w, d, ho, rh, roof, over=.35)
        else:
            rh = d * .42
            with At(0, d / 2, 0, 90):
                prism([(-d / 2, 0), (d / 2, 0), (0, rh)], w, wm, (0, 0, ho)); dach(d, w, ho, rh, roof, over=.35)
            cyl(0, -.44, 0, .075, w + .75, mat('#7f8790', .45, .6, noise=.2), rot=(0, 90, 0)).location.z = ho - .02
        cx = w * .27; box(cx, d * .62, ho + .5, .6, .6, rh * 1.0, mat('#a5533c', .9, noise=.25, noise_scale=8), .02); box(cx, d * .62, ho + .5 + rh, .74, .74, .12, tr, .02)
        for fx in fen:                                                     # Fensterverdachung, Traufgesims
            box(fx, -.06, 2.37, 1.24, .2, .07, tr, .015); box(fx, -.035, 2.31, 1.14, .12, .06, tr, .01)
        for i in range(3 * fl):
            box((i % 3 - 1) * w / 3 * .98, -.055, H1 + 2.09 + i // 3 * FH, 1.16, .18, .07, tr, .015)
        box(0, -.04, ho - .2, w + .1, .16, .1, tr, .02); box(0, -.08, ho - .1, w + .14, .24, .08, tr, .02)
        rx = w / 2 - .27; cyl(rx, -.09, .06, .045, ho - .1, mat('#7f8790', .45, .6, noise=.2)); tube([(rx, -.09, .12), (rx, -.12, .05), (rx, -.3, .03)], .045, mat('#7f8790', .45, .6, noise=.2))
        for z in (1.0, 3.4, 5.0):
            cyl(rx, -.09, z, .056, .04, mat('#5f666e', .5, .6))
        with At(tx, 0):
            haustuer(tc, nr, glas)
    TUER[nr] = x + (tx if not rot else -tx)


H_N = [(22.0, 6.3, '#e2b48a', ROT, '#4c7a68', '#2f6f66', 3, -.0, (-2.05, 2.05), False),
       (29.0, 6.4, '#e6cf96', BRN, '#8a4038', '#b8402f', 7, 1.7, (-2.2, -.2), True),
       (36.4, 6.6, '#c9d3cd', BLU, '#3f5f86', '#d29a35', 9, -1.9, (.1,), False),
       (43.6, 6.4, '#dda294', ORA, '#5a6f52', '#3f6f9a', 11, 0., (-2.05, 2.05), True),
       (50.6, 6.3, '#d7cfe0', ROT, '#6a4f7f', '#5f8a45', 13, -1.8, (.05, 2.05), False),
       (57.4, 6.1, '#e8dcbc', BRN, '#2f7f8f', '#8a4a2e', 15, 0., (-2.0, 2.0), True)]
for a in H_N:
    wohnhaus(*a[:7], tx=a[7], fen=a[8], gable=a[9])
HX = {a[6]: a[0] for a in H_N}


def gitterrasen():
    gr = mat('#6f8a4e', .98, color2='#5d7842', noise_scale=1.6, bump=.2)
    kanten = [18.0] + [v for x, nr in ((TUER[3], 3), (TUER[7], 7), (TUER[9], 9), (TUER[11], 11), (TUER[13], 13), (TUER[15], 15)) for v in (x - .75, x + .75)] + [60.9]
    for a, b in zip(kanten[::2], kanten[1::2]):
        if a > 34 and a < 39:                                              # Haus 9: gepflasterter Vorplatz fuer die Leiter
            uneben(slabs([(a + .3 + i * .6, 3.27 + j * .53, .585, .515) for i in range(int((min(b, 39.9) - a) / .6)) for j in range(3)], ['#a59a8d', '#98907f', '#b0a595'], .2, .0)); a = 39.9
        if b - a < .3:
            continue
        box((a + b) / 2, 3.83, -.16, b - a, 1.62, .17, gr, .015); grass(a + .05, 3.1, b - .05, 4.5, int(170 * (b - a)), '#7d9a55', .07); grass(a + .05, 3.1, b - .05, 4.5, int(80 * (b - a)), '#93ad63', .1)
        flowers(a + .3, 4.05, b - .3, 4.5, int(9 * (b - a)), ('#ffffff', '#ffd23e', '#ff8fb0', '#a98ad8'), .22)
    for x in [TUER[k] for k in (3, 7, 9, 11, 13, 15)]:
        uneben(slabs([(x, 3.23 + j * .45, 1.3, .43) for j in range(3)], ['#b1a493', '#a3937f'], .2, .002))


gitterrasen()
for a, b, art in ((18.6, 21.15, 'z'), (22.85, 29.8, 'm'), (40.1, 42.75, 'm'), (44.45, 47.9, 'z'), (49.7, 53.6, 'm'), (54.0, 56.5, 'z'), (58.3, 60.8, 'z')):
    if art == 'z':
        ST_.picket(a, b, 3.08, .0, .78, '#e8dcc4')
    else:
        ST_.lowwall(a, b, 3.12, .4)
# Hecken und Buesche an den Fronten
for x0, x1 in ((23.0, 24.6), (45.2, 46.4), (51.2, 53.2)):
    heckenblock(x0, x1, 3.5, 3.95, .75)


# ---------- der Baum mit dem Ast ----------
BX, BY = 33.05, 3.35
AST = (30.75, 2.35, 3.33)                                                  # Sitzplatz der Katze: Oberkante Ast


def stamm(P, R, m, n=12):
    """Verjuengtes, leicht knotiges Rohr durch P."""
    V, F = [], []
    for i, (p, r) in enumerate(zip(P, R)):
        t = (Vector(P[min(i + 1, len(P) - 1)]) - Vector(P[max(i - 1, 0)])).normalized(); a = t.orthogonal().normalized() if abs(t.z) < .9 else Vector((1, 0, 0)); a = (a - t * a.dot(t)).normalized(); b = t.cross(a)
        for k in range(n):
            w = k / n * 6.2832; q = r * (1 + .1 * math.sin(w * 3 + i * 1.7) + .05 * math.sin(w * 5 + i)); V.append(tuple(Vector(p) + a * math.cos(w) * q + b * math.sin(w) * q))
        if i:
            F += [((i - 1) * n + k, (i - 1) * n + (k + 1) % n, i * n + (k + 1) % n, i * n + k) for k in range(n)]
    F.append(tuple(range((len(P) - 1) * n, len(P) * n))); return A.netz(V, F, m, True)


def rinde():
    K = A.Knoten('rinde'); f = K.rauschen(5, 6, (3, 3, .5)); K.l(K.rampe(f, (.32, '#2f241d'), (.52, '#5e4a3a'), (.7, '#7d6a55')), K.b.inputs['Base Color']); K.b.inputs['Roughness'].default_value = .6 if NASS else .95
    b = K.n('Bump'); b.inputs['Strength'].default_value = .9; b.inputs['Distance'].default_value = .03; K.l(f, b.inputs['Height']); K.l(b.outputs[0], K.b.inputs['Normal']); return K.m


RI = rinde()
stamm([(BX, BY, -.1), (BX, BY, .15), (BX + .03, BY, .6), (BX - .02, BY + .03, 1.5), (BX + .06, BY + .05, 2.5), (BX + .02, BY + .12, 3.6), (BX + .15, BY + .2, 4.8), (BX + .1, BY + .25, 6.0)], (.42, .31, .24, .21, .2, .17, .12, .05), RI, 16)
stamm([(BX + .02, BY + .04, 2.35), (BX - .5, BY - .22, 2.82), (BX - 1.2, BY - .6, 3.12), (BX - 1.9, BY - .88, 3.22), (AST[0], AST[1], AST[2] - .075), (BX - 2.75, BY - 1.1, 3.3), (BX - 3.2, BY - 1.15, 3.42)], (.14, .115, .095, .085, .075, .055, .025), RI)
for P_a in ([(BX - 1.2, BY - .6, 3.12), (BX - 1.35, BY - .5, 3.6), (BX - 1.3, BY - .3, 4.1)], [(BX - 2.75, BY - 1.1, 3.3), (BX - 3.0, BY - .95, 3.62)]):
    stamm(P_a, (.045, .03, .012)[:len(P_a)], RI, 8)
_AE = [((.05, .1, 3.2), (1.0, .1, 4.1), (1.7, .2, 4.7)), ((.05, .15, 3.7), (-.8, .5, 4.6), (-1.3, .6, 5.2)), ((.1, .2, 4.4), (.7, -.5, 5.1), (1.0, -.9, 5.5)), ((.1, .2, 4.6), (-.4, -.4, 5.3), (-.7, -.8, 5.7)), ((.1, .2, 3.4), (.5, 1.0, 4.4), (.8, 1.5, 5.0))]
for p in _AE:
    stamm([(BX + a, BY + b, c) for a, b, c in p], (.1, .07, .03), RI, 8)


def krone(blobs, dens=80, leaf=.16, cols=('#5f8f3c', '#4c7f34', '#74a047', '#3f6f30', '#86a94e')):
    Ps, Ns, B = [], [], np.array(blobs); dm = mat('#3c5f2c', 1, noise=.3, noise_scale=3)
    for bx, by, bz, r in blobs:
        ball(bx, by, bz, r * .78, dm, lumpy=.3, sub=3); n = int(dens * 12.5 * r * r); v = sphere_pts(n); p = v * (r * rs.uniform(.72, 1.1, (n, 1))) + (bx, by, bz); Ps.append(p); Ns.append(v)
    P = np.concatenate(Ps); N = np.concatenate(Ns)
    return leaves(P, N, leaf, list(cols))


krone([(BX + 1.75, BY + .2, 4.9, .95), (BX - 1.35, BY + .65, 5.45, .95), (BX + 1.0, BY - .9, 5.75, .85), (BX - .7, BY - .75, 5.95, .85), (BX + .85, BY + 1.6, 5.2, .9), (BX + .1, BY + .25, 6.5, 1.15), (BX - 1.35, BY - .25, 4.35, .42), (BX - 3.3, BY - 1.12, 3.58, .2), (BX - 3.05, BY - .95, 3.78, .17), (BX + .2, BY + .3, 5.4, 1.0)])
cyl(BX, BY, -.02, .62, .05, mat('#5a4636', 1, noise=.35, noise_scale=12), bevel=.02)

# ---------- Kleinkram auf der Strasse ----------
for x in (-34.6, -20.2, -10.35, 14.4, 25.55, 47.0, 54.0):
    laterne(x, 2.6 if x < 17 else .55, 0, 3.5)
ST_.tonne(40.6, 3.6, '#3f6fa8', 4); ST_.tonne(41.25, 3.62, '#5a8a48', -5); ST_.tonne(19.2, 3.75, '#5b5f66', 2); ST_.tonne(48.4, 3.7, '#3f6fa8', -3)
with Bei(26.9, 2.72, 0, 4):
    ST_.bike(0, 0, '#3f7f6a')
bench(47.6, 2.55, 0, '#9a6a40', w=1.6)
with Bei(17.6, 2.5):                                                       # Briefkasten der Post
    box(0, 0, 0, .1, .1, .85, '#4d5260', .01); box(0, 0, .82, .52, .34, .62, mat('#e8b41f', .45, noise=.08), .05); box(0, -.18, 1.24, .36, .03, .045, '#2f3340', .008); box(0, -.176, .95, .22, .012, .16, mat('#f3ead6', .6), .004)
topf(52.2, 2.7, 0, 1.0, ['#ff9ac0', '#ffffff']); topf(35.2, 4.2, .0, .85, ['#ffd23e', '#ffffff']); topf(58.9, 4.1, 0, .8, ['#ff6f7f', '#ffffff'])
_l = random.Random(12)
for _ in range(150):                                                       # nasses Laub
    x = _l.gauss(32.5, 3.2) if _ < 90 else _l.uniform(-28, 60); y = _l.uniform(-4.9, 2.8); o = ball(x, y, float(buckel(x, y)) + (-.034 if y < 0 else .004), .045, mat(_l.choice(['#8a7a35', '#a5702f', '#6f7f3a', '#b08a3c']), .5), (1, .55, .1), sub=1); o.rotation_euler = (_l.uniform(-.1, .1), _l.uniform(-.1, .1), _l.random() * 6)

# ---------- Suedseite: schliesst Blicke laengs der Strasse, blendet sich aus, wenn die Kamera darueber steht ----------
_vor = set(bpy.data.objects)
for x, a in ((-36, dict(w=6.4, fl=1, wall='#d9c7a4', roof=ROT, tm=T2, sh='#4a78b8', gable=True)), (-28.6, dict(w=6.6, fl=2, wall='#dcb89c', roof=BRN, tm=T1, sh='#3f7f6a', gable=False)), (-21, dict(w=6.4, fl=1, wall='#c9d3cd', roof=BLU, tm=T1, sh='#c4503c', gable=True)),
             (-13.6, dict(w=6.6, fl=2, wall='#e2d3a4', roof=ORA, tm=T2, sh='#7a4fae', gable=False)), (-6.2, dict(w=6.4, fl=1, wall='#d5a894', roof=ROT, tm=T1, sh='#3f6fa0', gable=True)), (1.2, dict(w=6.6, fl=2, wall='#d6d0e2', roof=BRN, tm=T3, sh='#8a4038', gable=False)), (8.6, dict(w=6.4, fl=1, wall='#e6d2a0', roof=BLU, tm=T2, sh='#3f7f6a', gable=True))):
    with At(x, -8.4, 0, 180):
        haus(d=6, cols=3, sides=0, laden='#5a4a6a' if a['fl'] == 2 else None, **a)
for i, (x, c, r, sh, t, g) in enumerate(((19.5, '#cfd8c4', BRN, '#7a4a38', '#2f5f7f', False), (26.8, '#e4c49a', ROT, '#3f6f86', '#7a3f5a', True), (34.1, '#d9b4a6', BLU, '#4c7a58', '#c98a2f', False), (41.4, '#e6d9b0', ORA, '#8a4038', '#3f7f5a', True), (48.7, '#c6cfdc', ROT, '#5a5f86', '#b04a35', False), (56.0, '#dcc0a0', BRN, '#4c7a68', '#40608a', True))):
    wohnhaus(x, 6.3, c, r, sh, t, 2 + 2 * i, tx=(0, -1.8, 1.8)[i % 3], fen=((-2.05, 2.05), (.05, 2.05), (-2.05, -.05))[i % 3], gable=g, y=-9.4, rot=180)
box(39, -8.85, -.16, 44, 1.1, .17, mat('#6f8a4e', .98, color2='#5d7842', noise_scale=1.6, bump=.2), .015); grass(18, -9.3, 60, -8.4, 5200, '#7d9a55', .08)
SUED = [o for o in bpy.data.objects if o not in _vor]
for o in SUED:
    o.visible_shadow = False


def sued(an):
    for o in SUED:
        o.visible_camera = an


# ---------- Hinter der Stadt ----------
wald = [proto(lambda c=c: (ball(0, 0, 2.6, 2.1, mat(c, 1, noise=.3, noise_scale=2), lumpy=.35, sub=4), ball(1.0, .3, 1.7, 1.5, mat(c, 1, noise=.3, noise_scale=2), lumpy=.35, sub=4), cyl(0, 0, -1, .35, 2.5, '#5a4030'))) for c in ('#5f7f50', '#54734a', '#6b8a58')]
for i in range(24):
    put(wald[i % 3], -48 + i * 4.6, 20 + 5 * math.sin(i * 2.1), 0, i * 47, 1.4 + .3 * (i % 3))
for x, y, w_, c, r, g in ((22, 19, 7, '#dcc3a0', ROT, True), (33.5, 21, 7, '#cfd6cc', BRN, False), (47, 20, 7, '#e0c49a', BLU, True), (-20, 18, 7, '#dcb89c', ORA, True)):
    with At(x, y):
        haus(w_, 6, 1, c, r, T1, '#3f7f6a', g, 3, sides=0)
for i, (x, y, r, h, c) in enumerate(((-60, 95, 48, 20, '#6f8f66'), (0, 112, 55, 26, '#66885f'), (55, 118, 52, 24, '#72936a'), (112, 105, 50, 21, '#66885f'), (165, 70, 46, 18, '#72936a'), (170, -10, 46, 16, '#6f8f66'), (-100, 30, 45, 20, '#66885f'))):
    huegel(x, y, r, h, c)


# ---------- Damm, Fluss, Bruecke ----------
KR = 3.1                                                                   # Dammkrone
FXM = 77.0                                                                 # Flussmitte an der Bruecke
SX, SY = 74.0, -4.66                                                       # Messstab: Mitte x, Vorderseite y


def tal(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); u = x - .0022 * np.maximum(np.abs(y + 2.6) - 8, 0) ** 2
    s = A.sm; h = KR * s(61.2, 66., u) - 5.3 * s(67.6, 72.6, u) + 5.3 * s(81.4, 86.4, u) - (KR - .2) * s(88, 93., u)
    return h + A.fbm(x * .35, y * .35, 5, 4) * (.10 + .5 * s(95, 130, u)) * s(61.0, 63., u) - .02


def talfarbe(x, y, z):
    f = A.fbm(x * .6, y * .6, 9, 4) * .5 + .5; c = A.misch(A.hexf('#66824a'), A.hexf('#86a05a'), np.clip(f, 0, 1)); u = x - .0022 * np.maximum(np.abs(y + 2.6) - 8, 0) ** 2
    ufer = A.sm(67.4, 68.6, u) * (1 - A.sm(85.4, 86.6, u)); c = A.misch(c, A.misch(A.hexf('#6b5f50'), A.hexf('#8a7c68'), np.clip(f, 0, 1)), ufer * np.clip(1.5 - (z - 1.2) * .7, 0, 1) if np.ndim(z) else ufer)
    weg = np.exp(-((u - 66.9) / .55) ** 2); return A.misch(c, A.hexf('#a08f76'), weg * .8)


def talnetz(x0, x1, y0, y1, r):
    xs, ys = np.arange(x0, x1 + r / 2, r), np.arange(y0, y1 + r / 2, r); X, Y = np.meshgrid(xs, ys); Z = tal(X, Y); n = len(xs); k = np.arange(len(ys) - 1)[:, None] * n + np.arange(n - 1)
    o = A.roh(np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1), np.stack([k, k + 1, k + n + 1, k + n], -1).reshape(-1, 4), UF, 4, 'tal', True); A.farbe(o, talfarbe(X.ravel(), Y.ravel(), Z.ravel()))


UF = A.punktfarbe(.95, .22, 3., .8, 9.)
talnetz(60.8, 100, -26, 26, .3); talnetz(60.8, 160, 26, 100, 1.4); talnetz(60.8, 160, -90, -26, 1.4); talnetz(100, 160, -26, 26, 1.0)
A.halme(2600, lambda r, n: (np.where(r.random(n) < .6, r.uniform(61.8, 68.4, n), r.uniform(86, 91, n)), r.uniform(-18, 22, n)), lambda x, y: tal(x, y), ('#7d9a55', '#93ad63', '#6a8648'), (.12, .34), 6, .008)
_st = random.Random(6)
A.steine([(x, y, float(tal(x, y)) + r * .2, r) for x, y, r in ((_st.uniform(68.6, 71.8) if i % 3 else _st.uniform(82.4, 85), _st.uniform(-16, 14), _st.uniform(.14, .46)) for i in range(130)) if not (-4.9 < y < -.2)], ['#7f776c', '#8f867a', '#6d675f'])

ST1 = [putz_ for putz_ in (mat('#a3988b', .92, noise=.28, noise_scale=1.8, bump=.35), mat('#b3a798', .92, noise=.25, noise_scale=2.2, bump=.35), mat('#92897e', .92, noise=.28, noise_scale=2, bump=.35))]
BRY, BRB = -2.6, 1.9                                                       # Brueckenmitte y, halbe Breite
STEG = 3.62                                                                # Lauffflaeche
SPAN = [(68.2, 73.3), (74.7, 79.3), (80.7, 85.8)]


def bruecke():
    L = [(65.4, STEG - .06), (65.4, 2.2)]
    for a, b in SPAN:
        zf = 1.6; L.append((a, zf)); n = 14
        for i in range(1, n):
            t = i / n; L.append((a + (b - a) * t, zf + 1.45 * math.sin(math.pi * t) ** .62))
        L.append((b, zf))
    L += [(88.6, 2.2), (88.6, STEG - .06)]
    prism(L, 2 * BRB, ST1[0], (0, BRY, 0))
    for a, b in SPAN:                                                      # Keilsteine der Boegen, vorn und hinten
        n = 15
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n; f = lambda t: (a + (b - a) * t, 1.6 + 1.45 * max(0, math.sin(math.pi * t)) ** .62); p, q_ = f(t0), f(t1); w = math.atan2(q_[1] - p[1], q_[0] - p[0])
            for y in (BRY - BRB - .02, BRY + BRB + .02):
                o = box(0, y, 0, math.dist(p, q_) + .02, .1, .3, ST1[(i * 2 + 1) % 3], .02, seg=1); o.location = ((p[0] + q_[0]) / 2 - math.sin(w) * .14, y, (p[1] + q_[1]) / 2 + math.cos(w) * .14); o.rotation_euler = (0, -w, 0)
    r = random.Random(5)
    for x in (74.0, 80.0):                                                 # Pfeiler aus Quadern
        for j in range(9):
            z = -2.2 + j * .43
            for i in range(3):
                for y in (BRY - BRB + .16, BRY + BRB - .16):
                    box(x - .48 + i * .48 + (.0 if j % 2 else .02), y, z, .47, .42 + r.uniform(0, .04), .42, ST1[r.randrange(3)], .025, seg=2)
        box(x, BRY, -2.2, 1.36, 2 * BRB - .3, 3.9, ST1[2], 0)
    box(77, BRY, STEG - .06, 23.4, 2 * BRB + .3, .1, ST1[1], .02)
    for y in (BRY - BRB, BRY + BRB):                                       # Bruestung
        n = 34
        for i in range(n):
            box(65.6 + (i + .5) * 22.8 / n, y, STEG, 22.8 / n - .012, .26, .82 + r.uniform(-.01, .01), ST1[r.randrange(3)], .025, seg=2)
        for i in range(17):
            box(65.6 + (i + .5) * 22.8 / 17, y, STEG + .82, 22.8 / 17 - .012, .36, .11, ST1[1], .025, seg=2)
    for i in range(20):                                                    # Treppe den Damm hinauf
        box(60.9 + i * .245, BRY, i * STEG / 20 - .4, .3, 2.6, .4 + STEG / 20, ST1[i % 3], .012, seg=1)
    for s in (-1, 1):
        tube([(60.9, BRY + s * 1.35, .95), (65.7, BRY + s * 1.35, STEG + .85)], .025, mat('#39424f', .5, .5)); [tube([(60.9 + q * 4.8, BRY + s * 1.35, q * STEG - .1), (60.9 + q * 4.8, BRY + s * 1.35, q * (STEG - .1) + .95)], .02, mat('#39424f', .5, .5)) for q in (0, .33, .66, 1)]


bruecke()
laterne(66.3, BRY + 1.45, STEG, 2.9)


def messstab():
    y = SY; B = .62
    br = holzbrett = A.holz('#3d5560', '#2d434d', 'z', .8, .4)
    A.kisten([(SX - B / 3, y + .03, PEGEL0 - .7, B / 3 - .004, .05, 5.45), (SX, y + .03, PEGEL0 - .7, B / 3 - .004, .05, 5.45), (SX + B / 3, y + .03, PEGEL0 - .7, B / 3 - .004, .05, 5.45)], br, .004)
    for z in (PEGEL0 + .62, PEGEL0 + 1.78, PEGEL0 + 2.78, PEGEL0 + 3.8):    # Eisenbaender
        box(SX, y + .0, z, B + .1, .02, .05, mat('#4a4038', .6, .6, noise=.4, noise_scale=14), .004)
        for s in (-1, 1):
            ball(SX + s * (B / 2 + .02), y - .012, z + .025, .014, mat('#3a322c', .5, .6), sub=2)
    fein = mat('#8fa3a6', .8)
    for i in range(1, 46):                                                 # feine Teilung, 10 cm, nur am Rand
        if i % 10:
            box(SX + B / 2 - .045 - (.02 if i % 5 == 0 else 0), y + .002, PEGEL0 + i * .1 - .005, .07 + (.04 if i % 5 == 0 else 0), .006, .01, fein, 0)

    def marke(n, m, b, h, vor, drip):
        z = PEGEL0 + n; r = random.Random(n)                               # Unterkante der Marke = Pegelhoehe
        o = box(SX, y - vor / 2, z, b, .012 + vor, h, m, .004); text(str(n), SX - .02, y - .012, z + h + .22, .46, m, extrude=.006)
        for _ in range(drip):                                              # gemalt: kleine Laeufer
            x = SX + r.uniform(-b * .42, b * .42); box(x, y - .004, z - .0, .009, .006, .01, m, 0); l = r.uniform(.03, .1); box(x, y - .003, z - l, .008, .006, l, m, .002)
    ws = mat('#f4f1e8', .6, noise=.07, noise_scale=16)
    for n in MARKEN[VIEW]:
        marke(n, ws, B - .02, .075, .0, 4)
    marke(4, mat('#d3261c', .5, noise=.12, noise_scale=10), B + .34, .11, .05, 0)


messstab()

# ---------- Leiter zum Probieren (E15_LEITER=1 stellt sie fest ins Bild), sonst kommt sie aus der Engine ----------
LS, LF = (38.55, YW - .03, STRICH_Z), (38.55, 3.72, 0.)                    # Spitze am Strich, Fuss


def leiter():
    n = 10; a, b = Vector(LF), Vector(LS); b = b + (b - a) * .0; m = mat('#b9bec6', .35, .8, noise=.1)
    for s in (-.2, .2):
        tube([a + Vector((s, 0, 0)), b + Vector((s, 0, 0))], .024, m)
    for i in range(1, n):
        p = a.lerp(b, i / n); tube([p + Vector((-.2, 0, 0)), p + Vector((.2, 0, 0))], .015, m)


if os.environ.get('E15_LEITER'):
    leiter()

# ---------- Stoffe: Strich, Putz, Naesse ----------
def strich(m, dreck=True):
    """Blauer Strich nach Welthoehe, dazu Schlieren, Spritzwasser am Sockel und feiner Putz."""
    K = huelle(m); s = K.b.inputs['Base Color']; c = s.links[0].from_socket if s.links else tuple(s.default_value)
    g = K.n('NewGeometry'); z = K.n('SeparateXYZ'); K.l(g.outputs['Position'], z.inputs[0]); z = z.outputs[2]; nz = K.n('SeparateXYZ'); K.l(g.outputs['Normal'], nz.inputs[0])
    if dreck:
        f = K.rauschen(.9, 5, (1, 1, .55)); c = K.mix(K.rampe(f, (.36, .3), (.6, 0.)), c, rgb('#857a6e'), 'MULTIPLY')
        d = K.r('SUBTRACT', 1., K.r('DIVIDE', K.r('ADD', z, K.r('MULTIPLY', K.rauschen(2.4, 4), -.55)), .5)); c = K.mix(K.r('MULTIPLY', d, .5 if NASS else .3, True), c, rgb('#5c5348'), 'MIX')
        r = K.n('Math', operation='MINIMUM'); K.l(K.r('MULTIPLY', d, 1., True), r.inputs[0]); r.inputs[1].default_value = 1.
        if NASS:
            K.l(K.r('SUBTRACT', .85, K.r('MULTIPLY', r.outputs[0], .45)), K.b.inputs['Roughness'])
    ab = K.r('ABSOLUTE', K.r('ADD', K.r('SUBTRACT', z, STRICH_Z), K.r('MULTIPLY', K.r('SUBTRACT', K.rauschen(11, 3), .5), .016)))
    an = K.r('SUBTRACT', 1., K.r('DIVIDE', K.r('SUBTRACT', ab, STRICH_B / 2 - .003), .006), True)
    ab1 = K.rampe(K.rauschen(4.5, 7, plus=None), (.365, 0.), (.41, 1.)); ab2 = K.rampe(K.rauschen(30, 3), (.33, .1), (.41, 1.))
    senk = K.r('LESS_THAN', K.r('ABSOLUTE', nz.outputs[2]), .5)
    f = K.r('MULTIPLY', K.r('MULTIPLY', an, K.r('MULTIPLY', ab1, ab2)), K.r('MULTIPLY', senk, .95))
    c = K.mix(f, c, K.rampe(K.rauschen(2.2, 4), (.35, '#1d56b4'), (.65, '#3b82d8'))); K.l(c, s)
    if not K.b.inputs['Normal'].links:
        b = K.n('Bump'); b.inputs['Strength'].default_value = .35; b.inputs['Distance'].default_value = .008; K.l(K.r('ADD', K.r('ADD', K.rauschen(55, 3), K.rauschen(7, 4)), K.r('MULTIPLY', f, .5)), b.inputs['Height']); K.l(b.outputs[0], K.b.inputs['Normal'])


def nass(m, k, dunkel=.57, glatt=.27, rauh=.56):
    """Nasser Boden: dunkler, matt; spiegeln sollen nur die Pfuetzen."""
    K = huelle(m); s = K.b.inputs['Base Color']; c = s.links[0].from_socket if s.links else tuple(s.default_value)
    f = K.rampe(K.rauschen(.8, 5), (.38, 1.), (.62, 0.)); v = K.r('SUBTRACT', 1., K.r('MULTIPLY', K.r('ADD', K.r('MULTIPLY', f, .4), .6), (1 - dunkel) * k)); cc = K.n('CombineColor'); [K.l(v, cc.inputs[i]) for i in range(3)]
    K.l(K.mix(1., c, cc.outputs[0], 'MULTIPLY'), s); K.l(K.r('SUBTRACT', rauh, K.r('MULTIPLY', f, rauh - glatt)), K.b.inputs['Roughness']); K.b.inputs['Specular IOR Level'].default_value = .45


for k_, m in list(bl._mats.items()):                                       # alle Fassaden der e10-Haeuser und der Praxis
    if len(k_) == 10 and (k_[1] == .9 and k_[4] in (.08, .1) and k_[5] == 1.6 or k_[0] in ('#f5c08e', '#c98f6a') and k_[1] == .92 or k_[0] == '#fff4df' and k_[1] == .7 and k_[4] == .03 or k_[1] == .95 and k_[4] in (.2, .25) and k_[5] == 3):
        PUTZ.add(m)
def algen(m):
    K = huelle(m); s = K.b.inputs['Base Color']; c = s.links[0].from_socket; z = K.n('SeparateXYZ'); K.l(K.n('NewGeometry').outputs['Position'], z.inputs[0]); f = K.rauschen(1.6, 6)
    h = K.r('SUBTRACT', 1., K.r('DIVIDE', K.r('ADD', z.outputs[2], K.r('MULTIPLY', f, 2.6)), 3.4), True); c = K.mix(K.r('MULTIPLY', h, .95), c, K.rampe(K.rauschen(14, 3), (.35, '#4a5a34'), (.65, '#75824a'))); K.l(c, s)


for m in ST1:
    algen(m)
for m in PUTZ:
    strich(m)
if NASS:
    for k_ in ((.72, .1, 9, 0.), (.8, .08, 7, 0.)):
        nass(vmat(*k_), NASS)
    nass(ASPH.data.materials[0], NASS, .6, .3, .58)
    for k_, d in (((.75, .06, 8, 0.), .75),):
        nass(vmat(*k_), NASS, d, .28, .55)
    for m in ST1:
        nass(m, NASS, .8, .35, .75)
    nass(mat('#a99c8d', .9, noise=.2, noise_scale=6, bump=.15), NASS); nass(mat('#b5a898', .9, noise=.2, noise_scale=6, bump=.15), NASS)


# ---------- Wasser ----------
def wassermat(tief, flach_=None, alpha=.8, rau_=.03, wellen=.12, scale=7., weite=.012, streck=(1, 1, 1), ior=1.45):
    K = A.Knoten('wasser'); f = K.rauschen(scale, 3, streck); b = K.b.inputs
    K.l(K.rampe(K.rauschen(.25, 3), (.35, tief), (.65, flach_ or tief)), b['Base Color']); b['Roughness'].default_value = rau_; b['IOR'].default_value = ior
    v = K.n('Value'); v.outputs[0].default_value = alpha; K.l(v.outputs[0], b['Alpha'])                                                    # verlinkt: gilt fuer die Tiefe als feste Flaeche
    bp = K.n('Bump'); bp.inputs['Strength'].default_value = wellen; bp.inputs['Distance'].default_value = weite; K.l(f, bp.inputs['Height']); K.l(bp.outputs[0], b['Normal']); return K.m


def flaeche(x0, x1, y0, y1, z, m):
    return A.roh([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], m, 4, 'wasser')


def stand(y0, y1, basis, q_):
    X, Y = np.meshgrid(np.linspace(-40, 60, 700), np.linspace(y0, y1, 60)); return basis + float(np.quantile(buckel(X, Y), q_))


WASSER = {}
if VIEW in ('mo', 'di', 'mi', 'do', 'rot'):                                # heute: einzelne Pfuetzen, taeglich mehr und groesser; Pflaster und Bordstein bleiben sichtbar
    W_ = 'do' if VIEW == 'rot' else VIEW
    WASSER['strasse'] = stand(-5.1, -.1, -.036, dict(mo=.09, di=.17, mi=.29, do=.42)[W_]); WASSER['gehweg'] = stand(.2, 3, .0, dict(mo=.09, di=.13, mi=.19, do=.26)[W_])
    pf = wassermat('#2a2a31', '#34333a', dict(mo=.42, di=.45, mi=.5, do=.5)[W_], .03, .06, 9., ior=1.9)
    flaeche(X0, X1, Y_S + .03, -.36, WASSER['strasse'], pf)
    lauf = wassermat('#4a4a50', '#5a5a5e', dict(mo=.3, di=.4, mi=.44, do=.46)[W_], .09, dict(mo=.12, di=.6, mi=.65, do=.7)[W_], 9., .014, (.35, 2.2, 1), 1.6)     # die Rinne laeuft
    flaeche(X0, X1, -.36, -.0, WASSER['strasse'] + dict(mo=-.002, di=.007, mi=.008, do=.012)[W_], lauf)
    for a, b in ((.2, 3.0), (-8.3, -5.4)):
        flaeche(X0, X1, a, b, WASSER['gehweg'], pf)
    if W_ == 'do':                                                         # duenner klarer Film ueber der Fahrbahn, 1 bis 3 cm, mehr nicht
        WASSER['film'] = -.014
        flaeche(X0, X1, Y_S + .03, -.0, WASSER['film'], wassermat('#5b5a5c', '#66645f', .16, .16, .5, 5., .016, (.5, 1.6, 1), 1.4))
elif VIEW == 'flut':
    WASSER['strasse'] = WASSER['gehweg'] = STRICH_Z
    flaeche(-75, 160, -90, 100, STRICH_Z, wassermat('#141a26', '#1d2433', 1., .06, .55, 1.6, .06, (.5, 1.4, 1), 1.5))
if VIEW != 'flut':
    _y = np.linspace(-90, 100, 96); _v = .0022 * np.maximum(np.abs(_y + 2.6) - 8, 0) ** 2                                                   # Streifen folgt der Biegung, bleibt hinter dem Damm
    A.roh(np.stack([np.stack([66.6 + _v, _y, 0 * _y + FLUSS_Z], 1), np.stack([87.4 + _v, _y, 0 * _y + FLUSS_Z], 1)], 1).reshape(-1, 3), [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(95)], wassermat(*(('#5a5243', '#6b6250') if NASS else ('#46594f', '#55695c')), .93, .05, .5 if NASS else .3, 2.4, .03, (1.6, .5, 1), 1.4), 4, 'wasser')

# ---------- Himmel und Licht ----------
EX = dict(so=.1, gut=.0, flut=.1, mo=.2, di=.22, mi=.25).get(VIEW, .32)
if VIEW == 'gut':
    A.himmel([(0, '#dbeefa'), (.12, '#b4dcf6'), (.5, '#5aaeea')], .85); A.sonne(-128, 42, 3.5, '#ffe6c0', 1.6)
    _w0 = set(bpy.data.objects); A.wolken([(62, 150, 48, 7), (95, 160, 62, 8), (130, 150, 50, 7), (35, 160, 54, 7)], '#ffffff', .45)
    for o in set(bpy.data.objects) - _w0:
        o.visible_glossy = False
elif VIEW == 'flut':
    A.himmel([(0, '#3a4270'), (.1, '#2a3260'), (.5, '#141a3c')], .75, sonne=(.35, .8, .42), glut='#8f9fd0', breit=14, staerke=.7); A.sonne(-62, 46, .9, '#a9bcff', 3)
    for x, an in ((14.4, 1), (25.55, 1), (-10.35, 1), (47.0, 1), (54., 0)):
        if an:
            A.lampe(x, (2.6 if x < 17 else .55) - .35, 3.72, 26, '#ffc27a', .16)
else:
    H_ = dict(so=[(0, '#cfcfd6'), (.15, '#b4b4c0'), (.6, '#9697a8')], mo=[(0, '#c9c5d2'), (.15, '#aaa6bb'), (.6, '#86829c')], di=[(0, '#bfbacb'), (.15, '#9f9ab2'), (.6, '#7b7693')], mi=[(0, '#b3aec2'), (.15, '#928da8'), (.6, '#6f6a88')], do=[(0, '#a8a2ba'), (.15, '#86809e'), (.6, '#635d7d')])
    A.himmel(H_['do' if VIEW == 'rot' else VIEW], dict(so=1.6, mo=1.8, di=1.85, mi=1.95).get(VIEW, 2.1)); A.sonne(-128, 52, 1.5, '#fff0e0', 30)
A.nebel(*dict(gut=('#d3e6f0', .0012), flut=('#2f3763', .006), so=('#c4c4ce', .003)).get(VIEW, ({'mo': '#b8b3c4', 'di': '#aba6ba', 'mi': '#9e99b0'}.get(VIEW, '#928ca6'), dict(mo=.005, di=.0055, mi=.0075).get(VIEW, .009))), h0=3, h1=40, start=12, oben=.55)


def dunstkegel(x, y, z, kalt=False, unten=0.):
    """Schwacher Lichtkegel und Hof um eine Laterne. Nur fuer Kamera und Spiegelung, wirft keinen Schatten, zaehlt nicht zur Tiefe."""
    st = dict(so=.05, mo=.10, di=.12, mi=.13, flut=.10).get(VIEW, .14)
    for art in ('kegel', 'hof'):
        K = A.Knoten('dunst'); N = K.t.nodes; aus = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); N.remove(K.b)
        lw = K.n('LayerWeight'); lw.inputs['Blend'].default_value = .5; mitte_ = K.r('POWER', K.r('SUBTRACT', 1., lw.outputs['Facing']), 2.2 if art == 'kegel' else 3.)
        p = K.n('SeparateXYZ'); K.l(K.n('NewGeometry').outputs['Position'], p.inputs[0])
        f = mitte_
        if art == 'kegel':
            f = K.r('MULTIPLY', f, K.r('POWER', K.r('DIVIDE', K.r('SUBTRACT', p.outputs[2], unten - .1), z - unten + .1, True), 1.5)); f = K.r('MULTIPLY', f, K.r('ADD', .55, K.r('MULTIPLY', K.rauschen(1.3, 3), .9)))
        e = K.n('Emission'); e.inputs['Color'].default_value = rgb('#ffdca6'); K.l(K.r('MULTIPLY', f, st * ((1. if NACHT else 2.) if art == 'kegel' else 1.5)), e.inputs['Strength'])
        ad = K.n('AddShader'); K.l(K.n('BsdfTransparent').outputs[0], ad.inputs[0]); K.l(e.outputs[0], ad.inputs[1]); K.l(ad.outputs[0], aus.inputs['Surface'])
        n = 40; hz = z - unten
        if art == 'kegel':
            V = [(math.cos(i / n * 6.2832) * q, math.sin(i / n * 6.2832) * q, h) for q, h in ((.16, hz), (.62 + .27 * hz, 0.)) for i in range(n)]
            o = A.netz(V, [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)], K.m, True); o.location = (x, y, unten)
        else:
            o = ball(x, y, z + .18, .85, K.m, sub=4)
        o.visible_shadow = o.visible_diffuse = False


LATERNEN = [(-34.6, 2.6), (-20.2, 2.6), (-10.35, 2.6), (14.4, 2.6), (25.55, .55), (47.0, .55), (54.0, .55)]
if VIEW != 'gut':
    for x, y in LATERNEN:
        dunstkegel(x, y, 3.52, unten=STRICH_Z if NACHT else max(.0, WASSER.get('gehweg', 0.)) + .02)
        if not NACHT:                                                      # warmer Fleck auf dem nassen Boden
            A.lampe(x, y - .02, 3.42, dict(so=10).get(VIEW, 34), '#ffc27a', .1)
_g = bl._mats.get(('#ffe9b0', .3, 0.0, .9, 0.0, 6.0, 1.0, None, 0.0, False))
if _g:
    next(n for n in _g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = dict(gut=.5, flut=5., so=1.2).get(VIEW, 2.6)

DUR = (10.9, .9, 0)
ANK = {'praxistuer': (8.6, 3.0, 0), 'du_drin': (8.6, 3.7, 0), 'du_regen': DUR, 'wand_strich': (11.2, 3.0, STRICH_Z), 'friseurtuer': (-3.6, 3.0, 0), 'plakat': (LX - .1, LY - .61, 1.5),
       'schlange1': (-4.55, 1.85, 0), 'schlange2': (-5.45, 1.95, 0), 'schlange3': (-6.35, 1.8, 0), 'schlange4': (-7.25, 1.95, 0), 'schlange5': (-8.15, 1.85, 0), 'schlange6': (-9.05, 1.95, 0), 'schlange7': (-9.95, 1.8, 0), 'schlange8': (-10.85, 1.9, 0),
       'fragen_du': (1.5, .75, 0), 'fragen_hand': (2.55, 1.2, 0), 'fragen3': (.35, 1.5, 0), 'fragen4': (-.75, 1.1, 0), 'baum': (BX, BY, 0), 'ast': AST, 'baumfuss': (32.2, 1.9, 0), 'leiterspitze': LS, 'leiterfuss': LF, 'loeschwagen': (34.6, -2.4, 0), 'kreis1': (43.1, 1.5, 0), 'kreis2': (44.1, 1.5, 0),
       'stab': (SX, SY, PEGEL0), 'stab4': (SX, SY, STRICH_Z), 'wasser_fluss': (SX, SY, FLUSS_Z), 'bett_von': (-4., -1.6, STRICH_Z), 'bett_bis': (24., -2.6, STRICH_Z)}
for n_, x_ in TUER.items():
    ANK['tuer%d' % n_] = (x_, YW if n_ % 2 else -9.4, .15); ANK['schlitz%d' % n_] = (x_, (YW - .02) if n_ % 2 else -9.38, 1.10); ANK['vor%d' % n_] = (x_, (YW - 1.0) if n_ % 2 else -8.4, 0)
print('WASSER', VIEW, {k_: round(v, 3) for k_, v in WASSER.items()}, 'Fluss z', round(FLUSS_Z, 2), flush=True)
camera((20, -7.6, 4.2), (33, 3.6, 2.2), 24)
render('e15_stadt', VIEW, ANK, exposure=EX)
