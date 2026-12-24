"""Kamerafahrten klasse (Version 2). a = Blick zur Tafel, b = Pult mit Rueckwand."""
# ---------- Kapitel "schule" (shots3d/07_schule.js), Fahrten cs* ----------
def Q(id, *S, **k):
    fahrt('klasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
if ANSICHT == 'a':
    Q('cs1', ((-1.7, -2.6, 1.35), (.15, 1.5, 1.0), 28), ((-.7, -2.5, 1.25), (.2, 1.5, 1.0), 28), ((.35, -2.2, 1.18), (.3, 1.5, 1.0), 28))   # durch die stehende Klasse
    Q('cs2', ((1.75, -1.75, 1.55), (-.7, 1.7, .85), 28))                                                                           # von rechts, leicht von oben (steht)
if ANSICHT == 'b':
    Q('cs3', ((-1.35, -1.45, 1.3), (.1, .6, .95), 29), ((-.85, -1.5, 1.22), (.1, .6, .96), 29))                                       # am Pult, Halbprofil
    Q('cs4', ((1.35, -1.15, 1.2), (.0, .7, 1.0), 30))                                                                              # Gegenseite (steht)
# ---------- Folge 2 (ep02-lautstaerke), Fahrten e2* ----------
if  any(_w.startswith('e2') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN2 = '--final' in sys.argv; bpy.context.view_layer.update()

    def Z(id, *S, **k):
        fahrt('klasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN2 else 0, 'samples': 6 if _FIN2 else 3, **k})
    if ANSICHT == 'b':                                                      # Hauptpult fuer zwei: DU links (x -.42), Pelin rechts (x .42)
        for _o in [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and abs((o.matrix_world @ Vector(o.bound_box[0])).x) < .4 and .3 < (sum((o.matrix_world @ Vector(c)).y for c in o.bound_box) / 8) < .95 and max((o.matrix_world @ Vector(c)).z for c in o.bound_box) < 1.05]:
            _o.hide_render = True
        place(lambda: chair('#e8553c'), -.42, .62, 0); place(lambda: chair('#3f8fd0'), .42, .62, 0)
        Z('e2k1', ((-1.75, -1.95, 1.4), (-.05, .6, .95), 28), ((-1.05, -1.9, 1.3), (-.05, .6, .97), 28))
        Z('e2k2', ((-.85, -.75, 1.12), (-.4, .65, 1.05), 27))
        Z('e2k3', ((1.55, -.8, 1.2), (-.15, .62, .99), 30))
        Z('e2k4', ((-.42, .74, 1.42), (-.36, .02, .7), 30))
        Z('e2k5', ((2.7, -2.75, 1.95), (-.6, 1.3, .85), 24))
        Z('e2k6', ((.95, -.7, 1.12), (.42, .65, 1.04), 27))
    if ANSICHT == 'a':
        Z('e2t1', ((-1.5, -2.3, 1.5), (.25, 3, 1.4), 28), ((-.8, -2.2, 1.45), (.25, 3, 1.4), 28))
        Z('e2t2', ((1.45, .45, 1.5), (.2, 2.7, 1.42), 32))
        Z('e2t3', ((-.75, -2.2, 1.62), (.25, 2.6, 1.3), 30))
        if 'e2x1' in sys.argv[sys.argv.index('--fahrt') + 1]:                 # Tafel ist weg
            for _o in list(bpy.data.objects):
                if _o.type in ('MESH', 'CURVE', 'FONT'):
                    _c = sum(((_o.matrix_world @ Vector(c)) for c in _o.bound_box), Vector()) / 8
                    if _c.y > 3.25 and -2.4 < _c.x < 2.3 and .9 < _c.z < 2.45 and _o.dimensions.x < 4.4:
                        _o.hide_render = True
            box(-.2, 3.488, 1.0, 3.9, .012, 1.25, mat('#e2b268', .95), 0)
            for _x in (-1.9, 1.5):
                cyl(_x, 3.48, 2.1, .02, .03, '#5a5a66', rot=(90, 0, 0))
            Z('e2x1', ((1.45, .1, 1.5), (.2, 2.7, 1.36), 30))
            Z('e2x1w', ((-1.9, -2.4, 1.55), (.3, 3, 1.25), 26))
