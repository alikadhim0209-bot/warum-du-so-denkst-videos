"""Folge 2, Teil B, Kapitel "schnarchen": Bett bei Nacht (Ansicht b). Kennungen e2b_sch*. Nachttisch und Licht kommen aus dem e2-Block in kinderzimmer.py."""
if ANSICHT == 'b':
    _F = '--final' in sys.argv

    def _sch(id, *S, **k):
        fahrt('kinderzimmer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _F else 0, 'samples': 6 if _F else 3, **k})
    _sch('e2b_sch1', ((1.1, -1.7, 1.5), (-1.45, 1.75, .72), 29), ((.45, -1.45, 1.35), (-1.5, 1.75, .72), 29))      # Bett halbtotal, schraeg von rechts
    _sch('e2b_sch2', ((.55, .4, 1.22), (-1.25, 2.0, .78), 28), ((.38, .56, 1.14), (-1.25, 2.0, .78), 28))          # Wecker vorn, DU dahinter
    _sch('e2b_sch5', ((1.1, -1.7, 1.5), (-1.45, 1.75, .92), 28), ((.8, -1.6, 1.44), (-1.47, 1.75, .92), 28))      # DU auf der Bettkante, mehr Luft ueber dem Kopf
    _sch('e2b_sch6', ((-1.0, .1, 1.42), (-1.98, 1.78, .87), 33), ((-1.06, .2, 1.38), (-2.0, 1.78, .87), 33))        # Gesicht nah, Decke am Kinn
