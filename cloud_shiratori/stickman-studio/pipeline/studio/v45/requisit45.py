"""Gegenstaende Version 4.5. Braucht bpy.

Neu: Blumenstrauss (fuer die Geschichte "Der Blumenstrauss"). Gebaut wie alle Gegenstaende seit 4.1: Ursprung = Griffpunkt,
x = linke Seite der Figur, y = hinten, z = oben; gehalten und uebergeben wird mit requisit41.Requisit.
Der Strauss ist bewusst kompakt (26 cm ueber dem Griff): in Tragehaltung vor dem Bauch reicht er nicht bis ans Kinn.
"""
import math

from mathutils import Quaternion

from ..v2 import character2 as c2
from ..v2.raum import Bau
from ..v44 import figur44

BLUETEN = ("#E8413C", "#FFC83A", "#F48FB1", "#FFFFFF", "#F2792B", "#B565D8", "#E8413C")


def strauss(name, coll, mats, hull, kontur):
    B = Bau()
    papier, band, gruen, mitte = mats("#FFF4DC"), mats("#D8283C"), mats("#3F9A46"), mats("#FFE27A")
    # Papiertuete: unten spitz, oben offen
    B.dreh([(0.0, -0.105), (0.014, -0.100), (0.030, -0.030), (0.062, 0.060), (0.058, 0.062), (0.0, 0.030)], (0, 0), papier, 20)
    # Schleife: Band um die Tuete, zwei Schlaufen und zwei Enden (zur Kamera = -y)
    B.dreh([(0.031, -0.036), (0.036, -0.036), (0.040, -0.016), (0.035, -0.016)], (0, 0), band, 20)
    for sx in (-1, 1):
        B.kugel(0.022, (sx * 0.026, -0.040, -0.022), band, scale=(1.25, 0.45, 0.80))
        B.quader((0.012, 0.006, 0.050), (sx * 0.012, -0.040, -0.056), band)
    B.kugel(0.010, (0.0, -0.044, -0.024), band)
    # Blaetter und Blueten
    for i in range(6):
        a = 2 * math.pi * (i + 0.5) / 6
        B.kugel(0.034, (0.060 * math.cos(a), 0.060 * math.sin(a), 0.085), gruen, scale=(1.0, 1.0, 0.45))
    orte = [(0.0, 0.0, 0.150)] + [(0.058 * math.cos(2 * math.pi * i / 6 + 0.4), 0.058 * math.sin(2 * math.pi * i / 6 + 0.4),
                                   0.118 + 0.018 * (i % 2)) for i in range(6)]
    for i, (x, y, z) in enumerate(orte):
        B.kugel(0.036, (x, y, z), mats(BLUETEN[i % len(BLUETEN)]), scale=(1.0, 1.0, 0.80))
        B.kugel(0.013, (x * 1.12, y * 1.12 - 0.012, z + 0.022), mitte)
    ob = B.fertig(name, coll, glatt=True)
    c2.kontur(ob, hull, kontur * 0.40, 0.2)
    return ob


def requisit_fuer45(fig, art, coll=None, name=None):
    """Wie figur44.requisit_fuer, zusaetzlich 'strauss'."""
    if art != "strauss":
        return figur44.requisit_fuer(fig, art, coll, name)
    spec, S = fig["spec"], fig["stil"]
    ob = strauss(name or f"ACC_{spec['id']}_strauss", coll or fig["collection"], fig["mats"], fig["hull"], S["kontur"])
    ob["studio_figur"] = spec["id"]
    ob["v41_requisit"] = "strauss"
    return ob


NEIGUNG = {"strauss": (30.0, 10.0)}          # (nach aussen zur haltenden Seite, nach vorn) in Grad


def neigen(requisiten, scene, f0, f1):
    """Nach requisit41.backen: Gegenstaende mit Eintrag in NEIGUNG liegen schraeg im Arm (nach aussen und leicht nach vorn
    geneigt, um den Griffpunkt gedreht). So zeigen die Blueten neben die Schulter statt unter das Kinn. Der Wechsel der
    haltenden Seite wird ueber 12 Bilder weich ueberblendet."""
    for r in requisiten:
        winkel = NEIGUNG.get(getattr(r, "name45", None))
        if not winkel:
            continue
        seite = {}
        for f in range(f0, f1 + 1):
            h = r.halter_bei(f)
            seite[f] = (1.0 if h[2] == "L" else -1.0) if h and h[1] is not None else 0.0
        ob = r.ob
        for f in range(f0, f1 + 1):
            fenster = [seite[g] for g in range(max(f0, f - 6), min(f1, f + 6) + 1)]
            s = sum(fenster) / len(fenster)
            scene.frame_set(f)
            q = ob.rotation_quaternion.copy()
            q = q @ Quaternion((0.0, 1.0, 0.0), math.radians(winkel[0]) * s) @ Quaternion((1.0, 0.0, 0.0), math.radians(winkel[1]) * abs(s))
            ob.rotation_quaternion = q
            ob.keyframe_insert("rotation_quaternion", frame=f)
