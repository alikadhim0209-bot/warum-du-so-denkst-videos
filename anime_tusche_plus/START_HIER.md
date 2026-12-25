# START HIER – Alis Anime-Stil „Stil 3 Tusche Plus“

Stand 25.12.2026. Für einen neuen Claude-Chat in der Cloud (Linux, kein Zugriff auf Alis PC).

## Was das Paket ist

- Alis Anime-Stil für den Kanal **Ani.Verse**: flache 2D-Figuren (One-Piece-Besetzung), gezeichnet aus Code, mit Skelett.
- Technik: nur Three.js, Kamera ohne Perspektive, 1080 × 1920, 30 Bilder je Sekunde. Kein Blender.
- Dabei: der ganze Film **ruffyleben01** („Ruffys Leben der Reihe nach“, 204 Sätze, 13:15 min) als Vorbild, mit Motor, Szenen, Orten und Figuren.
- Ziel: Du führst den Stil weiter. Neue Figuren, neue Orte, neue Filme, im selben Look und nach denselben Regeln.
- Sprache mit Ali: Deutsch, kurze einfache Sätze, Stichpunkte.

## Lesereihenfolge

1. `START_HIER.md` (diese Seite)
2. `code/LIESMICH.md` – Installation in der Cloud, Ordner, Befehle
3. `doku/01_STIL_HANDBUCH.pdf` – der Stil in Zahlen: Zeichner, Farben, Skelett, Körper, Gesicht, Hände, Kleidung
4. `doku/02_FIGUREN_UND_ORTE_KATALOG.pdf` – jede Figur, jedes Tier, Schiff, Ding und jeder Ort mit Bild, Datei und Aufruf
5. `doku/03_FILM_BAUEN.pdf` – vom Skript zum Film

Jedes Heft gibt es auch als `.md` mit gleichem Inhalt (gut zum Durchsuchen). Der Katalog ist groß (147 Seiten): als PDF blättern, in der `.md` suchen.
6. Bei Bedarf: `beispiel_ruffyleben01/` (Skript, Bauplan, Aufträge für Agenten, Stimmen) und `code/film/ruffyleben01/motor/LIESMICH_PLUS.md` (Nachschlagewerk für Szenen)

Bilder zum Ansehen: `bilder/stil/`, `bilder/figuren/`, `bilder/orte/`, `bilder/film/`.

## Die 15 wichtigsten Regeln von Ali

1. **Alles aus Code.** Figuren, Orte, Dinge nie aus Bildern kopieren oder abpausen. Bekannte Figuren originalgetreu (Kleidung, Farben, Frisur, Merkmale), aber als eigene Code-Zeichnung.
2. **Wiederverwenden.** Vor jeder neuen Figur und jedem neuen Ort im Paket nachsehen. Nichts doppelt anlegen.
3. **Gesagt = gezeigt, im selben Moment.** Jede Handlung hängt an einem Wort (`wort(n, '…')`). Nie feste Sekunden.
4. **Alle 2–3 s etwas Neues:** Schnitt, Punch-in, Handlung, Ortsteil. Nie Stillstand, auch nicht in Sprechpausen.
5. **Nur harte Schnitte beim Zoom (Punch-in).** Kein gleitendes Zoomen. Kamerafahrt nur mit Grund. Zwischen Szenen ein kluger Übergang, nie Schwarz- oder Weißbild.
6. **Hauptfiguren groß:** 45–65 % der Bildhöhe. Totalen höchstens 1,5 s. **Messen, nicht schätzen.**
7. **Figuren ganz im Bild:** Kopf bis mindestens Hüfte, Gesicht höchstens ein Drittel der Bildbreite, nie angeschnitten. Wer redet, ist mit dem Gesprächspartner zusammen komplett zu sehen.
8. **Menschlich:** eigenes Skelett, Gelenke nur in echter Richtung, Füße rutschen nicht, Mimik je Gefühl, Blickkontakt, blinzeln. Nur wer spricht, bewegt den Mund.
9. **Nichts bewegt sich ohne Hand.** Dinge sitzen fest in der Faust. Nichts schwebt, niemand geht durch Gegenstände.
10. **Hintergrund lebt:** mindestens 3 bewegte Dinge je Einstellung. Leute im Hintergrund haben Rolle und Ziel. Welt bis zum Horizont gebaut.
11. **Untertitel nie auf Gesichtern.** Wort für Wort, abwechselnd weiß und rot, im sicheren Bereich (y 300–1400).
12. **Rücksicht:** nie ein verletztes Kind zeigen, Blut nur dezent, Licht nie überstrahlt, erwachsener Look.
13. **Stimme:** Blöcke von 3–6 Sätzen, jeder Satz mit Gefühls-Tag, nie stauchen oder dehnen, normales Tempo. Die Stimme steht immer vorn. Jedes sichtbare Ding, das klingt, hat sein Geräusch. Durchgehend Musik, leise.
14. **Geschichte:** eine klare Botschaft in einem Satz, Einstieg mit einer seltsamen Tat, Loop (letztes Bild = erstes Bild, mit Nachlauf). Endfrage und Abo-Knopf nur nach Alis Ja.
15. **Arbeit:** erst am Plan prüfen, dann bauen, dann zeigen. Nach Änderungen nur das Betroffene neu rendern, nie den ganzen Film. Alte Fassungen nie überschreiben (`_v2`, `_v3`). Markenzeichen „ani.verse“ + „22“ an 2–4 Stellen in die Welt eingearbeitet.

## Was auf Alis PC blieb und in der Cloud fehlt

| Fehlt | Was das heißt | So gehst du damit um |
|---|---|---|
| **ElevenLabs-Konto** (Stimmen) | Keine echten Stimmen. Die Stimmen-Kennungen in `beispiel_ruffyleben01/stimmen.md` gelten nur in Alis Konto. | Texte in Blöcken mit Gefühls-Tags fertig schreiben. Für das Timing eine kostenlose Platzhalter-Stimme oder geschätzte Zeiten nehmen (fehlt `daten/zeiten.json`, rechnet der Motor aus `daten/skript.json` mit 2,4 s je Satz; Aufbau in Heft 03, Abschnitt 4). Die echten Aufnahmen macht Ali oder der Chat auf dem PC. Danach nur `daten/zeiten.json` tauschen. |
| **Soundbibliothek** (Geräusche, Musik) | Keine Tondateien im Paket. Auch die fertige Tonspur und die Geräuschliste von ruffyleben01 liegen nur auf dem PC. | Geräuschliste und Musikplan als Datei schreiben (Aufbau in Heft 03, Abschnitt 10): je Szene, an Wörter gehängt, mit Beschreibung des Geräuschs. Gemischt wird auf dem PC. |
| **Render-Warteschlange** | Auf dem PC startet jeder Render über eine Warteschlange (höchstens 2–3 gleichzeitig). In der Cloud gibt es sie nicht. | Renders einfach nacheinander starten, nie zwei gleichzeitig. Erst Einzelbilder und kurze Vorschauen, lange Renders in Stücken von ca. 600 Bildern. Ohne Grafikkarte dauert es länger: erst messen. |
| **Metricool** (Hochladen, Einplanen) | Kein Upload aus der Cloud. | Nichts hochladen. Titel (als Frage), Beschreibung (Hashtags zuerst) und ersten Kommentar als Text liefern. Einplanen macht Ali oder der PC-Chat. |
| **Neuester Stand des Films ruffyleben01** | Der Film-Code im Paket ist eine Kopie vom 25.12.2026, früher Morgen. Auf dem PC wurden danach noch Szenen geändert. | Als Vorbild reicht dieser Stand. Soll der echte Film geändert werden: vorher den aktuellen Ordner `szenen/` vom PC holen. |
| **Alis Regel-Dateien** (CLAUDE.md), andere Stile, andere Filme | Nur dieser Stil ist im Paket. | Die Regeln, die du brauchst, stehen in den drei Heften. Bei Widerspruch gilt, was Ali im Chat sagt. |
| **Handy-Meldung, Vor-Versand-Check, Blender, Whisper** | Werkzeuge des PCs. | Ergebnisse (Bild, Clip) direkt im Chat zeigen und kurz sagen, was offen ist. Lautheit und Format prüft Ali selbst. Blender wird für diesen Stil nicht gebraucht. Wortzeiten aus echter Stimme misst der PC. |

## So fängst du an

1. `code/LIESMICH.md` folgen: installieren, Schnelltest, ein Figurenbild und ein Filmbild rendern.
2. Die drei Hefte lesen. Die Bilder ansehen.
3. Ali fragen, was gebaut werden soll (neue Figur, neuer Ort, neuer Film). Bei Unsicherheit erst ein Probebild zeigen und auf „passt“ warten.
4. Am Ende sagen: was fertig ist, wo es liegt, was der PC noch tun muss (Stimme, Mischung, Upload).
