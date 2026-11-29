"""Namenssystem: jeder Datenblock traegt ein Praefix, damit Bibliotheken und Pruefungen ihn erkennen.

    <PRAEFIX>_<Name>[_<Variante>][.<Teil>]      z. B.  CH_Erzaehler.Kopf   MA_Papier_Blau   AN_Gehen
"""
import re

PRAEFIXE = {
    "CH": "Figur (Character) und ihre Teile",
    "RG": "Skelett (Rig/Armature)",
    "FA": "Gesichtselement (Face): Augen, Brauen, Mund ...",
    "AN": "Bewegung (Action)",
    "PR": "Gegenstand (Prop)",
    "VH": "Fahrzeug (Vehicle)",
    "EN": "Kulisse (Environment): Boden, Himmel, Haeuser, Berge",
    "MA": "Material",
    "NG": "Knotengruppe (Node Group)",
    "LT": "Licht",
    "CA": "Kamera",
    "FX": "Effekt: Schein, Lichtkegel, Nebel, Schatten, Partikel",
    "SN": "Ton (Sound)",
    "COL": "Sammlung (Collection)",
}
_MUSTER = re.compile(r"^(%s)_[A-Za-z0-9]+(_[A-Za-z0-9]+)*(\.[A-Za-z0-9_]+)*$" % "|".join(PRAEFIXE))
_ERSATZ = str.maketrans({"ä": "ae", "ö": "oe", "ü": "ue", "Ä": "Ae", "Ö": "Oe", "Ü": "Ue", "ß": "ss", " ": "_", "-": "_"})


def sauber(text):
    """Macht aus freiem Text einen erlaubten Namensteil (keine Umlaute, Leerzeichen, Sonderzeichen)."""
    t = text.translate(_ERSATZ)
    return re.sub(r"[^A-Za-z0-9_]", "", t)


def name(praefix, *teile, teil=None):
    assert praefix in PRAEFIXE, f"unbekanntes Praefix {praefix}"
    n = praefix + "_" + "_".join(sauber(t) for t in teile if t)
    return n + ("." + ".".join(sauber(t) for t in teil.split(".")) if teil else "")


def gueltig(n):
    return bool(_MUSTER.match(n))


def praefix_von(n):
    return n.split("_", 1)[0] if "_" in n else ""
