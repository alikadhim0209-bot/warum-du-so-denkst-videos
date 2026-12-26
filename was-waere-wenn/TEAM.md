# Arbeiten im Team: mehrere Chats bauen eine Folge

Ali schaut nicht zu: keine Rückfragen, selbst entscheiden, Deutsch, kurze Meldungen.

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
- Keine Kurzclips mehr. Jede Folge wird lückenlos in Teile von 2:30 bis 2:58 geschnitten, nie über 3:00, nur der letzte darf kürzer sein. Getrennt wird mitten in der Spannung.
- Schnittliste `<folge>/teile.json` (erste Zeile, Aufhänger im Bild, Titel, Text, erster Kommentar), gerechnet mit `python3 engine/hochformat.py <folge> <film> <mix.wav> uebergabe/<epNN> <ziel> --teile`. „Teil N“ steht im Bild, im Titel und im Text.
- Im Text, nie im Bild, eine eigene Zeile: „▶️ Das ganze Video findest du auf YouTube: @alis.clips_22“, dazu „(ab TT.MM.)“, wenn die Folge noch nicht online ist. Das Datum vorher in Metricool nachsehen.
- Mit Erlaubnis der Reihe nach, Teil 2 nie vor Teil 1. Andere Videos dürfen dazwischen liegen.
- Fehlen die Ausschnitte (`fokus_*.json`), schreibt `engine/fokus.js` sie aus den Szenen. Es kennt nur Köpfe, keine Uhrzeiten, Schilder, Hände und Gegenstände: danach immer jede nahe Einstellung mit `engine/fokus_bogen.py` ansehen, im Zweifel `"ganz": true`.

## Natürliche Bewegung (Vorgabe vom 26.12.2026, ab Folge 11, geht älteren Regeln vor)
Ziel: Alles sieht natürlich aus und beim Anschauen fällt kein Fehler auf. Nicht durch mehr Reparaturrunden, sondern weil es von Anfang an richtig gebaut wird. Folgen 1 bis 10 bleiben, wie sie sind. Jeder Unterchat bekommt diesen Abschnitt.

1. **Skelett für jede Figur**, passend zum Körper: Ein Hund läuft wie ein Hund, eine Spinne wie eine Spinne. Gelenke beugen nur in die richtige Richtung. Beim Gehen, Rennen, Sitzen, Hinlegen, Greifen und Umdrehen gehen Hüfte, Schultern, Arme, Beine und Kopf mit.
2. **Hände:** fünf Finger, richtige Seite, natürliche Haltung. Finger liegen um den Gegenstand herum, nie hindurch. Er hängt fest an der Hand und wird benutzt wie in echt: Taschenlampe am Griff mit Licht nach vorn, Handy mit dem Bildschirm zum Gesicht, Türklinke wirklich gedrückt.
3. **Nichts geht durch etwas durch:** keine Möbel, Wände, Figuren, Kleidung, Haare oder Arme. Füße stehen fest auf dem Boden, sie schweben und rutschen nicht.
4. **Mensch, kein Roboter:** Mimik, Blick und Gesten passen zum Satz. Neutral höchstens etwa 2 Sekunden. Wer zuhört, reagiert auch.
   - Augen sehen etwas an, wandern in kleinen Sprüngen, blinzeln unregelmäßig. Erst die Augen, dann der Kopf, dann der Körper.
   - Brauen, Lider, Wangen und Mund arbeiten zusammen.
   - Atmen, Gewicht verlagern, Nebenbewegungen. Links und rechts nie genau gleich, nie alles im selben Moment oder Takt.
5. **Mund passt zur Stimme:** Bei M, B und P sind die Lippen zu, bei O und U rund, bei A weit offen, bei F und W liegt die Unterlippe an den Zähnen. Die Lautzeiten kommen aus der fertigen Stimme, nicht aus der Lautstärke. In Pausen ist der Mund zu. Nur wer spricht, bewegt den Mund, beim Erzähler niemand.
6. **Spätestens alle 3 Sekunden etwas Neues:** Kamera, Handlung, Reaktion, Gegenstand oder Ort. Passend zur Geschichte, nicht hektisch. Das gilt auch innerhalb langer Fahrten.
7. **Ganz flüssig:** weich an und aus, kein Ruckeln, Springen, Gleiten, kein Standbild. Hier 60 echte Bilder pro Sekunde.
8. **Logisch und passend zum Skript.** Unnatürlich bewegt sich nur, was das Skript so verlangt.
9. **Anschlüsse stimmen:** nach dem Schnitt gleiche Kleidung, gleicher Gegenstand in derselben Hand, gleiche Uhrzeit, passende Größen. Figuren sehen dorthin, wo ihr Gegenüber wirklich steht.

**So klappt es ohne Extra-Runden**
- Im Regieplan steht je Einstellung: Körper / Hände (was, wie gehalten) / Gesicht und Blick / Was ist nach 3 Sekunden neu?
- Gegenstände immer mit `hold` an die Hand, mit eigenem Griff je Gegenstand. Hände und Füße über Zielpunkte (IK). Gute Griffe, Gänge und Gesichter speichern und wiederverwenden.
- Vor dem großen Rechnen eine kleine Vorschau mit wenigen Bildern je Einstellung, vor allem jeder Moment, in dem eine Hand etwas berührt. Zu schwierig? Einfacher planen, nicht später reparieren.

**Das kann die Engine noch nicht. Die Leitung baut es, bevor die Szenen von Folge 11 beginnen:**
- `mouth()` in `engine/rig.js` öffnet den Mund nur nach Lautstärke. Es fehlen Mundformen je Laut und Lautzeiten in `timeline.json`.
- `hand()` zeichnet je nach Haltung 3 oder 4 Finger statt 5. Es fehlen Griffe, bei denen die Finger vor und hinter dem Gegenstand liegen.
- Skelette für Tiere, sobald eine Folge ein laufendes Tier braucht.
- Blinzeln läuft je Figur in festem Takt und muss unregelmäßig werden.

**Fragen an Ali** sind ohne Nachlesen verständlich: erst Kanal und Video, dann was zu entscheiden ist, dann was ohne Antwort passiert. Keine Fachwörter, zwei bis vier klare Antworten zur Auswahl, die Empfehlung dazu.
