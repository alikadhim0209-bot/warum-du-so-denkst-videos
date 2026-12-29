"""Fahrten im Flur am Morgen, Folge 19."""
def _f(id, S, linse=28):
    if id in sys.argv[sys.argv.index('--fahrt') + 1].split(',') or 'alle' in sys.argv:
        fahrt('e19_flur', id, [dict(pos=a, ziel=b, linse=linse) for a, b in S], flicken=4 if '--final' in sys.argv else 0)
_f('a_papa', [((-1.15, -2.1, 1.2), (-2.05, .7, .9)), ((-1.4, -1.8, 1.14), (-2.12, .7, .84))])                    # Papa sitzt auf dem Schuhregal (-2.2, .92), Fuesse auf der Matte
_f('a_stoss', [((-.35, -2.75, 1.4), (-1.75, .1, .92)), ((-.55, -2.45, 1.3), (-1.7, .1, .82))], 27)                   # Papa laeuft von der Matte nach rechts, Stoss bei x -1.35
