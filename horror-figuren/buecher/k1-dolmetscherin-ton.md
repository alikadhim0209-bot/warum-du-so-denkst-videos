# Ton für „Nur ich verstehe, was er sagt. Ich muss lügen.“ (Kennwort dolmetscherin)

**Es gibt noch keinen Ton, der Film ist stumm.** Klänge stehen in `zentrale/sounds/index.json`. Namen mit `alltag-`, `effekt-`, `mensch-`, `reel-`, `110-` sind MP3 aus der allgemeinen Sammlung, alle anderen liegen im Horror-Ordner.

- **Stärke:** 0 Stille · 1 kaum hörbar · 3 normal · 5 so laut es geht.
- **Sieben Schreckmomente:** 8 Klopfen, 35 Gesicht, 38 die fremde Sprache, 65 der Kasten, 73 der Mund, 82 die Tür, 91 das Taxi. Davor immer wirklich still. **91 ist der stärkste.** Prüfen mit `film/schreckton.py`.
- **Grundton:** Schiff `klassentreffen_keller_raumton` tief gefiltert plus `turm_welle` sehr leise, Deck `turm_sturm`, Taxi `auto_innen` mit `regen_fenster`.
- **Gedanken von Ilka** dicht am Ohr, ohne Raum. Der MUND kommt aus allen Richtungen.
- **Das Klopfen** ist immer derselbe Klang, dreimal, gleicher Abstand (0,5 s). Im Bild sitzen Ringe und Staub genau darauf.
- **Fünf Klänge aus `zentrale/sounds/reel-….mp3`:** `kamerablitz` (32), `bass_einschlag` (38), `metall_anstieg` vor dem Mund (70), `klang_uebergang_am` (84), `klang_klavier_a` (86), dazu leise `klang_anstieg_am` (78). Kein Witz-Klang.
- Musik ist nicht ausgesucht. Das Schlaflied muss neu gesummt werden.

<!--BILDER-->
| Nr. | ab | Was man hört | Sekunde · Klang · Stärke |
|---|---|---|---|
| 1 | 0:00,0 | Stoff, Atem, tiefer Ton bricht ab | 0:00,0 · stoff · 3<br>0:00,1 · atem_mann · 2<br>0:02,2 · drone_dunkel · 2 |
| 2 | 0:03,9 | Schiff ächzt | 0:03,9 · mast_aechzt_1 · 2 |
| 3 | 0:06,5 | Stoff | 0:06,5 · stoff · 1 |
| 4 | 0:09,6 | Glas, Schritt auf Metall | 0:10,8 · weinglas_1 · 2<br>0:13,0 · schritt_absatz_1 · 2 |
| 5 | 0:14,6 | Schlucken, Wasser | 0:15,1 · schluck_tief_1 · 3<br>0:16,2 · schluck_tief_2 · 3 |
| 6 | 0:18,7 | Brandung, Nebelhorn | 0:18,7 · brandung_1 · 3<br>0:19,0 · nebelhorn_1 · 3<br>0:24,2 · alltag-seil_spannt · 2 |
| 7 | 0:27,0 | Lied, Wasser gegen den Rumpf | 0:27,0 · turm_welle · 1 |
| 8 | 0:38,8 | **1. Schreck:** Stille, dann drei Schläge auf Eisen | 0:38,8 · (Stille, 0,35 s) · 0<br>0:39,2 · klassentreffen_faeuste_stahl + schlag_tief, drei einzelne Schläge (0,35 / 0,85 / 1,35) · 5 |
| 9 | 0:40,9 | Nachhall im Eisen | 0:40,9 · (Nachhall im Eisen) · 2 |
| 10 | 0:46,6 | Ketten, Eisen knackt | 0:46,6 · effekt-kette · 2<br>0:47,8 · klassentreffen_faeuste_stahl, dreimal, dumpf · 4 |
| 11 | 0:51,9 | Stuhl | 0:52,2 · stuhl_1 · 2 |
| 12 | 0:56,7 | Atem | 0:56,7 · atem_mann · 1 |
| 13 | 1:03,0 | Schiff ächzt | 1:03,0 · mast_aechzt_1 · 1 |
| 14 | 1:07,1 | Finger auf Blech | 1:07,6 · alltag-holz_klopf (Finger trommeln, leise) · 2 |
| 15 | 1:11,1 | Wind, Wasser | 1:11,1 · wind · 2<br>1:13,1 · einatmen_nass_1 · 1 |
| 16 | 1:17,3 | Herz sehr leise | 1:17,3 · herzschlag · 1 |
| 17 | 1:24,0 | dreimal Eisen von unten | 1:25,2 · stoff · 2<br>1:27,1 · klassentreffen_rohr_klopfen, dreimal · 4 |
| 18 | 1:28,3 | Stille nach dem Satz | 1:32,3 · (Stille nach „meinem Bruder“) · 0 |
| 19 | 1:34,5 | Stoff | 1:39,5 · stoff · 1 |
| 20 | 1:42,2 | Kreide, Schiff ächzt | 1:42,6 · klassentreffen_kreide_schreibt · 2 |
| 21 | 1:46,9 | Atem | 1:46,9 · atem_mann · 1 |
| 22 | 1:51,6 | ein einzelner Schlag von unten | 1:53,9 · klassentreffen_rohr_klopfen, einmal · 4 |
| 23 | 1:54,7 | Besteck, niemand redet | 1:54,7 · geschirr_tablett_1 · 2<br>1:54,7 · restaurant_1 (nur Besteck, keine Stimmen) · 1 |
| 24 | 1:58,4 | Löffel auf Teller | 2:00,3 · alltag-glas_abstellen · 2 |
| 25 | 2:03,0 | Kreidestaub, tiefer Ton | 2:03,0 · drone_dunkel · 2 |
| 26 | 2:07,1 | eine Wanduhr tickt | 2:07,1 · turm_ticken · 2<br>2:09,1 · (Ticken bleibt stehen) · 0 |
| 27 | 2:10,3 | Besteck reißt ab | 2:12,9 · alltag-gabel_fliesen (kurz) · 3 |
| 28 | 2:16,5 | Wind, Wellen | 2:16,5 · turm_sturm · 3 |
| 29 | 2:22,2 | Welle, Gischt | 2:22,6 · turm_welle + brandung_3 · 5<br>2:22,9 · effekt-hiss · 2 |
| 30 | 2:24,3 | Wind | 2:24,3 · wind · 3 |
| 31 | 2:32,0 | Herz | 2:32,0 · herz_schneller_1 · 2 |
| 32 | 2:35,9 | Schritte auf Stahl, Rohre ticken | 2:35,9 · reel-kamerablitz · 2<br>2:35,9 · turm_rennen_eisen · 3 |
| 33 | 2:38,7 | Wasser gegen den Rumpf | 2:38,7 · neonroehre · 1 |
| 34 | 2:42,7 | tiefer Ton steigt | 2:42,7 · geigen_steigen_1 · 2 |
| 35 | 2:46,3 | **2. Schreck:** Stille, harter Schlag | 2:46,3 · (Stille, 0,5 s) · 0<br>2:46,8 · schreck_schlag_1 + schlag_tief + erschrecken_1 · 5 |
| 36 | 2:49,0 | Herz | 2:49,0 · herzschlag · 3 |
| 37 | 2:52,8 | völlige Stille | 2:52,8 · (Stille) · 0 |
| 38 | 2:54,8 | **3. Schreck:** tiefer Schlag nach dem letzten Wort | 2:54,8 · (alles andere aus) · 0<br>2:57,3 · reel-bass_einschlag + schreck_schlag_2 · 5 |
| 39 | 2:58,0 | hoher Ton, Atem setzt aus | 2:58,0 · sog_schnitt_1 · 4 |
| 40 | 2:59,7 | drei Schläge, je Bild einer | 2:59,8 · schlag_tief · 3<br>3:01,2 · schlag_tief · 3<br>3:02,6 · schlag_tief · 4 |
| 41 | 3:04,4 | Stuhl kippt | 3:04,6 · stuhl_ruecken_1 · 4 |
| 42 | 3:07,5 | Eisen knackt leise | 3:09,0 · mast_aechzt_1 · 2<br>3:11,0 · effekt-hiss · 2 |
| 43 | 3:14,4 | Luft weg | 3:19,6 · (Luft weg, 0,5 s) · 0 |
| 44 | 3:22,5 | – | 3:22,5 · atem_frau · 2 |
| 45 | 3:27,3 | tiefer Ton | 3:30,9 · drone_dunkel · 3 |
| 46 | 3:33,1 | Wind im Gang | 3:33,1 · wind (im Gang) · 2 |
| 47 | 3:39,9 | Stahltür, Riegel | 3:40,0 · stahltuer_1 · 5<br>3:40,8 · riegel_1 · 4<br>3:41,3 · klinke_ruettelt · 3 |
| 48 | 3:42,5 | Nagel klickt leise | 3:43,0 · alltag-klick_trocken, ganz leise, unregelmäßig · 2 |
| 49 | 3:47,2 | Flüstern ohne Worte, dann Schlüssel | 3:48,6 · fluestern_1 (ohne Worte) · 3<br>3:50,2 · schluessel_dreht · 3 |
| 50 | 3:50,9 | Riegel, Atem | 3:51,0 · riegel_2 + klassentreffen_stahltuer_oeffnet · 4<br>3:50,9 · keuchen_frau · 2 |
| 51 | 3:55,9 | Notlicht summt | 3:55,9 · neonroehre · 1 |
| 52 | 4:03,7 | Schritte, sie kommen näher | 4:04,3 · turm_schritt_eisen, langsam, vier Mal · 4<br>4:03,7 · stoff · 2 |
| 53 | 4:06,9 | Nagel klickt dreimal, sein Summen | 4:06,9 · (Schritte halten an, Stille) · 0<br>4:10,3 · alltag-klick_trocken, dreimal · 4 |
| 54 | 4:11,9 | Schritte verhallen | 4:11,9 · turm_schritt_eisen (entfernt sich) · 2 |
| 55 | 4:19,1 | Ketten, Wasser hinter der Wand | 4:19,1 · klassentreffen_keller_raumton · 1<br>4:19,1 · effekt-kette · 2 |
| 56 | 4:27,2 | Tropfen | 4:27,2 · wassertropfen_1 · 2 |
| 57 | 4:33,1 | Rad quietscht, Eisen löst sich | 4:33,1 · turm_eisen_knarrt · 4 |
| 58 | 4:36,7 | Scharnier schreit, dann Stille | 4:37,0 · klassentreffen_stahltuer_oeffnet + turm_eisen_knarrt · 5<br>4:39,3 · (Stille) · 0 |
| 59 | 4:40,2 | hohler Raum | 4:40,2 · klassentreffen_keller_raumton · 2 |
| 60 | 4:43,9 | Finger auf Eisen | 4:43,9 · alltag-metall_wischen · 2 |
| 61 | 4:47,4 | Finger auf Eisen | 4:47,4 · alltag-metall_wischen · 2<br>4:51,4 · geigen_steigen_2 · 2 |
| 62 | 4:56,0 | Riegel | 4:56,5 · riegel_3, hin und her · 4 |
| 63 | 4:58,9 | Fingernagel auf Eisen | 4:59,2 · kratzen_1 · 4 |
| 64 | 5:02,2 | Nagel beginnt zu klicken | 5:06,7 · alltag-klick_trocken, schneller werdend · 2 |
| 65 | 5:08,2 | **4. Schreck:** Stille, dann drei Schläge, sehr nah | 5:08,2 · (Stille, 0,4 s) · 0<br>5:08,7 · klassentreffen_faeuste_stahl + effekt-gitter + schreck_schlag_1, dreimal · 5 |
| 66 | 5:10,2 | Stufe, Tropfen | 5:10,2 · turm_schritt_eisen · 3 |
| 67 | 5:13,7 | Wasser klatscht, zischt | 5:14,6 · station4_wasser_schiesst · 4<br>5:14,9 · effekt-hiss · 4 |
| 68 | 5:16,2 | Zischen | 5:16,2 · effekt-hiss · 4 |
| 69 | 5:19,0 | Tropfen | 5:19,0 · wassertropfen_2 · 2 |
| 70 | 5:24,6 | Wind, dann nichts | 5:24,6 · wind · 3<br>5:28,2 · reel-metall_anstieg (bricht mit dem Schnitt ab) · 3 |
| 71 | 5:31,3 | – | 5:31,3 · klassentreffen_keller_raumton · 1 |
| 72 | 5:35,7 | alles wird still | 5:35,7 · (alles wird leiser bis Stille) · 0<br>5:36,9 · stoff · 2 |
| 73 | 5:38,5 | **5. Schreck:** Schlag, nasses Schmatzen | 5:38,5 · (Stille) · 0<br>5:38,8 · maul_schnappen_1 + schreck_schlag_2 + geigen_reissen_1 · 5 |
| 74 | 5:42,6 | Flüstern von allen Seiten | 5:42,6 · kauen_nass_1 · 2 |
| 75 | 5:48,6 | Herz | 5:48,6 · herzschlag · 2 |
| 76 | 5:59,0 | – | 5:59,0 · (fast still) · 0 |
| 77 | 6:05,9 | Stille, dann Atem | 6:07,8 · (Stille, 0,9 s) · 0 |
| 78 | 6:11,4 | ein Ton geht aus | 6:12,8 · reel-klang_anstieg_am (rückwärts, ganz leise) · 2 |
| 79 | 6:13,9 | Schläge, immer schneller | 6:13,9 · turm_schritt_eisen · 3<br>6:13,9 · klassentreffen_faeuste_stahl, immer schneller · 4 |
| 80 | 6:16,5 | Stimme hallt, alle Schläge hören auf | 6:16,5 · (Schläge hören auf einen Schlag auf) · 0<br>6:16,8 · (Hall der Stimme) · 4 |
| 81 | 6:18,8 | kein Laut | 6:18,8 · (völlige Stille, 0,9 s) · 0<br>6:20,7 · koerper_faellt_1 (dumpf) · 2 |
| 82 | 6:22,0 | **6. Schreck:** Tür und Riegel, dann Ruhe | 6:23,2 · tuer_knallt + stahltuer_2 + riegel_4 + schlag_tief · 5 |
| 83 | 6:23,8 | Atem, das Eisen schweigt | 6:23,8 · weinen_mann_1 (erleichtert) · 2 |
| 84 | 6:27,1 | Wasser, Möwe | 6:27,1 · reel-klang_uebergang_am · 2<br>6:27,1 · brandung_2 (sehr ruhig) · 2<br>6:29,1 · effekt-fluessig_gurgelt · 3 |
| 85 | 6:34,4 | Ruder, Wasser | 6:34,4 · effekt-fluessig_schwappt · 2<br>6:37,9 · schluck_tief_3 · 2 |
| 86 | 6:39,4 | Wasser | 6:40,4 · reel-klang_klavier_a · 2 |
| 87 | 6:44,9 | Scheibenwischer, Regen | 6:44,9 · regen_fenster + auto_innen + alltag-scheibenwischer · 2 |
| 88 | 6:51,4 | Wasser schwappt | 6:51,4 · effekt-fluessig_schwappt · 2<br>6:53,0 · taxi_reifen_kurve · 2 |
| 89 | 6:54,5 | Stille, klick, klick, klick | 6:54,5 · (Regen und Motor blenden fast aus) · 1<br>6:55,6 · alltag-klick_trocken, dreimal im Abstand von 0,5 s, auf Glas · 4 |
| 90 | 6:57,5 | Summen, Wischer bleibt stehen | 6:57,5 · (Wischer bleibt stehen) · 0<br>6:57,7 · 110-summen_hals · 3 |
| 91 | 7:00,1 | **7. Schreck, der stärkste:** Stille, dann alles | 7:00,1 · (Stille, 0,45 s) · 0<br>7:00,6 · schrei_verzerrt_2 + geigen_reissen_2 + schreck_schlag_2 + maul_schnappen_1 + schlag_tief, lautester Ton im Film · 5 |
<!--/BILDER-->
