"""Fahrten Kreuzung, Folge 19."""
def _f(id, S, linse):
    if id in sys.argv[sys.argv.index('--fahrt') + 1].split(','):
        fahrt('e19_kreuzung', id, [dict(pos=a, ziel=b, linse=linse) for a, b in S], flicken=4 if '--final' in sys.argv else 0)
if ANSICHT == 'a':
    _f('a_polizist', [((-2.7, -6.6, 1.75), (-.05, -1.4, 1.5)), ((-1.75, -5.75, 1.7), (.02, -1.4, 1.55))], 30)
else:
    _f('b_oben', [((-1.4, -6.4, 2.6), (0, -1.4, .7)), ((-.6, -8.0, 4.6), (0, -1.4, .3)), ((.8, -8.8, 7.0), (0, -1.45, .1))], 27)   # vom leeren Podest zurueck und hinauf
