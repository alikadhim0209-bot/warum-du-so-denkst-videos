# Kameraplan „schlagloch“
Er ANGELT im Schlagloch. Dann BEISST etwas an. Länge 72 s (Platzhalter-Stimme). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst. Danach einmal `python3 schlagloch_untertitel.py` (Höhen 1180 und 1600) und `python3 schlagloch_ton.py`.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Piet nah, wirft auf uns zu, Autos hupen links und rechts, Haken-Schrift 2 s | nah, dann hoch zum Loch |
| 3,9 | Nah auf den Schwimmer, ein großer Schatten zieht durch, er taucht ab; dann Piet mit großen Augen | nah von oben, dann Gesicht |
| 6,5 | Das Loch wächst mit den Jahreszeiten, Piet steht daneben | fest mit Fahrt |
| 8,3 | Auto verliert den Reifen, Fahrrad stürzt, der Postbote taucht auf | drei Seiten |
| 13,3 | Piet steht auf einer Kiste, eine Hand trägt den Stapel, die andere schiebt je zwei Briefe ein | halbnah |
| 15,8 | Amt: Protz faltet Papierflieger, Piet steht vor dem Fenster am Loch | langsam heran |
| 19,8 | Stuhl her, Stuhl auf | halbnah |
| 21,8 | Drei Tage in einer Fahrt: Lachen, Boot und Schirm, Schwimmkurs | 2 m bis 5 m hoch |
| 28,5 | Fernsehen, Protz vom Schuh bis zum Zylinder, Rede | nah, halbnah |
| 35,2 | Glanzschuh über dem Wasser, Schritt, er kippt hinein | Boden, dann halbnah |
| 37,8 | **Still:** nur der Zylinder, Ringe, eine Blase, alle beugen sich vor | langsam heran |
| 39,5 | Rute biegt sich, Kurbel ganz nah, Ruck | drei Größen |
| 42,9 | **Fang:** Protz fliegt am Haken heraus, die Zeit steht, Kamera fährt herum, Landung im Schlauchboot | 8,8 m Fahrt |
| 47,9 | Protz tropft, Fisch im Jackett; die Frage nah, der Fisch zappelt am Ohr | nah, ganz nah |
| 51,4 | Piet hebt die große Hand vor hellem Bauzaun: eins, zwei, alle fünf auf dem Wort, darunter die aufgeschnittene Straße | nah, dann fest |
| 56,3 | England (3,8 s): Student im gelben Mantel angelt, ein Taxi spritzt ihn nass, er zieht ungerührt einen Fisch heraus | halbnah, dann nah |
| 60,1 | Protz schaufelt selbst, Dampf steigt auf | tief |
| 62,2 | Protz klopft, hüpft auf der glatten Stelle; flach über den Belag bis zu Piets Schuhen; Piet nickt | hoch, Bodenfahrt, nah |
| 66,3 | Zwei Meter weiter, Kamera steigt: lauter Löcher mit Anglern | 1,3 m bis 7,5 m hoch |
| 71,2 | Protz’ Gesicht, Schluss | ganz nah |

Wasserzeichen: `@alis.clips_22` mit `22` auf dem Baustellenschild (ab Bild 1 und im Schlussflug), auf Briefkasten, Schlauchboot (im Fang) und Fernsehkamera.

Angel (`schlagloch_hand.js`, `schlagloch_rad.js`): Die Rute ist eine echte Biegelinie, die Schnur läuft durch alle Ringe bis zum Haken und weicht dem Lochrand aus, vier Finger und Daumen am Griff, die zweite Hand dreht mit der Kurbel.

Ton: `ton/schlagloch_ton.py`. Geräusche aus Claude-AI `zentrale/sounds` (alle ElevenLabs, nur im Mix, nicht im Repo):
reel-bass_einschlag, reel-metall_anstieg, reel-bumm_witz, reel-falsch, mensch-gelaechter, mensch-dorf_lacht, mensch-dorf_erschrickt, mensch-erschrecken_mann, mensch-erschrecken_mann_2, mensch-tuscheln, mensch-mann_mhm, mensch-schnauben_wut, mensch-kinder_jubeln_los, alltag-schlauchboot_quetscht, alltag-fahrradklingel, alltag-stuhl_knarrt, alltag-briefschlitz, alltag-papier_schwer, alltag-papier_leicht, alltag-tropfen_blecheimer, alltag-seil_spannt, alltag-sand_schieben, alltag-stein_knirscht, alltag-autohupe_kurz, alltag-kamera_klick, effekt-plopp, effekt-plopp_2, effekt-haspel_surrt, effekt-haspel_knarrt, effekt-schnur_sirrt, effekt-seil_ziehen, effekt-fluessig_gurgelt, effekt-fluessig_schwappt, effekt-wasser_platsch, effekt-splash, effekt-blubbern_darm, effekt-sturzpfeifen, effekt-whoosh_sanft, effekt-wisch_schnell, effekt-stempel, musik-verspielt_2, musik-froehlich_ukulele, musik-spannung_2, musik-schleich, musik-verspielt_1, musik-tuba, raum-einkaufsstrasse, raum-dorfregen.

Neu am 2.1. eingebaut (nur gemessen, beim fertigen Film einmal anhören): alltag-angelrolle_ratsche, alltag-schweres_aus_wasser, alltag-asphalt_schaufeln.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/schlagloch.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–2,5 | haken 1 | Backward Tracking |
| 2,5–3,9 | haken 2 | Backward Orbit |
| 3,9–5,6 | haken 3 | Dolly In |
| 5,6–6,5 | haken 4 | Side Tracking |
| 6,5–8,6 | jahr 1 | Backward Orbit |
| 8,6–10,3 | faelle 1 | Vertical Arc |
| 10,3–11,0 | faelle 2 | Crane Down |
| 11,0–13,3 | faelle 3 | FPV |
| 13,3–15,8 | briefe 1 | Dolly In |
| 15,8–18,6 | amt 1 | Dolly In |
| 18,6–19,8 | amt 2 | Backward Orbit |
| 19,8–21,8 | stuhl 1 | FPV |
| 21,8–28,5 | tage 1 | Backward Orbit |
| 28,5–29,9 | presse 1 | Vertical Arc |
| 29,9–31,9 | presse 2 | Vertical Arc |
| 31,9–35,1 | presse 3 | Backward Orbit |
| 35,1–36,1 | schritt 1 | Dolly In |
| 36,1–37,8 | schritt 2 | Side Tracking |
| 37,8–39,5 | schritt 3 | Crane Down |
| 39,5–41,2 | biegt 1 | Backward Orbit |
| 41,2–42,1 | biegt 2 | Dolly In |
| 42,1–42,9 | biegt 3 | Backward Orbit |
| 42,9–47,8 | fang 1 | Dolly In |
| 47,8–48,9 | tropft 1 | Crane Down |
| 48,9–51,4 | tropft 2 | Backward Orbit |
| 51,4–53,5 | zaehlt 1 | Crane Down |
| 53,5–56,2 | zaehlt 2 | Dolly In |
| 56,2–57,8 | england 1 | Dolly In |
| 57,8–60,1 | england 2 | Backward Orbit |
| 60,1–62,2 | schaufel 1 | Vertical Arc |
| 62,2–64,5 | morgen 1 | Backward Orbit |
| 64,5–65,4 | morgen 2 | FPV |
| 65,4–66,3 | morgen 3 | Dolly In |
| 66,3–69,6 | morgen 4 | Vertical Arc |
| 69,6–71,2 | morgen 5 | Backward Orbit |
| 71,2–72,2 | morgen 6 | Dolly In |
