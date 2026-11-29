# Kameramessung: altes Verfahren (a11) gegen korrigiertes Verfahren (a12)

Erzeugt von `qa/metrikvergleich.py` aus den Messberichten in `qa/berichte/`. Dieselben Videos, zwei Verfahren von `qa/videometrik.py`.

| Video | Kennzahl | a11 | a12 |
|---|---|---|---|
| ref1_pocong | Kamerasprunge | 18 | 25 |
|  | Einstellungen | 46 | 48 |
|  | Dauer einer Einstellung (Median, s) | 2.79 | 2.25 |
|  | Anteil mit Zoomfahrt | 0.57 | 0.46 |
|  | Anteil Push-in | 0.45 | 0.42 |
|  | Anteil Pull-out | 0.12 | 0.04 |
|  | Kamerawackler | 8 | 5 |
| | Einstellungen ohne Messwert | 4 | 0 |
| | a12: gemessen mit / unsicher / Arten | | direkt 41, Merkmale 7 / 7 unsicher / fahrt 7, pull_out+schwenk 2, push_in 3, push_in+fahrt 7, push_in+schwenk 10, schwenk 5, statisch 14 |
| ref2_hachishakusama | Kamerasprunge | 7 | 8 |
|  | Einstellungen | 36 | 37 |
|  | Dauer einer Einstellung (Median, s) | 3.5 | 3.77 |
|  | Anteil mit Zoomfahrt | 0.82 | 0.78 |
|  | Anteil Push-in | 0.7 | 0.7 |
|  | Anteil Pull-out | 0.12 | 0.08 |
|  | Kamerawackler | 6 | 6 |
| | Einstellungen ohne Messwert | 3 | 0 |
| | a12: gemessen mit / unsicher / Arten | | direkt 27, Merkmale 10 / 10 unsicher / pull_out+schwenk 3, push_in 5, push_in+fahrt 7, push_in+schwenk 14, schwenk 3, statisch 5 |
| ref3_teketeke | Kamerasprunge | 14 | 14 |
|  | Einstellungen | 47 | 46 |
|  | Dauer einer Einstellung (Median, s) | 2.67 | 2.88 |
|  | Anteil mit Zoomfahrt | 0.4 | 0.39 |
|  | Anteil Push-in | 0.33 | 0.33 |
|  | Anteil Pull-out | 0.07 | 0.07 |
|  | Kamerawackler | 8 | 8 |
| | Einstellungen ohne Messwert | 4 | 0 |
| | a12: gemessen mit / unsicher / Arten | | direkt 40, Merkmale 6 / 6 unsicher / fahrt 5, pull_out 1, pull_out+fahrt 2, push_in 6, push_in+fahrt 3, push_in+schwenk 6, schwenk 2, statisch 21 |
| drei_wesen | Kamerasprunge | 4 | 3 |
|  | Einstellungen | 10 | 9 |
|  | Dauer einer Einstellung (Median, s) | 2.43 | 3.23 |
|  | Anteil mit Zoomfahrt | 0.78 | 0.78 |
|  | Anteil Push-in | 0.78 | 0.78 |
|  | Anteil Pull-out | 0.0 | 0.0 |
|  | Kamerawackler | 2 | 2 |
| | Einstellungen ohne Messwert | 1 | 0 |
| | a12: gemessen mit / unsicher / Arten | | direkt 6, Merkmale 3 / 3 unsicher / fahrt 1, push_in 1, push_in+fahrt 5, push_in+schwenk 1, statisch 1 |
| drei_wesen_v2 | Kamerasprunge | 4 | 3 |
|  | Einstellungen | 9 | 8 |
|  | Dauer einer Einstellung (Median, s) | 3.23 | 3.3 |
|  | Anteil mit Zoomfahrt | 0.62 | 0.62 |
|  | Anteil Push-in | 0.62 | 0.62 |
|  | Anteil Pull-out | 0.0 | 0.0 |
|  | Kamerawackler | 2 | 2 |
| | Einstellungen ohne Messwert | 1 | 0 |
| | a12: gemessen mit / unsicher / Arten | | direkt 6, Merkmale 2 / 2 unsicher / fahrt 1, push_in 3, push_in+fahrt 2, schwenk 1, statisch 1 |
| eigen_mittagsfrau | Kamerasprunge | 0 | 0 |
|  | Einstellungen | 32 | 32 |
|  | Dauer einer Einstellung (Median, s) | 5.0 | 5.0 |
|  | Anteil mit Zoomfahrt | 0.69 | 0.62 |
|  | Anteil Push-in | 0.66 | 0.62 |
|  | Anteil Pull-out | 0.03 | 0.0 |
|  | Kamerawackler | 4 | 4 |
| | Einstellungen ohne Messwert | 3 | 0 |
| | a12: gemessen mit / unsicher / Arten | | direkt 29, Merkmale 3 / 3 unsicher / fahrt 1, push_in 17, push_in+fahrt 2, push_in+schwenk 1, statisch 11 |
| kette_test_kette | Kamerasprunge | 2 | 3 |
|  | Einstellungen | 4 | 5 |
|  | Dauer einer Einstellung (Median, s) | 2.82 | 2.63 |
|  | Anteil mit Zoomfahrt | 0.0 | 0.4 |
|  | Anteil Push-in | 0.0 | 0.4 |
|  | Anteil Pull-out | 0.0 | 0.0 |
|  | Kamerawackler | 1 | 1 |
| | Einstellungen ohne Messwert | 2 | 0 |
| | a12: gemessen mit / unsicher / Arten | | direkt 3, Merkmale 2 / 2 unsicher / fahrt 2, push_in 2, statisch 1 |
| kette_test_kette_deutlich | Kamerasprunge | 2 | 3 |
|  | Einstellungen | 4 | 5 |
|  | Dauer einer Einstellung (Median, s) | 2.82 | 2.63 |
|  | Anteil mit Zoomfahrt | 0.0 | 0.4 |
|  | Anteil Push-in | 0.0 | 0.4 |
|  | Anteil Pull-out | 0.0 | 0.0 |
|  | Kamerawackler | 1 | 1 |
| | Einstellungen ohne Messwert | 2 | 0 |
| | a12: gemessen mit / unsicher / Arten | | direkt 3, Merkmale 2 / 2 unsicher / fahrt 1, push_in 2, schwenk 1, statisch 1 |

## Referenzbereiche: geltend (aus a11) und was sich aus a12 ergaebe

Die geltenden Bereiche in `qa/referenzbereiche.json` sind unveraendert. Die rechte Spalte ist nur eine Rechnung: kleinster und groesster Wert der drei Referenzvideos nach dem korrigierten Verfahren.

| Kennzahl | geltender Bereich (a11) | Bereich nach a12 | Werte der drei Referenzen a11 | a12 |
|---|---|---|---|---|
| Kamerasprunge | 7 … 18 | 8 … 25 | [18, 7, 14] | [25, 8, 14] |
| Einstellungen | 36 … 47 | 37 … 48 | [46, 36, 47] | [48, 37, 46] |
| Dauer einer Einstellung (Median, s) | 2.67 … 3.5 | 2.25 … 3.77 | [2.79, 3.5, 2.67] | [2.25, 3.77, 2.88] |
| Anteil mit Zoomfahrt | 0.4 … 0.82 | 0.39 … 0.78 | [0.57, 0.82, 0.4] | [0.46, 0.78, 0.39] |
| Kamerawackler | 6 … 8 | 5 … 8 | [8, 6, 8] | [5, 6, 8] |
