# Kameraplan „bushund“
Ein Hund fährt jeden Tag allein Bus. Heute steigt er NICHT aus. Länge 71,2 s (Platzhalter-Stimme), 33 harte Schnitte (28 je Minute). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Kalle trabt in den Bus, Herr Brumm beugt sich verblüfft vor und sucht das Herrchen. Schrift FAHRKARTEN, BITTE! (1,8 s) | tief im Gang, kommt entgegen |
| 3,1 | Kalle legt den Kopf schräg, dann rückt die Monatskarte groß ins Bild | schräg von unten, dann heran |
| 6,5 / 8,4 | Brumm streng, dann schimpft er mit erhobenem Finger | ganz nah, dann halbweit von der Seite |
| 10,0 | Alle Köpfe drehen sich gleichzeitig, auch das Baby | leicht von oben |
| 11,6 / 13,3 | Die Oma kennt Kalle, Brumm wird rot und zieht den Finger ein | über Kalle, dann halbnah |
| 14,6 | Linie 8 fährt durch die Stadt, alle am Fenster | von außen, fährt mit |
| 16,1 | Vier Haltestellen: der Plan wird grün, der Mann dahinter nickt ein und wacht auf | am Sitz, langsam heran |
| 17,8 / 19,5 | Kalle am Fenster, dann drückt er mit der Nase den Halteknopf | durch die Scheibe, dann innen |
| 20,8 / 22,5 / 24,0 | Brumm misstrauisch im Spiegel, ein Fußgänger überholt den Bus, Umweg durch die Waschanlage | nah, weit, halbnah |
| 25,3 | Kalle springt trotzdem richtig hinaus | tief am Gehweg |
| 27,5 | Brumm wartet draußen mit Blick auf die Uhr und strahlt, als Kalle kommt | tief, hinter Kalle |
| 30,0 | Tüte, Leckerli auf der flachen Hand, Finger unter dem Mund | halbnah, heran |
| 33,3 | Regen, Brumm durch die Frontscheibe, der Wischer läuft | von vorn |
| 35,2 | **Stärkster Moment (4,7 s):** Park, die Tür geht auf, Kalle bleibt sitzen | Blick vom Fahrerplatz |
| 37,9 | Hundeaugen im Rückspiegel, nur Regen und der Wischer im Takt (1,28 s) | fast still, ganz langsam heran |
| 39,9 | Die Oma winkt ihn zur Tür, Kalle rührt sich nicht | halbweit im Gang |
| 42,9 | Endstation: das Licht geht in zwei Stufen aus | von der Straße, steigt |
| 44,5 / 46,5 | Kalle läuft nach hinten, dort sitzt Emil mit Gummistiefeln und Ranzen | hinterher, dann neben der Bank |
| 48,5 | Emil, eine einzige Träne | nah |
| 50,5 | Brumm merkt es und bleibt vorn stehen | nah |
| 51,8 | Kalle legt den Kopf auf den Stiefel, Emil streichelt ihn | tief, dann hoch zu Emil |
| 55,7 | Brumm macht das Licht wieder an | nah am Fahrerplatz |
| 57,4 | Der Bus als Laterne in der Regennacht, Spiegelung auf der Straße | tief, fährt entgegen |
| 58,7 | Mama mit Schirm umarmt Emil, Brumm bleibt am Lenkrad | halbweit, heran |
| 60,0 | Echt: Seattle (3,5 s), schwarzer Hund am Fenster eines anderen Busses. Schrift WIRKLICH PASSIERT | durch die Scheibe, fährt mit |
| 63,5 | Sonniger Morgen, Kalle springt wieder hinein | tief am Gehweg |
| 65,7 | Drei andere Hunde, Karten im selben Takt | tief, zurückweichend |
| 68,6 | Wie Bild 1: Gang voller Hunde, Brumm schüttelt die leere Tüte | leicht von oben, heran |

Wasserzeichen `@alis.clips_22` mit `22`: Aufkleber an der Trennwand (0 s), Banner außen am Bus (15 s). Sonst nirgends.
Ein Bus für den ganzen Film (`bushund_bus.js`), Seattle ist derselbe Bau in anderen Farben. Hunde mit eigenem Skelett, fünf Formen (`bushund_hund.js`). Der Rückspiegel ist ein echtes zweites Kamerabild.

## Sobald die echte Stimme da ist
`neue_folge.sh bushund enno AUFNAHME.mp3`, dann in `ton` `python3 bushund_ton.py` (statt `neue_folge.sh bushund ton`, der Ordner `ton/zusatz/` muss gefüllt sein), dann `ablegen`. Titelbild: Szene `bushund_titel.js`.

## Geräusche aus Claude-AI `zentrale/sounds` (alle Quelle ElevenLabs, nicht im öffentlichen Repo, nach `ton/zusatz/` holen)
alltag-auto_nass_vorbei, alltag-bremsen, alltag-bus_faehrt_an, alltag-bus_tuer, alltag-hebelschalter, alltag-hund_fiept, alltag-hund_knabbert, alltag-hund_leckt, alltag-hund_rute, alltag-hund_schnuppert, alltag-knopf_gross, alltag-papier_leicht, alltag-schaum, alltag-scheibenwischer, alltag-schritte_nass, alltag-socken_rutschen, alltag-stoff_jacke, alltag-stoff_jacke_2, alltag-stoff_wolle, alltag-trippeln_matte, alltag-uhr_tickt, alltag-waschmaschine, effekt-bark, effekt-ding, effekt-luftbremse, effekt-motor_aus, mensch-atem_geruehrt, mensch-aufatmen_mann, mensch-baby_kichert_1, mensch-erschrecken_mann_2, mensch-erschrecken_mann_3, mensch-frau_hm, mensch-gaehnen_mann_2, mensch-herzschlag_handy, mensch-kind_schnieft, mensch-lachen_leise_mann_2, mensch-lachen_leise_oma, mensch-mann_mhm, mensch-menge_dreht, mensch-pfeifen_melodie, mensch-schnauben_wut, mensch-seufzer_frau, musik-froehlich_ukulele, musik-schleich, musik-traurig_1, musik-verspielt_1, musik-verspielt_2, musik-warm_1, musik-warm_2, raum-bus_innen, raum-einkaufsstrasse, raum-regen_draussen, raum-regen_offen, raum-voegel_garten, reel-aufmerksamkeit_ruf, reel-bass_einschlag, reel-falsch, reel-metall_anstieg.

Fehlt noch: Hundekrallen auf hartem Boden, Hund schüttelt sich, leere Papiertüte schütteln, Bus hält mit Absenken der Tür, leises Hundehecheln, Seufzer eines Kindes.
