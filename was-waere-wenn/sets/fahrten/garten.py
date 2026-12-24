"""Kamerafahrten im Garten (Version 2). Achtung: je Ansicht (a, b, c) baut garten.py eine eigene Kulisse."""
if ANSICHT == 'a':
    # seitlich an der Feier entlang, leicht schraeg
    fahrt('garten', 'f1', [{'pos': (-2.6, -4.6, 1.7), 'ziel': (.5, .6, 1.15), 'linse': 28}, {'pos': (-1.5, -4.7, 1.6), 'ziel': (.6, .6, 1.15), 'linse': 28}])
    # ---------- Kapitel "opa" (shots3d/03_opa.js) ----------
    def L(id, *P, **k):
        fahrt('garten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 0, **k})
    L('p1', ((-1.6, -3.7, 2.2), (.85, 1.9, .9), 31), ((-1.25, -3.3, 2.05), (.85, 1.9, .9), 31))        # von oben ueber Opas Schulter zur Tafel
    L('p2', ((-.9, -3.5, .85), (.45, -.2, 1.2), 29), ((-.4, -3.55, .85), (.5, -.2, 1.2), 29))         # tief, seitlich
    L('p3', ((-.95, -2.5, 1.46), (.36, -.1, 1.17), 32), ((-.75, -2.4, 1.44), (.38, -.1, 1.17), 32))      # ueber Opas Schulter auf die Nachbarin
    L('p4', ((1.55, -2.35, 1.5), (.05, -.2, 1.18), 31), ((1.35, -2.1, 1.44), (.05, -.2, 1.18), 31))    # Opa nah
    L('p5', ((.42, -2.75, 1.22), (1.22, .1, 1.16), 36), ((.32, -2.7, 1.2), (.38, -.3, 1.12), 36), ((.22, -2.6, 1.18), (-.36, -.65, 1.06), 36))   # Schwenk: Nachbarin -> Opa

# ---------- Folge 4 (ep04-strasse) ----------
def Q4(id, *S, **k):
    fahrt('garten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
_W4 = sys.argv[sys.argv.index('--fahrt') + 1]
if ANSICHT == 'c' and _W4[:2] in ('gn', 'gt'):
    def _grill():
        for _i in range(3):
            tube([(math.cos(_i * 2.09) * .1, math.sin(_i * 2.09) * .1, .62), (math.cos(_i * 2.09) * .3, math.sin(_i * 2.09) * .3, 0)], .016, '#3a3f55')
        cyl(0, 0, .55, .14, .2, mat('#d8463c', .4), r2=.29, bevel=.01); cyl(0, 0, .755, .28, .012, '#2b2a3a')
        for _i in range(3):
            tube([(-.12, -.09 + _i * .09, .79), (0, -.1 + _i * .09, .8), (.12, -.09 + _i * .09, .79)], .026, mat('#a8482c', .5))
    _e = bpy.data.objects.new('e', None); _alt = set(bpy.data.objects); _grill()
    for _o in [o for o in bpy.data.objects if o not in _alt]:
        _o.parent = _e
    _e.location = (.75, -.05, 0); bpy.context.scene.collection.objects.link(_e)
    if _W4[:2] == 'gn':
        nacht()
        point(1.2, -1.6, 3.0, 120, '#ffd9a0', .3); area(-2.0, -2.5, 2.6, 1.2, 40, '#ffd9a0')
        bpy.context.scene.view_settings.exposure = .1
    for _p in ('gn', 'gt'):
        Q4(_p + '1', ((-2.5, -4.0, 1.45), (.2, .2, 1.0), 28), ((-1.7, -4.15, 1.42), (.2, .2, 1.0), 28))       # Garten, halbtotal
        Q4(_p + '2', ((1.9, -2.7, 1.25), (-.1, -.1, 1.0), 30), ((1.55, -2.85, 1.25), (-.1, -.1, 1.0), 30))     # Gegenseite naeher
