"""62_v3_boegen.py - rendert die Einzelbilder fuer die Designboegen des Charakterdesigns v3.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/62_v3_boegen.py -- [--variante 1|2|3] [--nur ansichten|mimik|besetzung|garderobe]

Je Variante: 4 Ansichten der Hauptfigur (vorn, dreiviertel, Seite, hinten), 12 Gesichtsausdruecke,
1 Gruppenbild der vier Figuren, 1 Garderobenbild (weitere Frisuren, Huete, Kleidung).
Ausgabe als Einzelbilder nach docs/bilder/v3/roh/; die beschrifteten Boegen setzt danach
pipeline/tools/v3_boegen_montage.py zusammen. Schreibt auch library/characters_v3/specs/*.json.
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import camera, lighting, render, stage  # noqa: E402
from studio.bl_utils import save_blend  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import figur3, gesicht3, mat3  # noqa: E402

LIB = ROOT / "library" / "characters_v3"
ROH = ROOT / "docs" / "bilder" / "v3" / "roh"


def buehne(name):
    scene, cam = stage.new_stage(name, "tag_mittag", "final", boden_material="MAT_welt_creme")
    mat3.toenen("tag_mittag")
    return scene, cam


def blick(scene, cam, ziel, hoehe, richtung, elev=5, lens=40):
    camera.set_shot(cam, ziel, hoehe, richtung, elev, 0.0, lens)
    lighting.apply(scene, "tag_mittag", richtung)


def reihe(scene, cam, specs, abstand, datei):
    top = 0
    n = len(specs)
    for i, sp in enumerate(specs):
        f = figur3.build(sp, bpy.data.collections["COL_figuren"])
        f["rig"].location.x = (i - (n - 1) / 2) * abstand
        f["rig"].rotation_euler.z = 0.20 * ((n - 1) / 2 - i) / max(1.0, (n - 1) / 2)
        top = max(top, f["masse"]["hoehe"])
    figur3.zur_kamera(cam)
    r = scene.render
    r.resolution_x, r.resolution_y = 1920, 1080
    breite = n * abstand + 0.5
    blick(scene, cam, (0, 0, top * 0.54), max(top * 1.42, breite * 9 / 16) * 16 / 9, 0, 4, 50)
    render.render_still(scene, datei)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--variante", default=None)
    ap.add_argument("--nur", default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    cast = json.loads((LIB / "besetzung.json").read_text(encoding="utf-8"))
    ROH.mkdir(parents=True, exist_ok=True)
    (LIB / "specs").mkdir(exist_ok=True)
    for var in ("1", "2", "3"):
        if a.variante and a.variante != var:
            continue
        specs = cast[var]
        for sp in specs:
            (LIB / "specs" / (sp["id"] + ".json")).write_text(json.dumps(sp, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        if a.nur in (None, "ansichten", "mimik"):
            scene, cam = buehne("SC_v3_" + var)
            fig = figur3.build(specs[0], bpy.data.collections["COL_figuren"])
            figur3.zur_kamera(cam)
            rig, M = fig["rig"], fig["masse"]
            r = scene.render
            if a.nur in (None, "ansichten"):
                r.resolution_x, r.resolution_y = 720, 1100
                mitte = (0, 0, M["hoehe"] * 0.52)
                for name, richtung in (("1_vorn", 0), ("2_dreiviertel", 40), ("3_seite", 90), ("4_hinten", 180)):
                    blick(scene, cam, mitte, M["hoehe"] * 1.22, richtung)
                    render.render_still(scene, ROH / (var + "_ansicht_" + name + ".png"))
            if a.nur in (None, "mimik"):
                r.resolution_x, r.resolution_y = 560, 560
                R = fig["stil"]["R"]
                if specs[0].get("hut"):      # Hut ganz im Bild: etwas weiter und hoeher
                    blick(scene, cam, (0, 0, M["C"][2] + 0.27 * R), R * 3.15, 0, 2, 60)
                else:
                    blick(scene, cam, (0, 0, M["C"][2] + 0.02), R * 2.95, 0, 2, 60)
                for i, st in enumerate(gesicht3.ZWOELF):
                    figur3.setze_gesicht(rig, stimmung=st)
                    render.render_still(scene, ROH / (var + "_mimik_" + format(i + 1, "02d") + "_" + st + ".png"))
                figur3.setze_gesicht(rig, stimmung=specs[0].get("start_gesicht", "neutral"))
            save_blend(LIB / ("CH3_" + specs[0]["id"] + ".blend"))
        if a.nur in (None, "besetzung"):
            scene, cam = buehne("SC_v3_" + var + "_besetzung")
            reihe(scene, cam, specs, 0.80, ROH / (var + "_besetzung.png"))
        if a.nur in (None, "garderobe"):
            scene, cam = buehne("SC_v3_" + var + "_garderobe")
            extra = [dict(sp, id=sp["id"] + "_" + var, variante=var) for sp in cast["garderobe"]]
            reihe(scene, cam, extra, 0.76, ROH / (var + "_garderobe.png"))
        print("VARIANTE", var, "fertig")
    print("FERTIG")


if __name__ == "__main__":
    main()
