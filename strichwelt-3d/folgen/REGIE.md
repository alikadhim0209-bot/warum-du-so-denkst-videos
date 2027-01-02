# Regieanweisung fuer neue Folgen

> **Gilt seit 2.1.2027 und geht vor allem, was unten steht:** Für die Machart zählen nur die Worte und die Videos des Auftraggebers (Claude-AI, Zweig `claude/bold-cerf-z1u105`, `zentrale/alis-regeln.md`, vor dem Drehbuch und vor dem Abgeben lesen). Keine eigenen Regeln dazuschreiben. Die Kamera steht nie still und nutzt nur die 12 Bewegungen (`zentrale/kamera.md`). Nachmessen mit `werkzeug/kamera12.py`.

Stand: KAMERA.md geht vor. Als Vorbild dienen vorbild/ (nur im Paket) und die fertigen Folgen in stand/.
Messlatte: Das virale Dashcam-Original (FORMAT.md, Uebersichten vorbild/bogen_1.jpg..bogen_4.jpg). Die Folge soll wirken wie aus derselben Produktion. Der Kanalinhaber hat frueher bemaengelt: "nicht gut genug", "ich will es gleich". Also nicht nur funktionierend, sondern schoen.

**Zuerst BEWEGUNG.md und PHYSIK.md lesen (Ali, 26. und 27.12.2026): gehen allen aelteren Anleitungen vor.**

**Feste Regel (26.12.2026): keine Standbilder, alles immer fluessig.** In jeder Einstellung bewegt sich durchgehend etwas sichtbar, jedes Bild wird wirklich gerechnet, mindestens 30 pro Sekunde. Vor dem Abgeben: `werkzeug/standbild_pruefen.sh FILM.mp4` (muss "keine Standbilder" melden).

## Grundlagen
Lies KIT.md, doc_figur.md, doc_auto.md, doc_aussen.md, doc_innen.md, doc_wirk.md, doc_bauteil.md GANZ, bevor du baust. Drehbuch: <folge>.text.json (Felder ort, bild, kamera je Satz; Muster beispiele/ und geschichten.json). Sprecher: ElevenLabs, Stimme Enno (ton/stimme_el.py), bis dahin der Platzhalter aus ton/stimme.py. Wortzeiten src/<folge>.zeit.json, Untertitel src/<folge>.untertitel.json (nicht aendern; das Textfeld liegt bei 71 % der Bildhoehe, Mitte: dort nichts Wichtiges zeigen).

## Aufbau
- src/<folge>.js exportiert build(R, plan, q) und nutzt folge(R, plan, [...]). Einstellungen auf eigene Dateien verteilen: src/<folge>_1.js, _2.js ... (je 3-5 Einstellungen), damit alles lesbar bleibt. Zeiten NIE als Zahl aus dem Drehbuch uebernehmen, sondern an Woerter haengen: plan.an('Knall'), plan.ende('Medaille').
- Ereignisse sitzen auf dem Wort: Der Knall faellt auf sein Wort, der Stempel auf 'bezahlt' usw. (hoechstens 2 Bilder daneben).
- Einstellungen muessen einzeln rendern (kein Zustand zwischen Bildern), beim Wechsel wird die alte Szene freigegeben. Hoechstens zwei schwere Welten gleichzeitig; aufeinanderfolgende Einstellungen am selben Ort duerfen dieselbe Szene weiternutzen (eine Einstellung mit mehreren Kamerafahrten und ab-Zeiten).
- Renderzeit: Ziel unter 1,5 s je Bild bei 1080x1920 auf freier Maschine. Miss jede Einstellung einmal; schwere Teile vereinfachen, wenn man es nicht sieht.

## Bildsprache (vom Original abgeschaut)
- Sofort Aktion in Bild 1, Knall in den ersten 3 Sekunden.
- In jedem Moment bewegt sich etwas Sichtbares UND die Kamera (langsame Fahrt, Schwenk, Verfolgung, leichtes Wackeln). Nie ein stehendes Bild. Figuren atmen, blinzeln, gestikulieren, reagieren aufeinander; Nebenfiguren tun etwas.
- Kopf 10-15 %, ganze Figur 25-42 % der Bildhoehe (KAMERA.md). Gesichter lesbar auch am Handy. Koepfe nie von Untertiteln oder Bildrand abgeschnitten, ausser gewollt.
- Hochformat ausnutzen: Vordergrund, Mitte, Hintergrund gestaffelt; oberes Drittel nicht leer (Himmel mit Wolken, Schild, Baum, Giebel).
- Satte Farben, klare Lichtrichtung, Schatten. Tageszeit wechselt wie im Drehbuch.
- Uebergaenge abwechseln: harter Schnitt, Reissschwenk, Blende, Gegenstand wischt durchs Bild, Durchfahrt. Hoechstens zwei gleiche hintereinander.
- Die Gags aus dem Drehbuch muessen ohne Ton verstaendlich sein: Schilder gross genug, Pause zum Lesen (mind. 0,5 s).
- Anschluss: Kleidung, Haare, Brille der Hauptfigur (je Folge eigene Besetzung in src/figur_besetzung.js) und ihr Auto bleiben von Einstellung zu Einstellung gleich.
- Physik glaubhaft: Raeder drehen sich passend zur Strecke, Autos nicken beim Bremsen, Fuesse rutschen nicht, nichts schwebt oder steckt ineinander.
- Alle Texte im Bild auf Deutsch (die ersten vier Folgen wurden englisch gebaut und ueber schilder_de.json uebersetzt, deshalb haengen sie auch an englischen Woertern wie plan.an('tree'); neue Folgen nehmen die deutschen Woerter aus ihrem Text), keine echten Marken/Personen. Kein Portraet des wirklichen Erfinders.

## Ton
src/<folge>.ton.json nach doc_wirk.md/mischen.py: jeder sichtbare Vorgang bekommt sein Geraeusch auf das Bild genau, dazu je Ort ein leises Umgebungsbett. Stimme bleibt immer klar vorn. Danach python3 ton/mischen.py <folge> laufen lassen und Kennwerte pruefen.

## Pruefen
- bild.py mit --w 540 fuer Boegen (Zeiten im Abstand von 0,25-0,5 s, bei schnellen Vorgaengen 0,07 s). Jeden Bogen mit Read ansehen. Hoechstens ein Render gleichzeitig, Befehle unter einer Minute (mehrere kleine Boegen statt eines grossen).
- Je Einstellung mindestens zwei Runden: bauen, ansehen, verbessern. Danach einmal die ganze Folge in 0,5-s-Schritten durchsehen (in Teilen), dabei fragen: Versteht man die Handlung ohne Ton? Wo sieht es leerer, flacher oder haesslicher aus als im Original?
- Fehler im Baukasten: lieber umgehen; wenn noetig, in einer eigenen Datei <folge>_hilfe.js erweitern. Baukastendateien nur bei echten Fehlern minimal aendern und im Bericht nennen.
- Regelmaessig sichern: `werkzeug/neue_folge.sh KURZ ablegen`, dann `stand/KURZ` als ZIP in den Chat.

## Vom Hauptentwickler geprueft (Zusammenspiel der Teile, Beispiel: src/verbund_probe.js)
- Figur im Fahrzeug: `import { imWagen, bewegung } from './helfer.js'` (NICHT insAuto, das ist fuer die alten makeCar-Autos). `const f = imWagen(a, LOOKS.dale, 'fahrer', { licht: 'tag' }); f.zeige({ gesicht: 'dreist', lenk: .2 }, cam, t)`: passt sich dem Dach an, Haende am Lenkrad, faehrt mit.
- `bewegung(x, t)` leitet aus der Wegfunktion Nicken, Tempo und Bremslicht ab.
- Fahrzeuge mit sichtbaren Insassen IMMER mit `glasFront: .35, glasSeite: .4` bauen, sonst ist der Kopf blau verdeckt.
- Fahrerseite ist z < 0 (bei Fahrt nach +x von der Strassenmitte aus sichtbar). Kamera also dort hinstellen, wo man das Gesicht sieht: schraeg vorn links.
- Reihenfolge je Bild: Fahrzeuge setzen, a.zeige, Kamera, Figuren.zeige, o.zeige zuletzt.
- folge() gibt zeige() die FILMZEIT; t = tFilm - S.ab.
- Nie ein Programm starten, das auf Eingabe wartet; bei bild.py `</dev/null` anhaengen und `timeout 100` davorsetzen.
