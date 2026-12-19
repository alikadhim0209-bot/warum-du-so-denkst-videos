#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v45_dialog_ton.py - Stimmen und Mundbilder aus einer DREHBUCH-DATEI (Version 4.5).

Aufruf (System-Python):
    python pipeline/tools/v45_dialog_ton.py [drehbuch.json] [--ohne-stimme] [--nur 3,5] [--seeds 11,111,211]

Die Saetze (Sprecher, Text, Gefuehlsstaerke) kommen aus der Drehbuch-Datei, nicht mehr aus dem Programm.
Zwei Durchgaenge:
1. ohne Zeitplan: Stimmen erzeugen (Chatterbox, mehrere Fassungen, wortgenaue Auswahl per Whisper - Verfahren 4.1-4.4,
   die alten Werkzeuge werden nur importiert), Pausen vorlaeufig.
2. mit Zeitplan (--ohne-stimme): die Regie (85_v45_film.py --zeitplan) hat ausgerechnet, wie lange Wege und Handlungen
   dauern, und die Pausen vor jedem Satz nach <ton>/zeitplan.json geschrieben. Der Ton wird damit neu zusammengesetzt.
Ergebnis in <ordner der kennung>/05_animationstest/ton/.
Hinweis: Claude kann Ton nicht hoeren. Gemessen werden Tonhoehe, Lautheit und Erkennung, nicht der Klangeindruck.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import v41_dialog_ton as v41  # noqa: E402
import v42_dialog_ton as v42  # noqa: E402
import v43_dialog_ton as v43  # noqa: E402
from studio.config import ROOT  # noqa: E402

V45 = ROOT / "charakterdesign_v4_5"
args = [a for a in sys.argv[1:] if not a.startswith("--")]
skip = set()
for flag in ("--nur", "--seeds"):
    if flag in sys.argv:
        skip.add(sys.argv[sys.argv.index(flag) + 1])
args = [a for a in args if a not in skip]
DREHBUCH = Path(args[0]) if args else V45 / "drehbuch" / "der_blumenstrauss.json"
buch = json.loads(DREHBUCH.read_text(encoding="utf-8"))
TON = V45 / "05_animationstest" / "ton" if buch["kennung"] == "produktionstest_v45" else V45 / "weitere" / buch["kennung"] / "ton"
plan = json.loads((TON / "zeitplan.json").read_text(encoding="utf-8")) if (TON / "zeitplan.json").is_file() else {}
ZEILEN = []
for sz in buch["szenen"]:
    for e in sz["ablauf"]:
        if "satz" in e:
            nr = e["satz"]
            pause = plan.get("pause_vor", {}).get(str(nr), 2.6 if not ZEILEN else e.get("pause", 0.6))
            ZEILEN.append({"nr": nr, "sprecher": e["wer"], "text": e["text"], "pause_vor": round(float(pause), 3), "ausdruck": e.get("staerke", 0.5)})
NACHLAUF = float(plan.get("nachlauf", 3.8))

v41.TON = TON
v41.ZEILEN = ZEILEN
v41.NACHLAUF = NACHLAUF
v41.ZIEL_HZ = {**v41.ZIEL_HZ, "brandt": 120.0}
v42.TON = TON
v43.TON = TON

if __name__ == "__main__":
    TON.mkdir(parents=True, exist_ok=True)
    print("DREHBUCH", DREHBUCH.name, len(ZEILEN), "Saetze", "mit Zeitplan" if plan else "ohne Zeitplan")
    v41.main()
    v42.mund_neu()
    v43.nachpruefen()
