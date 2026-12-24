"""Kamerafahrten Folge 3, Teil D auf dem Marktplatz obernicken. Je Kapitel eine Datei obernicken_d14.py ... d18.py, Namen e3d14a, e3d14b ... (kein Unterstrich in der id)."""
import glob as _glob


def _D(id, *P, view='a', licht=None, fest=True, **k):
    """P = (Ort, Ziel, Linse), ...; view = Zustand der Kulisse (a offen, b alles zu, c Tueren offen); licht = (Hoehe, Richtung): (46, -34) Blick nach Norden, (46, 146) nach Sueden, -70 nach Osten, 60 nach Westen"""
    if ANSICHT != view:
        return
    sonne(*(licht or (46, -34)))
    (da if fest else weg)(G_FEST)
    fahrt('obernicken', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **k)


for _f in sorted(_glob.glob(os.path.join(ROOT, 'sets', 'fahrten', 'obernicken_d1*.py'))):
    exec(compile(open(_f).read(), _f, 'exec'), globals())
