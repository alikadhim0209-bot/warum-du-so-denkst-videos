"""Folge 13, Kapitel 05: Papas fahrendes Auto als freigestellte Bildfolge, aus demselben 3D-Modell, demselben Licht und derselben Kamera wie die Kulisse.
  python3 ep13-ein-klo/teile/auto_bilder.py weg,da,rad [--probe]     -> teile/auto_<name>_NN.webp + auto_<name>.json (30 Bilder/s; der Shot rechnet auf 60 um)
Der Shot (shots3d/05_schlagloch.js) nimmt Kameraweg, Lage und Tafel aus der json. Bewegung steht hier in SH. Endet eine Fahrt bei s = 0, steht das Auto genau wie in zustand(auto=True)."""
import json, math, os, sys
import numpy as np
T = os.path.dirname(os.path.abspath(__file__)); W3 = os.path.dirname(os.path.dirname(T))
WAS, PROBE = sys.argv[1].split(','), '--probe' in sys.argv
NUR = [int(v) for v in sys.argv[sys.argv.index('--bild') + 1].split(',')] if '--bild' in sys.argv else None   # nur diese Bilder (Entwurf)
sys.path[:0] = [os.path.join(W3, 'sets'), os.path.join(W3, 'engine')]
sys.argv = [os.path.join(W3, 'sets', 'klomarkt.py'), '--view', 'a', '--fahrt', '-']
exec(compile(open(sys.argv[0]).read(), sys.argv[0], 'exec'), globals())
from PIL import Image
import fahrt as FK
from mathutils import Matrix
RAND = 90                                                                   # Bildpunkte ueber den Bildrand hinaus, damit beim Umrechnen auf 60 Bilder/s keine Kante sichtbar wird
FP, SIG = 30, lambda x: x * x * (3 - 2 * x)
cl = lambda v, a=0., b=1.: max(a, min(b, v))


def holper(s):                                                               # 0..1: das platte Rad sackt alle 52 cm einmal durch
    return .5 - .5 * math.cos(2 * math.pi * s / .52)


def weg(t):                                                                  # faehrt an und nach links hinaus
    q = max(0, t - .25); s = 3 * q * q if q < .6 else 1.08 + 3.6 * (q - .6); an = cl(q / .2) * math.exp(-1.4 * q)
    return dict(s=s, nick=-.040 * an, roll=.004 * math.sin(t * 61), hoch=.004 * math.sin(t * 74) * (1 - .6 * cl(q)), fl=0)


def da(t):
    q = max(0, 1.40 - t); s = -.52 - .63 * q - 1.30 * q * q; h = holper(s)      # rollt aus und uebergibt mit gleichem Ort und Tempo an rad
    return dict(s=s, nick=.030 * h, roll=-.036 * h, hoch=-.018 * h + .012 * abs(math.sin(math.pi * s / .52 + .6)), fl=h)


def rad(t):
    u = cl(t / 1.12); s = -.52 * (1 - u) ** 1.35; h = holper(s); n = max(0, t - 1.05); w = .022 * math.exp(-5 * n) * math.sin(15 * n) if n else 0
    return dict(s=s, nick=.030 * h + w, roll=-.036 * h - .5 * w, hoch=-.018 * h, fl=h)


# dauer = Laenge der Einstellung, bis = so lange ist das Auto im Bild; kam(t) = Stelle auf dem Kameraweg
SH = {'weg': dict(f='b_slweg', dauer=2.52, bis=1.95, pose=weg, platt=False, kam=lambda t: .08 * cl(t / .9) + .92 * SIG(cl((t - .85) / 1.1))),
      'da': dict(f='b_slda', dauer=1.46, bis=1.5, pose=da, platt=True, kam=lambda t: cl(t / 1.46)),
      'rad': dict(f='b_slrad', dauer=1.44, bis=1.44, pose=rad, platt=True, kam=lambda t: cl(t / 1.44))}
BW, BH = 1920 + 2 * RAND, 1080 + 2 * RAND; sc = bpy.context.scene; r = sc.render
_m.__dict__['_sl5']('leer')['vorher']()
for n in WAS:
    q = SH[n]; vorher = set(bpy.data.objects)
    root = gruppe('auto_fahrt', AUTO_ORT, lambda: _auto(q['platt'])); kipp = -2.2 if q['platt'] else 0
    _m.__dict__['_lack5'](root); teile = [o for o in root.children]; M = _m.__dict__['_muttern5'](root, q['platt'])
    # Raeder und Aufbau trennen
    bpy.context.view_layer.update(); raeder, ro = {}, set()
    for o in teile:
        B = [Vector(c) for c in o.bound_box] if o.type != 'CURVE' else []
        B = [o.matrix_basis @ c for c in B]
        if not B:
            continue
        a, b = [min(c[i] for c in B) for i in range(3)], [max(c[i] for c in B) for i in range(3)]; m = [(a[i] + b[i]) / 2 for i in range(3)]
        for v, x in ((0, -1.02), (1, 1.04)):
            if abs(m[0] - x) < .06 and abs(abs(m[1]) - .74) < .13 and b[2] < .66 and b[0] - a[0] < .75:
                raeder.setdefault((v, 1 if m[1] > 0 else -1), []).append(o); ro.add(o)
    assert all(len(v) == 3 for v in raeder.values()) and len(raeder) == 4, {k: len(v) for k, v in raeder.items()}
    kaross = bpy.data.objects.new('kaross', None); sc.collection.objects.link(kaross); kaross.parent = root; kaross.location = (0, 0, .4)
    for o in teile:
        if o not in ro:
            o.parent = kaross; o.matrix_parent_inverse = Matrix.Translation((0, 0, -.4))
    pr = raeder[1, 1]; p0 = [(o, o.location.z, o.scale.copy()) for o in pr]; m0 = {k: [o.location.copy() for o in L] for k, L in M.items()}
    auto = set(bpy.data.objects) - vorher
    # Tafel an Papas Platz: ihr freier Teil ist genau das, was man von ihm zwischen Saeulen, Spiegel und Tuer sieht
    me = bpy.data.meshes.new('tafel'); me.from_pydata([(-3, 0, -2), (3, 0, -2), (3, 0, 3), (-3, 0, 3)], [], [(0, 1, 2, 3)]); tafel = bpy.data.objects.new('tafel', me); me.materials.append(mat('#ffffff', emit=1)); sc.collection.objects.link(tafel); tafel.hide_render = True
    for o in sc.objects:
        o.is_holdout = o not in auto and o is not tafel and o.type in ('MESH', 'CURVE', 'FONT', 'EMPTY')
    r.film_transparent = True; r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth = 'PNG', 'RGBA', '8'
    r.resolution_x, r.resolution_y, r.use_persistent_data = 1920 + 2 * RAND, 1080 + 2 * RAND, True; sc.cycles.samples = 3 if PROBE else 8; sc.cycles.use_adaptive_sampling, sc.cycles.adaptive_threshold = True, .04
    sc.cycles.denoising_prefilter, sc.cycles.denoising_quality = 'ACCURATE', 'HIGH'
    S = [dict(pos=a[0], ziel=a[1], linse=a[2], u=i / (len(_m.F[q['f']][0]) - 1)) for i, a in enumerate(_m.F[q['f']][0])]
    ri = Vector((math.cos(math.radians(200)), math.sin(math.radians(200)), 0)); J = {'fps': FP, 'dauer': q['dauer'], 'weg': [[round(i / 120, 4), round(q['kam'](i / 120), 5), 'lin'] for i in range(int(q['dauer'] * 120) + 2)], 'bilder': []}

    def stelle(q, t, p):
        root.location = Vector(AUTO_ORT) + ri * p['s']; root.rotation_euler = (math.radians(kipp), 0, math.radians(200))
        kaross.rotation_euler = (p['roll'], p['nick'], 0); kaross.location.z = .4 + p['hoch']; w = p['s'] / .31
        for (o, z, sk) in p0:                                                # der platte Reifen quetscht und walkt
            o.location.z = z - (.030 * p['fl'] if o is not pr[0] else 0); o.scale = (sk[0] * (1 + .03 * p['fl']), sk[1], sk[2] * (1 - .07 * p['fl'])) if o is pr[0] else sk
        for k, L in M.items():
            x = (-1.02, 1.04)[k[0]]; z = .31 - (.075 if q['platt'] and k == (1, 1) else 0); dz = -.030 * p['fl'] if k == (1, 1) else 0
            for o, l in zip(L, m0[k]):
                a, b = l.x - x, l.z - z; o.location = (x + a * math.cos(w) + b * math.sin(w), l.y, z + dz - a * math.sin(w) + b * math.cos(w))
        bpy.context.view_layer.update()

    for i in range(0, int(q['bis'] * FP) + 1):
        t = i / FP; p = q['pose'](t); stelle(q, t, p)
        pos, R, f = FK.pose({'stuetzen': S}, q['kam'](t)); R = np.array(R).reshape(3, 3)   # rechts, unten, vorn
        P = np.array([(root.matrix_world @ Vector(c)) for c in ((x, y, z) for x in (-1.85, 1.85) for y in (-1.05, 1.05) for z in (-.06, 1.62))]) - np.array(pos)
        V = P @ R.T; zz = np.maximum(V[:, 2], .15); X, Y = 960 + RAND + f * V[:, 0] / zz, 540 + RAND + f * V[:, 1] / zz
        x0, x1, y0, y1 = int(max(0, X.min())), int(min(BW, X.max())), int(max(0, Y.min())), int(min(BH, Y.max()))
        MM = root.matrix_world @ Matrix.Translation((0, 0, .4 + p['hoch'])) @ kaross.rotation_euler.to_matrix().to_4x4() @ Matrix.Translation((0, 0, -.4))
        e = {'t': round(t, 4), 'm': [round(v, 5) for z in MM[:3] for v in z], 'r': [round(v, 5) for z in root.matrix_world[:3] for v in z], 'kam': [round(float(v), 5) for v in [*pos, *R.ravel(), f]]}
        J['bilder'].append(e)
        if x1 - x0 < 8 or y1 - y0 < 8 or NUR and i not in NUR:
            continue
        co = camera(tuple(map(float, pos)), tuple(float(a + b) for a, b in zip(pos, R[2])), f / BW * 36)
        r.use_border, r.use_crop_to_border = True, True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (x0 + .01) / BW, (x1 + .01) / BW, (BH - y1 + .01) / BH, (BH - y0 + .01) / BH
        ort = MM @ Vector((-.20, .33, 0)); e['_t'] = (tuple(ort), math.atan2(pos[1] - ort.y, pos[0] - ort.x) + math.pi / 2)
        r.filepath = os.path.join(T, '_roh.png'); bpy.ops.render.render(write_still=True); im = Image.open(r.filepath).convert('RGBA'); bpy.data.objects.remove(co)
        bb = im.getchannel('A').point(lambda v: 255 if v > 3 else 0).getbbox()
        if not bb:
            continue
        im = im.crop(bb); d = 'auto_%s_%02d.webp' % (n, i); im.save(os.path.join(T, d), quality=80, method=6, exact=False); e.update(d=d, x=x0 + bb[0] - RAND, y=y0 + bb[1] - RAND); print(n, i, im.size, os.path.getsize(os.path.join(T, d)), flush=True)
        e['_k'] = (tuple(map(float, pos)), tuple(float(a + b) for a, b in zip(pos, R[2])), f / BW * 36, [r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y], bb)
    # zweiter Durchgang, nur Auto und Tafel: was ist von Papas Platz frei zu sehen (geht schnell, weil der Platz fehlt)
    if n != 'rad':
        weg_ = [o for o in sc.objects if o not in auto and o is not tafel and not o.hide_render and o.type != 'CAMERA']
        for o in weg_:
            o.hide_render = True
        for o in auto:
            o.is_holdout = True
        tafel.hide_render = False; sc.cycles.use_denoising = False; sc.cycles.samples = 16
        for i, e in enumerate(J['bilder']):
            if '_k' not in e:
                continue
            stelle(q, i / FP, q['pose'](i / FP)); K = e['_k']; tafel.location, tafel.rotation_euler = e['_t'][0], (0, 0, e['_t'][1]); bpy.context.view_layer.update(); co = camera(K[0], K[1], K[2])
            r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = K[3]; bpy.ops.render.render(write_still=True); frei = Image.open(r.filepath).convert('RGBA').crop(K[4]).getchannel('A').point(lambda v: 0 if v < 10 else 255 if v > 245 else v & 0xf0); bpy.data.objects.remove(co)
            f_ = Image.new('LA', frei.size, 0); f_.putalpha(frei); e['frei'] = 'auto_%s_%02d_frei.webp' % (n, i); f_.convert('RGBA').save(os.path.join(T, e['frei']), lossless=True, method=6)
        for o in weg_:
            o.hide_render = False
        sc.cycles.use_denoising = True
    for e in J['bilder']:
        e.pop('_t', 0), e.pop('_k', 0)
    json.dump(J, open(os.path.join(T, 'auto_%s.json' % n), 'w'), separators=(',', ':'))
    for o in set(bpy.data.objects) - vorher:
        bpy.data.objects.remove(o)
    os.path.exists(os.path.join(T, '_roh.png')) and os.remove(os.path.join(T, '_roh.png'))
sys.stdout.flush(); os._exit(0)
