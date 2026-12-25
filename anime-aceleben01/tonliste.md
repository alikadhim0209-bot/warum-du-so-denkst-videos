# aceleben01 – Tonliste v1

Stand 25.12.2026 · zu `skript_v1.md` (133 Sätze) und `BAUPLAN.md` (40 Szenen, A01 bis I07) · Stil 3 „Tusche Plus“

Geschrieben ohne Zugriff auf den Code und ohne Geräusche-Sammlung. Es wurde kein Ton erzeugt und nichts gemischt. Diese Datei ist die Vorlage für die Mischung auf dem PC.

Geprüft am 25.12.2026 gegen Skript, Bauplan, Heft 03, `stimme_bloecke.md` und `upload_paket.md`. Was offen blieb, steht am Ende unter „Offene Punkte“.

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
- Der Ton folgt dem Bild: Kein Handlungs-Ton beginnt vor dem Wort, an dem der Bauplan die Handlung zeigt. Ausnahmen stehen in der Bemerkung. Hängt der Szenen-Chat eine Handlung an ein anderes Wort, wandert der Ton mit (am Code prüfen).
- Ein Geräusch, das über die Szenengrenze reicht, klingt in 0,4 s aus.
- Die Stimme steht immer vorn. Geräusche und Musik werden beim Sprechen abgesenkt.
- Die fünf „Merk dir“-Sätze (12, 17, 38, 42, 95) werden geflüstert (`stimme_bloecke.md`). Dort liegt kein lauter Ton, und die Musik bleibt am unteren Rand (am PC prüfen).
- Quellen in dieser Reihenfolge: Pixabay, Mixkit, dann selbst erzeugte Geräusche. Nie etwas nur ungefähr Passendes nehmen.
- Zuerst die Sammlung von ruffyleben01 durchsuchen und wiederverwenden (am PC prüfen).

### Die Spalten

| Spalte | Bedeutung |
|---|---|
| Satz | Nummer des Satzes im Skript |
| Wort | Das Wort, an dem der Ton beginnt. Es steht wörtlich in diesem Satz. Steht dort das erste Wort des Satzes, heißt das: Satzanfang (im Mischplan `wort: null`). Steht ein Wort zweimal im Satz („auf“ in S60, „Seite“ in S118), gilt das erste Vorkommen. |
| Ton | Was man hört, in Worten |
| Art | **Atmo** (Raumton, läuft als Schleife) · **Effekt** (ein Ereignis, auch Effektton und Laut einer einzelnen Figur) · **Übergang** (Ton zum Szenenwechsel) · **Stimme der Menge** (mehrere Stimmen ohne verständliche Wörter) |
| Dauer | Ein Richtwert. Liegen zwei Wörter dicht beieinander, wird der frühere Ton gekürzt, nicht verschoben (am PC prüfen). Bei Atmo: bis wohin die Schleife läuft. „bis Ende S5“ heißt: bis S6 beginnt. Die Pause nach dem Satz gehört noch zur Szene (Heft 03, Abschnitt 4). |
| Pegel | Abstand zur Stimme in dB (`lautstaerke_db`). Kleinere Zahl = leiser. |
| Bemerkung | Versatz, Kennung aus Abschnitt d (W01 bis W52), Hinweise |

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

Bei manchen Sätzen spricht nur eine Figur oder der Erzähler, und im Bild passiert nichts Neues, das klingt (S2, S59, S73, S85, S94, S113, S121, S126, S129). Dort laufen Atmo und Musik weiter. Bei S126 und S129 tragen die leise Atmo und das einzelne Klavier.

### Vom Tabellen-Eintrag zum Mischplan

Das Format aus Heft 03, 10.1. Beispiel für die erste Zeile von A01:

```json
{ "szene": "A01", "satz": 1, "wort": null, "versatz_s": 0.0,
  "sound_id": "gasse_abend", "datei": "ambience/gasse_abend.mp3",
  "lautstaerke_db": -27.0, "dauer_s": null, "schleife": true, "bis_satz": 5,
  "was": "Gasse am Abend" }
```

`sound_id` und `datei` sind hier nur Platzhalter. Die echten Namen vergibt der PC-Chat nach der Sammlung (am PC prüfen).

- `wort` ist das Wort aus der Spalte „Wort“. Der Motor sucht vom Wortanfang her und nimmt das erste Vorkommen. Findet er das Wort nicht, nimmt er den Satzanfang (Heft 03, 4.2). Deshalb stehen hier nur ganze Wörter aus dem Skript.
- Das Heft kennt für Schleifen nur `bis_satz`, also das Ende eines Satzes. In sieben Szenen endet eine Atmo mitten im Satz an einem Wort (B01, B04, B05, C04, F02, G03, I03), weil dort der Ort im Bild wechselt. Ob der Mischplan dafür ein Feld hat, ist offen (am Code prüfen). Sonst: die Länge bis zu diesem Wort als `dauer_s` eintragen.

---

## b) Töne je Szene

### Teil 1 – Akt 1

#### A01 · Sätze 1–5 · Stadt am Berg, Abend · Ein: Loop aus I07

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 1 | Du | Gasse am Abend: ferne Stimmen, Wind zwischen den Häusern, Wäsche flattert, Holz knarrt | Atmo | Schleife bis Ende S5 | −27 | W01. Startet ohne langes Einblenden auf vollem Pegel, damit sie an das Ende von I07 anschließt. |
| 1 | Du | Naht-Ton: Die Laterne quietscht einmal. Kein Wisch. | Übergang | 0,6 s | −24 | W36. Bei Sekunde 0. Dieser Ton liegt nur hier, nicht im Nachlauf von I07. |
| 1 | Fremden | Kinderschritte auf Pflaster, drei feste Schritte | Effekt | 1 s | −22 | Ace tritt vor die Männer. |
| 3 | lachen | Drei Männer lachen rau | Stimme der Menge | 2 s | −18 | Läuft in die Satzpause. Bei S4 nur noch leises Kichern der zwei anderen. |
| 3 | lachen | Tonkrug wird gehoben, Flüssigkeit schwappt | Effekt | 0,5 s | −22 | Versatz +0,3 s. |
| 4 | leben | Leder und Stoff knarren | Effekt | 0,6 s | −24 | W37. Der Mann beugt sich herunter. Der Hohn steckt in der Stimme. |
| 5 | zu | Eisenrohr schwingt durch die Luft | Effekt | 0,3 s | −18 | Ausholen. Der Bauplan zeigt es erst bei „zu“. |
| 5 | zu | Dumpfer Treffer, dazu ein Staub-Puff | Effekt | 0,4 s | −12 | Versatz +0,3 s. Ein Kind schlägt Erwachsene. Kein Knochen-Ton, kein Schmerzschrei. |
| 5 | jedes | Poltern: Körper fallen in Fässer, ein Krug zerbricht | Effekt | 1,2 s | −14 | W38 und Krug. Klingt in die Pause aus. |

#### A02 · Sätze 6–9 · Klippe, Abend · Ein: wirbel (Staubfarbe)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 6 | Denn | Wirbel aus Staub: trockenes, drehendes Rauschen | Übergang | 0,9 s | −20 | W52 mit Staub. Versatz −0,45 s. Passt zur Staubwolke am Ende von A01. |
| 6 | Denn | Klippe am Abend: Brandung tief unten, Wind, einzelne Möwen | Atmo | Schleife bis Ende S9 | −26 | W02. Faden Klippe: in B02 und C05 dieselbe Datei. |
| 6 | Sohn | Fäuste ballen sich: Stoff und Haut knirschen kurz | Effekt | 0,4 s | −24 | W37. Beim Punch-in auf die Fäuste. |
| 7 | Roger | Roger-Ton: tiefer, weicher Schwellton | Effekt | 1,5 s | −20 | W31. Effektton für den Wolkenschatten. Kommt in C06 wieder. |
| 8 | stirbt | Der Roger-Ton verweht in einem Windstoß | Effekt | 1 s | −22 | Der Schatten zerfällt. Kein Todes-Geräusch. |
| 9 | Marine | Schiffshorn, fern und tief | Effekt | 1,5 s | −20 | Marine-Schiffe am Horizont. |
| 9 | sucht | Suchlicht schwenkt: leises, gleitendes Surren | Effekt | 1 s | −24 | Effektton. In echt stumm. |

#### A03 · Sätze 10–12 · Insel der Geburt · Ein: vordergrund welle

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 10 | Deine | Welle rollt vorn durchs Bild, Gischt zischt aus | Übergang | 0,9 s | −20 | W50. Versatz −0,45 s. |
| 10 | Deine | Hütte am Meer: sanfte Wellen am Strand, leichter Wind, Vorhang bewegt sich | Atmo | Schleife bis Ende S12 | −27 | Innen leicht gedämpft. |
| 10 | zwanzig | Ein Strich wird in die Wand gekratzt | Effekt | 0,4 s | −22 | W34. Beim Punch-in auf die Striche. Effektton: Im Bild kratzt niemand. |
| 11 | Namen | Tuch raschelt | Effekt | 0,5 s | −24 | W37. Garp hält das Bündel. |
| 11 | Namen | Ein Baby gluckst leise | Effekt | 1 s | −24 | Versatz +0,3 s. Erst wenn das Bündel im Bild ist. Kein Schreien. |
| 11 | stirbt | Blüten-Ton: ein einzelner heller, weicher Ton | Effekt | 1 s | −20 | W33. Effektton, wenn die rote Blüte den Boden berührt (am Code prüfen). Kommt in H02 wieder. Kein Geräusch für Rouges Tod. |
| 12 | Ace | Tuch raschelt, ein kurzer Baby-Laut | Effekt | 0,6 s | −22 | Die kleine Faust kommt aus dem Tuch. |

#### B01 · Sätze 13–14 · Hütte, dann Wald · Ein: schub hoch

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 13 | Ein | Kurzer Luft-Wisch nach oben | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. Tonhöhe steigt. |
| 13 | Ein | Hütte am Berg: Lagerfeuer knistert, Waldvögel, Wind in den Bäumen, Wäscheleine | Atmo | Schleife bis S14 „wild“ | −27 | W03. |
| 13 | versteckt | Schwere Schritte auf dem Erdpfad, drei Schritte | Effekt | 1 s | −22 | W27. Garp trägt das Bündel hoch. |
| 13 | Räubern | Räuber schrecken auf: raue Stimmen durcheinander | Stimme der Menge | 1 s | −20 | Dadan und die Räuber. Ohne verständliche Wörter. |
| 14 | wild | Wald am Berg: Laub, Insekten, Vögel, ferne Affen | Atmo | Schleife bis Ende S14 | −27 | W04. Der Ort wechselt mit dem Bild bei „wild“. Die Hütten-Atmo klingt in 0,4 s aus. |
| 14 | wild | Schnelle Kinderschritte durch Laub | Effekt | 2 s | −20 | W26. Ace rennt. |
| 14 | zwischen | Krähen fliegen auf: Flügelschlagen und Krächzen | Effekt | 1,2 s | −20 | Kein Wolfsheulen: Wölfe sind nicht im Bild. |

#### B02 · Sätze 15–17 · Klippe, Abend · Ein: iris (Sonne)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 15 | Eines | Iris-Ton: weicher Ton, der sich nach innen zusammenzieht | Übergang | 0,9 s | −22 | W48. Versatz −0,45 s. |
| 15 | Eines | Klippe am Abend | Atmo | Schleife bis Ende S17 | −26 | W02. Dieselbe Datei wie A02. |
| 15 | geboren | Stoff raschelt | Effekt | 0,4 s | −26 | W37. Ace dreht sich zu Garp. |
| 16 | Das | Garps Hand legt sich auf Aces Kopf: weiches Tätscheln | Effekt | 0,4 s | −22 | Freundlich, kein Schlag. |
| 17 | nicht | Eine Windbö, die Brandung schlägt einmal lauter an | Effekt | 1,5 s | −24 | W40. Ace schaut aufs Meer. |
| 17 | das | Eine Möwe ruft fern | Effekt | 0,8 s | −24 | Versatz +0,3 s. Nach dem geflüsterten „Merk dir das“. Hält die Pause lebendig. |

#### B03 · Sätze 18–19 · Schatzbaum · Ein: reissschwenk

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 18 | Dein | Schneller Wisch quer durchs Bild | Übergang | 0,5 s | −20 | W44. Versatz −0,45 s. |
| 18 | Dein | Wald am Baumhaus: Blätter, Krähen fern, Strickleiter knarrt | Atmo | Schleife bis Ende S19 | −27 | W04 mit Strickleiter. |
| 18 | Sabo | Ast knarrt, Blätter rascheln | Effekt | 0,6 s | −22 | Sabo grinst vom Ast. |
| 19 | Baum | Münzen klimpern in den Händen und fallen ins hohle Holz | Effekt | 1,2 s | −18 | Der Bauplan zeigt Münzen und Kiste erst bei „Baum“. Beim Punch-in auf das Baumloch. |
| 19 | Baum | Deckel der Holzkiste klappt zu | Effekt | 0,4 s | −18 | Versatz +1,0 s. Schatzkiste. |

#### B04 · Sätze 20–23 · Hütte, Wald, Schlucht · Ein: vordergrund bambus

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 20 | Dann | Bambus zieht durchs Bild: Halme rascheln und klacken hohl | Übergang | 0,9 s | −20 | Versatz −0,45 s. |
| 20 | Dann | Hütte am Berg | Atmo | Schleife bis S21 „hinterher“ | −27 | W03. |
| 20 | Strohhut | Kleine Füße setzen auf der Erde auf | Effekt | 0,4 s | −22 | Garp setzt Ruffy ab. Sanft. |
| 21 | hinterher | Wald am Berg | Atmo | Schleife bis S22 „hängst“ | −27 | W04. Der Ort wechselt mit dem Bild bei „hinterher“. |
| 21 | hinterher | Zwei Paar Kinderschritte durch Laub, schnell | Effekt | 2 s | −20 | W26. |
| 22 | spuckst | Spucken, kurz | Effekt | 0,3 s | −20 | |
| 22 | an | Stoff wischt über die Wange | Effekt | 0,4 s | −24 | W37. Ruffy wischt sich ab. |
| 22 | hängst | Schlucht: Wasserfall rauscht, Wind | Atmo | Schleife bis S23 „Monate“ | −26 | Nur solange die Schlucht im Bild ist (am Code prüfen). |
| 22 | hängst | Seilbrücke knarrt, Bretter klappern unter Schritten | Effekt | 1,5 s | −18 | Versatz +0,2 s. |
| 23 | Monate | Wald am Berg | Atmo | Schleife bis Ende S23 | −27 | W04. |
| 23 | Monate | Blätterwirbel: ein Windhauch mit Laub | Effekt | 1 s | −22 | Effektton für das Laub, das die Farbe wechselt. |
| 23 | nicht | Kinderschritte wieder dicht dahinter | Effekt | 1 s | −22 | W26. |

#### B05 · Sätze 24–28 · Schuppen am Müllberg · Ein: zoomPunkt (Ritze) · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 24 | Dann | Sog nach innen, dumpf, endet trocken | Übergang | 0,9 s | −22 | W47. Versatz −0,45 s. Fahrt in die Ritze. |
| 24 | Dann | Schuppen innen: Wind pfeift durch Ritzen, Holz arbeitet, die Öllampe quietscht beim Pendeln | Atmo | Schleife bis S26 „fragst“ | −28 | Mit W36. Eng und dumpf. Läuft, bis das Bild draußen ist. |
| 24 | Piraten | Tiefe Männerstimmen murmeln drohend, dazu Stiefel auf Holz | Stimme der Menge | 2 s | −22 | Nur Schatten im Bild. Keine Schläge, kein Seil, kein Laut des Kindes. |
| 25 | Wort | Die Stimmen brechen ab. Die Lampe quietscht einmal allein. | Effekt | 1 s | −22 | W36. Die Stille zeigt, dass Ruffy schweigt. |
| 26 | raus | Holzbretter brechen, kurz, trocken, Splitter fallen | Effekt | 0,8 s | −12 | Die Wand bricht. |
| 26 | raus | Eisenrohr trifft Holz, dann rieselt Staub | Effekt | 1 s | −16 | Versatz +0,2 s. Rohr auf Holz, nie auf Körper. |
| 26 | fragst | Müllberg außen: Wind, ferne Krähen, Blech klappert leise | Atmo | Schleife bis Ende S28 | −27 | Die Schuppen-Atmo klingt in 0,4 s aus. |
| 27 | Allein | Ruffy schnieft einmal, leise | Effekt | 0,5 s | −24 | Versatz −0,5 s: vor seinem ersten Wort, nicht über seiner Stimme. Laut der Figur. Tränen aus Erleichterung, kein Wimmern. |
| 28 | Bruder | Hand auf dem Strohhut: Stroh knistert leise | Effekt | 0,4 s | −22 | |

#### C01 · Sätze 29–31 · Lichtung mit Stumpf · Ein: schub links

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 29 | Du | Kurzer Luft-Wisch nach links | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. Im Stereobild nach links. |
| 29 | Du | Lichtung: Vögel, Blätter, eine Libelle surrt, fernes Meer | Atmo | Schleife bis Ende S31 | −27 | Hell und ruhig. |
| 29 | Sake | Tonflasche wird auf den Stumpf gestellt | Effekt | 0,3 s | −18 | |
| 29 | Schalen | Drei kleine Schalen klacken nacheinander auf Holz | Effekt | 0,8 s | −20 | W25. |
| 30 | trinkt | Sake wird eingegossen | Effekt | 1,5 s | −20 | Ace spricht und gießt ein. |
| 31 | stoßt | Drei Schalen klacken aneinander, hell, kurz | Effekt | 0,3 s | −14 | W25. Faden „Drei Schalen“. Dieselbe Datei kommt in I06 leiser wieder. |
| 31 | drei | Schalen werden auf dem Stumpf abgestellt | Effekt | 0,5 s | −22 | W25. |

#### C02 · Satz 32 · Hütte · Ein: klinge

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 32 | Doch | Scharfer, kurzer Zisch wie eine Klinge durch die Luft | Übergang | 0,4 s | −20 | W45. Versatz −0,45 s. |
| 32 | Doch | Hütte am Berg | Atmo | Schleife bis Ende S32 | −27 | W03. |
| 32 | Vater | Feste Schritte in Lederschuhen, zwei Schritte | Effekt | 0,8 s | −22 | Sabos Vater, nur Hand und Schatten im Bild. Ausnahme: Die Schritte kommen kurz vor dem Griff. Dafür muss sein Schatten bei „Vater“ schon ins Bild fallen (am Code prüfen). Sonst an „zurück“ hängen. |
| 32 | zurück | Stoff wird gepackt, ein Ruck | Effekt | 0,4 s | −20 | W37. Nur Stoff. Kein Schmerzlaut. |
| 32 | zurück | Ace ruft kurz, ohne Wort | Effekt | 0,5 s | −20 | Versatz +0,4 s. Laut der Figur. Kein neues Wort erfinden. |

#### C03 · Sätze 33–35 · Müllberg außen, Feuer · Ein: vordergrund flamme

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 33 | Kurz | Flamme faucht quer durchs Bild | Übergang | 0,9 s | −20 | W49. Versatz −0,45 s. |
| 33 | Kurz | Großes Feuer: Prasseln, Rauschen, Funken knacken | Atmo | Schleife bis Ende S35 | −26 | W12. |
| 33 | brennt | Flammen lodern auf | Effekt | 1 s | −16 | |
| 33 | nicht | Ein Fuß setzt fest auf Schutt auf | Effekt | 0,3 s | −22 | Ace bleibt stehen. |
| 34 | schreist | Ace schreit vor Wut | Effekt | 1 s | −16 | Laut der Figur. Wut, kein Schmerz. Liegt unter dem Erzähler. |
| 34 | schreist | Druckwelle: tiefer Stoß, Luft dehnt sich in Ringen aus | Effekt | 1 s | −12 | W17. Versatz +0,2 s. Effektton. |
| 34 | fallen | Vier Körper sacken auf Schutt, ein Säbel klirrt zu Boden | Effekt | 1,2 s | −16 | W38. Ohne Schreie. |
| 35 | war | Schwere Schritte, dann ein Griff in Stoff | Effekt | 0,8 s | −22 | W27, W37. Dadan packt Ace. |

#### C04 · Sätze 36–38 · Offenes Meer, Stadt am Horizont · Ein: vordergrund segel · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 36 | Sabo | Segeltuch schlägt einmal im Wind | Übergang | 0,9 s | −20 | W24. Versatz −0,45 s. |
| 36 | Sabo | Offenes Meer am Tag: Wellen, Möwen, ferne Hafenglocke | Atmo | Schleife bis S38 „tot“ | −27 | W05. |
| 36 | Meer | Kleines Boot: Holz knarrt, Wasser plätschert am Rumpf | Effekt | 1,5 s | −22 | Das Boot ist von Szenenbeginn an im Bild. |
| 36 | Piratenflagge | Flagge flattert | Effekt | 1 s | −20 | W23. Beim Punch-in auf die Flagge. |
| 37 | schießt | Ein Kanonenschuss, dumpf, mit Abstand | Effekt | 0,8 s | −12 | Ein Schuss, nicht mehrere. |
| 37 | schießt | Großes Schiff: schweres Knarren, Bugwelle rauscht | Effekt | 1 s | −22 | Unter dem Schuss. Nur in der kurzen Totalen. Das Schiff ist erst bei „schießt“ im Bild. |
| 37 | Stücke | Wassersäule schießt hoch und fällt als Regen zurück | Effekt | 2 s | −14 | W41. Kein Schrei, kein Körper im Wasser, kein nahes Holzsplittern. |
| 38 | tot | Nur Wind | Atmo | Schleife bis Ende S38 | −28 | Wellen, Möwen und Glocke sind weg. |
| 38 | tot | Brief knistert in der Hand | Effekt | 0,6 s | −22 | W19. Versatz +0,2 s. |

#### C05 · Sätze 39–42 · Klippe, Abend · Ein: blinzeln

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 39 | Ruffy | Blinzel-Ton: weicher, dumpfer Tupfer | Übergang | 0,6 s | −24 | W46. Versatz −0,45 s. |
| 39 | Ruffy | Klippe am Abend | Atmo | Schleife bis Ende S42 | −26 | W02. Dieselbe Datei wie A02 und B02. |
| 39 | weint | Ruffy weint, gedämpft durch den Hut | Effekt | 2 s | −22 | Laut der Figur. Trauer, kein Schmerz. Wird bei S40 leiser. |
| 40 | vor | Zwei Schritte im Gras | Effekt | 0,8 s | −22 | Ace stellt sich vor ihn. |
| 41 | sterben | Faust ballt sich: Stoff und Haut knirschen | Effekt | 0,4 s | −24 | W37. Das Weinen hört hier auf. |
| 42 | das | Windbö, die Brandung schlägt einmal lauter an | Effekt | 1,5 s | −22 | W40. |

#### C06 · Sätze 43–44 · Offenes Meer, Tag · Ein: schub rechts

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 43 | Mit | Kurzer Luft-Wisch nach rechts | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. Im Stereobild nach rechts. |
| 43 | Mit | Offenes Meer am Tag | Atmo | Schleife bis Ende S44 | −27 | W05. |
| 43 | See | Segel bläht sich, Tau knarrt, der Bug schneidet durchs Wasser | Effekt | 1,5 s | −18 | W24. |
| 44 | Du | Rufe vom Ufer, fern, ohne Wörter | Stimme der Menge | 1,5 s | −24 | Ruffy und Dadan. Nur wenn das Ufer im Bild ist (am Code prüfen). |
| 44 | Namen | Roger-Ton: tiefer, weicher Schwellton | Effekt | 1,5 s | −20 | W31. Wie in A02. |
| 44 | Vaters | Wind frischt auf, das Segel schlägt | Effekt | 1,5 s | −20 | Ende von Teil 1. Klingt mit der Musik aus, siehe c). |

### Teil 2 – Akt 2

#### D01 · Sätze 45–48 · Offenes Meer, Tag · Ein: vordergrund welle

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 45 | Du | Welle rollt vorn durchs Bild | Übergang | 0,9 s | −20 | W50. Versatz −0,45 s. Nur im langen Film. Im Kurzteil 2 entfällt er, siehe c). |
| 45 | Du | Offenes Meer am Tag, dazu Holz des Decks | Atmo | Schleife bis Ende S48 | −27 | W05. |
| 45 | Bande | Flagge mit Pik flattert | Effekt | 1 s | −20 | W23. |
| 45 | Spade-Piraten | Die kleine Crew jubelt kurz | Stimme der Menge | 1,2 s | −20 | W29. Zwei bis drei Stimmen. |
| 46 | Frucht | Biss in die Frucht, knackig | Effekt | 0,4 s | −18 | W18. |
| 46 | Feuer | Feuer zündet: ein „Wumpf“, die Flamme springt an | Effekt | 0,8 s | −14 | W13. |
| 47 | Klingen | Säbel zischt durch die Luft und fährt durch Flammen: Fauchen statt Treffer | Effekt | 0,6 s | −16 | Kein Schnitt in einen Körper. |
| 47 | Faust | Feuerstoß, großes Fauchen | Effekt | 1,5 s | −12 | W14. |
| 47 | nieder | Ferne Explosion, Holz kracht | Effekt | 1 s | −12 | Feuersäule in der kurzen Totalen. |
| 48 | Feuerfaust | Zeitung wird aufgeschlagen | Effekt | 0,6 s | −20 | W19. Steckbrief. |

#### D02 · Sätze 49–52 · Offenes Meer, Tag · Ein: vordergrund zeitung

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 49 | Die | Zeitung fliegt durchs Bild: Papier flattert | Übergang | 0,9 s | −20 | Versatz −0,45 s. |
| 49 | Die | Offenes Meer am Tag | Atmo | Schleife bis Ende S52 | −27 | W05. |
| 49 | Platz | Fester Brief wird hingehalten, Papier knistert | Effekt | 0,5 s | −22 | W19. |
| 50 | ab | Papier fängt Feuer und knistert weg | Effekt | 1,2 s | −18 | Der Brief verbrennt in Aces Hand. |
| 51 | besiegen | Stoff schwingt, ein Windstoß | Effekt | 0,6 s | −24 | W37. Ace zeigt zum Horizont. |
| 52 | Whitebeard | Sehr tiefer Ton, lang, wie ferner Donner unter dem Meer | Effekt | 2 s | −16 | Effektton für den Schatten in den Wolken. Anders als der Roger-Ton: tiefer und rauer. |

#### D03 · Sätze 53–54 · Felsen im Meer · Ein: wirbel (Wasserblau)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 53 | Auf | Wirbel aus Wasser: Strudel-Rauschen | Übergang | 0,9 s | −20 | W52 mit Wasser. Versatz −0,45 s. |
| 53 | Auf | Brandung am Fels: schwere Wellen, Gischt, Wind | Atmo | Schleife bis Ende S54 | −26 | W06. |
| 53 | Jinbe | Schwerer Schritt auf nassem Fels | Effekt | 0,4 s | −18 | Jinbe stellt sich in den Weg. |
| 54 | fünf | Feuerstoß trifft auf Wasserschwall: Fauchen, Klatschen, Zischen, Dampf | Effekt | 0,8 s | −12 | W14 und Wasser. Der Bauplan zeigt den Schlag erst bei „fünf Tage“. |
| 54 | Tage | Zwei weitere Schläge, jeder mit Fauchen und Klatschen | Effekt | 1,2 s | −14 | Dazu je Wechsel von Tag und Nacht ein weicher „Wusch“ (−24). Endet vor „keiner“. |
| 54 | keiner | Zwei Knie setzen auf Fels auf, beide keuchen | Effekt | 1,5 s | −18 | W42. Keuchen ist Laut der Figuren. |

#### D04 · Sätze 55–59 · Felsen im Meer · Ein: schub runter

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 55 | Dann | Kurzer Luft-Wisch nach unten | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. Tonhöhe fällt. |
| 55 | Dann | Brandung am Fels | Atmo | Schleife bis Ende S59 | −26 | W06. |
| 55 | selbst | Ein sehr schwerer Schritt, der Boden bebt | Effekt | 0,8 s | −14 | Whitebeards Stiefel. |
| 56 | Schlag | Druckwelle: tiefer Knall, die Luft reißt wie Glas | Effekt | 1,2 s | −10 | W17, größer als in C03. Lautester Ton von Akt 2. |
| 56 | liegst | Körper landet auf Fels, Geröll rieselt | Effekt | 1 s | −16 | Dumpf, kein Knochen-Ton. |
| 57 | Wand | Feuerwand schießt hoch: großes Fauchen, dann Prasseln | Effekt | 2 s | −12 | W12. Prasselt leise weiter bis zum Szenenende. |
| 57 | fliehen | Viele Schritte, Rufe der Crew | Stimme der Menge | 1,5 s | −20 | Crew flieht im Hintergrund. |
| 58 | Hand | Whitebeard lacht tief und breit | Effekt | 1 s | −16 | W28. Laut der Figur. Der Bauplan zeigt Lachen und Hand erst bei „Hand“. Endet vor seinem ersten Wort in S59. |
| 58 | Hand | Großer Mantel schwingt | Effekt | 0,6 s | −22 | W37. Er streckt die Hand hin. |

#### E01 · Sätze 60–64 · Whitebeards Deck, Tag und Nacht · Ein: blinzeln

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 60 | Du | Blinzel-Ton: weicher, dumpfer Tupfer | Übergang | 0,6 s | −24 | W46. Versatz −0,45 s. Ace wacht auf. |
| 60 | Du | Schiffsdeck am Tag: Holz knarrt, Taue, Segel, Wellen am Rumpf, Möwen, Crew fern | Atmo | Schleife bis Ende S64 | −27 | W07. Bei den Nacht-Bildern die Möwen wegnehmen. |
| 60 | auf | Hand stützt auf die Planke, Holz knarrt | Effekt | 0,6 s | −22 | Aufsetzen als Ablauf: erst Hand, dann Hüfte. „auf“ steht zweimal in S60. Es gilt das erste, wie im Bauplan (am Code prüfen). |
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
| 65 | Vater | Stimmen der Crew am Feuer, fern | Stimme der Menge | 2 s | −26 | W30. |
| 66 | Welt | Decke raschelt | Effekt | 0,5 s | −24 | W37. Ace zieht die Decke enger. |
| 66 | glücklich | Warmes Lachen der Crew, fern | Stimme der Menge | 1,5 s | −24 | W30. Beim Blick über die Schulter zu Whitebeard. |

#### E03 · Sätze 67–69 · Whitebeards Deck, Tag · Ein: iris

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 67 | Du | Iris-Ton: weicher Ton, der sich nach innen zusammenzieht | Übergang | 0,9 s | −22 | W48. Versatz −0,45 s. |
| 67 | Du | Schiffsdeck am Tag | Atmo | Schleife bis Ende S69 | −27 | W07. |
| 67 | kniest | Ein Knie setzt auf den Planken auf | Effekt | 0,4 s | −18 | W42. |
| 68 | Zeichen | Das große Segel schlägt im Wind | Effekt | 1 s | −16 | W24. Das Zeichen steht auf dem Segel. Kein Nadel-Ton: Das Stechen ist nicht im Bild. |
| 69 | Kommandant | Die Crew jubelt, Krüge stoßen an | Stimme der Menge | 2 s | −16 | W29. |
| 69 | Division | Hut wird aufgesetzt: Filz und Stoff | Effekt | 0,4 s | −22 | W37. |

#### E04 · Sätze 70–75 · Whitebeards Deck, Nacht · Ein: vordergrund wolke

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 70 | Aber | Wolke zieht durchs Bild: weiches Luftrauschen | Übergang | 0,9 s | −22 | W51. Versatz −0,45 s. |
| 70 | Aber | Schiffsdeck in der Nacht: ruhige Wellen, Holz, Laterne, Feuer fern | Atmo | Schleife bis Ende S75 | −28 | W08. |
| 70 | Geheimnis | Eine Planke knarrt unter einem Schritt | Effekt | 0,4 s | −24 | Ace allein. |
| 71 | Feind | Der Wind legt sich, kurz ist es fast leer | Effekt | 1 s | −28 | Die Atmo fällt 3 dB ab. Kein Roger-Ton: Der Schatten ist nicht im Bild. |
| 72 | lacht | Whitebeard lacht tief und breit | Effekt | 1 s | −16 | W28. Laut der Figur. Endet vor seinem ersten Wort in S73. |
| 74 | egal | Ace atmet zitternd aus | Effekt | 0,8 s | −24 | Laut der Figur. Lächeln mit Tränen. |
| 75 | Familie | Crew am Feuer: Stimmen, Lachen, Krüge | Stimme der Menge | 2 s | −18 | W30. Ace mittendrin. |
| 75 | Familie | Feuer knistert nah | Effekt | 2 s | −24 | Versatz +0,2 s. |

#### F01 · Sätze 76–77 · Whitebeards Deck, Tag · Ein: reissschwenk

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 76 | In | Schneller Wisch quer durchs Bild | Übergang | 0,5 s | −20 | W44. Versatz −0,45 s. |
| 76 | In | Schiffsdeck am Tag | Atmo | Schleife bis Ende S77 | −27 | W07. |
| 76 | Division | Fässer rollen über die Planken | Effekt | 1,5 s | −22 | Crew im Hintergrund, von Szenenbeginn an im Bild. |
| 76 | Teach | Kauen und Schmatzen | Effekt | 0,8 s | −20 | Teach isst Kuchen. |
| 77 | lacht | Teach lacht breit und kehlig | Effekt | 1,2 s | −16 | Laut der Figur. Freundlich, noch nicht böse. |
| 77 | oben | Stoff schwingt | Effekt | 0,4 s | −24 | W37. Er winkt ab. |

#### F02 · Sätze 78–80 · Whitebeards Deck, Tag, dann Nacht · Ein: zoomPunkt (Teachs Auge) · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 78 | Eines | Sog nach innen, dumpf | Übergang | 0,9 s | −22 | W47. Versatz −0,45 s. |
| 78 | Eines | Schiffsdeck am Tag | Atmo | Schleife bis S80 „Nacht“ | −27 | W07. |
| 78 | Teufelsfrucht | Dunkel-Ton: tiefes Summen mit leichtem Sog | Effekt | 1,5 s | −20 | W32. Effektton der dunklen Frucht. |
| 79 | gewartet | Die Stimmen der Crew fallen weg, der Dunkel-Ton kommt leise wieder | Effekt | 1,5 s | −22 | W32. Teachs Augen im Schatten. |
| 80 | Nacht | Schiffsdeck in der Nacht: Wellen, Nebel, die Laterne quietscht beim Pendeln | Atmo | Schleife bis Ende S80 | −28 | W08, W36. Der Wechsel zur Nacht kommt mit dem Bild bei „Nacht“. |
| 80 | tötet | Ein einziger dumpfer Schlag, leise, fern | Effekt | 0,3 s | −22 | Nur Schatten im Bild. Keine Klinge, kein Schrei, kein Körper, der fällt. Danach bleibt nur die Laterne. |
| 80 | Thatch | Die Frucht rollt über die Planken | Effekt | 1,5 s | −20 | Das Rollen erzählt, was passiert ist. |
| 80 | flieht | Zwei Ruderschläge im Wasser, werden leiser | Effekt | 1,5 s | −22 | Das Ruderboot verschwindet. |

#### F03 · Sätze 81–85 · Whitebeards Deck, Morgen · Ein: klinge

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 81 | Er | Scharfer, kurzer Zisch | Übergang | 0,4 s | −20 | W45. Versatz −0,45 s. |
| 81 | Er | Schiffsdeck am Morgen: Wind, Wellen, die Flagge auf halbmast schlägt träge | Atmo | Schleife bis Ende S85 | −28 | W08 ohne Stimmen und ohne Feuer. Die Crew ist still. |
| 81 | Schuld | Riemen wird festgezogen, eine Schnalle klickt | Effekt | 0,6 s | −20 | Rucksack. |
| 82 | fest | Große Hand legt sich schwer auf die Schulter | Effekt | 0,4 s | −20 | W37. |
| 83 | Gefühl | Windbö, ein Tau knarrt | Effekt | 1,2 s | −24 | W40. |
| 84 | nicht | Stoff-Ruck, dann zwei Schritte auf Planken | Effekt | 1 s | −20 | Ace schiebt die Hand weg. |

#### F04 · Sätze 86–88 · Offenes Meer, Abend · Ein: schub links

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 86 | Du | Kurzer Luft-Wisch nach links | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. |
| 86 | Du | Offenes Meer am Abend: Wellen, mehr Wind, keine Möwen | Atmo | Schleife bis Ende S88 | −27 | W05 mit mehr Wind. |
| 86 | Boot | Landung im Boot: Holz dumpf, Wasser schwappt | Effekt | 0,6 s | −18 | Versatz +0,3 s. Der Bauplan zeigt den Sprung erst bei „Boot“. |
| 86 | Feuer | Flamme faucht als Antrieb, gleichmäßig, dazu Gischt | Effekt | Schleife bis Ende S88 | −18 | W15. Wird leiser, wenn das Boot klein wird. |
| 87 | allein | Wind an der Reling, ein Mantel flattert | Effekt | 1,2 s | −22 | Whitebeard schaut ihm nach. |
| 88 | zerstört | Ferner Donner rollt | Effekt | 2,5 s | −18 | W35. Ende von Teil 2. Klingt mit der Musik aus, siehe c). |

### Teil 3 – Akt 3

#### G01 · Satz 89 · Offenes Meer, Sturm · Ein: vordergrund blasen

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 89 | Du | Luftblasen steigen blubbernd durchs Bild | Übergang | 0,9 s | −20 | Versatz −0,45 s. Nur im langen Film. Im Kurzteil 3 entfällt er, siehe c). |
| 89 | Du | Sturm auf See: Regen, hohe Wellen, Wind heult | Atmo | Schleife bis Ende S89 | −26 | |
| 89 | jagst | Flamme faucht als Antrieb, der Bug schlägt auf eine Welle | Effekt | Schleife bis Ende S89 | −18 | W15. |
| 89 | Teach | Donner, näher als in F04 | Effekt | 2 s | −14 | W35. Blitz nie als weißes Vollbild. |
| 89 | halbe | Hut-Stoff flattert, die Hand hält ihn fest | Effekt | 0,6 s | −24 | W37. |

#### G02 · Sätze 90–95 · Alabasta · Ein: wirbel (Sand)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 90 | In | Wirbel aus Sand: feines, fegendes Rieseln | Übergang | 0,9 s | −20 | W52 mit Sand. Versatz −0,45 s. |
| 90 | In | Wüste: trockener Wind, Sand rieselt, ferne Karawanen-Glöckchen, Fahnen | Atmo | Schleife bis Ende S95 | −27 | |
| 90 | Bruder | Faust an Faust: kurzes, festes Klatschen | Effekt | 0,3 s | −16 | Freundlich. |
| 91 | Crew | Fröhliche Stimmen der Crew, kurz | Stimme der Menge | 1,2 s | −22 | Gruppe im Hintergrund. |
| 92 | verbeugst | Stoff raschelt, die Perlenkette klackt leise | Effekt | 0,6 s | −22 | W37. |
| 93 | Zettel | Kleines Papier wird in die Hand gelegt | Effekt | 0,5 s | −20 | W20. Faden Hand-Aufsicht, heil. |
| 95 | Zettel | Zettel-Ton: ein einzelner heller, leiser Ton | Effekt | 1 s | −22 | W21. Effektton zum „Merk dir“. Kommt in I03 wieder. |

#### G03 · Sätze 96–101 · Insel Banaro, Nacht · Ein: vordergrund rauch

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 96 | Auf | Rauch zieht durchs Bild: dumpfes, weiches Fauchen | Übergang | 0,9 s | −22 | Versatz −0,45 s. |
| 96 | Auf | Trümmer in der Nacht: Wind durch Ruinen, Glut knackt, Geröll rieselt | Atmo | Schleife bis S100 „alles“ | −27 | W11. |
| 96 | Teach | Trümmer knirschen unter Gewicht | Effekt | 0,6 s | −22 | Blackbeard sitzt auf den Trümmern. |
| 97 | Finsternis | Dunkel-Ton: tiefes Dröhnen mit Sog | Effekt | 2 s | −16 | W32. Wie in F02, jetzt größer. |
| 98 | anschließt | Mantel-Stoff schwingt | Effekt | 0,5 s | −24 | W37. Er streckt die Hand aus. |
| 99 | Nein | Zwei Fäuste zünden: zweimal „Wumpf“ | Effekt | 0,8 s | −14 | W13. |
| 100 | Sonne | Große Feuerkugel: tiefes Brausen, schwillt an | Effekt | 2 s | −12 | Kein greller Knall. |
| 100 | Finsternis | Großer Sog: Das Brausen wird eingesaugt und verschluckt | Effekt | 2 s | −12 | W32. |
| 100 | alles | Abriss: Der Sog endet plötzlich, es bleibt nur Wind | Atmo | Schleife bis Ende S101 | −30 | Stille-Stelle. Nie digitale Null. |
| 101 | verlierst | Der Hut berührt den Boden: ein leiser Filz-Tupfer | Effekt | 0,3 s | −22 | Kein Schlag, kein Fall eines Körpers. |

#### H01 · Sätze 102–106 · Impel Down, Zelle · Ein: zoomBild (Gitterfenster)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 102 | Blackbeard | Sog durch ein Fenster, endet mit Stein-Hall | Übergang | 0,9 s | −20 | W47 mit Hall. Versatz −0,45 s. |
| 102 | Blackbeard | Kerker: Tropfen mit Hall, fernes Rumoren, Fackeln knistern | Atmo | Schleife bis Ende S106 | −28 | |
| 102 | Marine | Handschellen rasten ein: Eisen, zweimal Klack | Effekt | 0,6 s | −14 | W22. Beim Punch-in auf die Ketten. |
| 103 | angekettet | Ketten spannen sich und rasseln kurz | Effekt | 0,8 s | −18 | W22. |
| 104 | Jinbe | Schwerere Ketten rasseln daneben, ein tiefes Ausatmen | Effekt | 1 s | −22 | W22. |
| 105 | Garp | Drei Schritte auf Stein mit Hall, sie stoppen | Effekt | 1,5 s | −18 | Garp vor dem Gitter. |
| 106 | Nur | Eine Kette klirrt einmal leise | Effekt | 0,4 s | −22 | W22. Ace hebt den Kopf. |

#### H02 · Sätze 107–109 · Marineford, Gerüst · Ein: schub hoch

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 107 | Die | Kurzer Luft-Wisch nach oben | Übergang | 0,9 s | −20 | W43. Versatz −0,45 s. |
| 107 | Die | Marineford, Platz: weiter Wind, viele Flaggen, eine große stille Menge, Meer fern | Atmo | Schleife bis Ende S109 | −27 | W09. |
| 107 | Gerüst | Ketten klirren, das Holz des Gerüsts knarrt | Effekt | 0,8 s | −18 | W22. |
| 108 | verrät | Lautsprecher: Knacken, kurzes Pfeifen, dann Hall über dem Platz | Effekt | 1 s | −16 | Effektton für die Sprech-Schnecke. Ohne Wörter. |
| 108 | Sohn | Tausende raunen erschrocken | Stimme der Menge | 2 s | −18 | W39. |
| 109 | Mutter | Blüten-Ton: ein einzelner heller, weicher Ton | Effekt | 1 s | −20 | W33. Wie in A03. Zum runden Erinnerungsbild. |

#### H03 · Sätze 110–113 · Marineford, Bucht · Ein: vordergrund nebel

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 110 | Dann | Nebel zieht durchs Bild: kaltes, weiches Luftrauschen | Übergang | 0,9 s | −22 | W51, kälter gefiltert. Versatz −0,45 s. |
| 110 | Dann | Marineford, Platz, dazu Eis knackt in der Bucht | Atmo | Schleife bis Ende S113 | −27 | W09. |
| 110 | taucht | Das Wasser bricht auf: große Fontäne, Wasser stürzt herab | Effekt | 2,5 s | −10 | W41. Lautester Ton von Akt 3. |
| 110 | Flotte | Piraten brüllen und jubeln, die Marine raunt | Stimme der Menge | 2 s | −16 | W29, W39. |
| 111 | Himmel | Pfeifen im Fall, die Tonhöhe sinkt | Effekt | 1,5 s | −16 | Das Kriegsschiff fällt. |
| 111 | Kriegsschiff | Aufschlag: Holz kracht auf Eis und Wasser, Gischt | Effekt | 1,5 s | −10 | Ohne Schreie. |
| 112 | verschwinden | Ace schreit, die Ketten rasseln | Effekt | 0,8 s | −16 | W22. Schrei ist Laut der Figur. Verzweiflung, kein Schmerz. Der Bauplan zeigt den Schrei erst bei „verschwinden“. Endet vor Ruffys Zeile in S113. |

#### H04 · Sätze 114–116 · Marineford, Platz und Gerüst · Ein: reissschwenk

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 114 | Tausende | Schneller Wisch quer durchs Bild | Übergang | 0,5 s | −20 | W44. Versatz −0,45 s. |
| 114 | Tausende | Schlacht, fern: Rufe, Klingen, dumpfe Kanonen | Atmo | Schleife bis Ende S116 | −26 | W10. |
| 114 | kämpfen | Klingen klirren nah, Rufe | Stimme der Menge | 2 s | −16 | Bei der Mitfahrt durch die Menge. |
| 114 | fallen | Rüstungen und Körper fallen dumpf | Effekt | 1,2 s | −20 | W38. Ohne Schmerzschreie. |
| 115 | weinst | Die Schlacht wird dumpf wie durch Watte. Ketten klirren leise, Ace atmet stockend. | Effekt | 2 s | −22 | W22. Atem ist Laut der Figur. |
| 116 | leben | Ketten spannen sich, die Schlacht wird wieder klar | Effekt | 0,8 s | −20 | W22. Ace hebt den Kopf. |

#### I01 · Sätze 117–119 · Marineford, Gerüst und Platz · Ein: klinge

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 117 | Ruffy | Scharfer, kurzer Zisch | Übergang | 0,4 s | −20 | W45. Versatz −0,45 s. |
| 117 | Ruffy | Schlacht, fern | Atmo | Schleife bis Ende S119 | −26 | W10. |
| 117 | Ketten | Schlüssel dreht im Schloss, ein Klick | Effekt | 0,4 s | −16 | Beim Punch-in auf den Schlüssel. Der Bauplan zeigt ihn erst bei „Ketten“. |
| 117 | Ketten | Ketten fallen schwer auf Holz und rasseln aus | Effekt | 1 s | −12 | W22. Versatz +0,4 s. Befreiung: der hellste Ketten-Ton im Film. |
| 118 | Seite | Zwei Paar schnelle Schritte auf Stein | Effekt | 2 s | −18 | Läuft bis zum Satzende. „Seite“ steht zweimal in S118. Es gilt das erste. |
| 118 | Feuer | Feuerstoß | Effekt | 0,8 s | −14 | W14. |
| 118 | Gummi | Gummi dehnt sich und schnalzt zurück | Effekt | 0,8 s | −16 | Ruffys Arm. |
| 119 | Schiffe | Rufe der Piraten von den Schiffen, Wellen am Rumpf | Stimme der Menge | 1,5 s | −20 | Kurze Totale der Bucht. |

#### I02 · Sätze 120–122 · Marineford, Ruinen · Ein: vordergrund flamme

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 120 | Da | Flamme faucht quer durchs Bild | Übergang | 0,9 s | −20 | W49. Versatz −0,45 s. |
| 120 | Da | Ruinen mit Glut: Glut knackt, Asche rieselt, Wind, die Schlacht sehr fern | Atmo | Schleife bis Ende S122 | −27 | W11, darunter W10 sehr leise. |
| 120 | Akainu | Glut zischt, Magma blubbert an der Faust | Effekt | 1,5 s | −16 | W16. Läuft leise unter S121 weiter. |
| 122 | stehen | Der letzte Schritt rutscht kurz auf Kies und stoppt | Effekt | 0,4 s | −16 | Aces Füße. |
| 122 | stehen | Die ferne Schlacht fällt weg. Nur noch Wind und Glut. | Effekt | 1,5 s | −28 | Versatz +0,4 s. Die Welt wird eng. Bereitet I03 vor. |

#### I03 · Sätze 123–127 · Marineford, Ruinen · Ein: zoomPunkt (Zettel) · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 123 | Ruffy | Sog nach innen, sehr weich und kurz | Übergang | 0,6 s | −24 | W47, leiser als sonst. Versatz −0,45 s. |
| 123 | Ruffy | Ruinen mit Glut | Atmo | Schleife bis S125 „dazwischen“ | −28 | W11. |
| 123 | Knie | Zwei Knie setzen auf Schutt auf, leise | Effekt | 0,5 s | −22 | W42. Erschöpfung, kein Sturz. |
| 123 | Zettel | Zettel-Ton, dazu feines Glimmen | Effekt | 1 s | −22 | W21. Wie in G02, jetzt brüchig. Faden Hand-Aufsicht, glimmt. |
| 124 | aus | Die Glut schwillt an: Zischen und ein tiefes Grollen bauen sich auf | Effekt | 1,2 s | −16 | W16. Nur das Ausholen. Der Ton bricht bei S125 ab. |
| 125 | dazwischen | Ein einziger dumpfer, tiefer Schlag, leise, wie durch Wasser gehört | Effekt | 0,5 s | −22 | Kein Zischen auf einem Körper, kein Reißen, kein Schrei. Im selben Moment endet der Glut-Ton, und die Musik fällt auf ein einzelnes Klavier, siehe c). |
| 125 | dazwischen | Fast Stille: nur Wind und fallende Asche | Atmo | Schleife bis Ende S127 | −32 | Stille-Stelle. Nie digitale Null. Die Ruinen-Atmo sinkt in 0,4 s auf diesen Rest, ohne Lücke. |
| 127 | Arme | Stoff an Stoff, weich | Effekt | 0,8 s | −24 | W37. Ace sinkt in Ruffys Arme. Kein Aufprall. |
| 127 | Asche | Papier knistert und zerfällt, der Zettel-Ton verklingt | Effekt | 1,5 s | −22 | W20. Faden Hand-Aufsicht, Asche. Dieser Ton erzählt den Tod. |

#### I04 · Sätze 128–130 · Marineford, Ruinen · Ein: blinzeln · heikle Stelle, siehe e)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 128 | Und | Blinzel-Ton, sehr leise | Übergang | 0,6 s | −26 | W46. Versatz −0,45 s. |
| 128 | Und | Fast Stille: Wind, Asche fällt | Atmo | Schleife bis Ende S130 | −32 | W11, stark ausgedünnt. Keine Schlacht, keine Glut. |
| 128 | Antwort | Zwei ruhige Atemzüge | Effekt | 1,5 s | −26 | Laut der Figur. Ruhig, kein Röcheln, kein Husten. Endet vor Aces Zeile in S129. |
| 130 | Lächeln | Stoff sinkt weich zur Seite | Effekt | 0,8 s | −26 | W37. Der Bauplan zeigt das Sinken erst bei „Lächeln“. Kein Aufprall. Der Atem hört einfach auf, ohne eigenen letzten Atemzug. |
| 130 | Lächeln | Eine Glocke schlägt einmal, fern, mit langem Ausklang | Effekt | 3 s | −24 | Versatz +0,8 s. Die Glocke pendelt im Hintergrund. Klingt in den Übergang zu I05 aus. |

#### I05 · Satz 131 · Strahlen-Hintergrund · Ein: wirbel (Orange)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 131 | Zwei | Wirbel aus Feuer: warmes, drehendes Auflodern | Übergang | 0,9 s | −20 | W52 mit Feuer. Versatz −0,45 s. Erster kräftiger Ton nach der Stille. |
| 131 | Zwei | Warmes, leises Flammenrauschen, Funken knistern | Atmo | Schleife bis Ende S131 | −28 | Kein echter Ort. Trägt die Strahlen und Funken. |
| 131 | Feuerfrucht | Biss in die Frucht, knackig | Effekt | 0,4 s | −18 | W18. Dieselbe Datei wie in D01. |
| 131 | lebt | Feuer zündet: ein „Wumpf“, die Flamme springt an | Effekt | 0,8 s | −14 | W13. Dieselbe Datei wie in D01. |

#### I06 · Satz 132 · Grab · Ein: vordergrund wolke

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 132 | Ob | Wolke zieht durchs Bild: weiches Luftrauschen | Übergang | 0,9 s | −22 | W51. Versatz −0,45 s. |
| 132 | Ob | Grab auf der Wiese: Wind im Gras, Vögel, Meer fern | Atmo | Schleife bis Ende S132 | −27 | |
| 132 | leben | Die Flagge schlägt weich im Wind | Effekt | 1,2 s | −22 | W23. Hintergrund, von Szenenbeginn an im Bild. |
| 132 | liebt | Drei Schalen klacken leise | Effekt | 0,4 s | −20 | W25. Dieselbe Datei wie C01, leiser. Faden „Drei Schalen“. |

#### I07 · Satz 133 · Stadt am Berg, Abend · Ein: zoomBild (Schale)

| Satz | Wort | Ton | Art | Dauer | Pegel | Bemerkung |
|---|---|---|---|---|---|---|
| 133 | Und | Sog in die Schale, mit einem kleinen Keramik-Klang | Übergang | 0,9 s | −20 | W47 mit Keramik. Versatz −0,45 s. |
| 133 | Und | Gasse am Abend, genau wie A01 | Atmo | Schleife bis Ende des Nachlaufs (Länge am Code prüfen) | −27 | W01. Dieselbe Datei, derselbe Pegel wie A01. Läuft nach „stellte“ durch den Nachlauf weiter, die Musik hält ihren Schlusston. Am Ende nicht ausblenden. Kein Schlusseffekt, kein Wisch. Das letzte Wort wird nicht abgeschnitten. |
| 133 | Frage | Kinderschritte auf Pflaster, wie in A01 | Effekt | 1 s | −22 | Nur wenn Ace im Bild tritt (am Code prüfen). Der Bauplan zeigt das Startbild erst bei „Frage“. |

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

**Ende von Teil 1 (nach S44):** Die Musik steigt bei „Namen“ und hält nach „Vaters“ einen offenen Akkord, der nicht auflöst. Darunter klingt der Roger-Ton aus. Der Akkord steht in der Satzpause nach S44 und klingt in 0,4 s aus. Diese Pause ist laut `stimme_bloecke.md` nur etwa 0,5 s lang, siehe „Offene Punkte“. Der Zuschauer bleibt mit einer offenen Frage zurück.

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

**Ende von Teil 2 (nach S88):** Bei „zerstört“ fällt die Musik auf einen einzelnen tiefen Ton. Der ferne Donner rollt darüber. Keine Auflösung. Der Ton steht in der Satzpause nach S88 (laut `stimme_bloecke.md` etwa 0,5 s) und klingt in 0,4 s aus.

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
| I05 | Ein Funke | Klavier allein | Bei S131 „Sabo“ spielt das Klavier das Bruder-Motiv zum ersten Mal wieder ganz, leise. |
| I06 | Ruhig, klar | Klavier, dazu leise Streicher | Bruder-Motiv zur Botschaft. Höhepunkt bei „liebt“. |
| I07 | Zurück zum Anfang | Gezupfte Gitarre, leise Handtrommel | Das Frage-Motiv wie in A01, gleiche Tonart, gleiches Tempo. |

### Die Stille in I03 und I04

- Still heißt hier: kein Orchester, kein Schlachtlärm, keine Glut. Es bleiben Wind und Asche bei −32 dB und ein einzelnes Klavier. So sagt es der Bauplan.
- Das Klavier liegt am unteren Rand: 25 LU unter der Stimme, in den Sprechpausen nicht angehoben (Vorschlag, am PC prüfen).
- Die Spur ist nie ganz leer. So schlägt auch Alis Vor-Versand-Check nicht wegen Stille an (am PC prüfen).
- Die Stille darf den Film nicht länger machen. Die Stimme wird nie gedehnt. Die Stille lebt in den Pausen, die die Stimme von selbst hat.
- Nach der Stille ist der Wirbel zu I05 der erste kräftige Ton. Er darf nicht erschrecken: weich einsetzen, Pegel −20.

### Der Loop am Schluss

- I07 spielt das Frage-Motiv so, dass sein letzter Ton der erste Ton von A01 ist. Wer das Ende an den Anfang hängt, hört eine durchgehende Melodie.
- Die Gassen-Atmo (W01) ist in I07 und A01 dieselbe Datei mit demselben Pegel. Sie endet ohne Ausblenden und beginnt ohne Einblenden. Nur die Pflicht-Blende von 30 ms.
- Im Nachlauf nach „stellte“ kommt kein neuer Ton dazu. Musik hält den Schlusston, Atmo läuft.
- Der Naht-Ton (Laterne quietscht einmal) liegt nur bei Sekunde 0 von A01. So klingt er im Loop einmal, nicht doppelt.
- Kein Ausklang auf Null, kein Schlussakkord mit Hall-Fahne über das Filmende hinaus.

### Für die drei geschnittenen Teile

- Geschnitten wird in der Satzpause an der Szenengrenze (nach S44 und nach S88). Dort liegt im langen Film ein Übergang mit seinem Ton.
- `upload_paket.md` (Abschnitt 1.3) plant die Kurzteile ohne diesen Übergang: Teil 1 und 2 enden, bevor er beginnt. Teil 2 und 3 beginnen mit dem ersten Bild, das ganz zur neuen Szene gehört. Dann entfällt in den Kurzteilen auch der Übergangs-Ton von D01 und G01. Ein Wisch ohne Wisch im Bild wäre ein Ton ohne Quelle. Wird doch mit Übergang geschnitten, beginnt der Ton erst am Schnitt (am Code prüfen).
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
| W02 | Klippe am Abend: Brandung unten, Wind, Möwen | A02, B02, C05 | `ocean waves cliff ambience`, `coastal wind seagulls distant`, `sea shore evening` |
| W03 | Hütte am Berg: Lagerfeuer, Waldvögel | B01, B04, C02 | `campfire crackling forest ambience`, `mountain camp birds`, `bonfire outdoor` |
| W04 | Wald am Berg: Laub, Insekten, Vögel, Affen fern | B01, B03, B04 | `jungle ambience birds insects`, `forest daytime ambience`, `monkeys distant jungle` |
| W05 | Offenes Meer am Tag: Wellen am Rumpf, Möwen | C04, C06, D01, D02, F04 | `open sea waves ambience`, `small boat water lapping hull`, `ocean seagulls calm` |
| W06 | Brandung am Fels | D03, D04 | `waves crashing on rocks`, `rocky shore heavy surf` |
| W07 | Schiffsdeck am Tag | E01, E03, F01, F02 | `sailing ship deck ambience`, `wooden ship creaking ropes`, `tall ship at sea` |
| W08 | Schiffsdeck am Abend und in der Nacht | E02, E04, F02, F03 | `ship deck night ambience`, `wooden boat creak calm waves night`, `night sea ambience` |
| W09 | Marineford, Platz: Wind, Flaggen, stille Menge | H02, H03 | `large crowd quiet murmur outdoor`, `many flags flapping wind`, `open plaza wind ambience` |
| W10 | Schlacht, fern | H04, I01, I02 | `distant battle ambience`, `battlefield swords shouting far`, `war crowd distant` |
| W11 | Ruinen mit Glut: Glut knackt, Asche, Wind | G03, I02, I03, I04 | `embers crackling smoldering`, `burnt ruins wind ambience`, `ash falling quiet` |
| W12 | Großes Feuer | C03, D04 | `large fire roaring crackling`, `wildfire ambience`, `big bonfire roar` |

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
| W23 | Flagge flattert | C04, D01, I06 | `flag flapping wind`, `cloth flapping` |
| W24 | Segel schlägt | C04, C06, E02, E03 | `sail flapping wind`, `canvas sail snap`, `sail luffing` |
| W25 | Schalen: abstellen, anstoßen | C01, I06 | `ceramic cups clink`, `sake cup clink`, `small bowl set on wood` |
| W26 | Kinderschritte, schnell, im Laub | B01, B04 | `child running footsteps leaves`, `small footsteps forest fast` |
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
| W47 | Zoom-Sog | B05, F02, H01, I03, I07 | `reverse whoosh suck in`, `suction riser short` |
| W48 | Iris-Ton | B02, E03 | `soft closing whoosh`, `swoosh inward short` |
| W49 | Flammen-Wisch | C03, I02 | `flame whoosh pass by`, `fire swish` |
| W50 | Wellen-Wisch | A03, D01 | `wave wash pass`, `water whoosh` |
| W51 | Wolken-Wisch, auch Nebel | E04, H03, I06 | `airy whoosh soft`, `wind swoosh gentle` |
| W52 | Wirbel-Grundton, je Szene mit eigenem Stoff (Staub, Wasser, Sand, Feuer) | A02, D03, G02, I05 | `swirl whoosh`, `vortex whoosh short`, dazu `dust`, `water`, `sand`, `fire` |

---

## e) Heikle Stellen

Für alle fünf gilt: Der Ton erzählt um das Ereignis herum, nicht das Ereignis selbst. Kein Laut, der Gewalt an einem Kind oder eine Wunde hörbar macht.

### B05 (Sätze 24–28): Ruffy bei den Piraten

- Im Bild sind nur Schatten. Der Ton bleibt genauso: Männerstimmen murmeln, Stiefel, die Lampe quietscht.
- **Nicht:** Schläge, Tritte, Seil oder Kette, Peitsche, Aufprall auf einen Körper, Schrei, Wimmern oder Keuchen eines Kindes.
- Bei S25 „Wort“ wird es still. Die Stille zeigt Ruffys Schweigen.
- Der einzige laute Ton ist die brechende Wand bei S26 „raus“. Das Rohr trifft Holz, nie einen Körper.
- Ruffys Schniefen bei S27 kommt erst draußen und ist leise. Es ist Erleichterung.

### C04 (Sätze 36–38): Sabos Boot

- Ein Kanonenschuss aus der Ferne, dann die Wassersäule.
- **Nicht:** Schrei, Kinderstimme, Körper, der ins Wasser fällt, Holz, das nah splittert, Blubbern von Untergehen.
- Bei S38 „tot“ fällt alles weg. Nur Wind und der Brief in der Hand.

### F02 (Sätze 78–80): Thatch

- Im Bild sind nur Schatten an der Wand. Der Ton: ein einziger dumpfer Schlag, leise und fern (−22).
- **Nicht:** Klinge, Stich, Schrei, Stöhnen, Körper, der fällt, nasse Geräusche.
- Danach erzählen die Dinge: Die Frucht rollt, die Ruder tauchen ein, die Laterne quietscht.
- Der dumpfe Schlag kann auch die Frucht sein, die auf die Planken fällt. So hört niemand eine Tat, und die Stelle wirkt trotzdem.

### I03 (Sätze 123–127): Ace stellt sich dazwischen

- Vor dem Moment: Die Glut schwillt an (S124). Das ist nur das Ausholen.
- Im Moment (S125 „dazwischen“): ein dumpfer, tiefer Schlag, leise (−22), wie durch Wasser. Dann reißt der Glut-Ton ab, und von der Musik bleibt nur ein einzelnes Klavier.
- **Nicht:** Zischen oder Brennen auf einem Körper, Reißen, Knacken, Schrei, Stöhnen, Husten, Tropfen, Aufprall.
- Danach fast Stille: Atmo bei −32 und das einzelne Klavier. Der Zettel, der zu Asche zerfällt (S127), ist der Ton für den Tod.
- Ace sinkt in Ruffys Arme mit Stoff an Stoff, ohne Aufprall.
- Ruffy schreit hier nicht. Ein Schrei steht nicht im Skript.

### I04 (Sätze 128–130): Ace stirbt

- Nur das einzelne Klavier, sehr leise. Atmo bei −32.
- Aces Atem ist ruhig. Er hört einfach auf.
- **Nicht:** Röcheln, Husten, ein betonter letzter Atemzug, Herzschlag, Aufprall des Körpers, Schluchzen als Effekt.
- Der einzige deutliche Ton ist die ferne Glocke bei S130 „Lächeln“, ein Schlag mit langem Ausklang.
- Ruffy weint hier nicht hörbar. Soll man ihn hören, dann nur nach Alis Ja.

---

## Offene Punkte

Für Ali:

1. **Musik in I03 und I04:** Die Liste folgt dem Bauplan („still, ein einzelnes Instrument“): ab S125 „dazwischen“ bis Ende S130 nur ein einzelnes, sehr leises Klavier. Soll es dort stattdessen ganz ohne Musik sein? Dann bleiben nur Wind, Asche, Atem und die Glocke. Das wäre eine Abweichung von „durchgehend Musik“.
2. **Laute der Figuren** (Whitebeards und Teachs Lachen, Aces Schrei in S34 und S112, Ruffys Weinen in S39): Die Liste nimmt sie aus der Geräusche-Sammlung, wie `stimme_bloecke.md`. Sollen sie doch aus der Rollenstimme kommen? Das kostet Zeichen bei ElevenLabs.
3. **Thatch (S80):** dumpfer Schlag wie im Bauplan, oder nur die Frucht, die auf die Planken fällt?
4. **Ende der Kurzteile:** Teil 1 endet mit einem offenen Akkord, Teil 2 mit einem tiefen Ton und Donner, beide ohne Schleife. So plant es auch `upload_paket.md`. Passt das?

Für die Chats, die bauen und mischen:

5. **Zu wenig Pause am Ende von Teil 1 und Teil 2:** Die Pause nach S44 und S88 ist laut `stimme_bloecke.md` etwa 0,5 s. Der Übergang im Bild beginnt 0,45 s vor der Szenengrenze, und `upload_paket.md` lässt den Kurzteil vor dem Übergang enden. Dann bleiben nach dem letzten Wort nur etwa 0,05 s. Der Ausklang von 0,4 s passt dort nicht hinein. Lösung: die Pause an diesen zwei Stellen länger lassen (etwa 1 s), oder das Ende der Kurzteile ohne Übergang neu rendern. Stimme, Schnitt und Ton müssen das gemeinsam festlegen (am Code prüfen).
6. **Länge von Teil 3:** Im Vorbild dauerte ein Satz mit echter Stimme im Schnitt etwa 3,9 s. Bei 45 Sätzen sind das knapp 3 Minuten. Die stillen Stellen dürfen deshalb keine Zeit zusätzlich kosten.
7. **Wörter im Bauplan, die der Motor so nicht findet:** `wort()` sucht vom Wortanfang her. „Flagge“ (S36) und „Frucht“ (S78) stehen im Skript nur als Wortende („Piratenflagge“, „Teufelsfrucht“). Der Motor nähme dort den Satzanfang. „auf“ (S60) und „Seite“ (S118) stehen zweimal im Satz. Diese Liste nennt überall das ganze Wort und bei doppelten Wörtern das erste. Der Bauplan wurde bei der Prüfung nicht geändert.
8. **Töne, die am Bild hängen:** An mehreren Stellen stand ein Ton früher im Satz als die Handlung im Bauplan. Diese Töne hängen jetzt am Wort des Bauplans, mit Versatz für die Reihenfolge. Setzt der Szenen-Chat eine Handlung früher oder später, wandert der Ton mit. Drei Töne hängen ganz am Bild: die Schritte von Sabos Vater (C02), die Rufe vom Ufer (C06) und die Kinderschritte in I07 (am Code prüfen).
9. **Atmo-Ende mitten im Satz:** Das Format aus Heft 03 kennt nur `bis_satz`. Sieben Szenen brauchen ein Ende an einem Wort (am Code prüfen).
10. **Dauer des Übergangs (0,9 s), Länge des Nachlaufs und alle Versatz-Werte** stehen nur als Ableitung hier (am Code prüfen).
11. **Zahl der Musikstücke:** Neun Stücke, je Abschnitt eines, sind ein Vorschlag nach Heft 03. Woher die Musik kommt und ob ein Stück die Wechsel in B05, D04 und I03 hergibt, ist offen (am PC prüfen).
12. **Sammlung:** Welche der Töne W01 bis W52 schon auf dem PC liegen, ist offen (am PC prüfen).
