# liveshow: Du willst nur einen Job. Plötzlich bist du live im TV

Vorbild: Ich-Perspektive (Kamera = Zuschauer) | Muster: Verwechslung, jede Notlüge wird größer, am Ende A oder B | neu: ganzes Fernsehstudio, Fahrt am eigenen Arm, Dinge kommen bis vor die Augen

Zwei Orte, zwei Wechsel (Blinzeln bei „Fünf Minuten“, roter Vorhang streift vor „Licht an!“). Rund 75 s. Augenhöhe sitzend 1,2 m, stehend 1,56 m, Bildwinkel 51 bis 86 Grad. Alles hängt an Wörtern (`plan.an`). Peter ist nie zu sehen: nur Hände, Ärmel, Knie, Jacke, Schatten.

| Satz | Blick | Wer, was | Ton |
|---|---|---|---|
| 1 | nah auf die Leiterin, dann über die Gesichter | zählt mit Fingern drei, zwei, tritt weg; der Moderator rollt heran, Dino und Kameraleute schauen | Funk, Klicks, Bumm |
| 2 | Zauberer und Uhr, hinunter auf die Mappe, Lampe, Jackentasche | Lampe flackert, ein Tipp mit der Hand, sie brennt; Schraubenschlüssel in der Tasche | Ticken, Knistern, Werkzeug |
| 3 | den Flur entlang | Leiterin rennt, bremst, fragt, 1,1 s Blick; wir nicken; sie grinst und packt den Arm | Schritte, Sohlen, Klaps |
| 4 | gezogen durch Flur und Lager | Puderquaste groß auf die Nase (Blinzeln, Wolke, Niesen als Ruck), Mikrofon an den eigenen Kragen, Gesicht des Tontechnikers dabei, Dino winkt, Vorhang | treibend, Tupfen, Klammer |
| 5 | dunkles Studio, Lampen gehen an | Moderator stellt vor, Namensband; Schlüssel aus der Tasche auf den Tisch; alle starren | Schalter, Gong, Stahl auf Holz |
| 6 | Tisch, rote Kamera, Moderator immer enger, Ausgang, Gesicht füllt das Bild | Daumen reibt am Schlüssel, Wasser zittert im Herzschlag; stärkster Moment: 3,3 s ohne Worte, Leiterin am Ausgang mit Daumen hoch | nur Summen und Herzschlag |
| 7 | Moderator, hoch zur Regie | er lehnt sich beeindruckt zurück, schreibt Zeile um Zeile, hinter Glas schreiben alle mit; Frage, 1,1 s Blick | Kritzeln, Tuscheln |
| 8 | Schlüssel greifen, damit reden, Bildschirme rechts | acht Bilder füllen das Bild: das Land packt | Kofferrollen |
| 9 | schneller Blick zur Tür | die Tür ruckt, fliegt auf, der Professor stürzt im selben Moment herein und stolpert über das Kabel, Zettel fliegen, er zeigt auf uns, alle drehen sich um, 1,5 s | Türkrach, Papier, Keuchen |
| 10 | Tisch, Hände an der Kante, hoch zur Wand, zurück | Schlüssel klappert und hüpft, Ausbruch, alle starren, Frage; beide rücken näher, bei A Blick zum Professor, bei B zum Moderator, Staub, schwingende Lampen; A und B auf der Wand; Ende | Grollen, Explosion, Herzschlag, Gong |

Kanalzeichen dreimal: Klemmbrett der Leiterin (0 bis 2,8 s), Kiste neben dem Dino (etwa 23 s), Schild unter dem Regiefenster (etwa 44 bis 46 s). Sonst ausgeblendet.

Untertitel: eine Höhe (71 %). Stimme: Platzhalter. Nach echter Aufnahme: `python3 liveshow_ton.py` (in ton), dann ablegen und rendern. Die Pausen nach den Fragen stehen als `pause` in `liveshow.text.json` (Sätze geteilt, Wortlaut gleich).

## Zusatzgeräusche (Claude-AI, zentrale/sounds, Quelle ElevenLabs; Dateien liegen nicht in diesem Repo)
mensch-herzschlag_laut, raum-trafo_brummen, effekt-beben, effekt-explosion_riesig, alltag-geschirr_bebt, alltag-gluehbirnen_klirren, alltag-schuh_bremst, alltag-stift_schreibt, alltag-pinsel_tupft_fell, mensch-niesen, mensch-hauch, alltag-klettverschluss, alltag-hebelschalter, effekt-leuchten, alltag-viele_koffer_rollen, mensch-alle_rennen_raus, effekt-tuerkrach, alltag-papier_schwer, mensch-held_atem, raum-menge_murmelt, alltag-amb_flur, alltag-werkzeugkasten, alltag-stoff_jacke_2, alltag-stoff_jacke_3, effekt-klaps_stoff, alltag-funk, mensch-tuscheln, reel-metall_anstieg, reel-bass_einschlag, reel-bumm_witz, reel-klang_anstieg_am
Vor dem Mischen in einen Ordner laden und `LIVESHOW_SOUNDS=ORDNER` setzen.

## Kamera je Einstellung (Regel 31)
Die Kamera steht nie still und nutzt nur die 12 Bewegungen. Zeiten mit Platzhalter-Stimme. Quelle: `src/liveshow.kamera12.json`. Wo oben eine andere Bewegung steht, gilt diese Liste.

Der ganze Film ist ein POV: Der Kopf wiegt sich immer weich und lehnt sich vor, wenn das Bild enger wird. Kein Ruckeln bei Stößen.
