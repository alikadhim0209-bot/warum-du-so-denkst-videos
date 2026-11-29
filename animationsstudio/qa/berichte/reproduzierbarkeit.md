# Reproduzierbarkeit der Testlaeufe (Auftrag 12)

Erzeugt von `qa/reproduzierbarkeit.py` aus zwei vollstaendigen Laeufen von `qa/alle_tests.py` (2026-11-29 19:12:26 und 2026-11-29 19:20:18).

Ergebnis: **beide Laeufe liefern fuer jeden der 373 Testfaelle dasselbe Ergebnis**.

| Skript | Faelle lauf1 | Faelle lauf2 | bestanden lauf1 | bestanden lauf2 | jeder Fall gleich |
|---|---|---|---|---|---|
| 05 | 31 | 31 | 31 | 31 | ja |
| 09 | 26 | 26 | 26 | 26 | ja |
| pw | 80 | 80 | 80 | 80 | ja |
| stile | 18 | 18 | 18 | 18 | ja |
| automatik | 27 | 27 | 27 | 27 | ja |
| profile | 3 | 3 | 3 | 3 | ja |
| gang | 33 | 33 | 33 | 33 | ja |
| korrektur | 29 | 29 | 29 | 29 | ja |
| kette | 18 | 18 | 18 | 18 | ja |
| umgebung | 25 | 25 | 25 | 25 | ja |
| kopfumriss | 25 | 25 | 25 | 25 | ja |
| kamera | 22 | 22 | 21 | 21 | ja |
| a10demo | 17 | 17 | 17 | 17 | ja |
| abstand | 19 | 19 | 19 | 19 | ja |

## Schritte des Testlaufs

| Schritt | Art | lauf1 | lauf2 | gleich |
|---|---|---|---|---|
| 05 Szenenpruefung, 30 eingebaute Fehler | test | 30 von 30 | 30 von 30 | ja |
| 09 Figuren, Mimik, Gesten, Fingerabdruecke | test | 26 von 26 | 26 von 26 | ja |
| 14 Gangarten (alt unveraendert, neu mit Grenzen) | test | 33 von 33 | 33 von 33 | ja |
| 15 Schauplatz-Fingerabdruecke berechnen | berechnung | 20 Fingerabdruecke geschrieben | 20 Fingerabdruecke geschrieben | ja |
| Umgebung unveraendert (aktuell gegen feste Vergleichswerte) | test | 25 von 25 | 25 von 25 | ja |
| 17 Kopfumriss an echten Figuren (Auftrag 12) | test | 25 von 25 | 25 von 25 | ja |
| A10-Demo: alter Weg Geschichte -> Storyboard unveraendert | test | 17 von 17 | 17 von 17 | ja |
| Pruefwerkzeuge | test | 80 von 80 | 80 von 80 | ja |
| Kameramessung an Clips mit bekannter Kamera (Auftrag 12) | test | 21 von 22 | 21 von 22 | ja |
| Figurenabstand und Kamera-Abgleich (Auftrag 12) | test | 19 von 19 | 19 von 19 | ja |
| Stilbibliothek | test | 18 von 18 | 18 von 18 | ja |
| Automatik (Geschichte -> Plan) | test | 27 von 27 | 27 von 27 | ja |
| Selbstkorrektur | test | 29 von 29 | 29 von 29 | ja |
| Produktionskette (Bausteine) | test | 18 von 18 | 18 von 18 | ja |
| Stilprofile = Messdaten | test | 3 von 3 | 3 von 3 | ja |
| Testinventar | auswertung | TESTINVENTAR 373 Faelle, 174 Regeln, 60 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | TESTINVENTAR 373 Faelle, 174 Regeln, 60 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | ja |

## Dateien, die jeder Lauf neu schreibt (Pruefsumme MD5)

Gleich = Byte fuer Byte dieselbe Datei. Verschieden heisst nicht falsch: manche Protokolle enthalten Messwerte mit Rundungsrauschen oder Pfade.

| Datei | gleich |
|---|---|
| `qa/berichte/umgebung_fingerabdruck_aktuell.json` | ja |
| `qa/berichte/umgebung_unveraendert.json` | ja |
| `qa/berichte/kopfumriss_auftrag12.json` | ja |
| `qa/berichte/selbsttest_pruefwerkzeuge.json` | ja |
| `qa/berichte/kameramessung_auftrag12.json` | ja |
| `qa/berichte/abstand_abgleich_selbsttest.json` | ja |
| `qa/berichte/stile_selbsttest.json` | ja |
| `qa/berichte/automatik_selbsttest.json` | ja |
| `qa/berichte/selbstkorrektur_selbsttest.json` | ja |
| `qa/berichte/kette_selbsttest.json` | ja |
| `qa/berichte/gang_auftrag11.json` | ja |
| `qa/berichte/figuren_mimik_auftrag10.json` | ja |
| `qa/berichte/a10_demo_wiederholung_a12.json` | ja |
| `qa/berichte/testinventar.json` | nein |
