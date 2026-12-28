"""Kabine des Maehdreschers in Fahrt (Folge 12, Teil D: Kapitel 15, 16, 25). Bausteine: kabine.py (innen), mais.py
  python3 sets/e12d_kabine.py --view vorn|seite|hinten|weit [--final]            -> build/plates/e12d_kabine_<view>.jpg, _kab.png (Kabine freigestellt), _fg.png (vor Papa)
  python3 sets/e12d_kabine.py --view ... --lauf [--schritt 1]                    -> build/kabine/<view>/m000.jpg ... m119.jpg: Mais zieht vorbei, 2 s, laeuft nahtlos im Kreis
Der Mais wiederholt sich alle 3,333 m; Tempo 6 km/h. Funkgeraet haengt links neben Papas Kopf (seine Linke, x = +.50), das Handmikrofon zeichnet die Engine."""
import sys
ARGV = list(sys.argv)
VIEW = ARGV[ARGV.index('--view') + 1]; FIN = '--final' in ARGV; LAUF = '--lauf' in ARGV
sys.argv = ['kabine.py', '--view', 'x']          # nur die Bausteine laden, nichts rechnen
from kabine import *
import kabine, mais
from mathutils import Matrix
sys.argv = ARGV
N, TEMPO, P = 120, 6 / 3.6, 10 / 3
FUNK = (.50, -.06, Z + HOCH - .20)
HAKEN = (.50, -.10, Z + 1.27)                    # hier haengt das Handmikrofon (Mitte)


def feld(rnd, sicht):
    """sicht(x, y): steht dort eine Pflanze (in Kabinenmassen)? Rueckgabe: Liste beweglicher Pflanzen"""
    H = [mais_mesh('k%d' % i, [(0, 0)], 240 + i, 11, True, 7) for i in range(12)]; L = []
    for j in range(-24, 24):
        x0 = j * .75 + .375; reihe, y = [], rnd.random() * .1
        while y < P - .1:
            reihe.append((y, rnd.uniform(-.035, .035), rnd.choice(H), rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(0, 6.28), rnd.uniform(.9, 1.08))); y += .17 * rnd.uniform(.85, 1.2)
        for w in range(-8, 8):
            for y, dx, me, a, b, c, s in reihe:
                x, yy = x0 + dx, y + w * P
                if not (sicht(x, yy) or sicht(x, yy + P)): continue
                o = setz(me, x, yy, bz(x, yy) - .02, (a, b, c), s); L.append((o, x, yy, o.location.z, (a, b, c), rnd_f(y * 31 + j)))
    return L


def rnd_f(a): return (math.sin(a * 127.1) * 43758.5453) % 1


SCHNITT = -3.25                                  # hier greift das Schneidwerk (Kabinenmasse)


def stelle(L, f):
    t = f / FPS_; u = t * TEMPO
    for o, x, y0, z0, r, q in L:
        y = y0 + u; vorn = abs(x) < 3.05
        o.hide_render = not SICHT(x, y) and not (vorn and VIEW == 'hinten' and SCHNITT - .1 < y < SCHNITT + 1.3)
        w = .02 * math.sin(2 * math.pi * f / N + q * 6.28) + .010 * math.sin(6 * math.pi * f / N + q * 20)
        if vorn and y > SCHNITT and VIEW == 'hinten':
            d = (y - SCHNITT) / TEMPO; o.location = (x, y - .4 * d, z0 - 4.9 * max(0, d - .16) ** 2 * 2); o.rotation_euler = (r[0] - min(1.2, 2.6 * d * d + .5 * d) * -1, r[1] + .05 * math.sin(d * 40 + q * 6), r[2])
        else: o.location = (x, y, z0); o.rotation_euler = (r[0] + w, r[1] + w * .6, r[2])


FPS_ = 60
if VIEW in ('vorn', 'weit'): SICHT = lambda x, y: abs(x) > 3.1 and -4.5 < y < 13 and abs(x) < 13
if VIEW == 'seite': SICHT = lambda x, y: -15 < x < -3.1 and -8 < y < 7
if VIEW == 'hinten': SICHT = lambda x, y: (y < SCHNITT or (abs(x) > 3.1 and y < 1)) and y > -22 and abs(x) < 14
if VIEW == 'weit': SICHT = lambda x, y: abs(x) > 3.1 and -2.6 < y < 13 and abs(x) < 13

reset(33); mais.neu(); rnd = random.Random(12)
acker(-20, -24, 20, 14, .08, mais._erde())
pfl = feld(rnd, SICHT); pfl_n = {o for o, *_ in pfl}
draus = set(bpy.data.objects)                    # draussen
lenk = innen('a')
# altes Funkgeraet an den neuen Platz, ohne sein festes Mikrofon und Kabel
e = bpy.data.objects['funk']; e.location = FUNK; e.rotation_euler = (0, 0, 0)
for o in list(e.children):
    c = sum((Vector(v) for v in o.bound_box), Vector()) / 8 + Vector(o.location)
    if c.x < -.155 or o.type == 'CURVE' and max(o.dimensions) > .15: bpy.data.objects.remove(o)
box(FUNK[0], FUNK[1], FUNK[2] + .088, .20, .14, .12, mat('#474c57', .7), .01)


def mitte(o):
    return o.matrix_world @ (sum((Vector(v) for v in o.bound_box), Vector()) / 8)


bpy.context.view_layer.update()
if VIEW == 'seite':                              # Tuergriff steht sonst als Stange vor der Kamera
    for o in set(bpy.data.objects) - draus:
        if o.type != 'EMPTY' and mitte(o).x > .9 and mitte(o).y < -.85 and .5 < mitte(o).z - Z < 1.2 and max(o.dimensions) < .8: bpy.data.objects.remove(o)
if VIEW == 'hinten':                             # Arbeitsjacke am Haken haengt sonst genau vor der Kamera
    for o in set(bpy.data.objects) - draus:
        if o.type != 'EMPTY' and mitte(o).x > .74 and .3 < mitte(o).y < .75 and mitte(o).z > Z + .5: bpy.data.objects.remove(o)
if VIEW in ('vorn', 'seite'):
    box(0, 2.0, Z - .3, 2.8, 2.0, 1.75, lack('#c8392a'), .1); box(0, .98, Z + .8, 1.9, .03, .7, mat('#24262f', .7), .02)
    for i in range(5): box(-.8 + i * .4, .955, Z + .84, .03, .03, .62, mat('#3b3f4a', .6), .005)
if VIEW in ('hinten', 'weit'):
    M_ = Maschine(1.0 if VIEW == 'weit' else 0); M_.stell(0, -1.3 if VIEW == 'hinten' else -1.3, .8)
    for o in list(bpy.data.objects):
        if o.parent is not M_.wurzel: continue
        if VIEW == 'hinten' and o.type != 'EMPTY' and (o.type != 'MESH' or o.location.y > 1.05 or o.location.z > 1.4): bpy.data.objects.remove(o)
        elif VIEW == 'hinten' and o.name.startswith('rad') and o.type == 'EMPTY':
            for c in list(o.children): bpy.data.objects.remove(c)
kab = {o for o in set(bpy.data.objects) - draus if o.type in ('MESH', 'CURVE', 'FONT')}


def spot(x, y, z, r, e, g=110, f='#ffe2b0'):
    l = bpy.data.lights.new('w', 'SPOT'); l.energy, l.spot_size, l.spot_blend, l.shadow_soft_size, l.color = e, math.radians(g), .8, .1, rgb(f)[:3]
    o = bpy.data.objects.new('w', l); o.location = (x, y, z); o.rotation_euler = Vector(r).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)


baeume(-40, 40, 36 if VIEW != 'hinten' else -34, 30, rnd); sterne()
if VIEW == 'seite': baeume(-44, -36, -10, 30, rnd)
if VIEW == 'hinten':
    lampen_vorn(1.3)
    for o in bpy.data.objects:
        if o.name.startswith('sterne'): o.rotation_euler = (0, 0, math.pi)
if VIEW == 'seite':
    for o in bpy.data.objects:
        if o.name.startswith('sterne'): o.rotation_euler = (0, 0, math.pi / 2)
if VIEW != 'hinten':
    for q in (-1, 1): spot(q * 1.25, .2, Z + 1.7, (q, .25, -.55), 700)
point(0, -.8, Z + HOCH - .22, 20, '#ffd9a0', .12); area(0, -1.1, Z + .72, .5, 5, '#ffcf90', (150, 0, 0)); area(-.5, -2.2, Z + 1.7, 1.6, 26, '#cfe2ff', (70, 0, -10))
if VIEW in ('seite', 'hinten'): point(.35, -.55, Z + HOCH - .25, 9, '#ffd9a0', .1)
nacht(.42, .3)
KAM = {'vorn': ((-.05, -1.27, Z + 1.24), (.10, .55, Z + 1.06), 18), 'seite': ((1.50, -1.17, Z + 1.27), (-.22, .10, Z + 1.10), 25), 'hinten': ((.42, 1.75, Z + 1.55), (.0, -3.6, Z + .55), 25), 'weit': ((-1.35, -6.2, Z + 1.05), (.35, 1.2, Z + .75), 27)}[VIEW]
cam = camera(*KAM); s = bpy.context.scene; r = s.render
LR = .19 if VIEW == 'weit' else 0                # von aussen: Lenkrad tiefer, sonst steht es vor dem Mund der grossen Figur
if LR:
    for o in lenk:
        if o.parent not in lenk: o.matrix_world = Matrix.Translation((0, 0, -LR)) @ o.matrix_world
bpy.context.view_layer.update()
sitz = {o for o in kab if abs(mitte(o).x) < .45 and -.12 < mitte(o).y < .6 and Z + .1 < mitte(o).z < Z + 1.45 and max(o.dimensions) < 1}
if VIEW == 'hinten':
    for o in list(sitz):                         # Kopfstuetze weg: Muetze und Hinterkopf sollen zu sehen sein
        if mitte(o).z > Z + 1.24: sitz.discard(o); kab.discard(o); bpy.data.objects.remove(o)
    for o in kab:                                # Rueckwand, hinter der die Kamera steht
        c = mitte(o)
        if c.y > .62: o.visible_camera = False
s.view_settings.exposure = {'vorn': .5, 'seite': .5, 'hinten': .42, 'weit': .42}[VIEW]
s.cycles.use_adaptive_sampling = True; s.cycles.max_bounces, s.cycles.diffuse_bounces, s.cycles.glossy_bounces, s.cycles.transparent_max_bounces = 4, 2, 2, 6; s.cycles.sample_clamp_indirect = 3
bpy.context.view_layer.update()


def anker(p):
    q = world_to_camera_view(s, cam, Vector(p)); d = -(cam.matrix_world.inverted() @ Vector(p)).z
    return {'x': round(q.x * PLATE_W - (PLATE_W - 1920) / 2, 1), 'y': round((1 - q.y) * PLATE_H - (PLATE_H - 1080) / 2, 1), 'ppm': round(cam.data.lens / cam.data.sensor_width * PLATE_W / d, 2)}


def bild(pfad, mass, spp, png, sichtbar):
    alle = [o for o in s.objects if o.type in ('MESH', 'CURVE', 'FONT')]; alt = {o: o.visible_camera for o in alle}
    for o in alle:
        if o not in sichtbar: o.visible_camera = False
    r.resolution_x, r.resolution_y = int(PLATE_W * mass), int(PLATE_H * mass); s.cycles.samples = spp; s.cycles.adaptive_threshold = .04
    r.film_transparent = png; r.image_settings.file_format = 'PNG' if png else 'JPEG'; r.image_settings.color_mode = 'RGBA' if png else 'RGB'
    if not png: r.image_settings.quality = 95
    r.filepath = pfad; bpy.ops.render.render(write_still=True)
    for o in alle: o.visible_camera = alt[o]


def fuelle(png, jpg, grund, kabine):
    """Mais auf den stehenden Himmel legen. Wo die Kabine steht, wurde nicht gerechnet: Rand der Scheiben 14 Punkte nach innen fortsetzen (die Kabine wackelt gegen den Mais)"""
    import numpy as np; from PIL import Image; from scipy import ndimage
    a = np.asarray(Image.open(png).convert('RGBA')).astype(np.float32); g = np.asarray(Image.open(grund).convert('RGB')).astype(np.float32); al = a[..., 3:] / 255
    zu = np.asarray(Image.open(kabine).getchannel('A').resize((a.shape[1], a.shape[0]), Image.BILINEAR)) > 6; c = a[..., :3] * al + g * (1 - al)
    d, (iy, ix) = ndimage.distance_transform_edt(zu, return_indices=True); c = np.where((d <= 14)[..., None], c[iy, ix], g * .3)
    Image.fromarray(c.clip(0, 255).astype(np.uint8)).save(jpg + '.neu', 'JPEG', quality=93); os.replace(jpg + '.neu', jpg); os.remove(png)


ganz = set(s.objects); aussen = ganz - kab
if LAUF:                                         # die Kabine ist Aussparung: dahinter wird nichts gerechnet
    D = os.path.join(ROOT, 'build', 'kabine', VIEW); os.makedirs(D, exist_ok=True); s.cycles.seed = 3; GR = os.path.join(D, 'grund.jpg'); KP = os.path.join(OUT, 'e12d_kabine_' + VIEW + '_kab.png')
    stelle(pfl, 0)
    if not os.path.exists(GR): bild(GR, .62, 24, False, aussen - pfl_n)
    for o in kab: o.is_holdout = True
    st = int(ARGV[ARGV.index('--schritt') + 1]) if '--schritt' in ARGV else 1; SPP = int(ARGV[ARGV.index('--spp') + 1]) if '--spp' in ARGV else 10
    for f in range(0, N, st):
        p = os.path.join(D, 'm%03d.jpg' % f)
        if os.path.exists(p): continue
        t = time.time(); stelle(pfl, f); q = os.path.join(D, 'r%03d.png' % f); bild(q, .62, SPP, True, ganz); fuelle(q, p, GR, KP); print('BILD', f, round(time.time() - t, 1), flush=True)
else:
    B = os.path.join(OUT, 'e12d_kabine_' + VIEW); stelle(pfl, 0); m = (1.5 if VIEW in ('vorn', 'seite') else 1.25) if FIN else .4
    bild(B + '.jpg', 1 if FIN else .4, 40 if FIN else 8, False, ganz)
    vor = {o for o in kab if mitte(o).y < -.4} if VIEW == 'weit' else set(lenk) if VIEW in ('vorn', 'seite') else sitz if VIEW == 'hinten' else set()
    bild(B + '_kab.png', m, 56 if FIN else 8, True, kab - vor)
    if vor: bild(B + '_fg.png', m, 56 if FIN else 8, True, vor)
    A = {'fahrer': (0, .02, Z), 'sitz': (0, .02, Z + .5), 'rad': (0, -.50, Z + .80 - LR), 'radL': (-.2, -.50, Z + .80 - LR), 'radR': (.2, -.50, Z + .80 - LR), 'radV': (0, -.69, Z + .72 - LR), 'radH': (0, -.31, Z + .88 - LR), 'funk': FUNK, 'haken': HAKEN, 'kopf': (0, .02, Z + 1.2)}
    json.dump({'anchors': {k: anker(p) for k, p in A.items()}, 'fg': bool(vor)}, open(B + '.json', 'w'), indent=1)
print('fertig', VIEW)
