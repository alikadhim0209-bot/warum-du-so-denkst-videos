#!/usr/bin/env python3
"""Aus einer Geschichte ein fertiges Video – die Produktionskette des Studios in 21 Schritten (Auftrag 14).

    python skripte/30_film.py projekte/<name> [--stil STYLE_002] [--bis N] [--freigabe] [--qualitaet sendung|final|entwurf] [--prozesse 3] [--verfahren auto|grammatik|woerter|extern]

  projekte/<name>/geschichte.txt   die Geschichte (einfacher Text; Absaetze und Orte bestimmen die Szenen)
  --bis N        nur bis Schritt N (z. B. 13 = planen, bauen und vermessen, ohne zu rendern)
  --freigabe     Rendern und Export erlauben (ohne diese Angabe bleiben Schritt 15 und 20 gesperrt)
  --prozesse     so viele Blender-Prozesse rendern gleichzeitig (4 Kerne: 3)
  --verfahren    Textverstaendnis: auto = Grammatikmodell, sonst Wortlisten; extern = projekte/<name>/verstaendnis_extern.json
Ergebnis unter projekte/<name>/ausgabe/film/: <name>_film.mp4, produktionsbericht.md, protokoll.json, modell.json, produktionsmaterial/, kontaktboegen/
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from studio.kern import kette  # noqa: E402

arg = sys.argv[1:]
if not arg or arg[0].startswith("--"):
    sys.exit(__doc__)
opt = lambda k, d=None: arg[arg.index("--" + k) + 1] if "--" + k in arg else d
k = kette.Kette(arg[0], stil=opt("stil", "STYLE_002"), bis=int(opt("bis")) if opt("bis") else None, freigabe="--freigabe" in arg, qualitaet=opt("qualitaet", "sendung"),
                prozesse=int(opt("prozesse", 3)), verfahren=opt("verfahren", "auto"))
p = k.starte()
for s in p["schritte"]:
    print(f"{s['nr']:>2} {s['name']:<40} {s['zustand']:<26} Fehler {s.get('fehler', 0)}, Hinweise {s.get('hinweise', 0)}  {s.get('sekunden', '')} s" + (f"   [{s['grund']}]" if s.get("grund") else ""))
print("GESAMTURTEIL:", p["gesamturteil"])
print("Bericht:", os.path.join(k.aus, "produktionsbericht.md"))
sys.exit(0 if p["gesamturteil"] != "nicht bestanden" else 1)
