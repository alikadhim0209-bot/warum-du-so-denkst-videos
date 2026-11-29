# Alle Tests

Ausgefuehrt am 29.11.2026 15:23 auf dem Stand `18aab3c` (plus nicht eingecheckte Aenderungen, falls vorhanden).

| Test | Ergebnis | Rueckgabe | Dauer | Befehl |
|---|---|---|---|---|
| 05 Szenenpruefung, 30 eingebaute Fehler | 30 von 30 | 0 | 26.4 s | `/opt/blender/blender -b --factory-startup -P skripte/05_pruefung_selbsttest.py` |
| 09 Figuren, Mimik, Gesten, Fingerabdruecke | 26 von 26 | 0 | 10.3 s | `/opt/blender/blender -b --factory-startup -P skripte/09_figuren_und_mimik_pruefen.py -- --ohne-bilder` |
| 14 Gangarten (alt unveraendert, neu mit Grenzen) | 33 von 33 | 0 | 3.2 s | `/opt/blender/blender -b --factory-startup -P skripte/14_gang_pruefen.py` |
| 15 Schauplatz-Fingerabdruecke (neuer Code) | 15 Fingerabdruecke geschrieben | 0 | 4.4 s | `/opt/blender/blender -b --factory-startup -P skripte/15_umgebung_fingerabdruck.py -- --aus qa/referenz/umgebung_fingerabdruck_a11.json --stufen True,voll,deutlich` |
| Umgebung unveraendert (alt gegen neu) | 15 von 15 | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/umgebung_unveraendert.py qa/referenz/umgebung_fingerabdruck_a10.json qa/referenz/umgebung_fingerabdruck_a11.json` |
| Pruefwerkzeuge | 49 von 49 | 0 | 4.4 s | `/root/.horror-venv/bin/python qa/selbsttest_pruefwerkzeuge.py` |
| Stilbibliothek | 18 von 18 | 0 | 0.5 s | `/root/.horror-venv/bin/python qa/stile_selbsttest.py` |
| Automatik (Geschichte -> Plan) | 27 von 27 | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/automatik_selbsttest.py` |
| Selbstkorrektur | 23 von 23 | 0 | 0.0 s | `/root/.horror-venv/bin/python qa/selbstkorrektur_selbsttest.py` |
| Produktionskette (Bausteine) | 18 von 18 | 0 | 0.2 s | `/root/.horror-venv/bin/python qa/kette_selbsttest.py` |
| Stilprofile = Messdaten | 3 von 3 | 0 | 0.2 s | `/root/.horror-venv/bin/python werkzeuge/stilprofile_erzeugen.py --pruefen` |
| Testinventar | TESTINVENTAR 243 Faelle, 147 Regeln, 56 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | 0 | 0.2 s | `/root/.horror-venv/bin/python qa/testinventar.py` |
