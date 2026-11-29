#!/usr/bin/env python3
"""Storyboard-Bogen (Auftrag 10): ein Bild je Einstellung mit Beschriftung – aus der Ausgabe von skripte/12_geschichte_zu_storyboard.py.

    python werkzeuge/storyboard_bogen.py AUSGABEORDNER       ->  AUSGABEORDNER/storyboard.png

Je Kachel: Szene und Einstellung, Zeit, Groesse, Ziel, Kamerabewegung, der gesprochene Satz und – falls die Selbstkorrektur den
Ausschnitt geaendert hat – welcher Befund das ausgeloest hat.
"""
import json
import os
import sys
import textwrap

import cv2
import numpy as np

UMLAUTE = str.maketrans({"ä": "ae", "ö": "oe", "ü": "ue", "Ä": "Ae", "Ö": "Oe", "Ü": "Ue", "ß": "ss", "–": "-", "„": '"', "“": '"', "…": "..."})
BEWEGUNG = {"statisch": "statisch", "push_in": "Push-in", "schwenk": "Schwenk"}


def schreibe(img, text, x, y, groesse=0.42, farbe=(30, 30, 30), dick=1):
    cv2.putText(img, text.translate(UMLAUTE), (x, y), cv2.FONT_HERSHEY_SIMPLEX, groesse, farbe, dick, cv2.LINE_AA)


def main():
    aus = sys.argv[1]
    plan = json.load(open(os.path.join(aus, "plan.json"), encoding="utf-8"))
    bericht = json.load(open(os.path.join(aus, "bericht.json"), encoding="utf-8"))
    korr = {}
    for k in bericht.get("korrekturen", []):
        korr.setdefault((k["szene"], k["einstellung"]), []).append(f"R{k['runde']}: {k['befund']}")
    kw, kh, tx = 216, 384, 92
    reihen = []
    for sp in plan["szenen"]:
        kacheln = []
        for e in sp["einstellungen"]:
            pfad = os.path.join(aus, "storyboard", f"{sp['id']}_E{e['nr']:02d}.png")
            bild = cv2.imread(pfad)
            bild = cv2.resize(bild, (kw, kh), interpolation=cv2.INTER_AREA) if bild is not None else np.full((kh, kw, 3), 200, np.uint8)
            feld = np.full((tx, kw, 3), 255, np.uint8)
            schreibe(feld, f"{sp['id']} E{e['nr']}  {(e['bild0'] - 1) / plan['fps']:.1f}-{e['bild1'] / plan['fps']:.1f} s", 4, 14, 0.42, (0, 0, 0), 1)
            schreibe(feld, f"{e['groesse']} / {e['ziel']} / {BEWEGUNG[e['bewegung']]}", 4, 30)
            satz = next(u["text"] for u in sp["untertitel"] if u["bild0"] <= e["bild0"] <= u["bild1"])
            for i, zeile in enumerate(textwrap.wrap(satz.translate(UMLAUTE), 34)[:3]):
                schreibe(feld, zeile, 4, 46 + 13 * i, 0.36, (70, 70, 70))
            if (sp["id"], e["nr"]) in korr:
                schreibe(feld, "korrigiert: " + ", ".join(korr[(sp["id"], e["nr"])])[:40], 4, 88, 0.34, (20, 20, 180))
            kacheln.append(np.vstack([bild, feld]))
        kopf = np.full((26, len(kacheln) * (kw + 6), 3), 235, np.uint8)
        schreibe(kopf, f"{sp['id']}  {sp['ort']}  (Uebergang: {sp['uebergang_rein']})", 6, 18, 0.5, (0, 0, 0), 1)
        reihe = np.hstack([np.pad(k, ((0, 0), (0, 6), (0, 0)), constant_values=255) for k in kacheln])
        reihen.append(np.vstack([kopf, reihe]))
    breite = max(r.shape[1] for r in reihen)
    reihen = [np.pad(r, ((0, 10), (0, breite - r.shape[1]), (0, 0)), constant_values=255) for r in reihen]
    titel = np.full((58, breite, 3), 255, np.uint8)
    k = plan["kennzahlen"]
    schreibe(titel, f"Storyboard {plan.get('titel')} - Stil {plan['stil']} - {k['einstellungen']} Einstellungen, {k['dauer_s']} s", 6, 22, 0.6, (0, 0, 0), 2)
    schreibe(titel, f"Kamera ist {k['anteile_ist']} / Stil {k['anteile_soll']} - Videoanalyse: {bericht.get('ergebnis')} - Korrekturen: {len(bericht.get('korrekturen', []))}", 6, 46, 0.4)
    ziel = os.path.join(aus, "storyboard.png")
    cv2.imwrite(ziel, np.vstack([titel] + reihen))
    print("STORYBOARD", ziel)
    return 0


if __name__ == "__main__":
    sys.exit(main())
