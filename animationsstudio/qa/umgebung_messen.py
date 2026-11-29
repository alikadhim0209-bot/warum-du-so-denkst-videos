"""Auswertung der Umgebungs-Probeclips aus skripte/10_umgebung_pruefen.py (laeuft mit normalem Python: numpy, opencv).

    python qa/umgebung_messen.py ORDNER [--bericht qa/berichte/umgebung_auftrag10] [--bild docs/bilder/10_umgebung_bewegungskarten.png]

Je Probeclip (Schauplatz x Stufe):
  helligkeitsleben   wie qa/videometrik.py ("flimmern_helligkeit"): mittlere |2. Ableitung| der mittleren Helligkeit (Graustufen
                     0..255, Bild auf 180x320 verkleinert, Untertitelband 75,5-86,5 % ausgeblendet), ohne je 2 Bilder am Rand.
                     Referenzbereich der drei Vorlagen 0,164-0,222 (gemessen im fertigen Video MIT Figuren und Kompression –
                     hier ohne Figuren und ohne Kompression, also eine Untergrenze dessen, was die Kulisse beitraegt).
  bewegte_flaeche    Anteil der Bildpunkte, die sich sichtbar veraendern: Standardabweichung ueber die dichte Folge > 1,0
                     Graustufen ODER Spannweite ueber die lockere Folge (alle 5 s) > 4 Graustufen.
  je Bewegungsgruppe Einzeltest: nur ihre Animation laeuft, alles andere steht (Bilder bei 0 / 0,5 / 5 / 15 / 30 / 45 s). Sichtbar =
                     mindestens 20 von 57 600 Bildpunkten (180 x 320) aendern sich gegenueber Bild 1 um mehr als 3 Graustufen.
                     So ist jede Bewegung eindeutig zugeordnet, auch wenn sich ihr Bildbereich mit anderen ueberschneidet.
Ergebnis: <bericht>.json und .md; Bildtafel mit Bewegungskarten (alt gegen voll) je Schauplatz.
"""
import argparse
import glob
import json
import os
import sys

import cv2
import numpy as np

SW, SH = 180, 320
BAND = (0.755, 0.865)
SCHWELLE_STD, SCHWELLE_SPANNE = 1.0, 4.0
SCHWELLE_EINZEL, MINDEST_PUNKTE = 3.0, 20         # Einzeltest: mind. 20 Bildpunkte (von 57 600) aendern sich um mehr als 3 Graustufen
DEUTLICH_GRAU, DEUTLICH_ANTEIL = 10.0, 0.005      # Auftrag 11: in 2 s mind. 0,5 % des Bildes (288 von 57 600 Punkten) um mehr als 10 Graustufen
DEUTLICH_FENSTER = 2                              # ... in mindestens 2 von 4 Zeitfenstern -> "deutlich sichtbar", in 1 -> "zeitweise deutlich"
REFERENZ = (0.164, 0.222)


def lade(pfade):
    return np.stack([cv2.resize(cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2GRAY), (SW, SH), interpolation=cv2.INTER_AREA).astype(np.float32) for p in pfade])


def helligkeitsleben(folge):
    m = np.ones((SH, SW), bool)
    m[int(SH * BAND[0]): int(SH * BAND[1])] = False
    lum = folge[:, m].mean(axis=1)
    seg = lum[2:-2]
    return float(np.abs(seg[2:] - 2 * seg[1:-1] + seg[:-2]).mean()) if len(seg) > 6 else None


def werte_aus(ordner):
    info = json.load(open(os.path.join(ordner, "info.json"), encoding="utf-8"))
    dicht = sorted(glob.glob(os.path.join(ordner, "d_*.png")))
    locker = sorted(glob.glob(os.path.join(ordner, "s_*.png")))
    if not dicht:
        return info, None
    D, S = lade(dicht), lade(locker)
    std = D.std(axis=0)
    spanne = S.max(axis=0) - S.min(axis=0)
    bewegt = (std > SCHWELLE_STD) | (spanne > SCHWELLE_SPANNE)
    hl = helligkeitsleben(D)
    erg = {"helligkeitsleben": round(hl, 4) if hl is not None else None, "bewegte_flaeche": round(float(bewegt.mean()), 4),
           "bewegte_flaeche_dicht": round(float((std > SCHWELLE_STD).mean()), 4), "bewegte_flaeche_locker": round(float((spanne > SCHWELLE_SPANNE).mean()), 4),
           "helligkeit_mittel": round(float(D.mean()), 1), "gruppen": {}}
    for g, v in info["gruppen"].items():
        e = {"arten": v["arten"], "bildbereich": v["bildbereich"]}
        test = v.get("einzeltest")
        pfade = sorted(glob.glob(os.path.join(ordner, f"i{test['index']:02d}_*.png"))) if test else []
        if not pfade:
            e.update({"sichtbar": False, "urteil": "nicht geprueft (kein Einzeltest)"})
        elif test["eigene_kurven"] == 0:
            e.update({"sichtbar": False, "urteil": "keine eigene Animation gefunden"})
        else:
            F = lade(pfade)
            diff = np.abs(F[1:] - F[0]).max(axis=0)
            geaendert = int((diff > SCHWELLE_EINZEL).sum())
            e.update({"sichtbar": geaendert >= MINDEST_PUNKTE, "geaenderte_punkte": geaendert, "anteil": round(geaendert / diff.size, 5),
                      "urteil": "sichtbar" if geaendert >= MINDEST_PUNKTE else "nicht sichtbar"})
        fe = v.get("fenster")                                     # Auftrag 11: strengerer Massstab in 2-Sekunden-Fenstern
        fpfade = sorted(glob.glob(os.path.join(ordner, f"w{fe['index']:02d}_*.png"))) if fe else []
        if fpfade and fe.get("eigene_kurven", 0) > 0:
            W = lade(fpfade)
            anteile = [round(float((np.abs(W[i + 1] - W[i]) > DEUTLICH_GRAU).mean()), 4) for i in range(0, len(W) - 1, 2)]
            treffer = sum(a >= DEUTLICH_ANTEIL for a in anteile)
            e.update({"fenster_anteile": anteile, "deutlich_in_fenstern": treffer,
                      "deutlich": "deutlich sichtbar" if treffer >= DEUTLICH_FENSTER else ("zeitweise deutlich" if treffer else "schwach")})
        erg["gruppen"][g] = e
    erg["gruppen_gesamt"] = len(info["gruppen"])
    if any("deutlich" in v for v in erg["gruppen"].values()):
        erg["gruppen_deutlich"] = sum(1 for v in erg["gruppen"].values() if v.get("deutlich") == "deutlich sichtbar")
        erg["gruppen_zeitweise"] = sum(1 for v in erg["gruppen"].values() if v.get("deutlich") == "zeitweise deutlich")
    erg["gruppen_sichtbar"] = sum(1 for v in erg["gruppen"].values() if v["sichtbar"])
    karte = np.maximum(np.clip(std / 4.0, 0, 1), np.clip(spanne / 16.0, 0, 1))
    zwei = np.clip(np.abs(D[min(len(D) - 1, 60)] - D[0]) / 40.0, 0, 1) if len(D) > 1 else None     # Auftrag 11: was sich in 2 s aendert
    if zwei is not None:
        erg["anteil_deutlich_2s"] = round(float((np.abs(D[min(len(D) - 1, 60)] - D[0]) > DEUTLICH_GRAU).mean()), 4)
    return info, {**erg, "_karte": karte, "_bild": cv2.imread(dicht[0]), "_zwei": zwei}


def bildtafel(paare, ziel, titel_text="Umgebungen: Bild (voll) | Bewegungskarte alt (lebendig=True) | Bewegungskarte voll"):
    zeilen = []
    for ort, eintrag in paare.items():
        bild_voll, karte_alt, karte_voll, text = eintrag[:4]
        zwei = eintrag[4] if len(eintrag) > 4 else None
        h = 400
        def skal(img):
            return cv2.resize(img, (int(img.shape[1] * h / img.shape[0]), h), interpolation=cv2.INTER_AREA)
        def farbe(k):
            return cv2.applyColorMap((k * 255).astype(np.uint8), cv2.COLORMAP_INFERNO) if k is not None else np.zeros((SH, SW, 3), np.uint8)
        teile = [skal(bild_voll), skal(farbe(karte_alt)), skal(farbe(karte_voll))] + ([skal(farbe(zwei))] if zwei is not None else [])
        zeile = np.hstack([np.pad(t, ((0, 0), (0, 8), (0, 0)), constant_values=255) for t in teile])
        kopf = np.full((44, zeile.shape[1], 3), 255, np.uint8)
        cv2.putText(kopf, text, (6, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.62, (20, 20, 20), 1, cv2.LINE_AA)
        zeilen.append(np.vstack([kopf, zeile]))
    breite = max(z.shape[1] for z in zeilen)
    zeilen = [np.pad(z, ((0, 10), (0, breite - z.shape[1]), (0, 0)), constant_values=255) for z in zeilen]
    titel = np.full((60, breite, 3), 255, np.uint8)
    cv2.putText(titel, titel_text, (6, 38), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 0), 2, cv2.LINE_AA)
    cv2.imwrite(ziel, np.vstack([titel] + zeilen))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("ordner")
    ap.add_argument("--bericht", default=None)
    ap.add_argument("--bild", default=None)
    ap.add_argument("--paar", nargs=2, default=["alt", "voll"], help="Auftrag 11: welche zwei Stufen verglichen werden, z. B. voll deutlich")
    a = ap.parse_args()
    ergebnisse, karten = {}, {}
    for d in sorted(glob.glob(os.path.join(a.ordner, "*", "info.json"))):
        ordner = os.path.dirname(d)
        info, erg = werte_aus(ordner)
        tag = os.path.basename(ordner)
        if erg is None:
            continue
        karten[tag] = (erg.pop("_bild"), erg.pop("_karte"), erg.pop("_zwei"))
        ergebnisse[tag] = {"ort": info["ort"], "stufe": info["stufe"], "wetter": info["wetter"], "pruefung": info["pruefung"], "fehler": info["fehler"],
                           "einstellung": info["einstellung"], "sekunden_pro_bild": info.get("sekunden_pro_bild"), **erg}
        print(f"{tag:28s} Helligkeitsleben {erg['helligkeitsleben'] or 0:.3f}  bewegte Flaeche {100 * erg['bewegte_flaeche']:5.1f} %  "
              f"Bewegungen {erg['gruppen_sichtbar']}/{erg['gruppen_gesamt']} sichtbar (Einzeltest)  Pruefung {info['pruefung']}")
        for g, v in erg["gruppen"].items():
            print(f"      {v['urteil'][:15]:15s} {g:26s} geaendert {v.get('geaenderte_punkte', '-')!s:>6} Punkte ({100 * v.get('anteil', 0):.2f} %)"
                  + (f"  | 2-s-Fenster {v['fenster_anteile']} -> {v['deutlich']}" if "deutlich" in v else ""))
    if a.bericht:
        json.dump({"referenz_helligkeitsleben": REFERENZ, "schwellen": {"std": SCHWELLE_STD, "spanne": SCHWELLE_SPANNE}, "clips": ergebnisse},
                  open(a.bericht + ".json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        z = [f"# Lebendige Umgebungen – Messung der Probeclips ({'Auftrag 11' if 'deutlich' in a.paar else 'Auftrag 10'})", "",
             f"Helligkeitsleben-Referenz der Vorlagen: {REFERENZ[0]}–{REFERENZ[1]} (fertiges Video mit Figuren und Kompression; hier: nur Kulisse, ohne Kompression).", "",
             "| Clip | Helligkeitsleben | bewegte Fläche | Bewegungen sichtbar / eingetragen (Einzeltest) | Szenenprüfung |", "|---|---|---|---|---|"]
        for tag, e in ergebnisse.items():
            hl = "–" if e["helligkeitsleben"] is None else f"{e['helligkeitsleben']:.3f}"      # None: zu wenige dichte Bilder (Auftrag 12: kurze Proben mit --bilder 8)
            z.append(f"| {tag} | {hl} | {100 * e['bewegte_flaeche']:.1f} % | {e['gruppen_sichtbar']} / {e['gruppen_gesamt']} | {e['pruefung']} |")
        if any("gruppen_deutlich" in e for e in ergebnisse.values()):
            z += ["", "## Strengerer Massstab (Auftrag 11): deutlich sichtbar innerhalb von 2 Sekunden", "",
                  "Je Bewegung (Einzeltest) vier Zeitfenster von 2 s (Beginn 0 / 5 / 15 / 30 s): *deutlich* = mindestens 0,5 % des Bildes (288 von 57 600",
                  "Punkten) aendern sich um mehr als 10 Graustufen. In mindestens 2 von 4 Fenstern: **deutlich sichtbar**; in 1: *zeitweise deutlich*; sonst *schwach*.",
                  "Spalte 2 s: Anteil des GANZEN Bildes, der sich zwischen Bild 1 und Bild 61 um mehr als 10 Graustufen aendert (alle Bewegungen zusammen).", "",
                  "| Clip | deutlich sichtbar | zeitweise | schwach | ganzes Bild in 2 s |", "|---|---|---|---|---|"]
            for tag, e in ergebnisse.items():
                if "gruppen_deutlich" in e:
                    schwach = sum(1 for v in e["gruppen"].values() if v.get("deutlich") == "schwach")
                    z.append(f"| {tag} | {e['gruppen_deutlich']} | {e['gruppen_zeitweise']} | {schwach} | {100 * e.get('anteil_deutlich_2s', 0):.1f} % |")
        z += ["", "## Bewegungen je Clip (Einzeltest: nur diese Bewegung läuft)", "",
              "*sichtbar* = mindestens 20 von 57 600 Bildpunkten ändern sich um mehr als 3 Graustufen; in Klammern der geänderte Bildanteil.", ""]
        for tag, e in ergebnisse.items():
            z.append(f"**{tag}:** " + "; ".join(f"{g} ({v['urteil']}" + (f", {100 * v['anteil']:.2f} %" if 'anteil' in v else "")
                                                 + (f"; 2 s: {v['deutlich']}, Fenster {v['fenster_anteile']}" if 'deutlich' in v else "") + ")" for g, v in e["gruppen"].items()))
            z.append("")
        open(a.bericht + ".md", "w", encoding="utf-8").write("\n".join(z) + "\n")
    if a.bild:
        orte = sorted({e["ort"] for e in ergebnisse.values()})
        paare = {}
        for ort in orte:
            mit_wetter = "deutlich" in a.paar                       # Auftrag 11: auch Clips mit Wetter (Regen hinter dem Fenster)
            voll = next((t for t in ergebnisse if ergebnisse[t]["ort"] == ort and ergebnisse[t]["stufe"] == a.paar[1] and (mit_wetter or not ergebnisse[t]["wetter"])), None)
            alt = next((t for t in ergebnisse if ergebnisse[t]["ort"] == ort and ergebnisse[t]["stufe"] == a.paar[0] and (mit_wetter or not ergebnisse[t]["wetter"])), None)
            if not voll:
                continue
            ev, ea = ergebnisse[voll], ergebnisse.get(alt)
            text = (f"{ort}: {a.paar[0]} {ea['gruppen_sichtbar']}/{ea['gruppen_gesamt']} sichtbar, {100 * ea['bewegte_flaeche']:.0f} %, HL {ea['helligkeitsleben']:.3f}  ->  " if ea else f"{ort}:  ") + \
                   f"{a.paar[1]} {ev['gruppen_sichtbar']}/{ev['gruppen_gesamt']} sichtbar, {100 * ev['bewegte_flaeche']:.0f} %, HL {ev['helligkeitsleben']:.3f}" + \
                   (f", deutlich {ev['gruppen_deutlich']}/{ev['gruppen_gesamt']}" if "gruppen_deutlich" in ev else "")
            paare[ort] = (karten[voll][0], karten[alt][1] if alt else None, karten[voll][1], text) + ((karten[voll][2],) if "deutlich" in a.paar else ())
        bildtafel(paare, a.bild, f"Bild ({a.paar[1]}) | Bewegungskarte {a.paar[0]} | Bewegungskarte {a.paar[1]}" + (" | was sich in 2 s aendert" if "deutlich" in a.paar else ""))
    return 0


if __name__ == "__main__":
    sys.exit(main())
