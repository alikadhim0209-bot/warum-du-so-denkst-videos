"""Fahrten e18_bach. Namen <ansicht>_<name>. Probe: E11_PROBE=<ordner> [E11_EINS=1].  DU links (x < 0), Mira rechts (x > 0), Augen DU und Mira rund 1,1 m"""
from functools import partial
import e11_bhilfe
from e11_bhilfe import zug, kreis
_F = partial(e11_bhilfe.F, 'e18_bach', ANSICHT, **({} if '--final' in sys.argv else {'flicken': 0}))
MIRA = (1.45, '#ef7d2e')
_zwei, _kinder = [P(PAPA, -.85, 0), P(PAPA, .85, 0)], [P(DU, -.8, 0), P(MIRA, .8, 0)]
if ANSICHT in 'tn':
    _F('weit', *zug((.9, -5.6, 1.75), (0, 0, 1.15), (.3, -4.7, 1.6), (0, 0, 1.08), 27, 2), puppen=_zwei)                    # beide Ufer, Weide, Haeuser
    _F('halb', *zug((-.3, -3.9, 1.3), (0, 0, .9), (.08, -3.3, 1.25), (0, 0, .92), 30, 2), puppen=_zwei)                   # die Gruppe ueber dem Bach
    _F('nah', *zug((.14, -2.6, .95), (0, 0, .82), (.03, -2.05, .95), (.02, 0, .8), 33, 2), puppen=_zwei)                  # Umarmung
    _F('tief', *zug((.25, -3.6, .1), (0, .2, 1.15), (.1, -3.1, .06), (0, .2, 1.2), 26, 2), puppen=_zwei)                  # knapp ueber dem Wasser
    _F('du', *zug((.55, -2.0, 1.22), (-.85, 0, 1.05), (.3, -1.8, 1.2), (-.85, 0, 1.06), 32, 2), puppen=_kinder)         # DU am linken Ufer, Blick von rechts vorn
    _F('mira', *zug((-.55, -2.0, 1.22), (.85, 0, 1.05), (-.3, -1.8, 1.2), (.85, 0, 1.06), 32, 2), puppen=_kinder)       # Mira am rechten Ufer
    _F('miranah', *zug((.12, -1.3, 1.16), (.85, 0, 1.1), (.2, -1.14, 1.15), (.85, 0, 1.1), 40, 2), puppen=_kinder)     # Miras Gesicht gross (05, Samstag)
    _F('schulter', *zug((-2.35, -1.75, 1.45), (.9, .25, .95), (-2.15, -1.65, 1.42), (.9, .25, .95), 30, 2), puppen=_kinder)   # ueber DUs Schulter zu Mira
    _F('enten', *zug((.35, -1.9, .22), (0, 1.0, -.1), (.2, -1.5, .18), (0, 1.0, -.1), 32, 2), puppen=[(0, .8, -.3, .34, 'ente', 'ente')])      # Enten auf dem Wasser, y .4 bis 1.6
    _F('kante', *zug((-.1, -1.5, .42), (-.78, 0, .08), (-.2, -1.25, .4), (-.78, 0, .1), 34, 2), puppen=_kinder)           # DUs Fuesse an der Uferkante
    _F('lang', *zug((-6.0, -4.6, 1.7), (-4.6, 0, .95), (-1.0, -4.6, 1.6), (-.2, 0, .95), 27, 3), puppen=_kinder)          # Mitfahrt den Pfad entlang zum Bach
if ANSICHT == 'n':
    _F('reihe', *zug((.6, -3.4, 1.5), (4.5, .3, 1.0), (.9, -3.1, 1.5), (5.0, .3, 1.0), 28, 2), puppen=[P(PAPA, x, .2 * (x % 2)) for x in (1.1, 2.3, 3.5, 4.7, 6)])     # die Reihe auf Miras Seite, laengs des Pfads
    _F('reihel', *zug((-.6, -3.4, 1.5), (-4.5, .3, 1.0), (-.9, -3.1, 1.5), (-5.0, .3, 1.0), 28, 2), puppen=[P(PAPA, x, .2 * (x % 2)) for x in (-1.1, -2.3, -3.5, -4.7, -6)])
    _F('wange', *zug((.1, -1.75, .66), (.01, 0, .56), (.02, -1.35, .64), (.01, 0, .56), 34, 2), puppen=_zwei)       # nur die beiden Kinder, die Maenner ganz aus dem Bild
    _F('mschulter', *zug((-.95, -1.25, .98), (.34, 0, .62), (-.85, -1.1, .95), (.34, 0, .62), 33, 2), puppen=_zwei)       # ueber Miras Schulter auf DU
    _F('kragen', *zug((.12, -1.5, 1.32), (.34, 0, 1.24), (.2, -1.15, 1.3), (.36, 0, 1.23), 40, 2), puppen=_zwei)       # die Hand am Kragen des Einbrechers
    _F('baby', *zug((3.0, -1.7, 1.25), (3.35, .3, 1.15), (3.1, -1.4, 1.22), (3.38, .3, 1.15), 34, 2), puppen=[P(PAPA, 3.3, .3)])
    _F('unten', *zug((.05, -1.15, -.18), (0, .2, 1.12), (.02, -1.05, -.18), (0, .2, 1.16), 23, 2), puppen=_zwei)            # aus Sicht der Enten nach oben
if ANSICHT == 'm':
    _F('sprung', *zug((-.6, -3.7, .8), (-.2, 0, .8), (.35, -3.6, .75), (.15, 0, .8), 28, 2), puppen=[P(DU, -.8, 0)])
    _F('kante', *zug((-.1, -1.5, .42), (-.78, 0, .08), (-.2, -1.25, .4), (-.78, 0, .1), 34, 2), puppen=[P(DU, -.8, 0)])
    _F('drueben', *zug((-.3, -2.3, 1.2), (1.2, 0, 1.02), (0, -2.1, 1.2), (1.25, 0, 1.03), 31, 2), puppen=[P(DU, 1.2, 0)])
    _F('lang', *zug((-6.0, -4.6, 1.7), (-4.6, 0, .95), (-1.0, -4.6, 1.6), (-.2, 0, .95), 27, 3), puppen=[P(DU, -4, 0)])
    _F('fern', *zug((-.9, -3.2, 1.5), (.5, 12, .9), (-.8, -2.9, 1.5), (.55, 12, .9), 38, 2), puppen=[P(DU, .9, -.8)])      # bachabwaerts: das kleine Licht bei y 13
