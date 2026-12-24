"""Fahrten Folge 2, Teil C auf der Wohnstrasse."""
# ---------- Kapitel 17 "nacht": das dunkle Haus der Familie unter dem Mond (steht) ----------
if ANSICHT == 'a' and any(_w.startswith('e2c_na') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    for _o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
        _o.hide_render = True
    light_night(sun=(48, 0, -52), power=2.6)
    _world('#1d2f80', '#5a78cf', .75)
    _o = ball(-7.5, 40, 21, 1.5, mat('#fff6d8', 1, emit=1.6), sub=4); _o.visible_shadow = _o.visible_diffuse = False
    fahrt('strasse', 'e2c_na7', [dict(pos=(-3.2, -5.2, 1.7), ziel=(1.2, 7.5, 4.0), linse=25)], samples=10 if '--final' in sys.argv else 4)
