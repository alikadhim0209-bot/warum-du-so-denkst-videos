"""Folge 9: der Marktplatz am Samstagmittag. Laedt e7_markt a (Datei bleibt unveraendert) ohne Schreibpult, mit leerem Zifferblatt am Turm und Sonne 34 Grad, Licht nach (+.6, +.6).
Platz x -12..12, y -10..9, z 0. Brunnen Mitte (0, -2.6), Halbmesser 1.3, Rand z .55, Wasser faellt nach -y. Turm Front y 8.0.
Turmuhr: ANKER uhr = Mitte des leeren Zifferblatts, Normale (0, -1, 0), Halbmesser .92 (Punkte bei .75)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle as _quelle
_L = "for _g, _l, _b in ((_UHR[0], .66, .08), (_UHR[1], .42, .1)):\\n    _g = math.radians(_g); beam(TX, 9.15, TX + _l * math.sin(_g), 9.15 + _l * math.cos(_g), TY - .2, _b, mat('#2f3550'), .03)"
_src = _quelle('e7_markt', [
    (_L, "pass"),
    ("if VIEW == 'a':\n    pult()\n", ""),
    ("licht(46, -34)\n", "licht(34, -45); sonnig()\n"),
    ("render('e7_markt', VIEW, {", "render('e9_markt', VIEW, {'du': (1.3, -4.3, 0), 'ente': (.6, -4.4, 0), 'jule': (2.4, -4.9, 0), 'becker': (2.6, -5.9, 0), 'wiebke': (.6, -8.6, 0), 'uhr': (TX, TY - .2, 9.15), 'uhr_rand': (TX, TY - .2, 10.07), ")])


def sonnig():
    """Die Haeuserzeile vorn (y < -9) wirft keinen Schatten, sonst laege der ganze Brunnenplatz im Dunkeln. 'volk' schaut auf diese Zeile: dafuer ein schwaches Fuelllicht ohne Schatten."""
    from e5_winter import grenzen
    bpy.context.view_layer.update()
    for o in bpy.context.scene.objects:
        if o.type in ('MESH', 'CURVE', 'FONT') and (grenzen(o)[1][0] < -10.2 or grenzen(o)[1][1] < -8.8):
            o.visible_shadow = False
    l = bpy.data.lights.new('fuell', 'SUN')
    l.energy, l.color, l.use_shadow, l.angle = 1.3, rgb('#dfeaff')[:3], False, 1.0
    o = bpy.data.objects.new('fuell', l); o.rotation_euler = (math.radians(-58), 0, math.radians(20)); bpy.context.scene.collection.objects.link(o)


exec(compile(_src, 'e7_markt.py', 'exec'), globals())
