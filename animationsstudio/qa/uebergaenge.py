#!/usr/bin/env python3
"""uebergaenge.py – Szenenuebergaenge pruefen: geplant gegen gemessen, Form der Abblende, Ton am Uebergang (Auftrag 10).

    python qa/uebergaenge.py PROJEKTORDNER METRIK.json VIDEO.mp4 [--szenen szenen_v2] [--vermessung ORDNER] [--stil STYLE_00X] [--aus BERICHT.json]

Quellen: film.json (Uebergang je Szene: "abblende" | "hart"), <szenen>/*_ton.json (erstes Bild jeder Szene), METRIK.json aus
qa/videometrik.py (gemessene Abblenden "dip" und harte Schnitte "cut"), optional die Bild-fuer-Bild-Vermessung (Kamerasprung in
EINEM Bild = gewollter Schnitt innerhalb einer Szene) und ein Stilprofil (Laenge der Abblende).
Je Szenengrenze:
    fehlt              geplanter Uebergang nicht gemessen (Abblende +-3 Bilder, Schnitt +-2 Bilder)                    FEHLER
    falsche Art        Abblende geplant, harter Schnitt gemessen (oder umgekehrt)                                   FEHLER
    Laenge             Abblende mehr als 2 Bilder neben dem Stil (Median der Referenz bzw. 6-7 Bilder)              HINWEIS
    Tiefe              Resthelligkeit der Abblende ausserhalb 0,19-0,52 (alle Abblenden der drei Referenzen, g)      HINWEIS
Ausserhalb der Grenzen:
    Scheinschnitt      gemessener Schnitt oder gemessene Abblende ohne Szenengrenze und ohne Kamerasprung           FEHLER
Ton an jedem Uebergang (+-50 ms):
    Knack              groesster Sprung zwischen zwei Abtastwerten mehr als 4x so gross wie das 99,9-%-Perzentil des
                       ganzen Films                                                                                  HINWEIS
    Tonsprung          Pegel 100 ms vor und nach dem Uebergang unterscheiden sich um mehr als 10 dB                  HINWEIS
Rueckgabewert 1 bei FEHLER. Die Pruefung misst – sie hoert nicht, ob ein Uebergang gut klingt.
"""
import glob
import json
import os
import subprocess
import sys

import numpy as np

FPS = 30
TIEFE_BEREICH = (0.19, 0.52)


def ton(video, rate=48000):
    roh = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(roh, np.float32), rate


def db(x):
    return float(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9))


def main():
    a = sys.argv
    projekt, metrik, video = a[1], a[2], a[3]
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    szenen_ordner = os.path.join(projekt, opt("--szenen", "szenen"))
    film = json.load(open(os.path.join(projekt, "film.json"), encoding="utf-8"))
    met = json.load(open(metrik, encoding="utf-8"))
    szenen = sorted((json.load(open(p, encoding="utf-8")) for p in glob.glob(os.path.join(szenen_ordner, "*_ton.json"))), key=lambda s: s["bild0"])
    soll_laenge = None
    if opt("--stil"):
        sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        from studio import stilprofil
        soll_laenge = stilprofil.lade(opt("--stil"))["schnitt"]["abblende_dauer_bilder_median"]
    kamera_schnitte = set()
    if opt("--vermessung"):
        for p in glob.glob(os.path.join(opt("--vermessung"), "*.json")):
            bilder = json.load(open(p, encoding="utf-8"))["bilder"]
            for x, y in zip(bilder, bilder[1:]):
                (x0, z0, h0), (x1, z1, h1) = x["kamera"], y["kamera"]
                if max(abs(np.log(h0 / h1)), np.hypot(x1 - x0, z1 - z0) / (h0 * 1080 / 1920)) > 0.05:   # > 5 % neuer Ausschnitt in EINEM Bild
                    kamera_schnitte.add(y["bild"])
    gemessen = [dict(e, benutzt=False) for e in met["uebergaenge"]]
    funde, geprueft = [], []
    x, rate = ton(video)
    dx = np.abs(np.diff(x))
    knack_grenze = 4 * float(np.percentile(dx, 99.9))
    def ton_am(f):
        t = (f - 1) / FPS
        i0, i1 = int((t - 0.05) * rate), int((t + 0.05) * rate)
        spitze = float(dx[max(0, i0): max(i0 + 1, i1)].max()) if i1 > 0 else 0.0
        vor, nach = x[max(0, int((t - 0.1) * rate)): int(t * rate)], x[int(t * rate): int((t + 0.1) * rate)]
        sprung = abs(db(vor) - db(nach)) if len(vor) and len(nach) else 0.0
        return spitze, sprung
    for s in szenen[1:]:
        art = film.get("uebergaenge", {}).get(s["szene"], "hart")
        grenze = s["bild0"]
        typ, fenster = ("dip", 3) if art == "abblende" else ("cut", 2)
        passend = [e for e in gemessen if abs(e["f"] - grenze) <= fenster]
        eintrag = {"szene": s["szene"], "grenze_bild": grenze, "zeit_s": round((grenze - 1) / FPS, 2), "geplant": art}
        if not passend:
            funde.append({**eintrag, "befund": "fehlt", "urteil": "FEHLER"})
        else:
            e = min(passend, key=lambda e: abs(e["f"] - grenze))
            e["benutzt"] = True
            eintrag.update({"gemessen": e["typ"], "bild": e["f"]})
            if e["typ"] != typ:
                funde.append({**eintrag, "befund": "falsche Art", "urteil": "FEHLER"})
            elif typ == "dip":
                laenge, tiefe = e["f1"] - e["f0"] + 1, e["tiefe"]
                eintrag.update({"laenge_bilder": laenge, "tiefe": tiefe})
                ziel = soll_laenge if soll_laenge else 6.5
                if abs(laenge - ziel) > 2:
                    funde.append({**eintrag, "befund": f"Laenge {laenge} Bilder statt {ziel:g} ± 2", "urteil": "HINWEIS"})
                if not TIEFE_BEREICH[0] <= tiefe <= TIEFE_BEREICH[1]:
                    funde.append({**eintrag, "befund": f"Resthelligkeit {tiefe} ausserhalb {TIEFE_BEREICH}", "urteil": "HINWEIS"})
        spitze, sprung = ton_am(grenze)
        eintrag.update({"ton_knack_faktor": round(float(spitze / knack_grenze * 4), 2) if knack_grenze else None, "ton_sprung_db": round(float(sprung), 1)})
        if knack_grenze and spitze > knack_grenze:
            funde.append({**eintrag, "befund": "Knack im Ton am Uebergang", "urteil": "HINWEIS"})
        if sprung > 10:
            funde.append({**eintrag, "befund": f"Tonsprung {sprung:.1f} dB am Uebergang", "urteil": "HINWEIS"})
        geprueft.append(eintrag)
    for e in gemessen:
        if e["benutzt"]:
            continue
        if any(abs(e["f"] - k) <= 1 for k in kamera_schnitte):
            geprueft.append({"bild": e["f"], "zeit_s": round((e["f"] - 1) / FPS, 2), "gemessen": e["typ"], "befund": "gewollter Schnitt innerhalb der Szene (Kamerasprung)"})
            continue
        funde.append({"bild": e["f"], "zeit_s": round((e["f"] - 1) / FPS, 2), "gemessen": e["typ"], "befund": "Scheinschnitt: keine Szenengrenze, kein Kamerasprung"
                      + ("" if opt("--vermessung") else " (ohne --vermessung nicht pruefbar)"), "urteil": "FEHLER" if opt("--vermessung") else "HINWEIS"})
    urteil = "durchgefallen" if any(f["urteil"] == "FEHLER" for f in funde) else ("bestanden mit Hinweisen" if funde else "bestanden")
    bericht = {"urteil": urteil, "uebergaenge": geprueft, "funde": funde, "knack_grenze": round(knack_grenze, 5), "soll_laenge_bilder": soll_laenge}
    if opt("--aus"):
        json.dump(bericht, open(opt("--aus"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for g in geprueft:
        print("UEBERGANG", json.dumps(g, ensure_ascii=False))
    for f in funde:
        print("FUND", f["urteil"], json.dumps(f, ensure_ascii=False))
    print(f"UEBERGAENGE {urteil} | {sum(f['urteil'] == 'FEHLER' for f in funde)} Fehler, {sum(f['urteil'] == 'HINWEIS' for f in funde)} Hinweise")
    return 1 if urteil == "durchgefallen" else 0


if __name__ == "__main__":
    sys.exit(main())
