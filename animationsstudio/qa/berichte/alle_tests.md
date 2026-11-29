# Alle Tests

Ausgefuehrt am 29.11.2026 21:04 auf dem Stand `f2e88a6` (plus nicht eingecheckte Aenderungen, falls vorhanden).

**511 von 512 Testfaellen bestanden** in 16 Testschritten; dazu 1 Rechenschritt(e) und das Testinventar, die keine Tests sind.

| Schritt | Art | Ergebnis | Rueckgabe | Dauer | Befehl |
|---|---|---|---|---|---|
| 05 Szenenpruefung, 30 eingebaute Fehler | test | 30 von 30 | 0 | 30.8 s | `/opt/blender/blender -b --factory-startup -P skripte/05_pruefung_selbsttest.py` |
| 09 Figuren, Mimik, Gesten, Fingerabdruecke | test | 26 von 26 | 0 | 11.7 s | `/opt/blender/blender -b --factory-startup -P skripte/09_figuren_und_mimik_pruefen.py -- --ohne-bilder` |
| 14 Gangarten (alt unveraendert, neu mit Grenzen) | test | 33 von 33 | 0 | 3.5 s | `/opt/blender/blender -b --factory-startup -P skripte/14_gang_pruefen.py` |
| 15 Schauplatz-Fingerabdruecke berechnen | berechnung | 20 Fingerabdruecke geschrieben | 0 | 5.6 s | `/opt/blender/blender -b --factory-startup -P skripte/15_umgebung_fingerabdruck.py -- --aus qa/berichte/umgebung_fingerabdruck_aktuell.json --stufen True,voll,deutlich,probe12` |
| Umgebung unveraendert (aktuell gegen feste Vergleichswerte) | test | 25 von 25 | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/umgebung_unveraendert.py qa/referenz/umgebung_fingerabdruck_a10.json qa/berichte/umgebung_fingerabdruck_aktuell.json --referenz qa/referenz/umgebung_fingerabdruck_a11.json` |
| 17 Kopfumriss an echten Figuren (Auftrag 12) | test | 25 von 25 | 0 | 28.2 s | `/opt/blender/blender -b --factory-startup -P skripte/17_kopfumriss_pruefen.py -- --bilder` |
| A10-Demo: alter Weg Geschichte -> Storyboard unveraendert | test | 17 von 17 | 0 | 283.8 s | `/root/.horror-venv/bin/python qa/a10_demo_wiederholen.py` |
| Pruefwerkzeuge | test | 80 von 80 | 0 | 5.3 s | `/root/.horror-venv/bin/python qa/selbsttest_pruefwerkzeuge.py` |
| Kameramessung an Clips mit bekannter Kamera (Auftrag 12) | test | 21 von 22 | 0 | 74.0 s | `/root/.horror-venv/bin/python qa/kameramessung_selbsttest.py` |
| Figurenabstand und Kamera-Abgleich (Auftrag 12) | test | 19 von 19 | 0 | 0.7 s | `/root/.horror-venv/bin/python qa/abstand_abgleich_selbsttest.py` |
| Stilbibliothek | test | 18 von 18 | 0 | 0.5 s | `/root/.horror-venv/bin/python qa/stile_selbsttest.py` |
| Automatik (Geschichte -> Plan) | test | 27 von 27 | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/automatik_selbsttest.py` |
| Selbstkorrektur | test | 29 von 29 | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/selbstkorrektur_selbsttest.py` |
| Produktionskette (Bausteine) | test | 18 von 18 | 0 | 0.1 s | `/root/.horror-venv/bin/python qa/kette_selbsttest.py` |
| Stilprofile = Messdaten | test | 3 von 3 | 0 | 0.2 s | `/root/.horror-venv/bin/python werkzeuge/stilprofile_erzeugen.py --pruefen` |
| Kern: Fundament – Modell, Register, Adapter, Tore (Auftrag 13) | test | 115 von 115 | 0 | 0.1 s | `/root/.horror-venv/bin/python qa/kern_selbsttest.py` |
| Kern: Steuerung mit echtem Bau, Geschichten A und C (Auftrag 13) | test | 25 von 25 | 0 | 308.8 s | `/root/.horror-venv/bin/python qa/kern_lauf_test.py` |
| Testinventar | auswertung | TESTINVENTAR 513 Faelle, 259 Regeln, 108 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | 0 | 0.2 s | `/root/.horror-venv/bin/python qa/testinventar.py` |
| Qualitaetsmatrix (Verweise auf Testfaelle pruefen) | auswertung | QUALITAETSMATRIX 14 Kriterien: 3 mit drei Tests fuer die ganze Definition, 8 fuer einen Teil, 2 unvollstaendig, 1 ohne T | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/qualitaetsmatrix_pruefen.py` |
