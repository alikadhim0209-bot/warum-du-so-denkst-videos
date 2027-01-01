# Ton für „Sag NIEMALS nach, was sie flüstert“ (Kennwort souffleuse)

**Es gibt noch keinen Ton, der Film ist stumm.** Klänge stehen in `zentrale/sounds/index.json`. Namen mit `alltag-`, `effekt-`, `mensch-`, `raum-` sind MP3 aus der allgemeinen Sammlung, alle anderen liegen im Horror-Ordner.

- **Stärke:** 0 Stille · 1 kaum hörbar · 3 normal · 5 so laut es geht.
- **Fünf Schreckmomente und der Schluss:** 23 Sandsack, 26 Falltür, 31 Applaus, 56 Gesicht, 64 Lautsprecher, 81 Gully. Davor immer wirklich still. **81 ist der stärkste.** Prüfen mit `film/schreckton.py`.
- **Grundton:** Theater `klinikflur_1` sehr leise und tief gefiltert, unter der Bühne `klassentreffen_keller_raumton`, Straße `bahnhof_nacht_1` leise.
- **Flüstern** immer dicht am Ohr, ohne Hall. Bruno über Lautsprecher: schmal, mit Saalhall.
- **Es fehlt in der Sammlung:** ein einzelnes trockenes Händeklatschen (30) und ein Nagel, der auf Holz fällt (74). Notlösung für 30: ein Schlag aus `effekt-applause` herausschneiden.
- Musik ist nicht ausgesucht.
- **Fünf Klänge aus `zentrale/sounds/reel-….mp3`:** `kamerablitz` beim Wechsel unter die Bühne (49), `metall_anstieg` vor der Stille zum 5. Schreck (63), `bass_einschlag` direkt vor der Auflösung (72), `klang_uebergang_am` und `klang_klavier_a` beim Freikommen (75, 76). Kein Witz-Klang.
- **Titelkarten** (Sekunde 0, Einstellung 13, 36, 49, 62) bleiben ohne eigenen Klang, damit sie die Stimmen nicht stören.

<!--BILDER-->
| Nr. | ab | Was man hört | Sekunde · Klang · Stärke |
|---|---|---|---|
| 1 | 0:00,0 | Scheinwerfer summt, ihr Atem, das Flüstern ganz nah | 0:00,0 · neonroehre (Scheinwerfer) · 1<br>0:03,4 · atem_frau · 2 |
| 2 | 0:08,2 | Stoff raschelt, Dielen knarren | 0:09,4 · diele_knarrt · 2 |
| 3 | 0:12,2 | Holz knackt, leiser Luftzug aus dem Spalt | 0:12,2 · atem_schacht_1 · 2<br>0:13,7 · alltag-holzstufe_knarrt_1 · 2 |
| 4 | 0:16,3 | Mikrofon knackt, Stimme hallt im Saal | 0:16,3 · sprechanlage_1 · 2 |
| 5 | 0:27,1 | Flüstern von unten, Papier | 0:27,1 · alltag-stoff_jacke · 1 |
| 6 | 0:37,4 | Schalter: klack, klack, klack, jedes mit Hall | 0:41,3 · lichtschalter_1 · 4<br>0:41,7 · lichtschalter_2 · 4<br>0:42,1 · lichtschalter_4 · 4 |
| 7 | 0:45,7 | Licht geht mit Klack wieder an | 0:45,7 · lichtschalter_1 · 3 |
| 8 | 0:51,2 | Papier, tiefer Ton beginnt | 0:51,2 · turm_buch · 2<br>0:51,7 · drone_dunkel · 2 |
| 9 | 0:55,9 | Finger schmiert nass über Papier | 0:56,5 · alltag-papier_schieben · 2 |
| 10 | 0:59,7 | Seiten blättern schnell, dann Stille | 0:59,7 · alltag-buchseite · 3 |
| 11 | 1:04,9 | Lautsprecher knackt | 1:09,1 · sprechanlage_1 · 2 |
| 12 | 1:13,6 | leerer Raum, Lampe surrt | 1:13,6 · neonroehre · 1 |
| 13 | 1:18,2 | Lampe: klick, Glühfaden singt | 1:23,4 · lichtschalter_2 · 4 |
| 14 | 1:24,9 | Glühfaden singt lauter | 1:24,9 · neonroehre · 2 |
| 15 | 1:28,7 | leiser Puls | 1:28,7 · herzschlag · 1 |
| 16 | 1:34,3 | Stuhlbeine kreischen über Holz, abruptes Ende | 1:40,8 · stuhl_ruecken_1 · 5<br>1:41,7 · diele_knarrt · 3 |
| 17 | 1:42,6 | ein Tropfen Stille, ihr kleiner Lacher | 1:44,6 · (Stille) · 0 |
| 18 | 1:48,8 | Herz langsam | 1:48,8 · herzschlag · 2 |
| 19 | 1:52,6 | Atem hinter Holz | 1:52,6 · atem_schacht_2 · 3 |
| 20 | 1:56,8 | Stille, dann ihr Ausatmen | 2:01,9 · atem_frau · 2 |
| 21 | 2:02,4 | Seil ächzt hoch oben | 2:03,9 · mast_aechzt_1 · 3 |
| 22 | 2:06,5 | Lautsprecher, letztes Wort hallt | 2:09,5 · (alles andere aus, nur Stimme) · 0 |
| 23 | 2:12,6 | **Stille, 1. Schreck:** Seil reißt, Pfeifen, Holz splittert, Nachhall | 2:12,6 · (Stille, 0,35 s) · 0<br>2:12,9 · effekt-sturzpfeifen · 4<br>2:13,4 · effekt-einschlag + alltag-stuhl_bricht + schreck_schlag_1 · 5 |
| 24 | 2:15,2 | Sand rieselt aus dem Sack | 2:15,2 · alltag-sand_schieben · 2 |
| 25 | 2:19,9 | Seite blättert, Tinte tropft | 2:19,9 · alltag-buchseite · 3 |
| 26 | 2:24,2 | **2. Schreck:** Falltür kracht, Kette rasselt | 2:24,2 · (Stille) · 0<br>2:24,8 · klappe_auf_1 + effekt-kette + schreck_schlag_2 · 5 |
| 27 | 2:29,0 | Band rauscht | 2:29,0 · taxi_funk_rauscht (Band) · 1 |
| 28 | 2:38,6 | Haut auf trockenem Holz, Nagel kratzt | 2:39,1 · kratzen_1 · 3 |
| 29 | 2:43,6 | Stoff, Atem wird abgeschnitten | 2:49,8 · alltag-stoff_jacke_2 + mensch-einatmen_schreck_frau · 4 |
| 30 | 2:50,6 | **Stille**, dann Schalter klacken, dann ein Klatschen | 2:50,6 · (Stille) · 0<br>2:51,8 · lichtschalter_1, dreimal · 3<br>2:53,0 · FEHLT: einzelnes Händeklatschen, trocken, im leeren Saal · 4 |
| 31 | 2:54,6 | **3. Schreck:** Orchesterschlag, Applaus aus allen Ecken | 2:54,6 · schlag_tief + geigen_reissen_1 · 5<br>2:54,8 · effekt-applause + mensch-applaus_menge (dumpf gefiltert) · 5 |
| 32 | 2:59,8 | Applaus dumpf unter Stoff, reißt ab | 2:59,8 · mensch-applaus_menge (dumpf) · 5<br>3:02,4 · (reißt ab, Stille) · 0 |
| 33 | 3:03,2 | absolute Stille, ihr Atem | 3:03,2 · atem_frau · 2 |
| 34 | 3:07,8 | dumpf hinter Glas | 3:07,8 · klinikflur_1 (dumpf, hinter Glas) · 1 |
| 35 | 3:13,3 | Sitz knarrt, tiefer Ton | 3:13,6 · stuhl_1 · 2<br>3:14,3 · drone_dunkel · 3 |
| 36 | 3:18,1 | Schritte, Klinke, Tür | 3:18,3 · rennen_1 · 3<br>3:20,4 · klinke_1 · 4<br>3:20,7 · tuer_knarrt · 3 |
| 37 | 3:23,1 | Tür fällt ins Schloss, Hall kippt | 3:23,3 · tuer_knarrt · 3<br>3:25,0 · tuer_knallt · 5 |
| 38 | 3:28,4 | Stoff dreht sich, alle im selben Takt | 3:28,9 · stoff + vorhang_1 · 4 |
| 39 | 3:31,4 | Lautsprecher, Papier | 3:31,4 · turm_buch · 2 |
| 40 | 3:36,4 | Herz schneller | 3:36,4 · herz_schneller_1 · 3 |
| 41 | 3:41,1 | Echo ihrer Stimme | 3:43,3 · (Hall ihrer Stimme) · 2 |
| 42 | 3:44,0 | Tür knallt, Schlüssel knirscht | 3:44,3 · tuer_knallt · 5<br>3:45,5 · schluessel_dreht · 4 |
| 43 | 3:48,4 | Birnen summen, ein Kleiderbügel schwingt | 3:48,4 · neonroehre · 2<br>3:49,9 · alltag-buegel_an_tuer · 2 |
| 44 | 3:53,6 | Stille, Stoff atmet | 3:56,6 · atem_schacht_1 · 4 |
| 45 | 3:59,1 | Bügel kratzen auf der Stange, Klinke | 3:59,4 · vorhang_2 · 3<br>4:02,1 · klinke_2 · 3 |
| 46 | 4:04,7 | Tür, dann nichts | 4:05,0 · tuer_knarrt · 3<br>4:05,9 · (Stille) · 0 |
| 47 | 4:09,6 | Herz wird ruhig und schwer | 4:09,6 · herzschlag · 3 |
| 48 | 4:17,0 | Seile ächzen, ihre Schritte weit weg | 4:17,0 · mast_aechzt_1 · 2<br>4:19,4 · alltag-leiter_klappert · 2 |
| 49 | 4:21,4 | Sprossen knarren, Staub rieselt | 4:21,4 · reel-kamerablitz · 3<br>4:21,4 · turm_schritt_holz · 3<br>4:22,9 · atem_schacht_2 · 2 |
| 50 | 4:26,2 | Kissen atmet auf | 4:26,7 · stoff · 2 |
| 51 | 4:30,2 | Finger auf Holz, Flüstern schwillt an | 4:30,2 · fluestern_1, schwillt an · 3 |
| 52 | 4:38,4 | ihr Atem | 4:38,4 · atem_frau · 2 |
| 53 | 4:44,3 | Stimme dumpf durch Holz, Schritte weit oben | 4:44,3 · schritte_holz (weit oben) · 2 |
| 54 | 4:51,3 | ein einzelner hoher Ton | 4:51,8 · klavier_ton · 2 |
| 55 | 5:00,0 | Feder kratzt langsam | 5:00,0 · stift_schreibt_1 + turm_feder · 4 |
| 56 | 5:04,3 | halbe Sekunde **Stille, 4. Schreck:** Schrei, Geigen | 5:05,3 · (Stille, 0,5 s) · 0<br>5:05,8 · schrei_verzerrt_1 + geigen_reissen_2 + schreck_schlag_1 · 5 |
| 57 | 5:07,2 | Sprossen, Hand klatscht auf Haut, sie keucht | 5:07,2 · alltag-leiter_klappert, mehrmals · 4<br>5:08,3 · effekt-klaps_stoff · 5<br>5:09,2 · keuchen_frau · 3 |
| 58 | 5:10,5 | Finger auf Papier, Einband knackt | 5:10,5 · alltag-papier_schwer + stoff · 3<br>5:15,4 · sog_schnitt_1 · 3 |
| 59 | 5:16,4 | Chor von allen Seiten, wächst | 5:17,0 · fluestern_2 + fluestern_3, im Takt der Worte · 4 |
| 60 | 5:23,2 | Chor, darunter ihr Herz | 5:23,2 · fluestern_4 · 5<br>5:23,2 · herzrasen_handy · 3 |
| 61 | 5:27,3 | Tür kracht auf, Chor reißt ab | 5:27,3 · tuer_knallt (alles andere reißt ab) · 5 |
| 62 | 5:33,0 | Schritte, Schluchzen | 5:33,0 · schritt_holz_1, mehrmals · 3 |
| 63 | 5:36,6 | Faden knarzt, Haut | 5:37,6 · reel-metall_anstieg (bricht mit dem Schnitt ab) · 3<br>5:37,1 · alltag-seil_spannt · 3 |
| 64 | 5:40,1 | **erst Stille, dann 5. Schreck:** Lautsprecher knackt, tiefer Schlag | 5:40,1 · (Stille) · 0<br>5:41,0 · sprechanlage_1 + schlag_tief · 5 |
| 65 | 5:44,6 | nur ihr Atem | 5:44,6 · atem_frau · 2 |
| 66 | 5:47,6 | Flüstern und Männeratem übereinander | 5:47,6 · atem_mann · 3 |
| 67 | 5:53,6 | Lautsprecher übersteuert, Schläge gegen Glas | 5:53,6 · klassentreffen_faeuste_stahl (dumpf, gegen Glas) · 4 |
| 68 | 5:58,1 | Papier zittert, Vorhangseil knarrt | 5:58,1 · papier · 3<br>5:58,6 · mast_aechzt_1 · 3 |
| 69 | 6:00,9 | alles verstummt auf ihren Satz | 6:00,9 · (Stille) · 0 |
| 70 | 6:06,2 | Tropfen, Papier weicht auf | 6:06,2 · wassertropfen_1 · 3<br>6:06,7 · kehle_gurgeln_1 · 4 |
| 71 | 6:10,6 | fast still | 6:10,6 · spannung_steigt · 2 |
| 72 | 6:18,2 | **Stille**, dann nur diese Stimme | 6:18,2 · reel-bass_einschlag · 4<br>6:18,4 · alltag-messbrett_klack · 4<br>6:19,5 · alltag-holzklotz · 4 |
| 73 | 6:25,0 | Stoff fällt, weich, neunmal | 6:25,5 · stromausfall_1 + schlag_tief · 5<br>6:26,5 · vorhang_3, sieben Mal nacheinander · 3 |
| 74 | 6:30,4 | Nagel klimpert, rollt, bleibt liegen | 6:30,8 · FEHLT: Nagel fällt auf Holz, klein und hell · 3 |
| 75 | 6:36,4 | Saal klingt wieder normal | 6:37,0 · reel-klang_uebergang_am · 2<br>6:36,4 · (Saal, ruhig) · 1 |
| 76 | 6:42,5 | Regen ist vorbei, Tropfen, Stadt weit weg | 6:43,7 · reel-klang_klavier_a · 2<br>6:42,5 · tuer_knarrt + wald_nacht_tropfen_1 · 3 |
| 77 | 6:46,4 | Atem, Leuchtröhre surrt | 6:46,4 · schritt_stein_1 · 2 |
| 78 | 6:48,8 | Leuchtröhre flackert | 6:48,8 · neonroehre · 2 |
| 79 | 6:52,3 | alles verstummt | 6:52,3 · (Stille) · 0 |
| 80 | 6:55,4 | Tropfen im Schacht, Flüstern | 6:55,4 · atem_schacht_1 · 3 |
| 81 | 6:58,1 | **0,6 s Stille, stärkster Schreck:** Gitter kracht, Schrei, Schnitt | 6:58,1 · (Stille, 0,55 s) · 0<br>6:58,7 · schrei_verzerrt_2 + geigen_reissen_1 + schreck_schlag_2 + schlag_tief, lautester Ton im Film · 5 |
<!--/BILDER-->
