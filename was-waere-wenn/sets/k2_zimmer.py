"""Kurzgeschichte Wecker: Opas Schlafzimmer bei Nacht (hochkant). Umbau von opazimmer (bleibt unveraendert): Bett laengs x mit Nachttisch davor, Mondlicht durchs Fenster, warmer Ofenschein.
Bett x -.35 .. 1.62, y -.56 .. .44, Matratze z .56, Kissen x 1.3. Nachttisch (1.3, -.98), Platte z .5: dort steht der Wecker (malt JS). Haken fuer die Laterne (-1.0, 2.15, 1.55) an der Schrankseite rechts neben dem Schrank. Vier Briefe: Wand (.42, 2.17, 1.35..2.1)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e6_g2hilfe import quelle
_s = quelle('opazimmer', bis="render('opazimmer', 'a', A)")
i = _s.index("light_room(") if "light_room(" in _s else None
exec(compile(_s, 'opazimmer.py', 'exec'), globals())
import bl
for o in [o for o in bpy.context.scene.objects if o.type == 'LIGHT']:
    bpy.data.objects.remove(o)
for (c, r_, me, em, *_r), m in list(bl._mats.items()):               # Tageslicht im Fenster aus
    b = m.node_tree.nodes.get('Principled BSDF')
    if c == '#86ccff': b.inputs['Base Color'].default_value = rgb('#1d2c66'); b.inputs['Emission Color'].default_value = rgb('#2a3f8c'); b.inputs['Emission Strength'].default_value = .8
    elif em: b.inputs['Emission Strength'].default_value = min(em, .06)
# Fotos ueber der Kommode weg: dort haengen die Briefe der Bahn
for o in list(bpy.context.scene.objects):
    if o.type == 'MESH' and .0 < o.location.x < .98 and o.location.y > 2.1 and 1.55 < o.location.z < 2.6 and max(o.dimensions) < .62 and min(o.dimensions) > .004 and not (len(o.data.polygons) > 60 and max(o.dimensions) < .1):
        bpy.data.objects.remove(o)
BX0, BX1, BY, BZF = -.42, 1.62, -.06, .56
HB = mat('#9a5a30', .5, wood=True)
for y in (BY - .5, BY + .5):
    box((BX0 + BX1) / 2, y, .2, BX1 - BX0, .05, .17, HB, .015)
    for x in (BX0 + .06, BX1 - .03):
        cyl(x, y, 0, .035, .24 if x < 0 else .3, HB, bevel=.006)
box(BX1 + .03, BY, .1, .07, 1.08, .98, HB, .03); box(BX1 + .03, BY, 1.04, .1, 1.14, .07, mat('#7a4526', .5), .025)
box(BX0 - .03, BY, .1, .06, 1.08, .56, HB, .03)
box((BX0 + BX1) / 2, BY, .33, BX1 - BX0, .98, BZF - .33, mat('#f2ecdc', .95, noise=.05, noise_scale=12), .07, seg=5)
o = box(BX1 - .32, BY, BZF - .03, .46, .76, .18, mat('#ffffff', .95, noise=.04, noise_scale=8), .08, seg=6); o.rotation_euler = (0, math.radians(-12), 0)
NX, NY = 1.28, -1.0                                                  # Nachttisch
box(NX, NY, .06, .5, .4, .42, mat('#b06c3a', .5, wood=True), .02); box(NX, NY, .47, .56, .46, .035, mat(W2, .5, wood=True), .012)
box(NX, NY - .205, .27, .42, .02, .17, mat('#c4834a', .5, wood=True), .01); ball(NX, NY - .23, .355, .02, BRASS, sub=3)
cyl(NX - .2, NY + .1, .505, .035, .09, mat('#cfe6f2', .1), r2=.04, seg=20)                                 # Glas
box(NX - .19, NY - .12, .505, .13, .1, .03, mat('#4f7fa8', .7), .006, 12)                                    # Buch
rug(-.1, -1.75, 1.2, .62, c='#3f6f8a', c2='#f0c878')
# Haken mit Brett neben dem Schrank
box(-.28, YB - .04, 1.62, .34, .035, .09, mat(W2, .5, wood=True), .01)
tube([(-.28, YB - .06, 1.66), (-.28, YB - .13, 1.62), (-.28, YB - .15, 1.66)], .009, BRASS)
gegenwand(-3.95, 6.3, 2.8, mat('#8dbfae', noise=.05, noise_scale=1.5), sockel=mat('#b5743c', .55, wood=True), sockelh=.84, leiste=mat('#a8683a', .55, wood=True), tuer=(-1.2, mat('#c27a3f', .55, wood=True))) if '--fahrt' in sys.argv else None
# Licht: Mond von rechts hinten durchs Fenster, warmer Schein von links vorn (Ofen), blaues Umgebungslicht
bl._world('#3a4a8c', '#4a5aa0', .72)
area(1.98, 2.0, 1.7, 1.1, 34, '#a9c0ff', rot=(-62, 0, 0))
area(-2.4, -2.6, 1.3, 1.6, 46, '#ffb066', rot=(70, 0, -40))
area(.6, -2.6, 2.6, 2.2, 26, '#8fa4e8', rot=(35, 0, 0))
ANK = {'opa': (.3, BY, BZF), 'wecker': (NX + .05, NY, .505), 'mitte': (-.4, -1.4, 0)}
camera((1.0, -2.35, .98), (.98, 0, .8), 30)
render('k2_zimmer', 'n', ANK, exposure=.32)
