# aceleben01 – Mischung Teil 2

Geschrieben von `werkzeug/mische_ton.py`. Nicht von Hand ändern, das Werkzeug überschreibt die Datei.

## Stand

- **Alle Prüfungen bestanden.** Die Spur ist fertig.
- Datei: `ton/mix_teil2.wav`, Sätze 45 bis 88, Bilder 4420 bis 8686 (4267 Bilder bei 30 Bildern je Sekunde), Länge 142.2333 s (2:22.23).
- Prüfsumme (SHA-256): `eac8e6a01f17e3a36507b3e890c39838cebbca2c8d35cd53ea760418927ff507`
- Zum Anhören: `ton/mix_teil2_probe.mp3` (MP3, 192 kbit/s).
- Stimme: ton/stimme.wav (ab Filmsekunde 0).
- Töne: 100 Einträge im Plan für diesen Abschnitt, 99 gesetzt, 0 fehlen (0 Dateien), 0 entfallen, 1 laut Plan nur im langen Film.
- Musik Teil 2: **fehlt** (`ton/musik/teil2.wav` oder `.mp3`). Gemischt ohne Musik.
- Szenengrenzen: BAUPLAN.md, Abschnitt 5 (Szenen) (40 Szenen).
- Kurzteil: ohne die Übergangs-Töne, die nur im langen Film liegen.
- Ende: Geräusche und Musik klingen in den letzten 0,4 s aus. Letztes Wort endet bei 2:21.22, 1.01 s vor dem Ende.

## Prüfungen

| Prüfung | Ergebnis | Wert |
|---|---|---|
| Länge = Bilder × 1600 Abtastwerte | bestanden | 6827200 Abtastwerte = 4267 Bilder = 142.2333 s |
| Format Stereo, 48 kHz, 24 bit (aus der Datei gelesen) | bestanden | 2 Kanäle, 48000 Hz, 24 bit, 6827200 Abtastwerte |
| Gesamtpegel −14 LUFS (±0.1) | bestanden | −14.00 LUFS |
| Echte Spitze höchstens −1 dBFS | bestanden | −1.20 dBFS |
| Stimme ≥ 6 dB über den Geräuschen (400-ms-Fenster im Sprechen) | bestanden | kleinster Abstand 6.5 dB |
| Stimme ≥ 6 dB über den Geräuschen (jedes Wort für sich) | bestanden | kleinster Abstand 11.4 dB |
| Alle Geräusche zusammen ≤ Stimme −6 dB (auch in Pausen) | bestanden | lautestes Fenster −12.4 dB zur Stimme |
| Jeder Ton beginnt und endet in einer Blende (kein Knacksen) | bestanden | größter Randwert −96 dB zum Ton |
| Begrenzer arbeitet weich (kein Sprung) | bestanden | größter Schritt 0.0063 dB je Abtastwert |
| Keine Übersteuerung beim Schreiben | bestanden | größter Wert 7306171 von 8388607 |
| Keine digitale Stille über 0,5 s | bestanden | längste Strecke 0.000 s |
| Alle Töne des Plans sind da | bestanden | vollständig |
| Jeder Eintrag des Plans ist gesetzt | bestanden | vollständig |
| Stimme für alle Sätze da | bestanden | vollständig |

## Messwerte

| Was | Wert |
|---|---|
| Länge | 6827200 Abtastwerte = 4267 Bilder = 142.2333 s |
| Gesamtpegel (eigene Messung nach BS.1770) | −14.00 LUFS |
| Gesamtpegel (Gegenmessung ffmpeg ebur128) | −14.0 LUFS |
| Echte Spitze (eigene Messung, vierfach) | −1.20 dBFS |
| Echte Spitze (Gegenmessung ffmpeg) | −1.2 dBFS |
| Spitze der Abtastwerte | −1.20 dBFS |
| Stimme vor der Mischung (nur gesprochene Stellen, ohne Flüstern) | −17.85 LUFS |
| Stimme in der Mischung | −13.64 LUFS |
| Verstärkung der ganzen Mischung | +4.21 dB (3 Schritte bis zum Ziel) |
| Begrenzer: stärkste Absenkung | 2.59 dB |
| Begrenzer: Anteil der Zeit mit mehr als 0,5 dB | 3.39 % |
| Stimme über den Geräuschen, kleinster Abstand (400-ms-Fenster im Sprechen) | 6.5 dB |
| Stimme über den Geräuschen, kleinster Abstand (je Wort) | 11.4 dB |
| Alle Geräusche zusammen, lautestes 400-ms-Fenster zur Stimme | −12.4 dB |
| Wächter (hält die −6 dB): stärkste Absenkung der Geräusche | 5.3 dB (Reserve 0.5 dB, 1 Durchgang) |
| Längste Strecke digitaler Stille | 0.000 s |
| Erster und letzter Abtastwert | −300 und −118 dBFS |

Die engsten Stellen (400-ms-Fenster): 2:21.22 (6.5 dB), 0:03.22 (6.5 dB), 0:45.19 (6.5 dB).

Die engsten Wörter: Satz 57 „aus“ bei 0:40.04 (11.4 dB), Satz 54 „lang,“ bei 0:31.29 (12.8 dB), Satz 87 „los.“ bei 2:17.67 (13.1 dB).

154 von 12092 Fenstern im Sprechen sind nicht gewertet: Die Stimme ist dort mehr als 18 dB leiser als sonst (das Wort ist schon verklungen, die Wortzeit läuft noch).

Nicht gewertete Wörter (1): Satz 88 „die“ (klingt 32 dB unter der Stimme).

Der Wächter nimmt an 6 Stellen mehr als 1 dB weg (dort wären die Geräusche sonst zu nah an der Stimme): 0:19.61 bis 0:20.30 (4.3 dB), 0:31.42 bis 0:31.99 (1.6 dB), 0:42.21 bis 0:42.74 (1.8 dB), 0:44.89 bis 0:45.49 (5.3 dB), 1:20.57 bis 1:21.12 (1.6 dB), 2:20.90 bis 2:21.50 (2.7 dB).

## Fehlende Töne

Keine. Alle Töne des Plans sind da.

## Jeder Ton

Zeit = Beginn im Teil (hörbarer Anfang). Pegel = Abstand zur Stimme in dB, vor der Absenkung beim Sprechen. Verstärkung = was die Datei bekommen hat, damit sie auf diesem Pegel liegt.

| Nr | Szene | Satz | Wort | Zeit | Filmzeit | sound_id | Art | Pegel | Verstärkung | Länge | gekürzt? | Bemerkung |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 111 | D01 | 45 | Satzanfang −0.45 s | −0:00.45 | 146.885 | `wisch_welle` | uebergang | – | – | – | – | entfällt im Kurzteil (nur im langen Film) |
| 112 | D01 | 45 | Satzanfang | 0:00.00 | 147.333 | `meer_tag_deck_spade` | atmo | −27 | −25.7 dB | 15.45 s | nein (Schleife) | Schleife: 13.0 s je Runde |
| 113 | D01 | 45 | Bande | 0:01.42 | 148.755 | `bugwelle_planke` | ereignis | −22 | −27.9 dB | 0.99 s | nein |  |
| 114 | D01 | 45 | Spade-Piraten | 0:02.22 | 149.555 | `flagge_flattert` | ereignis | −20 | −21.7 dB | 1.07 s | nein |  |
| 115 | D01 | 45 | Spade-Piraten +0.30 s | 0:02.52 | 149.855 | `crew_jubel_klein` | figur | −20 | −27.5 dB | 1.31 s | nein |  |
| 116 | D01 | 46 | Frucht | 0:04.82 | 152.155 | `frucht_biss` | ereignis | −18 | −19.4 dB | 0.56 s | nein |  |
| 117 | D01 | 46 | Feuer | 0:06.38 | 153.715 | `feuer_zuendet` | ereignis | −14 | −18.5 dB | 0.56 s | nein |  |
| 118 | D01 | 47 | Satzanfang | 0:07.44 | 154.775 | `saebel_durch_flamme` | ereignis | −16 | −23.0 dB | 0.85 s | ja: von 0.91 s auf 0.85 s |  |
| 119 | D01 | 47 | Faust | 0:09.74 | 157.075 | `feuerstoss` | ereignis | −12 | −18.9 dB | 1.56 s | ja: weicht dem nächsten Ton bei 0:10.90 |  |
| 120 | D01 | 47 | Faust +0.30 s | 0:10.04 | 157.375 | `explosion_fern_holz` | ereignis | −12 | −17.4 dB | 1.26 s | ja: weicht dem nächsten Ton bei 0:10.90 |  |
| 121 | D01 | 47 | nieder | 0:10.90 | 158.235 | `feuer_prasselt_nah` | ereignis | −20 | −20.1 dB | 1.30 s | nein |  |
| 122 | D01 | 48 | Feuerfaust | 0:13.34 | 160.675 | `zeitung_aufschlagen` | ereignis | −20 | −20.1 dB | 0.76 s | nein |  |
| 123 | D02 | 49 | Satzanfang −0.45 s | 0:14.60 | 161.935 | `wisch_zeitung` | uebergang | −20 | −17.0 dB | 0.94 s | nein |  |
| 124 | D02 | 49 | Satzanfang | 0:15.05 | 162.385 | `meer_tag_deck_spade` | atmo | −27 | −25.7 dB | 11.53 s | nein (Schleife) |  |
| 125 | D02 | 49 | Platz | 0:16.77 | 164.105 | `papier_knistert` | ereignis | −22 | −22.5 dB | 0.72 s | ja: von 0.80 s auf 0.72 s |  |
| 126 | D02 | 50 | ab | 0:19.61 | 166.945 | `papier_verbrennt` | ereignis | −18 | −20.1 dB | 1.58 s | nein |  |
| 127 | D02 | 51 | eines | 0:21.05 | 168.385 | `fuss_fest_planke` | ereignis | −22 | −25.9 dB | 0.38 s | nein |  |
| 128 | D02 | 51 | besiegen | 0:23.41 | 170.745 | `stoff_schwingt` | ereignis | −24 | −30.6 dB | 0.60 s | nein |  |
| 129 | D02 | 52 | Whitebeard | 0:24.97 | 172.305 | `whitebeard_ton` | ereignis | −16 | −25.2 dB | 1.61 s | ja: klingt über die Szenengrenze aus |  |
| 130 | D03 | 53 | Satzanfang −0.45 s | 0:25.73 | 173.065 | `wirbel_wasser` | uebergang | −20 | −26.5 dB | 0.97 s | nein |  |
| 131 | D03 | 53 | Satzanfang | 0:26.18 | 173.515 | `brandung_fels` | atmo | −26 | −28.9 dB | 8.00 s | nein (Schleife) |  |
| 132 | D03 | 53 | Jinbe | 0:28.65 | 175.985 | `schritt_schwer_fels` | ereignis | −18 | −18.2 dB | 0.45 s | nein |  |
| 133 | D03 | 54 | fünf | 0:30.61 | 177.945 | `feuer_trifft_wasser` | ereignis | −12 | −17.6 dB | 1.10 s | ja: von 1.25 s auf 1.10 s |  |
| 134 | D03 | 54 | fünf +0.80 s | 0:31.41 | 178.745 | `feuer_trifft_wasser` | ereignis | −14 | −19.6 dB | 1.60 s | ja: von 2.48 s auf 1.60 s | Variante zweimal: zwei Schläge hintereinander |
| 135 | D03 | 54 | keiner | 0:32.17 | 179.505 | `knie_fels_keuchen` | figur | −18 | −20.6 dB | 1.83 s | ja: klingt über die Szenengrenze aus |  |
| 136 | D04 | 55 | Satzanfang −0.45 s | 0:33.33 | 180.665 | `wisch_schub` | uebergang | −20 | −26.8 dB | 0.90 s | nein | Variante als eigene Datei: wisch_schub__runter.wav |
| 137 | D04 | 55 | Satzanfang | 0:33.78 | 181.115 | `brandung_fels` | atmo | −26 | −28.9 dB | 14.19 s | nein (Schleife) | Schleife: 14.0 s je Runde |
| 138 | D04 | 55 | selbst | 0:35.00 | 182.335 | `schritt_riese_beben` | ereignis | −14 | −17.6 dB | 1.07 s | nein |  |
| 139 | D04 | 56 | Schlag | 0:36.72 | 184.055 | `druckwelle_gross` | ereignis | −10 | −13.5 dB | 1.28 s | ja: von 1.64 s auf 1.60 s, weicht dem nächsten Ton bei 0:37.60 |  |
| 140 | D04 | 56 | liegst | 0:37.60 | 184.935 | `koerper_fels_geroell` | ereignis | −16 | −19.1 dB | 1.11 s | nein |  |
| 141 | D04 | 57 | Wand | 0:39.68 | 187.015 | `feuerwand_hoch` | ereignis | −12 | −17.3 dB | 2.60 s | ja: von 2.83 s auf 2.60 s |  |
| 142 | D04 | 57 | fliehen | 0:41.76 | 189.095 | `crew_flieht_rufe` | figur | −20 | −17.2 dB | 1.64 s | nein |  |
| 143 | D04 | 58 | Hand | 0:44.64 | 191.975 | `whitebeard_lachen` | figur | −16 | −20.8 dB | 1.09 s | nein |  |
| 144 | D04 | 58 | Hand | 0:44.64 | 191.975 | `mantel_schwingt` | ereignis | −22 | −23.1 dB | 0.61 s | nein |  |
| 145 | E01 | 60 | Satzanfang −0.45 s | 0:47.12 | 194.455 | `wisch_blinzeln` | uebergang | −24 | −25.7 dB | 0.59 s | nein |  |
| 146 | E01 | 60 | Satzanfang | 0:47.57 | 194.905 | `deck_tag` | atmo | −27 | −26.0 dB | 15.54 s | nein (Schleife) | Schleife: 15.0 s je Runde |
| 147 | E01 | 60 | auf | 0:48.07 | 195.405 | `hand_planke_knarrt` | ereignis | −22 | −26.4 dB | 0.74 s | nein |  |
| 148 | E01 | 61 | fesselt | 0:50.87 | 198.205 | `stoff_rascheln` | ereignis | −24 | −27.9 dB | 0.60 s | nein |  |
| 149 | E01 | 62 | Schlaf | 0:53.43 | 200.765 | `schnarcher_abwehr` | ereignis | −18 | −22.2 dB | 0.80 s | nein |  |
| 150 | E01 | 62 | Essen | 0:54.23 | 201.565 | `geschirr_blink_abwehr` | ereignis | −18 | −18.8 dB | 0.73 s | nein |  |
| 151 | E01 | 62 | Feuer | 0:55.83 | 203.165 | `feuerstoss_abwehr` | ereignis | −16 | −21.2 dB | 1.03 s | nein |  |
| 152 | E01 | 63 | hundert | 0:57.03 | 204.365 | `strich_kratzen` | ereignis | −20 | −29.7 dB | 0.52 s | nein |  |
| 153 | E01 | 64 | Bord | 0:59.55 | 206.885 | `luft_wusch_flug` | ereignis | −18 | −18.8 dB | 0.68 s | nein |  |
| 154 | E01 | 64 | Bord +0.50 s | 1:00.05 | 207.385 | `platsch_gross` | ereignis | −14 | −19.0 dB | 1.35 s | ja: von 1.60 s auf 1.35 s |  |
| 155 | E01 | 64 | Bord +1.00 s | 1:00.55 | 207.885 | `crew_lacht` | figur | −20 | −24.6 dB | 1.78 s | nein |  |
| 156 | E01 | 64 | fischen | 1:01.03 | 208.365 | `netz_nass_hoch` | ereignis | −18 | −20.2 dB | 1.97 s | ja: von 2.27 s auf 1.98 s, klingt über die Szenengrenze aus |  |
| 157 | E02 | 65 | Satzanfang −0.45 s | 1:02.26 | 209.595 | `segel_schlag` | uebergang | −20 | −24.9 dB | 1.22 s | ja: von 1.47 s auf 1.23 s |  |
| 158 | E02 | 65 | Satzanfang | 1:02.71 | 210.045 | `deck_nacht` | atmo | −27 | −23.9 dB | 10.80 s | nein (Schleife) |  |
| 159 | E02 | 65 | Marco | 1:04.29 | 211.625 | `holzschale_loeffel` | ereignis | −20 | −21.8 dB | 0.62 s | nein |  |
| 160 | E02 | 65 | Marco +1.00 s | 1:05.29 | 212.625 | `crew_stimmen_fern` | figur | −26 | −30.2 dB | 2.55 s | nein |  |
| 161 | E02 | 66 | Welt | 1:09.30 | 216.635 | `stoff_rascheln` | ereignis | −24 | −27.9 dB | 0.60 s | nein |  |
| 162 | E02 | 66 | Wort | 1:11.22 | 218.555 | `crew_lacht` | figur | −24 | −27.4 dB | 1.78 s | nein | Variante fern: Höhen gedämpft |
| 163 | E03 | 67 | Satzanfang −0.45 s | 1:12.66 | 219.995 | `wisch_iris` | uebergang | −22 | −27.4 dB | 0.93 s | nein |  |
| 164 | E03 | 67 | Satzanfang | 1:13.11 | 220.445 | `deck_tag` | atmo | −27 | −26.0 dB | 8.63 s | nein (Schleife) |  |
| 165 | E03 | 67 | kniest | 1:13.35 | 220.685 | `knie_planke` | ereignis | −18 | −17.8 dB | 0.42 s | nein |  |
| 166 | E03 | 68 | Zeichen | 1:15.75 | 223.085 | `segel_schlag` | ereignis | −16 | −17.7 dB | 1.08 s | nein | Variante als eigene Datei: segel_schlag_gross.wav |
| 167 | E03 | 68 | Rücken | 1:17.43 | 224.765 | `segel_blaeht_taue` | ereignis | −20 | −25.7 dB | 1.07 s | nein |  |
| 168 | E03 | 69 | Satzanfang | 1:18.42 | 225.755 | `stiefel_viele_planken` | ereignis | −22 | −24.8 dB | 0.85 s | ja: von 1.01 s auf 0.85 s |  |
| 169 | E03 | 69 | Kommandant | 1:18.95 | 226.285 | `crew_jubel_kruege` | figur | −16 | −22.8 dB | 2.30 s | nein |  |
| 170 | E03 | 69 | Kommandant +0.30 s | 1:19.25 | 226.585 | `schulter_klopfen` | ereignis | −20 | −20.4 dB | 0.41 s | nein |  |
| 171 | E04 | 70 | Satzanfang −0.45 s | 1:20.89 | 228.225 | `wisch_wolke` | uebergang | −22 | −28.0 dB | 0.98 s | nein |  |
| 172 | E04 | 70 | Satzanfang | 1:21.34 | 228.675 | `deck_nacht` | atmo | −28 | −24.9 dB | 20.55 s | nein (Schleife) | Schleife: 15.0 s je Runde |
| 173 | E04 | 70 | Geheimnis | 1:22.53 | 229.865 | `reling_knarrt` | ereignis | −24 | −25.8 dB | 0.60 s | ja: von 0.77 s auf 0.60 s |  |
| 174 | E04 | 71 | Nachts | 1:25.09 | 232.425 | `schritte_planken_stopp` | ereignis | −22 | −27.9 dB | 0.80 s | nein |  |
| 175 | E04 | 71 | Roger +0.80 s | 1:28.45 | 235.785 | `wind_legt_sich` | ereignis | −28 | −32.6 dB | 1.35 s | ja: von 1.45 s auf 1.35 s |  |
| 176 | E04 | 72 | lacht | 1:30.77 | 238.105 | `whitebeard_lachen` | figur | −16 | −20.8 dB | 1.09 s | nein |  |
| 177 | E04 | 74 | ersten | 1:36.89 | 244.225 | `atem_einziehen` | figur | −24 | −29.9 dB | 0.47 s | ja: von 0.52 s auf 0.47 s |  |
| 178 | E04 | 74 | egal | 1:38.89 | 246.225 | `atem_zitternd_aus` | figur | −24 | −28.8 dB | 0.90 s | nein |  |
| 179 | E04 | 75 | Familie | 1:40.33 | 247.665 | `crew_am_feuer` | figur | −18 | −23.6 dB | 1.56 s | ja: klingt über die Szenengrenze aus |  |
| 180 | E04 | 75 | Familie +0.20 s | 1:40.53 | 247.865 | `lagerfeuer_nah` | ereignis | −24 | −24.8 dB | 1.36 s | ja: klingt über die Szenengrenze aus |  |
| 181 | F01 | 76 | Satzanfang −0.45 s | 1:41.04 | 248.375 | `wisch_reissschwenk` | uebergang | −20 | −25.1 dB | 0.50 s | nein |  |
| 182 | F01 | 76 | Satzanfang | 1:41.49 | 248.825 | `deck_tag` | atmo | −27 | −26.0 dB | 7.67 s | nein (Schleife) |  |
| 183 | F01 | 76 | Satzanfang | 1:41.49 | 248.825 | `faesser_rollen` | ereignis | −22 | −24.6 dB | 1.57 s | nein |  |
| 184 | F01 | 76 | Teach | 1:43.71 | 251.045 | `kauen_schmatzen` | ereignis | −20 | −17.8 dB | 1.10 s | ja: von 1.23 s auf 1.10 s |  |
| 185 | F01 | 77 | lacht | 1:46.43 | 253.765 | `teach_lachen` | figur | −16 | −21.3 dB | 1.44 s | nein |  |
| 186 | F01 | 77 | oben | 1:48.11 | 255.445 | `stoff_schwingt` | ereignis | −24 | −30.6 dB | 0.60 s | nein |  |
| 187 | F02 | 78 | Satzanfang −0.45 s | 1:48.31 | 255.645 | `wisch_sog` | uebergang | −22 | −28.4 dB | 0.96 s | nein |  |
| 188 | F02 | 78 | Satzanfang | 1:48.76 | 256.095 | `deck_tag` | atmo | −27 | −26.0 dB | 8.03 s | nein (Schleife) |  |
| 189 | F02 | 78 | Teufelsfrucht | 1:50.99 | 258.325 | `dunkel_ton` | ereignis | −20 | −25.4 dB | 2.00 s | nein |  |
| 190 | F02 | 79 | Teach | 1:53.91 | 261.245 | `tuer_knarrt_leise` | ereignis | −24 | −21.6 dB | 0.79 s | nein |  |
| 191 | F02 | 79 | gewartet | 1:54.99 | 262.325 | `dunkel_ton` | ereignis | −22 | −27.4 dB | 2.00 s | nein | Variante leise: nur über den Pegel |
| 192 | F02 | 80 | Nacht | 1:56.39 | 263.725 | `deck_nacht_nebel` | atmo | −28 | −30.7 dB | 3.48 s | nein (Schleife) |  |
| 193 | F02 | 80 | Nacht +0.60 s | 1:56.99 | 264.325 | `schlag_dumpf_fern` | ereignis | −22 | −23.5 dB | 0.41 s | nein |  |
| 194 | F02 | 80 | Thatch | 1:57.27 | 264.605 | `frucht_rollt` | ereignis | −20 | −23.6 dB | 0.96 s | ja: weicht dem nächsten Ton bei 1:57.83 |  |
| 195 | F02 | 80 | flieht | 1:57.83 | 265.165 | `ruderschlaege` | ereignis | −22 | −28.2 dB | 1.75 s | ja: klingt über die Szenengrenze aus |  |
| 196 | F02 | 80 | Nacht | 1:56.39 | 263.725 | `dunkles_grollen` | figur | −21 | −27.8 dB | 3.48 s | ja: von 9.99 s auf 3.60 s, klingt über die Szenengrenze aus |  |
| 197 | F03 | 81 | Satzanfang −0.45 s | 1:59.02 | 266.355 | `wisch_klinge` | uebergang | −20 | −27.2 dB | 0.49 s | nein |  |
| 198 | F03 | 81 | Satzanfang | 1:59.47 | 266.805 | `deck_morgen_still` | atmo | −28 | −29.5 dB | 13.93 s | nein (Schleife) |  |
| 199 | F03 | 81 | Satzanfang | 1:59.47 | 266.805 | `rucksack_packen` | ereignis | −22 | −19.6 dB | 1.27 s | nein |  |
| 200 | F03 | 81 | dich | 2:01.70 | 269.035 | `riemen_schnalle` | ereignis | −20 | −23.9 dB | 0.78 s | nein |  |
| 201 | F03 | 82 | Satzanfang | 2:03.12 | 270.455 | `schritt_schwer_mantel` | ereignis | −20 | −23.1 dB | 0.64 s | nein |  |
| 202 | F03 | 82 | fest | 2:04.30 | 271.635 | `hand_auf_schulter` | ereignis | −20 | −19.4 dB | 0.48 s | nein |  |
| 203 | F03 | 83 | schlechtes | 2:07.41 | 274.745 | `windboe_tau` | ereignis | −24 | −27.7 dB | 1.44 s | nein |  |
| 204 | F03 | 84 | nicht | 2:09.37 | 276.705 | `stoffruck_schritte_planken` | ereignis | −20 | −24.6 dB | 1.22 s | nein |  |
| 205 | F04 | 86 | Satzanfang −0.45 s | 2:12.55 | 279.885 | `wisch_schub` | uebergang | −20 | −24.7 dB | 0.96 s | nein | Variante als eigene Datei: wisch_schub__links.wav |
| 206 | F04 | 86 | Satzanfang | 2:13.00 | 280.335 | `meer_abend_wind` | atmo | −27 | −30.9 dB | 9.62 s | nein (Schleife) |  |
| 207 | F04 | 86 | Boot +0.30 s | 2:14.61 | 281.945 | `landung_boot` | ereignis | −18 | −23.0 dB | 0.85 s | ja: von 0.91 s auf 0.85 s |  |
| 208 | F04 | 86 | Boot +0.80 s | 2:15.11 | 282.445 | `feuer_antrieb` | ereignis | −18 | −22.0 dB | 7.51 s | nein (Schleife) |  |
| 209 | F04 | 87 | allein | 2:17.27 | 284.605 | `wind_mantel_flattert` | ereignis | −22 | −23.1 dB | 1.50 s | nein |  |
| 210 | F04 | 88 | zerstört | 2:20.59 | 287.925 | `donner_fern` | ereignis | −18 | −25.1 dB | 2.03 s | ja: von 3.30 s auf 3.23 s, klingt über die Szenengrenze aus |  |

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
