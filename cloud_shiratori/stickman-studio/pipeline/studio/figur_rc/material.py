"""figur_rc.material - Farben fuer den Baukasten. Braucht bpy.
Eine Farbe = ein Material (zwischengespeichert). 'toon' bekommt Licht, 'flat' leuchtet selbst, 'tusche' ist die Umrissfarbe
(ein gemeinsames Material: das Licht-Preset kann den Umriss einfaerben, z. B. Nacht = dunkles Blau)."""
import bpy

from .. import materials as _m
from ..bl_utils import hex_rgba

_cache = {}
TUSCHE_TAG = "#1A1626"


def _ok(m):
    try:
        return m is not None and bpy.data.materials.get(m.name) is m
    except ReferenceError:
        return False


def tusche():
    if not _ok(_cache.get("tusche")):
        _cache["tusche"] = _m.ink("RC_tusche", TUSCHE_TAG)
    return _cache["tusche"]


def set_tusche(farbe):
    """Umrissfarbe aendern (wirkt auf alle Figuren, Haende, Beine)."""
    m = tusche()
    for n in m.node_tree.nodes:
        if n.bl_idname == "ShaderNodeEmission":
            n.inputs["Color"].default_value = hex_rgba(farbe)
    m.diffuse_color = hex_rgba(farbe)


def farbe(hexcol, art="toon", haut=False, schatten=None, staerke=1.0):
    """Material holen/erzeugen. art: 'toon' | 'flat' | 'glow'."""
    if hexcol == "tusche":
        return tusche()
    key = (hexcol.upper(), art, haut, schatten, staerke)
    mt = _cache.get(key)
    if _ok(mt):
        return mt
    name = f"RC_{art}_{hexcol.lstrip('#').upper()}" + ("_h" if haut else "") + (f"_{int(staerke*10)}" if art == "glow" else "")
    if art == "toon":
        mt = _m.toon(name, hexcol, shadow=schatten)
        mt["studio_haut"] = bool(haut)
    else:
        mt = _m.flat(name, hexcol, strength=staerke if art == "glow" else 1.0)
    _cache[key] = mt
    return mt


def reset():
    _cache.clear()
