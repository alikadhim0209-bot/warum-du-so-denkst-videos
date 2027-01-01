# Kameraplan „schild“
Er baut heimlich ein AUTOBAHNSCHILD. Keiner MERKT es. Länge 71,6 s (Platzhalter-Stimme). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Rudi klettert am Gurt über der Autobahn, Schrift WIRD ER ERWISCHT? (2 s) | schräg von oben, langsam heran |
| 2,3 | Schilderbrücke über dem Verkehr, Rudi winzig, Zeichen am Lkw | weit, hoch |
| 3,5 | Der Schlüssel sitzt auf der Mutter und dreht sich mit | halbnah am Steg |
| 5,8 | Rudi verfährt sich: Sonne, Regen, Ärger, Schaf auf dem Beifahrersitz | mitfahrend, vier Größen |
| 11,1 | Verirrt auf der Wiese, dann Frage an uns | weit, dann nah |
| 14,3 | Telefon, Strichliste, Warteschleife, draußen fällt Schnee | halbnah, langsam ganz heran |
| 21,5 | Werkstatt: Pfeil malen, Buchstabe für Buchstabe, Dreck, fertig | weit, nah, halbnah, zurück |
| 29,0 | Helm, Weste, Leiter | drei kurze Bilder |
| 31,3 | Das Polizeiauto hält unten | von oben über Rudi |
| 33,3 | **Rudis Gesicht, fast still**, Zeichen an der Tafel | langsam heran |
| 34,9 | Das Fenster geht runter, Polizist lächelt, Daumen hoch | an der Tür, langsam heran |
| 37,9 | Rudi atmet auf, Daumen hoch | halbnah |
| 38,7 | Rudi sitzt unter dem Schild, die Jahreszeiten wechseln, Autos biegen ab | weit, langsam heran |
| 46,1 | Der Freund plaudert, daneben die Presse | halbweit |
| 48,1 | Zeitung SCHILD IST FALSCH! | nah |
| 49,1 | Zwei Männer vom Amt, messen, flüstern, Rudi schwitzt am Baum | weit, halbnah, nah |
| 55,5 | Los Angeles: der echte Künstler als Strichfigur, acht Nester für acht Jahre | halbnah, dann Schild |
| 60,3 | Der Chef, Handschlag | weit, dann nah |
| 64,4 | Rudi fährt los, schaut stolz hoch | mitfahrend, von vorn |
| 68,0 | Das Schild spiegelt sich in seinen Augen, zack, er fährt vorbei | ganz nah, dann hoch |
| 69,5 | Rückspiegel: das Lächeln fällt | innen, langsam heran |

**Zusätzliche Geräusche** (`ton/zusatz/`, aus Claude-AI `zentrale/sounds`, nie ins Repo):
110-freizeichen, alltag-autohupe_kurz, alltag-funk, alltag-gefieder, alltag-laub_rascheln, alltag-leiter_klappert, alltag-massband, alltag-pinsel_tupft_fell, alltag-schaf_bloekt, alltag-scheibenwischer, alltag-seil_spannt, alltag-stuhl_lehnt, alltag-vogel_piep, alltag-waehlscheibe, alltag-werkzeugkasten, effekt-drehleiter, effekt-eisenriegel_1, effekt-haspel_knarrt, effekt-haspel_surrt, effekt-plopp, effekt-whoosh_sanft, effekt-wisch_schnell, mensch-erschrecken_mann_2, mensch-haende_abklopfen, mensch-hauch, mensch-herzschlag_laut, mensch-mann_lacht_tief, mensch-mann_mhm, mensch-mann_pfeift_unschuldig, mensch-pfeifen_melodie, mensch-schlucken, mensch-tuscheln, musik-fanfare, musik-froehlich_ukulele, musik-schallplatte_tanzmusik, musik-schleich, musik-spannung_2, musik-spiel_energie, musik-tuba, musik-verspielt_1, musik-verspielt_2, reel-bass_einschlag, reel-bumm_witz, reel-falsch, reel-metall_anstieg, reel-richtig

**Schritte nach der echten Stimme:** `neue_folge.sh schild ton` nur für Wortzeiten, dann in `src` `python3 schild_untertitel.py`, in `ton` die Geräusche holen und `python3 schild_ton.py`, dann Vorschau und Endrender. Titelbild: Szene `schild_titel`, Sekunde 1.
