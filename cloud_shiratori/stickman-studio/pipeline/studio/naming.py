"""Namensregeln des Studios und ihr Pruefer. Laeuft in Blender und im System-Python.

Aufbau:  PREFIX_teil_teil[.L|.R][.001]
- Praefix in Grossbuchstaben, danach nur Kleinbuchstaben, Ziffern und Unterstriche.
- Keine Umlaute, keine Leerzeichen (auch nicht in Datei- und Ordnernamen).
- Seitenangabe .L / .R aus Sicht der Figur.
"""
import re

PREFIXES = {
    "CH": "Figur (Collection einer Figur)",
    "RIG": "Skelett einer Figur",
    "GEO": "Geometrie (Mesh) als Teil einer Figur oder eines Objekts",
    "FC": "Gesichtsteil (Augen, Brauen, Mund)",
    "HR": "Haare, Huete, Kopfbedeckung",
    "ACC": "Accessoire an der Figur",
    "ACT": "Bewegung (Action)",
    "PR": "Objekt / Requisit",
    "VH": "Fahrzeug",
    "ENV": "Umgebung, Raum, Landschaft",
    "MAT": "Material",
    "NG": "Node-Gruppe",
    "TEX": "Textur",
    "CAM": "Kamera",
    "LGT": "Licht",
    "FX": "Effekt (Partikel, 2D-Effekt)",
    "COL": "Collection (Ordnungsebene)",
    "SC": "Szene",
    "CTL": "Steuerobjekt (Empty, Ziel)",
    "CMP": "Compositor-Gruppe",
    "WLD": "World (Himmel)",
    "VO": "Sprachaufnahme",
    "SFX": "Geraeusch",
    "MUS": "Musik",
    "AMB": "Atmo / Umgebungston",
}

PATTERN = re.compile(
    r"^(?P<prefix>[A-Z]{2,4})_(?P<body>[a-z0-9]+(?:_[a-z0-9]+)*)(?P<side>\.[LR])?(?P<num>\.\d{3})?$"
)


def make(prefix, *parts, side=None):
    if prefix not in PREFIXES:
        raise ValueError(f"Unbekanntes Praefix: {prefix}")
    body = "_".join(str(p).lower() for p in parts if p not in (None, ""))
    name = f"{prefix}_{body}" + (f".{side}" if side else "")
    err = check(name)
    if err:
        raise ValueError(err)
    return name


def check(name, allowed=None):
    """Gibt None zurueck, wenn der Name gueltig ist, sonst die Fehlermeldung."""
    m = PATTERN.match(name)
    if not m:
        return f"'{name}': entspricht nicht PREFIX_teil_teil[.L|.R][.001]"
    if m.group("prefix") not in PREFIXES:
        return f"'{name}': unbekanntes Praefix {m.group('prefix')}"
    if allowed and m.group("prefix") not in allowed:
        return f"'{name}': Praefix {m.group('prefix')} hier nicht erlaubt (erwartet {', '.join(sorted(allowed))})"
    if m.group("num"):
        return f"'{name}': automatische Nummer {m.group('num')} deutet auf ein Duplikat hin"
    return None


def prefix_of(name):
    m = PATTERN.match(name)
    return m.group("prefix") if m else None
