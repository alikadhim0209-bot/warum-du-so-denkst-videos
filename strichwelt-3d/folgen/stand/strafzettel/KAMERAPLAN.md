# Kameraplan „strafzettel“
Er LACHT über den Strafzettel. Dann sieht er die ZAHL. Länge 73 s (Platzhalter-Stimme). Alles hängt an den Wörtern, mit der echten Stimme verschiebt sich das Bild von selbst.

| Zeit | Bild | Kamera |
|---|---|---|
| 0,0 | Henrik küsst den Strafzettel und lacht, goldener Wagen dahinter. Schrift WIE VIEL?! (2 s) | halbnah, langsam heran |
| 3,0 | Er zeigt seinen Fächer aus Strafzetteln | nah |
| 4,2 | Er dreht den zweiten Zettel um, bei 5,2 friert das Lachen ein, ein Auge zuckt dreimal (die Zahl bleibt geheim) | ganz nah |
| 6,1 | Wohnzimmer voller gerahmter Strafzettel, Hand in der Sofaritze, 50 € | weit, dann nah |
| 11,3 | Der goldene Wagen schießt aus der Garage an uns vorbei, Henrik lacht am Steuer | Schwenk mit dem Wagen |
| 13,5 | Finnland: See, Birken, rotes Holzhaus, der Wagen rast durch | hoch aus der Luft |
| 15,0 | Henrik am Steuer, Tempolinien | neben der Tür, mitfahrend |
| 16,8 | Anzeige 82 neben seinem Lachen | innen |
| 17,9 | Henrik lacht hinter der Scheibe, im Wagen leuchtet 82, das Schild 50 rauscht vorbei | von vorn, mitfahrend |
| 19,7 | Der Elch nimmt Anlauf, springt, landet im Gras | seitlich, schwenkt mit |
| 21,7 | Empörtes Elchgesicht | ganz nah |
| 22,8 | Aino mit der Kelle, der Wagen kommt mit Staub zum Stehen | halbweit |
| 24,8 | Ihr ruhiges Gesicht | nah |
| 26,4 | Henrik wedelt mit dem Fünfziger, dann beide im Bild | Fenster, halbweit |
| 29,6 | „Was verdienen Sie denn?“, Block und Stift in der Hand | langsam heran auf ihr Gesicht |
| 31,7 | Sein Grinsen wird breit | Gegenschnitt, nah |
| 32,6 | Henrik wirft sich in die Brust | halbnah |
| 34,2 | Villa, Jacht, zweite Jacht klappen auf ihr Wort hoch und wippen nach | weit, Stoß bei jedem Aufschlag |
| 37,3 | Aino schreibt „2. Jacht“, der Stift berührt das Papier | über ihre Hand |
| 39,2 | Der Drucker rattert, der Streifen läuft über die Haube | halbnah, dann tief an der Haube |
| 42,0 | Henrik liest, das Grinsen wird zweimal kleiner | langsam ganz heran |
| 46,2 | **121.000 €** schlägt Ziffer für Ziffer ein, der Wagen federt, Vögel fliegen auf, die Brille fällt | von vorn über die Haube |
| 49,1 | Die Zeit steht 1,45 s, die Kamera fährt um Henrik, dann fällt die Brille auf die Haube | Fahrt zur Seite |
| 51,4 | Aino erklärt | nah |
| 53,1 | Henrik schrumpft neben ihr in vier Stufen auf halbe Größe, die Schultern sinken | beide im Bild |
| 55,8 | Zwei Finger für zwei Jachten, der Abschleppwagen zieht eine Jacht vorbei | halbweit, dann nah |
| 59,1 | Henrik zeigt fassungslos auf die Zahl | schräg über die Haube |
| 60,8 | Zusteller im Schnee wirft die Zeitung auf die Matte (ohne Namen, ohne echtes Gesicht) | von der Haustür |
| 64,6 | Henrik hängt den Zettel im Goldrahmen auf | halbnah |
| 67,6 | Der goldene Wagen schleicht, dahinter Elch, Fahrrad, Traktor und Autos | weit von vorn |
| 69,2 | Anzeige 30 | innen wie bei 82 |
| 70,3 | Der Elch hupt im Kleinwagen | nah |
| 71,7 | Henriks Gesicht, darüber der Elch, Schluss | durch die Frontscheibe |

Wasserzeichen `@alis.clips_22` mit `22`: Kennzeichen des goldenen Wagens (ab Bild 1 und bei 30 s), Kopf des Papierstreifens (46 bis 52 s).

Pausen: in `strafzettel.text.json` steht `pause` 0,75 s nach Satz 6 und 2,3 s nach Satz 7 (Stille vor der Zahl, Zeit für die Zahl). Der Text ist unverändert. Mit der echten Stimme die Pausen beibehalten.

Stimme: Platzhalter. Nach echter Aufnahme: `python3 strafzettel_untertitel.py` (in src, Lage der Untertitel), `python3 strafzettel_ton.py` (in ton), dann ablegen und rendern.

Ton: `ton/strafzettel_ton.py`. Geräusche aus Claude-AI `zentrale/sounds` (alle ElevenLabs, nur im Mix, nicht im Repo):
alltag-auto_vorbei, alltag-autohupe_kurz, alltag-autohupe_lang, alltag-fahrradklingel, alltag-kuh_schnaubt, alltag-laub_rascheln, alltag-lochzange, alltag-papier_leicht, alltag-papier_schieben, alltag-platte_schieben, alltag-schein, alltag-sportwagen_kommt, alltag-stift_schreibt, alltag-tasse_laut, alltag-tauben_auf, alltag-telegraf_tickt, alltag-tuer_faellt_um, effekt-creak, effekt-flap, effekt-landung, effekt-skid, effekt-wucht, jeder-geld_ist_da, mensch-erschrecken_mann, mensch-erschrecken_mann_2, mensch-herzschlag_laut, mensch-kuss, mensch-lachen_leise_mann, mensch-lachen_leise_mann_2, mensch-mann_lacht_tief, mensch-schlucken, mensch-schnauben_wut, musik-froehlich_ukulele, musik-schleich, musik-spannung_2, raum-meer_moewen, reel-bass_einschlag, reel-bumm_witz, reel-falsch, reel-metall_anstieg. Die übrigen kommen aus `ton/sounds`.

Hände: `griff()` in `strafzettel_hilfe.js` legt vier Finger hinter das Papier und den Daumen davor (Zettel, Fächer, Schein, Block), `stiftGriff()` hält den Stift.

Neu am 2.1. eingebaut (nur gemessen, beim fertigen Film einmal anhören): alltag-bondrucker_klein, alltag-elch_roehrt, alltag-brille_auf_blech, alltag-schritte_schnee, alltag-traktor.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/strafzettel.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

| Zeit | Einstellung | Bewegung |
|---|---|---|
| 0,0–3,0 | haken 1 | Dolly In |
| 3,0–4,2 | haken 2 | Side Tracking |
| 4,2–6,1 | haken 3 | Backward Orbit |
| 6,1–7,8 | reich 1 | Dolly In |
| 7,8–11,3 | reich 2 | Backward Orbit |
| 11,3–13,4 | garage 1 | Dolly In |
| 13,4–15,0 | fahrt 1 | Drone |
| 15,0–16,8 | fahrt 2 | Side Tracking |
| 16,8–17,9 | fahrt 3 | Backward Tracking |
| 17,9–19,7 | fahrt 4 | Backward Tracking |
| 19,7–21,7 | fahrt 5 | Side Tracking |
| 21,7–22,8 | fahrt 6 | Dolly In |
| 22,8–24,8 | halt 1 | Backward Orbit |
| 24,8–25,9 | halt 2 | Dolly In |
| 25,9–28,6 | halt 3 | Vertical Arc |
| 28,6–29,6 | halt 4 | Dolly In |
| 29,6–31,7 | angeben 1 | Dolly In |
| 31,7–32,6 | angeben 2 | Side Tracking |
| 32,6–34,2 | angeben 3 | Dolly In |
| 34,2–37,3 | angeben 4 | Crane Down |
| 37,3–39,2 | angeben 5 | Dolly In |
| 39,2–41,0 | zahl 1 | Backward Orbit |
| 41,0–42,0 | zahl 2 | Vertical Arc |
| 42,0–43,0 | zahl 3 | Backward Orbit |
| 43,0–46,2 | zahl 4 | Dolly In |
| 46,2–51,4 | zahl 5 | Dolly In |
| 51,4–53,1 | antwort 1 | Dolly In |
| 53,1–55,8 | antwort 2 | Dolly In |
| 55,8–57,6 | antwort 3 | Crane Down |
| 57,6–59,1 | antwort 4 | Dolly In |
| 59,1–60,8 | diese 1 | Vertical Arc |
| 60,8–64,6 | wahrheit 1 | Dolly In |
| 64,6–67,6 | rahmen 1 | Vertical Arc |
| 67,6–69,2 | schluss 1 | Backward Tracking |
| 69,2–70,3 | schluss 2 | Backward Tracking |
| 70,3–71,7 | schluss 3 | Backward Tracking |
| 71,7–73,1 | schluss 4 | Backward Tracking |
