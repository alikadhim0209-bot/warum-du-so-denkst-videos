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
    _F('nah', *n_, puppen=[P(DU, 0, .82, .013)], vorher=lambda: zeigen(gruppen('kuchen'), False))
    _F('nahk', *n_, vorher=lambda: zeigen(gruppen('kuchen'), True), puppen=[P(DU, 0, .82, .013)])
    # fenster: vom Kuchen hoch zum Fenster, dort faengt es an zu regnen
    w_ = [((-.35, -1.15, 1.3), (.05, .1, .86), 30), ((-.05, -.85, 1.38), (.5, .9, 1.1), 30), ((.3, -.5, 1.46), (.95, 1.9, 1.42), 30), ((.55, -.05, 1.5), (1.15, 1.9, 1.52), 30)]
    _F('fenster', *w_, puppen=[P(DU, 0, .82, .013)], vorher=lambda: zeigen(gruppen('kuchen'), False))
    _F('fensterk', *w_, vorher=lambda: zeigen(gruppen('kuchen'), True), puppen=[P(DU, 0, .82, .013)])
elif A == 'feuerzimmer':
    _F('tot', *zug((1.8, -3.7, 1.6), (-.3, -.6, 1.0), (1.45, -3.2, 1.52), (-.32, -.6, 1.0), 20, 2), puppen=[P(DU, .3, -.95)])
    # tisch: DU schreibt am Schreibtisch, Blick von vorn seitlich; schrift: steil auf den Schreibplatz
    _F('tisch', *zug((.3, -2.6, 1.3), (-.55, -.9, .86), (.05, -2.3, 1.22), (-.58, -.9, .86), 30, 2), puppen=[P(DU, -.62, -.75, .435, 'sitz')])
    _F('schrift', *zug((-.38, -1.85, 1.2), (-.6, -1.25, .7), (-.46, -1.72, 1.1), (-.6, -1.25, .7), 34, 2), puppen=[P(DU, -.62, -.75, .435, 'sitz')])
elif A == 'aufzug':
    # tot: schraeg in den aufgeschnittenen Schacht; nah: Baecker am Seil, dahinter die offene Tuer
    BK = (.42, .78, .7, 1.85, '#f0ece0', 'steh')
    _F('tot', *zug((-1.0, -4.7, 1.5), (.72, 1., 1.05), (-.5, -4.2, 1.8), (.7, 1., 1.12), 24, 2), puppen=[BK])
    _F('nah', *zug((-1.0, -1.9, 1.75), (.55, 1., 2.1), (-.7, -1.35, 2.0), (.55, 1., 2.15), 28, 2), puppen=[BK])
elif A == 'cockpit':
    FR = P(FRIS, -.52, -.02, .46, 'sitz')
    # rein: von schraeg hinten zwischen den Sitzen hinein; nah: von vorn durch die Scheibe auf den Piloten; vorn: von aussen
    _F('rein', *zug((1.0, -2.0, 1.7), (-.3, .9, 1.12), (.45, -1.2, 1.56), (-.35, .9, 1.12), 22, 2), puppen=[FR], ohne=gruppen('hinten'))
    _F('nah', *zug((.12, .95, 1.5), (-.48, -.2, 1.13), (-.02, .8, 1.44), (-.48, -.2, 1.13), 21, 2), puppen=[FR], ohne=gruppen('holme', 'glas'))
    _F('vorn', *zug((.75, 3.0, 1.85), (-.3, 0, 1.28), (.35, 2.55, 1.68), (-.34, 0, 1.28), 32, 2), puppen=[FR])
elif A == 'kino':
    TA = P((1.8, '#5f8a7a'), -1.0, -.25)
    _F('tot', *zug((-1.15, -2.85, 1.65), (-.0, .2, 1.35), (-.65, -2.4, 1.55), (.0, .2, 1.38), 22, 2), puppen=[TA])
    _F('nah', *zug((-.75, -1.7, 1.6), (-.3, 0, 1.72), (-.5, -1.3, 1.66), (-.24, 0, 1.76), 28, 2), puppen=[TA])
elif A == 'rathaus':
    AL = [(x, y, z, 1.85 - .04 * (i % 3), ('#a8322a', '#5f7690', '#6f8a5a', '#b5803c', '#7a5f8a', '#4f7f8a', '#a85a4a', '#5a6a4a', '#2f3f66')[i], 'sitz') for i, (x, y, z, a) in enumerate(PLATZ)]
    _F('tot', *zug((.9, -3.75, 2.1), (.0, .8, 1.2), (.35, -3.3, 1.95), (.0, .8, 1.2), 19, 2), puppen=AL)
    _F('mama', *zug((-1.75, -1.05, 1.58), (-3.75, .02, 1.36), (-2.15, -.85, 1.5), (-3.75, .02, 1.36), 26, 2), puppen=AL)
    _F('quast', *zug((1.75, -1.05, 1.58), (3.75, .02, 1.36), (2.15, -.85, 1.5), (3.75, .02, 1.36), 26, 2), puppen=AL)
    # listen: seitlich an allen Gesichtern entlang, von links nach rechts
    _F('listen', *zug((-3.2, -.85, 1.48), (-2.8, .95, 1.13), (3.2, -.85, 1.48), (2.8, .95, 1.13), 27, 9), puppen=AL)
# ---- Kapitel 02 (Teil D): Baecker ganz im Bild, Fuesse und Kabinendach zu sehen ----
if A == 'aufzug':
    _F('d_mitte', *zug((-1.05, -3.2, 1.62), (.68, 1., 1.62), (-.85, -2.6, 1.72), (.66, 1., 1.66), 27, 2), puppen=[(.0, .76, .92, 1.72, '#f0ece0', 'steh')])
# ---------- Kapitel 05 feuerwehr, Z12 und Z16 bis Z20 (shots3d/_05b.js) ----------
if A == 'kino':
    # rolle: Tierarzt und grosse Rolle samt Halskrause, Kopf und Haende ganz
    _F('d5_rolle', *zug((-.95, -2.75, 1.62), (-.5, 0, 1.58), (-.75, -2.4, 1.64), (-.46, 0, 1.62), 28, 2), puppen=[P((1.8, '#5f8a7a'), -1.0, -.25)])
elif A == 'rathaus':
    # ganzer Tisch mit beiden Enden
    _F('d5_tot', *zug((.1, -3.88, 1.62), (0, .8, 1.36), (-.05, -3.84, 1.6), (0, .8, 1.37), 18.6, 2), puppen=AL)
    # Mama mit dem ersten Nachbarn, Quast mit dem letzten; Haende und Hefter im Bild
    _F('d5_mama', *zug((-1.6, -1.5, 1.6), (-3.41, .37, 1.14), (-1.85, -1.25, 1.52), (-3.6, .3, 1.18), 27, 2), puppen=AL)
    _F('d5_quast', *zug((1.6, -1.5, 1.6), (3.41, .37, 1.14), (1.85, -1.25, 1.52), (3.6, .3, 1.18), 27, 2), puppen=AL)
    # an allen Gesichtern entlang, Hefter im Bild
    _F('d5_listen', *zug((-2.6, -2.2, 1.82), (-2.35, .8, .98), (2.6, -2.2, 1.82), (2.35, .8, .98), 26, 7), puppen=AL)
# ---------- 03 zettel: aufs Fenster, wenn der Regen anfaengt
if A == 'geburtstagr':
    _F('d_fenster', *zug((.3, -.5, 1.46), (1.0, 1.9, 1.42), (.5, -.12, 1.5), (1.1, 1.9, 1.5), 30, 3))
elif A == 'haustuer':
    # wie gegen, weitwinkliger: Schuessel ganz im Bild, auch wenn DU sich streckt
    _F('d_gegen', *zug((.16, .42, .9), (-.02, -1.6, .68), (.09, .22, .84), (-.02, -1.6, .67), 23, 2), puppen=[P(DU, 0, -1.76, 0, 'sitz')], ohne=gruppen('tuer', 'klappe', 'h'))
elif A == 'feuerzimmer':
    # d_schrift: DUs Blick steil hinunter auf den Schreibplatz, nur Tischplatte im Bild
    _F('d_schrift', *zug((-.6, -.98, 1.36), (-.6, -1.32, .7), (-.62, -1.0, 1.32), (-.62, -1.32, .7), 40, 2))
    # DU am Schreibtisch mit ganzem Kopf
    _F('d_tisch', *zug((.52, -3.05, 1.4), (-.5, -.9, .96), (.3, -2.75, 1.34), (-.53, -.9, .97), 28, 2), puppen=[P(DU, -.62, -.72, .435, 'sitz')])
