# aceleben01 – Mischung langer Film

Geschrieben von `werkzeug/mische_ton.py`. Nicht von Hand ändern, das Werkzeug überschreibt die Datei.

## Stand

- **Alle Prüfungen bestanden.** Die Spur ist fertig.
- Datei: `ton/mix_gesamt.wav`, Sätze 1 bis 133, Bilder 0 bis 12935 (12936 Bilder bei 30 Bildern je Sekunde), Länge 431.2000 s (7:11.20).
- Prüfsumme (SHA-256): `fea3003fdd1d06de3e5439fa1636e293d863718ce596326ff861ba7cc86720c5`
- Zum Anhören: `ton/mix_gesamt_probe.mp3` (MP3, 192 kbit/s).
- Stimme: ton/stimme.wav (ab Filmsekunde 0).
- Töne: 316 Einträge im Plan für diesen Abschnitt, 316 gesetzt, 0 fehlen (0 Dateien), 0 entfallen.
- Flüstersatz 12: `blueten_ton` (Eintrag 25, Plan −20) ist nur im Satz auf −22 gesenkt, ab 0:35.24. Die 1.01 s davor liegt er auf Plan-Pegel. Bitte anhören.
- Flüstersatz 38: `wasserfontaene` (Eintrag 95, Plan −14) ist nur im Satz auf −22 gesenkt, ab 2:05.11. Die 0.79 s davor liegt er auf Plan-Pegel. Bitte anhören.
- Musik Teil 1: `ton/musik/teil1.mp3`, 145.87 s lang (gebraucht 147.33 s), **zu kurz**.
- Musik Teil 2: **fehlt** (`ton/musik/teil2.wav` oder `.mp3`). Gemischt ohne Musik.
- Musik Teil 3: **fehlt** (`ton/musik/teil3.wav` oder `.mp3`). Gemischt ohne Musik.
- Szenengrenzen: BAUPLAN.md, Abschnitt 5 (Szenen) (40 Szenen).
- Langer Film: mit den Übergangs-Tönen von D01 und G01.
- Ende: Loop. Kein Ausklang, nur die Pflicht-Blende von 30 ms. Die Atmo schließt an Sekunde 0 an.

## Prüfungen

| Prüfung | Ergebnis | Wert |
|---|---|---|
| Länge = Bilder × 1600 Abtastwerte | bestanden | 20697600 Abtastwerte = 12936 Bilder = 431.2000 s |
| Format Stereo, 48 kHz, 24 bit (aus der Datei gelesen) | bestanden | 2 Kanäle, 48000 Hz, 24 bit, 20697600 Abtastwerte |
| Gesamtpegel −14 LUFS (±0.1) | bestanden | −14.00 LUFS |
| Echte Spitze höchstens −1 dBFS | bestanden | −1.20 dBFS |
| Stimme ≥ 6 dB über den Geräuschen (400-ms-Fenster im Sprechen) | bestanden | kleinster Abstand 6.5 dB |
| Stimme ≥ 6 dB über den Geräuschen (jedes Wort für sich) | bestanden | kleinster Abstand 8.9 dB |
| Alle Geräusche zusammen ≤ Stimme −6 dB (auch in Pausen) | bestanden | lautestes Fenster −12.4 dB zur Stimme |
| Musik beim Sprechen 21 bis 25 LU unter der Stimme | bestanden | 23.3 LU |
| Jeder Ton beginnt und endet in einer Blende (kein Knacksen) | bestanden | größter Randwert −93 dB zum Ton |
| Begrenzer arbeitet weich (kein Sprung) | bestanden | größter Schritt 0.0088 dB je Abtastwert |
| Keine Übersteuerung beim Schreiben | bestanden | größter Wert 7306171 von 8388607 |
| Keine digitale Stille über 0,5 s | bestanden | längste Strecke 0.000 s |
| Flüstersätze: kein lauter Ton (alle Geräusche im Satz höchstens −20 dB zur Stimme) | bestanden | Satz 12: −24.0 dB, Satz 17: −22.5 dB, Satz 38: −21.4 dB, Satz 42: −29.1 dB, Satz 95: −23.5 dB |
| Alle Töne des Plans sind da | bestanden | vollständig |
| Jeder Eintrag des Plans ist gesetzt | bestanden | vollständig |
| Stimme für alle Sätze da | bestanden | vollständig |

## Messwerte

| Was | Wert |
|---|---|
| Länge | 20697600 Abtastwerte = 12936 Bilder = 431.2000 s |
| Gesamtpegel (eigene Messung nach BS.1770) | −14.00 LUFS |
| Gesamtpegel (Gegenmessung ffmpeg ebur128) | −14.0 LUFS |
| Echte Spitze (eigene Messung, vierfach) | −1.20 dBFS |
| Echte Spitze (Gegenmessung ffmpeg) | −1.2 dBFS |
| Spitze der Abtastwerte | −1.20 dBFS |
| Stimme vor der Mischung (nur gesprochene Stellen, ohne Flüstern) | −17.89 LUFS |
| Stimme in der Mischung | −13.59 LUFS |
| Verstärkung der ganzen Mischung | +4.31 dB (3 Schritte bis zum Ziel) |
| Begrenzer: stärkste Absenkung | 3.51 dB |
| Begrenzer: Anteil der Zeit mit mehr als 0,5 dB | 3.23 % |
| Stimme über den Geräuschen, kleinster Abstand (400-ms-Fenster im Sprechen) | 6.5 dB |
| Stimme über den Geräuschen, kleinster Abstand (je Wort) | 8.9 dB |
| Alle Geräusche zusammen, lautestes 400-ms-Fenster zur Stimme | −12.4 dB |
| Wächter (hält die −6 dB): stärkste Absenkung der Geräusche | 7.4 dB (Reserve 0.5 dB, 1 Durchgang) |
| Musik beim Sprechen (unter der Stimme) | 23.3 LU |
| Musik beim Sprechen, 3-s-Fenster (von bis) | 21.1 bis 30.8 LU |
| Musik in Sprechpausen: größte Anhebung | +6.0 dB bei 2:26.78 |
| Musik in Sprechpausen: erreichte Anhebung je Pause (84 Pausen ab 0.35 s) | Mitte +4.1 dB, kleinste +0.0 dB, größte +6.0 dB; 17 Pausen mit mindestens 5 dB |
| Längste Strecke digitaler Stille | 0.000 s |
| Erster und letzter Abtastwert | −300 und −300 dBFS |

Die engsten Stellen (400-ms-Fenster): 1:04.76 (6.5 dB), 4:48.55 (6.5 dB), 2:30.56 (6.5 dB).

Die engsten Wörter: Satz 22 „ab.“ bei 1:14.14 (8.9 dB), Satz 132 „liebt.“ bei 7:05.14 (9.8 dB), Satz 5 „zu,“ bei 0:12.54 (11.1 dB).

296 von 36463 Fenstern im Sprechen sind nicht gewertet: Die Stimme ist dort mehr als 18 dB leiser als sonst (das Wort ist schon verklungen, die Wortzeit läuft noch).

Nicht gewertete Wörter (1): Satz 88 „die“ (klingt 32 dB unter der Stimme).

Flüstersätze, lautestes Fenster aller Geräusche im Satz (zur lauten Stimme): Satz 12: −24.0 dB, Satz 17: −22.5 dB, Satz 38: −21.4 dB, Satz 42: −29.1 dB, Satz 95: −23.5 dB.

Musik je Sprechpause (Beginn, Länge, erreichte Anhebung): 0:13.84, 0.50 s, +4.9 dB, 0:16.43, 0.62 s, +5.8 dB, 0:20.18, 0.54 s, +5.3 dB, 0:22.95, 0.42 s, +3.9 dB, 0:25.82, 0.45 s, +4.3 dB, 0:30.38, 0.59 s, +5.6 dB, 0:33.59, 0.40 s, +3.7 dB, 0:34.78, 0.46 s, +2.8 dB, 0:37.31, 0.53 s, +0.0 dB, 0:38.59, 0.51 s, +5.0 dB, 0:46.69, 0.53 s, +5.2 dB, 0:54.27, 0.36 s, +1.4 dB, 0:56.12, 0.49 s, +0.0 dB, 0:57.40, 0.50 s, +4.9 dB, 1:16.81, 0.44 s, +4.2 dB, 1:20.83, 0.44 s, +4.2 dB, 1:22.89, 0.36 s, +3.1 dB, 1:26.75, 0.50 s, +4.9 dB, 1:29.67, 0.43 s, +4.1 dB, 1:32.83, 0.49 s, +4.8 dB, 1:42.56, 0.54 s, +5.3 dB, 1:47.17, 0.39 s, +3.5 dB, 1:55.31, 0.37 s, +3.3 dB, 1:57.09, 0.46 s, +4.4 dB, 2:06.97, 0.39 s, +0.0 dB, 2:08.13, 0.56 s, +5.4 dB, 2:10.59, 0.48 s, +4.7 dB, 2:18.59, 0.51 s, +3.6 dB, 2:20.12, 0.53 s, +5.2 dB, 2:26.34, 1.00 s, +6.0 dB, 2:30.59, 0.36 s, +3.1 dB, 2:41.96, 0.43 s, +4.1 dB, 2:45.96, 0.42 s, +3.9 dB, 2:47.34, 0.37 s, +3.3 dB, 2:53.12, 0.39 s, +3.5 dB, 2:56.94, 0.39 s, +3.5 dB, 3:00.38, 0.74 s, +6.0 dB, 3:14.40, 0.51 s, +5.0 dB, 3:29.63, 0.41 s, +3.8 dB, 3:39.99, 0.46 s, +4.4 dB, 3:48.19, 0.48 s, +4.7 dB, 3:48.99, 0.40 s, +3.7 dB, 3:51.50, 0.49 s, +4.8 dB, 3:56.91, 0.41 s, +3.8 dB, 4:03.53, 0.40 s, +3.7 dB, 4:06.54, 0.46 s, +4.4 dB, 4:08.31, 0.52 s, +5.1 dB, 4:26.13, 0.67 s, +6.0 dB, 4:30.06, 0.40 s, +3.7 dB, 4:39.96, 0.37 s, +3.3 dB, 4:43.62, 0.49 s, +4.8 dB, 4:45.45, 0.37 s, +3.3 dB, 4:48.56, 1.00 s, +6.0 dB, 4:51.75, 0.36 s, +3.1 dB, 4:56.27, 0.37 s, +3.3 dB, 4:58.69, 0.38 s, +3.4 dB, 5:02.54, 0.48 s, +4.7 dB, 5:08.11, 0.54 s, +4.1 dB, 5:09.70, 0.50 s, +4.9 dB, 5:15.95, 0.41 s, +3.8 dB, 5:19.73, 0.36 s, +3.1 dB, 5:24.68, 0.43 s, +4.1 dB, 5:26.00, 0.50 s, +4.9 dB, 5:39.31, 0.43 s, +4.1 dB, 5:42.67, 0.68 s, +6.0 dB, 5:47.45, 0.36 s, +3.1 dB, 5:51.06, 0.47 s, +4.5 dB, 5:55.54, 0.46 s, +4.4 dB, 6:07.21, 0.40 s, +3.7 dB, 6:10.86, 0.59 s, +5.6 dB, 6:12.27, 0.56 s, +5.4 dB, 6:14.76, 0.48 s, +4.7 dB, 6:29.52, 0.46 s, +4.4 dB, 6:31.04, 0.68 s, +6.0 dB, 6:35.74, 0.38 s, +3.4 dB, 6:38.26, 0.41 s, +3.8 dB, 6:40.12, 0.39 s, +0.0 dB, 6:42.51, 0.43 s, +0.0 dB, 6:46.85, 0.55 s, +0.0 dB, 6:50.30, 0.50 s, +0.0 dB, 6:52.76, 0.51 s, +0.0 dB, 6:55.00, 0.51 s, +0.0 dB, 7:00.49, 0.40 s, +3.7 dB, 7:10.69, 0.51 s, +6.0 dB.

Die vollen +6 dB erreicht die Musik erst in Pausen ab 0.70 s (0.45 s hinauf, 0.25 s herunter).

Der Wächter nimmt an 21 Stellen mehr als 1 dB weg (dort wären die Geräusche sonst zu nah an der Stimme): 0:08.98 bis 0:09.66 (5.8 dB), 1:04.45 bis 1:05.06 (5.2 dB), 1:14.11 bis 1:14.65 (1.8 dB), 1:46.88 bis 1:47.45 (2.9 dB), 2:04.51 bis 2:05.06 (2.6 dB), 2:22.25 bis 2:22.74 (1.4 dB), 2:46.95 bis 2:47.63 (4.3 dB), 2:58.76 bis 2:59.32 (1.5 dB), 3:09.54 bis 3:10.07 (1.8 dB), 3:12.23 bis 3:12.82 (4.9 dB), 3:47.90 bis 3:48.45 (1.6 dB), 4:48.24 bis 4:48.83 (2.6 dB), 4:51.49 bis 4:52.01 (1.5 dB), 5:05.37 bis 5:05.87 (1.5 dB), 5:19.33 bis 5:20.02 (7.4 dB), 6:02.50 bis 6:03.15 (6.5 dB), 6:09.41 bis 6:10.07 (6.4 dB), 6:17.63 bis 6:18.30 (3.0 dB), 6:22.54 bis 6:23.28 (5.1 dB), 6:29.24 bis 6:29.76 (1.3 dB), 6:37.98 bis 6:38.54 (2.6 dB).

## Fehlende Töne

Keine. Alle Töne des Plans sind da.

## Jeder Ton

Zeit = Beginn im Teil (hörbarer Anfang). Pegel = Abstand zur Stimme in dB, vor der Absenkung beim Sprechen. Verstärkung = was die Datei bekommen hat, damit sie auf diesem Pegel liegt.

| Nr | Szene | Satz | Wort | Zeit | Filmzeit | sound_id | Art | Pegel | Verstärkung | Länge | gekürzt? | Bemerkung |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | A01 | 1 | Satzanfang | 0:00.00 | 0.000 | `gasse_abend` | atmo | −27 | −22.8 dB | 14.73 s | nein (Schleife) |  |
| 2 | A01 | 1 | Satzanfang | 0:00.00 | 0.000 | `laterne_quietscht` | uebergang | −24 | −31.7 dB | 0.85 s | ja: von 1.04 s auf 0.85 s | beginnt mit dem ersten Bild (hörbar ab 0.03 s) |
| 3 | A01 | 1 | Fremden | 0:02.65 | 2.655 | `stoff_rohr_verrutscht` | ereignis | −24 | −27.9 dB | 0.37 s | nein |  |
| 4 | A01 | 2 | Piratenkönig | 0:06.01 | 6.015 | `stiefel_scharren_leder` | ereignis | −24 | −26.9 dB | 0.79 s | nein |  |
| 5 | A01 | 3 | lachen | 0:08.80 | 8.805 | `maenner_lachen_rau` | figur | −18 | −20.2 dB | 2.22 s | nein |  |
| 6 | A01 | 3 | lachen +0.30 s | 0:09.11 | 9.105 | `krug_schwappt` | ereignis | −22 | −19.3 dB | 0.72 s | nein |  |
| 7 | A01 | 4 | leben | 0:10.96 | 10.965 | `leder_stoff_knarren` | ereignis | −24 | −27.7 dB | 0.67 s | nein |  |
| 8 | A01 | 5 | zu | 0:12.54 | 12.535 | `rohr_schwung` | ereignis | −18 | −19.9 dB | 0.46 s | nein |  |
| 9 | A01 | 5 | zu +0.30 s | 0:12.84 | 12.835 | `treffer_dumpf_staub` | ereignis | −12 | −12.7 dB | 0.50 s | nein |  |
| 10 | A01 | 5 | zu +0.60 s | 0:13.13 | 13.135 | `poltern_kisten_katze` | ereignis | −14 | −18.1 dB | 1.26 s | ja: klingt über die Szenengrenze aus |  |
| 11 | A02 | 6 | Satzanfang −0.45 s | 0:13.89 | 13.885 | `wirbel_staub` | uebergang | −20 | −24.9 dB | 0.92 s | nein |  |
| 12 | A02 | 6 | Satzanfang | 0:14.34 | 14.335 | `klippe_abend` | atmo | −26 | −25.0 dB | 12.33 s | nein (Schleife) | Schleife: 12.2 s je Runde |
| 13 | A02 | 6 | Sohn | 0:15.13 | 15.135 | `faust_ballen` | ereignis | −24 | −31.6 dB | 0.60 s | ja: von 0.63 s auf 0.60 s |  |
| 14 | A02 | 7 | Roger | 0:18.30 | 18.295 | `roger_ton` | ereignis | −20 | −28.6 dB | 1.70 s | nein |  |
| 15 | A02 | 8 | stirbt | 0:20.98 | 20.975 | `roger_ton_verweht` | ereignis | −22 | −28.7 dB | 1.22 s | nein |  |
| 16 | A02 | 9 | Marine | 0:23.54 | 23.535 | `schiffshorn_fern` | ereignis | −20 | −28.6 dB | 1.97 s | ja: von 3.01 s auf 1.98 s |  |
| 17 | A02 | 9 | Marine +0.40 s | 0:23.93 | 23.935 | `suchlicht_surren` | ereignis | −24 | −33.1 dB | 1.01 s | nein |  |
| 18 | A03 | 10 | Satzanfang −0.45 s | 0:25.82 | 25.815 | `wisch_welle` | uebergang | −20 | −25.5 dB | 1.13 s | nein |  |
| 19 | A03 | 10 | Satzanfang | 0:26.27 | 26.265 | `zimmer_am_meer` | atmo | −27 | −28.4 dB | 13.23 s | nein (Schleife) | Schleife: 13.0 s je Runde |
| 20 | A03 | 10 | zwanzig | 0:27.43 | 27.435 | `strich_kratzen` | ereignis | −22 | −31.8 dB | 0.52 s | nein |  |
| 21 | A03 | 10 | findet | 0:29.95 | 29.955 | `welle_strand_vorhang` | ereignis | −26 | −33.2 dB | 1.60 s | ja: von 2.50 s auf 1.60 s |  |
| 22 | A03 | 11 | Namen | 0:33.23 | 33.235 | `stoff_rascheln` | ereignis | −24 | −27.9 dB | 0.60 s | nein |  |
| 23 | A03 | 11 | Namen +0.30 s | 0:33.53 | 33.535 | `baby_gluckst` | ereignis | −24 | −34.1 dB | 1.30 s | nein |  |
| 24 | A03 | 11 | Namen +0.60 s | 0:33.84 | 33.835 | `stoff_tupfer` | ereignis | −26 | −23.5 dB | 0.42 s | nein |  |
| 25 | A03 | 11 | Namen +1.00 s | 0:34.23 | 34.235 | `blueten_ton` | ereignis | −20 | −28.5 dB | 1.35 s | ja: von 1.68 s auf 1.35 s | Flüstersatz 12: im Satz (ab 0:35.24) von −20 auf −22 gesenkt, die 1.01 s davor auf Plan-Pegel |
| 26 | A03 | 12 | Ace | 0:36.80 | 36.795 | `tuch_baby_laut` | ereignis | −22 | −25.3 dB | 0.74 s | nein |  |
| 27 | B01 | 13 | Satzanfang −0.45 s | 0:38.64 | 38.645 | `wisch_schub` | uebergang | −20 | −26.9 dB | 0.95 s | nein | Variante als eigene Datei: wisch_schub__hoch.wav |
| 28 | B01 | 13 | Satzanfang | 0:39.09 | 39.095 | `huette_berg` | atmo | −27 | −22.8 dB | 5.11 s | nein (Schleife) |  |
| 29 | B01 | 13 | versteckt | 0:40.92 | 40.925 | `schritte_schwer_erde` | ereignis | −22 | −20.7 dB | 1.34 s | nein |  |
| 30 | B01 | 13 | versteckt +0.80 s | 0:41.72 | 41.725 | `raeuber_schrecken` | figur | −20 | −26.1 dB | 1.13 s | nein |  |
| 31 | B01 | 14 | wild | 0:43.80 | 43.805 | `wald_berg` | atmo | −27 | −30.3 dB | 3.81 s | nein (Schleife) |  |
| 32 | B01 | 14 | wild | 0:43.80 | 43.805 | `kinderschritte_laub` | ereignis | −20 | −17.3 dB | 2.36 s | nein |  |
| 33 | B01 | 14 | wild +0.50 s | 0:44.30 | 44.305 | `kraehen_auffliegen` | ereignis | −20 | −27.3 dB | 1.60 s | nein |  |
| 34 | B02 | 15 | Satzanfang −0.45 s | 0:46.77 | 46.765 | `wisch_iris` | uebergang | −22 | −27.4 dB | 0.93 s | nein |  |
| 35 | B02 | 15 | Satzanfang | 0:47.22 | 47.215 | `klippe_abend` | atmo | −26 | −25.0 dB | 11.08 s | nein (Schleife) |  |
| 36 | B02 | 15 | geboren | 0:50.41 | 50.405 | `stoff_rascheln` | ereignis | −26 | −29.9 dB | 0.60 s | nein |  |
| 37 | B02 | 16 | Satzanfang | 0:51.81 | 51.815 | `kopf_taetscheln` | ereignis | −22 | −22.7 dB | 0.40 s | nein |  |
| 38 | B02 | 17 | nicht | 0:55.76 | 55.755 | `windboe_brandung` | ereignis | −24 | −30.3 dB | 1.87 s | nein |  |
| 39 | B02 | 17 | Merk +1.00 s | 0:57.62 | 57.615 | `moewe_fern` | ereignis | −24 | −34.2 dB | 0.68 s | ja: von 1.81 s auf 1.10 s, klingt über die Szenengrenze aus |  |
| 40 | B03 | 18 | Satzanfang −0.45 s | 0:57.45 | 57.445 | `wisch_reissschwenk` | uebergang | −20 | −25.1 dB | 0.50 s | nein |  |
| 41 | B03 | 18 | Satzanfang | 0:57.90 | 57.895 | `wald_baumhaus` | atmo | −27 | −33.0 dB | 7.60 s | nein (Schleife) | Schleife: 7.0 s je Runde |
| 42 | B03 | 18 | Sabo | 0:59.58 | 59.575 | `ast_knarrt_blaetter` | ereignis | −22 | −27.1 dB | 0.85 s | ja: von 0.88 s auf 0.85 s |  |
| 43 | B03 | 19 | Geld | 1:01.58 | 61.575 | `kinderschritte_muenzen` | ereignis | −20 | −22.5 dB | 1.30 s | nein |  |
| 44 | B03 | 19 | Baum | 1:04.38 | 64.375 | `muenzen_holz` | ereignis | −18 | −16.5 dB | 1.12 s | ja: klingt über die Szenengrenze aus |  |
| 45 | B03 | 19 | Baum +0.50 s | 1:04.88 | 64.875 | `kiste_deckel_zu` | ereignis | −18 | −19.6 dB | 0.43 s | ja: klingt über die Szenengrenze aus |  |
| 46 | B04 | 20 | Satzanfang −0.45 s | 1:04.64 | 64.645 | `wisch_bambus` | uebergang | −20 | −24.4 dB | 0.95 s | nein |  |
| 47 | B04 | 20 | Satzanfang | 1:05.09 | 65.095 | `huette_berg` | atmo | −27 | −22.8 dB | 6.51 s | nein (Schleife) |  |
| 48 | B04 | 20 | Strohhut | 1:07.25 | 67.255 | `fuesse_aufsetzen_erde` | ereignis | −22 | −22.5 dB | 0.44 s | nein |  |
| 49 | B04 | 21 | Ruffy | 1:09.25 | 69.255 | `kinderschritte_erde_weg` | ereignis | −22 | −21.3 dB | 0.81 s | nein |  |
| 50 | B04 | 21 | hinterher | 1:11.20 | 71.202 | `wald_berg` | atmo | −27 | −30.3 dB | 3.05 s | nein (Schleife) |  |
| 51 | B04 | 21 | hinterher | 1:11.20 | 71.202 | `kinderschritte_laub` | ereignis | −20 | −18.7 dB | 1.89 s | ja: weicht dem nächsten Ton bei 1:12.70 | Variante zwei_paar: zweites Paar 0,13 s später, etwas höher |
| 52 | B04 | 22 | spuckst +0.40 s | 1:12.70 | 72.695 | `stoff_wischt` | ereignis | −24 | −26.2 dB | 0.43 s | nein |  |
| 53 | B04 | 22 | Wald | 1:13.86 | 73.855 | `schlucht_wasserfall` | atmo | −26 | −28.8 dB | 1.64 s | nein (Schleife) |  |
| 54 | B04 | 22 | Wald +0.20 s | 1:14.06 | 74.055 | `seilbruecke_schritte` | ereignis | −18 | −11.9 dB | 1.44 s | ja: weicht dem nächsten Ton bei 1:15.09 |  |
| 55 | B04 | 23 | Monate | 1:15.09 | 75.095 | `wald_berg` | atmo | −27 | −30.3 dB | 2.55 s | nein (Schleife) |  |
| 56 | B04 | 23 | Monate | 1:15.09 | 75.095 | `blaetterwirbel` | ereignis | −22 | −27.7 dB | 1.24 s | nein |  |
| 57 | B04 | 23 | Monate +0.40 s | 1:15.50 | 75.495 | `kinderschritte_laub` | ereignis | −22 | −17.9 dB | 1.35 s | ja: von 2.36 s auf 1.35 s |  |
| 58 | B05 | 24 | Satzanfang −0.45 s | 1:16.80 | 76.795 | `wisch_sog` | uebergang | −22 | −28.4 dB | 0.96 s | nein |  |
| 59 | B05 | 24 | Satzanfang | 1:17.25 | 77.245 | `schuppen_innen` | atmo | −28 | −32.1 dB | 8.10 s | nein (Schleife) | Schleife: 8.0 s je Runde |
| 60 | B05 | 24 | Piraten | 1:18.22 | 78.225 | `maenner_murmeln_drohend` | figur | −22 | −26.2 dB | 2.55 s | nein |  |
| 61 | B05 | 25 | Wort | 1:22.42 | 82.425 | `laterne_quietscht` | ereignis | −22 | −29.7 dB | 1.04 s | nein |  |
| 62 | B05 | 26 | raus | 1:23.86 | 83.865 | `holzwand_bricht` | ereignis | −12 | −14.1 dB | 1.12 s | nein |  |
| 63 | B05 | 26 | raus +0.20 s | 1:24.06 | 84.065 | `rohr_trifft_holz` | ereignis | −16 | −18.2 dB | 1.05 s | nein |  |
| 64 | B05 | 26 | fragst | 1:24.94 | 84.945 | `muellberg_abend` | atmo | −27 | −31.3 dB | 8.78 s | nein (Schleife) |  |
| 65 | B05 | 27 | Satzanfang −0.50 s | 1:26.75 | 86.755 | `schniefen_kind` | figur | −24 | −25.6 dB | 0.25 s | nein |  |
| 66 | B05 | 28 | Bruder | 1:32.33 | 92.335 | `stroh_knistert` | ereignis | −22 | −20.2 dB | 0.44 s | nein |  |
| 67 | C01 | 29 | Satzanfang −0.45 s | 1:32.88 | 92.875 | `wisch_schub` | uebergang | −20 | −24.8 dB | 0.96 s | nein | Variante als eigene Datei: wisch_schub__links.wav |
| 68 | C01 | 29 | Satzanfang | 1:33.33 | 93.325 | `lichtung` | atmo | −27 | −30.3 dB | 10.18 s | nein (Schleife) |  |
| 69 | C01 | 29 | Sake | 1:34.69 | 94.685 | `flasche_abstellen` | ereignis | −18 | −16.4 dB | 0.33 s | nein |  |
| 70 | C01 | 29 | Sake +0.40 s | 1:35.09 | 95.085 | `schalen_drei_aufstellen` | ereignis | −20 | −21.8 dB | 0.81 s | nein |  |
| 71 | C01 | 30 | Satzanfang | 1:37.19 | 97.185 | `sake_eingiessen` | ereignis | −20 | −18.3 dB | 1.72 s | nein |  |
| 72 | C01 | 31 | stoßt | 1:40.08 | 100.075 | `schalen_anstossen` | ereignis | −14 | −13.9 dB | 0.39 s | nein |  |
| 73 | C01 | 31 | stoßt +1.20 s | 1:41.28 | 101.275 | `schale_abstellen` | ereignis | −22 | −19.6 dB | 0.51 s | nein |  |
| 74 | C02 | 32 | Satzanfang −0.45 s | 1:42.66 | 102.655 | `wisch_klinge` | uebergang | −20 | −27.2 dB | 0.49 s | nein |  |
| 75 | C02 | 32 | Satzanfang | 1:43.11 | 103.105 | `muellberg_abend` | atmo | −27 | −31.3 dB | 4.86 s | nein (Schleife) |  |
| 76 | C02 | 32 | Adligen | 1:44.75 | 104.755 | `kraehen_auffliegen` | ereignis | −24 | −31.3 dB | 1.10 s | ja: von 1.60 s auf 1.10 s |  |
| 77 | C02 | 32 | Vater | 1:45.92 | 105.915 | `schritte_lederschuhe_schutt` | ereignis | −22 | −21.9 dB | 0.90 s | nein |  |
| 78 | C02 | 32 | zurück | 1:46.67 | 106.675 | `stoff_packen` | ereignis | −20 | −18.8 dB | 0.50 s | nein |  |
| 79 | C02 | 32 | zurück +0.40 s | 1:47.08 | 107.075 | `ruf_junge_kurz` | figur | −20 | −30.3 dB | 0.72 s | ja: von 0.76 s auf 0.72 s, klingt über die Szenengrenze aus |  |
| 80 | C03 | 33 | Satzanfang −0.45 s | 1:47.11 | 107.115 | `wisch_flamme` | uebergang | −20 | −26.9 dB | 0.90 s | nein |  |
| 81 | C03 | 33 | Satzanfang | 1:47.56 | 107.565 | `grosses_feuer` | atmo | −26 | −23.9 dB | 10.39 s | nein (Schleife) | Schleife: 10.0 s je Runde |
| 82 | C03 | 33 | brennt | 1:48.42 | 108.415 | `flammen_auflodern` | ereignis | −16 | −20.1 dB | 1.28 s | nein |  |
| 83 | C03 | 33 | und | 1:49.78 | 109.775 | `fuss_fest_schutt` | ereignis | −22 | −21.0 dB | 0.41 s | nein |  |
| 84 | C03 | 34 | schreist | 1:51.50 | 111.495 | `schrei_wut_junge` | figur | −16 | −24.3 dB | 1.30 s | nein |  |
| 85 | C03 | 34 | schreist +0.20 s | 1:51.70 | 111.695 | `druckwelle` | ereignis | −12 | −16.4 dB | 1.29 s | nein |  |
| 86 | C03 | 34 | fallen | 1:53.30 | 113.295 | `koerper_sacken_saebel` | ereignis | −16 | −22.5 dB | 1.33 s | nein |  |
| 87 | C03 | 35 | Satzanfang | 1:55.69 | 115.685 | `druckwelle_nachklang` | ereignis | −24 | −26.8 dB | 1.22 s | nein |  |
| 88 | C03 | 35 | war | 1:56.86 | 116.855 | `schritte_schwer_griff` | ereignis | −22 | −22.0 dB | 1.01 s | ja: klingt über die Szenengrenze aus |  |
| 89 | C04 | 36 | Satzanfang −0.45 s | 1:57.11 | 117.105 | `segel_schlag` | uebergang | −20 | −25.0 dB | 1.22 s | ja: von 1.47 s auf 1.23 s |  |
| 90 | C04 | 36 | Satzanfang | 1:57.56 | 117.555 | `meer_tag` | atmo | −27 | −31.4 dB | 9.33 s | nein (Schleife) |  |
| 91 | C04 | 36 | Satzanfang | 1:57.56 | 117.555 | `boot_klein_knarrt` | ereignis | −22 | −29.5 dB | 2.41 s | nein |  |
| 92 | C04 | 36 | Piratenflagge | 2:00.61 | 120.605 | `flagge_flattert` | ereignis | −20 | −21.7 dB | 1.07 s | nein |  |
| 93 | C04 | 37 | schießt | 2:03.36 | 123.365 | `kanonenschuss_fern` | ereignis | −12 | −19.7 dB | 1.03 s | nein |  |
| 94 | C04 | 37 | schießt | 2:03.36 | 123.365 | `schiff_gross_knarren` | ereignis | −22 | −25.0 dB | 1.31 s | nein |  |
| 95 | C04 | 37 | Stücke | 2:04.33 | 124.325 | `wasserfontaene` | ereignis | −14 | −20.3 dB | 2.60 s | ja: von 2.75 s auf 2.60 s | Flüstersatz 38: im Satz (ab 2:05.11) von −14 auf −22 gesenkt, die 0.79 s davor auf Plan-Pegel |
| 96 | C04 | 38 | tot | 2:06.48 | 126.485 | `klippe_wind_duenn` | atmo | −28 | −32.2 dB | 2.61 s | nein (Schleife) |  |
| 97 | C04 | 38 | tot +0.20 s | 2:06.69 | 126.685 | `papier_knistert` | ereignis | −22 | −22.7 dB | 0.80 s | nein |  |
| 98 | C05 | 39 | Satzanfang −0.45 s | 2:08.25 | 128.245 | `wisch_blinzeln` | uebergang | −24 | −25.8 dB | 0.59 s | nein |  |
| 99 | C05 | 39 | Satzanfang | 2:08.69 | 128.695 | `klippe_abend` | atmo | −26 | −25.0 dB | 12.36 s | nein (Schleife) | Schleife: 12.2 s je Runde |
| 100 | C05 | 39 | weint | 2:09.19 | 129.195 | `weinen_kind_gedaempft` | figur | −22 | −27.6 dB | 2.40 s | nein |  |
| 101 | C05 | 40 | vor | 2:11.75 | 131.755 | `schritte_gras` | ereignis | −22 | −20.0 dB | 0.91 s | nein |  |
| 102 | C05 | 41 | Satzanfang | 2:14.24 | 134.235 | `faust_ballen` | ereignis | −24 | −31.6 dB | 0.60 s | ja: von 0.63 s auf 0.60 s |  |
| 103 | C05 | 41 | schwachen | 2:16.88 | 136.885 | `stroh_knistert` | ereignis | −26 | −24.2 dB | 0.44 s | nein |  |
| 104 | C05 | 42 | das | 2:19.88 | 139.885 | `windboe_brandung` | ereignis | −22 | −28.3 dB | 1.17 s | ja: klingt über die Szenengrenze aus |  |
| 105 | C06 | 43 | Satzanfang −0.45 s | 2:20.21 | 140.205 | `wisch_schub` | uebergang | −20 | −24.8 dB | 0.96 s | nein | Variante als eigene Datei: wisch_schub__rechts.wav |
| 106 | C06 | 43 | Satzanfang | 2:20.66 | 140.655 | `meer_tag` | atmo | −27 | −31.4 dB | 7.08 s | nein (Schleife) |  |
| 107 | C06 | 43 | See | 2:22.25 | 142.245 | `boot_klein_faehrt` | ereignis | −18 | −24.9 dB | 1.79 s | ja: weicht dem nächsten Ton bei 2:23.63 |  |
| 108 | C06 | 44 | Satzanfang | 2:22.81 | 142.805 | `rufe_ufer_fern` | figur | −24 | −33.8 dB | 1.55 s | nein |  |
| 109 | C06 | 44 | Namen | 2:23.63 | 143.632 | `roger_ton` | ereignis | −20 | −28.6 dB | 1.70 s | nein |  |
| 110 | C06 | 44 | Vaters | 2:25.76 | 145.765 | `wind_welle_bug` | ereignis | −20 | −27.0 dB | 1.97 s | ja: von 2.61 s auf 1.98 s, klingt über die Szenengrenze aus |  |
| 111 | D01 | 45 | Satzanfang −0.45 s | 2:26.89 | 146.885 | `wisch_welle` | uebergang | −20 | −25.5 dB | 1.13 s | nein |  |
| 112 | D01 | 45 | Satzanfang | 2:27.34 | 147.335 | `meer_tag_deck_spade` | atmo | −27 | −25.7 dB | 15.45 s | nein (Schleife) | Schleife: 13.0 s je Runde |
| 113 | D01 | 45 | Bande | 2:28.75 | 148.755 | `bugwelle_planke` | ereignis | −22 | −28.0 dB | 0.99 s | nein |  |
| 114 | D01 | 45 | Spade-Piraten | 2:29.56 | 149.555 | `flagge_flattert` | ereignis | −20 | −21.7 dB | 1.07 s | nein |  |
| 115 | D01 | 45 | Spade-Piraten +0.30 s | 2:29.86 | 149.855 | `crew_jubel_klein` | figur | −20 | −27.5 dB | 1.31 s | nein |  |
| 116 | D01 | 46 | Frucht | 2:32.16 | 152.155 | `frucht_biss` | ereignis | −18 | −19.4 dB | 0.56 s | nein |  |
| 117 | D01 | 46 | Feuer | 2:33.72 | 153.715 | `feuer_zuendet` | ereignis | −14 | −18.5 dB | 0.56 s | nein |  |
| 118 | D01 | 47 | Satzanfang | 2:34.78 | 154.775 | `saebel_durch_flamme` | ereignis | −16 | −23.0 dB | 0.85 s | ja: von 0.91 s auf 0.85 s |  |
| 119 | D01 | 47 | Faust | 2:37.07 | 157.075 | `feuerstoss` | ereignis | −12 | −18.9 dB | 1.56 s | ja: weicht dem nächsten Ton bei 2:38.24 |  |
| 120 | D01 | 47 | Faust +0.30 s | 2:37.38 | 157.375 | `explosion_fern_holz` | ereignis | −12 | −17.5 dB | 1.26 s | ja: weicht dem nächsten Ton bei 2:38.24 |  |
| 121 | D01 | 47 | nieder | 2:38.24 | 158.235 | `feuer_prasselt_nah` | ereignis | −20 | −20.1 dB | 1.30 s | nein |  |
| 122 | D01 | 48 | Feuerfaust | 2:40.68 | 160.675 | `zeitung_aufschlagen` | ereignis | −20 | −20.1 dB | 0.76 s | nein |  |
| 123 | D02 | 49 | Satzanfang −0.45 s | 2:41.94 | 161.935 | `wisch_zeitung` | uebergang | −20 | −17.1 dB | 0.94 s | nein |  |
| 124 | D02 | 49 | Satzanfang | 2:42.38 | 162.385 | `meer_tag_deck_spade` | atmo | −27 | −25.7 dB | 11.53 s | nein (Schleife) |  |
| 125 | D02 | 49 | Platz | 2:44.10 | 164.105 | `papier_knistert` | ereignis | −22 | −22.5 dB | 0.72 s | ja: von 0.80 s auf 0.72 s |  |
| 126 | D02 | 50 | ab | 2:46.94 | 166.945 | `papier_verbrennt` | ereignis | −18 | −20.1 dB | 1.58 s | nein |  |
| 127 | D02 | 51 | eines | 2:48.38 | 168.385 | `fuss_fest_planke` | ereignis | −22 | −25.9 dB | 0.38 s | nein |  |
| 128 | D02 | 51 | besiegen | 2:50.75 | 170.745 | `stoff_schwingt` | ereignis | −24 | −30.7 dB | 0.60 s | nein |  |
| 129 | D02 | 52 | Whitebeard | 2:52.31 | 172.305 | `whitebeard_ton` | ereignis | −16 | −25.3 dB | 1.61 s | ja: klingt über die Szenengrenze aus |  |
| 130 | D03 | 53 | Satzanfang −0.45 s | 2:53.06 | 173.065 | `wirbel_wasser` | uebergang | −20 | −26.5 dB | 0.97 s | nein |  |
| 131 | D03 | 53 | Satzanfang | 2:53.51 | 173.515 | `brandung_fels` | atmo | −26 | −28.9 dB | 8.00 s | nein (Schleife) |  |
| 132 | D03 | 53 | Jinbe | 2:55.99 | 175.985 | `schritt_schwer_fels` | ereignis | −18 | −18.2 dB | 0.45 s | nein |  |
| 133 | D03 | 54 | fünf | 2:57.94 | 177.945 | `feuer_trifft_wasser` | ereignis | −12 | −17.6 dB | 1.10 s | ja: von 1.25 s auf 1.10 s |  |
| 134 | D03 | 54 | fünf +0.80 s | 2:58.75 | 178.745 | `feuer_trifft_wasser` | ereignis | −14 | −19.6 dB | 1.60 s | ja: von 2.48 s auf 1.60 s | Variante zweimal: zwei Schläge hintereinander |
| 135 | D03 | 54 | keiner | 2:59.50 | 179.505 | `knie_fels_keuchen` | figur | −18 | −20.6 dB | 1.83 s | ja: klingt über die Szenengrenze aus |  |
| 136 | D04 | 55 | Satzanfang −0.45 s | 3:00.67 | 180.665 | `wisch_schub` | uebergang | −20 | −26.9 dB | 0.90 s | nein | Variante als eigene Datei: wisch_schub__runter.wav |
| 137 | D04 | 55 | Satzanfang | 3:01.12 | 181.115 | `brandung_fels` | atmo | −26 | −28.9 dB | 14.19 s | nein (Schleife) | Schleife: 14.0 s je Runde |
| 138 | D04 | 55 | selbst | 3:02.34 | 182.335 | `schritt_riese_beben` | ereignis | −14 | −17.7 dB | 1.07 s | nein |  |
| 139 | D04 | 56 | Schlag | 3:04.06 | 184.055 | `druckwelle_gross` | ereignis | −10 | −13.5 dB | 1.28 s | ja: von 1.64 s auf 1.60 s, weicht dem nächsten Ton bei 3:04.94 |  |
| 140 | D04 | 56 | liegst | 3:04.94 | 184.935 | `koerper_fels_geroell` | ereignis | −16 | −19.2 dB | 1.11 s | nein |  |
| 141 | D04 | 57 | Wand | 3:07.01 | 187.015 | `feuerwand_hoch` | ereignis | −12 | −17.3 dB | 2.60 s | ja: von 2.83 s auf 2.60 s |  |
| 142 | D04 | 57 | fliehen | 3:09.09 | 189.095 | `crew_flieht_rufe` | figur | −20 | −17.2 dB | 1.64 s | nein |  |
| 143 | D04 | 58 | Hand | 3:11.97 | 191.975 | `whitebeard_lachen` | figur | −16 | −20.9 dB | 1.09 s | nein |  |
| 144 | D04 | 58 | Hand | 3:11.97 | 191.975 | `mantel_schwingt` | ereignis | −22 | −23.1 dB | 0.61 s | nein |  |
| 145 | E01 | 60 | Satzanfang −0.45 s | 3:14.46 | 194.455 | `wisch_blinzeln` | uebergang | −24 | −25.8 dB | 0.59 s | nein |  |
| 146 | E01 | 60 | Satzanfang | 3:14.91 | 194.905 | `deck_tag` | atmo | −27 | −26.0 dB | 15.54 s | nein (Schleife) | Schleife: 15.0 s je Runde |
| 147 | E01 | 60 | auf | 3:15.41 | 195.405 | `hand_planke_knarrt` | ereignis | −22 | −26.5 dB | 0.74 s | nein |  |
| 148 | E01 | 61 | fesselt | 3:18.21 | 198.205 | `stoff_rascheln` | ereignis | −24 | −27.9 dB | 0.60 s | nein |  |
| 149 | E01 | 62 | Schlaf | 3:20.76 | 200.765 | `schnarcher_abwehr` | ereignis | −18 | −22.2 dB | 0.80 s | nein |  |
| 150 | E01 | 62 | Essen | 3:21.56 | 201.565 | `geschirr_blink_abwehr` | ereignis | −18 | −18.8 dB | 0.73 s | nein |  |
| 151 | E01 | 62 | Feuer | 3:23.16 | 203.165 | `feuerstoss_abwehr` | ereignis | −16 | −21.2 dB | 1.03 s | nein |  |
| 152 | E01 | 63 | hundert | 3:24.37 | 204.365 | `strich_kratzen` | ereignis | −20 | −29.8 dB | 0.52 s | nein |  |
| 153 | E01 | 64 | Bord | 3:26.88 | 206.885 | `luft_wusch_flug` | ereignis | −18 | −18.8 dB | 0.68 s | nein |  |
| 154 | E01 | 64 | Bord +0.50 s | 3:27.38 | 207.385 | `platsch_gross` | ereignis | −14 | −19.1 dB | 1.35 s | ja: von 1.60 s auf 1.35 s |  |
| 155 | E01 | 64 | Bord +1.00 s | 3:27.88 | 207.885 | `crew_lacht` | figur | −20 | −24.6 dB | 1.78 s | nein |  |
| 156 | E01 | 64 | fischen | 3:28.37 | 208.365 | `netz_nass_hoch` | ereignis | −18 | −20.3 dB | 1.97 s | ja: von 2.27 s auf 1.98 s, klingt über die Szenengrenze aus |  |
| 157 | E02 | 65 | Satzanfang −0.45 s | 3:29.59 | 209.595 | `segel_schlag` | uebergang | −20 | −25.0 dB | 1.22 s | ja: von 1.47 s auf 1.23 s |  |
| 158 | E02 | 65 | Satzanfang | 3:30.04 | 210.045 | `deck_nacht` | atmo | −27 | −23.9 dB | 10.80 s | nein (Schleife) |  |
| 159 | E02 | 65 | Marco | 3:31.62 | 211.625 | `holzschale_loeffel` | ereignis | −20 | −21.8 dB | 0.62 s | nein |  |
| 160 | E02 | 65 | Marco +1.00 s | 3:32.62 | 212.625 | `crew_stimmen_fern` | figur | −26 | −30.3 dB | 2.55 s | nein |  |
| 161 | E02 | 66 | Welt | 3:36.63 | 216.635 | `stoff_rascheln` | ereignis | −24 | −27.9 dB | 0.60 s | nein |  |
| 162 | E02 | 66 | Wort | 3:38.56 | 218.555 | `crew_lacht` | figur | −24 | −27.5 dB | 1.78 s | nein | Variante fern: Höhen gedämpft |
| 163 | E03 | 67 | Satzanfang −0.45 s | 3:40.00 | 219.995 | `wisch_iris` | uebergang | −22 | −27.4 dB | 0.93 s | nein |  |
| 164 | E03 | 67 | Satzanfang | 3:40.44 | 220.445 | `deck_tag` | atmo | −27 | −26.0 dB | 8.63 s | nein (Schleife) |  |
| 165 | E03 | 67 | kniest | 3:40.69 | 220.685 | `knie_planke` | ereignis | −18 | −17.8 dB | 0.42 s | nein |  |
| 166 | E03 | 68 | Zeichen | 3:43.09 | 223.085 | `segel_schlag` | ereignis | −16 | −17.7 dB | 1.08 s | nein | Variante als eigene Datei: segel_schlag_gross.wav |
| 167 | E03 | 68 | Rücken | 3:44.76 | 224.765 | `segel_blaeht_taue` | ereignis | −20 | −25.7 dB | 1.07 s | nein |  |
| 168 | E03 | 69 | Satzanfang | 3:45.75 | 225.755 | `stiefel_viele_planken` | ereignis | −22 | −24.9 dB | 0.85 s | ja: von 1.01 s auf 0.85 s |  |
| 169 | E03 | 69 | Kommandant | 3:46.28 | 226.285 | `crew_jubel_kruege` | figur | −16 | −22.9 dB | 2.30 s | nein |  |
| 170 | E03 | 69 | Kommandant +0.30 s | 3:46.59 | 226.585 | `schulter_klopfen` | ereignis | −20 | −20.5 dB | 0.41 s | nein |  |
| 171 | E04 | 70 | Satzanfang −0.45 s | 3:48.23 | 228.225 | `wisch_wolke` | uebergang | −22 | −28.1 dB | 0.98 s | nein |  |
| 172 | E04 | 70 | Satzanfang | 3:48.68 | 228.675 | `deck_nacht` | atmo | −28 | −24.9 dB | 20.55 s | nein (Schleife) | Schleife: 15.0 s je Runde |
| 173 | E04 | 70 | Geheimnis | 3:49.87 | 229.865 | `reling_knarrt` | ereignis | −24 | −25.9 dB | 0.60 s | ja: von 0.77 s auf 0.60 s |  |
| 174 | E04 | 71 | Nachts | 3:52.43 | 232.425 | `schritte_planken_stopp` | ereignis | −22 | −28.0 dB | 0.80 s | nein |  |
| 175 | E04 | 71 | Roger +0.80 s | 3:55.79 | 235.785 | `wind_legt_sich` | ereignis | −28 | −32.7 dB | 1.35 s | ja: von 1.45 s auf 1.35 s |  |
| 176 | E04 | 72 | lacht | 3:58.10 | 238.105 | `whitebeard_lachen` | figur | −16 | −20.9 dB | 1.09 s | nein |  |
| 177 | E04 | 74 | ersten | 4:04.22 | 244.225 | `atem_einziehen` | figur | −24 | −30.0 dB | 0.47 s | ja: von 0.52 s auf 0.47 s |  |
| 178 | E04 | 74 | egal | 4:06.22 | 246.225 | `atem_zitternd_aus` | figur | −24 | −28.9 dB | 0.90 s | nein |  |
| 179 | E04 | 75 | Familie | 4:07.66 | 247.665 | `crew_am_feuer` | figur | −18 | −23.6 dB | 1.56 s | ja: klingt über die Szenengrenze aus |  |
| 180 | E04 | 75 | Familie +0.20 s | 4:07.86 | 247.865 | `lagerfeuer_nah` | ereignis | −24 | −24.8 dB | 1.36 s | ja: klingt über die Szenengrenze aus |  |
| 181 | F01 | 76 | Satzanfang −0.45 s | 4:08.38 | 248.375 | `wisch_reissschwenk` | uebergang | −20 | −25.1 dB | 0.50 s | nein |  |
| 182 | F01 | 76 | Satzanfang | 4:08.82 | 248.825 | `deck_tag` | atmo | −27 | −26.0 dB | 7.67 s | nein (Schleife) |  |
| 183 | F01 | 76 | Satzanfang | 4:08.82 | 248.825 | `faesser_rollen` | ereignis | −22 | −24.6 dB | 1.57 s | nein |  |
| 184 | F01 | 76 | Teach | 4:11.04 | 251.045 | `kauen_schmatzen` | ereignis | −20 | −17.8 dB | 1.10 s | ja: von 1.23 s auf 1.10 s |  |
| 185 | F01 | 77 | lacht | 4:13.76 | 253.765 | `teach_lachen` | figur | −16 | −21.3 dB | 1.44 s | nein |  |
| 186 | F01 | 77 | oben | 4:15.44 | 255.445 | `stoff_schwingt` | ereignis | −24 | −30.7 dB | 0.60 s | nein |  |
| 187 | F02 | 78 | Satzanfang −0.45 s | 4:15.65 | 255.645 | `wisch_sog` | uebergang | −22 | −28.4 dB | 0.96 s | nein |  |
| 188 | F02 | 78 | Satzanfang | 4:16.10 | 256.095 | `deck_tag` | atmo | −27 | −26.0 dB | 8.03 s | nein (Schleife) |  |
| 189 | F02 | 78 | Teufelsfrucht | 4:18.32 | 258.325 | `dunkel_ton` | ereignis | −20 | −25.4 dB | 2.00 s | nein |  |
| 190 | F02 | 79 | Teach | 4:21.25 | 261.245 | `tuer_knarrt_leise` | ereignis | −24 | −21.6 dB | 0.79 s | nein |  |
| 191 | F02 | 79 | gewartet | 4:22.32 | 262.325 | `dunkel_ton` | ereignis | −22 | −27.4 dB | 2.00 s | nein | Variante leise: nur über den Pegel |
| 192 | F02 | 80 | Nacht | 4:23.73 | 263.725 | `deck_nacht_nebel` | atmo | −28 | −30.7 dB | 3.48 s | nein (Schleife) |  |
| 193 | F02 | 80 | Nacht +0.60 s | 4:24.33 | 264.325 | `schlag_dumpf_fern` | ereignis | −22 | −23.5 dB | 0.41 s | nein |  |
| 194 | F02 | 80 | Thatch | 4:24.61 | 264.605 | `frucht_rollt` | ereignis | −20 | −23.6 dB | 0.96 s | ja: weicht dem nächsten Ton bei 4:25.17 |  |
| 195 | F02 | 80 | flieht | 4:25.17 | 265.165 | `ruderschlaege` | ereignis | −22 | −28.2 dB | 1.75 s | ja: klingt über die Szenengrenze aus |  |
| 196 | F02 | 80 | Nacht | 4:23.73 | 263.725 | `dunkles_grollen` | figur | −21 | −27.8 dB | 3.48 s | ja: von 9.99 s auf 3.60 s, klingt über die Szenengrenze aus |  |
| 197 | F03 | 81 | Satzanfang −0.45 s | 4:26.36 | 266.355 | `wisch_klinge` | uebergang | −20 | −27.2 dB | 0.49 s | nein |  |
| 198 | F03 | 81 | Satzanfang | 4:26.81 | 266.805 | `deck_morgen_still` | atmo | −28 | −29.5 dB | 13.93 s | nein (Schleife) |  |
| 199 | F03 | 81 | Satzanfang | 4:26.81 | 266.805 | `rucksack_packen` | ereignis | −22 | −19.7 dB | 1.27 s | nein |  |
| 200 | F03 | 81 | dich | 4:29.04 | 269.035 | `riemen_schnalle` | ereignis | −20 | −23.9 dB | 0.78 s | nein |  |
| 201 | F03 | 82 | Satzanfang | 4:30.45 | 270.455 | `schritt_schwer_mantel` | ereignis | −20 | −23.1 dB | 0.64 s | nein |  |
| 202 | F03 | 82 | fest | 4:31.63 | 271.635 | `hand_auf_schulter` | ereignis | −20 | −19.5 dB | 0.48 s | nein |  |
| 203 | F03 | 83 | schlechtes | 4:34.75 | 274.745 | `windboe_tau` | ereignis | −24 | −27.7 dB | 1.44 s | nein |  |
| 204 | F03 | 84 | nicht | 4:36.70 | 276.705 | `stoffruck_schritte_planken` | ereignis | −20 | −24.6 dB | 1.22 s | nein |  |
| 205 | F04 | 86 | Satzanfang −0.45 s | 4:39.88 | 279.885 | `wisch_schub` | uebergang | −20 | −24.8 dB | 0.96 s | nein | Variante als eigene Datei: wisch_schub__links.wav |
| 206 | F04 | 86 | Satzanfang | 4:40.33 | 280.335 | `meer_abend_wind` | atmo | −27 | −30.9 dB | 9.62 s | nein (Schleife) |  |
| 207 | F04 | 86 | Boot +0.30 s | 4:41.94 | 281.945 | `landung_boot` | ereignis | −18 | −23.1 dB | 0.85 s | ja: von 0.91 s auf 0.85 s |  |
| 208 | F04 | 86 | Boot +0.80 s | 4:42.44 | 282.445 | `feuer_antrieb` | ereignis | −18 | −22.0 dB | 7.51 s | nein (Schleife) |  |
| 209 | F04 | 87 | allein | 4:44.61 | 284.605 | `wind_mantel_flattert` | ereignis | −22 | −23.1 dB | 1.50 s | nein |  |
| 210 | F04 | 88 | zerstört | 4:47.93 | 287.925 | `donner_fern` | ereignis | −18 | −25.1 dB | 2.03 s | ja: von 3.30 s auf 3.23 s, klingt über die Szenengrenze aus |  |
| 211 | G01 | 89 | Satzanfang −0.45 s | 4:49.11 | 289.105 | `wisch_welle` | uebergang | −20 | −25.1 dB | 1.22 s | ja: von 1.41 s auf 1.23 s | Variante tiefer_rauer: tiefer und länger |
| 212 | G01 | 89 | Satzanfang | 4:49.56 | 289.555 | `sturm_see` | atmo | −26 | −30.0 dB | 2.96 s | nein (Schleife) |  |
| 213 | G01 | 89 | jagst | 4:49.75 | 289.745 | `feuer_antrieb` | ereignis | −18 | −22.0 dB | 2.77 s | nein (Schleife) |  |
| 214 | G01 | 89 | jagst +0.50 s | 4:50.25 | 290.245 | `hut_flattert` | ereignis | −24 | −23.4 dB | 0.80 s | nein |  |
| 215 | G01 | 89 | jagst +0.80 s | 4:50.55 | 290.545 | `donner_fern` | ereignis | −14 | −21.1 dB | 1.97 s | ja: von 3.30 s auf 2.60 s, klingt über die Szenengrenze aus | Variante naeher: nur über den Pegel |
| 216 | G02 | 90 | Satzanfang −0.45 s | 4:51.67 | 291.665 | `wirbel_sand` | uebergang | −20 | −26.1 dB | 0.93 s | nein |  |
| 217 | G02 | 90 | Satzanfang | 4:52.12 | 292.115 | `wueste` | atmo | −27 | −29.1 dB | 18.49 s | nein (Schleife) | Schleife: 18.0 s je Runde |
| 218 | G02 | 90 | triffst | 4:53.67 | 293.665 | `schritte_sand_stopp` | ereignis | −22 | −24.0 dB | 0.83 s | nein |  |
| 219 | G02 | 90 | Bruder | 4:55.55 | 295.545 | `faust_an_faust` | ereignis | −16 | −12.3 dB | 0.18 s | nein |  |
| 220 | G02 | 91 | Crew | 4:58.26 | 298.265 | `crew_froehlich_kurz` | figur | −22 | −28.6 dB | 1.31 s | nein |  |
| 221 | G02 | 92 | verbeugst | 4:59.19 | 299.185 | `stoff_perlenkette` | ereignis | −22 | −23.3 dB | 0.70 s | nein |  |
| 222 | G02 | 92 | bittest | 5:00.84 | 300.838 | `fuesse_scharren_sand` | ereignis | −24 | −28.1 dB | 0.72 s | ja: von 0.95 s auf 0.72 s |  |
| 223 | G02 | 93 | gibst | 5:03.26 | 303.265 | `zettel_papier` | ereignis | −24 | −23.7 dB | 0.59 s | nein |  |
| 224 | G02 | 93 | Zettel | 5:05.11 | 305.105 | `zettel_papier` | ereignis | −20 | −19.7 dB | 0.59 s | nein |  |
| 225 | G02 | 95 | Satzanfang +0.50 s | 5:09.14 | 309.145 | `zettel_ton` | ereignis | −22 | −31.6 dB | 1.31 s | ja: klingt über die Szenengrenze aus |  |
| 226 | G03 | 96 | Satzanfang −0.45 s | 5:09.75 | 309.755 | `wisch_rauch` | uebergang | −22 | −28.0 dB | 0.99 s | nein |  |
| 227 | G03 | 96 | Satzanfang | 5:10.20 | 310.205 | `ruinen_glut` | atmo | −27 | −31.1 dB | 14.45 s | nein (Schleife) | Schleife: 14.0 s je Runde |
| 228 | G03 | 96 | Satzanfang | 5:10.20 | 310.205 | `schritte_geroell_langsam` | ereignis | −22 | −21.9 dB | 1.84 s | nein |  |
| 229 | G03 | 96 | Teach | 5:12.10 | 312.095 | `truemmer_knirschen` | ereignis | −22 | −25.5 dB | 0.69 s | nein |  |
| 230 | G03 | 97 | Finsternis | 5:15.25 | 315.255 | `dunkel_ton` | ereignis | −16 | −21.0 dB | 2.38 s | nein | Variante gross: tiefer und länger |
| 231 | G03 | 97 | beherrscht | 5:14.65 | 314.655 | `dunkles_grollen` | figur | −21 | −30.0 dB | 6.35 s | ja: von 9.99 s auf 6.35 s |  |
| 232 | G03 | 98 | anschließt | 5:17.65 | 317.655 | `mantel_schwingt` | ereignis | −24 | −25.1 dB | 0.61 s | nein |  |
| 233 | G03 | 99 | Nein | 5:19.30 | 319.295 | `feuer_zuendet` | ereignis | −14 | −18.5 dB | 1.09 s | nein | Variante zweimal: zwei Schläge hintereinander |
| 234 | G03 | 100 | Sonne | 5:21.54 | 321.535 | `feuerkugel_brausen` | ereignis | −12 | −18.0 dB | 2.03 s | ja: weicht dem nächsten Ton bei 5:23.16 |  |
| 235 | G03 | 100 | Finsternis | 5:23.16 | 323.162 | `sog_gross_verschluckt` | ereignis | −12 | −20.0 dB | 2.06 s | nein |  |
| 236 | G03 | 100 | alles | 5:24.25 | 324.255 | `wind_nur_leise` | atmo | −30 | −35.2 dB | 2.64 s | nein (Schleife) |  |
| 237 | G03 | 101 | Satzanfang | 5:25.11 | 325.105 | `hut_faellt_flattern` | ereignis | −24 | −25.6 dB | 0.33 s | nein |  |
| 238 | G03 | 101 | verlierst | 5:25.30 | 325.295 | `hut_boden_tupfer` | ereignis | −22 | −20.4 dB | 0.32 s | nein |  |
| 239 | H01 | 102 | Satzanfang −0.45 s | 5:26.05 | 326.045 | `wisch_mantel` | uebergang | −22 | −28.2 dB | 1.22 s | ja: von 1.51 s auf 1.23 s |  |
| 240 | H01 | 102 | Satzanfang | 5:26.50 | 326.495 | `kerker` | atmo | −28 | −24.0 dB | 17.25 s | nein (Schleife) | Schleife: 16.0 s je Runde |
| 241 | H01 | 102 | Marine | 5:27.88 | 327.875 | `ketten_einrasten` | ereignis | −14 | −10.1 dB | 0.73 s | nein |  |
| 242 | H01 | 102 | Marine | 5:27.88 | 327.875 | `dunkles_grollen` | figur | −22 | −31.0 dB | 6.96 s | ja: von 9.99 s auf 7.60 s, weicht dem nächsten Ton bei 5:34.44 |  |
| 243 | H01 | 103 | angekettet | 5:29.71 | 329.715 | `ketten_spannen` | ereignis | −18 | −21.3 dB | 1.01 s | nein |  |
| 244 | H01 | 104 | Satzanfang | 5:33.56 | 333.555 | `ketten_schwer_rasseln` | ereignis | −22 | −22.2 dB | 1.08 s | nein |  |
| 245 | H01 | 104 | Jinbe | 5:34.44 | 334.435 | `atem_tief_aus` | figur | −24 | −28.6 dB | 1.01 s | nein |  |
| 246 | H01 | 105 | Satzanfang | 5:36.36 | 336.355 | `schritte_stein_hall` | ereignis | −18 | −18.9 dB | 1.89 s | nein |  |
| 247 | H01 | 106 | Satzanfang | 5:39.75 | 339.745 | `ketten_klirren_leise` | ereignis | −22 | −25.3 dB | 0.52 s | nein |  |
| 248 | H02 | 107 | Satzanfang −0.45 s | 5:42.90 | 342.895 | `wisch_schub` | uebergang | −20 | −26.9 dB | 0.95 s | nein | Variante als eigene Datei: wisch_schub__hoch.wav |
| 249 | H02 | 107 | Satzanfang | 5:43.35 | 343.345 | `marineford_platz` | atmo | −27 | −27.2 dB | 13.05 s | nein (Schleife) | Schleife: 11.0 s je Runde |
| 250 | H02 | 107 | Gerüst | 5:46.00 | 346.005 | `ketten_geruest_knarrt` | ereignis | −18 | −22.4 dB | 0.95 s | nein |  |
| 251 | H02 | 108 | verrät | 5:48.08 | 348.085 | `lautsprecher_knacken` | ereignis | −16 | −22.4 dB | 1.14 s | nein |  |
| 252 | H02 | 108 | Welt | 5:49.64 | 349.645 | `menge_raunt` | figur | −18 | −24.1 dB | 2.48 s | nein |  |
| 253 | H02 | 108 | bist | 5:50.69 | 350.685 | `ketten_klirren_leise` | ereignis | −22 | −25.3 dB | 0.52 s | nein |  |
| 254 | H02 | 108 | verrät | 5:48.08 | 348.085 | `dunkles_grollen` | figur | −22 | −28.8 dB | 1.96 s | ja: von 9.99 s auf 3.85 s, weicht dem nächsten Ton bei 5:49.64 |  |
| 255 | H02 | 109 | Mutter | 5:52.40 | 352.405 | `blueten_ton` | ereignis | −20 | −28.5 dB | 1.35 s | ja: von 1.68 s auf 1.35 s |  |
| 256 | H03 | 110 | Satzanfang −0.45 s | 5:55.55 | 355.545 | `wisch_wolke` | uebergang | −22 | −27.3 dB | 0.98 s | nein | Variante kalt: Tiefen gedämpft |
| 257 | H03 | 110 | Satzanfang | 5:56.00 | 355.995 | `marineford_platz_eis` | atmo | −27 | −26.3 dB | 12.02 s | nein (Schleife) | Schleife: 11.0 s je Runde |
| 258 | H03 | 110 | taucht | 5:56.36 | 356.355 | `wasserfontaene` | ereignis | −10 | −15.6 dB | 3.23 s | ja: von 3.31 s auf 3.23 s | Variante als eigene Datei: wasserfontaene_gross.wav |
| 259 | H03 | 110 | ganzen | 5:57.80 | 357.795 | `piraten_jubel_marine_raunt` | figur | −16 | −22.1 dB | 2.31 s | nein |  |
| 260 | H03 | 111 | Himmel | 6:00.27 | 360.275 | `pfeifen_fall` | ereignis | −16 | −25.9 dB | 1.75 s | nein |  |
| 261 | H03 | 111 | Ruffy +0.80 s | 6:02.72 | 362.715 | `aufschlag_schiff_eis` | ereignis | −10 | −14.2 dB | 0.89 s | ja: weicht dem nächsten Ton bei 6:03.20 |  |
| 262 | H03 | 112 | Satzanfang | 6:03.20 | 363.205 | `ketten_spannen` | ereignis | −18 | −21.3 dB | 0.72 s | ja: von 1.01 s auf 0.72 s |  |
| 263 | H03 | 112 | verschwinden | 6:04.80 | 364.795 | `schrei_verzweifelt_ketten` | figur | −16 | −23.5 dB | 1.08 s | nein |  |
| 264 | H04 | 114 | Satzanfang −0.45 s | 6:07.17 | 367.165 | `wisch_reissschwenk` | uebergang | −20 | −25.1 dB | 0.50 s | nein |  |
| 265 | H04 | 114 | Satzanfang | 6:07.62 | 367.615 | `schlacht_fern` | atmo | −26 | −27.9 dB | 8.03 s | nein (Schleife) |  |
| 266 | H04 | 114 | kämpfen | 6:08.33 | 368.335 | `klingen_rufe_nah` | figur | −16 | −22.3 dB | 2.27 s | nein |  |
| 267 | H04 | 114 | kämpfen +0.60 s | 6:08.94 | 368.935 | `koerper_ruestung_fallen` | ereignis | −20 | −24.7 dB | 1.32 s | nein |  |
| 268 | H04 | 115 | weinst | 6:11.62 | 371.615 | `ketten_atem_stockend` | figur | −22 | −29.0 dB | 2.20 s | nein |  |
| 269 | H04 | 115 | weinst +0.50 s | 6:12.12 | 372.115 | `mann_schluchzer` | figur | −18 | −6.9 dB | 1.41 s | nein |  |
| 270 | H04 | 116 | leben | 6:14.33 | 374.335 | `ketten_spannen` | ereignis | −20 | −23.3 dB | 1.01 s | ja: klingt über die Szenengrenze aus |  |
| 271 | I01 | 117 | Satzanfang −0.45 s | 6:14.80 | 374.795 | `wisch_klinge` | uebergang | −20 | −27.2 dB | 0.49 s | nein |  |
| 272 | I01 | 117 | Satzanfang | 6:15.25 | 375.245 | `schlacht_fern` | atmo | −26 | −27.9 dB | 8.37 s | nein (Schleife) | Schleife: 8.3 s je Runde |
| 273 | I01 | 117 | Ketten | 6:17.58 | 377.585 | `schluessel_schloss` | ereignis | −16 | −14.8 dB | 0.40 s | nein |  |
| 274 | I01 | 117 | Ketten +0.40 s | 6:17.98 | 377.985 | `ketten_fallen` | ereignis | −12 | −15.3 dB | 1.32 s | ja: weicht dem nächsten Ton bei 6:18.90 |  |
| 275 | I01 | 117 | Ketten +0.60 s | 6:18.19 | 378.185 | `brueder_lachen` | figur | −17 | −16.8 dB | 1.19 s | nein |  |
| 276 | I01 | 118 | Seite | 6:18.90 | 378.905 | `schritte_stein_schnell` | ereignis | −18 | −13.5 dB | 2.46 s | nein | Variante zwei_paar: zweites Paar 0,13 s später, etwas höher |
| 277 | I01 | 118 | Seite +0.60 s | 6:19.50 | 379.505 | `feuerstoss` | ereignis | −14 | −20.9 dB | 1.10 s | ja: von 1.59 s auf 1.10 s |  |
| 278 | I01 | 118 | Seite +1.00 s | 6:19.90 | 379.905 | `gummi_schnalzt` | ereignis | −16 | −18.2 dB | 1.10 s | ja: von 1.23 s auf 1.10 s |  |
| 279 | I01 | 119 | Schiffe | 6:21.70 | 381.705 | `piraten_rufe_schiffe` | figur | −20 | −27.4 dB | 1.84 s | ja: klingt über die Szenengrenze aus |  |
| 280 | I02 | 120 | Satzanfang −0.45 s | 6:22.76 | 382.765 | `wisch_flamme` | uebergang | −20 | −26.9 dB | 0.90 s | nein |  |
| 281 | I02 | 120 | Satzanfang | 6:23.21 | 383.215 | `ruinen_glut_schlacht` | atmo | −27 | −30.9 dB | 8.90 s | nein (Schleife) | Schleife: 7.0 s je Runde |
| 282 | I02 | 120 | Akainu | 6:24.11 | 384.105 | `magma_blubbert` | ereignis | −16 | −22.5 dB | 1.75 s | nein |  |
| 283 | I02 | 120 | ruft | 6:23.38 | 383.385 | `dunkles_grollen` | figur | −21 | −30.0 dB | 6.97 s | ja: von 9.99 s auf 6.97 s |  |
| 284 | I02 | 121 | Versager | 6:27.46 | 387.465 | `schritte_stein_schnell` | ereignis | −20 | −13.5 dB | 1.10 s | ja: von 2.46 s auf 1.10 s |  |
| 285 | I02 | 122 | stehen | 6:30.56 | 390.555 | `schritt_rutscht_kies` | ereignis | −16 | −18.3 dB | 0.42 s | nein |  |
| 286 | I02 | 122 | stehen +0.40 s | 6:30.95 | 390.955 | `ruinen_glut` | ereignis | −28 | −32.7 dB | 1.16 s | ja: von 15.00 s auf 1.98 s, klingt über die Szenengrenze aus | Datei beginnt hart: 30 ms Blende im Ton |
| 287 | I03 | 123 | Satzanfang −0.45 s | 6:31.26 | 391.265 | `wisch_sog` | uebergang | −24 | −30.2 dB | 0.57 s | nein | Variante als eigene Datei: wisch_sog__weich_kurz.wav |
| 288 | I03 | 123 | Satzanfang | 6:31.71 | 391.715 | `ruinen_glut` | atmo | −28 | −32.1 dB | 8.14 s | nein (Schleife) |  |
| 289 | I03 | 123 | Knie | 6:33.57 | 393.575 | `knie_schutt` | ereignis | −22 | −23.1 dB | 0.52 s | nein |  |
| 290 | I03 | 123 | Zettel | 6:34.77 | 394.775 | `zettel_ton` | ereignis | −22 | −28.2 dB | 1.30 s | nein | Variante als eigene Datei: zettel_ton__bruechig.wav |
| 291 | I03 | 124 | Satzanfang | 6:36.12 | 396.115 | `herzrasen` | figur | −12 | −11.5 dB | 3.23 s | nein |  |
| 292 | I03 | 124 | aus | 6:36.98 | 396.975 | `glut_schwillt_an` | ereignis | −20 | −25.2 dB | 1.24 s | nein |  |
| 293 | I03 | 125 | dazwischen | 6:39.45 | 399.455 | `schlag_dumpf_wasser` | ereignis | −22 | −19.8 dB | 0.45 s | nein |  |
| 294 | I03 | 125 | dazwischen | 6:39.45 | 399.455 | `wind_asche_still` | atmo | −32 | −36.5 dB | 8.34 s | nein (Schleife) | Schleife: 7.0 s je Runde |
| 295 | I03 | 127 | fällst | 6:43.12 | 403.115 | `fuss_gibt_nach_schutt` | ereignis | −26 | −26.7 dB | 0.47 s | nein |  |
| 296 | I03 | 127 | Arme | 6:44.15 | 404.155 | `stoff_an_stoff` | ereignis | −24 | −28.4 dB | 0.89 s | nein |  |
| 297 | I03 | 127 | Zettel | 6:45.36 | 405.355 | `zettel_brennt` | ereignis | −22 | −18.7 dB | 1.02 s | nein |  |
| 298 | I03 | 127 | Asche | 6:46.39 | 406.395 | `zettel_zerfaellt` | ereignis | −22 | −22.6 dB | 1.40 s | ja: klingt über die Szenengrenze aus |  |
| 299 | I04 | 128 | Satzanfang −0.45 s | 6:46.94 | 406.945 | `wisch_blinzeln` | uebergang | −26 | −27.8 dB | 0.59 s | nein |  |
| 300 | I04 | 128 | Satzanfang | 6:47.39 | 407.395 | `wind_asche_still` | atmo | −32 | −36.5 dB | 8.51 s | nein (Schleife) | Schleife: 7.0 s je Runde |
| 301 | I04 | 128 | Antwort | 6:48.88 | 408.875 | `atemzuege_ruhig` | figur | −26 | −34.3 dB | 1.46 s | ja: weicht dem nächsten Ton bei 6:49.94 |  |
| 302 | I04 | 128 | deine +0.50 s | 6:49.94 | 409.935 | `ruffy_schluchzt` | figur | −24 | −12.3 dB | 2.90 s | nein |  |
| 303 | I04 | 130 | Lächeln | 6:54.44 | 414.435 | `stoff_sinkt_weich` | ereignis | −26 | −28.2 dB | 0.93 s | nein |  |
| 304 | I04 | 130 | Lächeln +0.80 s | 6:55.24 | 415.235 | `glocke_fern` | ereignis | −24 | −31.8 dB | 0.67 s | ja: klingt über die Szenengrenze aus |  |
| 305 | I05 | 131 | Satzanfang −0.45 s | 6:55.06 | 415.055 | `wirbel_feuer` | uebergang | −20 | −26.8 dB | 0.99 s | nein |  |
| 306 | I05 | 131 | Satzanfang | 6:55.50 | 415.505 | `arena_publikum` | atmo | −28 | −29.5 dB | 5.78 s | nein (Schleife) |  |
| 307 | I05 | 131 | Feuerfrucht | 6:57.87 | 417.865 | `frucht_biss` | ereignis | −18 | −19.4 dB | 0.56 s | nein |  |
| 308 | I05 | 131 | lebt | 6:59.99 | 419.985 | `feuer_zuendet` | ereignis | −14 | −18.5 dB | 0.56 s | nein |  |
| 309 | I05 | 131 | lebt +0.40 s | 7:00.38 | 420.385 | `publikum_braust_auf` | figur | −22 | −30.5 dB | 0.90 s | ja: klingt über die Szenengrenze aus |  |
| 310 | I06 | 132 | Satzanfang −0.45 s | 7:00.44 | 420.435 | `wisch_wolke` | uebergang | −22 | −28.1 dB | 0.98 s | nein |  |
| 311 | I06 | 132 | Satzanfang | 7:00.88 | 420.885 | `grab_wiese` | atmo | −27 | −29.9 dB | 5.32 s | nein (Schleife) |  |
| 312 | I06 | 132 | leben | 7:02.19 | 422.185 | `windhauch_blaetter` | ereignis | −24 | −31.5 dB | 1.60 s | nein |  |
| 313 | I06 | 132 | liebt | 7:05.14 | 425.145 | `schale_abstellen` | ereignis | −20 | −17.6 dB | 0.51 s | nein |  |
| 314 | I07 | 133 | Satzanfang −0.45 s | 7:05.36 | 425.355 | `wisch_sog_keramik` | uebergang | −20 | −26.5 dB | 1.19 s | nein |  |
| 315 | I07 | 133 | Satzanfang | 7:05.81 | 425.805 | `gasse_abend` | atmo | −27 | −22.8 dB | 5.39 s | nein (Schleife) | Loop: schließt an Sekunde 0 an |
| 316 | I07 | 133 | Fremden | 7:08.90 | 428.905 | `stiefel_scharren_leder` | ereignis | −24 | −26.9 dB | 0.72 s | ja: von 0.79 s auf 0.72 s |  |

## Warnungen

- gesamt: Die Musik ton/musik/teil1.mp3 ist 145.87 s lang, der Teil braucht 147.33 s. Danach ist keine Musik.

## So wurde gemischt

- Lautheit nach ITU-R BS.1770 (K-Gewichtung, 400-ms-Blöcke, Tore bei −70 LUFS und −10 LU), in numpy nachgebaut. Alles als Stereo gemessen, so wie es in der Spur liegt.
- Pegel je Ton: Stimme (gemessen) + Abstand aus dem Plan − eigene Lautheit des Tons. Raumton: Lautheit über die ganze Schleife. Ereignis: lautestes 400-ms-Fenster.
- Beim Sprechen: Raumtöne -5 dB, Ereignisse -3 dB. Herunter in 0.10 s vor dem Wort, zurück in 0.20 s nach dem Wort. Lücken bis 0.20 s zählen als Sprechen.
- Wächter: Sind alle Geräusche zusammen lauter als Stimme −6 dB (im 400-ms-Fenster oder in einem Wort), senkt er sie an dieser Stelle weich ab.
- Jeder Ton: Blende mindestens 30 ms am Anfang und am Ende. Der hörbare Anfang liegt genau am Wortanfang plus Versatz.
- Ein Ereignis darf dauer_s × 1.25 + 0.10 s lang sein. Längere Dateien werden gekürzt und ausgeblendet.
- Ein früherer Ton weicht dem nächsten Ton derselben Art an einem anderen Wort (0.40 s Blende). Er wird gekürzt, nicht verschoben.
- Über die Szenengrenze klingt ein Geräusch in 0,4 s aus. Eine Schleife läuft bis zum Ende von bis_satz (oder bis bis_wort) und blendet 0,4 s aus, die neue Atmo blendet 0,4 s ein.
- Flüstersätze 12, 17, 38, 42, 95: im Satz ist kein Ton lauter als −22 dB zur Stimme. Ein lauterer Ton, der vorher beginnt, bleibt bis zum Satz auf seinem Plan-Pegel und geht in 0.3 s weich hinunter. Musik 25 LU unter der Stimme, keine Anhebung.
- Ein Eintrag, der nach dem Ende seiner Szene begänne, entfällt (seine Quelle ist nicht mehr im Bild). Das zählt als Fehler, bis der Plan geändert ist.
- Musik: beim Sprechen 23 LU unter der Stimme (Rahmen 21 bis 25), in Sprechpausen +6 dB.
- Am Schluss: ganze Mischung auf −14 LUFS, Begrenzer mit 4 ms Vorschau hält die echte Spitze unter −1 dBFS.
