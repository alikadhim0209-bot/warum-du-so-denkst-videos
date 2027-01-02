# Anleitung für Helfer von Mordakte · Konto 1 (ab 1.1.2027)

Ein Helfer baut genau einen Film, dessen Kürzel im Auftrag steht. Ziel: Bild, Ton-Liste und Sprechertext ganz fertig. Die Stimme kommt später.

**Vorrang seit 2.1.2027 (Regel 32):** Für die Gestaltung gelten nur Alis Worte und die Regeln aus seinen Videos: Claude-AI, Zweig `claude/bold-cerf-z1u105`, `zentrale/alis-regeln.md`, dazu `CLAUDE.md` in diesem Repo. Das geht vor `watchtime.md`, `viral.md`, `handwerk.md` und vor allen Gestaltungsregeln unten. Keine eigenen Regeln erfinden. Unverändert: Fakten mit Quellen, Bildrechte, „REKONSTRUKTION“, Respekt vor Opfern, technische Prüfung, nichts veröffentlichen.

## Einrichten
1. Zweig `claude/k1-mordakte` holen, dann `sh mordakte/projekt/doku/aufbau.sh`. Danach in `/home/user/doku` arbeiten.
2. Figuren im Repo sind nur Verweise. Jede gebrauchte Figur selbst backen: `FILM=<kürzel> node mensch/backen.mjs a1,b2` (4 s je Figur, ohne `FILM` für die alten). Fehlt eine, sagt `probe.mjs` „Figur fehlt“ oder „Unexpected token v“.
3. Repo `alikadhim0209-bot/Claude-AI`, Zweig `claude/bold-cerf-z1u105`, mit `add_repo` holen. Vor dem Bauen lesen: `zentrale/regeln.json` (allgemein und 8891949), `watchtime.md`, `schnitt.md`, `lernen.md`, `welt3d.md`, `vorschaubilder.md`, `pruefer.md`.
4. Hier lesen: `CLAUDE.md` (oben im Repo), `BAUKASTEN.md`, `REGELN_NATUERLICH.md`, `REGELN_WELT3D.md`. Vorbild für neue Filme: `oetzi/` (lang), `kurz_spec4.py` (kurz).

## Regeln
- Vor dem Bauen: Fünf-Punkte-Prüfung oben in `zentrale/viral.md` mit belegten Antworten ins Drehbuch. Fehlt ein Punkt, nicht bauen, sondern dem Boss melden. Dazu aus `viral.md`: Blickwinkel vor dem Drehbuch, drei Auslöser, Schrift und Titelkarte, welcher Sound wann. Regel 30 (Ich-Perspektive) gilt für Mordakte nicht. Nur Geschichten, keine Erklär-Filme. Muster des Kanals: `zentrale/was-funktioniert.md`, Mordakte. Kurzfilme bleiben bei rund 45 s.
- Fakten: jede Angabe mit zwei guten Quellen ins `DOSSIER.md`. Was nur eine Quelle hat oder umstritten ist, heißt im Film auch so. Nichts erfinden, auch keine Zitate. Unschuldsvermutung, Respekt vor Opfern.
- Bilder: nur gemeinfrei oder CC von Wikimedia Commons (`hol_wunsch.py`), jedes ansehen, Urheber und Lizenz in `quellen.json` und Beschreibung. Keine KI-Bilder. Echte Gesichter nie nachbauen. Nachgestelltes mit „REKONSTRUKTION“ kennzeichnen.
- Alte Skizzen gelten: Antwort erst am Ende, keine Werbekarte, kein stehendes Bild, kein stilles Ende. Kurzfilme sind eigene Filme, 35 bis 45 s, hochkant 1080x1920, 30 Bilder/s. Lange Filme nie schneiden, eigenes Vorschaubild (echte Fotos, Alis Stil).
- Kamera: `zentrale/kamera.md` (Regel 31, ab 2.1.2027) lesen und einhalten: Sie steht nie still, nur die 12 Bewegungen dort. Auch Fotos und Dokumente bewegen sich sehr langsam (Dolly In, Side Tracking oder Tilt).
- Schrift: Serifen (Regel aus Alis Videos). Source Serif 4 kommt automatisch, sobald das Filmkürzel in `lib.js` in der Liste `SERIF` steht; neue Filme dort eintragen. Das Vorschaubild behält Alis eigenen Stil.
- Wasserzeichen: `zentrale/wasserzeichen/mordakte-…` auf neutralen eigenen Dingen, nie auf echten Fotos oder Beweisen.
- Stimme: KEINE erzeugen, auch kein Gratis-Guthaben und keine andere Stimme. Sprechertext mit Regie-Angaben für Vincent Crowe fertig ablegen. Zeiten vorerst schätzen (`plan.py <film> probe`), so dass nach der echten Stimme nur neu gerechnet wird.
- Geräusche: nur aus `geraeusche/` und `zentrale/sounds/` (alles ElevenLabs). Fehlt etwas, in `TONLISTE.md` notieren, nicht erzeugen.
- Nichts einplanen, nichts veröffentlichen, kein Metricool.

## Fertig heißt
- `DOSSIER.md`, Sprechertext, Schnittplan, `TONLISTE.md`, `BESCHREIBUNG.txt` (Titel höchstens 55 Zeichen, Quellen, Bildrechte, erster Kommentar, Schlagwörter), bei langen Filmen ein Vorschaubild.
- Stumme Bildfassung ganz gerechnet, mit Geräuschen und geschätzten Zeiten, selbst Bild für Bild auf Bögen angesehen, `freezedetect` ohne Treffer. Danach einmal der Prüfer aus `pruefer.md`, grobe Fehler behoben.
- Alles Kleine (Text, Programm, Bilder unter 3 MB) auf `claude/k1-mordakte` pushen, nur eigene Dateien, vor jedem Push `git fetch` und `git merge --no-edit`, nie erzwingen. Keine Videos und keine Figuren in dieses Repo.
- Die stumme Bildfassung NICHT nach `fertige-videos` laden (dort nur Endfassungen). Stattdessen den genauen Befehl zum Neurechnen ins Skript schreiben und dem Boss melden.
- Häufig sichern: Der Rechner wird nach Pause gelöscht.
- Meldung an den Boss: Link, Länge, `Watchtime: x von 6`, `Gelernt: …`, was offen ist. Fragen auch nur an den Boss, nie an Ali.
