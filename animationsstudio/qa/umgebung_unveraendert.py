#!/usr/bin/env python3
"""Vergleicht zwei Fingerabdruck-Dateien von skripte/15_umgebung_fingerabdruck.py (Auftrag 11): bauen die alten Stufen (True, "voll")
mit dem neuen Code genau dieselben Szenen wie mit dem alten Stand? Und unterscheidet sich die neue Stufe "deutlich" (Gegenprobe:
der Fingerabdruck ist empfindlich genug)?

    python qa/umgebung_unveraendert.py ALT.json NEU.json    ->  qa/berichte/umgebung_unveraendert.json, Rueckgabe 1 bei einem Fehler
"""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))


def main():
    alt = json.load(open(sys.argv[1], encoding="utf-8"))["orte"]
    neu = json.load(open(sys.argv[2], encoding="utf-8"))["orte"]
    tests = []
    for k, v in sorted(alt.items()):
        ok = k in neu and neu[k]["fingerabdruck"] == v["fingerabdruck"]
        tests.append({"test": f"Schauplatz unveraendert: {k.replace('|', ' Stufe ')}", "ok": ok, "info": f"alt {v['fingerabdruck']} neu {neu.get(k, {}).get('fingerabdruck')}"})
    for k, v in sorted(neu.items()):
        if k.endswith("|deutlich"):
            vorher = neu.get(k.replace("|deutlich", "|voll"), {}).get("fingerabdruck")
            tests.append({"test": f"Gegenprobe: Stufe deutlich baut etwas anderes als voll: {k.split('|')[0]}", "ok": v["fingerabdruck"] != vorher,
                          "info": f"voll {vorher} deutlich {v['fingerabdruck']}"})
    ok = all(t["ok"] for t in tests)
    json.dump({"ergebnis": "bestanden" if ok else "durchgefallen", "alt": sys.argv[1], "neu": sys.argv[2], "tests": tests},
              open(os.path.join(HIER, "berichte", "umgebung_unveraendert.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for t in tests:
        print(("  ok      " if t["ok"] else "  FEHLER  ") + t["test"] + f"  ({t['info']})")
    print("UMGEBUNG UNVERAENDERT", "bestanden" if ok else "durchgefallen", sum(t["ok"] for t in tests), "von", len(tests))
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
