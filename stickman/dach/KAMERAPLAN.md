# Kameraplan „Auto auf dem Uni-Dach" (1080 x 1920, 30 Bilder/s, 66,12 s, @alis.clips_22)

24 Einstellungen. Jede hat genau eine weiche Bewegung, bei jedem Schnitt wechselt die Bildgröße, alle Grenzen hängen an Wörtern (`plan.an` / `plan.ende`, gesammelt in `zeiten(plan)`), nie an festen Sekunden. Die Liste `schnitte(plan)` in `src/dach.js` hat dieselben Namen und Grenzen. **Fertig gebaut sind nur drei Lagen:** das Bild am Ende der Rückwärtsfahrt in Nr. 1, Nr. 8 und Nr. 23. Alle anderen zeigen als Platzhalter die Totale mit richtigem Zustand von Auto, Mütze, Taube und Tageszeit.

Größen: G = ganz groß (Kopf oder Gegenstand), N = nah (Brust), H = halb, T = total, W = Welt.

| Nr | Name | beginnt mit | ca. s | Größe | die eine Bewegung | was man sieht | Zeichen |
|---|---|---|---|---|---|---|---|
| 1 | herausschuss | 0 | 0,0–3,1 | H → T | rückwärts durch das Auto hinaus | **Weltmoment 1.** Der Dekan schießt mit hochgerissenen Armen aus dem Fenster, Papiere wirbeln. Siehe unten | **Pflichtstelle 1**, rechte Autoseite |
| 2 | platz | `an('Auf dem Dach')` | 3,1–5,6 | W, von unten | Kran steil hoch | Köpfe auf dem Platz kippen in den Nacken, ein Hut rutscht. Oben hängt das Auto klein auf dem First, die Taube fliegt hinein | – |
| 3 | reihum | `an('Wer war das?')` | 5,6–7,4 | N | seitlich an der Reihe entlang | Polizist, Herr und Dame zeigen reihum aufeinander, die Reporterin springt mit der Kamera dazwischen | – |
| 4 | fensterzu | `an('Niemand weiß es')` | 7,4–11,0 | H → G | langsam auf den Fensterspalt zu | Dekan streng, Handflächen offen, knallt das Fenster zu. Die Taube landet auf der Hupe. Im Spalt erscheint ein Auge | – |
| 5 | muede | `an('Warum sind die zwei')` | 11,0–14,7 | N | sanftes Heran | Studentenfenster: Student 1 grinst viel zu brav, der Rothaarige schläft mit der Stirn an der Scheibe ein | – |
| 6 | ohnein | `an('Oh nein')` | 14,7–18,6 | G → H → G | Reißschwenk zur Mütze und zurück | Er greift sich an den Kopf: nichts da. Schwenk auf die orange Mütze auf dem Autodach, zurück auf vier riesige Augen | – |
| 7 | leiter | `an('Polizei!')` | 18,6–20,2 | W | mit der Leiterspitze senkrecht hoch | **Weltmoment 2.** Die Leiter schießt vom Platz an den Fenstern vorbei bis zur Dachkante, der Feuerwehrmann klammert daran | – |
| 8 | zerren | `ende('Feuerwehr!')` + 0,3 | 20,2–24,8 | T | langsamer Bogen nach oben links | **Weltmoment 3.** Er zerrt am Auto, die Taube drückt die Hupe, am Fenster zwei Gesichter, tief unten die Menge. Bei „Runter" hebt die Mütze ab | Autoseite, klein bis mittel |
| 9 | muetzenflug | `an('kommt nur')` | 24,8–26,5 | N | mit der Mütze nach links mitfliegen | Die Mütze segelt an der Linse entlang, der Feuerwehrmann greift daneben | – |
| 10 | gelandet | `ende('nur die Mütze.')` + 0,43 | 26,5–28,7 | G | mit dem Aufprall leicht einsinken | Stumm: Die Mütze sitzt dem Dekan auf dem Kopf, Schirm nach hinten. Nur die Brauen gehen hoch | – |
| 11 | bogenflug | `an('Das Auto stand')` | 28,7–33,7 | W | Flug im Bogen um das Auto | **Weltmoment 4.** Vom Dekanfenster um das Auto zum Studentenfenster, die Stadt tief darunter | **Pflichtstelle 2**, rechte Autoseite |
| 12 | durchsauto | `an('Der Dekan schaut')` | 33,7–37,2 | G → N | Schuss durch das Auto | **Weltmoment 5.** Von den Augen des Dekans durch beide Autofenster zu den zwei Studenten. Er steckt die Mütze in den Talar | – |
| 13 | ahnt | `an('Er ahnt')` | 37,2–40,1 | H | langsam heran | Turmzimmer: Ärmel vor dem Mund, Schultern beben, der Papierstapel hüpft. Man hält es für Wut. Gleiche Lage wie Nr. 23 | Schild leer |
| 14 | raffer | `an('Drei Tage')` | 40,1–43,5 | W | ruhiger Schwenk mit der Sonne | **Weltmoment 6.** Zeitraffer: Sonne und Mond ziehen dreimal über das Dach, Schatten wandern, drei Kreidestriche, die Taube schläft auf dem Helm | – |
| 15 | koffer | `an('Fliegen sie')` | 43,5–47,3 | N | Zurückweichen | Student 1 packt panisch, der Rothaarige schläft auf dem Kofferdeckel | – |
| 16 | schritte | `an('Nachts')` | 47,3–49,9 | G | am Boden zur Tür kriechen | Lichtstreifen unter der Tür, das Wasserglas zittert bei jedem Schritt | – |
| 17 | kissen | `ende('auf der Treppe!')` + 0,4 | 49,9–52,5 | H | kleines Heran | Stumm: Ein Schatten bleibt im Lichtstreifen stehen, beide halten Kissen wie Schilde | – |
| 18 | tuerauf | `an('Keiner da?')` − 2,4 | 52,5–54,9 | T | dem Kissen nach, bis vor die offene Tür | Stumm: Tür auf, das Kissen fliegt in den leeren Flur. Die Kiste ist nicht zu sehen | – |
| 19 | keinerda | `an('Keiner da?')` | 54,9–56,5 | N | seitlich am Rahmen vorbei | Zwei Köpfe schieben sich übereinander um den Türrahmen, eine Feder sinkt | – |
| 20 | kiste | `an('Nur eine Kiste.')` | 56,5–58,1 | T | Absinken zum Boden | Eine Holzkiste mit rotem Tuch im Lichtkegel | – |
| 21 | ausderkiste | `ende('Nur eine Kiste.')` + 0,5 | 58,1–60,2 | G, von unten | leichtes Aufsteigen im Stroh | **Weltmoment 7, klein.** Blick aus der Kiste nach oben: Das Tuch wird weggezogen, zwei Gesichter beugen sich herein | – |
| 22 | champagner | `an('Champagner!')` | 60,2–61,2 | H | kurzer Stoß heran | Verschlossene grüne Flaschen im Stroh, ohne Etikett. Die mittlere trägt die orange Mütze | – |
| 23 | glueckwunsch | `an('Glückwunsch')` | 61,2–62,8 | N | sanft heran | **Stärkster Moment.** Der Ärmel sinkt, darunter ein riesiges Lachen. Der Stapel hüpft, das Auto steht im Mondlicht | **Pflichtstelle 3**, Messingschild am Pult |
| 24 | draussen | `an('Draußen sagt')` | 62,8–66,1 | H → T | dieselbe Fahrt wie Nr. 1 | Vierter Morgen: Der Dekan ist wieder streng, nur der Mundwinkel zuckt. Bei „war!" reißt er die Arme hoch | nur klein |

Die vorgezogenen Grenzen (−0,08 s vor dem Wort, bei Nr. 23 −0,056 s) stehen in `schnitte(plan)`.

## Steigerung

| Zeit | was dazukommt |
|---|---|
| 0 s | Ein Auto auf dem Dach |
| 14,7 s | Die Mütze verrät die Täter |
| 24,3 s | Die Mütze kommt herunter, ausgerechnet zum Dekan |
| 33,7 s | Er schaut genau zu ihnen |
| 47,3 s | Nachts Schritte vor der Tür |
| 60,2 s | Champagner, dann das Lachen |

## Rückwärtsfahrt (Nr. 1)

- Bild 0 soll sofort alles zeigen: Dekan, Papiere, Auto groß, winzige Straße, Schild. Das ist Testbild A.
- **Noch zu entscheiden:** Das Drehbuch beginnt im Wagen am Lenkrad. Dann wäre das Auto in Bild 0 nicht von außen zu sehen. Vorschlag: Bild 0 und die ersten rund 0,5 s bleiben die Lage von Testbild A, dann stürzt die Kamera durch die Seitenöffnung hinein und auf der anderen Seite rückwärts hinaus. Auf „Auto!" steht wieder die Lage von A.
- Die Kabine hat keine Scheiben. Seitenöffnungen im Maß des Autos: z 0,02 bis 0,54, y 1,12 bis 1,66. Die Kamera fährt durch die Mitte (z 0,28, y 1,39), mindestens 0,15 Abstand zum Lenkrad.
- Schild „Wer parkt da oben?" bis 1,9 s, oben (Mitte bei y 168), nie über Gesicht oder Untertitel.

## Zeichen: die drei Pflichtstellen

1. **Nr. 1, erste fünf Sekunden:** rechte Autoseite, in der Lage von Testbild A ganz frei und rund 270 px breit.
2. **Nr. 11, Filmmitte (33,1 s):** im letzten Teil des Bogens gleitet die Kamera an der rechten Autoseite entlang, das Schild mindestens 1 s lang ganz frei und mindestens 400 px breit. Kein Kopf in derselben Bildhälfte.
3. **Nr. 23, stärkste Szene:** Messingschild an der Pultfront, unter dem Untertitel, rund 480 px breit.

Sonst klein oder gar nicht. Bei nahen Einstellungen mit angeschnittenem Auto `new Auto(o, { schrift: false })`. In Nr. 13 bleibt das Messingschild leer, damit Nr. 23 neu wirkt.

## Auflösung und Ende

Von „Champagner!" (60,3 s) bis zum Schluss sind es 5,8 s, also unter der Grenze von 6 s. Das Bild steht nie. Nr. 24 benutzt Kamera, Dekan und Auto aus Nr. 1; in den letzten Bildern gehen die Arme so weit hoch wie in Bild 0, und die Papiere fliegen los. Bewusster Unterschied: Die Mütze liegt am Ende nicht mehr auf dem Autodach. Beim Neustart ist sie wieder da.

## Regeln für jede Einstellung

- Untertitel stehen bei y 1310 bis 1395. In diesem Streifen kein Gesicht, keine Hand, kein Zeichen.
- Die Kamera fährt nie durch Wände, Türblätter, Fensterflügel oder Köpfe.
- **Nie zeigen oder andeuten, wie das Auto hinaufkam:** keine Seile, Bretter, Pläne, Werkzeuge bei den Studenten.
- Alle Köpfe weiß, auch Nebenfiguren. Unterschied über Haar, Kleidung, Größe. Hände weiß mit schwarzem Rand.
- Dekan: nie Hut (Ausnahme: die Mütze in Nr. 10), nie Bart, kein religiöses Zeichen. Sein Lachen wird vor Nr. 23 nie eindeutig gezeigt.
- Mütze: Dach bis 24,2 s, Luft, Kopf des Dekans, Hand, Talar ab Nr. 12, Flasche ab Nr. 20. Nie an zwei Orten. Kommt aus `zustand(t, plan)`.
- Niemand trinkt, keine Flasche wird geöffnet, kein Etikett. Keine Marke am Auto. Keine Namen, keine Zahl im Bild außer der 22.
- Höhe spürbar machen: in jeder Außeneinstellung Dunst, winzige Menschen oder wehender Stoff.
- Das Auto wippt immer leicht (rund 2,6 s je Schwingung), Stöße klingen ab. Es rutscht nie.
- Alles folgt nur aus t.

## Nachtrag nach Durchsicht der Testbilder (gilt vor dem Plan oben)

- Nr. 1: kein Flug durch das Auto. Bild 0 ist die Lage von Testbild A, dann EIN weicher Zug rückwärts und hoch, bis auf „Auto!" die Straße tief unten klar zu sehen ist. Untertitel und Hook-Schild frei von Händen; Papiere nicht am Arm geballt.
- Nr. 8: man muss sehen, dass der Feuerwehrmann das Auto mit beiden Händen gepackt hat. Helm rutscht ihm über die Augen. Autoseite ohne Zeichen.
- Nr. 23: Kopf und Hände so weiß wie sonst, Lampe nur als warmer Rand. Lichtfleck auf dem Pult schwächer. Hand frei vom Lampenschirm.
- Mütze auf dem Autodach in Nr. 1 etwas kleiner und weiter hinten, erst in Nr. 6 wird sie wichtig.

## Vorgaben vom Büro (31.12., Bau frei nach KIPPT)

- **Kanal ist Ali.Clips:** überall @alis.clips_22 mit 22 (Autoseite, Messingschild, Vorschaubild).
- Nr. 1: Dekan weiter nach rechts oder Auto etwas kleiner. Er ist der Witz, darf nicht klein am Rand stehen.
- Nr. 8: Hupe und Taube klar trennen: man sieht, dass die Taube auf die Hupe drückt (jetzt wirkt die Hupe wie ein Schnabel).
- Nr. 13: Lachen darf man noch nicht erkennen; bebende Schultern müssen auch nach Wut aussehen.
- Nr. 16 bis 18: zusammen rund 7,5 s fast ohne Text. Mit Ton tragen (Schritte, Glas, Stille), nicht länger werden lassen.

## Offen für die Endfassung (nach Ansicht der ganzen Vorschau)

- 31,6 bis 32,8 s: Das Auto mit dem Zeichen füllt rund 1,2 s fast allein das Bild. Kürzer, oder die Taube läuft am Rand vorbei.
- 13,3 bis 14,6 s: ruhigste Stelle, der Rothaarige könnte noch einmal kurz einnicken.

## Bild frei (Büro, 31.12.). Wünsche für die Endfassung, NOCH NICHT gebaut

1. Nr. 21 (58 bis 60 s): Die vier Hände sind riesig, unten gerade abgeschnitten, sehen wie Füße aus. Kleiner, Finger greifen über den Kistenrand.
2. Nr. 11 (32 s): Auto-Seite kürzer; am besten fährt der Dekan mit verschränkten Armen noch mit ins Bild.
3. Nr. 5 (11 bis 14 s): drei fast gleiche Bilder. Einer nickt ein, der Kopf fällt in die Blumen, der andere stupst ihn hoch.
4. Nr. 14 (rund 40 s, Büro nennt 38 bis 40 s): Übergang von Tag zu Nacht ist oben ein grauer, unsauberer Fleck. Klarer Wechsel, Sonne und Mond ziehen schnell durch.
5. Nr. 24 Ende: Mütze wieder aufs Auto. Die Taube bringt sie zurück und lässt sie fallen. Macht den Neustart sauber und ist die kleine Pointe. Klang dazu.
6. In der fertigen Mischung Hupe, Ächzen und Jubel prüfen; Ali hört sie beim fertigen Film.

Ruht, bis die Stimme Enno da ist.

Hinweis: src/figur_kopf.js ist die eigene Kopf-Datei dieser Folge (neuer Mund), sie gilt vor der im Ordner baukasten. ton/mischen.py und ton/sammlung.py ebenso.
