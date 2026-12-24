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
