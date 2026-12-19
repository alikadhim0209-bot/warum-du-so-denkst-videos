# -*- coding: utf-8 -*-
"""{NAME} – Bildplan im Stil 3D-PLASTISCH (Baustein stickman-studio/pipeline/studio/stil_3d_plastisch, angelegt {DATUM}).
    python -X utf8 code/film_bauen.py --sprites       -> daten/film.json + fehlende Sprites (sprites/<hash>.png, sprites/meta.json)
    python -X utf8 code/film_bauen.py --probe 10,50   -> daten/film_probe.json + deren Sprites (dann bash code/probe.sh)
Orte: {ORTE} (welt/glb/<ort>.glb). Figuren: {FIGUREN} (neue Figuren in figuren/besetzung_prod.py).
Einstellung = dict(k=Kamera, hi=TAG, ort=<ort>, w={...Welt-Schalter}, figs=[Figuren]); Kamera K([(t, o, z, fov), ...], t) in Blender-Metern."""
import sys
from pathlib import Path

sys.path.insert(0, r"C:/Users/Alika/stickman-studio/pipeline/studio/stil_3d_plastisch")
import film_motor as M  # noqa: E402

M.start(Path(__file__).resolve().parent.parent, dauer={DAUER})
from film_motor import *  # noqa: E402,F401,F403


# ------------------------------------------------------------------ Einstellungen (Beispiel: bitte ersetzen)
def sh_start(t):
{BEISPIEL}


# ------------------------------------------------------------------ Zeitleiste (Uebergaenge automatisch: Kreis / Lichtblende / Match)
M.zeitleiste([(0.0, sh_start)])

if __name__ == "__main__":
    M.main()
