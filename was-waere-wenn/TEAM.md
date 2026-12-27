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
- Etwa die Hälfte der Einstellungen unter 1,5 s, gemischt 0,8 bis 4 s, nie zweimal dasselbe Bild (`LANGFILM.md`), höchstens ein Viertel frontal, sonst Halbprofil, Profil, Rücken, über die Schulter, von oben, Totale.
- Trockenes, ruhiges Spiel, halb geschlossene Lider, kleine Gesten, nach jeder Pointe 0,5 bis 1 s stehen lassen. HUMOR.md gilt.
- Bild hell und gut erkennbar, Figuren stehen auf dem Boden, Gesichter nicht verdeckt oder abgeschnitten, Gegenrichtungen ausgestattet.
- Etwa 5 bis 6 Fahrten je Kapitel, mehrfach nutzen. Erst Entwürfe als Bogen ansehen, dann `--final`. Hintergründe in voller Auflösung.
- Der erste Shot jedes Kapitels beginnt mit hartem Schnitt (fade erlaubt).
- Stil-Regel: Vom Originalkanal nur Machart und Humor-Mechanik, nie Figuren, Sätze, Gags oder Logo.

## Prüfen
`check` ohne Fehler, Video in Bilder zerlegen (4 je Sekunde), ganz ansehen, grobe Fehler beheben: Sprünge, zerrissene Arme, schwebende Figuren, falsche Verdeckung, Löcher. Kleinigkeiten nur notieren.
Standbilder: `ffmpeg -i VIDEO -vf freezedetect=n=-60dB:d=0.4 -an -f null -` darf nichts melden. Auch „stehen lassen" nach einer Pointe heißt: ruhig weiterleben (atmen, blinzeln, sehr langsame Kamera), nie eingefroren. Dasselbe gilt für die Zeitstopp-Szenen: Kamera oder DU bewegt sich weiter.

## Abliefern (eigener Branch)
- Code: `shots3d/`, `sets/`, `sets/fahrten/`
- stumm: `uebergabe/<ep02|ep03|ep04>/<kapitel>.mp4`, 1920x1080, neue Folgen 60 fps (`FPS=60`; Folge 1 bis 4: 30), exakt die Bildzahl aus `render.js --ch <kapitel>`, H.264 crf 20, unter 90 MB
- Geräusche: `uebergabe/<ep..>/events_<teil>.json`
- Meldung mit send_message an die Leitung, und am Ende eine an den Hauptchat: Kapitel, Bildzahl, was offen ist.

Das Repository ist öffentlich: keine privaten Angaben, keine Schlüssel. Kein Pull Request. Nichts veröffentlichen. ElevenLabs benutzt nur die Leitung; jeder Aufruf genau einmal. Alle Geräusche und Musik nur von ElevenLabs, jeder neue Klang wird gespeichert (`NATUERLICH.md`, Punkt 17).
