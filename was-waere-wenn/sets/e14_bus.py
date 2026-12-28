"""Folge 14, Teil C (Kap. 09, 10): der Linienbus. Achsen und Masse siehe e14_busbau.py: Front -x, Tueren rechts = +y, Innenboden z .36.
Ansichten: f = innen waehrend der Fahrt, Montag 5:52 bis 5:58, Morgenlicht. Draussen ist leer (nur Himmel): Strasse, Haeuser und Baeume malt shots3d/_teil_c.js je Bild hinter die Scheiben.
           Der Bus steht vor dem Haus: dieselbe Baufunktion in der Welt von e14_haus (siehe sets/e14_halt.py).
Anker: fahrer (Sitz), du (neben der Kasse), tuer, becker (Sitz), uhr, schild, spiegel.
Fahrten: sets/fahrten/e14_bus.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e14_busbau import *

ANK = {'fahrer': (-4.33, -.62, .36), 'du': (-4.0, .42, .36), 'tuer': (-4.57, .85, .36), 'becker': (-2.1, .53, .36), 'uhr': (-5.21, .42, 2.5), 'schild': (-5.22, -.32, 2.5), 'spiegel': (-5.11, .02, 2.2), 'stange': (-3.72, .1, .36)}


def morgenlicht(st=1.0):
    """Daemmerung kurz vor sechs: kuehler Himmel, warmer Streifen, Sonne tief von hinten rechts (+x, +y)."""
    bl._world('#b9c8e6', '#ffd2ae', .62 * st)
    bl._sun((78, 0, 118), 1.5 * st, '#ffc48e', 3.0)
    flaechenlicht(-.5, -2.6, 2.2, 8, 1.4, 42 * st, '#dfe6ff', (-.5, 0, 1.2))      # Fuelllicht von der Kameraseite
    flaechenlicht(-1.0, 2.2, 2.0, 7, 1.2, 40 * st, '#ffdcc0', (-1.0, 0, 1.0))


if __name__ == '__main__':
    for v in ('f',):
        if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
            continue
        G.clear(); reset(14)
        bus(0, 0, tuer=0, innen=True, aussen=True)
        buslicht(1.0); morgenlicht()
        camera((-1.6, .1, 1.75), (-5.2, 0, 1.6), 24)
        render('e14_bus', v, ANK)
