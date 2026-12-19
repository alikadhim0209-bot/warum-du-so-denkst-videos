"""Sitz-Knick – Alis Standard für JEDE sitzende 2D-Figur (Bank, Stuhl, Sofa, Mauer), Ali 12.12. (rost01 v3 „perfekt“).
Original: productions/rost01/voll/regie.py (bank_knick, bank_pruef). JS-Gegenstück: ~/.claude/skills/stickman-story/threejs/sitzen/sitztafel.js

Liefert für jedes Bild die Knickpunkte der Sitztafel:
  Unterschenkel senkrecht vor der Sitzkante, Oberschenkel auf der Sitzfläche, Rumpf vor der Lehne.
e = 0 sitzt, e = 1 steht (Aufstehen/Hinsetzen weich dazwischen). g = Figurgröße (1.0 = Eddie-Maße).
Figurenbild: Sitzfiguren mit Füßen auf dem Bodenpunkt malen; Hüfte im Bild ca. 0,45 m über den Füßen (bei g = 1).
"""


def _lerp(a, b, t):
    return a + (b - a) * t


def _sm(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def sitz_masse(sitz_y_vorn, sitz_oben, lehne_y=None, vor_kante=0.045, vor_lehne=0.15, ueber_sitz=0.01):
    """Aus der Sitzgeometrie (Welt: y = Tiefe, z = oben) die Zielpunkte. Ohne Lehne: Rumpf 0,35 m hinter der Kante."""
    front = sitz_y_vorn - vor_kante
    torso = (lehne_y - vor_lehne) if lehne_y is not None else sitz_y_vorn + 0.35
    return dict(front_y=front, torso_y=torso, oberschenkel_z=sitz_oben + ueber_sitz)


def sitz_knick(e, g, front_y, torso_y, oberschenkel_z):
    """Knickpunkte für film.js/sitztafel.js setzeKnick: fy, kz, hy, hz (Welt) und hi, ki (Bildhöhen in m über den Füßen)."""
    hi = (315 + 151 * e) * g / 700
    ki = _lerp(hi - 50 * g / 700, hi / 2, e)
    hy = _lerp(torso_y, front_y, _sm(min(1.0, e / 0.6)))
    kz = _lerp(oberschenkel_z, ki, _sm(max(0.0, (e - 0.5) / 0.5)))
    hz = max(kz, _lerp(oberschenkel_z, hi, _sm(max(0.0, (e - 0.35) / 0.65))))
    return dict(fy=round(front_y, 4), kz=round(kz, 4), hy=round(hy, 4), hz=round(hz, 4), hi=round(hi, 4), ki=round(ki, 4))


def sitz_pruef(kn, sitz_y_vorn, sitz_oben, lehne_y=None, e=0.0):
    """Fehlerliste (leer = gut): Füße vor der Kante, Oberschenkel nicht im Sitz, Rumpf vor der Lehne, sitzend Hüfte auf Sitzhöhe."""
    f = []
    if kn["fy"] > sitz_y_vorn:
        f.append("Füße/Unterschenkel hinter der Sitzkante")
    if e < 0.5 and kn["kz"] < sitz_oben:
        f.append("Oberschenkel im Sitz")
    if lehne_y is not None and kn["hy"] >= lehne_y:
        f.append("Rumpf in der Lehne")
    if e < 0.05 and abs(kn["hz"] - sitz_oben) > 0.05:
        f.append("Hüfte nicht auf Sitzhöhe")
    return f
