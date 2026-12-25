# aceleben01 – Stimme: Schnitt und Zeiten

Geschrieben von `werkzeug/baue_stimme.py`. Nicht von Hand ändern, das Werkzeug überschreibt die Datei.

## Stand

- **Teil 1 (Sätze 1–44): echt.** Erstes Wort bei 0.055 s, letztes Wort endet bei 146.335 s (2:26.34). Datei `stimme_teil1.wav`: 146.835 s, beginnt in der Filmzeit bei 0.000 s.
  Dauer Teil 1 von Satz 1 bis zum Beginn von Satz 45: 147.335 s (2:27.34).
- Teil 2 (Sätze 45–88): **geschätzt**, an das Ende davor angeschlossen (Satz 45 beginnt bei 147.335 s).
- Teil 3 (Sätze 89–133): **geschätzt**, an das Ende davor angeschlossen (Satz 89 beginnt bei 272.193 s).
- Letzter echter Satz: 44. Filmlänge in `zeiten.json`: 395.325 s (6:35.32), davon der Rest geschätzt.
- Tonformat: WAV, mono, 48000 Hz, 24 bit. Lautheit je Aufnahme -21.0 LUFS, höchste Spitze -2.72 dBFS.
- Für den Renderer: `--ton <Pfad>/stimme.wav` (er nimmt WAV oder MP3, legt den Ton ab dem Startbild an und macht AAC 192k daraus). Für den fertigen Film tritt später die Mischung an diese Stelle (Heft 03, 10.3: Stereo, 48 kHz, 24 bit, −14 LUFS).
- Teil 2 bleibt geschaetzt (keine sitzungen_teil2.json).
- Teil 3 bleibt geschaetzt (keine sitzungen_teil3.json).

## Sätze

Zeiten in Sekunden Filmzeit. „Pause danach“ = vom Ende des Satzes bis zum ersten Wort des nächsten. „gesetzt“ = Pause zwischen zwei Stücken aus der festen Tabelle (gemessen von hörbarem Ende bis hörbarem Anfang), „Aufnahme“ = so gesprochen, „Teilgrenze“ = gewollt 1,0 s.

| Satz | Start | Ende | Dauer | Aufnahme | Sprecher | Pause danach | Art |
|---|---|---|---|---|---|---|---|
| 1 | 0.055 | 4.325 | 4.270 | 01-E | Erzähler | 0.310 | gesetzt 0.30 |
| 2 | 4.635 | 7.995 | 3.360 | 01-R2 | ace | 0.230 | gesetzt 0.22 |
| 3 | 8.225 | 9.365 | 1.140 | 01-E | Erzähler | 0.250 | gesetzt 0.20 |
| 4 | 9.615 | 11.525 | 1.910 | 01-R4 | mann | 0.290 | gesetzt 0.28 |
| 5 | 11.815 | 13.835 | 2.020 | 01-E | Erzähler | 0.500 | gesetzt 0.50 |
| 6 | 14.335 | 16.425 | 2.090 | 02-E | Erzähler | 0.620 | Aufnahme |
| 7 | 17.045 | 20.175 | 3.130 | 02-E | Erzähler | 0.540 | Aufnahme |
| 8 | 20.715 | 22.955 | 2.240 | 02-E | Erzähler | 0.420 | Aufnahme |
| 9 | 23.375 | 25.815 | 2.440 | 02-E | Erzähler | 0.450 | gesetzt 0.45 |
| 10 | 26.265 | 30.375 | 4.110 | 03-E | Erzähler | 0.590 | Aufnahme |
| 11 | 30.965 | 34.785 | 3.820 | 03-E | Erzähler | 0.460 | Aufnahme |
| 12 | 35.245 | 38.585 | 3.340 | 03-E | Erzähler | 0.510 | gesetzt 0.50 |
| 13 | 39.095 | 42.955 | 3.860 | 04-E | Erzähler | 0.290 | Aufnahme |
| 14 | 43.245 | 46.685 | 3.440 | 04-E | Erzähler | 0.530 | Aufnahme |
| 15 | 47.215 | 51.555 | 4.340 | 04-E | Erzähler | 0.260 | gesetzt 0.25 |
| 16 | 51.815 | 54.275 | 2.460 | 04-R16 | garp | 0.360 | gesetzt 0.35 |
| 17 | 54.635 | 57.395 | 2.760 | 04-E | Erzähler | 0.500 | gesetzt 0.50 |
| 18 | 57.895 | 60.175 | 2.280 | 05-E | Erzähler | 0.310 | Aufnahme |
| 19 | 60.485 | 64.765 | 4.280 | 05-E | Erzähler | 0.330 | Aufnahme |
| 20 | 65.095 | 68.475 | 3.380 | 05-E | Erzähler | 0.260 | Aufnahme |
| 21 | 68.735 | 71.725 | 2.990 | 05-E | Erzähler | 0.320 | Aufnahme |
| 22 | 72.045 | 74.395 | 2.350 | 05-E | Erzähler | 0.230 | Aufnahme |
| 23 | 74.625 | 76.805 | 2.180 | 05-E | Erzähler | 0.440 | gesetzt 0.40 |
| 24 | 77.245 | 80.835 | 3.590 | 06-E | Erzähler | 0.440 | Aufnahme |
| 25 | 81.275 | 82.895 | 1.620 | 06-E | Erzähler | 0.360 | Aufnahme |
| 26 | 83.255 | 86.755 | 3.500 | 06-E | Erzähler | 0.500 | gesetzt 0.20 + Atmer 0.30 |
| 27 | 87.255 | 89.675 | 2.420 | 06-R27 | ruffy | 0.430 | gesetzt 0.42 |
| 28 | 90.105 | 92.835 | 2.730 | 06-E | Erzähler | 0.490 | gesetzt 0.48 |
| 29 | 93.325 | 96.925 | 3.600 | 07-E | Erzähler | 0.260 | gesetzt 0.26 |
| 30 | 97.185 | 99.615 | 2.430 | 07-R30 | ace | 0.240 | gesetzt 0.24 |
| 31 | 99.855 | 102.565 | 2.710 | 07-E | Erzähler | 0.540 | Aufnahme |
| 32 | 103.105 | 107.175 | 4.070 | 07-E | Erzähler | 0.390 | gesetzt 0.38 |
| 33 | 107.565 | 110.955 | 3.390 | 08-E | Erzähler | 0.340 | Aufnahme |
| 34 | 111.295 | 115.315 | 4.020 | 08-E | Erzähler | 0.370 | Aufnahme |
| 35 | 115.685 | 117.095 | 1.410 | 08-E | Erzähler | 0.460 | gesetzt 0.44 |
| 36 | 117.555 | 121.545 | 3.990 | 09-E | Erzähler | 0.350 | Aufnahme |
| 37 | 121.895 | 124.785 | 2.890 | 09-E | Erzähler | 0.330 | Aufnahme |
| 38 | 125.115 | 128.135 | 3.020 | 09-E | Erzähler | 0.560 | gesetzt 0.50 |
| 39 | 128.695 | 130.585 | 1.890 | 10-E | Erzähler | 0.480 | Aufnahme |
| 40 | 131.065 | 133.905 | 2.840 | 10-E | Erzähler | 0.330 | gesetzt 0.32 |
| 41 | 134.235 | 138.595 | 4.360 | 10-R41 | ace | 0.510 | gesetzt 0.48 |
| 42 | 139.105 | 140.125 | 1.020 | 10-E | Erzähler | 0.530 | Aufnahme |
| 43 | 140.655 | 142.495 | 1.840 | 10-E | Erzähler | 0.310 | Aufnahme |
| 44 | 142.805 | 146.335 | 3.530 | 10-E | Erzähler | 1.000 | Teilgrenze |

## Stücke (Schnittliste)

Ein Stück = zusammenhängende Sätze aus einer Aufnahme. „aus der Aufnahme“ = Ausschnitt in Sekunden der Roh-Datei (mit Vorlauf und Ausklang). Lautheit nach der Verstärkung, Flüstern nicht mitgemessen.

| Sätze | Aufnahme | aus der Aufnahme | im Film ab | Länge | Lautheit (LUFS) | Abstand zum Ziel |
|---|---|---|---|---|---|---|
| 1 | 01-E | 0.065–4.510 | 0.000 | 4.445 | -22.0 | -1.0 dB |
| 2 | 01-R2 | 0.085–3.620 | 4.580 | 3.535 | -20.8 | +0.2 dB |
| 3 | 01-E | 4.965–6.280 | 8.170 | 1.315 | -19.8 | +1.2 dB |
| 4 | 01-R4 | 0.000–2.120 | 9.525 | 2.120 | -20.8 | +0.2 dB |
| 5 | 01-E | 6.665–8.860 | 11.760 | 2.195 | -19.9 | +1.1 dB |
| 6–9 | 02-E | 0.035–11.680 | 14.290 | 11.645 | -20.9 | +0.1 dB |
| 10–12 | 03-E | 0.065–12.550 | 26.220 | 12.485 | -20.9 | +0.1 dB |
| 13–15 | 04-E | 0.035–12.670 | 39.040 | 12.635 | -20.6 | +0.4 dB |
| 16 | 04-R16 | 0.035–2.670 | 51.760 | 2.635 | -20.9 | +0.1 dB |
| 17 | 04-E | 13.065–16.000 | 54.580 | 2.935 | -23.5 | -2.5 dB |
| 18–23 | 05-E | 0.035–19.110 | 57.850 | 19.075 | -20.8 | +0.2 dB |
| 24–26 | 06-E | 0.015–9.730 | 77.160 | 9.715 | -20.8 | +0.2 dB |
| 27 | 06-R27 | 0.000–2.880 | 86.915 | 2.880 | -20.8 | +0.2 dB |
| 28 | 06-E | 10.275–13.180 | 90.050 | 2.905 | -21.3 | -0.3 dB |
| 29 | 07-E | 0.025–3.800 | 93.270 | 3.775 | -22.0 | -1.0 dB |
| 30 | 07-R30 | 0.055–2.650 | 97.140 | 2.595 | -20.9 | +0.1 dB |
| 31–32 | 07-E | 4.135–11.620 | 99.810 | 7.485 | -20.5 | +0.5 dB |
| 33–35 | 08-E | 0.000–9.680 | 107.535 | 9.680 | -20.8 | +0.2 dB |
| 36–38 | 09-E | 0.000–10.730 | 117.525 | 10.730 | -20.8 | +0.2 dB |
| 39–40 | 10-E | 0.035–5.470 | 128.590 | 5.435 | -21.9 | -0.9 dB |
| 41 | 10-R41 | 0.135–4.670 | 134.180 | 4.535 | -21.0 | -0.0 dB |
| 42–44 | 10-E | 6.065–13.490 | 139.030 | 7.425 | -20.2 | +0.8 dB |

## Lautstärke je Aufnahme

| Aufnahme | Sprecher | gemessen (LUFS) | Verstärkung | Spitze danach (dBFS) | Flüstern |
|---|---|---|---|---|---|
| 01-E | Erzähler | -17.6 | -3.4 dB | -4.6 | – |
| 01-R2 | Ace Kind | -22.4 | +1.4 dB | -2.8 | – |
| 01-R4 | Mann | -16.9 | -4.1 dB | -4.8 | – |
| 02-E | Erzähler | -18.8 | -2.2 dB | -4.2 | – |
| 03-E | Erzähler | -20.5 | -0.5 dB | -2.7 | Satz 12: 5.0 dB unter dem Durchschnitt |
| 04-E | Erzähler | -19.1 | -1.9 dB | -3.6 | Satz 17: 4.0 dB unter dem Durchschnitt |
| 04-R16 | Garp | -19.6 | -1.4 dB | -5.4 | – |
| 05-E | Erzähler | -18.2 | -2.8 dB | -3.9 | – |
| 06-E | Erzähler | -18.4 | -2.6 dB | -4.1 | – |
| 06-R27 | Ruffy Kind | -28.7 | +7.7 dB | -6.1 | – |
| 07-E | Erzähler | -18.1 | -2.9 dB | -3.4 | – |
| 07-R30 | Ace Kind | -19.8 | -1.2 dB | -4.6 | – |
| 08-E | Erzähler | -18.0 | -3.0 dB | -4.4 | – |
| 09-E | Erzähler | -17.7 | -3.3 dB | -4.3 | Satz 38: 5.3 dB unter dem Durchschnitt |
| 10-E | Erzähler | -18.3 | -2.7 dB | -3.9 | Satz 42: 5.6 dB unter dem Durchschnitt |
| 10-R41 | Ace Kind | -19.9 | -1.1 dB | -5.3 | – |

## Auffälligkeiten

- Satz 27 (06-R27): vor dem ersten Wort liegt ein Atmer von 0.30 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- 07-E, Stück ab Satz 31: Wortanfänge, die laut Wortliste in der Stille lagen und auf den Laut geschoben wurden: 1.
- Satz 2, Wort „wäre,“: klingt 0.71 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 16, Wort „erst,“: klingt 0.78 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 29, Wort „Sake“: klingt 0.70 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.

## Schätzung und echt

| Teil | geschätzt | jetzt |
|---|---|---|
| 1 | 125.2 s (2:05.15) | 146.3 s (2:26.28) echt |
| 2 | 123.9 s (2:03.86) | 123.9 s (2:03.86) geschätzt |
| 3 | 122.8 s (2:02.78) | 122.8 s (2:02.78) geschätzt |
