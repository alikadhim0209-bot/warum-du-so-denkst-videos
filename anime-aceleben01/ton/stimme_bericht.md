# aceleben01 – Stimme: Schnitt und Zeiten

Geschrieben von `werkzeug/baue_stimme.py`. Nicht von Hand ändern, das Werkzeug überschreibt die Datei.

## Stand

- **Teil 1 (Sätze 1–44): echt.** Erstes Wort bei 0.055 s, letztes Wort endet bei 146.335 s (2:26.34). Datei `stimme_teil1.wav`: 146.835 s, beginnt in der Filmzeit bei 0.000 s.
  Dauer Teil 1 von Satz 1 bis zum Beginn von Satz 45: 147.335 s (2:27.34).
- **Teil 2 (Sätze 45–88): echt.** Erstes Wort bei 147.335 s, letztes Wort endet bei 288.555 s (4:48.56). Datei `stimme_teil2.wav`: 141.765 s, beginnt in der Filmzeit bei 147.290 s.
  Dauer Teil 2 von Satz 45 bis zum Beginn von Satz 89: 142.220 s (2:22.22).
- **Teil 3 (Sätze 89–133): echt.** Erstes Wort bei 289.555 s, letztes Wort endet bei 430.685 s (7:10.69). Datei `stimme_teil3.wav`: 141.680 s, beginnt in der Filmzeit bei 289.505 s.
  Dauer Teil 3 von Satz 89 bis zum Beginn von Satz 134: 141.630 s (2:21.63).
- Letzter echter Satz: 133. Filmlänge in `zeiten.json`: 431.185 s (7:11.19).
- Tonformat: WAV, mono, 48000 Hz, 24 bit. Lautheit je Aufnahme -21.0 LUFS, höchste Spitze -2.00 dBFS.
- Für den Renderer: `--ton <Pfad>/stimme.wav` (er nimmt WAV oder MP3, legt den Ton ab dem Startbild an und macht AAC 192k daraus). Für den fertigen Film tritt später die Mischung an diese Stelle (Heft 03, 10.3: Stereo, 48 kHz, 24 bit, −14 LUFS).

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
| 45 | 147.335 | 150.595 | 3.260 | 11-E | Erzähler | 0.360 | Aufnahme |
| 46 | 150.955 | 154.435 | 3.480 | 11-E | Erzähler | 0.340 | Aufnahme |
| 47 | 154.775 | 158.675 | 3.900 | 11-E | Erzähler | 0.280 | Aufnahme |
| 48 | 158.955 | 161.955 | 3.000 | 11-E | Erzähler | 0.430 | gesetzt 0.42 |
| 49 | 162.385 | 165.955 | 3.570 | 12-E | Erzähler | 0.420 | Aufnahme |
| 50 | 166.375 | 167.345 | 0.970 | 12-E | Erzähler | 0.370 | Aufnahme |
| 51 | 167.715 | 171.265 | 3.550 | 12-E | Erzähler | 0.340 | Aufnahme |
| 52 | 171.605 | 173.125 | 1.520 | 12-E | Erzähler | 0.390 | Aufnahme |
| 53 | 173.515 | 176.945 | 3.430 | 12-E | Erzähler | 0.390 | Aufnahme |
| 54 | 177.335 | 180.375 | 3.040 | 12-E | Erzähler | 0.740 | gesetzt 0.46 + Atmer 0.28 |
| 55 | 181.115 | 182.845 | 1.730 | 13-E | Erzähler | 0.290 | Aufnahme |
| 56 | 183.135 | 185.835 | 2.700 | 13-E | Erzähler | 0.310 | Aufnahme |
| 57 | 186.145 | 189.815 | 3.670 | 13-E | Erzähler | 0.340 | Aufnahme |
| 58 | 190.155 | 192.525 | 2.370 | 13-E | Erzähler | 0.310 | gesetzt 0.30 |
| 59 | 192.835 | 194.395 | 1.560 | 13-R59 | whitebeard | 0.510 | gesetzt 0.50 |
| 60 | 194.905 | 197.405 | 2.500 | 14-E | Erzähler | 0.340 | Aufnahme |
| 61 | 197.745 | 198.915 | 1.170 | 14-E | Erzähler | 0.280 | Aufnahme |
| 62 | 199.195 | 203.525 | 4.330 | 14-E | Erzähler | 0.310 | Aufnahme |
| 63 | 203.835 | 205.285 | 1.450 | 14-E | Erzähler | 0.280 | Aufnahme |
| 64 | 205.565 | 209.635 | 4.070 | 14-E | Erzähler | 0.410 | gesetzt 0.40 |
| 65 | 210.045 | 214.425 | 4.380 | 15-E | Erzähler | 0.250 | gesetzt 0.24 |
| 66 | 214.675 | 219.985 | 5.310 | 15-R66 | marco | 0.460 | gesetzt 0.45 |
| 67 | 220.445 | 222.375 | 1.930 | 15-E | Erzähler | 0.320 | Aufnahme |
| 68 | 222.695 | 225.475 | 2.780 | 15-E | Erzähler | 0.280 | Aufnahme |
| 69 | 225.755 | 228.195 | 2.440 | 15-E | Erzähler | 0.480 | gesetzt 0.48 |
| 70 | 228.675 | 231.505 | 2.830 | 16-E | Erzähler | 0.490 | Aufnahme |
| 71 | 231.995 | 236.915 | 4.920 | 16-E | Erzähler | 0.410 | Aufnahme |
| 72 | 237.325 | 238.805 | 1.480 | 16-E | Erzähler | 0.230 | gesetzt 0.22 |
| 73 | 239.035 | 243.525 | 4.490 | 16-R73 | whitebeard | 0.400 | gesetzt 0.40 |
| 74 | 243.925 | 246.545 | 2.620 | 16-E | Erzähler | 0.460 | Aufnahme |
| 75 | 247.005 | 248.305 | 1.300 | 16-E | Erzähler | 0.520 | gesetzt 0.50 |
| 76 | 248.825 | 251.595 | 2.770 | 17-E | Erzähler | 0.280 | Aufnahme |
| 77 | 251.875 | 255.795 | 3.920 | 17-E | Erzähler | 0.300 | Aufnahme |
| 78 | 256.095 | 259.175 | 3.080 | 17-E | Erzähler | 0.230 | Aufnahme |
| 79 | 259.405 | 263.055 | 3.650 | 17-E | Erzähler | 0.330 | Aufnahme |
| 80 | 263.385 | 266.135 | 2.750 | 17-E | Erzähler | 0.670 | gesetzt 0.44 + Atmer 0.23 |
| 81 | 266.805 | 270.055 | 3.250 | 18-E | Erzähler | 0.400 | Aufnahme |
| 82 | 270.455 | 271.915 | 1.460 | 18-E | Erzähler | 0.270 | gesetzt 0.22 |
| 83 | 272.185 | 275.765 | 3.580 | 18-R83 | whitebeard | 0.340 | gesetzt 0.34 |
| 84 | 276.105 | 277.485 | 1.380 | 18-E | Erzähler | 0.280 | gesetzt 0.20 |
| 85 | 277.765 | 279.965 | 2.200 | 18-R85 | ace | 0.370 | gesetzt 0.36 |
| 86 | 280.335 | 283.625 | 3.290 | 19-E | Erzähler | 0.490 | Aufnahme |
| 87 | 284.115 | 285.455 | 1.340 | 19-E | Erzähler | 0.370 | Aufnahme |
| 88 | 285.825 | 288.555 | 2.730 | 19-E | Erzähler | 1.000 | Teilgrenze |
| 89 | 289.555 | 291.755 | 2.200 | 20-E | Erzähler | 0.360 | Aufnahme |
| 90 | 292.115 | 296.275 | 4.160 | 20-E | Erzähler | 0.370 | Aufnahme |
| 91 | 296.645 | 298.695 | 2.050 | 20-E | Erzähler | 0.380 | gesetzt 0.38 |
| 92 | 299.075 | 302.535 | 3.460 | 21-E | Erzähler | 0.480 | Aufnahme |
| 93 | 303.015 | 305.625 | 2.610 | 21-E | Erzähler | 0.300 | gesetzt 0.28 |
| 94 | 305.925 | 308.105 | 2.180 | 21-R94 | ace | 0.540 | gesetzt 0.50 |
| 95 | 308.645 | 309.705 | 1.060 | 21-E | Erzähler | 0.500 | gesetzt 0.50 |
| 96 | 310.205 | 312.575 | 2.370 | 22-E | Erzähler | 0.290 | Aufnahme |
| 97 | 312.865 | 315.955 | 3.090 | 22-E | Erzähler | 0.410 | Aufnahme |
| 98 | 316.365 | 318.305 | 1.940 | 22-E | Erzähler | 0.330 | Aufnahme |
| 99 | 318.635 | 319.725 | 1.090 | 22-E | Erzähler | 0.360 | Aufnahme |
| 100 | 320.085 | 324.675 | 4.590 | 22-E | Erzähler | 0.430 | Aufnahme |
| 101 | 325.105 | 325.995 | 0.890 | 22-E | Erzähler | 0.500 | gesetzt 0.50 |
| 102 | 326.495 | 328.835 | 2.340 | 23-E | Erzähler | 0.320 | Aufnahme |
| 103 | 329.155 | 333.245 | 4.090 | 23-E | Erzähler | 0.310 | Aufnahme |
| 104 | 333.555 | 336.055 | 2.500 | 23-E | Erzähler | 0.300 | Aufnahme |
| 105 | 336.355 | 339.315 | 2.960 | 23-E | Erzähler | 0.430 | gesetzt 0.35 |
| 106 | 339.745 | 342.665 | 2.920 | 23-R106 | ace | 0.680 | gesetzt 0.50 + Atmer 0.18 |
| 107 | 343.345 | 347.455 | 4.110 | 24-E | Erzähler | 0.360 | Aufnahme |
| 108 | 347.815 | 351.055 | 3.240 | 24-E | Erzähler | 0.470 | Aufnahme |
| 109 | 351.525 | 355.535 | 4.010 | 24-E | Erzähler | 0.460 | gesetzt 0.45 |
| 110 | 355.995 | 359.575 | 3.580 | 25-E | Erzähler | 0.240 | Aufnahme |
| 111 | 359.815 | 362.855 | 3.040 | 25-E | Erzähler | 0.350 | Aufnahme |
| 112 | 363.205 | 365.535 | 2.330 | 25-E | Erzähler | 0.220 | gesetzt 0.20 |
| 113 | 365.755 | 367.215 | 1.460 | 25-R113 | ruffy | 0.400 | gesetzt 0.40 |
| 114 | 367.615 | 370.855 | 3.240 | 26-E | Erzähler | 0.590 | Aufnahme |
| 115 | 371.445 | 372.275 | 0.830 | 26-E | Erzähler | 0.560 | Aufnahme |
| 116 | 372.835 | 374.765 | 1.930 | 26-E | Erzähler | 0.480 | gesetzt 0.48 |
| 117 | 375.245 | 378.025 | 2.780 | 27-E | Erzähler | 0.200 | Aufnahme |
| 118 | 378.225 | 381.165 | 2.940 | 27-E | Erzähler | 0.350 | Aufnahme |
| 119 | 381.515 | 382.985 | 1.470 | 27-E | Erzähler | 0.230 | Aufnahme |
| 120 | 383.215 | 385.765 | 2.550 | 27-E | Erzähler | 0.330 | gesetzt 0.26 |
| 121 | 386.095 | 389.525 | 3.430 | 27-R121 | akainu | 0.460 | gesetzt 0.45 |
| 122 | 389.985 | 391.035 | 1.050 | 27-E | Erzähler | 0.680 | gesetzt 0.38 + Atmer 0.30 |
| 123 | 391.715 | 395.735 | 4.020 | 28-E | Erzähler | 0.380 | Aufnahme |
| 124 | 396.115 | 398.265 | 2.150 | 28-E | Erzähler | 0.410 | Aufnahme |
| 125 | 398.675 | 400.125 | 1.450 | 28-E | Erzähler | 0.390 | Aufnahme |
| 126 | 400.515 | 402.515 | 2.000 | 28-E | Erzähler | 0.430 | gesetzt 0.42 |
| 127 | 402.945 | 406.845 | 3.900 | 29-E | Erzähler | 0.550 | Aufnahme |
| 128 | 407.395 | 410.295 | 2.900 | 29-E | Erzähler | 0.500 | gesetzt 0.50 |
| 129 | 410.795 | 412.765 | 1.970 | 29-R129 | ace | 0.510 | gesetzt 0.50 |
| 130 | 413.275 | 414.995 | 1.720 | 29-E | Erzähler | 0.510 | gesetzt 0.50 |
| 131 | 415.505 | 420.485 | 4.980 | 30-E | Erzähler | 0.400 | Aufnahme |
| 132 | 420.885 | 425.485 | 4.600 | 30-E | Erzähler | 0.320 | Aufnahme |
| 133 | 425.805 | 430.685 | 4.880 | 30-E | Erzähler | – | Ende |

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
| 45–48 | 11-E | 0.000–14.760 | 147.315 | 14.760 | -20.9 | +0.1 dB |
| 49–54 | 12-E | 0.105–18.270 | 162.330 | 18.165 | -20.7 | +0.3 dB |
| 55–58 | 13-E | 0.015–11.870 | 180.790 | 11.855 | -20.9 | +0.1 dB |
| 59 | 13-R59 | 0.000–1.710 | 192.805 | 1.710 | -20.7 | +0.3 dB |
| 60–64 | 14-E | 0.005–14.910 | 194.850 | 14.905 | -20.8 | +0.2 dB |
| 65 | 15-E | 0.045–4.600 | 209.990 | 4.555 | -21.3 | -0.3 dB |
| 66 | 15-R66 | 0.000–5.470 | 214.635 | 5.470 | -20.9 | +0.1 dB |
| 67–69 | 15-E | 5.065–12.990 | 220.390 | 7.925 | -20.5 | +0.5 dB |
| 70–72 | 16-E | 0.045–10.340 | 228.630 | 10.295 | -20.5 | +0.5 dB |
| 73 | 16-R73 | 0.145–4.810 | 238.980 | 4.665 | -20.9 | +0.1 dB |
| 74–75 | 16-E | 10.695–15.240 | 243.880 | 4.545 | -21.2 | -0.2 dB |
| 76–80 | 17-E | 0.035–17.530 | 248.760 | 17.495 | -20.8 | +0.2 dB |
| 81–82 | 18-E | 0.055–5.560 | 266.530 | 5.505 | -21.8 | -0.8 dB |
| 83 | 18-R83 | 0.105–3.900 | 272.090 | 3.795 | -21.0 | -0.0 dB |
| 84 | 18-E | 5.875–7.420 | 276.060 | 1.545 | -18.4 | +2.6 dB |
| 85 | 18-R85 | 0.005–2.450 | 277.640 | 2.445 | -20.6 | +0.4 dB |
| 86–88 | 19-E | 0.000–8.390 | 280.285 | 8.390 | -20.8 | +0.2 dB |
| 89–91 | 20-E | 0.000–9.310 | 289.505 | 9.310 | -20.9 | +0.1 dB |
| 92–93 | 21-E | 0.085–6.800 | 299.030 | 6.715 | -21.0 | +0.0 dB |
| 94 | 21-R94 | 0.005–2.370 | 305.860 | 2.365 | -20.8 | +0.2 dB |
| 95 | 21-E | 7.215–8.480 | 308.560 | 1.265 | – | – |
| 96–101 | 22-E | 0.000–15.940 | 310.175 | 15.940 | -20.8 | +0.2 dB |
| 102–105 | 23-E | 0.015–13.000 | 326.450 | 12.985 | -20.9 | +0.1 dB |
| 106 | 23-R106 | 0.035–3.200 | 339.620 | 3.165 | -20.6 | +0.4 dB |
| 107–109 | 24-E | 0.000–12.530 | 343.125 | 12.530 | -20.9 | +0.1 dB |
| 110–112 | 25-E | 0.000–9.700 | 355.955 | 9.700 | -20.9 | +0.1 dB |
| 113 | 25-R113 | 0.000–1.600 | 365.735 | 1.600 | -21.1 | -0.1 dB |
| 114–116 | 26-E | 0.035–7.350 | 367.570 | 7.315 | -20.8 | +0.2 dB |
| 117–120 | 27-E | 0.000–10.660 | 375.225 | 10.660 | -20.9 | +0.1 dB |
| 121 | 27-R121 | 0.000–3.660 | 385.985 | 3.660 | -21.0 | +0.0 dB |
| 122 | 27-E | 11.055–12.280 | 389.930 | 1.225 | -20.5 | +0.5 dB |
| 123–126 | 28-E | 0.000–11.260 | 391.375 | 11.260 | -20.8 | +0.2 dB |
| 127–128 | 29-E | 0.095–7.620 | 402.890 | 7.525 | -21.1 | -0.1 dB |
| 129 | 29-R129 | 0.115–2.250 | 410.750 | 2.135 | -20.3 | +0.7 dB |
| 130 | 29-E | 8.105–10.000 | 413.220 | 1.895 | -21.0 | +0.0 dB |
| 131–133 | 30-E | 0.025–15.380 | 415.450 | 15.355 | -20.9 | +0.1 dB |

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
| 11-E | Erzähler | -17.8 | -3.2 dB | -4.2 | – |
| 12-E | Erzähler | -19.1 | -1.9 dB | -3.1 | – |
| 13-E | Erzähler | -17.7 | -3.3 dB | -4.4 | – |
| 13-R59 | Whitebeard | -14.8 | -6.2 dB | -7.2 | – |
| 14-E | Erzähler | -17.8 | -3.2 dB | -4.2 | – |
| 15-E | Erzähler | -18.0 | -3.0 dB | -4.4 | – |
| 15-R66 | Marco | -19.3 | -1.7 dB | -2.9 | – |
| 16-E | Erzähler | -19.5 | -1.5 dB | -2.8 | – |
| 16-R73 | Whitebeard | -18.4 | -2.6 dB | -4.7 | – |
| 17-E | Erzähler | -18.4 | -2.6 dB | -3.3 | – |
| 18-E | Erzähler | -17.1 | -3.9 dB | -4.8 | – |
| 18-R83 | Whitebeard | -18.0 | -3.0 dB | -5.7 | – |
| 18-R85 | Ace erwachsen | -15.3 | -5.7 dB | -6.3 | – |
| 19-E | Erzähler | -18.5 | -2.5 dB | -3.8 | – |
| 20-E | Erzähler | -17.1 | -3.9 dB | -5.4 | – |
| 21-E | Erzähler | -19.9 | -1.1 dB | -2.6 | Satz 95: 1.4 dB unter dem Durchschnitt |
| 21-R94 | Ace erwachsen | -22.6 | +1.6 dB | -3.9 | – |
| 22-E | Erzähler | -18.4 | -2.6 dB | -3.5 | – |
| 23-E | Erzähler | -18.5 | -2.5 dB | -3.0 | – |
| 23-R106 | Ace erwachsen | -22.6 | +1.6 dB | -4.2 | – |
| 24-E | Erzähler | -18.1 | -2.9 dB | -3.8 | – |
| 25-E | Erzähler | -16.9 | -4.1 dB | -5.5 | – |
| 25-R113 | Ruffy 17 | -12.7 | -8.3 dB | -8.8 | – |
| 26-E | Erzähler | -21.2 | +0.1 dB (um 0.2 dB gedrosselt wegen der Spitze) | -2.0 | – |
| 27-E | Erzähler | -17.4 | -3.6 dB | -4.6 | – |
| 27-R121 | Akainu | -18.3 | -2.7 dB | -5.2 | – |
| 28-E | Erzähler | -17.7 | -3.3 dB | -4.0 | – |
| 29-E | Erzähler | -19.6 | -1.4 dB | -2.1 | – |
| 29-R129 | Ace erwachsen | -26.6 | +5.6 dB | -2.3 | – |
| 30-E | Erzähler | -18.5 | -2.5 dB | -3.9 | – |

## Auffälligkeiten

- Satz 27 (06-R27): vor dem ersten Wort liegt ein Atmer von 0.30 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- 07-E, Stück ab Satz 31: Wortanfänge, die laut Wortliste in der Stille lagen und auf den Laut geschoben wurden: 1.
- Satz 55 (13-E): vor dem ersten Wort liegt ein Atmer von 0.28 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- 16-E, Stück ab Satz 70: Wortanfänge, die laut Wortliste in der Stille lagen und auf den Laut geschoben wurden: 1.
- Satz 81 (18-E): vor dem ersten Wort liegt ein Atmer von 0.23 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- Satz 107 (24-E): vor dem ersten Wort liegt ein Atmer von 0.18 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- Satz 123 (28-E): vor dem ersten Wort liegt ein Atmer von 0.30 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- 26-E: wegen einer Spitze 0.2 dB leiser als die anderen.
- Satz 2, Wort „wäre,“: klingt 0.71 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 16, Wort „erst,“: klingt 0.78 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 29, Wort „Sake“: klingt 0.70 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 54, Wort „lang,“: klingt 0.69 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 70, Wort „Aber“: klingt 0.69 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 83, Wort „laufen.“: klingt 0.95 s lang (üblich für ein Wort dieser Länge: 0.36 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 124, Wort „aus,“: klingt 0.61 s lang (üblich für ein Wort dieser Länge: 0.25 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 129, Wort „Danke,“: klingt 0.78 s lang (üblich für ein Wort dieser Länge: 0.32 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 131, Wort „Sabo,“: klingt 0.93 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 12: auffallend langsam gesprochen (119 ms je Buchstabe, üblich 74 ms): „Du heißt Portgas D. Ace. Merk dir das.“
- Satz 59: auffallend langsam gesprochen (120 ms je Buchstabe, üblich 74 ms): „Werde mein Sohn!“

## Schätzung und echt

| Teil | geschätzt | jetzt |
|---|---|---|
| 1 | 125.2 s (2:05.15) | 146.3 s (2:26.28) echt |
| 2 | 123.9 s (2:03.86) | 141.2 s (2:21.22) echt |
| 3 | 122.8 s (2:02.78) | 141.1 s (2:21.13) echt |
