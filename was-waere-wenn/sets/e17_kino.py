"""Folge 17: kleines altes Kino. Meter, x rechts, y nach hinten (zur Leinwand), z hoch. Ansicht a (Saal dunkel, Film laeuft).
LEINWAND 5,00 x 2,60, leer und weiss (die Engine malt den Film): Ebene y -0,060. o (-2,50, -0,060, 3,85) oben links, r (5,00, 0, 0), u (0, 0, -2,60). Anker leinwand_o, _r, _u (Ecken). Vorhang seitlich gerafft, Buehne y -1,30..0,40, z 0,75.
SAAL x -4,6..4,6, y -9,6..0,4, Decke 4,9. REIHEN 1 bis 6 (1 = vorn): Sitzmitte y -3,00 - (k-1)*0,95, Boden z 0,10*(k-1), je zehn Plaetze x = (i - 5,5)*0,62 (i 1..10: -2,79 -2,17 -1,55 -0,93 -0,31 0,31 0,93 1,55 2,17 2,79).
SITZHOEHE Boden + 0,45. Anker r<k>p<i>. Zuschauer schauen nach +y (Blick 90). ALTER MANN: r2p6 (0,31, -3,95, 0,55).
PROJEKTORFENSTER (0, -9,6, 3,75); der Strahl (Gruppe strahl) ist nur Licht und zaehlt nicht zur Tiefe."""
from e17_klhilfe import *
BR, HO, ZO, YL = 5.0, 2.6, 3.85, -.06
XW, YH, YV, H = 4.6, -9.6, .4, 4.9
ROT_, ROT2, GOLD_ = '#a3231f', '#6f1518', '#d9a94e'
REIHE = lambda k: (-3.0 - (k - 1) * .95, .10 * (k - 1))
PLATZX = lambda i: round((i - 5.5) * .62, 2)


def samt(c):
    k = K('samt'); f = k.rauschen(5, 5); k.l(k.mix(k.rampe(f, (.35, 0.), (.7, 1.)), rgb(ton(c, .72)), rgb(c)), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .86; k.b.inputs['Sheen Weight'].default_value = .8; k.b.inputs['Sheen Tint'].default_value = rgb('#ff9a80'); E15._bump(k, k.r('ADD', k.rauschen(170, 2), k.rauschen(9, 4)), .3, .004); return k.m


def sessel():
    """Klappsessel, Sitz unten, schaut nach +y, Mitte der Sitzflaeche im Ursprung, Boden z 0."""
    s, h, g, e = samt(ROT_), holz_('#7a4526', 'y', .35), messing(.3), anstrich('#2f2a30', .4, .4, .6, '#8a7a6a')
    box(0, .0, .345, .5, .46, .1, s, .045, seg=4); box(0, 0, .325, .46, .42, .03, e, .008)
    o = box(0, -.27, .42, .5, .1, .56, s, .045, seg=4); o.rotation_euler.x = math.radians(9); o = box(0, -.325, .36, .5, .025, .62, holz_('#7a4526', 'z', .35), .01); o.rotation_euler.x = math.radians(9)
    for x in (-.13, 0, .13):
        o = ball(x, -.222, .74, .012, g, sub=2)
    for x in (-.29, .29):
        box(x, -.03, .0, .045, .4, .54, e, .012); box(x, -.02, .54, .07, .46, .04, h, .016); box(x, -.03, .1, .05, .2, .28, g, .01) if x < 0 else None
    cyl(0, -.35, .8, .03, .006, g, rot=(99, 0, 0), seg=20)


def wandfeld(s):
    """Seitenwand: goldene Pilaster, dazwischen Stoff in Falten, Art-deco-Lampen."""
    x = s * XW; wt = putz('#7a2f2a', .4, fein=.8); un = holz_('#5a2f1e', 'y', .4); g = messing(.32); gp = anstrich('#c99a4a', .4, .4, .5, '#7a5a2a')
    kiste(x + s * .05, (YH + YV) / 2, -.2, .1, YV - YH, H + .2, wt, 0); W_ = an_wand('y', x, -s)
    W_(YH, YV, 0, .03, 0, 1.25, un, 0); W_(YH, YV, 0, .06, 1.25, 1.31, gp, .012); W_(YH, YV, 0, .05, 0, .16, un, .01); W_(YH, YV, 0, .14, H - .28, H - .16, gp, .03); W_(YH, YV, 0, .09, H - .38, H - .28, gp, .02)
    sm_ = samt('#8f2420'); y = YH + .55; i = 0
    while y < YV - .4:
        for q, d in ((-.14, .05), (0, .075), (.14, .05)):
            W_(y + q - .07, y + q + .07, 0, d, 1.31, H - .3, gp, .02)
        bau(lambda: (kiste(0, -.02, 0, .2, .04, .5, gp, .015), [box(0, -.05 - .018 * j, .05 + .1 * j, .3 - .05 * j, .03, .02, g, .006) for j in range(4)]), x - s * .07, y, 2.45, 90 * -s)
        o = bau(lambda: [prism([(-.13 + .02 * j, 0), (.13 - .02 * j, 0), (.2 - .02 * j, .3), (-.2 + .02 * j, .3)], .02, mat('#ffcf8a', .5, emit=2.2), (0, -.1 - .025 * j, .06), (12, 0, 0), .004) for j in range(2)], x - s * .07, y, 2.5, 90 * -s); licht_durch(o); point(x - s * .28, y, 3.0, 9, '#ffab58', .1)
        if y + 1.6 < YV:
            a, b = y + .24, y + 1.46
            tuch(lambda u, q: (x - s * (.05 + .035 * math.sin(u * 6.283 * 7 + .3 * math.sin(q * 5))), a + (b - a) * u, 1.32 + q * (H - 1.72)), 100, 8, sm_)
        y += 1.7; i += 1


def vorhang17():
    m = samt('#b02822'); g = anstrich(GOLD_, .4, .3, .5, '#8a6a2a'); fr = K_stoff('#d9a94e')
    for s in (-1, 1):                                                     # geraffte Haelften
        def f(u, q, s=s):
            b = .95 + .45 * (abs(q - .3) / .7) ** 1.5 if q > .3 else .95 + .25 * ((.3 - q) / .3); x = s * (4.25 - b * (1 - u) - 0); return x, -.32 + .085 * math.sin(u * 6.283 * 7 + .6 * math.sin(q * 4)) * (.6 + .4 * abs(q - .3) / .7), .76 + q * 3.85
        tuch(f, 120, 26, m); tuch(lambda u, q, f=f: (f(u, q * .03)[0], f(u, q * .03)[1] - .01, f(u, q * .03)[2]), 120, 2, fr)
        tube([(s * (4.3 - 1.02 * t), -.43 - .05 * math.sin(t * 3.14), 1.95 - .12 * math.sin(t * 3.14)) for t in [i / 12 for i in range(13)]], .035, g); ball(s * 3.32, -.46, 1.86, .06, g, sub=3); cyl(s * 3.32, -.46, 1.62, .05, .2, fr, r2=.03)
    n = 7                                                                 # Schabracke mit Boegen
    for i in range(n):
        a = -4.3 + 8.6 * i / n; b = a + 8.6 / n
        tuch(lambda u, q: (a + (b - a) * u, -.42 - .06 * math.sin(q * 9) * math.sin(u * 3.14), 4.68 - q * (.34 + .2 * math.sin(u * 3.14))), 18, 16, m); tube([(a + (b - a) * t, -.46, 4.68 - (.34 + .2 * math.sin(t * 3.14))) for t in [k / 12 for k in range(13)]], .02, g)
    kiste(0, -.42, 4.62, 8.8, .16, .1, g, .02)


def leer():
    """Weisse Leinwand, gleichmaessig hell ohne fremdes Licht."""
    k = K('leinwand'); k.b.inputs['Base Color'].default_value = (0, 0, 0, 1); k.b.inputs['Specular IOR Level'].default_value = 0; k.b.inputs['Emission Color'].default_value = rgb('#f2f1ec'); k.b.inputs['Emission Strength'].default_value = .7; return k.m


def buehne():
    h = holz_('#7a4526', 'x', .35); g = anstrich(GOLD_, .4, .35, .5, '#8a6a2a'); bretter(-4.3, 4.3, -1.3, .3, 'x', '#6f3f24', .13, z=.75, seed=4); kiste(0, -1.32, 0, 8.7, .06, .74, anstrich('#5a1c1e', .5, .4, .5), .01); kiste(0, -1.34, .7, 8.7, .1, .06, g, .015); kiste(0, -1.36, 0, 8.7, .06, .1, h, .01)
    for i in range(14):
        x = -4.0 + i * .615; box(x, -1.36, .16, .5, .02, .46, anstrich('#7a2422', .5, .3, .4), .01); prism([(-.05, 0), (0, .09), (.05, 0), (0, -.09)], .015, g, (x, -1.375, .39), bevel=.004)
    for i in range(12):                                                  # Rampenlichter, aus
        x = -3.7 + i * .673; o = cyl(x, -1.2, .75, .07, .09, metall('#c9a24a', .35), r2=.05, seg=20)
    kiste(0, .33, .6, 9.2, .1, H, mat('#1c1418', 1), 0)
    # Leinwand mit schwarzem Rand und Ringen
    kiste(0, -.02, ZO - HO - .07, BR + .14, .05, HO + .14, mat('#17141a', .9), .01); kiste(0, YL + .008, ZO - HO, BR, .016, HO, leer(), 0)


def bauen(v):
    start(17); r = random.Random(7)
    wt = putz('#7a2f2a', .4, fein=.8); gp = anstrich('#c99a4a', .4, .4, .5, '#7a5a2a')
    for s in (-1, 1):
        with grp('l' if s < 0 else 'r'):
            wandfeld(s)
    with grp('v'):                                                        # Rueckwand: Projektorfenster, Tuer, Schild
        wand(-XW, XW, YH, H, wt, [(-.24, .24, 3.58, 3.92)], t=-.12); W_ = an_wand('x', YH, 1); un = holz_('#5a2f1e', 'x', .4); W_(-XW, XW, 0, .03, 0, 1.75, un, 0); W_(-XW, XW, 0, .06, 1.75, 1.81, gp, .012); W_(-XW, XW, 0, .14, H - .28, H - .16, gp, .03)
        for a, b, c, d in ((-.32, .32, 3.92, 4.0), (-.32, .32, 3.5, 3.58), (-.32, -.24, 3.58, 3.92), (.24, .32, 3.58, 3.92), (.5, .84, 3.92, 3.98), (.5, .84, 3.54, 3.6), (.5, .56, 3.6, 3.92), (.78, .84, 3.6, 3.92)):
            W_(a, b, 0, .05, c, d, gp, .008)
        kiste(.67, YH + .02, 3.6, .22, .01, .32, mat('#ffcf8a', .3, emit=.7), 0); licht_egal([ball(0, YH - .02, 3.75, .1, mat('#fff6dc', .4, emit=9), sub=3)])
        for s in (-1, 1):
            for q in (-.42, .42):
                x = s * 2.9 + q; kiste(x, YH + .05, .5, .82, .06, 2.1, anstrich('#7a2422', .4, .3, .5), .01); box(x, YH + .085, .62, .6, .02, 1.0, anstrich('#8f2c28', .4), .008); cyl(x, YH + .085, 2.12 - .15, .17, .02, mat('#ffdc9a', .3, emit=.4), rot=(90, 0, 0)); tube([(x - q * .75, YH + .09, 1.45), (x - q * .75, YH + .16, 1.45), (x - q * .75, YH + .16, 1.05), (x - q * .75, YH + .09, 1.05)], .014, messing())
            kiste(s * 2.9, YH + .1, 2.78, .62, .07, .2, mat('#1f5f3f', .4, emit=.35), .02); text('AUSGANG', s * 2.9, YH + .138, 2.88, .11, mat('#d8ffe4', .4, emit=1.1), rot=(90, 0, 180), extrude=.001)
        for x, a in ((-1.35, 2), (1.35, 1)):
            with_ = bau(lambda: E15.kinoplakat(a), x, YH, 2.0, 180)
    kiste(0, (YH + YV) / 2, H, 2 * XW + .2, YV - YH + .2, .1, putz('#5a2a30', .3), 0)
    for R in (2.9, 2.2, 1.2):                                              # Deckenrosette
        cyl(0, -5.2, H - .07 * (4 - R), R, .09, putz('#6f3436' if R != 2.2 else '#c99a4a', .3), seg=64, bevel=.02)
    for i in range(26):
        a = i / 26 * 6.283; ball(math.cos(a) * 2.55, -5.2 + math.sin(a) * 2.55, H - .09, .025, mat('#ffd08a', .4, emit=1.6), sub=2)
    # Boden: Stufen je Reihe, Teppich mit Muster
    k = K('teppich'); p = E15._pos(k); s_ = .5; f = lambda q: k.r('ABSOLUTE', k.r('SUBTRACT', k.r('FRACT', k.r('DIVIDE', k.r('ADD', q, 40.), s_)), .5)); ra = k.r('ADD', f(p[0]), f(p[1])); m_ = k.r('MULTIPLY', k.r('GREATER_THAN', ra, .42), k.r('LESS_THAN', ra, .5)); m2 = k.r('LESS_THAN', ra, .12)
    col = k.mix(m_, rgb('#6a1c20'), rgb('#c08a3e')); col = k.mix(m2, col, rgb('#2f4a50')); col = k.mix(k.rampe(k.rauschen(2, 6), (.4, .0), (.72, .45)), col, rgb('#2a1012')); k.l(col, k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = 1.; E15._bump(k, k.rauschen(120, 3), .6, .006); tp = k.m
    kiste(0, -1.0, -.2, 9.2, 3.1, .2, tp, 0)
    for q in range(1, 7):
        y, z = REIHE(q); a = y + .45 if q > 1 else y + .47; b = y - .5 if q < 6 else YH; kiste(0, (a + b) / 2, -.2, 9.2, a - b, .2 + z, tp, 0)
        if q > 1:
            for s in (-1, 1):
                box(s * 3.85, a - .015, z - .02, 1.3, .03, .022, messing(.35), .003); ball(s * 3.25, a - .02, z + .03, .02, mat('#ffb45a', .4, emit=3.), sub=2)
    with grp('buehne'):
        buehne()
    with grp('vorhang'):
        vorhang17()
    M_ = neu(sessel); basis = [(o, o.matrix_basis.copy()) for o in M_]; i_ = 0
    for q in range(1, 7):
        y, z = REIHE(q)
        with grp('reihe%d' % q):
            for i in range(1, 11):
                T = Matrix.Translation((PLATZX(i) + r.uniform(-.004, .004), y, z)) @ Matrix.Rotation(r.uniform(-.012, .012), 4, 'Z')
                for o, B_ in basis:
                    c = o if q == 1 and i == 1 else o.copy()
                    if c is not o:
                        bpy.context.scene.collection.objects.link(c)
                    c.matrix_basis = T @ B_
                ANK['r%dp%d' % (q, i)] = (PLATZX(i), y, round(z + .45, 3))
    for i in range(70):                                                    # Popcorn auf dem Boden, zwei Tueten
        q = r.choice((1, 2, 2, 3)); y, z = REIHE(q); ball(r.uniform(-3.4, 3.6), y + r.uniform(.24, .42), z + .012, r.uniform(.008, .014), mat(r.choice(('#f6e6b8', '#fff4d8', '#e8c878')), .9), lumpy=.5, sub=2)
    ball(1.9, -2.35, .012, .012, '#f6e6b8', sub=2); o = strahl((0, YH + .1, 3.75), (0, -.9, 2.55), .06, 1.25, '#ffeccc', .10); licht_durch([o]); G['strahl'] = [o]; t = o.data.materials[0].node_tree; mx = next(n for n in t.nodes if n.type == 'MIX_SHADER'); q = mx.inputs[0].links[0].from_socket
    ge, sp, mr, mu = [t.nodes.new('ShaderNode' + n) for n in ('NewGeometry', 'SeparateXYZ', 'MapRange', 'Math')]; mu.operation = 'MULTIPLY'; t.links.new(ge.outputs['Position'], sp.inputs[0]); t.links.new(sp.outputs[1], mr.inputs['Value'])        # Strahl verliert sich zur Leinwand hin
    for a_, w_ in (('From Min', -9.5), ('From Max', -2.2), ('To Min', 1.), ('To Max', 0.)):
        mr.inputs[a_].default_value = w_
    t.links.new(q, mu.inputs[0]); t.links.new(mr.outputs['Result'], mu.inputs[1]); t.links.new(mu.outputs[0], mx.inputs[0])
    # Licht: Leinwand kuehl auf die ersten Reihen, warme Wandlampen, wenig Grund
    bl._world('#5a3040', '#5a3040', .5); flaechenlicht(0, YL - .12, 2.55, 4.8, 2.5, 190, '#dce8ff', (0, -6, .6)); flaechenlicht(0, -5.5, H - .3, 4, 5, 34, '#ffb27a', (0, -5.5, 0)); point(0, YH + .5, 3.6, 5, '#fff0cc', .1); flaechenlicht(0, -8.7, 3.6, 3, 1, 26, '#ffc08a', (0, -5, .6))
    ANK.update({'leinwand_o': (-BR / 2, YL, ZO), 'leinwand_r': (BR / 2, YL, ZO), 'leinwand_u': (-BR / 2, YL, ZO - HO), 'alter': ANK['r2p6'], 'projektor': (0, YH, 3.75)})
    fertig('e17_kino', v, ((2.6, -8.9, 2.5), (-.4, -1, 2.0), 22), .42)


for v in ansicht('a'):
    bauen(v)
