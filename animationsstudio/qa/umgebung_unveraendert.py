#!/usr/bin/env python3
"""Vergleicht die AKTUELLEN Schauplatz-Fingerabdruecke (skripte/15_umgebung_fingerabdruck.py) mit FESTEN Vergleichswerten.

    python qa/umgebung_unveraendert.py REFERENZ_A10.json AKTUELL.json [--referenz REFERENZ_A11.json]
        ->  qa/berichte/umgebung_unveraendert.json, Rueckgabe 1 bei einem Fehler

Geprueft wird (jede Zeile ein Testfall):
    unveraendert seit Auftrag 10   Stufen True und "voll" bauen dieselben Szenen wie der Stand vor Auftrag 11        (REFERENZ_A10)
    unveraendert seit Auftrag 11   Stufe "deutlich" baut dieselben Szenen wie am Ende von Auftrag 11                 (--referenz)
    Gegenprobe deutlich            "deutlich" baut etwas anderes als "voll" (der Fingerabdruck ist empfindlich genug)
    Gegenprobe probe12             die Probe-Stufe aus Auftrag 12 baut etwas anderes als "deutlich" (Nebel, Scheinwerfer) – im Kornfeld,
                                   wo sie nichts aendert, dasselbe
Auftrag 12: Bis Auftrag 11 schrieb der Testlauf die Datei mit den Fingerabdruecken der Stufe "deutlich" bei JEDEM Lauf neu und
verglich sie nur mit "voll" – eine Aenderung an "deutlich" waere nicht aufgefallen. Jetzt liegen beide Vergleichsdateien fest in
qa/referenz/ und werden vom Testlauf nicht mehr geschrieben; die aktuellen Werte stehen in qa/berichte/umgebung_fingerabdruck_aktuell.json.
"""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))


def main():
    a = sys.argv[1:]
    alt = json.load(open(a[0], encoding="utf-8"))["orte"]
    neu = json.load(open(a[1], encoding="utf-8"))["orte"]
    ref11 = json.load(open(a[a.index("--referenz") + 1], encoding="utf-8"))["orte"] if "--referenz" in a else {}
    tests = []
    for k, v in sorted(alt.items()):
        ok = k in neu and neu[k]["fingerabdruck"] == v["fingerabdruck"]
        tests.append({"test": f"Schauplatz unveraendert: {k.replace('|', ' Stufe ')}", "ok": ok, "info": f"alt {v['fingerabdruck']} neu {neu.get(k, {}).get('fingerabdruck')}"})
    for k, v in sorted(ref11.items()):
        if k in alt:
            continue                                          # True und voll sind oben schon gegen den aelteren Stand geprueft
        ok = k in neu and neu[k]["fingerabdruck"] == v["fingerabdruck"]
        tests.append({"test": f"Schauplatz unveraendert seit Auftrag 11: {k.replace('|', ' Stufe ')}", "ok": ok,
                      "info": f"Auftrag 11 {v['fingerabdruck']} neu {neu.get(k, {}).get('fingerabdruck')}"})
    for k, v in sorted(neu.items()):
        ort = k.split("|")[0]
        if k.endswith("|deutlich"):
            vorher = neu.get(f"{ort}|voll", {}).get("fingerabdruck")
            tests.append({"test": f"Gegenprobe: Stufe deutlich baut etwas anderes als voll: {ort}", "ok": v["fingerabdruck"] != vorher,
                          "info": f"voll {vorher} deutlich {v['fingerabdruck']}"})
        if k.endswith("|probe12"):
            vorher = neu.get(f"{ort}|deutlich", {}).get("fingerabdruck")
            gleich = ort == "kornfeld_mittag"                  # kein Nebel, kein Fenster: die Probe-Stufe aendert dort nichts
            tests.append({"test": f"Gegenprobe: Probe-Stufe probe12 baut {'dasselbe wie' if gleich else 'etwas anderes als'} deutlich: {ort}",
                          "ok": (v["fingerabdruck"] == vorher) == gleich, "info": f"deutlich {vorher} probe12 {v['fingerabdruck']}"})
    ok = all(t["ok"] for t in tests)
    json.dump({"ergebnis": "bestanden" if ok else "durchgefallen", "alt": os.path.relpath(a[0], os.path.dirname(HIER)), "neu": os.path.relpath(a[1], os.path.dirname(HIER)),
               "referenz_a11": os.path.relpath(a[a.index("--referenz") + 1], os.path.dirname(HIER)) if "--referenz" in a else None, "tests": tests},
              open(os.path.join(HIER, "berichte", "umgebung_unveraendert.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for t in tests:
        print(("  ok      " if t["ok"] else "  FEHLER  ") + t["test"] + f"  ({t['info']})")
    print("UMGEBUNG UNVERAENDERT", "bestanden" if ok else "durchgefallen", sum(t["ok"] for t in tests), "von", len(tests))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
