# aceleben01 – Tonliste v1

Stand 25.12.2026 · zu `skript_v1.md` (133 Sätze) und `BAUPLAN.md` (Bauplan v2: 40 Szenen, A01 bis I07, 187 Wort-Haken, 225 Einstellungen) · Stil 3 „Tusche Plus“

Geschrieben ohne Zugriff auf den Code und ohne Geräusche-Sammlung. Es wurde kein Ton erzeugt und nichts gemischt. Diese Datei ist die Vorlage für die Mischung auf dem PC.

Geprüft am 25.12.2026 gegen Skript, Bauplan, Heft 03, `stimme_bloecke.md` und `upload_paket.md`. Was offen blieb, steht am Ende unter „Offene Punkte“.

Am 25.12.2026 an den Bauplan v2 angeglichen. Was sich dabei geändert hat, steht ganz am Ende unter „Abgleich mit Bauplan v2“.

Zwei Kennzeichen:

- **(am Code prüfen)** = aus den Heften abgeleitet, nicht am Motor nachgesehen.
- **(am PC prüfen)** = hängt an der Sammlung oder an der echten Stimme, die nur auf dem PC liegen.

---

## a) So liest du die Liste

### Regeln aus Heft 03, Abschnitt 10

- Jeder Ton hängt an einem Wort, nie an einer Sekunde. Der Ton beginnt, wenn das Wort beginnt.
- Je Szene steht alles, was im Bild klingt. Jeder Eintrag wird beim Mischen abgehakt. Fehlt einer, ist das ein Fehler.
- Auch was in echt stumm ist, bekommt einen Effektton (Schatten am Himmel, Blüte fällt, Zettel).
- Ein Geräusch klingt nur, solange seine Quelle im Bild ist.
- Der Ton folgt dem Bild: Jeder Ton zu einer sichtbaren Handlung hängt am selben Wort wie die Handlung im Bauplan v2 (Wort-Haken). Kommt der Ton etwas später als das Bild, steht ein Versatz in der Bemerkung. Kein Handlungs-Ton beginnt vor seinem Haken. Ausnahmen stehen in der Bemerkung. Hängt der Szenen-Chat eine Handlung an ein anderes Wort, wandert der Ton mit (am Code prüfen).
- Zeigt der Bauplan etwas schon ab Szenenbeginn, hängt der Ton am Satzanfang der Szene.
- Nicht jeder Haken hat einen eigenen Ton: Ein Bild ohne hörbares Ereignis (ein Gesicht nah, ein Blick) bleibt bei Atmo und Musik. Diese Haken stehen am Ende unter „Abgleich mit Bauplan v2“.
- Ein Geräusch, das über die Szenengrenze reicht, klingt in 0,4 s aus.
- Die Stimme steht immer vorn. Geräusche und Musik werden beim Sprechen abgesenkt.
- Die fünf „Merk dir“-Sätze (12, 17, 38, 42, 95) werden geflüstert (`stimme_bloecke.md`). Dort liegt kein lauter Ton, und die Musik bleibt am unteren Rand (am PC prüfen).
- Quellen in dieser Reihenfolge: Pixabay, Mixkit, dann selbst erzeugte Geräusche. Nie etwas nur ungefähr Passendes nehmen.
- Zuerst die Sammlung von ruffyleben01 durchsuchen und wiederverwenden (am PC prüfen).

### Die Spalten

| Spalte | Bedeutung |
|---|---|
| Satz | Nummer des Satzes im Skript |
| Wort | Das Wort, an dem der Ton beginnt. Es steht wörtlich in diesem Satz. Steht dort das erste Wort des Satzes, heißt das: Satzanfang (im Mischplan `wort: null`). Steht ein Wort zweimal im Satz („auf“ in S60, „Seite“ in S118), gilt das erste Vorkommen. Ist ein Haken des Bauplans der Anfang eines längeren Worts („Spade“ in S45), steht hier das ganze Wort („Spade-Piraten“). Es ist dasselbe Wort. |
| Ton | Was man hört, in Worten |
| Art | **Atmo** (Raumton, läuft als Schleife) · **Effekt** (ein Ereignis, auch Effektton und Laut einer einzelnen Figur) · **Übergang** (Ton zum Szenenwechsel) · **Stimme der Menge** (mehrere Stimmen ohne verständliche Wörter) |
| Dauer | Ein Richtwert. Liegen zwei Wörter dicht beieinander, wird der frühere Ton gekürzt, nicht verschoben (am PC prüfen). Bei Atmo: bis wohin die Schleife läuft. „bis Ende S5“ heißt: bis S6 beginnt. Die Pause nach dem Satz gehört noch zur Szene (Heft 03, Abschnitt 4). |
| Pegel | Abstand zur Stimme in dB (`lautstaerke_db`). Kleinere Zahl = leiser. |
| Bemerkung | Versatz, Kennung aus Abschnitt d (W01 bis W53), Hinweise |

### Pegel

Aus dem Heft stammen nur diese Werte: Raumtöne ca. −26 bis −28 dB, Ereignisse lauter, alle Geräusche zusammen nie lauter als Stimme −6 dB. Die Stufen dazwischen sind ein Vorschlag für diesen Film (am PC prüfen):

| Stufe | Pegel | Wofür |
|---|---|---|
| Stille-Stelle | −30 bis −32 | Atmo an den stillen Stellen (G03 Ende, I03, I04). Nie digitale Null. Mit Absicht leiser als der Heft-Wert für Raumtöne. |
| Atmo | −26 bis −28 | Raumton (Heft) |
| Effekt leise | −22 bis −26 | Stoff, Papier, Atem, einzelner Schritt |
| Effekt mittel | −16 bis −20 | Holz, Münzen, Schalen, Ketten, Flamme, Lachen |
| Effekt laut | −10 bis −14 | Schlag, Kanone, Druckwelle, Aufschlag, Fontäne |
| Übergang | −20 bis −24 | Wisch, Sog, Wirbel. Vor I04 leiser: −26. |

Die Mischung senkt zusätzlich ab, solange gesprochen wird: Raumtöne −5 dB, Ereignisse −3 dB (Heft 03, 10.3). Die Zahlen in den Tabellen sind die Werte vor dieser Absenkung (am PC prüfen, ob die Mischung von ruffyleben01 so gerechnet hat).

Einige Zeilen beschreiben nur, wie sich die Atmo ändert (der Wind legt sich, die Schlacht fällt weg). Sie stehen als Effekt, tragen aber den Pegel der Atmo (−28).

Ziel der fertigen Spur: Stereo, 48 kHz, 24 bit, genau so lang wie der Film, −14 LUFS, Spitzen höchstens −1 dBFS, Blenden mindestens 30 ms.

### Versatz und Übergänge

- Ohne Angabe beginnt der Ton genau mit dem Wort. „Versatz +0,3 s“ heißt: 0,3 s nach Wortbeginn. Ein Versatz mit Minus liegt vor dem Wort.
- Stehen zwei Töne am selben Wort, zeigt der Versatz die Reihenfolge. Die Werte sind Richtwerte (am Code prüfen, wie lang die Bewegung im Bild dauert).
- Der Übergang liegt um die Szenengrenze. Der Motor zeichnet 0,45 s vor und 0,45 s nach der Grenze (Heft 03, Abschnitt 5). Der Übergangs-Ton hängt deshalb am ersten Wort der neuen Szene mit Versatz −0,45 s und dauert etwa 0,9 s (am Code prüfen).
- Der Bauplan nutzt manche Übergänge mehrfach (schub sechsmal). Damit sie nicht gleich klingen: je Einsatz Tonhöhe oder Richtung im Stereobild ändern.

### Laute einzelner Figuren

Lachen, Weinen, Schrei, Atem einer Figur stehen als „Effekt“ mit dem Hinweis „Laut der Figur“.

- Sie kommen aus der Geräusche-Sammlung, nicht aus der Rollenstimme. So plant es auch `stimme_bloecke.md`: Ein Lachen in der Stimme würde beim Abgleich mit dem Skript als fremdes Wort stören. Aus der Rollenstimme nur nach Alis Ja, das kostet Zeichen bei ElevenLabs.
- Ein Laut liegt nie über der eigenen Sprechzeile der Figur. Er endet, bevor sie spricht.
- Kein neues Wort erfinden: Der Wortlaut des Skripts ist fest.

### Sätze ohne eigenen Eintrag

Bei manchen Sätzen spricht nur eine Figur oder der Erzähler, und im Bild passiert nichts Neues, das klingt (S59, S73, S85, S94, S113, S126, S129). Dort laufen Atmo und Musik weiter. Bei S126 und S129 tragen die leise Atmo und das einzelne Klavier.

### Vom Tabellen-Eintrag zum Mischplan

Das Format aus Heft 03, 10.1. Beispiel für die erste Zeile von A01:

```json
{ "szene": "A01", "satz": 1, "wort": null, "versatz_s": 0.0,
  "sound_id": "gasse_abend", "datei": "ambience/gasse_abend.mp3",
  "lautstaerke_db": -27.0, "dauer_s": null, "schleife": true, "bis_satz": 5,
  "was": "Gasse am Abend" }
```

`sound_id` und `datei` sind hier nur Platzhalter. Die echten Namen vergibt der PC-Chat nach der Sammlung (am PC prüfen).

- `wort` ist das Wort aus der Spalte „Wort“. Der Motor sucht vom Wortanfang her und nimmt das erste Vorkommen. Findet er das Wort nicht, nimmt er den Satzanfang (Heft 03, 4.2). Deshalb stehen hier nur ganze Wörter aus dem Skript. Für ein späteres Vorkommen nennt der Bauplan v2 `k`. In dieser Liste gilt überall das erste Vorkommen (`k` = 1). Ob der Mischplan ein Feld für `k` hat, ist offen (am Code prüfen).
- Das Heft kennt für Schleifen nur `bis_satz`, also das Ende eines Satzes. In sieben Szenen endet eine Atmo mitten im Satz an einem Wort (B01, B04, B05, C04, F02, G03, I03), weil dort der Ort im Bild wechselt. Ob der Mischplan dafür ein Feld hat, ist offen (am Code prüfen). Sonst: die Länge bis zu diesem Wort als `dauer_s` eintragen.

---

## b) Töne je Szene

### Teil 1 – Akt 1

#### A01 · Sätze 1–5 · Stadt am Berg, Abend · Ein: Loop aus I07

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 1 | Du | Gasse am Abend: ferne Stimmen, Wind zwischen den Häusern, Wäsche flattert, Holz knarrt | Atmo | Schleife bis Ende S5 | −27 | W01. Startet ohne langes Einblenden auf vollem Pegel, damit sie an das Ende von I07 anschließt. |
| 1 | Du | Naht-Ton: Die Laterne quietscht einmal. Kein Wisch. | Übergang | 0,6 s | −24 | W36. Bei Sekunde 0. Dieser Ton liegt nur hier, nicht im Nachlauf von I07. |
| 1 | Fremden | Stoff raschelt kurz, das Eisenrohr verrutscht auf der Schulter | Effekt | 0,4 s | −24 | W37. Ace nah, er hebt das Kinn. Keine Schritte: Im Startbild bei Sekunde 0 steht Ace schon vor den Männern (Bauplan v2). |
| 2 | Piratenkönig | Stiefel scharren auf dem Pflaster, Leder knarrt | Effekt | 0,6 s | −24 | W37. Gegenschuss: Die drei Männer drehen sich zu Ace. Münder zu, kein Stimm-Laut. Leise, der Ton liegt unter Aces Zeile. |
| 3 | lachen | Drei Männer lachen rau | Stimme der Menge | 2 s | −18 | Läuft in die Satzpause. Bei S4 nur noch leises Kichern der zwei anderen. |
| 3 | lachen | Krug wird gehoben, Flüssigkeit schwappt | Effekt | 0,5 s | −22 | Versatz +0,3 s. |
| 4 | leben | Leder und Stoff knarren | Effekt | 0,6 s | −24 | W37. Der Mann beugt sich herunter. Der Hohn steckt in der Stimme. |
| 5 | zu | Eisenrohr schwingt durch die Luft | Effekt | 0,3 s | −18 | Ausholen. Der Bauplan zeigt es erst bei „zu“. |
| 5 | zu | Dumpfer Treffer, dazu ein Staub-Puff | Effekt | 0,4 s | −12 | Versatz +0,3 s. Ein Kind schlägt Erwachsene. Kein Knochen-Ton, kein Schmerzschrei. |
| 5 | zu | Poltern: Körper fallen in Kisten, Holz kracht, ein Krug fällt zu Boden, eine Katze faucht kurz | Effekt | 1,2 s | −14 | W38 und Krug. Versatz +0,6 s. Klingt in die Pause aus. Die Katze im Hintergrund springt bei S5 weg. |

#### A02 · Sätze 6–9 · Klippe, Abend · Ein: wirbel (Staubfarbe)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 6 | Denn | Wirbel aus Staub: trockenes, drehendes Rauschen | Übergang | 0,9 s | −20 | W52 mit Staub. Versatz −0,45 s. Passt zur Staubwolke am Ende von A01. |
| 6 | Denn | Klippe am Abend: Brandung tief unten, Wind, einzelne Möwen | Atmo | Schleife bis Ende S9 | −26 | W02. Faden Klippe: in B02 und C05 dieselbe Datei. |
| 6 | Sohn | Fäuste ballen sich: Stoff und Haut knirschen kurz | Effekt | 0,4 s | −24 | W37. Beim Punch-in auf die Fäuste. |
| 7 | Roger | Roger-Ton: tiefer, weicher Schwellton | Effekt | 1,5 s | −20 | W31. Effektton für den Wolkenschatten. Kommt in C06 wieder. |
| 8 | stirbt | Der Roger-Ton verweht in einem Windstoß | Effekt | 1 s | −22 | Der Schatten zerfällt. Kein Todes-Geräusch. |
| 9 | Marine | Schiffshorn, fern und tief | Effekt | 1,5 s | −20 | Marine-Schiffe am Horizont. |
| 9 | Marine | Suchlicht schwenkt: leises, gleitendes Surren | Effekt | 1 s | −24 | Versatz +0,4 s. Effektton. In echt stumm. Der Bauplan zeigt Schiffe und Suchlichter bei „Marine“. |

#### A03 · Sätze 10–12 · Insel der Geburt, Zimmer, Morgen · Ein: vordergrund welle

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 10 | Deine | Welle rollt vorn durchs Bild, Gischt zischt aus | Übergang | 0,9 s | −20 | W50. Versatz −0,45 s. |
| 10 | Deine | Zimmer am Meer: sanfte Wellen am Strand, leichter Wind, Vorhang bewegt sich | Atmo | Schleife bis Ende S12 | −27 | Innen leicht gedämpft. |
| 10 | zwanzig | Ein Strich wird in die Wand gekratzt | Effekt | 0,4 s | −22 | W34. Beim Punch-in auf die Striche. Effektton: Im Bild kratzt niemand. |
| 10 | findet | Eine Welle läuft am Strand aus, der Vorhang weht auf | Effekt | 1,2 s | −26 | Rouge nah, sie schaut aufs Meer hinaus. Sehr leise. |
| 11 | Namen | Tuch raschelt | Effekt | 0,5 s | −24 | W37. Garp hält das Bündel. |
| 11 | Namen | Ein Baby gluckst leise | Effekt | 1 s | −24 | Versatz +0,3 s. Erst wenn das Bündel im Bild ist. Kein Schreien. |
| 11 | Namen | Rouges offene Hand sinkt auf die Decke: ein weicher Stoff-Tupfer | Effekt | 0,4 s | −26 | W37. Versatz +0,6 s. Sehr leise. Gilt, wenn Rouge im Bett liegt (Frage an Ali, siehe „Offene Punkte“). |
| 11 | Namen | Blüten-Ton: ein einzelner heller, weicher Ton | Effekt | 1 s | −20 | W33. Versatz +1,0 s. Effektton, wenn die rote Blüte fällt, beim Punch-in auf die Blüte (am Code prüfen). Der Bauplan zeigt Hand und Blüte bei „Namen“. Kommt in H02 wieder. Kein Geräusch für Rouges Tod. |
| 12 | Ace | Tuch raschelt, ein kurzer Baby-Laut | Effekt | 0,6 s | −22 | Die kleine Faust kommt aus dem Tuch. |

#### B01 · Sätze 13–14 · Hütte, dann Wald · Ein: schub hoch

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 13 | Ein | Kurzer Luft-Wisch nach oben | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. Tonhöhe steigt. |
| 13 | Ein | Hütte am Berg: Lagerfeuer knistert, Waldvögel, Wind in den Bäumen, Wäscheleine | Atmo | Schleife bis S14 „wild“ | −27 | W03. |
| 13 | versteckt | Schwere Schritte auf dem Erdpfad, drei Schritte | Effekt | 1 s | −22 | W27. Garp trägt das Bündel hoch. |
| 13 | versteckt | Räuber schrecken auf: raue Stimmen durcheinander | Stimme der Menge | 1 s | −20 | Versatz +0,8 s, beim Punch-in auf Dadans Gesicht. Dadan und die Räuber. Ohne verständliche Wörter. |
| 14 | wild | Wald am Berg: Laub, Insekten, Vögel, ferne Affen | Atmo | Schleife bis Ende S14 | −27 | W04. Der Ort wechselt mit dem Bild bei „wild“. Die Hütten-Atmo klingt in 0,4 s aus. |
| 14 | wild | Schnelle Kinderschritte durch Laub | Effekt | 2 s | −20 | W26. Ace rennt. |
| 14 | wild | Krähen fliegen auf: Flügelschlagen und Krächzen | Effekt | 1,2 s | −20 | Versatz +0,5 s. Kein Wolfsheulen: Wölfe sind nicht im Bild. |

#### B02 · Sätze 15–17 · Klippe, Abend · Ein: iris (Sonne)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 15 | Eines | Iris-Ton: weicher Ton, der sich nach innen zusammenzieht | Übergang | 0,9 s | −22 | W48. Versatz −0,45 s. |
| 15 | Eines | Klippe am Abend | Atmo | Schleife bis Ende S17 | −26 | W02. Dieselbe Datei wie A02. |
| 15 | geboren | Stoff raschelt | Effekt | 0,4 s | −26 | W37. Ace dreht sich zu Garp. |
| 16 | Das | Garps Hand legt sich auf Aces Kopf: weiches Tätscheln | Effekt | 0,4 s | −22 | Freundlich, kein Schlag. |
| 17 | nicht | Eine Windbö, die Brandung schlägt einmal lauter an | Effekt | 1,5 s | −24 | W40. Ace schaut aufs Meer. |
| 17 | Merk | Eine Möwe ruft fern | Effekt | 0,8 s | −24 | Versatz +1,0 s: nach dem geflüsterten „Merk dir das“. Beide von hinten am Rand (Faden). Hält die Pause lebendig. |

#### B03 · Sätze 18–19 · Schatzbaum · Ein: reissschwenk

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 18 | Dein | Schneller Wisch quer durchs Bild | Übergang | 0,5 s | −20 | W44. Versatz −0,45 s. |
| 18 | Dein | Wald am Baumhaus: Blätter, Krähen fern, Strickleiter knarrt | Atmo | Schleife bis Ende S19 | −27 | W04 mit Strickleiter. |
| 18 | Sabo | Ast knarrt, Blätter rascheln | Effekt | 0,6 s | −22 | Sabo grinst vom Ast. |
| 19 | Geld | Zwei Paar Kinderschritte, schnell, in den Taschen klimpern Münzen | Effekt | 1,2 s | −20 | W26. Beide rennen zum Schatzbaum, die Taschen voll. |
| 19 | Baum | Münzen klimpern in den Händen und fallen ins hohle Holz | Effekt | 1,2 s | −18 | Der Bauplan zeigt Baumloch und Kiste erst bei „Baum“. Beim Punch-in auf das Baumloch. |
| 19 | Baum | Deckel der Holzkiste klappt zu | Effekt | 0,4 s | −18 | Versatz +0,5 s. Schatzkiste. |

#### B04 · Sätze 20–23 · Hütte, Wald, Schlucht · Ein: vordergrund bambus

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 20 | Dann | Bambus zieht durchs Bild: Halme rascheln und klacken hohl | Übergang | 0,9 s | −20 | Versatz −0,45 s. |
| 20 | Dann | Hütte am Berg | Atmo | Schleife bis S21 „hinterher“ | −27 | W03. |
| 20 | Strohhut | Kleine Füße setzen auf der Erde auf | Effekt | 0,4 s | −22 | Garp setzt Ruffy ab. Sanft. |
| 21 | Ruffy | Kinderschritte entfernen sich auf der Erde, drei Schritte | Effekt | 0,8 s | −22 | Ace schaut finster herüber und geht weg. |
| 21 | hinterher | Wald am Berg | Atmo | Schleife bis S22 „Wald“ | −27 | W04. Der Ort wechselt mit dem Bild bei „hinterher“. |
| 21 | hinterher | Zwei Paar Kinderschritte durch Laub, schnell | Effekt | 2 s | −20 | W26. |
| 22 | spuckst | Stoff wischt über die Wange | Effekt | 0,4 s | −24 | W37. Versatz +0,4 s. Ruffy wischt sich ab. |
| 22 | Wald | Schlucht: Wasserfall rauscht, Wind | Atmo | Schleife bis S23 „Monate“ | −26 | Der Bauplan v2 zeigt die Seilbrücke bei „Wald“. Nur solange die Schlucht im Bild ist (am Code prüfen). |
| 22 | Wald | Seilbrücke knarrt, Bretter klappern unter Schritten | Effekt | 1,5 s | −18 | Versatz +0,2 s. Ace läuft über die Brücke. |
| 23 | Monate | Wald am Berg | Atmo | Schleife bis Ende S23 | −27 | W04. |
| 23 | Monate | Blätterwirbel: ein Windhauch mit Laub | Effekt | 1 s | −22 | Effektton für das fallende Laub in drei Farben (Effekt der Szene). |
| 23 | Monate | Kinderschritte wieder dicht dahinter | Effekt | 1 s | −22 | W26. Versatz +0,4 s. Ruffy ist wieder hinter ihm. |

#### B05 · Sätze 24–28 · Schuppen am Müllberg, ab „fragst“ Müllberg außen ohne Feuer · Ein: zoomPunkt (Ritze) · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 24 | Dann | Sog nach innen, dumpf, endet trocken | Übergang | 0,9 s | −22 | W47. Versatz −0,45 s. Fahrt in die Ritze. |
| 24 | Dann | Schuppen innen: Wind pfeift durch Ritzen, Holz arbeitet, die Öllampe quietscht beim Pendeln | Atmo | Schleife bis S26 „fragst“ | −28 | Mit W36. Eng und dumpf. Läuft, bis das Bild draußen ist. |
| 24 | Piraten | Tiefe Männerstimmen murmeln drohend, dazu Stiefel auf Holz | Stimme der Menge | 2 s | −22 | Nur Schatten im Bild. Keine Schläge, kein Seil, kein Laut des Kindes. Läuft unter Ruffys Gesicht bei „Schatz“ weiter. |
| 25 | Wort | Die Stimmen brechen ab. Die Lampe quietscht einmal allein. | Effekt | 1 s | −22 | W36. Die Stille zeigt, dass Ruffy schweigt. |
| 26 | raus | Holzbretter brechen, kurz, trocken, Splitter fallen | Effekt | 0,8 s | −12 | Die Wand bricht. |
| 26 | raus | Eisenrohr trifft Holz, dann rieselt Staub | Effekt | 1 s | −16 | Versatz +0,2 s. Rohr auf Holz, nie auf Körper. |
| 26 | fragst | Müllberg außen am Abend, ohne Feuer: Wind, Krähen, Blech klappert leise, Papierfetzen wehen | Atmo | Schleife bis Ende S28 | −27 | W53. Dieselbe Datei wie in C02. Die Schuppen-Atmo klingt in 0,4 s aus. |
| 27 | Allein | Ruffy schnieft einmal, leise | Effekt | 0,5 s | −24 | Versatz −0,5 s: vor seinem ersten Wort, nicht über seiner Stimme. Laut der Figur. Tränen aus Erleichterung, kein Wimmern. |
| 28 | Bruder | Hand auf dem Strohhut: Stroh knistert leise | Effekt | 0,4 s | −22 | |

#### C01 · Sätze 29–31 · Lichtung mit Stumpf · Ein: schub links

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 29 | Du | Kurzer Luft-Wisch nach links | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. Im Stereobild nach links. |
| 29 | Du | Lichtung: Vögel, Blätter, eine Libelle surrt, fernes Meer | Atmo | Schleife bis Ende S31 | −27 | Hell und ruhig. |
| 29 | Sake | Tonflasche wird auf den Stumpf gestellt | Effekt | 0,3 s | −18 | |
| 29 | Sake | Drei kleine Schalen klacken nacheinander auf Holz | Effekt | 0,8 s | −20 | W25. Versatz +0,4 s. Der Bauplan zeigt Flasche und Schalen bei „Sake“. |
| 30 | Wer | Sake wird eingegossen | Effekt | 1,5 s | −20 | Satzanfang. Ace spricht und gießt ein. |
| 31 | stoßt | Drei Schalen klacken aneinander, hell, kurz | Effekt | 0,3 s | −14 | W25. Faden „Drei Schalen“. Er kommt in I06 wieder: Dort wird die dritte Schale abgestellt. |
| 31 | stoßt | Schalen werden auf dem Stumpf abgestellt | Effekt | 0,5 s | −22 | W25. Versatz +1,2 s. Nur wenn das Abstellen im Bild ist (am Code prüfen). Dieselbe Datei kommt in I06 leiser wieder. |

#### C02 · Satz 32 · Müllberg außen, ohne Feuer, Abend · Ein: klinge

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 32 | Doch | Scharfer, kurzer Zisch wie eine Klinge durch die Luft | Übergang | 0,4 s | −20 | W45. Versatz −0,45 s. |
| 32 | Doch | Müllberg außen am Abend, ohne Feuer | Atmo | Schleife bis Ende S32 | −27 | W53. Dieselbe Datei wie in B05 draußen. Kein Lagerfeuer: Die Szene spielt am Müllberg, nicht an Dadans Hütte (Bauplan v2). |
| 32 | Adligen | Krähen krächzen auf, Flügel schlagen | Effekt | 0,8 s | −24 | Sabo nah, er dreht den Kopf. |
| 32 | Vater | Feste Schritte in Lederschuhen auf Schutt, zwei Schritte | Effekt | 0,8 s | −22 | Sabos Vater: nur Rücken-Schatten und eine Hand im Bild. Der Bauplan v2 zeigt bei „Vater“ den Schatten, der über Sabo fällt. Die Schritte gehören zu diesem Schatten. |
| 32 | zurück | Stoff wird gepackt, ein Ruck | Effekt | 0,4 s | −20 | W37. Die Hand im feinen Ärmel packt Sabos Arm. Nur Stoff. Kein Schmerzlaut. |
| 32 | zurück | Ace ruft kurz, ohne Wort | Effekt | 0,5 s | −20 | Versatz +0,4 s. Laut der Figur. Ace streckt die Hand aus. Kein neues Wort erfinden. |

#### C03 · Sätze 33–35 · Müllberg außen, Feuer · Ein: vordergrund flamme

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 33 | Kurz | Flamme faucht quer durchs Bild | Übergang | 0,9 s | −20 | W49. Versatz −0,45 s. |
| 33 | Kurz | Großes Feuer: Prasseln, Rauschen, Funken knacken | Atmo | Schleife bis Ende S35 | −26 | W12. |
| 33 | brennt | Flammen lodern auf | Effekt | 1 s | −16 | |
| 33 | und | Ein Fuß setzt fest auf Schutt auf | Effekt | 0,3 s | −22 | Ace vor den Flammen, er bleibt stehen. |
| 34 | schreist | Ace schreit vor Wut | Effekt | 1 s | −16 | Laut der Figur. Wut, kein Schmerz. Liegt unter dem Erzähler. |
| 34 | schreist | Druckwelle: tiefer Stoß, Luft dehnt sich in Ringen aus | Effekt | 1 s | −12 | W17. Versatz +0,2 s. Effektton. |
| 34 | fallen | Vier Körper sacken auf Schutt, ein Säbel klirrt zu Boden | Effekt | 1,2 s | −16 | W38. Ohne Schreie. |
| 35 | Du | Nachklang der Druckwelle: ein leises, hohes Sirren, das verklingt | Effekt | 1 s | −24 | Satzanfang. Effektton. Ace starrt auf seine Hände. |
| 35 | war | Schwere Schritte, dann ein Griff in Stoff | Effekt | 0,8 s | −22 | W27, W37. Dadan packt Ace. |

#### C04 · Sätze 36–38 · Offenes Meer, Stadt am Horizont, Satz 38 an der Klippe · Ein: vordergrund segel · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 36 | Sabo | Segeltuch schlägt einmal im Wind | Übergang | 0,9 s | −20 | W24. Versatz −0,45 s. |
| 36 | Sabo | Offenes Meer am Tag: Wellen, Möwen, ferne Hafenglocke | Atmo | Schleife bis S38 „tot“ | −27 | W05. |
| 36 | Sabo | Kleines Boot: Holz knarrt, Wasser plätschert am Rumpf | Effekt | 2 s | −22 | Satzanfang. Die erste Einstellung (Boot) steht ab Szenenbeginn im Bild. Zeigt die Szene das Boot erst bei „Piratenflagge“, wandert der Ton dorthin (am Code prüfen). |
| 36 | Piratenflagge | Flagge flattert | Effekt | 1 s | −20 | W23. Beim Punch-in auf die Flagge. |
| 37 | schießt | Ein Kanonenschuss, dumpf, mit Abstand | Effekt | 0,8 s | −12 | Ein Schuss, nicht mehrere. |
| 37 | schießt | Großes Schiff: schweres Knarren, Bugwelle rauscht | Effekt | 1 s | −22 | Unter dem Schuss. Nur in der kurzen Totalen. Das Schiff ist erst bei „schießt“ im Bild. |
| 37 | Stücke | Wassersäule schießt hoch und fällt als Regen zurück | Effekt | 2 s | −14 | W41. Kein Schrei, kein Körper im Wasser, kein nahes Holzsplittern. |
| 38 | tot | Klippe: nur Wind, die Brandung tief unten kaum hörbar | Atmo | Schleife bis Ende S38 | −28 | W02, stark ausgedünnt, ohne Möwen. Das Bild wechselt bei „tot“ an die Klippe (Bauplan v2). Wellen am Rumpf, Möwen und Glocke sind weg. |
| 38 | tot | Brief knistert in der Hand | Effekt | 0,6 s | −22 | W19. Versatz +0,2 s. Aces Gesicht, in der Hand Sabos Brief. |

#### C05 · Sätze 39–42 · Klippe, Abend · Ein: blinzeln

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 39 | Ruffy | Blinzel-Ton: weicher, dumpfer Tupfer | Übergang | 0,6 s | −24 | W46. Versatz −0,45 s. |
| 39 | Ruffy | Klippe am Abend | Atmo | Schleife bis Ende S42 | −26 | W02. Dieselbe Datei wie A02 und B02. |
| 39 | weint | Ruffy weint, gedämpft durch den Hut | Effekt | 2 s | −22 | Laut der Figur. Trauer, kein Schmerz. Wird bei S40 leiser. |
| 40 | vor | Zwei Schritte im Gras | Effekt | 0,8 s | −22 | Ace stellt sich vor ihn. |
| 41 | Ich | Faust ballt sich: Stoff und Haut knirschen | Effekt | 0,4 s | −24 | W37. Satzanfang. Ace spricht, Faust. Das Weinen hört hier auf. |
| 41 | schwachen | Stroh knistert leise, der Hut hebt sich | Effekt | 0,4 s | −26 | Ruffy schaut unter dem Hut hoch. Mund zu, kein Stimm-Laut. |
| 42 | das | Windbö, die Brandung schlägt einmal lauter an | Effekt | 1,5 s | −22 | W40. |

#### C06 · Sätze 43–44 · Offenes Meer, Tag, kurz das Ufer von Fuschia · Ein: schub rechts

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 43 | Mit | Kurzer Luft-Wisch nach rechts | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. Im Stereobild nach rechts. |
| 43 | Mit | Offenes Meer am Tag | Atmo | Schleife bis Ende S44 | −27 | W05. Läuft durch den Nachlauf: Die Pause nach S44 (etwa 1,0 s) gehört zu C06. |
| 43 | See | Das kleine Boot fährt hinaus: Holz knarrt, der Bug schneidet durchs Wasser | Effekt | 1,5 s | −18 | Ace im kleinen Boot. Ein Segel-Ton (W24) kommt nur dazu, wenn das Boot ein Segel hat (am Code prüfen: Ruderboot oder Helfer `boot`). |
| 44 | Du | Rufe vom Ufer, fern, ohne Wörter | Stimme der Menge | 1,2 s | −24 | Satzanfang. Ruffy und Dadan klein am Ufer. Der Bauplan v2 zeigt das Ufer bei „Du“ in einer kurzen Totalen. Nur solange das Ufer im Bild ist. |
| 44 | Namen | Roger-Ton: tiefer, weicher Schwellton | Effekt | 1,5 s | −20 | W31. Wie in A02. |
| 44 | Vaters | Wind frischt auf, eine Welle schlägt an den Bug | Effekt | 1,5 s | −20 | Kein Haken: Schluss-Ton für den Nachlauf. Ende von Teil 1. Klingt mit der Musik aus, siehe c). |

### Teil 2 – Akt 2

#### D01 · Sätze 45–48 · Offenes Meer, Tag, an Deck des Spade-Schiffs · Ein: vordergrund welle (nur im Langvideo)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 45 | Du | Welle rollt vorn durchs Bild | Übergang | 0,9 s | −20 | W50. Versatz −0,45 s. Nur im langen Film. Im Kurzteil 2 entfällt er, siehe c). |
| 45 | Du | Offenes Meer am Tag, dazu das Deck des Spade-Schiffs: Holz knarrt, Taue | Atmo | Schleife bis Ende S48 | −27 | W05. Ace steht an Deck von Schiff S3. |
| 45 | Bande | Bugwelle rauscht, eine Planke knarrt unter einem Schritt | Effekt | 0,8 s | −22 | Ace am Bug. |
| 45 | Spade-Piraten | Flagge mit Pik flattert | Effekt | 1 s | −20 | W23. Die Flagge nah. Haken im Bauplan: „Spade“, der Anfang desselben Worts. |
| 45 | Spade-Piraten | Die kleine Crew jubelt kurz | Stimme der Menge | 1,2 s | −20 | W29. Versatz +0,3 s. Zwei bis drei Stimmen. |
| 46 | Frucht | Biss in die Frucht, knackig | Effekt | 0,4 s | −18 | W18. |
| 46 | Feuer | Feuer zündet: ein „Wumpf“, die Flamme springt an | Effekt | 0,8 s | −14 | W13. |
| 47 | Klingen | Säbel zischt durch die Luft und fährt durch Flammen: Fauchen statt Treffer | Effekt | 0,6 s | −16 | Der Säbel des Angreifers fährt durch Aces Flammen-Schulter. Kein Schnitt in einen Körper. |
| 47 | Faust | Feuerstoß, großes Fauchen | Effekt | 1,5 s | −12 | W14. Feuersäule in der kurzen Totalen. |
| 47 | Faust | Ferne Explosion, Holz kracht | Effekt | 1 s | −12 | Versatz +0,3 s. Gehört zur Feuersäule. Wird bei „nieder“ leiser. |
| 47 | nieder | Feuer prasselt nah, Funken knacken | Effekt | 1 s | −20 | Ace nah im Feuerschein, er grinst. |
| 48 | Feuerfaust | Zeitung wird aufgeschlagen | Effekt | 0,6 s | −20 | W19. Steckbrief. |

#### D02 · Sätze 49–52 · Offenes Meer, Tag, an Deck des Spade-Schiffs · Ein: vordergrund zeitung

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 49 | Die | Zeitung fliegt durchs Bild: Papier flattert | Übergang | 0,9 s | −20 | Versatz −0,45 s. |
| 49 | Die | Offenes Meer am Tag, dazu das Deck des Spade-Schiffs | Atmo | Schleife bis Ende S52 | −27 | W05. Wie in D01. |
| 49 | Platz | Fester Brief wird hingehalten, Papier knistert | Effekt | 0,5 s | −22 | W19. Brief mit Siegel. |
| 50 | ab | Papier fängt Feuer und knistert weg | Effekt | 1,2 s | −18 | Der Brief verbrennt in Aces Hand. |
| 51 | eines | Ein Fuß setzt fest auf die Planke | Effekt | 0,3 s | −22 | Ace steht fest da, Blick zum Horizont. |
| 51 | besiegen | Stoff schwingt, ein Windstoß | Effekt | 0,6 s | −24 | W37. Ace zeigt zum Horizont. |
| 52 | Whitebeard | Sehr tiefer Ton, lang, wie ferner Donner unter dem Meer | Effekt | 2 s | −16 | Effektton für den Schatten in den Wolken. Anders als der Roger-Ton: tiefer und rauer. |

#### D03 · Sätze 53–54 · Flache Felsinsel im Meer · Ein: wirbel (Wasserblau)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 53 | Auf | Wirbel aus Wasser: Strudel-Rauschen | Übergang | 0,9 s | −20 | W52 mit Wasser. Versatz −0,45 s. |
| 53 | Auf | Brandung am Fels: schwere Wellen, Gischt, Wind | Atmo | Schleife bis Ende S54 | −26 | W06. |
| 53 | Jinbe | Schwerer Schritt auf nassem Fels | Effekt | 0,4 s | −18 | Jinbe stellt sich in den Weg. |
| 54 | fünf | Feuerstoß trifft auf Wasserschwall: Fauchen, Klatschen, Zischen, Dampf | Effekt | 0,8 s | −12 | W14 und Wasser. Der Bauplan zeigt den Schlag bei „fünf“. |
| 54 | fünf | Zwei weitere Schläge, jeder mit Fauchen und Klatschen | Effekt | 1,2 s | −14 | Versatz +0,8 s. Dazu je Wechsel von Tag und Nacht ein weicher „Wusch“ (−24). Endet vor „keiner“. |
| 54 | keiner | Zwei Knie setzen auf Fels auf, beide keuchen | Effekt | 1,5 s | −18 | W42. Keuchen ist Laut der Figuren. |

#### D04 · Sätze 55–59 · Flache Felsinsel im Meer, Abend · Ein: schub runter

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 55 | Dann | Kurzer Luft-Wisch nach unten | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. Tonhöhe fällt. |
| 55 | Dann | Brandung am Fels | Atmo | Schleife bis Ende S59 | −26 | W06. |
| 55 | selbst | Ein sehr schwerer Schritt, der Boden bebt | Effekt | 0,8 s | −14 | Whitebeards Stiefel. |
| 56 | Schlag | Druckwelle: tiefer Knall, die Luft reißt wie Glas | Effekt | 1,2 s | −10 | W17, größer als in C03. Lautester Ton von Akt 2. |
| 56 | liegst | Körper landet auf Fels, Geröll rieselt | Effekt | 1 s | −16 | Dumpf, kein Knochen-Ton. |
| 57 | Wand | Feuerwand schießt hoch: großes Fauchen, dann Prasseln | Effekt | 2 s | −12 | W12. Prasselt leise weiter bis zum Szenenende. |
| 57 | fliehen | Viele Schritte, Rufe der Crew | Stimme der Menge | 1,5 s | −20 | Die Spade-Crew flieht hinter der Feuerwand. |
| 58 | Hand | Whitebeard lacht tief und breit | Effekt | 1 s | −16 | W28. Laut der Figur. Der Bauplan zeigt Lachen und Hand erst bei „Hand“. Endet vor seinem ersten Wort in S59. |
| 58 | Hand | Großer Mantel schwingt | Effekt | 0,6 s | −22 | W37. Er streckt die Hand hin. |

#### E01 · Sätze 60–64 · Whitebeards Deck, Tag und Nacht · Ein: blinzeln

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 60 | Du | Blinzel-Ton: weicher, dumpfer Tupfer | Übergang | 0,6 s | −24 | W46. Versatz −0,45 s. Ace wacht auf. |
| 60 | Du | Schiffsdeck am Tag: Holz knarrt, Taue, Segel, Wellen am Rumpf, Möwen, Crew fern | Atmo | Schleife bis Ende S64 | −27 | W07. Bei den Nacht-Bildern die Möwen wegnehmen. |
| 60 | auf | Hand stützt auf die Planke, Holz knarrt | Effekt | 0,6 s | −22 | Aufsetzen als Ablauf: erst Hand, dann Hüfte. „auf“ steht zweimal in S60. Es gilt das erste (Bauplan v2: `k` = 1, am Code prüfen). |
| 61 | fesselt | Stoff raschelt, Ace hebt die freien Hände | Effekt | 0,5 s | −24 | W37. Bewusst kein Ketten-Ton. |
| 62 | Schlaf | Ein tiefer Schnarcher, dann ein dumpfer Abwehr-Stoß | Effekt | 0,7 s | −18 | Angriff 1. Die drei Wörter liegen dicht: Jeder Angriff hat nur etwa 0,6 bis 0,8 s (am PC prüfen). |
| 62 | Essen | Geschirr klappert, das Messer blinkt mit einem Blinkton, dann der Abwehr-Stoß | Effekt | 0,7 s | −18 | Angriff 2. Blinkton ist Effektton (Heft 03, 10.1). In welchem Angriff Ace das Messer hält, legt der Szenen-Chat fest (am Code prüfen). |
| 62 | Feuer | Feuerstoß, dann der Abwehr-Stoß | Effekt | 1 s | −16 | W14. Angriff 3. |
| 63 | hundert | Ein Strich wird ins Holz gekratzt | Effekt | 0,4 s | −20 | W34. Strichliste. |
| 64 | Bord | Luft-Wusch, Ace fliegt über die Reling | Effekt | 0,5 s | −18 | Der Bauplan zeigt den Flug erst bei „Bord“. |
| 64 | Bord | Großer Platsch | Effekt | 1 s | −14 | Versatz +0,5 s. |
| 64 | Bord | Die Crew lacht | Stimme der Menge | 1,5 s | −20 | W30. Versatz +1,0 s. |
| 64 | fischen | Nasses Netz wird hochgezogen, Wasser tropft | Effekt | 1,5 s | −18 | Marco zieht ihn heraus. |

#### E02 · Sätze 65–66 · Whitebeards Deck, Abend · Ein: vordergrund segel

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 65 | Du | Segeltuch schlägt einmal im Wind | Übergang | 0,9 s | −20 | W24. Versatz −0,45 s. |
| 65 | Du | Schiffsdeck am Abend: ruhige Wellen, Holz, Laterne quietscht leise, Feuer knistert fern | Atmo | Schleife bis Ende S66 | −27 | W08. |
| 65 | Marco | Holzschale wird gereicht, ein Löffel klackt | Effekt | 0,5 s | −20 | Suppe. |
| 65 | Marco | Stimmen der Crew am Feuer, fern | Stimme der Menge | 2 s | −26 | W30. Versatz +1,0 s. Hintergrund: Die Crew sitzt die ganze Szene am Feuer. |
| 66 | Welt | Decke raschelt | Effekt | 0,5 s | −24 | W37. Ace zieht die Decke enger. |
| 66 | Wort | Warmes Lachen der Crew, fern | Stimme der Menge | 1,5 s | −24 | W30. Beim Blick über die Schulter zu Whitebeard. Leise unter Marcos Zeile. |

#### E03 · Sätze 67–69 · Whitebeards Deck, dann das Segel, Tag · Ein: iris (Whitebeards Sitz)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 67 | Du | Iris-Ton: weicher Ton, der sich nach innen zusammenzieht | Übergang | 0,9 s | −22 | W48. Versatz −0,45 s. Der Punkt der Iris liegt auf Whitebeards Sitz. |
| 67 | Du | Schiffsdeck am Tag | Atmo | Schleife bis Ende S69 | −27 | W07. |
| 67 | kniest | Ein Knie setzt auf den Planken auf | Effekt | 0,4 s | −18 | W42. |
| 68 | Zeichen | Das große Segel schlägt im Wind | Effekt | 1 s | −16 | W24. Das Zeichen steht auf dem Segel. Kein Nadel-Ton: Das Stechen ist nicht im Bild. |
| 68 | Rücken | Das Segel bläht sich voll, Taue spannen sich | Effekt | 0,8 s | −20 | W24. Kurze Totale: Ace als Schattenriss von hinten vor dem Segel. |
| 69 | Du | Viele Stiefel treten auf den Planken heran | Effekt | 0,6 s | −22 | Satzanfang. Die Crew steht um Ace. |
| 69 | Kommandant | Die Crew jubelt, Krüge stoßen an | Stimme der Menge | 2 s | −16 | W29. |
| 69 | Kommandant | Marco klopft Ace auf die Schulter: zwei feste Klopfer | Effekt | 0,4 s | −20 | Versatz +0,3 s. Kein Hut-Ton mehr: Ace trägt den Hut seit D01, er sitzt die ganze Szene (Bauplan v2). |

#### E04 · Sätze 70–75 · Whitebeards Deck, Nacht · Ein: vordergrund wolke

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 70 | Aber | Wolke zieht durchs Bild: weiches Luftrauschen | Übergang | 0,9 s | −22 | W51. Versatz −0,45 s. |
| 70 | Aber | Schiffsdeck in der Nacht: ruhige Wellen, Holz, Laterne, Feuer fern | Atmo | Schleife bis Ende S75 | −28 | W08. |
| 70 | Geheimnis | Das Holz der Reling knarrt unter Aces Fäusten | Effekt | 0,4 s | −24 | Ace allein an der Reling. Beim Punch-in auf die Fäuste. |
| 71 | Nachts | Zwei Schritte auf den Planken, sie stoppen | Effekt | 0,6 s | −22 | Ace steht vor Whitebeard. |
| 71 | Roger | Der Wind legt sich, kurz ist es fast leer | Effekt | 1 s | −28 | Versatz +0,8 s. Ace nah, Blick hoch. Die Atmo fällt 3 dB ab. Kein Roger-Ton: Der Schatten ist nicht im Bild. |
| 72 | lacht | Whitebeard lacht tief und breit | Effekt | 1 s | −16 | W28. Laut der Figur. Endet vor seinem ersten Wort in S73. |
| 74 | ersten | Ace zieht kurz die Luft ein | Effekt | 0,3 s | −24 | Laut der Figur. Schreck. |
| 74 | egal | Ace atmet zitternd aus | Effekt | 0,8 s | −24 | Laut der Figur. Seine Augen nah: Lächeln mit Tränen. |
| 75 | Familie | Crew am Feuer: Stimmen, Lachen, Krüge | Stimme der Menge | 2 s | −18 | W30. Ace mittendrin. |
| 75 | Familie | Feuer knistert nah | Effekt | 2 s | −24 | Versatz +0,2 s. |

#### F01 · Sätze 76–77 · Whitebeards Deck, Tag · Ein: reissschwenk

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 76 | In | Schneller Wisch quer durchs Bild | Übergang | 0,5 s | −20 | W44. Versatz −0,45 s. |
| 76 | In | Schiffsdeck am Tag | Atmo | Schleife bis Ende S77 | −27 | W07. |
| 76 | In | Fässer rollen über die Planken und werden abgesetzt | Effekt | 1,5 s | −22 | Satzanfang. Die Crew trägt im Hintergrund Fässer, ab Szenenbeginn im Bild. |
| 76 | Teach | Kauen und Schmatzen | Effekt | 0,8 s | −20 | Teach isst Kuchen. |
| 77 | lacht | Teach lacht breit und kehlig | Effekt | 1,2 s | −16 | Laut der Figur. Freundlich, noch nicht böse. |
| 77 | oben | Stoff schwingt | Effekt | 0,4 s | −24 | W37. Er winkt ab. |

#### F02 · Sätze 78–80 · Whitebeards Deck, Tag, dann Wand bei Nacht im Nebel, kurz das Meer · Ein: zoomPunkt (Teachs Auge) · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 78 | Eines | Sog nach innen, dumpf | Übergang | 0,9 s | −22 | W47. Versatz −0,45 s. |
| 78 | Eines | Schiffsdeck am Tag | Atmo | Schleife bis S80 „Nacht“ | −27 | W07. |
| 78 | Teufelsfrucht | Dunkel-Ton: tiefes Summen mit leichtem Sog | Effekt | 1,5 s | −20 | W32. Effektton der dunklen Frucht. |
| 79 | Teach | Eine Tür knarrt leise | Effekt | 0,6 s | −24 | Teach hinten an der Tür, im Schatten. |
| 79 | gewartet | Die Stimmen der Crew fallen weg, der Dunkel-Ton kommt leise wieder | Effekt | 1,5 s | −22 | W32. Teachs Augen nah. |
| 80 | Nacht | Schiffsdeck in der Nacht: Wellen, Nebel, die Laterne quietscht beim Pendeln | Atmo | Schleife bis Ende S80 | −28 | W08, W36. Der Wechsel zur Nacht kommt mit dem Bild bei „Nacht“. |
| 80 | Nacht | Ein einziger dumpfer Schlag, leise, fern | Effekt | 0,3 s | −22 | Versatz +0,6 s: Der Schlag liegt etwa auf „tötet“, vor dem Schnitt auf die Frucht bei „Thatch“. Nur Schatten im Bild: Der große wächst hinter dem kleinen hoch. Keine Klinge, kein Schrei, kein Körper, der fällt. Danach bleibt nur die Laterne. |
| 80 | Thatch | Die Frucht rollt über die Planken | Effekt | 1,5 s | −20 | Das Rollen erzählt, was passiert ist. |
| 80 | flieht | Zwei Ruderschläge im Wasser, werden leiser | Effekt | 1,5 s | −22 | Das Ruderboot verschwindet in einer kurzen Totalen auf dem Meer. Dort ohne Laterne. |
| 80 | Nacht | Tiefes, dunkles Grollen, schwillt langsam an | Effekt | 2,8 s | −21 | Mord an Thatch. Laut der Figur. Klangfläche von ElevenLabs statt Musik. |

#### F03 · Sätze 81–85 · Whitebeards Deck, Morgen · Ein: klinge

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 81 | Er | Scharfer, kurzer Zisch | Übergang | 0,4 s | −20 | W45. Versatz −0,45 s. |
| 81 | Er | Schiffsdeck am Morgen: Wind, Wellen, die Flagge auf halbmast schlägt träge | Atmo | Schleife bis Ende S85 | −28 | W08 ohne Stimmen und ohne Feuer. Die Crew ist still. |
| 81 | Er | Der Rucksack wird gepackt: Stoff und Leder | Effekt | 1 s | −22 | Satzanfang. Ab Szenenbeginn packt Ace den Rucksack. |
| 81 | dich | Riemen wird festgezogen, eine Schnalle klickt | Effekt | 0,6 s | −20 | Ace nah, er zieht den Riemen fest. |
| 82 | Whitebeard | Ein schwerer Schritt auf den Planken, ein Mantel schwingt | Effekt | 0,6 s | −20 | W37. Satzanfang. Eine große Hand kommt ins Bild. |
| 82 | fest | Große Hand legt sich schwer auf die Schulter | Effekt | 0,4 s | −20 | W37. |
| 83 | schlechtes | Windbö, ein Tau knarrt | Effekt | 1,2 s | −24 | W40. Beide im Bild, die Hand liegt noch auf der Schulter. Leise unter Whitebeards Zeile. |
| 84 | nicht | Stoff-Ruck, dann zwei Schritte auf Planken | Effekt | 1 s | −20 | Ace schiebt die Hand weg. |

#### F04 · Sätze 86–88 · Bordwand von Whitebeards Schiff, Abend, dann offenes Meer · Ein: schub links

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 86 | Du | Kurzer Luft-Wisch nach links | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. |
| 86 | Du | Meer am Abend, erst an der Bordwand, dann offen: Wellen, mehr Wind, keine Möwen | Atmo | Schleife bis Ende S88 | −27 | W05 mit mehr Wind. An der Bordwand schlagen die Wellen an den großen Rumpf. Läuft durch den Nachlauf: Die Pause nach S88 (etwa 1,0 s) gehört zu F04. |
| 86 | Boot | Landung im Boot: Holz dumpf, Wasser schwappt | Effekt | 0,6 s | −18 | Versatz +0,3 s. Der Bauplan zeigt den Sprung erst bei „Boot“. |
| 86 | Boot | Flamme faucht als Antrieb, gleichmäßig, dazu Gischt | Effekt | Schleife bis Ende S88 | −18 | W15. Versatz +0,8 s, nach der Landung. Der Bauplan zeigt Sprung und Flamme bei „Boot“. Leiser, solange Whitebeard im Bild ist und wenn das Boot klein wird. |
| 87 | allein | Wind an der Reling, ein Mantel flattert | Effekt | 1,2 s | −22 | Whitebeard schaut ihm nach. |
| 88 | zerstört | Ferner Donner rollt | Effekt | 2,5 s | −18 | W35. Zum fernen dünnen Blitz vor den Sturmwolken. Ende von Teil 2. Klingt im Nachlauf mit der Musik aus, siehe c). |

### Teil 3 – Akt 3

#### G01 · Satz 89 · Offenes Meer, Sturm · Ein: vordergrund welle (nur im Langvideo)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 89 | Du | Sturmwelle rollt vorn durchs Bild, Gischt zischt aus | Übergang | 0,9 s | −20 | W50, tiefer und rauer als in A03 und D01. Versatz −0,45 s. Nur im langen Film. Im Kurzteil 3 entfällt er, siehe c). |
| 89 | Du | Sturm auf See: Regen, hohe Wellen, Wind heult | Atmo | Schleife bis Ende S89 | −26 | |
| 89 | jagst | Flamme faucht als Antrieb, der Bug schlägt auf eine Welle | Effekt | Schleife bis Ende S89 | −18 | W15. Das Feuer-Boot rast durch hohe Wellen. |
| 89 | jagst | Hut-Stoff flattert, die Hand hält ihn fest | Effekt | 0,6 s | −24 | W37. Versatz +0,5 s. Der Bauplan zeigt Boot und Hut bei „jagst“. |
| 89 | jagst | Donner, näher als in F04 | Effekt | 2 s | −14 | W35. Versatz +0,8 s. Hängt am dünnen Blitz, den die Szene setzt (am Code prüfen). Blitz nie als weißes Vollbild. |

#### G02 · Sätze 90–95 · Alabasta · Ein: wirbel (Sand)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 90 | In | Wirbel aus Sand: feines, fegendes Rieseln | Übergang | 0,9 s | −20 | W52 mit Sand. Versatz −0,45 s. |
| 90 | In | Wüste: trockener Wind, Sand rieselt, ferne Karawanen-Glöckchen, Fahnen | Atmo | Schleife bis Ende S95 | −27 | |
| 90 | triffst | Zwei Paar Schritte im Sand, sie stoppen | Effekt | 0,6 s | −22 | Ace und Ruffy stehen sich gegenüber. |
| 90 | Bruder | Faust an Faust: kurzes, festes Klatschen | Effekt | 0,3 s | −16 | Freundlich. |
| 91 | Crew | Fröhliche Stimmen der Crew, kurz | Stimme der Menge | 1,2 s | −22 | Gruppe hinter Ruffy: Zoro, Nami, Lysop, Sanji, Chopper. |
| 92 | verbeugst | Stoff raschelt, die Perlenkette klackt leise | Effekt | 0,6 s | −22 | W37. |
| 92 | bittest | Füße scharren im Sand, Stoff raschelt | Effekt | 0,5 s | −24 | W37. Die Crew staunt. Münder zu, kein Stimm-Laut. |
| 93 | gibst | Stoff raschelt, Papier knistert zwischen den Fingern | Effekt | 0,4 s | −24 | W20. Hand-Aufsicht: Aces Hand kommt ins Bild. |
| 93 | Zettel | Kleines Papier wird in die Hand gelegt | Effekt | 0,5 s | −20 | W20. Faden Hand-Aufsicht, heil. Der Zettel liegt in Ruffys Hand. |
| 95 | Merk | Zettel-Ton: ein einzelner heller, leiser Ton | Effekt | 1 s | −22 | W21. Satzanfang, Versatz +0,5 s: nach dem geflüsterten Anfang. Der Bauplan zeigt den Zettel nah ab „Merk“. Effektton zum „Merk dir“. Kommt in I03 wieder. |

#### G03 · Sätze 96–101 · Insel Banaro, Nacht · Ein: vordergrund rauch

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 96 | Auf | Rauch zieht durchs Bild: dumpfes, weiches Fauchen | Übergang | 0,9 s | −22 | Versatz −0,45 s. |
| 96 | Auf | Trümmer in der Nacht: Wind durch Ruinen, Glut knackt, Geröll rieselt | Atmo | Schleife bis S100 „alles“ | −27 | W11. |
| 96 | Auf | Langsame Schritte auf Geröll | Effekt | 1,5 s | −22 | Satzanfang. Ab Szenenbeginn geht Ace durch die Trümmer. Endet bei „Teach“. |
| 96 | Teach | Trümmer knirschen unter Gewicht | Effekt | 0,6 s | −22 | Blackbeard sitzt auf den Trümmern. |
| 97 | Finsternis | Dunkel-Ton: tiefes Dröhnen mit Sog | Effekt | 2 s | −16 | W32. Wie in F02, jetzt größer. |
| 97 | beherrscht | Tiefes, dunkles Grollen, schwillt langsam an | Effekt | 5 s | −21 | Blackbeard und die Finsternis. Laut der Figur. Klangfläche von ElevenLabs statt Musik. |
| 98 | anschließt | Mantel-Stoff schwingt | Effekt | 0,5 s | −24 | W37. Er streckt die Hand aus. |
| 99 | Nein | Zwei Fäuste zünden: zweimal „Wumpf“ | Effekt | 0,8 s | −14 | W13. |
| 100 | Sonne | Große Feuerkugel: tiefes Brausen, schwillt an | Effekt | 2 s | −12 | Kein greller Knall. |
| 100 | Finsternis | Großer Sog: Das Brausen wird eingesaugt und verschluckt | Effekt | 2 s | −12 | W32. |
| 100 | alles | Abriss: Der Sog endet plötzlich, es bleibt nur Wind | Atmo | Schleife bis Ende S101 | −30 | Stille-Stelle. Nie digitale Null. |
| 101 | Du | Der Hut fällt: ein leises Flattern von Filz | Effekt | 0,3 s | −24 | Satzanfang. Der Hut fällt ins Bild. |
| 101 | verlierst | Der Hut berührt den Boden: ein leiser Filz-Tupfer | Effekt | 0,3 s | −22 | Der Hut liegt am Boden und bleibt auf Banaro. Kein Schlag, kein Fall eines Körpers. |

#### H01 · Sätze 102–106 · Impel Down, Zelle · Ein: vordergrund mantel

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 102 | Blackbeard | Ein schwerer Mantel schwingt vorn durchs Bild: dunkles Stoff-Rauschen, endet mit Stein-Hall | Übergang | 0,9 s | −22 | W37, tief und schwer. Versatz −0,45 s. Muss anders klingen als der Rauch vor G03: Stoff, kein Fauchen. Nimmt der Bauplan für H01 den Ausweich `blinzeln`, gilt der Blinzel-Ton wie in C05. |
| 102 | Blackbeard | Kerker: Tropfen mit Hall, fernes Rumoren | Atmo | Schleife bis Ende S106 | −28 | Fackeln knistern nur dazu, wenn die Zelle Fackeln hat (am Code prüfen). |
| 102 | Marine | Handschellen rasten ein: Eisen, zweimal Klack | Effekt | 0,6 s | −14 | W22. Beim Punch-in auf die Ketten. |
| 102 | Marine | Tiefes, dunkles Grollen, schwillt langsam an | Effekt | 6 s | −22 | Kerker. Laut der Figur. Klangfläche von ElevenLabs statt Musik. |
| 103 | angekettet | Ketten spannen sich und rasseln kurz | Effekt | 0,8 s | −18 | W22. |
| 104 | Neben | Schwerere Ketten rasseln daneben | Effekt | 0,8 s | −22 | W22. Satzanfang. Jinbe sitzt daneben. |
| 104 | Jinbe | Jinbe atmet tief aus | Effekt | 0,8 s | −24 | Laut der Figur. Jinbe nah. |
| 105 | Garp | Drei Schritte auf Stein mit Hall, sie stoppen | Effekt | 1,5 s | −18 | Garp vor dem Gitter. |
| 106 | Mein | Eine Kette klirrt einmal leise | Effekt | 0,4 s | −22 | W22. Satzanfang, beim Schnitt auf Ace. Sehr kurz, damit der Ton nicht über seiner Zeile liegt. |

#### H02 · Sätze 107–109 · Marineford, Gerüst · Ein: schub hoch

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 107 | Die | Kurzer Luft-Wisch nach oben | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. |
| 107 | Die | Marineford, Platz: weiter Wind, viele Flaggen, eine große stille Menge, Meer fern | Atmo | Schleife bis Ende S109 | −27 | W09. |
| 107 | Gerüst | Ketten klirren, das Holz des Gerüsts knarrt | Effekt | 0,8 s | −18 | W22. |
| 108 | verrät | Lautsprecher: Knacken, kurzes Pfeifen, dann Hall über dem Platz | Effekt | 1 s | −16 | Effektton für die Sprech-Schnecke. Ohne Wörter. |
| 108 | Welt | Tausende raunen erschrocken | Stimme der Menge | 2 s | −18 | W39. Kurze Totale: die Menge unten. |
| 108 | bist | Ketten klirren leise | Effekt | 0,5 s | −22 | W22. Ace nah, Kopf gesenkt. |
| 108 | verrät | Tiefes, dunkles Grollen, schwillt langsam an | Effekt | 3 s | −22 | Der Verrat vor der ganzen Welt. Laut der Figur. Klangfläche von ElevenLabs statt Musik. |
| 109 | Mutter | Blüten-Ton: ein einzelner heller, weicher Ton | Effekt | 1 s | −20 | W33. Wie in A03. Zum runden Erinnerungsbild. |

#### H03 · Sätze 110–113 · Marineford, Bucht, für Ace das Gerüst · Ein: vordergrund nebel

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 110 | Dann | Nebel zieht durchs Bild: kaltes, weiches Luftrauschen | Übergang | 0,9 s | −22 | W51, kälter gefiltert. Versatz −0,45 s. |
| 110 | Dann | Marineford, Platz, dazu Eis knackt in der Bucht | Atmo | Schleife bis Ende S113 | −27 | W09. |
| 110 | taucht | Das Wasser bricht auf: große Fontäne, Wasser stürzt herab | Effekt | 2,5 s | −10 | W41. Lautester Ton von Akt 3. |
| 110 | ganzen | Piraten brüllen und jubeln, die Marine raunt | Stimme der Menge | 2 s | −16 | W29, W39. Whitebeard steht am Bug. |
| 111 | Himmel | Pfeifen im Fall, die Tonhöhe sinkt | Effekt | 1,5 s | −16 | Das Kriegsschiff fällt. |
| 111 | Ruffy | Aufschlag: Holz kracht auf Eis und Wasser, Gischt | Effekt | 1,5 s | −10 | Versatz +0,8 s, nach dem Bild von Ruffy vorn auf dem fallenden Schiff. Ohne Schreie. Zeigt die Szene den Aufschlag nicht, liegt er leiser hinter dem Schnitt auf Ace (am Code prüfen). |
| 112 | Du | Ketten spannen sich mit einem Ruck | Effekt | 0,5 s | −18 | W22. Satzanfang. Ace am Gerüst, nah. |
| 112 | verschwinden | Ace schreit, die Ketten rasseln | Effekt | 0,8 s | −16 | W22. Schrei ist Laut der Figur. Verzweiflung, kein Schmerz. Der Bauplan zeigt den Schrei erst bei „verschwinden“. Endet vor Ruffys Zeile in S113. |

#### H04 · Sätze 114–116 · Marineford, Platz und Gerüst · Ein: reissschwenk

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 114 | Tausende | Schneller Wisch quer durchs Bild | Übergang | 0,5 s | −20 | W44. Versatz −0,45 s. |
| 114 | Tausende | Schlacht, fern: Rufe, Klingen, dumpfe Kanonen | Atmo | Schleife bis Ende S116 | −26 | W10. |
| 114 | kämpfen | Klingen klirren nah, Rufe | Stimme der Menge | 2 s | −16 | Bei der Mitfahrt durch die Menge. |
| 114 | kämpfen | Rüstungen und Körper fallen dumpf | Effekt | 1,2 s | −20 | W38. Versatz +0,6 s. Soldaten fallen um, keine Wunden. Ohne Schmerzschreie. |
| 115 | weinst | Die Schlacht wird dumpf wie durch Watte. Ketten klirren leise, Ace atmet stockend. | Effekt | 2 s | −22 | W22. Atem ist Laut der Figur. |
| 115 | weinst | Ace schluchzt einmal auf | Effekt | 1,6 s | −18 | Versatz +0,5 s. Alis Regel: Weinen hört man. ElevenLabs. Laut der Figur. |
| 116 | leben | Ketten spannen sich, die Schlacht wird wieder klar | Effekt | 0,8 s | −20 | W22. Ace hebt den Kopf. |

#### I01 · Sätze 117–119 · Marineford, Gerüst, Platz und Bucht · Ein: klinge

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 117 | Ruffy | Scharfer, kurzer Zisch | Übergang | 0,4 s | −20 | W45. Versatz −0,45 s. |
| 117 | Ruffy | Schlacht, fern | Atmo | Schleife bis Ende S119 | −26 | W10. |
| 117 | Ketten | Schlüssel dreht im Schloss, ein Klick | Effekt | 0,4 s | −16 | Beim Punch-in auf den Schlüssel. Der Bauplan zeigt ihn erst bei „Ketten“. |
| 117 | Ketten | Ketten fallen schwer auf Holz und rasseln aus | Effekt | 1 s | −12 | W22. Versatz +0,4 s. Befreiung: der hellste Ketten-Ton im Film. |
| 117 | Ketten | Ruffy und Ace lachen erleichtert auf | Effekt | 1,5 s | −17 | Versatz +0,6 s. Alis Regel: Lachen hört man. ElevenLabs. Laut der Figur. |
| 118 | Seite | Zwei Paar schnelle Schritte auf Stein | Effekt | 2 s | −18 | Läuft bis zum Satzende. „Seite“ steht zweimal in S118. Es gilt das erste. |
| 118 | Seite | Feuerstoß | Effekt | 0,8 s | −14 | W14. Versatz +0,6 s. Feuerfaust. Der Bauplan zeigt Rennen, Feuer und Gummi-Arm bei „Seite“ (steht zweimal, es gilt das erste). |
| 118 | Seite | Gummi dehnt sich und schnalzt zurück | Effekt | 0,8 s | −16 | Versatz +1,0 s. Ruffys Arm. „Seite“ steht zweimal, es gilt das erste. |
| 119 | Schiffe | Rufe der Piraten von den Schiffen, Wellen am Rumpf | Stimme der Menge | 1,5 s | −20 | Kurze Totale der Bucht. |

#### I02 · Sätze 120–122 · Marineford, Ruinen · Ein: vordergrund flamme

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 120 | Da | Flamme faucht quer durchs Bild | Übergang | 0,9 s | −20 | W49. Versatz −0,45 s. |
| 120 | Da | Ruinen mit Glut: Glut knackt, Asche rieselt, Wind, die Schlacht sehr fern | Atmo | Schleife bis Ende S122 | −27 | W11, darunter W10 sehr leise. |
| 120 | Akainu | Glut zischt, Magma blubbert an der Faust | Effekt | 1,5 s | −16 | W16. Läuft leise unter S121 weiter. |
| 120 | ruft | Tiefes, dunkles Grollen, schwillt langsam an | Effekt | 5,5 s | −21 | Akainu. Laut der Figur. Klangfläche von ElevenLabs statt Musik. |
| 121 | Versager | Schnelle Schritte auf Stein, nah | Effekt | 0,8 s | −20 | Ace im Laufen, nah, seine Augen werden schmal. Mund zu. Leise unter Akainus Zeile. |
| 122 | stehen | Der letzte Schritt rutscht kurz auf Kies und stoppt | Effekt | 0,4 s | −16 | Aces Füße stoppen, er dreht den Kopf. |
| 122 | stehen | Die ferne Schlacht fällt weg. Nur noch Wind und Glut. | Effekt | 1,5 s | −28 | Versatz +0,4 s. Die Welt wird eng. Bereitet I03 vor. |

#### I03 · Sätze 123–127 · Marineford, Ruinen · Ein: zoomPunkt (Zettel) · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 123 | Ruffy | Sog nach innen, sehr weich und kurz | Übergang | 0,6 s | −24 | W47, leiser als sonst. Versatz −0,45 s. |
| 123 | Ruffy | Ruinen mit Glut | Atmo | Schleife bis S125 „dazwischen“ | −28 | W11. |
| 123 | Knie | Zwei Knie setzen auf Schutt auf, leise | Effekt | 0,5 s | −22 | W42. Erschöpfung, kein Sturz. |
| 123 | Zettel | Zettel-Ton, dazu feines Glimmen | Effekt | 1 s | −22 | W21. Wie in G02, jetzt brüchig. Faden Hand-Aufsicht, glimmt. |
| 124 | Akainu | Herzschlag, laut und immer schneller | Effekt | 3,4 s | −12 | Ruffys Angst. Laut der Figur. Alis Regel: Herzrasen im Vordergrund. Bricht mit dem Treffer in S125 ab. |
| 124 | aus | Die Glut schwillt an: Zischen und ein tiefes Grollen bauen sich auf | Effekt | 1,2 s | −20 | W16. Nur das Ausholen. Der Ton bricht bei S125 ab. |
| 125 | dazwischen | Ein einziger dumpfer, tiefer Schlag, leise, wie durch Wasser gehört | Effekt | 0,5 s | −22 | Kein Zischen auf einem Körper, kein Reißen, kein Schrei. Im selben Moment endet der Glut-Ton, und die Musik fällt auf ein einzelnes Klavier, siehe c). |
| 125 | dazwischen | Fast Stille: nur Wind und fallende Asche | Atmo | Schleife bis Ende S127 | −32 | Stille-Stelle. Nie digitale Null. Die Ruinen-Atmo sinkt in 0,4 s auf diesen Rest, ohne Lücke. |
| 127 | fällst | Ein Fuß gibt im Schutt leise nach | Effekt | 0,4 s | −26 | Ace sinkt nach vorn. Kein Aufprall. |
| 127 | Arme | Stoff an Stoff, weich | Effekt | 0,8 s | −24 | W37. Ruffy hält ihn. Kein Aufprall. |
| 127 | Zettel | Der Zettel fängt Feuer: feines Knistern | Effekt | 0,8 s | −22 | W20. Hand-Aufsicht: Der Zettel brennt. |
| 127 | Asche | Papier zerfällt, der Zettel-Ton verklingt | Effekt | 1,5 s | −22 | W20. Faden Hand-Aufsicht, Asche. Dieser Ton erzählt den Tod. |

#### I04 · Sätze 128–130 · Marineford, Ruinen · Ein: blinzeln · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 128 | Und | Blinzel-Ton, sehr leise | Übergang | 0,6 s | −26 | W46. Versatz −0,45 s. |
| 128 | Und | Fast Stille: Wind, Asche fällt | Atmo | Schleife bis Ende S130 | −32 | W11, stark ausgedünnt. Keine Schlacht, keine Glut. |
| 128 | Antwort | Zwei ruhige Atemzüge | Effekt | 1,5 s | −26 | Laut der Figur. Ruhig, kein Röcheln, kein Husten. Endet vor Aces Zeile in S129. |
| 128 | deine | Ruffy schluchzt leise | Effekt | 3 s | −24 | Versatz +0,5 s. Alis Regel: Weinen hört man. ElevenLabs. Laut der Figur. |
| 130 | Lächeln | Die Hand rutscht von Ruffys Schulter, Stoff sinkt weich zur Seite | Effekt | 0,8 s | −26 | W37. Der Bauplan zeigt das Sinken erst bei „Lächeln“. Kein Aufprall. Der Atem hört einfach auf, ohne eigenen letzten Atemzug. Kein Hut im Bild und kein Hut-Ton: Der Hut liegt seit G03 auf Banaro (Bauplan v2). |
| 130 | Lächeln | Eine Glocke schlägt einmal, fern, mit langem Ausklang | Effekt | 3 s | −24 | Versatz +0,8 s. Die Glocke pendelt im Hintergrund. Klingt in den Übergang zu I05 aus. |

#### I05 · Satz 131 · Arena von Dressrosa · Ein: wirbel (Orange)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 131 | Zwei | Wirbel aus Feuer: warmes, drehendes Auflodern | Übergang | 0,9 s | −20 | W52 mit Feuer. Versatz −0,45 s. Erster kräftiger Ton nach der Stille. |
| 131 | Zwei | Arena: ein großes Publikum jubelt, weit und hallig, Wasser plätschert im Ring, Fahnen schlagen | Atmo | Schleife bis Ende S131 | −28 | Bauplan v2: Arena von Dressrosa statt Strahlen-Hintergrund. Weich einsetzen und leise halten: Die Szene folgt auf die Stille von I04. |
| 131 | Feuerfrucht | Biss in die Frucht, knackig | Effekt | 0,4 s | −18 | W18. Dieselbe Datei wie in D01. Sabo am Podest. |
| 131 | lebt | Feuer zündet: ein „Wumpf“, die Flamme springt an | Effekt | 0,8 s | −14 | W13. Dieselbe Datei wie in D01. Flamme in Sabos Faust. |
| 131 | lebt | Das Publikum braust kurz auf | Stimme der Menge | 1,5 s | −22 | Versatz +0,4 s. Ohne verständliche Wörter. |

#### I06 · Satz 132 · Grab · Ein: vordergrund wolke

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 132 | Ob | Wolke zieht durchs Bild: weiches Luftrauschen | Übergang | 0,9 s | −22 | W51. Versatz −0,45 s. |
| 132 | Ob | Grab auf der Wiese: Wind im Gras und in der Baumkrone, Blätter fallen, Vögel, Meer fern | Atmo | Schleife bis Ende S132 | −27 | Nur Sabo ist am Grab. |
| 132 | leben | Ein Windhauch streicht über den Hut, Blätter rascheln | Effekt | 1,2 s | −24 | Hut und Dolch nah. Kein Flaggen-Ton mehr: Der Bauplan v2 plant am Grab keine Flagge (Frage an Ali, siehe „Offene Punkte“). |
| 132 | liebt | Die dritte Schale wird auf den Stein gestellt: ein leises Klacken | Effekt | 0,4 s | −20 | W25. Dieselbe Datei wie das Abstellen in C01, leiser. Faden „Drei Schalen“: Zwei Schalen stehen schon. |

#### I07 · Satz 133 · Stadt am Berg, Abend · Ein: zoomBild (Schale)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 133 | Und | Sog in die Schale, mit einem kleinen Keramik-Klang | Übergang | 0,9 s | −20 | W47 mit Keramik. Versatz −0,45 s. |
| 133 | Und | Gasse am Abend, genau wie A01 | Atmo | Schleife bis Ende des Nachlaufs (Länge am Code prüfen) | −27 | W01. Dieselbe Datei, derselbe Pegel wie A01. Läuft nach „stellte“ durch den Nachlauf weiter, die Musik hält ihren Schlusston. Am Ende nicht ausblenden. Kein Schlusseffekt, kein Wisch. Das letzte Wort wird nicht abgeschnitten. |
| 133 | Fremden | Stiefel scharren auf dem Pflaster, Leder knarrt | Effekt | 0,5 s | −24 | W37. Die Männer von unten. Derselbe Ton wie in A01 bei „Piratenkönig“. Keine Schritte bei „Frage“: Im Startbild steht Ace schon vor den Männern, wie in A01 bei Sekunde 0. |

---

## c) Musik je Akt

### Regeln aus Heft 03, 10.2

- Durchgehend Musik, leise unter der Stimme. Sie steigert sich zur Wendung.
- Je Abschnitt ein Stück. Wechsel nur an Szenengrenzen.
- Pegel: 21 bis 25 LU unter der Stimme, solange gesprochen wird. In Sprechpausen 6 dB lauter.

Stücke (Vorschlag, am PC prüfen): je Abschnitt des Skripts eines, also neun. A (A01–A03), B (B01–B05), C (C01–C06), D (D01–D04), E (E01–E04), F (F01–F04), G (G01–G03), H (H01–H04), I (I01–I06). I07 nimmt das Stück von A wieder auf. Die Tabellen unten beschreiben, wie sich ein Stück innerhalb seines Abschnitts entwickelt. Gibt ein Stück einen Bruch nicht her (B05, D04, I03), darf an der Grenze zu dieser Szene ein eigenes Stück beginnen.

I03 und I04 folgen dem Bauplan: „still, ein einzelnes Instrument“. Die Musik reißt nicht ganz ab. Es bleibt ein einzelnes, sehr leises Klavier. So gilt auch hier „durchgehend Musik“ (Heft 03 und `START_HIER.md`). Ganz ohne Musik wäre eine Abweichung. Das entscheidet Ali, siehe „Offene Punkte“.

### Drei Motive

| Motiv | Klang | Zuerst | Wieder |
|---|---|---|---|
| **Frage-Motiv** (Anfangsmotiv) | Vier bis fünf gezupfte Töne, die offen enden, wie eine Frage | A01 | B02, C06, I07 |
| **Bruder-Motiv** | Warm, schlicht, Klavier | B05 (S28) | C01, C05, G02, I01, I03 und I04 (nur Bruchstücke), I05, I06 |
| **Vater-Motiv** | Breit und ruhig, tiefe Streicher und Horn | D04 (S58) | E03, E04, F03 (in Moll), H03 |

### Akt 1 (A01 bis C06): neugierig und warm, ab C03 ernst

| Szenen | Stimmung | Instrumente | Hinweis |
|---|---|---|---|
| A01–A03 | Neugierig, ein wenig frech | Gezupfte Gitarre, leise Handtrommel. Ab A02 warme Streicher darunter. | Das Frage-Motiv beginnt bei Sekunde 0 mit seinem ersten Ton. Kein Vorspiel. |
| B01–B04 | Leicht, verspielt | Gitarre, Flöte, Hand-Percussion | In B02 (Klippe) nur Gitarre mit dem Frage-Motiv. |
| B05 | Angespannt, dann warm | Ein tiefer gehaltener Ton. Ab S27 Klavier. | Bei S24 fällt alles auf den gehaltenen Ton. Bei S28 „Bruder“ setzt das Bruder-Motiv ein. |
| C01–C02 | Warm | Klavier, Gitarre, leise Streicher | Bruder-Motiv ausgebreitet. Bei S32 „zurück“ kippt es nach Moll. |
| C03–C05 | Ernst | Tiefe Streicher, in C03 eine dunkle Trommel | Bei S38 „tot“ bleibt nur ein gehaltener Ton. In C05 das Bruder-Motiv langsam am Klavier. |
| C06 | Aufbruch | Gitarre, Streicher, Horn | Das Frage-Motiv in Dur, breiter. |

**Ende von Teil 1 (nach S44):** Die Musik steigt bei „Namen“ und hält nach „Vaters“ einen offenen Akkord, der nicht auflöst. Darunter klingt der Roger-Ton aus. Der Akkord steht in der Pause nach S44 und klingt in 0,4 s aus. Diese Pause ist laut Bauplan v2 etwa 1,0 s lang (statt 0,5 s). Sie gehört zu C06 und ist der Nachlauf von Teil 1: Das Bild läuft weiter. So steht es auch in `stimme_bloecke.md`. Der Zuschauer bleibt mit einer offenen Frage zurück.

### Akt 2 (D01 bis F04): Abenteuer, breit, ab F02 dunkel

| Szenen | Stimmung | Instrumente | Hinweis |
|---|---|---|---|
| D01–D03 | Abenteuer, schnell, breit | Hörner, Streicher, Trommeln mit treibendem Puls | Neues Stück ab D01, S45 „Du“. Stärkster Schlag bei S47 „Faust“. |
| D04 | Schwer, dann offen | Pauken und tiefe Streicher | Bei S56 „Schlag“ bricht der Puls ab. Bei S58 „Hand“ setzt das Vater-Motiv ein. |
| E01 | Komisch, leicht | Gezupfte Streicher, leichte Percussion | Kleiner Tusch je Angriff bei „Schlaf“, „Essen“, „Feuer“. |
| E02 | Ruhig, nah | Gitarre, leises Akkordeon | Seemanns-Farbe. Sehr leise. |
| E03 | Feierlich | Horn, Streicher | Vater-Motiv groß bei S68 „Zeichen“. |
| E04 | Warm, voll | Streicher, Klavier | Vater-Motiv ruhig ab S72 „lacht“. Wärmster Punkt des Films bei S75 „Familie“. |
| F01 | Hell mit einem Schatten | Wie E01, dazu ein tiefer Liegeton | Der Liegeton kündigt Teach an. |
| F02 | Dunkel | Tiefe Streicher, Cello, kein Schlagzeug | Dunkel ab Szenenbeginn (Bauplan: ab F02). Bei S80 „tötet“ nur ein Liegeton. |
| F03 | Gespannt | Tiefe Streicher mit langsamem Puls | Das Vater-Motiv in Moll bei S82 „fest“. |
| F04 | Treibend und dunkel | Streicher, dunkle Trommel | Steigert sich bis S88. |

**Ende von Teil 2 (nach S88):** Bei „zerstört“ fällt die Musik auf einen einzelnen tiefen Ton. Der ferne Donner rollt darüber. Keine Auflösung. Der Ton steht in der Pause nach S88 und klingt in 0,4 s aus. Die Pause ist laut Bauplan v2 etwa 1,0 s lang (statt 0,5 s). Sie gehört zu F04 und ist der Nachlauf von Teil 2.

### Akt 3 (G01 bis I07): spannend und schwer, ab I03 still mit einem einzelnen Instrument, I07 zurück zum Anfang

| Szenen | Stimmung | Instrumente | Hinweis |
|---|---|---|---|
| G01 | Treibend | Streicher, Trommel | Neues Stück ab G01, S89 „Du“. |
| G02 | Warm, kurz hell | Klavier, Gitarre | Bruder-Motiv. Bei S95 „Zettel“ ein offener Ton. |
| G03 | Dunkel, schwer | Tiefe Bläser, tiefe Streicher | Steigt bis S100. Bei „alles“ bricht die Musik bis auf einen sehr leisen Liegeton ab. |
| H01 | Leer, kalt | Tiefes Dröhnen, einzelne Klaviertöne | Viel Raum. |
| H02 | Schwer | Tiefe Streicher, leise Marschtrommel | Bei S109 „Mutter“ kurz warm. |
| H03 | Großer Aufschwung | Blech, Chor ohne Wörter, Pauken | Vater-Motiv bei S110 „taucht“. Stärkster Musik-Moment des Films. |
| H04 | Die Schlacht tritt zurück | Streicher allein | Bei S115 „weinst“ fast nur eine Geige. Bei S116 „leben“ steigt sie. |
| I01 | Hoffnung, schnell | Volles Orchester | Bruder-Motiv groß bei S118 „Seite“. |
| I02 | Kippt | Der Puls wird dünner | Bei S122 „stehen“ stoppt das Schlagzeug. Es bleibt ein Liegeton. |
| I03 | Still | Liegeton, dann ein einzelnes Klavier | S123–S124: nur der Liegeton, er wird leiser. Bei S125 „dazwischen“ endet der Liegeton hart, zusammen mit dem dumpfen Schlag. Danach bleibt **ein einzelnes Instrument**: Klavier, einzelne lange Töne, sehr leise. Es sind Bruchstücke des Bruder-Motivs, die nicht zu Ende geführt werden. |
| I04 | Still | Dasselbe Klavier allein | Noch weniger Töne. Unter Aces Zeile in S129 kein neuer Einsatz. Bei S130 „Lächeln“ ein letzter Ton, dann nur noch die ferne Glocke. |
| I05 | Ein Funke | Klavier allein | Bei S131 „Sabo“ spielt das Klavier das Bruder-Motiv zum ersten Mal wieder ganz, leise. Das Publikum der Arena bleibt leise darunter. |
| I06 | Ruhig, klar | Klavier, dazu leise Streicher | Bruder-Motiv zur Botschaft. Höhepunkt bei „liebt“. |
| I07 | Zurück zum Anfang | Gezupfte Gitarre, leise Handtrommel | Das Frage-Motiv wie in A01, gleiche Tonart, gleiches Tempo. |

### Die Stille in I03 und I04

- Still heißt hier: kein Orchester, kein Schlachtlärm, keine Glut. Es bleiben Wind und Asche bei −32 dB und ein einzelnes Klavier. So sagt es der Bauplan.
- Das Klavier liegt am unteren Rand: 25 LU unter der Stimme, in den Sprechpausen nicht angehoben (Vorschlag, am PC prüfen).
- Die Spur ist nie ganz leer. So schlägt auch Alis Vor-Versand-Check nicht wegen Stille an (am PC prüfen).
- Die Stille darf den Film nicht länger machen. Die Stimme wird nie gedehnt. Die Stille lebt in den Pausen, die die Stimme von selbst hat.
- Nach der Stille ist der Wirbel zu I05 der erste kräftige Ton. Er darf nicht erschrecken: weich einsetzen, Pegel −20.

### Der Loop am Schluss

- Das Startbild ist das Bild bei Sekunde 0 von A01. I07 endet ab „Frage“ auf genau diesem Bild. In beiden steht Ace schon vor den Männern: keine Schritte.
- I07 spielt das Frage-Motiv so, dass sein letzter Ton der erste Ton von A01 ist. Wer das Ende an den Anfang hängt, hört eine durchgehende Melodie.
- Die Gassen-Atmo (W01) ist in I07 und A01 dieselbe Datei mit demselben Pegel. Sie endet ohne Ausblenden und beginnt ohne Einblenden. Nur die Pflicht-Blende von 30 ms.
- Im Nachlauf nach „stellte“ kommt kein neuer Ton dazu. Musik hält den Schlusston, Atmo läuft.
- Der Naht-Ton (Laterne quietscht einmal) liegt nur bei Sekunde 0 von A01. So klingt er im Loop einmal, nicht doppelt.
- Kein Ausklang auf Null, kein Schlussakkord mit Hall-Fahne über das Filmende hinaus.

### Für die drei geschnittenen Teile

- Geschnitten wird genau an der Szenengrenze: am Beginn von S45 und am Beginn von S89 (Bauplan v2, Abschnitt 0). Davor liegt die Pause von etwa 1,0 s nach S44 und nach S88. Sie ist der Nachlauf der Kurzteile.
- Im langen Film bleibt der Übergang von D01 und G01 mit seinem Ton. Er beginnt 0,45 s vor der Grenze, also erst nach dem letzten Wort.
- Die Kurzteile haben an der Grenze keinen Übergang: Die Bilder um die Grenze (0,45 s davor und danach) werden ohne den Übergang neu gerendert. Teil 2 und Teil 3 zeigen im ersten Bild sofort die Szene. Dann entfällt in den Kurzteilen auch der Übergangs-Ton von D01 und G01. Ein Wisch ohne Wisch im Bild wäre ein Ton ohne Quelle. So plant es auch `upload_paket.md` (Abschnitt 1.3). Ali muss dazu noch Ja sagen, siehe „Offene Punkte“.
- Notweg, wenn nicht neu gerendert wird: Teil 1 und Teil 2 enden ein Bild, bevor der Übergang beginnt. Das geht nur mit der Pause von 1,0 s: Dann bleiben nach dem letzten Wort etwa 0,55 s, genug für den Ausklang von 0,4 s. Für die Anfänge von Teil 2 und Teil 3 gibt es keinen Notweg. Wird dort doch mit Übergang geschnitten, beginnt der Ton erst am Schnitt (am Code prüfen).
- Das Ende von Teil 1 und Teil 2 bleibt frei von Wisch-Tönen. Musik und Geräusche klingen in 0,4 s aus, das letzte Wort klingt mindestens 0,1 s nach.
- Teil 1 und Teil 2 enden offen, ohne Schleife. Nur der lange Film und Teil 3 enden auf dem Startbild.
- Jedes Musikstück beginnt an der Aktgrenze neu. So startet jeder Teil mit Musik ab Sekunde 0.
- Jeder Teil wird für sich auf −14 LUFS gemischt, Spitzen höchstens −1 dBFS.

---

## d) Töne, die mehrfach vorkommen

Einmal besorgen, mehrfach nutzen. Zuerst die Sammlung von ruffyleben01 durchsuchen: Meer, Wind, Schritte, Feuer, Ketten, Marineford und der Zettel kamen dort schon vor (am PC prüfen). Suchwörter für Pixabay und Mixkit in Englisch.

### Atmos

| Kennung | Ton | Szenen | Suchwörter (Englisch) |
|---|---|---|---|
| W01 | Gasse am Abend | A01, I07 | `old town alley evening ambience`, `village street distant chatter`, `medieval street ambience` |
| W02 | Klippe am Abend: Brandung unten, Wind, Möwen | A02, B02, C04, C05 | `ocean waves cliff ambience`, `coastal wind seagulls distant`, `sea shore evening` |
| W03 | Hütte am Berg: Lagerfeuer, Waldvögel | B01, B04 | `campfire crackling forest ambience`, `mountain camp birds`, `bonfire outdoor` |
| W04 | Wald am Berg: Laub, Insekten, Vögel, Affen fern | B01, B03, B04 | `jungle ambience birds insects`, `forest daytime ambience`, `monkeys distant jungle` |
| W05 | Offenes Meer am Tag: Wellen am Rumpf, Möwen | C04, C06, D01, D02, F04 | `open sea waves ambience`, `small boat water lapping hull`, `ocean seagulls calm` |
| W06 | Brandung am Fels | D03, D04 | `waves crashing on rocks`, `rocky shore heavy surf` |
| W07 | Schiffsdeck am Tag | E01, E03, F01, F02 | `sailing ship deck ambience`, `wooden ship creaking ropes`, `tall ship at sea` |
| W08 | Schiffsdeck am Abend und in der Nacht | E02, E04, F02, F03 | `ship deck night ambience`, `wooden boat creak calm waves night`, `night sea ambience` |
| W09 | Marineford, Platz: Wind, Flaggen, stille Menge | H02, H03 | `large crowd quiet murmur outdoor`, `many flags flapping wind`, `open plaza wind ambience` |
| W10 | Schlacht, fern | H04, I01, I02 | `distant battle ambience`, `battlefield swords shouting far`, `war crowd distant` |
| W11 | Ruinen mit Glut: Glut knackt, Asche, Wind | G03, I02, I03, I04 | `embers crackling smoldering`, `burnt ruins wind ambience`, `ash falling quiet` |
| W12 | Großes Feuer | C03, D04 | `large fire roaring crackling`, `wildfire ambience`, `big bonfire roar` |
| W53 | Müllberg außen am Abend, ohne Feuer: Wind, Krähen, Blech klappert, Papier weht (neu mit Bauplan v2) | B05, C02 | `junkyard wind ambience`, `scrap metal rattle wind`, `crows distant wasteland` |

### Effekte

| Kennung | Ton | Szenen | Suchwörter (Englisch) |
|---|---|---|---|
| W13 | Feuer zündet („Wumpf“) | D01, G03, I05 | `fire ignite whoosh`, `flame burst short`, `gas ignite poof` |
| W14 | Feuerstoß | D01, D03, E01, I01 | `fire whoosh large`, `flamethrower burst`, `fireball whoosh` |
| W15 | Feuer-Antrieb, gleichmäßiges Fauchen | F04, G01 | `gas burner roar loop`, `blowtorch steady flame`, `jet flame loop` |
| W16 | Glut und Magma | I02, I03 | `lava bubbling`, `magma hiss sizzle`, `molten rock` |
| W17 | Druckwelle | C03, D04 | `shockwave deep whoosh`, `low impact boom air`, `energy blast` |
| W18 | Biss in die Frucht | D01, I05 | `apple bite crunch`, `fruit bite juicy` |
| W19 | Papier: Zeitung, Brief | C04, D01, D02 | `paper rustle`, `newspaper unfold`, `letter paper handling` |
| W20 | Zettel: kleines Papier, auch brennend | G02, I03 | `small paper crinkle soft`, `paper burning crackle quiet` |
| W21 | Zettel-Ton: ein heller, leiser Ton | G02, I03 | `single soft chime note`, `glass bell single hit soft`, `music box single note` |
| W22 | Ketten: einrasten, rasseln, fallen | H01, H02, H03, H04, I01 | `heavy chains rattle`, `shackles lock clank`, `chains drop on wood`, `metal chain movement` |
| W23 | Flagge flattert | C04, D01 | `flag flapping wind`, `cloth flapping` |
| W24 | Segel schlägt | C04, C06, E02, E03 | `sail flapping wind`, `canvas sail snap`, `sail luffing` |
| W25 | Schalen: abstellen, anstoßen | C01, I06 | `ceramic cups clink`, `sake cup clink`, `small bowl set on wood` |
| W26 | Kinderschritte, schnell, im Laub | B01, B03, B04 | `child running footsteps leaves`, `small footsteps forest fast` |
| W27 | Schwere Schritte auf Erde | B01, C03 | `heavy footsteps dirt`, `boots on gravel slow` |
| W28 | Whitebeard lacht | D04, E04 | `deep male laugh hearty`, `booming laugh` · aus der Rollenstimme nur nach Alis Ja |
| W29 | Crew jubelt | D01, E03, H03 | `men cheering small crowd`, `pirate crew cheer`, `crowd cheer hooray` |
| W30 | Crew lacht, Stimmen am Feuer, Krüge | E01, E02, E04 | `men laughing group`, `tavern chatter laughter`, `mugs clinking` |
| W31 | Roger-Ton: tiefer, weicher Schwellton | A02, C06 | `low drone swell soft`, `deep pad rise mysterious`, `sub swell` |
| W32 | Dunkel-Ton: tiefes Dröhnen mit Sog | F02, G03 | `dark drone suction`, `low rumble reverse whoosh`, `ominous sub drone` |
| W33 | Blüten-Ton: ein heller, weicher Ton | A03, H02 | `kalimba single note`, `soft chime gentle`, `glockenspiel single note soft` |
| W34 | Strich wird gekratzt | A03, E01 | `scratch mark on wood`, `chalk single stroke`, `knife carve wood short` |
| W35 | Donner, fern | F04, G01 | `distant thunder rumble`, `thunder rolling far` |
| W36 | Laterne oder Öllampe quietscht | A01, B05, F02 | `lantern squeak swinging`, `metal hinge creak slow`, `oil lamp swing` |
| W37 | Stoff: rascheln, greifen, schwingen | fast jede Szene | `cloth rustle`, `clothing movement foley`, `fabric grab`, `cape swish` |
| W38 | Körper fallen dumpf | A01, C03, H04 | `body fall thud ground`, `bodies collapse dirt`, `armor fall thud` |
| W39 | Große Menge raunt | H02, H03 | `large crowd gasp`, `crowd shocked murmur` |
| W40 | Windbö | B02, C05, F03 | `wind gust short`, `gust of wind coast` |
| W41 | Wasser bricht hoch und fällt zurück | C04, H03 | `water explosion splash large`, `geyser burst`, `huge splash water falling` |
| W42 | Knie setzt auf | D03, E03, I03 | `kneel thud`, `knee drop wood`, `soft body impact ground` |

### Übergänge

| Kennung | Ton | Szenen | Suchwörter (Englisch) |
|---|---|---|---|
| W43 | Schub-Wisch | B01, C01, C06, D04, F04, H02 | `whoosh short swish`, `fast air swoosh transition` |
| W44 | Reißschwenk-Wisch | B03, F01, H04 | `whip pan whoosh`, `fast swish` |
| W45 | Klingen-Zisch | C02, F03, I01 | `sword slash swish`, `blade shing short` |
| W46 | Blinzel-Ton | C05, E01, I04 | `soft low thump muffled`, `soft whoosh short dark` |
| W47 | Zoom-Sog | B05, F02, I03, I07 | `reverse whoosh suck in`, `suction riser short` |
| W48 | Iris-Ton | B02, E03 | `soft closing whoosh`, `swoosh inward short` |
| W49 | Flammen-Wisch | C03, I02 | `flame whoosh pass by`, `fire swish` |
| W50 | Wellen-Wisch | A03, D01, G01 | `wave wash pass`, `water whoosh` |
| W51 | Wolken-Wisch, auch Nebel | E04, H03, I06 | `airy whoosh soft`, `wind swoosh gentle` |
| W52 | Wirbel-Grundton, je Szene mit eigenem Stoff (Staub, Wasser, Sand, Feuer) | A02, D03, G02, I05 | `swirl whoosh`, `vortex whoosh short`, dazu `dust`, `water`, `sand`, `fire` |

---

## e) Heikle Stellen

Für alle fünf gilt: Der Ton erzählt um das Ereignis herum, nicht das Ereignis selbst. Kein Laut, der Gewalt an einem Kind oder eine Wunde hörbar macht.

### B05 (Sätze 24–28): Ruffy bei den Piraten

- Im Bild sind nur Schatten, dazu Ruffys Gesicht nah: trotzig, ohne Wunde, ohne Schmerzgesicht. Der Ton bleibt genauso: Männerstimmen murmeln, Stiefel, die Lampe quietscht.
- **Nicht:** Schläge, Tritte, Seil oder Kette, Peitsche, Aufprall auf einen Körper, Schrei, Wimmern oder Keuchen eines Kindes.
- Bei S25 „Wort“ wird es still. Die Stille zeigt Ruffys Schweigen.
- Der einzige laute Ton ist die brechende Wand bei S26 „raus“. Das Rohr trifft Holz, nie einen Körper.
- Ruffys Schniefen bei S27 kommt erst draußen und ist leise. Es ist Erleichterung.

### C04 (Sätze 36–38): Sabos Boot

- Ein Kanonenschuss aus der Ferne, dann die Wassersäule.
- **Nicht:** Schrei, Kinderstimme, Körper, der ins Wasser fällt, Holz, das nah splittert, Blubbern von Untergehen.
- Bei S38 „tot“ fällt alles weg. Das Bild ist jetzt an der Klippe (Bauplan v2). Nur Wind und der Brief in der Hand.

### F02 (Sätze 78–80): Thatch

- Im Bild sind nur Schatten an der Wand. Der Ton: ein einziger dumpfer Schlag, leise und fern (−22). Er hängt am Haken „Nacht“ mit Versatz.
- **Nicht:** Klinge, Stich, Schrei, Stöhnen, Körper, der fällt, nasse Geräusche.
- Danach erzählen die Dinge: Die Frucht rollt, die Ruder tauchen ein, die Laterne quietscht.
- Der dumpfe Schlag kann auch die Frucht sein, die auf die Planken fällt. So hört niemand eine Tat, und die Stelle wirkt trotzdem.

### I03 (Sätze 123–127): Ace stellt sich dazwischen

- Vor dem Moment: Die Glut schwillt an (S124). Das ist nur das Ausholen.
- Im Moment (S125 „dazwischen“): ein dumpfer, tiefer Schlag, leise (−22), wie durch Wasser. Dann reißt der Glut-Ton ab, und von der Musik bleibt nur ein einzelnes Klavier.
- **Nicht:** Zischen oder Brennen auf einem Körper, Reißen, Knacken, Schrei, Stöhnen, Husten, Tropfen, Aufprall.
- Danach fast Stille: Atmo bei −32 und das einzelne Klavier. Der Zettel, der zu Asche zerfällt (S127), ist der Ton für den Tod.
- Ace sinkt bei „fällst“ nach vorn und bei „Arme“ in Ruffys Arme: ein leiser Schritt im Schutt, dann Stoff an Stoff, ohne Aufprall.
- Ruffy schreit hier nicht. Ein Schrei steht nicht im Skript.

### I04 (Sätze 128–130): Ace stirbt

- Nur das einzelne Klavier, sehr leise. Atmo bei −32.
- Aces Atem ist ruhig. Er hört einfach auf. Die Hand rutscht von Ruffys Schulter: nur Stoff.
- **Nicht:** Röcheln, Husten, ein betonter letzter Atemzug, Herzschlag, Aufprall des Körpers, lautes Schluchzen.
- Der einzige deutliche Ton ist die ferne Glocke bei S130 „Lächeln“, ein Schlag mit langem Ausklang.
- Ruffy schluchzt einmal leise unter S128 (Alis Regel vom 26.12.2026: „Weinen ein Weingeräusch“).

---

## Offene Punkte

Für Ali:

1. **Musik in I03 und I04:** Die Liste folgt dem Bauplan („still, ein einzelnes Instrument“): ab S125 „dazwischen“ bis Ende S130 nur ein einzelnes, sehr leises Klavier. Soll es dort stattdessen ganz ohne Musik sein? Dann bleiben nur Wind, Asche, Atem und die Glocke. Das wäre eine Abweichung von „durchgehend Musik“.
2. **Laute der Figuren** (Whitebeards und Teachs Lachen, Aces Schrei in S34 und S112, Ruffys Weinen in S39): Die Liste nimmt sie aus der Geräusche-Sammlung, wie `stimme_bloecke.md`. Sollen sie doch aus der Rollenstimme kommen? Das kostet Zeichen bei ElevenLabs.
3. **Thatch (S80):** dumpfer Schlag wie im Bauplan, oder nur die Frucht, die auf die Planken fällt?
4. **Ende der Kurzteile:** Teil 1 endet mit einem offenen Akkord, Teil 2 mit einem tiefen Ton und Donner, beide ohne Schleife. So plant es auch `upload_paket.md`. Passt das?

Für die Chats, die bauen und mischen:

5. **Teilgrenzen:** Der Bauplan v2 legt fest: Pause etwa 1,0 s nach S44 und S88 (statt 0,5 s), Schnitt genau an der Szenengrenze, Kurzteile ohne Übergang. Damit passt der Ausklang von 0,4 s. So steht es auch in `stimme_bloecke.md` und `upload_paket.md`. Am Code prüfen: wie eine Szene ohne `ein` gerendert wird, wo der Übergang genau liegt und wie lang er ist.
6. **Länge von Teil 3:** Im Vorbild dauerte ein Satz mit echter Stimme im Schnitt etwa 3,9 s. Bei 45 Sätzen sind das knapp 3 Minuten. Die stillen Stellen dürfen deshalb keine Zeit zusätzlich kosten.
7. **Wörter und Haken:** Der Bauplan v2 hat seine Haken berichtigt (S36 „Piratenflagge“, S78 „Teufelsfrucht“, S40, S54, S60 mit `k`). Jeder Haken steht jetzt als Wortanfang in seinem Satz. Diese Liste nennt überall das ganze Wort und bei doppelten Wörtern das erste. Am Code prüfen: `k`, das Anführungszeichen vor „Feuerfaust“ (S48) und kurze Wörter wie „Du“, „und“, „Wir“.
8. **Töne, die am Bild hängen:** Jeder Handlungs-Ton hängt am Haken des Bauplans v2, die Reihenfolge regelt der Versatz. Setzt der Szenen-Chat eine Handlung früher oder später, wandert der Ton mit. Vier Töne hängen mit ihrem Versatz ganz am Bild: der Blüten-Ton (A03), das Abstellen der Schalen (C01), der Donner zum Blitz (G01) und der Aufschlag des Kriegsschiffs (H03) (am Code prüfen). Ohne Haken klingen nur: Töne ab Szenenbeginn (C04 Boot, F01 Fässer, F03 Rucksack, G03 Schritte), der Atmo-Abriss bei „alles“ (G03) und der Wind am Schluss von C06.
9. **Atmo-Ende mitten im Satz:** Das Format aus Heft 03 kennt nur `bis_satz`. Sieben Szenen brauchen ein Ende an einem Wort (am Code prüfen).
10. **Dauer des Übergangs (0,9 s), Länge des Nachlaufs und alle Versatz-Werte** stehen nur als Ableitung hier (am Code prüfen).
11. **Zahl der Musikstücke:** Neun Stücke, je Abschnitt eines, sind ein Vorschlag nach Heft 03. Woher die Musik kommt und ob ein Stück die Wechsel in B05, D04 und I03 hergibt, ist offen (am PC prüfen).
12. **Sammlung:** Welche der Töne W01 bis W53 schon auf dem PC liegen, ist offen (am PC prüfen).
13. **Takt mit echter Stimme:** Die Haken sind auf die Schätzung gerechnet. Kommt nach der Messung ein Punch-in oder ein Reaktionsbild dazu oder wandert ein Schnitt auf ein früheres Wort (Bauplan v2, Abschnitt 0), wird die Tonliste an dieser Stelle nachgezogen.

Fragen, die der Bauplan v2 an Ali offen lässt (dort Abschnitt 7a) und die den Ton berühren. Die Liste rechnet überall mit der Empfehlung des Bauplans:

14. **Kurzteile (Bauplan, Frage 2):** An den Grenzen nach S44 und S88 neu rendern (ohne Übergang, mit 1 s Pause) statt nur schneiden? Empfehlung: ja. Sonst endet ein Teil mitten im Wisch, und Teil 2 und 3 fangen mitten im Wisch an. Mit Ja entfällt in den Kurzteilen der Übergangs-Ton von D01 und G01. Ohne Ja gilt der Notweg aus Abschnitt c).
15. **Satz 11 (Bauplan, Frage 1):** So lassen oder ändern? Empfehlung: so lassen. Bei einer Änderung werden die Töne zu Satz 11 in A03 erst danach angepasst.
16. **D03 und D04 (Bauplan, Frage 3):** neuer Ort N6 „Felsinsel“? Empfehlung: erst die Strände O50, O16 und O52 am Code prüfen. Passt keiner, N6 bauen. Die Liste rechnet mit Fels (W06). Wird es ein Strand, wird nur die Atmo weicher. Die Wörter bleiben.
17. **I05 (Bauplan, Frage 4):** Arena von Dressrosa statt Strahlen-Hintergrund? Empfehlung: Arena. Bleibt es bei den Strahlen, fällt das Publikum weg, und die Atmo ist wieder ein leises Flammenrauschen.
18. **C02 (Bauplan, Frage 5):** am Müllberg statt an Dadans Hütte, ohne Piraten als Helfer im Bild? Empfehlung: ja. Bleibt es bei der Hütte, gilt dort wieder die Atmo W03.
19. **A03 (Bauplan, Frage 6):** Liegt Rouge in Satz 11 im Bett? Empfehlung: ja. Nur dann gilt der Stoff-Tupfer der sinkenden Hand.
20. **Deck-Crew (Bauplan, Frage 7):** Marco, Thatch und Teach als Gäste? Empfehlung: ja. Nur dann gilt Marcos Schulterklopfen in E03.
21. **C06 und C04 (Bauplan, Frage 12):** Ufer aus `fuschia_hafen.js` und Ace mit dem Brief an der Klippe? Empfehlung: ja. Sonst entfallen die Rufe vom Ufer, und S38 bleibt beim Wind auf dem Meer.
22. **B04 (Bauplan, Frage 13):** Laub in drei Farben als Effekt der Szene? Empfehlung: ja. Nur dann gilt der Blätterwirbel bei „Monate“.
23. **I06 (Bauplan, Frage 14):** Flagge am Grab? Empfehlung: weglassen. Die Liste hat darum keinen Flaggen-Ton mehr. Sagt Ali Ja zur Flagge, kommt bei „leben“ ein leiser Flaggen-Ton dazu, dieselbe Datei wie in D01.

---

## Abgleich mit Bauplan v2

Stand 25.12.2026. Angeglichen an `BAUPLAN.md` (Bauplan v2). Der Wortlaut der Skript-Sätze ist unverändert.

- **Übergangs-Ton:** G01 jetzt Wellen-Wisch (vorher Blasen), H01 jetzt Mantel-Wisch (vorher Zoom-Sog). E03: Iris mit Punkt auf Whitebeards Sitz.
- **Ort und Atmo:** C02 am Müllberg ohne Feuer (neue Kennung W53, auch B05 draußen). I05 in der Arena von Dressrosa. C04 Satz 38 an der Klippe. C06 mit Ufer bei „Du“. D01 und D02 an Deck des Spade-Schiffs. D03 und D04 auf der Felsinsel. F04 beginnt an der Bordwand. H01: Fackeln nur, wenn die Zelle sie hat.
- **Gestrichen:** Schritte bei „Fremden“ (A01) und bei „Frage“ (I07), Hut-Ton bei „Division“ (E03), Flaggen-Ton (I06). I04 hatte keinen Hut-Ton, dort steht jetzt nur der Hinweis.
- **Neu, zu neuen Haken:** A01 („Fremden“, „Piratenkönig“), A03 („findet“, Hand), B03 („Geld“), B04 („Ruffy“), C02 („Adligen“), C03 (S35 „Du“), C05 („schwachen“), D01 („Bande“, „nieder“), D02 („eines“), E03 („Rücken“, S69 „Du“, Marco klopft), E04 („Nachts“, „ersten“), F02 („Teach“), F03 (S81 Anfang, „Whitebeard“), G02 („triffst“, „bittest“, „gibst“), G03 (S96 Anfang, S101 „Du“), H01 („Jinbe“), H02 („bist“), H03 (S112 „Du“), I02 („Versager“), I03 („fällst“, „Zettel“), I05 (Publikum), I07 („Fremden“).
- **Auf das Wort des Bauplans verschoben** (Reihenfolge über Versatz): A01, A02, A03, B01, B02, B04, C01, C03, C05, D01, D03, E02, E04, F02, F03, F04, G01, G02, H01, H02, H03, H04, I01. Auf den Szenenbeginn: C04 (Boot), F01 (Fässer).
- **Teilgrenzen:** Pause etwa 1,0 s nach S44 und S88 als Nachlauf, Schnitt genau an der Grenze, Kurzteile ohne Übergangs-Ton (Abschnitt c).
- **Haken ohne eigenen Ton** (kein hörbares Ereignis im Bild, Atmo und Musik tragen): A01 S2 · B02 S17 „Du“ · B05 S24 „Schatz“ · B05 S28 „Moment“ · C05 S42 „Merk“ · D02 S49 „Samurai“ · D04 S59 · E02 S66 · E04 S73 · E04 S73 „Wir“ · F03 S81 „Schuld“ · F03 S83 · F03 S85 · G02 S94 · G03 S97 „Blackbeard“ · H01 S105 „sagst“ · H02 S109 „Vaters“ · H03 S113 · I02 S121 · I03 S126 „Versprechen“ · I04 S129 · I04 S130 „Du“ · I07 S133 „Jungen“ · I07 S133 „Frage“.
- Offene Fragen des Bauplans (Abschnitt 7a) stehen mit derselben Empfehlung unter „Offene Punkte“, Punkte 14 bis 23. Die Punkte 1 bis 12 haben ihre Nummern behalten, Punkt 5 (Teilgrenzen), 7 und 8 sind neu gefasst, Punkt 13 ist neu.
- **Zahlen:** 173 der 187 Wort-Haken haben einen Ton am selben Wort. Die 14 übrigen und 10 Sprechsatz-Anfänge stehen in der Zeile darüber. Sechs Stellen klingen ohne Haken und sind in der Bemerkung begründet: C04 (Boot), C06 (Wind am Schluss), F01 (Fässer), F03 (Rucksack), G03 (Schritte, Atmo-Abriss bei „alles“).
- **Geprüft** mit dem Prüfskript am 25.12.2026: alle 40 Szenen da, 316 Töne, jede Satznummer im Satzbereich ihrer Szene, jedes Wort als Wortanfang im Satz des Skripts. 0 Fehler.
