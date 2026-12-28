# Folge 13 „Ein Klo“: Drehplan (Leitung: Teil A)

Titel „Was wäre, wenn es nur EIN KLO für die GANZE STADT gäbe?“, 8:43, 60 Bilder/s. **Fest:** `script.txt`, Stimmen, `timeline.json`. Alles hängt an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an einer Sekunde. Idee, Logik, Vorbereitung und Auflösung: `plan.md`. Muster: `shots3d/01_hook.js`, `02_eiche.js`, `12_seil.js`.

## Einrichten (jeder Teil, einmal)
1. `git fetch --depth 1 --filter=blob:none origin claude/practical-thompson-vokjaw`, nie alles holen. Dann `bash ep13-ein-klo/einrichten.sh`.
2. Lesen: diese Datei, `plan.md`, Kopf von `shots3d/_h.js` und `_ding.js`, Kopf von `sets/klomarkt.py`, `ENGINE.md` (Version 2 bis 4), `NATUERLICH.md`, `FILM_AM_STUECK.md`, `cast.js`, `HUMOR.md`.
3. Eigene Kamerafahrten in **`sets/fahrten/klomarkt_<teil>.py`** (Muster `klomarkt_a.py`; alle Namen aus `klomarkt.py` gelten, Kennung mit eigenem Buchstaben beginnen lassen: b_, c_, d_, l_). Entwurf: `python3 sets/klomarkt.py --view a --fahrt b_hahn,b_plan` (rund 10 s je Stützbild), am Ende `--final`. Im Shot: `S(1, 'klomarkt_a', { fahrt: 'klomarkt_b_hahn' }, k => { k.weg([0, 1]); … })`.
4. Testbild: `V2=1 FPS=60 node engine/cli.js still ep13-ein-klo "hook#1@.5" --out x.png`, Bogen: `cli.js sheet ep13-ein-klo <kapitel> --n 3 --grob`.

## Verteilung
| Teil | Kapitel (Dateinummer) | Sek. | Was neu zu bauen ist |
|---|---|---|---|
| **A** (Leitung) | 01 hook, 02 eiche, 12 seil | 88 | Kulisse, Helfer, Ton, Schnitt, Vorschaubild |
| **B** | 03 brunnen, 04 busch, 05 schlagloch, 06 baecker | 125 | Fischmaul-Strahl, Polizist am Busch, Auto fährt ein (Landstraße nur 1 bis 2 Einstellungen), Schorle |
| **C** | 07 elefant, 08 schluckauf, 09 zaehlen, 10 fremder | 97 | Jules Heft mit Tieren, Welle durch die Schlange, 480 Leute von oben, Seil anknoten |
| **D** | 11 stuhl, 13 heben | 88 | Jacke um Jacke, Kissen, Nische, Kurbeln, Stein hebt sich, Lichtspalt |
| **E** | 14 lore, 15 sekunde, 16 stoppuhr | 119 | Lore in der Tür, stille Nahaufnahmen, 480 Hände |

## Liefern
- Je Kapitel stumm rendern: `V2=1 FPS=60 node engine/render.js ep13-ein-klo --ch <kapitel> --crf 18 --audio /ohne-ton.wav --out uebergabe/ep13/NN_kapitel.mp4` (1920×1080, 60 fps, Länge genau wie in `timeline.json`: Kapitelanfang bis nächster Kapitelanfang).
- Geräusche als `k.sfx` in den Shots (nur Namen aus `audio/elevenlabs/klang11/klang.json`, neu für diese Folge: `faust_tuer klopf_innen r_brunnen stein_knirscht ziegel_faellt seil_spannt auto_platt stoppuhr_klick menge_stoehnt menge_dreht wagenheber tauben_auf`), dann `node engine/cli.js events …` nach `uebergabe/ep13/events_<teil>.json`. Fehlt ein Klang: Name, Länge, wozu an die Leitung. **Nichts selbst erzeugen, nichts kaufen.** Raumklang (`raum`) setzt die Leitung: Brunnen durch die ganze Folge.
- Auf den eigenen Branch pushen (kein PR, keine Datei über 95 MB, keine `@name`), nach jedem fertigen Kapitel. Melden: Kapitel, Commit, was offen ist.
- Platte: 43 MB Zwischenbilder je Filmsekunde. Kapitelweise rendern, danach die eigenen Zwischenbilder löschen. Höchstens zwei schwere Läufe zugleich.
- Je Kapitel baut ein Agent, ein anderer sieht sich den Kontaktbogen an (3 bis 4 Bilder je Einstellung, dazu 3 Bilder um jeden Schnitt) und nennt Fehler. **Eine** Runde, dann rendern. Vorher `cli.js check`, nachher `python3 engine/standbild.py ep13-ein-klo <video>`.

## Regeln für jedes Bild
- **Alle müssen dringend.** Knie zusammen (`legs: 'muss' | 'kreuz' | 'steif'`), kleine Bewegungen, Schweiß. Man sieht und hört **nie**, dass es bei jemandem schiefgeht. Nur der Bäcker (06) und Lore stehen locker.
- **Bürgermeister** ist bis Kapitel 15 ein Denkmal: nur Augen, Schnauzer, Mund (`H.bm`). Mit Hut. In 15 hebt er zum ersten Mal die Arme, danach `bmohne`.
- **Lores Stuhl, Kissen und Rad** sind bis Kapitel 11 unter dem Jackenhaufen (`{ jacken: n }` am Anfang der Kapiteldatei). Lehne und Stuhlbeine dürfen herausschauen, der Name nie.
- **Schild EINWOHNER 481** darf hinten unscharf ins Bild, wird aber vor Kapitel 12 nie angeschaut.
- **Papa hat den Wagenheber** ab Ende 05 in jeder Einstellung in der Hand (`hold: { R: 'heber' }`), bis er ihn in 13 abgibt. Ab dann steht im Hintergrund auch sein Auto mit plattem Reifen: `zustand(uhr, auto=True)`.
- **Uhrzeit und Sonne:** `zustand(9)` in 01 bis 03, 9.35 in 04, 9.6 in 05, 10 in 06, 10.2 in 07, 10.5 in 08, 11 in 09 bis 11, 12 ab 12. Turmuhr mit `H.uhr(k, std, min)` immer malen, wenn das Zifferblatt im Bild ist.
- **Riss:** r=0 in 01 bis 09, r=1 in 10 und 11, r=2 am Ende von 12, r=3 in 13 bis 16. **Stein:** st=0, ab „Klack“ in 13 st=1. **Tür:** t=0 bis „Klack“.
- **Schlange:** 9 Uhr 58 Leute, 10 Uhr 80, halb elf 90 (`H.schlange(k, 0, n)`), ab 11 die ganze Stadt (`H.menge` oder `H.rand`).
- Zahl im Bild = Zahl im Satz, erst ab dem Wort. Keine Schrift im Bild außer Schildern, Plan, Uhr und Kreidezahlen (`H.D.zahl`). Unteres Achtel frei (Untertitel).
- Kamera nie steiler als 35 Grad von oben, sonst kippen die Figuren. Jede Einstellung 1,5 bis 4 s, Kamera bewegt sich immer, hinten bewegen sich mindestens zwei Dinge. Kein schwarzes Bild, keine Titelkarte, keine Standbilder.
- Hände haben Kontakt (`greif`, `hold`, `klopfen_an`); Fäuste an der Tür auf Höhe .85 bis 1.1 m, sonst verdecken sie das Gesicht. Tür nur mit Hand an der Klinke oder von innen aufgedrückt.
- Mienen gibt es nur diese: neutral deadpan smug smile happy joy laugh curious surprised shocked scared worried sad cry touched tearsmile angry furious determined strain tired sleep calm confused awkward annoyed love proud think. Andere Namen werden still zu „neutral“.
- `blick` als Zahl oder Keyframes, keine Zweierliste. Welt-Keyframes flach: `[[t, x, y], …]`.

## Bild für Bild (Vorschlag; bessere Ideen sind willkommen, wenn Regel, Zahl und Anschluss stimmen)
**03 brunnen** Z1 Fischmaul ganz nah, Strahl glitzert, dahinter unscharf 58 abgewandte Hinterköpfe. Z2, Z3 DU, Finger in den Ohren, Bürgermeister. Z4 nur seine Augen, sie wandern zur Tür. Z5 DU kreuzt die Beine, schließt die Augen. Z6 Kreidezahlen in der Luft: 3 Min, 20, 480 (je am Wort), Schwenk zum Tagesplan, Finger auf 6:03. Z7 die Schwelle, wo sonst jemand steht: ein leerer Platz, etwas zu lang.
**04 busch** Totale vom Rathaus her: DU ganz klein, winzige Schritte über den riesigen Platz. Jule steht auf seinem Platz, beide Arme ausgebreitet. Busch: sehr klein. Polizist mit gekreuzten Beinen davor, salutiert. Pause nach „Ich auch“: beide sehen den Busch an. Zurück an der Tür: Bürgermeister, Z „Da waren wir elf“ trocken, hinter ihm die endlose Schlange, die Kamera zeigt sie erst jetzt.
**05 schlagloch** Papa im Auto, offenes Fenster (Fahrerfenster siehe `_auto` in `sets/klomarkt.py`), sitzt sehr gerade. Auto fährt aus dem Bild (`auto` hell, danach Rauchwölkchen), die Turmuhr rückt vier Minuten, Auto humpelt zurück (`auto_platt`). Z „neuen Sitz“ ganz nah, nur die Augen. Kofferraum, Wagenheber, er sieht zum Reifen, sehr langer Blick nach unten. Er bleibt stehen.
**06 baecker** Geldschein schiebt sich von rechts vor die Nase. Jule mit Heft wie eine Kommissarin. Bäcker lehnt locker am Brunnen, große Schorle, Eiswürfel klirren, hinter ihm 80 starre Gesichter. „Auf.“ Z9 Turmuhr: 5:57, 6:00, dazwischen leer (Zeiger springen, H.uhr). Schluss: Schorle ganz nah, der Pegel sinkt, hinten 80 Köpfe, die mitschlucken.
**07 elefant** Jules Heft: Hund, Ziege, Elefant, gezeichnet, jeder von hinten hinter einem Busch, dieselbe Stoppuhr 21. Größen lustig übertrieben. DU schaut hoch zur Turmuhr. „Dann ist es kein Elefant“: Jule streicht ihn durch.
**08 schluckauf** Brandt mit Trillerpfeife geht die Reihe ab. Bei „Wasserfall“ gehen 90 Leute in die Knie, als Welle von vorn nach hinten. DU: Hick, der ganze Körper hüpft, die Augen reißen auf. Jule hebt die Tüte zum Erschrecken; drei schnelle Gesichter: Nein! Nein! Nein! (Bürgermeister nur mit dem Mund).
**09 zaehlen** Glocke, der Platz füllt sich (Kamera hoch, höchstens 35 Grad). Brandt zählt mit Klemmbrett, Zahl im Ton 478, 479, „Und ich“. Danach wird alles still und langsam. Leere Tür, alle davor. Klopfen: Staub.
**10 fremder** Reihe von empörten Gesichtern. Brandt zieht das Seil über die Schulter, Knoten an der Klinke (`H.D.knoten`). DU nah, über ihm der Riss, Sand rieselt auf seine Schulter. Bürgermeister sieht nicht hoch.
**11 stuhl** Jacke um Jacke, immer schneller (1, 10, 30), der Stuhl wächst aus dem Haufen (`H.jacke`, `H.jackenort`). Kissen ganz nah: LORE. Rad, platter Reifen. Blickkette mit einem Schwenk ohne Schnitt: Becker, Papa, Bürgermeister, Plan. DUs Gesicht zuletzt.
**13 heben** Ein Klopfen, lange Stille, Ohr. Blick hoch: Stein liegt schief auf der Tür. Papa gibt den Heber ab. Nische: Papa passt nicht (Bauch), Brandt nicht (Schultern), DU passt. Balken. Hocke in Zeitlupe, Jules Satz, alle halten die Luft an. Schnelle Nahaufnahmen im Takt: Kurbel, Balken, Auge, Brunnen, Kurbel. Stein hebt sich, Staub. **Klack**: ein Streifen warmes Licht auf DUs Gesicht.
**14 lore** Tür geht auf, warmes Licht, Kacheln. Kleine Frau, Schürze, Stoppuhr. Gegenschuss: 480 Leute. „Ach. Die.“ Ab hier ruhige, lange Nahaufnahmen, wenig Schnitt. Bei „Hin.“ bleibt die Kamera auf ihr. Bürgermeister guckt seine Schuhe an. Bei „vordrängeln“ **ihr Gesicht mindestens 4 s stehen lassen**, sie lächelt entschuldigend; dann DU, der nichts sagt.
**15 sekunde** DU rechnet: Rad fährt um eine kleine Erde (Kreide), vier Mal. „Fürs Klo.“ Hut ab. DU, dann Papa, Jule, Polizist, dann Reihe um Reihe Hände, bis Rathaus und Schild verdeckt sind (von vorn nach hinten, 480 Hände, kein Klatschen). Lore, feuchte Augen, „Sitzen.“ trocken.
**16 stoppuhr** Dieselbe Einstellung wie 01 Bild 1, Tür offen. Bürgermeister, Augen zu DUs Beinen. Lore sitzt auf ihrem Stuhl, Rolle in DUs Hand. Tür geht zu. Lore drückt die Uhr (`stoppuhr_klick`). Sofort Schluss.
