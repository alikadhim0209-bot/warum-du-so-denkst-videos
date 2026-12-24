"""Kamerafahrten Lindenweg, Folge 2 Teil C (Kapitel 15 schornstein). Fahrbahn z = -.14, y -6.65 bis -1.35."""


def _QC(id, *S, **k):
    fahrt('e2b_strasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if '--final' in sys.argv else 0, **k})


if ANSICHT == 'tag':
    _QC('e2c_sc1', ((2.5, -5.9, .5), (.2, -1.5, .8), 27), ((2.1, -5.6, .5), (.1, -1.5, .75), 27))                 # tief von der Fahrbahn: der erste Schritt
    _QC('e2c_sc2', ((-3.0, -8.3, 3.7), (.3, -1.8, .2), 28), ((-2.4, -7.6, 3.3), (.3, -1.8, .2), 28))              # schraeg von oben: das Loch
    _QC('e2c_sc3', ((-5.6, -7.6, 1.25), (-5.0, 0, 1.3), 25), ((-2.6, -7.7, 1.25), (-2.2, 0, 1.3), 25), ((.4, -7.6, 1.25), (.6, 0, 1.3), 25))   # faehrt neben dem Handwagen her
    _QC('e2c_sc4', ((6.6, -5.9, 1.15), (-3.0, -3.3, 1.2), 27), ((5.7, -5.7, 1.2), (-3.0, -3.3, 1.2), 27))         # schraeg von vorn, Strasse in die Tiefe
    _QC('e2c_sc5', ((-1.9, -6.3, 1.5), (.55, -3.2, 1.25), 28), ((-1.3, -6.5, 1.5), (.55, -3.2, 1.25), 28))        # Halt: DU und Pelin, Haeuser dahinter
    _QC('e2c_sc6', ((2.9, -1.3, 1.5), (.35, -4.0, 1.3), 28), ((2.4, -1.1, 1.5), (.35, -4.0, 1.3), 28))            # Gegenrichtung vom Gehweg aus
    _QC('e2c_sc7', ((-4.6, -4.2, 1.5), (-2.5, 7.5, 3.1), 26), ((-1.4, -3.9, 1.5), (3.2, 7.5, 3.3), 26))           # an den Hausfronten entlang: offene Fenster
    _QC('e2c_sc8', ((6.0, .6, 2.0), (8.05, 7.7, 4.15), 33), ((6.4, .8, 2.0), (8.05, 7.7, 4.15), 33))              # das eine offene Fenster, nah von unten
