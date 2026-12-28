"""Folge 16, Baumodul fuer e16_haus: h1 h2 h3 (erster bis dritter Stock, Boden jeweils z 0) und d (Dach mit Luke). Grundriss wie der Flur: Rueckwand y 0, x -1.9..2.3, Treppe von unten kommt links (x -1.2) bei y -3.6 an.
h1: Fenster mit Vorhang in der Rueckwand (Mitte x .95). h2: Tuer der Zwillinge offen (0, 0), dahinter Kinderzimmer mit Etagenbett, Lichtschalter (.72, 0, 1.1). h3: Leiter mit neun Sprossen zur Dachluke.
Leiter: Sprosse k auf z .28 k, Fuss (0, -1.55), oben (0, -.75, 2.6); Luke x -.45...45, y -1.05..-.35, Decke z 2.75.
d: Dachflaeche um die Luke z 0, Luke (0, 0), Rand z .12, Deckel offen nach hinten; Blick nach +y ueber die Daecher."""
from e16_treppe import *
import e11_haus as eh

LEITER_Y0, LEITER_Y1, SPR = -1.55, -.75, .28


def sprosse(k):
    return (0, LEITER_Y0 + (LEITER_Y1 - LEITER_Y0) * k / 9.3, SPR * k)


def leiter():
    h = mat('#c98746', .55, wood=True)
    a, b = Vector((0, LEITER_Y0, 0)), Vector((0, LEITER_Y0 + (LEITER_Y1 - LEITER_Y0) * 1.09, SPR * 9.3 * 1.09))
    for s in (-1, 1):
        tube([(s * .23, a.y, a.z + .01), (s * .21, b.y, b.z)], .026, h)
    for k in range(1, 10):
        x, y, z = sprosse(k); tube([(-.225, y, z), (.225, y, z)], .019, h)


def stock(v, g):
    XL, XR, YV, SY, ST, HF = g['XL'], g['XR'], g['YV'], g['SY'], g['ST'], g['HF']
    H = 2.75
    LO = {'h1': (), 'h2': (0, 1.6), 'h3': (1.55,)}[v]
    if v == 'h1':
        cr = mat('#f1dab6', .9, noise=.05, noise_scale=1.3)
        with grp('h'):
            wand(XL - .1, XR + .1, 0, H, cr, [(-1.1, -.1, 0, LH_), (.4, 1.5, .95, 2.15)], t=.14); sockel([(XL, 0, -1.1, 0), (-.1, 0, XR, 0)], 0, -1, h=.88); stuck('x', XL, XR, 0, -1, H)
            eh.fenster(.4, 1.5, .95, 2.15, 0, tief=.14)
            bau(lambda: aussicht(-3, 5, 1.6, -.5, 5.2, 't'))
            vm = mat('#c2553d', .95, noise=.08, noise_scale=14)
            tube([(.02, -.13, 2.36), (1.9, -.13, 2.36)], .016, mat(MESSING, .3, .65))
            for x in (.02, 1.9):
                ball(x, -.13, 2.36, .032, mat(MESSING, .3, .65), sub=3)
            vorhang(.08, .46, .35, 2.35, vm, 5, .035, -.13); vorhang(1.46, 1.84, .35, 2.35, vm, 5, .035, -.13)
            for x in (.27, 1.65):
                box(x, -.13, 1.15, .4, .1, .05, mat('#f2b63c', .9), .018)
            for i in range(9):
                for q in range(4):
                    x = (.13 + q * .1) if i % 2 else (1.51 + q * .1); ball(x, -.172, .5 + i * .19, .016, mat('#f7e8cb', .9), scale=(1, .25, 1), sub=2)
    g['grundwand'](H, hinten=LO, rechts=[(-5.2, -4.0, 0, 2.2)]) if v != 'h1' else _rest(g, H)
    with grp('boden'):
        X = (SY)
        plattenboden(XL, XR, SY, 0, .35); plattenboden(g['SB'] + .05, XR, YV, SY, .3)
        kiste((XL + XR) / 2, SY / 2, -.18, XR - XL, -SY, .08, mat('#fbeed3', .9), 0)
        laeufer(-1.5, 1.95, -1.0 if v != 'h3' else -2.7, -.4 if v != 'h3' else -2.1, '#2f6f86' if v == 'h1' else '#7a4f8f' if v == 'h2' else '#b5533a', '#f3d9a4', '#d9795c') if v != 'h2' else None
    with grp('treppe'):
        z = -ST                                                      # Treppe, die von unten kommt, und der naechste Lauf
        g['lauf'](g['X2'], z + g['ZA'], 1, zu=False); g['gelaender'](g['X2'] + g['SB'] + .03, z + g['ZA'], 1); g['gelaender'](g['X2'] - g['SB'] + .02, z + g['ZA'], 1, unten=False)
        kiste((XL + g['SB']) / 2, (YV + g['YA']) / 2, z + g['ZA'] - .1, g['SB'] - XL, g['YA'] - YV, .1, mat('#ecd6b2', .6), 0)
        if v != 'h3':
            g['treppenhaus'](0, unten=False, absatzdeko=False)
        else:
            g['bruestung'](-g['SB'] - .1, g['SB'], SY + .02, SY + .02); g['bruestung'](g['SB'], g['SB'], SY, YV + .05)
            g['buntglas'](-.05, YV, .9)
        w = mat('#f1dab6', .9, noise=.05, noise_scale=1.3)
        kiste(XL - .05, (YV + SY) / 2, -3.2, .1, SY - YV + .4, 3.2, w, 0); kiste(.2, YV - .05, -3.2, 4.4, .1, 3.2, w, 0); kiste(0, (YV + SY) / 2, -.12, 1.24, SY - YV, .06, mat('#e6cfa8', .9), 0); kiste(-.62, (YV + SY) / 2, -3.2, .04, SY - YV, 3.1, w, 0); kiste(-1.2, (YV + SY) / 2, -3.2, 1.4, SY - YV, .1, w, 0)
    if v == 'h3':
        with grp('decke'):
            m = mat('#fbeed3', .9)
            L = []
            for x0, x1, y0, y1 in ((XL, -.45, SY, .1), (.45, XR, SY, .1), (-.45, .45, SY, -1.05), (-.45, .45, -.35, .1), (XL, XR, YV, SY)):
                L.append(box((x0 + x1) / 2, (y0 + y1) / 2, H, x1 - x0 + .002, y1 - y0 + .002, .14, m, 0))
            licht_egal(L)
        with grp('leiter'):
            leiter()
            f = mat('#8a4f26', .5, wood=True)
            for x0, x1, y0, y1 in ((-.5, .5, -1.1, -1.05), (-.5, .5, -.35, -.3), (-.5, -.45, -1.05, -.35), (.45, .5, -1.05, -.35)):
                box((x0 + x1) / 2, (y0 + y1) / 2, H - .03, x1 - x0, y1 - y0, .3, f, .006)
            licht_egal([box(0, -.7, H + 1.2, 3, 3, .02, mat('#a9dcf8', 1, emit=1.0), 0)])
            box(0, -.3, H + .3, .96, .05, .75, mat('#a5602c', .5, wood=True), .01)
        flaechenlicht(0, -.7, H + .4, .85, .65, 60, '#eaf6ff', (0, -1.2, 0))
    else:
        g['decke'](H)
    with grp('kram'):
        g['aufzug'](0, True)
        if v == 'h1':
            bau(lambda: tuer('vier', '#a85a4a', '#bb7060'), -1.0, 0) if False else None
            bau(lambda: zimmerpflanze(1.0, '#5f8fb0', '#4f9a72', 5, 1), -1.45, -.4); bau(lambda: tuer('kassette', '#a85a4a', '#bb7060'), -.6, 0); kiste(-.6, .3, 0, 1.2, .1, 2.2, mat('#4a3a34', .9), 0); g['klingel'](.05, 0, 0); g['matte'](-.6, -.4, 0, '#7f5a6a')
            bau(lambda: (box(0, 0, 0, .95, .32, .05, mat('#a5662f', .5, wood=True), .01),)) if False else None
            bau(lambda: bild(0, 0, 0, .62, .46, 2), XR, -1.4, 1.35, -90); bau(lambda: bild(0, 0, 0, .3, .4, 1), XR, -2.3, 1.4, -90)
        if v == 'h2':
            box(.76, -.012, 1.05, .09, .024, .09, mat('#fffaf0', .4), .012); box(.76, -.028, 1.075, .035, .014, .045, mat('#f3e6cc', .4), .006)
            bau(lambda: tuer('kassette', '#6f8f5a', '#86a56f'), 1.6, 0); g['klingel'](2.17 - .02, 0, 0); g['matte'](1.6, -.4, 0, '#5a6a7f')
            for s, c in ((-.18, '#4f8fc0'), (.18, '#d9604a')):       # zwei Paar kleine Hausschuhe
                schuhpaar(c, -.85 + s, -.18, 0, 180, s=.72)
            bau(lambda: bild(0, 0, 0, .5, .4, 1), -1.45, 0, 1.4)
            for i, (c, x) in enumerate((('#f2b63c', -.05), ('#5f8fb0', .1))):    # zwei kleine Roller an der Wand
                bau(lambda: (tube([(-.28, 0, .06), (.26, 0, .06)], .018, mat(c, .4)), tube([(.26, 0, .06), (.34, 0, .62)], .014, mat('#8a8f9f', .3, .7)), tube([(.34, -.13, .62), (.34, .13, .62)], .014, mat('#2a2d3f', .5)),
                             [walze(q, 0, .05, .05, .025, mat('#2a2d3f', .5), 'y', seg=24) for q in (-.28, .27)]), XR - .16 - i * .12, -1.2 - x, 0, 78)
            kinderzimmer()
        if v == 'h3':
            bau(lambda: tuer('sechs', '#4f7fb0', '#6a98c6'), 1.55, 0); g['klingel'](2.12, 0, 0); g['matte'](1.55, -.4, 0, '#5a7f6a')
            bau(lambda: karton(.5, .4, .36), -1.5, -.4, 0, 10); bau(lambda: karton(.4, .34, .28, c='#d3a56a'), -1.52, -.42, .37, -8)
            cyl(-1.0, -.12, 0, .015, 1.4, mat('#c98746', .6, wood=True)); box(-1.0, -.12, 0, .34, .06, .06, mat('#d9604a', .7), .02)
            bau(lambda: bild(0, 0, 0, .5, .4, 3), .95 - .2, 0, 1.45)
        g['wandlampe'](-1.75 + .02, 0, 2.0, 0, 1.0)
        gd = mat(MESSING, .3, .65)
        for x, y in (((.25, -1.9), (1.45, -5.2)) if v != 'h3' else ((1.4, -2.4),)):
            cyl(x, y, H - .035, .075, .035, gd, bevel=.01); cyl(x, y, H - .16, .009, .14, gd)
            o = ball(x, y, H - .29, .125, mat('#fff0cc', .4, emit=2.2 if v == 'h2' else .7), sub=4); o.visible_shadow = False
    bl._world('#d8e6f2', '#f3e4cc', .5)
    dach(XL - .4, XR + .4, YV - .4, .5, 6.2)
    point(.25 if v != 'h3' else 1.3, -1.9, H - .35, 60 if v == 'h2' else 40, '#ffe0b0', .16); point(1.45, -5.2, H - .3, 26, '#ffe0b4', .16)
    flaechenlicht(.3, -3.4, 2.55, 3.0, 1.0, 30, '#ffeed6', (.2, -.2, .9))
    flaechenlicht(-.05, YV + .35, 1.9, 1.0, 1.6, 40, '#ffdba6', (0, -3.0, .5))
    if v == 'h1':
        flaechenlicht(.95, .3, 1.6, 1.0, 1.1, 60, '#fff0d0', (.7, -2, .3))


def _rest(g, H):
    """grundwand ohne Rueckwand (die hat in h1 ein Fenster)."""
    alt = g['wand']
    def w2(a0, a1, fest, h, m, loecher=(), t=.2, achse='x', z0=0):
        return None if achse == 'x' and fest == 0 else alt(a0, a1, fest, h, m, loecher, t, achse, z0)
    so, sk = g['sockel'], g['stuck']
    g['wand'] = w2; g['sockel'] = lambda U, fest, nach, achse='x', **k: None if achse == 'x' and fest == 0 else so(U, fest, nach, achse, **k)
    g['stuck'] = lambda achse, a0, a1, fest, nach, H_: None if achse == 'x' and fest == 0 else sk(achse, a0, a1, fest, nach, H_)
    try:
        g['grundwand'](H, rechts=[(-5.2, -4.0, 0, 2.2)])
    finally:
        g['wand'], g['sockel'], g['stuck'] = alt, so, sk


def kinderzimmer():
    """Hinter der offenen Tuer der Zwillinge: Etagenbett, Sterne, Nachtlicht. Tuerblatt malt die Engine (k.tuer) oder fehlt; Rahmen steht."""
    w = mat('#8fb0d9', .9, noise=.05)
    kiste(0, 2.4, 0, 3.4, .1, 2.6, w, 0)
    for s in (-1, 1):
        kiste(s * 1.7, 1.25, 0, .1, 2.4, 2.6, w, 0)
    kiste(0, 1.25, 2.6, 3.4, 2.4, .1, mat('#f3ead6', .9), 0); kiste(0, 1.25, -.1, 3.4, 2.4, .1, mat('#c98d50', .6, wood=True), 0)
    for s in (-1, 1):
        box(s * .465, .05, 0, .07, .104, 2.07, mat(LEISTE, .55), .008)
    box(0, .05, 2.0, .861, .104, .07, mat(LEISTE, .55), .008)
    h = mat('#d9a05c', .5, wood=True)
    for z, c in ((.35, '#d9604a'), (1.45, '#4f8fc0')):
        box(.15, 1.95, z, 1.9, .8, .1, h, .015); box(.2, 1.93, z + .1, 1.8, .74, .16, mat(c, .95, noise=.1, noise_scale=12), .06); box(-.62, 1.95, z + .2, .36, .5, .12, mat('#fffaf0', .9), .05); box(.15, 1.55, z + .1, 1.9, .03, .12, h, .01)
    for x in (-.82, 1.12):
        for y in (1.57, 2.33):
            box(x, y, 0, .06, .06, 2.0, h, .01)
    for i in range(5):
        tube([(.75, 1.5, .3 + i * .3), (1.05, 1.5, .3 + i * .3)], .014, h)
    R = random.Random(5)
    flaeche([[(x + math.cos(t) * r * (1 if k % 2 else .45), 2.344, z + math.sin(t) * r * (1 if k % 2 else .45)) for k, t in enumerate([q / 10 * 6.283 for q in range(10)])] for x, z, r in [(R.uniform(-1.5, 1.5), R.uniform(1.2, 2.5), R.uniform(.03, .06)) for _ in range(26)]], mat('#ffe9a0', .8, emit=.4))
    laeufer(-.9, .9, .4, 1.3, '#f2b63c', '#fff3dc', '#5fae8a')
    ball(-1.2, 1.9, .5, .16, mat('#ffe0a0', .6, emit=1.6), sub=3); cyl(-1.2, 1.9, 0, .2, .36, h, seg=24)
    point(-1.1, 1.5, .8, 12, '#ffd08a', .15); point(.1, 1.0, 2.2, 16, '#ffdcae', .15)


def ziegel(m, x0, x1, y0, y1, hoehe):
    """Reihen aus Dachziegeln auf der Flaeche z = hoehe(y)."""
    s, t = .24, .3
    ny, nx = int((y1 - y0) / t), int((x1 - x0) / s)
    R = random.Random(2)
    teile = {c: [] for c in m}
    for j in range(ny):
        for i in range(nx):
            x, y = x0 + i * s + (s / 2 if j % 2 else 0), y0 + j * t
            z0, z1 = hoehe(y) + .035, hoehe(y + t * 1.12) + .008
            pts = [(x + s * u, .022 * math.sin(math.pi * u)) for u in (0, .25, .5, .75, .97)]
            for (xa, a), (xb, b) in zip(pts, pts[1:]):
                teile[R.choice(m)].append([(xa, y, z0 + a), (xb, y, z0 + b), (xb, y + t * 1.12, z1 + b), (xa, y + t * 1.12, z1 + a)])
            teile[m[0]].append([(x, y, z0 - .03), (x + s * .97, y, z0 - .03), (x + s * .97, y, z0 + .01), (x, y, z0 + .01)])
    for c, F_ in teile.items():
        if F_:
            flaechen(F_, mat(c, .8, noise=.1, noise_scale=4))


def dachwelt(g):
    """Schraeges Dach, vorn (-y) hoeher; hinter der Traufe die Stadt."""
    hz = lambda y: -.16 * y if True else 0
    ziegel(['#c2583a', '#b54e34', '#cf6844', '#a8482f'], -4.2, -.52, -3.4, 2.2, hz); ziegel(['#c2583a', '#b54e34', '#cf6844', '#a8482f'], .5, 4.2, -3.4, 2.2, hz)
    ziegel(['#c2583a', '#b54e34', '#cf6844', '#a8482f'], -.52, .5, .5, 2.2, hz); ziegel(['#c2583a', '#b54e34', '#cf6844', '#a8482f'], -.52, .5, -3.4, -.6, hz)
    for x0, x1, y0, y1 in ((-4.3, -.5, -3.4, 2.2), (.5, 4.3, -3.4, 2.2), (-.5, .5, .46, 2.2), (-.5, .5, -3.4, -.52)):
        flaeche([[(x0, y0, hz(y0) + .012), (x1, y0, hz(y0) + .012), (x1, y1, hz(y1) + .012), (x0, y1, hz(y1) + .012)]], mat('#8f3d28', .9))
    f = mat('#8a4f26', .5, wood=True)
    for x0, x1, y0, y1 in ((-.55, .55, -.56, -.48), (-.55, .55, .42, .5), (-.55, -.47, -.48, .42), (.47, .55, -.48, .42)):
        box((x0 + x1) / 2, (y0 + y1) / 2, -.35, x1 - x0, y1 - y0, .5, f, .01)
    kiste(0, 0, -1.0, 1.0, 1.0, .02, mat('#5a4030', .9), 0)
    bau(lambda: (box(0, -.42, 0, 1.0, .9, .05, mat('#5f8fb0', .4, .3), .012), box(0, -.42, .045, .7, .6, .02, mat('#cfe6f2', .1), .006)), -.0 - 1.12, .1, .06, 0, kipp=(-9, 0))      # Deckel liegt daneben
    # Schornstein, Antenne, Traufe
    bau(lambda: (box(0, 0, -.3, .6, .5, 1.5, mat('#b5633f', .9, noise=.25, noise_scale=9), .01), box(0, 0, 1.2, .72, .62, .1, mat('#8a8f9f', .8), .01), cyl(-.13, 0, 1.3, .08, .25, mat('#c2583a', .8), r2=.07), cyl(.13, 0, 1.3, .08, .3, mat('#c2583a', .8), r2=.07)), 2.35, .9)
    tube([(-2.2, 1.3, -.2), (-2.2, 1.3, 1.9)], .02, mat('#8a8f9f', .4, .6))
    for i in range(6):
        tube([(-2.2 - .5 + i * .02, 1.3, 1.85 - i * .13), (-2.2 + .5 - i * .02, 1.3, 1.85 - i * .13)], .009, mat('#8a8f9f', .4, .6))
    walze(0, 2.25, -.42, .07, 8.6, mat('#6a8f86', .5, .4))
    # Stadt: Daecher in Reihen, Kirchturm, Huegel, Himmel
    R = random.Random(9)
    for j, (y, z) in enumerate(((9, -5.6), (15, -5.8), (22, -5.6), (31, -5.2))):
        x = -14 - j * 5
        while x < 14 + j * 5:
            b = R.uniform(4.2, 5.8)
            o = neu(lambda: house(0, 0, b, 4.4, R.uniform(3.6, 4.9), R.choice(('#f0d2a0', '#e8b89a', '#cfd9dc', '#f3e0b4', '#d9c2a8')), R.choice(('#b5533a', '#a8482f', '#8a5a5a', '#c2683f')), R.choice((0, 0, 90)), 2, 3, False, lit=0))
            for q in o:
                q.matrix_basis = Matrix.Translation((x, y + R.uniform(-.6, .6), z)) @ q.matrix_basis
            x += b + R.uniform(.4, 1.3)
    kt = lambda: (box(0, 0, 0, 2.2, 2.2, 9, mat('#e6d2ac', .9, noise=.1), .02), prism([(-1.3, 0), (1.3, 0), (0, 5.2)], 2.4, mat('#4f8a80', .6), (0, 0, 9)), cyl(0, -1.12, 6.8, .7, .06, mat('#fffaf0', .6), rot=(90, 0, 0)), ball(0, 0, 14.3, .16, mat(MESSING, .3, .7)))
    bau(kt, -9.5, 27, -7)
    for x, y, r, c in ((-26, 58, 20, '#7fae7a'), (8, 64, 26, '#8fbb8a'), (34, 56, 18, '#76a877')):
        ball(x, y, -r * .72 - 2, r, mat(c, .95, noise=.2, noise_scale=.6), scale=(1.5, .6, .9), sub=5)
    kiste(0, 36, -6.2, 120, 70, .1, mat('#9fb58a', .9), 0)
    himmel(0, 90, 460, 110, [(0, '#fff0cf'), (.25, '#e2f1fa'), (.6, '#a9d8f5'), (1, '#6fb8ea')], 1.0, z=-12)
    for x, y, z, s in ((-16, 60, 16, 2.6), (12, 66, 19, 3.2), (26, 58, 14, 2.2)):
        licht_egal(neu(lambda: cloud(x, y, z, s)))
    light_day(sun=(52, 0, -38), power=3.4, ambient=.7)


def bauen(v, g):
    if v == 'd':
        dachwelt(g)
        camera((1.2, -2.6, 1.15), (0, .2, 1.0), 27)
        render('e16_haus', v, {'luke': (0, 0, 0), 'kopf': (0, 0, -.75)}, exposure=-.05)
        return
    stock(v, g)
    camera((.5, -3.4, 1.5), (.4, 0, 1.3), 26)
    A = {'mitte': (0, -1.6, 0), 'vorhang': (.55, -.45, 0), 'schalter': (.76, -.03, 1.1), 'zwillinge': (0, .45, 0), 'treppe': (g['X2'], g['SY'] + .4, 0), 'luke': (0, -.7, 2.75)}
    for k in range(1, 10):
        A['sprosse%d' % k] = sprosse(k)
    render('e16_haus', v, A, exposure=0)
