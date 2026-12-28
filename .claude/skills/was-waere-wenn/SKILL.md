---
name: was-waere-wenn
description: Baut lange deutsche Animationsgeschichten „Was wäre, wenn du …" im Stil von Alis Kanal (Du-Perspektive, trockener Humor, flache Figuren in 3D-Welt, 12–26 Minuten) – von der Idee über Skript, Stimmen, Szenen und Ton bis zum fertigen Video, dazu Shorts aus fertigen Folgen. Verwenden, wenn der Nutzer eine neue Folge, ein Skript, Themenideen, Shorts oder Änderungen an diesen Videos möchte.
---

# /was-waere-wenn

Der Nutzer betreibt den Kanal und arbeitet oft vom Handy. Deutsch, sehr kurz, keine Rückfragen, Ergebnisse als Datei schicken.

## Zuerst lesen (Pflicht)
0. `was-waere-wenn/NATUERLICH.md`: Alis Regel für Logik, Körper, Hände, Schreiben, Gesicht, Tempo, Ton, Hintergründe, Wege und Ende (26.12.). Geht allem anderen vor.
1. `was-waere-wenn/HUMOR.md`: Humor und Erzählweise. Gilt für Text **und** Bild.
2. `was-waere-wenn/FORMAT-BIBEL.md`: Aufbau, Zeitplan, Themen, Checkliste.
3. `was-waere-wenn/LANGFILM.md`: Pflichtregeln für neue Folgen (Zahl, Endmoment zuerst, Geheimnis, wahrer Fakt, Schnitttempo, Schläge) und die messbare Prüfung. Geht vor, wenn etwas der Format-Bibel widerspricht.
4. `was-waere-wenn/ENGINE.md` und `was-waere-wenn/README.md`: Figuren, Kamera, Rendern.

## Feste Regeln
- Vom Kanal nur Aufbau, Humor-Machart und Stil übernehmen. Nie Figur, Logo, Sätze oder Gags.
- Eigene Hauptfigur und eigene Figuren aus `cast.js`, mit menschlichen Merkmalen (Augenringe, Falten, Bärte).
- Vollständig animiert, so lang wie die Kanal-Videos.
- Ruhiges Spiel: trockene Gesichter, kleine Gesten, Figuren halb seitlich oder im Profil, langsame Kamerafahrt mit Tiefe.
- Skript vor dem Vertonen mit dem Test aus `HUMOR.md` prüfen, fertige Szenen ohne Ton ansehen: Versteht man den Witz?
- Erst `engine/cli.js check` ohne Fehler, dann rechnen. Prüfer bekommen messbare Fragen, nie „Sieht das gut aus?".
- Beim Abliefern ehrlich sagen, was geprüft wurde und was nicht.
- Stimmen, Geräusche und Musik kommen **nur** von ElevenLabs, jeder neue Klang wird gespeichert (Regel von Ali, 26.12.). Besetzung, voice_ids und Ablauf stehen in `was-waere-wenn/audio/elevenlabs/README.md`; für neue Folgen dieselben Stimmen nehmen.
- **Kein Video geht raus ohne ElevenLabs-Stimme** (Regel von Ali, 26.12.). Vor jedem Einplanen belegen, woher die Stimme kommt. Kein Beleg: nicht einplanen, nachfragen.
- **Keine Standbilder, alles flüssig** (Regel von Ali, 26.12., für alle Videos): In jeder Einstellung bewegt sich dauernd etwas Sichtbares: Figur atmet, blinzelt, verlagert das Gewicht, die Umgebung lebt oder die Kamera fährt ruhig. Weich anfangen und enden, kein Ruckeln, kein Gezappel. Jedes Bild wirklich rechnen, nie Bilder verdoppeln. Vor dem Abliefern `ffmpeg -i VIDEO -vf freezedetect=n=-60dB:d=0.4 -an -f null -`: Jede gemeldete Stelle beheben.
- **Ab der nächsten neuen Folge** (Regel von Ali, 26.12.): 60 Bilder je Sekunde (`FPS=60` vor jeden Befehl der Engine setzen) und die Hauptfigur spricht **Ben** statt Thomas. Der Erzähler bleibt. Fertige und eingeplante Videos, auch Folge 1 bis 4, bleiben, wie sie sind.
- **Fertige Videos kommen nur in „Nicht geplant“** (Regel von Ali, 26.12.): als Entwurf in Metricool (`draft: true`), Folgen wie Teile. Kein Chat vergibt selbst Termine. Erst wenn Ali es erlaubt, einplanen, dann der Reihe nach. Was in Metricool schon einen Termin hat, nicht anfassen.
- **So mit Ali reden** (Ali, 27.12.), gilt auch für Unterchats:
  - Fragen: höchstens 3 Stichpunkte mit je höchstens 12 einfachen Wörtern (worum es geht, was zu entscheiden ist, mein Rat). Nur eine Frage auf einmal, dazu 2 oder 3 kurze Antworten. Keine Fachwörter, keine Dateinamen.
  - Jede Frage nennt zuerst den Film: Titel, Kanal, lang oder kurz, dann in einem Satz, worum es geht. Nie nur „Folge 12" (Ali, 28.12.).
  - Bei jeder Frage zu Video, Probe, Figur oder Bild zuerst hochladen, dann den direkten Link zu jeder Datei darunter, am besten ohne Download abspielbar.
  - Am Ende jedes Arbeitsschritts: höchstens 5 Stichpunkte, was fertig ist, was neu ist, was als Nächstes kommt und was nicht geklappt hat.
- **3D-Welten wie im Film** (Ali, 27.12.): `was-waere-wenn/WELT3D.md` ganz lesen, je Szene die passenden Techniken festlegen, erst Testbild, dann rechnen. Jedem Unterchat ganz mitgeben.
- **Vorschaubilder** (Ali, 27.12.): `was-waere-wenn/VORSCHAUBILDER.md`, eine Bildidee je Video, höchstens 4 Wörter, nie zweimal hintereinander dieselbe.
- **Echte Physik und Natur** (Ali, 27.12.): `was-waere-wenn/PHYSIK.md` vor jedem neuen Video ganz lesen und jedem Unterchat ganz mitgeben.
- **Wie ein Film am Stück** (Ali, 27.12.): `was-waere-wenn/FILM_AM_STUECK.md` vor jedem neuen Video lesen und jedem Unterchat ganz mitgeben.
- **Neu anfühlen** (Zentrale, 27.12.): `was-waere-wenn/NEU_ANFUEHLEN.md` vor jedem neuen Skript lesen, die vier Sätze in den Plan der Folge schreiben und jedem Unterchat ganz mitgeben.
- **Länger zuschauen** (Ali, 27.12.): Bild 1 ist immer eine Figur mit Gesicht mitten in der Handlung, Regeln in `was-waere-wenn/LANGFILM.md`. Vor dem Einplanen jedes Video daran prüfen.
- **Fertig heißt: bei „Ungeplant“ zu sehen** (Regel von Ali, 26.12.). Fertige, geprüfte Videos sofort dem Büro melden: Kanal, Titel, Short oder Long, fester raw-Link mit Commit. Auch eine verbesserte Fassung eines geplanten Videos, dann mit dem Termin der alten. Entwürfe in Metricool sind dort schon zu sehen und werden nicht gemeldet, Zwischenstände, Proben und einzelne Kapitel auch nicht. Ali erst „fertig“ sagen, wenn das Video dort steht. Kein Termin ohne sein Ja.
- **Höchstens 3 Videos am Tag je Kanal** (Regel von Ali, 26.12.), nur eine lange Folge darf als viertes dazu. Vor jedem Einplanen den Tag in Metricool ansehen, auch was schon online ist; sind es 3, auf den nächsten freien Tag gehen. Zwischen Shorts 6 Stunden, letzter Termin 22 Uhr. Dieselbe lange Folge auf mehreren Plattformen zählt einmal, Entwürfe zählen nicht.

- **Vier Regeln für neue Videos** (Ali, 28.12.; Dateien im Repo der Zentrale unter `zentrale/`, Weg steht in ihren Aufträgen):
  - `lernen.md` vor jedem Video lesen, passende Punkte in den Plan. Nach dem Video höchstens 3 Zeilen „Gelernt: Fehler -> so von Anfang an" ans Büro. Fehler im Baustein beheben.
  - `pruefer.md`: vor dem letzten Rechnen genau eine Runde mit einem unabhängigen Unteragenten (Vorschau reicht), grobe Fehler beheben, danach nur die geänderten Stellen ansehen.
  - `viral.md`: ein Vorbild, nur das Muster. Mindestens 5 von 6 sind neu: Thema, Figuren, Ort, Wendung, erster Satz, Titel.
  - `figuren.md`: Gute hübsch und sympathisch, Böse gefährlich statt hässlich, keine zwei Hauptfiguren hintereinander mit gleichem Aussehen.
- **Licht** (Ali, 28.12., nur neue Videos, wo es passt): Häuser mit Rahmen, Simsen und Rohren, nachts einzelne Fenster an, Nebel mit Lichtkegeln, Regen als Streifen mit Ringen in den Pfützen.
- **Nach jedem Kürzen** Beschreibung, Kapitel und ersten Kommentar gegen die Untertitel der neuen Fassung prüfen: Genannt wird nur, was noch vorkommt.
- Fertige Datei: Tonspitze höchstens −1 dBTP. Ablage auf GitHub in Stücken unter 100 MB mit sha256, dazu eine kleine ganze Fassung.
- Nie zwei Videos in derselben Minute. Ali.Clips behält die volle Stunde: 10, 16, 18, 22 Uhr (Ali, 28.12.).

## Einstieg (erste 3 Sekunden, Folge und Short)
- Folge: mit dem spannendsten Moment anfangen und dort **weitermachen**, kein langer Rückblick. Vorgeschichte und Regeln nur in Stücken von höchstens 10 bis 15 Sekunden. Bis Sekunde 10 ist klar, was auf dem Spiel steht, eine Frage bleibt bis kurz vor Schluss offen (Ali, 27.12., ersetzt das Zurückspringen in `LANGFILM.md`).
- Kein Kommentar-Aufruf in der ersten Hälfte, jede Szene macht es schlimmer, Schluss direkt nach dem stärksten Moment.
- Sofort mit der seltsamen Lage oder der Frage anfangen. Kein Logo, keine Begrüßung.
- Konkret statt geheimnisvoll: „Seit neun Minuten sitzt du mit einem Keks im Mund in der Mathearbeit", nicht „Du glaubst nicht, was dann passiert".
- Bild, Satz und Titel erzählen dasselbe. Was Titel und Thumbnail versprechen, kommt auch vor.
- Mindestens sechs Einstiege aufschreiben, dann den besten nehmen. Findet sich keiner, ist die Idee zu schwach.

## Shorts
**Aus jeder langen Folge höchstens 3 Teile, nicht mehr die ganze Folge** (Regel von Ali, 26.12.: „zu viele kurze Videos vom Longformat-Video", ersetzt das lückenlose Zerschneiden). Hochformat, je rund 3 Minuten (2:30 bis 2:58), Teil 1 bis 3 der Reihe nach ab Anfang der Folge, für TikTok, Instagram und YouTube Shorts: `was-waere-wenn/shorts/README.md`. Keine zusätzlichen kurzen Clips aus der Folge.
- An spannenden Stellen trennen, jeder Teil beginnt mit eigenem Aufhänger. „Teil 1", „Teil 2" steht im Bild und im Titel („Teil 1: …").
- Teil 3 endet im Bild mit „GANZE FOLGE AUF YOUTUBE", nie mit „Weiter geht es in Teil 4".
- Im Text unter dem Video steht ebenfalls „Teil 1 von 3 aus …" mit dem Titel, den die Folge auf YouTube wirklich trägt, und in einer eigenen Zeile „▶️ Das ganze Video findest du auf YouTube: @alis.clips_22" (nicht ins Bild). Ist die Folge beim Erscheinen des Teils noch nicht online, „ab TT.MM." dazuschreiben.
- Höchstens **1 Clip aus einer Folge am Tag**, nie Teil 2 vor Teil 1. Die anderen Plätze sind für eigene Shorts.
- Erst als Entwurf ablegen. Einen Termin bekommt nur, was Ali auf seiner Seite einplant.
- Bestand Folge 1 bis 4: Teil 1 bis 3 liegen bei „Ungeplant". Teil 4 und höher und die 12 alten Kurz-Shorts bleiben Entwurf: nicht einplanen, nicht löschen, nicht neu melden, keine neuen Teile dafür bauen.
