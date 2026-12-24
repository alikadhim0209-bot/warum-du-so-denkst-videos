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
        Q4(_p + '4', ((.75, -1.45, .55), (-.35, .15, .1), 33))                                               # Teppich und Fuesse (steht)
        Q4(_p + '5', ((-.95, -1.8, 1.15), (.5, .45, .6), 30), ((-.6, -1.9, 1.1), (.5, .45, .6), 30))             # Matratze / Zimmermitte
