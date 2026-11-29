"""Stufe 15 – Fingerabdruck der Schauplaetze (Auftrag 11): baut jeden Schauplatz in einer Stufe (ohne Rendern) und bildet einen
Fingerabdruck aus allen Objekten (Ort, Drehung, Groesse, Form), Materialwerten, Schluesselbildern samt Modifikatoren und der
Bewegungsliste. Damit laesst sich beweisen, dass eine Aenderung die alten Stufen NICHT veraendert hat.

    blender -b --factory-startup -P skripte/15_umgebung_fingerabdruck.py -- --aus DATEI.json [--wurzel ORDNER] [--stufen True,voll]

--wurzel  Ordner, aus dem das Paket `studio` geladen wird – z. B. ein alter Stand aus git:
          git archive d8ff23a animationsstudio | tar -x -C /tmp/alt   ->   --wurzel /tmp/alt/animationsstudio
Vergleich: python3 -c "..." oder qa/umgebung_vergleich (siehe docs/13): gleiche Werte = dieselbe Szene, Bit fuer Bit (gerundet auf 1e-5).
"""
import hashlib
import json
import os
import sys

a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
wurzel = a[a.index("--wurzel") + 1] if "--wurzel" in a else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, wurzel)
import bpy  # noqa: E402
from studio import szene, schauplatz  # noqa: E402

ORTE = ("dorfstrasse_nacht", "kornfeld_mittag", "winterhof_nacht", "gasse_nacht", "kinderzimmer_nacht")


def r(x):
    return round(float(x), 5)


def kurven(block):
    ad = getattr(block, "animation_data", None)
    out = []
    if not ad:
        return out
    acts = [ad.action] if ad.action else []
    acts += [st.action for tr in ad.nla_tracks for st in tr.strips if st.action]
    for act in acts:
        fcs = []
        for layer in getattr(act, "layers", []):
            for strip in layer.strips:
                for bag in getattr(strip, "channelbags", []):
                    fcs += list(bag.fcurves)
        fcs += list(getattr(act, "fcurves", []))
        for fc in fcs:
            out.append([fc.data_path, fc.array_index, fc.extrapolation, [[r(k.co.x), r(k.co.y), k.interpolation] for k in fc.keyframe_points],
                        [[m.type] + [r(getattr(m, p)) for p in ("strength", "scale", "phase", "amplitude", "phase_multiplier") if hasattr(m, p)] for m in fc.modifiers]])
    return sorted(out, key=lambda x: (x[0], x[1]))


def knotenwerte(nt):
    out = []
    for n in nt.nodes:
        for s in n.inputs:
            if hasattr(s, "default_value"):
                v = s.default_value
                out.append([n.name, s.identifier, [r(x) for x in v] if hasattr(v, "__len__") and not isinstance(v, str) else (r(v) if isinstance(v, (int, float)) else str(v))])
        if n.type == "VALUE":
            out.append([n.name, "wert", r(n.outputs[0].default_value)])
    return out


def fingerabdruck():
    teile = []
    for o in sorted(bpy.data.objects, key=lambda o: o.name):
        e = [o.name, o.type, [r(x) for x in o.location], [r(x) for x in o.rotation_euler], [r(x) for x in o.scale], o.parent.name if o.parent else "",
             o.hide_render, [s.material.name for s in o.material_slots if s.material]]
        if o.type == "MESH":
            e.append([len(o.data.vertices), r(sum(v.co.x + 2 * v.co.y + 3 * v.co.z for v in o.data.vertices))])
        if o.type == "LIGHT":
            e.append([r(o.data.energy), [r(x) for x in o.data.color]])
        e.append(kurven(o))
        if o.type == "LIGHT":
            e.append(kurven(o.data))
        teile.append(e)
    for m in sorted(bpy.data.materials, key=lambda m: m.name):
        teile.append(["MA", m.name, knotenwerte(m.node_tree) if m.node_tree else [], kurven(m.node_tree) if m.node_tree else []])
    for g in sorted(bpy.data.node_groups, key=lambda g: g.name):
        teile.append(["NG", g.name, knotenwerte(g), kurven(g)])
    teile.append(["LEBEN", bpy.context.scene.get("studio_leben", "[]")])
    roh = json.dumps(teile, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(roh.encode("utf-8")).hexdigest()[:16], len(teile)


def main():
    aus = a[a.index("--aus") + 1]
    stufen = [{"True": True, "False": False}.get(x, x) for x in (a[a.index("--stufen") + 1] if "--stufen" in a else "True,voll").split(",")]
    erg = {"wurzel": wurzel, "orte": {}}
    for ort in ORTE:
        for stufe in stufen:
            szene.neue_szene(f"fa_{ort}")
            bpy.context.scene.frame_start, bpy.context.scene.frame_end = 1, 300
            getattr(schauplatz, ort)(lebendig=stufe)
            fa, n = fingerabdruck()
            erg["orte"][f"{ort}|{stufe}"] = {"fingerabdruck": fa, "teile": n}
            print("FINGERABDRUCK", ort, stufe, fa, n, flush=True)
    json.dump(erg, open(aus, "w", encoding="utf-8"), indent=1)


main()
