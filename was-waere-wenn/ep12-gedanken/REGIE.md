# Folge 12 „Gedanken“: Drehplan (Leitung: Teil A)

Titel „Was wäre, wenn JEDER deine GEDANKEN sehen kann?“, 9:14, 60 Bilder/s. **Fest:** `script.txt`, Stimmen, `timeline.json`. Alles hängt an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an einer Sekunde. Dateien: `shots3d/NN_kapitel.js` (Kapitelname und Nummer wie in der Tabelle). Muster aus der Probe: `probe/testbilder/`, `probe/kulissen/` (Publikum, Kabine), `probe/helfer/` (alle Gedankenbilder).

## Einrichten (jeder Teil, einmal)
1. Branch der Leitung holen: `git fetch --depth 1 --filter=blob:none origin claude/practical-thompson-vokjaw`. Nie alles holen.
2. `bash ep12-gedanken/einrichten.sh` (kopiert Zeiten und Kulissenbilder nach `build/`, zerlegt die Mähdrescherfahrt in Bilder).
3. Lesen: diese Datei, `ENGINE.md` (Version 2 bis 4), `NATUERLICH.md`, `FILM_AM_STUECK.md`, `TEAM.md`, Kopf von `shots3d/_h.js` und `_gedanke.js`, `cast.js`, `HUMOR.md`. Beispiel für ein gutes Kapitel: `vorbild/ep15_04_opa.js` (Helfer dazu: `vorbild/ep15_h.js`, darin auch Regen, Ringe, Traufe).
4. Testbild: `V2=1 FPS=60 node engine/cli.js still ep12-gedanken "hook#0@1" --out x.png`

## Verteilung
| Teil | Kapitel (Dateinummer) | Sek. | Kulissen |
|---|---|---|---|
| **A** (Leitung) | 01 hook, 02 zweihundert, 04 pudding, 06 zweimeter, 08 groesser, 10 fuenfundneunzig, 12 hausbaer, 18 sechzig, 20 fuenfundfuenfzig, 23 licht | 140 | Mais nachts; Ton, Schnitt, Bild |
| **B** | 03 vierjahre, 05 regel, 07 aua, 09 eisbaer, 11 deckel, 13 kopfkino, 27 einernicht | 131 | garten, kueche, kinderzimmer, strasse, hausdach |
| **C** | 17 erntefest, 19 dahinter, 21 wurstbude, 22 abgemacht, 24 dreissigmeter | 99 | festplatz (Fahrten neu), maisnacht_b, kabine |
| **D** | 14 dienstag, 15 siebzig, 16 funk, 25 beiihnen, 29 laternen | 86 | baeckerei, kabine, kueche abends, Straße nachts im Regen (neu) |
| **E** | 26 hochgucken, 28 sommersprossen | 99 | Mais nachts, Maschine steht (`maisnacht_a`, Fahrten neu) |

## Liefern
- Je Kapitel stumm rendern: `V2=1 FPS=60 node engine/render.js ep12-gedanken --ch <kapitel> --crf 18 --audio /ohne-ton.wav --out uebergabe/ep12/NN_kapitel.mp4` (1920×1080, 60 fps, Länge genau wie in `timeline.json`: Kapitelanfang bis nächster Kapitelanfang).
- Geräusche als `k.sfx` in den Shots (nur Namen aus `audio/elevenlabs/klang11/klang.json`), dann `node engine/cli.js events …` nach `uebergabe/ep12/events_<teil>.json`. Fehlt ein Klang: Name, Länge, wozu an die Leitung. **Nichts selbst erzeugen, nichts kaufen.**
- Auf den eigenen Branch pushen (kein PR, keine Datei über 95 MB, keine `@name`), nach jedem fertigen Kapitel. Der Leitung melden: Kapitel, Commit, was offen ist. Nichts veröffentlichen, Metricool nicht anfassen.
- Platte: 43 MB Zwischenbilder je Filmsekunde. Kapitelweise rendern, danach die eigenen Zwischenbilder löschen. Höchstens zwei schwere Läufe zugleich.
- Je Kapitel baut ein Agent, ein anderer sieht sich den Kontaktbogen an (`cli.js sheet`, 3 bis 4 Bilder je Einstellung) und nennt Fehler. **Eine** Runde, dann rendern. Vorher `cli.js check`, nachher `python3 engine/standbild.py`.

## Regeln für jedes Bild
- **Was DU denkt, hängt als leuchtendes Bild über dem Kopf** (`H.denk`). Alle sehen es, DU nie: DU schaut nie hin, auch nicht aus Versehen. Es hat kein Gewicht, keinen Schatten, keinen Wind; nachts beleuchtet es Boden, Mais und Gesichter. Bei DU ist fast immer irgendein Bild zu sehen, wenn DU im Bild ist (klein und harmlos genügt).
- **Größe folgt der Regel:** Was DU zeigen will, bleibt winzig. Was DU verstecken will, wächst. Der Eisbär steht als Deckel VOR der Sache, die Sache schaut am Rand heraus.
- **Papa:** grüne Mütze, Schirm im Gesicht (`H.papa`, `tief: .95`), er redet zu Schuhen und guckt nie hoch. Er ist nicht kalt: Hände suchen die Schulter, er bleibt stehen, er wartet eine Sekunde auf die Antwort. Augen sieht man erst in 26 nach „Hoch“ (Ausnahme 27, bevor er den Schirm runterzieht). Ab da bleibt der Schirm oben. Pflaster auf der Nase in jedem Bild.
- **Fahrt:** Nacht, kaltes Blau, warme Scheinwerfer von **rechts**; DU sitzt **links** im Mais auf dem Boden, Knöchel kaputt, geht und steht nie. Links oben frei, rechts oben der Zähler (`H.meter`), Zahl im Bild = Zahl im Satz. Zähler nur in 02, 04, 06, 08, 10, 12, 15, 18, 20, 23, 24, 25 (nicht in 01, nicht in Rückblenden).
- **Rückblenden:** Tag, warm, kein Zähler, Einstieg mit einer Bewegung, die an das letzte Bild anschließt. Alter: du4 (03, 27), du9 (05), 07 alle Alter, du13 = `du` ab 09. Sommersprossen erst ab du9.
- Untertitel liegen im unteren Achtel: dort nichts Wichtiges. Keine Schrift im Bild außer Zähler, Zahlen und echten Schildern.
- Jede Einstellung 1,5 bis 4 s, Kamera bewegt sich immer (Fahrten mit `{ fahrt }`; bei 2D-Kulissen `k.cam` mit weichen Keyframes plus `k.hand(3)`). Hinten bewegen sich mindestens zwei Dinge. Kein schwarzes Bild, keine Titelkarte, keine Standbilder.
- Figuren: fünf Finger, Griffe mit `greif`/`hold`, Türen nur mit Hand am Griff (`engine/tuer.js`), Kleidung und Gegenstände am Schnitt gleich.
- Häuser haben Details; nachts leuchten einige Fenster warm, nicht alle. Regen nur in 29 (in 28 ganz am Ende erste Tropfen): Streifen, Ringe in Pfützen, Lichtkegel im Dunst (`H.regen`, `H.ringe` aus `vorbild/ep15_h.js` übernehmen).

## Bild für Bild (Vorschlag; bessere Ideen sind willkommen, wenn Regel, Zahl und Anschluss stimmen)
**01 hook** Z1 DUs Gesicht im Scheinwerferlicht, winkt, hinten bricht die Maschine durch den Mais. Z2 schreit, Mund groß. Z3 Schneidwerk ganz nah, dann Kabine: Papa, Schirm im Gesicht. Z4 über DU gehen Bilder auf, DU sucht am Himmel und findet nichts. Z5, Z6 DU presst die Augen zu, über dem Kopf ein winziges „HILFE“. Z7, Z8 Maschine riesig, Wort winzig.
**02 zweihundert** Z1 Totale von oben: Feld, zwei Lampen, weit weg das Fest. Zähler springt an. Z2, Z3 Schuh im Loch, DU steht auf, fällt sofort wieder („Ein Mal“). Z4 Kopf zwischen zwei Stängel gedrückt, passt nicht. Z5 bis Z7 Rufen, Schwenk zum Fest, acht Tuben. Z8 DU sieht die Lampen, über dem Kopf klopft etwas Großes an.
**03 vierjahre** Garten, Geburtstagstisch. DU (4) hält sich beide Hände auf den Kopf, darüber der Kuchen, so breit wie ein Traktorreifen. Z2 Zaun: Frau Becker taucht auf. Z3 sie kneift die Augen zusammen, liest den Kuchen wie eine Speisekarte. Z4 DU schreit. Z5 immer mehr Köpfe über dem Zaun, alle gucken hoch. **Hinten rechts, unscharf: Papas Hand zieht den Mützenschirm runter** (zwei Sekunden, nicht betonen; kommt in 27 von vorn).
**04 pudding** Lampen, Zähler 120. DU denkt nach, Finger am Kinn, dann ertappt: Pudding geht auf.
**05 regel** Küche, Mama mit leerer Schüssel, DU (9) sehr unschuldig, Mund braun. Z4 Pudding zwei Meter breit, schiebt die Lampe zur Seite, sie pendelt. Z5, Z6 der Löffel kommt dazu; Mama geht in die Knie und schaut Richtung Kinderzimmer.
**06 zweimeter** Totale: zwei Meter Pudding leuchten, der Mais ist höher. Von außen sieht man nur einen Schimmer.
**07 aua** Montage durch die Jahre, Papa geht mit Blick auf die Schuhe neben DU: Schuhe nah, Z2 Laterne (Bong, Schirm verrutscht, er rückt ihn zurecht), Z4 Türrahmen. DU wird bei jedem Schnitt älter. Z6 bis Z9 Bettkante, er fragt die Schuhe von DU. Über DU hängt ein sehr volles Bild. „Nix.“ Er wartet eine Sekunde zu lang. „Na gut.“ Hand kurz auf der Schulter.
**08 groesser** Zähler 100, Boden zittert, Blätter fallen. DU hat eine Idee, hinter dem Kopf blitzt es weiß.
**09 eisbaer** Kinderzimmer, Juni. Jule auf dem Bett mit dickem Buch. Z2 Bild zum Versuch: Stuhl, Tischklingel, Wanduhr; ein Mann im Pullover von 1987 kämpft, klingelt. Z3 klingelt, klingelt, klingelt. Zurück: Über DU steht schon ein kleiner Eisbär und winkt. Jule sieht erst ihn an, dann DU.
**10 fuenfundneunzig** DU kneift die Augen zu, Zähler 95. Bär geht auf, Finger vor dem Mund.
**11 deckel** Training: Jule hält eine Unterhose hoch, der Bär schiebt sich davor. Mama in der Tür, sieht den Bären. „Ich mag Bären.“ Mama nickt sehr langsam.
**12 hausbaer** Zähler 80. Z1 Vase, Bär davor in DU-Größe, winkt. Z2, Z3 Zeugnis, Bär wächst auf Haushöhe, Licht über dem Feld. Z4 Kabine: Leuchten an der Schirmkante, Papas Mund wird weich, er kennt es. Z5 Schirm runter. Maschine fährt weiter. DUs Gesicht fällt.
**13 kopfkino** Haus von außen, Bär sitzt auf dem Dach und baumelt mit den Beinen. Becker im Klappstuhl mit Fernglas. Dann Reihen von Stühlen, Kasse, Busse, eine Wurst als Eintritt. DU am Fenster, keiner sieht es an.
**14 dienstag** Bäcker reicht die Tüte, bevor DU den Mund aufmacht; über DU ein Brötchen. Kamera auf Augenhöhe: alle Gesichter schauen über die Linse. Z2 DU und Jule auf der Stufe vor dem Laden. Z4 Rückblick 1 s: DU niest, alle sehen nach oben.
**15 siebzig** Kabine, Funkgerät baumelt neben Papas Kopf, Zähler 70. Seine Hand geht hin und zögert.
**16 funk** Küche abends, Teller unter Folie, Mama mit Handfunkgerät, DU am Tisch. Papa klein in der dunklen Kabine. Z5 über DU geht ein Bild auf: Papa von hinten, ohne Gesicht. DU gibt das Gerät zurück. Z8 wieder Nacht: Papas Daumen auf der Sprechtaste.
**17 erntefest** Lichterketten, 300 Leute, Bühne, Mais direkt dahinter. DU auf dem Hocker, Jule mit Mikrofon wie eine Showmasterin. Bär, Lachen. Kamera fährt durch die Reihen zum Mädchen mit den Gummistiefeln, sie streckt den Arm gerade hoch.
**18 sechzig** Zähler 60, Hand auf dem Boden, Erdkrümel hüpfen.
**19 dahinter** Stille. DUs Lächeln bleibt eine Sekunde zu lang. Bär wächst: Bühne, Kirche. Gesichter werden weiß angeleuchtet. Dann kippt er zur Seite wie eine Pappwand. Dahinter Papa, zwanzig Meter, Mütze im Gesicht; davor DU ganz klein mit Zeichnung. Lange. Z5 er guckt nicht.
**20 fuenfundfuenfzig** Zähler 55. Der Rand des Papa-Bildes flackert neben dem Bären, DU drückt es weg.
**21 wurstbude** Mädchen fragt. 300 Köpfe drehen sich zugleich. Papa mit Brötchen, Schirm unten, kaut langsamer. „Was ist denn?“ DU springt von der Bühne in den Mais (hier noch gesund), der Bär fährt über den Kolben mit wie ein Ballon ohne Schnur.
**22 abgemacht** Becker zeigt nach oben, Papa sieht auf ihre Schuhe. Schuss, Gegenschuss. Z5 Pause, er dreht das Brötchen. Z6 Uhr, Wolken, er geht zur Maschine.
**23 licht** Zähler 50. DU weiß, was es sein muss. Augen zu, zweimal derselbe Satz, der zweite kleiner. Über dem Kopf fängt es an.
**24 dreissigmeter** Totale `maisnacht_b`: 10, 20, 30 Meter, es wird hell wie am Tag, im Ort krähen Hähne. Papa zieht den Schirm tiefer. „Nein!“ Fest: alle springen auf, jubeln. Becker trocken. Jule sieht als Einzige den leeren Hocker.
**25 beiihnen** Zähler 40. Jule greift Mama in die Handtasche. Schuss, Gegenschuss Kabine und Fest, immer kürzer. Z6 Zähler 20, der Mais vor DU fällt. Z8 Pause. Z9 Papas Mund.
**26 hochgucken** Z1 Räder blockieren, Erde fliegt, Schneidwerk bleibt stehen. Z2 Schuh und Messer in einem Bild, Abstand sichtbar. Z3 Motor aus, Stille, Leiter, er rutscht ab. Z4 er kniet, sieht den Schuh. Z5 Blick wandert: Schuh, Knöchel, Knie, Ellbogen, Kinn, stopp. Z7 bis Z11 sehr ruhig, nah, keine Musik. Z12, Z13 zwei Finger, **Hoch**: zum ersten Mal seine Augen. Z14 er sieht nach oben, das Licht des Bildes in seinem Gesicht, dann das Bild. Z15 bis Z19 zwei Gesichter.
**27 einernicht** Dieselbe Einstellung wie 03, jetzt von der anderen Seite: alle gucken, einer dreht die Mütze. Knie vor DU, kleiner Handschlag auf „Abgemacht“. Z7 nächster Tag: DU rennt lachend vorbei. Z8 Papa, Schirm unten, gegen die Laterne.
**28 sommersprossen** Er setzt sich in den Dreck, Schulter an Schulter. Er guckt ins Gesicht. Bild schrumpft: Haus, Tisch, Apfel, aus. Dunkel, nur noch die Lampen. „Nix.“ Beide müssen grinsen. Erster Regentropfen.
**29 laternen** Huckepack durch den Regen, elf Laternen mit Delle auf Nasenhöhe, Schirm oben. Er sieht DU an, den ganzen Weg. Letztes Bild: Bong. „Aua.“ Sofort Schluss.
