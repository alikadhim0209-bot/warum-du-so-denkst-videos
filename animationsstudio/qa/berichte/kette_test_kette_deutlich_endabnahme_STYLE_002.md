# Qualitätsbericht – Stufe Endabnahme

- Video: `kette_test_kette_deutlich`
- Zeitpunkt: 2026-11-29 16:10:28
- Stil: STYLE_002 – Pocong (Ref1 (ref1_pocong))
- **Ergebnis: durchgefallen**
- Streng gezählt: 1 von 22 Stilmerkmalen im Referenzbereich, 14 nur in Toleranz (zählen als bestanden), 3 Hinweis(e), 4 Fehler, 0 fehlend, 0 entfallen

## Technik

| Merkmal | Ist | Soll | Status |
|---|---|---|---|
| Auflösung | 1080×1920 | 1080×1920 | ok |
| Bildrate | 30 | 30 | ok |
| Dauer | 13.7 s | 12.7–14.7 s | ok |
| Video-Codec | h264 | h264 | ok |
| Pixel-Format | yuv420p | yuv420p | ok |

## Stilvergleich mit STYLE_002 – Pocong (Ref1 (ref1_pocong))

| Bereich | Merkmal | Ist | Referenzbereich (Toleranz) | Status |
|---|---|---|---|---|
| Bild | Anzahl Szenen (durch Abblende oder Schnitt getrennt) – umgerechnet auf 13.7 s | 2 | 2.3 … 2.3 (±1) | in Toleranz |
| Bild | typische Szenenlaenge | 6.85 | 6.03 … 6.03 (±0.633) | Hinweis |
| Bild | harte Schnitte (Rest sind Abblenden) – umgerechnet auf 13.7 s | 0 | 0.7 … 0.7 (±1) | in Toleranz |
| Bild | Dauer einer Abblende in Bildern | 8 | 6 … 6 (±2) | in Toleranz |
| Bild | Kamerasprünge innerhalb von Szenen – umgerechnet auf 13.7 s | 2 | 1.4 … 1.4 (±1) | in Toleranz |
| Bild | Kamera-Einstellungen insgesamt – umgerechnet auf 13.7 s | 4 | 3.6 … 3.6 (±1) | in Toleranz |
| Bild | typische Dauer einer Einstellung | 2.82 | 2.79 … 2.79 (±0.5) | in Toleranz |
| Bild | Anteil der Einstellungen mit Zoomfahrt | 0 | 0.57 … 0.57 (±0.084) | FEHLER |
| Bild | Kamerawackler – umgerechnet auf 13.7 s | 1 | 0.6 … 0.6 (±1) | in Toleranz |
| Bild | mittlere Bildhelligkeit (0-255) | 75.6 | 65.2 … 65.2 (±12) | in Toleranz |
| Bild | Anteil dunkler Bilder (Nacht/Innen) | 0.282 | 0.657 … 0.657 (±0.09) | FEHLER |
| Bild | Detaildichte (Anteil Kantenpixel) | 0.0154 | 0.0285 … 0.0285 (±0.0064) | FEHLER |
| Bild | Korn / Rauschen in ruhigen Flaechen | 0.377 | 0.505 … 0.505 (±0.35) | in Toleranz |
| Bild | Helligkeitsleben in ruhigen Einstellungen (zu niedrig = totes Bild, zu hoch = Flackern) | 0.157 | 0.164 … 0.164 (±0.08) | in Toleranz |
| Ton | Gesamtlautheit (LUFS) | -16.6 | -16.6 … -16.6 (±1) | im Referenzbereich |
| Ton | Lautheitsumfang (LU) | 2.5 | 3.7 … 3.7 (±1.5) | in Toleranz |
| Ton | Spitzenpegel höchstens −1 dBTP (eigenes Ziel; die Referenzen übersteuern teils bis +2,8 dBTP) | -1.5 | 2.8 … 2.8 (±0.3) | FEHLER |
| Ton | Stereo-Korrelation (nahe 1 = fast mono) | 0.978 | 0.97 … 0.97 (±0.057) | in Toleranz |
| Ton | Abstand Musikbett zur Stimme in Sprechpausen (dB) | 6.8 | 9 … 9 (±2) | Hinweis |
| Ton | Bassanteil des Musikbetts | 0.604 | 0.558 … 0.558 (±0.121) | in Toleranz |
| Ton | Sprechtempo (Woerter pro Minute) | 136.7 | 143.2 … 143.2 (±6) | Hinweis |
| Ton | Pause nach Satzende (s) | 0.99 | 0.79 … 0.79 (±0.2) | in Toleranz |

Lesehilfe (Einzelstil): *im Referenzbereich* = genau der Wert dieser einen Referenz; *in Toleranz* = höchstens eine Toleranz daneben (Toleranz wie beim gemeinsamen Bereich); *Hinweis* = ansehen; *FEHLER* = deutlich außerhalb.

Regel: Toleranz = max(min_tol, toleranz × Bereichsbreite) je Merkmal (qa/referenzbereiche.json). Bis ±1 Toleranz außerhalb des Bereichs = *in Toleranz* (bestanden), bis ±2 Toleranzen = *Hinweis*, darüber = *FEHLER*. Ein fehlender Messwert ergibt einen Hinweis, keinen Fehler. Die Lautheitsspitze (≤ −1 dBTP) ist eine Technik-Norm, kein Referenzwert – die drei Referenzen überschreiten sie selbst.
