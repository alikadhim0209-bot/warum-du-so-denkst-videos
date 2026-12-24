"""Kamerafahrten e2d_see. Je Teil eine eigene Datei: e2d_see_b.py, e2d_see_d.py, e2d_see_e.py (nur die eigene anfassen)."""
import glob as _g
from mathutils import Matrix as _M


def IMS(u, l, h):
    """Punkt im Schwan 7 der laufenden Ansicht: u nach vorn (Schnabel), l nach links, h ueber der Wasserlinie -> Welt."""
    x, y, z, kurs, nick, roll, _k = SCHWAN[ANSICHT]
    return tuple(_M.Translation((x, y, WZ + z)) @ _M.Rotation(math.radians(kurs), 4, 'Z') @ _M.Rotation(math.radians(-nick), 4, 'Y') @ _M.Rotation(math.radians(roll), 4, 'X') @ Vector((u, l, h)))


def UMS(u, l, h):
    """Wie IMS, aber ohne Neigung (fuer Kameras, die waagerecht bleiben sollen); h ueber dem Wasserspiegel."""
    x, y, z, kurs, *_k = SCHWAN[ANSICHT]
    return tuple(_M.Translation((x, y, WZ)) @ _M.Rotation(math.radians(kurs), 4, 'Z') @ Vector((u, l, h)))


def L(id, *P, **k):
    """L('b1', (pos, ziel, linse), ...) kurze Schreibweise fuer fahrt()."""
    fahrt('e2d_see', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 3 if '--final' in sys.argv else 0, **k})


for _p in sorted(_g.glob(os.path.join(ROOT, 'sets', 'fahrten', 'e2d_see_*.py'))):
    exec(compile(open(_p).read(), _p, 'exec'))
