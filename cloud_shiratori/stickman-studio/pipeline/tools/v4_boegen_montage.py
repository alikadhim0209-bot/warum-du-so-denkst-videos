#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v4_boegen_montage.py - setzt die Einzelbilder aus 70_v4_boegen.py zu beschrifteten Boegen zusammen.

Aufruf (System-Python):   python pipeline/tools/v4_boegen_montage.py

Ergebnis:
    charakterdesign_v4/04_boegen/bogen_<figur>.jpg   je Grundcharakter: 4 Ansichten, 12 Ausdruecke, 5 Handformen, Masse
    charakterdesign_v4/02_hausstil/hausstil.jpg      Aufstellung mit Proportionen, Brauen, Linien und Farben, Garderobe
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V4 = ROOT / "charakterdesign_v4"
ROH = V4 / "04_boegen" / "roh"
BG, FG, GRAU = (250, 248, 244), (30, 26, 40), (110, 104, 120)
W = 1920
ANSICHT = {"1_vorn": "vorn", "2_dreiviertel": "3/4", "3_seite": "Seite", "4_hinten": "hinten"}
WORT = {"gluecklich": "glücklich", "wuetend": "wütend", "aengstlich": "ängstlich", "ueberrascht": "überrascht"}
HAND = {"rund": "rund (Ruhe)", "offen": "offen", "faust": "Faust", "zeigen": "zeigen", "flach": "flach (Stopp)"}


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def zeile(bilder, breite, hoehe, texte, abstand=0):
    img = Image.new("RGB", (W, hoehe + 40), BG)
    d = ImageDraw.Draw(img)
    x0 = (W - (breite + abstand) * len(bilder) + abstand) // 2
    for i, im in enumerate(bilder):
        img.paste(im.convert("RGB").resize((breite, hoehe), Image.LANCZOS), (x0 + i * (breite + abstand), 0))
        d.text((x0 + i * (breite + abstand) + 8, hoehe + 6), texte[i], fill=FG, font=font(24, False))
    return img


def titel(text, groesse=34, unter=None):
    img = Image.new("RGB", (W, groesse + (40 if unter else 26)), BG)
    d = ImageDraw.Draw(img)
    d.text((26, 8), text, fill=FG, font=font(groesse))
    if unter:
        d.text((26, groesse + 14), unter, fill=GRAU, font=font(22, False))
    return img


def stapel(teile, ziel):
    H = sum(t.height for t in teile) + 20
    out = Image.new("RGB", (W, H), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    out.save(ziel, quality=88)
    return ziel


def bogen(sp, masse):
    cid = sp["id"]
    m = masse.get(cid, {})
    teile = [titel(f"{sp['name']}  –  {sp['rolle']}", 44,
                   f"Größe {m.get('hoehe_m', 0):.2f} m · Kopf {m.get('kopf', 0) * 100:.0f} % · Rumpf {m.get('rumpf', 0) * 100:.0f} % · "
                   f"Beine {m.get('beine', 0) * 100:.0f} % der Höhe · Kopf {m.get('kopf_zu_rumpfbreite', 0):.2f}× so breit wie der Rumpf")]
    views = [(ANSICHT[p.stem.split("ansicht_")[1]], Image.open(p)) for p in sorted(ROH.glob(f"{cid}_ansicht_*.png"))]
    teile.append(zeile([im for _, im in views], 470, 718, [t for t, _ in views], 10))
    teile.append(titel("Zwölf Gesichtsausdrücke", 30))
    faces = [(p.stem.split("_", 3)[3], Image.open(p)) for p in sorted(ROH.glob(f"{cid}_mimik_*.png"))]
    teile.append(zeile([im for _, im in faces[:6]], 310, 310, [WORT.get(t, t) for t, _ in faces[:6]], 6))
    teile.append(zeile([im for _, im in faces[6:]], 310, 310, [WORT.get(t, t) for t, _ in faces[6:]], 6))
    teile.append(titel("Handformen (für Gesten und zum Greifen)", 30))
    haende = [(p.stem.split("_", 3)[3], Image.open(p)) for p in sorted(ROH.glob(f"{cid}_hand_*.png"))]
    teile.append(zeile([im for _, im in haende], 360, 360, [HAND.get(t, t) for t, _ in haende], 8))
    return stapel(teile, V4 / "04_boegen" / f"bogen_{cid}.jpg")


def hausstil(cast, masse):
    teile = [titel("Hausstil Version 4  –  ein Stil, viele Figuren", 44,
                   "Gleich für alle: Linienstärke im Verhältnis zum Kopf, Kopf als gezeichnete Scheibe, flache Farben mit einer Schattenseite, "
                   "Gesicht aus wenigen Strichen.")]
    gruppe = Image.open(ROH / "gruppe_grundcharaktere.png").convert("RGB")
    d = ImageDraw.Draw(gruppe)
    xs = [300, 740, 1180, 1610]
    for x, sp in zip(xs, cast["grundcharaktere"]):
        m = masse.get(sp["id"], {})
        for j, txt in enumerate((sp["name"], f"{m.get('hoehe_m', 0):.2f} m · Kopf {m.get('kopf', 0) * 100:.0f} % · Beine {m.get('beine', 0) * 100:.0f} %")):
            w = d.textlength(txt, font=font(24, j == 0))
            d.text((x - w / 2, 975 + j * 32), txt, fill=FG, font=font(24, j == 0))
    teile.append(titel("Vier Grundcharaktere – jede Figur mit eigenen Proportionen", 30,
                       "Originale (gemessen): Kopf 25–37 % der Höhe, Beine 25–44 %, Kopf 1,1- bis 1,35-mal so breit wie der Rumpf."))
    teile.append(gruppe.resize((W, gruppe.height * W // gruppe.width), Image.LANCZOS))
    teile.append(titel("Bewegliche Augenbrauen (stufenlos, zusätzlich zu den 8 Brauenformen)", 30))
    brauen = [(p.stem.split("_", 2)[2].replace("boese", "böse"), Image.open(p)) for p in sorted(ROH.glob("brauen_*.png"))]
    teile.append(zeile([im for _, im in brauen], 330, 330, [t for t, _ in brauen], 8))
    regeln = Image.new("RGB", (W, 330), BG)
    d = ImageDraw.Draw(regeln)
    d.text((26, 10), "Linien und Farben", fill=FG, font=font(30))
    zeilen = ["Kopf- und Rumpfkontur: 8,5 % des Kopfradius (≈ 4 % der Kopfbreite), Druck schwankt wie beim Stift, Ende läuft über den Anfang.",
              "Gesichtslinien: 6,8 % des Kopfradius · Arme und Beine: Durchmesser ≈ 5,5 % der Kopfbreite · Hände: kleine schwarze Fäustlinge.",
              "Kopf: Weiß mit einem flachen, leicht bläulichen Schattenband unten – kein Kugelschatten, kein Glanz.",
              "Kleidung, Haare, Hüte: flache Farbe mit EINER gezeichneten Schattenseite (14 % dunkler, leicht kühl), Licht im Bild von rechts oben.",
              "Lichtstimmung der Szene färbt die ganze Figur gleichmäßig (Tag, goldene Stunde, Nacht …)."]
    for i, z in enumerate(zeilen):
        d.text((26, 58 + i * 40), "• " + z, fill=FG, font=font(23, False))
    farben = ["#141018", "#FBF8F2", "#DFE5EF", "#F2C230", "#E8743B", "#D8362B", "#7A4BC4", "#1F2A6B", "#2F6FE0", "#2FB5A6", "#8A5A2B", "#B9485F"]
    for i, c in enumerate(farben):
        x = 26 + i * 150
        d.rectangle([x, 268, x + 130, 318], fill=c, outline=(30, 26, 40), width=3)
    teile.append(regeln)
    teile.append(titel("Weitere Figuren im selben Stil (Garderobe: Frisuren, Hüte, Kleidung, Körperbau)", 30,
                       "Cowboy mit langen Beinen (wie R2), Kind, Koch, Polizistin, Dandy mit Karo-Jacke (wie R3), Kaiser im Gewand (wie R4)"))
    g = Image.open(ROH / "garderobe.png").convert("RGB")
    teile.append(g.resize((W, g.height * W // g.width), Image.LANCZOS))
    (V4 / "02_hausstil").mkdir(exist_ok=True)
    return stapel(teile, V4 / "02_hausstil" / "hausstil.jpg")


if __name__ == "__main__":
    cast = json.loads((V4 / "03_figuren" / "besetzung.json").read_text(encoding="utf-8"))
    masse = json.loads((V4 / "04_boegen" / "masse.json").read_text(encoding="utf-8"))
    for sp in cast["grundcharaktere"]:
        print("BOGEN", bogen(sp, masse).name)
    print("BOGEN", hausstil(cast, masse).name)
