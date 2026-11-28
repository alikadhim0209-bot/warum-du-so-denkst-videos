"""Prüft die Installation: Blender-Version, Studio-Module, Ordner, Zusatzprogramme.

Aufruf:  blender -b -P animationsstudio/scripts/00_check_setup.py
oder in Blender: Reiter "Scripting" -> Öffnen -> diese Datei -> "Run Script" (▶).
"""
import importlib
import shutil
import sys

import os as _os, sys as _sys  # Skript-Ordner in den Suchpfad (für Start per -P und aus dem Texteditor)
_here = _os.path.dirname(_os.path.abspath(globals().get("__file__", "")))
if not _os.path.exists(_os.path.join(_here, "_studio.py")):
    import bpy as _bpy
    _here = next((_os.path.dirname(_bpy.path.abspath(t.filepath)) for t in _bpy.data.texts
                  if t.filepath.endswith(".py") and "animationsstudio" in t.filepath), _here)
_sys.path.insert(0, _here)
import _studio  # noqa: E402,F401  (setzt den Studio-Pfad)

import studio
from studio import config, lipsync

ok_all = True


def line(name, ok, info=""):
    global ok_all
    ok_all &= bool(ok) or name.startswith("optional")
    print(f"  [{'OK ' if ok else '-- '}] {name:34s} {info}")


print("\n=== Animationsstudio: Systemprüfung ===")
good, ver = studio.check_blender()
line("Blender-Version", good, f"{ver} (benötigt ≥ {'.'.join(map(str, config.BLENDER_REQUIRED))})")
for m in studio.MODULES:
    try:
        importlib.import_module(f"studio.{m}"); line(f"Modul studio.{m}", True)
    except Exception as e:  # noqa: BLE001
        line(f"Modul studio.{m}", False, repr(e))
try:
    import numpy
    line("numpy (in Blender enthalten)", True, numpy.__version__)
except ImportError:
    line("numpy (in Blender enthalten)", False)
for p in (config.LIB_DIR, config.CHAR_DIR, config.RENDER_DIR):
    line(f"Ordner {p.relative_to(config.STUDIO_ROOT)}", p.exists())
line("Figuren-Steckbriefe", any(config.CHAR_DIR.glob("*.json")), ", ".join(sorted(f.stem for f in config.CHAR_DIR.glob("*.json"))))
line("optional: Rhubarb Lip Sync", bool(lipsync.rhubarb_path()), lipsync.rhubarb_path() or "fehlt -> Lautstärke-Notlösung (siehe docs/06_werkzeuge.md)")
line("optional: ffmpeg (Schnitt/QA)", bool(shutil.which("ffmpeg")), shutil.which("ffmpeg") or "fehlt")
gpu = False
try:
    from studio.render_setup import _has_gpu
    gpu = _has_gpu()
except Exception:  # noqa: BLE001
    pass
line("optional: GPU für Cycles/EEVEE", gpu, "gefunden" if gpu else "keine GPU erkannt – Rendern nur langsam über CPU")
print(f"\nErgebnis: {'ALLES BEREIT' if ok_all else 'BITTE FEHLENDE PUNKTE BEHEBEN'}\n")
