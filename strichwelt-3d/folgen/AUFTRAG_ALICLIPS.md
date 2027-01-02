# Auftrag: ein Stickman-Kurzfilm für Ali.Clips (ab 1.1.2027)

> **Gilt seit 2.1.2027 und geht vor allem, was unten steht:** Für die Machart zählen nur die Worte und die Videos des Auftraggebers (Claude-AI, Zweig `claude/bold-cerf-z1u105`, `zentrale/alis-regeln.md`, vor dem Drehbuch und vor dem Abgeben lesen). Keine eigenen Regeln dazuschreiben. Die Kamera steht nie still und nutzt nur die 12 Bewegungen (`zentrale/kamera.md`). Nachmessen mit `werkzeug/kamera12.py`.

Ein Chat = ein Film. KURZ steht in deinem Auftrag, das Drehbuch in `neue_geschichten/KURZ.text.json` (Text, Sprechfassung „enno“, Bildidee je Satz, geprüfte Fakten). Text nicht ändern; ist etwas falsch, den Boss fragen.

**Immer eine Geschichte, nie ein Erklärfilm** (Ali, 1.1.2027: „Mach lieber nur Geschichten, keine Erklärvideos mehr“): ein Mensch, ein Problem, eine Wendung. Der echte Kern kommt höchstens in ein, zwei Sätzen vor und bleibt Teil der Handlung: kein Lehrbild, keine Tafel, die Figuren sind auch dort im Bild oder einen Schnitt entfernt.

**Nur auf viral bauen** (Ali, 1.1.2027). Die Fünf-Punkte-Prüfung aus `zentrale/viral.md` steht im Drehbuch unter `pruefung`. Beim Bauen heißt das: Der Widerspruch ist in Bild 1 zu sehen, auch ohne Ton verständlich. Kein ruhiger Aufbau, kein Ort und kein Wetter vorher. Die Wendung bekommt das stärkste Bild. In der Fertig-Meldung eine Zeile `Vorbild: … | Muster: … | neu: …`.

## Zuerst lesen (nur das)
`KIT.md`, `REGIE.md`, `KAMERA.md` (Absatz vom 29.12. geht vor), `BEWEGUNG.md`, `PHYSIK.md`, `stand/pudding/KAMERAPLAN.md` und `stand/pudding/src/pudding_2.js` als Muster. Die `doc_*.md` nur nach Stichwort. Im Repo Claude-AI, Branch `claude/bold-cerf-z1u105` (per `gh api`): `zentrale/vorbild/stickman-kino.md`, `zentrale/lernen.md`. Ist das nicht erreichbar, weiter mit dem, was hier steht.

## Was entsteht
1080 x 1920, 30 Bilder je Sekunde, rund 70 bis 75 Sekunden, fertig gebaute Szenen mit Geräuschen und einer **halb so großen Vorschau**. Der fertige große Film wird erst gerechnet, wenn die echte Stimme da ist (die Szenen hängen an den Wörtern und wandern dann mit).
- Stimme: nur ElevenLabs, und die gibt es gerade nicht. Zum Bauen den Platzhalter nehmen: `cd arbeit/KURZ/ton && python3 stimme_ersatz.py ../src/KURZ.text.json --ziel 72` (braucht `espeak-ng`, mit apt-get). **Nie ein Video mit dem Platzhalter als fertig melden.** Nichts kaufen, keine andere Stimme.
- Geräusche und Musik: nur aus `ton/sounds/`, dazu passende aus `film3d/` (dort auch alles ElevenLabs). Was fehlt, als Liste melden, nichts erzeugen.

## Bild
- Flache Strichfiguren in einer sehr detailreichen 3D-Welt, Schatten auf Boden und Dingen, warmes Seitenlicht, Dunst in der Ferne. Eine kräftige Farbe nur für das wichtigste Ding.
- 17 bis 21 Einstellungen je Minute, meist 2 bis 3 s, der stärkste Moment 5 bis 6 s. Jede Einstellung genau eine weiche Kamerafahrt, jedes Mal eine andere Größe (weit, nah, von oben, am Boden).
- Bild 1: Figur mit Gesicht mitten in der Handlung, sofort Ton und Stimme, kein schwarzes Bild. Haken-Schrift höchstens 2 s, nicht über dem Gesicht.
- In jeder Einstellung bewegt sich immer etwas. Keine Standbilder, alle 3 Sekunden etwas Neues.
- Einmal im Film darf die Zeit anhalten, während die Kamera um den stärksten Moment fährt (Teilchen treiben weiter).
- Ein Blick ins Innere (Erde, Schiff, Schlauch) nur kurz, höchstens 4 s, und mitten in der Handlung.
- Hände greifen richtig, nichts geht durch Gegenstände, Füße rutschen nicht, Mund bewegt sich zur Stimme, Gesichter zeigen Gefühl. Wasser, Feuer, Rauch nach `PHYSIK.md`. Tiere haben ein eigenes Skelett und laufen richtig.
- Untertitel verdecken nie Zahlen, Schilder, Hände. Zahl im Bild = gesprochene Zahl, im selben Moment. Die Handlung passiert genau auf ihrem Wort.
- Anschluss: Kleidung, Ort, Licht, Gegenstände bleiben von Einstellung zu Einstellung gleich.
- Wasserzeichen als Teil der Welt (Shirt, Plakat, Laster, Rettungsring): oben `@alis.clips_22`, darunter `22`. Einmal in den ersten 5 s, einmal in der Mitte, einmal im stärksten Moment, mindestens zwei verschiedene Gegenstände, nie gespiegelt, nie im Weg.
- Ende direkt nach der Pointe, letztes Bild passt zum ersten, höchstens 1 s Nachlauf, kein schwarzes Bild.
- Keine echten Marken, keine echten Personen, keine Waffen, keine toten Tiere, kein Blut.

## Gelernt aus den ersten drei Filmen (29.12. bis 1.1.)
- Kein Arm vor oder durch das Gesicht, auch nicht für ein Einzelbild: Ellenbogen nach außen, Gegenstände auf Brusthöhe oder tiefer. Sonst Arbeit mit einem Arm, der andere hängt.
- Nie mehr als 3 s ohne Figur. Zeitung, Karte, Heft hält immer jemand in der Hand und reagiert darauf.
- Einschub „gibt es wirklich“ höchstens 4 s, mit Handlung. Danach sofort zurück zur Pointe.
- Szenen an Wörter binden, nie an feste Sekunden. Haken-Schrift beim Start höchstens 7 % Anlauf, sonst wächst sie über den Rand.
- (Aus hydrant, koffer, pappe) Arme beginnen an der Schulter, nie am Kinn oder in der Brust, und sind leicht gebeugt. Wer etwas trägt, geht im Profil: Arm davor, vier Finger um die Kante. Jeden Griff auf einem Bild mit mindestens 600 Breite prüfen.
- Kein Zettel, Werkzeug oder Arm vor einem Gesicht, auch nicht im ersten Bild.
- Bei Aufzählungen ändert sich mit jedem Wort Kameranähe und Gesicht, nicht nur die Blase. Zeitsprünge zeigen: Uhr, Licht, ein Tier.
- Einstellungen beginnen und enden nie leer: Die Figur ist vom ersten bis zum letzten Bild da.
- (Aus suchtrupp, marathon) Umarmung: Köpfe fast aneinander, eine Figur etwas weiter vorn, Arme verschwinden hinter dem Rücken. Zettel an der unteren Ecke greifen, nie in der Mitte. Lampe nah an der Kamera: Lichtkegel ausblenden, sonst Schleier.
- Nahbilder: Hut und Kinn bleiben im Bild, nie Köpfe angeschnitten. Hunde brauchen kurze Beine, dicke Köpfe, Schnauze und Schlappohren, sonst wirken sie wie Rehe.
- Was auf dem Boden liegt (Essen, Papier, Werkzeug), liegt in der nächsten Szene am selben Ort noch da. Keine weichen Überblendungen mit Gesichtern.
- Gegensatz-Witz (einer schläft, andere rennen): beides gleichzeitig und groß genug in einem Bild.
- (Aus marathon, biber, schild) Verfolger halten einen festen Abstand in Metern, sonst berühren sie sich in Kurven. Kamera auf die Mitte zwischen beiden.
- Wer etwas hält und darauf schaut, ist mit Kopf und Schulter im Bild, nie nur zwei Arme vom Bildrand. Helm und Kleidung bleiben in jeder Szene gleich (Farbe, Form).
- Etwa 20 bis 24 harte Schnitte je Minute. Der stärkste Moment hat höchstens drei Einstellungen und ist fast still.
- Wasserzeichen höchstens dreimal im Film, nie im stärksten Moment. Schrift spiegelt sich nicht im Wasser.
- Nur eine Szene geändert: nur deren Bilder löschen und die Datei `fassung` neu schreiben, das spart fast die ganze Rechenzeit.
- (Aus gartenstuhl, bushund, liveshow) Wichtige Orte vor dem Fenster oder hinter der Tür selbst bauen, sonst steht dort irgendein Laden.
- Scheibenwischer, Pfosten und Laternen fahren im Standbild unsichtbar vors Gesicht: gemeldete große Sprünge der Filmprüfung immer Bild für Bild ansehen.
- Liegt ein Kopf oder eine Hand auf etwas, den Auflagepunkt ausrechnen (Beispiel `liegt()` in `bushund_5.js`).
- Wer durch die Luft fliegt, hat keinen Garten und keinen Tisch neben sich: Dinge, die er braucht, fängt er in der Luft.
- Bart und Zählfinger über `vorne` selbst zeichnen, dann bleibt der Mund sichtbar. Spannung im Sitzen: Figur rückt vor, Bildwinkel wird enger.
- `plan.an('Wort')` nimmt das erste Vorkommen, groß und klein egal: bei doppelten Wörtern zwei Wörter angeben.

## Ton
- Zusätzlich erlaubt: die ganze Sammlung `zentrale/sounds/` in Claude-AI (per `gh api` holen), aber nur Dateien, bei denen in `index.json` unter `quelle` ElevenLabs steht. Dort zuerst suchen, bevor ein Geräusch auf die Fehlliste kommt. Nur in den Ton mischen: Die einzelnen Dateien nie in dieses öffentliche Repo legen (`ton/sounds` der Folge nicht pushen), die Namen in den KAMERAPLAN schreiben. Aus `reel-*`: Wechsel `reel-kamerablitz`, Spannung `reel-metall_anstieg` und danach kurz still, klappt/klappt nicht `reel-richtig`/`reel-falsch`, Witz `reel-bumm_witz`, vor der Auflösung `reel-bass_einschlag`. Höchstens 3 bis 5 je Film, nie denselben zweimal kurz hintereinander.
- Übergänge, Anstiege und Musik in derselben Tonart. Die Stimmung wechselt, ohne dass die Musik neu anfängt.
Etwa alle 3 bis 4 Sekunden ein deutliches Geräusch genau auf dem Bild, schwere Dinge in drei Schichten, vor dem Höhepunkt ansteigen, kurz fast still, dann der Schlag. Leises Bett je Ort. Die Musik wechselt mit der Geschichte und bleibt unter der Stimme. Ganze Mischung um −14 LUFS, Spitze höchstens −1 dBTP.

## Ablauf
1. `bash werkzeug/neue_folge.sh KURZ` (übernimmt das Drehbuch), Platzhalter-Stimme, `KAMERAPLAN.md` schreiben. **Den Plan nicht zur Freigabe schicken, gleich bauen.**
2. Bauen in `arbeit/KURZ/src/KURZ_1.js` … Neue Tiere, Schiffe, Wasser, Feuer in `KURZ_hilfe.js`. Vorhandene Baukasten-Dateien nicht ändern.
3. Je Einstellung Testbogen ansehen (`neue_folge.sh KURZ bild`), höchstens zwei Runden. Handgriffe und der stärkste Moment einmal groß ansehen.
4. `neue_folge.sh KURZ ton`, `ablegen`, `render_folge.sh KURZ vorschau de`. Läuft im Hintergrund, nach 2 Stunden neu starten, fertige Bilder bleiben.
5. `standbild_pruefen.sh`, einmal den ganzen Film als Bogen (alle 2 s) ansehen. Genau eine Verbesserungsrunde.
6. Dazu: `stand/KURZ/TEXTE.md` mit Titel, Beschreibung (sagt, was erfunden und was echt ist), erstem Kommentar, und ein Titelbild `stand/KURZ/titelbild.jpg` (1080 x 1920, höchstens 4 Wörter, Gesicht groß, zwei klare Farben).

## Sichern
Nur eigene Dateien, Branch `claude/hopeful-thompson-dj65m5`, oft und klein: `stand/KURZ/`. Beim Klonen klein bleiben: `git clone --depth 1 --filter=blob:none --sparse --branch claude/hopeful-thompson-dj65m5 …` und `git sparse-checkout set strichwelt-3d` (bei Bedarf einzelne Ordner aus `film3d` dazu). **Keine Bilder, keine Vorschau-Filme ins Repo** (es ist fast voll). Bei Ablehnung holen, zusammenführen, neu pushen, nie erzwingen.

## Melden
An den Boss (`send_message`), nie an Ali: fertig oder Frage. Fertig-Meldung höchstens 8 Zeilen: Länge, Prüfwerte, schwächste Stelle, fehlende Geräusche, `Gelernt: Fehler -> so von Anfang an` (höchstens 3), Commit. Die Vorschau mit SendUserFile im eigenen Chat zeigen.

## Nur für den langen Film (KURZ = gartenland, marathon)
- Querformat 1920 x 1080 (`"quer": 1` steht im Drehbuch), rund 4:45 bis 5:15, Platzhalter-Stimme mit `--ziel 290`. `KAMERA.md` gilt ganz: ruhige, lange Fahrten, große Welt, Größe wechselt jedes Mal.
- Sieben Kapitel (Feld `kapitel`), jedes mit eigenem Licht. Um Minute 3 und kurz vor Schluss eine große Überraschung. Die Musik wechselt je Kapitel.
- Nur gartenland: Ort ist immer dieselbe Straße: einmal sauber bauen, dann nur Schranken, Fahnen und Licht ändern. Anschlussliste zuerst schreiben (Kronen, Fahnen, Schuppen, Hecke, Fahrzeuge, wer wo wohnt).
- Eigenes Vorschaubild 1280 x 720: ein Gesicht, eine seltsame Sache, höchstens 4 Wörter, zwei klare Farben. Dazu Kapitelzeiten in `TEXTE.md`.
- Der Film wird nie in Teile oder kurze Ausschnitte geschnitten (Ali, 1.1.2027).
- Testbogen quer ansehen (in `arbeit/KURZ/src`): `python3 bild.py . KURZ ZEITEN bogen.jpg --w 640 --hoch 360 --q "lang=de&quer=1"`. `neue_folge.sh KURZ bild` zeigt nur hochkant.
- marathon: eine lange Landstraße, ein Stadion, ein Obstgarten, ein Maisfeld, dazu Kuba. Die Strecke einmal bauen und wiederverwenden. Jahr 1904: keine modernen Dinge, keine olympischen Ringe, keine Flaggen echter Länder, nur Vornamen. Anschlussliste: Startnummern, Hosenlänge von Felix, Kranz, Auto, wer wo auf der Strecke ist.
- In drei Etappen bauen und jede einzeln pushen: Kapitel Kalt auf bis 2, 3 bis 4, 5 bis 7.

## Nur für den Sketch (KURZ = geraeusche)
- Rund 14 Sekunden, ein eigenes deutsches Wohnzimmer, Kamera schräg von oben (Bild 4 und 7 ganz nah). Acht **harte Schnitte**, Zeiten unter `akte` im Drehbuch. Hier gelten die Regeln zu 70 Sekunden und Platzhalter mit `--ziel 72` nicht: nur der eine Satz wird gesprochen, danach `nachlauf`.
- Die Zeiten ab Bild 2 sind feste Sekunden. Bild 1 endet frühestens 0,9 s nach dem letzten gesprochenen Wort: ist die echte Stimme länger, rutscht alles gleich weit nach hinten.
- Oben die ganze Zeit der Titel „Geräusche, die JEDER kennt“, darunter ein kleiner eigener Abspielbalken mit dem deutschen Dateinamen. Der Balken läuft in jedem Bild einmal durch. Nicht wie eine echte App aussehen lassen, Platz für die Knöpfe der Handy-Apps freihalten. Keine weiteren Untertitel.
- Ein Geräusch sitzt bildgenau auf einer Bewegung, die Figur reagiert sofort und übertrieben (Anlauf, Ausschlag, Nachschwingen).
- Alle acht Geräusche kommen neu von ElevenLabs, sobald das bezahlte Konto da ist (`elevenlabs_prompt`). Bis dahin stille Stellen mit fester Zeit vorbereiten, Dateien heißen wie `dateiname`. Keine Dateien aus dem Netz.
- Wasserzeichen zweimal reicht (Plakat an der Wand, Kissen).

## Nur für Ich-Perspektive (KURZ = koffer, liveshow)
Zuerst `zentrale/vorbild/ich-perspektive.md` lesen. Der Held ist „du“ und nie von außen zu sehen: kein Gesicht, kein Spiegelbild, auch nicht auf dem Titelbild. Nur Hände, Knie, Schatten.
- Die Kamera ist ein Mensch: Augenhöhe, weiter Blickwinkel, Schritte und Atem, kleines Zögern, nie so wackelig, dass einem schlecht wird. Harte Schnitte nur als schneller Blick (Kopf dreht sich), der Film wirkt wie ein Stück. Die Regel mit den ständig wechselnden Bildgrößen gilt hier nicht: näher herangehen heißt, den Kopf vorbeugen.
- Alle Figuren schauen genau in die Kameramitte. Nach jeder Frage 1 bis 2 s Blick und Stille.
- Hände groß im Bild: jeden Griff einzeln ansehen (Koffergriff, Klapphandy).
- Nur koffer: Der Zug bewegt sich immer: Landschaft vor dem Fenster, Haltegriffe schwingen, Licht wandert, alles neigt sich beim Anfahren und Bremsen.
- Nur liveshow: Rote Kameralampen, Monitore, Kabel und Leute hinter der Scheibe bewegen sich immer. Der Schraubenschlüssel in der Jacke ist der Anschluss durch den ganzen Film.
- Letzter Satz „Was machst du?“, dann sofort Ende.
