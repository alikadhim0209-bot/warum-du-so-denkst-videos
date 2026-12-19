"""50_technikprobe.py - kurzer Technik-Probeclip: prueft die ganze Kette von der Szene bis zur MP4-Datei.

KEIN Video fuer die Veroeffentlichung: keine Story, kein Ton, keine Umgebung. Zwei Bibliotheksfiguren auf leerer
Buehne, 4 Sekunden. Zeigt und prueft: Figuren aus Beschreibung, Gehen ohne Fussrutschen, Stand, Sprechen
(Mundwechsel), Mimikwechsel mit Stauchen/Strecken, Blinzeln, Armgeste, durchgehende Kamerafahrt,
Szenenpruefung, Rendern als Bildfolge, Kodieren.

Aufruf:
    blender -b --factory-startup -P pipeline/blender/50_technikprobe.py -- [--final] [--nur-szene]

Ergebnis in productions/_technikprobe/:
    szenen/SC_technikprobe.blend     die Szene
    render/bilder/bild_0001.png ...  Einzelbilder
    ausgabe/technikprobe.mp4         der Clip
und in qa/berichte/ der Bericht der Szenenpruefung.
"""
import argparse
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from studio import camera, face, lighting, motion, qa_scene, render, stage  # noqa: E402
from studio.bl_utils import new_action, save_blend  # noqa: E402
from studio.config import path  # noqa: E402

ENDE = 120


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--final", action="store_true", help="1080x1920 statt Vorschau")
    ap.add_argument("--nur-szene", action="store_true", help="nicht rendern, nur bauen und pruefen")
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    base = path("produktionen") / "_technikprobe"
    scene, cam = stage.new_stage("SC_technikprobe", "tag_mittag", "final" if a.final else "vorschau", kamera_richtung=-18)
    scene.frame_start, scene.frame_end = 1, ENDE

    # Figur A kommt von links ins Bild, bleibt stehen, staunt
    A = stage.add_figure("basis", cam)["rig"]
    new_action(A, "ACT_probe_basis")
    steht = motion.walk_to(A, 1, (-1.45, 0.50), (-0.42, 0.02))   # schraeg auf die Kamera zu: kein Drehen im Stand noetig
    motion.idle_keys(A, steht + 1, ENDE)
    A["studio_auftritt_bis"] = steht   # bis hier darf die Figur noch ausserhalb des Bildes sein
    face.set_face(A, frame=1, stimmung="froh")
    face.set_face(A, frame=72, stimmung="staunen")
    motion.squash(A, 72)
    face.set_face(A, frame=104, stimmung="froh")
    motion.blink(A, 1, 68, seed=3, offen="froh")

    # Figur B steht, spricht und hebt den Arm
    B = stage.add_figure("otto", cam, ort=(0.52, 0.12), blick_grad=-55)["rig"]
    new_action(B, "ACT_probe_otto")
    motion.idle_keys(B, 1, ENDE, staerke=1.2)
    face.set_face(B, frame=1, stimmung="gelangweilt")
    face.set_face(B, frame=46, augen="offen", brauen="hoch")
    motion.talk(B, 48, 98, seed=7, ruhe="laecheln")
    motion.arm_heben(B, "R", 50, halten=26)
    motion.blink(B, 100, ENDE, seed=5, offen="offen")
    for rig in (A, B):
        motion.finish(rig)

    # Eine durchgehende Kamerafahrt: langsam heran, kurzer Schub, ausklingen (kein Schnitt)
    mitte = (0.05, 0.05, 0.98)
    for frame, hoehe, richtung, elev in ((1, 3.9, -26, 7), (40, 3.75, -22, 7), (66, 3.65, -18, 6), (78, 3.25, -12, 5),
                                         (ENDE, 3.15, -6, 5)):
        camera.set_shot(cam, mitte, hoehe, richtung, elev, 0.0, 30.0, frame=frame)
    camera.smooth(cam)
    lighting.apply(scene, "tag_mittag", -18)

    blend = save_blend(base / "szenen" / "SC_technikprobe.blend")
    rep = qa_scene.run(scene, "alles")
    bericht = qa_scene.write(rep, "technikprobe")
    c = rep.counts()
    print(f"QA: {rep.verdict()} - {c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen, {c['INFO']} Hinweise -> {bericht}")
    for it in rep.items:
        if it["status"] != "OK":
            print(f"  {it['status']:8} {it['pruefung']:12} {it['objekt']:20} {it['text']}")
    if a.nur_szene:
        print("SZENE", blend)
        return
    frames = render.render_frames(scene, base / "render" / "bilder", 1, ENDE)
    mp4 = render.encode(frames, base / "ausgabe" / "technikprobe.mp4")
    print("CLIP", mp4)


if __name__ == "__main__":
    main()
