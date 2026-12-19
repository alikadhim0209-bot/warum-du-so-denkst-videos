"""Bewegungsstile Version 4.3: jede Figur hat ihre eigene Koerpersprache (reine Daten, kein bpy).

Werte (Faktoren 1,0 = wie 4.2):
- tempo        Dauer von Gesten, Drehungen, Hinsetzen (kleiner = schneller)
- art          Bewegungskurve fuer Gesten: schwung43 (deutliches Ueberschwingen), sanft (Kosinus, elegant),
               weich (ohne Ueberschwingen, sauberer Halt), schwung4 (leichtes Ueberschwingen)
- antizipation wie stark eine Figur vor einer Bewegung kurz ausholt (0 = gar nicht)
- unruhe       Rauschen/Lebendigkeit im Stand (Rumpf, Kopf, Haende)
- gewicht      Abstand (Bilder) und Groesse (m) der Gewichtsverlagerungen im Stand
- atem         Atemperiode in Sekunden und Staerke
- haltung      Grundhaltung: Rumpf vor (+) / zurueck (-), Kopf nicken (+ = runter), in Grad
- geh          Gangart: takt (Bilder je Schritt), schritt (Anteil der Beinlaenge), hub
               (Anteil Beinlaenge), bob/arme/huefte (Faktoren), neigung (Grad), spur (Abstand der Fuesse, 1 = normal),
               streuung (Unterschied von Schritt zu Schritt)
- reaktion     Staerke von Reaktionen (Schreck, Freude, Lachen)
"""

STILE = {
    "max": {"name": "hektisch, ungeduldig, lebendig, manchmal tollpatschig",
            "tempo": 0.72, "art": "schwung43", "antizipation": 1.2, "unruhe": 1.45,
            "gewicht": {"abstand": (34, 66), "groesse": (0.020, 0.030)}, "atem": (2.8, 1.3),
            "haltung": {"rumpf": 3.0, "kopf": 1.0},
            "geh": {"takt": 7, "schritt": 0.44, "hub": 0.17, "bob": 1.45, "arme": 1.35, "huefte": 1.0, "neigung": 6.0,
                    "spur": 1.0, "streuung": 0.09},
            "reaktion": 1.4, "zappeln": True},
    "lea": {"name": "ruhig, elegant, selbstbewusst, subtile Bewegungen",
            "tempo": 1.3, "art": "sanft", "antizipation": 0.35, "unruhe": 0.5,
            "gewicht": {"abstand": (120, 180), "groesse": (0.012, 0.018)}, "atem": (4.2, 0.8),
            "haltung": {"rumpf": -2.5, "kopf": -4.0},
            "geh": {"takt": 10, "schritt": 0.42, "hub": 0.10, "bob": 0.55, "arme": 0.65, "huefte": 2.1, "neigung": 0.0,
                    "spur": 0.40, "streuung": 0.04},
            "reaktion": 0.6, "zappeln": False},
    "brandt": {"name": "ordentlich, kontrolliert, ernst, praezise Gesten",
               "tempo": 0.85, "art": "weich", "antizipation": 0.25, "unruhe": 0.42,
               "gewicht": {"abstand": (150, 230), "groesse": (0.010, 0.014)}, "atem": (4.0, 0.9),
               "haltung": {"rumpf": -3.0, "kopf": -2.0},
               "geh": {"takt": 9, "schritt": 0.44, "hub": 0.11, "bob": 0.7, "arme": 0.7, "huefte": 0.55, "neigung": 1.0,
                       "spur": 1.0, "streuung": 0.025},
               "reaktion": 0.85, "zappeln": False},
    "gerda": {"name": "gemuetlich, bestimmt, deutliche Reaktionen",
              "tempo": 1.35, "art": "weich", "antizipation": 0.9, "unruhe": 0.8,
              "gewicht": {"abstand": (90, 150), "groesse": (0.016, 0.024)}, "atem": (3.4, 1.2),
              "haltung": {"rumpf": 7.0, "kopf": -5.0},
              "geh": {"takt": 11, "schritt": 0.45, "hub": 0.08, "bob": 0.7, "arme": 0.45, "huefte": 1.8, "neigung": 8.0,
                      "spur": 1.15, "streuung": 0.05},
              "reaktion": 1.3, "zappeln": False},
    "passant": {"name": "unauffaellig (Hintergrund)",
                "tempo": 1.0, "art": "weich", "antizipation": 0.3, "unruhe": 0.6,
                "gewicht": {"abstand": (90, 150), "groesse": (0.012, 0.018)}, "atem": (3.6, 0.8),
                "haltung": {"rumpf": 2.0, "kopf": 0.0},
                "geh": {"takt": 9, "schritt": 0.42, "hub": 0.11, "bob": 0.9, "arme": 0.9, "huefte": 1.0, "neigung": 3.0,
                        "spur": 1.0, "streuung": 0.05},
                "reaktion": 1.0, "zappeln": False},
}
