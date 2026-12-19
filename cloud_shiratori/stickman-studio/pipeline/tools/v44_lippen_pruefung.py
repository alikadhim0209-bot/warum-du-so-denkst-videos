#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v44_lippen_pruefung.py - prueft die Lippensynchronitaet des Produktionstests Version 4.4 gegen den Ton (Kopie von
v42_lippen_pruefung.py mit eigenen Pfaden; die 4.2-Datei bleibt unveraendert).

Aufruf (System-Python), nachdem 82_v44_test.py die Szene gebaut hat:
    python pipeline/tools/v44_lippen_pruefung.py

Vergleicht je Sprecher Bild fuer Bild, wie weit der Mund in der fertigen Szene offen ist (mund_ist.json, aus Blender
ausgelesen), mit der Lautstaerke seiner Stimme (mund.json aus v44_dialog_ton.py):
- Korrelation (wie gut Oeffnen und Schliessen der Lautstaerke folgen) und der beste Versatz in Bildern.
- Mund in Sprechpausen: wie oft der Mund weit offen ist, obwohl die Figur nicht spricht.
- Mundwechsel pro Sekunde waehrend des Sprechens.
Was diese Pruefung NICHT kann: beurteilen, ob die Mundform zum Laut passt (dafuer braeuchte es eine Lauterkennung).
"""
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio.config import ROOT  # noqa: E402

BASE = ROOT / "charakterdesign_v4_4" / "05_animationstest"
OFFENHEIT = {"linie": 0.0, "kurz": 0.0, "mbp": 0.0, "laecheln": 0.05, "schief": 0.05, "wellig": 0.05, "traurig": 0.05,
             "kringel": 0.05, "fv": 0.15, "grinsen": 0.25, "feixen": 0.25, "zaehne": 0.25, "zaehne_leicht": 0.3,
             "o_klein": 0.4, "l": 0.45, "oval": 0.55, "rund": 0.6, "zunge": 0.5, "offen": 0.75, "lachen": 0.9,
             "offen_gross": 1.0, "schrei": 1.0, "grinsen_breit": 0.35, "laecheln_breit": 0.05, "zaehne_wut": 0.25,
             "schmollen": 0.05, "verkniffen": 0.0}


def main():
    ton = json.loads((BASE / "ton" / "mund.json").read_text(encoding="utf-8"))
    dialog = json.loads((BASE / "ton" / "dialog.json").read_text(encoding="utf-8"))
    ist = json.loads((BASE / "mund_ist.json").read_text(encoding="utf-8"))
    fps = ton["fps"]
    erg, zeilen_md = {}, []
    for sp, energie in ton["energie_db"].items():
        mund = ist[sp]
        n = min(len(energie), len(mund))
        e = np.array(energie[:n], dtype=float)
        o = np.array([OFFENHEIT.get(m, 0.3) for m in mund[:n]], dtype=float)
        sprechen = np.zeros(n, bool)
        for z in dialog["zeilen"]:
            if z["sprecher"] != sp:
                continue
            a, b = int(z["start"] * fps) + 1, int(z["ende"] * fps) + 2
            sprechen[max(1, a):min(n, b)] = True
        if not sprechen.any():
            continue
        p95 = np.percentile(e[sprechen], 95)
        en = np.clip((e - (p95 - 30.0)) / 30.0, 0, 1)
        idx = np.where(sprechen)[0]
        beste = None
        for lag in range(-4, 5):
            j = idx + lag
            j = j[(j >= 0) & (j < n)]
            k = j - lag
            if len(j) < 10 or np.std(o[j]) == 0 or np.std(en[k]) == 0:
                continue
            r = float(np.corrcoef(o[j], en[k])[0, 1])
            if beste is None or r > beste[1]:
                beste = (lag, r)
        r0 = float(np.corrcoef(o[idx], en[idx])[0, 1]) if np.std(o[idx]) > 0 else 0.0
        still = ~sprechen
        still[:1] = False
        offen_still = [int(f) for f in np.where(still & (o >= 0.5))[0]]
        wechsel = sum(1 for f in idx[1:] if mund[f] != mund[f - 1])
        dauer_s = len(idx) / fps
        erg[sp] = {"korrelation_ohne_versatz": round(r0, 3), "bester_versatz_bilder": beste[0] if beste else None,
                   "korrelation_bei_bestem_versatz": round(beste[1], 3) if beste else None,
                   "sprechbilder": int(len(idx)), "mundwechsel_pro_sekunde": round(wechsel / max(dauer_s, 0.01), 1),
                   "offen_obwohl_still_bilder": len(offen_still), "offen_obwohl_still_erste": offen_still[:12]}
        ok = r0 >= 0.5 and beste and abs(beste[0]) <= 1
        zeilen_md.append(f"| {sp} | {r0:.2f} | {beste[0] if beste else '-'} ({beste[1]:.2f}) | {len(idx)} | {erg[sp]['mundwechsel_pro_sekunde']} | "
                         f"{len(offen_still)} | {'in Ordnung' if ok else 'pruefen'} |")
    # je Satz: Korrelation beim geplanten Vorlauf (Mund 1 Bild vor dem Ton) und ohne Versatz
    saetze = []
    for z in dialog["zeilen"]:
        sp = z["sprecher"]
        energie, mund = ton["energie_db"][sp], ist[sp]
        n = min(len(energie), len(mund))
        e = np.array(energie[:n], dtype=float)
        o = np.array([OFFENHEIT.get(m, 0.3) for m in mund[:n]], dtype=float)
        idx = np.arange(int(z["start"] * fps) + 1, min(n - 1, int(z["ende"] * fps) + 2))
        p95 = np.percentile(e[idx], 95)
        en = np.clip((e - (p95 - 30.0)) / 30.0, 0, 1)
        r = {lag: float(np.corrcoef(o[idx + lag], en[idx])[0, 1]) for lag in (-1, 0)}
        saetze.append(f"| {z['nr']} | {sp} | {z['erkannt']} | {r[-1]:.2f} | {r[0]:.2f} |")
    md = ["# Lippenpruefung Produktionstest Version 4.4", "",
          "Verglichen wird Bild fuer Bild, wie weit der Mund offen ist, mit der Lautstaerke der eigenen Stimme.",
          "Korrelation 1,0 = Mund folgt der Lautstaerke perfekt, 0 = gar nicht. Ziel: mindestens 0,5 und bester Versatz 0 oder 1 Bild.",
          "", "| Sprecher | Korrelation | bester Versatz (Bilder) | Sprechbilder | Mundwechsel/s | weit offen ohne Ton (Bilder) | Ergebnis |",
          "|---|---|---|---|---|---|---|"] + zeilen_md + [
          "", "Je Satz (Versatz -1 = Mund ein Bild vor dem Ton, so ist es geplant, weil das Auge den Mund etwas frueher erwartet):", "",
          "| Nr. | Sprecher | erkannter Text | Korrelation (Mund 1 Bild voraus) | Korrelation (ohne Versatz) |", "|---|---|---|---|---|"] + saetze + [
          "", "Weit offen ohne Ton: gewollte Gesichtsausdruecke (Schreck, Lachen) zaehlen hier mit; die Bildnummern stehen in der JSON-Datei.",
          "Nicht pruefbar: ob die einzelne Mundform zum Laut passt (keine Lauterkennung), und wie es klingt (nicht hoerbar)."]
    ziel = ROOT / "charakterdesign_v4_4" / "06_pruefung"
    ziel.mkdir(parents=True, exist_ok=True)
    (ziel / "lippen_pruefung.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    (ziel / "lippen_pruefung.json").write_text(json.dumps(erg, indent=1, ensure_ascii=False), encoding="utf-8")
    for sp, v in erg.items():
        print("LIPPEN", sp, v)


if __name__ == "__main__":
    main()
