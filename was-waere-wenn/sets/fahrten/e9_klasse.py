"""Fahrten Klasse, Folge 9. a = Tafel und Tuer und b = Pult. Gemischte Aufrufe trennt die Kulisse selbst (tuerauf, wand, fensterzu brauchen je einen eigenen Umbau)."""
from e9_g2hilfe import F9, P, DU, JULE, BRANDT, ente_puppe
_S = 'e9_klasse'
_zwei = [P(DU, -.42, .62, 0, 'sitz'), P(JULE, .42, .62, 0, 'sitz')]
_K = lambda i: (1.5, ('#c9a0d8', '#e8b050', '#7fb0e0', '#e0806a')[i % 4])
_alle = _zwei + [P(_K(0), -2.3, 1.5, 0, 'sitz'), P(_K(1), 1.95, 2.37, 0, 'sitz'), P(_K(2), -.2, 2.6, 0, 'sitz')]
if ANSICHT == 'a':
    if AUF:
        F9(_S, 'tuerauf', (.5, -1.0, 1.15), (2.9, 3.4, .85), 29, puppen=[P(BRANDT, 2.95, 3.2), ente_puppe(2.5, 2.8)])
    else:
        F9(_S, 'tafel', (-.75, -2.2, 1.6), (.4, 2.7, 1.3), 29, .4, 0, [P(BRANDT, -.5, 2.5)])
        F9(_S, 'tuer', (.5, -1.0, 1.15), (2.9, 3.4, .85), 29)
elif WAND:
    F9(_S, 'wand', (-2.5, -1.9, 1.5), (2.2, 1.3, 1.3), 25, .3, 0, _zwei)
elif FZU:
    F9(_S, 'fensterzu', (1.5, -1.3, 1.4), (-3.4, 1.3, 1.35), 27, .3, 0, [P(DU, -2.95, .35)])
elif FZ1 or FZ2:   # Zwischenstufen beim Zudruecken, gleiche Kamera wie fenster und fensterzu
    F9(_S, 'fensterz1' if FZ1 else 'fensterz2', (1.5, -1.3, 1.4), (-3.4, 1.3, 1.35), 27, .3, 0, [P(DU, -2.75, .0)])
else:
    F9(_S, 'beide', (-1.75, -1.95, 1.4), (-.05, .6, .95), 28, .7, 1, _alle)
    F9(_S, 'du', (-.85, -.75, 1.12), (-.4, .65, 1.05), 27, puppen=_alle)
    F9(_S, 'jule', (.95, -.7, 1.12), (.42, .65, 1.04), 27, puppen=_alle)
    F9(_S, 'fenster', (1.5, -1.3, 1.4), (-3.4, 1.3, 1.35), 27, .3, 0, _alle)
    F9(_S, 'klasse', (2.7, -2.75, 1.95), (-.6, 1.3, .85), 24, .4, 0, _alle)
