"""Technische Standards und Pfade – die einzige Stelle, an der diese Werte stehen."""
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[1]          # .../animationsstudio
BIBLIOTHEK = WURZEL / "bibliothek"
PROJEKTE = WURZEL / "projekte"
STILE = Path(__file__).resolve().parent / "stile"
SCHRIFTEN = WURZEL.parent / ".claude" / "skills" / "horror" / "engine" / "fonts"

# ---- Ausgabeformat (Produktionsziel, nicht Eigenschaft der Referenzen)
BREITE, HOEHE = 1080, 1920            # 9:16 hochkant
FPS = 30                              # Standard; 60 optional ueber setze_bildrate()
FARBRAUM_ANSICHT = "Standard"         # keine Filmkurve: Palettenfarben erscheinen 1:1

# ---- Buehne: 1 Blender-Einheit = 1 Meter. Kamera blickt entlang +Y, Spielebene bei Y = 0.
KAMERA_ABSTAND = 12.0                 # Meter vor der Spielebene
SENSOR_HOEHE = 36.0                   # mm, Sensor wird hochkant an der Bildhoehe ausgerichtet
BILDHOEHE_STANDARD = 8.0              # sichtbare Hoehe auf der Spielebene in Metern (Totale)
BILDHOEHE_GRENZEN = (0.9, 18.0)       # engste Grossaufnahme … weiteste Totale
KOERPERHOEHE_KIND = 1.30              # Hauptfigur ohne Bommel
KOERPERHOEHE_ERWACHSEN = 1.45

# ---- Tiefenstaffelung (Y in Metern, 0 = Spielebene). Parallaxe = Abstand/(Abstand+Y).
TIEFE = {
    "vordergrund_nah": -4.0,          # Graeser, Zaunpfosten vor der Figur (Parallaxe 1,50)
    "vordergrund": -2.0,              # (1,20)
    "spiel": 0.0,                     # Figuren (1,00)
    "hinter_spiel": 1.0,              # Moebel, Zaeune direkt hinter den Figuren (0,92)
    "mittelgrund": 3.0,               # Haeuser, Hecken, Baeume (0,80)
    "hintergrund": 8.0,               # Huegel, Baumreihen (0,60 – Referenz gemessen 0,57–0,81)
    "fern": 24.0,                     # Berge, Stadt-Silhouette (0,33)
    "himmel": 90.0,                   # Himmel, Mond, Sterne (0,12)
}

# ---- Qualitaetsstufen
QUALITAET = {
    "layout":  {"prozent": 50,  "eevee_samples": 4,  "cycles_samples": 4},
    "entwurf": {"prozent": 50,  "eevee_samples": 8,  "cycles_samples": 12},
    "sendung": {"prozent": 100, "eevee_samples": 8,  "cycles_samples": 16},   # volle Aufloesung, halbe Kantenglaettung – fuer Rechner ohne Grafikkarte
    "final":   {"prozent": 100, "eevee_samples": 16, "cycles_samples": 32},
}


def parallaxe(y):
    """Wie stark sich eine Ebene bei einem Kameraschwenk relativ zur Spielebene verschiebt."""
    return KAMERA_ABSTAND / (KAMERA_ABSTAND + y)
