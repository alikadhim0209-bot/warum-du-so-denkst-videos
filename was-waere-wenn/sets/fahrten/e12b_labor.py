"""Kamerafahrten Versuchsraum 1987 (Folge 12, Kapitel 09 eisbaer)."""
_F9 = '--final' in sys.argv


def L9(id, *S, **k):
    fahrt('e12b_labor', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if _F9 else 0, 'samples': 6 if _F9 else 3, **k})


if ANSICHT == 'a':
    L9('b09_tot', ((1.05, -2.95, 1.6), (.3, .8, 1.2), 26), ((.55, -2.6, 1.5), (.3, .8, 1.25), 26))          # ganzer Raum
    L9('b09_mann', ((-.5, -2.3, 1.62), (.2, .8, 1.47), 28), ((-.3, -2.1, 1.62), (.2, .8, 1.48), 28))      # Proband halbnah, oben Platz fuer den Baeren
    L9('b09_klingel', ((.7, -.72, 1.2), (.3, .5, .9), 32), ((.58, -.6, 1.16), (.3, .5, .89), 32))         # Hand und Klingel
