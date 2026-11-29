# Qualitätsbericht – Stufe Endabnahme

- Video: `drei_wesen_v2`
- Zeitpunkt: 2026-11-29 11:00:10
- Stil: STYLE_003 – Hachishakusama (Ref2 (ref2_hachishakusama))
- **Ergebnis: durchgefallen**
- Streng gezählt: 1 von 22 Stilmerkmalen im Referenzbereich, 15 nur in Toleranz (zählen als bestanden), 1 Hinweis(e), 5 Fehler, 0 fehlend, 0 entfallen

## Technik

| Merkmal | Ist | Soll | Status |
|---|---|---|---|
| Auflösung | 1080×1920 | 1080×1920 | ok |
| Bildrate | 30 | 30 | ok |
| Dauer | 30 s | 29–31 s | ok |
| Video-Codec | h264 | h264 | ok |
| Pixel-Format | yuv420p | yuv420p | ok |

## Stilvergleich mit STYLE_003 – Hachishakusama (Ref2 (ref2_hachishakusama))

| Bereich | Merkmal | Ist | Referenzbereich (Toleranz) | Status |
|---|---|---|---|---|
| Bild | Anzahl Szenen (durch Abblende oder Schnitt getrennt) – umgerechnet auf 30 s | 6 | 5.1 … 5.1 (±1) | in Toleranz |
| Bild | typische Szenenlaenge | 4.95 | 5.53 … 5.53 (±0.633) | in Toleranz |
| Bild | harte Schnitte (Rest sind Abblenden) – umgerechnet auf 30 s | 2 | 1 … 1 (±1) | in Toleranz |
| Bild | Dauer einer Abblende in Bildern | 8 | 7 … 7 (±2) | in Toleranz |
| Bild | Kamerasprünge innerhalb von Szenen – umgerechnet auf 30 s | 4 | 1.2 … 1.2 (±1) | FEHLER |
| Bild | Kamera-Einstellungen insgesamt – umgerechnet auf 30 s | 9 | 6.1 … 6.1 (±1) | FEHLER |
| Bild | typische Dauer einer Einstellung | 3.23 | 3.5 … 3.5 (±0.5) | in Toleranz |
| Bild | Anteil der Einstellungen mit Zoomfahrt | 0.62 | 0.82 … 0.82 (±0.084) | FEHLER |
| Bild | Kamerawackler – umgerechnet auf 30 s | 2 | 1 … 1 (±1) | in Toleranz |
| Bild | mittlere Bildhelligkeit (0-255) | 86.3 | 94.4 … 94.4 (±12) | in Toleranz |
| Bild | Anteil dunkler Bilder (Nacht/Innen) | 0.28 | 0.21 … 0.21 (±0.09) | in Toleranz |
| Bild | Detaildichte (Anteil Kantenpixel) | 0.0449 | 0.0497 … 0.0497 (±0.0064) | in Toleranz |
| Bild | Korn / Rauschen in ruhigen Flaechen | 0.423 | 0.518 … 0.518 (±0.35) | in Toleranz |
| Bild | Helligkeitsleben in ruhigen Einstellungen (zu niedrig = totes Bild, zu hoch = Flackern) | 0.0908 | 0.2224 … 0.2224 (±0.08) | Hinweis (Grenzwert vorlaeufig) |
| Ton | Gesamtlautheit (LUFS) | -16.4 | -17.2 … -17.2 (±1) | in Toleranz |
| Ton | Lautheitsumfang (LU) | 3 | 4.2 … 4.2 (±1.5) | in Toleranz |
| Ton | Spitzenpegel höchstens −1 dBTP (eigenes Ziel; die Referenzen übersteuern teils bis +2,8 dBTP) | -1.5 | -0.1 … -0.1 (±0.3) | FEHLER |
| Ton | Stereo-Korrelation (nahe 1 = fast mono) | 0.977 | 0.953 … 0.953 (±0.057) | in Toleranz |
| Ton | Abstand Musikbett zur Stimme in Sprechpausen (dB) | 5.2 | 9.5 … 9.5 (±2) | FEHLER |
| Ton | Bassanteil des Musikbetts | 0.697 | 0.8 … 0.8 (±0.121) | in Toleranz |
| Ton | Sprechtempo (Woerter pro Minute) | 140.6 | 141.8 … 141.8 (±6) | in Toleranz |
| Ton | Pause nach Satzende (s) | 0.86 | 0.86 … 0.86 (±0.2) | im Referenzbereich |

Lesehilfe (Einzelstil): *im Referenzbereich* = genau der Wert dieser einen Referenz; *in Toleranz* = höchstens eine Toleranz daneben (Toleranz wie beim gemeinsamen Bereich); *Hinweis* = ansehen; *FEHLER* = deutlich außerhalb.

Regel: Toleranz = max(min_tol, toleranz × Bereichsbreite) je Merkmal (qa/referenzbereiche.json). Bis ±1 Toleranz außerhalb des Bereichs = *in Toleranz* (bestanden), bis ±2 Toleranzen = *Hinweis*, darüber = *FEHLER*. Ein fehlender Messwert ergibt einen Hinweis, keinen Fehler. Die Lautheitsspitze (≤ −1 dBTP) ist eine Technik-Norm, kein Referenzwert – die drei Referenzen überschreiten sie selbst.
