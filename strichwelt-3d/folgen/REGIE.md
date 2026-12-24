# Regieanweisung fuer die vier neuen Folgen
Messlatte: Das virale Dashcam-Original (v4/FORMAT.md, Uebersichten v4/b_1.jpg..b_4.jpg, Einzelbilder v4/alle/s_%04d.jpg = 5 je Sekunde). Die Folge soll wirken wie aus derselben Produktion. Der Kanalinhaber hat frueher bemaengelt: "nicht gut genug", "ich will es gleich". Also nicht nur funktionierend, sondern schoen.

## Grundlagen
Lies KIT.md, doc_figur.md, doc_auto.md, doc_aussen.md, doc_innen.md, doc_wirk.md (alle in f/) GANZ, bevor du baust. Drehbuch: f/geschichten.json (deine Folge nach "kurz"). Sprecher ist aufgenommen: f/ton/<folge>.stimme.wav, Wortzeiten src/<folge>.zeit.json, Untertitel src/<folge>.untertitel.json (nicht aendern; das Textfeld liegt bei 71 % der Bildhoehe, Mitte: dort nichts Wichtiges zeigen).

## Aufbau
- src/<folge>.js exportiert build(R, plan, q) und nutzt folge(R, plan, [...]). Einstellungen auf eigene Dateien verteilen: src/<folge>_1.js, _2.js ... (je 3-5 Einstellungen), damit alles lesbar bleibt. Zeiten NIE als Zahl aus dem Drehbuch uebernehmen, sondern an Woerter haengen: plan.an('smash'), plan.ende('bumper').
- Ereignisse sitzen auf dem Wort: Der Knall faellt auf 'smash', der Stempel auf 'paid' usw. (hoechstens 2 Bilder daneben).
- Einstellungen muessen einzeln rendern (kein Zustand zwischen Bildern), beim Wechsel wird die alte Szene freigegeben. Hoechstens zwei schwere Welten gleichzeitig; aufeinanderfolgende Einstellungen am selben Ort duerfen dieselbe Szene weiternutzen (eine Einstellung mit mehreren Kamerafahrten und ab-Zeiten).
- Renderzeit: Ziel unter 1,5 s je Bild bei 1080x1920 auf freier Maschine. Miss jede Einstellung einmal; schwere Teile vereinfachen, wenn man es nicht sieht.

## Bildsprache (vom Original abgeschaut)
- Sofort Aktion in Bild 1, Knall in den ersten 3 Sekunden.
- In jedem Moment bewegt sich etwas Sichtbares UND die Kamera (langsame Fahrt, Schwenk, Verfolgung, leichtes Wackeln). Nie ein stehendes Bild. Figuren atmen, blinzeln, gestikulieren, reagieren aufeinander; Nebenfiguren tun etwas.
- Figuren gross im Bild: Hauptfigur meist 35-60 % der Bildhoehe, Gesichter lesbar auch am Handy. Koepfe nie von Untertiteln oder Bildrand abgeschnitten, ausser gewollt.
- Hochformat ausnutzen: Vordergrund, Mitte, Hintergrund gestaffelt; oberes Drittel nicht leer (Himmel mit Wolken, Schild, Baum, Giebel).
- Satte Farben, klare Lichtrichtung, Schatten. Tageszeit wechselt wie im Drehbuch.
- Uebergaenge abwechseln: harter Schnitt, Reissschwenk, Blende, Gegenstand wischt durchs Bild, Durchfahrt. Hoechstens zwei gleiche hintereinander.
- Die Gags aus dem Drehbuch muessen ohne Ton verstaendlich sein: Schilder gross genug, Pause zum Lesen (mind. 0,5 s).
- Anschluss: Rote Limousine, gelbes Hemd, Sonnenbrille usw. bleiben von Einstellung zu Einstellung gleich.
- Physik glaubhaft: Raeder drehen sich passend zur Strecke, Autos nicken beim Bremsen, Fuesse rutschen nicht, nichts schwebt oder steckt ineinander.
- Texte auf Schildern Englisch, keine echten Marken/Personen. Kein Portraet des wirklichen Erfinders.

## Ton
src/<folge>.ton.json nach doc_wirk.md/mischen.py: jeder sichtbare Vorgang bekommt sein Geraeusch auf das Bild genau, dazu je Ort ein leises Umgebungsbett. Stimme bleibt immer klar vorn. Danach python3 ton/mischen.py <folge> laufen lassen und Kennwerte pruefen.

## Pruefen
- bild.py mit --w 540 fuer Boegen (Zeiten im Abstand von 0,25-0,5 s, bei schnellen Vorgaengen 0,07 s). Jeden Bogen mit Read ansehen. Hoechstens ein Render gleichzeitig, Befehle unter einer Minute (mehrere kleine Boegen statt eines grossen).
- Je Einstellung mindestens zwei Runden: bauen, ansehen, verbessern. Danach einmal die ganze Folge in 0,5-s-Schritten durchsehen (in Teilen), dabei fragen: Versteht man die Handlung ohne Ton? Wo sieht es leerer, flacher oder haesslicher aus als im Original?
- Fehler im Baukasten: lieber umgehen; wenn noetig, in einer eigenen Datei <folge>_hilfe.js erweitern. Baukastendateien nur bei echten Fehlern minimal aendern und im Bericht nennen.
- Regelmaessig committen (git -c user.name=x -c user.email=x@x commit).
