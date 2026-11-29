#!/usr/bin/env python3
"""metrikvergleich.py – stellt die Kameramessung des alten Verfahrens (a11) der des korrigierten (a12) gegenueber (Auftrag 12).

    python qa/metrikvergleich.py     ->  qa/berichte/kameramessung_a11_gegen_a12.md und .json

Liest je Video qa/berichte/<NAME>_metrik.json (a11, unveraendert seit der jeweiligen Messung) und <NAME>_a12_metrik.json
(python qa/videometrik.py VIDEO --out qa/berichte --tag <NAME>_a12). Zeigt je Kennzahl alt -> neu und, fuer die drei
Referenzvideos, welcher Bereich sich aus den NEUEN Werten ergaebe – neben dem geltenden Bereich aus qa/referenzbereiche.json.
Die Referenzbereiche werden NICHT geaendert (Produktionsstandard; eine Neuableitung braucht eine Freigabe).
"""
import glob
import json
import os

QA = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(QA, "berichte")
KENN = (("snaps", "Kamerasprunge"), ("einstellungen_gesamt", "Einstellungen"), ("einstellung_dauer_median_s", "Dauer einer Einstellung (Median, s)"),
        ("anteil_einstellungen_mit_zoom", "Anteil mit Zoomfahrt"), ("anteil_push_in", "Anteil Push-in"), ("anteil_pull_out", "Anteil Pull-out"), ("wackler", "Kamerawackler"))
REFERENZEN = ("ref1_pocong", "ref2_hachishakusama", "ref3_teketeke")


def main():
    bereiche = json.load(open(os.path.join(QA, "referenzbereiche.json"), encoding="utf-8"))
    video = bereiche.get("video", bereiche)
    out, z = {"videos": {}}, ["# Kameramessung: altes Verfahren (a11) gegen korrigiertes Verfahren (a12)", "",
                              "Erzeugt von `qa/metrikvergleich.py` aus den Messberichten in `qa/berichte/`. Dieselben Videos, zwei Verfahren von `qa/videometrik.py`.", ""]
    namen = sorted(os.path.basename(p)[:-len("_a12_metrik.json")] for p in glob.glob(os.path.join(B, "*_a12_metrik.json")))
    namen = [n for n in REFERENZEN if n in namen] + [n for n in namen if n not in REFERENZEN]
    z += ["| Video | Kennzahl | a11 | a12 |", "|---|---|---|---|"]
    for n in namen:
        a = json.load(open(os.path.join(B, f"{n}_metrik.json"), encoding="utf-8"))
        b = json.load(open(os.path.join(B, f"{n}_a12_metrik.json"), encoding="utf-8"))
        za, zb = a["zusammenfassung"], b["zusammenfassung"]
        ha = [h for s in a["szenen"] for h in s["halte"]]
        hb = [h for s in b["szenen"] for h in s["halte"]]
        eintrag = {k: [za.get(k), zb.get(k)] for k, _ in KENN}
        eintrag["einstellungen_ohne_messwert"] = [sum("zoom_pct_s" not in h for h in ha), zb.get("einstellungen_ohne_messwert")]
        eintrag["a12"] = {"direkt": sum(h.get("messung") == "direkt" for h in hb), "merkmale": sum(h.get("messung") == "merkmale" for h in hb),
                          "unsicher": zb.get("einstellungen_unsicher"), "verfahren_uneinig": zb.get("einstellungen_verfahren_uneinig"),
                          "spruenge_verworfen": zb.get("spruenge_verworfen"), "spruenge_ohne_merkmalsvergleich": zb.get("snaps_ohne_merkmalsvergleich"),
                          "bewegungsarten": zb.get("bewegungsarten")}
        out["videos"][n] = eintrag
        for i, (k, titel) in enumerate(KENN):
            z.append(f"| {n if i == 0 else ''} | {titel} | {za.get(k)} | {zb.get(k)} |")
        z.append(f"| | Einstellungen ohne Messwert | {eintrag['einstellungen_ohne_messwert'][0]} | {eintrag['einstellungen_ohne_messwert'][1]} |")
        z.append(f"| | a12: gemessen mit / unsicher / Arten | | direkt {eintrag['a12']['direkt']}, Merkmale {eintrag['a12']['merkmale']} / {eintrag['a12']['unsicher']} unsicher / "
                 + ", ".join(f"{k} {v}" for k, v in (eintrag["a12"]["bewegungsarten"] or {}).items()) + " |")
    refs = [n for n in REFERENZEN if n in out["videos"]]
    if len(refs) == 3:
        z += ["", "## Referenzbereiche: geltend (aus a11) und was sich aus a12 ergaebe", "",
              "Die geltenden Bereiche in `qa/referenzbereiche.json` sind unveraendert. Die rechte Spalte ist nur eine Rechnung: kleinster und groesster "
              "Wert der drei Referenzvideos nach dem korrigierten Verfahren.", "", "| Kennzahl | geltender Bereich (a11) | Bereich nach a12 | Werte der drei Referenzen a11 | a12 |", "|---|---|---|---|---|"]
        out["referenzbereiche"] = {}
        for k, titel in KENN:
            if k not in video:
                continue
            wa = [out["videos"][n][k][0] for n in refs]; wb = [out["videos"][n][k][1] for n in refs]
            out["referenzbereiche"][k] = {"geltend": video[k]["ref"], "nach_a12": [min(wb), max(wb)], "werte_a11": wa, "werte_a12": wb}
            z.append(f"| {titel} | {video[k]['ref'][0]:g} … {video[k]['ref'][1]:g} | {min(wb):g} … {max(wb):g} | {wa} | {wb} |")
    json.dump(out, open(os.path.join(B, "kameramessung_a11_gegen_a12.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    open(os.path.join(B, "kameramessung_a11_gegen_a12.md"), "w", encoding="utf-8").write("\n".join(z) + "\n")
    print(f"METRIKVERGLEICH {len(namen)} Videos -> qa/berichte/kameramessung_a11_gegen_a12.md")


if __name__ == "__main__":
    main()
