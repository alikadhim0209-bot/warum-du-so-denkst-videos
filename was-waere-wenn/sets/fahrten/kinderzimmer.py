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
        Q('cse7c', ((.35, -.75, 1.55), (1.2, 2.4, 1.5), 27), ((.5, -.6, 1.55), (1.2, 2.4, 1.5), 27))      # Folge 7 Teil C, Kapitel 16: DU am Fenster
        Q('cs5', ((.62, 3.42, 1.28), (-.42, .0, .82), 27))                                               # aus dem Flur zurueck (steht)
        Q('cs6', ((-.42, .95, 1.22), (.5, 3.0, 1.0), 30), ((-.25, 1.25, 1.16), (.5, 3.0, 1.0), 30))           # Opa in der Tuer, nah

# ---------- Folge 4 (ep04-strasse) ----------
def Q4(id, *S, **k):
    fahrt('kinderzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
_W4 = sys.argv[sys.argv.index('--fahrt') + 1]
if ANSICHT == 'c':
    Q4('sb1', ((-1.5, -2.2, 1.4), (.45, .7, 1.25), 28), ((-1.1, -2.3, 1.4), (.45, .7, 1.25), 28))         # vor dem Spiegel
    Q4('sb2', ((1.35, -1.5, 1.45), (-.3, .5, 1.2), 30), ((1.1, -1.6, 1.42), (-.3, .5, 1.2), 30))          # Gegenseite
if ANSICHT == 'a' and _W4[:2] in ('sz', 'sj'):
    rug(-.1, .0, 1.6, .9, '#ffd23e', '#fff0c9')                                                     # der gelbe Teppich
    for _o in bpy.context.scene.collection.objects[-3:]:
        _o.location.z += .008
    if _W4[:2] == 'sj':                                                                             # Jules Matratze
        box(.75, .35, .02, 1.9, .85, .16, mat('#ffffff', .9), .06); box(1.42, .35, .18, .46, .66, .1, mat('#fff3dc', .95), .045); box(.4, .35, .15, 1.2, .9, .07, mat('#7cc6c0', .95, noise=.08), .03)
    for _p in ('sz', 'sj'):
        Q4(_p + '1', ((1.35, -2.0, 1.3), (-.75, 1.0, .75), 28), ((.75, -2.15, 1.25), (-.7, 1.0, .75), 28))       # Bett, frontal schraeg
        Q4(_p + '2', ((.15, -.55, 1.0), (-1.3, 1.5, .78), 32), ((-.1, -.65, 1.0), (-1.3, 1.5, .78), 32))         # DU auf dem Bett, nah
        Q4(_p + '3', ((-2.1, -1.35, 1.35), (.45, 1.4, 1.0), 28), ((-1.6, -1.5, 1.3), (.45, 1.4, 1.0), 28))       # zur Tuer
        Q4(_p + '4', ((.8, -1.6, .62), (-.35, .5, .46), 28))                                               # Teppich und Fuesse (steht)
        Q4(_p + '5', ((-.95, -1.8, 1.15), (.5, .45, .6), 30), ((-.6, -1.9, 1.1), (.5, .45, .6), 30))             # Matratze / Zimmermitte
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
# ---------- Folge 3 (shots3d/04_zuhause.js, 05_muetze.js), Fahrten n* : nur wenn verlangt ----------
if ANSICHT == 'a' and any(_w.startswith('n') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def N(id, *S, **k):
        fahrt('kinderzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})

    def _weg(x0, x1, y0, y1, z0, z1):
        """alles entfernen, was ganz in diesem Quader liegt"""
        bpy.context.view_layer.update()
        for o in list(bpy.data.objects):
            if o.type in ('MESH', 'CURVE', 'FONT') and o.name in bpy.context.scene.objects:
                P = [o.matrix_world @ bl.Vector(c) for c in o.bound_box]
                if all(x0 <= p.x <= x1 and y0 <= p.y <= y1 and z0 <= p.z <= z1 for p in P):
                    bpy.data.objects.remove(o)
    # Kleiderschrank (offen) statt Schreibtisch: hier schlaeft DU
    _weg(.98, 2.95, .3, 2.42, -.02, 1.32)
    _holz, _inn = mat('#c9703a', .55, wood=True), mat('#8a4a2c', .7, wood=True)
    _x, _f, _w = 1.72, 1.7, 1.5
    box(_x, 2.19, 0, _w, .05, 2.2, _inn, .005)
    for _s in (-1, 1):
        box(_x + _s * (_w / 2 - .03), 2.03, 0, .06, .66, 2.2, _holz, .012)
    box(_x, 2.03, 2.2, _w + .12, .74, .08, _holz, .02); box(_x, 2.03, 0, _w - .1, .66, .14, _holz, .012); box(_x, 2.05, 1.62, _w - .1, .58, .04, _holz, .008)
    tube([(_x - _w / 2 + .05, 2.05, 1.5), (_x + _w / 2 - .05, 2.05, 1.5)], .016, mat('#e0b040', .3, .6))
    for _i, _q in enumerate(('#ff7a5a', '#ffd23e', '#5db04a')):
        box(_x + .3 + _i * .12, 2.0, .98, .07, .36, .5, mat(_q, .9), .03)
    box(_x, 1.98, .14, _w - .16, .52, .1, mat('#fff0d8', .95), .04); box(_x - .5, 2.12, .22, .36, .26, .2, mat('#8fc8f0', .95), .07)
    for _s, _a in ((-1, 215), (1, -35)):
        _r = math.radians(_a); _h = (_x + _s * _w / 2, _f); _c = (_h[0] + math.cos(_r) * .37, _h[1] + math.sin(_r) * .37)
        box(_c[0], _c[1], .1, .74, .045, 2.08, _holz, .012, _a); box(_c[0], _c[1], .3, .5, .06, .7, _inn, .012, _a); box(_c[0], _c[1], 1.15, .5, .06, .8, _inn, .012, _a)
        ball(_h[0] + math.cos(_r) * .66, _h[1] + math.sin(_r) * .66 - .04, 1.08, .035, mat('#ffcf3a', .3, .5), sub=3)
    N('n1', ((.5, -1.65, 1.4), (-1.4, 1.6, .85), 28), ((.15, -1.75, 1.36), (-1.4, 1.6, .85), 28))          # Bett mit Ehepaar
    N('n2', ((.75, -1.45, 1.15), (1.66, 1.8, .95), 28), ((1.0, -1.1, 1.08), (1.68, 1.8, .92), 28))      # vor dem Schrank
    N('n3', ((-.2, -1.0, 1.0), (1.55, 1.7, .86), 29), ((.05, -.85, 1.0), (1.55, 1.7, .86), 29))          # schraeg von links, tief (Lotte)
