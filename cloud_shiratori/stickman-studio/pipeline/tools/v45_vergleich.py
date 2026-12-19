#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v45_vergleich.py - Direktvergleich Version 4.4 gegen Version 4.5 (Bilderbogen + Bewertungstabelle).

Aufruf (System-Python), nachdem Test 4.5 gerendert ist:
    python pipeline/tools/v45_vergleich.py

Ergebnis:
    charakterdesign_v4_5/07_vergleich/vergleich_44_45.jpg
    charakterdesign_v4_5/07_vergleich/bewertung.md
Enthaelt keine Standbilder der privaten Referenzvideos. Die Noten sind Schaetzungen nach Augenschein (v45_noten.json);
gemessen ist, was als gemessen bezeichnet ist. Ausschnitte (crop) zeigen Haende vergroessert.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402
from v43_vergleich import BG, FG, W, _umbruch, font, titel  # noqa: E402

V44, V45 = ROOT / "charakterdesign_v4_4", ROOT / "charakterdesign_v4_5"
ZIEL = V45 / "07_vergleich"
NOTEN = json.loads((Path(__file__).with_name("v45_noten.json")).read_text(encoding="utf-8"))


def bild(pfad, w, h, crop=None):
    im = Image.open(pfad).convert("RGB")
    if crop:
        im = im.crop(tuple(crop))
        ziel = Image.new("RGB", (w, h), BG)
        im.thumbnail((w, h), Image.LANCZOS)
        ziel.paste(im, ((w - im.width) // 2, (h - im.height) // 2))
        return ziel
    return im.resize((w, h), Image.LANCZOS)


def reihe(eintraege, ueber):
    """eintraege: Liste (pfad, beschriftung, crop). Gleich breite Hochformat-Felder nebeneinander mit Text darunter."""
    n = len(eintraege)
    bw = (W - 24 * (n + 1)) // n
    bh = int(bw * 0.56) if all(c for _, _, c in eintraege) else (int(bw * 16 / 9) if n >= 3 else int(bw * 1.2))
    f = font(19, False)
    zeilen = max(len(_umbruch(t, f, bw)) for _, t, _ in eintraege)
    img = Image.new("RGB", (W, bh + 20 + 26 * zeilen + 10), BG)
    d = ImageDraw.Draw(img)
    for i, (p, t, crop) in enumerate(eintraege):
        x = 24 + i * (bw + 24)
        if n >= 3 or crop:
            img.paste(bild(p, bw, bh, crop), (x, 0))
        else:                                                  # zwei ganze Hochformat-Bilder: in der Hoehe einpassen
            im = Image.open(p).convert("RGB")
            im.thumbnail((bw, bh), Image.LANCZOS)
            img.paste(im, (x + (bw - im.width) // 2, 0))
        for k, z in enumerate(_umbruch(t, f, bw)):
            d.text((x, bh + 8 + 26 * k), z, fill=FG, font=f)
    return [titel(ueber, 28), img]


def stapeln(teile):
    out = Image.new("RGB", (W, sum(t.height for t in teile)), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    return out


def main():
    ZIEL.mkdir(parents=True, exist_ok=True)
    b44, b45 = V44 / "05_animationstest" / "bilder", V45 / "05_animationstest" / "bilder"
    teile = [titel("Version 4.4 gegen Version 4.5 - gleiche Figuren, sichtbare Qualität",
                   unter="Links 4.4 (Test „Die Überraschung“), rechts 4.5 (Test „Der Blumenstrauß“ - aus einer Drehbuch-Datei gebaut). "
                         "Standbilder aus den fertigen Filmen; Ausschnitte sind vergrößert.")]
    for g in NOTEN["bilder"]["gruppen"]:
        ein = [(b44 / f"bild_{x['bild']:04d}.png", "4.4: " + x["text"], x.get("crop")) for x in g.get("v44", [])]
        ein += [(b45 / f"bild_{x['bild']:04d}.png", "4.5: " + x["text"], x.get("crop")) for x in g.get("v45", [])]
        teile += reihe(ein, g["titel"])
    stapeln(teile).save(ZIEL / "vergleich_44_45.jpg", quality=86)
    md = ["# Bewertung Version 4.4 gegen Version 4.5", "", NOTEN["hinweis"], "",
          "| Kriterium | 4.4 | 4.5 | Begründung 4.5 |", "|---|---|---|---|"]
    for k, a, b, g in zip(NOTEN["kriterien"], NOTEN["V44"], NOTEN["V45"], NOTEN["gruende"]):
        md.append(f"| {k} | {a} | {b} | {g} |")
    (ZIEL / "bewertung.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("VERGLEICH", ZIEL)


if __name__ == "__main__":
    main()
