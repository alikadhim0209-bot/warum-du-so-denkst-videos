# Kameraplan „gartenstuhl“
Ein GARTENSTUHL, 42 Ballons. Dann funkt ein PILOT. Länge 71,4 s (Platzhalter-Stimme), 29 harte Schnitte (24 je Minute). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Horst im Stuhl winkt mit dem Käsebrot, hinter ihm gleitet das Flugzeug vorbei, in jedem Fenster ein Gesicht. Schrift WIE KOMMT ER DA HOCH? (2 s) | halbnah, langsam heran |
| 1,9 | Pilot mit Kopfhörer und offenem Mund, Copilotin zeigt | heran ans Cockpit |
| 4,1 | Stuhl neben dem Flugzeug über dem Wolkenmeer | weit, von oben, zurück |
| 5,9 | Er beißt ab, die Gesichter ziehen vorbei | nah, heran |
| 7,4 / 9,3 | Zwei Sprünge vor dem Zaun, dahinter spritzt Wasser; dann von der Nachbarseite drei Sprünge: Haare, Augen, ganzes Gesicht, das Platschen kommt jedes Mal zu spät | am Zaun entlang, dann von der anderen Seite |
| 11,1 / 13,9 | Der Plan auf der Kreidetafel, Achselzucken | halbweit, nah |
| 14,8 | Ballon an der Gasflasche | halbweit |
| 17,2 | Zehn, zwanzig, zweiundvierzig, der Stuhl hebt ab | eine Rückfahrt, wächst mit den Ballons |
| 19,5 | Inge mit Kochlöffel am Fenster | Fahrt ans Fenster |
| 21,3 | „Bist du zum Mittag zurück?“ über Horsts Schulter, der Stuhl zerrt schon, „Klar!“ | über die Schulter, langsam heran |
| 23,7 | Daumen hoch, dann am Seil hinunter bis zum Pflock, Waldi kommt | eine Fahrt nach unten |
| 26,9 | Waldi kaut, eine Faser nach der anderen reißt | tief, nah |
| 28,9 | **Aufstieg, 7,8 s ohne Schnitt:** Riss, Stuhl pendelt, Dach, Kirchturm mit Uhr und Küster, Möwen, Horst schaut den Pantoffeln nach, sie fallen, er hat nur noch Socken | fliegt mit, im Bogen um ihn |
| 36,7 / 38,6 | **Stärkster Moment (5,6 s):** winzig über dem Wolkenmeer, darunter die runde Erde; dann beißt er ab, Eis splittert, volle Backen; der Bissen fehlt bis zum Schluss | weit, dann Bogen bis nah |
| 42,3 | Grillgabel | halbnah, tief |
| 43,7 | Peng, Peng: Spitze trifft den Ballon, Ruck, Fetzen; das Brot liegt auf dem Schoß | halbweit, sackt mit |
| 46,1 / 48,3 | Abwärts, weitere Ballons platzen (25 bleiben), die Gabel rutscht und fällt | fällt mit, dann von oben |
| 49,4 | Echt: Amerika (3,8 s), ein anderer Mann, helle Wetterballons, Leute auf den Dächern | Kran, heran |
| 53,2 | Eine alte Zeitungsseite flattert ihm im Sinken entgegen, er fängt sie, liest, schaut auf den Stuhl, dann zu uns | sinkt mit, heran |
| 56,8 / 58,4 | Er sinkt, sinkt, platsch | von unten, dann Poolrand |
| 60,7 | Der Pool, Senioren mit Schwimmringen | Kran hinunter |
| 62,8 | Polizei und Fernsehen rennen, der Kameramann stolpert | fährt vor ihnen her |
| 65,1 / 66,7 | Mikrofon, Horst überlegt | halbweit, nah |
| 68,1 | Wie Bild 1: gleicher Blick, gleiches Brot, hinter ihm wieder staunende Gesichter | langsam zurück |

Wasserzeichen `@alis.clips_22` dreimal: lila Ballon (0 s), Gasflasche (15 s), Schild am Pool (61 s).
Ballons: 42 Stück, vorab in `bau()` mit fester Simulation gerechnet (`gartenstuhl_ballon.js`), jeder mit eigener Schnur, sie schieben sich gegenseitig weg.
Alles nur aus `t` berechnet. Ein Garten und ein Himmel für alle Szenen (`gartenstuhl_garten.js`, `gartenstuhl_himmel.js`).

## Geräusche
Nur ElevenLabs-Aufnahmen. Aus `ton/sounds` laut `gartenstuhl_ton.py`. Zusätzlich aus Claude-AI `zentrale/sounds` (Zweig `claude/bold-cerf-z1u105`) nach `ton/zusatz/`, kommt nicht ins Repo:
alltag-funk, alltag-hund_knabbert, alltag-hund_schnuppert, alltag-hund_fiept, alltag-seil_spannt, alltag-waesche_flattert, alltag-naht_reissen, alltag-handtuch_klatsch, alltag-luftballon_quietscht_1, alltag-luftballon_quietscht_2, effekt-seil_ziehen, effekt-haspel_surrt, effekt-schnur_sirrt, effekt-schnur_reisst_fels, effekt-ueberflug, mensch-mann_mhm, mensch-familie_jubelt, reel-metall_anstieg, reel-bass_einschlag, reel-bumm_witz, reel-falsch, reel-aufmerksamkeit_ruf, raum-flugzeug_kabine, raum-meer_moewen, raum-sturmwind, raum-voegel_garten, musik-schleich, musik-froehlich_ukulele.
Neu am 2.1. eingebaut (nur gemessen, beim fertigen Film einmal anhören): alltag-ballonknall.

## Sobald die echte Stimme da ist
`neue_folge.sh gartenstuhl enno AUFNAHME.mp3`, dann in `src` `python3 gartenstuhl_untertitel.py`, dann in `ton` `python3 gartenstuhl_ton.py` (statt `neue_folge.sh gartenstuhl ton`, der Ordner `ton/zusatz/` muss gefüllt sein), dann `ablegen`. Titelbild: Szene `gartenstuhl_titel.js`.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/gartenstuhl.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–1,9 | haken 1 | Dolly In |
| 1,9–4,1 | pilot 1 | Side Tracking |
| 4,1–5,8 | weit 1 | Backward Orbit |
| 5,8–7,4 | brot 1 | Dolly In |
| 7,4–9,3 | zaun 1 | Crane Down |
| 9,3–11,1 | zaun2 1 | Dolly In |
| 11,1–13,9 | tafel 1 | Backward Orbit |
| 13,9–14,8 | mehr 1 | Dolly In |
| 14,8–17,2 | binden 1 | Vertical Arc |
| 17,2–19,4 | zahlen 1 | Backward Orbit |
| 19,4–21,3 | inge 1 | Dolly In |
| 21,3–23,6 | schulter 1 | FPV |
| 23,6–26,9 | klar 1 | Side Tracking |
| 26,9–28,8 | kaut 1 | Dolly In |
| 28,8–36,6 | aufstieg 1 | Vertical Arc |
| 36,6–38,6 | still 1 | Dolly In |
| 38,6–42,3 | kauen 1 | Dolly In |
| 42,3–43,6 | gabel 1 | Crane Down |
| 43,6–45,2 | peng 1 | Dolly In |
| 45,2–46,1 | peng 2 | Side Tracking |
| 46,1–48,3 | abwaerts 1 | Crane Down |
| 48,3–49,4 | hinterher 1 | Vertical Arc |
| 49,4–53,1 | usa 1 | Drone |
| 53,1–56,7 | blatt 1 | Dolly In |
| 56,7–58,4 | sinkt 1 | Crane Down |
| 58,4–60,6 | platsch 1 | Dolly In |
| 60,6–62,8 | pool 1 | FPV |
| 62,8–65,1 | rennen 1 | Backward Tracking |
| 65,1–66,6 | warum 1 | Dolly In |
| 66,6–68,1 | denkt 1 | Crane Down |
| 68,1–71,4 | schluss 1 | Backward Orbit |
