"""Folge 12, Kapitel 03 vierjahre und 27 einernicht: Papas Geburtstag im Garten. Fahrten b03_*, beide Kapitel nutzen sie.
Umbau nur hier: Torte und Muffins vom Tisch (der Kuchen steht im Schrank), dichter Lattenzaun bei y = 3.8, dahinter der Gehweg der Nachbarn, Hecke weiter hinten, Tafel naeher.
Orte: DU (-.5, -.2), Papa (2.1, .85), Nachbarn hinter dem Zaun bei y = 4.25."""
if ANSICHT == 'a' and any(_w.startswith('b03') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    bpy.context.view_layer.update()

    def _mass(o):
        q = [o.matrix_world @ Vector(c) for c in o.bound_box]
        a, b = [min(v[i] for v in q) for i in range(3)], [max(v[i] for v in q) for i in range(3)]
        return [(x + y) / 2 for x, y in zip(a, b)], [y - x for x, y in zip(a, b)]
    for _o in [o for o in bpy.context.scene.objects if o.type in ('MESH', 'CURVE')]:
        (_x, _y, _z), (_a, _b, _c) = _mass(_o)
        if max(_a, _b) > 10:
            continue
        if 1.6 < _x < 2.4 and 2.75 < _y < 3.45 and _z > .755 and _c < .6 and _a < .7:         # Torte
            bpy.data.objects.remove(_o); continue
        if 2.45 < _x < 2.9 and 2.9 < _y < 3.35 and .87 < _z < 1.05 and _a < .15:               # Muffins (Platte bleibt leer)
            bpy.data.objects.remove(_o); continue
        if 2.75 < _x < 3.6 and 2.7 < _y < 3.2 and _z > .68 and (_c > .5 or _z > 1.3):          # Ballons genau hinter Papas Kopf
            bpy.data.objects.remove(_o); continue
        if 4.3 < _y < 6.3 and abs(_x) < 9.5 and _z < 1.9 and _b < 1.5:                       # Beet nach vorn an den Zaun, Hecke auf die andere Strassenseite
            _o.location.y += -1.2 if (_a > 8 or (_o.data.name[:2] in ('bl', 'st') and _y < 5.05)) else 2.6
            continue
        if .4 < _x < 4.2 and 2.0 < _y < 4.3 and _z < 2.5 and _a < 2.8 and not (_c < .012) and not _o.data.name.startswith(('bl', 'st')):
            _o.location.y -= .9                                                              # Tafel, Stuehle, Ballons, Geschenke
    for _i, _x in enumerate((1.35, 1.95, 2.3)):                                              # leere Teller, in der Mitte eine leere Kuchenplatte
        cyl(_x, 2.0, .76, .11, .012, mat(['#dff1ff', '#fff6e6', '#ffd0df'][_i], .4), r2=.13, bevel=.004)
    cyl(1.95, 2.3, .76, .05, .07, mat('#dff1ff', .3), seg=24); cyl(1.95, 2.3, .83, .24, .02, mat('#dff1ff', .3), r2=.26, bevel=.006)
    lattenzaun(-9, 9, 3.8, 1.08, dx=.128)
    box(0, 3.88, .03, 18.2, .02, .93, mat('#2c5233', .95), .002)                                # dunkelgruene Flaeche hinter den Latten: nichts blitzt durch
    box(0, 4.95, -.02, 24, 2.1, .06, mat('#dcc6a4', .9, noise=.12, noise_scale=4), .01)
    box(0, 6.1, -.02, 24, .16, .1, '#c3c1c4', .02)

    def B3(id, *S, **k):
        _f = '--final' in sys.argv
        fahrt('garten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if _f else 0, 'samples': 7 if _f else 3, **k})
    B3('b03_tot', ((-1.6, -5.1, 1.35), (.45, .8, 1.15), 30), ((-.8, -4.8, 1.25), (.5, .8, 1.12), 30))
    B3('b03_du', ((-1.0, -3.15, .8), (-.42, -.2, 1.02), 30), ((-.75, -2.75, .8), (-.42, -.2, 1.02), 30))
    B3('b03_tief', ((-1.45, -4.4, .55), (.1, 0, 1.28), 28), ((-.8, -4.1, .55), (.2, 0, 1.28), 28))
    B3('b03_zaun', ((-2.0, 1.55, 1.32), (-1.2, 4.2, 1.36), 33), ((-1.8, 1.7, 1.31), (-1.2, 4.2, 1.36), 33), ((-1.6, 1.85, 1.3), (-1.2, 4.2, 1.36), 33))
    B3('b03_koepfe', ((-2.25, 1.35, 1.36), (-2.1, 4.2, 1.3), 30), ((-1.62, 1.25, 1.36), (-.97, 4.2, 1.3), 30), ((-.98, 1.13, 1.37), (.2, 4.2, 1.3), 30), ((-.35, 1.0, 1.38), (1.5, 4.2, 1.3), 30))
    B3('b03_nah', ((-1.2, -2.95, .92), (-.48, -.2, 1.02), 34), ((-1.05, -2.5, .9), (-.48, -.2, .99), 34))
    B3('b03_heul', ((-1.55, -3.95, .75), (-.38, -.2, 1.4), 29), ((-1.42, -3.55, .8), (-.42, -.2, 1.32), 30), ((-1.28, -3.15, .85), (-.45, -.2, 1.2), 30))
    B3('b03_re', ((1.55, -3.1, .75), (-.55, 0, 1.22), 28), ((1.15, -2.85, .75), (-.55, 0, 1.22), 28))
    B3('b03_papa', ((.95, -1.75, 1.3), (2.12, .85, 1.45), 33), ((1.2, -1.15, 1.42), (2.1, .85, 1.53), 35))
    B3('b03_schuhe', ((.6, -1.75, 1.15), (-.4, -.2, .28), 32), ((.4, -1.45, 1.0), (-.45, -.2, .16), 34))
    B3('b03_knie', ((-.25, -2.95, .9), (-.05, -.15, 1.06), 34), ((0, -2.65, .9), (-.05, -.15, 1.0), 34))
    B3('b03_abg', ((.78, -2.45, 1.0), (-.33, -.2, .92), 36), ((.64, -2.2, .98), (-.36, -.2, .92), 36))
    B3('b03_hand', ((-.5, -2.7, .92), (-.08, -.15, .9), 34), ((-.28, -2.4, .88), (-.08, -.15, .87), 34))
