# Kameraplan „suchtrupp“
Alle suchen einen MANN. Er hilft MIT. Er ist es SELBST. Länge 74 s (Platzhalter-Stimme). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Suchplakat und Bruno mit demselben Gesicht nebeneinander, er leuchtet in die falsche Richtung. Schrift ER MERKT ES NICHT (2 s) | halbnah, langsam heran |
| 2,8 | Er leuchtet sein eigenes Plakat an, schüttelt den Kopf, dreht sich weg | schräg, heran |
| 4,7 | Grillfest am Abend, Lichterkette, Saft in Bechern, Bruno gähnt mit der Grillgabel in der Hand | weit, heran |
| 7,9 | Er geht gähnend in den Wald, das Fest bleibt hinten | tief, fährt mit |
| 9,6 | Er rutscht am Stamm hinunter | halbnah, sinkt mit |
| 11,1 | Schläft, ein Blatt fällt auf die Glatze und bleibt den ganzen Film, ein Igel bringt ein zweites | tief am Boden |
| 13,5 | Gerti am Fenster, Wanduhr | halbweit |
| 15,0 / 16,0 / 16,8 | Mitternacht, Ein Uhr, Zwei Uhr: verschränkte Arme, Hände in den Hüften, große Augen | jedes Mal näher |
| 17,7 | Telefonhörer in der Fingerhand | halbnah |
| 19,8 / 20,7 | Bruno wacht auf, dann 1 s sein Gesicht mit großen Augen, Lampen streifen durch den Nebel | tief, dann ganz nah |
| 21,7 | Lampen von allen Seiten, der Suchhund rennt vorbei, alle rufen | weit |
| 23,9 / 25,6 | „Was ist denn hier los?“, die Helferin hält ihm das Flugblatt mit seinem Gesicht hin | Schuss und Gegenschuss |
| 27,6 / 28,8 | Tränen und Hand aufs Herz, dann geht seine Lampe an | ganz nah, dann ganze Figur |
| 30,3 / 31,5 | Er schaut links, dann rechts hinter dem Baum hervor | halbweit, dann näher |
| 32,4 | Kaffeetisch, er gibt Kommissar Falk einen Becher | halbweit |
| 34,2 | Er sucht unter der Mütze eines Helfers | nah |
| 35,2 | Der Hund schnüffelt am Boden bis zu Bruno, schaut ihn an, schaut dann in die Kamera | tief, dann Hundegesicht |
| 38,4 / 40,9 | Megafon, Bruno ruft eifrig seinen eigenen Namen mit | tief, dann fährt sie mit |
| 42,7 | **Stärkster Moment (4,5 s):** alle laufen weiter, nur Bruno steht. Die Zeit friert ein, Blätter und Atem treiben weiter, hinter ihm taucht sein Plakat auf | Bogen um ihn herum |
| 47,2 | „Ich bin hier!“, er hüpft und winkt, alle laufen vorbei | weit, tief |
| 49,2 / 51,6 | Falk zischt mit erhobenem Finger, dann beide | nah, dann halbweit |
| 53,2 | Dieselbe Grimasse neben dem Plakat, Falk schaut hin und her und schiebt ihn weg | halbnah |
| 54,8 | Echt: Türkei (3,2 s), Mann in grüner Jacke zeigt auf sich, Helfer laufen vorbei | heran |
| 58,0 | Bruno sucht weiter, der Hund gibt auf und schaut in die Kamera | tief |
| 60,5 / 62,5 / 64,4 | Gerti rennt her, Umarmung, dann Zeigefinger | halbweit, nah, halbweit |
| 66,1 | Sonnenaufgang, alle zählen durch | Fahrt an der Reihe entlang |
| 68,3 | Lücke mit Fußspuren, alle starren hin | leicht von oben, beide Nachbarn ganz im Bild |
| 70,3 | Wie Bild 1: Bruno neben dem neuen Plakat mit Falk, Lampe an, hinten irrt der Kommissar genau durch den Lichtkegel | langsam zurück |

Wasserzeichen `@alis.clips_22` mit `22`: Suchplakat (0 s, 45 s, 53 s, 70 s), Schild am Kaffeetisch (33 s).
Ein Wald für vier Stimmungen (`suchtrupp_welt.js`), der Lichtkegel kommt aus der Linse und folgt der Hand (`linse`, `Strahl`), Hund mit eigenem Skelett (`suchtrupp_hund.js`).

## Sobald die echte Stimme da ist
`neue_folge.sh suchtrupp enno AUFNAHME.mp3`, dann in `src` `python3 suchtrupp_untertitel.py`, dann in `ton` `python3 suchtrupp_ton.py` (statt `neue_folge.sh suchtrupp ton`, der Ordner `ton/zusatz/` muss gefüllt sein), dann `ablegen`. Titelbild: Szene `suchtrupp_titel.js`.

## Geräusche aus Claude-AI `zentrale/sounds` (ElevenLabs, nicht im öffentlichen Repo, nach `ton/zusatz/` holen)
alltag-hund_schnuppert, alltag-hund_fiept, effekt-bark, alltag-schritt_laub, alltag-schritt_laub_2, alltag-laub_rascheln, alltag-schritte_gras, alltag-klick_trocken, alltag-funk, alltag-uhr_tickt, effekt-kirchenglocke, alltag-telefon_alt, mensch-gaehnen_mann, mensch-gaehnen_mann_2, mensch-schnarchen_zelt, mensch-erschrecken_mann (auch _2, _3), mensch-seufzer_frau, mensch-frau_hm, mensch-mann_mhm, mensch-schluck_tasse, alltag-papier_leicht, alltag-stoff_jacke (auch _2), alltag-stoff_wolle, mensch-held_atem, mensch-atem_geruehrt, mensch-herzschlag_handy, mensch-mann_pfeift_unschuldig, alltag-kraehe, jeder-gehauchter_ruf, reel-metall_anstieg, reel-bass_einschlag, reel-bumm_witz, reel-falsch, reel-aufmerksamkeit_ruf, raum-herbstwald, raum-grillen_nacht, raum-voegel_garten, raum-menge_murmelt, effekt-wind, musik-schleich, musik-verspielt_1, musik-spannung_1, musik-warm_1, musik-froehlich_ukulele

Neu am 2.1. eingebaut (nur gemessen, beim fertigen Film einmal anhören): alltag-suchtrupp_ruft, alltag-grill_brutzelt, alltag-megafon_unverstaendlich.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/suchtrupp.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–2,8 | haken 1 | Dolly In |
| 2,8–4,8 | haken 2 | Crane Down |
| 4,8–7,9 | fest 1 | Dolly In |
| 7,9–9,6 | weg 1 | Side Tracking |
| 9,6–11,1 | sitz 1 | Dolly In |
| 11,1–13,5 | schlaf 1 | Crane Down |
| 13,5–15,0 | nacht 1 | Dolly In |
| 15,0–16,0 | nacht 2 | Backward Orbit |
| 16,0–16,8 | nacht 3 | Dolly In |
| 16,8–17,7 | nacht 4 | Vertical Arc |
| 17,7–19,8 | nacht 5 | Dolly In |
| 19,8–20,8 | auf 1 | Side Tracking |
| 20,8–21,7 | auf 2 | Dolly In |
| 21,7–23,8 | ueberall 1 | Backward Orbit |
| 23,8–25,6 | los 1 | Crane Down |
| 25,6–27,6 | los 2 | Crane Down |
| 27,6–28,8 | arm 1 | Dolly In |
| 28,8–30,3 | arm 2 | Backward Orbit |
| 30,3–31,6 | baum 1 | Vertical Arc |
| 31,6–32,4 | baum 2 | Backward Orbit |
| 32,4–34,2 | kaffee 1 | Dolly In |
| 34,2–35,2 | stunden 1 | Side Tracking |
| 35,2–36,3 | hund 1 | Backward Orbit |
| 36,3–38,4 | hund 2 | Dolly In |
| 38,4–40,9 | ruf 1 | Crane Down |
| 40,9–43,0 | ruf 2 | Side Tracking |
| 43,0–47,2 | stehen 1 | Backward Orbit |
| 47,2–49,2 | hier 1 | Dolly In |
| 49,2–51,6 | psst 1 | Backward Orbit |
| 51,6–53,2 | psst 2 | Dolly In |
| 53,2–54,8 | psst 3 | Vertical Arc |
| 54,8–58,0 | tuerkei 1 | Backward Orbit |
| 58,0–60,5 | selbst 1 | Vertical Arc |
| 60,5–62,5 | gerti 1 | Crane Down |
| 62,5–64,4 | gerti 2 | Backward Orbit |
| 64,4–66,1 | gerti 3 | Dolly In |
| 66,1–68,3 | reihe 1 | Side Tracking |
| 68,3–70,3 | reihe 2 | Dolly In |
| 70,3–74,2 | ende 1 | Backward Orbit |
