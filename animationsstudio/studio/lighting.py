"""Beleuchtungspresets [REF]: kräftige Sonne mit blauem Himmel, goldene Stunde mit langen Schatten,
blaue Nacht mit warmen Lichtquellen, warme Innenräume, kühles Büro, Weltraum.

apply(scene, "GOLDENE_STUNDE") baut Welt, Sonne, Aufhell- und Kantenlicht und stellt
die Toon-Reaktion der Figuren (flach vs. beleuchtet, Farbstich) passend ein.
"""
import math

import bpy
from mathutils import Vector

from . import materials
from .util import collection, hex_rgba

PRESETS = {
    # elev/azim in Grad; sun = Stärke (W/m²); temp = Kelvin; sky = Himmel-Stärke
    "SONNE_MITTAG":   dict(elev=58, azim=35, sun=3.2, temp=5700, sky=1.0, sky_type="MULTIPLE_SCATTERING", angle=1.5,
                           fill=0.0, rim=0.0, haze=0.0, lit=0.25, tint="#FFFFFF", tint_amt=0.0, dark=0.0, boost=0.28, exposure=0.0),
    "GOLDENE_STUNDE": dict(elev=9, azim=-55, sun=5.0, temp=3200, sky=0.8, sky_type="MULTIPLE_SCATTERING", angle=2.5,
                           fill=0.0, rim=0.0, haze=0.006, haze_hex="#FFD2A6", lit=0.35, tint="#FFC68A", tint_amt=0.30, dark=0.0, boost=0.22, exposure=0.0),
    "NACHT_BLAU":     dict(elev=40, azim=120, sun=0.7, temp=16000, sky=0.0, world="#122A6B", world_strength=0.9, angle=1.0,
                           fill=0.0, rim=60, rim_hex="#7FA2FF", haze=0.004, haze_hex="#9DB4FF", lit=0.40, tint="#8DA6FF", tint_amt=0.50, dark=0.35, boost=0.1, exposure=0.4),
    "INNEN_WARM":     dict(elev=None, sky=0.0, world="#2A1E14", world_strength=0.5, fill=250, fill_hex="#FFC98F",
                           key=400, key_hex="#FFD3A1", rim=80, rim_hex="#FFE2B8", haze=0.0, lit=0.30, tint="#FFD9B0", tint_amt=0.15, dark=0.0, boost=0.25, exposure=0.0),
    "BUERO_TAG":      dict(elev=None, sky=0.0, world="#C9D6E6", world_strength=0.9, fill=150, fill_hex="#E9F1FF",
                           key=450, key_hex="#F4F8FF", rim=0, haze=0.0, lit=0.25, tint="#FFFFFF", tint_amt=0.0, dark=0.0, boost=0.25, exposure=0.0),
    "WELTRAUM":       dict(elev=15, azim=-40, sun=6.0, temp=6000, sky=0.0, world="#000000", world_strength=0.0, angle=0.5,
                           fill=0.0, rim=120, rim_hex="#6FA8FF", haze=0.0, lit=0.5, tint="#BFD3FF", tint_amt=0.15, dark=0.1, exposure=0.0, stars=True),
    "BEWOELKT":       dict(elev=45, azim=0, sun=0.0, sky=0.0, world="#AEB8C4", world_strength=1.2, fill=0.0, rim=0.0,
                           haze=0.006, haze_hex="#E6ECF2", lit=0.25, tint="#D5DEEA", tint_amt=0.25, dark=0.05, boost=0.2, exposure=0.0),
}


def kelvin_rgb(k):
    """Farbtemperatur -> lineares RGB (Näherung nach Tanner Helland)."""
    t = k / 100.0
    r = 255 if t <= 66 else 329.698727446 * ((t - 60) ** -0.1332047592)
    g = 99.4708025861 * math.log(t) - 161.1195681661 if t <= 66 else 288.1221695283 * ((t - 60) ** -0.0755148492)
    b = 255 if t >= 66 else (0 if t <= 19 else 138.5177312231 * math.log(t - 10) - 305.0447927307)
    c = [max(0.0, min(255.0, x)) / 255.0 for x in (r, g, b)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def _clear(col):
    for o in list(col.objects):
        bpy.data.objects.remove(o, do_unlink=True)


def _light(col, lname, kind, energy, color, loc=(0, 0, 5), rot=(0, 0, 0), size=1.0, angle_deg=None):
    ld = bpy.data.lights.new(lname, kind)
    ld.energy = energy; ld.color = color[:3]
    if kind == "SUN" and angle_deg is not None:
        ld.angle = math.radians(angle_deg)
    if kind == "AREA":
        ld.size = size
    if hasattr(ld, "use_shadow"):
        ld.use_shadow = True
    o = bpy.data.objects.new(lname, ld)
    o.location = loc; o.rotation_euler = rot
    col.objects.link(o)
    return o


def _aim(obj, target):
    d = Vector(target) - obj.location
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def world(scene, p, sun_dir_elev=None, sun_azim=None):
    w = bpy.data.worlds.get("WLD_Studio") or bpy.data.worlds.new("WLD_Studio")
    if w.node_tree is None:
        w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear(); N, L = nt.nodes, nt.links
    out = N.new("ShaderNodeOutputWorld"); out.location = (400, 0)
    bg = N.new("ShaderNodeBackground"); bg.location = (150, 0)
    if p.get("sky", 0) > 0 and sun_dir_elev is not None:
        sky = N.new("ShaderNodeTexSky"); sky.location = (-150, 0)
        try:
            sky.sky_type = p.get("sky_type", "MULTIPLE_SCATTERING")
        except TypeError:
            sky.sky_type = "SINGLE_SCATTERING"
        sky.sun_elevation = math.radians(max(sun_dir_elev, 1.0)); sky.sun_rotation = math.radians(sun_azim)
        sky.sun_disc = False
        if hasattr(sky, "aerosol_density"):
            sky.aerosol_density = 1.0 + 4.0 * p.get("haze", 0) / 0.012
        L.new(sky.outputs["Color"], bg.inputs["Color"])
        bg.inputs["Strength"].default_value = p["sky"] * 0.35
    else:
        bg.inputs["Color"].default_value = hex_rgba(p.get("world", "#000000"))
        bg.inputs["Strength"].default_value = p.get("world_strength", 0.0)
    if p.get("stars"):
        # prozedurale Sterne: Voronoi-Punkte auf Fenster-Koordinaten der Welt
        tc = N.new("ShaderNodeTexCoord"); tc.location = (-700, -300)
        vo = N.new("ShaderNodeTexVoronoi"); vo.location = (-500, -300); vo.inputs["Scale"].default_value = 180
        vo.feature = "F1"
        L.new(tc.outputs["Generated"], vo.inputs["Vector"])
        mr = N.new("ShaderNodeMapRange"); mr.location = (-300, -300)
        mr.inputs["From Min"].default_value = 0.0; mr.inputs["From Max"].default_value = 0.035
        mr.inputs["To Min"].default_value = 3.0; mr.inputs["To Max"].default_value = 0.0
        L.new(vo.outputs["Distance"], mr.inputs["Value"])
        add = N.new("ShaderNodeBackground"); add.location = (150, -250)
        L.new(mr.outputs["Result"], add.inputs["Strength"])
        ms = N.new("ShaderNodeAddShader"); ms.location = (300, -100)
        L.new(bg.outputs["Background"], ms.inputs[0]); L.new(add.outputs["Background"], ms.inputs[1])
        L.new(ms.outputs["Shader"], out.inputs["Surface"])
    else:
        L.new(bg.outputs["Background"], out.inputs["Surface"])
    scene.world = w
    return w


def haze(col, center, density, size=(80.0, 80.0, 30.0), color="#FFFFFF"):
    """Dunst als begrenzter Volumen-Würfel. (Kein Welt-Volumen: In Cycles würde es das unendlich
    ferne Sonnen- und Himmelslicht komplett schlucken -> schwarzes Bild.)"""
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    me = bpy.data.meshes.new("SET_Dunst"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("SET_Dunst", me); col.objects.link(o)
    o.location = Vector(center) + Vector((0, 0, size[2] / 2 - 1.0))
    mat = bpy.data.materials.get("MAT_Dunst") or bpy.data.materials.new("MAT_Dunst")
    mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear()
    vol = nt.nodes.new("ShaderNodeVolumePrincipled"); vol.inputs["Density"].default_value = density
    vol.inputs["Color"].default_value = hex_rgba(color)
    outn = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(vol.outputs["Volume"], outn.inputs["Volume"])
    me.materials.append(mat)
    o.display_type = "BOUNDS"; o.hide_select = True
    o["studio_ohne_schatten"] = True
    return o


def apply(scene, preset, target=(0, 0, 1.0), yaw_deg=0.0, with_haze=True):
    """Licht-Preset anwenden. target: Punkt, auf den Aufheller/Kantenlicht zielen (meist Kopfhöhe).
    yaw_deg dreht das ganze Licht um die Szene (für Gegenlicht pro Einstellung)."""
    p = PRESETS[preset]
    col = collection("COL_Licht")
    _clear(col)
    tgt = Vector(target)
    elev, azim = p.get("elev"), (p.get("azim") or 0) + yaw_deg
    if elev is not None and p.get("sun", 0) > 0:
        sun = _light(col, "LGT_Sonne", "SUN", p["sun"], kelvin_rgb(p["temp"]), angle_deg=p.get("angle", 1.0))
        # Sonnenrichtung: aus Höhe/Azimut (Azimut 0 = von vorn-links der Figur)
        d = Vector((math.cos(math.radians(elev)) * math.sin(math.radians(azim)),
                    -math.cos(math.radians(elev)) * math.cos(math.radians(azim)),
                    math.sin(math.radians(elev))))
        sun.location = tgt + d * 10
        _aim(sun, tgt)
    if p.get("key"):
        k = _light(col, "LGT_Fuehrung", "AREA", p["key"], hex_rgba(p.get("key_hex", "#FFFFFF")), size=2.0)
        k.location = tgt + Vector((2.2, -2.8, 2.4)); _aim(k, tgt)
    if p.get("fill"):
        f = _light(col, "LGT_Aufheller", "AREA", p["fill"], hex_rgba(p.get("fill_hex", "#FFFFFF")), size=3.0)
        f.location = tgt + Vector((-3.0, -2.0, 0.8)); _aim(f, tgt)
    if p.get("rim"):
        r = _light(col, "LGT_Kante", "AREA", p["rim"], hex_rgba(p.get("rim_hex", "#FFFFFF")), size=1.5)
        r.location = tgt + Vector((-1.5, 3.0, 1.8)); _aim(r, tgt)
    world(scene, p, elev, azim)
    if p.get("haze", 0) > 0 and with_haze:
        haze(col, tgt, p["haze"], color=p.get("haze_hex", "#FFFFFF"))
    materials.set_character_light(scene, p["lit"], p["tint"], p["tint_amt"], p["dark"], p.get("boost", 0.15))
    scene.view_settings.exposure = p.get("exposure", 0.0)
    scene["studio_licht"] = preset
    return col
