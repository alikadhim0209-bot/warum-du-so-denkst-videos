"""figur_rc.sprites - SPRITE-MODUS: ausgeschnittene Original-Teile (Kopf mit Gesicht, Hut, Rumpf) statt nachgebauter Flaechen.
Braucht bpy. Beine, Arme, Haende bleiben Skelett-Geometrie (Laufen, Greifen, IK funktionieren weiter).

    from studio.figur_rc import koerper, figuren, sprites
    fig = koerper.bauen(figuren.EDDIE)
    sprites.sprite_modus(fig, "eddie")                 # Bibliothek productions/_sprites/eddie/figuren/eddie/meta.json
    fig.mimik("stur")                                  # wechselt das Kopf-Sprite (harter Wechsel, wie bisher)
    fig.blick(yaw=15)                                  # Gesichtskarte dreht sich leicht mit dem 'face'-Knochen

Bibliothek: siehe README_SPRITES.md. Sprite-Pixel -> Meter: ein Massstab je Bild  s = (Kopfradius_m + 0.006) / (r_px + t_px/2).
"""
import json
from pathlib import Path

import bpy
from mathutils import Vector

from ..bl_utils import mesh_object, parent_to_bone

SPR = Path(__file__).resolve().parents[3] / "productions" / "_sprites"
_matcache = {}


def _material(pfad):
    pfad = str(pfad)
    try:
        if pfad in _matcache and _matcache[pfad].name in bpy.data.materials:
            return _matcache[pfad]
    except ReferenceError:
        _matcache.pop(pfad, None)
    img = bpy.data.images.load(pfad, check_existing=True)
    img.alpha_mode = "STRAIGHT"
    mat = bpy.data.materials.new("SPR_" + Path(pfad).stem)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; tex.interpolation = "Linear"; tex.extension = "CLIP"
    em = nt.nodes.new("ShaderNodeEmission")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    nt.links.new(tex.outputs["Alpha"], mix.inputs["Fac"])
    nt.links.new(tr.outputs["BSDF"], mix.inputs[1])
    nt.links.new(em.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    try:
        mat.surface_render_method = "BLENDED"
    except Exception:
        mat.blend_method = "BLEND"
    mat.use_backface_culling = False
    _matcache[pfad] = mat
    return mat


def _karte(name, coll, rig, bone, pfad, x0, x1, z0, z1, y, mat=None):
    """Bildebene (Vorderseite -y) mit Texture; x0..x1, z0..z1 in Rig-Metern; y = Tiefe."""
    v = [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)]
    ob = mesh_object(name, v, [(0, 1, 2, 3)], coll, mats=[mat or _material(pfad)])
    me = ob.data
    uv = me.uv_layers.new(name="UV")
    for lp, (u, w) in zip(me.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[lp.index].uv = (u, w)
    try:
        ob.visible_shadow = False
    except Exception:
        ob.cycles.is_shadow_catcher = False
    parent_to_bone(ob, rig, bone)
    return ob


def _fcurves(action):
    """fcurves einer Action (Blender 5.x: Slots/Layers/Strips/Channelbags, aelter: action.fcurves)."""
    if hasattr(action, "fcurves"):
        return list(action.fcurves)
    out = []
    for layer in getattr(action, "layers", []):
        for strip in layer.strips:
            for cb in getattr(strip, "channelbags", []): out += list(cb.fcurves)
    return out


def lade_meta(figur, film="eddie"):
    pfad = SPR / film / "figuren" / figur / "meta.json"
    return json.loads(pfad.read_text(encoding="utf8")), pfad.parent


def sprite_modus(fig, figur, film="eddie", kopf=True, hut=True, rumpf=True, ausdruck=None, hut_name=None):
    """Ersetzt Kopf+Gesicht (Gesichts-Karte je Ausdruck), Hut und Rumpf durch Original-Sprites. Gibt dict der Karten zurueck."""
    meta, ordner = lade_meta(figur, film)
    rig, coll, cid = fig.rig, fig.coll, fig.id
    R = fig.kopf_r * fig.kopf_x
    hc = Vector(fig.kopf_mitte)
    tiefe_kopf = -(fig.kopf_r * fig.F["kopf_tiefe"] + 0.006)
    res = dict(kopf={}, hut=None, rumpf=None)
    # ---- verstecken
    for ob in fig.teile:
        n = ob.name
        weg = False
        if kopf and n.startswith(f"FC_{cid}"):
            for prop in ("hide_render", "hide_viewport"):
                try: ob.driver_remove(prop)
                except Exception: pass
            weg = True
        if kopf and n == f"GEO_{cid}_kopf":
            weg = True
        if hut and getattr(ob, "parent_bone", "") == "head":
            weg = True
        if rumpf and getattr(ob, "parent_bone", "") == "torso":
            weg = True
        if weg:
            ob.hide_render = True; ob.hide_viewport = True
    # ---- Gesichts-Karten
    if kopf:
        namen = []
        for i, e in enumerate(meta["kopf"]):
            s = (R + 0.006) / (e["r"] + e["t"] * 0.5)
            w, h = e["breite"], e["hoehe"]
            x0, x1 = (0 - e["cx"]) * s, (w - e["cx"]) * s
            z1_, z0_ = hc.z - (0 - e["cy"]) * s, hc.z - (h - e["cy"]) * s
            ob = _karte(f"SPRK_{cid}_{e['name']}", coll, rig, "face", ordner / e["datei"], x0, x1, z0_, z1_, tiefe_kopf)
            namen.append(e["name"])
            res["kopf"][e["name"]] = ob
            fig.teile.append(ob)
        fig.mimik_namen = namen
        rig.pose.bones["face"]["mimik"] = namen.index(ausdruck) if ausdruck in namen else 0
        alias = dict(meta.get("alias", {}))
        orig = fig.mimik
        karten = res["kopf"]

        def _sichtbar(name, frame):
            """Mimik ueber Keyframes statt Treiber (Treiber liefern im Hintergrundlauf -b --factory-startup nie etwas anderes als Karte 0).
            frame=None: statisch fuer die ganze Zeitleiste (alte Keys der Karten weg, ein Key bei Bild 1)."""
            if frame is None:
                for ob in karten.values():
                    if ob.animation_data: ob.animation_data_clear()
            f = 1 if frame is None else frame
            for n, ob in karten.items():
                for prop in ("hide_render", "hide_viewport"):
                    setattr(ob, prop, n != name)
                    ob.keyframe_insert(prop, frame=f)
                if ob.animation_data and ob.animation_data.action:
                    for fc in _fcurves(ob.animation_data.action):
                        if fc.data_path in ("hide_render", "hide_viewport"):
                            for kp in fc.keyframe_points: kp.interpolation = "CONSTANT"

        def mimik(name, frame=None):
            if name not in fig.mimik_namen:
                name = alias.get(name, fig.mimik_namen[0])
            orig(name, frame)
            _sichtbar(name, frame)
        fig.mimik = mimik
        fig._mimik_keys = True
        mimik(ausdruck if ausdruck in namen else namen[0])
    # ---- Hut (am head-Knochen: bleibt beim Gesichtsdrehen stehen)
    ref = meta["kopf"][0]
    if hut and meta.get("hut"):
        hm = meta["hut"]
        s = (R + 0.006) / (hm["r"] + hm["t"] * 0.5)
        x0 = hm["ox"] * s; x1 = (hm["ox"] + hm["breite"]) * s
        z1_ = hc.z - hm["oy"] * s; z0_ = hc.z - (hm["oy"] + hm["hoehe"]) * s
        ob = _karte(f"SPRH_{cid}", coll, rig, "head", ordner / hm["datei"], x0, x1, z0_, z1_, tiefe_kopf - 0.004)
        res["hut"] = ob; fig.teile.append(ob)
    # ---- Rumpf
    if rumpf and meta.get("rumpf"):
        rm = meta["rumpf"]
        s = (R + 0.006) / (rm["r"] + rm["t"] * 0.5)
        x0 = rm["ox"] * s; x1 = (rm["ox"] + rm["breite"]) * s
        z1_ = hc.z - rm["oy"] * s; z0_ = hc.z - (rm["oy"] + rm["hoehe"]) * s
        ob = _karte(f"SPRR_{cid}", coll, rig, "torso", ordner / rm["datei"], x0, x1, z0_, z1_, -(fig.rb * fig.F["rumpf_tiefe"] + 0.004))
        res["rumpf"] = ob; fig.teile.append(ob)
    for ob in fig.teile:
        ob["studio_figur"] = cid
    fig.sprites = res
    return res
