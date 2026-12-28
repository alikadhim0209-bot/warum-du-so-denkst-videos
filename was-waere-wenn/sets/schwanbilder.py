"""Freigestellte Bilder des Schwans fuer die Engine: build/schwan/<winkel>_h.png (alles) und _v.png (nur was vor dem Sitz auf der Bank am Heck liegt).
Winkel wie rig2 dreh: 0 = Bug zur Kamera, 90 = Bug nach rechts, 180 = von hinten. 400 Pixel = 1 m, Bild 2000 x 1400, Wasserlinie Mitte bei (1000, 1120).
python3 sets/schwanbilder.py [winkel ...]"""
import sys
from bl import *
import bl
from schwanboot import schwan
W = [int(a) for a in sys.argv[1:] if a.lstrip('-').isdigit()] or list(range(-150, 181, 30))
OUTD = os.path.join(ROOT, 'build', 'schwan'); os.makedirs(OUTD, exist_ok=True)
s = reset(5); schwan()
bl._world('#cfeaff', '#ffffff', .7)
s.render.resolution_x, s.render.resolution_y = 2000, 1400
s.render.film_transparent = True; s.cycles.samples = 8; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .04
s.render.image_settings.file_format, s.render.image_settings.color_mode = 'PNG', 'RGBA'
D = 9.; EL = math.radians(7)
for w in W:
    # Kamera um den Schwan: bei dreh=0 steht sie vor dem Bug (+x); dreh=90: Bug zeigt nach rechts
    a = math.radians(-w)
    r = Vector((math.cos(a), math.sin(a), 0))
    for o in [o for o in s.objects if o.type == 'LIGHT']:
        bpy.data.objects.remove(o)
    pos = r * D * math.cos(EL) + Vector((0, 0, D * math.sin(EL) + .0))
    c = camera(pos, (0, 0, 0), 1); c.data.lens = 36 * D * 400 / 2000; c.data.shift_y = (1120 - 700) / 2000
    L = bpy.data.lights.new('sun', 'SUN'); L.energy = 2.1; L.angle = .06; L.color = rgb('#fff0d2')[:3]; o = bpy.data.objects.new('sun', L); s.collection.objects.link(o)
    o.rotation_euler = (Vector((0, 0, 0)) - (r * 1.0 + Vector((r.y * .9, -r.x * .9, 1.5)))).to_track_quat('-Z', 'Y').to_euler()
    f = (Vector((0, 0, 0)) - pos).normalized(); sitz = Vector((-.62, 0, .5))
    for n, e in (('h', 100), ('v', (sitz - pos).dot(f))):
        c.data.clip_end = e; s.render.filepath = os.path.join(OUTD, '%d_%s.png' % (w, n)); bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(c); print('SCHWAN', w, flush=True)
