"""figur_rc.licht - Licht- und Umriss-Presets der Originale. Braucht bpy.

    licht.anwenden(scene, "mittag")            # 'mittag' | 'goldene_stunde' | 'innen_warm' | 'nacht_blau'
    licht.umriss("dick")                        # Umrissstaerke ('duenn'|'normal'|'dick'); Farbe folgt dem Licht-Preset

Jedes Preset setzt: Sonne + Aufhellung + Himmel (studio.lighting), Umrissfarbe (Tusche), Haut-Schatten (Koepfe bleiben fast
hell, wie im Original), Bloom. Zusaetzlich Lichter fuer Innenraeume (lampe) und Randlicht (kante).
"""
import math

import bpy

from .. import lighting
from ..bl_utils import hex_rgba
from . import material as mt

PRESETS = {
    "mittag": dict(basis="tag_mittag", tusche="#1A1626", haut_mix=0.14, sonne_staerke=1.05, tint=0.25),
    "goldene_stunde": dict(basis="goldene_stunde", tusche="#241628", haut_mix=0.20, sonne_staerke=1.10, tint=0.55),
    "innen_warm": dict(basis="innen_warm", tusche="#1C1014", haut_mix=0.30, sonne_staerke=0.50, tint=0.70),
    "nacht_blau": dict(basis="nacht_blau", tusche="#0A0E30", haut_mix=0.40, sonne_staerke=0.60, tint=0.80),
}
UMRISS = {"duenn": 0.6, "normal": 1.0, "dick": 1.5}


def anwenden(scene, name, kamera_richtung=0.0):
    p = PRESETS[name]
    res = lighting.apply(scene, p["basis"], kamera_richtung)
    sun = res["sonne"]
    sun.data.energy *= p["sonne_staerke"]
    mt.set_tusche(p["tusche"])
    for m in bpy.data.materials:                      # Lichtfarbe auf allen Toon-Flaechen (Figuren) staerker oder schwaecher
        if m.node_tree and m.get("studio_typ") == "toon":
            for n in m.node_tree.nodes:
                if n.bl_idname == "ShaderNodeGroup":
                    n.inputs["Lichtfarbe_Anteil"].default_value = p["tint"]
    scene["rc_licht"] = name
    haut_anpassen()
    try:
        from . import haut as _h
        _h.preset_setzen(name)               # RC-Haut-Farben ans Preset anpassen (falls schon Figuren existieren)
    except Exception:
        pass
    return res


def haut_anpassen():
    """Haut-Schatten an das aktive Licht-Preset anpassen (nach dem Bauen neuer Figuren erneut aufrufen; bauen() tut das selbst)."""
    sc = bpy.context.scene
    name = sc.get("rc_licht")
    if not name:
        return
    p = PRESETS[name]
    shade = hex_rgba(lighting.PRESETS[p["basis"]]["schatten"])
    for m in bpy.data.materials:
        if m.get("studio_typ") == "toon" and m.node_tree:
            for n in m.node_tree.nodes:
                if n.bl_idname == "ShaderNodeGroup":
                    n.inputs["Lichtfarbe_Anteil"].default_value = p["tint"]
        if m.get("studio_haut") and m.node_tree:
            for n in m.node_tree.nodes:
                if n.bl_idname == "ShaderNodeGroup":
                    base = n.inputs["Grundfarbe"].default_value
                    k = p["haut_mix"]
                    n.inputs["Schattenfarbe"].default_value = tuple(base[i] * (0.90 - 0.1 * k) * (1 - k) + shade[i] * k * 0.9 for i in range(3)) + (1.0,)
                    n.inputs["Schwelle"].default_value = 0.06


def lampe(name, ort, farbe="#FFC98A", staerke=300.0, radius=0.3):
    """Punktlampe (Innenraum, Kerze, Mündungsfeuer-Schein)."""
    d = bpy.data.lights.new(name, "POINT")
    d.color, d.energy, d.shadow_soft_size = hex_rgba(farbe)[:3], staerke, radius
    ob = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(ob)
    ob.location = ort
    return ob


def kante(name="LGT_kante", farbe="#FFD9A0", staerke=1.5, hoehe=25, richtung=170):
    """Randlicht von hinten: heller Saum um Kopf und Schultern (goldene Stunde, Nacht)."""
    d = bpy.data.lights.new(name, "SUN")
    d.color, d.energy, d.angle = hex_rgba(farbe)[:3], staerke, math.radians(10)
    d.use_shadow = False
    ob = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(ob)
    ob.rotation_euler = (math.pi / 2 - math.radians(hoehe), 0, math.radians(richtung))
    return ob


def umriss(art="normal", figuren=None):
    """Umrissstaerke aller Konturhuellen (Modifier MOD_kontur) skalieren."""
    k = UMRISS[art] if isinstance(art, str) else float(art)
    for ob in bpy.data.objects:
        for m in ob.modifiers:
            if m.name == "MOD_kontur":
                if "rc_dicke0" not in ob:
                    ob["rc_dicke0"] = m.thickness
                m.thickness = ob["rc_dicke0"] * k
