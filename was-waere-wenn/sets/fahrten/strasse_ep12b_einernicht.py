"""Folge 12, Kapitel 27 einernicht: am naechsten Tag. DU rennt lachend vorbei, Papa mit Schirm unten gegen die Laterne (-4.5, 3.35)."""
if ANSICHT == 'a' and any(_w.startswith('b27') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def B27(id, *S, **k):
        _f = '--final' in sys.argv
        fahrt('strasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if _f else 0, 'samples': 7 if _f else 3, **k})
    B27('b27_lauf', ((-6.4, -1.3, 1.1), (-6.3, 3.5, 1.05), 30), ((-5.3, -1.25, 1.1), (-4.6, 3.5, 1.08), 30), ((-4.3, -1.2, 1.12), (-3.2, 3.5, 1.1), 30))
    B27('b27_lampe', ((-5.75, -.25, 1.4), (-4.85, 3.35, 1.42), 34), ((-5.4, .15, 1.45), (-4.75, 3.35, 1.48), 34))
