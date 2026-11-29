# Kalibrierte Toleranzen (Auftrag 10)

Toleranz = max(größter Leave-one-out-Abstand der drei Referenzen, Messgenauigkeit). Faktor = alte Toleranz / neue Toleranz (> 1: die alte Regel war großzügiger).

| Merkmal | Ref1 · Ref2 · Ref3 | Leave-one-out | Messgenauigkeit | Toleranz alt | Toleranz neu | Faktor | bestimmt durch |
|---|---|---|---|---|---|---|---|
| Anzahl Szenen (durch Abblende oder Schnitt getrennt) | 29 · 30 · 36 | 1 · 0 · 6 | 1 | 4 | 6.0001 | 0.67 | Streuung der Referenzen |
| typische Szenenlaenge | 6.03 · 5.53 · 3.92 | 0.5 · 0 · 1.61 | 0.0333 | 0.633 | 1.6101 | 0.39 | Streuung der Referenzen |
| harte Schnitte (Rest sind Abblenden) | 9 · 6 · 13 | 0 · 3 · 4 | 1 | 3.5 | 4.0001 | 0.87 | Streuung der Referenzen |
| Dauer einer Abblende in Bildern | 6 · 7 · 6.5 | 0.5 · 0.5 · 0 | 1 | 2 | 1.0001 | 2.0 | Messgenauigkeit |
| Kamerasprünge innerhalb von Szenen | 18 · 7 · 14 | 4 · 7 · 0 | 1 | 3.3 | 7.0001 | 0.47 | Streuung der Referenzen |
| Kamera-Einstellungen insgesamt | 46 · 36 · 47 | 0 · 10 · 1 | 1 | 5 | 10.0001 | 0.5 | Streuung der Referenzen |
| typische Dauer einer Einstellung | 2.79 · 3.5 · 2.67 | 0 · 0.71 · 0.12 | 0.0333 | 0.5 | 0.7101 | 0.7 | Streuung der Referenzen |
| Anteil der Einstellungen mit Zoomfahrt | 0.57 · 0.82 · 0.4 | 0 · 0.25 · 0.17 | 0.02 | 0.084 | 0.2501 | 0.34 | Streuung der Referenzen |
| Kamerawackler | 8 · 6 · 8 | 0 · 2 · 0 | 1 | 3 | 2.0001 | 1.5 | Streuung der Referenzen |
| mittlere Bildhelligkeit (0-255) | 65.2 · 94.4 · 84.6 | 19.4 · 9.8 · 0 | 2 | 12 | 19.4001 | 0.62 | Streuung der Referenzen |
| Anteil dunkler Bilder (Nacht/Innen) | 0.657 · 0.21 · 0.499 | 0.158 · 0.289 · 0 | 0.02 | 0.09 | 0.2891 | 0.31 | Streuung der Referenzen |
| Detaildichte (Anteil Kantenpixel) | 0.0285 · 0.0497 · 0.0415 | 0.013 · 0.0082 · 0 | 0.002 | 0.0064 | 0.0131 | 0.49 | Streuung der Referenzen |
| Korn / Rauschen in ruhigen Flaechen | 0.505 · 0.518 · 0.486 | 0 · 0.013 · 0.019 | 0.02 | 0.35 | 0.0201 | 17.41 | Messgenauigkeit |
| Helligkeitsleben in ruhigen Einstellungen (zu niedrig = totes Bild, zu hoch = Flackern) | 0.164 · 0.2224 · 0.1818 | 0.0178 · 0.0406 · 0 | 0.01 | 0.08 | 0.0407 | 1.97 | Streuung der Referenzen |
| Gesamtlautheit (LUFS) | -16.6 · -17.2 · -15.4 | 0 · 0.6 · 1.2 | 0.5 | 1 | 1.2001 | 0.83 | Streuung der Referenzen |
| Lautheitsumfang (LU) | 3.7 · 4.2 · 4.1 | 0.4 · 0.1 · 0 | 0.5 | 1.5 | 0.5001 | 3.0 | Messgenauigkeit |
| Spitzenpegel höchstens −1 dBTP (eigenes Ziel; die Referenzen übersteuern teils bis +2,8 dBTP) | 2.8 · -0.1 · 1 | 1.8 · 1.1 · 0 | 0.5 | 0.3 | 1.8001 | 0.17 | Streuung der Referenzen |
| Stereo-Korrelation (nahe 1 = fast mono) | 0.97 · 0.953 · 0.972 | 0 · 0.017 · 0.002 | 0.01 | 0.057 | 0.0171 | 3.33 | Streuung der Referenzen |
| Abstand Musikbett zur Stimme in Sprechpausen (dB) | 9 · 9.5 · 6.1 | 0 · 0.5 · 2.9 | 0.5 | 2 | 2.9001 | 0.69 | Streuung der Referenzen |
| Bassanteil des Musikbetts | 0.558 · 0.8 · 0.723 | 0.165 · 0.077 · 0 | 0.02 | 0.121 | 0.1651 | 0.73 | Streuung der Referenzen |
| Sprechtempo (Woerter pro Minute) | 143.2 · 141.8 · 143 | 0.2 · 1.2 · 0 | 3 | 6 | 3.0001 | 2.0 | Messgenauigkeit |
| Pause nach Satzende (s) | 0.79 · 0.86 · 0.8 | 0.01 · 0.06 · 0 | 0.0333 | 0.2 | 0.0601 | 3.33 | Streuung der Referenzen |

## Gegenprobe: jede Referenz gegen den Bereich der beiden anderen

| Referenz | alte Toleranzen | kalibrierte Toleranzen |
|---|---|---|
| ref1_pocong | FEHLER: 2, Hinweis: 4, im Referenzbereich: 9, in Toleranz: 7 | im Referenzbereich: 9, in Toleranz: 13 |
| ref2_hachishakusama | FEHLER: 4, Hinweis: 3, im Referenzbereich: 2, in Toleranz: 13 | im Referenzbereich: 2, in Toleranz: 20 |
| ref3_teketeke | FEHLER: 2, Hinweis: 4, im Referenzbereich: 12, in Toleranz: 4 | im Referenzbereich: 12, in Toleranz: 10 |

Bei den kalibrierten Toleranzen liegt jede Referenz per Konstruktion höchstens „in Toleranz“ zu den beiden anderen – das ist die Definition, kein Prüfergebnis. Aussagekräftig ist der Vergleich eines eigenen Films mit beiden Regelsätzen.
