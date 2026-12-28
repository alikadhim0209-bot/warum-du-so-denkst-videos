"""Fahrten Feuerwache (Folge 15). Name d_<id> in der ersten Ansicht, in weiteren Ansichten d_<id>_<ansicht>.
python3 sets/e15_wache.py --view mia --fahrt d_tisch   |   --fahrt alle = alle Fahrten dieser Ansicht."""
import e11_bhilfe
QUAST, RICHTER = (1.85, '#3f5a86'), (1.85, '#26242c')
_i = (.22, .3, -.93)                                                  # drinnen: weiches Licht von oben


def _D(id, wo, *S, puppen=(), **k):
    if ANSICHT not in wo:
        return
    n = id if ANSICHT == wo[0] else id + '_' + ANSICHT
    if not id in ('tor', 'kreis', 'helm', 'aussen', 'hinaus'):
        k.setdefault('sonne', _i)
    if id in ('tuer', 'hinaus') and not os.environ.get('E11_PROBE'):
        k['ohne'] = G['probetuer']
    e11_bhilfe.F('e15_wache', 'd', n, *S, puppen=puppen, **k)


_tor = [P(QUAST, -.95, -1.35), P(DU, -.05, -1.3)]
_drin = [P(DU, .2, 3.4), P(RICHTER, 1.45, 1.75)]
_mann = [(1.85, '#c4433a'), (1.78, '#d8a23a'), QUAST, (1.82, '#4f7f5a'), (1.75, '#8a6f9a')]
_sitz = [P(q, x, y, .465, 'sitz') for q, (x, y, r, c) in zip(_mann, STUEHLE)]

# ---------- Montag, draussen am Tor
_D('tor', ('mo',), *zug((-1.55, -5.5, 1.45), (-.55, 0, 1.72), (-1.0, -4.9, 1.45), (-.5, 0, 1.75), 30, 3), puppen=_tor)
_D('kreis', ('mo',), *kreis(-.5, -1.3, 3.1, -122, -58, 1.4, 1.5, 28, 9), puppen=_tor)
_D('helm', ('mo',), *zug((.42, -3.15, .78), (.06, -1.3, 1.3), (.24, -2.95, .8), (.02, -1.3, 1.33), 26, 3), puppen=_tor)
_D('aussen', ('do', 'mo'), *zug((2.6, -13.0, 2.3), (-1.0, 0, 2.55), (1.6, -12.6, 2.35), (-1.1, 0, 2.55), 23, 3))
_D('hinaus', ('mia', 'mo'), *zug((MX, -.06, 1.45), (MX - .1, -6, 1.05), (MX - .1, -.3, 1.45), (MX - .1, -6, 1.05), 26, 3))
# ---------- Stange
_D('stange', ('mi', 'do'), *zug((1.75, .55, 1.6), (1.5, 9, 1.72), (2.0, 1.25, 1.6), (1.75, 9, 1.72), 22, 3), puppen=[P(DU, PX, PY - .3, 1.5)])
_D('stange2', ('mi', 'do'), *zug((3.95, 8.45, 1.5), (.7, 1.6, 1.5), (3.6, 8.2, 1.55), (.6, 1.6, 1.55), 23, 3), puppen=[P(DU, PX, PY + .3, .9)])
_D('stange3', ('mi', 'do'), *zug((.35, 4.15, .32), (1.55, 6.3, 2.55), (.62, 4.3, .4), (1.58, 6.3, 2.6), 21, 3), puppen=[P(DU, PX, PY - .3, 1.9)])
# ---------- Mittwochabend: Pizza
_D('tisch', ('mia',), *zug((1.75, 5.75, 2.15), (4.2, 2.65, .98), (2.3, 5.4, 2.0), (4.15, 2.65, .98), 27, 3), puppen=_sitz)
_D('tuer', ('mia',), *zug((.55, 5.3, 1.5), (1.3, .2, 1.2), (.8, 4.6, 1.48), (1.32, .2, 1.2), 28, 3), puppen=[P(RICHTER, 1.4, .95)])
_D('bote', ('mia',), *[((1.05, 4.0 - .22 * u, 1.5 - .85 * u), (1.42, 1.75, 1.42 - 1.1 * u), 33) for u in (0, .25, .5, .75, 1)], puppen=[P(RICHTER, 1.45, 1.75)])
_D('gegen', ('mia',), *zug((2.2, 2.3, 1.4), (-.1, 3.62, 1.08), (1.85, 2.5, 1.37), (-.1, 3.6, 1.08), 30, 3), puppen=_drin)
# ---------- Donnerstag: Alarm
_D('glocke', ('do',), *zug((1.25, 7.0, 1.9), (.45, 9.2, 2.72), (1.05, 7.35, 2.0), (.42, 9.2, 2.74), 33, 3))
_D('lampen', ('do', 'gruen'), *zug((1.72, 7.98, 1.8), (2.02, 9.1, 1.74), (3.28, 7.98, 1.8), (3.5, 9.1, 1.74), 30, 11))
_D('runde', ('do',), *zug((-1.1, 2.0, 1.5), (-.85, 4.95, 1.38), (1.95, 2.75, 1.3), (2.42, 4.95, 1.12), 32, 7), puppen=[P(q, -.9 + .64 * i, 4.95) for i, q in enumerate(_mann)] + [P(DU, 2.42, 4.95)])
_D('haken', ('do',), *zug((4.55, 5.05, 1.62), (6.3, 6.12, 1.72), (4.95, 5.35, 1.7), (6.3, 6.1, 1.78), 32, 4))
_D('telefon', ('do',), *zug((.2, 7.35, 1.5), (1.85, 9.1, 1.17), (.5, 7.75, 1.36), (1.8, 9.1, 1.12), 31, 4))
_D('tot', ('mi', 'do', 'mia'), *zug((3.1, .5, 2.3), (-.5, 6.6, 1.25), (2.3, .75, 2.1), (-.3, 6.8, 1.25), 20, 3), puppen=[P(DU, .3, 5.0), P(QUAST, 1.3, 4.6)])
# ---------- Teil E, Kapitel 06 (Nachtrag): nahe Gespraeche an der Tafel
if ANSICHT == 'do':
    e11_bhilfe.F('e15_wache', 'e', 'quast', *zug((1.0, 6.45, 1.52), (2.75, 9.1, 1.44), (1.15, 6.8, 1.5), (2.75, 9.1, 1.44), 28, 2), sonne=_i)
    e11_bhilfe.F('e15_wache', 'e', 'paar', *zug((.55, 5.15, 1.45), (1.75, 9.1, 1.2), (1.05, 5.3, 1.42), (1.8, 9.1, 1.22), 27, 3), sonne=_i)
    e11_bhilfe.F('e15_wache', 'e', 'du', *zug((2.95, 6.1, 1.3), (.2, 7.9, 1.12), (2.55, 6.35, 1.28), (.2, 7.9, 1.14), 31, 2), sonne=_i)
    e11_bhilfe.F('e15_wache', 'e', 'glocke', *zug((1.35, 5.3, 1.4), (.55, 9.2, 1.86), (1.15, 5.7, 1.42), (.52, 9.2, 1.9), 27, 2), sonne=_i)
# ---------- 03 zettel: Quast nah, die Wandlampe steht rechts neben seinem Kopf (dagegen haelt er die Serviette)
_D('quastnah', ('mo',), *zug((-1.15, -3.15, 1.42), (-.56, -1.3, 1.58), (-.95, -2.95, 1.44), (-.56, -1.3, 1.6), 32, 2), puppen=_tor)
# ---------- Kapitel 05a: DU wartet am Telefon, rechts die rote Vier
_D('warten', ('mi',), *zug((.3, 6.85, 1.42), (1.62, 9.1, 1.2), (.55, 7.2, 1.36), (1.62, 9.1, 1.18), 30, 3), puppen=[P(DU, .95, 8.3)])
