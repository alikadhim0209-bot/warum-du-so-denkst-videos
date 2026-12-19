#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v41_vergleich.py - Direktvergleich Version 4 gegen Version 4.1 (mit den Originalen als Massstab) und Bewertungstabelle.

Aufruf (System-Python), nachdem Boegen und Animationstest 4.1 fertig sind:
    python pipeline/tools/v41_vergleich.py

Ergebnis:
    charakterdesign_v4_1/07_vergleich/vergleich_v4_v41.jpg   (nur fuer Ali: enthaelt Standbilder der privaten Referenzvideos)
    charakterdesign_v4_1/07_vergleich/bewertung.md
Die Noten sind Schaetzungen nach Augenschein; gemessen sind die Werte, die als gemessen bezeichnet sind.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V4, V41 = ROOT / "charakterdesign_v4", ROOT / "charakterdesign_v4_1"
ZIEL = V41 / "07_vergleich"
AN = ROOT / "references" / "analysis"
BG, FG, GRAU = (250, 248, 244), (30, 26, 40), (105, 100, 115)
W = 1920
KRITERIEN = ["Gesicht", "Kopfform", "Körperproportionen", "Konturen", "Farben", "Charakterwirkung", "Hände",
             "Animation", "Kamera und Szene", "Ähnlichkeit mit den Originalen"]
NOTEN = json.loads((Path(__file__).with_name("v41_noten.json")).read_text(encoding="utf-8"))


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def reihe(bilder, breite, hoehe, texte=None, abstand=6):
    img = Image.new("RGB", (W, hoehe + (34 if texte else 4)), BG)
    d = ImageDraw.Draw(img)
    x0 = (W - (breite + abstand) * len(bilder) + abstand) // 2
    for i, im in enumerate(bilder):
        im = im.convert("RGB")
        r = max(breite / im.width, hoehe / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        l, t = (im.width - breite) // 2, (im.height - hoehe) // 2
        img.paste(im.crop((l, t, l + breite, t + hoehe)), (x0 + i * (breite + abstand), 0))
        if texte:
            d.text((x0 + i * (breite + abstand) + 6, hoehe + 6), texte[i], fill=FG, font=font(20, False))
    return img


def titel(text, groesse=34, unter=None):
    img = Image.new("RGB", (W, groesse + (42 if unter else 26)), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 10), text, fill=FG, font=font(groesse))
    if unter:
        d.text((24, groesse + 16), unter, fill=GRAU, font=font(21, False))
    return img


def tabelle():
    zeile_h, sp0, sp = 56, 620, 380
    img = Image.new("RGB", (W, 110 + zeile_h * (len(KRITERIEN) + 2)), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 10), "Bewertung 1 bis 10 (Schätzung nach Augenschein, keine Messung)", fill=FG, font=font(34))
    d.text((24, 56), "10 = nicht von den Originalen zu unterscheiden. Begründung und Messwerte in bewertung.md.", fill=GRAU, font=font(21, False))
    y0 = 100
    for j, t in enumerate(["Kriterium", "Version 4", "Version 4.1"]):
        d.text((24 if j == 0 else sp0 + (j - 1) * sp + 90, y0 + 14), t, fill=FG, font=font(26))
    for i, k in enumerate(KRITERIEN + ["Durchschnitt"]):
        y = y0 + zeile_h * (i + 1)
        d.line([(24, y), (W - 24, y)], fill=(210, 205, 200), width=2)
        d.text((24, y + 14), k, fill=FG, font=font(26, i == len(KRITERIEN)))
        for j, v in enumerate(("V4", "V41")):
            werte = NOTEN[v]["noten"]
            n = werte[i] if i < len(KRITERIEN) else round(sum(werte) / len(werte), 1)
            t = max(0.0, min(1.0, (n - 2) / 7))
            farbe = (int(225 - 120 * t), int(120 + 95 * t), int(110 + 30 * t))
            x = sp0 + j * sp
            d.rounded_rectangle([x + 60, y + 8, x + 230, y + zeile_h - 8], radius=10, fill=farbe)
            txt = f"{n:g}".replace(".", ",")
            w = d.textlength(txt, font=font(28))
            d.text((x + 145 - w / 2, y + 12), txt, fill=(255, 255, 255), font=font(28))
    return img


def main():
    ZIEL.mkdir(parents=True, exist_ok=True)
    teile = [titel("Version 4 gegen Version 4.1 – mit den Originalen als Maßstab", 44,
                   "Nur für Ali – enthält Standbilder der privaten Referenzvideos. Nicht veröffentlichen.")]
    teile.append(titel("Originale: Gesichter (Ausschnitte direkt aus den Videos)", 30))
    g = Image.open(AN / "_figuren3" / "gesichter.jpg")
    teile.append(g.resize((W, g.height * W // g.width), Image.LANCZOS))
    gv = Image.open(V41 / "04_boegen" / "gesichter_v4_v41.jpg")
    teile.append(titel("Gesichter V4 (oben) und 4.1 (unten), dazu der Ferntest", 30))
    teile.append(gv.crop((0, 70, W, gv.height)))
    hv = Image.open(V41 / "04_boegen" / "haende_v4_v41.jpg")
    teile.append(titel("Hände V4 und 4.1", 30))
    teile.append(hv.crop((0, 70, W, min(hv.height, 760))))
    b4 = sorted((V4 / "05_animationstest" / "bilder").glob("bild_*.png"))
    b41 = sorted((V41 / "05_animationstest" / "bilder").glob("bild_*.png"))
    for name, liste, auswahl in (("Animationstest V4 (Max und Gerda, 16 s)", b4, NOTEN["V4"]["bilder"]),
                                 ("Animationstest 4.1 (alle vier Figuren, 23 s)", b41, NOTEN["V41"]["bilder"])):
        teile.append(titel(name, 30))
        bilder = [Image.open(next(p for p in liste if p.stem.endswith(f"{f:04d}"))) for f in auswahl]
        teile.append(reihe(bilder, 300, 533, [f"Bild {f}" for f in auswahl]))
    teile.append(tabelle())
    out = Image.new("RGB", (W, sum(t.height for t in teile) + 20), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    bild = ZIEL / "vergleich_v4_v41.jpg"
    out.save(bild, quality=86)
    md = ["# Vergleich Version 4 gegen Version 4.1", "",
          "Noten 1 bis 10, **Schätzung nach Augenschein** (Bögen, Testvideos und Originale nebeneinander angesehen). "
          "10 hieße: nicht von den Originalen zu unterscheiden. Messwerte stehen jeweils dabei.", "",
          "| Kriterium | V4 | 4.1 | Was sich geändert hat |", "|---|---|---|---|"]
    for i, k in enumerate(KRITERIEN):
        md.append(f"| {k} | {NOTEN['V4']['noten'][i]} | {NOTEN['V41']['noten'][i]} | {NOTEN['begruendung'][i]} |")
    d4 = sum(NOTEN["V4"]["noten"]) / len(KRITERIEN)
    d41 = sum(NOTEN["V41"]["noten"]) / len(KRITERIEN)
    md.append(f"| **Durchschnitt** | {d4:.1f} | {d41:.1f} | |".replace(".", ","))
    md += ["", "## Was 4.1 noch von den Originalen unterscheidet", ""] + [f"{i + 1}. {t}" for i, t in enumerate(NOTEN["abstand"])]
    md += ["", f"Bild: `{bild.relative_to(ROOT).as_posix()}`"]
    (ZIEL / "bewertung.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("VERGLEICH", bild, out.size)


if __name__ == "__main__":
    main()
