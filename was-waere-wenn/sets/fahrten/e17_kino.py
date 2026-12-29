"""Fahrten im kleinen Kino (Folge 19, Kapitel 06, Teil B). Reihe 1 Sitzmitte y -3.0, Sitz z .45, Zuschauer schauen nach +y. DU sitzt auf r1p5 (-.31, -3.0). Nur ein Licht: der Film (malt die Engine)."""
def _F(id, *S, **k):
    fahrt('e17_kino', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if '--final' in sys.argv else 0, 'samples': 6 if '--final' in sys.argv else 3, **k})
_F('a_e19reihe', ((.75, -.55, 1.45), (-.3, -3.2, .98), 27), ((.35, -.95, 1.38), (-.3, -3.2, .98), 27))       # von der Leinwand auf Reihe 1
