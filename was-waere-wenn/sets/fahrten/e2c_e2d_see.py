"""Kamerafahrten e2d_see, Folge 2 Teil C (Kapitel 15 schornstein), Ansicht ruhe (ohne Angler-Kram)."""


def _QC(id, *S, **k):
    fahrt('e2d_see', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if '--final' in sys.argv else 0, **k})


if ANSICHT == 'ruhe':
    _QC('e2c_sc1', ((-7.0, .2, 1.7), (-20, 45, 12), 27), ((-6.4, .5, 1.7), (-19.6, 45, 12), 27))               # See mit viel Himmel: die Wolke
    _QC('e2c_sc2', ((-27, 5.0, 3.2), (1.5, 14, 1.9), 31), ((-25.4, 5.6, 3.05), (1.5, 14, 1.9), 31))           # weit weg: der Steg im Regen, Irmi winzig
