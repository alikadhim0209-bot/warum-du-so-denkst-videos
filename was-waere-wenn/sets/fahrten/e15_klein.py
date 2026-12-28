"""Fahrten kleine Orte (Folge 15). Namen: <ansicht>_<id>, ausfuehrlich in sets/E15_klein.md."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e15_klein', ANSICHT)
A = ANSICHT
if A == 'haustuer':
    # sitz: DU links auf dem Boden, Halbprofil, starrt rechts auf den Schlitz; Uhr dazwischen (03 Z2)
    _F('sitz', *zug((1.36, -2.12, 1.0), (-.3, -.62, .8), (1.24, -1.86, .92), (-.27, -.68, .8), 23, 2), puppen=[P(DU, -.05, -1.32, .0, 'sitz')])
    # schlitz: nah auf den Schlitz, Klappe zu
    s_ = zug((.34, -1.0, .92), (.0, 0, .70), (.12, -.62, .80), (0, 0, .71), 32, 2)
    _F('schlitz', *s_)
    # schlitzauf: dieselbe Fahrt ohne Klappe (die malt und klappt dann die Engine)
    _F('schlitzauf', *s_, ohne=gruppen('klappe'))
    # gegen: Blick von der Tuer auf DU, Gesicht frontal
    _F('gegen', *zug((.16, .42, .86), (-.02, -1.5, .58), (.06, .12, .78), (-.02, -1.5, .56), 27, 2), puppen=[P(DU, -.05, -1.32, 0, 'sitz')], ohne=gruppen('tuer', 'klappe', 'h'))
elif A in ('geburtstag', 'geburtstagr'):
    # nah: ueber den Kuchen auf DU, Gesicht frei; Platz fuer den Kuchen leer (malt die Engine) ... nahk: mit Blender-Kuchen, zehn Kerzen, Flammen malt die Engine
    n_ = zug((-.42, -1.62, 1.5), (.08, .7, 1.04), (-.26, -1.32, 1.42), (.06, .7, 1.05), 29, 2)
    _F('nah', *n_, puppen=[P(DU, 0, .82, .013)], ohne=gruppen('kuchen'))
    _F('nahk', *n_, puppen=[P(DU, 0, .82, .013)])
    # fenster: vom Kuchen hoch zum Fenster, dort faengt es an zu regnen
    w_ = [((-.35, -1.15, 1.3), (.05, .1, .86), 30), ((-.05, -.85, 1.38), (.5, .9, 1.1), 30), ((.3, -.5, 1.46), (.95, 1.9, 1.42), 30), ((.55, -.05, 1.5), (1.15, 1.9, 1.52), 30)]
    _F('fenster', *w_, puppen=[P(DU, 0, .82, .013)], ohne=gruppen('kuchen'))
    _F('fensterk', *w_, puppen=[P(DU, 0, .82, .013)])
elif A == 'feuerzimmer':
    _F('tot', *zug((1.72, -3.6, 1.6), (-.45, -.6, .95), (1.35, -3.1, 1.5), (-.5, -.6, .95), 21, 2), puppen=[P(DU, .75, -1.35)])
    # tisch: DU schreibt am Schreibtisch, Blick von vorn seitlich; schrift: steil auf den Schreibplatz
    _F('tisch', *zug((.3, -2.6, 1.3), (-.55, -.9, .86), (.05, -2.3, 1.22), (-.58, -.9, .86), 30, 2), puppen=[P(DU, -.62, -.75, .435, 'sitz')])
    _F('schrift', *zug((-.38, -1.85, 1.2), (-.6, -1.25, .7), (-.46, -1.72, 1.1), (-.6, -1.25, .7), 34, 2), puppen=[P(DU, -.62, -.75, .435, 'sitz')])
