"""Kamerafahrten zu sets/e4b_pet.py (Buchstaben siehe dort). Punkte und Masse wie in sets/fahrten/petersen.py.
ufuss / wfuss: stehende Kamera unter dem Tisch OHNE den leeren Stuhl; dazu liegt in build/fahrten/e4b_pet_<id>/stuhl.json + stuhl.z der echte Stuhl
in 16 Stellungen (freigestellt) und sein Schatten. Abgespielt wird das von ep04-strasse/shots3d/_stuhl.js."""
_FIN = '--final' in sys.argv


def Q(id, *S, **k):
    fahrt('e4b_pet', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN else 0, 'samples': 5 if _FIN else 3, **k})


def stuhl_schub(id, stuhl, richtung, von, bis, kam, n=16):
    """Fahrt mit stehender Kamera ohne Stuhl + Stuhl in n Stellungen. richtung -1 = nach links raus. von/bis = Abstand zur Tischmitte in m."""
    if id not in sys.argv[sys.argv.index('--fahrt') + 1].split(',') and sys.argv[sys.argv.index('--fahrt') + 1] != 'alle':
        return
    import numpy as np, zlib
    from PIL import Image
    s, e = bpy.context.scene, stuhl[0].parent
    for o in stuhl: o.hide_render = True
    Q(id, kam)
    for o in stuhl: o.hide_render = False
    d, r, mass = os.path.join(FAHRTEN, 'e4b_pet_' + id), s.render, float(os.environ.get('FAHRT_MASS', 1.0 if _FIN else .5))
    alt_kam, xs = s.camera, [TX + richtung * (von + (bis - von) * i / (n - 1)) for i in range(n)]
    camera(*kam); s.cycles.use_adaptive_sampling = True
    r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'
    # Bildfeld des Stuhls ueber den ganzen Weg
    bpy.context.view_layer.update(); P = []
    for x in (xs[0], xs[-1]):
        for a in (-.26, .26):
            for b in (-.26, .26):
                for z in (0, .98):
                    q = world_to_camera_view(s, s.camera, Vector((x + a, TY + b, z))); P.append((q.x * 1920, (1 - q.y) * 1080))
    X0, X1 = [max(0, min(1920, int(f(p[0] for p in P) / 8) * 8)) for f in (min, max)]; Y0, Y1 = [max(0, min(1080, int(f(p[1] for p in P) / 8) * 8)) for f in (min, max)]

    def bild(skala, feld, durch):
        r.resolution_x, r.resolution_y, r.film_transparent = int(1920 * skala), int(1080 * skala), durch
        x0, y0, x1, y1 = feld; r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (x0 + .01) / 1920, (x1 + .01) / 1920, 1 - (y1 - .01) / 1080, 1 - (y0 - .01) / 1080
        r.filepath = os.path.join(d, 'stuhl_tmp.png')
        with open(os.path.join(ROOT, 'build', 'render.lock'), 'w') as lk:
            fcntl.flock(lk, fcntl.LOCK_EX); bpy.ops.render.render(write_still=True)
        a = np.asarray(Image.open(r.filepath).convert('RGBA')).copy(); os.remove(r.filepath); return a
    alle = [o for o in s.objects if o.type in ('MESH', 'CURVE', 'FONT') and o not in stuhl]; sicht = {o: o.visible_camera for o in alle}
    SF, sk = (0, 0, 1920, 1080), mass / 2
    s.cycles.samples = 12 if _FIN else 4
    for o in stuhl: o.hide_render = True
    leer = bild(sk, SF, False)[..., :3].astype('f4')
    for o in stuhl: o.hide_render = False
    B, S = [], []
    from PIL import ImageFilter
    for i, x in enumerate(xs):
        e.location.x = x
        for o in stuhl: o.visible_camera = False
        sh = bild(sk, SF, False)[..., :3].astype('f4'); v = 1 - (sh.mean(2) + 4) / (leer.mean(2) + 4)     # Anteil, um den der Stuhl dunkler macht
        v = Image.fromarray((np.clip(v - .015, 0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(3 * sk)); S.append(np.asarray(v))
        for o in stuhl: o.visible_camera = True
        for o in alle: o.visible_camera = False
        B.append(bild(mass, (X0, Y0, X1, Y1), True))
        for o in alle: o.visible_camera = sicht[o]
    B, S = np.stack(B), np.stack(S)
    open(os.path.join(d, 'stuhl.z'), 'wb').write(zlib.compress(B.tobytes() + S.tobytes(), 6))
    json.dump({'x': [round(x, 5) for x in xs], 'y': TY, 'feld': [X0, Y0, X1, Y1], 'bild': [B.shape[2], B.shape[1]], 'schatten': [S.shape[2], S.shape[1]], 'richtung': richtung}, open(os.path.join(d, 'stuhl.json'), 'w'))
    r.use_border = r.use_crop_to_border = r.film_transparent = False; s.camera = alt_kam
    print('STUHL', id, B.shape, S.shape, flush=True)


if ANSICHT == 'a':
    if _v == 'u':
        Q('uk1', ((-1.5, -2.9, 1.35), (.45, .4, .95), 28), ((-.9, -3.0, 1.3), (.5, .4, .95), 28))            # wie tk1, DUs Stuhl angeschoben
        Q('ukof', ((1.74, 2.2, 1.25), (1.98, 3.35, .38), 27), ((1.77, 2.32, 1.21), (1.99, 3.35, .38), 27), exposure=.45)  # hinter der Arbeitsplatte (bis y 2.18), sonst ragt sie links ins Bild
        Q('ustaub', ((1.74, 2.42, 1.08), (1.99, 3.32, .5), 38), ((1.79, 2.5, 1.05), (2.0, 3.32, .5), 38), exposure=.45)     # nah auf den Staub
        Q('utas', ((.26, -.70, 1.14), (.36, .1, .86), 34), ((.32, -.66, 1.12), (.38, .1, .86), 34))              # beide Tassen (TASSEN in 04_petersen.js)
        Q('uente', ((.06, -.46, .99), (.27, .1, .815), 36), ((.09, -.42, .98), (.27, .1, .815), 36))             # Ente nah, Anker am rechten Rand
              # Koffer im Flur, gross, langsam heran
        stuhl_schub('ufuss', STUEHLE[0], -1, _REIN, _RAUS, ((-.25, -1.85, .55), (-.17, .2, .43), 37))           # Petersen (rechts) schiebt DUs Stuhl nach links raus
    if _v == 'w':
        stuhl_schub('wfuss', STUEHLE[1], 1, _REIN, _RAUS, ((.85, -1.85, .55), (.77, .2, .43), 37))             # gespiegelt: DU (links) schiebt Petersens Stuhl nach rechts raus
if ANSICHT == 'b':                                                                                       # dieselben Kameras wie av1 bis av4
    Q('dv1', ((-1.0, -9.3, 1.5), (.15, -.6, 1.5), 28), ((-.3, -9.0, 1.5), (.1, -.6, 1.5), 28))
    Q('dv2', ((-1.75, -4.3, 1.5), (.1, -.7, 1.35), 28), ((-1.45, -4.05, 1.5), (.1, -.7, 1.35), 28))
    Q('dv3', ((1.7, -3.8, 1.45), (-.05, -.7, 1.4), 29), ((1.45, -3.6, 1.45), (-.05, -.7, 1.4), 29))
    for _i in ('dv4', 'bv4'):                                                                            # Lampe aus / an: ganz kleine Fahrt, beide Shots teilen sich den Weg
        Q(_i, ((.92, -2.78, 1.88), (.02, -.5, 2.44), 32), ((.8, -2.6, 1.92), (0, -.5, 2.46), 32))
