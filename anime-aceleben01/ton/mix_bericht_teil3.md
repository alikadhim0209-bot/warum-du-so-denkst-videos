# aceleben01 – Mischung Teil 3

Geschrieben von `werkzeug/mische_ton.py`. Nicht von Hand ändern, das Werkzeug überschreibt die Datei.

## Stand

- **Alle Prüfungen bestanden.** Die Spur ist fertig.
- Datei: `ton/mix_teil3.wav`, Sätze 89 bis 133, Bilder 8687 bis 12935 (4249 Bilder bei 30 Bildern je Sekunde), Länge 141.6333 s (2:21.63).
- Prüfsumme (SHA-256): `519a30ca2028eb713305479df7a1d8cde29f3eb9d6d63c25629eef099978bbe0`
- Zum Anhören: `ton/mix_teil3_probe.mp3` (MP3, 192 kbit/s).
- Stimme: ton/stimme.wav (ab Filmsekunde 0).
- Töne: 106 Einträge im Plan für diesen Abschnitt, 105 gesetzt, 0 fehlen (0 Dateien), 0 entfallen, 1 laut Plan nur im langen Film.
- Musik Teil 3: **fehlt** (`ton/musik/teil3.wav` oder `.mp3`). Gemischt ohne Musik.
- Szenengrenzen: BAUPLAN.md, Abschnitt 5 (Szenen) (40 Szenen).
- Kurzteil: ohne die Übergangs-Töne, die nur im langen Film liegen.
- Ende: Loop. Kein Ausklang, nur die Pflicht-Blende von 30 ms. Die Atmo schließt an Sekunde 0 an.

## Prüfungen

| Prüfung | Ergebnis | Wert |
|---|---|---|
| Länge = Bilder × 1600 Abtastwerte | bestanden | 6798400 Abtastwerte = 4249 Bilder = 141.6333 s |
| Format Stereo, 48 kHz, 24 bit (aus der Datei gelesen) | bestanden | 2 Kanäle, 48000 Hz, 24 bit, 6798400 Abtastwerte |
| Gesamtpegel −14 LUFS (±0.1) | bestanden | −14.00 LUFS |
| Echte Spitze höchstens −1 dBFS | bestanden | −1.20 dBFS |
| Stimme ≥ 6 dB über den Geräuschen (400-ms-Fenster im Sprechen) | bestanden | kleinster Abstand 6.5 dB |
| Stimme ≥ 6 dB über den Geräuschen (jedes Wort für sich) | bestanden | kleinster Abstand 9.8 dB |
| Alle Geräusche zusammen ≤ Stimme −6 dB (auch in Pausen) | bestanden | lautestes Fenster −12.8 dB zur Stimme |
| Jeder Ton beginnt und endet in einer Blende (kein Knacksen) | bestanden | größter Randwert −94 dB zum Ton |
| Begrenzer arbeitet weich (kein Sprung) | bestanden | größter Schritt 0.0088 dB je Abtastwert |
| Keine Übersteuerung beim Schreiben | bestanden | größter Wert 7306171 von 8388607 |
| Keine digitale Stille über 0,5 s | bestanden | längste Strecke 0.000 s |
| Flüstersätze: kein lauter Ton (alle Geräusche im Satz höchstens −20 dB zur Stimme) | bestanden | Satz 95: −23.6 dB |
| Alle Töne des Plans sind da | bestanden | vollständig |
| Jeder Eintrag des Plans ist gesetzt | bestanden | vollständig |
| Stimme für alle Sätze da | bestanden | vollständig |

## Messwerte

| Was | Wert |
|---|---|
| Länge | 6798400 Abtastwerte = 4249 Bilder = 141.6333 s |
| Gesamtpegel (eigene Messung nach BS.1770) | −14.00 LUFS |
| Gesamtpegel (Gegenmessung ffmpeg ebur128) | −14.0 LUFS |
| Echte Spitze (eigene Messung, vierfach) | −1.20 dBFS |
| Echte Spitze (Gegenmessung ffmpeg) | −1.2 dBFS |
| Spitze der Abtastwerte | −1.20 dBFS |
| Stimme vor der Mischung (nur gesprochene Stellen, ohne Flüstern) | −17.92 LUFS |
| Stimme in der Mischung | −13.59 LUFS |
| Verstärkung der ganzen Mischung | +4.33 dB (3 Schritte bis zum Ziel) |
| Begrenzer: stärkste Absenkung | 3.54 dB |
| Begrenzer: Anteil der Zeit mit mehr als 0,5 dB | 3.21 % |
| Stimme über den Geräuschen, kleinster Abstand (400-ms-Fenster im Sprechen) | 6.5 dB |
| Stimme über den Geräuschen, kleinster Abstand (je Wort) | 9.8 dB |
| Alle Geräusche zusammen, lautestes 400-ms-Fenster zur Stimme | −12.8 dB |
| Wächter (hält die −6 dB): stärkste Absenkung der Geräusche | 7.4 dB (Reserve 0.5 dB, 1 Durchgang) |
| Längste Strecke digitaler Stille | 0.000 s |
| Erster und letzter Abtastwert | −129 und −300 dBFS |

Die engsten Stellen (400-ms-Fenster): 0:02.18 (6.5 dB), 1:28.45 (6.5 dB), 1:13.28 (6.5 dB).

Die engsten Wörter: Satz 132 „liebt.“ bei 2:15.58 (9.8 dB), Satz 124 „ihn.“ bei 1:48.41 (11.9 dB), Satz 112 „Du“ bei 1:13.64 (12.3 dB).

82 von 12027 Fenstern im Sprechen sind nicht gewertet: Die Stimme ist dort mehr als 18 dB leiser als sonst (das Wort ist schon verklungen, die Wortzeit läuft noch).

Flüstersätze, lautestes Fenster aller Geräusche im Satz (zur lauten Stimme): Satz 95: −23.6 dB.

Der Wächter nimmt an 9 Stellen mehr als 1 dB weg (dort wären die Geräusche sonst zu nah an der Stimme): 0:01.93 bis 0:02.43 (1.3 dB), 0:15.80 bis 0:16.30 (1.5 dB), 0:29.77 bis 0:30.45 (7.4 dB), 1:12.93 bis 1:13.58 (6.1 dB), 1:19.84 bis 1:20.50 (6.4 dB), 1:28.06 bis 1:28.73 (2.4 dB), 1:32.98 bis 1:33.71 (5.1 dB), 1:39.68 bis 1:40.19 (1.2 dB), 1:48.42 bis 1:48.96 (2.1 dB).

## Fehlende Töne

Keine. Alle Töne des Plans sind da.

## Jeder Ton

Zeit = Beginn im Teil (hörbarer Anfang). Pegel = Abstand zur Stimme in dB, vor der Absenkung beim Sprechen. Verstärkung = was die Datei bekommen hat, damit sie auf diesem Pegel liegt.

| Nr | Szene | Satz | Wort | Zeit | Filmzeit | sound_id | Art | Pegel | Verstärkung | Länge | gekürzt? | Bemerkung |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 211 | G01 | 89 | Satzanfang −0.45 s | −0:00.46 | 289.105 | `wisch_welle` | uebergang | – | – | – | – | entfällt im Kurzteil (nur im langen Film) |
| 212 | G01 | 89 | Satzanfang | 0:00.00 | 289.567 | `sturm_see` | atmo | −26 | −30.1 dB | 2.95 s | nein (Schleife) |  |
| 213 | G01 | 89 | jagst | 0:00.18 | 289.745 | `feuer_antrieb` | ereignis | −18 | −22.1 dB | 2.77 s | nein (Schleife) |  |
| 214 | G01 | 89 | jagst +0.50 s | 0:00.68 | 290.245 | `hut_flattert` | ereignis | −24 | −23.5 dB | 0.80 s | nein |  |
| 215 | G01 | 89 | jagst +0.80 s | 0:00.98 | 290.545 | `donner_fern` | ereignis | −14 | −21.1 dB | 1.97 s | ja: von 3.30 s auf 2.60 s, klingt über die Szenengrenze aus | Variante naeher: nur über den Pegel |
| 216 | G02 | 90 | Satzanfang −0.45 s | 0:02.10 | 291.665 | `wirbel_sand` | uebergang | −20 | −26.1 dB | 0.93 s | nein |  |
| 217 | G02 | 90 | Satzanfang | 0:02.55 | 292.115 | `wueste` | atmo | −27 | −29.1 dB | 18.49 s | nein (Schleife) | Schleife: 18.0 s je Runde |
| 218 | G02 | 90 | triffst | 0:04.10 | 293.665 | `schritte_sand_stopp` | ereignis | −22 | −24.1 dB | 0.83 s | nein |  |
| 219 | G02 | 90 | Bruder | 0:05.98 | 295.545 | `faust_an_faust` | ereignis | −16 | −12.3 dB | 0.18 s | nein |  |
| 220 | G02 | 91 | Crew | 0:08.70 | 298.265 | `crew_froehlich_kurz` | figur | −22 | −28.6 dB | 1.31 s | nein |  |
| 221 | G02 | 92 | verbeugst | 0:09.62 | 299.185 | `stoff_perlenkette` | ereignis | −22 | −23.3 dB | 0.70 s | nein |  |
| 222 | G02 | 92 | bittest | 0:11.27 | 300.838 | `fuesse_scharren_sand` | ereignis | −24 | −28.1 dB | 0.72 s | ja: von 0.95 s auf 0.72 s |  |
| 223 | G02 | 93 | gibst | 0:13.70 | 303.265 | `zettel_papier` | ereignis | −24 | −23.7 dB | 0.59 s | nein |  |
| 224 | G02 | 93 | Zettel | 0:15.54 | 305.105 | `zettel_papier` | ereignis | −20 | −19.7 dB | 0.59 s | nein |  |
| 225 | G02 | 95 | Satzanfang +0.50 s | 0:19.58 | 309.145 | `zettel_ton` | ereignis | −22 | −31.7 dB | 1.31 s | ja: klingt über die Szenengrenze aus |  |
| 226 | G03 | 96 | Satzanfang −0.45 s | 0:20.19 | 309.755 | `wisch_rauch` | uebergang | −22 | −28.1 dB | 0.99 s | nein |  |
| 227 | G03 | 96 | Satzanfang | 0:20.64 | 310.205 | `ruinen_glut` | atmo | −27 | −31.1 dB | 14.45 s | nein (Schleife) | Schleife: 14.0 s je Runde |
| 228 | G03 | 96 | Satzanfang | 0:20.64 | 310.205 | `schritte_geroell_langsam` | ereignis | −22 | −21.9 dB | 1.84 s | nein |  |
| 229 | G03 | 96 | Teach | 0:22.53 | 312.095 | `truemmer_knirschen` | ereignis | −22 | −25.5 dB | 0.69 s | nein |  |
| 230 | G03 | 97 | Finsternis | 0:25.69 | 315.255 | `dunkel_ton` | ereignis | −16 | −21.0 dB | 2.38 s | nein | Variante gross: tiefer und länger |
| 231 | G03 | 97 | beherrscht | 0:25.09 | 314.655 | `dunkles_grollen` | figur | −21 | −30.0 dB | 6.35 s | ja: von 9.99 s auf 6.35 s |  |
| 232 | G03 | 98 | anschließt | 0:28.09 | 317.655 | `mantel_schwingt` | ereignis | −24 | −25.2 dB | 0.61 s | nein |  |
| 233 | G03 | 99 | Nein | 0:29.73 | 319.295 | `feuer_zuendet` | ereignis | −14 | −18.6 dB | 1.09 s | nein | Variante zweimal: zwei Schläge hintereinander |
| 234 | G03 | 100 | Sonne | 0:31.97 | 321.535 | `feuerkugel_brausen` | ereignis | −12 | −18.0 dB | 2.03 s | ja: weicht dem nächsten Ton bei 0:33.60 |  |
| 235 | G03 | 100 | Finsternis | 0:33.60 | 323.162 | `sog_gross_verschluckt` | ereignis | −12 | −20.1 dB | 2.06 s | nein |  |
| 236 | G03 | 100 | alles | 0:34.69 | 324.255 | `wind_nur_leise` | atmo | −30 | −35.2 dB | 2.64 s | nein (Schleife) |  |
| 237 | G03 | 101 | Satzanfang | 0:35.54 | 325.105 | `hut_faellt_flattern` | ereignis | −24 | −25.6 dB | 0.33 s | nein |  |
| 238 | G03 | 101 | verlierst | 0:35.73 | 325.295 | `hut_boden_tupfer` | ereignis | −22 | −20.4 dB | 0.32 s | nein |  |
| 239 | H01 | 102 | Satzanfang −0.45 s | 0:36.48 | 326.045 | `wisch_mantel` | uebergang | −22 | −28.2 dB | 1.22 s | ja: von 1.51 s auf 1.23 s |  |
| 240 | H01 | 102 | Satzanfang | 0:36.93 | 326.495 | `kerker` | atmo | −28 | −24.0 dB | 17.25 s | nein (Schleife) | Schleife: 16.0 s je Runde |
| 241 | H01 | 102 | Marine | 0:38.31 | 327.875 | `ketten_einrasten` | ereignis | −14 | −10.2 dB | 0.73 s | nein |  |
| 242 | H01 | 102 | Marine | 0:38.31 | 327.875 | `dunkles_grollen` | figur | −22 | −31.0 dB | 6.96 s | ja: von 9.99 s auf 7.60 s, weicht dem nächsten Ton bei 0:44.87 |  |
| 243 | H01 | 103 | angekettet | 0:40.15 | 329.715 | `ketten_spannen` | ereignis | −18 | −21.4 dB | 1.01 s | nein |  |
| 244 | H01 | 104 | Satzanfang | 0:43.99 | 333.555 | `ketten_schwer_rasseln` | ereignis | −22 | −22.2 dB | 1.08 s | nein |  |
| 245 | H01 | 104 | Jinbe | 0:44.87 | 334.435 | `atem_tief_aus` | figur | −24 | −28.6 dB | 1.01 s | nein |  |
| 246 | H01 | 105 | Satzanfang | 0:46.79 | 336.355 | `schritte_stein_hall` | ereignis | −18 | −19.0 dB | 1.89 s | nein |  |
| 247 | H01 | 106 | Satzanfang | 0:50.18 | 339.745 | `ketten_klirren_leise` | ereignis | −22 | −25.3 dB | 0.52 s | nein |  |
| 248 | H02 | 107 | Satzanfang −0.45 s | 0:53.33 | 342.895 | `wisch_schub` | uebergang | −20 | −26.9 dB | 0.95 s | nein | Variante als eigene Datei: wisch_schub__hoch.wav |
| 249 | H02 | 107 | Satzanfang | 0:53.78 | 343.345 | `marineford_platz` | atmo | −27 | −27.3 dB | 13.05 s | nein (Schleife) | Schleife: 11.0 s je Runde |
| 250 | H02 | 107 | Gerüst | 0:56.44 | 346.005 | `ketten_geruest_knarrt` | ereignis | −18 | −22.4 dB | 0.95 s | nein |  |
| 251 | H02 | 108 | verrät | 0:58.52 | 348.085 | `lautsprecher_knacken` | ereignis | −16 | −22.5 dB | 1.14 s | nein |  |
| 252 | H02 | 108 | Welt | 1:00.08 | 349.645 | `menge_raunt` | figur | −18 | −24.1 dB | 2.48 s | nein |  |
| 253 | H02 | 108 | bist | 1:01.12 | 350.685 | `ketten_klirren_leise` | ereignis | −22 | −25.3 dB | 0.52 s | nein |  |
| 254 | H02 | 108 | verrät | 0:58.52 | 348.085 | `dunkles_grollen` | figur | −22 | −28.9 dB | 1.96 s | ja: von 9.99 s auf 3.85 s, weicht dem nächsten Ton bei 1:00.08 |  |
| 255 | H02 | 109 | Mutter | 1:02.84 | 352.405 | `blueten_ton` | ereignis | −20 | −28.5 dB | 1.35 s | ja: von 1.68 s auf 1.35 s |  |
| 256 | H03 | 110 | Satzanfang −0.45 s | 1:05.98 | 355.545 | `wisch_wolke` | uebergang | −22 | −27.3 dB | 0.98 s | nein | Variante kalt: Tiefen gedämpft |
| 257 | H03 | 110 | Satzanfang | 1:06.43 | 355.995 | `marineford_platz_eis` | atmo | −27 | −26.3 dB | 12.02 s | nein (Schleife) | Schleife: 11.0 s je Runde |
| 258 | H03 | 110 | taucht | 1:06.79 | 356.355 | `wasserfontaene` | ereignis | −10 | −15.6 dB | 3.23 s | ja: von 3.31 s auf 3.23 s | Variante als eigene Datei: wasserfontaene_gross.wav |
| 259 | H03 | 110 | ganzen | 1:08.23 | 357.795 | `piraten_jubel_marine_raunt` | figur | −16 | −22.2 dB | 2.31 s | nein |  |
| 260 | H03 | 111 | Himmel | 1:10.71 | 360.275 | `pfeifen_fall` | ereignis | −16 | −25.9 dB | 1.75 s | nein |  |
| 261 | H03 | 111 | Ruffy +0.80 s | 1:13.15 | 362.715 | `aufschlag_schiff_eis` | ereignis | −10 | −14.3 dB | 0.89 s | ja: weicht dem nächsten Ton bei 1:13.64 |  |
| 262 | H03 | 112 | Satzanfang | 1:13.64 | 363.205 | `ketten_spannen` | ereignis | −18 | −21.4 dB | 0.72 s | ja: von 1.01 s auf 0.72 s |  |
| 263 | H03 | 112 | verschwinden | 1:15.23 | 364.795 | `schrei_verzweifelt_ketten` | figur | −16 | −23.5 dB | 1.08 s | nein |  |
| 264 | H04 | 114 | Satzanfang −0.45 s | 1:17.60 | 367.165 | `wisch_reissschwenk` | uebergang | −20 | −25.2 dB | 0.50 s | nein |  |
| 265 | H04 | 114 | Satzanfang | 1:18.05 | 367.615 | `schlacht_fern` | atmo | −26 | −28.0 dB | 8.03 s | nein (Schleife) |  |
| 266 | H04 | 114 | kämpfen | 1:18.77 | 368.335 | `klingen_rufe_nah` | figur | −16 | −22.4 dB | 2.27 s | nein |  |
| 267 | H04 | 114 | kämpfen +0.60 s | 1:19.37 | 368.935 | `koerper_ruestung_fallen` | ereignis | −20 | −24.8 dB | 1.32 s | nein |  |
| 268 | H04 | 115 | weinst | 1:22.05 | 371.615 | `ketten_atem_stockend` | figur | −22 | −29.0 dB | 2.20 s | nein |  |
| 269 | H04 | 115 | weinst +0.50 s | 1:22.55 | 372.115 | `mann_schluchzer` | figur | −18 | −6.9 dB | 1.41 s | nein |  |
| 270 | H04 | 116 | leben | 1:24.77 | 374.335 | `ketten_spannen` | ereignis | −20 | −23.4 dB | 1.01 s | ja: klingt über die Szenengrenze aus |  |
| 271 | I01 | 117 | Satzanfang −0.45 s | 1:25.23 | 374.795 | `wisch_klinge` | uebergang | −20 | −27.2 dB | 0.49 s | nein |  |
| 272 | I01 | 117 | Satzanfang | 1:25.68 | 375.245 | `schlacht_fern` | atmo | −26 | −28.0 dB | 8.37 s | nein (Schleife) | Schleife: 8.3 s je Runde |
| 273 | I01 | 117 | Ketten | 1:28.02 | 377.585 | `schluessel_schloss` | ereignis | −16 | −14.8 dB | 0.40 s | nein |  |
| 274 | I01 | 117 | Ketten +0.40 s | 1:28.42 | 377.985 | `ketten_fallen` | ereignis | −12 | −15.3 dB | 1.32 s | ja: weicht dem nächsten Ton bei 1:29.34 |  |
| 275 | I01 | 117 | Ketten +0.60 s | 1:28.62 | 378.185 | `brueder_lachen` | figur | −17 | −16.9 dB | 1.19 s | nein |  |
| 276 | I01 | 118 | Seite | 1:29.34 | 378.905 | `schritte_stein_schnell` | ereignis | −18 | −13.6 dB | 2.46 s | nein | Variante zwei_paar: zweites Paar 0,13 s später, etwas höher |
| 277 | I01 | 118 | Seite +0.60 s | 1:29.94 | 379.505 | `feuerstoss` | ereignis | −14 | −21.0 dB | 1.10 s | ja: von 1.59 s auf 1.10 s |  |
| 278 | I01 | 118 | Seite +1.00 s | 1:30.34 | 379.905 | `gummi_schnalzt` | ereignis | −16 | −18.2 dB | 1.10 s | ja: von 1.23 s auf 1.10 s |  |
| 279 | I01 | 119 | Schiffe | 1:32.14 | 381.705 | `piraten_rufe_schiffe` | figur | −20 | −27.4 dB | 1.84 s | ja: klingt über die Szenengrenze aus |  |
| 280 | I02 | 120 | Satzanfang −0.45 s | 1:33.20 | 382.765 | `wisch_flamme` | uebergang | −20 | −27.0 dB | 0.90 s | nein |  |
| 281 | I02 | 120 | Satzanfang | 1:33.65 | 383.215 | `ruinen_glut_schlacht` | atmo | −27 | −30.9 dB | 8.90 s | nein (Schleife) | Schleife: 7.0 s je Runde |
| 282 | I02 | 120 | Akainu | 1:34.54 | 384.105 | `magma_blubbert` | ereignis | −16 | −22.6 dB | 1.75 s | nein |  |
| 283 | I02 | 120 | ruft | 1:33.82 | 383.385 | `dunkles_grollen` | figur | −21 | −30.0 dB | 6.97 s | ja: von 9.99 s auf 6.97 s |  |
| 284 | I02 | 121 | Versager | 1:37.90 | 387.465 | `schritte_stein_schnell` | ereignis | −20 | −13.5 dB | 1.10 s | ja: von 2.46 s auf 1.10 s |  |
| 285 | I02 | 122 | stehen | 1:40.99 | 390.555 | `schritt_rutscht_kies` | ereignis | −16 | −18.4 dB | 0.42 s | nein |  |
| 286 | I02 | 122 | stehen +0.40 s | 1:41.39 | 390.955 | `ruinen_glut` | ereignis | −28 | −32.7 dB | 1.16 s | ja: von 15.00 s auf 1.98 s, klingt über die Szenengrenze aus | Datei beginnt hart: 30 ms Blende im Ton |
| 287 | I03 | 123 | Satzanfang −0.45 s | 1:41.70 | 391.265 | `wisch_sog` | uebergang | −24 | −30.2 dB | 0.57 s | nein | Variante als eigene Datei: wisch_sog__weich_kurz.wav |
| 288 | I03 | 123 | Satzanfang | 1:42.15 | 391.715 | `ruinen_glut` | atmo | −28 | −32.1 dB | 8.14 s | nein (Schleife) |  |
| 289 | I03 | 123 | Knie | 1:44.01 | 393.575 | `knie_schutt` | ereignis | −22 | −23.1 dB | 0.52 s | nein |  |
| 290 | I03 | 123 | Zettel | 1:45.21 | 394.775 | `zettel_ton` | ereignis | −22 | −28.3 dB | 1.30 s | nein | Variante als eigene Datei: zettel_ton__bruechig.wav |
| 291 | I03 | 124 | Satzanfang | 1:46.55 | 396.115 | `herzrasen` | figur | −12 | −11.5 dB | 3.23 s | nein |  |
| 292 | I03 | 124 | aus | 1:47.41 | 396.975 | `glut_schwillt_an` | ereignis | −20 | −25.2 dB | 1.24 s | nein |  |
| 293 | I03 | 125 | dazwischen | 1:49.89 | 399.455 | `schlag_dumpf_wasser` | ereignis | −22 | −19.8 dB | 0.45 s | nein |  |
| 294 | I03 | 125 | dazwischen | 1:49.89 | 399.455 | `wind_asche_still` | atmo | −32 | −36.5 dB | 8.34 s | nein (Schleife) | Schleife: 7.0 s je Runde |
| 295 | I03 | 127 | fällst | 1:53.55 | 403.115 | `fuss_gibt_nach_schutt` | ereignis | −26 | −26.8 dB | 0.47 s | nein |  |
| 296 | I03 | 127 | Arme | 1:54.59 | 404.155 | `stoff_an_stoff` | ereignis | −24 | −28.4 dB | 0.89 s | nein |  |
| 297 | I03 | 127 | Zettel | 1:55.79 | 405.355 | `zettel_brennt` | ereignis | −22 | −18.7 dB | 1.02 s | nein |  |
| 298 | I03 | 127 | Asche | 1:56.83 | 406.395 | `zettel_zerfaellt` | ereignis | −22 | −22.7 dB | 1.40 s | ja: klingt über die Szenengrenze aus |  |
| 299 | I04 | 128 | Satzanfang −0.45 s | 1:57.38 | 406.945 | `wisch_blinzeln` | uebergang | −26 | −27.8 dB | 0.59 s | nein |  |
| 300 | I04 | 128 | Satzanfang | 1:57.83 | 407.395 | `wind_asche_still` | atmo | −32 | −36.5 dB | 8.51 s | nein (Schleife) | Schleife: 7.0 s je Runde |
| 301 | I04 | 128 | Antwort | 1:59.31 | 408.875 | `atemzuege_ruhig` | figur | −26 | −34.3 dB | 1.46 s | ja: weicht dem nächsten Ton bei 2:00.37 |  |
| 302 | I04 | 128 | deine +0.50 s | 2:00.37 | 409.935 | `ruffy_schluchzt` | figur | −24 | −12.4 dB | 2.90 s | nein |  |
| 303 | I04 | 130 | Lächeln | 2:04.87 | 414.435 | `stoff_sinkt_weich` | ereignis | −26 | −28.3 dB | 0.93 s | nein |  |
| 304 | I04 | 130 | Lächeln +0.80 s | 2:05.67 | 415.235 | `glocke_fern` | ereignis | −24 | −31.9 dB | 0.67 s | ja: klingt über die Szenengrenze aus |  |
| 305 | I05 | 131 | Satzanfang −0.45 s | 2:05.49 | 415.055 | `wirbel_feuer` | uebergang | −20 | −26.8 dB | 0.99 s | nein |  |
| 306 | I05 | 131 | Satzanfang | 2:05.94 | 415.505 | `arena_publikum` | atmo | −28 | −29.6 dB | 5.78 s | nein (Schleife) |  |
| 307 | I05 | 131 | Feuerfrucht | 2:08.30 | 417.865 | `frucht_biss` | ereignis | −18 | −19.5 dB | 0.56 s | nein |  |
| 308 | I05 | 131 | lebt | 2:10.42 | 419.985 | `feuer_zuendet` | ereignis | −14 | −18.6 dB | 0.56 s | nein |  |
| 309 | I05 | 131 | lebt +0.40 s | 2:10.82 | 420.385 | `publikum_braust_auf` | figur | −22 | −30.5 dB | 0.90 s | ja: klingt über die Szenengrenze aus |  |
| 310 | I06 | 132 | Satzanfang −0.45 s | 2:10.87 | 420.435 | `wisch_wolke` | uebergang | −22 | −28.1 dB | 0.98 s | nein |  |
| 311 | I06 | 132 | Satzanfang | 2:11.32 | 420.885 | `grab_wiese` | atmo | −27 | −29.9 dB | 5.32 s | nein (Schleife) |  |
| 312 | I06 | 132 | leben | 2:12.62 | 422.185 | `windhauch_blaetter` | ereignis | −24 | −31.5 dB | 1.60 s | nein |  |
| 313 | I06 | 132 | liebt | 2:15.58 | 425.145 | `schale_abstellen` | ereignis | −20 | −17.6 dB | 0.51 s | nein |  |
| 314 | I07 | 133 | Satzanfang −0.45 s | 2:15.79 | 425.355 | `wisch_sog_keramik` | uebergang | −20 | −26.5 dB | 1.19 s | nein |  |
| 315 | I07 | 133 | Satzanfang | 2:16.24 | 425.805 | `gasse_abend` | atmo | −27 | −22.8 dB | 5.39 s | nein (Schleife) | Loop: schließt an Sekunde 0 an |
| 316 | I07 | 133 | Fremden | 2:19.34 | 428.905 | `stiefel_scharren_leder` | ereignis | −24 | −26.9 dB | 0.72 s | ja: von 0.79 s auf 0.72 s |  |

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
