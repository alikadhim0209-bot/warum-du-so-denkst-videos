# Shorts aus fertigen Folgen

Ein Short ist ein Appetithappen: ein Witz, der allein funktioniert und neugierig auf die ganze Folge macht. Kein neuer Ton, keine neuen Bilder, kein ElevenLabs-Guthaben.

## Auswahl
- 25 bis 50 Sekunden, so kurz wie möglich. Drei Shorts je Folge, ohne Überschneidung.
- Sekunde 0 bis 3: seltsame Lage oder klare Frage. Kein Logo, keine Begrüßung, kein langsamer Aufbau.
- Muss jemand verstehen, der die Folge nicht kennt.
- Ende auf der Pointe, danach sofort Schluss. Die Auflösung der Folge nie verraten.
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

## Hochladen (macht der Nutzer selbst)
- In YouTube Studio beim Short unter „Ähnliches Video" die ganze Folge auswählen. Links in Shorts-Kommentaren sind nicht anklickbar.
- Zuerst die Folge veröffentlichen, dann die Shorts mit ein bis zwei Tagen Abstand.
- Nach drei Tagen in Studio ansehen: „Angesehen oder weggewischt" und die Zuschauerbindung. Fällt die Kurve in den ersten 3 Sekunden steil ab, war der Einstieg schuld. Bricht sie später ein, war die Mitte zu lang.

Teile der Auswahlregeln stammen aus den freien „Vyral Content skills" (MIT, github.com/vyralcontent/content-skills). Zahlen von dort sind ohne Beleg und stehen deshalb nicht hier.
