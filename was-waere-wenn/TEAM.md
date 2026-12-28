# Arbeiten im Team: mehrere Chats bauen eine Folge

Ali schaut nicht zu: keine Rückfragen, selbst entscheiden, Deutsch, kurze Meldungen.
Bleibt doch eine Frage offen: erst die Leitung fragen, die Leitung den Hauptchat, nie Ali direkt. Nur was allein Ali erlauben kann (Geld, Veröffentlichen, Löschen, Zugänge), sammelt der Hauptchat und fragt ihn in einer kurzen Nachricht. Ohne sein Ja bleibt es liegen.
Pflicht vor dem Bauen: `FILM_AM_STUECK.md`, `PHYSIK.md` und `WELT3D.md` ganz lesen, für das Titelbild `VORSCHAUBILDER.md` (Ali, 27.12.).
Feste Regeln von Ali (26.12.) für alle Teile: kein Video ohne belegte ElevenLabs-Stimme, und aus jeder langen Folge höchstens 3 Hochformat-Teile von 2:30 bis 2:58, Teil 1 bis 3 der Reihe nach, sonst keine Clips daraus (`SKILL.md`). Keine Standbilder, jede Abgabe besteht die `freezedetect`-Prüfung. Neue Folgen mit 60 Bildern je Sekunde (`FPS=60` vor jeden Engine-Befehl), Hauptfigur spricht Ben statt Thomas. Höchstens 3 Videos am Tag je Kanal, eine lange Folge darf als viertes dazu. Fertige Videos nur als Entwurf in „Nicht geplant“ ablegen, Termine erst nach Alis Ja. Ein Unterchat meldet fertige Videos der Leitung oder dem Hauptchat, der gibt sie ans Büro für „Ungeplant“; „fertig“ erst sagen, wenn das Video dort steht (`SKILL.md`).

**Pflicht für alle Teile, vor dem ersten Bild vollständig lesen: `NATUERLICH.md`** (Alis Regel für Logik, Körper, Hände, Schreiben, Gesicht, Tempo, Ton, Hintergründe, Wege und Ende, geht allem anderen vor). Die Leitung prüft damit das Skript, jeder Bau-Agent seine Einstellungen, jeder Prüfer das Ergebnis.

## Rollen
- **Leitung (Teil A)** je Folge: Skript, Stimmen, `timeline.json`, `cast.js`, gemeinsame Kulissen, eigene Kapitel, am Ende Ton, Thumbnails, Texte und Schlusskontrolle.
- **Teile B bis E:** je ein Block Kapitel, komplett in Version 2, bis zum geprüften stummen Video.

## Ablauf
1. Die Leitung pusht so früh wie möglich die **Basis** auf ihren Branch: `script.txt`, `timeline.json` (auch in `build/` nötig, siehe SITZUNG.md; im Repo unter `<folge>/timeline.json`), `cast.js` mit ALLEN Figuren der Folge, Regeln für wiederkehrende Effekte. Danach Meldung an alle Teile.
2. Bis dahin sofort anfangen: einrichten, lesen, Einstellungen planen, eigene Kulissen und Fahrten als Entwurf bauen. Kein Leerlauf, aber auch kein Warten in Schleifen: Ist alles Mögliche getan, Zug beenden, die Meldung der Leitung weckt dich.
3. Basis holen: `git fetch origin <Leitungs-Branch> && git merge --no-edit FETCH_HEAD` (bei flachem Klon vorher `git fetch --deepen=50 origin`). Nach der Basis sind Zeiten, Figuren und Sätze **fest**. Änderungswünsche an die Leitung, nicht selbst ändern.
4. Ein Kapitel nach dem anderen fertig machen und sofort pushen.

## Damit nichts kollidiert
- Jeder pusht nur auf den eigenen Branch und fasst nur eigene Kapitel und eigene Kulissendateien an.
- Fahrten und neue Kulissen tragen Folge und Teil im Namen, z. B. `e2b_…`, `e3d_…`.
- Engine-Änderungen nur klein und rein ergänzend, in der Abgabe nennen. Version 1 und Folge 1 bleiben unverändert.
- Gemeinsame Kulissen baut nur der genannte Eigentümer, früh als Entwurf pushen und den Mitnutzern melden.

## Viele Helfer im eigenen Chat
Mit vielen Agenten parallel arbeiten (Workflow oder Agent, ausdrücklich gewünscht): je Kapitel ein Bau-Agent, dazu getrennte Agenten für Kulissen und eine unabhängige Prüfung jedes Kapitels durch jemanden, der es nicht gebaut hat. Der Rechner hat nur 4 Kerne und 16 GB: Denken, Planen und Ansehen parallel, aber höchstens 2 schwere Rechnungen (Blender, Rendern) gleichzeitig. Dafür eine einfache Sperre mit `flock` benutzen. Befehle unter 2 Minuten oder im Hintergrund.

## Bild
- V2=1, `shots3d/`, drehbare Figuren, echte 3D-Kamerafahrten, Schatten. Vorhandene Kulissen zuerst wiederverwenden.
- Einstellungen im Median rund 1,8 s, gemischt 0,8 bis 4 s, höchstens ein Viertel frontal, sonst Halbprofil, Profil, Rücken, über die Schulter, von oben, Totale.
- Trockenes, ruhiges Spiel, halb geschlossene Lider, kleine Gesten, nach jeder Pointe 0,5 bis 1 s stehen lassen. HUMOR.md gilt.
- Bild hell und gut erkennbar, Figuren stehen auf dem Boden, Gesichter nicht verdeckt oder abgeschnitten, Gegenrichtungen ausgestattet.
- Etwa 5 bis 6 Fahrten je Kapitel, mehrfach nutzen. Erst Entwürfe als Bogen ansehen, dann `--final`. Hintergründe in voller Auflösung.
- Der erste Shot jedes Kapitels beginnt mit hartem Schnitt (fade erlaubt).
- Stil-Regel: Vom Originalkanal nur Machart und Humor-Mechanik, nie Figuren, Sätze, Gags oder Logo.

## Prüfen
`check` ohne Fehler, Video in Bilder zerlegen (4 je Sekunde), ganz ansehen, grobe Fehler beheben: Sprünge, zerrissene Arme, schwebende Figuren, falsche Verdeckung, Löcher. Kleinigkeiten nur notieren.

## Abliefern (eigener Branch)
- Code: `shots3d/`, `sets/`, `sets/fahrten/`
- stumm: `uebergabe/<ep02|ep03|ep04>/<kapitel>.mp4`, 1920x1080, 30 fps, exakt die Bildzahl aus `render.js --ch <kapitel>`, H.264 crf 20, unter 90 MB
- Geräusche: `uebergabe/<ep..>/events_<teil>.json`
- Meldung mit send_message an die Leitung, und am Ende eine an den Hauptchat: Kapitel, Bildzahl, was offen ist.

Das Repository ist öffentlich: keine privaten Angaben, keine Schlüssel. Kein Pull Request. Nichts veröffentlichen. ElevenLabs benutzt nur die Leitung; jeder Aufruf genau einmal. Stimmen ab Folge 8 mit Gefühlsregie je Zeile, siehe `audio/elevenlabs/README.md`.

## Ab Folge 11
- 60 Bilder pro Sekunde, Bewegung nach ENGINE.md „Version 3: Bewegung“: nichts steht still.
- Einplanen macht nur die Leitung: höchstens 3 Videos am Tag je Kanal, ein langer Film darf als viertes dazu (YouTube und TikTok zusammen zählen als eins). Entwürfe zählen nicht. 6 Stunden Abstand zwischen den Shorts, das letzte spätestens um 22 Uhr. Vorher den Tag ansehen, auch was schon online ist; ist er voll, nächster freier Tag.

## Hochformat und Einplanen (gilt ab sofort, geht älteren Regeln vor)
- Nichts einplanen, auch keine ganze Folge: Alles kommt als Entwurf nach „Nicht geplant“. Einen Termin gibt es erst mit Alis Erlaubnis. Das Datum am Entwurf ist nur ein Platzhalter.
- **Höchstens 3 Teile je Folge** (Vorgabe vom 26.12.2026), nicht mehr die ganze Folge: Teil 1 bis 3 der Reihe nach ab Anfang, je 2:30 bis 2:58, nie über 3:00. Getrennt wird mitten in der Spannung. Höchstens 1 Teil aus einem Long am Tag, die anderen Plätze gehören eigenen Shorts.
- Folgen 1 bis 10: Teil 4 und höher und die 36 älteren Kurzclips bleiben in Metricool Entwurf. Nicht einplanen, nicht löschen, nicht neu melden, nichts dafür nachbauen.
- Schnittliste `<folge>/teile.json` (erste Zeile, Aufhänger im Bild, Titel, Text, erster Kommentar), gerechnet mit `python3 engine/hochformat.py <folge> <film> <mix.wav> uebergabe/<epNN> <ziel> --teile`. „Teil N“ steht im Bild, im Titel und im Text.
- Im Text, nie im Bild, eine eigene Zeile: „▶️ Das ganze Video findest du auf YouTube: @alis.clips_22“, dazu „(ab TT.MM.)“, wenn die Folge noch nicht online ist. Das Datum vorher in Metricool nachsehen.
- **Fertig heißt: bei „Ungeplant“ zu sehen.** Vorher nie „fertig“ an Ali. Teile legt die Leitung als Entwurf in Metricool ab, das reicht. Jedes andere fertige und geprüfte Video, auch eine verbesserte Fassung eines schon geplanten, meldet sie sofort der Videozentrale: Kanal, Titel, Short oder Long, fester Link mit Commit, dazu der Termin der alten Fassung. Unterchats melden ihrer Leitung. Proben und einzelne Kapitel nicht.
- Einen Termin bekommt nur, was Ali auf der Seite der Videozentrale einplant. Teil 2 nie vor Teil 1.
- **Kein schwarzes Schlussbild** (feste Regel vom 26.12.2026, für Folgen, Teile und Shorts): Das Video endet direkt nach dem letzten starken Moment. Eine Frage an die Zuschauer steht vorher über der laufenden letzten Szene oder im ersten Kommentar, nie allein auf schwarzem oder stehendem Bild. Gilt für alles Neue und alles in Arbeit; was online oder geplant ist, bleibt.
- Fehlen die Ausschnitte (`fokus_*.json`), schreibt `engine/fokus.js` sie aus den Szenen. Es kennt nur Köpfe, keine Uhrzeiten, Schilder, Hände und Gegenstände: danach immer jede nahe Einstellung mit `engine/fokus_bogen.py` ansehen, im Zweifel `"ganz": true`.

## Alles natürlich, logisch und hochwertig (Vorgabe vom 26.12.2026, ab Folge 11, geht älteren Regeln vor)
Ziel: Alles sieht natürlich und logisch aus, klingt hochwertig, und beim Anschauen fällt kein Fehler auf. Nicht durch mehr Reparaturrunden, sondern weil es von Anfang an richtig gebaut wird. Folgen 1 bis 10 werden nur nach der Physik-Regel unten nachgebessert. Jeder Unterchat bekommt diesen Abschnitt vollständig.

**Logik**
1. Alles hat einen Grund, den man sieht. Nichts passiert aus dem Nichts.
2. Übertreibung ist als Stilmittel erlaubt, die Logik dahinter stimmt trotzdem.
3. Handlungen ganz zeigen: hinlaufen, Klinke drücken, Tür öffnen, hinausrennen. Ein Schnitt darf die Kamera wechseln, aber keinen Schritt auslassen, den man vermisst.
4. Anschlüsse stimmen: gleiche Kleidung, gleicher Gegenstand in derselben Hand, gleiche Uhrzeit, passende Größen. Blicke gehen dorthin, wo das Gegenüber steht.

**Körper**
5. Skelett für jede Figur, passend zum Körper, auch für Tiere. Gelenke beugen nur in die richtige Richtung. Gehen, Rennen, Sitzen, Hinlegen und Greifen bewegen den ganzen Körper.
6. In Ruhe liegen Arme, Hände und Beine natürlich: auf dem Tisch, im Schoß, locker am Körper. Nie grundlos in der Luft.
7. Nichts geht durch etwas durch, auch kein Arm durchs eigene Gesicht. Füße stehen fest, sie schweben und rutschen nicht. Niemand läuft und kein Auto fährt gegen eine Wand, außer es gehört zur Handlung; dann mit Aufprall, Reaktion, Schaden und Geräusch. Wege vorher planen, Fahrzeuge bleiben auf der Straße, halten Abstand und lenken rechtzeitig.
8. Ganz flüssig: weich an und aus, kein Ruckeln, Springen, Gleiten, kein Standbild. Hier 60 echte Bilder pro Sekunde. Unnatürlich bewegt sich nur, was das Skript so verlangt.

**Hände und Gegenstände**
9. Fünf Finger, richtige Seite. Jeder Gegenstand wird wirklich angefasst, Finger liegen außen herum, nichts rutscht: Tasse am Henkel, Schlüssel zwischen Daumen und Zeigefinger, Taschenlampe am Griff mit Licht nach vorn, Handy mit dem Bildschirm zum Gesicht.
   - **Stift:** vorn zwischen Daumen und Zeigefinger, ruht auf dem Mittelfinger, Ring- und kleiner Finger locker eingerollt. Er zeigt schräg nach hinten zur Schulter, Spitze nach unten.
   - **Schreiben:** Handballen auf dem Tisch, Spitze auf dem Papier. Kleine Striche aus Fingern und Handgelenk, die Hand wandert die Zeile entlang, hebt zwischen Wörtern kurz ab und springt in die nächste Zeile. Die Schrift erscheint genau an der Spitze, im selben Tempo. Die andere Hand hält das Papier, der Blick folgt, dazu das Kratzen.
   - **Tafel:** Arm gehoben, Kreide an der Tafel, die Bewegung kommt aus Arm und Schulter.
10. Tränen, Schweiß, Blut, Wasser und Getränke sind flüssig: Sie entstehen, laufen nach unten, werden langsamer, tropfen und hören auf. Nie ein aufgeklebter Fleck. Beim Weinen werden erst die Augen feucht, dann löst sich eine Träne.

**Gesicht und Gefühl**
11. Gefühle sieht man in Gesicht und Körper zugleich. Sie bauen sich auf und klingen ab, sie springen nicht um.
   - Angst: Brauen hoch und zusammen, Augen weit, Mund angespannt, Schultern hoch, weicht zurück, schneller Atem, Hände zittern.
   - Wut: Brauen tief und zusammen, Augen schmal, Kiefer fest, Kopf nach vorn, Fäuste, harte Bewegungen.
   - Freude: Wangen hoch, Fältchen an den Augen, offene Schultern, federnde Bewegungen.
   - Trauer: Brauen innen hoch, Lider schwer, Mundwinkel unten, Schultern fallen, langsam, Atem stockt.
12. Augen sehen etwas an und wandern in kleinen Sprüngen. Blinzeln unregelmäßig alle 2 bis 6 Sekunden, bei Angst öfter. Erst die Augen, dann der Kopf, dann der Körper.
13. Gesicht und Gesten leben immer, auch beim Zuhören. Neutral höchstens etwa 2 Sekunden. Links und rechts nie genau gleich, nie alles im selben Takt.
14. Mund passt zu jedem Wort: bei M, B, P Lippen zu, bei O und U rund, bei A weit offen, bei F und W Unterlippe an den Zähnen. Lautzeiten aus der fertigen Stimme, nicht aus der Lautstärke. In Pausen zu. Nur wer spricht, bewegt den Mund, beim Erzähler niemand.

**Tempo und Welt**
15. Spätestens alle 3 Sekunden etwas Neues: Kamera, Handlung, Reaktion, Gegenstand oder Ort. Auch in langen Fahrten, aber nicht hektisch.
16. Hintergründe, Gebäude und Fahrzeuge sind sehr detailreich und schön, im Stil der Reihe: Gebrauchsspuren, passender Kleinkram, Vorder-, Mittel- und Hintergrund, Licht mit Schatten, etwas Leben (Blätter, Staub, Regen, Menschen, Verkehr). Fahrzeuge haben Innenraum, spiegelnde Scheiben, Lichter, Kennzeichen, drehende und lenkende Räder und federn beim Bremsen. Figuren bleiben gut zu erkennen. Gute Orte und Fahrzeuge in `sets/` speichern und wiederverwenden.

**Ton**
17. Alles, was man sieht, hört man auch, genau auf dem Bild: Schritte, Türen, Stoff, Tassen, Atem, Stühle. Weinen, Lachen und Schmunzeln haben hörbare Laute. In jeder Szene der Klang des Raums. Die Stimme bleibt immer gut verständlich.
18. Umgebung leicht im Hintergrund, sobald sie im Bild ist: Regen, Sturm, Wind, Autos mit Motor und Reifen, Züge mit Rädern auf Schienen. Was näher kommt, wird lauter, was wegfährt, leiser, drinnen gedämpft.
19. **Herzrasen:** Hat jemand Angst, schlägt das Herz laut und deutlich im Vordergrund, wird mit der Angst schneller und danach ruhiger. Andere Geräusche dabei leiser.
20. **Nur ElevenLabs für alle Geräusche und jede Musik.** Nichts von Mixkit, Pixabay, YouTube, vidIQ oder anderen, keine selbst berechneten Töne. Für Musik Klangteppiche, Spannung, Klavier oder Rhythmus als Geräusch bis 30 Sekunden, nahtlos wiederholbar. Klingt das nicht gut genug, lieber nur Raumklang und Geräusche.
21. Erst in der gemeinsamen Sammlung nachsehen (die Leitung holt die Dateien). Fehlt etwas, macht es die Leitung einmal gut, bei häufigen Lauten 2 bis 3 Varianten, speichert es in `audio/elevenlabs/geraeusche/` und meldet es an die Sammlung. Vorher das Guthaben ansehen, Stimmen gehen vor.
22. Stimmen fließen: ganze Absätze am Stück aufnehmen, Satzzeichen wie gesprochen. Nie in ein Wort oder einen Atemzug schneiden, weich blenden, Pausen natürlich lassen, Tempo und Lautstärke gleich halten. Vor dem Bauen den ganzen Ton prüfen.

**So klappt es ohne Extra-Runden**
- Vor dem Bauen die Geschichte einmal nur auf Logik lesen: Warum passiert das? Was war davor? Fehlt ein Schritt?
- Im Regieplan steht je Einstellung: Körper / Hände (was, wie gehalten) / Gesicht und Blick / Was ist nach 3 Sekunden neu? / Geräusche.
- Gegenstände immer mit `hold` an die Hand, mit eigenem Griff je Gegenstand. Hände und Füße über Zielpunkte (IK). Gute Griffe, Gänge und Gesichter speichern und wiederverwenden.
- Vor dem großen Rechnen eine kleine Vorschau mit wenigen Bildern je Einstellung, vor allem dort, wo eine Hand etwas oder das Gesicht berührt. Zu schwierig? Einfacher planen, nicht später reparieren.

**Das kann die Engine noch nicht. Die Leitung baut es, bevor die Szenen von Folge 11 beginnen:**
- `mouth()` in `engine/rig.js` öffnet den Mund nur nach Lautstärke. Es fehlen Mundformen je Laut und Lautzeiten in `timeline.json`.
- `hand()` zeichnet je nach Haltung 3 oder 4 Finger statt 5. Es fehlen Griffe mit Fingern vor und hinter dem Gegenstand, dazu Stift halten und Schreiben.
- Blinzeln läuft je Figur in festem Takt und muss unregelmäßig werden.
- Fließende Tränen und Tropfen, Skelette für Tiere und Fahrzeuge mit Federung, sobald eine Folge sie braucht.
- Ton: 32 Geräusche aus `audio/sfx.py` und alle 11 Stücke aus `audio/musik.py` sind selbst berechnet und dürfen ab Folge 11 nicht mehr benutzt werden. Ersatz von ElevenLabs. Herzrasen und Umgebung mit Entfernung und Dämpfung fehlen im Mischer `engine/mix.py`.


## Echte Physik (feste Regel vom 27.12.2026, gilt auch für alles Fertige, das noch nicht online ist)
Übertreiben ist erlaubt, Gewicht, Richtung und Folge stimmen immer. Superkräfte folgen in der ganzen Geschichte derselben Regel.
- **Maßstab zuerst:** Mensch 1,75 m, Tür 2 m, Tischplatte 0,75 m, Sitz 0,45 m, Auto 4,5 m. Schwerkraft 9,81.
- **Fallen** wird immer schneller, landet hart, nie weich abgebremst: 0,75 m = 0,39 s, 1 m = 0,45 s, 1,75 m = 0,60 s, 3 m = 0,78 s, 10 m = 1,43 s. Leicht und schwer gleich schnell, nur Blätter, Federn, Papier und Stoff bremst die Luft. In der Engine: `fall` und `steig`.
- **Springen:** 20 cm hoch = 0,40 s in der Luft, 40 cm = 0,57 s, 60 cm = 0,70 s. Vorher in die Knie, bei der Landung Knie beugen, dann aufrichten. Geworfenes fliegt im Bogen. Zeitlupe nur für alles im Bild zugleich.
- **Gewicht:** Schwerpunkt über den Füßen. Schweres kommt langsam in Gang und hält langsam an, der Körper lehnt sich dagegen. Weiches drückt sich ein. Beim Losgehen, Bremsen und Abbiegen neigt sich der Körper.
- **Gehen:** Füße rutschen nie, Schrittlänge mal Schritte je Sekunde ist genau das Tempo. Beim Rennen kurz beide Füße in der Luft.
- **Stoß:** Beide Seiten reagieren, das Leichte fliegt weiter. Ein Ball springt gut auf die halbe Fallhöhe zurück, jeder Sprung niedriger und kürzer. Glas, Holz und Metall kippeln und bleiben liegen. Gleitendes wird langsamer.
- **Haare, Stoff, Seile** folgen mit Verzögerung und schwingen aus. Pendel: 25 cm = 1 s hin und her, 1 m = 2 s, 4 m = 4 s, der Takt bleibt gleich.
- **Flüssiges** sucht den tiefsten Punkt, bleibt waagerecht und schwappt nach. Rauch und Dampf steigen, werden breiter und dünner. Regen sind schnelle Striche, Schnee taumelt mit 0,5 bis 1 m/s.
- **Wind:** eine Richtung je Szene für alles zugleich, in Böen.
- **Licht:** eine bekannte Quelle, alle Schatten passen dazu, unter jedem Fuß und Gegenstand ein Kontaktschatten.
- **Klang:** erst der Blitz, dann der Donner. Weit weg leiser und dumpfer. Schwer klingt tief, leicht hell. Schritte passen zum Boden.
- **Groß und klein:** Große Dinge bewegen sich langsamer (12 m groß: 2,6-mal so lang wie ein Mensch), kleine Tiere schnell und ruckweise.

## Leute länger halten (feste Regel vom 27.12.2026)
- **Bild 1:** eine Figur mit Gesicht mitten in der Handlung, nie Landschaft, leerer Raum, Hand allein, Karte oder Logo. Frage oder Widerspruch bis Sekunde 3, der erste Haken bis Sekunde 8. Sekunde 0 bis 30 zeigt die stärkste Szene und das offene Rätsel, erst danach die Erklärung.
- Alle 10 bis 15 Sekunden wird es schlimmer: Einwand, Zahl, neue Gefahr. Vor jedem Kapitelende eine neue offene Frage, keine stillen Titelkarten.
- Auflösung so spät wie möglich, danach höchstens 5 bis 6 Sekunden, kein Nachwort. Der letzte Satz führt am besten zum ersten Bild zurück.

## Wie ein Film am Stück (Vorbild vom 27.12.2026, nur die Machart)
- Eine Figur, ein Ziel, ein Weg. Zwischen zwei Szenen passt „deshalb“ oder „aber“, nie nur „und dann“.
- Anschluss im Bild: Eine Bewegung läuft über den Schnitt weiter, rechts hinaus heißt links herein. Raumklang und Musik laufen über die Schnitte.
- Zwei bis drei Dinge tauchen früh nebenbei auf und werden am Ende entscheidend. Hinten läuft die Welt immer weiter.
- Zeigen statt erklären, der Erzähler sagt nie, was man ohnehin sieht. Die Kamera wechselt mit Sinn, meist 1,5 bis 5 Sekunden.
- Hindernisse werden größer, in der Mitte kippt es, im Finale kommt alles zusammen. Kurzer Schluss mit letzter Überraschung.

**Fragen an Ali** sind ohne Nachlesen verständlich: erst Kanal und Video, dann was zu entscheiden ist, dann was ohne Antwort passiert. Keine Fachwörter, zwei bis vier klare Antworten zur Auswahl, die Empfehlung dazu.

## 3D-Welten wie im Film (feste Regel ab Folge 11)
„Schöner machen“ reicht nie: Vor dem Bauen je Szene festlegen, welche Techniken man sieht, und genau diese einbauen. Fertige Folgen werden dafür nicht neu gebaut.
1. **Unebener Boden:** Dünen, Schnee, Wellen mit Noise verschieben, nie eine flache Platte.
2. **Bodenkontakt:** Füße und Räder stehen auf dem Boden, nicht darin (Höhe messen).
3. **Teilchen:** Sand, Staub, Atem, Schnee, Gischt. Feste Zufallszahl, kein Flackern.
4. **Echte Stoffe (PBR):** Rauheit und Metall je Material, nichts wie Plastik. Fast immer.
5. **Feine Rillen (Normal/Bump):** Holz, Sand, Putz, Stoff. Fast immer.
6. **Stoff im Wind:** Fahnen, Vorhänge, Jacken hängen nie steif.
7. **Viele Stücke, keins gleich:** Größe, Drehung, Farbe leicht mischen.
8. **Spiegelung:** Wasser, Pfützen, glatter Boden.
9. **Nebel und Lichtstrahlen** in Schichten.
10. **Blitze** mit Ästen und Licht auf der ganzen Szene; kurz, höchstens 3 je Sekunde.
11. **Bruch** in echte Stücke, mit Schwerkraft.
12. **Hände greifen genau, Füße bleiben stehen (IK).** Fast immer.
Draußen dazu 1, 3, 7, bei Wetter 9 und 10. Zuerst ein Testbild je Szene, dann rechnen.
Prüffrage: Sieht etwas nach Plastik aus? Ist der Boden glatt? Steckt ein Fuß im Boden? Hängt Stoff steif?

## Vorschaubilder, die auffallen (feste Regel ab Folge 11)
Je Video **eine** Idee, die zur Geschichte passt: 1 Fäden vom Kopf zu Dingen · 2 eine Figur in Farbe, Rest grau · 3 ein Kopf über der Menge · 4 Überwachungskamera · 5 Augen verdeckt · 6 Zeitung mit Frage · 7 anderes Ding statt Kopf · 8 Computer-Bildschirm ohne echte Logos · 9 zu viel auf einmal · 10 Kopf offen, Gedanken kommen heraus. Für diesen Kanal vor allem 2, 7, 9, 10.
Nur zeigen, was im Video vorkommt. Höchstens 4 Wörter, klein auf dem Handy lesbar. Nicht zweimal nacheinander dieselbe Idee. Kein Standbild ins Video einbauen.

## Bis zum Ende gucken (feste Regel ab 28.12.2026, geht vor älteren Längenangaben)
Neue Folgen: **8 bis 11 Minuten**, dicht erzählt. Kürzer und voll ist besser als lang mit Leerlauf.
1. **Sekunde 0 bis 3:** eine Figur mit Gesicht mitten in der stärksten Handlung. Kein Ort, kein Jahr, keine Titelkarte, keine Schrift auf leerem Grund.
2. **Bis Sekunde 10** weiß jeder, was auf dem Spiel steht. Eine Frage bleibt offen, die Antwort kommt erst kurz vor dem Schluss.
3. Nach dem Anfang geht die Handlung sofort weiter. Vorgeschichte und Regeln nur in Stücken von höchstens 10 bis 15 Sekunden, während etwas passiert.
4. In der ersten Hälfte keine Rückblende „eine Woche vorher“ und kein Aufruf zum Kommentieren.
5. Jede Szene macht es schlimmer. Wiederholt eine Szene nur einen Gag, fliegt sie raus.
6. Schluss direkt nach dem stärksten Moment. Kurze Teile ohne Schlusskarte und ohne leere Sekunden.
7. Kein abgehackter Satz, kein Sprung in der Musik, Tonspitze höchstens −1 dBTP in der fertigen Datei.
8. Zahl im Bild = gesprochene Zahl. Kleidung und Gegenstände sind vor und nach dem Schnitt gleich. Untertitel verdecken nichts, nichts ist angeschnitten, Schrift nur unter dem Stift.

**Bekanntes neu machen:** nie mit dem Thema anfangen, sondern mit dem Teil, den keiner kennt. Vor dem Bauen vier Sätze aufschreiben: Was ist neu? Was glauben alle falsch? Was läuft ab? Was ist der Beweis? Fehlt eine Antwort, erst den Text ändern. Echte Fakten müssen stimmen (gute Quelle), nichts versprechen, was das Video nicht zeigt, und nicht zweimal hintereinander derselbe Satzbau.

**Fertige Folge kürzen:** `python3 engine/dicht.py <ep> <film.mp4> <ep>/dicht.txt <aus.mp4>` nimmt ganze Sätze raus und mischt Musik und Geräusche neu. Danach `engine/dicht_hoeren.py <ep>` (hört jede Naht zurück) und den Naht-Bogen ansehen.
