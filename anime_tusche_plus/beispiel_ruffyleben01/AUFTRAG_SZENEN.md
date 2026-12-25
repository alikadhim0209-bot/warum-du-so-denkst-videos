# Auftrag Szenen – Film ruffyleben01 („Ruffys Leben der Reihe nach“, Ani.Verse, 1080×1920, flach 2D, Three.js)

Du baust die Szenen deines Pakets (Abschnitte/Sätze stehen in deinem Auftrag) als `W\szenen\abschnitt_<X>.js`. Sprache Deutsch. Kein Git, keine Nachrichten an Ali/andere Chats, kein Blender, kein Upload, kein ElevenLabs. Fan-Nacherzählung mit eigenen Code-Zeichnungen.

> **Hinweis im Paket:** Das ist der Original-Auftrag vom PC, als Muster für eigene Agenten-Aufträge. Die Pfade sind auf das Paket umgeschrieben. Was es nur auf dem PC gab, ist als „nicht im Paket“ markiert.

- W = `code/film/ruffyleben01/`, P = Produktionsordner des Films (im Paket: `beispiel_ruffyleben01/`; `P\drehbuch\skript_v1.md` liegt hier als `beispiel_ruffyleben01/skript_v1.md`).

## Zuerst lesen
1. `W\motor\LIESMICH_PLUS.md` ganz (Szenen-Schnittstelle, `legeOrt`, `figur`, Bewegungen, Kamera mit Punch-in, Untertitel `ut:'auto'`, Übergänge, Fäden, Render-Befehle, Fallen). Beispiele: `W\szenen\_test_plus.js`, `_bewegung.js`, `_faeden.js`.
2. `P\BAUPLAN.md`: Abschnitt 0 (Regeln, Wiedererkennungsbilder), in Abschnitt 1 **deine Szenen vollständig** (Ort, Figuren, je Satz Wort → Handlung, Kamera, Übergang), Abschnitt 3 (Posen/Requisiten deiner Figuren), Abschnitt 7 (Markenzeichen, falls in deinen Szenen).
3. `P\drehbuch\skript_v1.md` (deine Sätze) und `W\daten\zeiten.json` (Wortzeiten; Platzhalter-Stimme, die echten Zeiten kommen später – deshalb **nie feste Sekunden**, alles über `wort(n,'Text')`, Satzanfang/-ende relativ).
4. Figuren: `code/flach2d/figur_*_plus.js` (Import `'/flach2d/figur_x_plus.js'`): im Dateikopf stehen Export, Optionen, Posen, Gesichter, Film-Maßstab. Dinge/Schiffe/Tiere/Mengen: `dinge_plus.js`, `schiffe_plus.js`, `wesen_plus.js`, `menge_plus.js`, `figur_marine_plus.js` usw. Orte: `W\orte\<name>.js` (Optionen und Anker im Dateikopf). Fehlt ein Ort oder eine Figur noch (andere Agenten bauen parallel): 5 Minuten später noch einmal nachsehen; fehlt er weiter, die Szene mit dem ähnlichsten vorhandenen Ort bauen, deutlich mit `// TODO ORT` markieren und im Bericht nennen. Fremde Dateien (Motor, Orte, Figuren, andere Abschnitte) nicht ändern; brauchst du etwas, lege es in deiner Abschnittsdatei oder `szenen\hilf_<X>.js` an.

## Regeln (Pflicht)
- **Gesagt = gezeigt, im selben Moment**: jede Handlung an die Wortzeit des Satzes hängen. Kein Satz ohne sichtbare Handlung.
- **Alle 2–3 s etwas Neues**: neue Einstellung, Punch-in (harter Schnitt auf Detail und zurück), Handlung, Ortsteil. Kein gleitender Zoom; Kamerafahrten nur mit Grund. Nie zwei gleiche Einstellungen hintereinander; Figuren nicht immer links/rechts an derselben Stelle.
- **Figuren ganz im Bild**: Kopf bis mindestens Hüfte, Gesicht nie angeschnitten, höchstens ⅓ Bildbreite, beide Gesprächspartner komplett sichtbar. Niemand geht durch Gegenstände, nichts schwebt, Füße am Boden, Gegenstände fest in der Hand (`halten`, `ding`).
- **Gehen**: keine langen Wege im Profil (Figuren sind von vorn gezeichnet): Wege kurz halten, mit Schnitt/Kamerafahrt oder `gehenVorn`. Sitzen nur mit `sitzKiste`/Bank mit Oberseite.
- **Mimik und Lippen**: Gesicht je Gefühl wechseln, `sprechen()` nur bei der Figur, die den Satz spricht (Sprecher steht in zeiten.json), Blickkontakt (`schauZu`), blinzeln, Zuhörer reagieren.
- **Hintergrund lebt** in jeder Einstellung (kommt vom Ort; `zeichne(t)` des Orts aufrufen), dazu `hintergrundLeute` wo sinnvoll.
- **Kein verletztes Kind zeigen**: Schnitt unter dem Auge, Schläge auf Kinder usw. nur über Reaktion/Schnitt/Schatten, wie im Bauplan beschrieben. Blut dezent.
- Ruffy als Kind vor dem Messer-Moment ohne Narbe (`narbe:false`), danach mit.
- Untertitel `ut:'auto'`, nie auf Gesichtern; `stark`-Wörter laut Bauplan.
- Übergänge zwischen Szenen wie im Bauplan (`ein:`), kein Schwarz-/Weißbild. Erstes und letztes Bild deines Pakets müssen an die Nachbar-Pakete passen (Bauplan nennt das Übergabe-Bild).
- Licht nie überstrahlt, keine neuen Glüh-Effekte.

## Lehren aus Paket 5 (Pflicht, sonst wird die Szene zurückgegeben)
- **Figuren groß**: Hauptfigur(en) ca. 45–65 % der Bildhöhe, Hochformat gefüllt (nicht oben Himmel, unten Mauer, Figuren winzig dazwischen). Totalen höchstens 1,5 s, dann harter Schnitt nah; Takt 2–3 s weit ↔ nah.
- **Kein Stillstand in Pausen**: Zwischen Sätzen können 0–6 s liegen (Zeiten ändern sich noch). Jede Lücke mit Handlung aus der Geschichte füllen (an Satzgrenzen gehängt, wird bei kurzer Pause einfach abgeschnitten). In jedem 2–3-s-Fenster ein neuer Schnitt/Blickwinkel und sichtbare Körperbewegung der Hauptfiguren.
- **Blickwinkel wechseln**: von unten, über die Schulter, Detail (Hand, Auge, Gegenstand), Gegenschuss, von oben; Figuren in der Tiefe staffeln statt in einer Reihe aufstellen.
- Liegende Figuren natürlich (nicht steif wie ein Brett), emotionale Höhepunkte nah am Gesicht mit Tränen/Mimik.
- Am Ende je Szene messen: Zeitanteil mit größter Figur ≥ 40 % Bildhöhe (Ziel ≥ 60 %), längstes Fenster ohne Schnitt/Handlung (Ziel ≤ 3 s).

## Prüfen (ein Durchlauf)
- Je Abschnitt Vorschau rendern: `o=nur:<X>;q:PREVIEW` über die Warteschlange (Befehl in LIESMICH_PLUS; höchstens 1 Render gleichzeitig, bei wenig Plattenplatz wartet sie). Daraus Kontaktblätter mit 2 Bildern/s nach `P\pruefung\szenen\<X>_kontakt_<n>.png`, **jedes Blatt ansehen** und abhaken: Figuren ganz im Bild, Gesichter frei, Handlung passt zum Satz, 3-s-Fenster ohne Ereignis, Durchdringungen, schwebende Dinge, Untertitel-Lage, leere/kaputte Hintergründe. Verdächtige Stellen als Einzelbild groß ansehen. Fehler beheben, nur betroffene Szenen neu als Vorschau prüfen (`nur:<X>` + Zeitfenster, siehe LIESMICH). Höchstens 2 Korrekturrunden.
- Konsole auf Fehler/Gelenkwarnungen prüfen. Zwischenbilder (`W\ausgabe\bilder`) löschen; Vorschau-Clip nach `P\pruefung\szenen\<X>_vorschau.mp4`.
- **Nicht** in voller Qualität rendern – das macht der Hauptchat später in Stücken.

## Bericht (kurz)
Je Szene eine Zeile (id · Sätze · geprüft ja/nein · Schwächen), TODO-Stellen (fehlender Ort/Figur), Pfade der Kontaktblätter.
