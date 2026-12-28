"""Fahrten vor der Baeckerei, Folge 7 (nur Ansicht a, sieben Uhr frueh). Diese Kopfzeilen gelten vor der Tabelle in ep07-zeitung/REGIE.md.
Aufruf: python3 sets/e7_baeckerei.py --view a --fahrt bord,bordr,du,jule,tuete
Standorte, mit Testfiguren geprueft: DU (-.55, -1.1, .02) und JULE (.65, -1.1, .02) sitzen auf den Broetchen (34 cm hoch, 80 cm breit), blick -90, Fuesse auf der Fahrbahn (z -.1, y -1.85).
Nur geplant, nicht mit Testfigur geprueft: Jules Rad (2.0, -.55, .02) oder am Laden (-2.4, 1.3, .02); im Set steht keines."""
from e7_g2hilfe import fahrten
_z = [(-.55, -1.1, .02, 1.7, -60, '#1f7f78', .34), (.65, -1.1, .02, 1.56, -120, '#2fb5a8', .34)]
F = {'bord': ([((-1.9, -4.5, 1.05), (.1, -1.2, .68), 30), ((-1.5, -4.6, 1.05), (.1, -1.2, .68), 30)], _z),
     'bordr': ([((2.2, -4.1, 1.1), (-.05, -1.2, .7), 30), ((1.9, -4.2, 1.1), (-.05, -1.2, .7), 30)], _z),
     'du': ([((.45, -3.0, .98), (-.5, -1.15, .88), 32)], _z),
     'jule': ([((-.4, -3.0, .98), (.6, -1.15, .84), 32)], _z),
     'tuete': ([((.1, -.2, 1.55), (.05, -1.75, .45), 32)], _z)}
fahrten('e7_baeckerei', F)
