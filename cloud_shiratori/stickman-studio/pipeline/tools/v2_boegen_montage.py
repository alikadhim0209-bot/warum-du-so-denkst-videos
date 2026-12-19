#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v2_boegen_montage.py - setzt die Einzelbilder aus 60_v2_boegen.py zu beschrifteten Designboegen zusammen.

Aufruf (System-Python):
    python pipeline/tools/v2_boegen_montage.py

Ergebnis in docs/bilder/v2/:
    variante_A.jpg, variante_B.jpg, variante_C.jpg   je: 4 Ansichten, 12 Ausdruecke, Besetzung
    vergleich.jpg                                     Referenzen - bisherige Figur (v1) - drei Varianten (v2)
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V2 = ROOT / "docs" / "bilder" / "v2"
ROH = V2 / "roh"
NAMEN = {"A": "Variante A  Klassik  (nach R1, R5, R6)", "B": "Variante B  Schlaksig  (nach R2, R3)",
         "C": "Variante C  Bilderbuch  (nach R4, R5)"}
ANSICHT = {"1_vorn": "vorn", "2_dreiviertel": "3/4", "3_seite": "Seite", "4_hinten": "hinten"}
BG, FG = (250, 248, 244), (30, 26, 40)


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def bogen(var):
    W = 1920
    views = [(ANSICHT[p.stem.split("ansicht_")[1]], Image.open(p)) for p in sorted(ROH.glob(f"{var}_ansicht_*.png"))]
    faces = [(p.stem.split("_", 3)[3], Image.open(p)) for p in sorted(ROH.glob(f"{var}_mimik_*.png"))]
    cast = Image.open(ROH / f"{var}_besetzung.png")
    vw = W // 4
    vh = int(vw * views[0][1].height / views[0][1].width)
    fw = W // 6
    H = 90 + vh + 60 + 2 * (fw + 44) + 60 + cast.height * W // cast.width + 20
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((30, 22), NAMEN[var], fill=FG, font=font(44))
    y = 90
    for i, (label, im) in enumerate(views):
        img.paste(im.resize((vw, vh), Image.LANCZOS), (i * vw, y))
        d.text((i * vw + 18, y + 10), label, fill=FG, font=font(30))
    y += vh + 12
    d.text((30, y), "Gesichtsausdruecke", fill=FG, font=font(32))
    y += 48
    for i, (label, im) in enumerate(faces):
        x, yy = (i % 6) * fw, y + (i // 6) * (fw + 44)
        img.paste(im.resize((fw, fw), Image.LANCZOS), (x, yy))
        d.text((x + 10, yy + fw + 4), label.replace("ue", "ü").replace("ae", "ä"), fill=FG, font=font(26, False))
    y += 2 * (fw + 44) + 8
    d.text((30, y), "Besetzung: Kleidung, Frisuren, Kopfbedeckungen", fill=FG, font=font(32))
    y += 48
    img.paste(cast.resize((W, cast.height * W // cast.width), Image.LANCZOS), (0, y))
    out = V2 / f"variante_{var}.jpg"
    img.save(out, quality=90)
    return out


def vergleich():
    ref = ROOT / "references" / "analysis" / "_figuren" / "referenz_figuren.jpg"
    v1 = ROOT / "docs" / "bilder" / "bogen_ansichten_basis_tag_mittag.jpg"
    W = 1920
    rows = []
    if ref.is_file():
        rows.append(("Deine sechs Referenzen (Ausschnitte)", Image.open(ref)))
    if v1.is_file():
        im = Image.open(v1)
        rows.append(("Bisherige Figur (Version 1)", im.crop((0, 0, im.width, im.height // 2))))
    for var in "ABC":
        p = ROH / f"{var}_besetzung.png"
        if p.is_file():
            rows.append((NAMEN[var], Image.open(p)))
    sized = [(t, im.resize((W, im.height * W // im.width), Image.LANCZOS)) for t, im in rows]
    H = sum(im.height + 56 for _, im in sized)
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    y = 0
    for t, im in sized:
        d.text((24, y + 10), t, fill=FG, font=font(32))
        img.paste(im, (0, y + 56))
        y += im.height + 56
    out = V2 / "vergleich.jpg"
    img.save(out, quality=88)
    return out


if __name__ == "__main__":
    for var in "ABC":
        if (ROH / f"{var}_besetzung.png").is_file():
            print("BOGEN", bogen(var).name)
    print("BOGEN", vergleich().name)
