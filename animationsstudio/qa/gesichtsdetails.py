#!/usr/bin/env python3
"""gesichtsdetails.py – wie deutlich heben sich Falten und Augenringe eines Monsters im gerenderten Bild von der Haut ab?

    python qa/gesichtsdetails.py VERMESSUNG.json BILDORDNER [--praefix b] [--aus BERICHT.json]

VERMESSUNG.json kommt von qa/szene_vermessen.py mit --polygone. Je Bild und Monster:
    gesicht_helligkeit   mittlere Luma der Gesichtsflaeche (ohne Augen), 0–255
    falten_kontrast      Luma-Unterschied zwischen Faltenlinien und der Haut direkt daneben (Ring 2–6 Bildpunkte), 0–255
    augenring_kontrast   dasselbe fuer Augenringe und Traenensaecke
    sichtbar_px          wie viele Bildpunkte die Falten im Bild bedecken (bei winzigen Gesichtern sind Details nicht beurteilbar)
Luma nach Rec. 709 aus den gespeicherten sRGB-Werten. Bewertet wird hier nicht – feste Grenzwerte gibt es noch nicht
(Vorschlag in docs/09_QUALITAETSPRUEFUNG_UND_VERBESSERUNGEN_ZUSAMMENFASSUNG.md, Abschnitt 5).
"""
import json
import os
import sys

import cv2
import numpy as np


def maske(polys, form):
    m = np.zeros(form, np.uint8)
    for p in polys:
        if len(p) >= 3:
            cv2.fillPoly(m, [np.round(np.array(p)).astype(np.int32)], 1)
    return m.astype(bool)


def main():
    verm, ordner = sys.argv[1], sys.argv[2]
    praefix = sys.argv[sys.argv.index("--praefix") + 1] if "--praefix" in sys.argv else "b"
    aus = sys.argv[sys.argv.index("--aus") + 1] if "--aus" in sys.argv else None
    d = json.load(open(verm, encoding="utf-8"))
    ergebnis = []
    for bild, monster in sorted(d.get("polygone", {}).items(), key=lambda x: int(x[0])):
        pfad = os.path.join(ordner, f"{praefix}{int(bild):05d}.png")
        img = cv2.imread(pfad)
        if img is None:
            print("fehlt:", pfad); continue
        rgb = img[:, :, ::-1].astype(np.float32)
        luma = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.0722 * rgb[:, :, 2]
        form = luma.shape
        ring_kern = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))
        nah_kern = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        for name, teile in monster.items():
            gesicht = maske(teile.get("gesicht", []), form)
            augen = maske(teile.get("augapfel", []), form)
            alle_details = maske(teile.get("falten", []) + teile.get("augenring", []), form)
            haut = gesicht & ~augen & ~alle_details
            zeile = {"bild": int(bild), "zeit_s": round((int(bild) - 1) / 30, 2), "monster": name,
                     "gesicht_px": int(gesicht.sum()), "gesicht_helligkeit": round(float(luma[haut].mean()), 1) if haut.sum() > 50 else None}
            for art in ("falten", "augenring"):
                m = maske(teile.get(art, []), form) & ~augen
                ring = cv2.dilate(m.astype(np.uint8), ring_kern).astype(bool) & ~cv2.dilate(m.astype(np.uint8), nah_kern).astype(bool) & haut
                if m.sum() < 20 or ring.sum() < 20:
                    zeile[f"{art}_kontrast"] = None
                else:
                    zeile[f"{art}_kontrast"] = round(abs(float(luma[m].mean()) - float(luma[ring].mean())), 1)
                zeile[f"{art}_px"] = int(m.sum())
            ergebnis.append(zeile)
            print("DETAIL", json.dumps(zeile, ensure_ascii=False))
    if aus:
        json.dump(ergebnis, open(aus, "w", encoding="utf-8"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
