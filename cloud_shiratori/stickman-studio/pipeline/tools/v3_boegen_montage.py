#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v3_boegen_montage.py - setzt die Einzelbilder aus 62_v3_boegen.py zu beschrifteten Designboegen zusammen.

Aufruf (System-Python):
    python pipeline/tools/v3_boegen_montage.py

Ergebnis in docs/bilder/v3/:
    variante_1.jpg, variante_2.jpg, variante_3.jpg   je: 4 Ansichten, 12 Ausdruecke, Besetzung, Garderobe
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V3 = ROOT / "docs" / "bilder" / "v3"
ROH = V3 / "roh"
NAMEN = {"1": "Variante 1  Rundkopf  (nach R1 Raumstation, R6 Dashcam)",
         "2": "Variante 2  Langbein  (nach R2 Western, R3 Eisenbahn)",
         "3": "Variante 3  Dicklinie  (nach R5 Japan-Job, R4 Krug)"}
ANSICHT = {"1_vorn": "vorn", "2_dreiviertel": "3/4", "3_seite": "Seite", "4_hinten": "hinten"}
WORT = {"gluecklich": "glücklich", "wuetend": "wütend", "aengstlich": "ängstlich", "ueberrascht": "überrascht"}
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
    garde = Image.open(ROH / f"{var}_garderobe.png")
    vw = W // 4
    vh = int(vw * views[0][1].height / views[0][1].width)
    fw = W // 6
    ch = cast.height * W // cast.width
    gh = garde.height * W // garde.width
    H = 90 + vh + 60 + 2 * (fw + 44) + 60 + ch + 60 + gh + 20
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((30, 22), NAMEN[var], fill=FG, font=font(44))
    y = 90
    for i, (label, im) in enumerate(views):
        img.paste(im.resize((vw, vh), Image.LANCZOS), (i * vw, y))
        d.text((i * vw + 18, y + 10), label, fill=FG, font=font(30))
    y += vh + 12
    d.text((30, y), "Zwölf Gesichtsausdrücke (Hauptfigur)", fill=FG, font=font(32))
    y += 48
    for i, (label, im) in enumerate(faces):
        x, yy = (i % 6) * fw, y + (i // 6) * (fw + 44)
        img.paste(im.resize((fw, fw), Image.LANCZOS), (x, yy))
        d.text((x + 10, yy + fw + 4), WORT.get(label, label), fill=FG, font=font(26, False))
    y += 2 * (fw + 44) + 8
    d.text((30, y), "Vier Figuren dieser Variante", fill=FG, font=font(32))
    y += 48
    img.paste(cast.resize((W, ch), Image.LANCZOS), (0, y))
    y += ch + 12
    d.text((30, y), "Weitere Frisuren, Hüte und Kleidung im selben Stil", fill=FG, font=font(32))
    y += 48
    img.paste(garde.resize((W, gh), Image.LANCZOS), (0, y))
    out = V3 / f"variante_{var}.jpg"
    img.save(out, quality=88)
    return out


if __name__ == "__main__":
    for var in "123":
        if (ROH / f"{var}_besetzung.png").is_file():
            print("BOGEN", bogen(var).name)
