# Qualitätsbericht – Stufe Endabnahme

- Video: `drei_wesen_v2`
- Zeitpunkt: 2026-11-29 11:00:10
- Stil: STYLE_001 – Teke Teke (Ref3 (ref3_teketeke))
- **Ergebnis: durchgefallen**
- Streng gezählt: 0 von 22 Stilmerkmalen im Referenzbereich, 15 nur in Toleranz (zählen als bestanden), 4 Hinweis(e), 3 Fehler, 0 fehlend, 0 entfallen

## Technik

| Merkmal | Ist | Soll | Status |
|---|---|---|---|
| Auflösung | 1080×1920 | 1080×1920 | ok |
| Bildrate | 30 | 30 | ok |
| Dauer | 30 s | 29–31 s | ok |
| Video-Codec | h264 | h264 | ok |
| Pixel-Format | yuv420p | yuv420p | ok |

## Stilvergleich mit STYLE_001 – Teke Teke (Ref3 (ref3_teketeke))

| Bereich | Merkmal | Ist | Referenzbereich (Toleranz) | Status |
|---|---|---|---|---|
| Bild | Anzahl Szenen (durch Abblende oder Schnitt getrennt) – umgerechnet auf 30 s | 6 | 6.1 … 6.1 (±1) | in Toleranz |
| Bild | typische Szenenlaenge | 4.95 | 3.92 … 3.92 (±0.633) | Hinweis |
| Bild | harte Schnitte (Rest sind Abblenden) – umgerechnet auf 30 s | 2 | 2.2 … 2.2 (±1) | in Toleranz |
| Bild | Dauer einer Abblende in Bildern | 8 | 6.5 … 6.5 (±2) | in Toleranz |
| Bild | Kamerasprünge innerhalb von Szenen – umgerechnet auf 30 s | 4 | 2.4 … 2.4 (±1) | Hinweis |
| Bild | Kamera-Einstellungen insgesamt – umgerechnet auf 30 s | 9 | 8 … 8 (±1) | in Toleranz |
| Bild | typische Dauer einer Einstellung | 3.23 | 2.67 … 2.67 (±0.5) | Hinweis |
| Bild | Anteil der Einstellungen mit Zoomfahrt | 0.62 | 0.4 … 0.4 (±0.084) | FEHLER |
| Bild | Kamerawackler – umgerechnet auf 30 s | 2 | 1.4 … 1.4 (±1) | in Toleranz |
| Bild | mittlere Bildhelligkeit (0-255) | 86.3 | 84.6 … 84.6 (±12) | in Toleranz |
| Bild | Anteil dunkler Bilder (Nacht/Innen) | 0.28 | 0.499 … 0.499 (±0.09) | FEHLER |
| Bild | Detaildichte (Anteil Kantenpixel) | 0.0449 | 0.0415 … 0.0415 (±0.0064) | in Toleranz |
| Bild | Korn / Rauschen in ruhigen Flaechen | 0.423 | 0.486 … 0.486 (±0.35) | in Toleranz |
| Bild | Helligkeitsleben in ruhigen Einstellungen (zu niedrig = totes Bild, zu hoch = Flackern) | 0.0908 | 0.1818 … 0.1818 (±0.08) | Hinweis (Grenzwert vorlaeufig) |
| Ton | Gesamtlautheit (LUFS) | -16.4 | -15.4 … -15.4 (±1) | in Toleranz |
| Ton | Lautheitsumfang (LU) | 3 | 4.1 … 4.1 (±1.5) | in Toleranz |
| Ton | Spitzenpegel höchstens −1 dBTP (eigenes Ziel; die Referenzen übersteuern teils bis +2,8 dBTP) | -1.5 | 1 … 1 (±0.3) | FEHLER |
| Ton | Stereo-Korrelation (nahe 1 = fast mono) | 0.977 | 0.972 … 0.972 (±0.057) | in Toleranz |
| Ton | Abstand Musikbett zur Stimme in Sprechpausen (dB) | 5.2 | 6.1 … 6.1 (±2) | in Toleranz |
| Ton | Bassanteil des Musikbetts | 0.697 | 0.723 … 0.723 (±0.121) | in Toleranz |
| Ton | Sprechtempo (Woerter pro Minute) | 140.6 | 143 … 143 (±6) | in Toleranz |
| Ton | Pause nach Satzende (s) | 0.86 | 0.8 … 0.8 (±0.2) | in Toleranz |

Lesehilfe (Einzelstil): *im Referenzbereich* = genau der Wert dieser einen Referenz; *in Toleranz* = höchstens eine Toleranz daneben (Toleranz wie beim gemeinsamen Bereich); *Hinweis* = ansehen; *FEHLER* = deutlich außerhalb.

Regel: Toleranz = max(min_tol, toleranz × Bereichsbreite) je Merkmal (qa/referenzbereiche.json). Bis ±1 Toleranz außerhalb des Bereichs = *in Toleranz* (bestanden), bis ±2 Toleranzen = *Hinweis*, darüber = *FEHLER*. Ein fehlender Messwert ergibt einen Hinweis, keinen Fehler. Die Lautheitsspitze (≤ −1 dBTP) ist eine Technik-Norm, kein Referenzwert – die drei Referenzen überschreiten sie selbst.
