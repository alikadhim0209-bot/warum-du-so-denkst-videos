"""Kamerafahrten kinderzimmer (Version 2)."""
# ---------- Kapitel "pause" (shots3d/05_pause.js) ----------
if ANSICHT == 'a' and any(_w.startswith('pau') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    fahrt('kinderzimmer', 'pau1', [{'pos': (-2.0, -1.55, .8), 'ziel': (.25, .7, .62), 'linse': 29}, {'pos': (-1.55, -1.35, .78), 'ziel': (.25, .7, .62), 'linse': 29}], flicken=2 if '--final' in sys.argv else 0)
# ---------- Kapitel "schule" (shots3d/07_schule.js), Fahrten cs* ----------
if any(_w.startswith('cs') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def Q(id, *S, **k):
        fahrt('kinderzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
    if ANSICHT == 'a':
        Q('cs1', ((-1.75, -2.05, 1.0), (.15, .7, .86), 27), ((-.75, -2.25, 1.12), (.1, .7, .86), 27))      # Morgen, dann um den Standfuss herum
        Q('cs2', ((1.95, -1.6, 1.3), (-.55, .45, .72), 28), ((1.25, -1.85, 1.1), (-.5, .45, .74), 28))    # Gegenseite, Regal links
        Q('cs3', ((.75, -1.75, .42), (-.05, .15, .36), 33))                                              # tief: die Beine (steht)
    if ANSICHT == 'b':
        bpy.context.scene.view_settings.exposure = .5
        bl._world('#8fa6f0', '#8fa6f0', .62)
        gegenwand(-2.4, 6.0, H, mat('#6fa6d8', noise=.05), sockel=mat('#3b7cc0'), sockelh=1.0, leiste='#fff6e6', tuer=None, bilder=[(-1.0, 1.45, .7, .5, '#ffcf5a'), (.35, 1.4, .5, .62, '#ff8a4a'), (1.3, 1.5, .5, .4, '#7cc65c')])
        _alt = set(bpy.data.objects)
        box(-.4, -2.15, 0, 1.6, .4, .62, mat('#59b8e6', .6), .02); box(-.4, -2.15, .62, 1.66, .44, .05, mat('#ffd23e', .6), .015)
        for _i, _q in enumerate(('#ff7a5a', '#ffd23e', '#5db04a')):
            box(-.95 + _i * .55, -1.94, .1, .48, .03, .44, mat(_q, .7), .015)
        for _i, _q in enumerate(('#e8553c', '#ffd23e', '#5db04a')):
            box(-.9 + _i * .2, -2.15, .67, .16, .16, .16, mat(_q), .015)
        ball(.1, -2.15, .82, .14, mat('#ff7a3c', .6))
        for _o in [_o for _o in bpy.data.objects if _o not in _alt]:
            _o.visible_shadow = False
        Q('cs4', ((-1.35, -1.75, 1.42), (.28, 1.9, .92), 29), ((-.85, -1.5, 1.32), (.34, 1.9, .94), 29))      # ueber DUs Ruecken zur Tuer
        Q('cs5', ((.62, 3.42, 1.28), (-.42, .0, .82), 27))                                               # aus dem Flur zurueck (steht)
        Q('cs6', ((-.42, .95, 1.22), (.5, 3.0, 1.0), 30), ((-.25, 1.25, 1.16), (.5, 3.0, 1.0), 30))           # Opa in der Tuer, nah
# ---------- Folge 2 (ep02-lautstaerke), Fahrten e2* ----------
if  any(_w.startswith('e2') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN2 = '--final' in sys.argv; bpy.context.view_layer.update()

    def Z(id, *S, **k):
        fahrt('kinderzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN2 else 0, 'samples': 6 if _FIN2 else 3, **k})
    box(-.36, B - .26, 0, .4, .4, .5, mat('#c98746', wood=True), .02); box(-.36, B - .475, .22, .32, .02, .22, mat('#e0a062', wood=True), .01); ball(-.36, B - .5, .33, .022, mat('#e2ab3c', .3, .6), sub=3)
    if ANSICHT == 'a':
        Z('e2a1', ((-2.0, -2.4, 1.5), (-.45, 1.6, .85), 27), ((-1.2, -2.4, 1.42), (-.45, 1.6, .85), 27))
        Z('e2a2', ((.8, -.3, 1.25), (-.75, 1.9, .82), 25))                             # Bett und Nachttisch
        Z('e2a3', ((-1.0, -1.7, 1.35), (.15, 1.0, 1.0), 29), ((-.6, -1.75, 1.3), (.15, 1.0, 1.0), 29))    # DU und Irmi
        Z('e2a4', ((-.95, -.25, 1.32), (.5, 1.05, 1.16), 29))                         # ueber DU auf Irmi
        Z('e2a5', ((1.35, -.4, 1.3), (-.45, .9, 1.08), 29))                            # ueber Irmi auf DU
        Z('e2a6', ((-.1, .95, .92), (-.38, 2.1, .62), 36))                             # Wecker nah
    if ANSICHT == 'b':
        bpy.context.scene.view_settings.exposure = .55
        bl._world('#8fa6f0', '#8fa6f0', .62)
        Z('e2b1', ((-2.05, -1.55, 1.2), (.15, 1.7, .98), 28), ((-1.75, -1.65, 1.18), (.15, 1.7, .98), 28))   # DU vorn, Irmi in der Tuer
        Z('e2b2', ((-.55, .35, 1.35), (.5, 2.4, 1.14), 34))                             # Irmi in der Tuer
        Z('e2b3', ((-1.55, -1.35, 1.0), (-.75, .25, .86), 36))                         # DU nah
        Z('e2b4', ((.65, -.35, 1.25), (-1.15, 1.95, .62), 29))                         # Bett bei Nacht
        Z('e2b6', ((-.1, .95, .92), (-.38, 2.1, .62), 36))                             # Wecker bei Nacht
