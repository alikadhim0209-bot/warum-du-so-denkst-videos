"""Kamerafahrten kueche (Version 2)."""
# ---------- Folge 12 Teil B: eigene Dateien <set>_ep12b*.py, Fahrten b* ----------
if any(_w.startswith('b') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    import glob as _gl
    for _p in sorted(_gl.glob(os.path.join(ROOT, 'sets', 'fahrten', 'kueche_ep12b*.py'))):
        exec(compile(open(_p).read(), _p, 'exec'), globals())
# ---------- Kapitel "pause" (shots3d/05_pause.js), Fahrten pau* ----------
# Nur wenn eine pau-Fahrt verlangt ist: vierte Wand eingerichtet, Esstisch fuer drei (Opas Platz rechts bleibt fuer den Rollstuhl frei).
if ANSICHT == 'a' and any(_w.startswith(('pau', 'st')) for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN = '--final' in sys.argv

    def P(id, *S, **k):
        fahrt('kueche', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if _FIN else 0, **k})
    _world('#fff7ea', '#fff4e2', .56)
    bpy.context.scene.view_settings.exposure = .16
    for _o in CA.o:                                                         # beide Stuehle weg, neue an ihren Platz
        bpy.data.objects.remove(_o)
    group(chair, TX - .12, TY + .8, 0, 4); group(chair, TX - .92, TY - .02, 0, 84)
    gegenwand(-3.35, 7.0, H, mat('#f4cd84', noise=.05, noise_scale=1.5), sockel=mat('#5fae8a', .55), sockelh=.9, leiste='#fff3dc', tuer=None, bilder=[(-1.9, 1.5, .5, .4, '#8fd0ff'), (-1.25, 1.62, .4, .5, '#ffb38a'), (2.5, 1.45, .56, .62, '#a9e0b0')])
    with cap() as _c:                                                       # Buffet, Regal, Pflanze an der vierten Wand
        box(.6, -3.12, .08, 1.9, .42, .82, mat(GREEN, .55), .01); box(.6, -3.12, .9, 1.98, .48, .05, mat(OAK, .5, wood=True), .012)
        for _i in range(4):
            box(-.1 + _i * .47, -2.9, .14, .45, .03, .7, mat(GREEN2, .5), .012); ball(-.1 + _i * .47 + .15, -2.87, .72, .02, BRASS, sub=3)
        for _z in (1.5, 1.95):
            box(.6, -3.2, _z, 1.7, .22, .035, mat(OAK, wood=True), .01)
        for _i, _q in enumerate(('#5fb0d8', '#ffc24a', '#f0604d', '#5fae8a', '#fff1d2', '#5fb0d8')):
            cyl(-.05 + _i * .26, -3.2, 1.535, .05, .1, mat(_q, .4), r2=.06, bevel=.006); cyl(-.05 + _i * .26, -3.26, 2.11, .12, .015, mat(_q, .3), rot=(80, 0, 0), bevel=.004)
        cyl(.1, -3.12, .95, .09, .2, mat('#f0604d', .4), r2=.12, bevel=.01); cyl(1.2, -3.12, .95, .14, .1, mat('#5fb0d8', .3), r2=.2, bevel=.01)
        for _i, _q in enumerate(('#e8432f', '#ffc21f', '#8ccb3e')):
            ball(1.12 + _i * .09, -3.12, 1.08, .06, mat(_q, .4), sub=3)
        group(lambda: plant(0, 0, 1.15, '#e07a3f'), -2.75, -2.95)
        # rechte Wand ueber Opas Platz: Bild und Regal
        group(lambda: picture(0, 0, 1.62, .62, .5, '#8fd0ff', '#ffe28a'), 3.495, -.15, 0, -90); group(lambda: picture(0, 0, 1.72, .4, .5, '#a9e0b0', '#fff3d6', frame='#fff3dc'), 3.495, .62, 0, -90)
        box(3.4, -1.15, 1.5, .2, .9, .035, mat(OAK, wood=True), .01)
        for _i, _q in enumerate(('#5fb0d8', '#f0604d', '#ffc24a', '#5fae8a')):
            cyl(3.4, -1.48 + _i * .22, 1.535, .055, .15, mat(_q, .4), r2=.065, bevel=.006)
        # linke Wand: Bilder, Besen, Eimer, Kiste
        group(lambda: picture(0, 0, 1.5, .52, .42, '#8fd0ff', '#ffe28a'), -3.495, .95, 0, 90); group(lambda: picture(0, 0, 1.62, .4, .5, '#ffb38a', '#fff3d6', frame='#fff3dc'), -3.495, .3, 0, 90)
        cyl(-3.3, 1.35, 0, .16, .34, mat('#5fb0d8', .4), r2=.2, bevel=.012); tube([(-3.38, 1.5, .03), (-3.45, 1.52, 1.35)], .014, mat('#c98748', wood=True)); box(-3.38, 1.5, 0, .1, .28, .14, mat('#f0604d', .9), .02)
        box(-3.2, .45, 0, .42, .62, .3, mat('#d99a56', .7, wood=True), .02)
        for _i, _q in enumerate(('#e8432f', '#ffc21f', '#8ccb3e', '#ff9a2e', '#e8432f', '#8ccb3e')):
            ball(-3.28 + (_i % 2) * .16, .25 + _i // 2 * .19, .33, .085, mat(_q, .4), sub=3)
        group(chair, -1.7, -2.9, 0, 172)
    for _o in _c.o:
        _o.visible_shadow = _o.visible_diffuse = False

    P('pau1', ((1.45, -1.15, 1.0), (.12, .7, .92), 28), ((.6, -1.6, 1.08), (.12, .7, .92), 28), ((-.35, -1.6, 1.14), (.12, .7, .92), 28))    # um den stehenden Keks herum
    P('pau2', ((3.05, -1.35, 1.35), (-1.1, 1.7, 1.0), 30), ((1.95, -1.05, 1.32), (-1.2, 1.7, 1.02), 30), ((.75, -.75, 1.3), (-1.3, 1.7, 1.05), 30))   # lang am Esstisch vorbei zum Herd
    P('pau3', ((-2.85, .5, 1.12), (-1.15, 1.7, 1.06), 28), ((-2.2, .1, 1.2), (-1.2, 1.7, 1.06), 28), ((-1.35, -.1, 1.26), (-1.25, 1.7, 1.06), 28))    # durch die stehenden Nudeln
    P('pau4', ((-2.85, .5, 1.3), (.35, 1.75, 1.0), 27), ((-2.55, .25, 1.28), (.35, 1.75, 1.0), 27))                                            # vom Herd zur Tuer
    P('pau5', ((.3, -1.75, 1.6), (1.95, .75, .98), 29), ((.95, -1.5, 1.42), (2.35, .7, 1.0), 30), ((1.65, -.95, 1.28), (2.85, .6, 1.05), 31))      # Abendessen: Tisch -> Opa
    P('pau6', ((-.6, -.1, 1.22), (-1.32, 2.05, 1.02), 34))                                                                                     # Topf nah (steht)
    P('pau7', ((.1, 2.1, 1.42), (-1.22, 1.4, 1.12), 24))                                                                                    # Blick vom Herd zurueck (steht)
    P('pau8', ((-2.0, -.35, 1.62), (-2.72, 1.75, 1.06), 31))                                                                                    # Kuehlschrank (steht)
    # ---------- Folge 4 ----------
    P('st1', ((-1.75, -.55, 1.4), (-.45, 1.9, 1.1), 29), ((-1.45, -.65, 1.38), (-.4, 1.9, 1.1), 29), samples=5 if _FIN else 3)      # Toaster
    P('st2', ((.55, -1.95, 1.4), (1.9, .7, .95), 29), ((.9, -2.0, 1.36), (1.9, .7, .95), 29), samples=5 if _FIN else 3)          # Esstisch
    P('st3', ((2.9, -1.3, 1.45), (.6, 1.3, 1.0), 28), ((2.5, -1.45, 1.4), (.6, 1.3, 1.0), 28), samples=5 if _FIN else 3)          # Tisch mit Zeile dahinter
# ---------- Kapitel "schule" (shots3d/07_schule.js), Fahrten cs* ----------
if ANSICHT == 'a' and any(_w.startswith('cs') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    bpy.context.scene.view_settings.exposure = .1
    fahrt('kueche', 'cs1', [{'pos': (-1.15, -1.75, 1.2), 'ziel': (.45, 1.1, .92), 'linse': 28}], samples=4 if '--final' in sys.argv else 3)                 # Ei in Ruhe (steht)
# ---------- Folge 2 (ep02-lautstaerke), Fahrten e2* ----------
if ANSICHT == 'a' and any(_w.startswith('e2') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN2 = '--final' in sys.argv; bpy.context.view_layer.update()

    def Z(id, *S, **k):
        fahrt('kueche', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN2 else 0, 'samples': 6 if _FIN2 else 3, **k})
    bpy.context.scene.view_settings.exposure = .1
    for _o in CA.o:
        bpy.data.objects.remove(_o)
    group(chair, TX - .86, TY, 0, 90); group(chair, TX + .86, TY, 0, -90)      # DU links, Tante Irmi rechts
    for _o in [o for o in bpy.data.objects if o.name.startswith('e') and False]:
        pass
    for _o in [o for o in bpy.data.objects if o.type in ('MESH', 'CURVE') and max(o.dimensions) < .6]:      # alte Uhr links weg, eine ueber der Tuer
        _c = sum(((_o.matrix_world @ Vector(c)) for c in _o.bound_box), Vector()) / 8
        if abs(_c.x - 1.27) < .26 and _c.y > 2.3 and abs(_c.z - 2.42) < .26:
            bpy.data.objects.remove(_o)
    group(uhr, DX, YB - .03, 2.5, 0, .8)
    gegenwand(-4.6, 7.4, H, mat('#f4cd84', noise=.05), sockel=mat('#5fae8a', .55), sockelh=.9, leiste='#fff3dc')
    group(lambda: picture(0, 0, 1.55, .62, .5, '#8fd0ff', '#ffe28a'), 3.495, .55, 0, -90)
    if 'e2n' not in sys.argv[sys.argv.index('--fahrt') + 1]:
        Z('e2k1', ((1.35, -2.75, 1.45), (1.98, .6, 1.0), 28), ((1.9, -2.7, 1.4), (1.98, .6, 1.0), 28))   # beide am Tisch
        Z('e2k2', ((.42, -.5, 1.42), (2.75, .72, 1.02), 28))                          # ueber DU auf Irmi
        Z('e2k3', ((3.3, -.75, 1.42), (1.2, .72, 1.0), 28))                           # ueber Irmi auf DU
        Z('e2k4', ((1.95, -.75, 1.18), (2.8, .62, 1.14), 27))                        # Irmi nah
        Z('e2k5', ((2.05, -.75, 1.14), (1.15, .62, 1.06), 28))                        # DU nah
        Z('e2k6', ((1.35, -.4, 1.5), (2.0, 2.5, 1.5), 25))                           # Tuer mit Uhr
        Z('e2k7', ((-1.6, -2.7, 1.6), (1.35, 1.0, .98), 30), ((-1.0, -2.8, 1.55), (1.4, 1.0, 1.0), 30))   # ganze Kueche
        Z('e2k8', ((1.2, -.45, 1.2), (1.98, .62, .8), 36))                            # Tischplatte
        Z('e2k9', ((1.3, -.9, 1.35), (-1.1, 2.1, 1.05), 28))                          # Herd, Wand, Regal
# ---------- Folge 3 (shots3d/05_muetze.js), Fahrten n* : nur wenn verlangt ----------
if ANSICHT == 'a' and any(_w.startswith('n') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def N(id, *S, **k):
        fahrt('kueche', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
    N('n1', ((1.2, -1.75, 1.2), (1.95, .95, .92), 29), ((1.45, -1.45, 1.14), (1.96, .95, .92), 29))      # Esstisch von vorn
    N('n2', ((2.75, -1.55, 1.32), (.7, 1.25, 1.02), 28), ((2.45, -1.5, 1.28), (.7, 1.25, 1.02), 28))     # Gegenseite, Kuechenzeile
# ---------- Folge 9, Teil A (ep09-schatten/shots3d/02_frueh.js): Ofen nah, nur Entwurf ohne Flicken ----------
if ANSICHT == 'a' and any(_w.startswith('a_') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    fahrt('kueche', 'a_ofen', [{'pos': (-.75, .25, .95), 'ziel': (-1.6, 1.85, .55), 'linse': 30}, {'pos': (-.85, .42, .92), 'ziel': (-1.6, 1.85, .55), 'linse': 30}], **{'flicken': 2 if '--final' in sys.argv else 0})
    fahrt('kueche', 'a_tresen', [{'pos': (.3, -.75, 1.3), 'ziel': (.8, 2.0, .92), 'linse': 30}, {'pos': (.36, -.45, 1.28), 'ziel': (.8, 2.0, .92), 'linse': 30}], **{'flicken': 2 if '--final' in sys.argv else 0})   # Arbeitsplatte rechts: der Pfeffer steht jetzt dort
