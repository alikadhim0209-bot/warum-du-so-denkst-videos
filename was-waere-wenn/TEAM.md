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
- Fehlen die Ausschnitte (`fokus_*.json`), schreibt `engine/fokus.js` sie aus den Szenen.
