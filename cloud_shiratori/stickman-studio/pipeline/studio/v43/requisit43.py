"""Gegenstaende Version 4.3. Braucht bpy.

Neu: Torte auf Teller (Sahne und Erdbeeren obendrauf) und Tortenheber. Halten, Uebergeben, Abstellen und Aufnehmen
laufen ueber requisit41 (Griffpunkt Bild fuer Bild) - unveraendert.
Ursprung = Griffpunkt; die Formen sind im Raum der Figur gebaut (x = linke Seite, y = hinten, z = oben).
- Torte: Ursprung unter der Tellermitte (die Hand traegt den Teller von unten), Teller 4 cm ueber dem Griffpunkt.
- Tortenheber: Ursprung am Griffende, Klinge zeigt nach vorn (-y), liegt flach.
"""
import math

from ..bl_utils import lathe_data, mesh_object, tube_data
from ..v2 import character2 as c2
from ..v2.raum import Bau
from ..v41 import figur41


def torte(name, coll, mats, hull, kontur):
    B = Bau()
    teller, rand = mats("#FFFFFF"), mats("#D8E4F0")
    B.dreh([(0, 0.030), (0.150, 0.030), (0.165, 0.042), (0.160, 0.046), (0.0, 0.040)], (0, 0), teller, 32)
    B.dreh([(0.150, 0.030), (0.165, 0.042), (0.166, 0.044), (0.151, 0.031)], (0, 0), rand, 32)
    teig, sahne, erdbeere, gruen = mats("#E2A65E"), mats("#FFF8EE"), mats("#E0384A"), mats("#4E9E3A")
    B.dreh([(0, 0.040), (0.112, 0.040), (0.114, 0.085), (0.0, 0.085)], (0, 0), teig, 28)
    B.dreh([(0, 0.084), (0.116, 0.084), (0.110, 0.104), (0.07, 0.112), (0.0, 0.114)], (0, 0), sahne, 28)
    for i in range(7):
        a = 2 * math.pi * i / 7
        B.kugel(0.018, (0.072 * math.cos(a), 0.072 * math.sin(a), 0.118), erdbeere, scale=(1.0, 1.0, 1.15))
        B.kugel(0.006, (0.072 * math.cos(a), 0.072 * math.sin(a), 0.138), gruen)
    B.kugel(0.020, (0.0, 0.0, 0.124), erdbeere, scale=(1.0, 1.0, 1.15))
    for i in range(10):                                         # Sahnetupfen am Rand
        a = 2 * math.pi * (i + 0.5) / 10
        B.kugel(0.014, (0.100 * math.cos(a), 0.100 * math.sin(a), 0.104), sahne)
    ob = B.fertig(name, coll, glatt=True)
    c2.kontur(ob, hull, kontur * 0.40, 0.2)
    return ob


def tortenheber(name, coll, mats, hull, kontur):
    B = Bau()
    griff, klinge = mats("#3A3A44"), mats("#D6DCE4")
    v, f, _ = tube_data([(0.0, 0.0, 0.0), (0.0, -0.11, 0.004)], 0.010, sides=8)
    B._add(v, f, griff)
    v, f, _ = tube_data([(0.0, -0.11, 0.004), (0.0, -0.14, 0.006)], 0.005, sides=6)
    B._add(v, f, klinge)
    pts = [(0.0, -0.13, 0.006), (0.035, -0.15, 0.006), (0.030, -0.23, 0.006), (0.0, -0.245, 0.006), (-0.030, -0.23, 0.006),
           (-0.035, -0.15, 0.006)]
    B._add(pts, [(0, 1, 2, 3, 4, 5)], klinge)
    B._add([(p[0], p[1], p[2] - 0.003) for p in pts], [(5, 4, 3, 2, 1, 0)], klinge)
    ob = B.fertig(name, coll, glatt=False)
    c2.kontur(ob, hull, kontur * 0.35, 0.1)
    return ob


def requisit_fuer43(fig, art, coll=None, name=None):
    """Wie figur41.requisit_fuer, zusaetzlich 'torte' und 'tortenheber'."""
    if art not in ("torte", "tortenheber"):
        return figur41.requisit_fuer(fig, art, coll, name)
    spec, S = fig["spec"], fig["stil"]
    coll = coll or fig["collection"]
    bau = torte if art == "torte" else tortenheber
    ob = bau(name or f"ACC_{spec['id']}_{art}", coll, fig["mats"], fig["hull"], S["kontur"])
    ob["studio_figur"] = spec["id"]
    ob["v41_requisit"] = art
    return ob
