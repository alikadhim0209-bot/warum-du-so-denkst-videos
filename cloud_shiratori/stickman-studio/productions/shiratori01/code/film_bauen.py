# -*- coding: utf-8 -*-
"""shiratori01 – Bildplan im Stil 3D-PLASTISCH (Baustein stickman-studio/pipeline/studio/stil_3d_plastisch, angelegt 18.12.2026).
    python -X utf8 code/film_bauen.py --sprites       -> daten/film.json + fehlende Sprites (sprites/<hash>.png, sprites/meta.json)
    python -X utf8 code/film_bauen.py --probe 10,50   -> daten/film_probe.json + deren Sprites (dann bash code/probe.sh)
Orte: abashiri_aussen, zellengang (welt/glb/<ort>.glb). Figuren: shiratori, waerter (neue Figuren in figuren/besetzung_prod.py).
Einstellung = dict(k=Kamera, hi=TAG, ort=<ort>, w={...Welt-Schalter}, figs=[Figuren]); Kamera K([(t, o, z, fov), ...], t) in Blender-Metern."""
import sys
from pathlib import Path

sys.path.insert(0, r"C:/Users/Alika/stickman-studio/pipeline/studio/stil_3d_plastisch")
import film_motor as M  # noqa: E402

M.start(Path(__file__).resolve().parent.parent, dauer=432)
from film_motor import *  # noqa: E402,F401,F403


# ------------------------------------------------------------------ Einstellungen (Beispiel: bitte ersetzen)
def sh_start(t):
    f0 = steh("shiratori", dict(aktion="stehen", t=r3(t), mimik="neutral"), -0.45, 0.0, hd=(0, -1))
    f1 = steh("waerter", dict(aktion="stehen", t=r3(t), mimik="neutral"), 0.45, 0.0, hd=(0, -1))
    ks = [(0.0, (0.0, -4.2, 1.5), (0.0, 0.0, 1.1), 38.0), (M.DAUER, (0.3, -3.4, 1.4), (0.0, 0.0, 1.15), 34.0)]
    return dict(k=K(ks, t), hi=TAG, ort="abashiri_aussen", w={}, figs=[f0, f1])


# ------------------------------------------------------------------ Zeitleiste (Uebergaenge automatisch: Kreis / Lichtblende / Match)
M.zeitleiste([(0.0, sh_start)])

if __name__ == "__main__":
    M.main()
