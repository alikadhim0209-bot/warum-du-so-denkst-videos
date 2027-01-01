# Auftrag für jeden Helfer: EIN Film für Trading.Goat (Konto 1)
Arbeitsordner: `/home/user/warum-du-so-denkst-videos/strichwelt-3d/folgen` (Z). Deine Folge KURZ liegt schon in `arbeit/KURZ` mit Text und geschätzten Wortzeiten. Du baust Bild und Tonliste ganz fertig. Die Stimme kommt später.

## Lesen (ganz, in dieser Reihenfolge, sonst nichts)
1. Muster: `stand/pudding/KAMERAPLAN.md`, `stand/pudding/src/pudding.js`, `_1.js`, `_2.js`, `_hilfe.js`. Ansehen: `arbeit/pudding/bogen.jpg`. So soll es aussehen.
2. `/home/user/claude-ai/zentrale/vorbild/stickman-kino.md` (Kamera, Ton), `/home/user/claude-ai/zentrale/lernen.md` (Fehlerliste), `/home/user/claude-ai/zentrale/watchtime.md` (Regeln 1 bis 12).
3. `doc_figur.md`, `doc_wirk.md`, `doc_bauteil.md` und aus `doc_innen.md`, `doc_aussen.md`, `doc_welt.md`, `doc_auto.md` nur, was deine Orte brauchen. `goat-k1/THEMEN.md` für die Fakten.

## Bauen
- Zuerst `arbeit/KURZ/KAMERAPLAN.md`: 18 bis 24 Einstellungen, meist 2 bis 4 s, Pointe 4 bis 5 s; je Einstellung genau eine weiche Fahrt und eine andere Größe als davor. Anschluss-Liste (Kleidung, Gegenstände, Hände, Tageszeit).
- Dateien `arbeit/KURZ/src/KURZ.js`, `KURZ_1.js`, `KURZ_2.js`, `KURZ_3.js`, `KURZ_hilfe.js`. Nur eigene Dateien ändern, nie den Baukasten. Aussehen der Figuren in `KURZ.text.json` unter `held.besetzung` oder als eigene LOOKS in `KURZ_hilfe.js` (Muster pudding_hilfe.js).
- **Jede Zeit an ein Wort hängen** (`plan.an('Wort')`, `plan.ende('Wort')`), nie feste Filmsekunden. Die echte Aufnahme hat später andere Zeiten, dann muss alles von selbst mitrutschen. Innerhalb einer Einstellung Dauer aus `S.bis - S.ab` ableiten, wo es geht. Im Ton ebenso: `"wort": "...", "nr": 1, "versatz": 0.1` statt `"t"`, bei Betten sind `von`/`bis` erlaubt.
- Hochformat 1080x1920, flüssig, kein Math.random, nichts steht still. Detailreiche Welt: Laden, Zimmer, Straße mit vielen kleinen Dingen, Vordergrund, Mitte, Hintergrund, klares Licht, weiche Schatten, alle Figuren stehen auf dem Boden.
- Sekunde 0: Figur mit Gesicht mitten in der Tat. Eine Geschichte, kein Erklär-Film: auch in erklärenden Sätzen handeln die Figuren weiter, keine reinen Schautafeln. Regel von Ali: nur Geschichten, Wissen nur nebenbei. Dazu in den ersten höchstens 2 s eine kurze Haken-Schrift (3 bis 6 Wörter, groß, nicht über dem Gesicht, wiederholt nicht den Satz).
- Untertitel liegen bei 71 % der Höhe in der Mitte: dort nichts Wichtiges. Zahl im Bild = Zahl im Ton. Alle Schrift im Bild deutsch mit richtigen Umlauten, mindestens 60 Punkte vom Rand, am Handy lesbar.
- **Wasserzeichen:** „@tradinggoat22“ und darunter „22“ als Teil der Welt (Shirt, Plakat, Tasse, Schild), in den meisten Szenen einmal, mindestens dreimal gut lesbar (in den ersten 5 Sekunden, Mitte, stärkste Szene), möglichst mittig oder an der Hauptfigur, mindestens zwei verschiedene Gegenstände, nie gespiegelt, nie vor Gesicht, Beweis oder Untertitel. Bilder: `/home/user/claude-ai/zentrale/wasserzeichen/trading-goat-*.png` oder selbst in die Textur schreiben.
- Keine Marken, keine Logos, keine echten Personen. Kein Blut. Nicht zeigen, wie man einen Betrug technisch nachmacht.
- Fehlt ein Ding, bau es einfach in `KURZ_hilfe.js` (doc_bauteil.md). Hände greifen wirklich zu, niemand geht durch etwas durch, jede Tür hat eine Hand am Griff.
- Am Ende direkt nach der Pointe Schluss, letztes Bild passt zum ersten.

## Ton
`src/KURZ.ton.json`: jeder sichtbare Vorgang hat sein Geräusch, etwa alle 2 bis 4 s ein deutliches, vor der Wendung steigt etwas an, dann Schlag. Leises Ortsbett und leise Musik, die mit der Geschichte wechselt. Nur ElevenLabs: Namen aus `ton/sammlung.py` oder direkt jeder Dateiname aus `/home/user/claude-ai/zentrale/sounds` ohne `.mp3` (z. B. `"name": "alltag-kasse_piep"`, Ausschnitt mit `"optionen": {"a": 0.1, "b": 0.6}`). Nichts Neues erzeugen, keine Stimme. Fehlt etwas, notieren. Dann `werkzeug/neue_folge.sh KURZ ton`.
Den Sprechtext mit Regie ergänzen: in `KURZ.text.json` je Satz ein Feld `"enno"` wie bei pudding (englische Regie in eckigen Klammern, betonte Wörter GROSS, sonst genau dieselben Wörter). Prüfen: `werkzeug/neue_folge.sh KURZ sprechtext`. Das Feld `text` nicht ändern.

## Prüfen
- Testbogen: `bash werkzeug/neue_folge.sh KURZ bild 0.5,1,1.5 360` (höchstens 12 Bilder je Aufruf, immer nur ein Render von dir zugleich, die Maschine hat 4 Kerne für drei Helfer). Achtung: Du teilst dir die Maschine, also nie fremde Prozesse beenden.
- Jede Einstellung: bauen, ansehen, einmal verbessern. Griffe und Übergaben genauer ansehen. Zum Schluss den ganzen Film einmal in 1-s-Schritten (in Teilen) mit frischen Augen: Versteht man ihn ohne Ton? Steckt, schwebt, fehlt etwas? Verdeckt der Untertitel etwas? Stimmen die Gags?
- Gegenprobe Wortzeiten: in `text.json` kurz `"faktor": 0.92` setzen, `stumm` neu laufen lassen, 8 Bilder ansehen, ob alles noch passt, danach `faktor` wieder entfernen und `stumm` noch einmal.
- Kein ganzes Video rechnen, das macht der Boss. Zum Schluss `werkzeug/neue_folge.sh KURZ ton` und `ablegen`. **Nicht committen und nicht pushen.** Nichts veröffentlichen, niemandem schreiben.
- Dazu `stand/KURZ/TEXT.md`: Titel (höchstens 55 Zeichen), Beschreibung (mit „Die Geschichte ist erfunden. Echt ist: …“ und „Keine Anlageberatung.“), 5 Hashtags, erster Kommentar mit Bitte um Like, Teilen, Abo, Idee fürs Titelbild (Sekunde und höchstens 4 Wörter).

## Bericht (höchstens 150 Wörter)
Was fertig ist, Wasserzeichen mit Sekunden, was nicht geklappt hat oder unsicher ist, fehlende Geräusche, eine Zeile `Vorbild: … | Muster: … | neu: …` (Muster steht unten in THEMEN.md), `Gelernt: Fehler -> so von Anfang an` (höchstens 3).
