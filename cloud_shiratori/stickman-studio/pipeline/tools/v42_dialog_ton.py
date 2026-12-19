#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v42_dialog_ton.py - Stimmen und Mundbilder fuer den Produktionstest Version 4.2 ("Der Schluessel").

Aufruf (System-Python):
    python pipeline/tools/v42_dialog_ton.py [--ohne-stimme] [--nur 3,5] [--seeds 11,111,211] [--nur-mund]

Hinweis: Chatterbox spricht "hab" als "habe" - deshalb steht im Text "habe" (Text und Ton gleich).
Benutzt das Verfahren aus v41_dialog_ton.py UNVERAENDERT (die Datei selbst wird nicht geaendert):
je Satz mehrere Fassungen mit Chatterbox, Auswahl der wortgenauen Fassung per Whisper, Tonhoehe zur Figur
(Klangfarbe bleibt), Mund nach Lautstaerke und Silbenkernen. Neu sind nur die Saetze und der Ausgabeordner.
Ergebnis in charakterdesign_v4_2/05_animationstest/ton/: dialog.wav, dialog.json, mund.json, auswahl.json.
Hinweis: Claude kann Ton nicht hoeren. Gemessen werden Tonhoehe, Lautheit und Erkennung, nicht der Klangeindruck.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import v41_dialog_ton as v41  # noqa: E402
from studio.config import ROOT  # noqa: E402

TON = ROOT / "charakterdesign_v4_2" / "05_animationstest" / "ton"
ZEILEN = [
    {"nr": 1, "sprecher": "brandt", "text": "Wo ist nur mein Schlüssel?", "pause_vor": 2.90, "ausdruck": 0.55},
    {"nr": 2, "sprecher": "lea", "text": "In der anderen Tasche?", "pause_vor": 0.45, "ausdruck": 0.35},
    {"nr": 3, "sprecher": "brandt", "text": "Da habe ich schon geschaut!", "pause_vor": 0.40, "ausdruck": 0.70},
    {"nr": 4, "sprecher": "max", "text": "Herr Brandt! Ich habe ihn gefunden!", "pause_vor": 2.10, "ausdruck": 0.80},
    {"nr": 5, "sprecher": "gerda", "text": "Gefunden? Ich habe ihn dir gezeigt!", "pause_vor": 0.55, "ausdruck": 0.65},
    {"nr": 6, "sprecher": "max", "text": "Na gut, wir beide.", "pause_vor": 0.50, "ausdruck": 0.45},
    {"nr": 7, "sprecher": "lea", "text": "Was für ein Team.", "pause_vor": 0.45, "ausdruck": 0.35},
    {"nr": 8, "sprecher": "brandt", "text": "Dann gibt's heute Kuchen für alle!", "pause_vor": 1.90, "ausdruck": 0.70},
    {"nr": 9, "sprecher": "gerda", "text": "Aber mit Sahne!", "pause_vor": 0.35, "ausdruck": 0.70},
]
NACHLAUF = 3.20

v41.TON = TON
v41.ZEILEN = ZEILEN
v41.NACHLAUF = NACHLAUF
v41.ZIEL_HZ = {**v41.ZIEL_HZ, "brandt": 120.0}     # wie in 4.1 erreicht (122/127 Hz); 108 Hz ergab zu tiefe oder abgeschnittene Fassungen


def mindestens_zwei(formen):
    """Jede Mundform steht mindestens 2 Bilder. Arbeitet auf Abschnitten (Form, Laenge) statt Bild fuer Bild, damit
    nichts kaskadiert (Fehler in 4.1) und nichts hin- und herspringt:
    - A-B-A mit B nur 1 Bild: wird ein einziger A-Abschnitt (kein Zucken).
    - sonst wird ein 1-Bild-Abschnitt mit dem FOLGENDEN zusammengelegt (der Mund nimmt die naechste Form 1 Bild frueher,
      so beginnt eine Silbe nie zu spaet); am Ende mit dem vorigen."""
    seg = []
    for m in formen:
        if seg and seg[-1][0] == m:
            seg[-1][1] += 1
        else:
            seg.append([m, 1])
    i = 0
    while i < len(seg):
        if seg[i][1] >= 2 or len(seg) == 1:
            i += 1
            continue
        if 0 < i < len(seg) - 1 and seg[i - 1][0] == seg[i + 1][0]:
            seg[i - 1][1] += seg[i][1] + seg[i + 1][1]
            del seg[i:i + 2]
            i = max(0, i - 1)
        elif i < len(seg) - 1:
            seg[i + 1][1] += seg[i][1]
            del seg[i]
            i = max(0, i - 1)
        else:
            seg[i - 1][1] += seg[i][1]
            del seg[i]
            i = max(0, i - 1)
    out = []
    for m, n in seg:
        out += [m] * n
    return out


def mund_neu():
    """Mundspur neu berechnen - wie in v41_dialog_ton.main(), aber mit KORRIGIERTER Glaettung.

    Fehler in 4.1 (gefunden in 4.2): Die Glaettung sollte einzelne Ein-Bild-Formen entfernen, arbeitete aber auf ihrem
    eigenen Ergebnis weiter. Wechselte die Mundform am Satzanfang in jedem Bild, wurden so mehrere Bilder nacheinander
    geloescht - der Mund oeffnete bis zu 3 Bilder zu spaet (z. B. "Aber mit Sahne!"). Jetzt:
    jede Form steht mindestens 2 Bilder (mindestens_zwei): A-B-A wird A, sonst nimmt der Mund die naechste Form ein
    Bild frueher. (Ein erster Versuch in 4.2 mit zwei Durchgaengen ueber die Bildliste liess abwechselnde Formen
    offen-klein-offen-klein stehen - der Mund flackerte; die Videopruefung fand es.)
    Mund weiterhin 1 Bild vor dem Ton, Vokale auf den Silbenkernen (laute_nach_energie aus 4.1)."""
    import json
    import numpy as np
    dialog = json.loads((TON / "dialog.json").read_text(encoding="utf-8"))
    mj = json.loads((TON / "mund.json").read_text(encoding="utf-8"))
    fps = v41.FPS
    zeilen = dialog["zeilen"]
    neu = {}
    for sp, ruhe in v41.RUHE.items():
        energie = mj["energie_db"][sp]
        n_bilder = len(energie) - 1
        lz = [z for z in zeilen if z["sprecher"] == sp]
        laute = sorted((v for z in lz for v in v41.laute_nach_energie(z["woerter"], energie)), key=lambda v: v["t"])
        formen = [ruhe] * (n_bilder + 2)
        for z in lz:
            e_zeile = [energie[f] for f in range(1, n_bilder + 1) if z["start"] <= (f - 1) / fps <= z["ende"]]
            p95 = float(np.percentile(e_zeile, 95)) if e_zeile else -20.0
            for f in range(1, n_bilder + 1):
                tt = f / fps                                   # Mund 1 Bild voraus
                if not (z["start"] - 0.02 <= tt <= z["ende"] + 0.02):
                    continue
                aktiv = [v for v in laute if v["t"] <= tt]
                laut = aktiv[-1]["laut"] if aktiv else "X"
                e = energie[min(n_bilder, f + 1)]
                lvl = max(0.0, min(1.0, (e - (p95 - 26.0)) / 20.0))
                formen[f] = v41.form_fuer(laut, lvl, ruhe) if laut != "X" or lvl > 0.35 else ruhe
        b = mindestens_zwei(formen)
        neu[sp] = [{"bild": f, "mund": b[f]} for f in range(1, n_bilder + 1) if f == 1 or b[f] != b[f - 1]]
    mj["mund"] = neu
    mj["hinweis"] = ("Bild 1 = 0 s; Mund 1 Bild vor dem Ton; Vokale auf Silbenkernen; Glaettung korrigiert in 4.2 "
                     "(A-B-A entfernt, Ein-Bild-Formen zusammengelegt, nicht mehr kaskadierend)")
    (TON / "mund.json").write_text(json.dumps(mj, ensure_ascii=False), encoding="utf-8")
    print("MUND NEU", {sp: len(v) for sp, v in neu.items()})


if __name__ == "__main__":
    if "--nur-mund" in sys.argv:          # nur die Mundspur neu (Ton und Zeiten bleiben genau gleich)
        mund_neu()
    else:
        v41.main()
        mund_neu()
