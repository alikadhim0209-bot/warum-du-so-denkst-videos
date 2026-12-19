"""Zentrale Konfiguration. Laeuft in Blender und im System-Python.

Die Projektwurzel ist der Ordner, in dem studio.json liegt. Alle Pfade werden
relativ dazu aufgeloest, damit das Studio verschoben werden kann.
"""
import json
from pathlib import Path


def find_root(start=None):
    p = Path(start or __file__).resolve()
    for parent in [p] + list(p.parents):
        if (parent / "studio.json").is_file():
            return parent
    raise RuntimeError("studio.json nicht gefunden - liegt das Skript im Studio-Ordner?")


ROOT = find_root()
CFG = json.loads((ROOT / "studio.json").read_text(encoding="utf-8"))


def path(key):
    """Absoluter Pfad zu einem Eintrag aus studio.json -> pfade."""
    return ROOT / CFG["pfade"][key]


def rel(p):
    """Pfad relativ zur Projektwurzel (fuer Berichte)."""
    try:
        return Path(p).resolve().relative_to(ROOT).as_posix()
    except ValueError:
        return str(p)
