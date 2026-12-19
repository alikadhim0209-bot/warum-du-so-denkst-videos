#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v41_boegen_montage.py - setzt die Einzelbilder aus 72_v41_boegen.py zu beschrifteten Boegen zusammen.

Aufruf (System-Python):   python pipeline/tools/v41_boegen_montage.py

Ergebnis:
    charakterdesign_v4_1/04_boegen/bogen_<figur>.jpg        4 Ansichten mit Gegenstand, 21 Ausdruecke, 6 Handformen
    charakterdesign_v4_1/04_boegen/gesichter_v4_v41.jpg     dieselben Ausdruecke V4 und 4.1 nebeneinander, dazu klein
                                                            ("Ferntest": so gross wie in einer Totalen auf dem Handy)
    charakterdesign_v4_1/04_boegen/haende_v4_v41.jpg        Handformen V4 und 4.1
    charakterdesign_v4_1/02_hausstil/neu_in_41.jpg          Aufstellung mit Gegenstaenden, neue Ausdruecke, Handformen
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V4, V41 = ROOT / "charakterdesign_v4", ROOT / "charakterdesign_v4_1"
ROH4, ROH = V4 / "04_boegen" / "roh", V41 / "04_boegen" / "roh"
BG, FG, GRAU = (250, 248, 244), (30, 26, 40), (110, 104, 120)
W = 1920
ANSICHT = {"1_vorn": "vorn", "2_dreiviertel": "3/4", "3_seite": "Seite", "4_hinten": "hinten"}
WORT = {"gluecklich": "glücklich", "wuetend": "wütend", "aengstlich": "ängstlich", "ueberrascht": "überrascht",
        "beschaemt": "beschämt", "wuetend_stark": "sehr wütend"}
HAND = {"rund": "rund (Ruhe)", "offen": "offen", "faust": "Faust", "zeigen": "zeigen", "flach": "flach", "halten": "halten (greift)"}
ZWOELF = ["neutral", "gluecklich", "traurig", "wuetend", "aengstlich", "ueberrascht", "geschockt", "verwirrt", "lachend",
          "sprechend", "schreiend", "nachdenklich"]


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def zeile(bilder, breite, hoehe, texte=None, abstand=6, text_groesse=22):
    img = Image.new("RGB", (W, hoehe + (36 if texte else 4)), BG)
    d = ImageDraw.Draw(img)
    x0 = (W - (breite + abstand) * len(bilder) + abstand) // 2
    for i, im in enumerate(bilder):
        img.paste(im.convert("RGB").resize((breite, hoehe), Image.LANCZOS), (x0 + i * (breite + abstand), 0))
        if texte:
            d.text((x0 + i * (breite + abstand) + 6, hoehe + 6), texte[i], fill=FG, font=font(text_groesse, False))
    return img


def titel(text, groesse=34, unter=None):
    img = Image.new("RGB", (W, groesse + (42 if unter else 26)), BG)
    d = ImageDraw.Draw(img)
    d.text((26, 8), text, fill=FG, font=font(groesse))
    if unter:
        d.text((26, groesse + 14), unter, fill=GRAU, font=font(22, False))
    return img


def stapel(teile, ziel):
    out = Image.new("RGB", (W, sum(t.height for t in teile) + 20), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    ziel.parent.mkdir(parents=True, exist_ok=True)
    out.save(ziel, quality=88)
    return ziel


def mimik(roh, cid):
    return {p.stem.split("_", 3)[3]: Image.open(p) for p in sorted(roh.glob(f"{cid}_mimik_*.png"))}


def bogen(sp, masse):
    cid = sp["id"]
    m = masse.get(cid, {})
    teile = [titel(f"{sp['name']}  –  {sp['rolle']}  (Version 4.1)", 42,
                   f"Größe {m.get('hoehe_m', 0):.2f} m · Kopf {m.get('kopf', 0) * 100:.0f} % · Beine {m.get('beine', 0) * 100:.0f} % der Höhe "
                   f"(Körper wie V4) · neu: Gesicht ausdrucksstärker, eigene Mimik, gezeichnete Hände, Gegenstand korrekt gehalten")]
    views = [(ANSICHT[p.stem.split("ansicht_")[1]], Image.open(p)) for p in sorted(ROH.glob(f"{cid}_ansicht_*.png"))]
    teile.append(zeile([im for _, im in views], 470, 718, [t for t, _ in views], 10))
    teile.append(titel("21 Gesichtsausdrücke: 12 Grundausdrücke und 9 neue (letzte Reihe ab „genervt“)", 30))
    faces = list(mimik(ROH, cid).items())
    for i in range(0, 21, 7):
        teile.append(zeile([im for _, im in faces[i:i + 7]], 262, 262, [WORT.get(t, t).replace("_", " ") for t, _ in faces[i:i + 7]], 6, 20))
    teile.append(titel("Handformen: gezeichnete Fäustlinge mit Daumen, drehen sich immer zur Kamera", 30))
    haende = [(p.stem.split("_", 3)[3], Image.open(p)) for p in sorted(ROH.glob(f"{cid}_hand_*.png"))]
    teile.append(zeile([im for _, im in haende], 300, 300, [HAND.get(t, t) for t, _ in haende], 8))
    return stapel(teile, V41 / "04_boegen" / f"bogen_{cid}.jpg")


def gesichter_vergleich(cast):
    teile = [titel("Gesichter: Version 4 und Version 4.1 im direkten Vergleich", 42,
                   "Je Figur obere Reihe V4, untere Reihe 4.1 (gleiche Ausdrücke). Rechts daneben „Ferntest“: dieselben Ausdrücke "
                   "nur 70 Pixel groß – so klein ist ein Kopf in einer Totalen auf dem Handy.")]
    auswahl = ["neutral", "gluecklich", "traurig", "wuetend", "ueberrascht", "geschockt", "lachend", "nachdenklich"]
    for sp in cast["grundcharaktere"]:
        cid = sp["id"]
        a4, a41 = mimik(ROH4, cid), mimik(ROH, cid)
        teile.append(titel(sp["name"], 28))
        for name, quelle in (("V4", a4), ("4.1", a41)):
            img = Image.new("RGB", (W, 214), BG)
            d = ImageDraw.Draw(img)
            d.text((14, 90), name, fill=FG, font=font(30))
            for i, st in enumerate(auswahl):
                img.paste(quelle[st].convert("RGB").resize((150, 150), Image.LANCZOS), (90 + i * 156, 6))
                d.text((92 + i * 156, 160), WORT.get(st, st), fill=FG, font=font(18, False))
            x0 = 90 + len(auswahl) * 156 + 30
            d.text((x0, 168), "Ferntest", fill=GRAU, font=font(18, False))
            for i, st in enumerate(auswahl):
                klein = quelle[st].convert("RGB").resize((70, 70), Image.LANCZOS)
                img.paste(klein, (x0 + (i % 4) * 74, 6 + (i // 4) * 76))
            teile.append(img)
    return stapel(teile, V41 / "04_boegen" / "gesichter_v4_v41.jpg")


def haende_vergleich(cast):
    teile = [titel("Hände: Version 4 und Version 4.1", 42,
                   "V4: kleine schwarze 3D-Formen (wirkten aus der Entfernung wie Punkte). 4.1: gezeichnete Fäustlinge mit Daumen und "
                   "Fingern, immer zur Kamera gedreht, dazu die Form „halten“ zum Greifen.")]
    for sp in cast["grundcharaktere"][:2]:
        cid = sp["id"]
        h4 = [(p.stem.split("_", 3)[3], Image.open(p)) for p in sorted(ROH4.glob(f"{cid}_hand_*.png"))]
        h41 = [(p.stem.split("_", 3)[3], Image.open(p)) for p in sorted(ROH.glob(f"{cid}_hand_*.png"))]
        teile.append(titel(f"{sp['name']} – V4", 26))
        teile.append(zeile([im for _, im in h4], 280, 280, [HAND.get(t, t) for t, _ in h4], 8))
        teile.append(titel(f"{sp['name']} – 4.1", 26))
        teile.append(zeile([im for _, im in h41], 280, 280, [HAND.get(t, t) for t, _ in h41], 8))
    return stapel(teile, V41 / "04_boegen" / "haende_v4_v41.jpg")


def neu_in_41(cast):
    teile = [titel("Version 4.1 – was neu ist (Hausstil von V4 bleibt)", 44,
                   "Gesichter näher an den Originalen, 9 neue Ausdrücke, eigene Mimik je Figur, gezeichnete Hände, Gegenstände korrekt gehalten.")]
    g = Image.open(ROH / "gruppe_grundcharaktere.png").convert("RGB")
    teile.append(g.resize((W, g.height * W // g.width), Image.LANCZOS))
    neu = ["genervt", "stolz", "begeistert", "erleichtert", "beschaemt", "wuetend_stark", "schmollend", "zwinkernd", "besorgt"]
    for sp in cast["grundcharaktere"]:
        a41 = mimik(ROH, sp["id"])
        teile.append(titel(f"Neue Ausdrücke – {sp['name']}", 26))
        teile.append(zeile([a41[n] for n in neu], 200, 200, [WORT.get(n, n).replace("_", " ") for n in neu], 8, 18))
    return stapel(teile, V41 / "02_hausstil" / "neu_in_41.jpg")


if __name__ == "__main__":
    cast = json.loads((V41 / "03_figuren" / "besetzung.json").read_text(encoding="utf-8"))
    masse = json.loads((V4 / "04_boegen" / "masse.json").read_text(encoding="utf-8"))
    for sp in cast["grundcharaktere"]:
        print("BOGEN", bogen(sp, masse).name)
    print("BOGEN", gesichter_vergleich(cast).name)
    print("BOGEN", haende_vergleich(cast).name)
    print("BOGEN", neu_in_41(cast).name)
