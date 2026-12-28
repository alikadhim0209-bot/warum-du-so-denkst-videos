import os
"""Kamerafahrten in und vor der Baeckerei (Version 2). a: Raum x -3.7..3.7, y -2.5..2.5, Theke x .1..3.68, y .2..1.04 (Platte z 1.04), Tuer links (y .7). b: Gehweg y -1.4..2, Fassade y 2.2."""
_FIN = '--final' in sys.argv


class cap:
    def __enter__(self):
        self.a, self.o = set(bpy.data.objects), []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def group(fn, x, y, z=0, rot=0, s=1.0):
    with cap() as c:
        fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler, e.scale = (x, y, z), (0, 0, math.radians(rot)), (s, s, s)
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o


def L(id, *P, **k):
    fahrt('baeckerei', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': int(os.environ.get('FAHRT_FLICKEN', 2)) if _FIN else 0, 'samples': 4 if _FIN else None, **k})


if ANSICHT == 'a':
    _hz = mat('#c47d42', .7, wood=True)
    gegenwand(-2.52, W, H, mat('#9fcfe8', noise=.04, noise_scale=1.5), sockel=_hz, sockelh=.95, leiste='#fff3df', tuer=None, bilder=[(-2.5, 1.45, .7, .55, '#ffd98a'), (-1.45, 1.55, .5, .62, '#ffb38a'), (.4, 1.5, .8, .6, '#a9e0b0'), (2.2, 1.5, .6, .6, '#ffd98a')])
    with cap() as _c:                                              # Bank, Pflanze, Brotkoerbe an der vierten Wand
        box(-1.9, -2.25, .4, 1.7, .4, .06, wd2, .02)
        for _x in (-2.6, -1.2):
            box(_x, -2.25, 0, .07, .34, .4, wd, .012)
        placed(korb_mit(broetchen, 9), -2.35, -2.25, 0, z=.46, s=1.1)
        group(lambda: plant(0, 0, 1.25, '#e07a3f'), -3.3, -2.15)
        group(lambda: plant(0, 0, .8, '#fff3df'), 3.3, -2.15)
    for _o in _c.o:
        _o.visible_shadow = _o.visible_diffuse = False
    L('cb1', ((-2.75, -2.1, 1.5), (.45, .75, 1.02), 27), ((-1.55, -2.3, 1.42), (.5, .75, 1.02), 27))      # Kunden vor der Theke, schraeg von links
    L('cb2', ((2.6, 1.5, 1.74), (-1.4, .05, .95), 26), ((2.4, 1.45, 1.68), (-1.4, .05, .95), 26))          # ueber die Schulter der Verkaeuferin zur Tuer
    L('cb3', ((1.35, -2.25, 1.2), (-.1, .4, 1.0), 28), ((.6, -2.3, 1.15), (.0, .4, 1.0), 28), ((-.3, -2.25, 1.12), (.15, .4, 1.0), 28))   # durch die stehende Welt
    L('cb4', ((.28, -1.95, 1.34), (.27, -.2, 1.06), 33))                                                   # Beutel nah (steht)
if ANSICHT == 'b':
    L('cb5', ((-1.7, -2.6, 1.3), (1.15, 1.5, 1.12), 28), ((-.6, -2.9, 1.35), (.75, 1.5, 1.12), 28), ((.5, -2.95, 1.4), (.35, 1.5, 1.12), 28))  # vor dem Laden
    L('cb6', ((1.9, -1.75, 1.45), (.05, .9, 1.22), 30))                                                   # Wache/Zeuge (steht)
# ---------- Folge 4: das Extrabrett mit vierzehn Kuchen links neben der Theke ----------
if ANSICHT == 'a' and sys.argv[sys.argv.index('--fahrt') + 1][:2] == 'sc':
    with cap() as _c:
        for _z in (.78, 1.14):
            box(-1.0, 1.75, _z, 2.5, .4, .045, mat('#d99a52', .6, wood=True), .012)
        for _s in (-1, 1):
            box(-1.0 + _s * 1.2, 1.75, 0, .06, .36, 1.5, mat('#c47d42', .7, wood=True), .012)
        for _i in range(14):
            kuchen3d(-2.05 + (_i % 7) * .35, 1.72, .826 if _i < 7 else 1.186, _i * 5 + _i // 6)
    L('sc1', ((.9, -2.2, 1.45), (-.85, 1.3, 1.05), 28), ((.4, -2.3, 1.42), (-.8, 1.3, 1.05), 28), **({'samples': 5} if _FIN else {}))       # Brett mit Kuchen, DU davor
    L('sc2', ((-2.6, -1.7, 1.45), (.55, .75, 1.1), 28), ((-2.1, -1.95, 1.42), (.6, .75, 1.1), 28), **({'samples': 5} if _FIN else {}))      # Theke mit Verkaeuferin
    L('sc3', ((-.35, -.35, 1.3), (1.55, 1.35, 1.2), 32), ((-.2, -.45, 1.3), (1.55, 1.35, 1.2), 32), **({'samples': 5} if _FIN else {}))      # Verkaeuferin nah
    L('sc4', ((1.1, -.9, 1.45), (-.75, .5, 1.2), 32), ((.9, -1.0, 1.43), (-.75, .5, 1.2), 32), **({'samples': 5} if _FIN else {}))           # DU nah
# ---------- Folge 15, Kapitel 02 (Teil D): Pilot backt, steht hinter der Theke (1.75, 1.5) ----------
if ANSICHT == 'a':
    L('d_teig', ((.85, -1.6, 1.62), (1.7, 1.5, 1.62), 26), ((1.2, -1.3, 1.6), (1.72, 1.5, 1.64), 26))   # Pilot auf Tritt z .26
# ---------- Folge 12, Kapitel 14 (Teil D): Oktober. innen Theke mit Baecker bei (1.5, 1.38), aussen Stufe vor der Tuer (Oberkante z .32, x 1.6 .. 3.04, y 1.12 .. 2.2) ----------
_W12 = sys.argv[sys.argv.index('--fahrt') + 1]
if _W12.startswith('e12d'):
    def L12(id, *P, **k):
        fahrt('baeckerei', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 3 if _FIN else 0, 'samples': 6 if _FIN else 3, **k})
    if ANSICHT == 'a':
        L12('e12d_i1', ((2.45, 1.62, 1.68), (-1.3, .5, 1.25), 25), ((2.3, 1.58, 1.66), (-1.3, .46, 1.25), 25))             # ueber die Schulter des Baeckers zur Tuer
        L12('e12d_i2', ((3.05, -1.4, 1.5), (1.2, .65, 1.42), 28), ((2.75, -1.35, 1.46), (1.3, .65, 1.42), 29))              # Tuete ueber die Theke
        L12('e12d_i3', ((.36, -1.35, 1.34), (.3, 1.4, 1.5), 24), ((.46, -1.0, 1.34), (.38, 1.4, 1.54), 24))                 # Augenhoehe von DU: alle gucken ueber die Linse
        L12('e12d_i4', ((2.25, 1.72, 1.5), (1.5, -.7, 1.66), 30), ((2.05, 1.3, 1.44), (1.5, -.7, 1.42), 30))                        # vom Bild herunter auf DUs Gesicht
    if ANSICHT == 'b':
        bpy.context.view_layer.update()
        for _o in list(bpy.data.objects):
            if _o.type not in ('MESH', 'CURVE', 'FONT'): continue
            _p = [_o.matrix_world @ Vector(_c) for _c in _o.bound_box]; _a, _b = [min(q[i] for q in _p) for i in range(3)], [max(q[i] for q in _p) for i in range(3)]
            if _a[0] > 1.7 and _b[0] < 3.1 and _a[1] > 1.95 and _b[1] < 2.32 and _b[2] < 2.6: _o.location.z += .30          # Tuer sitzt auf der Stufe
            elif _a[0] > .95 and _b[0] < 1.95 and _a[1] > .55 and _b[1] < 1.5 and _b[2] < 1.2: _o.location.x -= 1.15        # Aufsteller macht Platz
            elif _b[2] > 1.2 and _a[2] > .6 and _a[2] < .8 and _b[1] < 2.15 and _b[0] - _a[0] > .55 and _b[0] - _a[0] < .95: _o.data = _o.data.copy(); _o.data.materials.clear(); _o.data.materials.append(mat('#e2902f', .9, noise=.35, noise_scale=5, bump=.6, color2='#c4552a'))   # Buchsbaeume herbstlich
        _st = mat('#cbbfb0', .9, noise=.14, noise_scale=8, bump=.15)
        box(2.32, 1.68, 0, 1.44, 1.06, .32, _st, .035); box(2.32, 1.68, .285, 1.50, 1.12, .045, mat('#ddd2c2', .85, noise=.12), .02)
        for _i in range(3): box(1.85 + _i * .48, 1.145, .03, .46, .02, .25, mat(['#bfb2a2', '#c8bbab', '#b9ab9a'][_i], .9, noise=.15), .012)
        def _kuerbis(r=.14, c='#ef7f22'):
            for _j in range(9):
                _q = _j / 9 * 6.283; ball(math.cos(_q) * r * .52, math.sin(_q) * r * .52, r * .72, r * .62, mat(c, .55, noise=.12), scale=(1, 1, 1.12), sub=3)
            tube([(0, 0, r * 1.3), (.01, 0, r * 1.62), (.03, .01, r * 1.8)], r * .1, mat('#5d7a35', .9))
        for _x, _y, _r, _c in ((3.2, 1.18, .17, '#ef7f22'), (3.5, 1.3, .12, '#f5a53a'), (-1.55, 1.5, .16, '#ef7f22'), (-1.2, 1.42, .11, '#e2642a')): placed(lambda: _kuerbis(_r, _c), _x, _y, 40 * _x, z=.02)
        _R = random.Random(12)
        for _i in range(170):                                                                                                  # Laub, am Haus und an der Stufe dichter
            _x, _y = _R.uniform(-5, 5.4), (_R.uniform(.7, 1.9) if _i % 3 else _R.uniform(-1.5, 1.6)); _z = .33 if 1.6 < _x < 3.04 and _y > 1.15 else .025
            if _z > .1 and _y < 1.7: continue
            _o = box(0, 0, 0, _R.uniform(.05, .09), _R.uniform(.035, .06), .006, mat(_R.choice(['#e2902f', '#d5602a', '#f0b43c', '#b8472a', '#c98a3a']), .9), .003); _o.location = (_x, _y, _z); _o.rotation_euler = (_R.uniform(-.25, .25), _R.uniform(-.25, .25), _R.uniform(0, 6.28))
        L12('e12d_a1', ((.9, -2.9, 1.5), (-.35, 1.2, 1.42), 26), ((2.1, -2.75, 1.5), (.75, 1.2, 1.42), 26))                      # mitgehen zur Ladentuer
        L12('e12d_a2', ((1.8, -1.75, 1.22), (2.32, 1.2, 1.2), 28), ((2.1, -1.55, 1.2), (2.34, 1.2, 1.2), 28))                  # beide auf der Stufe
        L12('e12d_a3', ((1.75, -.45, 1.12), (2.55, 1.2, 1.08), 31), ((1.95, -.3, 1.1), (2.56, 1.2, 1.08), 31))                     # Jule nah
