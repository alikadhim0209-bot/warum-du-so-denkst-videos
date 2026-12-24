"""Kamerafahrten auf dem Marktplatz (Version 2). Kapitel "stadtfest" (a1, a2 ...) und "tragen" (at1, at2 ...).
Alles laeuft in Ansicht a (die Kulisse ist in allen Ansichten dieselbe): python3 sets/markt.py --view a --fahrt a1,a2 [--final]
Platz z = 0, Bergstrasse steigt ab y = 12 (Hoehe H(y)), Brunnenplatz oben ZTOP. Buehne (-7, 4.4) um 24 Grad gedreht, Karussell (6.1, 2.6)."""
from mathutils import Matrix as _M
if ANSICHT == 'a':
    _will = sys.argv[sys.argv.index('--fahrt') + 1].split(',')

    def L(id, *P, licht=None, laster=None, ohne=(), exposure=None, **k):
        """licht = (Hoehe, Richtung, Fuelllicht, Richtung), laster = 'oben' | 'unten' | None, ohne = Gruppen, die fehlen"""
        if 'alle' not in _will and id not in _will:
            return
        l = licht or (46, -34, 0, 0)
        sonne(l[0], l[1]); fuell(l[2], l[3]); stelle(laster); weg(*ohne)
        fahrt('markt', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], exposure=.1 if exposure is None else exposure, **{'flicken': 0, **k})
        da(*ohne)

    # Karussell: Pferde und Stangen raus, sie drehen sich als Figuren (shots3d/_markt3.js)
    for _o in G_KAR.obs[-16:]:
        _o.hide_render = True

    # ---------- Getraenkelaster, Front nach -y, Ursprung = Boden unter der Stossstange, 2.4 x 6 x 3 m ----------
    with At() as G_LASTER:
        _g, _g2, _w, _ch, _dk = mat('#3fae6a', .45), mat('#59c283', .5), mat('#fff6e6', .5), mat('#dfe4ee', .35, .3), mat('#2f3150', .7)
        box(0, 4.05, .62, 2.4, 3.9, 2.45, _g, .06)                                   # Koffer
        box(0, 4.05, .62, 2.44, 3.94, .5, _w, .04); box(0, 4.05, 2.86, 2.46, 3.96, .1, _g2, .03)
        for _s in (-1, 1):
            text('LIMO', _s * 1.235, 4.05, 2.05, 1.15, mat('#ffe14d', .5), rot=(90, 0, 90 * _s), extrude=.02)
            box(_s * 1.21, 4.05, 1.18, .03, 3.6, .1, mat('#ffe14d', .5), .01)
        box(0, 1.0, .5, 2.25, 1.9, 1.05, _w, .12); box(0, 1.12, 1.45, 2.2, 1.66, 1.25, _g, .16)      # Fuehrerhaus
        box(0, .27, 1.62, 1.86, .06, .82, mat('#8fc4e6', .15, emit=.12), .05)                     # Frontscheibe
        for _s in (-1, 1):
            box(_s * 1.09, 1.05, 1.62, .06, 1.0, .74, mat('#8fc4e6', .15, emit=.12), .05)
            box(_s * 1.13, 1.0, 1.25, .03, .22, .06, _dk, .01)
            cyl(_s * .82, .04, .86, .17, .1, _ch, rot=(90, 0, 0), bevel=.02).location.z = .9
            cyl(_s * .82, 0, .86, .13, .06, mat('#fff1b0', .3, emit=.8), rot=(90, 0, 0)).location.z = .9
            box(_s * 1.32, .5, 1.6, .22, .08, .42, _dk, .03)
            for _y in (1.15, 4.9):
                cyl(_s * 1.0, _y, .48, .48, .36, _dk, rot=(0, 90, 0), bevel=.05).location = (_s * 1.02, _y, .48)
                cyl(_s * 1.0, _y, .48, .27, .4, _ch, rot=(0, 90, 0), bevel=.02).location = (_s * 1.02, _y, .48)
                cyl(_s * 1.0, _y, .48, .09, .44, mat('#ffe14d', .4), rot=(0, 90, 0)).location = (_s * 1.02, _y, .48)
        box(0, .02, .72, .8, .08, .34, _dk, .04)
        for _i in range(5):
            box(-.3 + _i * .15, -.03, .77, .05, .04, .24, _ch, .01)
        box(0, -.02, .36, 2.36, .22, .26, _ch, .05); box(0, 6.02, .42, 2.3, .16, .2, _ch, .04)
        box(0, .75, 2.72, 1.5, .2, .42, mat('#ffe14d', .5), .08); text('LIMO', 0, .64, 2.93, .36, _g, extrude=.012)
        # Heck: offen, Tueren aufgeklappt, Kisten innen
        box(0, 5.995, .75, 2.0, .05, 1.98, mat('#24304a', .9), .02)
        for _s in (-1, 1):
            box(_s * 1.36, 6.42, .74, .08, .95, 2.1, _g2, .03)
            box(_s * 1.0, 6.05, .52, .22, .06, .12, mat('#ff4a4a', .4, emit=.5), .02)
        for _i in range(3):
            for _j in range(2):
                box(-.62 + _i * .62, 6.05, .78 + _j * .4, .54, .3, .34, mat('#ffd23e', .6), .03)
                for _k in range(4):
                    cyl(-.8 + _i * .62 + _k * .12, 6.05, 1.1 + _j * .4, .04, .1, mat('#e8453c', .4), seg=12)
    _basis = [(_o, _o.matrix_basis.copy()) for _o in G_LASTER.obs]

    def stelle(wo):
        x, y = {'oben': (-.55, 27.6), 'unten': (0, 10.6)}.get(wo, (0, 0))
        z0, z1 = H(y + 1.1), H(y + 4.9)
        a = math.atan2(z1 - z0, 3.8)
        m = _M.Translation((x, y, z0 - 1.1 * math.tan(a) - .07)) @ _M.Rotation(a, 4, 'X')
        for o, b in _basis:
            o.matrix_basis = m @ b
            o.hide_render = not wo
        bpy.context.view_layer.update()

    SCH = (52, -97, .95, 165)          # oben am Brunnen: Schatten der Linde, Fuelllicht
    Z = ZTOP
    # ================= Kapitel "stadtfest" (shots3d/12_stadtfest.js) =================
    L('a1', ((-2.6, -13.6, 2.7), (.3, 1.5, 1.5), 26), ((-1.0, -12.7, 2.2), (.3, 1.5, 1.7), 26))                              # Totale
    L('a2', ((-3.4, -2.6, 1.25), (-7.0, 3.9, 1.9), 29), ((-4.7, -2.3, 1.2), (-7.0, 3.9, 1.85), 29), exposure=.4)              # Buehne, tief schraeg
    L('a3', ((2.4, -2.6, 1.5), (6.0, 2.6, 1.7), 27), ((3.5, -3.1, 1.35), (6.0, 2.6, 1.7), 27), exposure=.25)                   # Karussell
    L('a4', ((-1.5, -10.0, 1.5), (.35, -3, 1.45), 32), ((-.7, -10.1, 1.45), (.35, -3, 1.45), 32))                              # DU und Jule, dahinter die Strasse
    L('a5', ((.2, -7.2, 1.7), (6.6, -15.2, 1.6), 28), ((.8, -7.9, 1.6), (6.4, -15.2, 1.4), 28), licht=(44, -122, 0, 0), ohne=(G_WIMPEL3,))   # Huepfburg
    L('a6', ((-3.2, 41.6, Z + 1.9), (-.1, 33.5, Z + .8), 28), ((-1.9, 42.3, Z + 1.9), (-.2, 33.5, Z + .8), 28), licht=SCH, laster='oben')      # Brunnen, Laster dahinter
    L('a7', ((1.1, 41.2, Z + 1.25), (-.35, 36, Z + .98), 32), ((.5, 41.3, Z + 1.2), (-.3, 36, Z + .98), 32), licht=SCH, laster='oben')          # Opa nah
    L('a8', ((-1.1, 35.6, Z + 1.35), (-.1, 39.6, Z + .62), 30), ((-.65, 35.55, Z + 1.25), (-.12, 39.6, Z + .62), 30), licht=(44, 160, .5, -20))  # von hinten: Kruecken
    L('a9', ((-2.7, 20.6, H(20.6) + .45), (3, 19.6, H(19.6) + .62), 30), licht=(48, -60, .5, -90))                                              # quer zur Strasse: Rad
    L('a10', ((1.7, 1.0, 1.15), (-.2, 12, 1.9), 30), ((.8, .6, 1.3), (-.2, 12, 1.9), 30))                                       # die Strasse hinauf
    L('a11', ((-.9, -9.4, .3), (-.2, -5, .42), 34), ((-.6, -9.1, .3), (-.2, -5, .42), 34))                                      # Schuhe, knapp ueber dem Pflaster
    L('a12', ((-2.6, 41.9, Z + 1.9), (-.12, 33.5, Z + .8), 28), ((-1.9, 42.3, Z + 1.9), (-.2, 33.5, Z + .8), 28), licht=SCH)     # wie a6 ohne Laster (er rollt als Figur)
    L('a13', ((-2.9, 36.3, Z + .5), (-.7, 32, Z + 1.05), 28), licht=SCH, laster='oben')                                          # tief am Heck: 11 t
    L('a14', ((-3.6, 38.2, Z + 1.4), (-1.7, 34.4, Z + 1.2), 32), ((-3.2, 38.4, Z + 1.4), (-1.75, 34.4, Z + 1.2), 32), licht=SCH, laster='oben')  # Fahrer
    L('a15', ((-.55, 29.2, H(29.2) + 2.0), (-.2, 8, .6), 26), licht=(48, -60, .5, -90))                                          # aus dem Fuehrerhaus
    L('a16', ((.75, -4.7, 1.5), (-.25, -8.6, 1.33), 32), ((.4, -5.1, 1.45), (-.3, -8.6, 1.33), 32), licht=(46, 160, .3, 20))    # Gegenrichtung: DU von vorn
    L('a17', ((-5.7, .75, 1.75), (-7.1, 3.6, 1.72), 31), exposure=.8)                                                            # Akkordeon nah
    # ================= Kapitel "tragen" (shots3d/13_tragen.js) =================
    HK = (G_KAR, BUD['brezel'], BUD['obst'], G_OST, G_WIMPEL2, G_WIMPEL3)
    L('at1', ((-3.3, -8.9, 1.75), (.2, 6, 1.6), 27), ((-1.6, -8.4, 1.65), (.3, 6, 1.6), 27), ((.1, -8.2, 1.6), (.3, 6, 1.6), 27), laster='unten')     # Totale, Fahrt an der stehenden Menge entlang
    L('at2', ((5.3, 8.3, 1.45), (.75, 11.6, 1.2), 30), ((4.3, 7.7, 1.4), (.75, 11.6, 1.2), 30), laster='unten')        # Laster schraeg: Rad, Fenster
    L('at3', ((-2.6, 5.9, 1.25), (.25, 10.4, 1.2), 32), ((-1.7, 5.6, 1.3), (.25, 10.4, 1.2), 32), laster='unten')      # Laster von vorn
    L('at4', ((1.9, 8.75, .3), (-.05, 9.9, .42), 34), laster='unten')                                                    # Schuh, knapp ueber dem Pflaster
    L('at5', ((-3.6, -2.0, 1.4), (-.7, 2.4, 1.15), 31), ((-2.7, -2.5, 1.45), (-.6, 2.4, 1.15), 31), laster='unten')    # mitten in der Menge
    L('at6', ((-1.9, -11.3, 1.4), (-.1, -5.5, 1.15), 32), ((-1.0, -11.5, 1.35), (0, -5.5, 1.15), 32), laster='unten')  # Jule
    L('at7', ((3.5, -2.9, 1.65), (11.2, .3, 1.0), 26), ((4.8, -1.5, 1.6), (11.2, .5, 1.0), 26), licht=(38, -78, 0, 0), ohne=HK)   # Hecke
    L('at8', ((-2.0, -12.9, 1.4), (.1, -16.6, 1.35), 30), licht=(44, -160, .3, 0))                                        # Limobude
    L('at9', ((.05, -10.2, .34), (.05, -6, .55), 34), laster='unten')                                                    # die Fuesse, hinten der Laster
    L('at10', ((7.0, 2.9, 1.5), (11.3, 2.2, 1.0), 28), licht=(38, -78, 0, 0), ohne=HK)                                   # Hecke nah, Nr. 1-3
    L('at11', ((7.0, -.6, 1.5), (11.3, .2, 1.0), 28), licht=(38, -78, 0, 0), ohne=HK)                                    # Hecke nah, Nr. 5-6
