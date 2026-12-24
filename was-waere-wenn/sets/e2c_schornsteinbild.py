"""Der Schornstein der Ziegelei freigestellt, stehend, Sonne wie Ansicht b:  python3 sets/e2c_schornsteinbild.py
-> build/e2c/schornstein.png (100 Pixel = 1 m, 1024 x 8192) und ep02-lautstaerke/bilder/e2c_schornstein.png (50 Pixel = 1 m, 512 x 4096).
Kleines Bild: Fusspunkt (Mitte unten, Welt SX, SY, z = 1.6) bei Pixel (256, 4056), Hoehe z liegt bei y = 4056 - (z - 1.6) * 50, z = 80 also bei 136.
Aufnahme aus Sicht der Festwiese (KAM), waagerecht mit verschobener Linse: genau die Ansicht auf eine senkrechte Tafel durch die Schornsteinachse."""
import sys
sys.argv = [a for a in sys.argv if a not in ('--fahrt',)]
from bl import *
import bl
import e2c_ziegelei as Z
KAM = Vector((3., -13., 1.6)); PM = 100; B, H, FUSS = 1024, 8192, 8112
s = reset(13); random.seed(77); Z.schornstein(); Z.licht()
# Boden als Lichtgeber (gruener Widerschein), fuer die Kamera unsichtbar
g = box(Z.SX, Z.SY - 60, -.1, 300, 300, .1, '#74c545', 0); g.visible_camera = False
d = Vector((Z.SX, Z.SY, KAM.z)) - KAM; A = d.length
c = camera(KAM, (Z.SX, Z.SY, KAM.z), 1)
c.data.sensor_fit = 'VERTICAL'; c.data.sensor_height = 36; c.data.lens = 36 * A * PM / H; c.data.clip_end = 1000
c.data.shift_y = (FUSS - H / 2) / H - (KAM.z - Z.SZ0) * PM / H
r = s.render; r.resolution_x, r.resolution_y = B, H; r.film_transparent = True
r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
s.cycles.samples = 12; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .03
D = os.path.join(ROOT, 'build', 'e2c'); os.makedirs(D, exist_ok=True); p = os.path.join(D, 'schornstein.png'); r.filepath = p
bpy.ops.render.render(write_still=True)
from PIL import Image
im = Image.open(p); print('BILD', im.size, im.getbbox(), 'Abstand %.2f m' % A)
z = os.path.join(ROOT, 'ep02-lautstaerke', 'bilder', 'e2c_schornstein.png'); os.makedirs(os.path.dirname(z), exist_ok=True)
im.convert('RGBa').resize((B // 2, H // 2), Image.LANCZOS).convert('RGBA').save(z, optimize=True); print(z, os.path.getsize(z) // 1000, 'kB')
