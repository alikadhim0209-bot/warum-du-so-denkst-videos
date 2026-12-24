"""Kamerafahrten e2d_see. Je Teil eine eigene Datei: e2d_see_b.py, e2d_see_d.py, e2d_see_e.py (nur die eigene anfassen)."""
import glob as _g


def L(id, *P, **k):
    """L('b1', (pos, ziel, linse), ...) kurze Schreibweise fuer fahrt()."""
    fahrt('e2d_see', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 3 if '--final' in sys.argv else 0, **k})


for _p in sorted(_g.glob(os.path.join(ROOT, 'sets', 'fahrten', 'e2d_see_*.py'))):
    exec(compile(open(_p).read(), _p, 'exec'))
