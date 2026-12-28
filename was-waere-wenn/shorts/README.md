# Shorts aus fertigen Folgen

**Neue Regel von Ali (26.12., Abend): aus jeder Folge höchstens 3 Teile zu rund 3 Minuten, nicht mehr die ganze Folge, höchstens einer am Tag.** Keine 25-bis-50-Sekunden-Shorts aus Folgen mehr; die Abschnitte „Auswahl", „Bild" und „Ablauf" bleiben als Technik-Anleitung.

Ein Short ist ein Appetithappen: ein Witz, der allein funktioniert und neugierig auf die ganze Folge macht. Kein neuer Ton, keine neuen Bilder, kein ElevenLabs-Guthaben.

## Auswahl
- 25 bis 50 Sekunden, so kurz wie möglich. Drei Shorts je Folge, ohne Überschneidung.
- Sekunde 0 bis 3: seltsame Lage oder klare Frage. Kein Logo, keine Begrüßung, kein langsamer Aufbau.
- Muss jemand verstehen, der die Folge nicht kennt.
- Ende auf der Pointe, danach sofort Schluss. Die Auflösung der Folge nie verraten.
- **Erstes Bild = ein Gesicht mitten in der stärksten Handlung**, nie Wecker, Knopf, leerer Platz oder Rücken. Beginnt die Szene anders: im Plan `"vorn": [[Filmzeit, Sekunden, Ausschnitt]]` setzen, dann liegt dieses Bild 1 bis 1,5 s über dem Anfang, Ton und Untertitel laufen weiter. Mit den ersten Bildern prüfen, dass kein fremdes Bild aufblitzt.
- Titel im Bild: zwei kurze Zeilen, macht neugierig, verspricht nichts, was der Clip nicht einlöst.
- Nie nach einem Abo fragen. Der einzige Hinweis ist „Ganze Folge auf dem Kanal" in den letzten 2,6 Sekunden.

## Bild
- 1080x1920, Titelband oben, Untertitel eingebrannt und über dem unteren Viertel (dort liegen die Knöpfe von YouTube).
- Ausschnitt je Einstellung einzeln festlegen: Gesichter nie anschneiden, Schrift und Requisiten der Pointe müssen lesbar sein.

## Ablauf
1. `python3 shorts/sehen.py film.mp4 <von> <bis> bogen.jpg`: Einstellungen und Startzeiten ansehen.
2. Plan schreiben, Format steht im Kopf von `shorts/schnitt.py`, Beispiele in `shorts/plaene/` (f1 bis f4 = Folge 1 bis 4, `f1.mp4` und `f1.srt` neben den Plan legen).
3. `python3 shorts/schnitt.py plan.json probe.jpg`: Probebogen in Sekunden, alle Warnungen klären.
4. `python3 shorts/schnitt.py plan.json short.mp4`: rechnen (etwa so lang wie der Clip).

Braucht `opencv-python-headless`, `pillow`, `numpy` und `ffmpeg`.

## Drei Teile je Folge (Regel von Ali, 26.12.)
Von jeder langen Folge erscheinen die ersten rund 9 Minuten als Teil 1, 2 und 3 (je 2:30 bis 2:58, **nie über 3:00**), lückenlos hintereinander, Titel „Teil 1: …“, für TikTok, Instagram und YouTube Shorts. Der Rest läuft nur in der ganzen Folge.
- Schnitt an Szenenwechseln, nie im Satz. Jeder Clip beginnt mit einer seltsamen Lage oder Frage und endet auf Pointe oder offener Frage. Beginnt ein Teil schwach: 5 bis 12 Sekunden vom stärksten Moment davor setzen (zwei Einträge in `teile`).
- Im Plan zusätzlich: `teil` („TEIL 2 VON 3"), `schluss` („WEITER GEHT ES IN TEIL 3", beim letzten, also Teil 3, „GANZE FOLGE AUF YOUTUBE"), `text_y` 1455, `crf` 21 und `schnitte` (alle Einstellungswechsel). Aus `schnitte` entsteht je Einstellung eine sehr ruhige Zufahrt, damit kein Standbild bleibt.
- Ausschnitte: schmal für eine Figur, `weit` für zwei, `ganz` für Totalen. Jede Einstellung ansehen, Anfang und Ende.
- Beispiel mit allen Hilfen (Folge 1 bis 4, 27 Clips): `plaene/clips/`. `AUFTRAG.md` erklärt die Ausschnitte, `bogen.py` und `pruef.py` zeigen sie, `plaene.py` baut daraus die Pläne, `texte.py` enthält Titel und Beschreibungen.
- Prüfen: Länge unter 180 s, `freezedetect` ohne Meldung, Lautheit um −14 LUFS, Untertitel vollständig.
- Fertige Teile zuerst als Entwurf in Metricool ablegen (`draft: true`, Titel „Teil 1: …“). Entwürfe brauchen dort ein Datum, das ist nur ein Platzhalter. Von den 26 Teilen aus Folge 1 bis 4 gelten nur noch Teil 1 bis 3, der Rest bleibt unbenutzter Entwurf.
- Im Text unter dem Video steht ebenfalls „Teil 1 von 3 aus …" mit dem Titel, den die Folge auf YouTube wirklich trägt, und in einer eigenen Zeile „▶️ Das ganze Video findest du auf YouTube: @alis.clips_22" (nicht ins Bild). Ist die Folge beim Erscheinen des Teils noch nicht online, „ab TT.MM." dazuschreiben.
- Einplanen erst nach Alis Ja: höchstens 3 Videos am Tag auf dem Kanal (eine lange Folge darf als viertes dazu), 6 Stunden Abstand, letzter Termin 22 Uhr, jeder Clip nach seiner Folge, höchstens ein Clip aus einer Folge am Tag.

## Hochladen (macht der Nutzer selbst)
- In YouTube Studio beim Short unter „Ähnliches Video" die ganze Folge auswählen. Links in Shorts-Kommentaren sind nicht anklickbar.
- Zuerst die Folge veröffentlichen, dann die Shorts mit ein bis zwei Tagen Abstand.
- Nach drei Tagen in Studio ansehen: „Angesehen oder weggewischt" und die Zuschauerbindung. Fällt die Kurve in den ersten 3 Sekunden steil ab, war der Einstieg schuld. Bricht sie später ein, war die Mitte zu lang.

Teile der Auswahlregeln stammen aus den freien „Vyral Content skills" (MIT, github.com/vyralcontent/content-skills). Zahlen von dort sind ohne Beleg und stehen deshalb nicht hier.
