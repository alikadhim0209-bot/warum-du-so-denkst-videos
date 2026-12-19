"""Bewegungsstile Version 4.4 (reine Daten, kein bpy): die Stile aus 4.3 plus ein EIGENES RENNEN je Figur, Abstaende im
Gespraech und Koerpersprache.

Rennen (renn):
- takt        Bilder je Schritt (Grundwert; jeder Schritt weicht um bis zu 'streuung' ab)
- tempo       Reisegeschwindigkeit in m je Bild
- stand       Anteil des Taktes mit Bodenkontakt (klein = lange Flugphase, gross = eher schnelles Gehen)
- hub         Fusshoehe als Anteil der Beinlaenge
- neigung     Vorlage des Oberkoerpers (Grad)
- arme        Armschwung (Faktor), arme_hoch: wie weit die Faeuste hochkommen (Faktor)
- bob         Auf und Ab des Beckens (Faktor)
- streuung    Unterschied von Schritt zu Schritt (Takt in Bildern, Laenge und Hoehe anteilig)
- anlauf      Anteil der Strecke fuer Beschleunigen und Bremsen
"""
from ..v43.stil43 import STILE as STILE43

RENNEN = {
    # Max: hektisch, grosse Schritte, pumpende Arme, deutlich vorgebeugt
    "max": {"takt": 7, "tempo": 0.082, "stand": 0.42, "hub": 0.24, "neigung": 15.0, "arme": 1.35, "arme_hoch": 1.15,
            "bob": 1.25, "streuung": 0.12, "anlauf": 0.15},
    # Lea: rennt ungern - kurz, aufrecht, kleine Armbewegung, schmale Spur
    "lea": {"takt": 9, "tempo": 0.058, "stand": 0.52, "hub": 0.14, "neigung": 5.0, "arme": 0.6, "arme_hoch": 0.8,
            "bob": 0.6, "streuung": 0.05, "anlauf": 0.22},
    # Brandt: kontrollierter Trab, steif, Arme eng am Koerper
    "brandt": {"takt": 9, "tempo": 0.060, "stand": 0.56, "hub": 0.12, "neigung": 4.0, "arme": 0.45, "arme_hoch": 0.7,
               "bob": 0.5, "streuung": 0.03, "anlauf": 0.20},
    # Gerda: watschelnder Eilschritt, fast ohne Flugphase, vorgebeugt
    "gerda": {"takt": 10, "tempo": 0.044, "stand": 0.64, "hub": 0.10, "neigung": 11.0, "arme": 0.5, "arme_hoch": 0.7,
              "bob": 0.85, "streuung": 0.07, "anlauf": 0.25},
    "passant": {"takt": 8, "tempo": 0.065, "stand": 0.50, "hub": 0.16, "neigung": 8.0, "arme": 0.9, "arme_hoch": 0.9,
                "bob": 0.9, "streuung": 0.06, "anlauf": 0.18},
}

# Gespraechsabstand (Koerpermitte zu Koerpermitte, m) und Koerpersprache beim Zuhoeren
GESPRAECH = {"abstand": 0.98, "abstand_gruppe": 0.92, "kamera_drehung": 28.0}
ZUHOEREN = {"max": "zappeln", "lea": "kopf_schief", "brandt": "arme_verschraenkt", "gerda": "haende_am_stock", "passant": "ruhig"}


def stil(cid):
    s = dict(STILE43.get(cid, STILE43["passant"]))
    s["renn"] = dict(RENNEN.get(cid, RENNEN["passant"]))
    s["zuhoeren"] = ZUHOEREN.get(cid, "ruhig")
    return s
