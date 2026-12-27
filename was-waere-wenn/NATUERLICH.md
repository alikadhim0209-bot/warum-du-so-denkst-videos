# Natürlich, logisch, hochwertig (Regel von Ali, 26.12.2026)

Gilt für jedes neue Video, jede Folge und jeden Teil-Chat, und geht allen älteren Anleitungen hier vor. Jedem Unterchat vollständig geben.
Fertige und geplante Videos (Folge 1 bis 4, die 26 Teile) bleiben, wie sie sind.

**Ziel:** Alles sieht natürlich und logisch aus, klingt hochwertig, und Ali sieht keine Fehler. Nicht mit mehr Reparaturrunden, es bleibt bei so vielen wie bisher: von Anfang an richtig bauen.

## A. Logik
1. Alles hat einen Grund, den man sieht. Nichts passiert aus dem Nichts. Beispiel: Niemand sitzt da und wird einfach zum Zombie. Die Klasse hat Unterricht, die Tür geht auf, ein Zombie rennt rein, beißt einen, und der verwandelt sich dann.
2. Übertreibung ist als Stilmittel erlaubt. Die Logik dahinter muss trotzdem stimmen.
3. Handlungen ganz zeigen: hinlaufen, Klinke drücken, Tür öffnen, hinausrennen. Ein Schnitt darf die Kamera wechseln, aber keinen Schritt auslassen, den man vermisst.
4. Anschlüsse stimmen: gleiche Kleidung, gleicher Gegenstand in derselben Hand, gleiche Uhrzeit, passende Größen. Blicke gehen dorthin, wo das Gegenüber steht.

## B. Körper
5. Jede Figur hat ein Skelett, das zu ihr passt, ob Mensch, Tier oder Monster. Gelenke beugen nur in die richtige Richtung. Gehen, Rennen, Sitzen, Hinlegen und Greifen bewegen den ganzen Körper.
6. Arme, Hände und Beine liegen in Ruhe natürlich: auf dem Tisch, im Schoß, locker am Körper. Nie grundlos in der Luft.
7. Nichts geht durch etwas durch: keine Hand durchs eigene Gesicht oder den Körper, niemand durch Möbel, Türen oder andere Figuren. Füße stehen fest, sie schweben und rutschen nicht.
8. 100 % flüssig: weich an und aus, kein Ruckeln, Springen oder Gleiten, keine Standbilder, mindestens 30 echte Bilder je Sekunde (bei uns 60). Unnatürliche Bewegungen nur, wenn das Skript sie verlangt.

## C. Hände und Gegenstände
9. Fünf Finger, richtige Seite. Jeder Gegenstand wird wirklich angefasst und richtig benutzt, die Finger liegen außen herum: Tasse am Henkel, Schlüssel zwischen Daumen und Zeigefinger, Taschenlampe am Griff mit dem Licht nach vorn, Handy mit dem Bildschirm zum Gesicht. Nichts rutscht in der Hand.
10. Tränen, Blut, Schweiß, Wasser und Getränke sind flüssig: Sie entstehen, laufen nach unten, werden langsamer, tropfen und hören irgendwann auf. Nie ein aufgeklebter Fleck. Weinen: Augen werden feucht, eine Träne löst sich, läuft über die Wange, fällt herunter, danach ist wieder Schluss.

## D. Gesicht und Gefühl
11. Gefühle sieht man in allen Teilen von Gesicht und Körper zugleich. Sie bauen sich auf und klingen ab, sie springen nicht um.
    - Angst: Brauen hoch und zusammen, Augen weit, Mund angespannt nach hinten, Schultern hoch, Körper weicht zurück, schneller Atem, Hände zittern.
    - Wut: Brauen tief und zusammen, Augen schmal, Kiefer fest, Kopf nach vorn, Fäuste, harte Bewegungen.
    - Freude: Wangen hoch, Fältchen an den Augen, offene Schultern, leichte, federnde Bewegungen.
    - Trauer: Brauen innen hoch, Lider schwer, Mundwinkel unten, Schultern fallen, langsame Bewegungen, Atem stockt.
12. Augen sehen etwas an, springen in kleinen Sprüngen weiter und blinzeln unregelmäßig (alle 2 bis 6 Sekunden, bei Angst öfter). Erst die Augen, dann der Kopf, dann der Körper. Nie starr.
13. Gesicht und Gesten leben immer, auch beim Zuhören. Neutral höchstens etwa 2 Sekunden. Links und rechts nie genau gleich, nie alles im selben Takt.
14. Der Mund passt zu jedem Wort: bei M, B, P Lippen zu, bei O und U rund, bei A weit offen, bei F und W Unterlippe an den Zähnen. Zeiten der Laute aus der fertigen Stimme nehmen. In Pausen zu. Nur wer spricht, bewegt den Mund.

## E. Tempo
15. Alle 3 Sekunden passiert etwas Neues: andere Kamera, Handlung, Reaktion, Gegenstand oder Ort. Passend zur Geschichte, nicht hektisch.

## F. Ton (für Ali das Wichtigste)
16. Alles, was man sieht, hört man auch: Schritte, Türen, Stoff, Tassen, Atem, Stühle. Wer weint, schluchzt oder schnieft hörbar. Wer lacht, lacht hörbar, auch ein Schmunzeln hat einen kleinen Laut. Jedes Monster hat eigene Laute: beim Auftauchen, beim Angreifen und leise dazwischen. Dazu in jeder Szene der Klang des Raums und passende Musik. Genau auf das Bild gelegt, Stimme immer gut verständlich.
    - **Umgebung** leicht im Hintergrund, sobald sie im Bild ist: Regen, Sturm, Wind und Luft, wenn es passt, Autos mit Motor und Reifen, Züge mit den Rädern auf den Schienen. Was näher kommt, wird lauter, was wegfährt, leiser, drinnen klingt es gedämpft.
    - **Herzrasen ist sehr wichtig:** Hat jemand Angst, schlägt das Herz laut und deutlich im Vordergrund, wird mit der Angst schneller und danach wieder ruhiger. Andere Geräusche dabei leiser.
    - **Am Handy hörbar** (Ali, 27.12.): Handylautsprecher geben unter etwa 250 Hz fast nichts wieder. Herz nur mit `d_herzrasen` und `d_herzschlag` (`k.herz()`), nie mit dem alten `heart`. Tiefe Schläge (`thud`, `kick`) und `snore` nie allein: einen hellen Anteil dazulegen (Knacken, Klappern, Stoff). Jeden neuen Klang mit `python3 engine/handy_check.py` prüfen.
17. **Nur ElevenLabs** (Ali, 26.12.: „alle Geräusche, alle Soundtracks und alles nur mit 11 Labs. Kein anderer darf benutzt werden. Und alle müssen abgespeichert werden."). Nichts von Mixkit, Pixabay, YouTube, vidIQ oder anderen, keine selbst berechneten Töne. `engine/mix.py` bricht bei neuen Folgen ab, wenn ein Klang ohne ElevenLabs-Datei vorkommt.
    - Zuerst in der gemeinsamen Sammlung der Zentrale nachsehen (Ort beim Büro erfragen, dieses Repository ist öffentlich) und in `audio/elevenlabs/`. Fehlt etwas, einmal in guter Qualität machen, bei häufigen Lauten 2 bis 3 Varianten, speichern und mit Name, Beschreibung und Link dem Büro melden. Vorher das Guthaben ansehen: Die Stimmen gehen vor.
    - Musik: Der normale Anschluss macht keine ganzen Stücke, aber Klangteppiche, Spannung, Klavier oder Rhythmus als Sound bis 30 Sekunden, auch nahtlos wiederholbar. Klingt es nicht gut genug, lieber nur Raumklang und Geräusche.
18. Die Stimme klingt flüssig, nicht abgehackt. Ganze Absätze oder Szenen am Stück aufnehmen. Muss es in Teilen sein, den Text davor und danach mitgeben, wo das geht. Satzzeichen so setzen, wie ein Mensch spricht, keine Punkte mitten im Gedanken. Nie in ein Wort oder einen Atemzug schneiden, weich blenden, Pausen natürlich lassen, Tempo und Lautstärke gleich halten. Vor dem Bauen den ganzen Ton prüfen.

## G. Stift und Schreiben (hier passieren viele Fehler)
19. **Haltung:** Der Stift liegt vorn zwischen Daumen und Zeigefinger und ruht auf dem Mittelfinger, Ring- und kleiner Finger sind locker eingerollt. Er zeigt schräg nach hinten zur Schulter, die Spitze nach unten.
20. **Schreiben:** Der Handballen liegt auf dem Tisch, die Spitze berührt das Papier. Finger und Handgelenk machen kleine Striche auf und ab, die Hand wandert die Zeile entlang, hebt zwischen Wörtern kurz ab und springt am Ende in die nächste Zeile. Die Schrift erscheint genau an der Spitze, im selben Tempo. Die andere Hand hält das Papier, der Blick folgt dem Stift, dazu das Kratzen auf dem Papier.
21. **An der Tafel:** Arm gehoben, Kreide an der Tafel, die Bewegung kommt aus Arm und Schulter.

## H. Welt und Hintergründe
22. Hintergrund, Umgebung, Gebäude und Fahrzeuge sind sehr detailreich und sehen sehr schön aus, passend zum Stil. Keine leeren Räume, keine glatten Klötze: echte Materialien mit Gebrauchsspuren, Kleinkram, der zum Ort passt, Tiefe aus Vorder-, Mittel- und Hintergrund, stimmungsvolles Licht mit Schatten, etwas Leben (Blätter, Staub, Regen, Menschen, Verkehr). Figuren bleiben trotzdem gut zu erkennen.
23. Fahrzeuge haben Innenraum, Scheiben mit Spiegelung, Lichter, Kennzeichen (erfundene) und drehende Räder, die lenken und auf der Straße stehen. Sie federn beim Bremsen.
24. Gute Orte und Fahrzeuge speichern und wiederverwenden.

## I. Wege und Zusammenstöße
25. Niemand läuft und kein Auto fährt gegen eine Wand, außer es passt zur Handlung. Wege vorher planen: Figuren gehen um Hindernisse herum, Fahrzeuge bleiben auf der Straße, halten Abstand und lenken rechtzeitig.
26. Gehört ein Zusammenstoß zur Geschichte, hat er eine Wirkung: Aufprall, Reaktion, Schaden und Geräusch.

## J. Ende (Ali, 26.12.: „Sag das allen Kanälen.")
27. **Kein schwarzes Schlussbild.** Jedes Video, ob Folge, Teil oder Short, endet direkt nach dem letzten starken Moment, zum Beispiel der Auflösung oder dem letzten Satz des Epilogs. Kein Abspann, kein Ausblenden ins Schwarze.
28. Die Frage an die Zuschauer steht vorher über der laufenden letzten Szene oder im ersten Kommentar, nie allein auf einem schwarzen oder stehenden Bild. Dasselbe gilt für „GANZE FOLGE AUF YOUTUBE".
29. Grund: Bei einem Horror-Short schauten kurz vor Schluss noch rund 60 % zu, beim schwarzen Bild mit der Frage nur noch etwa 20 %.
30. Prüfen: `ffmpeg -sseof -10 -i VIDEO -vf blackdetect=d=0.1:pic_th=0.95 -an -f null -` darf nichts melden. Gilt für neue und laufende Arbeit; was online oder geplant ist, bleibt.

## So klappt es ohne Extra-Runden
- Vor dem Bauen die Geschichte einmal auf Logik lesen: Warum passiert das? Was war davor? Fehlt ein Schritt?
- Für jede Einstellung festhalten: Körper, Hände (was halten sie wie), Gesicht und Augen, was ist nach 3 Sekunden neu, welche Sounds.
- Gegenstände fest mit der Hand verbinden, eigener Griff je Gegenstand. Hände und Füße über Zielpunkte steuern (IK). Gute Griffe, Gänge und Gesichter speichern und wiederverwenden.
- Vor dem großen Rechnen eine kleine Vorschau mit wenigen Bildern je Einstellung ansehen, vor allem dort, wo eine Hand etwas oder das Gesicht berührt. Zu schwierig? Einfacher planen.

## Was das für unseren Stil ändert
- **Trockenes Spiel bleibt**, heißt aber klein, nicht leer: Lider, Brauen, Blick und Atem bewegen sich weiter. `neutral` und `deadpan` höchstens 2 Sekunden am Stück, danach eine kleine Regung. Starke Gefühle zeigt der ganze Körper.
- **Treffer** (`LANGFILM.md`, „alles steht still"): nur die beteiligten Figuren halten 4 bis 6 Bilder, Kamera und Umgebung laufen weiter.
- **Zeitstopp und ähnliche Regeln der Folge** sind vom Skript verlangt und erlaubt. DU oder die Kamera bewegt sich dabei weiter.
- **Lange Einstellungen** (über 3 Sekunden) brauchen innen etwas Neues: Reaktion, Blick, Gegenstand oder Kamera.
