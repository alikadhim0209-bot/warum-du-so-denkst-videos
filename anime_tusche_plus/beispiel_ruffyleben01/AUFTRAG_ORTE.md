# Auftrag Orte – Film ruffyleben01 („Ruffys Leben der Reihe nach“, Ani.Verse, 1080×1920, flach 2D, Three.js)

Du baust die Orte deiner Liste (Nummern aus der Orteliste im Bauplan). Sprache Deutsch. Kein Git, keine Nachrichten an Ali/andere Chats, kein Blender, kein Upload, kein ElevenLabs.

> **Hinweis im Paket:** Das ist der Original-Auftrag vom PC, als Muster für eigene Agenten-Aufträge. Die Pfade sind auf das Paket umgeschrieben. Was es nur auf dem PC gab, ist als „nicht im Paket“ markiert.

- W = `code/film/ruffyleben01/` (Film-Code), P = Produktionsordner des Films (im Paket: `beispiel_ruffyleben01/`; die Prüfbilder aus `P\pruefung\` sind nicht im Paket, dafür `bilder/film/` ansehen).

## Zuerst lesen
1. `W\motor\LIESMICH_PLUS.md` (Gerüst, `legeOrt`, Orte-Tabelle, Render-Befehle, Fallen) und `W\motor\LIESMICH.md` (Bühne, Ebenen, Parallaxe, Effekte).
2. `P\BAUPLAN.md`: Abschnitt 0 (Regeln), Abschnitt 2 (Orteliste: deine Zeilen vollständig – Palette, Zeit/Wetter, was sich bewegt, Ansichten, Szenen) und in Abschnitt 1 die Szenen, die an deinen Orten spielen (was dort passiert, welche Ansichten/Anker gebraucht werden: Tür, Pfahl, Thron, Klippe, Reling …). Abschnitt 7 (Markenzeichen-Stellen: wenn eine an deinem Ort liegt, dort mit `zeichen(b, {art})` aus `motor\markenzeichen2d.js` einarbeiten).
3. So sieht der Film bisher aus (Stil-Maß): `P\pruefung\geruest\voll_szene1_4bilder.png` und `voll_szene2_6bilder.png`. Alte Orte als Code-Vorbild: `W\orte\schiff_deck.js`, `W\orte\fuschia.js`, `W\orte\bau_ort.js`, `bau_ort2.js`; Plus-Welt-Muster: `code/flach2d/welt_hafen.js`.
4. Alis Regeln für Welten: Alis Regel-Datei, Teil A4 (nicht im Paket; dieselben Regeln stehen in `doku/01_STIL_HANDBUCH.md` und `doku/03_FILM_BAUEN.md`) (Hintergrund lebt, jede Welt interessant, Licht nie überstrahlt, alles vollständig, Welt bis zum Horizont) und die Checkliste „10 Bausteine“ (nicht im Paket).

## Bauen
- Je Ort die im Bauplan genannte Datei `W\orte\<name>.js`. Steht dort eine alte Grundlage: Datei kopieren/ableiten und ausbauen (alte Dateien, die noch von anderen gebraucht werden, nicht zerstören – bei gleichem Namen erweitern, sonst neue Datei). Gleiche Schnittstelle wie die vorhandenen Orte, sodass `legeOrt(b, baueOrt, opt)` funktioniert; Rückgabe mit `boden`, `schichten` und **benannten Ankern** (`anker.tuer`, `anker.pfahl` … als Weltpunkte) sowie `zeichne(t)` für alles Bewegte. Varianten/Teile über `opt` (`opt.zeit`, `opt.teil`, `opt.wetter` …), wie im Bauplan genannt.
- Jeder Ort rundum größer als das Bild (mind. 3× Bildbreite, oben/unten Reserve), mehrere Tiefenebenen mit Parallaxe, bis zum Horizont gefüllt, klare Farbpalette laut Plan, sichtbare Lichtquelle, Kontaktschatten, nichts überstrahlt.
- **Lebendig**: mind. 4 verschiedene Bewegungen je Ansicht, nur aus t gerechnet (Wellen, Wolken, Vögel, Fahnen, Rauch, Laternen, Wasser, Laub, Leute/Tiere mit Rolle und Ziel). Hintergrund-Leute dürfen einfache kleine Figuren sein, müssen sich aber sinnvoll bewegen.
- Viele Details und echte Teile (Türen mit Klinke, Fenster mit Rahmen, Taue, Kisten, Schilder ohne echte Firmenlogos). Verschiedene Orte gleicher Art sehen deutlich verschieden aus.
- Zeichenstil passend zu den Plus-Figuren: kräftige dunkle Kontur, flache Farben mit einer Schattenstufe und hellem Rand/Glanz; Figuren (kräftige, eher dunkle Kleidung) müssen sich vom Ort abheben.
- Gebraucht ein Ort im Plan ein Schiff/Ding, das ein anderer Agent als Figur baut (`flach2d\schiffe_plus.js`, `dinge_plus.js`, `wesen_plus.js`), prüfe, ob die Datei schon da ist, und nutze sie; sonst als Teil des Orts selbst bauen.

## Prüfen
- Je Ort und je wichtiger Ansicht/Variante ein Probebild mit Ruffy (`erstelleRuffy`, `figur(...)`) im richtigen Maßstab an einem Anker: kleine Testszenen-Datei `W\szenen\_ort_<deinkuerzel>.js` (eigene Datei; über Parameter wählbar machen, siehe wie `test:1` in `W\szene.js` Testdateien lädt – falls dafür eine winzige Ergänzung in szene.js nötig ist: `test:<name>` lädt `szenen\_<name>.js`; prüfe zuerst, ob das schon geht, und ändere szene.js nur minimal und rückwärtsverträglich).
- Rendern nur über die Warteschlange (Befehle in LIESMICH_PLUS), höchstens 1 Render gleichzeitig, `q:PREVIEW` für Proben. Bilder nach `P\pruefung\orte\<name>_<ansicht>.png`. Jedes Bild groß ansehen (Read): Lücken, Papier-Löcher, schwebende Teile, Figur steht auf dem Boden, Maßstab von Türen/Möbeln zur Figur, Farben. Dazu je Ort ein 3-Sekunden-Vorschau-Clip oder zwei Bilder mit 1 s Abstand, um zu belegen, dass sich etwas bewegt. Fehler beheben (höchstens 2 Runden je Ort).
- Zwischenbilder (`W\ausgabe\bilder`) nach dem Rendern löschen.

## Bericht (kurz)
Je Ort eine Zeile: Datei · Optionen/Teile · Anker · was sich bewegt · Probebild-Pfade · was noch schwach ist.
