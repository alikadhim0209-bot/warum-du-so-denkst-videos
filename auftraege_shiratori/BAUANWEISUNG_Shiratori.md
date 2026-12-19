# Bauanweisung Shiratori (Ali 18.12.) – Stickman-Story, Ali.Clips, Vorlage = Drive-Video 46147646….mp4

Ziel: Das englische Video 1:1 ins Deutsche, gleicher Aufbau, gleiche Bilder, eigene Welt aus Code. Vorlage nur ansehen, nicht kopieren (Wasserzeichen „marshallgoodlooking" nie übernehmen).
Skript: `SKRIPT_Shiratori_DE.md` (wortgenau, 7:12 min). Zeiten der Vorlage: `whisper.json`. Kontaktblatt: `blatt.jpg`.
Stimme: KonradKlar (A3), eleven_v4, Gefühl je Satz. Format 1080×1920, 30 fps, Look CINEMATIC NATURAL 2.0 + 3D-PLASTISCH, Kamera/Zoom-Regeln aus CLAUDE.md A4 (Zoom-Takt: Ali hat noch nicht entschieden, bis dahin keinen Zusatz-Zoom, aber Ereignis alle 3 s).

## Orte (je als Code, Blender-Python → glb)
1. Abashiri von oben: Sternförmiger Zellenbau um einen Turm, Schnee, Tannen, Scheinwerfer (Intro und Ausbruch).
2. Zellengang mit Nummern 17–42, Gaslicht, Holzdecke mit Oberlicht (Zelle 24 / Block 4, „19 STEPS", „15 MINUTES").
3. Einzelzelle Aomori (Holztür, Klappe mit Gitter, Augen), Zelle Akita (glatte Kupferwände, Oberlicht), Zelle Sapporo (Panzerdecke, Bodenbretter).
4. Aomori Einkaufsstraße im Schnee (Dämmerung), Tofu-Laden, Hauszimmer mit Foto/Kerze (Vater), Tatami-Wohnzimmer mit roter Laterne.
5. Krabbenkutter auf eisigem Meer; Spielhaltisch (Hände, Münzen); Kaufmannshaus bei Nacht (1933, Mond, Schnee, Laternen); Polizeiwache mit Tisch (ROBBERY · MURDER / CONFESSION).
6. Hof, Mauer, Friedhof, Dach im Sturm (Regen), Bergwerk/Wald, Dorf, Feld, Parkbank, Gericht, Fuchu, Museum Block 4 mit Figur an der Decke.
Jeder Ort einzigartig, Hintergrund lebt (A4); keine Wiederholung des Vorlage-Looks 1:1, nur der Ablauf.

## Figuren (Strichfiguren-Skelett, A4)
Shiratori (Bart, orange Häftlingskleidung, später Fesseln über 14 kg), Wärter (dunkle Uniform, Mütze), Kobayashi (freundlich), Polizist auf der Bank, Bauer, Aufseher, Mutter/Tante, Frau, Kaufmannssohn, Dörfler. Einzigartige Gesichter, Lippen synchron nur wenn sie selbst sprechen (hier spricht nur der Erzähler).

## Einblender (Schrift im Bild, ganz im Sicherheitsbereich)
„4 PRISONS · 4 ESCAPES", „AOMORI NORTHERN JAPAN" → deutsch „AOMORI NORD-JAPAN", „1933", „ROBBERY · MURDER" → „RAUB · MORD", „CONFESSION" → „GESTÄNDNIS", „19 STEPS" → „19 SCHRITTE", „SHIFT CHANGE" → „SCHICHTWECHSEL", „15 MINUTES" → „15 MINUTEN", Uhr mit Zeiger, Zellennummern.

## Ablauf je Satz
Je Satz Wort und Handlung festlegen (A4 „gesagt = animiert"), Wortzeiten aus ElevenLabs, Untertitel Wort für Wort in Bildmitte (A2: weiß/rot abwechselnd, nicht auf Gesichtern), Geräusche (A3: Schritte, Schlösser, Regen, Sirenen, Wind, Ketten, Wärter), Musik episch/spannungsvoll leise. Start bei ca. 70 % der Geschichte (Ausbruch aus Abashiri) ist hier schon wie die Vorlage: Hook = Satz 1–6.
Endfrage/Abo nur nach Alis Ja. Loop: letzter Satz „Er bricht immer noch aus." führt zurück zu „Japan baute ein Gefängnis nach dem anderen …".

## Verfahren
Blender (Python) baut alle Orte/Figuren als Code und exportiert glb + `STECKBRIEF.md`; gerendert wird mit Three.js (Kern `~/.claude/vorlagen/threejs/`). Render nur über `render_warteschlange.mjs` (MAX 2). Nur geänderte Szenen neu rendern. Dateien in `stickman-studio\productions\shiratori01\`.
Länge 7+ Minuten: in Stücken rendern (≈ 600 Bilder, Hängeschutz).
