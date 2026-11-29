"""Stufe 8 – Test: bleiben Bewegungen und Kamerafahrten bei 60 Bildern/s gleich lang? (Auftrag 09)

    blender -b --factory-startup -P skripte/08_bildrate_test.py

Baut dieselbe Geste (Nachtkrapp, Kopfruck_weich) und denselben Kamerasprung einmal bei 30 und einmal bei 60 Bildern/s
und gibt ihre Dauer in Sekunden aus. Gleiche Sekunden = die Bildrate ist frei waehlbar; halbe Sekunden = die Zeiten sind in
Bildern festgelegt und 60 Bilder/s spielen alles doppelt so schnell ab. Rendert nichts, schreibt nichts.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa: F401
from studio import szene, monster, monsterbewegung as mb, kamera

ergebnis = {}
for fps in (30, 60):
    sc = szene.neue_szene(f"test{fps}", fps=fps)
    nk = monster.baue_nachtkrapp("Nachtkrapp", 0.0, 0.3)
    mb.baue_alle(nk)
    st = mb.geste(nk, "Kopfruck_weich", 10)
    cam = kamera.anlegen()
    kamera.halten(cam, 1, 30, 0.0, 1.5, 4.0)
    kamera.sprung(cam, 30, 0.2, 2.0, 2.0, dauer=14)
    ergebnis[fps] = {"geste_bilder": round(st.frame_end - st.frame_start, 2), "geste_s": round((st.frame_end - st.frame_start) / sc.render.fps, 3),
                     "sprung_bilder": 14, "sprung_s": round(14 / sc.render.fps, 3)}
gleich = abs(ergebnis[30]["geste_s"] - ergebnis[60]["geste_s"]) < 0.01 and abs(ergebnis[30]["sprung_s"] - ergebnis[60]["sprung_s"]) < 0.01
print("BILDRATE " + ("gleiche Dauer bei 30 und 60 Bildern/s" if gleich else "60 Bilder/s spielt Gesten und Kamerasprünge schneller ab") + " " + json.dumps(ergebnis))
