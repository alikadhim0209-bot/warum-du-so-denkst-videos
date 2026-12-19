#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v42_vergleich.py - Direktvergleich Version 4.1 gegen Version 4.2 mit Bewertungstabelle (9 Kriterien).

Aufruf (System-Python), nachdem Test 4.2, Lea-Bogen, Strassenbilder und Laufvergleich fertig sind:
    python pipeline/tools/v42_vergleich.py

Ergebnis:
    charakterdesign_v4_2/07_vergleich/vergleich_41_42.jpg
    charakterdesign_v4_2/07_vergleich/bewertung.md
Enthaelt keine Standbilder der privaten Referenzvideos. Die Noten sind Schaetzungen nach Augenschein; gemessen ist,
was als gemessen bezeichnet ist (Werte in v42_noten.json und in den Pruefberichten).
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V41, V42 = ROOT / "charakterdesign_v4_1", ROOT / "charakterdesign_v4_2"
ZIEL = V42 / "07_vergleich"
BG, FG, GRAU = (250, 248, 244), (30, 26, 40), (105, 100, 115)
W = 1920
NOTEN = json.loads((Path(__file__).with_name("v42_noten.json")).read_text(encoding="utf-8"))
KRITERIEN = NOTEN["kriterien"]


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def titel(text, groesse=34, unter=None):
    img = Image.new("RGB", (W, groesse + (44 if unter else 26)), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 10), text, fill=FG, font=font(groesse))
    if unter:
        d.text((24, groesse + 16), unter, fill=GRAU, font=font(20, False))
    return img


def reihe(bilder, breite, hoehe, texte=None, abstand=8):
    img = Image.new("RGB", (W, hoehe + (34 if texte else 6)), BG)
    d = ImageDraw.Draw(img)
    x0 = (W - (breite + abstand) * len(bilder) + abstand) // 2
    for i, im in enumerate(bilder):
        im = im.convert("RGB")
        r = max(breite / im.width, hoehe / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        l, t = (im.width - breite) // 2, (im.height - hoehe) // 2
        img.paste(im.crop((l, t, l + breite, t + hoehe)), (x0 + i * (breite + abstand), 0))
        if texte:
            d.text((x0 + i * (breite + abstand) + 6, hoehe + 6), texte[i], fill=FG, font=font(19, False))
    return img


def tabelle():
    zeile_h, sp0, sp = 54, 700, 330
    img = Image.new("RGB", (W, 120 + zeile_h * (len(KRITERIEN) + 1)), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 10), "Bewertung 1 bis 10 (Schätzung nach Augenschein, keine Messung)", fill=FG, font=font(34))
    d.text((24, 56), "10 = wie die Originale / professionelle Produktion. Begründung und Messwerte in bewertung.md.", fill=GRAU, font=font(21, False))
    y0 = 100
    for j, t in enumerate(["Kriterium", "Version 4.1", "Version 4.2"]):
        d.text((24 if j == 0 else sp0 + (j - 1) * sp + 70, y0 + 12), t, fill=FG, font=font(26))
    for i, k in enumerate(KRITERIEN):
        y = y0 + zeile_h * (i + 1)
        d.line([(24, y), (W - 24, y)], fill=(210, 205, 200), width=2)
        d.text((24, y + 13), k, fill=FG, font=font(26, k == "Gesamteindruck"))
        for j, v in enumerate(("V41", "V42")):
            n = NOTEN[v][i]
            t = max(0.0, min(1.0, (n - 2) / 7))
            farbe = (int(225 - 120 * t), int(120 + 95 * t), int(110 + 30 * t))
            x = sp0 + j * sp
            d.rounded_rectangle([x + 50, y + 7, x + 220, y + zeile_h - 7], radius=10, fill=farbe)
            txt = f"{n:g}".replace(".", ",")
            w = d.textlength(txt, font=font(28))
            d.text((x + 135 - w / 2, y + 11), txt, fill=(255, 255, 255), font=font(28))
    return img


def bild(pfad):
    return Image.open(pfad)


def main():
    ZIEL.mkdir(parents=True, exist_ok=True)
    b41 = V41 / "05_animationstest" / "bilder"
    b42 = V42 / "05_animationstest" / "bilder"
    z42 = json.loads((V42 / "05_animationstest" / "zeiten.json").read_text(encoding="utf-8"))
    teile = [titel("Version 4.1 gegen Version 4.2", 46, "Gleiche Figuren, gleicher Hausstil. Verbessert: Laufen, Kamera, Hintergrund, "
                   "Lea, Hände/Gegenstände, neue Geschichte mit allen vier Figuren.")]
    teile.append(titel("Totale mit allen vier Figuren", 30, NOTEN["messung"]["totale"]))
    teile.append(reihe([bild(b41 / f"bild_{NOTEN['bilder']['totale41']:04d}.png"), bild(b42 / f"bild_{NOTEN['bilder']['totale42']:04d}.png")],
                       540, 960, [f"4.1, Bild {NOTEN['bilder']['totale41']}", f"4.2, Bild {NOTEN['bilder']['totale42']}"]))
    teile.append(titel("Schilder", 30, NOTEN["messung"]["schilder"]))
    cafe41 = bild(b41 / "bild_0470.png").convert("RGB").crop((0, 0, 700, 330))
    teile.append(reihe([cafe41, bild(V42 / "02_hintergrund" / "schild_cafe.png"), bild(V42 / "02_hintergrund" / "schild_baeckerei.png")],
                       600, 300, ["4.1: Blumenkasten über dem É", "4.2: CAFÉ frei", "4.2: BÄCKEREI frei"]))
    teile.append(titel("Straße: gleiche Ansicht", 30, NOTEN["messung"]["strasse"]))
    for n in ("gesamt", "rechts"):
        teile.append(reihe([bild(V42 / "01_analyse" / f"strasse_{n}.png"), bild(V42 / "02_hintergrund" / f"strasse42_{n}.png")],
                           940, 529, [f"4.1 ({n})", f"4.2 ({n})"]))
    teile.append(titel("Lea: deutlichere Ausdrücke (oben 4.1, unten 4.2, je groß und im Ferntest)", 30, NOTEN["messung"]["lea"]))
    lea = bild(V42 / "04_boegen" / "lea_ausdruecke_41_42.jpg").convert("RGB")
    lea = lea.crop((0, 92, lea.width, lea.height))
    teile.append(lea.resize((W, round(lea.height * W / lea.width)), Image.LANCZOS))
    teile.append(titel("Laufen", 30, NOTEN["messung"]["lauf"]))
    mitten = [(a + b) // 2 for _, a, b in z42["einstellungen"]]
    teile.append(titel(f"Alle {len(mitten)} Einstellungen des Tests 4.2 (je ein Bild aus der Mitte)", 30, NOTEN["messung"]["einstellungen"]))
    h = (len(mitten) + 1) // 2
    for von, bis in ((0, h), (h, len(mitten))):
        teile.append(reihe([bild(b42 / f"bild_{f:04d}.png") for f in mitten[von:bis]], 258, 459,
                           [f"{von + i + 1}: Bild {f}" for i, f in enumerate(mitten[von:bis])]))
    teile.append(tabelle())
    out = Image.new("RGB", (W, sum(t.height for t in teile) + 20), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    out.save(ZIEL / "vergleich_41_42.jpg", quality=85)
    md = ["# Vergleich Version 4.1 gegen Version 4.2", "",
          "Noten 1 bis 10, **Schätzung nach Augenschein** (Bilder beider Tests, Bögen und Messungen nebeneinander angesehen). "
          "10 hieße: wie die Originale / eine professionelle Produktion. Messwerte stehen jeweils dabei.", "",
          "| Kriterium | 4.1 | 4.2 | Begründung |", "|---|---|---|---|"]
    for i, k in enumerate(KRITERIEN):
        md.append(f"| {k} | {NOTEN['V41'][i]:g} | {NOTEN['V42'][i]:g} | {NOTEN['begruendung'][i]} |".replace(".5 |", ",5 |"))
    md += ["", "## Messwerte hinter den Noten", ""] + [f"- **{k}:** {v}" for k, v in NOTEN["messung"].items()]
    md += ["", "## Was 4.2 noch von den Originalen unterscheidet", ""] + [f"{i + 1}. {t}" for i, t in enumerate(NOTEN["abstand"])]
    md += ["", "Bilder: `07_vergleich/vergleich_41_42.jpg`, `07_vergleich/lauf_41_42.jpg`, `04_boegen/lea_ausdruecke_41_42.jpg`"]
    (ZIEL / "bewertung.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("VERGLEICH", ZIEL / "vergleich_41_42.jpg", out.size)


if __name__ == "__main__":
    main()
