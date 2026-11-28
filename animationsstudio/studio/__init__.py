"""Animationsstudio – Blender-Python-Bibliothek.

Benutzung (in Blender 5.2 LTS):
    import sys; sys.path.insert(0, "<Pfad>/animationsstudio")
    import studio
    from studio import character, camera, lighting, materials, motion, render_setup, qa

Alle Module sind ohne Zusatz-Add-ons lauffähig (nur Blender + mitgeliefertes numpy).
"""
import importlib

from . import config

__version__ = config.STUDIO_VERSION
MODULES = ["config", "util", "materials", "face", "character", "camera", "lighting",
           "render_setup", "motion", "environment", "props", "vehicles", "lipsync", "qa"]


def check_blender():
    import bpy
    v = bpy.app.version
    ok = tuple(v) >= config.BLENDER_REQUIRED
    return ok, bpy.app.version_string


def reload_all():
    """Nach Code-Änderungen in einer laufenden Blender-Sitzung alles neu laden."""
    import sys
    for m in MODULES:
        full = f"{__name__}.{m}"
        if full in sys.modules:
            importlib.reload(sys.modules[full])
