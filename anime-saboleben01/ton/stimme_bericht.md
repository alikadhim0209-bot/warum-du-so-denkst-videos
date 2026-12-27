# saboleben01 – Stimme: Schnitt und Zeiten

Geschrieben von `werkzeug/baue_stimme.py`. Nicht von Hand ändern, das Werkzeug überschreibt die Datei.

## Stand

- **Teil 1 (Sätze 1–42): echt.** Erstes Wort bei 0.055 s, letztes Wort endet bei 139.065 s (2:19.06). Datei `stimme_teil1.wav`: 139.565 s, beginnt in der Filmzeit bei 0.000 s.
  Dauer Teil 1 von Satz 1 bis zum Beginn von Satz 43: 140.065 s (2:20.06).
- **Teil 2 (Sätze 43–80): echt.** Erstes Wort bei 140.065 s, letztes Wort endet bei 257.275 s (4:17.27). Datei `stimme_teil2.wav`: 117.765 s, beginnt in der Filmzeit bei 140.010 s.
  Dauer Teil 2 von Satz 43 bis zum Beginn von Satz 81: 118.210 s (1:58.21).
- **Teil 3 (Sätze 81–114): echt.** Erstes Wort bei 258.275 s, letztes Wort endet bei 365.735 s (6:05.74). Datei `stimme_teil3.wav`: 108.005 s, beginnt in der Filmzeit bei 258.230 s.
  Dauer Teil 3 von Satz 81 bis zum Beginn von Satz 115: 107.960 s (1:47.96).
- Letzter echter Satz: 114. Filmlänge in `zeiten.json`: 366.235 s (6:06.24).
- Tonformat: WAV, mono, 48000 Hz, 24 bit. Lautheit je Aufnahme -21.0 LUFS, höchste Spitze -2.00 dBFS.
- Für den Renderer: `--ton <Pfad>/stimme.wav` (er nimmt WAV oder MP3, legt den Ton ab dem Startbild an und macht AAC 192k daraus). Für den fertigen Film tritt später die Mischung an diese Stelle (Heft 03, 10.3: Stereo, 48 kHz, 24 bit, −14 LUFS).

## Sätze

Zeiten in Sekunden Filmzeit. „Pause danach“ = vom Ende des Satzes bis zum ersten Wort des nächsten. „gesetzt“ = Pause zwischen zwei Stücken aus der festen Tabelle (gemessen von hörbarem Ende bis hörbarem Anfang), „Aufnahme“ = so gesprochen, „Teilgrenze“ = gewollt 1,0 s.

| Satz | Start | Ende | Dauer | Aufnahme | Sprecher | Pause danach | Art |
|---|---|---|---|---|---|---|---|
| 1 | 0.055 | 4.265 | 4.210 | 01-E | Erzähler | 0.560 | Aufnahme |
| 2 | 4.825 | 6.785 | 1.960 | 01-E | Erzähler | 0.640 | gesetzt 0.35 + Atmer 0.29 |
| 3 | 7.425 | 9.325 | 1.900 | 01-R3 | koala | 0.400 | gesetzt 0.40 |
| 4 | 9.725 | 11.485 | 1.760 | 01-E | Erzähler | 0.650 | Aufnahme |
| 5 | 12.135 | 13.315 | 1.180 | 01-E | Erzähler | 0.540 | Aufnahme |
| 6 | 13.855 | 17.025 | 3.170 | 01-E | Erzähler | 0.470 | Aufnahme |
| 7 | 17.495 | 21.305 | 3.810 | 01-E | Erzähler | 0.510 | gesetzt 0.50 |
| 8 | 21.815 | 25.525 | 3.710 | 02-E | Erzähler | 0.460 | Aufnahme |
| 9 | 25.985 | 30.745 | 4.760 | 02-E | Erzähler | 0.400 | Aufnahme |
| 10 | 31.145 | 35.965 | 4.820 | 02-E | Erzähler | 0.360 | Aufnahme |
| 11 | 36.325 | 37.515 | 1.190 | 02-E | Erzähler | 0.300 | Aufnahme |
| 12 | 37.815 | 41.735 | 3.920 | 02-E | Erzähler | 0.400 | gesetzt 0.40 |
| 13 | 42.135 | 45.205 | 3.070 | 03-E | Erzähler | 0.280 | Aufnahme |
| 14 | 45.485 | 46.655 | 1.170 | 03-E | Erzähler | 0.300 | Aufnahme |
| 15 | 46.955 | 51.655 | 4.700 | 03-E | Erzähler | 0.270 | Aufnahme |
| 16 | 51.925 | 54.925 | 3.000 | 03-E | Erzähler | 0.320 | Aufnahme |
| 17 | 55.245 | 58.115 | 2.870 | 03-E | Erzähler | 0.460 | gesetzt 0.45 |
| 18 | 58.575 | 62.095 | 3.520 | 04-E | Erzähler | 0.360 | Aufnahme |
| 19 | 62.455 | 63.545 | 1.090 | 04-E | Erzähler | 0.340 | Aufnahme |
| 20 | 63.885 | 66.655 | 2.770 | 04-E | Erzähler | 0.430 | Aufnahme |
| 21 | 67.085 | 69.645 | 2.560 | 04-E | Erzähler | 0.620 | gesetzt 0.45 + Atmer 0.17 |
| 22 | 70.265 | 70.945 | 0.680 | 04-R22 | ruffy | 0.460 | gesetzt 0.45 |
| 23 | 71.405 | 74.455 | 3.050 | 04-E | Erzähler | 0.380 | Aufnahme |
| 24 | 74.835 | 78.435 | 3.600 | 04-E | Erzähler | 0.310 | gesetzt 0.30 |
| 25 | 78.745 | 81.955 | 3.210 | 04-R25 | sabokind | 0.400 | gesetzt 0.40 |
| 26 | 82.355 | 83.545 | 1.190 | 04-E | Erzähler | 0.500 | gesetzt 0.50 |
| 27 | 84.045 | 87.655 | 3.610 | 05-E | Erzähler | 0.350 | gesetzt 0.35 |
| 28 | 88.005 | 90.405 | 2.400 | 05-R28 | vater | 0.800 | gesetzt 0.45 + Atmer 0.35 |
| 29 | 91.205 | 92.345 | 1.140 | 05-E | Erzähler | 0.520 | Aufnahme |
| 30 | 92.865 | 97.715 | 4.850 | 05-E | Erzähler | 0.440 | Aufnahme |
| 31 | 98.155 | 101.015 | 2.860 | 05-E | Erzähler | 0.450 | Aufnahme |
| 32 | 101.465 | 104.425 | 2.960 | 05-E | Erzähler | 0.390 | Aufnahme |
| 33 | 104.815 | 108.865 | 4.050 | 05-E | Erzähler | 0.410 | gesetzt 0.40 |
| 34 | 109.275 | 111.675 | 2.400 | 06-E | Erzähler | 0.400 | Aufnahme |
| 35 | 112.075 | 114.345 | 2.270 | 06-E | Erzähler | 0.470 | Aufnahme |
| 36 | 114.815 | 117.265 | 2.450 | 06-E | Erzähler | 0.600 | gesetzt 0.35 + Atmer 0.25 |
| 37 | 117.865 | 121.165 | 3.300 | 06-R37 | sabokind | 0.460 | gesetzt 0.45 |
| 38 | 121.625 | 125.145 | 3.520 | 06-E | Erzähler | 0.510 | gesetzt 0.50 |
| 39 | 125.655 | 129.635 | 3.980 | 07-E | Erzähler | 0.380 | Aufnahme |
| 40 | 130.015 | 132.725 | 2.710 | 07-E | Erzähler | 0.260 | Aufnahme |
| 41 | 132.985 | 135.375 | 2.390 | 07-E | Erzähler | 0.310 | Aufnahme |
| 42 | 135.685 | 139.065 | 3.380 | 07-E | Erzähler | 1.000 | Teilgrenze |
| 43 | 140.065 | 144.355 | 4.290 | 08-E | Erzähler | 0.470 | Aufnahme |
| 44 | 144.825 | 146.805 | 1.980 | 08-E | Erzähler | 0.300 | Aufnahme |
| 45 | 147.105 | 151.645 | 4.540 | 08-E | Erzähler | 0.430 | Aufnahme |
| 46 | 152.075 | 154.915 | 2.840 | 08-E | Erzähler | 0.560 | Aufnahme |
| 47 | 155.475 | 158.095 | 2.620 | 08-E | Erzähler | 0.450 | Aufnahme |
| 48 | 158.545 | 162.815 | 4.270 | 08-E | Erzähler | 0.440 | Aufnahme |
| 49 | 163.255 | 164.875 | 1.620 | 08-E | Erzähler | 0.300 | gesetzt 0.30 |
| 50 | 165.175 | 167.475 | 2.300 | 08-R50 | sabokind | 0.450 | gesetzt 0.45 |
| 51 | 167.925 | 170.255 | 2.330 | 08-E | Erzähler | 0.520 | gesetzt 0.50 |
| 52 | 170.775 | 173.245 | 2.470 | 09-E | Erzähler | 0.520 | Aufnahme |
| 53 | 173.765 | 176.015 | 2.250 | 09-E | Erzähler | 0.500 | Aufnahme |
| 54 | 176.515 | 178.285 | 1.770 | 09-E | Erzähler | 0.260 | Aufnahme |
| 55 | 178.545 | 181.805 | 3.260 | 09-E | Erzähler | 0.240 | Aufnahme |
| 56 | 182.045 | 184.655 | 2.610 | 09-E | Erzähler | 0.240 | Aufnahme |
| 57 | 184.895 | 187.115 | 2.220 | 09-E | Erzähler | 0.450 | gesetzt 0.45 |
| 58 | 187.565 | 189.835 | 2.270 | 10-E | Erzähler | 0.360 | Aufnahme |
| 59 | 190.195 | 193.025 | 2.830 | 10-E | Erzähler | 0.330 | Aufnahme |
| 60 | 193.355 | 199.155 | 5.800 | 10-E | Erzähler | 0.330 | Aufnahme |
| 61 | 199.485 | 202.275 | 2.790 | 10-E | Erzähler | 0.290 | Aufnahme |
| 62 | 202.565 | 206.025 | 3.460 | 10-E | Erzähler | 0.290 | Aufnahme |
| 63 | 206.315 | 208.975 | 2.660 | 10-E | Erzähler | 0.400 | Aufnahme |
| 64 | 209.375 | 212.015 | 2.640 | 10-E | Erzähler | 0.500 | gesetzt 0.50 |
| 65 | 212.515 | 214.395 | 1.880 | 11-E | Erzähler | 0.350 | Aufnahme |
| 66 | 214.745 | 218.115 | 3.370 | 11-E | Erzähler | 0.470 | Aufnahme |
| 67 | 218.585 | 219.795 | 1.210 | 11-E | Erzähler | 0.450 | Aufnahme |
| 68 | 220.245 | 221.285 | 1.040 | 11-E | Erzähler | 0.450 | Aufnahme |
| 69 | 221.735 | 225.385 | 3.650 | 11-E | Erzähler | 0.390 | Aufnahme |
| 70 | 225.775 | 228.555 | 2.780 | 11-E | Erzähler | 0.320 | gesetzt 0.30 |
| 71 | 228.875 | 229.965 | 1.090 | 11-R71 | sabo | 0.500 | gesetzt 0.50 |
| 72 | 230.465 | 234.685 | 4.220 | 11-E | Erzähler | 0.520 | gesetzt 0.50 |
| 73 | 235.205 | 238.155 | 2.950 | 12-E | Erzähler | 0.570 | Aufnahme |
| 74 | 238.725 | 240.345 | 1.620 | 12-E | Erzähler | 0.510 | Aufnahme |
| 75 | 240.855 | 244.545 | 3.690 | 12-E | Erzähler | 0.480 | Aufnahme |
| 76 | 245.025 | 247.425 | 2.400 | 12-E | Erzähler | 0.390 | Aufnahme |
| 77 | 247.815 | 250.045 | 2.230 | 12-E | Erzähler | 0.410 | Aufnahme |
| 78 | 250.455 | 251.845 | 1.390 | 12-E | Erzähler | 0.410 | gesetzt 0.40 |
| 79 | 252.255 | 254.165 | 1.910 | 12-R79 | sabo | 0.470 | gesetzt 0.45 |
| 80 | 254.635 | 257.275 | 2.640 | 12-E | Erzähler | 1.000 | Teilgrenze |
| 81 | 258.275 | 262.115 | 3.840 | 13-E | Erzähler | 0.220 | Aufnahme |
| 82 | 262.335 | 265.775 | 3.440 | 13-E | Erzähler | 0.260 | Aufnahme |
| 83 | 266.035 | 268.955 | 2.920 | 13-E | Erzähler | 0.300 | Aufnahme |
| 84 | 269.255 | 274.055 | 4.800 | 13-E | Erzähler | 0.300 | Aufnahme |
| 85 | 274.355 | 275.725 | 1.370 | 13-E | Erzähler | 0.280 | Aufnahme |
| 86 | 276.005 | 277.355 | 1.350 | 13-E | Erzähler | 0.260 | Aufnahme |
| 87 | 277.615 | 280.855 | 3.240 | 13-E | Erzähler | 0.350 | gesetzt 0.30 |
| 88 | 281.205 | 283.515 | 2.310 | 13-R88 | ruffy | 0.420 | gesetzt 0.40 |
| 89 | 283.935 | 285.655 | 1.720 | 14-E | Erzähler | 0.420 | Aufnahme |
| 90 | 286.075 | 289.125 | 3.050 | 14-E | Erzähler | 0.490 | gesetzt 0.45 |
| 91 | 289.615 | 292.865 | 3.250 | 14-R91 | ruffy | 0.350 | gesetzt 0.35 |
| 92 | 293.215 | 296.635 | 3.420 | 14-E | Erzähler | 0.580 | gesetzt 0.40 + Atmer 0.18 |
| 93 | 297.215 | 298.825 | 1.610 | 14-R93 | sabo | 0.510 | gesetzt 0.50 |
| 94 | 299.335 | 302.615 | 3.280 | 15-E | Erzähler | 0.220 | Aufnahme |
| 95 | 302.835 | 305.575 | 2.740 | 15-E | Erzähler | 0.220 | Aufnahme |
| 96 | 305.795 | 309.335 | 3.540 | 15-E | Erzähler | 0.320 | Aufnahme |
| 97 | 309.655 | 312.875 | 3.220 | 15-E | Erzähler | 0.230 | Aufnahme |
| 98 | 313.105 | 316.685 | 3.580 | 15-E | Erzähler | 0.310 | Aufnahme |
| 99 | 316.995 | 320.735 | 3.740 | 15-E | Erzähler | 0.340 | Aufnahme |
| 100 | 321.075 | 323.955 | 2.880 | 15-E | Erzähler | 0.280 | Aufnahme |
| 101 | 324.235 | 325.355 | 1.120 | 15-E | Erzähler | 0.170 | Aufnahme |
| 102 | 325.525 | 328.445 | 2.920 | 15-E | Erzähler | 0.440 | gesetzt 0.30 |
| 103 | 328.885 | 329.885 | 1.000 | 15-R103 | sabo | 0.510 | gesetzt 0.50 |
| 104 | 330.395 | 333.785 | 3.390 | 16-E | Erzähler | 0.430 | Aufnahme |
| 105 | 334.215 | 337.215 | 3.000 | 16-E | Erzähler | 0.420 | Aufnahme |
| 106 | 337.635 | 339.525 | 1.890 | 16-E | Erzähler | 0.420 | Aufnahme |
| 107 | 339.945 | 341.575 | 1.630 | 16-E | Erzähler | 0.330 | Aufnahme |
| 108 | 341.905 | 344.105 | 2.200 | 16-E | Erzähler | 0.520 | gesetzt 0.50 |
| 109 | 344.625 | 346.785 | 2.160 | 17-E | Erzähler | 0.500 | Aufnahme |
| 110 | 347.285 | 350.055 | 2.770 | 17-E | Erzähler | 0.440 | Aufnahme |
| 111 | 350.495 | 353.805 | 3.310 | 17-E | Erzähler | 0.360 | Aufnahme |
| 112 | 354.165 | 356.375 | 2.210 | 17-E | Erzähler | 0.330 | Aufnahme |
| 113 | 356.705 | 361.195 | 4.490 | 17-E | Erzähler | 0.440 | Aufnahme |
| 114 | 361.635 | 365.735 | 4.100 | 17-E | Erzähler | – | Ende |

## Stücke (Schnittliste)

Ein Stück = zusammenhängende Sätze aus einer Aufnahme. „aus der Aufnahme“ = Ausschnitt in Sekunden der Roh-Datei (mit Vorlauf und Ausklang). Lautheit nach der Verstärkung, Flüstern nicht mitgemessen.

| Sätze | Aufnahme | aus der Aufnahme | im Film ab | Länge | Lautheit (LUFS) | Abstand zum Ziel |
|---|---|---|---|---|---|---|
| 1–2 | 01-E | 0.025–6.930 | 0.000 | 6.905 | -20.2 | +0.8 dB |
| 3 | 01-R3 | 0.000–2.340 | 7.105 | 2.340 | -20.8 | +0.2 dB |
| 4–7 | 01-E | 7.445–19.190 | 9.680 | 11.745 | -22.1 | -1.1 dB |
| 8–12 | 02-E | 0.015–20.110 | 21.760 | 20.095 | -20.9 | +0.1 dB |
| 13–17 | 03-E | 0.045–16.190 | 42.090 | 16.145 | -20.8 | +0.2 dB |
| 18–21 | 04-E | 0.015–11.260 | 58.520 | 11.245 | -20.7 | +0.3 dB |
| 22 | 04-R22 | 0.000–0.980 | 70.085 | 0.980 | -19.5 | +1.5 dB |
| 23–24 | 04-E | 11.735–18.940 | 71.350 | 7.205 | -20.9 | +0.1 dB |
| 25 | 04-R25 | 0.000–3.360 | 78.715 | 3.360 | -21.0 | -0.0 dB |
| 26 | 04-E | 19.365–20.720 | 82.310 | 1.355 | -22.0 | -1.0 dB |
| 27 | 05-E | 0.000–3.760 | 84.015 | 3.760 | -19.5 | +1.5 dB |
| 28 | 05-R28 | 0.055–2.620 | 87.960 | 2.565 | -21.1 | -0.1 dB |
| 29–33 | 05-E | 4.245–22.420 | 90.810 | 18.175 | -21.3 | -0.3 dB |
| 34–36 | 06-E | 0.000–8.160 | 109.225 | 8.160 | -20.8 | +0.2 dB |
| 37 | 06-R37 | 0.045–3.760 | 117.570 | 3.715 | -21.0 | -0.0 dB |
| 38 | 06-E | 8.505–12.200 | 121.570 | 3.695 | – | – |
| 39–42 | 07-E | 0.095–13.680 | 125.600 | 13.585 | -20.8 | +0.2 dB |
| 43–49 | 08-E | 0.045–25.030 | 140.010 | 24.985 | -20.8 | +0.2 dB |
| 50 | 08-R50 | 0.055–2.520 | 165.130 | 2.465 | -20.9 | +0.1 dB |
| 51 | 08-E | 25.445–27.940 | 167.880 | 2.495 | -20.9 | +0.1 dB |
| 52–57 | 09-E | 0.055–16.580 | 170.710 | 16.525 | -20.7 | +0.3 dB |
| 58–64 | 10-E | 0.045–24.660 | 187.520 | 24.615 | -20.9 | +0.1 dB |
| 65–70 | 11-E | 0.005–16.210 | 212.470 | 16.205 | -20.7 | +0.3 dB |
| 71 | 11-R71 | 0.005–1.280 | 228.810 | 1.275 | -20.3 | +0.7 dB |
| 72 | 11-E | 16.855–21.240 | 230.420 | 4.385 | -21.3 | -0.3 dB |
| 73–78 | 12-E | 0.035–16.860 | 235.140 | 16.825 | -20.7 | +0.3 dB |
| 79 | 12-R79 | 0.045–2.130 | 252.200 | 2.085 | -20.8 | +0.2 dB |
| 80 | 12-E | 17.505–20.330 | 254.570 | 2.825 | -21.4 | -0.4 dB |
| 81–87 | 13-E | 0.000–22.730 | 258.245 | 22.730 | -20.8 | +0.2 dB |
| 88 | 13-R88 | 0.000–2.520 | 281.115 | 2.520 | -20.8 | +0.2 dB |
| 89–90 | 14-E | 0.035–5.410 | 283.870 | 5.375 | -22.5 | -1.5 dB |
| 91 | 14-R91 | 0.000–3.420 | 289.565 | 3.420 | -21.4 | -0.4 dB |
| 92 | 14-E | 5.875–9.460 | 293.170 | 3.585 | -19.6 | +1.4 dB |
| 93 | 14-R93 | 0.000–1.950 | 296.995 | 1.950 | -23.2 | -2.2 dB |
| 94–102 | 15-E | 0.005–29.290 | 299.280 | 29.285 | -20.8 | +0.2 dB |
| 103 | 15-R103 | 0.000–1.300 | 328.705 | 1.300 | -21.2 | -0.2 dB |
| 104–108 | 16-E | 0.000–13.870 | 330.355 | 13.870 | -20.9 | +0.1 dB |
| 109–114 | 17-E | 0.065–21.360 | 344.560 | 21.295 | -20.9 | +0.1 dB |

## Lautstärke je Aufnahme

| Aufnahme | Sprecher | gemessen (LUFS) | Verstärkung | Spitze danach (dBFS) | Flüstern |
|---|---|---|---|---|---|
| 01-E | Erzähler | -18.7 | -2.3 dB | -3.4 | Satz 7: 1.5 dB unter dem Durchschnitt |
| 01-R3 | Koala | -18.2 | -2.8 dB | -8.1 | – |
| 02-E | Erzähler | -18.4 | -2.6 dB | -3.5 | – |
| 03-E | Erzähler | -18.5 | -2.5 dB | -3.5 | – |
| 04-E | Erzähler | -18.3 | -2.7 dB | -3.0 | – |
| 04-R22 | Ruffy Kind | -20.5 | -0.5 dB | -2.6 | – |
| 04-R25 | Sabo Kind | -20.5 | -0.5 dB | -4.5 | – |
| 05-E | Erzähler | -18.1 | -2.9 dB | -4.0 | – |
| 05-R28 | Vater | -19.9 | -1.1 dB | -5.2 | – |
| 06-E | Erzähler | -18.6 | -2.4 dB | -3.3 | Satz 38: 2.8 dB unter dem Durchschnitt |
| 06-R37 | Sabo Kind | -20.2 | -0.8 dB | -4.3 | – |
| 07-E | Erzähler | -19.0 | -2.0 dB | -3.1 | – |
| 08-E | Erzähler | -19.0 | -2.0 dB | -2.9 | – |
| 08-R50 | Sabo Kind | -18.2 | -2.8 dB | -7.0 | – |
| 09-E | Erzähler | -18.1 | -2.9 dB | -4.1 | – |
| 10-E | Erzähler | -18.2 | -2.8 dB | -3.6 | – |
| 11-E | Erzähler | -18.7 | -2.3 dB | -3.4 | – |
| 11-R71 | Sabo | -11.1 | -9.9 dB | -10.6 | – |
| 12-E | Erzähler | -19.8 | -1.2 dB | -2.5 | – |
| 12-R79 | Sabo | -22.1 | +1.1 dB | -6.3 | – |
| 13-E | Erzähler | -18.2 | -2.8 dB | -3.2 | – |
| 13-R88 | Ruffy 19 | -13.3 | -7.7 dB | -8.4 | – |
| 14-E | Erzähler | -18.4 | -2.6 dB | -3.6 | – |
| 14-R91 | Ruffy 19 | -18.2 | -2.8 dB | -3.8 | – |
| 14-R93 | Sabo | -29.7 | +6.3 dB (um 2.3 dB gedrosselt wegen der Spitze) | -2.0 | – |
| 15-E | Erzähler | -18.0 | -3.0 dB | -4.3 | – |
| 15-R103 | Sabo | -14.3 | -6.7 dB | -7.4 | – |
| 16-E | Erzähler | -18.5 | -2.5 dB | -3.8 | – |
| 17-E | Erzähler | -19.5 | -1.5 dB | -2.7 | – |

## Auffälligkeiten

- Satz 3 (01-R3): vor dem ersten Wort liegt ein Atmer von 0.29 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- 01-E, Stück ab Satz 4: Wortanfänge, die laut Wortliste in der Stille lagen und auf den Laut geschoben wurden: 2.
- Satz 22 (04-R22): vor dem ersten Wort liegt ein Atmer von 0.17 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- Satz 29 (05-E): vor dem ersten Wort liegt ein Atmer von 0.35 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- 05-E, Stück ab Satz 29: Wortanfänge, die laut Wortliste in der Stille lagen und auf den Laut geschoben wurden: 1.
- Satz 37 (06-R37): vor dem ersten Wort liegt ein Atmer von 0.25 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- 07-E, Stück ab Satz 39: Wortanfänge, die laut Wortliste in der Stille lagen und auf den Laut geschoben wurden: 1.
- Satz 93 (14-R93): vor dem ersten Wort liegt ein Atmer von 0.18 s. Er bleibt im Ton. Der Satz beginnt in `zeiten.json` erst mit der Stimme.
- 14-R93: wegen einer Spitze 2.3 dB leiser als die anderen.
- Satz 8, Wort „Sabo“: klingt 0.72 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 16, Wort „ihm:“: klingt 0.58 s lang (üblich für ein Wort dieser Länge: 0.24 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 28, Wort „Hause,“: klingt 0.86 s lang (üblich für ein Wort dieser Länge: 0.32 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 43, Wort „tot,“: klingt 0.68 s lang (üblich für ein Wort dieser Länge: 0.24 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 51, Wort „Also“: klingt 0.66 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 71, Wort „Ace!“: klingt 1.09 s lang (üblich für ein Wort dieser Länge: 0.24 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 91, Wort „Sabo?“: klingt 1.98 s lang (üblich für ein Wort dieser Länge: 0.28 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 91, Wort „tot!“: klingt 0.66 s lang (üblich für ein Wort dieser Länge: 0.24 s). Gedehnt, stark betont oder anders ausgesprochen. Bitte anhören.
- Satz 22: auffallend langsam gesprochen (136 ms je Buchstabe, üblich 73 ms): „Na und?“
- Satz 71: auffallend langsam gesprochen (363 ms je Buchstabe, üblich 73 ms): „Ace!“
- Satz 91: auffallend langsam gesprochen (191 ms je Buchstabe, üblich 73 ms): „Sabo? Du bist doch tot!“

## Schätzung und echt

| Teil | geschätzt | jetzt |
|---|---|---|
| 1 | 116.6 s (1:56.64) | 139.0 s (2:19.01) echt |
| 2 | 97.7 s (1:37.74) | 117.2 s (1:57.21) echt |
| 3 | 91.3 s (1:31.32) | 107.5 s (1:47.46) echt |
