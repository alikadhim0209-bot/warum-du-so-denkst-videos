#!/usr/bin/env python3
"""Kalibrierte Toleranzen fuer die Endabnahme (Auftrag 10): ein "bestanden" soll tatsaechlich Stiltreue bedeuten.

    python qa/toleranzen_kalibrieren.py      ->  qa/referenzbereiche_kalibriert.json (neu; referenzbereiche.json bleibt unveraendert)
                                                 qa/berichte/toleranzen_kalibrierung.md / .json
    python qa/stilvergleich.py qa/berichte/NAME --regeln kalibriert    (Endabnahme mit den kalibrierten Regeln)

Bisher: Toleranz = max(min_tol, toleranz x Bereichsbreite) mit von Hand gesetzten Werten. Fuer einige Merkmale ist sie ein
Vielfaches dessen, wie stark die Referenzen selbst streuen (z. B. Korn 18-fach) – dort sagt "in Toleranz" fast nichts.

Neu, je Merkmal aus den Daten der drei Referenzen:
  Leave-one-out-Abstand d_i = wie weit liegt Referenz i ausserhalb des Bereichs der beiden anderen (0, wenn innerhalb).
  Toleranz = max(groesster d_i, Messgenauigkeit des Merkmals).
  Lesart: "in Toleranz" = der Film weicht vom Bereich nicht weiter ab, als eine echte Referenz von den anderen beiden.
  Die Stufen bleiben: bis 1 Toleranz = in Toleranz (bestanden), bis 2 = Hinweis, darueber = FEHLER.
Messgenauigkeit (Untergrenze, damit Rauschen nicht als Abweichung zaehlt): Zaehlwerte 1 Stueck, Sekunden 1 Bild (1/30 s),
Anteile 0,02, dB/LU 0,5, Helligkeit 2 Stufen, Korn 0,02, Kantendichte 0,002, Helligkeitsleben 0,01, Woerter/min 3, Korrelation 0,01.
Ehrliche Grenze: drei Referenzen sind eine kleine Stichprobe. Der groesste Leave-one-out-Abstand ist eine Schaetzung der
natuerlichen Streuung, keine Garantie.
"""
import json
import math
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
REFS = ("ref1_pocong", "ref2_hachishakusama", "ref3_teketeke")
MESSGENAUIGKEIT = {
    "szenen": 1, "harte_schnitte": 1, "snaps": 1, "einstellungen_gesamt": 1, "wackler": 1,
    "szenendauer_median_s": 1 / 30, "einstellung_dauer_median_s": 1 / 30, "abblende_dauer_bilder_median": 1.0,
    "anteil_einstellungen_mit_zoom": 0.02, "anteil_dunkler_bilder": 0.02, "helligkeit_mittel": 2.0, "kantendichte_median": 0.002,
    "korn_std_median": 0.02, "flimmern_helligkeit": 0.01,
    "lautheit.lufs_integriert": 0.5, "lautheit.lra_lu": 0.5, "lautheit.true_peak_dbtp": 0.5, "stereo.korrelation_lr": 0.01,
    "bett.abstand_zur_sprache_db": 0.5, "bett.energieanteil_unter_120hz": 0.02, "sprache.woerter_pro_min_gesamt": 3.0,
    "sprache.pause_nach_satz_median_s": 1 / 30,
}


def hole(d, pfad):
    for teil in pfad.split("."):
        if not isinstance(d, dict) or teil not in d:
            return None
        d = d[teil]
    return d


def bewerte(wert, lo, hi, tol):
    if lo <= wert <= hi:
        return "im Referenzbereich"
    if lo - tol <= wert <= hi + tol:
        return "in Toleranz"
    if lo - 2 * tol <= wert <= hi + 2 * tol:
        return "Hinweis"
    return "FEHLER"


def main():
    alt = json.load(open(os.path.join(HIER, "referenzbereiche.json"), encoding="utf-8"))
    daten = {r: {"video": json.load(open(os.path.join(HIER, "berichte", f"{r}_metrik.json"), encoding="utf-8"))["zusammenfassung"],
                 "ton": json.load(open(os.path.join(HIER, "berichte", f"{r}_audio.json"), encoding="utf-8"))} for r in REFS}
    neu = {k: v for k, v in alt.items() if k not in ("video", "ton")}
    neu["erklaerung"] = ("Kalibrierte Regeln (Auftrag 10, qa/toleranzen_kalibrieren.py): Bereich wie referenzbereiche.json, Toleranz = groesster "
                         "Leave-one-out-Abstand der drei Referenzen, mindestens die Messgenauigkeit. referenzbereiche.json bleibt die alte Fassung.")
    neu["stil"] = alt["stil"] + " – kalibrierte Toleranzen"
    tabelle = []
    for gruppe in ("video", "ton"):
        neu[gruppe] = {}
        for key, regel in alt[gruppe].items():
            werte = [hole(daten[r][gruppe], key) for r in REFS]
            lo, hi = regel["ref"]
            tol_alt = max(regel.get("min_tol", 0.0), regel.get("toleranz", 0.0) * (hi - lo))
            if any(w is None for w in werte):
                neu[gruppe][key] = regel
                tabelle.append({"merkmal": key, "was": regel["was"], "werte": werte, "hinweis": "Referenzwert fehlt – alte Regel"})
                continue
            loo = []
            for i, w in enumerate(werte):
                andere = [x for j, x in enumerate(werte) if j != i]
                loo.append(round(max(0.0, min(andere) - w, w - max(andere)), 4))
            mess = MESSGENAUIGKEIT.get(key, 0.0)
            tol = math.ceil(max(max(loo), mess) * 10000 + 1e-6) / 10000          # aufrunden (+ Gleitkomma-Reserve): keine Referenz faellt durch Rundung aus der Toleranz
            neu[gruppe][key] = dict(regel, toleranz=0.0, min_tol=tol,
                                    kalibrierung={"referenzwerte": werte, "leave_one_out": loo, "messgenauigkeit": round(mess, 4), "toleranz_alt": round(tol_alt, 4)})
            tabelle.append({"merkmal": key, "was": regel["was"], "bereich": [lo, hi], "werte": werte, "leave_one_out": loo, "messgenauigkeit": round(mess, 4),
                            "toleranz_alt": round(tol_alt, 4), "toleranz_neu": round(tol, 4), "faktor_alt_zu_neu": round(tol_alt / tol, 2) if tol else None,
                            "grund": "Messgenauigkeit" if mess >= max(loo) else "Streuung der Referenzen"})
    json.dump(neu, open(os.path.join(HIER, "referenzbereiche_kalibriert.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    # Gegenprobe: jede Referenz gegen den Bereich der beiden anderen – mit alten und mit kalibrierten Toleranzen
    gegenprobe = {"alt": {}, "kalibriert": {}}
    for i, r in enumerate(REFS):
        for satz, regeln in (("alt", alt), ("kalibriert", neu)):
            zaehl = {}
            for gruppe in ("video", "ton"):
                for key, regel in regeln[gruppe].items():
                    werte = [hole(daten[x][gruppe], key) for x in REFS]
                    if any(w is None for w in werte):
                        continue
                    andere = [w for j, w in enumerate(werte) if j != i]
                    tol = max(regel.get("min_tol", 0.0), regel.get("toleranz", 0.0) * (max(andere) - min(andere)))
                    st = bewerte(werte[i], min(andere), max(andere), tol)
                    zaehl[st] = zaehl.get(st, 0) + 1
            gegenprobe[satz][r] = zaehl
    z = ["# Kalibrierte Toleranzen (Auftrag 10)", "",
         "Toleranz = max(größter Leave-one-out-Abstand der drei Referenzen, Messgenauigkeit). Faktor = alte Toleranz / neue Toleranz "
         "(> 1: die alte Regel war großzügiger).", "",
         "| Merkmal | Ref1 · Ref2 · Ref3 | Leave-one-out | Messgenauigkeit | Toleranz alt | Toleranz neu | Faktor | bestimmt durch |", "|---|---|---|---|---|---|---|---|"]
    for t in tabelle:
        if "toleranz_neu" not in t:
            z.append(f"| {t['was']} | – | – | – | – | – | – | {t['hinweis']} |")
            continue
        z.append(f"| {t['was']} | {' · '.join(f'{w:g}' for w in t['werte'])} | {' · '.join(f'{w:g}' for w in t['leave_one_out'])} | {t['messgenauigkeit']:g} | "
                 f"{t['toleranz_alt']:g} | {t['toleranz_neu']:g} | {t['faktor_alt_zu_neu']} | {t['grund']} |")
    z += ["", "## Gegenprobe: jede Referenz gegen den Bereich der beiden anderen", "", "| Referenz | alte Toleranzen | kalibrierte Toleranzen |", "|---|---|---|"]
    for r in REFS:
        fmt = lambda d: ", ".join(f"{k}: {v}" for k, v in sorted(d.items()))
        z.append(f"| {r} | {fmt(gegenprobe['alt'][r])} | {fmt(gegenprobe['kalibriert'][r])} |")
    z += ["", "Bei den kalibrierten Toleranzen liegt jede Referenz per Konstruktion höchstens „in Toleranz“ zu den beiden anderen – "
          "das ist die Definition, kein Prüfergebnis. Aussagekräftig ist der Vergleich eines eigenen Films mit beiden Regelsätzen."]
    os.makedirs(os.path.join(HIER, "berichte"), exist_ok=True)
    open(os.path.join(HIER, "berichte", "toleranzen_kalibrierung.md"), "w", encoding="utf-8").write("\n".join(z) + "\n")
    json.dump({"tabelle": tabelle, "gegenprobe": gegenprobe}, open(os.path.join(HIER, "berichte", "toleranzen_kalibrierung.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for t in tabelle:
        if "toleranz_neu" in t:
            print(f"{t['merkmal']:40s} alt {t['toleranz_alt']:>9g}  neu {t['toleranz_neu']:>9g}  Faktor {t['faktor_alt_zu_neu']}  ({t['grund']})")
    print("Gegenprobe alt:", gegenprobe["alt"])
    print("Gegenprobe kalibriert:", gegenprobe["kalibriert"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
