# Regeln für lange Folgen (Pflicht für jede neue Folge)

Herkunft: 14 Tipps, die Ali ausgewählt hat, aus dem Video GNQA_3R_V8E über einen anderen Animationskanal. Mit dem Transkript abgeglichen. Zahlen zu Aufrufen stammen aus dem Video und sind nicht nachgeprüft. **Nur das Prinzip übernehmen, keine Figuren, Sätze oder Szenen**, auch nicht die Beispiele aus dem Video (Gewichte, Obstkerne, Becher).

Geht etwas gegen `FORMAT-BIBEL.md`, gilt diese Datei. Das gilt auch für die ältere Angabe „Median 1,8 s" in anderen Dateien. Unser Look, der trockene Humor und das ruhige Spiel bleiben. Folgen, deren Skript schon feststeht, werden dafür nicht umgebaut; dort gelten nur die Bildregeln, soweit es noch geht, und die Prüfung.


## Länger zuschauen (Regeln von Ali, 27.12.2026, gelten für Folgen und Shorts)
Gemessen an allen Kanälen: Der Anfang entscheidet am meisten, nach der Auflösung gehen die Leute.
1. **Bild 1: eine Figur mit Gesicht mitten in der Handlung.** Nie Landschaft, leerer Raum, Karte, Logo oder Gegenstand. Frage oder Widerspruch bis Sekunde 3 klar, bis Sekunde 8 geht etwas schief.
2. Erst die Handlung, dann die Erklärung. Kein Aufbau mit Ort, Jahr und Vorgeschichte.
3. Alle 10 bis 15 Sekunden eine Steigerung: Einwand, Zahl, neue Gefahr, Gegenprobe.
4. Sekunde 0 bis 30 zeigt die stärkste Szene und das offene Rätsel. Vor jedem Kapitelende eine neue offene Frage, Kapitel ohne Pause verbinden, keine stillen Titelkarten.
5. Die Auflösung so spät wie möglich. Danach keine Zusammenfassung und keine Schlusskarte, in Shorts höchstens 5 bis 6 Sekunden. Der letzte Satz führt am besten zum ersten Bild zurück.
6. Shorts so lang, wie die Geschichte trägt, nichts strecken.
- Beispiel Folge 2: Sie begann mit einem leeren Zimmer und einem Wecker. Jetzt beginnt sie mit dem Jungen, der in der Mathearbeit den Keks im Mund festhält (`ep02-lautstaerke/neuer_anfang/`). Gleicher Ton, nur das Bild getauscht.
- Stillstehende Einstellungen in der ersten Minute bekommen eine langsame Fahrt von rund 4 %.

## Geschichte: vor dem Skript in `plan.md` ausfüllen
Fehlt eine Zeile, wird nicht geschrieben.

| Zeile in plan.md | Regel |
|---|---|
| **Prinzip** | Nie einen Titel nachbauen. In einem Satz sagen, warum eine Idee zieht, dann eigener Held, eigene Regel, eigener Titel. Laut Video blieben wörtliche Kopien unter 4.000 Aufrufen, eine Fassung mit eigenem Helden kam auf 787.000. |
| **Zahl** | Eine unmögliche Sache mit einer Zahl darin. Test: Wer nur diese eine Zeile liest, sieht den Film vor sich. |
| **Endmoment** | Sekunde 0 ist der spannendste Moment aus dem Höhepunkt, mitten in der Bewegung. Nach 20 bis 30 Sekunden Rücksprung („Drei Wochen vorher."). Aufgelöst wird erst im Höhepunkt, dort kehrt dasselbe Bild wieder. Der Anfang zeigt die Gefahr, nie die Wendung. Ein erster Lacher gehört trotzdem in diese 30 Sekunden. |
| **Geheimnis** | Der Zuschauer weiß ab der ersten Minute etwas, das die Leute im Film nicht wissen. Jeder Zweifel und jeder Spott wird so zum Versprechen. Der Spott bleibt freundlich (`HUMOR.md`). |
| **Wahrer Fakt** | Zu jeder unmöglichen Sache ein echter Fakt, ein bis zwei Sätze, im Bild gezeigt. Quelle in `plan.md` notieren. Ohne Quelle kommt er nicht hinein. |
| **Kleinigkeit** | Ein Gegenstand oder eine Gewohnheit aus der ersten Minute entscheidet den Höhepunkt. Zwischendurch zweimal harmlos zeigen. |
| **Lücke** | Genau eine kleine Frage bleibt offen, über die man streiten kann. Nie die Hauptfrage, nie ein Fehler in der Regel. Als Absicht notieren, damit niemand sie „repariert". |

## Bild
1. **Alberne Figur, ernste Welt.** Die Figur ist einfach und an einem einzigen Bild erkennbar, auch als schwarze Silhouette. Kulisse, Licht, Wetter und Nebenfiguren nehmen alles todernst.
2. **Wie gezeichnet.** Zwei flache Farbtöne und eine Umrisslinie wie bisher. Neu: **eine Hauptfarbe je Szene**, im Einstellungsplan (`REGIE.md`) festgelegt. Zwei Szenen hintereinander haben nie dieselbe.
3. **Sehr nah ran.** In jedem Kapitel mindestens eine Einstellung, in der Augen, Gesicht oder Hände das Bild füllen. Die Stimmung ändert dort **eine** Linie (Braue, Lid oder Mund), nicht das ganze Gesicht.
4. **Schläge, Stürze, Aufpralle.** Langsam ausholen (0,4 bis 0,8 s), Treffer in **2 Bildern** (0,07 s), die Figuren stehen 4 bis 6 Bilder still, Kamera und Umgebung laufen weiter (Bildzahlen für 30 fps, bei 60 fps verdoppeln), dann langsam fallen (0,6 bis 1,2 s). Langsam wirkt schwer. Den Stillstand über gleiche Keyframes bauen, nicht mit `k.freeze` (das ist der blaue Zeitstopp-Look). Fest sind die 2 Bilder, die übrigen Zeiten sind Startwerte.
5. **Das Auge nicht ausruhen lassen.** Etwa **die Hälfte der Einstellungen unter 1,5 s** (45 bis 55 % über die ganze Folge). Nah, weit, von oben, Gegenstand im Wechsel. Nie zweimal dasselbe Bild hintereinander.
   - Schnell ist der **Schnitt**, nicht die Figur. Spiel und Kamera bleiben ruhig.
   - Nach jeder Pointe weiter 0,5 bis 1 s stehen lassen. Stille und ernste Kapitel dürfen langsamer sein, dafür sind die Gag- und Steigerungskapitel schneller.
   - Kehrt eine Szene später zurück, ist dasselbe Bild erwünscht.
   - Zum Vergleich, eigene Messung: Folge 1 37 %, Folge 2 38 %, Folge 4 26 %, Folge 5 und 7 je 40 %.

## Arbeiten: Regeln, die durchfallen können
- Ablauf: beschreiben, Code schreiben, ansehen, Nein sagen, neu. Die erste Fassung ist nie die letzte.
- Nie fragen „Sieht das gut aus?". Jeder Prüfauftrag nennt eine Zahl oder ein klares Ja/Nein: „Ist im Bild 1 die Gefahr zu sehen?", „Füllen die Augen mehr als die halbe Bildhöhe?", „Ist der Treffer genau 2 Bilder lang?"
- **`V2=1 node engine/cli.js check <folge> <kapitel>` muss fehlerfrei sein, vorher wird nicht gerechnet.** Am Ende läuft `engine/regeln.js` mit. Einzeln: `V2=1 node engine/regeln.js <folge> [kapitel ...]`.

| Meldung | Bedeutung |
|---|---|
| FEHLER Beine laufen, Körper steht | Weg geben (`welt` mit Keyframes) oder `legs` ändern. Absicht wie Laufband oder Eis: `aufDerStelle: 'Grund'` in `k.actor`. |
| ANSEHEN | Dasselbe, aber die Kamerafahrt fehlt noch. Entwurf rechnen, neu prüfen. |
| Schnitt … unter 1,5 s | Ziel 45 bis 55 % über die Folge |
| HINWEIS gleiches Bild | Andere Größe oder Richtung nehmen. Absicht: Shot-Option `wieder: 'Grund'`. |
| NICHT GEPRÜFT | Von Hand ansehen. Das Werkzeug sagt darüber nichts. |

Nicht automatisch geprüft: Hauptfarbe, Nahaufnahmen, Trefferlänge, Füße, die zu schnell oder zu langsam über den Boden rutschen, und alles aus `plan.md`.
