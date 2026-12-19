#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v43_vergleich.py - Direktvergleich Version 4.2 gegen Version 4.3 mit Bewertungstabelle (10 Kriterien).

Aufruf (System-Python), nachdem Test 4.3 gerendert ist:
    python pipeline/tools/v43_vergleich.py

Ergebnis:
    charakterdesign_v4_3/07_vergleich/vergleich_42_43.jpg
    charakterdesign_v4_3/07_vergleich/bewertung.md
Enthaelt keine Standbilder der privaten Referenzvideos. Die Noten sind Schaetzungen nach Augenschein; gemessen ist,
was als gemessen bezeichnet ist (Werte in v43_noten.json und in den Pruefberichten).
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V42, V43 = ROOT / "charakterdesign_v4_2", ROOT / "charakterdesign_v4_3"
ZIEL = V43 / "07_vergleich"
BG, FG, GRAU = (250, 248, 244), (30, 26, 40), (105, 100, 115)
W = 1920
NOTEN = json.loads((Path(__file__).with_name("v43_noten.json")).read_text(encoding="utf-8"))
KRITERIEN = NOTEN["kriterien"]


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def _umbruch(text, f, breite):
    zeilen, cur = [], ""
    for w in text.split():
        probe = (cur + " " + w).strip()
        if ImageDraw.Draw(Image.new("RGB", (1, 1))).textlength(probe, font=f) > breite and cur:
            zeilen.append(cur)
            cur = w
        else:
            cur = probe
    return zeilen + ([cur] if cur else [])


def titel(text, groesse=34, unter=None):
    zeilen = _umbruch(unter, font(20, False), W - 48) if unter else []
    img = Image.new("RGB", (W, groesse + 26 + 26 * len(zeilen)), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 10), text, fill=FG, font=font(groesse))
    for i, z in enumerate(zeilen):
        d.text((24, groesse + 16 + 26 * i), z, fill=GRAU, font=font(20, False))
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
    zeile_h, sp0, sp = 54, 760, 330
    img = Image.new("RGB", (W, 120 + zeile_h * (len(KRITERIEN) + 1)), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 10), "Bewertung 1 bis 10 (Schätzung nach Augenschein, keine Messung)", fill=FG, font=font(34))
    d.text((24, 56), "10 = wie die Originale / professionelle Produktion. Begründung und Messwerte in bewertung.md.", fill=GRAU, font=font(21, False))
    y0 = 100
    for j, t in enumerate(["Kriterium", "Version 4.2", "Version 4.3"]):
        d.text((24 if j == 0 else sp0 + (j - 1) * sp + 70, y0 + 12), t, fill=FG, font=font(26))
    for i, k in enumerate(KRITERIEN):
        y = y0 + zeile_h * (i + 1)
        d.line([(24, y), (W - 24, y)], fill=(210, 205, 200), width=2)
        d.text((24, y + 13), k, fill=FG, font=font(26, k == "Gesamteindruck"))
        for j, v in enumerate(("V42", "V43")):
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
    b42 = V42 / "05_animationstest" / "bilder"
    b43 = V43 / "05_animationstest" / "bilder"
    z43 = json.loads((V43 / "05_animationstest" / "zeiten.json").read_text(encoding="utf-8"))
    B = NOTEN["bilder"]
    teile = [titel("Version 4.2 gegen Version 4.3", 46, "Gleiche Figuren, gleicher Hausstil. Verbessert: eigene Bewegungsstile, "
                   "natürlichere Abläufe, Glieder und Hände, lebendige Straße, Kamera.")]
    teile.append(titel("Gruppe: Schlussbild", 30, NOTEN["messung"]["gruppe"]))
    teile.append(reihe([bild(b42 / f"bild_{B['gruppe42']:04d}.png"), bild(b43 / f"bild_{B['gruppe43']:04d}.png")], 540, 960,
                       [f"4.2, Bild {B['gruppe42']}", f"4.3, Bild {B['gruppe43']}"]))
    teile.append(titel("Gespräch: Nah- und Zweier-Einstellung", 30, NOTEN["messung"]["nah"]))
    teile.append(reihe([bild(b42 / f"bild_{B['nah42']:04d}.png"), bild(b43 / f"bild_{B['nah43']:04d}.png")], 540, 960,
                       [f"4.2, Bild {B['nah42']}", f"4.3, Bild {B['nah43']}"]))
    teile.append(titel("Arme und Beine: verjüngt, Knie und Ellbogen erkennbar (je Figur links 4.1/4.2, rechts 4.3; leicht in den Knien)", 30, NOTEN["messung"]["glieder"]))
    gl = bild(V43 / "01_vorschau" / "glieder" / "glieder_41_43.png").convert("RGB")
    teile.append(gl.resize((W, round(gl.height * W / gl.width)), Image.LANCZOS))
    teile.append(titel("Hände: 10 Formen (6 aus 4.1/4.2, 4 neu: Winken, Daumen hoch, Zeigefinger, Greifen)", 30, NOTEN["messung"]["haende"]))
    nah = sorted((V43 / "01_vorschau" / "haende").glob("nah_*.png"))
    teile.append(reihe([bild(p) for p in nah], 178, 178, [p.stem.split("_", 2)[2] for p in nah], abstand=6))
    weit = [V43 / "01_vorschau" / "haende" / f"weit_{n}.png" for n in ("zeigefinger", "daumen", "winken")]
    teile.append(reihe([bild(p) for p in weit] + [bild(b43 / f"bild_{f:04d}.png") for f in B["haende43"]], 300, 533,
                       ["weit: Zeigefinger", "weit: Daumen", "weit: Winken"] + [f"Test, Bild {f}" for f in B["haende43"]]))
    teile.append(titel("Bewegungsstile im Test (je eigene Gangart und Haltung)", 30, NOTEN["messung"]["stile"]))
    teile.append(reihe([bild(b43 / f"bild_{f:04d}.png") for f in B["stile43"]], 360, 640, B["stile_text"]))
    teile.append(titel("Hinsetzen, Aufstehen, Greifen und Übergeben", 30, NOTEN["messung"]["ablaeufe"]))
    teile.append(reihe([bild(b43 / f"bild_{f:04d}.png") for f in B["ablaeufe43"]], 360, 640, B["ablaeufe_text"]))
    teile.append(titel("Lebendige Straße (Passanten, Tauben, Blätter, Wind)", 30, NOTEN["messung"]["leben"]))
    teile.append(reihe([bild(b43 / f"bild_{f:04d}.png") for f in B["leben43"]], 360, 640, B["leben_text"]))
    mitten = [(a + b) // 2 for _, a, b in z43["einstellungen"]]
    teile.append(titel(f"Alle {len(mitten)} Einstellungen des Tests 4.3 (je ein Bild aus der Mitte)", 30, NOTEN["messung"]["einstellungen"]))
    h = (len(mitten) + 1) // 2
    for von, bis in ((0, h), (h, len(mitten))):
        teile.append(reihe([bild(b43 / f"bild_{f:04d}.png") for f in mitten[von:bis]], 258, 459,
                           [f"{von + i + 1}: Bild {f}" for i, f in enumerate(mitten[von:bis])]))
    teile.append(tabelle())
    out = Image.new("RGB", (W, sum(t.height for t in teile) + 20), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    out.save(ZIEL / "vergleich_42_43.jpg", quality=85)
    md = ["# Vergleich Version 4.2 gegen Version 4.3", "",
          "Noten 1 bis 10, **Schätzung nach Augenschein** (Bilder beider Tests, Vorschauen und Messungen nebeneinander angesehen). "
          "10 hieße: wie die Originale / eine professionelle Produktion. Messwerte stehen jeweils dabei.", "",
          "| Kriterium | 4.2 | 4.3 | Begründung |", "|---|---|---|---|"]
    for i, k in enumerate(KRITERIEN):
        md.append(f"| {k} | {NOTEN['V42'][i]:g} | {NOTEN['V43'][i]:g} | {NOTEN['begruendung'][i]} |".replace(".5 |", ",5 |"))
    md += ["", "## Messwerte hinter den Noten", ""] + [f"- **{k}:** {v}" for k, v in NOTEN["messung"].items()]
    md += ["", "## Was 4.3 noch von den Originalen unterscheidet", ""] + [f"{i + 1}. {t}" for i, t in enumerate(NOTEN["abstand"])]
    md += ["", "Bild: `07_vergleich/vergleich_42_43.jpg`"]
    (ZIEL / "bewertung.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("VERGLEICH", ZIEL / "vergleich_42_43.jpg", out.size)


if __name__ == "__main__":
    main()
