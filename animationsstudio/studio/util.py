"""Kleine Helfer: Farben, Collections, Namen, Keyframes (Blender-5.x-Action-API)."""
import bpy
from mathutils import Vector

from . import config


# --- Farben ---------------------------------------------------------------------
def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgba(hex_color, alpha=1.0):
    """'#RRGGBB' -> lineares RGBA (Blender-Farbsockel arbeiten linear)."""
    h = hex_color.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), alpha)


def hex_srgb(hex_color):
    h = hex_color.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


# --- Namen ------------------------------------------------------------------------
def name(kind, *parts):
    """name('material', 'Holz', 'Dunkel') -> 'MAT_Holz_Dunkel'."""
    return "_".join([config.PREFIX[kind]] + [str(p) for p in parts if p])


# --- Collections --------------------------------------------------------------------
def collection(col_name, parent=None):
    col = bpy.data.collections.get(col_name)
    if col is None:
        col = bpy.data.collections.new(col_name)
    parent = parent or bpy.context.scene.collection
    if col.name not in [c.name for c in parent.children]:
        parent.children.link(col)
    return col


def link(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def new_object(obj_name, data, col):
    obj = bpy.data.objects.new(obj_name, data)
    col.objects.link(obj)
    return obj


def tag(obj, **kw):
    """Studio-Metadaten an Objekten (für QA und Automatisierung)."""
    for k, v in kw.items():
        obj[f"studio_{k}"] = v


# --- Animation (Blender 5.x: geschichtete Actions mit Slots) ----------------------------
def fcurves_of(id_block):
    """Alle F-Curves der aktuell zugewiesenen Action eines Objekts (5.x-sicher)."""
    ad = getattr(id_block, "animation_data", None)
    if not ad or not ad.action:
        return []
    try:
        from bpy_extras.anim_utils import action_get_channelbag_for_slot
        cb = action_get_channelbag_for_slot(ad.action, ad.action_slot)
        return list(cb.fcurves) if cb else []
    except ImportError:                       # ältere Blender-Versionen
        return list(getattr(ad.action, "fcurves", []))


def set_interpolation(id_block, data_path_contains, interp="CONSTANT"):
    for fc in fcurves_of(id_block):
        if data_path_contains in fc.data_path:
            for kp in fc.keyframe_points:
                kp.interpolation = interp


def key(id_block, data_path, frame, value=None, index=-1):
    """Setzt optional einen Wert und keyt ihn. Für Custom Properties: data_path='["mund"]'."""
    if value is not None:
        if data_path.startswith('["'):
            id_block[data_path[2:-2]] = value
        elif index >= 0:
            getattr(id_block, data_path)[index] = value
        else:
            setattr(id_block, data_path, value)
    id_block.keyframe_insert(data_path=data_path, frame=frame, index=index)


def look_at_quat(direction, up_axis="Y", track_axis="-Z"):
    """Rotation, die die Achse track_axis (Kamera: -Z) in Richtung 'direction' dreht."""
    return Vector(direction).to_track_quat(track_axis, up_axis)
