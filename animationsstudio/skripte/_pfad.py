"""Macht das Paket `studio` fuer Skripte auffindbar, die mit `blender -b -P skripte/xx.py` gestartet werden."""
import os
import sys

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if WURZEL not in sys.path:
    sys.path.insert(0, WURZEL)


def argumente():
    """Alles hinter `--` auf der Blender-Kommandozeile."""
    return sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
