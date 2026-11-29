"""Beleuchtungspresets: Lichtstimmung der Szene, Lampen mit Schein, Lichtkegel, Bodenschatten.

Stil-Regeln aus der Referenzanalyse:
* Die Stimmung entsteht durch EINE Umgebungsfarbe (Tag, Daemmerung, Nacht ...), die alle Papierfarben einfaerbt.
* Lampen werfen weiche Lichtinseln, aber keine Schlagschatten.
* Sichtbares Licht (Schein, Kegel) ist eine eigene, additive Flaeche.
* Unter jeder Figur liegt eine weiche Schattenellipse.
"""
import math
import bpy
from . import stil, material, formen, naming, szene as _szene


def _haenge_an(kind, eltern):
    """Macht `eltern` zum Elternobjekt, ohne das Kind zu verschieben (beide wurden an ihrer Weltposition gebaut)."""
    from mathutils import Matrix
    kind.parent = eltern
    kind.matrix_parent_inverse = Matrix.LocRotScale(eltern.location, eltern.rotation_euler, eltern.scale).inverted()


def stimmung(name, stilname="folklore_horror", bild=None):
    """Setzt die Lichtstimmung ('tag', 'daemmerung_blau', 'daemmerung_rosa', 'nacht', 'innen_warm', 'innen_dunkel')."""
    s = stil.lade(stilname)["licht"]["stimmungen"][name]
    material.setze_szenenlicht(umgebung=tuple(s["umgebung"]), staerke=1.0, dunstfarbe=s["dunst"], dunst_staerke=s["dunst_staerke"], bild=bild)
    bpy.context.scene["studio_stimmung"] = name
    return s


def lampe(name, x, z, tiefe=-0.6, hexfarbe="#ffd9a0", helligkeit=0.8, reichweite=1.5, schein_radius=None, schein_staerke=0.9):
    """Punktlicht ohne Schatten + sichtbarer Schein.

    helligkeit  zusaetzliche Helligkeit (0..1) auf einer weissen Flaeche in `reichweite` Metern Abstand
    tiefe       Y der Lampe; negativ = vor der Spielebene, damit sie die Papierflaechen von vorn trifft
    """
    col = _szene.sammlung("COL_Licht")
    data = bpy.data.lights.new(naming.name("LT", name), "POINT")
    data.color = stil.farbe(hexfarbe)[:3]
    data.energy = helligkeit * 4 * math.pi ** 2 * reichweite ** 2          # Watt, siehe docs/03 Abschnitt Licht
    data.shadow_soft_size = 0.25
    data.use_shadow = False
    data.specular_factor = 0.0
    obj = bpy.data.objects.new(naming.name("LT", name), data)
    obj.location = (x, tiefe, z)
    col.objects.link(obj)
    glow = None
    if schein_radius:
        glow = schein(name, x, z, schein_radius, hexfarbe, schein_staerke, tiefe=tiefe + 0.05)
        _haenge_an(glow, obj)
    return obj, glow


def schein(name, x, z, radius, hexfarbe="#ffd9a0", staerke=0.9, tiefe=0.0, haerte=2.0):
    """Additiver Lichtschein (Kreisverlauf) – Lampen, Fenster, Mond."""
    mat = material.schein(f"{name}", hexfarbe, staerke, "kreis", haerte)
    obj = formen.flaeche(naming.name("FX", "Schein", name), formen.kreis(radius, 48), mat, (x, tiefe, z), _szene.sammlung("COL_Effekte"), uv_grenzen=(-radius, -radius, radius, radius))
    obj.visible_shadow = False
    obj["schwebt_erlaubt"] = True
    return obj


def lichtkegel(name, x, z, winkel_grad=-90.0, laenge=3.0, breite_start=0.25, breite_ende=1.8, hexfarbe="#dfe8ff", staerke=0.8, tiefe=-0.05, haerte=1.2):
    """Additiver Lichtkegel. winkel_grad: Richtung des Kegels (0 = nach rechts, -90 = nach unten)."""
    mat = material.schein(f"Kegel_{name}", hexfarbe, staerke, "kegel", haerte)
    def punkt(u, v):
        halb = (breite_start + (breite_ende - breite_start) * v) / 2
        return ((u * 2 - 1) * halb, v * laenge)
    obj = formen.gitter(naming.name("FX", "Kegel", name), punkt, 8, 16, mat, (x, tiefe, z), _szene.sammlung("COL_Effekte"))
    obj.rotation_euler = (0.0, -math.radians(winkel_grad - 90.0), 0.0)
    obj.visible_shadow = False
    obj["schwebt_erlaubt"] = True
    return obj


def bodenschatten(name, breite=0.5, tiefe_m=0.16, x=0.0, y=0.0, deckkraft=0.35, eltern=None):
    """Weiche Schattenellipse auf dem Boden (Referenz: unter jeder Figur, kein Schlagschatten)."""
    mat = material.schatten("Boden", "#000000", deckkraft)
    pts = [(breite / 2 * math.cos(2 * math.pi * i / 40), tiefe_m / 2 * math.sin(2 * math.pi * i / 40)) for i in range(40)]
    obj = formen.bodenflaeche(naming.name("FX", "Schatten", name), pts, mat, 0.012, _szene.sammlung("COL_Effekte"))
    obj.location = (x, y, 0.012)
    obj.visible_shadow = False
    if eltern is not None:
        _haenge_an(obj, eltern)
    return obj


def lichtinsel(name, x, y, breite=2.6, tiefe_m=1.4, hexfarbe="#dfe8ff", staerke=0.22):
    """Heller Fleck auf dem Boden unter einer Lampe (auf dunklem Boden zeichnet echtes Licht allein zu wenig)."""
    mat = material.schein(f"Insel_{name}", hexfarbe, staerke, "kreis", 1.6)
    pts = [(breite / 2 * math.cos(2 * math.pi * i / 48), tiefe_m / 2 * math.sin(2 * math.pi * i / 48)) for i in range(48)]
    obj = formen.bodenflaeche(naming.name("FX", "Lichtinsel", name), pts, mat, 0.008, _szene.sammlung("COL_Effekte"))
    obj.location = (x, y, 0.008)
    obj.visible_shadow = False
    return obj


def nebelband(name, hexfarbe="#aab8dd", hoehe=1.6, breite=60.0, tiefe=0.6, deckkraft=0.45):
    """Flaches Nebelband ueber dem Boden (Schlussbilder der Referenzen)."""
    mat = material.nebel(name, hexfarbe, deckkraft)
    obj = formen.flaeche(naming.name("FX", "Nebel", name), formen.rechteck(breite, hoehe, 0.0, hoehe / 2), mat, (0.0, tiefe, 0.0), _szene.sammlung("COL_Effekte"))
    obj.visible_shadow = False
    return obj
