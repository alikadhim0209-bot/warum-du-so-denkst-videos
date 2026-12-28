"""Kamerafahrten krankenhaus (Version 2)."""
if any(_w.startswith('cs') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):               # Kapitel "schule": zwei Babybetten (steht)
    fahrt('krankenhaus', 'cs1', [{'pos': (1.3, -2.6, 1.6), 'ziel': (.3, .6, .85), 'linse': 28}], samples=4 if '--final' in sys.argv else 3)

# ---------- Folge 4 (ep04-strasse) ----------
def Q4(id, *S, **k):
    fahrt('krankenhaus', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
_W4 = sys.argv[sys.argv.index('--fahrt') + 1]
if ANSICHT == 'a' and _W4[:2] == 'sk':
    Q4('sk1', ((1.35, -1.9, 1.45), (-1.2, 1.2, .85), 28), ((.85, -2.0, 1.4), (-1.2, 1.2, .85), 28))      # Bett mit Stuhl davor
    Q4('sk2', ((.0, -.95, 1.35), (-1.45, 1.7, 1.12), 32), ((-.2, -1.0, 1.35), (-1.45, 1.7, 1.12), 32))      # Petersen nah
    Q4('sk3', ((-2.6, .15, 1.4), (.1, 1.15, 1.05), 29))                                              # Gegenseite: DU

# ---------- Folge 15 "Montag", Kapitel 05 feuerwehr, Z13 (shots3d/_05b.js): Regentag. Nur wenn eine Fahrt d5_ verlangt ist ----------
if ANSICHT == 'a' and any(q.startswith('d5_') for q in _W4.split(',')):
    bpy.context.view_layer.update()
    for o in bpy.data.objects:
        if o.type == 'LIGHT' and (o.data.type == 'SUN' or o.data.color[2] < .5):
            o.data.energy *= .1; o.data.color = (.8, .88, 1)
        elif o.type == 'MESH' and (o.matrix_world @ Vector(o.bound_box[0])).y > D / 2 - .12:            # Ausblick grau: es regnet
            for i, m in enumerate(o.data.materials):
                b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if m and m.node_tree else None
                if b and b.inputs['Emission Strength'].default_value > .1:
                    h = [v ** (1 / 2.2) for v in b.inputs['Base Color'].default_value[:3]]; g = sum(h) / 3
                    o.data.materials[i] = mat('#%02x%02x%02x' % tuple(int(255 * min(1, (g * .75 + v * .25) * q)) for v, q in zip(h, (.66, .74, .82))), 1, emit=.28)
    Q4('d5_schlange', ((-1.25, -4.1, 1.5), (-1.15, 0, 1.05), 31), ((-.4, -4.05, 1.47), (-.3, 0, 1.05), 31), ((.6, -4.0, 1.45), (.7, 0, 1.05), 31))      # Schlange, dann der Weihnachtsmann bei (1.55, -.6)
    Q4('d5_fragt', ((.5, -3.5, 1.42), (1.0, -.6, 1.12), 32), ((.75, -3.2, 1.42), (1.05, -.6, 1.16), 32))
    Q4('d5_gips', ((1.5, -3.45, 1.35), (.95, -.6, 1.04), 31), ((1.3, -3.1, 1.35), (.92, -.6, 1.06), 31))
