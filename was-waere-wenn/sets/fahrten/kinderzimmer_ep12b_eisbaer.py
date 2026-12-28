"""Folge 12, Kapitel 09 eisbaer: Kinderzimmer im Juni, Tuer steht offen, Wand ueber DUs Bettplatz frei fuers Gedankenbild."""
if ANSICHT == 'a' and any(_w.startswith('b09') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _F9 = '--final' in sys.argv

    def _in9(o, x0, x1, y0, y1, z0, z1):
        P = [o.matrix_world @ bl.Vector(c) for c in o.bound_box]
        return all(x0 <= p.x <= x1 and y0 <= p.y <= y1 and z0 <= p.z <= z1 for p in P)

    bpy.context.view_layer.update()
    _dreh = Matrix.Translation((DX1 - .005, B - .03, 0)) @ Matrix.Rotation(math.radians(78), 4, 'Z') @ Matrix.Translation((-(DX1 - .005), -(B - .02), 0))
    for _o in [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE', 'FONT')]:
        if _in9(_o, -2.75, -1.9, B - .12, B + .02, 1.5, 2.5):                                            # Raketenbild weg
            bpy.data.objects.remove(_o)
        elif _in9(_o, -.005, DX1 + .005, B - .16, B + .075, .005, DH):                                   # Tuerblatt aufdrehen
            _o.matrix_world = _dreh @ _o.matrix_world
    point(.5, B + .8, 2.2, 26, '#ffe6b8', .3)

    def Z9(id, *S, **k):
        fahrt('kinderzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if _F9 else 0, 'samples': 6 if _F9 else 3, **k})
    Z9('b09_tot', ((.35, -2.45, 1.5), (-.75, 1.7, 1.12), 26), ((-.1, -2.2, 1.45), (-.85, 1.7, 1.14), 26))       # Bett und offene Tuer
    Z9('b09_du', ((-.5, -1.2, 1.5), (-1.68, 1.3, 1.56), 29), ((-.75, -1.0, 1.5), (-1.7, 1.3, 1.58), 29))         # DU sitzt, Jule liest mit
    Z9('b09_bett', ((-1.0, -2.2, 1.6), (-1.55, 1.4, 1.5), 28), ((-1.3, -2.05, 1.6), (-1.6, 1.4, 1.52), 28))    # beide auf dem Bett, oben Platz fuer den Baeren
    Z9('b09_nah', ((-1.75, -1.05, 1.42), (-1.55, 1.4, 1.34), 39), ((-1.68, -.95, 1.42), (-1.54, 1.4, 1.34), 39))    # beide Gesichter nah, DUs Haar oben angeschnitten
    Z9('b09_schoss', ((-1.5, 1.95, 1.75), (-1.45, .6, .1), 28), ((-1.42, 1.9, 1.7), (-1.4, .6, .1), 28))          # Blick nach unten auf den Boden, davor das Buch
