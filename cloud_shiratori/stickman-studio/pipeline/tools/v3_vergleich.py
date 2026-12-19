#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v3_vergleich.py - Direktvergleich: Originalvideos neben Version 3 (und Version 2 zum Vergleich).

Aufruf (System-Python), nachdem Boegen und Animationstest gerendert sind:
    python pipeline/tools/v3_vergleich.py

Ergebnis: docs/bilder/v3/vergleich_v3.jpg
Nur fuer Ali: enthaelt Standbilder der privaten Referenzvideos, nicht veroeffentlichen.
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V3 = ROOT / "docs" / "bilder" / "v3"
ROH = V3 / "roh"
AN = ROOT / "references" / "analysis"
BG, FG = (250, 248, 244), (30, 26, 40)
W = 1920
REF = [("R1 Raumstation", "R1_raumstation", 12), ("R2 Western", "R2_western", 7), ("R3 Eisenbahn", "R3_eisenbahn", 46),
       ("R4 Krug", "R4_krug", 7), ("R5 Japan-Job", "R5_japan_job", 17), ("R6 Dashcam", "R6_dashcam", 13)]
SZENE = [(2, "Ankunft"), (100, "Frage"), (165, "Antwort"), (232, "Das Schild"), (250, "Doppelblick"), (290, "Verlegen")]
MIMIK = [("01", "neutral"), ("02", "gluecklich"), ("04", "wuetend"), ("06", "ueberrascht"), ("08", "verwirrt"), ("10", "sprechend")]


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def reihe(bilder, breite, hoehe, beschriftung=None):
    img = Image.new("RGB", (W, hoehe + (34 if beschriftung else 0)), BG)
    d = ImageDraw.Draw(img)
    x0 = (W - breite * len(bilder)) // 2
    for i, im in enumerate(bilder):
        im = im.convert("RGB")
        r = max(breite / im.width, hoehe / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        l, t = (im.width - breite) // 2, (im.height - hoehe) // 2
        img.paste(im.crop((l, t, l + breite, t + hoehe)), (x0 + i * breite, 0))
        if beschriftung:
            d.text((x0 + i * breite + 8, hoehe + 6), beschriftung[i], fill=FG, font=font(22, False))
    return img


def v2_bild(sekunde):
    p = V3 / "_v2_bild.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(sekunde), "-i",
                    str(ROOT / "productions" / "_charaktertest_v2" / "ausgabe" / "charaktertest_v2.mp4"), "-frames:v", "1", str(p)], check=True)
    im = Image.open(p).copy()
    p.unlink()
    return im


def main():
    teile = []

    def titel(text, groesse=34):
        img = Image.new("RGB", (W, groesse + 30), BG)
        ImageDraw.Draw(img).text((24, 12), text, fill=FG, font=font(groesse))
        teile.append(img)

    titel("Direktvergleich: die sechs Originalvideos und Charakterdesign Version 3", 44)
    titel("Originale: Gesichter (vergrößerte Ausschnitte direkt aus den Videos)")
    g = Image.open(AN / "_figuren3" / "gesichter.jpg")
    teile.append(g.resize((W, g.height * W // g.width), Image.LANCZOS))
    for v, name in (("1", "Variante 1 Rundkopf"), ("2", "Variante 2 Langbein"), ("3", "Variante 3 Dicklinie")):
        titel(f"Version 3, {name}: Gesichter", 28)
        tiles = [Image.open(next(ROH.glob(f"{v}_mimik_{nr}_*.png"))) for nr, _ in MIMIK]
        teile.append(reihe(tiles, 300, 300, [m.replace("ue", "ü") for _, m in MIMIK]))
    titel("Originale: Figuren in ihrer Welt (je ein Standbild)")
    teile.append(reihe([Image.open(AN / k / "stills" / f"s_{s:04d}.jpg") for _, k, s in REF], 300, 533, [t for t, _, _ in REF]))
    titel("Version 3 im Animationstest (Variante 1, Straßenszene)")
    bilder = ROOT / "productions" / "_charaktertest_v3" / "render" / "bilder"
    teile.append(reihe([Image.open(bilder / f"bild_{f:04d}.png") for f, _ in SZENE], 300, 533, [f"Bild {f}: {t}" for f, t in SZENE]))
    titel("Zum Vergleich: Version 2 (vorheriger Entwurf)")
    v2 = [v2_bild(2.0), v2_bild(6.5)] + [Image.open(ROOT / "docs" / "bilder" / "v2" / "roh" / f"{x}_ansicht_1_vorn.png") for x in "ABC"]
    teile.append(reihe(v2, 300, 533, ["Dialogtest v2", "Dialogtest v2", "v2 Variante A", "v2 Variante B", "v2 Variante C"]))
    H = sum(t.height for t in teile) + 20
    out = Image.new("RGB", (W, H), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    ziel = V3 / "vergleich_v3.jpg"
    out.save(ziel, quality=86)
    print("VERGLEICH", ziel, out.size)


if __name__ == "__main__":
    main()
