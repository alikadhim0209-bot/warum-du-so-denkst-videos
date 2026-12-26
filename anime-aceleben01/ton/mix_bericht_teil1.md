# aceleben01 – Mischung Teil 1

Geschrieben von `werkzeug/mische_ton.py`. Nicht von Hand ändern, das Werkzeug überschreibt die Datei.

## Stand

- **Nicht fertig: 1 von 13 Prüfungen nicht bestanden** (Alle Töne des Plans sind da).
- Datei: `ton/mix_teil1.wav`, Sätze 1 bis 44, Bilder 0 bis 4419 (4420 Bilder bei 30 Bildern je Sekunde), Länge 147.3333 s (2:27.33).
- Prüfsumme (SHA-256): `5e4ea31f22f76425c375316abeae37d2ddcb9eebe87b737469cabe8cc467ff80`
- Zum Anhören: `ton/mix_teil1_probe.mp3` (MP3, 192 kbit/s).
- Stimme: ton/stimme.wav (ab Filmsekunde 0).
- Töne: 111 Einträge im Plan für diesen Abschnitt, 107 gesetzt, 3 fehlen (3 Dateien).
- Musik Teil 1: **fehlt** (`ton/musik/teil1.wav` oder `.mp3`). Gemischt ohne Musik.
- Szenengrenzen: BAUPLAN.md, Abschnitt 5 (Szenen) (40 Szenen).
- Kurzteil: ohne die Übergangs-Töne, die nur im langen Film liegen.
- Ende: Geräusche und Musik klingen in den letzten 0,4 s aus. Letztes Wort endet bei 2:26.34, 1.00 s vor dem Ende.

## Prüfungen

| Prüfung | Ergebnis | Wert |
|---|---|---|
| Länge = Bilder × 1600 Abtastwerte | bestanden | 7072000 Abtastwerte = 4420 Bilder = 147.3333 s |
| Format Stereo, 48 kHz, 24 bit | bestanden | Stereo, 48000 Hz, 24 bit |
| Gesamtpegel −14 LUFS (±0.1) | bestanden | −14.00 LUFS |
| Echte Spitze höchstens −1 dBFS | bestanden | −1.20 dBFS |
| Stimme ≥ 6 dB über den Geräuschen (400-ms-Fenster im Sprechen) | bestanden | kleinster Abstand 6.5 dB |
| Stimme ≥ 6 dB über den Geräuschen (jedes Wort für sich) | bestanden | kleinster Abstand 8.9 dB |
| Alle Geräusche zusammen ≤ Stimme −6 dB (auch in Pausen) | bestanden | lautestes Fenster −13.7 dB zur Stimme |
| Jeder Ton beginnt und endet in einer Blende (kein Knacksen) | bestanden | größter Randwert −95 dB zum Ton |
| Begrenzer arbeitet weich (kein Sprung) | bestanden | größter Schritt 0.0071 dB je Abtastwert |
| Keine Übersteuerung beim Schreiben | bestanden | größter Wert 7306171 von 8388607 |
| Keine digitale Stille über 0,5 s | bestanden | längste Strecke 0.001 s |
| Alle Töne des Plans sind da | **NICHT bestanden** | es fehlen 3 Dateien (3 Einsätze) |
| Stimme für alle Sätze da | bestanden | vollständig |

## Messwerte

| Was | Wert |
|---|---|
| Länge | 7072000 Abtastwerte = 4420 Bilder = 147.3333 s |
| Gesamtpegel (eigene Messung nach BS.1770) | −14.00 LUFS |
| Gesamtpegel (Gegenmessung ffmpeg ebur128) | −14.0 LUFS |
| Echte Spitze (eigene Messung, vierfach) | −1.20 dBFS |
| Echte Spitze (Gegenmessung ffmpeg) | −1.2 dBFS |
| Spitze der Abtastwerte | −1.20 dBFS |
| Stimme vor der Mischung (nur gesprochene Stellen, ohne Flüstern) | −17.91 LUFS |
| Stimme in der Mischung | −13.54 LUFS |
| Verstärkung der ganzen Mischung | +4.38 dB (3 Schritte bis zum Ziel) |
| Begrenzer: stärkste Absenkung | 2.85 dB |
| Begrenzer: Anteil der Zeit mit mehr als 0,5 dB | 3.01 % |
| Stimme über den Geräuschen, kleinster Abstand (400-ms-Fenster im Sprechen) | 6.5 dB |
| Stimme über den Geräuschen, kleinster Abstand (je Wort) | 8.9 dB |
| Alle Geräusche zusammen, lautestes 400-ms-Fenster zur Stimme | −13.7 dB |
| Wächter (hält die −6 dB): stärkste Absenkung der Geräusche | 5.7 dB (Reserve 0.5 dB, 1 Durchgang) |
| Längste Strecke digitaler Stille | 0.001 s |
| Erster und letzter Abtastwert | −300 und −300 dBFS |

Die engsten Stellen (400-ms-Fenster): 2:22.49 (6.5 dB), 1:47.17 (6.5 dB), 0:12.86 (6.5 dB).

Die engsten Wörter: Satz 22 „ab.“ bei 1:14.14 (8.9 dB), Satz 5 „zu,“ bei 0:12.54 (11.1 dB), Satz 26 „raus,“ bei 1:23.86 (11.5 dB).

55 von 12304 Fenstern im Sprechen sind nicht gewertet: Die Stimme ist dort mehr als 18 dB leiser als sonst (das Wort ist schon verklungen, die Wortzeit läuft noch).

Der Wächter nimmt an 4 Stellen mehr als 1 dB weg (dort wären die Geräusche sonst zu nah an der Stimme): 0:08.99 bis 0:09.66 (5.7 dB), 1:14.11 bis 1:14.65 (1.8 dB), 1:46.93 bis 1:47.41 (1.1 dB), 2:22.25 bis 2:22.74 (1.4 dB).

## Fehlende Töne

Diese Dateien fehlen in `ton/sfx/`. Die Mischung lief ohne sie weiter.

| sound_id | Einsätze | Stellen |
|---|---|---|
| `ruf_junge_kurz` | 1 | C02 S32 |
| `rufe_ufer_fern` | 1 | C06 S44 |
| `schrei_wut_junge` | 1 | C03 S34 |

## Jeder Ton

Zeit = Beginn im Teil (hörbarer Anfang). Pegel = Abstand zur Stimme in dB, vor der Absenkung beim Sprechen. Verstärkung = was die Datei bekommen hat, damit sie auf diesem Pegel liegt.

| Nr | Szene | Satz | Wort | Zeit | Filmzeit | sound_id | Art | Pegel | Verstärkung | Länge | gekürzt? | Bemerkung |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | A01 | 1 | Satzanfang | 0:00.00 | 0.000 | `gasse_abend` | atmo | −27 | −22.8 dB | 14.73 s | nein (Schleife) |  |
| 2 | A01 | 1 | Satzanfang | 0:00.00 | 0.000 | `laterne_quietscht` | uebergang | −24 | −31.7 dB | 0.85 s | ja: von 1.04 s auf 0.85 s | beginnt mit dem ersten Bild (hörbar ab 0.03 s) |
| 3 | A01 | 1 | Fremden | 0:02.65 | 2.655 | `stoff_rohr_verrutscht` | ereignis | −24 | −28.2 dB | 0.51 s | nein |  |
| 4 | A01 | 2 | Piratenkönig | 0:06.01 | 6.015 | `stiefel_scharren_leder` | ereignis | −24 | −30.4 dB | 0.80 s | nein |  |
| 5 | A01 | 3 | lachen | 0:08.80 | 8.805 | `maenner_lachen_rau` | figur | −18 | −21.7 dB | 2.14 s | nein |  |
| 6 | A01 | 3 | lachen +0.30 s | 0:09.11 | 9.105 | `krug_schwappt` | ereignis | −22 | −19.3 dB | 0.72 s | nein |  |
| 7 | A01 | 4 | leben | 0:10.96 | 10.965 | `leder_stoff_knarren` | ereignis | −24 | −27.8 dB | 0.67 s | nein |  |
| 8 | A01 | 5 | zu | 0:12.54 | 12.535 | `rohr_schwung` | ereignis | −18 | −19.9 dB | 0.46 s | nein |  |
| 9 | A01 | 5 | zu +0.30 s | 0:12.84 | 12.835 | `treffer_dumpf_staub` | ereignis | −12 | −13.5 dB | 0.50 s | nein |  |
| 10 | A01 | 5 | zu +0.60 s | 0:13.13 | 13.135 | `poltern_kisten_katze` | ereignis | −14 | −18.2 dB | 1.26 s | ja: klingt über die Szenengrenze aus |  |
| 11 | A02 | 6 | Satzanfang −0.45 s | 0:13.89 | 13.885 | `wirbel_staub` | uebergang | −20 | −24.9 dB | 0.92 s | nein |  |
| 12 | A02 | 6 | Satzanfang | 0:14.34 | 14.335 | `klippe_abend` | atmo | −26 | −26.9 dB | 12.33 s | nein (Schleife) | Schleife: 12.2 s je Runde |
| 13 | A02 | 6 | Sohn | 0:15.13 | 15.135 | `faust_ballen` | ereignis | −24 | −31.6 dB | 0.60 s | ja: von 0.63 s auf 0.60 s |  |
| 14 | A02 | 7 | Roger | 0:18.30 | 18.295 | `roger_ton` | ereignis | −20 | −28.6 dB | 1.70 s | nein |  |
| 15 | A02 | 8 | stirbt | 0:20.98 | 20.975 | `roger_ton_verweht` | ereignis | −22 | −28.3 dB | 1.35 s | ja: von 1.40 s auf 1.35 s |  |
| 16 | A02 | 9 | Marine | 0:23.54 | 23.535 | `schiffshorn_fern` | ereignis | −20 | −28.6 dB | 1.97 s | ja: von 3.01 s auf 1.98 s |  |
| 17 | A02 | 9 | Marine +0.40 s | 0:23.93 | 23.935 | `suchlicht_surren` | ereignis | −24 | −33.1 dB | 1.01 s | nein |  |
| 18 | A03 | 10 | Satzanfang −0.45 s | 0:25.82 | 25.815 | `wisch_welle` | uebergang | −20 | −25.5 dB | 1.13 s | nein |  |
| 19 | A03 | 10 | Satzanfang | 0:26.27 | 26.265 | `zimmer_am_meer` | atmo | −27 | −28.4 dB | 13.23 s | nein (Schleife) | Schleife: 13.0 s je Runde |
| 20 | A03 | 10 | zwanzig | 0:27.43 | 27.435 | `strich_kratzen` | ereignis | −22 | −31.8 dB | 0.52 s | nein |  |
| 21 | A03 | 10 | findet | 0:29.95 | 29.955 | `welle_strand_vorhang` | ereignis | −26 | −33.6 dB | 1.60 s | ja: von 2.50 s auf 1.60 s |  |
| 22 | A03 | 11 | Namen | 0:33.23 | 33.235 | `stoff_rascheln` | ereignis | −24 | −27.9 dB | 0.60 s | nein |  |
| 23 | A03 | 11 | Namen +0.30 s | 0:33.53 | 33.535 | `baby_gluckst` | ereignis | −24 | −34.1 dB | 1.30 s | nein | Datei beginnt hart: 30 ms Blende im Ton |
| 24 | A03 | 11 | Namen +0.60 s | 0:33.84 | 33.835 | `stoff_tupfer` | ereignis | −26 | −23.5 dB | 0.42 s | nein |  |
| 25 | A03 | 11 | Namen +1.00 s | 0:34.23 | 34.235 | `blueten_ton` | ereignis | −22 | −31.8 dB | 1.31 s | nein | Flüstersatz 12: Pegel von -20 auf -22 gesenkt |
| 26 | A03 | 12 | Ace | 0:36.80 | 36.795 | `tuch_baby_laut` | ereignis | −22 | −26.4 dB | 0.82 s | nein |  |
| 27 | B01 | 13 | Satzanfang −0.45 s | 0:38.64 | 38.645 | `wisch_schub` | uebergang | −20 | −26.9 dB | 0.95 s | nein | Variante als eigene Datei: wisch_schub__hoch.wav |
| 28 | B01 | 13 | Satzanfang | 0:39.09 | 39.095 | `huette_berg` | atmo | −27 | −22.8 dB | 5.11 s | nein (Schleife) |  |
| 29 | B01 | 13 | versteckt | 0:40.92 | 40.925 | `schritte_schwer_erde` | ereignis | −22 | −20.7 dB | 1.34 s | nein |  |
| 30 | B01 | 13 | versteckt +0.80 s | 0:41.72 | 41.725 | `raeuber_schrecken` | figur | −20 | −26.1 dB | 1.13 s | nein |  |
| 31 | B01 | 14 | wild | 0:43.80 | 43.805 | `wald_berg` | atmo | −27 | −30.3 dB | 3.81 s | nein (Schleife) |  |
| 32 | B01 | 14 | wild | 0:43.80 | 43.805 | `kinderschritte_laub` | ereignis | −20 | −16.2 dB | 2.56 s | nein |  |
| 33 | B01 | 14 | wild +0.50 s | 0:44.30 | 44.305 | `kraehen_auffliegen` | ereignis | −20 | −25.6 dB | 1.56 s | nein |  |
| 34 | B02 | 15 | Satzanfang −0.45 s | 0:46.77 | 46.765 | `wisch_iris` | uebergang | −22 | −27.5 dB | 0.93 s | nein |  |
| 35 | B02 | 15 | Satzanfang | 0:47.22 | 47.215 | `klippe_abend` | atmo | −26 | −26.9 dB | 11.08 s | nein (Schleife) |  |
| 36 | B02 | 15 | geboren | 0:50.41 | 50.405 | `stoff_rascheln` | ereignis | −26 | −29.9 dB | 0.60 s | nein |  |
| 37 | B02 | 16 | Satzanfang | 0:51.81 | 51.815 | `kopf_taetscheln` | ereignis | −22 | −22.8 dB | 0.40 s | nein |  |
| 38 | B02 | 17 | nicht | 0:55.76 | 55.755 | `windboe_brandung` | ereignis | −24 | −28.6 dB | 1.87 s | nein |  |
| 39 | B02 | 17 | Merk +1.00 s | 0:57.62 | 57.615 | `moewe_fern` | ereignis | −24 | −34.2 dB | 0.68 s | ja: von 1.81 s auf 1.10 s, klingt über die Szenengrenze aus |  |
| 40 | B03 | 18 | Satzanfang −0.45 s | 0:57.45 | 57.445 | `wisch_reissschwenk` | uebergang | −20 | −25.1 dB | 0.50 s | nein |  |
| 41 | B03 | 18 | Satzanfang | 0:57.90 | 57.895 | `wald_baumhaus` | atmo | −27 | −33.0 dB | 7.60 s | nein (Schleife) | Schleife: 7.0 s je Runde |
| 42 | B03 | 18 | Sabo | 0:59.58 | 59.575 | `ast_knarrt_blaetter` | ereignis | −22 | −27.1 dB | 0.85 s | ja: von 0.88 s auf 0.85 s |  |
| 43 | B03 | 19 | Geld | 1:01.58 | 61.575 | `kinderschritte_muenzen` | ereignis | −20 | −22.3 dB | 1.30 s | nein | Datei beginnt hart: 30 ms Blende im Ton |
| 44 | B03 | 19 | Baum | 1:04.38 | 64.375 | `muenzen_holz` | ereignis | −18 | −20.5 dB | 1.12 s | ja: klingt über die Szenengrenze aus |  |
| 45 | B03 | 19 | Baum +1.00 s | 1:05.38 | 65.375 | `kiste_deckel_zu` | ereignis | – | – | – | – | ENTFÄLLT: beginnt 0.28 s nach dem Ende der Szene B03 |
| 46 | B04 | 20 | Satzanfang −0.45 s | 1:04.64 | 64.645 | `wisch_bambus` | uebergang | −20 | −24.4 dB | 0.95 s | nein |  |
| 47 | B04 | 20 | Satzanfang | 1:05.09 | 65.095 | `huette_berg` | atmo | −27 | −22.8 dB | 6.51 s | nein (Schleife) |  |
| 48 | B04 | 20 | Strohhut | 1:07.25 | 67.255 | `fuesse_aufsetzen_erde` | ereignis | −22 | −22.5 dB | 0.44 s | nein |  |
| 49 | B04 | 21 | Ruffy | 1:09.25 | 69.255 | `kinderschritte_erde_weg` | ereignis | −22 | −21.3 dB | 0.81 s | nein |  |
| 50 | B04 | 21 | hinterher | 1:11.20 | 71.202 | `wald_berg` | atmo | −27 | −30.3 dB | 3.05 s | nein (Schleife) |  |
| 51 | B04 | 21 | hinterher | 1:11.20 | 71.202 | `kinderschritte_laub` | ereignis | −20 | −17.3 dB | 1.49 s | ja: weicht dem nächsten Ton bei 1:12.30 | Variante zwei_paar: zweites Paar 0,13 s später, etwas höher |
| 52 | B04 | 22 | spuckst | 1:12.30 | 72.295 | `spucken` | ereignis | −20 | −20.5 dB | 0.24 s | nein |  |
| 53 | B04 | 22 | spuckst +0.40 s | 1:12.70 | 72.695 | `stoff_wischt` | ereignis | −24 | −26.3 dB | 0.43 s | nein |  |
| 54 | B04 | 22 | Wald | 1:13.86 | 73.855 | `schlucht_wasserfall` | atmo | −26 | −28.9 dB | 1.64 s | nein (Schleife) |  |
| 55 | B04 | 22 | Wald +0.20 s | 1:14.06 | 74.055 | `seilbruecke_schritte` | ereignis | −18 | −11.9 dB | 1.44 s | ja: weicht dem nächsten Ton bei 1:15.09 |  |
| 56 | B04 | 23 | Monate | 1:15.09 | 75.095 | `wald_berg` | atmo | −27 | −30.3 dB | 2.55 s | nein (Schleife) |  |
| 57 | B04 | 23 | Monate | 1:15.09 | 75.095 | `blaetterwirbel` | ereignis | −22 | −27.8 dB | 1.24 s | nein |  |
| 58 | B04 | 23 | Monate +0.40 s | 1:15.50 | 75.495 | `kinderschritte_laub` | ereignis | −22 | −17.1 dB | 1.35 s | ja: von 2.56 s auf 1.35 s |  |
| 59 | B05 | 24 | Satzanfang −0.45 s | 1:16.80 | 76.795 | `wisch_sog` | uebergang | −22 | −28.4 dB | 0.96 s | nein |  |
| 60 | B05 | 24 | Satzanfang | 1:17.25 | 77.245 | `schuppen_innen` | atmo | −28 | −32.1 dB | 8.10 s | nein (Schleife) | Schleife: 8.0 s je Runde |
| 61 | B05 | 24 | Piraten | 1:18.22 | 78.225 | `maenner_murmeln_drohend` | figur | −22 | −25.1 dB | 2.55 s | nein |  |
| 62 | B05 | 25 | Wort | 1:22.42 | 82.425 | `laterne_quietscht` | ereignis | −22 | −29.7 dB | 1.04 s | nein |  |
| 63 | B05 | 26 | raus | 1:23.86 | 83.865 | `holzwand_bricht` | ereignis | −12 | −14.1 dB | 1.12 s | nein |  |
| 64 | B05 | 26 | raus +0.20 s | 1:24.06 | 84.065 | `rohr_trifft_holz` | ereignis | −16 | −18.2 dB | 1.05 s | nein |  |
| 65 | B05 | 26 | fragst | 1:24.94 | 84.945 | `muellberg_abend` | atmo | −27 | −31.9 dB | 8.78 s | nein (Schleife) |  |
| 66 | B05 | 27 | Satzanfang −0.50 s | 1:26.75 | 86.755 | `schniefen_kind` | figur | −24 | −25.6 dB | 0.25 s | nein |  |
| 67 | B05 | 28 | Bruder | 1:32.33 | 92.335 | `stroh_knistert` | ereignis | −22 | −20.3 dB | 0.44 s | nein |  |
| 68 | C01 | 29 | Satzanfang −0.45 s | 1:32.88 | 92.875 | `wisch_schub` | uebergang | −20 | −24.8 dB | 0.96 s | nein | Variante als eigene Datei: wisch_schub__links.wav |
| 69 | C01 | 29 | Satzanfang | 1:33.33 | 93.325 | `lichtung` | atmo | −27 | −32.5 dB | 10.18 s | nein (Schleife) |  |
| 70 | C01 | 29 | Sake | 1:34.69 | 94.685 | `flasche_abstellen` | ereignis | −18 | −16.4 dB | 0.33 s | nein |  |
| 71 | C01 | 29 | Sake +0.40 s | 1:35.09 | 95.085 | `schalen_drei_aufstellen` | ereignis | −20 | −21.8 dB | 0.81 s | nein |  |
| 72 | C01 | 30 | Satzanfang | 1:37.19 | 97.185 | `sake_eingiessen` | ereignis | −20 | −18.3 dB | 1.72 s | nein |  |
| 73 | C01 | 31 | stoßt | 1:40.08 | 100.075 | `schalen_anstossen` | ereignis | −14 | −13.9 dB | 0.39 s | nein |  |
| 74 | C01 | 31 | stoßt +1.20 s | 1:41.28 | 101.275 | `schale_abstellen` | ereignis | −22 | −19.3 dB | 0.51 s | nein | Datei beginnt hart: 30 ms Blende im Ton |
| 75 | C02 | 32 | Satzanfang −0.45 s | 1:42.66 | 102.655 | `wisch_klinge` | uebergang | −20 | −27.2 dB | 0.49 s | nein |  |
| 76 | C02 | 32 | Satzanfang | 1:43.11 | 103.105 | `muellberg_abend` | atmo | −27 | −31.9 dB | 4.86 s | nein (Schleife) |  |
| 77 | C02 | 32 | Adligen | 1:44.75 | 104.755 | `kraehen_auffliegen` | ereignis | −24 | −29.6 dB | 1.10 s | ja: von 1.56 s auf 1.10 s |  |
| 78 | C02 | 32 | Vater | 1:45.92 | 105.915 | `schritte_lederschuhe_schutt` | ereignis | −22 | −21.9 dB | 0.90 s | nein |  |
| 79 | C02 | 32 | zurück | 1:46.67 | 106.675 | `stoff_packen` | ereignis | −20 | −18.8 dB | 0.50 s | nein |  |
| 80 | C02 | 32 | zurück +0.40 s | 1:47.08 | 107.075 | `ruf_junge_kurz` | figur | – | – | – | – | FEHLT: ton/sfx/ruf_junge_kurz.wav |
| 81 | C03 | 33 | Satzanfang −0.45 s | 1:47.11 | 107.115 | `wisch_flamme` | uebergang | −20 | −27.0 dB | 0.90 s | nein |  |
| 82 | C03 | 33 | Satzanfang | 1:47.56 | 107.565 | `grosses_feuer` | atmo | −26 | −23.2 dB | 10.39 s | nein (Schleife) | Schleife: 10.0 s je Runde |
| 83 | C03 | 33 | brennt | 1:48.42 | 108.415 | `flammen_auflodern` | ereignis | −16 | −20.1 dB | 1.28 s | nein |  |
| 84 | C03 | 33 | und | 1:49.78 | 109.775 | `fuss_fest_schutt` | ereignis | −22 | −21.1 dB | 0.41 s | nein |  |
| 85 | C03 | 34 | schreist | 1:51.50 | 111.495 | `schrei_wut_junge` | figur | – | – | – | – | FEHLT: ton/sfx/schrei_wut_junge.wav |
| 86 | C03 | 34 | schreist +0.20 s | 1:51.70 | 111.695 | `druckwelle` | ereignis | −12 | −17.8 dB | 1.29 s | nein |  |
| 87 | C03 | 34 | fallen | 1:53.30 | 113.295 | `koerper_sacken_saebel` | ereignis | −16 | −22.5 dB | 1.33 s | nein |  |
| 88 | C03 | 35 | Satzanfang | 1:55.69 | 115.685 | `druckwelle_nachklang` | ereignis | −24 | −26.8 dB | 1.22 s | nein |  |
| 89 | C03 | 35 | war | 1:56.86 | 116.855 | `schritte_schwer_griff` | ereignis | −22 | −22.0 dB | 1.01 s | ja: klingt über die Szenengrenze aus |  |
| 90 | C04 | 36 | Satzanfang −0.45 s | 1:57.11 | 117.105 | `segel_schlag` | uebergang | −20 | −24.8 dB | 1.05 s | nein |  |
| 91 | C04 | 36 | Satzanfang | 1:57.56 | 117.555 | `meer_tag` | atmo | −27 | −31.4 dB | 9.33 s | nein (Schleife) |  |
| 92 | C04 | 36 | Satzanfang | 1:57.56 | 117.555 | `boot_klein_knarrt` | ereignis | −22 | −29.5 dB | 2.41 s | nein |  |
| 93 | C04 | 36 | Piratenflagge | 2:00.61 | 120.605 | `flagge_flattert` | ereignis | −20 | −25.3 dB | 1.00 s | nein |  |
| 94 | C04 | 37 | schießt | 2:03.36 | 123.365 | `kanonenschuss_fern` | ereignis | −12 | −19.7 dB | 1.03 s | nein |  |
| 95 | C04 | 37 | schießt | 2:03.36 | 123.365 | `schiff_gross_knarren` | ereignis | −22 | −23.8 dB | 1.33 s | nein |  |
| 96 | C04 | 37 | Stücke | 2:04.33 | 124.325 | `wasserfontaene` | ereignis | −22 | −27.0 dB | 2.60 s | ja: von 2.70 s auf 2.60 s | Flüstersatz 38: Pegel von -14 auf -22 gesenkt |
| 97 | C04 | 38 | tot | 2:06.48 | 126.485 | `klippe_wind_duenn` | atmo | −28 | −32.3 dB | 2.61 s | nein (Schleife) |  |
| 98 | C04 | 38 | tot +0.20 s | 2:06.69 | 126.685 | `papier_knistert` | ereignis | −22 | −22.7 dB | 0.80 s | nein |  |
| 99 | C05 | 39 | Satzanfang −0.45 s | 2:08.25 | 128.245 | `wisch_blinzeln` | uebergang | −24 | −25.8 dB | 0.59 s | nein |  |
| 100 | C05 | 39 | Satzanfang | 2:08.69 | 128.695 | `klippe_abend` | atmo | −26 | −26.9 dB | 12.36 s | nein (Schleife) | Schleife: 12.2 s je Runde |
| 101 | C05 | 39 | weint | 2:09.19 | 129.195 | `weinen_kind_gedaempft` | figur | −22 | −23.4 dB | 2.05 s | nein |  |
| 102 | C05 | 40 | vor | 2:11.75 | 131.755 | `schritte_gras` | ereignis | −22 | −17.4 dB | 0.91 s | nein |  |
| 103 | C05 | 41 | Satzanfang | 2:14.24 | 134.235 | `faust_ballen` | ereignis | −24 | −31.6 dB | 0.60 s | ja: von 0.63 s auf 0.60 s |  |
| 104 | C05 | 41 | schwachen | 2:16.88 | 136.885 | `stroh_knistert` | ereignis | −26 | −24.3 dB | 0.44 s | nein |  |
| 105 | C05 | 42 | das | 2:19.88 | 139.885 | `windboe_brandung` | ereignis | −22 | −26.6 dB | 1.17 s | ja: klingt über die Szenengrenze aus |  |
| 106 | C06 | 43 | Satzanfang −0.45 s | 2:20.21 | 140.205 | `wisch_schub` | uebergang | −20 | −24.8 dB | 0.96 s | nein | Variante als eigene Datei: wisch_schub__rechts.wav |
| 107 | C06 | 43 | Satzanfang | 2:20.66 | 140.655 | `meer_tag` | atmo | −27 | −31.4 dB | 7.08 s | nein (Schleife) |  |
| 108 | C06 | 43 | See | 2:22.25 | 142.245 | `boot_klein_faehrt` | ereignis | −18 | −24.9 dB | 1.79 s | ja: weicht dem nächsten Ton bei 2:23.63 |  |
| 109 | C06 | 44 | Satzanfang | 2:22.81 | 142.805 | `rufe_ufer_fern` | figur | – | – | – | – | FEHLT: ton/sfx/rufe_ufer_fern.wav |
| 110 | C06 | 44 | Namen | 2:23.63 | 143.632 | `roger_ton` | ereignis | −20 | −28.6 dB | 1.70 s | nein |  |
| 111 | C06 | 44 | Vaters | 2:25.76 | 145.765 | `wind_welle_bug` | ereignis | −20 | −27.1 dB | 1.97 s | ja: von 2.61 s auf 1.98 s, klingt über die Szenengrenze aus |  |

## Warnungen

- teil1: Eintrag 45 (kiste_deckel_zu, B03 Satz 19): Der Ton begänne 0.28 s nach dem Ende seiner Szene. Er entfällt. Bitte den Versatz im Plan prüfen.
- teil1: FEHLT ton/sfx/ruf_junge_kurz.wav (1 Einsätze, zuerst C02 Satz 32)
- teil1: FEHLT ton/sfx/rufe_ufer_fern.wav (1 Einsätze, zuerst C06 Satz 44)
- teil1: FEHLT ton/sfx/schrei_wut_junge.wav (1 Einsätze, zuerst C03 Satz 34)

## So wurde gemischt

- Lautheit nach ITU-R BS.1770 (K-Gewichtung, 400-ms-Blöcke, Tore bei −70 LUFS und −10 LU), in numpy nachgebaut. Alles als Stereo gemessen, so wie es in der Spur liegt.
- Pegel je Ton: Stimme (gemessen) + Abstand aus dem Plan − eigene Lautheit des Tons. Raumton: Lautheit über die ganze Schleife. Ereignis: lautestes 400-ms-Fenster.
- Beim Sprechen: Raumtöne -5 dB, Ereignisse -3 dB. Herunter in 0.10 s vor dem Wort, zurück in 0.20 s nach dem Wort. Lücken bis 0.20 s zählen als Sprechen.
- Wächter: Sind alle Geräusche zusammen lauter als Stimme −6 dB (im 400-ms-Fenster oder in einem Wort), senkt er sie an dieser Stelle weich ab.
- Jeder Ton: Blende mindestens 30 ms am Anfang und am Ende. Der hörbare Anfang liegt genau am Wortanfang plus Versatz.
- Ein Ereignis darf dauer_s × 1.25 + 0.10 s lang sein. Längere Dateien werden gekürzt und ausgeblendet.
- Ein früherer Ton weicht dem nächsten Ton derselben Art an einem anderen Wort (0.40 s Blende). Er wird gekürzt, nicht verschoben.
- Über die Szenengrenze klingt ein Geräusch in 0,4 s aus. Eine Schleife läuft bis zum Ende von bis_satz (oder bis bis_wort) und blendet 0,4 s aus, die neue Atmo blendet 0,4 s ein.
- Flüstersätze 12, 17, 38, 42, 95: kein Ton lauter als -22 dB zur Stimme, Musik 25 LU unter der Stimme, keine Anhebung.
- Musik: beim Sprechen 23 LU unter der Stimme (Rahmen 21 bis 25), in Sprechpausen +6 dB.
- Am Schluss: ganze Mischung auf −14 LUFS, Begrenzer mit 4 ms Vorschau hält die echte Spitze unter −1 dBFS.
