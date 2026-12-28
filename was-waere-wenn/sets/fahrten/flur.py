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
# ---------- Folge 3 (shots3d/04_zuhause.js), Fahrten n* : nur wenn verlangt ----------
if ANSICHT == 'a' and any(_w.startswith('n') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def N(id, *S, **k):
        fahrt('flur', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
    N('n1', ((-1.75, -2.45, 1.4), (.35, 1.2, 1.12), 28), ((-1.05, -2.6, 1.36), (.35, 1.2, 1.12), 28))    # der Chor im Flur
    N('n2', ((1.5, -1.9, 1.4), (-.6, 1.3, 1.2), 29), ((1.15, -1.95, 1.36), (-.6, 1.3, 1.2), 29))        # Gegenseite, Garderobe
# ---------- Folge 9, Teil A (shots3d/04_kissen.js): freie Stirnwand links als Schattenwand, DU rechts daneben ----------
if ANSICHT == 'a' and any(_w.startswith('e9a_') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    fahrt('flur', 'e9a_wand', [{'pos': (1.55, -1.55, 1.5), 'ziel': (-2.3, .35, 1.0), 'linse': 26}, {'pos': (1.2, -1.45, 1.46), 'ziel': (-2.3, .35, 1.0), 'linse': 26}], flicken=2 if '--final' in sys.argv else 0)
    fahrt('flur', 'e9a_boden', [{'pos': (-1.5, -2.5, 2.1), 'ziel': (.5, .5, .45), 'linse': 27}, {'pos': (-1.25, -2.55, 2.05), 'ziel': (.5, .5, .45), 'linse': 27}], flicken=2 if '--final' in sys.argv else 0)
    fahrt('flur', 'e9a_wandnah', [{'pos': (.35, -1.5, 1.2), 'ziel': (-2.4, -.1, .62), 'linse': 27}, {'pos': (.1, -1.42, 1.17), 'ziel': (-2.4, -.1, .62), 'linse': 27}], flicken=2 if '--final' in sys.argv else 0)
