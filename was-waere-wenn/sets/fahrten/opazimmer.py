"""Kamerafahrten in Opas Zimmer (Version 2). Raum: x -3.15..3.15, y -3.7..2.2, z 0..2.8.
Schrank hinten links, Kommode Mitte, Sessel hinten rechts. Freie Flaeche: Teppich um (.35, .25), Halbachsen 1.75 x .98."""
if ANSICHT == 'a':
    # Schraeg durch den Raum: von rechts vorn nach links, dabei leicht heran (Totale, 1,2 m)
    fahrt('opazimmer', 'f1', [{'pos': (2.15, -3.0, 1.5), 'ziel': (-.25, .75, .98), 'linse': 27},
                              {'pos': (1.05, -2.75, 1.38), 'ziel': (-.2, .75, .98), 'linse': 27}])
    # Blick zurueck in den Raum (ueber Opas Schulter Richtung Tuer): braucht die vierte Wand
    gegenwand(-3.6, 6.3, 2.8, mat('#8dbfae', noise=.05, noise_scale=1.5), sockel=mat('#b5743c', .55, wood=True), sockelh=.84, leiste=mat('#a8683a', .55, wood=True),
              tuer=(-1.2, mat('#c27a3f', .55, wood=True)), bilder=[(.7, 1.45, .62, .5, '#c4dbe0'), (1.6, 1.6, .42, .52, '#efd2a0')])
    fahrt('opazimmer', 'f2', [{'pos': (1.45, 1.5, 1.7), 'ziel': (-.75, -2.0, .85), 'linse': 24},
                              {'pos': (1.05, 1.6, 1.62), 'ziel': (-.75, -2.0, .85), 'linse': 24}])
    # Von oben (Lampenblick) langsam herab
    fahrt('opazimmer', 'f3', [{'pos': (-1.9, -2.6, 2.6), 'ziel': (.35, .5, .3), 'linse': 28},
                              {'pos': (-1.7, -2.2, 2.35), 'ziel': (.35, .5, .35), 'linse': 28}])
    # Gegenwand schmuecken: gleiche Tapete wie im Raum, Landschaften in den Rahmen (ohne Schatten, Licht bleibt gleich)
    def _still(o):
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        return o
    for _j in range(7):
        for _i in range(23):
            _u, _z = -RW + .1 + (_i + (_j % 2) / 2) * .27, 1.0 + _j * .2322
            if _u > RW - .06 or -1.8 < _u < -.6 and _z < 2.25 or .35 < _u < 1.05 and _z < 2.02 or 1.35 < _u < 1.85 and 1.5 < _z < 2.2:
                continue
            if (_i + _j // 2) % 2:
                _still(copy(R0, _u, -3.597, _z))
            else:
                for _k in range(5):
                    _still(copy(P0, _u + .045 * math.sin(math.radians(_k * 72)), -3.597, _z + .045 * math.cos(math.radians(_k * 72)), (0, _k * 72, 0)))
                _still(copy(D0, _u, -3.594, _z, (90, 0, 0)))
    for _x, _z, _w, _h, _c in ((.7, 1.49, .54, .42, '#5f9f6a'), (1.6, 1.64, .34, .44, '#4f8fc0')):
        _still(prism([(-_w * .48, 0), (_w * .48, 0), (_w * .3, _h * .3), (_w * .1, _h * .16), (-_w * .16, _h * .5)], .008, mat(_c, .9), (_x, -3.532, _z + .01)))
        _still(ball(_x + _w * .26, -3.532, _z + _h * .76, .045, '#ffe28a', (1, .12, 1), sub=2))
    # ---------- Licht und Moebel fuer das Kapitel "opa" (nur in Fahrten, die alten Standbilder bleiben) ----------
    # heller: mehr Umgebungslicht, helleres und etwas kuehleres Holz, matte Dielen, Sonnenfleck durchs Fenster
    _world('#fff7ea', '#fff4e2', .62)
    bpy.context.scene.view_settings.exposure = .24
    for _k, _m in list(_mats.items()):
        if len(_k) == 10 and _k[9]:
            _nt = _m.node_tree
            _b = next(n for n in _nt.nodes if n.type == 'BSDF_PRINCIPLED')
            _l = _b.inputs['Base Color'].links
            if _l:
                _q = _l[0].from_socket
                _h = _nt.nodes.new('ShaderNodeHueSaturation')
                _h.inputs['Saturation'].default_value, _h.inputs['Value'].default_value = .9, 1.3
                _nt.links.new(_q, _h.inputs['Color'])
                _nt.links.new(_h.outputs['Color'], _b.inputs['Base Color'])
            if _k[0] in ('#a9653a', '#9c5c34', '#b06d40', '#a26238'):      # Dielen: kein Glanz, sonst bleichen sie im Gegenlicht aus
                _b.inputs['Roughness'].default_value = .85
                _b.inputs['Specular IOR Level'].default_value = .12
    for _o in bpy.context.scene.objects:                                   # was draussen steht, darf die Fenstersonne nicht verdecken
        if _o.type == 'MESH' and _o.location.y > 3.2:
            _o.visible_shadow = False
    _d = bpy.data.lights.new('fenstersonne', 'SPOT')
    _d.energy, _d.color, _d.spot_size, _d.spot_blend, _d.shadow_soft_size = 5200, rgb('#ffe3ac')[:3], math.radians(34), .1, .05
    _o = bpy.data.objects.new('fenstersonne', _d)
    _o.location = (3.25, 5.5, 4.55)
    _o.rotation_euler = (Vector((1.98, 2.2, 1.6)) - Vector(_o.location)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(_o)
    # Seitenwaende bis nach vorn tapezieren und taefeln (die Totale endete bei y = -2)
    for _j in range(8):
        for _i in range(15, 21):
            _u = YB - .12 - (_i + (_j % 2) / 2) * S
            if _u > -3.5:
                for _s in (-1, 1):
                    motif(_s, _u, 1.0 + _j * S * .86, (_i + _j // 2) % 2)
    for _i in range(12, 19):
        for _s in (-1, 1):
            box(_s * (RW - .026), YB - .3 - _i * .3, .14, .02, .025, .7, woodv('#a8683a'), .006)
    # vierte Wand einrichten: Anrichte mit Kram, Standuhr, Garderobe, Pflanze
    with cap() as _c:
        box(1.2, -3.36, .1, 1.35, .4, .74, KM, .02); box(1.2, -3.35, .84, 1.43, .46, .045, mat(W2, .5, wood=True), .015)
        for _i in range(3):
            box(.76 + _i * .44, -3.15, .16, .4, .03, .62, KV, .014); ball(.76 + _i * .44 + .13, -3.125, .5, .024, BRASS, sub=3)
        box(1.2, -3.33, .885, .9, .36, .006, mat('#fbefd8', .95), 0)
        for _i, (_x, _h, _q) in enumerate(((.72, .3, '#4f8fc0'), (.8, .27, '#d9573f'), (.87, .32, '#f3c24a'), (.94, .28, '#4f8a5a'), (1.01, .3, '#8a3f6a'))):
            box(_x, -3.36, .885, .06, .2, _h, mat(_q, .8), .006)
        cyl(1.35, -3.33, .885, .07, .16, mat('#e88a5a', .5), r2=.1, bevel=.01)
        for _i in range(9):
            _a = _i * .7; ball(1.35 + .1 * math.cos(_a), -3.33 + .07 * math.sin(_a), 1.12 + .05 * (_i % 3), .055, mat(('#ff7a8a', '#ffd23e', '#fff6e8')[_i % 3], .8), sub=2, lumpy=.15)
        cyl(1.7, -3.33, .885, .05, .035, BRASS); cyl(1.7, -3.33, .92, .016, .2, BRASS); cyl(1.7, -3.33, 1.1, .13, .17, mat('#ffd98a', .9, emit=.7), r2=.08)
        # Garderobe links der Tuer (im Blick zurueck rechts)
        box(-2.35, -3.52, 1.55, 1.0, .05, .16, mat(W3, .55, wood=True), .012)
        for _i in range(4):
            ball(-2.7 + _i * .24, -3.45, 1.6, .026, BRASS, sub=2)
        for _x, _q in ((-2.7, '#4f8fc0'), (-2.22, '#d9a23e')):
            _o = cyl(_x, -3.43, .72, .17, .84, mat(_q, .95, noise=.1), r2=.08, seg=24); _o.scale = (1, .5, 1)
        cyl(-1.96, -3.4, 1.42, .14, .014, mat('#7d8f9c', .95), bevel=.004); cyl(-1.96, -3.4, 1.42, .085, .1, mat('#7d8f9c', .95), r2=.075)
        cyl(-2.95, -3.35, 0, .11, .42, mat('#4f8a5a', .6), r2=.13, bevel=.01); tube([(-2.95, -3.35, .1), (-2.9, -3.33, .8), (-2.86, -3.33, .86)], .016, '#7a4526')
        # Fussmatte
        box(-1.2, -3.1, 0, .9, .5, .02, mat('#4f8fc0', 1, noise=.2, noise_scale=30), .008)
        group(lambda: plant(0, 0, 1.15, '#e2ab3c'), 2.6, -3.15)
    for _o in _c.o:
        _o.visible_shadow = True
    with cap() as _c:                                                      # Standuhr, wirft keinen langen Schatten in den Raum
        box(-.28, -3.42, 0, .46, .3, .5, KM, .02); box(-.28, -3.42, .5, .36, .24, 1.05, KV, .015); box(-.28, -3.42, 1.55, .48, .3, .5, KM, .02)
        prism([(-.26, 0), (.26, 0), (0, .16)], .28, mat(W3, .5, wood=True), (-.28, -3.42, 2.05), bevel=.01)
        cyl(-.28, -3.26, 1.8, .18, .02, BRASS, rot=(90, 0, 0), seg=40); cyl(-.28, -3.25, 1.8, .155, .02, mat('#fff6e0', .5), rot=(90, 0, 0), seg=40)
        box(-.28, -3.235, 1.8, .014, .008, .11, '#2b2a4a', .002); _q = box(-.24, -3.235, 1.77, .08, .008, .014, '#2b2a4a', .002)
        box(-.28, -3.29, .62, .24, .02, .8, mat('#5a3a24', .5), .01); cyl(-.28, -3.27, .85, .07, .02, BRASS, rot=(90, 0, 0)); box(-.28, -3.275, .85, .012, .01, .5, BRASS, .002)
    for _o in _c.o:
        _still(_o)
        _o.visible_diffuse = True

    # ---------- Kapitel "opa" (shots3d/03_opa.js), Reihenfolge = Einstellung ----------
    def L(id, *P, **k):
        fahrt('opazimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 0, **k})
    _will = sys.argv[sys.argv.index('--fahrt') + 1]
    if _will == 'alle' or 'o1' in _will.split(','):                        # Vordergrundpflanze nur fuer die lange Fahrt daran vorbei
        with cap() as _c:
            cyl(2.27, -1.78, 0, .17, .55, mat('#c98748', .6, wood=True), r2=.2, bevel=.012)
            group(lambda: plant(0, 0, .95, '#4f8fc0'), 2.27, -1.78, .55)
        L('o1', ((2.95, -2.6, 1.12), (.0, .55, .98), 28), ((2.2, -2.75, 1.36), (.0, .5, .96), 28), ((1.45, -2.75, 1.55), (.02, .5, .94), 28), **({'flicken': 9} if '--final' in sys.argv else {}))      # lange Fahrt, an der Pflanze vorbei
        for _o in _c.o:
            bpy.data.objects.remove(_o)
    L('o2', ((-.42, -1.0, .36), (.42, .3, .3), 42), ((-.3, -1.06, .35), (.45, .3, .3), 42))             # tief: Fussstuetzen, sonst nichts
    L('o3', ((1.95, -.95, 1.42), (-.3, .2, .95), 30), ((1.75, -1.05, 1.35), (-.3, .2, .92), 30))        # ueber Opas Schulter auf DU
    L('o4', ((-1.05, -1.85, 2.1), (.6, .4, .74), 27), ((-.8, -1.65, 2.0), (.62, .4, .74), 27))         # von oben: suchen
    L('o5', ((1.75, -1.75, 1.3), (-.15, .5, 1.12), 31), ((1.5, -1.65, 1.3), (-.15, .5, 1.12), 31))      # Opa nah, Schrank hinten
    L('o6', ((-2.05, -1.75, 1.36), (.95, .9, 1.0), 28), ((-1.05, -2.15, 1.42), (.98, .9, 1.0), 28))        # von hinten zum Fenster, seitlich
    L('o7', ((.05, -.95, 1.45), (-1.02, 1.8, .82), 29), ((-.55, -.15, 1.08), (-1.02, 1.8, .7), 29))     # auf die Prothese zu
    L('o8', ((-1.3, 1.5, 1.12), (-.2, -1.2, .86), 25), ((-1.18, 1.42, 1.1), (-.2, -1.2, .86), 25))        # aus dem Schrank heraus: DU von vorn, Opa hinten
    L('o9', ((-2.05, -.45, 1.0), (-.8, 1.4, .78), 29), ((-1.85, -.52, .97), (-.8, 1.4, .78), 29))        # Kruecken, DU im Halbprofil
    L('o10', ((-1.2, -1.35, 1.3), (.24, .6, 1.1), 30), ((-.95, -1.25, 1.3), (.32, .6, 1.12), 30))         # Opa nah, Sessel hinten
    L('o11', ((-1.5, -2.7, 2.3), (-.12, .55, .82), 28), ((-1.15, -2.6, 2.2), (-.1, .55, .82), 28))       # Familie von oben
    L('o12', ((.55, -2.62, 1.15), (.08, .6, .98), 28), ((.3, -2.56, 1.15), (.08, .6, .98), 28))           # Opa im Profil, Familie hinten
# ---------- Folge 15 "Montag", Kapitel 04 opa: Fruehstueck an Opas Bett (Ansicht f) ----------
if ANSICHT == 'f':
    from e11_ahilfe import fahrten
    _P = [(FTX + .5, FTY + .62, 0, 1.3, -90, '#4c9a55'), (FTX - .84, FTY, 0, 1.5, 0, '#e2557a')]
    fahrten('opazimmer', {
        # beginnt nah an den Stiefeln, faehrt zurueck: Bett und Tisch
        'd_bett': ([((-.62, -1.9, 1.0), (-.16, 0, .86), 50), ((-.55, -2.7, 1.3), (-.2, .1, .78), 34), ((-.25, -3.4, 1.5), (-.22, .1, .8), 26)], _P),
        # am Tisch, Stiefel rechts im Bild
        'd_tisch': ([((-.85, -2.7, 1.36), (-.92, .1, .88), 28), ((-.85, -2.4, 1.32), (-.88, .1, .89), 28)], _P)})
