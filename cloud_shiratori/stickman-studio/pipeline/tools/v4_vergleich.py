#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v4_vergleich.py - Direktvergleich: die sechs Originalvideos neben Charakterdesign Version 1, 2, 3 und 4, dazu die
Bewertungstabelle (1 bis 10 je Kriterium).

Aufruf (System-Python), nachdem Boegen und Produktionstest v4 gerendert sind:
    python pipeline/tools/v4_vergleich.py

Ergebnis:
    charakterdesign_v4/07_vergleich/vergleich_v1_bis_v4.jpg   Bildvergleich mit Tabelle (nur fuer Ali: enthaelt
                                                              Standbilder der privaten Referenzvideos)
    charakterdesign_v4/07_vergleich/bewertung.md              Tabelle und Begruendung als Text
Die Noten sind Schaetzungen nach Augenschein (keine Messung); gemessen sind nur die Proportionen.
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

V4 = ROOT / "charakterdesign_v4"
ZIEL = V4 / "07_vergleich"
AN = ROOT / "references" / "analysis"
BG, FG, GRAU = (250, 248, 244), (30, 26, 40), (105, 100, 115)
W = 1920
REF = [("R1 Raumstation", "R1_raumstation", 12), ("R2 Western", "R2_western", 7), ("R3 Eisenbahn", "R3_eisenbahn", 46),
       ("R4 Krug", "R4_krug", 7), ("R5 Japan-Job", "R5_japan_job", 17), ("R6 Dashcam", "R6_dashcam", 13)]
MIMIK = ["01_neutral", "02_gluecklich", "04_wuetend", "06_ueberrascht", "03_traurig", "09_lachend"]
MIMIK_TEXT = ["neutral", "glücklich", "wütend", "überrascht", "traurig", "lachend"]

KRITERIEN = ["Gesicht", "Kopfform", "Körperproportionen", "Konturen", "Farben", "Charakterwirkung", "Animation",
             "Ähnlichkeit mit den Originalen"]
# Noten 1-10 (Schaetzung nach Augenschein, Begruendung in bewertung.md)
NOTEN = {
    "Version 1": [4, 3, 4, 3, 5, 3, 3, 3],
    "Version 2": [5, 4, 5, 4, 5, 4, 4, 4],
    "Version 3": [6, 6, 5, 7, 6, 5, 6, 6],
    "Version 4": [7, 7, 7, 7, 7, 8, 7, 7],
}
GRUND = {
    "Gesicht": ("V1/V2: einfache Punkte und Striche auf einer glänzenden Kugel. V3: flach gezeichnet, 12 Ausdrücke. "
                "V4: bewegliche Brauen (heben, kippen), mehr Augen- und Mundformen, eigene Merkmale je Figur "
                "(Sommersprossen, Brille, Schnurrbart, Falten, Wimpern). Originale: noch größere, frechere Augen und Münder."),
    "Kopfform": ("V1/V2: glänzende 3D-Kugel mit Verlauf. V3: gezeichnete Scheibe mit wackliger Kontur. "
                 "V4: eigene Kopfform je Figur (eckiger Chef, unten flacher), flaches Schattenband statt Kugelschatten."),
    "Körperproportionen": ("V1-V3: ein Körperbau für alle. V4: gemessene Spannweite der Originale umgesetzt "
                           "(Kopf 30-35 % der Höhe, Beine 16-40 %), jede Figur mit eigenem Körperbau."),
    "Konturen": ("V1/V2: dünne, gleichmäßige Linien. V3/V4: Stiftdruck mit wechselnder Stärke an Kopf und Rumpf. "
                 "Noch abweichend: Arme und Beine sind gleich dicke Röhren, in den Originalen leicht unregelmäßig."),
    "Farben": ("V1/V2: Verläufe und Glanz. V3: flache Farben. V4: flache Farben mit einer gezeichneten Schattenseite, "
               "Karo- und Streifenstoffe, kräftigere Kleidung wie in den Originalen."),
    "Charakterwirkung": ("V1: eine einzige Figur. V2/V3: Figuren unterscheiden sich vor allem durch Kleidung. "
                         "V4: vier Persönlichkeiten an Umriss, Frisur, Haltung und Requisit erkennbar."),
    "Animation": ("V1: Technikprobe. V2: Dialog mit einfachen Gesten. V3: Gehen mit festen Füßen, Umdrehen, Blick. "
                  "V4 zusätzlich: Rennen mit Flugphase und Bremsen, Handformen, Übergabe von Hand zu Hand, gleitende Brauen, "
                  "Lidschlag mit Zwischenbildern, Lippen nach Lautstärke. Schwächen: einige Gesten in der Totalen klein, "
                  "Lippen folgen der Lautstärke, nicht jedem einzelnen Laut."),
    "Ähnlichkeit mit den Originalen": ("V4 kommt am nächsten (Kopf, Linien, Proportionen, Typen). Abstand bleibt bei "
                                       "Händen, Gliedmaßen-Linien, Augengröße und dem Detailreichtum der Welt."),
}


def font(size, bold=True):
    for name in (("arialbd.ttf", "arial.ttf") if bold else ("arial.ttf",)):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def reihe(bilder, breite, hoehe, beschriftung=None, abstand=4):
    n = len(bilder)
    img = Image.new("RGB", (W, hoehe + (34 if beschriftung else 0)), BG)
    d = ImageDraw.Draw(img)
    x0 = (W - (breite + abstand) * n + abstand) // 2
    for i, im in enumerate(bilder):
        im = im.convert("RGB")
        r = max(breite / im.width, hoehe / im.height)
        im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
        l, t = (im.width - breite) // 2, (im.height - hoehe) // 2
        img.paste(im.crop((l, t, l + breite, t + hoehe)), (x0 + i * (breite + abstand), 0))
        if beschriftung:
            d.text((x0 + i * (breite + abstand) + 6, hoehe + 6), beschriftung[i], fill=FG, font=font(21, False))
    return img


def titel(text, groesse=34, unter=None):
    img = Image.new("RGB", (W, groesse + (44 if unter else 28)), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 10), text, fill=FG, font=font(groesse))
    if unter:
        d.text((24, groesse + 16), unter, fill=GRAU, font=font(21, False))
    return img


def video_bild(pfad, sekunde):
    dauer = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(pfad)],
                                 capture_output=True, text=True).stdout.strip() or 0)
    sekunde = max(0.0, min(sekunde, dauer - 0.2))          # nie hinter das Ende des Videos greifen
    tmp = ZIEL / "_tmp.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(sekunde), "-i", str(pfad), "-frames:v", "1", str(tmp)], check=True)
    im = Image.open(tmp).copy()
    tmp.unlink()
    return im


def v1_kacheln():
    """Bogen Version 1: Ansichten (3 x 2 Kacheln) und Mimik (5 x 2 Kacheln)."""
    a = Image.open(ROOT / "docs" / "bilder" / "bogen_ansichten_basis_tag_mittag.jpg").convert("RGB")
    tw, th = a.width // 3, a.height // 2
    ansichten = [a.crop((i * tw, 0, (i + 1) * tw, th)) for i in range(3)]
    m = Image.open(ROOT / "docs" / "bilder" / "bogen_mimik_basis.jpg").convert("RGB")
    mw, mh = m.width // 5, m.height // 2
    gesichter = [m.crop((c * mw, r * mh, (c + 1) * mw, (r + 1) * mh)) for r in range(2) for c in range(5)]   # ganze Kachel, Mitte wird gezeigt
    return ansichten, gesichter


def tabelle():
    """Bewertungstabelle als Bild."""
    zeile_h, sp0, sp = 58, 470, 300
    img = Image.new("RGB", (W, 110 + zeile_h * (len(KRITERIEN) + 2)), BG)
    d = ImageDraw.Draw(img)
    d.text((24, 10), "Bewertung 1 bis 10 (Schätzung nach Augenschein, keine Messung)", fill=FG, font=font(34))
    d.text((24, 56), "10 = nicht von den Originalen zu unterscheiden. Begründung je Kriterium in bewertung.md.", fill=GRAU,
           font=font(21, False))
    y0 = 100
    kopf = ["Kriterium"] + list(NOTEN)
    for j, t in enumerate(kopf):
        x = 24 if j == 0 else sp0 + (j - 1) * sp
        d.text((x + (0 if j == 0 else 100), y0 + 14), t, fill=FG, font=font(26))
    for i, k in enumerate(KRITERIEN + ["Durchschnitt"]):
        y = y0 + zeile_h * (i + 1)
        d.line([(24, y), (W - 24, y)], fill=(210, 205, 200), width=2)
        d.text((24, y + 14), k, fill=FG, font=font(26, i == len(KRITERIEN)))
        for j, (v, noten) in enumerate(NOTEN.items()):
            n = noten[i] if i < len(KRITERIEN) else round(sum(noten) / len(noten), 1)
            t = (max(0.0, min(1.0, (n - 2) / 7)))
            farbe = (int(225 - 120 * t), int(120 + 95 * t), int(110 + 30 * t))
            x = sp0 + j * sp
            d.rounded_rectangle([x + 60, y + 8, x + 230, y + zeile_h - 8], radius=10, fill=farbe)
            txt = f"{n:g}" if isinstance(n, float) else str(n)
            w = d.textlength(txt, font=font(28))
            d.text((x + 145 - w / 2, y + 12), txt, fill=(255, 255, 255), font=font(28))
    return img


def main():
    ZIEL.mkdir(parents=True, exist_ok=True)
    teile = [titel("Vergleich: die sechs Originalvideos und Charakterdesign Version 1 bis 4", 44,
                   "Nur für Ali – enthält Standbilder der privaten Referenzvideos. Nicht veröffentlichen.")]
    teile.append(titel("Originale: Gesichter (vergrößerte Ausschnitte direkt aus den Videos)", 30))
    g = Image.open(AN / "_figuren3" / "gesichter.jpg")
    teile.append(g.resize((W, g.height * W // g.width), Image.LANCZOS))
    teile.append(titel("Originale: Figuren in ihrer Welt (je ein Standbild)", 30))
    teile.append(reihe([Image.open(AN / k / "stills" / f"s_{s:04d}.jpg") for _, k, s in REF], 300, 533, [t for t, _, _ in REF]))

    ans1, ges1 = v1_kacheln()
    tp = ROOT / "productions" / "_technikprobe" / "ausgabe" / "technikprobe.mp4"
    v2mp4 = ROOT / "productions" / "_charaktertest_v2" / "ausgabe" / "charaktertest_v2.mp4"
    v3b = ROOT / "productions" / "_charaktertest_v3" / "render" / "bilder"
    v4b = V4 / "05_animationstest" / "bilder"
    roh2, roh3, roh4 = ROOT / "docs" / "bilder" / "v2" / "roh", ROOT / "docs" / "bilder" / "v3" / "roh", V4 / "04_boegen" / "roh"
    versionen = [
        ("Version 1 (Technikprobe, glänzende Kugelköpfe)",
         ans1 + [Image.open(ROOT / "docs" / "bilder" / "technikprobe_bild.png"), video_bild(tp, 1.5), video_bild(tp, 3.2)],
         ["vorn", "3/4", "Seite", "Technikprobe", "Technikprobe", "Technikprobe"], ges1[:6], ["Mimik v1"] * 6),
        ("Version 2 (drei Varianten, Dialogtest)",
         [Image.open(roh2 / f"{x}_ansicht_1_vorn.png") for x in "ABC"] + [video_bild(v2mp4, s) for s in (2.0, 6.5, 10.0)],
         ["Variante A", "Variante B", "Variante C", "Dialogtest", "Dialogtest", "Dialogtest"],
         [Image.open(roh2 / f"A_mimik_{m}.png") for m in MIMIK], MIMIK_TEXT),
        ("Version 3 (gezeichneter Kopf, drei Varianten)",
         [Image.open(roh3 / f"{x}_ansicht_1_vorn.png") for x in "123"] + [Image.open(v3b / f"bild_{f:04d}.png") for f in (100, 165, 290)],
         ["Variante 1", "Variante 2", "Variante 3", "Straßentest", "Straßentest", "Straßentest"],
         [Image.open(roh3 / f"1_mimik_{m}.png") for m in MIMIK], MIMIK_TEXT),
        ("Version 4 (Hausstil, vier Grundcharaktere)",
         [Image.open(roh4 / f"{c}_ansicht_1_vorn.png") for c in ("max", "lea", "brandt", "gerda")] +
         [Image.open(v4b / f"bild_{f:04d}.png") for f in (160, 343)],
         ["Max", "Lea", "Herr Brandt", "Oma Gerda", "Produktionstest", "Produktionstest"],
         [Image.open(roh4 / f"max_mimik_{m}.png") for m in MIMIK[:3]] + [Image.open(roh4 / f"gerda_mimik_{m}.png") for m in MIMIK[3:]],
         ["Max neutral", "Max glücklich", "Max wütend", "Gerda überrascht", "Gerda traurig", "Gerda lachend"]),
    ]
    for name, figuren, ft, gesichter, gt in versionen:
        teile.append(titel(name, 32))
        teile.append(reihe(figuren, 300, 533, ft))
        teile.append(reihe(gesichter, 300, 300, gt))
    teile.append(tabelle())
    H = sum(t.height for t in teile) + 20
    out = Image.new("RGB", (W, H), BG)
    y = 0
    for t in teile:
        out.paste(t, (0, y))
        y += t.height
    bild = ZIEL / "vergleich_v1_bis_v4.jpg"
    out.save(bild, quality=86)
    md = ["# Vergleich Version 1 bis 4 mit den Originalen", "",
          "Noten 1 bis 10, **Schätzung nach Augenschein** (Bögen, Testvideos und Originale nebeneinander angesehen). "
          "Gemessen sind nur die Körperproportionen (siehe `04_boegen/masse.json` und `01_analyse/analyse.md`). "
          "10 hieße: nicht von den Originalen zu unterscheiden.", "",
          "| Kriterium | V1 | V2 | V3 | V4 |", "|---|---|---|---|---|"]
    for i, k in enumerate(KRITERIEN):
        md.append(f"| {k} | " + " | ".join(str(n[i]) for n in NOTEN.values()) + " |")
    md.append("| **Durchschnitt** | " + " | ".join(f"{sum(n) / len(n):.1f}".replace(".", ",") for n in NOTEN.values()) + " |")
    md += ["", "## Begründung je Kriterium", ""] + [f"- **{k}:** {GRUND[k]}" for k in KRITERIEN]
    md += ["", "## Was Version 4 noch von den Originalen unterscheidet", "",
           "1. **Hände:** fünf Handformen, aber klein und in der Totalen kaum lesbar; die Originale zeigen öfter deutliche Fäustlinge mit Daumen.",
           "2. **Arme und Beine:** gleich dicke Linien; in den Originalen leicht unregelmäßig und an Knien und Ellbogen weicher gebogen.",
           "3. **Augen und Münder:** in den Originalen oft größer und übertriebener (weit aufgerissene Augen, sehr große Münder).",
           "4. **Welt:** die Straße ist einfacher als die Welten der Originale (weniger Details, weniger Tiefe).",
           "5. **Lippen:** folgen der Lautstärke der Stimme (Mund auf und zu im richtigen Moment), nicht jedem einzelnen Laut.",
           "6. **Ton:** Ich kann Ton nicht hören. Gemessen sind Lautheit und Spitzen, nicht ob die Stimmen natürlich klingen.",
           "", f"Bild: `{bild.relative_to(ROOT).as_posix()}`"]
    (ZIEL / "bewertung.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    print("VERGLEICH", bild, out.size)


if __name__ == "__main__":
    main()
