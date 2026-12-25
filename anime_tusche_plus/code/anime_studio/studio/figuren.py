"""figuren.py - wiederverwendbare Figuren: Maße, Farben, Stimme. Eine Figur = eine JSON-Datei in figuren/."""
import json
from dataclasses import dataclass, field
from pathlib import Path

ORDNER = Path(__file__).resolve().parent.parent / "figuren"

MASSE = dict(knoechel=50, unterschenkel=310, oberschenkel=330, huefte=672, rumpf=330, hals=70, kopf=210,
             oberarm=205, unterarm=195, ballen=78, ferse=34)

# Gesicht als Zahlen, damit jeder Ausdruck stufenlos in den nächsten übergeht
AUSDRUCK = {
    "ruhig":    dict(braue=0.0, zorn=0.0, lid=1.0, winkel=0.1, breite=1.0, offen=0.0),
    "froh":     dict(braue=0.4, zorn=-0.1, lid=0.9, winkel=1.0, breite=1.2, offen=0.15),
    "wut":      dict(braue=-0.5, zorn=1.2, lid=0.75, winkel=-0.7, breite=1.1, offen=0.1),
    "angst":    dict(braue=0.9, zorn=-0.8, lid=1.2, winkel=-0.6, breite=0.8, offen=0.25),
    "traurig":  dict(braue=0.3, zorn=-1.0, lid=0.65, winkel=-0.9, breite=0.8, offen=0.0),
    "schreck":  dict(braue=1.2, zorn=-0.4, lid=1.35, winkel=-0.2, breite=0.7, offen=0.7),
    "schmerz":  dict(braue=-0.3, zorn=0.5, lid=0.15, winkel=-0.8, breite=1.2, offen=0.4),
    "ernst":    dict(braue=-0.2, zorn=0.6, lid=0.85, winkel=-0.2, breite=0.9, offen=0.0),
}


@dataclass
class Figur:
    name: str
    farben: dict
    stimme: dict = field(default_factory=dict)
    masse: dict = field(default_factory=lambda: dict(MASSE))
    rechte: str = "eigene Figur"

    @classmethod
    def lade(cls, name):
        p = ORDNER / f"{name.lower()}.json"
        if not p.exists():
            raise ValueError(f"Figur „{name}“ fehlt: {p}")
        d = json.loads(p.read_text(encoding="utf-8"))
        if not d.get("rechte"):
            raise ValueError(f"Figur „{name}“: Feld 'rechte' fehlt (eigene Figur oder Lizenz).")
        return cls(d["name"], d["farben"], d.get("stimme", {}), {**MASSE, **d.get("masse", {})}, d["rechte"])
