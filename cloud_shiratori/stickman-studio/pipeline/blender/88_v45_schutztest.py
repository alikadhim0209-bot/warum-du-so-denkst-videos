"""88_v45_schutztest.py - Selbsttest des Gesichtsschutzes 4.5 an einem ABSICHTLICH FALSCHEN Fall.

Aufruf:  blender -b --factory-startup -P pipeline/blender/88_v45_schutztest.py
Ergebnis: charakterdesign_v4_5/06_pruefung/gesichtsschutz_test/ (vorher.png, nachher.png, protokoll.json)

Aufbau: Max haelt die Hand vor den Mund (nicht als Geste angemeldet), Gerda hebt den Stock vor ihr Gesicht, Brandt macht
'psst' (Finger vor dem Mund - angemeldet, also erlaubt). Erwartet: Max und Gerda werden erkannt, korrigiert, neu gemessen;
Brandts Geste bleibt, wie sie ist.
"""
import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import camera, lighting, render, stage  # noqa: E402
from studio.bl_utils import new_action  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v41 import gesicht41, requisit41  # noqa: E402
from studio.v42 import strasse42  # noqa: E402
from studio.v43 import motion43  # noqa: E402
from studio.v45 import figur45, motion45, requisit45, schutz45  # noqa: E402

V45 = ROOT / "charakterdesign_v4_5"
SPECS = V45 / "03_figuren" / "specs"
OUT = V45 / "06_pruefung" / "gesichtsschutz_test"
GZ = strasse42.GEHWEG_Z
ENDE = 60


def main():
    scene, cam = stage.new_stage("SC_schutztest_v45", "tag_mittag", "final", boden_material="MAT_welt_sand")
    scene.frame_start, scene.frame_end = 1, ENDE
    strasse42.strasse42(scene)
    mat3.toenen("tag_mittag")
    obj = bpy.data.collections["COL_objekte"]
    figs = {}
    for cid, x in (("max", -0.62), ("gerda", 0.0), ("brandt", 0.64)):
        fig = figur45.build(json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"], cam)
        fig["rig"].location = (8.6 + x, 1.2, GZ)
        new_action(fig["rig"], f"ACT_schutztest_{cid}")
        figs[cid] = fig
    figur45.zur_kamera(cam)
    bpy.context.view_layer.update()
    D = {}
    for cid, fig in figs.items():
        d = D[cid] = motion45.Darsteller45(fig, seed=3)
        gesicht41.setze_gesicht41(d.rig, frame=1, stimmung="freundlich")
        d.blick(1, ("fest", (0.0, 0.0)))
    X, G, B = D["max"], D["gerda"], D["brandt"]
    # Max: Hand vor den Mund - NICHT angemeldet (Fehler, den der Schutz finden soll)
    X.geste(8, "R", X.hand_lokal("R", (0.02, -(X.S["R"] + 0.06), X.M["C"][2] - 0.30 * X.S["R"])), 8, "flach")
    # Gerda: hebt die Hand mit dem Stock - der Stock steht vor ihrem Gesicht (Fehler aus 4.4)
    stock = requisit41.Requisit(requisit45.requisit_fuer45(figs["gerda"], "stock", obj), "aufrecht", tiefe=0.025)
    stock.name45, stock.hoehe45 = "stock", 0.10
    stock.halten(1, G, "R")
    G.haelt["R"] = stock
    G.handform(1, "R", "halten")
    G.geste(8, "R", G.hand_lokal("R", (0.02, -0.20, G.M["C"][2] - 0.05)), 8, "halten")
    # Brandt: 'psst' - Finger vor dem Mund ist angemeldet und bleibt
    B.g_psst(8)
    ds = [X, G, B]
    for d in ds:
        d.backen(1, ENDE)
    bpy.context.view_layer.update()
    camera.set_shot(cam, (8.6, 1.2, GZ + 0.85), 3.5, 0.0, 6.0, 0.0, 40, frame=1)
    lighting.apply(scene, "tag_mittag", -5)
    motion43.blicke_backen(ds, scene, cam, 1, ENDE, schnitte=[])
    motion43.gesicht_backen(ds, scene, cam, 1, ENDE)
    requisit41.backen([stock], scene, 1, ENDE)
    OUT.mkdir(parents=True, exist_ok=True)
    tmp = Path(tempfile.mkdtemp(prefix="schutztest45_"))
    vorher = schutz45.pruefen(scene, cam, ds, [stock], 1, ENDE, None, tmp)
    render.render_still(scene, OUT / "vorher.png", frame=30)
    if "--debug" in sys.argv:
        scene.frame_set(30)
        loc, quat, lens = schutz45._kam(scene, cam)
        print("DEBUG boxen", schutz45._teile_boxen("max", loc, quat, lens))
        print("DEBUG FC", sorted(o.name for o in bpy.data.objects if o.name.startswith("FC_max"))[:40])
        print("DEBUG kopf", schutz45._kopf_im_bild(X, loc, quat, lens))
        print("DEBUG wirkung max", schutz45.bildwirkung(scene, cam, X, 30, schutz45.Blende(ds, [stock]), OUT))
        print("DEBUG wirkung gerda", schutz45.bildwirkung(scene, cam, G, 30, schutz45.Blende(ds, [stock]), OUT / "g"))
        print("DEBUG treffer", schutz45.vorfilter(scene, cam, ds, [stock], 28, 32))
        print("DEBUG hand-objekte", [(o.name, o.hide_render) for o in figs["max"]["collection"].all_objects if o is not None and "_hand_" in o.name and o.name.endswith(".R")][:14])
        return
    log = []
    nachher, _ = schutz45.schuetzen(scene, cam, ds, [stock], 1, ENDE, ordner=tmp, runden=3,
                                    nach_korrektur=lambda: requisit41.backen([stock], scene, 1, ENDE), log=log)
    render.render_still(scene, OUT / "nachher.png", frame=30)

    def kurz(befunde):
        out = {}
        for b in befunde:
            e = out.setdefault(b["figur"], {"bilder": 0, "verstoesse": 0, "augen_max": 0.0, "mund_max": 0.0, "erlaubt": set()})
            e["bilder"] += 1
            e["verstoesse"] += bool(b["verstoss"])
            e["augen_max"], e["mund_max"] = max(e["augen_max"], b["augen"]), max(e["mund_max"], b["mund"])
            e["erlaubt"] |= set(b["erlaubt"])
        return {c: {**e, "erlaubt": sorted(e["erlaubt"])} for c, e in out.items()}
    erg = {"vorher": kurz(vorher), "nachher": kurz(nachher), "korrekturen": log}
    (OUT / "protokoll.json").write_text(json.dumps(erg, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
    print("SCHUTZTEST VORHER ", json.dumps(erg["vorher"], ensure_ascii=False))
    print("SCHUTZTEST NACHHER", json.dumps(erg["nachher"], ensure_ascii=False))
    for k in log:
        print("SCHUTZTEST KORREKTUR", json.dumps(k, ensure_ascii=False, default=str)[:400])


if __name__ == "__main__":
    main()
