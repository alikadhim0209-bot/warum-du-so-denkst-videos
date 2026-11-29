# Reproduzierbarkeit der Testlaeufe (Auftrag 12)

Erzeugt von `qa/reproduzierbarkeit.py` aus zwei vollstaendigen Laeufen von `qa/alle_tests.py` (2026-11-29 20:50:59 und 2026-11-29 21:04:07).

Ergebnis: **beide Laeufe liefern fuer jeden der 513 Testfaelle dasselbe Ergebnis**.

| Skript | Faelle a13_lauf2 | Faelle a13_lauf3 | bestanden a13_lauf2 | bestanden a13_lauf3 | jeder Fall gleich |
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
| kern | 115 | 115 | 115 | 115 | ja |
| kernlauf | 25 | 25 | 25 | 25 | ja |

## Schritte des Testlaufs

| Schritt | Art | a13_lauf2 | a13_lauf3 | gleich |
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
| Kern: Fundament – Modell, Register, Adapter, Tore (Auftrag 13) | test | 115 von 115 | 115 von 115 | ja |
| Kern: Steuerung mit echtem Bau, Geschichten A und C (Auftrag 13) | test | 25 von 25 | 25 von 25 | ja |
| Testinventar | auswertung | TESTINVENTAR 513 Faelle, 259 Regeln, 108 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | TESTINVENTAR 513 Faelle, 259 Regeln, 108 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | ja |
| Qualitaetsmatrix (Verweise auf Testfaelle pruefen) | auswertung | QUALITAETSMATRIX 14 Kriterien: 3 mit drei Tests fuer die ganze Definition, 8 fuer einen Teil, 2 unvollstaendig, 1 ohne T | QUALITAETSMATRIX 14 Kriterien: 3 mit drei Tests fuer die ganze Definition, 8 fuer einen Teil, 2 unvollstaendig, 1 ohne T | ja |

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
| `qa/berichte/testinventar.json` | ja |
| `qa/berichte/kern_selbsttest.json` | ja |
| `qa/berichte/kern_lauf_test.json` | ja |
