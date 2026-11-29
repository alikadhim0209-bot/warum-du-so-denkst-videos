"""Neue Szene nach Studio-Standard: Format, Farbmanagement, Sammlungen, schwarze Welt, Szenenlicht."""
import bpy
from . import konfig, material

SAMMLUNGEN = ("COL_Kulisse", "COL_Objekte", "COL_Fahrzeuge", "COL_Figuren", "COL_Licht", "COL_Effekte", "COL_Kamera")


def sammlung(name, szene=None):
    szene = szene or bpy.context.scene
    col = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if name not in szene.collection.children:
        try:
            szene.collection.children.link(col)
        except RuntimeError:
            pass
    return col


def setze_bildrate(szene, fps):
    szene.render.fps = int(fps)
    szene.render.fps_base = 1.0


def neue_szene(name="sz010", leeren=True, fps=konfig.FPS):
    """Leert die Datei und richtet eine Szene nach den technischen Standards ein."""
    if leeren:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    szene = bpy.context.scene
    szene.name = name
    r = szene.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = konfig.BREITE, konfig.HOEHE, 100
    setze_bildrate(szene, fps)
    r.film_transparent = False
    r.image_settings.file_format = "PNG"
    r.image_settings.color_mode = "RGB"
    r.use_file_extension = True
    szene.view_settings.view_transform = konfig.FARBRAUM_ANSICHT
    szene.view_settings.look = "None"
    szene.view_settings.exposure = 0.0
    szene.view_settings.gamma = 1.0
    szene.frame_start, szene.frame_end = 1, 1
    welt = bpy.data.worlds.get("EN_Welt_Schwarz") or bpy.data.worlds.new("EN_Welt_Schwarz")
    welt.color = (0.0, 0.0, 0.0)
    if welt.node_tree:
        for n in welt.node_tree.nodes:
            if n.bl_idname == "ShaderNodeBackground":
                n.inputs[0].default_value = (0, 0, 0, 1)
    szene.world = welt
    for s in SAMMLUNGEN:
        sammlung(s, szene)
    material.szenenlicht_gruppe()
    material.papier_gruppe()
    szene["studio_version"] = "0.1.0"
    return szene
