"""Stilprofile laden und Farben umrechnen.

Ein Stilprofil (studio/stile/<name>.json) enthaelt alles, was aus den Referenzen gemessen wurde:
Farben, Figurenmasse, Kamera-, Schnitt- und Ton-Kennzahlen. Weitere Stile = weitere JSON-Dateien.
"""
import json
from . import konfig

_cache = {}


def lade(name="folklore_horror"):
    if name not in _cache:
        with open(konfig.STILE / f"{name}.json", encoding="utf-8") as f:
            _cache[name] = json.load(f)
    return _cache[name]


def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def farbe(hexwert, alpha=1.0):
    """'#rrggbb' (Bildschirmfarbe, sRGB) -> (r, g, b, a) linear, wie Blender-Knoten sie erwarten."""
    h = hexwert.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return (_lin(r), _lin(g), _lin(b), alpha)


def linear_zu_hex(rgb):
    def s(c):
        c = max(0.0, min(1.0, c))
        return c * 12.92 if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
    return "#%02x%02x%02x" % tuple(int(round(s(c) * 255)) for c in rgb[:3])
