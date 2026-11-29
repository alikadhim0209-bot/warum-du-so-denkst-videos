# Kameramessung an Clips mit bekannter Kamerabewegung (Auftrag 12)

Erzeugt von `qa/kameramessung_selbsttest.py`. Clips und SOLL-Werte: `skripte/18_kameraproben.py` -> `qa/kameraproben/`. Toleranz 0.3 %/s. **21 von 22 Faellen bestanden** (131 von 135 Einzelpruefungen). Nicht bestanden: nah_krampus – eine bekannte, ungeloeste Grenze des Verfahrens (unten erklaert).

| Fall | Schauplatz | gebaut | erkannt | Zoom gebaut / gemessen (%/s) | seitlich gebaut (Ebenen) / gemessen (%/s) | Verfahren | altes Verfahren a11 | Ergebnis |
|---|---|---|---|---|---|---|---|---|
| statisch | dorfstrasse | statisch | statisch | 0.0 / 0.0 | -0.0 bis -0.0 / -0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| push_in | dorfstrasse | push_in | push_in | 3.06 / 3.06 | -0.0 bis -0.0 / 0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| pull_out | dorfstrasse | pull_out | pull_out | -1.48 / -1.48 | -0.0 bis -0.0 / 0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| schwenk | dorfstrasse | schwenk | schwenk | 0.0 / 0.0 | 2.7 bis 2.7 / 2.72 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| fahrt | dorfstrasse | fahrt | fahrt | 0.0 / -0.0 | -3.24 bis -0.32 / -2.16 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| zoom_schwenk | dorfstrasse | push_in+schwenk | push_in+schwenk | 3.06 / 3.08 | 2.7 bis 2.7 / 2.92 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| zoom_fahrt | dorfstrasse | push_in+fahrt | push_in+fahrt | 3.06 / 3.07 | -3.24 bis -0.32 / -2.33 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| pull_out_fahrt | gasse | pull_out+fahrt | pull_out+fahrt | -1.48 / -1.49 | 0.32 bis 3.24 / 2.08 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| ruhig | dorfstrasse | push_in | push_in | 0.6 / 0.6 | -0.0 bis -0.0 / -0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| fast_statisch | dorfstrasse | statisch | statisch | 0.15 / 0.15 | -0.0 bis -0.0 / -0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| fahrt_hoch | dorfstrasse | fahrt | fahrt | 0.0 / 0.01 | -0.0 bis -0.0 / 0.0; hoch 0.24 bis 2.4 / 1.61 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| verfolgung | dorfstrasse | fahrt | fahrt | 0.0 / -0.04 | -14.4 bis -1.41 / -9.59 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| statisch_gasse | gasse | statisch | statisch | 0.0 / 0.0 | -0.0 bis -0.0 / -0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| push_in_gasse | gasse | push_in | push_in | 3.06 / 3.06 | -0.0 bis -0.0 / -0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| statisch_schnee | winterhof, lebendig | statisch | statisch | 0.0 / 0.0 | -0.0 bis -0.0 / -0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| push_in_kind | winterhof, lebendig | push_in | push_in | 2.72 / 2.7 | -0.0 bis -0.0 / -0.01 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| fahrt_kind | winterhof, lebendig | fahrt | fahrt | 0.0 / 0.0 | -3.24 bis -0.32 / -2.16 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| statisch_krampus | winterhof, lebendig | statisch | statisch | 0.0 / 0.01 | -0.0 bis -0.0 / -0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| sprung E1 | winterhof, lebendig | push_in | push_in | 3.02 / 3.0 | -0.0 bis -0.0 / -0.01 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| sprung E2 | winterhof, lebendig | statisch | statisch | 0.0 / 0.0 | -0.0 bis -0.0 / 0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| schlussblende | winterhof, lebendig | push_in | push_in | 2.72 / 2.7 | -0.0 bis -0.0 / -0.01 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden |
| ranfahrt | dorfstrasse | push_in | push_in | 0.34 bis 3.74 / 2.44 | -0.0 bis -0.0 / 0.0 | direkt | 1 von 1 ohne Messwert, 0 Spruenge | bestanden – Grenze: Fahrt nach vorn zaehlt als Zoom |
| nah_krampus | winterhof, lebendig | statisch | schwenk (unsicher) | 0.0 / 0.07 | -0.0 bis -0.0 / -19.8 | merkmale | 1 von 2 ohne Messwert, 1 Spruenge | **nicht bestanden (bekannte Grenze)** – Grenze: Figur fuellt das Bild |

## Gescheiterte Einzelpruefungen

- nah_krampus: Anzahl Einstellungen – 2 gemessen, 1 gebaut
- nah_krampus: Anzahl Kamerasprunge – 1 gemessen, 0 gebaut
- nah_krampus: E1 Art statisch – erkannt: schwenk
- nah_krampus: E1 seitlich – x -19.8 %/s (Ebenen -0.00 bis -0.00), y 0.17 %/s (Ebenen 0.00 bis 0.00)
