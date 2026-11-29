#!/usr/bin/env python3
"""bildfolge_pruefen.py – Pruefung der gerenderten Einzelbilder VOR dem Zusammenbau (Produktionsstufe "Render").

    python qa/bildfolge_pruefen.py projekte/<projekt> [--bilder bilder_sendung] [--name NAME]

Findet: fehlende Bilder · falsche Aufloesung · schwarze oder fast einfarbige Bilder · stehengebliebene Bilder (zwei gleiche hintereinander)
· Aussetzer: ein einzelnes Bild weicht stark von beiden Nachbarn ab, waehrend die Nachbarn einander gleichen
  (ein Teil taucht fuer ein Bild auf oder verschwindet). Eine schnelle Bewegung ueber mehrere Bilder ist kein Aussetzer.
Schnitte kennt die Pruefung aus szenen/*_ton.json (Szenenanfaenge).
Schreibt qa/berichte/NAME_render.md und .json. Rueckgabewert 1 bei Fehlern.
"""
import glob
import json
import os
import sys
import time

import cv2
import numpy as np

HIER = os.path.dirname(os.path.abspath(__file__))
SOLL = (1080, 1920)


def main():
    projekt = os.path.abspath(sys.argv[1])
    arg = sys.argv[2:]
    opt = lambda k, d: arg[arg.index("--" + k) + 1] if "--" + k in arg else d
    ordner = os.path.join(projekt, opt("bilder", "bilder_sendung"))
    name = opt("name", os.path.basename(projekt))
    szenen = sorted((json.load(open(p, encoding="utf-8")) for p in glob.glob(os.path.join(projekt, "szenen", "*_ton.json"))), key=lambda s: s["bild0"])
    erstes, letztes = szenen[0]["bild0"], szenen[-1]["bild1"]
    schnitte = {s["bild0"] for s in szenen[1:]}
    fehler, hinweise, hell, unterschied, ueberspringen = [], [], {}, {}, {}
    vorher = davor = None
    fehlend = [f for f in range(erstes, letztes + 1) if not os.path.exists(os.path.join(ordner, f"b{f:05d}.png"))]
    if fehlend:
        fehler.append(f"{len(fehlend)} Bilder fehlen, z. B. {fehlend[:6]}")
    for f in range(erstes, letztes + 1):
        pfad = os.path.join(ordner, f"b{f:05d}.png")
        if not os.path.exists(pfad):
            vorher = None
            continue
        bild = cv2.imread(pfad)
        if bild is None:
            fehler.append(f"Bild {f} ist nicht lesbar"); vorher = None; continue
        if (bild.shape[1], bild.shape[0]) != SOLL:
            fehler.append(f"Bild {f}: Aufloesung {bild.shape[1]}x{bild.shape[0]} statt {SOLL[0]}x{SOLL[1]}")
        klein = cv2.resize(bild, (270, 480), interpolation=cv2.INTER_AREA).astype(np.int16)
        grau = klein.mean(2)
        hell[f] = float(grau.mean())
        if hell[f] < 2.0:
            fehler.append(f"Bild {f} ist schwarz (Helligkeit {hell[f]:.1f})")
        elif grau.std() < 1.5:
            fehler.append(f"Bild {f} ist fast einfarbig")
        if vorher is not None:
            d = np.abs(klein - vorher).max(2)
            unterschied[f] = float((d > 24).mean())            # Anteil der Bildflaeche, der sich deutlich geaendert hat
            if unterschied[f] == 0.0 and float(d.max()) == 0.0:
                hinweise.append(f"Bild {f} ist identisch mit Bild {f - 1} (steht die Szene?)")
            if davor is not None:
                ueberspringen[f - 1] = float((np.abs(klein - davor).max(2) > 24).mean())      # Unterschied zwischen den beiden Nachbarn von Bild f-1
        davor, vorher = vorher, klein
    # Aussetzer: Bild f weicht stark von f-1 und f+1 ab, waehrend f-1 und f+1 einander aehnlich sind
    for f in sorted(ueberspringen):
        if f in schnitte or f + 1 in schnitte:
            continue
        a, b, c = unterschied.get(f, 0.0), unterschied.get(f + 1, 0.0), ueberspringen[f]
        if a > 0.04 and b > 0.04 and c < 0.35 * min(a, b):
            fehler.append(f"Bild {f} weicht von beiden Nachbarn ab ({a * 100:.0f} % und {b * 100:.0f} % der Flaeche), die Nachbarn gleichen sich ({c * 100:.1f} %) – Aussetzer?")
    schnitt_ok = [f for f in schnitte if unterschied.get(f, 0) > 0.25]
    if len(schnitt_ok) != len(schnitte):
        hinweise.append(f"nur {len(schnitt_ok)} von {len(schnitte)} Szenenwechseln sind im Bild als Wechsel erkennbar")
    ergebnis = "durchgefallen" if fehler else ("bestanden mit Hinweisen" if hinweise else "bestanden")
    werte = list(hell.values())
    bericht = {"stufe": "Render", "projekt": name, "ordner": os.path.relpath(ordner, projekt), "zeit": time.strftime("%Y-%m-%d %H:%M:%S"), "bilder": [erstes, letztes], "vorhanden": len(hell),
               "helligkeit_mittel": round(float(np.mean(werte)), 1) if werte else None, "helligkeit_min_max": [round(min(werte), 1), round(max(werte), 1)] if werte else None,
               "bewegte_flaeche_median_pct": round(float(np.median(list(unterschied.values()))) * 100, 2) if unterschied else None,
               "szenenwechsel": sorted(schnitte), "ergebnis": ergebnis, "fehler": fehler, "hinweise": hinweise}
    ziel = os.path.join(HIER, "berichte", f"{name}_render")
    json.dump(bericht, open(ziel + ".json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    md = [f"# Qualitätsbericht – Stufe Render", "", f"- Projekt: `{name}`", f"- Bilder: {erstes}–{letztes}, vorhanden {len(hell)}", f"- Zeitpunkt: {bericht['zeit']}",
          f"- mittlere Helligkeit: {bericht['helligkeit_mittel']} (kleinste {bericht['helligkeit_min_max'][0]}, größte {bericht['helligkeit_min_max'][1]})" if werte else "- keine Bilder",
          f"- bewegte Bildfläche von Bild zu Bild (Median): {bericht['bewegte_flaeche_median_pct']} %", f"- **Ergebnis: {ergebnis}**", ""]
    md += ["## Fehler", ""] + [f"- {x}" for x in fehler] + [""] if fehler else []
    md += ["## Hinweise", ""] + [f"- {x}" for x in hinweise] + [""] if hinweise else []
    open(ziel + ".md", "w", encoding="utf-8").write("\n".join(md) + "\n")
    print("RENDERPRUEFUNG", ergebnis, "|", len(hell), "Bilder |", len(fehler), "Fehler,", len(hinweise), "Hinweise ->", ziel + ".md")
    return 1 if fehler else 0


if __name__ == "__main__":
    sys.exit(main())
