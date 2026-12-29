"""Folge 20: Freigestelltes aus Kulissen (Haus, Baum, Stuhl ...) fuer bewegte Dinge. bild(datei, nur, kam, drehpunkt): rechnet nur die Objekte `nur` mit Alpha
nach ep20-geschenke/platten/<datei>.png (beschnitten) und .json { x, y, ppm, z } = Drehpunkt im Bild. In JS: shots3d/_bild.js. weg(objekte): aus Bild und Tiefe nehmen, Schatten bleibt."""
import json, os
import bpy
import bl
from mathutils import Vector
import numpy as np
PLATTEN = os.path.join(bl.ROOT, 'ep20-geschenke', 'platten')


def punkt(kam, p):
    pos, ziel, li = kam; v = (Vector(ziel) - Vector(pos)).normalized(); r = v.cross(Vector((0, 0, 1))).normalized(); u = v.cross(r); q = Vector(p) - Vector(pos); f = li / 36 * 1920; z = q.dot(v)
    return 960 + f * q.dot(r) / z, 540 + f * q.dot(u) / z, z, f / z


def bild(datei, nur, kam, dreh, mass=1.0, samples=8, rand=1.4, ohne=()):
    from PIL import Image
    os.makedirs(PLATTEN, exist_ok=True); sc = bpy.context.scene; r = sc.render; nur = set(o.name for o in nur); weg_ = [o for o in sc.objects if o.type != 'LIGHT' and o.name not in nur and o.visible_camera]
    alt = (r.film_transparent, r.image_settings.color_mode, sc.cycles.samples, r.resolution_x, r.resolution_y, r.image_settings.file_format)
    for o in weg_: o.visible_camera = False
    vs = [o for o in ohne if o.visible_shadow]
    for o in vs: o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    bw, bh = int(960 * mass * rand) * 2, int(540 * mass * rand) * 2
    r.film_transparent, r.image_settings.file_format, r.image_settings.color_mode, r.resolution_x, r.resolution_y, sc.cycles.samples = True, 'PNG', 'RGBA', bw, bh, samples
    p = os.path.join(PLATTEN, datei + '.png'); t = bl._stuetzbild(dict(pos=kam[0], ziel=kam[1], linse=kam[2]), p, mass, bw, bh)
    for o in weg_: o.visible_camera = True
    for o in vs: o.visible_shadow = o.visible_diffuse = o.visible_glossy = True
    r.film_transparent, r.image_settings.color_mode, sc.cycles.samples, r.resolution_x, r.resolution_y, r.image_settings.file_format = alt
    A = np.array(Image.open(p).convert('RGBA')); al = A[..., 3] > 3; ys, xs = np.where(al.any(1))[0], np.where(al.any(0))[0]; y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
    A[A[..., 3] == 0] = 0; A[..., :3] = np.clip((A[..., :3].astype(int) + 1) // 3 * 3, 0, 255); Image.fromarray(A[y0:y1, x0:x1]).save(p, optimize=True)
    x, y, z, ppm = punkt(kam, dreh); x, y = (x - 960) * mass + bw / 2, (y - 540) * mass + bh / 2
    json.dump({'x': round(x - float(x0), 1), 'y': round(y - float(y0), 1), 'ppm': round(ppm * mass, 2), 'z': round(z, 2)}, open(p[:-3] + 'json', 'w')); print('BILD', datei, x1 - x0, y1 - y0, os.path.getsize(p), t, flush=True)


def weg(L):
    for o in L: o.visible_camera = False


def da(L):
    for o in L: o.visible_camera = True
