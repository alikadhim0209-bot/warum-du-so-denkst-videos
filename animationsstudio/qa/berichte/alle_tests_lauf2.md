# Alle Tests

Ausgefuehrt am 29.11.2026 19:20 auf dem Stand `12f8ad4` (plus nicht eingecheckte Aenderungen, falls vorhanden).

**371 von 372 Testfaellen bestanden** in 14 Testschritten; dazu 1 Rechenschritt(e) und das Testinventar, die keine Tests sind.

| Schritt | Art | Ergebnis | Rueckgabe | Dauer | Befehl |
|---|---|---|---|---|---|
| 05 Szenenpruefung, 30 eingebaute Fehler | test | 30 von 30 | 0 | 30.6 s | `/opt/blender/blender -b --factory-startup -P skripte/05_pruefung_selbsttest.py` |
| 09 Figuren, Mimik, Gesten, Fingerabdruecke | test | 26 von 26 | 0 | 11.3 s | `/opt/blender/blender -b --factory-startup -P skripte/09_figuren_und_mimik_pruefen.py -- --ohne-bilder` |
| 14 Gangarten (alt unveraendert, neu mit Grenzen) | test | 33 von 33 | 0 | 3.7 s | `/opt/blender/blender -b --factory-startup -P skripte/14_gang_pruefen.py` |
| 15 Schauplatz-Fingerabdruecke berechnen | berechnung | 20 Fingerabdruecke geschrieben | 0 | 6.9 s | `/opt/blender/blender -b --factory-startup -P skripte/15_umgebung_fingerabdruck.py -- --aus qa/berichte/umgebung_fingerabdruck_aktuell.json --stufen True,voll,deutlich,probe12` |
| Umgebung unveraendert (aktuell gegen feste Vergleichswerte) | test | 25 von 25 | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/umgebung_unveraendert.py qa/referenz/umgebung_fingerabdruck_a10.json qa/berichte/umgebung_fingerabdruck_aktuell.json --referenz qa/referenz/umgebung_fingerabdruck_a11.json` |
| 17 Kopfumriss an echten Figuren (Auftrag 12) | test | 25 von 25 | 0 | 42.3 s | `/opt/blender/blender -b --factory-startup -P skripte/17_kopfumriss_pruefen.py -- --bilder` |
| A10-Demo: alter Weg Geschichte -> Storyboard unveraendert | test | 17 von 17 | 0 | 294.9 s | `/root/.horror-venv/bin/python qa/a10_demo_wiederholen.py` |
| Pruefwerkzeuge | test | 80 von 80 | 0 | 6.0 s | `/root/.horror-venv/bin/python qa/selbsttest_pruefwerkzeuge.py` |
| Kameramessung an Clips mit bekannter Kamera (Auftrag 12) | test | 21 von 22 | 0 | 75.0 s | `/root/.horror-venv/bin/python qa/kameramessung_selbsttest.py` |
| Figurenabstand und Kamera-Abgleich (Auftrag 12) | test | 19 von 19 | 0 | 0.8 s | `/root/.horror-venv/bin/python qa/abstand_abgleich_selbsttest.py` |
| Stilbibliothek | test | 18 von 18 | 0 | 0.5 s | `/root/.horror-venv/bin/python qa/stile_selbsttest.py` |
| Automatik (Geschichte -> Plan) | test | 27 von 27 | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/automatik_selbsttest.py` |
| Selbstkorrektur | test | 29 von 29 | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/selbstkorrektur_selbsttest.py` |
| Produktionskette (Bausteine) | test | 18 von 18 | 0 | 0.1 s | `/root/.horror-venv/bin/python qa/kette_selbsttest.py` |
| Stilprofile = Messdaten | test | 3 von 3 | 0 | 0.1 s | `/root/.horror-venv/bin/python werkzeuge/stilprofile_erzeugen.py --pruefen` |
| Testinventar | auswertung | TESTINVENTAR 373 Faelle, 174 Regeln, 60 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | 0 | 0.2 s | `/root/.horror-venv/bin/python qa/testinventar.py` |
