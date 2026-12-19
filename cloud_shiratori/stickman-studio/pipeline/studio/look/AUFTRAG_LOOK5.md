# Auftrag: fertiges Stickman-Video auf Look film5 (CINEMATIC NATURAL 2.0) umstellen → neue Fassung v3

Du bearbeitest GENAU EINE Produktion: `C:\Users\Alika\stickman-studio\productions\<NAME>\`. Nur dort schreiben. Nichts unter `~/.claude/` ändern (Look-Dateien, CLAUDE.md, Skills), kein git, nichts installieren/herunterladen, kein ElevenLabs, nichts hochladen/einplanen, nichts an Ali schicken. Nur eigene Prozesse beenden. Deutsch.

Ziel: Bild komplett neu im Look film5, sonst ALLES wie `out\<NAME>_v2.mp4` (Kamera, Figuren, Untertitel, HUD; Ton bitgleich per Kopie aus v2). v2 nie überschreiben.

Schritte:
1. `STECKBRIEF.md` lesen (Abschnitt „Neu bauen“, Figuren, Post). Unter `voll\` arbeiten.
2. Look-Haken einbauen: `python C:\Users\Alika\stickman-studio\pipeline\studio\look\look_einbau.py <NAME>\voll` (aus `productions\`). Meldet es fehlende Anker (z. B. `figurenmaske`), die Stelle in `three\film.js` von Hand nach Vorbild `productions\barber01\voll\three\film.js` (grep LOOK) einbauen: nach der Schleife, die `FIG[name] = …` füllt, die Zeile `if (LOOK && LOOK.setzeFiguren) LOOK.setzeFiguren(FIG);`, dann Skript erneut laufen lassen bzw. die übrigen Haken prüfen (14 Stellen mit LOOK wie in barber01).
3. Figuren-Ebenen fehlen (Zwischenbilder gelöscht): erst in `voll\figuren_*.py` jede `hashf`-Funktion, die `hash(` benutzt, auf festen Wert umstellen (Sicherung `_vorv3`):
   `def hashf(*a):\n    import zlib\n    return random.Random(zlib.crc32(repr(a).encode("utf-8"))).random()`
   (sonst ruckeln Ruheposen). Dann Figuren laut Steckbrief neu erzeugen (`python figuren_<…>.py`). Dauert Minuten.
4. Probe: 6 Bilder über den Film verteilt, einmal ohne und einmal mit `--look film5`, IMMER über die Warteschlange:
   `node C:/Users/Alika/.claude/vorlagen/render_warteschlange.mjs node render_three.mjs --probe a,b,c --aus pruef_look/film5 --look film5`
   Ausgabezeile darf KEIN „PLATZHALTER-Figuren“ enthalten. Bilder nebeneinander ansehen (Read): echte Figuren da, Weiß neutral, Gesichter nicht gelb/überstrahlt, nichts ausgebrannt oder schwarz abgesoffen, keine kaputten Materialien. Sieht ein Ort mit Look klar schlechter aus als ohne: NICHT am Look drehen, sondern im Bericht melden und trotzdem fertig bauen.
5. Ganzer Film als Einzelbilder nach `voll\bilder_look5\p_<n>.jpg` (n = `regie.json` → `n`), in Stücken zu 600, je Stück bis 3 Versuche, nur fehlende Bilder, Vorbild `productions\barber01\voll\render_teile_look10.sh` (dort `--port` weglassen, wenn dein render_three.mjs keinen kennt). Im Hintergrund starten und auf das Ende warten; nie mehr als diesen einen Render gleichzeitig.
6. Zusammenbau: Bilder → `stumm_look5.mp4` (libx264 crf 12, 30 fps, yuv420p). Dann Untertitel/HUD wie bei v2 über das `post.py` der Produktion (Aufruf und Umgebungsvariablen aus Steckbrief; `post.py` vorher lesen: legt es einen alten Farb-Look/Korn/Vignette aufs Bild, diesen abschalten, falls es einen Schalter gibt wie `POST_LOOK=aus`, sonst im Bericht nennen). Ergebnisbild + Ton aus v2 per Kopie: `ffmpeg -i <post-ergebnis> -i out\<NAME>_v2.mp4 -map 0:v -map 1:a -c copy -movflags +faststart out\<NAME>_v3.mp4`. Video mindestens 16 Mbit/s, 1080×1920, 30 fps (falls post.py schwächer kodiert: dessen Bitrate/CRF für diesen Lauf anheben, nicht dauerhaft verschlechtern). Dazu `out\<NAME>_v3_1080_klein.mp4` (libx264 2600k, Ton kopiert, unter 30 MB).
7. Prüfen: Bildzahl = n; Ton-md5 v2 = v3 (`ffmpeg -i X -map 0:a -c copy -f md5 -`); Kontaktblatt mit 15 Bildern aus v3 ansehen; 3 Zeitpunkte v2 gegen v3 nebeneinander (Untertitel/HUD an derselben Stelle, gleiche Kamera, gleiche Figurenpose bis auf Ruhe-Ruckeln).
8. `STECKBRIEF.md`: eine Zeile „v3 14.12. – Look film5 …“ + Kopfzeile Fassung; `productions\INDEX.md`: NUR die Zeile deiner Produktion (v3 ergänzen, fertiges Video = v3). `bilder_look5\` stehen lassen.

Bericht (kurz): Pfad v3 + klein, Bildzahl, Ton-md5 gleich ja/nein, gemessene Bilder/s, was du gesehen hast, jede Abweichung oder jedes Problem ehrlich.
