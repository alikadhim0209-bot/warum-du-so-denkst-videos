"""40_testszene.py - Pruefszene mit einer Figur: Testbilder und Boegen rendern.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/40_testszene.py -- [Optionen]

Optionen:
    --modus einzel|ansichten|mimik|licht|gehen   was gerendert wird (Standard: einzel)
    --figur ID            Figur aus library/characters/specs (Standard: basis)
    --licht NAME          Lichtpreset (Standard tag_mittag)
    --einstellung NAME    weit|totale|halbtotale|amerikanisch|nah|gross|detail
    --winkel NAME         frontal|dreiviertel_links|dreiviertel_rechts|seite|frosch|vogel|draufsicht
    --stimmung NAME       neutral|froh|cool|boese|traurig|schreck|schmerz|staunen|gelangweilt|schlaf
    --final               volle Aufloesung 1080x1920 (sonst Vorschau mit 50 %)
    --aus ORDNER          Ausgabeordner (Standard qa/berichte/testbilder)
    --speichern DATEI     Szene zusaetzlich als .blend sichern
"""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from studio import camera, face, lighting, motion, render, stage  # noqa: E402
from studio.bl_utils import new_action, save_blend  # noqa: E402
from studio.config import ROOT, path  # noqa: E402


def args():
    ap = argparse.ArgumentParser()
    ap.add_argument("--modus", default="einzel", choices=["einzel", "ansichten", "mimik", "licht", "gehen"])
    ap.add_argument("--figur", default="basis")
    ap.add_argument("--licht", default="tag_mittag")
    ap.add_argument("--einstellung", default="totale")
    ap.add_argument("--winkel", default="dreiviertel_links")
    ap.add_argument("--stimmung", default="froh")
    ap.add_argument("--final", action="store_true")
    ap.add_argument("--aus", default=None)
    ap.add_argument("--speichern", default=None)
    return ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])


def main():
    a = args()
    out = Path(a.aus) if a.aus else path("qa") / "berichte" / "testbilder"
    out.mkdir(parents=True, exist_ok=True)
    scene, cam = stage.new_stage("SC_test", a.licht, "final" if a.final else "vorschau")
    fig = stage.add_figure(a.figur, cam)
    rig, cid = fig["rig"], fig["spec"]["id"]

    def view(einstellung, winkel, licht=None, **over):
        camera.shot(cam, einstellung=einstellung, winkel=winkel, **over)
        lighting.apply(scene, licht or a.licht, camera.WINKEL[winkel]["richtung"])

    if a.modus == "einzel":
        face.set_face(rig, stimmung=a.stimmung)
        view(a.einstellung, a.winkel)
        print("BILD", render.render_still(scene, out / f"test_{cid}_{a.licht}_{a.einstellung}_{a.winkel}.png"))
    elif a.modus == "ansichten":
        files = []
        face.set_face(rig, stimmung=a.stimmung)
        for w in ("frontal", "dreiviertel_links", "seite", "frosch", "vogel", "dreiviertel_rechts"):
            view("totale", w)
            files.append(render.render_still(scene, out / f"_ansicht_{w}.png"))
        print("BOGEN", stage.tile(files, out / f"bogen_ansichten_{cid}_{a.licht}.jpg", 3))
    elif a.modus == "mimik":
        files = []
        view("gross", "frontal")
        for st in face.STIMMUNG:
            face.set_face(rig, stimmung=st)
            files.append(render.render_still(scene, out / f"_mimik_{st}.png"))
        print("BOGEN", stage.tile(files, out / f"bogen_mimik_{cid}.jpg", 5))
    elif a.modus == "licht":
        files = []
        face.set_face(rig, stimmung="cool")
        for name in lighting.PRESETS:
            view("amerikanisch", "dreiviertel_links", licht=name)
            files.append(render.render_still(scene, out / f"_licht_{name}.png"))
        print("BOGEN", stage.tile(files, out / f"bogen_licht_{cid}.jpg", 4))
    elif a.modus == "gehen":
        face.set_face(rig, stimmung="froh")
        von, nach = (-0.75, 0.0), (0.75, 0.0)
        n = motion.frames_for_distance(1.5)
        new_action(rig, "ACT_test_gehen")
        motion.walk_keys(rig, 1, 1 + n)
        motion.travel(rig, 1, 1 + n, von, nach)
        scene.frame_start, scene.frame_end = 1, 1 + n
        view("totale", "frontal", sichtbare_hoehe=3.6)
        files = [render.render_still(scene, out / f"_gehen_{k}.png", frame=1 + round(k * n / 8)) for k in range(8)]
        print("BOGEN", stage.tile(files, out / f"bogen_gehen_{cid}.jpg", 4))

    for f in out.glob("_*.png"):   # Einzelbilder der Boegen wieder entfernen
        f.unlink()
    if a.speichern:
        save_blend(Path(a.speichern) if Path(a.speichern).is_absolute() else ROOT / a.speichern)
    print("FERTIG")


if __name__ == "__main__":
    main()
