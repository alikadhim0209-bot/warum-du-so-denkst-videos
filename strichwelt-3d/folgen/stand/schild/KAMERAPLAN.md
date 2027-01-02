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

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/schild.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–2,3 | anfang 1 | Drone |
| 2,3–3,5 | anfang 2 | Vertical Arc |
| 3,5–4,6 | anfang 3 | Dolly In |
| 4,6–5,8 | anfang 4 | Backward Orbit |
| 5,8–8,5 | tag0 1 | Backward Tracking |
| 8,5–9,8 | tag1 1 | Backward Tracking |
| 9,8–11,1 | tag3 1 | Dolly In |
| 11,1–14,3 | nirgends 1 | Dolly In |
| 14,3–17,3 | amt 1 | Side Tracking |
| 17,3–21,4 | amt 2 | Backward Orbit |
| 21,4–23,7 | garage 1 | Dolly In |
| 23,7–25,9 | garage 2 | Side Tracking |
| 25,9–29,0 | garage 3 | Dolly In |
| 29,0–30,3 | rauf 1 | Crane Down |
| 30,3–31,2 | rauf 2 | Vertical Arc |
| 31,2–33,3 | polizei 1 | Dolly In |
| 33,3–34,9 | polizei 2 | Dolly In |
| 34,9–37,9 | polizei 3 | Dolly In |
| 37,9–38,7 | polizei 4 | Backward Orbit |
| 38,7–41,3 | zeit 1 | FPV |
| 41,3–43,6 | zeit 2 | Backward Tracking |
| 43,6–46,1 | zeit 3 | Vertical Arc |
| 46,1–48,0 | freund 1 | FPV |
| 48,0–49,1 | zeitung 1 | Dolly In |
| 49,1–52,7 | maenner 1 | Dolly In |
| 52,7–53,6 | maenner 2 | Dolly In |
| 53,6–54,4 | maenner 3 | FPV |
| 54,4–55,4 | maenner 4 | Dolly In |
| 55,4–57,4 | la 1 | Backward Orbit |
| 57,4–60,3 | la 2 | Crane Down |
| 60,3–63,5 | chef 1 | Dolly In |
| 63,5–64,4 | chef 2 | Dolly In |
| 64,4–68,0 | heim 1 | Backward Tracking |
| 68,0–68,7 | heim 2 | FPV |
| 68,7–71,6 | heim 3 | Dolly In |
