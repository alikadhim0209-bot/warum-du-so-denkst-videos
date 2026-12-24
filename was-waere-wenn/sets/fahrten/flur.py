"""Kamerafahrten flur (Version 2)."""
# ---------- Kapitel "pause" (shots3d/05_pause.js) ----------
if ANSICHT == 'a' and any(_w.startswith('pau') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    with cap() as _c:                                                       # Hocker mit Pflanze im Vordergrund: huscht vorbei
        cyl(-.35, -.75, 0, .2, .5, mat('#c98748', .55, wood=True), r2=.17, bevel=.012)
        group(lambda: plant(0, 0, .8, '#4f8fc0'), -.35, -.75, .5)
    fahrt('flur', 'pau1', [{'pos': (-2.6, -2.0, 1.15), 'ziel': (-1.0, .4, .8), 'linse': 28}, {'pos': (-1.3, -2.15, 1.15), 'ziel': (.2, .4, .8), 'linse': 28}, {'pos': (0.0, -2.2, 1.15), 'ziel': (1.4, .4, .8), 'linse': 28}], flicken=3 if '--final' in sys.argv else 0)
    for _o in _c.o:
        bpy.data.objects.remove(_o)
# ---------- Kapitel "schule" (shots3d/07_schule.js), Fahrten cs* ----------
if ANSICHT == 'a' and any(_w.startswith('cs') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def Q(id, *S, **k):
        fahrt('flur', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
    Q('cs1', ((-1.25, -.95, 1.38), (.12, 1.5, 1.12), 30), ((-.75, -1.05, 1.3), (.12, 1.5, 1.14), 30))      # Tuerrahmen von links
    Q('cs2', ((1.25, -.75, 1.3), (-.15, 1.4, 1.1), 30))                                               # Tuerrahmen von rechts (steht)
