#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v42_lea_montage.py - Leas Ausdruecke Version 4.1 gegen 4.2, gross und im Ferntest, mit einer einfachen Messung.

Aufruf (System-Python), nachdem 75_v42_vorschau.py -- lea gerendert hat:
    python pipeline/tools/v42_lea_montage.py [kopf_px]

Ferntest: jedes Gesicht wird auf die Kopfgroesse verkleinert, die ein Kopf in der Vierer-Totale des Tests hat
auf einem Handy (Video auf 360 Pixel Breite angezeigt; kopf_px = Kopfdurchmesser dort, Standard 64 - gemessen: Leas
Kopf hat in der Vierer-Totale von 4.2 rund 190 Pixel Durchmesser im 1080x1920-Bild), und wieder vergroessert angezeigt.
Messung (nur ein Hilfswert, kein Urteil): mittlere Helligkeitsabweichung jedes Ausdrucks vom neutralen Gesicht im
Ferntest (0-255) und die kleinste Abweichung zwischen zwei verschiedenen Ausdruecken (klein = leicht zu verwechseln).
Ergebnis: charakterdesign_v4_2/04_boegen/lea_ausdruecke_41_42.jpg und lea_messung.json
"""
import json
import sys
from itertools import combinations
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V42 = ROOT / "charakterdesign_v4_2"
ROH = V42 / "04_boegen" / "roh"
ST = ["neutral", "gluecklich", "freundlich", "lachend", "ueberrascht", "geschockt", "wuetend", "genervt", "skeptisch", "stolz"]
NAMEN = ["neutral", "glücklich", "freundlich", "lachend", "überrascht", "geschockt", "wütend", "genervt", "skeptisch", "stolz"]
BG, FG, GRAU = (250, 248, 244), (30, 26, 40), (105, 100, 115)


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def fern(im, kopf_px):
    """Kopf auf kopf_px verkleinern (der Kopf fuellt im Rohbild etwa 70 % der Breite) und wieder vergroessern."""
    k = max(8, int(round(im.width * kopf_px / (0.70 * im.width))))
    klein = im.resize((k, k), Image.LANCZOS)
    return klein, klein.resize((im.width, im.height), Image.NEAREST)


def main():
    kopf_px = int(sys.argv[1]) if len(sys.argv) > 1 else 64
    zelle, rand = 176, 8
    W = 24 + len(ST) * (zelle + rand)
    out = Image.new("RGB", (W, 120 + 4 * (zelle + 40)), BG)
    d = ImageDraw.Draw(out)
    d.text((24, 12), "Lea: Ausdrücke Version 4.1 (oben) gegen 4.2 (unten) – groß und im Ferntest", fill=FG, font=font(30))
    d.text((24, 52), f"Ferntest = so groß, wie ihr Kopf in der Vierer-Totale auf dem Handy erscheint (ca. {kopf_px} Pixel), wieder vergrößert. "
                     "Ruhe-Gesicht bleibt kühl; Freude, Überraschung, Schreck, Lachen und Wut sind in 4.2 kräftiger.",
           fill=GRAU, font=font(18, False))
    messung = {}
    for r, v in enumerate(("41", "42")):
        klein = {}
        for i, st in enumerate(ST):
            im = Image.open(ROH / f"lea{v}_{i + 1:02d}_{st}.png").convert("RGB")
            k, gross = fern(im, kopf_px)
            klein[st] = np.asarray(k.convert("L"), dtype=float)
            x = 24 + i * (zelle + rand)
            out.paste(im.resize((zelle, zelle), Image.LANCZOS), (x, 100 + (2 * r) * (zelle + 40)))
            out.paste(gross.resize((zelle, zelle), Image.NEAREST), (x, 100 + (2 * r + 1) * (zelle + 40)))
            d.text((x + 4, 100 + (2 * r) * (zelle + 40) + zelle + 4), f"{v[0]}.{v[1]} {NAMEN[i]}", fill=FG, font=font(16, False))
            d.text((x + 4, 100 + (2 * r + 1) * (zelle + 40) + zelle + 4), "Ferntest", fill=GRAU, font=font(16, False))
        zum_neutral = {st: round(float(np.mean(np.abs(klein[st] - klein["neutral"]))), 2) for st in ST if st != "neutral"}
        paare = {f"{a}/{b}": float(np.mean(np.abs(klein[a] - klein[b]))) for a, b in combinations(ST, 2)}
        knapp = min(paare, key=paare.get)
        messung[f"V{v[0]}.{v[1]}"] = {"abweichung_vom_neutralen_mittel": round(float(np.mean(list(zum_neutral.values()))), 2),
                                      "abweichung_vom_neutralen": zum_neutral,
                                      "aehnlichstes_paar": knapp, "aehnlichstes_paar_wert": round(paare[knapp], 2)}
    ziel = V42 / "04_boegen"
    out.save(ziel / "lea_ausdruecke_41_42.jpg", quality=88)
    (ziel / "lea_messung.json").write_text(json.dumps({"kopf_px": kopf_px, **messung}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("LEA", json.dumps(messung, ensure_ascii=False))


if __name__ == "__main__":
    main()
