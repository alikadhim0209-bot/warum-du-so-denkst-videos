"""90_qa_szene.py - prueft eine gespeicherte Szene und schreibt den Qualitaetsbericht.

Aufruf:
    blender -b <szene.blend> -P pipeline/blender/90_qa_szene.py -- [--stufe S2_layout|S3_animation|S4_licht_render|S5_ton|alles] [--name NAME]

Ergebnis: qa/berichte/<stufe>_<name>_<datum>.md und .json
Rueckgabewert 1, wenn Fehler gefunden wurden (damit Automatik-Ablaeufe stoppen).
"""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402

from studio import qa_scene  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stufe", default="alles", choices=list(qa_scene.STUFEN))
    ap.add_argument("--name", default=None)
    ap.add_argument("--aus", default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    scene = bpy.context.scene
    name = a.name or (Path(bpy.data.filepath).stem if bpy.data.filepath else scene.name)
    rep = qa_scene.run(scene, a.stufe)
    out = qa_scene.write(rep, name, a.aus)
    c = rep.counts()
    print(f"QA {a.stufe} {name}: {rep.verdict()} - {c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen -> {out}")
    for it in rep.items:
        if it["status"] in ("FEHLER", "WARNUNG"):
            print(f"  {it['status']:8} {it['pruefung']:12} {it['objekt']:22} {it['text']}")
    if c["FEHLER"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
