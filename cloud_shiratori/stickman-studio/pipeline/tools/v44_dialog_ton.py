#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
v44_dialog_ton.py - Stimmen und Mundbilder fuer den Produktionstest Version 4.4 ("Die Ueberraschung", drei Szenen).

Aufruf (System-Python):
    python pipeline/tools/v44_dialog_ton.py [--ohne-stimme] [--nur 3,5] [--seeds 11,111,211] [--nur-mund] [--nur-nachpruefen]

Verfahren wie 4.3 (v41/v42/v43_dialog_ton werden nur importiert, nicht geaendert): je Satz mehrere Fassungen mit
Chatterbox, wortgenaue Auswahl per Whisper, Tonhoehe zur Figur, Mund nach Lautstaerke und Silbenkernen, Glaettung
"mindestens 2 Bilder", Nachpruefung jeder fertig zugeschnittenen Zeile (4.3).
Die Pausen vor den Saetzen 5 und 9 sind Szenenwechsel (Max rennt zur Baeckerei / Weg zum Cafe).
Ergebnis in charakterdesign_v4_4/05_animationstest/ton/.
Hinweis: Claude kann Ton nicht hoeren. Gemessen werden Tonhoehe, Lautheit und Erkennung, nicht der Klangeindruck.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import v41_dialog_ton as v41  # noqa: E402
import v42_dialog_ton as v42  # noqa: E402
import v43_dialog_ton as v43  # noqa: E402   (setzt beim Import die 4.3-Werte; hier gleich ueberschrieben)
from studio.config import ROOT  # noqa: E402

TON = ROOT / "charakterdesign_v4_4" / "05_animationstest" / "ton"
ZEILEN = [
    # Szene 1 - an der Bank
    {"nr": 1, "sprecher": "lea", "text": "Psst, Max! Heute hat Oma Gerda Geburtstag.", "pause_vor": 2.60, "ausdruck": 0.40},
    {"nr": 2, "sprecher": "max", "text": "Echt? Dann braucht sie einen Kuchen!", "pause_vor": 0.50, "ausdruck": 0.65},
    {"nr": 3, "sprecher": "lea", "text": "Genau. Holst du ihn? Aber renn nicht wieder.", "pause_vor": 0.60, "ausdruck": 0.40},
    {"nr": 4, "sprecher": "max", "text": "Ich renne doch nie!", "pause_vor": 0.50, "ausdruck": 0.60},
    # Szene 2 - vor der Baeckerei
    {"nr": 5, "sprecher": "brandt", "text": "Vorsicht, junger Mann!", "pause_vor": 4.60, "ausdruck": 0.55},
    {"nr": 6, "sprecher": "max", "text": "Herr Brandt! Ist der Kuchen etwa für Oma Gerda?", "pause_vor": 0.70, "ausdruck": 0.60},
    {"nr": 7, "sprecher": "brandt", "text": "Rein zufällig. Ich kam gerade vorbei.", "pause_vor": 0.70, "ausdruck": 0.45},
    {"nr": 8, "sprecher": "max", "text": "Dann tragen wir ihn zusammen!", "pause_vor": 0.60, "ausdruck": 0.65},
    # Szene 3 - Cafe-Terrasse
    {"nr": 9, "sprecher": "lea", "text": "Da kommt sie! Alle bereit?", "pause_vor": 3.40, "ausdruck": 0.45},
    {"nr": 10, "sprecher": "max", "text": "Überraschung!", "pause_vor": 2.20, "ausdruck": 0.75},
    {"nr": 11, "sprecher": "gerda", "text": "Für mich? Ihr seid ja verrückt!", "pause_vor": 0.60, "ausdruck": 0.70},
    {"nr": 12, "sprecher": "brandt", "text": "Herzlichen Glückwunsch, Frau Gerda.", "pause_vor": 0.80, "ausdruck": 0.45},
    {"nr": 13, "sprecher": "max", "text": "Und ich bin kein einziges Mal gerannt!", "pause_vor": 0.80, "ausdruck": 0.60},
    {"nr": 14, "sprecher": "lea", "text": "Doch. Zweimal.", "pause_vor": 0.70, "ausdruck": 0.35},
]
NACHLAUF = 3.60

v41.TON = TON
v41.ZEILEN = ZEILEN
v41.NACHLAUF = NACHLAUF
v41.ZIEL_HZ = {**v41.ZIEL_HZ, "brandt": 120.0}
v42.TON = TON
v43.TON = TON

if __name__ == "__main__":
    TON.mkdir(parents=True, exist_ok=True)
    if "--nur-nachpruefen" in sys.argv:
        v43.nachpruefen()
    elif "--nur-mund" in sys.argv:
        v42.mund_neu()
    else:
        v41.main()
        v42.mund_neu()
        v43.nachpruefen()
