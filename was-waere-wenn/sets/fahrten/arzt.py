"""Kamerafahrten arzt (Version 2)."""
# ---------- Folge 3 (shots3d/06_zahnarzt.js), Fahrten n* : nur wenn verlangt ----------
if ANSICHT == 'a' and any(_w.startswith('n') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def N(id, *S, **k):
        fahrt('arzt', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})

    def _weg(x0, x1, y0, y1, z0, z1):
        """alles entfernen, was ganz in diesem Quader liegt"""
        bpy.context.view_layer.update()
        for o in list(bpy.data.objects):
            if o.type in ('MESH', 'CURVE', 'FONT') and o.name in bpy.context.scene.objects:
                P = [o.matrix_world @ bl.Vector(c) for c in o.bound_box]
                if all(x0 <= p.x <= x1 and y0 <= p.y <= y1 and z0 <= p.z <= z1 for p in P):
                    bpy.data.objects.remove(o)
    _weg(-.85, .2, 2.3, 2.6, 1.0, 2.8)      # Sehtafel weg
    # Zahnarztstuhl in der Mitte statt Hocker, Zahnplakat
    _weg(-1.2, -.5, 1.0, 1.75, -.02, .7)
    _P, _M = mat('#ff7a52', .5), mat('#dfe6ec', .3, .4)
    cyl(0, 1.0, 0, .36, .07, _M, bevel=.02); cyl(0, 1.0, .06, .09, .42, _M)
    box(0, .92, .46, .64, .66, .14, _P, .06)
    _o = box(0, 1.4, .58, .62, .14, .84, _P, .06); _o.rotation_euler = (math.radians(-16), 0, 0)
    _o = box(0, 1.56, 1.42, .36, .12, .24, _P, .05); _o.rotation_euler = (math.radians(-16), 0, 0)
    _o = box(0, .47, .12, .5, .1, .44, _P, .045); _o.rotation_euler = (math.radians(-18), 0, 0)
    for _s in (-1, 1):
        box(_s * .39, 1.02, .74, .1, .5, .06, mat('#2f6d78', .6), .025); tube([(_s * .39, 1.2, .74), (_s * .33, 1.2, .5)], .02, _M)
    tube([(-.36, 1.1, .3), (-.95, 1.1, .3), (-.95, 1.0, .92)], .025, _M); box(-.92, .92, .92, .46, .34, .03, _M, .012)
    for _i in range(4):
        cyl(-1.06 + _i * .09, .92, .952, .008, .2, mat('#8b93ad', .3, .6), rot=(80, 0, 10 * _i), seg=10)
    cyl(-.76, .98, .95, .04, .1, mat('#9fe0ff', .2), r2=.05)
    _y = B - .03; box(-.62, _y, 1.45, .62, .02, .8, mat('#fff6e0', .8), .01)
    ball(-.72, _y - .03, 1.98, .15, mat('#ffffff', .5), scale=(1, .25, 1)); ball(-.52, _y - .03, 1.98, .15, mat('#ffffff', .5), scale=(1, .25, 1)); ball(-.62, _y - .03, 1.9, .2, mat('#ffffff', .5), scale=(1, .2, .8))
    for _s in (-1, 1):
        ball(-.62 + _s * .11, _y - .03, 1.72, .09, mat('#ffffff', .5), scale=(.8, .25, 1.7)); ball(-.62 + _s * .07, _y - .07, 1.95, .02, '#3b3f55', sub=2)
    N('n1', ((1.55, -2.1, 1.4), (.0, 1.2, .98), 28), ((1.2, -2.2, 1.38), (.0, 1.2, .98), 28))             # Stuhl schraeg von rechts
    N('n2', ((-1.05, -1.75, 1.35), (.25, 1.2, 1.08), 29), ((-.8, -1.65, 1.32), (.25, 1.2, 1.08), 29))     # von links: Patient, DU
if ANSICHT == 'b' and 'buero' in sys.argv[sys.argv.index('--fahrt') + 1].split(','):      # Buero im Rathaus (drinnen)
    fahrt('arzt', 'buero', [{'pos': (-.3, -2.6, 1.42), 'ziel': (1.35, 1, 1.3), 'linse': 28}, {'pos': (.1, -2.6, 1.4), 'ziel': (1.45, 1, 1.3), 'linse': 28}], flicken=2 if '--final' in sys.argv else 0, samples=5 if '--final' in sys.argv else 3)
