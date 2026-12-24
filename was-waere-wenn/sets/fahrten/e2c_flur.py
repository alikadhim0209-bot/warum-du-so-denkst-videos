"""Flur bei Nacht vor der Zimmertuer des Helden (Folge 2, Kapitel 11 "null"), Fahrten e2c_nullf1..2.
Die Messstriche aus Folge 1 sind weg, in der Oeffnung sitzt eine geschlossene blaue Kinderzimmertuer. Zettel (2D) an (DX, YB + .03, 1.36)."""
if ANSICHT == 'a' and any(_w.startswith('e2c_null') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    bpy.context.view_layer.update()
    for _o in list(bpy.data.objects):                               # Messstriche, Zahlen, Bleistift
        _p = _o.matrix_world.translation
        if _o.type in ('MESH', 'CURVE', 'FONT') and abs(_p.y - FY) < .03 and max(_o.dimensions) < .3 and (abs(_p.x - JX) < .16 or abs(_p.x - RX) < .16 or abs(_p.x - PX) < .03):
            bpy.data.objects.remove(_o)
    _b, _h, _p = mat('#3f86cf', .5), mat('#66a8e6', .5), YB + .1
    box(DX, _p, .012, DW - .03, .045, DH - .03, _b, .008)
    for _z, _q in ((.16, .72), (1.02, .84)):
        box(DX, _p - .026, _z, DW - .26, .016, _q, _h, .012)
    cyl(DX + DW / 2 - .09, _p - .03, 1.0, .026, .012, mat('#e2ab3c', .3, .7), rot=(90, 0, 0)); ball(DX + DW / 2 - .09, _p - .07, 1.0, .034, mat('#e2ab3c', .3, .7), sub=3)
    for _x, _z, _r, _c in ((-.24, 1.74, .05, '#ffd23e'), (-.13, 1.68, .026, '#ff7a5a')):   # Aufkleber
        ball(DX + _x, _p - .036, _z, _r, mat(_c, .7), (1, .06, 1), sub=3)
    fahrt('flur', 'e2c_nullf1', [dict(pos=(DX - 1.5, -2.2, 1.5), ziel=(DX - .1, YB, 1.12), linse=29), dict(pos=(DX - 1.15, -1.75, 1.46), ziel=(DX - .05, YB, 1.15), linse=29)], flicken=4 if '--final' in sys.argv else 0)
    fahrt('flur', 'e2c_nullf2', [dict(pos=(DX - .5, .05, 1.42), ziel=(DX - .02, YB + .08, 1.38), linse=36), dict(pos=(DX - .28, .45, 1.4), ziel=(DX - .01, YB + .08, 1.38), linse=36), dict(pos=(DX - .1, .82, 1.39), ziel=(DX, YB + .08, 1.38), linse=36)], flicken=4 if '--final' in sys.argv else 0)
