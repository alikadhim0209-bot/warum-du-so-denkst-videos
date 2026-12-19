"""Lichtpresets: Sonne/Hauptlicht, Aufhellung, Verlaufshimmel. Braucht bpy.

Jede Stimmung der Referenzen ist ein Preset. Lichtwechsel an Story-Wendepunkten = Preset wechseln
(per Ueberblendung oder hartem Wechsel). 'staerke' ist so geeicht, dass eine weisse, voll beleuchtete
Toon-Flaeche bei 1.0 ihre Grundfarbe zeigt (SUN_UNIT, gemessen in Blender 5.2.3 mit EEVEE).
"""
import math

import bpy

from .bl_utils import hex_rgba

SUN_UNIT = math.pi  # Sonnen-Energie, bei der eine weisse Flaeche mit Helligkeit 1.0 erscheint (E / pi)


def _luma(rgb):
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]

PRESETS = {
    "tag_mittag": {
        "beschreibung": "Klarer Tag, harte Sonne von schraeg oben, kuehle Schatten (R2, R3, R6).",
        "sonne": {"farbe": "#FFF6E6", "staerke": 1.0, "hoehe": 52, "richtung": 35},
        "fuell": {"farbe": "#BFD4FF", "staerke": 0.1, "hoehe": 30, "richtung": -140},
        "himmel": ("#1B6FE0", "#8FC6FF"), "welt": 0.1, "schatten": "#B9C3E6",
    },
    "goldene_stunde": {
        "beschreibung": "Tiefe, orange Sonne, lange Schatten, violette Schattenseite (R2 0:26, R4 0:30).",
        "sonne": {"farbe": "#FFB26B", "staerke": 1.0, "hoehe": 14, "richtung": 70},
        "fuell": {"farbe": "#8A7BD8", "staerke": 0.11, "hoehe": 40, "richtung": -120},
        "himmel": ("#3B4FB0", "#FFB36B"), "welt": 0.09, "schatten": "#A99BD6",
    },
    "nacht_blau": {
        "beschreibung": "Blaue Nacht fuer Erklaer- und Spannungsteile, Figuren bleiben gut lesbar (R2 0:51, R4 0:34).",
        "sonne": {"farbe": "#9DB4FF", "staerke": 0.85, "hoehe": 60, "richtung": -30},
        "fuell": {"farbe": "#3A49C8", "staerke": 0.1, "hoehe": 20, "richtung": 150},
        "himmel": ("#0B1050", "#2B3FB0"), "welt": 0.08, "schatten": "#AEB9F0",
    },
    "innen_warm": {
        "beschreibung": "Lampenlicht innen, Figuren cremefarben getoent (R2 Saloon, R4 Thronsaal).",
        "sonne": {"farbe": "#FFD9A6", "staerke": 0.95, "hoehe": 65, "richtung": 20},
        "fuell": {"farbe": "#B98A7A", "staerke": 0.1, "hoehe": 20, "richtung": -150},
        "himmel": ("#3A2430", "#6B4A3A"), "welt": 0.09, "schatten": "#D6B7A6",
    },
    "innen_buero": {
        "beschreibung": "Helles, kuehles Buerolicht, weiche Schatten (R5).",
        "sonne": {"farbe": "#F4F8FF", "staerke": 0.95, "hoehe": 75, "richtung": 10},
        "fuell": {"farbe": "#CFE0FF", "staerke": 0.12, "hoehe": 35, "richtung": -160},
        "himmel": ("#DCE8FF", "#F4F8FF"), "welt": 0.12, "schatten": "#C3CCEA",
    },
    "alarm_rot": {
        "beschreibung": "Rotes Warnlicht fuer Gefahr / Fehler (R1 'NO GO').",
        "sonne": {"farbe": "#FF5A4A", "staerke": 0.9, "hoehe": 45, "richtung": 0},
        "fuell": {"farbe": "#4A2A8A", "staerke": 0.1, "hoehe": 20, "richtung": 170},
        "himmel": ("#1A0A20", "#4A1020"), "welt": 0.07, "schatten": "#C08AA0",
    },
    "weltraum": {
        "beschreibung": "Ein hartes weisses Licht, fast keine Aufhellung, schwarzblauer Hintergrund (R1).",
        "sonne": {"farbe": "#FFFFFF", "staerke": 1.0, "hoehe": 30, "richtung": 60},
        "fuell": {"farbe": "#3A4A9A", "staerke": 0.06, "hoehe": 10, "richtung": -120},
        "himmel": ("#03030F", "#0A0A2A"), "welt": 0.04, "schatten": "#B4BEE8",
    },
}


def _sun(name, cfg, shadow=True, kamera_richtung=0.0):
    data = bpy.data.lights.get(name) or bpy.data.lights.new(name, "SUN")
    ob = bpy.data.objects.get(name)
    if ob is None:
        ob = bpy.data.objects.new(name, data)
        bpy.context.scene.collection.objects.link(ob)
    data.color = hex_rgba(cfg["farbe"])[:3]
    # 'staerke' meint die HELLIGKEIT auf der Flaeche. Farbiges Licht (blau, rot) ist von Natur aus dunkler
    # und wird deshalb hochgeregelt, damit die Toon-Schwelle bei jeder Lichtfarbe gleich greift.
    data.energy = cfg["staerke"] * SUN_UNIT / max(_luma(data.color), 0.08)
    data.angle = math.radians(1.5 if shadow else 20)
    data.use_shadow = shadow
    el, az = math.radians(cfg["hoehe"]), math.radians(cfg["richtung"] + kamera_richtung)
    # Sonne leuchtet entlang ihrer lokalen -Z-Achse. 'richtung' zaehlt ab der Kamera:
    # 0 = Licht kommt aus Kamerarichtung, +35 = von rechts vorn. So liegen Gesichter ueberwiegend im Licht.
    ob.rotation_euler = (math.pi / 2 - el, 0.0, az)
    return ob


def _world(top, horizon, ambient):
    """Verlaufshimmel. Die Kamera sieht die Himmelsfarben unveraendert; als LICHT wirkt der Himmel nur
    mit der Helligkeit 'ambient' (sonst wuerde ein heller Himmel die Toon-Schatten wegfluten)."""
    wld = bpy.data.worlds.get("WLD_himmel") or bpy.data.worlds.new("WLD_himmel")
    if wld.node_tree is None:
        wld.use_nodes = True
    nt = wld.node_tree
    nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    rng = nt.nodes.new("ShaderNodeMapRange")
    rng.inputs["From Min"].default_value, rng.inputs["From Max"].default_value = -0.05, 0.75
    rng.interpolation_type = "SMOOTHSTEP"
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    c_h, c_t = hex_rgba(horizon), hex_rgba(top)
    mix.inputs[6].default_value, mix.inputs[7].default_value = c_h, c_t
    bg_light, bg_cam = nt.nodes.new("ShaderNodeBackground"), nt.nodes.new("ShaderNodeBackground")
    bg_light.inputs["Strength"].default_value = ambient / max(0.5 * (_luma(c_h) + _luma(c_t)), 0.02)
    bg_cam.inputs["Strength"].default_value = 1.0
    lp = nt.nodes.new("ShaderNodeLightPath")
    sel = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], rng.inputs["Value"])
    nt.links.new(rng.outputs[0], mix.inputs[0])
    nt.links.new(mix.outputs[2], bg_light.inputs["Color"])
    nt.links.new(mix.outputs[2], bg_cam.inputs["Color"])
    nt.links.new(lp.outputs["Is Camera Ray"], sel.inputs[0])
    nt.links.new(bg_light.outputs[0], sel.inputs[1])
    nt.links.new(bg_cam.outputs[0], sel.inputs[2])
    nt.links.new(sel.outputs[0], out.inputs["Surface"])
    return wld


def apply(scene, name, kamera_richtung=0.0):
    """Setzt das Lichtpreset in der Szene (ueberschreibt LGT_sonne, LGT_fuell und den Himmel).
    kamera_richtung = Blickwinkel der Kamera in Grad (wie in studio.camera), damit das Hauptlicht mitwandert."""
    p = PRESETS[name]
    sun = _sun("LGT_sonne", p["sonne"], True, kamera_richtung)
    fill = _sun("LGT_fuell", p["fuell"], False, kamera_richtung)
    scene.world = _world(p["himmel"][0], p["himmel"][1], p["welt"])
    ng = bpy.data.node_groups.get("NG_toon_kern")
    if ng:  # Schattenfarbe der Figuren an die Stimmung anpassen
        for item in ng.interface.items_tree:
            if getattr(item, "name", "") == "Schattenfarbe":
                item.default_value = hex_rgba(p["schatten"])
        shade = hex_rgba(p["schatten"])
        # Haut und Zaehne: Schatten nur angedeutet (in den Referenzen bleiben Koepfe fast weiss)
        soft = tuple(c + (1.0 - c) * 0.55 for c in shade[:3]) + (1.0,)
        for mat in bpy.data.materials:
            if mat.node_tree:
                hell = bool(mat.get("studio_haut")) or mat.name == "MAT_zahn"
                for node in mat.node_tree.nodes:
                    if node.bl_idname == "ShaderNodeGroup" and node.node_tree == ng:
                        node.inputs["Schattenfarbe"].default_value = soft if hell else shade
    scene["studio_licht"] = name
    scene["studio_licht_kamera"] = float(kamera_richtung)
    return {"sonne": sun, "fuell": fill}
