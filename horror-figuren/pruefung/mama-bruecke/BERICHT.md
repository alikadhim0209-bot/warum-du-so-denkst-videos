# Mama-Brücke 9:02 bis 10:33 (Punkte 24 bis 30)

Alle Zeiten sind Filmzeiten mit der neuen Szene RASEREI (+5 Sekunden ab 10:02,59). Geändert ist nur `web/mama-teil5.js`.

## Was der Hauptchat eintragen muss
1. `film/mama-ereignisse.py`, Liste `EIN`, zwischen KAMPF und SPRUNG_HOCH: `dict(name='RASEREI', bei=528.49, d=5.0)`. Danach den Plan neu bauen. Ohne den Eintrag läuft der Film auch, dann fehlt nur das Stück am Streifenwagen.
2. `film/ton-mama.py`, `EORT`: `RASEREI='bruecke'` ergänzen.
3. `web/film-mama.js`, Liste `UY` (Untertitel-Höhe): letzter Eintrag `[19000, 19076, .775]` wird `[19150, 19226, .775]`.
4. `schuesse3`: den letzten Schuss `528.8` streichen. Da liegt der Polizist am Boden und schießt nicht.

## Längen
- Neu: RASEREI 5,0 s (10:02,59 bis 10:07,59). Alles danach kommt 5 s später.
- Alle anderen Szenen bleiben gleich lang. Kein Satz und keine Reihenfolge geändert.

## Geräusche: was wann gebraucht wird
| Zeit | Geräusch |
|---|---|
| 9:03,6 bis 9:07,7 | Schritte: der Polizist geht um das linke Ende der Absperrung, ab 9:04,9 rennt er |
| 9:27,90 28,30 29,00 29,60 30,10 30,70 31,30 | Schüsse (wie bisher), je 0,3 bis 0,6 s danach leise Hülse auf Asphalt |
| 9:34,22 | Krallenhieb, Stoff reißt, Schrei Polizist 1 |
| 9:35,16 | dumpfer Schlag in den Bauch, Keuchen |
| 9:35,65 bis 9:36,00 | Biss in die Schulter, langer Schrei |
| 9:37,0 | Körper schlägt auf, danach Stöhnen |
| 9:38,85 | Eisenstange fällt auf Asphalt |
| 9:39,78 | Krallenhieb, Schrei Polizist 2 |
| 9:40,80 | Schlag in den Bauch, Luft bleibt weg |
| 9:42,3 | Körper schlägt auf und rutscht |
| 9:44,80 | Flammenstoß, sie fängt Feuer; Feuer läuft bis zum Wasser |
| 9:47,22 | Körper gegen Metallgeländer, tiefes Dröhnen |
| 9:53,70 54,10 54,90 55,50 56,00 56,50 57,10, 10:00,00 00,70 01,40 02,20 | Schüsse |
| 9:57,40 bis 9:59,85 | Polizist am Brenner wird gepackt: Panikschrei, Schleifen; 9:58,45 Krallenhieb |
| 10:02,40 / 10:02,95 | Hieb mit dem Handrücken, Schrei Polizist 3 / Aufprall |
| 10:02,8 bis 10:04,6 | schnelle Schritte auf vier Beinen, kommt am Jungen vorbei |
| 10:04,61 05,04 05,39 | drei Schläge auf die Motorhaube (Blech, Federung) |
| 10:06,0 bis 10:07,5 | schnelle Schritte zurück |
| 10:11,15 / 10:11,87 | Absprung / Landung am Stahlpfosten (Metall, dröhnt) |
| 10:12,85 13,02 13,16 13,29 13,43 13,58 13,78 14,10 14,26 14,39 14,53 14,80 | Hände greifen Stahl (hinauf) |
| 10:12,94 13,23 13,51 13,98 14,33 14,62 | Füße auf Stahl |
| 10:15,66 bis 10:16,19 | sechs Griffe hinunter |
| 10:13,80 14,30 14,90 15,90 16,50 | Schüsse |
| 10:16,95 / 10:17,52 | Sprung / Landung vor Polizist 2 |
| 10:17,88 | packt ihn, Schrei |
| 10:18,85 | Krallenhieb in den Bauch, Schmerzschrei |
| 10:19,75 | lässt los, er sackt auf die Knie |
| 10:20,75 | Hand schlägt aufs Geländer |
| 10:21,10 21,70 22,40 23,00 23,80 | Schüsse |
| 10:22,25 / 10:22,70 | Sprung / Landung auf dem Geländer |
| 10:26,95 / 10:28,85 | kippt / Aufschlag im Wasser |

Das Eisengeräusch bei `I('SPRUNG_HOCH', 2.15)` muss auf `1.87`.

## Punkte
| Punkt | Zeit | Neu | Wie geprüft | Noch nicht gut |
|---|---|---|---|---|
| 24 | 9:03,5 bis 9:07,7 | Der schwarze Polizist geht sichtbar links um den Bock, zwischen Kegel und Bock durch. Der Mann am Brenner geht um den rechten Bock. | Bilder; Rechnung alle 0,2 s: keine Figur schneidet Bock, Kegel oder Auto | Den Weg des Brenner-Manns sieht man im Film kaum |
| 25 | 9:27,9 bis 10:23,8 | Beidhändiger Griff, Finger am Abzug, Mündungsfeuer, Rückstoß, Hülsen, Treffer am Wesen. Kamera fährt auf den Schützen zu. | Nahaufnahme 9:29,5 Bild für Bild; Schusszeiten gezählt: nie mehr als 3 Blitze in einer Sekunde | Siehe zweite Runde |
| 26 | 9:33,8 bis 9:42,5, 9:57,4 bis 9:59,9, 10:02,4, 10:17,9 bis 10:19,8 | Alle vier Polizisten werden wirklich verletzt: Hieb, Schlag, Biss, Wurf. Sie strampeln, schlagen, schreien und bluten. | Bilder von nah; Abstand der Köpfe gerechnet | Siehe zweite Runde |
| 27 | 9:44,8 bis 10:07,6 | Erst zum Jungen, dann ans Geländer, Zusammenbruch, Polizist 3, Brenner-Mann, wieder Polizist 3, am Jungen vorbei auf die Motorhaube, zurück. Der Junge wird nicht berührt (nächster Abstand rund 1,5 m). | Bilder der ganzen Strecke; Sprünge zwischen Bildern gerechnet | Bei 10:06,4 ist es sehr nah an der Kamera |
| 28 | 10:11,2 bis 10:17,5, 10:22,3 bis 10:27 | Es klettert jetzt außen am Pfosten: Hände greifen die Kanten, Füße stehen auf dem Stahl, jeder Griff bleibt stehen, bis er dran ist. Die Kamera zeigt dabei den ganzen Körper. Danach springt es frei herunter. | Bilder, dazu Nahaufnahme ohne Feuer; Rechnung alle 0,1 s gegen den Stahl | Die Flammen verdecken die Hände zeitweise. |
| 29 | 10:18,85 | Der Hieb trifft den Bauch genau dort, wo er am Ende blutet. Er hält die Hand darauf. | Nahaufnahme | |
| 30 | 9:16 bis Schluss | Jeder Treffer wirft Blut auf den Boden, es bleibt liegen. Spuren führen zu den Verletzten, unter ihnen wächst eine Lache. | Bilder: in allen folgenden Einstellungen noch da | Im letzten Bild (Gesicht der Mutter) ist der Boden nicht zu sehen |

## Bilder und Proben
- Bildreihen (15 Bilder je Sekunde, mit Filmzeit): `24-…jpg` bis `29-…jpg` in diesem Ordner.
- Bewegungsproben ohne Ton: `probe-1` bis `probe-4`.
- Der Schluss ab 10:28,8 ist in `probe-6-schluss.mp4`.
- `29-hieb-bauch.jpg` und die Stellen aus der zweiten Runde in `probe-1` bis `probe-4` zeigen noch den alten Stand. Es gelten die Dateien mit `v2-` und `probe-5`, `probe-6`.

## Zweite Runde (28.12.)
Zeiten, Längen und Sätze sind gleich geblieben. Die fünf Einträge und die Tonliste oben gelten unverändert.

| Nr. | Stelle | Neu | Wie geprüft | Noch nicht gut |
|---|---|---|---|---|
| 1 | 10:17,5 bis 10:20 | Es landet jetzt neben ihm, man sieht beide von der Seite. Eine freie Hand holt unten aus, die Krallen treffen den Bauch (10:18,85), Riss und Blut, er dreht das Gesicht zur Kamera, schreit und hält sich die Wunde. Vorher ist der Bauch sauber. | Bilder in Bewegung; Abstand der Krallen zur Körpermitte mindestens 14 cm; Köpfe berühren ihn nicht | Die Köpfe des Wesens sind beim Hieb oben angeschnitten |
| 2 | 10:03,8 bis 10:04,4, 10:06,5 | Flammen bleiben am Körper und wehen nur wenig nach hinten. Sie verdecken das Gesicht des Gepackten nicht. | Bilder | |
| 3 | 9:34 bis 9:37, 9:39,7 bis 9:41,8 | Eigenes Licht für die zwei Kämpfe, größere Risse, Blut heller. Polizist 1 blutet auch an der Schulter. Das Blut bleibt. | Bilder | Polizist 2 bleibt der dunkelste, weil er sich vom Licht wegdreht |
| 4 | 9:41,8 bis 9:42,3 | Die zwei anderen weichen erschrocken zurück. | Gerechnet: im Flug mindestens 3,8 m Abstand | Im Bild fliegt er weiter vor ihnen vorbei, das liegt nur am Blickwinkel |
| 5 | 9:57,4 bis 10:00 | Er reißt sich zweimal nach hinten, schreit, schaut es an. Der Arm des Wesens zuckt nicht mehr. | Bilder; Sprünge zwischen Bildern gerechnet | Die Füße machen dabei nur kleine Schritte |
| 6 | 9:29 | Arme nach vorn, Waffe unter der Augenlinie. | Ellbogen in der Großaufnahme 147 bis 174 Grad (180 ist ganz gerade) | Weiter hinten im Bild (um 9:41) ist ein Arm stärker gebeugt, 133 Grad |
| 7 | 10:20,9 und 10:22,3 | Taumeln und Absprung mit mehr Abstand zum Handlauf. | Gerechnet, alle 0,1 s von 10:17 bis 10:26,7 | Ein Zeh berührt bei 10:26,3 noch die Oberkante, er steht dort auf dem Geländer |
| 8 | 10:28,8 bis 10:33 | Als Bewegung angesehen: Aufschlag, Spritzer, Dampf, Wasser beruhigt sich, kein Sprung. | `probe-6-schluss.mp4` | |
| 9 | ab 9:02 | Jeder Polizist hat seinen eigenen warmen Hautton, auch im Blaulicht. Das Mündungslicht ist schwächer. | Bilder | Im Feuer und im Mündungsblitz wirken dunkle Hosen kurz grau |

Dazu gefunden: Bei den Gesichtern stand die Dauer an der Stelle der Stärke. Darum waren Schreie und Schmerz nur schwach zu sehen. Das ist für alle Menschen auf der Brücke behoben.

Neue Bilder: `v2-25-schuss.jpg`, `v2-26-kaempfe.jpg`, `v2-27-brenner.jpg`, `v2-27-flammen.jpg`, `v2-29-hieb.jpg`. Neue Proben ohne Ton: `probe-5-hieb.mp4`, `probe-6-schluss.mp4`.

## Letzte vier Korrekturen (28.12.)
Zeiten, Längen und Sätze unverändert. Bilder: `v3-hieb-und-flug.jpg`. `v2-29-hieb.jpg`, `probe-5-hieb.mp4` und bei Flug und Flammen auch `v2-26-kaempfe.jpg` und `v2-27-flammen.jpg` zeigen den Stand davor.
1. Hieb: Kamera weiter und höher. Ein Kopf des Wesens dreht sich zur Kamera, man sieht Gesicht und Zähne. Der andere schaut auf den Mann. Kein Kiefer näher als 40 cm an der Körperachse des Mannes.
2. Gesicht beim Hieb: Das Feuerlicht ist dort ruhig, weicher und weniger orange. Der Hautton bleibt gleich, die Hose bleibt blau. Weniger Rauch vor den Köpfen.
3. Flug: Polizist 3 und der Mann am Brenner stehen jetzt im Bild rechts hinter dem Wesen. Beim Flug überdeckt sich niemand. Der Mann am Brenner geht danach nach links auf seinen alten Platz. Vor dem Wurf ist er zwischen Polizist 2 und dem Wesen weiter hinten zu sehen.
4. Rennen: Flammen kürzer, dichter auf Rücken, Hüfte und Beinen, kaum noch hinter dem Körper.
