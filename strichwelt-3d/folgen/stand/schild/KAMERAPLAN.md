# Kameraplan „schild“
Er baut heimlich ein AUTOBAHNSCHILD. Keiner MERKT es. Länge 71,6 s (Platzhalter-Stimme). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Rudi klettert am Gurt über der Autobahn, Schrift WIRD ER ERWISCHT? (2 s) | halbnah von oben, steigt mit |
| 2,3 | Schilderbrücke über dem Verkehr, Rudi winzig, Zeichen am Lkw | weit, hoch |
| 3,5 | Der Schlüssel sitzt auf der Mutter und dreht sich mit | halbnah am Steg |
| 5,8 | Drei Fahrten: Sonne, Regen, Schaf auf dem Beifahrersitz | mitfahrend, drei Größen |
| 11,1 | Verirrt auf der Wiese, dann Frage an uns | weit, fährt heran |
| 14,3 | Telefon, Strichliste füllt sich | halbnah |
| 17,7 | Warteschleife, dann Weihnachten: Mütze, Schnee, Lichterkette | ganz nah, zieht auf |
| 21,5 | Werkstatt: Rudi geht beim Malen mit, Buchstabe für Buchstabe, Dreck, fertig | weit, nah, dann zurück |
| 29,0 | Helm und Weste, dann Leiter | halbnah, tief |
| 31,3 | Das Polizeiauto hält unten | von oben über Rudi |
| 33,3 | **Rudis Gesicht, fast still** | langsam heran |
| 34,9 | Das Fenster geht runter, der Polizist lächelt, Daumen hoch | eine Fahrt an die Tür |
| 37,9 | Rudi atmet auf, Daumen hoch | halbnah |
| 38,7 | Unter dem Schild: Sommer, Herbst, Schnee, Autos biegen ab | weit, langsam heran |
| 41,3 | Im Wagen, keiner merkt etwas, dann Frühling am Schild | mitfahrend, weit |
| 46,1 | Der Freund plaudert, daneben die Presse | halbweit |
| 48,1 | Zeitung SCHILD IST FALSCH! | nah |
| 49,1 | Rudi guckt links und rechts am Baum vorbei, zwei Männer vom Amt | weit |
| 52,7 | Sie messen unter dem Schild, dann flüstern sie | weit, dann nah |
| 54,4 | Rudi schwitzt | nah |
| 55,5 | Los Angeles: acht Nester, der Bart wächst mit | halbnah, zieht auf |
| 60,3 | Der Chef, Handschlag, Schild in Rudis Augen | weit, heran, ganz nah |
| 64,4 | Rudi fährt los, schaut stolz hoch, sein Schild über ihm | mitfahrend heran, tief |
| 68,8 | Rückspiegel: sein Schild wird kleiner, rechts gleitet die Ausfahrt vorbei, das Lächeln fällt | innen |

**Zusätzliche Geräusche** (`ton/zusatz/`, aus Claude-AI `zentrale/sounds`, nie ins Repo):
110-freizeichen, alltag-autohupe_kurz, alltag-funk, alltag-gefieder, alltag-laub_rascheln, alltag-leiter_klappert, alltag-massband, alltag-pinsel_tupft_fell, alltag-schaf_bloekt, alltag-scheibenwischer, alltag-seil_spannt, alltag-stuhl_lehnt, alltag-vogel_piep, alltag-waehlscheibe, alltag-werkzeugkasten, effekt-drehleiter, effekt-eisenriegel_1, effekt-haspel_knarrt, effekt-haspel_surrt, effekt-plopp, effekt-whoosh_sanft, effekt-wisch_schnell, mensch-erschrecken_mann_2, mensch-haende_abklopfen, mensch-hauch, mensch-herzschlag_laut, mensch-mann_lacht_tief, mensch-mann_mhm, mensch-mann_pfeift_unschuldig, mensch-pfeifen_melodie, mensch-schlucken, mensch-tuscheln, musik-fanfare, musik-froehlich_ukulele, musik-schallplatte_tanzmusik, musik-schleich, musik-spannung_2, musik-spiel_energie, musik-tuba, musik-verspielt_1, musik-verspielt_2, reel-bass_einschlag, reel-bumm_witz, reel-falsch, reel-metall_anstieg, reel-richtig

**Schritte nach der echten Stimme:** `neue_folge.sh schild ton` nur für Wortzeiten, dann in `src` `python3 schild_untertitel.py`, in `ton` die Geräusche holen und `python3 schild_ton.py`, dann Vorschau und Endrender. Titelbild, in `src`: `Q=lang=de W=1080 node render.js schild_titel ORDNER 30 31` (ergibt `f_00030.jpg`, 1080 mal 1920)

Neu am 2.1. eingebaut (nur gemessen, beim fertigen Film einmal anhören): alltag-autofenster_elektrisch, alltag-ratsche_schraube.
