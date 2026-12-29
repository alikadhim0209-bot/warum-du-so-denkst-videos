"""Folge 17: Haustuer von innen, draussen das Gurkenfeld (Flur nach e15_klein/haustuer umgebaut). Meter, x rechts, y nach hinten, z hoch.
Ansichten: a = Tuer offen, Feld gruen | d = trockenes gelbes Feld, winzige Pflanzen (nur draussen, ohne Haus) | b = Tuer GESCHLOSSEN, Messing-Briefschlitz mit Klappe.
TUER: Loch 1,00 x 2,07, Mitte (0, 0, 0). Flur x -1,35..1,50, y -3,60..0, Boden z 0, Decke 2,62. Blatt gruen lackiert, Band rechts, in a nach innen offen (Gruppe tuer; Kante bei (0,63, -0,90)). E17_TUER=weg laesst Blatt und Zarge weg (fuer k.tuer).
BRIEFSCHLITZ (b): Mitte (0, -0,034, 1,00), 0,34 x 0,062, echtes Loch mit Buerste. Klappe (Gruppe klappe) 0,358 x 0,08, Scharnier oben (0, -0,034, 1,043). b_briefauf = b_brief ohne Klappe.
FUSSMATTE Mitte (0, -0,45), 0,86 x 0,50, Oberkante z 0,022. Karte: von (0, -0,05, 1,0) nach (0, -0,45, 0,024).
Standorte: harms (0, 0,75) Blick -90 | du (0,3, -1,1) Blick 90 | du_brief (0,45, -0,95) Blick 90 | hand mit Messglas (0,55, 1,0, 1,15) | gurke (0,1, 5,2, 1,1) | korb (1,05, 5,55), frei r 0,5, Korb malt die Engine.
DRAUSSEN: Trittplatte y 0,2..1,7 z 0, Weg bis y 4,8, FELD x -14..14, y 5..38, Daemme laengs y alle 1,25 m (x = 0, +-1,25, ...), 0,26 hoch. Vogelscheuche (1,95, 11). Zaun y 39,5. Sonne von links hinten."""
from e17_klhilfe import *
from e6_g2hilfe import quelle

X0, X1, Y0, H = -1.35, 1.5, -3.6, 2.62
E15.SLZ = SLZ17 = 1.0
_B = quelle('e15_klein', [
    ("box(s * .48, .06, 0, .05, .16, 2.12, w, .006); box(s * .545, -.014, 0, .1, .036, 2.6, w, .01); box(s * .548, -.03, 0, .05, .02, 2.6, w, .008)",
     "box(s * .48, .06, 0, .036, .16, 2.066, w, .006); box(s * .545, -.014, 0, .1, .036, 2.052, w, .01); box(s * .548, -.03, 0, .05, .02, 2.09, w, .008)"),
    ("box(0, .06, 2.07, .92, .16, .07, w, .006); box(0, -.014, 2.5, 1.2, .036, .11, w, .01); box(0, .06, 2.455, .92, .16, .05, w, .006)", "box(0, -.014, 2.05, 1.2, .036, .12, w, .01); box(0, -.03, 2.09, 1.2, .02, .05, w, .008)"),
    ("            box(q, .06, 2.13, .03, .05, .34, w, .005)", "            pass"),
    ("box(0, .07, 2.13, .92, .004, .33, scheibe('#dfeaf0', .03, .85), 0); ", ""),
    ("f, f2, w = anstrich('#2f6b64', .36, .35, .7, '#b79a72', .4, .25), anstrich('#3a7d74', .36, .35, .6, '#b79a72', 0, .25)", "f, f2, w = anstrich('#2f7a48', .3, .35, .7, '#b79a72', .4, .4), anstrich('#3d8f58', .3, .35, .6, '#b79a72', 0, .4)"),
    ("feld(-.37, -.03, .14, .58); feld(.03, .37, .14, .58)", "feld(-.37, -.03, .14, .82); feld(.03, .37, .14, .82)"),
    ("box(0, -.026, .87, .76, .02, .035, f2, .007); feld(-.37, .37, .95, 1.2)", "box(0, -.026, 1.14, .76, .02, .035, f2, .007)"),
    ("tube([(-.37, -.03, 1.03), (-.37, -.082, 1.03), (-.35, -.09, 1.03), (-.25, -.088, 1.026)], .012, g); ball(-.247, -.088, 1.026, .015, g, sub=3)", "tube([(-.37, -.03, 1.11), (-.37, -.082, 1.11), (-.35, -.09, 1.11), (-.25, -.088, 1.106)], .012, g); ball(-.247, -.088, 1.106, .015, g, sub=3)"),
    ("box(-.37, -.028, .9, .05, .01, .27, g, .005)", "box(-.37, -.028, .9, .05, .01, .27, g, .005)")], ab='def haustuerblatt():', bis='def flurkram(')
exec(compile(_B, 'haustuerblatt', 'exec'), E15.__dict__)
haustuerblatt = E15.haustuerblatt


# ================================================================ Flur
def garderobe():
    """Rueckwand: Hakenleiste mit Maenteln, Ablage, Schuhbank, Spiegel. Schauseite -y, Mitte im Ursprung."""
    h = holz_('#a8713c', 'x', .45); g = messing(); r = random.Random(3)
    ah.kisten([(-.72 + i * .144 + .072 - .0, -.012, .5, .138, .022, 1.32) for i in range(10)], anstrich('#e9d7ae', .45, .3, .5), .004)
    box(0, -.03, 1.5, 1.46, .035, .12, h, .01); box(0, -.14, 1.83, 1.52, .27, .028, h, .008)
    for s in (-1, 1):
        prism([(0, 0), (.22, 0), (0, -.16)], .025, h, (s * .66, -.022, 1.83), (0, 0, -90), .004)
    xs = (-.6, -.34, -.06, .24, .54)
    for x in xs:
        box(x, -.052, 1.515, .03, .008, .1, g, .004); tube([(x, -.055, 1.6), (x, -.115, 1.59), (x, -.13, 1.62)], .007, g); ball(x, -.13, 1.628, .012, g, sub=2)
    bau(lambda: mantel('#d9a02e', '#b57f1e', .8, .19, 1, '#fff3dc', seed=2), -.6, -.135, 1.59); bau(lambda: mantel('#a8463c', '#7e2f2a', .95, .21, 0, '#e8d8b0', seed=4), -.3, -.15, 1.59); bau(lambda: mantel('#4f7391', None, .98, .22, 0, '#fff3dc', guertel='#34506b', seed=1), .22, -.14, 1.59)
    for s in (-1, 1):
        box(.54 + s * .04, -.13, .98, .075, .03, .6, mat('#6fa05a', 1, noise=.2, noise_scale=40), .012)
        for q in range(4):
            box(.54 + s * .04, -.132, 1.03 + q * .14, .078, .031, .045, mat('#f6e6c8', 1), .008)
    tube([(.54 + math.sin(t) * .05, -.13, 1.55 + math.cos(t) * .05) for t in [k / 14 * 6.283 for k in range(14)]], .026, mat('#6fa05a', 1, noise=.2), True)
    z = 1.859; cyl(-.5, -.15, z, .17, .012, mat('#d9b878', .95, noise=.25, noise_scale=40)); cyl(-.5, -.15, z + .01, .095, .1, mat('#d9b878', .95, noise=.25, noise_scale=40), r2=.08, bevel=.025); cyl(-.5, -.15, z + .014, .098, .024, mat('#a8463c', .9))
    cyl(.0, -.14, z, .13, .15, mat('#b98a50', .95, noise=.35, noise_scale=40), r2=.15); [ball(-.05 + i * .05, -.14 + .03 * (i % 2), z + .16, .05, mat(c, 1, noise=.2, noise_scale=40), sub=3) for i, c in enumerate(('#5f8fb0', '#d8566e', '#e8c98a'))]
    box(.48, -.14, z, .34, .22, .17, mat('#7a8fa8', .85, noise=.08), .01); box(.48, -.14, z + .13, .355, .232, .045, mat('#e0cfa8', .85), .008)
    for zz in (.1,):
        ah.kisten([(0, -.07 - q * .09, zz, 1.4, .07, .02) for q in range(4)], h, .004)
    for s in (-1, 1):
        box(s * .69, -.2, 0, .035, .38, .42, h, .006)
    ah.kisten([(0, -.05 - q * .095, .42, 1.46, .088, .03) for q in range(4)], h, .006)
    for i, c in enumerate(('#6a4a35', '#3f6a8a', '#b5533c', '#e0b23c')):
        schuhpaar(c, -.5 + i * .31, -.2, .122, r.uniform(-6, 6))
    box(-.42, -.2, .45, .42, .32, .055, mat('#c96a4c', 1, noise=.12, noise_scale=26), .025, 3); box(.12, -.2, .45, .42, .32, .05, mat('#6fa05a', 1, noise=.12, noise_scale=26), .025, -4)


def flur(v):
    offen = v == 'a'; wt = tapete('#f0dcae', '#e8cc94', .2, '#b5603f', .25); un = anstrich('#f7ecd2', .42, .28, .5, unten=.35); g = messing()
    with grp('h'):
        wand(X0 - .1, X1 + .1, 0, H, wt, [(-.5, .5, 0, 2.07)], t=.2)
    with grp('l'):
        kiste(X0 - .05, Y0 / 2, 0, .1, -Y0, H, wt, 0)
    with grp('r'):
        kiste(X1 + .05, Y0 / 2, 0, .1, -Y0, H, wt, 0)
    with grp('v'):
        kiste((X0 + X1) / 2, Y0 - .05, 0, X1 - X0 + .2, .1, H, wt, 0)
    for gg, a in (('h', ('x', X0, X1, 0, -1)), ('l', ('y', Y0, 0, X0, 1)), ('r', ('y', Y0, 0, X1, -1)), ('v', ('x', X0, X1, Y0, 1))):
        with grp(gg):
            lo = [(0, 1.18)] if gg == 'h' else []
            W_ = an_wand(a[0], a[3], a[4])
            for p, q in stuecke(a[1], a[2], lo):                             # Holzpaneel, 0,92 hoch
                W_(p, q, 0, .014, 0, .92, un, 0); W_(p, q, 0, .04, .92, .965, un, .01); n = max(1, round((q - p) / .16)); b = (q - p) / n
                for i in range(1, n):
                    W_(p + i * b - .003, p + i * b + .003, .012, .0155, .13, .92, mat('#c9b48a', .8), 0)
            leiste(*a, loecher=lo, oben=1, H=H, m=un)
    licht_durch([kiste((X0 + X1) / 2, Y0 / 2, H, X1 - X0 + .2, -Y0 + .3, .1, putz('#f8f0e0', .2), 0)])
    kiste((X0 + X1) / 2, Y0 / 2, -.1, X1 - X0 + .2, -Y0 + .1, .1, fliesen(.2, .2, '#ecdcba', '#a8584a', '#8f8672', 0, .28, True, dreck=.32), 0)
    if os.environ.get('E17_TUER') != 'weg':
        with grp('rahmen'):
            pass
        haustuerblatt()
        T_ = gruppen('tuer', 'klappe')
        if offen:                                                           # Zarge bleibt, Blatt um das rechte Band schwenken
            bpy.context.view_layer.update(); blatt = []
            for o in T_:
                xs = [(o.matrix_world @ Vector(c)) for c in o.bound_box]; b_ = max(p.x for p in xs) - min(p.x for p in xs); mx = max(p.x for p in xs); mn_ = min(p.x for p in xs)
                if mx > .478 and mn_ > .455 or mn_ < -.478 and mx < -.455 or b_ > .93 or mx > .6 or mn_ < -.58:
                    continue
                blatt.append(o)
            def aussen():                                                   # Aussenseite des Blatts (Felder, Klinke, Schlitz)
                f2, f = anstrich('#3d8f58', .3, .35, .6, '#b79a72', 0, .4), anstrich('#2f7a48', .3, .35, .7, '#b79a72', .4, .4)
                for u0, u1, w0, w1 in ((-.37, -.03, .14, .82), (.03, .37, .14, .82)):
                    box((u0 + u1) / 2, .034, w0, u1 - u0, .016, w1 - w0, f2, .007); box((u0 + u1) / 2, .042, w0 + .035, u1 - u0 - .07, .014, w1 - w0 - .07, f, .006)
                box(0, .036, .955, .42, .012, .1, g, .004); box(-.37, .034, .9, .05, .01, .27, g, .005); tube([(-.37, .035, 1.11), (-.37, .085, 1.11), (-.25, .09, 1.106)], .012, g)
                for s in (-1, 1):
                    box(s * .19, .034, 1.27, .035, .02, .6, f2, .008)
            blatt += neu(aussen); T = Matrix.Translation((.468, -.02, 0)) @ Matrix.Rotation(math.radians(99), 4, 'Z') @ Matrix.Translation((-.468, .02, 0))
            for o in blatt:
                o.matrix_basis = T @ o.matrix_basis
            G['blatt'] = blatt
    if offen:                                                               # Hausfront von draussen (fuer a_du)
        with grp('fassade'):
            fp, fw = putz('#d99a68', .4), anstrich('#f4e8d0', .45, .3, .5, unten=.3)
            wand(X0 - 2, X1 + 2, .2, 3.2, fp, [(-.5, .5, 0, 2.07)], t=.012)
            for s in (-1, 1):
                kiste(s * .56, .225, 0, .12, .04, 2.07, fw, .008)
            kiste(0, .225, 2.07, 1.24, .04, .13, fw, .008); kiste(0, .25, 2.2, 1.34, .1, .05, fw, .01)
    else:
        kiste(0, .3, 0, 1.4, .02, 2.4, mat('#2a2622', 1), 0)
    # Matte
    box(0, -.45, 0, .86, .5, .02, flausch('#a87f4c', '#6a4a2a', 40), .006); box(0, -.45, .0008, .76, .4, .0205, flausch('#4f7a48', '#2f4f2c', 40), .004); box(0, -.45, .0016, .7, .34, .0205, flausch('#b8905c', '#6f4f2e', 40), .004)
    r = random.Random(8)
    for i in range(30):
        ball(r.gauss(0, .45), r.uniform(-1.0, -.12), .003 if abs(i % 3) else .022, r.uniform(.003, .009), mat('#6a5038', 1), (1.3, 1, .4), sub=1)
    box(.05, -2.05, 0, .95, 1.9, .012, flausch('#a8483c', '#6e2a24', 26), .004); box(.05, -2.05, .001, .82, 1.76, .012, flausch('#e8c98a', '#b08c50', 26), .004); box(.05, -2.05, .002, .74, 1.68, .012, flausch('#a8483c', '#6e2a24', 26), .004)
    with grp('v'):
        bau(garderobe, .28, Y0, 0, 180)
        def spiegel():
            h = holz_('#8a5530', 'z', .4); cyl(0, -.02, -.24, .25, .03, h, rot=(90, 0, 0), bevel=.01, seg=48).scale = (.78, 1.25, 1); cyl(0, -.037, -.22, .22, .006, mat('#dfe8ea', .04, 1.), rot=(90, 0, 0), seg=48).scale = (.78, 1.25, 1)
        bau(spiegel, -.95, Y0, 1.6, 180)
    with grp('l'):
        for c, s, y, a in (('#c8372c', .82, -.3, 84), ('#4f7a48', 1., -.72, 96)):
            for q in (-1, 1):
                bau(lambda: stiefel(c, s=s), X0 + .25 + r.uniform(-.015, .015), y + q * .07, 0, a + q * 6)
        bau(lambda: zifferblatt(.15, holz_('#8a5530', 'z', .4)), X0, -.62, 1.62, 90)
        def kommode():
            w = anstrich('#c9824a', .42, .35, .7, '#e8d0a8', .2); a = holz_('#8a5530', 'x', .4); box(0, -.17, .08, .95, .32, .68, w, .012); box(0, -.175, .76, 1.0, .36, .03, a, .01)
            for s in (-1, 1):
                for z in (.12, .34, .55):
                    box(s * .235, -.335, z, .44, .018, .19, anstrich('#d8945c', .42), .008); tube([(s * .235 - .05, -.345, z + .1), (s * .235 - .04, -.365, z + .095), (s * .235 + .04, -.365, z + .095), (s * .235 + .05, -.345, z + .1)], .005, g)
            lampenschirm(-.32, -.17, .79, .13, .17, an=1.5); bau(lambda: zimmerpflanze(.42, '#5f8fb0', '#4f8a5a', 5), .3, -.17, .79); cyl(.02, -.2, .79, .08, .03, mat('#f2e2c0', .4), r2=.11, bevel=.006)
            for i in range(3):
                box(.0 + i * .02, -.2, .815 + i * .004, .05, .018, .004, metall('#c9ccd2', .35), .002, i * 50)
        bau(kommode, X0, -2.0, 0, 90); point(X0 + .3, -2.32, 1.2, 9, '#ffc27a', .08); bau(lambda: bild(0, 0, 0, .5, .38, 1), X0, -2.0, 1.55, 90); bau(lambda: fotokinder(.3, .24, 1), X0, -2.75, 1.6, 90); bau(lambda: bild(0, 0, 0, .3, .4, 3), X0, -1.3, 1.5, 90)
    with grp('r'):
        def heiz():
            m = anstrich('#f6efe0', .35, .2, .4)
            for i in range(9):
                box(-.36 + i * .09, -.07, .15, .068, .08, .5, m, .022)
            for z in (.2, .6):
                tube([(-.42, -.07, z), (.42, -.07, z)], .013, m)
            tube([(.42, -.07, .2), (.47, -.07, .2), (.47, -.07, 0)], .011, m)
        bau(heiz, X1, -1.75, 0, -90); bau(lambda: bild(0, 0, 0, .5, .4, 0), X1, -1.75, 1.45, -90); bau(lambda: fotokinder(.34, .28, 3), X1, -2.5, 1.55, -90)
        cyl(1.28, -.26, 0, .12, .46, metall('#4f6a5f', .5, matt=.5), r2=.13, bevel=.008)
        for i, (c, a) in enumerate((('#c8372c', 8), ('#2f3550', -9), ('#d99a2e', 3))):
            def schirm():
                cyl(0, 0, .02, .008, .56, mat(c, .9), r2=.04, seg=14); cyl(0, 0, .58, .04, .02, mat(c, .9), r2=.012, seg=14); cyl(0, 0, .6, .006, .16, metall()); tube([(math.cos(t) * .03 - .03, 0, .76 + math.sin(t) * .035) for t in [j / 8 * 3.6 for j in range(9)]], .009, holz_('#8a5530'))
            bau(schirm, 1.28 + .05 * math.cos(i * 2.1), -.26 + .05 * math.sin(i * 2.1), .03, i * 70, 1, (a, a * .6))
    lampe_decke(.0, -1.9, H, 1.2); point(0, -1.9, H - .45, 22, '#ffdcae', .12); flaechenlicht(0, -2.0, H - .06, 1.6, 2.4, 22, '#ffeed4', (0, -1.9, 0))
    flaechenlicht(.1, -.12, 2.2, 1., .4, 7, '#fff2dc', (.2, -2.6, 1.0))                                                    # Gesicht im Flur


# ================================================================ Draussen
def H_(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    f = ah.sm(4.7, 5.3, y) * (1 - ah.sm(37.6, 38.3, y)) * (1 - ah.sm(14, 14.6, np.abs(x)))
    d = .5 + .5 * np.cos(x / 1.25 * 6.2832 + .22 * ah.rau(x * .6, y * .6)); d = d ** .8
    e = -.05 + .035 * ah.rau(x * .7, y * .7) + .015 * ah.rau(x * 3, y * 3, 2)
    w = ah.sm(42, 120, y) * (7 + 5 * ah.rau(x * .012, y * .012, 5)) + ah.sm(24, 90, np.abs(x)) * 5
    return e * (1 - f) + f * (-.16 + .27 * d + .035 * ah.rau(x * 4.5, y * 4.5, 6) + .02 * ah.rau(x * 11, y * 11, 7)) + np.maximum(w, 0)


def feld(v):
    tr = v == 'd'; F_ = lambda x, y: ah.sm(4.8, 5.2, y) * (1 - ah.sm(37.8, 38.2, y)) * (1 - ah.sm(14.1, 14.5, np.abs(x)))
    def far(x, y, z):
        n = np.clip(ah.fbm(x * .4, y * .4, 3) * .9 + .5, 0, 1); m = np.clip(ah.fbm(x * 3, y * 3, 9) * .9 + .5, 0, 1)
        gr = ah.misch(ah.hexf('#c9b560' if tr else '#7ab54a'), ah.hexf('#b39a4c' if tr else '#5f9f3e'), n); weit = ah.sm(38, 120, y); gr = ah.misch(gr, ah.hexf('#d8c47c' if tr else '#9cc268'), weit * .7)
        q = np.sin(x * .09 + 2) + np.sin(y * .06 + x * .02); gr = ah.misch(gr, ah.hexf('#cda858' if tr else '#cfc268'), ((q > .7) & (y > 52)) * .6)
        e = ah.misch(ah.hexf('#c9a56a' if tr else '#7a5236'), ah.hexf('#b08a50' if tr else '#5f3d28'), m); e = ah.misch(e, ah.hexf('#8f6c40' if tr else '#452b1e'), np.clip(.35 - z * 3.2, 0, 1) * (z < .4))
        k = np.exp(-(x / .62) ** 6) * (y > 1.2) * (y < 5.1); gr = ah.misch(gr, ah.hexf('#cdb48a'), k * .9)
        return ah.misch(gr, e, F_(x, y))
    xs = np.concatenate([-np.geomspace(300, 15, 34), np.linspace(-14.6, 14.6, 300), np.geomspace(15, 300, 34)]); ys = np.concatenate([[-6, -2], np.linspace(.1, 14, 170), np.linspace(14.3, 39, 110), np.geomspace(40, 420, 46)])
    XX, YY = np.meshgrid(xs, ys); XX, YY = XX.ravel(), YY.ravel(); n = len(xs); i, j = np.meshgrid(np.arange(n - 1), np.arange(len(ys) - 1)); q = (j * n + i).ravel(); Z = H_(XX, YY)
    if tr:
        k = K('trocken'); a = k.n('Attribute', attribute_name='f').outputs['Color']; w_ = k.n('TexVoronoi', feature='DISTANCE_TO_EDGE'); w_.inputs['Scale'].default_value = 5.; k.l(k.n('NewGeometry').outputs['Position'], w_.inputs['Vector']); ri = k.rampe(w_.outputs[0], (.0, 1.), (.05, 0.))
        ri = k.r('MULTIPLY', ri, k.rampe(k.rauschen(1.2, 3), (.4, .3), (.6, 1.))); k.l(k.mix(k.r('MULTIPLY', ri, .55), k.mix(k.rampe(k.rauschen(8, 5), (.35, .25), (.65, 0.)), a, rgb('#6f5230')), rgb('#5a4026')), k.b.inputs['Base Color']); k.b.inputs['Roughness'].default_value = .97; E15._bump(k, k.r('SUBTRACT', k.rauschen(18, 5), k.r('MULTIPLY', ri, 1.5)), .7, .03); m = k.m
    else:
        m = ah.punktfarbe(.95, .3, 7., .7, 16.)
    o = ah.roh(np.stack([XX, YY, Z], 1), np.stack([q, q + 1, q + n + 1, q + n], 1), m, 4, 'feld', True); ah.farbe(o, far(XX, YY, Z))
    rng = np.random.default_rng(5); PP, NN, SS, BL, FR = [], [], [], [], []
    for r_ in range(-11, 12):
        x0 = r_ * 1.25
        for y0, y1, d, s in ((5.15, 13, 74, .15), (13, 24, 34, .2), (24, 37.6, 17, .28)):
            if abs(x0) > .75 * y1 + 3:
                continue
            if tr:
                m_ = int((y1 - y0) / .62); y = np.repeat(y0 + (np.arange(m_) + rng.uniform(-.2, .2, m_)) * .62, 6); x = x0 + np.repeat(rng.normal(0, .05, m_), 6) + rng.normal(0, .035, m_ * 6); y = y + rng.normal(0, .035, len(y)); h = rng.uniform(.035, .085, len(y)); sz = np.full(len(y), .062 * (1 if y0 < 13 else 1.3))
            else:
                m_ = int((y1 - y0) * d); y = rng.uniform(y0, y1, m_); buck = .5 + .5 * np.sin(y * 5.1 + r_ * 1.9 + .8 * np.sin(y * 1.7)); x = x0 + rng.normal(0, .23, m_); h = (.05 + (.34 * np.exp(-((x - x0) / .27) ** 2) * (.55 + .45 * buck)) * rng.uniform(.25, 1, m_) ** .6); sz = s * rng.uniform(.7, 1.25, m_)
            z = H_(x, y) + h; PP.append(np.stack([x, y, z], 1)); NN.append(np.stack([(x - x0) * 1.6, np.full(len(x), -.25), np.full(len(x), .9)], 1)); SS.append(sz)
            if y1 < 25 and not tr:
                u = rng.random(len(x)); BL.append(np.stack([x, y, z + .03], 1)[u < .035]); w = (u > .97) & (y < 14); FR.append(np.stack([x, y, z], 1)[w])
    cols = ('#c2a848', '#a98c3a', '#8f9a4a', '#b0813a') if tr else ('#4f9a3c', '#3f8434', '#66ad48', '#2f702e', '#7dbb55')
    blaetter(np.concatenate(PP), np.concatenate(NN), np.concatenate(SS), cols, 3, 'gurke', .62, .55)
    if not tr:
        for x, y, z in np.concatenate(BL)[:330]:                             # gelbe Bluetenbecher
            a = rng.uniform(0, 6.28); P_ = [(x, y, z - .02)] + [(x + math.cos(a + k * .628) * .034 * (1 if k % 2 else .55), y + math.sin(a + k * .628) * .034 * (1 if k % 2 else .55), z + .012 * (k % 2)) for k in range(10)]
            BLU.setdefault('v', []).append(P_)
        V = [p for P_ in BLU['v'] for p in P_]; Fc = [(11 * i, 11 * i + 1 + k, 11 * i + 1 + (k + 1) % 10) for i in range(len(BLU['v'])) for k in range(10)]; ah.netz(V, Fc, mat('#ffcf2e', .7))
        gm = K('gurke'); f = gm.rauschen(20, 3); gm.l(gm.mix(gm.rampe(f, (.4, 0.), (.6, 1.)), rgb('#2f6b2a'), rgb('#6a9f3e')), gm.b.inputs['Base Color']); gm.b.inputs['Roughness'].default_value = .42; E15._bump(gm, gm.rauschen(90, 2), .5, .004)
        rr = random.Random(9)
        for x, y, z in np.concatenate(FR)[:70]:
            r_ = round(x / 1.25) * 1.25; x = r_ + rr.choice((-1, 1)) * rr.uniform(.3, .42); l = rr.uniform(.09, .15); o = ball(x, y, float(H_(x, y)) + .03, .026, gm.m, (1, l / .026, 1), sub=3); o.rotation_euler = (rr.uniform(-.2, .2), 0, rr.uniform(-1, 1))
    # Gras vorn, Wegrand
    ho = lambda g, n: (np.where(g.random(n) < .5, -1, 1) * g.uniform(.66, 7, n), g.uniform(.6, 4.9, n))
    ah.halme(8000, ho, H_, ('#c9b25a', '#b09a48', '#dcc87c') if tr else ('#6fae44', '#5c9a3a', '#8cc454'), (.05, .16), 4, .008, 4); ah.halme(500, lambda g, n: (g.uniform(-15, 15, n), g.uniform(4.6, 5.0, n)), H_, ('#c9b25a', '#a8923e') if tr else ('#7cb84c', '#5c9a3a'), (.14, .34), 6, .009, 5)
    rr = random.Random(5); ah.steine([(rr.uniform(-.66, .66), rr.uniform(1.75, 4.9), -.045, rr.uniform(.012, .035)) for _ in range(170)], ['#d8c4a0', '#b5a48a', '#c9b08a'], 1, 4)


BLU = {}


def scheuche(tr):
    """Vogelscheuche: Kreuz aus Stangen, Karohemd, Strohhaende, Sackkopf ohne Gesicht (nur zwei Knoepfe), Strohhut."""
    from mathutils import noise as mn
    h = ah.holz('#8a6a4a', None, 'z', .95, .6); tube([(0, 0, -.3), (.02, 0, 1.0), (0, 0, 1.95)], .032, h); tube([(-.82, 0, 1.43), (0, -.01, 1.46), (.82, .02, 1.4)], .024, h)
    m = stoff('#b8483a', '#e9c98f', 2, .075); hm = K_stoff('#5a6f8f'); st = mat('#dcbb62', .95, noise=.3, noise_scale=20)
    def rumpf(u, q):
        a = u * 6.283; w = .23 + .05 * math.sin(q * 3) + .015 * math.sin(a * 5 + q * 3); return math.cos(a) * w, math.sin(a) * w * .62, 1.52 - q * .72 + .025 * math.sin(a * 4) * q
    tuch(rumpf, 40, 14, m)
    for s in (-1, 1):
        def arm(u, q, s=s):
            a = u * 6.283; r = .1 - .02 * q + .012 * math.sin(q * 14 + a); return s * (.12 + q * .52), math.cos(a) * r, 1.44 - .03 * q - .05 * q * q + math.sin(a) * r - .06 * max(0, -math.sin(a)) * q
        tuch(arm, 22, 12, m)
        rr = random.Random(5 + s); ah.rohre([[(s * .6, 0, 1.38), (s * (.78 + rr.uniform(0, .08)), rr.uniform(-.09, .09), 1.33 + rr.uniform(-.13, .09))] for _ in range(26)], .0045, st)
        def bein(u, q, s=s):
            a = u * 6.283; r = .105 + .01 * math.sin(q * 11); return s * .1 + math.cos(a) * r, math.sin(a) * r * .8, .86 - q * .55 + .03 * math.sin(a * 3) * q
        tuch(bein, 22, 10, hm); ah.rohre([[(s * .1 + rr.uniform(-.05, .05), rr.uniform(-.05, .05), .36), (s * .1 + rr.uniform(-.11, .11), rr.uniform(-.1, .1), .2 + rr.uniform(-.04, .06))] for _ in range(20)], .0045, st)
    box(.13, -.158, 1.1, .12, .01, .13, stoff('#e0b23c', '#fff3dc', 3, .02), .003, 4)
    sack = mat('#d9bf8c', .97, noise=.18, noise_scale=20, bump=.4); ball(0, 0, 1.74, .16, sack, (1, .92, 1.12), lumpy=.1); tube([(math.cos(t) * .085, math.sin(t) * .08, 1.575) for t in [k / 16 * 6.283 for k in range(16)]], .012, mat('#8a5a34', .95), True)
    for s in (-1, 1):
        cyl(s * .055, -.15, 1.755, .02, .012, mat('#3a3f55', .5), rot=(90, 0, 0), seg=16)
    tube([(-.05 + .1 * i / 6, -.146, 1.675 - .012 * math.sin(i / 6 * 3.14)) for i in range(7)], .004, mat('#6a4a34', .9))
    def krempe(u, q):
        a = u * 6.283; r = .1 + q * .2; return math.cos(a) * r, math.sin(a) * r, 1.87 - .07 * q * q + .03 * math.sin(a * 2 + 1) * q + .012 * mn.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, q * 4)))
    hu = mat('#e6c878', .95, noise=.3, noise_scale=30, bump=.6); tuch(krempe, 44, 6, hu); cyl(0, 0, 1.85, .135, .13, hu, r2=.1, bevel=.03); cyl(0, 0, 1.862, .138, .03, mat('#a8463c', .9))
    ah.rohre([[(math.cos(a) * .11, math.sin(a) * .1, 1.84), (math.cos(a) * .2, math.sin(a) * .18, 1.7 + .05 * math.sin(a * 5))] for a in np.linspace(.2, 2.9, 24)], .0045, st)


def hof(v):
    tr = v == 'd'; z = lambda x, y: float(H_(x, y))
    if not tr:
        kiste(0, .96, -.2, 1.9, 1.52, .2, fliesen(.38, .3, '#c9b8a0', '#b5a28a', '#8a7c6a', .5, .8, dreck=.4), .02)
        for s, c in ((-1, '#d9795c'), (1, '#c96a4c')):                       # Blumentoepfe neben der Tuer
            x = s * .8; cyl(x, .5, 0, .13, .26, mat(c, .9, noise=.12), r2=.18, bevel=.012); cyl(x, .5, .22, .19, .045, mat(c, .9), bevel=.01); cyl(x, .5, .25, .165, .01, mat('#4a3222', 1)); rng = np.random.default_rng(7 + s); w = kugelpunkte(rng, 170); w[:, 2] = np.abs(w[:, 2]); blaetter(w * (.24, .24, .22) + (x, .5, .3), w, np.full(170, .075), ('#5a9a40', '#6fb04c', '#4a8638'), 3)
            for q in kugelpunkte(rng, 26):
                ball(x + q[0] * .25, .5 + q[1] * .25, .32 + abs(q[2]) * .23, .034, mat('#e8486a' if s < 0 else '#ff9ac0', .8), (1, 1, .7), lumpy=.3, sub=2)
    bau(lambda: scheuche(tr), 1.95, 11.05, .06, -8, 1.08, (0, 3))
    ah.halme(2, lambda g, n: (g.uniform(1, 2, n), g.uniform(6, 7, n)), H_, ('#7cb84c',), (.1, .2)) if False else None
    r = random.Random(4); L = []
    for k in range(18):                                                     # Koppelzaun um das Feld
        x = -18 + k * 2.12
        for q in ((x, 39.5),):
            L.append((q[0], q[1], z(*q) - .2, .13, .13, 1.45, r.uniform(-9, 9), r.uniform(-3, 3), r.uniform(-3, 3)))
            for hh in (.4, .75, 1.08):
                L.append((q[0] + 1.06, q[1] - .08, z(q[0] + 1.06, q[1]) + hh, 2.16, .04, .11, 0, 0, r.uniform(-1.4, 1.4)))
    for s in (-1, 1):
        for k in range(17):
            y = 5 + k * 2.12; x = s * 16; L.append((x, y, z(x, y) - .2, .13, .13, 1.45, r.uniform(-9, 9), r.uniform(-3, 3), r.uniform(-3, 3)))
            for hh in (.4, .75, 1.08):
                L.append((x - s * .08, y + 1.06, z(x, y + 1.06) + hh, .04, 2.16, .11, 0, r.uniform(-1.4, 1.4), 0))
    ah.kisten(L, ah.holz('#b98f62', None, 'x', .9, .6), .008, 'zaun')
    gc = ('#a8a24e', '#b5a850', '#94944a') if tr else ('#5f9a44', '#70aa4e', '#4f8a40')
    for i in range(30):
        x = r.uniform(-90, 90); y = r.uniform(48, 105); q = r.uniform(2, 3.6); m = mat(gc[i % 3], 1, noise=.35, noise_scale=1.2, bump=.4); h = z(x, y); cyl(x, y, h - .4, .2, q, '#6a4f3a', r2=.12)
        for j in range(5):
            ball(x + r.uniform(-1.3, 1.3), y + r.uniform(-.8, .8), h + q * r.uniform(.95, 1.75), q * r.uniform(.4, .58), m, lumpy=.34, sub=4)
    bau(lambda: (house(0, 0, 9, 7, 3.6, '#c8604a', '#7a4a3a', 0, 1, 2, False), box(0, -3.55, 0, 2.6, .12, 2.7, anstrich('#7a3a2c', .6, .4), .02), [box(0, -3.63, .1, .1, .05, 3.4, '#f0e2c2', .01).__setattr__('rotation_euler', (0, s * .75, 0)) for s in (-1, 1)]), -13, 56, z(-13, 56) - .1, 12)
    for a, d, q, h, c in ((125, 300, 120, 40, 0), (100, 330, 130, 52, 1), (75, 320, 120, 44, 0), (52, 300, 110, 38, 1), (150, 280, 110, 36, 1), (30, 280, 100, 34, 0)):
        ball(math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d, -4, q, mat((('#c4b46c', '#b5a45e') if tr else ('#86b578', '#78a878'))[c], 1, noise=.2, noise_scale=.05), (1, 1, h / q), sub=5)


def bauen(v):
    start(17); BLU.clear()
    if v != 'b':
        feld(v); hof(v)
    if v != 'd':
        flur(v)
    if v == 'a':
        ah.himmel([(0, '#eaf4ea'), (.1, '#c4e2f2'), (.4, '#86c4ee'), (1, '#4f9fe0')], .78); ah.sonne(152, 40, 4.0, '#ffedc4', .7); dach(X0 - .3, X1 + .3, Y0 - .3, .12, H + .13)
        for s in (-1, 1):                                                    # Hausecken halten die Sonne vom Flur ab
            o = kiste(s * 3.6 + .07, .05, 0, 4.0, .1, 3, '#808080', 0); o.visible_camera = o.visible_diffuse = o.visible_glossy = False
        flaechenlicht(.0, 1.9, 1.7, 1.4, 1.2, 34, '#fff4dc', (.2, -1.6, 1.0)); cam, x = ((0, -3.4, 1.5), (.1, 2, 1.1), 24), .0
    elif v == 'd':
        ah.himmel([(0, '#f8ecc4'), (.1, '#f0e0b0'), (.35, '#a9d0e6'), (1, '#5fa6dc')], .62); ah.sonne(152, 46, 4.0, '#ffe3a4', .5); cam, x = ((0, 2.2, 1.6), (.2, 9, .7), 26), .0
    else:
        bl._world('#ece6da', '#ece6da', .42); flaechenlicht(0, -.12, 1.6, .36, .5, 9, '#e8f2ff', (0, -2.2, .2)); point(.3, -1.0, 2.1, 9, '#ffe6c2', .2); cam, x = ((-.5, -3.0, .6), (.05, -.2, .8), 26), .05
    welt_ohne_mis()
    ANK.update({'tuer': (0, 0, 0), 'harms': (0, .75, 0), 'du': (.3, -1.1, 0), 'du_brief': (.45, -.95, 0), 'schlitz': (0, -.034, SLZ17), 'klappe_scharnier': (0, -.034, SLZ17 + .043), 'matte': (0, -.45, .022), 'hand': (.55, 1.0, 1.15), 'gurke': (.1, 5.2, 1.1), 'korb': (1.05, 5.55, round(float(H_(1.05, 5.55)), 3)), 'scheuche': (1.95, 11.05, 0), 'feldmitte': (0, 12, 0)})
    fertig('e17_tuer', v, cam, x)


for v in ansicht('adb'):
    bauen(v)
