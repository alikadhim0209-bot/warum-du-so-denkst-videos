# Kameraplan „bushund“
Ein Hund fährt jeden Tag allein Bus. Heute steigt er NICHT aus. Länge 71,2 s (Platzhalter-Stimme), 30 harte Schnitte (etwa 25 je Minute). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Kalle trabt in den Bus, Herr Brumm beugt sich verblüfft vor und sucht das Herrchen. Schrift FAHRKARTEN, BITTE! (1,8 s) | tief im Gang, kommt entgegen |
| 3,1 | Kalle legt den Kopf schräg, dann rückt die Monatskarte groß ins Bild | schräg von unten, dann heran |
| 6,5 | Brumm streng, dann schimpft er mit erhobenem Finger, Kalle sitzt davor | ein Zug: nah, dann zurück |
| 10,0 | Alle Köpfe drehen sich gleichzeitig, auch das Baby | leicht von oben |
| 11,6 / 13,3 | Die Oma kennt Kalle, Brumm wird rot und zieht den Finger ein | über Kalle, dann halbnah |
| 14,6 | Linie 8 fährt durch die Stadt, alle am Fenster | von außen, fährt mit |
| 15,7 | Vier Haltestellen, vier kleine Witze vor Kalles Fenster: Mann rennt nach, Eiskugel fällt, Hut fliegt weg, Katze starrt zurück. Der Plan wird grün | am Sitz, dazwischen saust die Stadt vorbei |
| 19,5 | Kalle drückt mit der Nase den Halteknopf | innen, nah |
| 20,8 / 22,5 / 24,0 | Brumm misstrauisch im Spiegel, ein Fußgänger überholt den Bus, Umweg durch die Waschanlage | nah, weit, halbnah |
| 25,3 | Kalle springt trotzdem richtig hinaus | tief am Gehweg |
| 27,5 | Brumm wartet draußen mit Blick auf die Uhr und strahlt, als Kalle kommt | tief, hinter Kalle |
| 30,0 | Tüte, großes Leckerli auf der flachen Hand, Kalle nimmt es vorsichtig, Finger unter dem Mund | halbnah, heran, zurück |
| 33,3 | Regen, Brumm durch die Frontscheibe, der Wischer läuft | von vorn |
| 35,2 | **Stärkster Moment (4,7 s):** offene Tür, dahinter Regen, Parktor, Weg und Bäume. Kalle schaut hinaus, schaut zu Brumm, rührt sich nicht | hinter Kalle, fast still |
| 37,5 / 38,7 | Hundeaugen im Rückspiegel, der Wischer im Takt (1,28 s). Dann Brumm: das Lächeln verschwindet | fast still |
| 39,9 | Die Oma winkt ihn zur Tür, Kalle rührt sich nicht | halbweit im Gang |
| 42,9 | Endstation: dunkler Wendeplatz, eine Laterne. Das Licht im Bus geht in zwei Stufen aus | von der Straße, steigt |
| 44,5 | Kalle läuft nach hinten, dort baumeln gelbe Gummistiefel | hinterher |
| 46,5 | Emil und Kalle sehen sich an, dann eine einzige Träne | ein Zug, halbnah bis nah |
| 50,5 | Brumm merkt es und bleibt vorn stehen | nah |
| 51,8 | Kalle legt das Kinn auf den Stiefel, Augen nach oben, Emil beugt sich vor und streichelt ihn | tief, dann hoch zu Emil |
| 55,7 | Brumm macht das Licht wieder an | nah am Fahrerplatz |
| 57,4 | Der Bus rollt wie eine Laterne an die Haltestelle. Mama wartet mit Schirm, Emil läuft in ihre Arme, Kalle wedelt, Brumm winkt aus der Tür | tief am Gehweg |
| 60,2 | Echt: Seattle (3,3 s), beginnt beim Wort. Schwarzer Hund am Fenster eines anderen Busses. Schrift WIRKLICH PASSIERT | durch die Scheibe, fährt mit |
| 63,5 | Sonniger Morgen, Kalle springt wieder hinein | tief am Gehweg |
| 65,7 | Drei andere Hunde, Karten im selben Takt | tief, zurückweichend |
| 68,6 | Wie Bild 1: Gang voller Hunde, die Tüte ist leer. Alle vier bellen kurz und legen gleichzeitig den Kopf schräg | leicht von oben, heran |

Wasserzeichen `@alis.clips_22` mit `22`: Aufkleber an der Trennwand (0 s), Banner außen am Bus (15 s). Sonst nirgends.
Ein Bus für den ganzen Film (`bushund_bus.js`), Seattle ist derselbe Bau in anderen Farben. Hunde mit eigenem Skelett, fünf Formen (`bushund_hund.js`). Stadtpark und Wendeplatz sind eigene Orte (`bushund_ort.js`). Der Rückspiegel ist ein echtes zweites Kamerabild.

## Sobald die echte Stimme da ist
`neue_folge.sh bushund enno AUFNAHME.mp3`, dann in `ton` `python3 bushund_ton.py` (statt `neue_folge.sh bushund ton`, der Ordner `ton/zusatz/` muss gefüllt sein), dann `ablegen`. Titelbild: Szene `bushund_titel.js`.

## Geräusche aus Claude-AI `zentrale/sounds` (alle Quelle ElevenLabs, nicht im öffentlichen Repo, nach `ton/zusatz/` holen)
alltag-auto_nass_vorbei, alltag-bremsen, alltag-bus_faehrt_an, alltag-bus_tuer, alltag-hebelschalter, alltag-hund_fiept, alltag-hund_knabbert, alltag-hund_leckt, alltag-hund_rute, alltag-hund_schnuppert, alltag-katze_miaut, alltag-knopf_gross, alltag-papier_leicht, alltag-schaum, alltag-scheibenwischer, alltag-schritte_nass, alltag-socken_rutschen, alltag-stoff_jacke, alltag-stoff_jacke_2, alltag-stoff_wolle, alltag-trippeln_matte, alltag-uhr_tickt, alltag-waschmaschine, effekt-bark, effekt-ding, effekt-luftbremse, effekt-motor_aus, mensch-atem_geruehrt, mensch-aufatmen_mann, mensch-baby_kichert_1, mensch-erschrecken_mann_2, mensch-erschrecken_mann_3, mensch-frau_hm, mensch-gaehnen_mann_2, mensch-herzschlag_handy, mensch-kind_schnieft, mensch-lachen_leise_mann_2, mensch-lachen_leise_oma, mensch-mann_mhm, mensch-menge_dreht, mensch-pfeifen_melodie, mensch-schnauben_wut, mensch-seufzer_frau, musik-froehlich_ukulele, musik-schleich, musik-traurig_1, musik-verspielt_1, musik-verspielt_2, musik-warm_1, musik-warm_2, raum-bus_innen, raum-einkaufsstrasse, raum-regen_draussen, raum-regen_offen, raum-voegel_garten, reel-aufmerksamkeit_ruf, reel-bass_einschlag, reel-falsch, reel-metall_anstieg.

Neu am 2.1. eingebaut (nur gemessen, beim fertigen Film einmal anhören): alltag-hundekrallen, alltag-papiertuete_leer, alltag-hund_hechelt, alltag-kind_seufzt, alltag-bus_senkt_sich. alltag-hund_schuettelt_sich ist nicht drin, weil sich im Film kein Hund schüttelt.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/bushund.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–3,1 | ein 1 | Backward Orbit |
| 3,1–6,5 | ein 2 | Dolly In |
| 6,5–10,0 | alleda 1 | Side Tracking |
| 10,0–11,6 | alleda 2 | Dolly In |
| 11,6–13,3 | alleda 3 | Crane Down |
| 13,3–14,6 | alleda 4 | Dolly In |
| 14,6–15,7 | jeden 1 | Side Tracking |
| 15,7–16,5 | jeden 2 | Dolly In |
| 16,5–17,4 | jeden 3 | Backward Orbit |
| 17,4–18,4 | jeden 4 | Side Tracking |
| 18,4–19,3 | jeden 5 | Vertical Arc |
| 19,3–19,5 | jeden 6 | Side Tracking |
| 19,5–20,8 | jeden 7 | Backward Tracking |
| 20,8–22,5 | probe 1 | Backward Tracking |
| 22,5–23,9 | probe 2 | Backward Orbit |
| 23,9–25,3 | probe 3 | Dolly In |
| 25,3–27,5 | probe 4 | Backward Orbit |
| 27,5–30,0 | warten 1 | Dolly In |
| 30,0–33,3 | warten 2 | Vertical Arc |
| 33,3–35,2 | regen 1 | Backward Tracking |
| 35,2–37,5 | regen 2 | Dolly In |
| 37,5–38,7 | regen 3 | Crane Down |
| 38,7–39,9 | regen 4 | Dolly In |
| 39,9–42,8 | end 1 | Backward Orbit |
| 42,8–44,5 | end 2 | Vertical Arc |
| 44,5–46,4 | end 3 | Dolly In |
| 46,4–50,5 | trost 1 | Dolly In |
| 50,5–51,8 | trost 2 | Vertical Arc |
| 51,8–55,6 | trost 3 | Dolly In |
| 55,6–57,4 | heim 1 | Side Tracking |
| 57,4–60,2 | heim 2 | Dolly In |
| 60,2–63,5 | heim 3 | Side Tracking |
| 63,5–65,7 | morgen 1 | Dolly In |
| 65,7–68,6 | morgen 2 | Dolly In |
| 68,6–71,2 | morgen 3 | Dolly In |
