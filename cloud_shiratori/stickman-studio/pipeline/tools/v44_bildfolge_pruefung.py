#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v44_bildfolge_pruefung.py - Bild-fuer-Bild-Pruefung des Produktionstests 4.4 auf Bildspruenge und fuer die Durchsicht.

Aufruf (System-Python), nachdem die Bilder gerendert sind:
    python pipeline/tools/v44_bildfolge_pruefung.py

1. Misst fuer jedes Bild, wie stark es sich vom vorigen unterscheidet (mittlere Helligkeitsaenderung, verkleinert auf
   270x480). Innerhalb einer Einstellung sollte das gleichmaessig sein; ein einzelnes Bild mit mehr als dem Dreifachen
   des Ueblichen (und mindestens 4 Stufen mehr) wird als "auffaellig" gemeldet - das kann ein Ruck, ein Aufblitzen oder
   eine gewollte schnelle Bewegung sein. Auffaellige Bilder werden danach von Hand (Bild fuer Bild) angesehen.
2. Baut Uebersichtsboegen (jedes 2. Bild) und Einzelbild-Streifen um jeden Schnitt fuer die Durchsicht.
Ergebnis: charakterdesign_v4_4/06_pruefung/bildfolge.json und 06_pruefung/durchsicht/*.jpg
GEMESSEN ist nur die Bildaenderung; ob eine Stelle gut aussieht, entscheidet die Durchsicht.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V44 = ROOT / "charakterdesign_v4_4"
B = V44 / "05_animationstest" / "bilder"
OUT = V44 / "06_pruefung"


def font(size):
    for name in ("arialbd.ttf", "arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def main():
    z = json.loads((V44 / "05_animationstest" / "zeiten.json").read_text(encoding="utf-8"))
    ende, schnitte = z["ende"], set(z["schnitte_bild"])
    klein, vorher, diffs = {}, None, {}
    for f in range(1, ende + 1):
        im = Image.open(B / f"bild_{f:04d}.png").convert("RGB")
        g = np.asarray(im.convert("L").resize((270, 480), Image.BILINEAR), dtype=float)
        if vorher is not None and f not in schnitte:
            diffs[f] = float(np.mean(np.abs(g - vorher)))
        vorher = g
        if f % 2 == 1:
            klein[f] = im.resize((135, 240), Image.BILINEAR)
    auffaellig, je_einstellung = [], []
    for name, a, b, *_ in z["einstellungen"]:
        werte = [diffs[f] for f in range(a + 1, b + 1) if f in diffs]
        if not werte:
            continue
        med = float(np.median(werte))
        for f in range(a + 1, b + 1):
            if f in diffs and diffs[f] > max(3 * med, med + 4.0):
                auffaellig.append({"bild": f, "einstellung": name, "aenderung": round(diffs[f], 2), "ueblich": round(med, 2)})
        je_einstellung.append({"einstellung": name, "von": a, "bis": b, "aenderung_median": round(med, 2), "aenderung_max": round(max(werte), 2)})
    (OUT / "bildfolge.json").write_text(json.dumps({"auffaellig": auffaellig, "einstellungen": je_einstellung}, ensure_ascii=False, indent=1),
                                        encoding="utf-8")
    ds = OUT / "durchsicht"
    ds.mkdir(parents=True, exist_ok=True)
    bilder = sorted(klein)
    for s in range(0, len(bilder), 80):
        teil = bilder[s:s + 80]
        bogen = Image.new("RGB", (10 * 137, 8 * 262), (250, 248, 244))
        d = ImageDraw.Draw(bogen)
        for i, f in enumerate(teil):
            x, y = (i % 10) * 137, (i // 10) * 262
            bogen.paste(klein[f], (x, y))
            d.text((x + 3, y + 242), str(f), fill=(30, 26, 40), font=font(15))
        bogen.save(ds / f"uebersicht_{teil[0]:04d}_{teil[-1]:04d}.jpg", quality=80)
    for c in sorted(schnitte):
        fr = list(range(c - 3, c + 3))
        streifen = Image.new("RGB", (6 * 182, 344), (250, 248, 244))
        d = ImageDraw.Draw(streifen)
        for i, f in enumerate(fr):
            streifen.paste(Image.open(B / f"bild_{f:04d}.png").convert("RGB").resize((180, 320)), (i * 182, 0))
            d.text((i * 182 + 4, 324), f"{f}{' Schnitt' if f == c else ''}", fill=(30, 26, 40), font=font(15))
        streifen.save(ds / f"schnitt_{c:04d}.jpg", quality=82)
    print("BILDFOLGE", {"auffaellig": len(auffaellig), "liste": [(a["bild"], a["aenderung"], a["ueblich"]) for a in auffaellig]})


if __name__ == "__main__":
    main()
