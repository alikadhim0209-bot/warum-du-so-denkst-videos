#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v42_lauf_vergleich.py - Max' Lauf in 4.1 und 4.2 nebeneinander: Fusshoehe ueber der Zeit (gemessen) und Bildfolgen.

Aufruf (System-Python), nachdem 77_v42_laufmessung.py beide Laeufe gemessen hat und die 4.2-Bilder gerendert sind:
    python pipeline/tools/v42_lauf_vergleich.py

Eingaben: charakterdesign_v4_2/01_analyse/lauf41_messung.json (4.1, gleiche Messung), lauf42_messung_test.json (4.2),
v41_laufen_bildfolge.jpg (4.1, jedes Bild 49-81) und die gerenderten 4.2-Bilder.
Ergebnis: charakterdesign_v4_2/07_vergleich/lauf_41_42.jpg
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V42 = ROOT / "charakterdesign_v4_2"
AN = V42 / "01_analyse"
BG, FG, GRAU = (250, 248, 244), (30, 26, 40), (105, 100, 115)
FARBE = {"L": (214, 92, 60), "R": (60, 110, 200)}
W = 1920


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def kurve(m, titel, bilder_max=140, h=330):
    img = Image.new("RGB", (W, h), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 8), titel, fill=FG, font=font(26))
    x0, x1, y0, y1 = 90, W - 40, 60, h - 50
    r = m["reihe"]
    start = r["bild"][0]
    hmax = 160.0
    d.line([(x0, y1), (x1, y1)], fill=(160, 155, 150), width=2)
    for mm in (0, 50, 100, 150):
        y = y1 - (y1 - y0) * mm / hmax
        d.line([(x0 - 6, y), (x1, y)], fill=(225, 220, 214), width=1)
        d.text((24, y - 10), f"{mm} mm", fill=GRAU, font=font(16, False))
    for f in range(0, bilder_max + 1, 10):
        x = x0 + (x1 - x0) * f / bilder_max
        d.text((x - 8, y1 + 6), str(f), fill=GRAU, font=font(16, False))
    d.text((x1 - 340, y1 + 26), "Bilder seit Laufbeginn (30 pro Sekunde)", fill=GRAU, font=font(16, False))
    for s in "LR":
        pts = [(x0 + (x1 - x0) * (b - start) / bilder_max, y1 - (y1 - y0) * min(hmax, max(0.0, hh)) / hmax)
               for b, hh in zip(r["bild"], r[f"hoehe_{s}"]) if b - start <= bilder_max]
        d.line(pts, fill=FARBE[s], width=4)
        for k in m["kontakte"][s]:
            if 0 <= k - start <= bilder_max:
                x = x0 + (x1 - x0) * (k - start) / bilder_max
                d.ellipse([x - 6, y1 - 6, x + 6, y1 + 6], fill=FARBE[s])
    d.text((x1 - 420, 12), "rot = linker Fuss, blau = rechter Fuss, Punkt = Aufsetzen", fill=GRAU, font=font(16, False))
    return img


def werte(m41, m42):
    img = Image.new("RGB", (W, 300), BG)
    d = ImageDraw.Draw(img)
    zeilen = [("gemessen", "Version 4.1", "Version 4.2"),
              ("Schritte pro Sekunde", f"{m41['schritte_pro_s']:.2f}".replace(".", ","), f"{m42['schritte_pro_s']:.2f}".replace(".", ",")),
              ("Abstand zwischen zwei Fusswechseln", f"{m41['takt_bilder']:.0f} Bilder", f"{m42['takt_bilder']:.0f} Bilder"),
              ("kuerzester Abstand (beim Bremsen)", f"{m41['kleinster_abstand']} Bilder", f"{m42['kleinster_abstand']} Bilder"),
              ("Fuss beim Aufsetzen/Abheben (hoechstens)", f"{m41['fuss_v_aufsetzen_mm']:.0f} mm pro Bild", f"{m42['fuss_v_aufsetzen_mm']:.0f} mm pro Bild"),
              ("Bein am staerksten gestreckt", f"{m41['bein_streckung_max'] * 100:.1f} %", f"{m42['bein_streckung_max'] * 100:.1f} %"),
              ("Knie knickt rueckwaerts / klappt um", f"{m41['knie_rueckwaerts']} / {m41['knie_wechsel']}", f"{m42['knie_rueckwaerts']} / {m42['knie_wechsel']}")]
    for i, (a, b, c) in enumerate(zeilen):
        y = 10 + i * 40
        f_ = font(22, i == 0)
        d.text((24, y), a.replace("ae", "ä").replace("oe", "ö").replace("ue", "ü").replace("Fuss", "Fuß"), fill=FG, font=f_)
        d.text((760, y), b, fill=FG, font=f_)
        d.text((1160, y), c, fill=FG, font=f_)
    return img


def streifen(bilder, crop, hoehe=300, texte=None):
    ims = [Image.open(p).convert("RGB").crop(crop) for p in bilder]
    b = round(hoehe * ims[0].width / ims[0].height)
    out = Image.new("RGB", (W, hoehe + 26), BG)
    d = ImageDraw.Draw(out)
    n = min(len(ims), W // (b + 2))
    for i in range(n):
        out.paste(ims[i].resize((b, hoehe), Image.LANCZOS), (i * (b + 2), 0))
        if texte:
            d.text((i * (b + 2) + 4, hoehe + 4), texte[i], fill=GRAU, font=font(15, False))
    return out


def titel(t, unter=None, g=32):
    img = Image.new("RGB", (W, g + (40 if unter else 22)), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 8), t, fill=FG, font=font(g))
    if unter:
        d.text((24, g + 14), unter, fill=GRAU, font=font(19, False))
    return img


def main():
    m41 = json.loads((AN / "lauf41_messung.json").read_text(encoding="utf-8"))
    m42 = json.loads((AN / "lauf42_messung_test.json").read_text(encoding="utf-8"))
    zeiten = json.loads((V42 / "05_animationstest" / "zeiten.json").read_text(encoding="utf-8"))
    teile = [titel("Max rennt: Version 4.1 gegen Version 4.2", "Gemessen an der fertigen Figur (gleiche Messung für beide). "
                   "Wie es bei normaler Geschwindigkeit wirkt, zeigt nur das Video.", 40)]
    teile.append(kurve(m41, "4.1: alle 6 Bilder ein Fußwechsel, am Ende zwei Fußwechsel in 2 Bildern"))
    teile.append(kurve(m42, "4.2: alle 8 Bilder ein Fußwechsel, ruhiger Bremsschritt, Schließschritt nach 6 Bildern"))
    teile.append(werte(m41, m42))
    teile.append(titel("4.1: jedes Bild von 49 bis 81 (Ausschnitt aus der Analyse)", g=26))
    s41 = Image.open(AN / "v41_laufen_bildfolge.jpg").convert("RGB")
    teile.append(s41.resize((W, round(s41.height * W / s41.width)), Image.LANCZOS))
    B = V42 / "05_animationstest" / "bilder"
    k = zeiten["lauf"]["kontakte"]
    a = k[6]
    fr = list(range(a, a + 17))
    teile.append(titel(f"4.2: ein ganzer Doppelschritt, jedes Bild ({fr[0]}-{fr[-1]}, mitfahrende Kamera)", g=26))
    teile.append(streifen([B / f"bild_{f:04d}.png" for f in fr], (60, 520, 1020, 1900), 300, [str(f) for f in fr]))
    e = zeiten["ankunft_max"]
    fr = list(range(max(e - 12, zeiten["schnitte_bild"][4]), e + 5))      # nur Bilder der Dreier-Einstellung
    teile.append(titel(f"4.2: Abbremsen, jedes Bild ({fr[0]}-{fr[-1]}, Dreier-Einstellung)", g=26))
    teile.append(streifen([B / f"bild_{f:04d}.png" for f in fr], (560, 900, 1080, 1900), 300, [str(f) for f in fr]))
    out = Image.new("RGB", (W, sum(t.height for t in teile) + 10), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    ziel = V42 / "07_vergleich"
    ziel.mkdir(parents=True, exist_ok=True)
    out.save(ziel / "lauf_41_42.jpg", quality=86)
    print("LAUF-VERGLEICH", ziel / "lauf_41_42.jpg", out.size)


if __name__ == "__main__":
    main()
