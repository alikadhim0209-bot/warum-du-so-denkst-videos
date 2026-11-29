#!/usr/bin/env python3
"""EINORDNUNG SEIT AUFTRAG 14: Zwischenstufe. Das Fundament aus Auftrag 13 (Modell, Befunde, Protokoll, Tore) traegt jetzt die
Produktionskette skripte/30_film.py (studio/kern/kette.py). Dieses Skript plant weiter mit der alten Wortlisten-Analyse und der alten Regie
und bleibt nur als Vergleichsstand fuer qa/kern_lauf_test.py erhalten. Neue Filme entstehen mit skripte/30_film.py.

Stufe 20 – Produktionslauf ueber die neue Steuerung (Auftrag 13, Arbeitspaket 1). ENTWICKLUNGSBEREICH, kein Produktionsstandard.

    python skripte/20_steuerung.py PROJEKT [--stil STYLE_002] [--runden 5] [--bis 12] [--lebendig voll|deutlich]

Laeuft mit normalem Python (nicht in Blender); Schritt 12 startet Blender selbst. Fuehrt die Schritte 1–12 und 20 der Pipeline
(studio/kern/steuerung.py) aus und schreibt nach PROJEKT/ausgabe/kern/:
    modell.json              das eine Datenmodell film/2 mit Entscheidungsregister, Soll-Ist-Werten und allen Befunden
    protokoll.json           Zustand jedes der 20 Schritte, Pruefsummen, berechnetes Gesamturteil
    produktionsbericht.md    dasselbe lesbar
    bau/                     Vermessung und Bauinfo der gebauten Szenen (nichts gerendert)
Die alte Kette (skripte/13_geschichte_zu_video.py) und ihre Ausgaben bleiben unberuehrt. Rueckgabe: 0 bestanden, 1 nicht bestanden,
2 unvollstaendig.
"""
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HIER))
from studio.kern.lauf import Lauf  # noqa: E402


def main():
    a = sys.argv[1:]
    if not a or a[0].startswith("--"):
        sys.exit(__doc__)
    wert = lambda name, typ, standard: typ(a[a.index(name) + 1]) if name in a else standard
    lauf = Lauf(a[0], stil=wert("--stil", str, "STYLE_002"), runden=wert("--runden", int, 5), bis=wert("--bis", int, 12), lebendig=wert("--lebendig", str, None))
    p = lauf.starte()
    for s in p["schritte"]:
        print(f"SCHRITT {s['nr']:>2} {s['name']:38s} {s['zustand']:24s} {s['fehler']} Fehler, {s['hinweise']} Hinweise" + (f"   ({s['grund']})" if s.get("grund") else ""))
    print(f"GESAMTURTEIL {lauf.name}: {p['gesamturteil']} – {p['zaehlung']['fehler']} Fehler, {p['zaehlung']['hinweise']} Hinweise")
    return {"nicht bestanden": 1, "unvollstaendig": 2}.get(p["gesamturteil"], 0)


if __name__ == "__main__":
    sys.exit(main())
