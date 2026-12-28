"""Kamerafahrten gehweg (Folge 2)."""
# ---------- Folge 2 (ep02-lautstaerke), Fahrten e2* ----------
if ANSICHT == 'a' and any(_w.startswith('e2') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN2 = '--final' in sys.argv; bpy.context.view_layer.update()

    def Z(id, *S, **k):
        fahrt('gehweg', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN2 else 0, 'samples': 6 if _FIN2 else 3, **k})
    Z('e2g1', ((-3.0, -5.2, 1.55), (.2, .3, 1.15), 27), ((-1.8, -5.3, 1.5), (.6, .3, 1.15), 27))
