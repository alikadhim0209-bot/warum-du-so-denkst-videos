#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v44_vergleich.py - Direktvergleich Version 4.3 gegen Version 4.4 (Bilderbogen + Bewertungstabelle).

Aufruf (System-Python), nachdem Test 4.4 gerendert ist:
    python pipeline/tools/v44_vergleich.py

Ergebnis:
    charakterdesign_v4_4/07_vergleich/vergleich_43_44.jpg
    charakterdesign_v4_4/07_vergleich/laufstile_44.jpg (falls 84_v44_laufstile.py gelaufen ist)
    charakterdesign_v4_4/07_vergleich/bewertung.md
Enthaelt keine Standbilder der privaten Referenzvideos. Die Noten sind Schaetzungen nach Augenschein (v44_noten.json);
gemessen ist, was als gemessen bezeichnet ist.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402
from v43_vergleich import BG, FG, GRAU, W, _umbruch, font, titel  # noqa: E402

V43, V44 = ROOT / "charakterdesign_v4_3", ROOT / "charakterdesign_v4_4"
ZIEL = V44 / "07_vergleich"
NOTEN = json.loads((Path(__file__).with_name("v44_noten.json")).read_text(encoding="utf-8"))


def bild(pfad, w, h):
    return Image.open(pfad).convert("RGB").resize((w, h), Image.LANCZOS)


def reihe(paare, ueber):
    """paare: Liste (pfad, beschriftung). Gleich breite Hochformat-Bilder nebeneinander mit Text darunter."""
    n = len(paare)
    bw = (W - 24 * (n + 1)) // n
    bh = int(bw * 16 / 9)
    f = font(19, False)
    zeilen = max(len(_umbruch(t, f, bw)) for _, t in paare)
    img = Image.new("RGB", (W, bh + 20 + 26 * zeilen + 10), BG)
    d = ImageDraw.Draw(img)
    for i, (p, t) in enumerate(paare):
        x = 24 + i * (bw + 24)
        img.paste(bild(p, bw, bh), (x, 0))
        for k, z in enumerate(_umbruch(t, f, bw)):
            d.text((x, bh + 8 + 26 * k), z, fill=FG, font=f)
    return [titel(ueber, 28), img]


def stapeln(teile):
    hoehe = sum(t.height for t in teile)
    out = Image.new("RGB", (W, hoehe), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    return out


def main():
    ZIEL.mkdir(parents=True, exist_ok=True)
    b43, b44 = V43 / "05_animationstest" / "bilder", V44 / "05_animationstest" / "bilder"
    B = NOTEN["bilder"]
    teile = [titel("Version 4.3 gegen Version 4.4 - gleiche Figuren, automatischer Szenenbau",
                   unter="Links jeweils 4.3 (von Hand gesetzte Einstellungen), rechts 4.4 (Einstellungsart, Kamera, Aufstellung, Wege und "
                         "Hintergrund automatisch geplant). Standbilder aus den fertigen Filmen.")]
    for gruppe in B["paare"]:
        teile += reihe([(b43 / f"bild_{gruppe['v43']:04d}.png", "4.3: " + gruppe["text43"]),
                        (b44 / f"bild_{gruppe['v44']:04d}.png", "4.4: " + gruppe["text44"])] +
                       [(b44 / f"bild_{x:04d}.png", "4.4: " + t) for x, t in gruppe.get("extra44", [])], gruppe["titel"])
    stapeln(teile).save(ZIEL / "vergleich_43_44.jpg", quality=86)
    lauf = V44 / "01_vorschau" / "laufstile"
    if (lauf / "laufstile_messung.json").is_file():
        m = json.loads((lauf / "laufstile_messung.json").read_text(encoding="utf-8"))
        paare = [(lauf / f"bild_{f:04d}.png", f"Bild {f}") for f in m["bilder"][:4]]
        text = "  |  ".join(f"{c}: Takt {v['takt_median']} Bilder, {v['tempo_m_s']} m/s, Vorlage {v['vorlage_grad']:.0f} Grad"
                            for c, v in m["figuren"].items())
        stapeln(reihe(paare, "Eigenes Rennen je Figur (vorn Gerda, dann Lea, Brandt, hinten Max)") + [titel(text, 20)]).save(
            ZIEL / "laufstile_44.jpg", quality=86)
    md = ["# Bewertung Version 4.3 gegen Version 4.4", "", NOTEN["hinweis"], "",
          "| Kriterium | 4.3 | 4.4 | Begründung 4.4 |", "|---|---|---|---|"]
    for k, a, b, g in zip(NOTEN["kriterien"], NOTEN["V43"], NOTEN["V44"], NOTEN["gruende"]):
        md.append(f"| {k} | {a} | {b} | {g} |")
    (ZIEL / "bewertung.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("VERGLEICH", ZIEL)


if __name__ == "__main__":
    main()
