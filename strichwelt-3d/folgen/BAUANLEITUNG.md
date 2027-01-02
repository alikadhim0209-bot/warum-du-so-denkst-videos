# Bauanleitung: ein kurzer Stickman-Film (neu) fuer Die Psyche
Arbeitsordner: /home/user/warum-du-so-denkst-videos/strichwelt-3d/folgen (hier "F"). KURZ = Kuerzel des Films. Der Text steht fest in neue_geschichten/KURZ.text.json und wird nicht geaendert.

## Zuerst lesen: Alis Regeln (Regel 32, geht vor alles andere hier)
- Es gelten nur Alis eigene Worte und die Regeln aus seinen Videos: Claude-AI, Zweig claude/bold-cerf-z1u105, zentrale/alis-regeln.md. Vor jedem Drehbuch lesen, vor dem Abgeben noch einmal durchgehen. Helfer und Pruefer bekommen dieselbe Liste.
- Keine eigenen Regeln dazuschreiben. Zahlen, Grenzen und Tests in dieser Datei, die weder von Ali noch aus seinen Videos kommen, sind keine Regeln mehr, nur noch Technik-Hinweise, damit Bild und Ton keinen Fehler haben.

## Kamera: nie still, nur 12 Bewegungen (Regel 31, geht vor jede aeltere Kameraregel)
- Grundlage: zentrale/kamera.md. Kein Wackeln, kein Schuetteln beim Aufprall, kein Reissschwenk, kein Zoom ohne Fahrt, nichts steht.
- Film normal bauen, dann `python3 werkzeug/kamera31.py KURZ`. Das misst jede Einstellung, waehlt eine der 12 Bewegungen, wechselt ab und schreibt KURZ.kamera.json und KURZ.kameraplan.md. `ablegen` macht es danach von selbst, auch nach dem Einbau der echten Stimme.
- Pruefen: `python3 werkzeug/kamera31_bogen.py KURZ ORDNER [Nummern]` legt erstes und letztes Bild jeder Einstellung nebeneinander.
- Von Hand aendern: KURZ.kamplan.json, Beispiel {"7": ["Side Tracking", -0.1], "12": "lassen"}. Ich-Perspektive: {"pov": true}. Ein Knall, der von der Fahrt auf das Gesicht lebt, bekommt "lassen".
- Technik-Hinweise, keine Regeln: Beim Blick von oben auf Buch oder Tisch dreht Backward Orbit das Bild. Bei Crane Down kann ein Schild unten unter die Untertitel rutschen. In der Ich-Perspektive den Blickwinkel nicht umrechnen, sonst fallen Schilder und Haende aus dem Bild.

## Ablauf
1. `werkzeug/neue_folge.sh KURZ`, dann Zeiten ohne echte Stimme: `cd arbeit/KURZ/ton; python3 stimme_ersatz.py ../src/KURZ.text.json --ziel 65`. Wortzeiten: arbeit/KURZ/src/KURZ.zeit.json.
2. Vorlage lesen: arbeit/alarm/src/alarm.js, alarm_1.js, alarm_2.js, alarm_3.js, alarm_hilfe.js, alarm_ton.py, arbeit/alarm/KAMERAPLAN.md. Bei Bedarf doc_figur.md, doc_aussen.md, doc_natur.md, doc_auto.md, doc_innen.md, doc_wirk.md (nur Abschnitte suchen, nicht alles lesen).
3. arbeit/KURZ/src/KURZ_hilfe.js (Kopie von alarm_hilfe.js, Unnoetiges raus, neue Gegenstaende rein), KURZ.js, KURZ_1.js bis KURZ_3.js. Alle eigenen Dateien beginnen mit KURZ. Gemeinsame Dateien (src/, werkzeug/, ton/, filme/TEXTE.md, andere arbeit/-Ordner) NICHT aendern.
4. Testbilder: `werkzeug/neue_folge.sh KURZ bild 0.3,1.5,3 300` schreibt arbeit/KURZ/bogen.jpg (hoechstens 14 Zeiten). Nach eigenem Namen kopieren und mit Read ansehen. Mehrere Szenen auf einmal schreiben, dann zusammen testen, das spart Tokens. Jede Einstellung mindestens einmal sehen.
5. Ton: arbeit/KURZ/src/KURZ_ton.py (Vorlage alarm_ton.py), `python3 arbeit/KURZ/src/KURZ_ton.py && werkzeug/neue_folge.sh KURZ ton`. Nur Klaenge aus ton/sammlung.py (Namen stehen im Woerterbuch T; optional art=, siehe Schluessel "name:art"). Kein Klang dabei? Aus vorhandenen mischen, nie neue erzeugen.
6. arbeit/KURZ/KAMERAPLAN.md (kurze Tabelle), `werkzeug/neue_folge.sh KURZ ablegen`.
7. Vorschau: `flock /tmp/psyche_render.lock werkzeug/render_folge.sh KURZ vorschau de > arbeit/KURZ/render.log 2>&1` im Hintergrund (run_in_background, rund 8 Minuten; der flock sorgt dafuer, dass nur ein Film gleichzeitig rechnet). Danach filme/KURZ.de_vorschau.pruefung.txt ansehen: keine leeren Bilder, keine Standbilder, keine Aussetzer. `ffmpeg … freezedetect=n=-60dB:d=0.4` muss leer sein, Tonspitze hoechstens -1.
8. `werkzeug/titelbild.sh KURZ SEKUNDE` -> filme/KURZ.titelbild.jpg.
Kein git, kein Netz, kein ElevenLabs, nichts veroeffentlichen. Nur eigene Programme stoppen.

## Technik kurz
- Szene: `{id, ab, bau(R,plan,S) -> {scene, look, cam, zeige(t)}}`. `plan.an('Wort'[,n])` = Anfang, `plan.ende(...)` = Ende. Umlaute und Anfuehrungszeichen fallen beim Suchen weg, mehrere Woerter hintereinander gehen. `n` zaehlt das Vorkommen im ganzen Film.
- `scene` wird einmal gelesen: anderer Ort = neue Szene (eigenes Objekt mit eigenem `ab`).
- Kamera steht bei +z und schaut nach -z, +x ist rechts. Sichtbare Breite = rund 0,48 x Abstand, Hoehe = rund 0,85 x Abstand.
- `schnitte(cam, [[ab, [[t0, ort, blick, fov], [t1, ort, blick, fov]]], ...], t)` gibt die Nummer der Einstellung zurueck.
- Haende: `h(ziel, form, {zeig, ellbogen})`. ziel als [x,y] = am Koerper, als V(x,y,z) = Ort in der Welt. Vorher `o.scene.updateMatrixWorld()`. Linker Arm `ellbogen: 1`, rechter Arm `ellbogen: -1` haelt die Arme vom Gesicht weg. Ruhehaende Kind [±0.13, 0.34], Erwachsener [±0.26, 0.85]. Winken/Jubeln: weit aussen ([±0.27, 0.46] beim Kind), nie ueber die Wangen.
- Kopfueber haengen: `kopfueber(...)` aus alarm_hilfe.js. Sich zum Kind beugen: haltung 'kniet' statt im Boden versenken.
- `schaut: ort` dreht die Figur ganz hin. Liegt das Ziel hinter ihr, sieht man nur den Hinterkopf. Dann lieber `richtung: 0.25, blick: [0.9, 0.5]`.
- `AmTisch`: Figur hinter einem Tisch, 4. Wert von zeige ('l','r','lr','') = welche Arme vor dem Tisch liegen.

## Harte Regeln (Ali)
- Jede Einstellung 2 bis 3 s, grosse Momente 4 bis 7 s, harte Schnitte, Bildgroesse wechselt jedes Mal, je Einstellung eine weiche Kamerabewegung. Nie ein stehendes Bild: Figuren atmen, blinzeln, tun etwas.
- Sekunde 0: Figur mitten in der Handlung, mit Ton. Haken-Schrift 3 bis 6 Woerter in den ersten 2 s (nicht mehr `haken`, sondern die bewegte Titelkarte `titelkarte(x, t, ['ZEILE 1','ZEILE 2'], [0, 2.0], y)` aus ./titelkarte.js, an derselben Stelle aufgerufen wie haken in alarm_1.js, 1 bis 3 Woerter je Zeile, zusammen hoechstens 3 bis 4), nicht ueber dem Gesicht, wiederholt nicht den gesprochenen Satz.
- Handlung und Ton genau auf dem Wort. Zahl im Bild = gesprochene Zahl zur selben Zeit.
- Untertitel stehen bei rund 77 % der Bildhoehe: dort nie Gesicht, Haende in Aktion, Schild, Zahl. Was gelesen werden muss, liegt darueber (bis 72 %) oder darunter (ab 82 %). Blickpunkt tiefer = Bild rutscht hoch.
- Nichts Wichtiges am Bildrand abgeschnitten, Koepfe ganz im Bild (ausser sehr nah).
- Haende greifen wirklich, gehen nie durch Dinge. Arme nie ueber dem eigenen Gesicht. Echte Physik: Fallen, Gewicht, Wind, Wasser, Schatten.
- Gefuehl: jedes Gesicht klar lesbar, Reaktion nach jeder Pointe. Haare glitzern nicht.
- Wasserzeichen: `@die.psyche_22` und darunter `22` als Teil der Welt (Shirt der Hauptfigur wie PAPA in alarm_hilfe.js, dazu mindestens ein anderer Gegenstand: Plakat, Kiste, Kuehlbox, Autotuer). Einmal in den ersten 5 s, einmal in der Mitte, einmal in der staerksten Szene, nie gespiegelt, nie zwei grosse zugleich, nicht ueber Gesicht, Untertitel oder Zahlen.
- Ton: alle 3 bis 4 s ein Klang genau aufs Bild, schwere Dinge drei Schichten, vor dem Knall fast still, Knall ist der lauteste Moment. Leises Bett je Ort, Musik wechselt mit der Geschichte.
- Letztes Bild: das Gesicht, das die Pointe traegt. Endet direkt nach der Pointe, kein Schwarz.
- Farben: jede Folge eigene, kraeftige Farben. Nur gezeichnete Stickman-Figuren, keine echten Marken.

## Neu seit 1.1.2027
- Grosse Schrift im Film (Titelkarte, grosse Schilder zum Titel) in Abril Fatface (TITELSCHRIFT aus titelkarte.js), nie Arial oder Helvetica. Untertitel bleiben wie sie sind.
- Titelbild: 3 Zeitpunkte als Entwurf probieren, klein vergleichen, den besten nehmen: ein Gesicht, ein Ding, hoechstens 3 Woerter, Gesicht oder Ding fuellt etwa die Haelfte.
- Jedes Bild auch ohne Ton sofort verstaendlich. Im Anfang muss etwas zu sehen sein, alles vor der ersten Handlung streichen.
- Drei Klaenge an die richtige Stelle: metallisches Ansteigen vor der Wendung, dumpfer Schlag beim starken Satz, luftiges Wischen beim Ortswechsel (nicht bei jedem Schnitt).
- Reel-Klaenge (in ton/sammlung.py ab dem Film vase): reel_metall_anstieg (Spannung, danach kurz still), reel_bass_einschlag (direkt vor der Aufloesung), reel_bumm_witz (Witz), reel_richtig / reel_falsch, reel_kamerablitz (weicher Wechsel), reel_klang_uebergang_am / _anstieg_am / _klavier_a (Gefuehl). Hoechstens 3 bis 5 je Film, nie denselben zweimal kurz hintereinander.
- Oben in KAMERAPLAN.md sechs Zeilen: Thema, Blickwinkel, Ort, Form, Geschichte, Was bleibt.
- Nur EINE kleine Vorschau-Datei je Film.

## Ich-Perspektive (nur Testfilm vase)
- Die Kamera IST der Zuschauer: Augenhoehe, weiter Blickwinkel (rund 58 bis 62 Grad), ruhiger Kopf, Atem, kleines Zoegern, Blickwechsel statt Schnitt (schnelle Kopfdrehung mit Wischen), hoechstens wenige harte Schnitte (Rueckblende).
- Der Held ist nie von aussen zu sehen, auch nicht im Spiegel, Schatten ohne erkennbare Figur. Nur Haende und Knie unten im Bild, schwarz wie die Arme der Figuren, mit klarer Aufgabe. Jeden Griff pruefen.
- Alle schauen genau in die Kameramitte. Nach einer Frage ein bis zwei Sekunden warten.
- Nichts, was wie ein echter Anruf, eine Warnung oder ein Bedienfeld vom eigenen Handy des Zuschauers aussieht.

- Flaechen nie genau aufeinander legen (gleiche Hoehe oder Tiefe): sie flackern. Immer mindestens 0,01 versetzen. Steht in der Pruefung etwas unter Aussetzer, diese Bilder einzeln ansehen.
- Kleine Aenderung an einer einzigen Stelle: ablegen, dann `werkzeug/teil_neu.sh KURZ ERSTES_BILD LETZTES_BILD` statt alles neu zu rechnen.
- Testskripte und Testbilder immer in einen eigenen Unterordner des Scratchpads legen (Name = Kuerzel), nie direkt hinein: andere Helfer arbeiten gleichzeitig.

## Bericht an mich (kurz, hoechstens 200 Woerter)
Dateien, Laenge, Messwerte, Wasserzeichen mit Sekunden, was nicht perfekt ist (ehrlich), `Gelernt: Fehler -> so von Anfang an` (hoechstens 3).

## Gelernt aus schwester, kuchenteilen, kinderchef
- Bild in einer Lupe: runde Flaeche (CircleGeometry), keine eckige, sonst ragt es ueber den Rand.
- Arm quer ueber Mund, Schild oder Zeichen: tiefe Haende links `ellbogen: -1`, rechts `1`; erhobene umgekehrt.
- Gleiche Woerter kommen mehrmals vor: bei `plan.an` Nummer oder Wortgruppe angeben.
- Durchsichtige Tafel schneidet Figuren ab: `alphaTest` 0.5. Tortenstuecke: Schnittflaechen gleich mitbauen.
- Klangnamen vorher in ton/sammlung.py pruefen (`schlurf` ist Trinken, `aufprall` braucht `art='dumpf'`).

## Dateigroesse (1.1.2027, Repo fast voll)
render_folge.sh macht bei `vorschau` zwei Dateien: arbeit/KURZ_gut.mp4 (gut, zum Pruefen und Verschicken, nie ins Git) und filme/KURZ.de_vorschau.mp4 (klein, kurz unter 5 MB, lang unter 15 MB). Nur die kleine kommt ins Repo.
- Echte Stille: `mischen.py KURZ --sprache de --bild --ohne_grund` statt `neue_folge.sh KURZ ton`, sonst liegt immer leiser Raumton darunter.
- Zwei Wasserzeichen zugleich gross: einen Gegenstand aus der Geschichte davor halten.
- Aufklappender Deckel verdeckt das Gesicht: wegfliegen lassen. Untertitel auf einem Schild: Kameraziel tiefer, Schild ins mittlere Drittel.
- Bart „voll“ verdeckt den Mund: Schnauzer plus gezeichneter Kinnbart. Blatt oder Karte halten: Hand dahinter, Finger als eigene Teile vorn.

## Die haeufigsten groben Fehler (Pruefer, 1.1.2027) – vor dem Rechnen gezielt ansehen
1. Gegenstand schwebt: Schild, Lampe, Wurst, Turm immer in einer Hand, an einem Stab oder auf etwas.
2. Der Text sagt „zeigt“, „nimmt“, „gibt“: die Hand tut es auch sichtbar.
3. Ueberlanger, schnurgerader Arm: Figur naeher hinstellen, Ellbogen beugen.
4. Gegenstand oder Arm vor einem Gesicht, vor allem in Sekunde 0 bis 3.
5. Nach dem Schnitt gleicher Stand: Schrift auf dem Schild, Fuellhoehe, Kleidung.
6. Haende vor den Augen: zwei klare Kugeln, kein schwarzer Knoten.
- Ellbogen springt: in einer Einstellung nur ein Vorzeichen. Offene Jacke verdeckt das Zeichen: Schrift schmaler.
- Schreibt jemand ueber einen Schnitt hinweg: Schriftstand aus einer gemeinsamen Zeitfunktion, nicht je Einstellung neu.
- Dampf oder Schatten sehen manchmal wie ein Fehler der Figur aus: erst die Ursache suchen.
- Ich-Perspektive: Karte am Rand greifen, Daumen als eigenes Teil vorn. Blick aus dem Fenster: Kamera hoch und nah, sonst fehlt der Boden. Blitz: zwei ruhige, kein Flackern.
- Haartolle abgeschnitten: bei `zeige` gleich `raum` mindestens 0.95. Helle Halle ist schoen, aber weisse Gesichter brauchen dahinter etwas Farbe.
- Gegenstand neben die Figur statt davor, Kamera etwas zurueck: loest verdeckte Gesichter und lange Arme zugleich.
- Leere Kleidung: Buegel, Futter, offene Aermel. Keine haarfarbene Kopfstuetze unter dem Hut.
- Farbstimmung wechseln: Licht allein reicht nicht, zusaetzlich einen warmen Schleier in `ueber` legen. `malflaeche` immer mit `o.add` einhaengen.
- `teil_neu.sh` immer im Hintergrund starten (wartet sonst ins Zeitlimit). Einzelbilder erst nach dem Pruefer loeschen.
- Suchspiel im Bild (Fuss im Sofa) ist ein starker Haken: in jeder Einstellung fair sichtbar, am Ende mit gelbem Kreis zeigen.
- Gleiches Wort mehrmals im Text: immer das Vorkommen angeben. Teppichhoehe bei Fuessen einrechnen.
- Handy, Knopf, Schloss: Ziel unter Kinnhoehe oder neben den Kopf (telefonieren: r [0.385, 1.3], ellbogen -1), dann ist das Gesicht frei.
- Hand unsichtbar am Stiel: Figur steht dahinter. Figur vor den Gegenstand oder Arme mit 'lr' davor zeichnen.
- Umfallen: um die Fuesse drehen, nicht um die Mitte. Wachsen die Haare im Film, `raum` mitwachsen lassen.
- Etwas hochreissen: mit EINER Hand neben dem Kopf, nicht mit beiden darueber. Kamera nicht so schwenken, dass ein Gesicht durch die Untertitelzeile laeuft; lieber schneiden.
