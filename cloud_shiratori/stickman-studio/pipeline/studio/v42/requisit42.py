"""Gegenstaende Version 4.2. Braucht bpy.

Neu: der Schluessel fuer den Produktionstest "Der Schluessel". Gehalten, uebergeben und gebacken wird er mit dem
Verfahren aus requisit41 (Griffpunkt Bild fuer Bild, Uebergabe von Hand zu Hand) - nichts davon wird geaendert.

Der Schluessel ist absichtlich gross gezeichnet (Cartoon): ein echter Schluessel waere im Hochformat-Bild nur ein paar
Pixel gross. Ursprung = Griffpunkt: die runde Reide liegt in der Faust, Schaft und Bart ragen nach oben heraus, unter
der Faust haengt ein Holzanhaenger am Ring (so ist der Gegenstand auch in der Totale zu erkennen).
"""
import math

from ..bl_utils import tube_data
from ..v2 import character2 as c2
from ..v2.raum import Bau
from ..v41 import figur41


def schluessel(name, coll, mats, hull, kontur, g=1.0):
    B = Bau()
    gold, dunkel, holz = mats("#E9B43A"), mats("#9C6B12"), mats("#B9824A")
    r = 0.028 * g
    ring = [(r * math.cos(2 * math.pi * k / 20), 0.0, 0.004 + r * math.sin(2 * math.pi * k / 20)) for k in range(21)]
    v, f, _ = tube_data(ring, 0.010 * g, sides=8)
    B._add(v, f, gold)
    v, f, _ = tube_data([(0.0, 0.0, 0.032 * g), (0.0, 0.0, 0.150 * g)], 0.0085 * g, sides=8)
    B._add(v, f, gold)
    B.quader((0.026 * g, 0.012 * g, 0.014 * g), (0.013 * g, 0.0, 0.128 * g), gold)        # Bart
    B.quader((0.018 * g, 0.012 * g, 0.012 * g), (0.009 * g, 0.0, 0.106 * g), gold)
    B.quader((0.010 * g, 0.013 * g, 0.005 * g), (0.0, 0.0, 0.040 * g), dunkel)           # Kragen am Schaft
    ring2 = [(0.012 * g * math.cos(2 * math.pi * k / 14), 0.0, -0.032 * g + 0.012 * g * math.sin(2 * math.pi * k / 14)) for k in range(15)]
    v, f, _ = tube_data(ring2, 0.0035 * g, sides=6)
    B._add(v, f, dunkel)
    B.quader((0.030 * g, 0.009 * g, 0.046 * g), (0.0, 0.0, -0.070 * g), holz)            # Holzanhaenger
    B.kugel(0.004 * g, (0.0, -0.005 * g, -0.052 * g), dunkel)
    ob = B.fertig(name, coll, glatt=False)
    c2.kontur(ob, hull, kontur * 0.40, 0.2)
    return ob


def requisit_fuer42(fig, art=None, coll=None, name=None):
    """Wie figur41.requisit_fuer, zusaetzlich 'schluessel'."""
    if art != "schluessel":
        return figur41.requisit_fuer(fig, art, coll, name)
    spec, S = fig["spec"], fig["stil"]
    coll = coll or fig["collection"]
    ob = schluessel(name or f"ACC_{spec['id']}_schluessel", coll, fig["mats"], fig["hull"], S["kontur"])
    ob["studio_figur"] = spec["id"]
    ob["v41_requisit"] = "schluessel"
    return ob
