"""Kamerafahrten klasse (Version 2). a = Blick zur Tafel, b = Pult mit Rueckwand."""
# ---------- Kapitel "schule" (shots3d/07_schule.js), Fahrten cs* ----------
def Q(id, *S, **k):
    fahrt('klasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
if ANSICHT == 'a':
    Q('cs1', ((-1.7, -2.6, 1.35), (.15, 1.5, 1.0), 28), ((-.7, -2.5, 1.25), (.2, 1.5, 1.0), 28), ((.35, -2.2, 1.18), (.3, 1.5, 1.0), 28))   # durch die stehende Klasse
    Q('cs2', ((1.75, -1.75, 1.55), (-.7, 1.7, .85), 28))                                                                           # von rechts, leicht von oben (steht)
if ANSICHT == 'b':
    Q('cs3', ((-1.35, -1.45, 1.3), (.1, .6, .95), 29), ((-.85, -1.5, 1.22), (.1, .6, .96), 29))                                       # am Pult, Halbprofil
    Q('cs4', ((1.35, -1.15, 1.2), (.0, .7, 1.0), 30))                                                                              # Gegenseite (steht)
# ---------- Folge 2 (ep02-lautstaerke), Fahrten e2* ----------
if  any(_w.startswith('e2') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN2 = '--final' in sys.argv; bpy.context.view_layer.update()

    def Z(id, *S, **k):
        fahrt('klasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN2 else 0, 'samples': 6 if _FIN2 else 3, **k})
    if ANSICHT == 'b':                                                      # Hauptpult fuer zwei: DU links (x -.42), Pelin rechts (x .42)
        for _o in [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and abs((o.matrix_world @ Vector(o.bound_box[0])).x) < .4 and .3 < (sum((o.matrix_world @ Vector(c)).y for c in o.bound_box) / 8) < .95 and max((o.matrix_world @ Vector(c)).z for c in o.bound_box) < 1.05]:
            _o.hide_render = True
        place(lambda: chair('#e8553c'), -.42, .62, 0); place(lambda: chair('#3f8fd0'), .42, .62, 0)
        Z('e2k1', ((-1.75, -1.95, 1.4), (-.05, .6, .95), 28), ((-1.05, -1.9, 1.3), (-.05, .6, .97), 28))
        Z('e2k2', ((-.85, -.75, 1.12), (-.4, .65, 1.05), 27))
        Z('e2k3', ((1.55, -.8, 1.2), (-.15, .62, .99), 30))
        Z('e2k4', ((-.42, .74, 1.42), (-.36, .02, .7), 30))
        Z('e2k5', ((2.7, -2.75, 1.95), (-.6, 1.3, .85), 24))
        Z('e2k6', ((.95, -.7, 1.12), (.42, .65, 1.04), 27))
    if ANSICHT == 'a':
        Z('e2t1', ((-1.5, -2.3, 1.5), (.25, 3, 1.4), 28), ((-.8, -2.2, 1.45), (.25, 3, 1.4), 28))
        Z('e2t2', ((1.45, .45, 1.5), (.2, 2.7, 1.42), 32))
        Z('e2t3', ((-.75, -2.2, 1.62), (.25, 2.6, 1.3), 30))
        if 'e2x1' in sys.argv[sys.argv.index('--fahrt') + 1]:                 # Tafel ist weg
            for _o in list(bpy.data.objects):
                if _o.type in ('MESH', 'CURVE', 'FONT'):
                    _c = sum(((_o.matrix_world @ Vector(c)) for c in _o.bound_box), Vector()) / 8
                    if _c.y > 3.25 and -2.4 < _c.x < 2.3 and .9 < _c.z < 2.45 and _o.dimensions.x < 4.4:
                        _o.hide_render = True
            box(-.2, 3.488, 1.0, 3.9, .012, 1.25, mat('#e2b268', .95), 0)
            for _x in (-1.9, 1.5):
                cyl(_x, 3.48, 2.1, .02, .03, '#5a5a66', rot=(90, 0, 0))
            Z('e2x1', ((1.45, .1, 1.5), (.2, 2.7, 1.36), 30))
            Z('e2x1w', ((-1.9, -2.4, 1.55), (.3, 3, 1.25), 26))

# ---------- Folge 3, Kapitel "schule" (ep03-nein-verboten/shots3d/07_schule.js), Fahrten e3b_* ----------
# Die Kulisse wird nur fuer diese Fahrten umgebaut (Doppeltisch fuer DU und das Krokodil, Striche fuer zwei Jahre, Buch auf Seite neun).
_e3 = sys.argv[sys.argv.index('--fahrt') + 1]
if _e3 == 'alle' or 'e3b_' in _e3:
    def _weg(*wort):
        for o in [o for o in bpy.data.objects if o.type == 'FONT' and o.data.body in wort]:
            bpy.data.objects.remove(o)

    def _striche(x0, x1, z0, z1, m, h=.085, y=0, seed=3):
        """Strichliste (Fuenferpaeckchen) an der Wandebene y."""
        r = random.Random(seed)
        me = bpy.data.meshes.new('st')
        bm = bmesh.new()

        def st(a, b, c, d, w=.0055):
            n = Vector((-(d - b), 0, c - a)).normalized() * w
            p, q = Vector((a, y, b)), Vector((c, y, d))
            bm.faces.new([bm.verts.new(v) for v in (p - n, q - n, q + n, p + n)])
        z = z1 - h
        while z > z0:
            x = x0
            while x + .115 < x1:
                for i in range(4):
                    a = x + i * .024 + r.uniform(-.003, .003)
                    st(a, z + r.uniform(-.004, .004), a + r.uniform(-.006, .006), z + h * .82)
                st(x - .014, z + h * .12, x + .088, z + h * .7)
                x += .14
            z -= h * 1.28
        bm.to_mesh(me)
        bm.free()
        return _lk(bpy.data.objects.new('st', me), m)

    def _buch9():
        """Offenes Buch, Leser steht bei -y. Links 4 Blatt, rechts 200 unberuehrte Seiten, obenauf Seite 9: abgegriffen."""
        alt, neu = mat('#c9ad78', .95, noise=.35, noise_scale=26), mat('#fffdf4', .8)
        box(0, 0, 0, .47, .325, .006, mat('#3f7fd1', .7), .003)
        box(.113, 0, .006, .216, .3, .05, neu, .004)                         # der dicke Rest
        for i in range(8):
            box(.114, -.0008, .0105 + i * .0058, .2165, .3, .0004, '#e2dccb', 0)
        box(-.113, 0, .006, .216, .3, .005, alt, .002)
        rand = [(.004, -.15), (.19, -.15), (.197, -.143), (.221, -.137), (.216, -.05), (.223, .02), (.217, .062), (.196, .07), (.203, .086), (.181, .094), (.186, .113), (.163, .12), (.165, .15), (.004, .15)]
        o = prism(rand, .0016, alt, (0, 0, .0585), (-90, 0, 0))               # Seite 9 mit Bissrand oben rechts
        o.location.z = .0585
        z = .0605
        T = mat('#6b5638', .95)
        text('9', .168, -.098, z + .0004, .1, mat('#d8382e', .9), (0, 0, 0), .0006)
        text('1 + 1 =', .09, .1, z, .058, T, (0, 0, 0), .0004, F)
        for i, w_ in enumerate((.17, .15, .165, .1)):
            box(.012 + w_ / 2, .045 - i * .024, z - .0002, w_, .005, .0006, '#a58c60', 0)
        for x_, y_, r_, c_ in ((.155, -.095, .036, '#a88a55'), (.19, -.03, .028, '#ad8f5a'), (.05, -.105, .03, '#b0935e'), (.1, .0, .034, '#b89c68')):  # Fingerstellen
            cyl(x_, y_, z - .0012, r_, .0009, mat(c_, 1, noise=.3, noise_scale=30), seg=28).scale = (1.15, .8, 1)
        tube([(.07 + math.cos(t) * .032, -.06 + math.sin(t) * .032, z) for t in [i / 28 * 6.283 for i in range(28)]], .0016, '#7a4a24', True)   # Tassenrand
        for x_, y_, a_ in ((.105, -.03, 24), (.05, .06, -38), (.2, .035, 80)):                                                                  # Klebestreifen
            box(x_, y_, z, .085, .02, .0008, mat('#efe6c0', .25), 0, a_)
        for i, w_ in enumerate((.15, .17, .12, .16, .14)):
            box(-.2 + w_ / 2, .09 - i * .035, .0112, w_, .005, .0006, '#a58c60', 0)

    def _schild(wort, x, y, c, w_=.36, gr=.072):
        """Gefaltetes Namensschild, Schrift nach -y."""
        def f():
            for s in (-1, 1):
                o = box(0, s * .032, 0, w_, .004, .125, '#fffaf0', .001)
                o.rotation_euler = (math.radians(s * 15), 0, 0)
                o.location.z = .06
            text(wort, 0, -.0365, .061, gr, mat(c, .8), (75, 0, 0), .0012)
        place(f, x, y, .706, 0)

    if ANSICHT == 'a':
        _weg('7 x 8 = 56', '12 + 9 = 21', '36 : 4 = ?', 'Mathe', 'S. 12', 'Nr. 3', 'Mo')
        for o in [o for o in bpy.data.objects if o.type == 'MESH' and abs(o.location.x - (tx - 2.04)) < .02 and abs(o.location.y - (B - .23)) < .01]:
            bpy.data.objects.remove(o)
        text('Seite 9', tx - .75, yy, 2.0, .36, mat('#ffe27a', .95), extrude=.001, font=F)
        for i in range(3):
            box(tx - .75 + .02 * i, yy, 1.765 - i * .022, 1.15 - .1 * i, .004, .011, mat('#ffe27a', .95), 0)
        text('1 + 1 = Ja', tx - .75, yy, 1.4, .33, ch, extrude=.001, font=F)
        place(lambda: _striche(-.3, .32, .06, 1.2, ch), tx - 2.04, B - .235, 1.07, 14)          # Tafelfluegel voll
        place(lambda: _striche(-.3, .32, .4, 1.2, ch, seed=5), tx + 2.04, B - .235, 1.07, -14)
        _striche(-3.72, -2.98, 1.05, 2.55, mat('#8a5a2c', .95), y=B - .012, seed=8)                  # und auf der Wand geht es weiter
        place(lambda: (desk(1.7), pencils(-.02, .14, .705, '#3f7fd1'), box(-.42, -.03, .705, .4, .27, .02, '#fff6e0', .003, 3), box(.42, -.03, .705, .4, .27, .02, '#fff6e0', .003, -4)), .1, .55, 0)
        place(lambda: chair('#e8553c'), -.32, .07, 0, 180)
        place(lambda: chair('#ffb52e'), .52, .07, 0, 180)
        place(lambda: pupil(1), -1.12, -.95, 0, 2)
        place(lambda: schoolbag('#5db04a', '#ffd23e'), 1.12, .2, 0, 200)
        Q('e3b_s1', ((2.3, -2.2, 1.75), (-.15, .9, .93), 28), ((1.7, -2.45, 1.68), (-.15, .9, .95), 28))   # Totale von schraeg hinten
        Q('e3b_s2', ((1.0, .2, 1.34), (-.35, 2.75, 1.3), 30), ((.85, .42, 1.35), (-.35, 2.75, 1.32), 30))   # Lehrerin halbnah
        Q('e3b_s3', ((1.45, -.95, 1.28), (-.25, 2.1, 1.12), 30))                                             # ueber die Schulter des Krokodils (steht)
        Q('e3b_s4', ((-.75, .7, 1.4), (-2.35, 3.3, 1.5), 29))                                                # Strichliste (steht)
    if ANSICHT == 'b':
        bpy.context.view_layer.update()
        for o in list(fg) + list(bpy.data.objects):
            try:
                a = [o.matrix_world @ Vector(v) for v in o.bound_box]
            except ReferenceError:
                continue
            x_, y_, z_ = [(min(p[i] for p in a), max(p[i] for p in a)) for i in range(3)]
            if x_[0] > -.9 and x_[1] < .9 and y_[0] > -.45 and y_[1] < .95 and z_[1] < 1.2 and (z_[0] > .7 or y_[0] > .32) and z_[1] > .02 and o.type != 'LIGHT':
                bpy.data.objects.remove(o)
        place(lambda: chair('#e8553c'), -.42, .62, 0)
        place(lambda: chair('#ffb52e'), .42, .62, 0)
        place(_buch9, -.42, .06, .706, 180)
        place(lambda: (box(0, 0, 0, .46, .32, .006, mat('#e8553c', .7), .003), box(.113, 0, .006, .214, .3, .045, '#fffdf4', .004), box(-.113, 0, .006, .214, .3, .006, '#e2cfa2', .002)), .42, .08, .706, 176)
        pencils(0, .12, .706, '#ffb52e')
        _schild('DU', -.42, -.185, '#1f7d72', .26)
        _schild('KROKODIL', .42, -.185, '#2f8f46', .4)
        for i, (x_, y_, w_) in enumerate(((-1.95, .35, 3), (2.0, .3, -4))):
            place(lambda: (desk(), chair(['#3f8fd0', '#e8553c'][i]), box(0, .02, .705, .4, .27, .02, '#fff6e0', .003, 4), pencils(.42, .1, .705, ['#ff7a4a', '#6cc4e8'][i])), x_, y_, 0, w_)
        Q('e3b_s5', ((-.95, -1.6, 1.25), (-.35, .5, 1.03), 28), ((-.35, -1.75, 1.22), (.05, .5, 1.03), 28))        # DU, dann das Krokodil
        Q('e3b_s6', ((-.02, -1.12, 1.0), (.48, .0, .9), 33), ((.06, -1.06, .99), (.48, .0, .9), 33))          # Namensschild
        Q('e3b_s7', ((1.75, -1.95, 1.55), (.05, .8, .93), 27))                                                 # die Klasse ruft Ja (steht)
        Q('e3b_s8', ((-.05, -1.35, 1.12), (.07, .5, 1.06), 28))                                                # Krokodil gross (steht)
        Q('e3b_s9', ((-.34, .64, 1.08), (-.46, .06, .735), 36), ((-.42, .55, 1.0), (-.5, .06, .735), 36))   # Seite neun
# ---------- Folge 3 (shots3d/07_schule.js), Fahrten n* : nur wenn verlangt ----------
if any(_w.startswith('n') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def N(id, *S, **k):
        fahrt('klasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})

    def _weg(x0, x1, y0, y1, z0, z1):
        """alles entfernen, was ganz in diesem Quader liegt"""
        bpy.context.view_layer.update()
        for o in list(bpy.data.objects):
            if o.type in ('MESH', 'CURVE', 'FONT') and o.name in bpy.context.scene.objects:
                P = [o.matrix_world @ bl.Vector(c) for c in o.bound_box]
                if all(x0 <= p.x <= x1 and y0 <= p.y <= y1 and z0 <= p.z <= z1 for p in P):
                    bpy.data.objects.remove(o)
    if ANSICHT == 'a':
        N('n1', ((-1.9, -1.0, 1.3), (-.1, 2.8, 1.35), 28), ((-1.55, -.8, 1.3), (-.05, 2.8, 1.35), 28))    # Lehrerin an der Tafel
    if ANSICHT == 'b':
        _weg(-.3, .3, .3, .95, -.02, .95)
        for _x, _q in ((-.42, '#e8553c'), (.42, '#5db04a')):
            place(lambda: chair(_q), _x, .62, 0)
        N('n2', ((-.35, -2.2, 1.3), (.02, .8, .98), 28), ((0.0, -1.8, 1.25), (.02, .8, .98), 28))          # DU und das Krokodil
        N('n3', ((1.5, -1.45, 1.35), (-.35, 1.1, .95), 28), ((1.2, -1.5, 1.32), (-.35, 1.1, .95), 28))      # ganze Klasse schraeg
