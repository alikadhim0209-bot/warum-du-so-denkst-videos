"""Kamerafahrten Folge 3, Teil D (Kapitel fest, seile, drinnen, draussen, klettern) auf dem Marktplatz obernicken. Namen: e3d_*"""
def _D(id, *P, view='a', licht=None, **k):
    """P = (Ort, Ziel, Linse); licht = (Hoehe, Richtung)"""
    if ANSICHT != view:
        return
    l = licht or (46, -34)
    sonne(*l)
    fahrt('obernicken', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **k)


# Probe: Totale von Sueden, schraeg von unten, von oben
_D('e3dt1', ((-2.5, -10.2, 1.7), (1.6, 6, 7.2), 17), view='a')
_D('e3dt2', ((-3.4, .2, 1.5), (2.6, 7, 7.0), 20), view='a')
_D('e3dt3', ((-5.5, -8.5, 6.6), (.4, 3.0, 1.2), 24), view='a')
