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

Fehlende Geräusche (Ersatz steht im Mix): Angelrolle mit Ratsche beim Kurbeln, dicker Gegenstand wird aus dem Wasser gerissen, heißer Asphalt wird geschaufelt und festgeklopft.
