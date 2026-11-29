"""Rendern: Engine waehlen, Qualitaetsstufe setzen, Einzelbild oder Bildfolge schreiben."""
import os
import time
import bpy
from . import konfig


def _setze_engine(szene, wunsch):
    kandidaten = {"EEVEE": ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"), "CYCLES": ("CYCLES",), "WORKBENCH": ("BLENDER_WORKBENCH",)}[wunsch.upper()]
    for k in kandidaten:
        try:
            szene.render.engine = k
            return k
        except TypeError:
            continue
    raise RuntimeError(f"Render-Engine {wunsch} ist in diesem Blender nicht verfuegbar")


def einstellen(szene=None, engine=None, qualitaet="entwurf"):
    """engine: 'EEVEE' (Standard, braucht Grafikkarte fuer Tempo), 'CYCLES' (laeuft ueberall auf CPU), 'WORKBENCH' (Layout-Vorschau)."""
    szene = szene or bpy.context.scene
    engine = (engine or os.environ.get("STUDIO_ENGINE") or "EEVEE").upper()
    q = konfig.QUALITAET[qualitaet]
    ident = _setze_engine(szene, engine)
    szene.render.resolution_percentage = q["prozent"]
    if engine == "EEVEE":
        e = szene.eevee
        e.taa_render_samples = q["eevee_samples"]
        for attr, wert in (("use_shadows", False), ("use_raytracing", False), ("use_fast_gi", False), ("use_volumetric_shadows", False)):
            if hasattr(e, attr):
                setattr(e, attr, wert)
    elif engine == "CYCLES":
        c = szene.cycles
        c.device = "CPU"
        c.samples = q["cycles_samples"]
        c.use_adaptive_sampling = False
        c.use_denoising = False
        c.max_bounces = 0; c.diffuse_bounces = 0; c.glossy_bounces = 0; c.transmission_bounces = 0; c.volume_bounces = 0
        c.transparent_max_bounces = 24
        c.pixel_filter_type = "BLACKMAN_HARRIS"; c.filter_width = 1.5
        szene.render.use_persistent_data = True
    szene["studio_engine"] = ident
    szene["studio_qualitaet"] = qualitaet
    return ident


def bild(pfad, szene=None, bildnummer=None):
    """Rendert ein Einzelbild und gibt die Renderzeit in Sekunden zurueck."""
    szene = szene or bpy.context.scene
    if bildnummer is not None:
        szene.frame_set(bildnummer)
    szene.render.filepath = str(pfad)
    t = time.time()
    bpy.ops.render.render(write_still=True)
    return round(time.time() - t, 2)


def bildfolge(ordner, bild0, bild1, szene=None, praefix="b"):
    """Rendert Bild fuer Bild als PNG (robust, abbrechbar, parallelisierbar). Gibt Sekunden pro Bild zurueck."""
    szene = szene or bpy.context.scene
    os.makedirs(ordner, exist_ok=True)
    zeiten = []
    for f in range(bild0, bild1 + 1):
        ziel = os.path.join(ordner, f"{praefix}{f:05d}.png")
        if os.path.exists(ziel):
            continue
        zeiten.append(bild(ziel, szene, f))
    return round(sum(zeiten) / len(zeiten), 2) if zeiten else 0.0
