"""cine - filmische Kameraregie, Uebergaenge, lebendige Umgebung und Kamera-Pruefung (seit 01.12.2026).

kamera.py     freie Kamerafahrten (Position + Blickziel), je Bild gebacken, deterministisch            (Blender)
portal.py     Fahrt durch ein Bild in die naechste Szene                                              (Blender)
leben.py      bewegte Hintergruende: Wolken, Rauch, Pendeln, Flocken, Voegel, Kontaktschatten         (Blender)
messen.py     schreibt je Bild Kameralage und Kopfpositionen (Grundlage der Kamera-/Figuren-Pruefung) (Blender)
pruefen.py    wertet die Messung aus: Rucke, Koepfe in der Untertitelzone, angeschnitten, verdeckt    (System-Python)
uebergang.py  Uebergaenge zwischen fertigen Bildfolgen + automatische Wahl der Uebergangsart          (System-Python)
regie.py      Handlung -> passende Kamerabewegung (Vorschlag)                                          (ueberall)

Bestehende Module (camera.py usw.) bleiben unveraendert; cine setzt nur darauf auf.
"""
