# Qualitätsbericht – Stufe Endabnahme

- Video: `drei_wesen_v2`
- Zeitpunkt: 2026-11-29 11:09:04
- Stil: folklore_horror – kalibrierte Toleranzen
- **Ergebnis: durchgefallen**
- Streng gezählt: 12 von 22 Stilmerkmalen im Referenzbereich, 7 nur in Toleranz (zählen als bestanden), 2 Hinweis(e), 1 Fehler, 0 fehlend, 0 entfallen

## Technik

| Merkmal | Ist | Soll | Status |
|---|---|---|---|
| Auflösung | 1080×1920 | 1080×1920 | ok |
| Bildrate | 30 | 30 | ok |
| Dauer | 30 s | 29–31 s | ok |
| Video-Codec | h264 | h264 | ok |
| Pixel-Format | yuv420p | yuv420p | ok |

## Stilvergleich mit den Referenzen

| Bereich | Merkmal | Ist | Referenzbereich (Toleranz) | Status |
|---|---|---|---|---|
| Bild | Anzahl Szenen (durch Abblende oder Schnitt getrennt) – umgerechnet auf 30 s | 6 | 4.9 … 6.1 (±1) | im Referenzbereich |
| Bild | typische Szenenlaenge | 4.95 | 3.92 … 6.03 (±1.6101) | im Referenzbereich |
| Bild | harte Schnitte (Rest sind Abblenden) – umgerechnet auf 30 s | 2 | 1 … 2.2 (±1) | im Referenzbereich |
| Bild | Dauer einer Abblende in Bildern | 8 | 6 … 7 (±1.0001) | in Toleranz |
| Bild | Kamerasprünge innerhalb von Szenen – umgerechnet auf 30 s | 4 | 1.2 … 3.1 (±1.2) | in Toleranz |
| Bild | Kamera-Einstellungen insgesamt – umgerechnet auf 30 s | 9 | 6.1 … 8 (±1.7) | in Toleranz |
| Bild | typische Dauer einer Einstellung | 3.23 | 2.67 … 3.5 (±0.7101) | im Referenzbereich |
| Bild | Anteil der Einstellungen mit Zoomfahrt | 0.62 | 0.4 … 0.82 (±0.2501) | im Referenzbereich |
| Bild | Kamerawackler – umgerechnet auf 30 s | 2 | 1 … 1.4 (±1) | in Toleranz |
| Bild | mittlere Bildhelligkeit (0-255) | 86.3 | 65.2 … 94.4 (±19.4001) | im Referenzbereich |
| Bild | Anteil dunkler Bilder (Nacht/Innen) | 0.28 | 0.21 … 0.66 (±0.2891) | im Referenzbereich |
| Bild | Detaildichte (Anteil Kantenpixel) | 0.0449 | 0.0285 … 0.0497 (±0.0131) | im Referenzbereich |
| Bild | Korn / Rauschen in ruhigen Flaechen | 0.423 | 0.486 … 0.518 (±0.0201) | FEHLER |
| Bild | Helligkeitsleben in ruhigen Einstellungen (zu niedrig = totes Bild, zu hoch = Flackern) | 0.0908 | 0.164 … 0.222 (±0.0407) | Hinweis (Grenzwert vorlaeufig) |
| Ton | Gesamtlautheit (LUFS) | -16.4 | -17.2 … -15.4 (±1.2001) | im Referenzbereich |
| Ton | Lautheitsumfang (LU) | 3 | 3.7 … 4.2 (±0.5001) | Hinweis |
| Ton | Spitzenpegel höchstens −1 dBTP (eigenes Ziel; die Referenzen übersteuern teils bis +2,8 dBTP) | -1.5 | -30 … -1 (±1.8001) | im Referenzbereich |
| Ton | Stereo-Korrelation (nahe 1 = fast mono) | 0.977 | 0.953 … 0.972 (±0.0171) | in Toleranz |
| Ton | Abstand Musikbett zur Stimme in Sprechpausen (dB) | 5.2 | 6.1 … 9.5 (±2.9001) | in Toleranz |
| Ton | Bassanteil des Musikbetts | 0.697 | 0.558 … 0.8 (±0.1651) | im Referenzbereich |
| Ton | Sprechtempo (Woerter pro Minute) | 140.6 | 141.8 … 143.2 (±3.0001) | in Toleranz |
| Ton | Pause nach Satzende (s) | 0.86 | 0.79 … 0.86 (±0.0601) | im Referenzbereich |

Lesehilfe: *im Referenzbereich* = zwischen kleinstem und größtem Wert der drei Referenzen; *in Toleranz* = knapp außerhalb; *Hinweis* = ansehen; *FEHLER* = deutlich außerhalb.

Regel: Toleranz = max(min_tol, toleranz × Bereichsbreite) je Merkmal (qa/referenzbereiche.json). Bis ±1 Toleranz außerhalb des Bereichs = *in Toleranz* (bestanden), bis ±2 Toleranzen = *Hinweis*, darüber = *FEHLER*. Ein fehlender Messwert ergibt einen Hinweis, keinen Fehler. Die Lautheitsspitze (≤ −1 dBTP) ist eine Technik-Norm, kein Referenzwert – die drei Referenzen überschreiten sie selbst.
