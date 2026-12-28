"""Folge 12, Kapitel 05 regel: Fahrten b05_*. Haengelampe raus (schwingt im Shot als Requisite b05_lampe, Aufhaengung (2.0, .5, H)), Tisch 20 cm nach hinten."""
if ANSICHT == 'a' and any(_w.startswith('b05') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN = '--final' in sys.argv

    def _b05(id, *S, **k):
        fahrt('kueche', 'b05_' + id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if _FIN else 0, **k})
    for _o in L1.o:
        bpy.data.objects.remove(_o)
    for _o in TA.o + CA.o:
        if _o.parent is None:
            _o.location.y += .2
    bpy.context.view_layer.update()
    _b05('tot', ((.55, -3.95, 1.12), (.72, .6, 1.40), 27), ((.85, -3.5, 1.08), (.85, .6, 1.44), 27))
    _b05('du', ((.40, -2.6, 1.22), (.98, .5, 1.27), 35), ((.68, -2.3, 1.18), (.98, .5, 1.25), 35))
    _b05('mama', ((.95, -2.2, 1.24), (-.42, .4, 1.18), 40), ((.75, -1.95, 1.26), (-.45, .4, 1.22), 40))
    _b05('lampe', ((2.45, -3.0, 1.05), (1.62, .5, 1.68), 30), ((2.1, -2.95, 1.02), (1.58, .5, 1.70), 30))
    _b05('loeffel', ((.65, -3.35, 1.05), (1.30, .5, 1.60), 30), ((.95, -3.05, 1.02), (1.33, .5, 1.60), 30))
    _b05('schluss', ((.35, -3.45, 1.08), (.62, .5, 1.52), 29), ((.55, -3.05, 1.06), (.72, .5, 1.50), 29))
