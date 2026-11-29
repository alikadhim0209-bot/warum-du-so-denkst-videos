# Kopfumriss – Pruefung an echten Figuren (Auftrag 12)

Ergebnis: **bestanden** (25 von 25)

| Test | ok | Messwert |
|---|---|---|
| Muetze vollstaendig sichtbar: kein Befund | ja | Befunde [], Urteil bestanden |
| Muetze vollstaendig sichtbar: im gerenderten Bild liegt in der obersten Zeile nichts von der Figur | ja | 0 abweichende Bildpunkte |
| Bommel oben angeschnitten: FEHLER kopfumriss_stehend, Rand oben, Teil Bommel | ja | Befunde [('kopfumriss_stehend', 'FEHLER')], Teil Bommel, Ueberstand 71.0 Bildpunkte |
| Bommel oben angeschnitten: gemessener Ueberstand = aus der Geometrie berechneter (hoechstens 1 Bildpunkt Abweichung) | ja | gemessen 71.0, berechnet 71.0 |
| Bommel oben angeschnitten: der Kopf selbst ist ganz im Bild (deshalb sah die alte Regel nichts) | ja | kopf_sichtbar 1.0 |
| Bommel oben angeschnitten: Regelstand a11 meldet nichts (die alte Luecke, nachgestellt) | ja | a11: [], bestanden |
| Bommel oben angeschnitten: im gerenderten Bild liegt der Bommel in der obersten Zeile | ja | 128 abweichende Bildpunkte |
| Schirm der Kappe seitlich angeschnitten: FEHLER, Rand rechts, Teil Kappe_Schirm | ja | Befunde [('kopfumriss_stehend', 'FEHLER')], Teil Kappe_Schirm, 57.8 Bildpunkte |
| Hut: der Test-Hut sitzt auf dem Kopf und ragt seitlich ueber ihn hinaus (Voraussetzung des Falls) | ja | Krempe x -0.56..0.56 m, z 1.25..1.28 m; Kopf x -0.27..0.27 m, oben 1.30 m |
| Hut seitlich angeschnitten (Test-Hut am Kopfknochen): FEHLER, Rand links, Teil Hut_Krempe | ja | Befunde [('kopfumriss_stehend', 'FEHLER')], Teil Hut_Krempe, 100.7 Bildpunkte |
| Haare: die Frisur ragt ueber den Kopf hinaus (Voraussetzung des Falls) | ja | Kopf oben 1.300 m, Haare oben 1.358 m |
| Haare oben angeschnitten: FEHLER nach der Bildrandregel (Haare gehoeren zum Kopfumriss) | ja | Befunde [('kopfumriss_stehend', 'FEHLER')], Teil Haar_Wirbel, 35.1 Bildpunkte |
| Haengendes Haar: unterhalb des Kinns reicht es weiter nach rechts als auf Kopfhoehe (Voraussetzung des Falls) | ja | rechter Haarrand auf Kopfhoehe 0.292 m, unter dem Kinn 0.382 m, Kinn bei 2.08 m |
| Haengendes Haar verlaesst das Bild unten und seitlich unterhalb des Kinns (Portraet): kein Befund | ja | Befunde []; Kopfumriss [0.206, 0.0328, 0.9253, 0.4089], Koerperkasten rechts 1.222, unten 2.263 |
| Haar auf Kopfhoehe seitlich angeschnitten (neben dem Gesicht): FEHLER, Rand rechts | ja | Befunde [('kopfumriss_stehend', 'FEHLER')], Teil Haar_Vorn, 44.9 Bildpunkte |
| Normale Kopfbewegung ohne Anschnitt: kein Fehlalarm | ja | Befunde []; Umriss-Oberkante schwankt 0.0261–0.0356 der Bildhoehe, links 0.176–0.310 |
| Normale Kopfbewegung: der Umriss bewegt sich wirklich mit (Bommel schwingt seitlich mehr als 1 % der Bildbreite) | ja | rechte Kante 0.690–0.824 |
| Grossaufnahme mit angeschnittenem Bommel: gewollt (weder Fehler noch Hinweis) | ja | Befunde [('kopfumriss_grossaufnahme', 'OK')], Urteil bestanden |
| Figur geht aus dem Bild, der Schirm erreicht den Rand zuerst: Hinweis (Auftritt/Abgang), kein Fehler durch den Kopfumriss | ja | Befunde [('anschnitt_auftritt', 'HINWEIS'), ('kopfumriss_auftritt', 'HINWEIS')] |
| Krampus steht, Hoerner oben angeschnitten: FEHLER kopfumriss_stehend (die Regel gilt fuer alle Figuren) | ja | Befunde [('kopfumriss_stehend', 'FEHLER'), ('silhouette', 'HINWEIS')], Teil Horn_R |
| Krampus: die aeltere Regel 'silhouette' meldet denselben Rand weiterhin als Hinweis (Ueberschneidung, dokumentiert) | ja | [('silhouette', 'HINWEIS')] |
| Durchscheinend oder deckend: Atemwolke und Augenschein zaehlen nicht zum Kopfumriss, Horn, Ohr und Maehne schon | ja | {'Atem': False, 'Augenschein_L': False, 'Horn_L': True, 'Ohr_L': True, 'Maehne': True} |
| Atemwolke (durchscheinend) ragt seitlich aus dem Bild, alle festen Kopfteile sind im Bild: kein Befund | ja | Befunde []; Atem bis 0.81 m, feste Teile bis 0.47 m, Bildrand 0.64 m; kopfumriss_rand {} |
| Toleranz: 1 Bildpunkt(e) Ueberstand -> kein Befund (Grenze 2 Bildpunkte) | ja | gemessen 1.0 Bildpunkte, Befunde [] |
| Toleranz: 4 Bildpunkt(e) Ueberstand -> FEHLER (Grenze 2 Bildpunkte) | ja | gemessen 4.0 Bildpunkte, Befunde [('kopfumriss_stehend', 'FEHLER')] |
