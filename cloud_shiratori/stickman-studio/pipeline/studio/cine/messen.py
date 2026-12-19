"""messen.py - je Bild: Kameralage und wo jeder Kopf im Bild liegt. Braucht bpy.

Schreibt pruefung/kamera_<id>.json. Ausgewertet wird sie von pruefen.py (System-Python).
Koordinaten im Bild: 0..1, x nach rechts, y nach UNTEN (wie Pixel).
"""
import json

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector


def _teile(fig):
    return [o for o in fig["collection"].all_objects if o is not None and o.type == "MESH"]


def messen(ctx, ziel_datei, schritt=1):
    sc, cam = ctx.scene, ctx.cam
    daten = {"id": ctx.id, "n": ctx.n, "schnitte": sorted(set(ctx.schnitte)), "bilder": []}
    figs = []
    for cid, fig in ctx.figs.items():
        rig = fig["rig"]
        C = Vector(fig["masse"]["C"])
        R = float(fig["stil"]["R"])
        figs.append((cid, fig, rig, C, R, _teile(fig)))
    for f in range(1, ctx.n + 1, schritt):
        sc.frame_set(f)
        dg = bpy.context.evaluated_depsgraph_get()
        mw = cam.matrix_world
        o = mw.translation
        q = mw.to_quaternion()
        vor = q @ Vector((0, 0, -1))
        eintrag = {"f": f, "ort": [round(v, 4) for v in o], "blick": [round(v, 5) for v in vor],
                   "lens": round(cam.data.lens, 3), "koepfe": {}}
        treffer, punkt, _, _, ob, _ = sc.ray_cast(dg, o, vor, distance=0.30)
        if treffer and not ob.name.startswith("FX_portal"):
            eintrag["nah"] = [ob.name, round((punkt - o).length, 3)]
        for cid, fig, rig, C, R, teile in figs:
            sichtbar = any(not t.evaluated_get(dg).hide_render for t in teile)
            if not sichtbar:
                continue
            pb = rig.pose.bones.get("kopf_form")
            if pb is None:
                continue
            P = rig.matrix_world @ pb.matrix @ pb.bone.matrix_local.inverted() @ C
            uv = world_to_camera_view(sc, cam, P)
            if uv.z <= 0.05:
                continue
            rechts = q @ Vector((1, 0, 0))
            rv = world_to_camera_view(sc, cam, P + rechts * R * rig.matrix_world.to_scale().x)
            rx = abs(rv.x - uv.x)
            ry = rx * sc.render.resolution_x / sc.render.resolution_y
            x, y = uv.x, 1.0 - uv.y
            if x + rx < 0 or x - rx > 1 or y + ry < 0 or y - ry > 1:
                continue
            verdeckt = False
            richtung = P - o
            d = richtung.length
            treffer, _, _, _, ob, _ = sc.ray_cast(dg, o, richtung.normalized(), distance=max(0.01, d - R * 1.3))
            if treffer and ob.get("studio_figur") != cid and ob.original not in teile \
                    and not ob.name.startswith(("FX_portal", "FX_flocken", "FX_regen", "FX_schnee", "FX_rauch")):
                verdeckt = ob.name
            eintrag["koepfe"][cid] = {"x": round(x, 4), "y": round(y, 4), "rx": round(rx, 4), "ry": round(ry, 4),
                                      "verdeckt": verdeckt}
        daten["bilder"].append(eintrag)
    sc.frame_set(1)
    ziel_datei.write_text(json.dumps(daten, ensure_ascii=False), encoding="utf-8")
    return daten
