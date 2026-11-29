# Umsetzungsbericht – Master-Auftrag 13, Arbeitspaket 1 (Fundament)

Stand: 29.11.2026 · Zweig `ccr-228fa3e2-1dl3xu` · Ausgangsstand `d5cd5ff` (Ende Auftrag 12).

**Kurz:** Das erste zusammenhängende Arbeitspaket ist das Fundament (Phase 1): ein gemeinsames Datenmodell, ein Register aller
Entscheidungen, ein einheitliches Befundformat, ein Protokoll mit festen Zuständen und eine Steuerung für die Schritte 1–12 und 20
der Pipeline. Es ist gebaut, getestet (115 + 25 neue Testfälle, alle bestanden) und an fünf Geschichten ausgeführt.
**Es behebt keinen der Fehler aus Auftrag 12 – es macht sie und ihre Ursachen sichtbar, bevor gerendert wird.** Gerendert wurde
nichts. Kein Standard wurde geändert. Bilder und Ton hat niemand geprüft.

---

## 1. Warum dieses Paket zuerst

Die Bestandsaufnahme zeigt: Die Fehler aus Auftrag 12 (Rennen auf der Stelle, zwei Monster auf einem Platz, überlesener Text)
haben eine gemeinsame Wurzel. Zwischen den Modulen gibt es keine Stelle, an der steht, **was entschieden wurde, von wem, warum und
ob es aus der Geschichte stammt**. Deshalb konnte die Regie eine Richtung umdrehen, ohne dass es jemand merkte, und deshalb meldete
die Kette „ok“, während die Prüfung durchfiel. Jedes der folgenden Pakete (Textverständnis, Raum, Bewegung, Kamera, Ton) braucht
diese Stelle. Ohne sie würde jedes neue Modul wieder still vom nächsten überschrieben.

Das Paket liegt innerhalb der Produktionssperren: Es rendert nicht, ändert keinen Standard und fasst weder Filme noch
Bibliotheken an.

---

## 2. Was gebaut wurde

Alles Neue liegt in einem getrennten Entwicklungsbereich. 2 473 Zeilen Python.

| Datei | Aufgabe |
|---|---|
| `studio/kern/modell.py` | Datenmodell `film/2`; Pfade; **Entscheidungsregister** mit Herkunft; `aendere()` lehnt Änderungen an Entscheidungen aus dem Text oder aus Vorgaben ab; `pruefe()` findet Lücken, falsche Verweise, fehlende Einträge und stille Änderungen |
| `studio/kern/befund.py` | **Ein Befundformat** für alle Prüfungen; Regelverzeichnis mit 68 Regeln; berechnetes Urteil; Umsetzer aus den vier vorhandenen Formaten (Drehbuchprüfung, Szenenprüfung, Bildanalyse, Figurenabstand) |
| `studio/kern/protokoll.py` | Schrittprotokoll mit sechs festen Zuständen, Prüfsummen der Dateien, berechnetes Gesamturteil |
| `studio/kern/steuerung.py` | Die 20 Schritte als Tabelle mit Abhängigkeiten, harten und weichen Toren, Sperre für Rendern und Export |
| `studio/kern/altformat.py` | Adapter `drehbuch/1` + `plan/1` ↔ `film/2`, verlustfrei in beide Richtungen; leitet die Herkunft jeder Entscheidung aus dem ab, was Textanalyse und Planung laut Code tun |
| `studio/kern/abdeckung.py` | Lückenprüfung „Ist die Geschichte vollständig verstanden?“ |
| `studio/kern/planpruefung.py` | Prüfungen am Plan vor dem Bau: Plätze, Auftritte, Kamera zum Inhalt, Einstellungsdauer |
| `studio/kern/sollist.py` | Übergabeprüfung nach dem Bau: Weg, Richtung, Kamera, Sichtbarkeit, Ton – Soll gegen gemessenes Ist |
| `studio/kern/lauf.py` | Verbindet die **vorhandenen** Module mit den Schritten 1–12 und 20 |
| `studio/kern/bericht.py` | Produktionsbericht als lesbare Datei |
| `skripte/20_steuerung.py` | Aufruf: `python skripte/20_steuerung.py PROJEKT` |
| `skripte/21_bauen_und_messen.py` | Baut in Blender mit der unveränderten Regie, vermisst, schreibt Bauinfo. Rendert nichts |
| `qa/kern_selbsttest.py` | 115 Testfälle ohne Blender |
| `qa/kern_lauf_test.py` | 25 Testfälle mit echtem Bau in Blender |
| `qa/qualitaetsmatrix.json`, `qa/qualitaetsmatrix_pruefen.py` | Die Qualitätsmatrix und die Kontrolle ihrer Verweise |
| `projekte/test_d_beispielsatz/` | Die zwei Beispielsätze aus dem Master-Auftrag als Testgeschichte |

**An bestehenden Dateien geändert:** `qa/testinventar.py` (zwei neue Testskripte aufgenommen), `qa/alle_tests.py` (drei Schritte
ergänzt), `qa/reproduzierbarkeit.py` (zwei neue Protokolle in den Vergleich aufgenommen), `README.md` (Verweise), `.gitignore`
(Zwischendateien der neuen Läufe). Sonst nichts – insbesondere keine Datei unter
`studio/` außerhalb von `studio/kern/`, keine Bibliothek, kein Stil, kein Skript der alten Kette.

---

## 3. Wie es arbeitet – an einem Beispiel

Geschichte A: *„Jonas ging abends allein die Dorfstraße entlang. Plötzlich trat der Krampus aus dem Schatten. Jonas erschrak und
rannte davon. Erst an der Laterne blieb er stehen und keuchte.“*

| Schritt | Was geschieht | Ergebnis |
|---|---|---|
| 2 Analysieren | Die vorhandene Textanalyse erzeugt das Drehbuch. Die neue Lückenprüfung rechnet nach, welche Wörter eine Entscheidung ausgelöst haben | 10 von 16 Inhaltswörtern haben eine Wirkung. **Fehler:** „davon“ – die Richtung der Flucht wird nicht gelesen, sondern angenommen. Hinweise: „abends“, „allein“, „trat“, „aus dem Schatten“, „blieb stehen“ |
| 7 Bewegungen | Das Modell entsteht. Jede Entscheidung bekommt ihre Herkunft | 29 Entscheidungen: 11 aus dem Text, 5 Annahmen (outfit (kind), variante (krampus), lebendig, richtung, richtung), 4 aus dem Stil, 8 aus Planungsregeln, 1 Korrektur des Bildausschnitts |
| 11 Prüfen | Planprüfung | Hinweis: Der Krampus „erscheint“ ohne Auftritt – er wird eingeblendet |
| 12 Animation | Die unveränderte Regie baut. Vermessung jedes Bildes. Bildanalyse, Soll-Ist, Figurenabstand | Bildanalyse wie in der alten Kette (3 Fehler, 6 Hinweise). **Neu – Fehler:** Rennen 0,34 m von 2,80 m natürlichem Weg (12 %); Ursache: Start bei x = −1,96 m, bis zum Bühnenrand 0,34 m. **Neu – Hinweis:** Gehen geplant nach rechts, gebaut nach links |
| 14, 19 | Rendern, Export | **gesperrt** |
| 20 Bericht | Gesamturteil berechnet | **nicht bestanden** |

Die alte Kette meldete für dieselbe Geschichte in jedem Schritt „ok“.

Die beiden neuen Befunde hängen zusammen: Die Regie ließ Jonas nach links gehen statt nach rechts, weil rechts der Platz des
Krampus liegt – der erst einen Satz später erscheint. Dadurch stand Jonas 0,34 m vor dem linken Bühnenrand, als er wegrennen sollte.
Solche Ketten von Ursachen waren bisher in keinem Protokoll zu sehen.

---

## 4. Ergebnisse der fünf Läufe

Aufruf je Geschichte: `python skripte/20_steuerung.py projekte/<name>`. Berichte: `projekte/<name>/ausgabe/kern/produktionsbericht.md`.

### 4.1 Gesamturteil

| Geschichte | Gesamturteil | Fehler | Hinweise | davon Bildanalyse (alte Regeln) | Bildanalyse = alte Kette? | Schritte nicht bestanden |
|---|---|---|---|---|---|---|
| A – Rennen | **nicht bestanden** | 5 | 15 | 3 Fehler, 6 Hinweise | ja (eingecheckte Datei) | 2, 12 |
| B – Wetter und Umgebung | **nicht bestanden** | 1 | 13 | 0 Fehler, 0 Hinweise | ja (eingecheckte Datei) | 2 |
| C – Zwei Monster | **nicht bestanden** | 4 | 24 | 0 Fehler, 14 Hinweise | ja (eingecheckte Datei) | 2, 6 |
| Testsequenz aus Auftrag 11 | **nicht bestanden** | 1 | 12 | 0 Fehler, 3 Hinweise | ja (alte Kette heute auf einer Kopie) | 2 |
| D – Beispielsätze des Auftrags | **nicht bestanden** | 15 | 15 | 10 Fehler, 8 Hinweise | – (neue Geschichte) | 2, 12 |

„Bildanalyse“ ist das Ergebnis der unveränderten 26 Regeln aus `qa/videoanalyse.py` an der gebauten Szene. Die übrigen Befunde
stammen aus den neuen Prüfungen und aus Werkzeugen, die bisher nicht in ein Urteil einflossen.

### 4.2 Zustand der 20 Schritte

| Nr | Schritt | Stand des Moduls | A | B | C | Testseq. | D |
|---|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | vorhanden | bestanden | bestanden | bestanden | bestanden | bestanden |
| 2 | Geschichte analysieren | teilweise | **nicht bestanden** | **nicht bestanden** | **nicht bestanden** | **nicht bestanden** | **nicht bestanden** |
| 3 | Inhalt und Szenen strukturieren | teilweise | bestanden | bestanden | bestanden | bestanden | bestanden |
| 4 | Drehbuch erstellen | teilweise | bestanden | bestanden | bestanden | bestanden | bestanden |
| 5 | Figuren auswaehlen | teilweise | bestanden | bestanden | bestanden | bestanden | bestanden |
| 6 | Figurenpositionen planen | fehlt | nicht vorhanden | nicht vorhanden | **nicht bestanden** | nicht vorhanden | nicht vorhanden |
| 7 | Bewegungen planen | teilweise | bestanden | bestanden | bestanden | bestanden | bestanden |
| 8 | Kamera planen | teilweise | bestanden | mit Hinweisen | bestanden | mit Hinweisen | bestanden |
| 9 | Umgebung und Licht planen | teilweise | bestanden | bestanden | bestanden | bestanden | bestanden |
| 10 | Audio planen | teilweise | bestanden | bestanden | bestanden | bestanden | bestanden |
| 11 | Alle Szenen auf Fehler pruefen | vorhanden | mit Hinweisen | bestanden | mit Hinweisen | bestanden | mit Hinweisen |
| 12 | Animation erstellen | teilweise | **nicht bestanden** | mit Hinweisen | mit Hinweisen | mit Hinweisen | **nicht bestanden** |
| 13 | Audio erstellen und synchronisieren | teilweise | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt |
| 14 | Video rendern | vorhanden | gesperrt | gesperrt | gesperrt | gesperrt | gesperrt |
| 15 | Video analysieren | vorhanden | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt |
| 16 | Fehler korrigieren | teilweise | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt |
| 17 | Erneut pruefen | teilweise | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt |
| 18 | Endabnahme | teilweise | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt | nicht ausgeführt |
| 19 | Export | vorhanden | gesperrt | gesperrt | gesperrt | gesperrt | gesperrt |
| 20 | Produktionsbericht | vorhanden | bestanden | bestanden | bestanden | bestanden | bestanden |

### 4.3 Befunde nach Regel (alle fünf Läufe zusammen)

| Regel | System | Stufe | A | B | C | Testseq. | D | Summe | neu in Auftrag 13? |
|---|---|---|---|---|---|---|---|---|---|
| `geschichte.hauptwort_ungenutzt` | A | Fehler | · | 1 | · | · | 1 | 2 | ja |
| `geschichte.inhalt_ungenutzt` | A | Hinweis | 3 | 4 | 1 | 2 | 2 | 12 | ja |
| `geschichte.ortsangabe` | A | Hinweis | 1 | 2 | · | · | 1 | 4 | ja |
| `geschichte.raumbezug` | A | Fehler | · | · | 2 | · | · | 2 | ja |
| `geschichte.richtung` | A | Fehler | 1 | · | 1 | 1 | 3 | 6 | ja |
| `geschichte.satz_ohne_wirkung` | A | Hinweis | · | 1 | · | 1 | · | 2 | ja |
| `geschichte.zeitangabe` | A | Hinweis | 2 | 1 | 1 | 2 | · | 6 | ja |
| `szene.warnung` | C | Hinweis | 1 | 3 | 4 | 2 | 2 | 12 | vorhandenes Werkzeug, bisher nicht im Urteil |
| `animation.auftritt_fehlt` | D | Hinweis | 1 | · | 1 | · | 1 | 3 | ja |
| `bewegung.richtung` | D | Hinweis | 1 | · | 1 | 1 | · | 3 | ja |
| `bewegung.weg` | D | Fehler | 1 | · | · | · | 1 | 2 | ja |
| `raum.beruehrung` | E | Hinweis | · | · | 2 | · | 1 | 3 | vorhandenes Werkzeug, bisher nicht im Urteil |
| `raum.plaetze` | E | Fehler | · | · | 1 | · | · | 1 | ja |
| `kamera.umgebungssatz` | F | Hinweis | · | 2 | · | 1 | · | 3 | ja |
| `bild.ruck` | D | Hinweis | 2 | · | 7 | · | 1 | 10 | nein – Bildanalyse wie bisher |
| `bild.rutschen` | D | Fehler | 2 | · | · | · | 10 | 12 | nein – Bildanalyse wie bisher |
| `bild.schweben` | D | Hinweis | 1 | · | · | · | 3 | 4 | nein – Bildanalyse wie bisher |
| `bild.tempo` | D | Hinweis | 2 | · | 6 | 1 | · | 9 | nein – Bildanalyse wie bisher |
| `bild.anschnitt_auftritt` | F | Hinweis | · | · | · | · | 1 | 1 | nein – Bildanalyse wie bisher |
| `bild.kopfumriss_auftritt` | F | Hinweis | · | · | · | 2 | 1 | 3 | nein – Bildanalyse wie bisher |
| `bild.kopfumriss_stehend` | F | Fehler | 1 | · | · | · | · | 1 | nein – Bildanalyse wie bisher |
| `bild.randluft` | F | Hinweis | · | · | · | · | 1 | 1 | nein – Bildanalyse wie bisher |
| `bild.schrift_kopf` | F | Hinweis | · | · | 1 | · | 1 | 2 | nein – Bildanalyse wie bisher |
| `bild.kontakt_ton_fehlt_rand` | H | Hinweis | 1 | · | · | · | · | 1 | nein – Bildanalyse wie bisher |

Zusammen 105 Befunde: 44 aus der bisherigen Bildanalyse, 61 aus den neuen Prüfungen und aus Werkzeugen, die bisher in kein Urteil einflossen.

### 4.4 Soll und Ist der Fortbewegungen

| Geschichte | Figur | Bewegung | Richtung geplant (Herkunft) | Richtung gebaut | Weg gebaut | natürlicher Weg | Anteil | frei bis Bühnenrand | Urteil |
|---|---|---|---|---|---|---|---|---|---|
| A | kind | gehen | rechts (annahme) | links | 1,36 m | 1,36 m | 100% | 2,90 m | richtung (Hinweis) |
| A | kind | rennen | links (annahme) | links | 0,34 m | 2,80 m | 12% | 0,34 m | weg (Fehler) |
| B | kind | gehen | rechts (annahme) | rechts | 0,81 m | 0,81 m | 100% | 3,00 m | in Ordnung |
| C | kind | gehen | rechts (annahme) | links | 0,81 m | 0,81 m | 100% | 3,00 m | richtung (Hinweis) |
| C | krampus | bewegen | links (annahme) | links | 0,94 m | 1,00 m | 94% | 2,62 m | in Ordnung |
| Testseq. | kind | gehen | rechts (annahme) | links | 1,09 m | 1,09 m | 100% | 3,14 m | richtung (Hinweis) |
| Testseq. | krampus | bewegen | links (annahme) | links | 1,00 m | 1,00 m | 100% | 2,60 m | in Ordnung |
| D | kind | rennen | links (annahme) | links | 1,70 m | 5,60 m | 30% | 1,70 m | weg (Fehler) |

### 4.5 Herkunft der Entscheidungen und Textabdeckung

| Geschichte | Entscheidungen | aus dem Text | Annahme | Stil | Regel | Vorgabe | Korrektur | Inhaltswörter | mit Wirkung | Abdeckung |
|---|---|---|---|---|---|---|---|---|---|---|
| A – Rennen | 29 | 11 | 5 | 4 | 8 | 0 | 1 | 16 | 10 | 62% |
| B – Wetter und Umgebung | 23 | 5 | 4 | 4 | 8 | 0 | 2 | 21 | 9 | 43% |
| C – Zwei Monster | 34 | 15 | 5 | 4 | 8 | 0 | 2 | 16 | 15 | 94% |
| Testsequenz aus Auftrag 11 | 29 | 10 | 6 | 4 | 8 | 0 | 1 | 15 | 12 | 80% |
| D – Beispielsätze des Auftrags | 16 | 3 | 6 | 2 | 4 | 0 | 1 | 10 | 5 | 50% |

**Lesehilfe:** „Annahme“ heißt: Das stand nicht im Text. In allen fünf Geschichten ist jede Bewegungsrichtung eine Annahme.
„Abdeckung“ ist der Anteil der Inhaltswörter, die irgendeine Entscheidung ausgelöst haben – eine Untergrenze für Auslassungen,
kein Maß für Verständnis.

### 4.6 Die Beispielsätze aus dem Master-Auftrag

*„Der Krampus trat hinter dem Haus hervor. Das Kind bemerkte ihn und rannte panisch nach links davon.“*

| Was das Studio verstehen soll | Was die heutige Textanalyse daraus macht |
|---|---|
| Der Krampus kommt hinter dem Haus hervor | Krampus erkannt. „trat“, „hinter dem Haus“, „hervor“ ohne Wirkung. Er wird eingeblendet |
| Das Kind bemerkt ihn erst danach | „Kind“ ist kein Name und wird nicht als Figur erkannt (die Hauptfigur wird ersatzweise genommen). „bemerkte“ ohne Wirkung |
| Das Kind reagiert mit Angst | „panisch“ steht auf keiner Liste – kein Ausdruck |
| Die Fluchtrichtung ist links | „nach links“ wird nicht gelesen. Die Figur rennt trotzdem nach links, weil die Analyse **jede** Figur nach links rennen lässt, sobald ein Monster da ist. Mit „nach rechts“ im Text liefe sie ebenfalls nach links |
| Getrennte Positionen | fester Platz je Schauplatz; Abstand 1,2 m, die Kästen überdecken sich zu 46 % (Hinweis) |
| Die Kamera zeigt Begegnung und Flucht | gebaut; die Flucht schafft 1,70 m von 5,60 m (30 %) – Fehler |

Die Lückenprüfung meldet „hervor“, „links“, „davon“ und „Kind“ als Fehler, „hinter dem Haus“ als Hinweis. Abdeckung: 5 von 10.
**Diese zwei Sätze sind der Maßstab für Arbeitspaket 2.**

---

## 5. Baut die neue Steuerung dasselbe wie die alte Kette?

Ja, nachgewiesen auf drei Wegen:

1. **Plan.** Der Adapter übersetzt Drehbuch und Plan ins Modell und zurück. Für alle sechs vorhandenen Projekte ist das Ergebnis
   identisch mit dem Original (Inhalt und Reihenfolge der Felder). In jedem Lauf prüft die Steuerung das erneut und bricht ab, wenn
   es nicht stimmt.
2. **Gebaute Szene.** Für die Geschichten A, B und C ist die Bildanalyse der neuen Steuerung gleich der eingecheckten Bildanalyse
   der alten Kette – jeder einzelne Fund. Der Test `qa/kern_lauf_test.py` wiederholt das für A und C bei jedem Testlauf.
3. **Gegenprobe heute.** Ich habe die alte Kette auf **Kopien** von zwei Projekten (Testsequenz und Geschichte A) im
   Arbeitsverzeichnis neu ausgeführt: Ihre Bildanalyse-Datei ist Byte für Byte gleich der der neuen Steuerung.
   Die Testsequenz zeigt dabei heute 0 Fehler und 3 Hinweise statt 0 und 1 in der eingecheckten Datei aus Auftrag 11: Seit
   Auftrag 12 gelten die strengeren Regeln, und die Selbstkorrektur behebt den Bommel-Anschnitt. Die eingecheckte Datei ist nicht verändert.

---

## 6. Tests

### 6.1 Alle Tests

`python qa/alle_tests.py` – einmal vor jeder Änderung als Basis (371 von 372 Testfällen bestanden) und dreimal nach dem Abschluss. Die Tabelle
zeigt den letzten Lauf:

| Schritt | Art | Ergebnis | Dauer |
|---|---|---|---|
| 05 Szenenpruefung, 30 eingebaute Fehler | test | 30 von 30 | 30,8 s |
| 09 Figuren, Mimik, Gesten, Fingerabdruecke | test | 26 von 26 | 11,7 s |
| 14 Gangarten (alt unveraendert, neu mit Grenzen) | test | 33 von 33 | 3,5 s |
| 15 Schauplatz-Fingerabdruecke berechnen | berechnung | 20 Fingerabdruecke geschrieben | 5,6 s |
| Umgebung unveraendert (aktuell gegen feste Vergleichswerte) | test | 25 von 25 | 0,0 s |
| 17 Kopfumriss an echten Figuren (Auftrag 12) | test | 25 von 25 | 28,2 s |
| A10-Demo: alter Weg Geschichte -> Storyboard unveraendert | test | 17 von 17 | 283,8 s |
| Pruefwerkzeuge | test | 80 von 80 | 5,3 s |
| Kameramessung an Clips mit bekannter Kamera (Auftrag 12) | test | 21 von 22 | 74,0 s |
| Figurenabstand und Kamera-Abgleich (Auftrag 12) | test | 19 von 19 | 0,7 s |
| Stilbibliothek | test | 18 von 18 | 0,5 s |
| Automatik (Geschichte -> Plan) | test | 27 von 27 | 0,0 s |
| Selbstkorrektur | test | 29 von 29 | 0,0 s |
| Produktionskette (Bausteine) | test | 18 von 18 | 0,1 s |
| Stilprofile = Messdaten | test | 3 von 3 | 0,2 s |
| Kern: Fundament – Modell, Register, Adapter, Tore (Auftrag 13) | test | 115 von 115 | 0,1 s |
| Kern: Steuerung mit echtem Bau, Geschichten A und C (Auftrag 13) | test | 25 von 25 | 308,8 s |
| Testinventar | auswertung | TESTINVENTAR 513 Faelle, 259 Regeln, 108 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | 0,2 s |
| Qualitaetsmatrix (Verweise auf Testfaelle pruefen) | auswertung | 14 Kriterien: 3 mit drei Tests fuer die ganze Definition, 8 fuer einen Teil, 2 unvollstaendig, 1 ohne Test | 0,0 s |

**511 von 512 Testfällen bestanden, in 16 Testschritten.** Der eine nicht bestandene Fall ist unverändert der bekannte Grenzfall `nah_krampus` der Kameramessung
aus Auftrag 12 (ein gehendes Monster füllt das Bild). Das Testinventar zählt 513 Fälle (512 bestanden), 259 verschiedene geprüfte Regeln oder Mechanismen, 108 verschiedene Fehlerarten.
**Wiederholbarkeit:** Nach dem Abschluss habe ich alle Tests dreimal vollständig ausgeführt, jedes Mal mit 511 von 512. Lauf 3 lief auf dem eingecheckten Stand `f2e88a6`. Lauf 2 und Lauf 3 liefern für jeden der 513 Testfälle dasselbe Ergebnis, und 16 von 16 Protokolldateien sind Byte für Byte gleich (`qa/berichte/reproduzierbarkeit.md`). Während Lauf 2 habe ich die Auswertung der Qualitätsmatrix strenger gemacht – kein Test, kein geprüfter Code. Deshalb unterscheidet sich zwischen Lauf 1 und Lauf 2 die Auswertungszeile der Matrix; die 513 Testfälle und die 16 Protokolldateien waren auch dort gleich.

### 6.2 Die neuen Tests

| Skript | Fälle | Was sie prüfen |
|---|---|---|
| `qa/kern_selbsttest.py` | 115 | Modell und Register (19), Adapter an allen vorhandenen Projekten (17), Lückenprüfung (19), Planprüfung (11), Soll-Ist mit künstlicher Vermessung (20), Befunde und Urteil (11), Protokoll und Steuerung (15), Regelverzeichnis (3) |
| `qa/kern_lauf_test.py` | 25 | Echte Läufe mit Bau in Blender für A und C in einen temporären Ordner: gleichwertig zur alten Kette; die bekannten Fehler stehen als Befunde im Protokoll; Sperren greifen; nichts gerendert; Projektordner unverändert; Fingerabdrücke unverändert; zwei Läufe liefern dieselben Befunde und Byte für Byte dieselbe Vermessung; zwei Negativfälle |

Nach Art: 67 × muss einen Fehler erkennen · 26 × darf nichts melden (auch Grenzfälle) · 16 × Berechnung richtig · 16 × Daten stimmen · 13 × Bestehendes unverändert · 2 × Funktion vorhanden.

Je Regel gibt es, wo es eine Schwelle gibt, drei Fälle: einen, in dem sie melden muss, einen, in dem sie schweigen muss, und
einen an der Schwelle. Zwei Tests prüfen die Tests: Jede Regel, die ein Modul des Kerns melden kann, steht im Regelverzeichnis; und
jede eigene Regel des Verzeichnisses wurde im Testlauf mindestens einmal wirklich ausgelöst.

### 6.3 Qualitätsmatrix

Von 14 Kriterien haben 11 alle drei Testfälle; bei 3 davon decken sie die ganze Definition, bei 8 nur einen Teil. Bei 2 fehlen Testfälle, 1 hat keinen. Die ganze Definition decken die Tests bei: Drehbuchqualität, Figurenkontinuität, Selbstkorrektur. Unvollständig: Umgebungsqualität (positiver Test fehlt); Beleuchtung (Grenzfall fehlt); Renderqualität (alle drei Tests fehlen).
Ein vorhandener, bestandener Testfall heißt nicht, dass ein Film das Kriterium erfüllt.

---

## 7. Produktionssperren – Nachweise

| Sperre | Nachweis |
|---|---|
| keine Änderung von v1 und v2 | MD5 `862bd57113518069f8f925c18beeab17`, `f411208ea484db369a940815b56b57d9` – wie in den Berichten 13 und 14 |
| Testsequenzen aus Auftrag 11 unverändert | MD5 `64bedcae63e55a510082a388b5903154`, `cbeda87abb8403f5a5aea0b28db34fa6` |
| Figuren, Outfits, Gesichter, Monster unverändert | Fingerabdruck-Tests bestanden (26 von 26); in den echten Läufen kein Befund `figur.fingerabdruck` |
| Schauplätze in den Stufen `True`, `voll`, `deutlich` unverändert | 15 Fingerabdrücke gleich den festen Vergleichswerten (25 von 25) |
| Regie-Standard unverändert | `OPTIONEN_A10` ist weiter der Standard von `baue_szene()`; die Demo aus Auftrag 10 entsteht unverändert (17 von 17). Die neue Steuerung baut wie die alte Kette mit `OPTIONEN_A11` |
| Stilbibliothek unverändert | Stil-Tests bestanden (18 von 18, 3 von 3) |
| Referenzbereiche der Endabnahme | `qa/referenzbereiche.json` nicht angefasst |
| Probe-Umgebungen nicht übernommen | die Stufe `probe12` ist in der Kette und in der neuen Steuerung nicht wählbar |
| kein Film, keine Freigabe | in diesem Auftrag wurde **kein einziges Bild gerendert**; Rendern und Export stehen in jedem Protokoll auf „gesperrt“ |
| Projektordner | die neue Steuerung schreibt nur nach `ausgabe/kern/`; der Test vergleicht die Prüfsummen aller anderen Dateien vor und nach dem Lauf |
| `studio/` außerhalb von `studio/kern/` | laut `git diff` keine Änderung |

---

## 8. Eigene Fehler und Korrekturen in diesem Auftrag

Alle vor dem Abschluss gefunden; keiner hat ein eingechecktes Ergebnis verfälscht.

| Nr. | Was | Wie gefunden | Korrektur |
|---|---|---|---|
| 1 | Die Lückenprüfung ließ Geschichte B zunächst mit Hinweisen bestehen, obwohl „Nebel“ ohne Wirkung blieb | Durchsicht der Ergebnisse der ersten Läufe | Neue **allgemeine** Regel: ein Hauptwort außerhalb einer Ortsangabe ohne Wirkung ist ein Fehler. Sie nennt kein Wort; sie trifft auch „Kind“ in den Beispielsätzen. Offen gesagt: Die Regel entstand, nachdem ich das Ergebnis von B gesehen hatte. Geprüft ist sie an eigenen Sätzen (auch an einem Fall, den sie nicht erkennt: Hauptwort am Satzanfang) |
| 2 | Die Steuerung meldete für Rendern und Export „nicht ausgeführt – der Lauf endet nach Schritt 12“ statt „gesperrt“ | erster Lauf | Reihenfolge der Bedingungen geändert; Test ergänzt |
| 3 | Korrekturen der Selbstkorrektur sollten in den Einstellungen des Modells stehen – das hätte den verlustfreien Adapter gebrochen | vor dem ersten Lauf, beim Lesen des eigenen Codes | eigener Abschnitt `korrekturen`, Eintrag im Register mit Herkunft „korrektur“ |
| 4 | Befundtexte der Bildanalyse lauteten „rutschen: rutschen“ | Durchsicht des ersten Berichts | Text aus Grund und Messwerten gebildet |
| 5 | Drei Tests der Steuerung nahmen an, ein Lauf könne heute „technisch bestanden“ enden | Selbsttest: 111 von 114 | Die Annahme war falsch, nicht der Code: Solange das Modul für Schritt 6 fehlt, ist jedes Urteil höchstens „unvollständig“. Die Tests prüfen jetzt beides – eine Ausbaustufe, in der es alle Module gibt, und die heutige Tabelle. Ich habe keinen Test abgeschwächt |
| 6 | Erste Formulierung „die Figur bewegt die Beine fast auf der Stelle“ auch bei 30 % des Wegs | Durchsicht | Text sagt jetzt, was gemessen ist |
| 7 | Qualitätsmatrix: drei Verweise waren zu schwach (ein Logiktest als Beleg für Renderqualität, eine Gegenprobe als Beleg für sichtbare Umgebung) | eigene Durchsicht | Verweise entfernt; Renderqualität steht jetzt ohne Test da, Umgebungsqualität mit unvollständigen Tests |
| 8 | Die Auswertung der Qualitätsmatrix nannte ein Kriterium „vollständig belegt“, sobald drei Testfälle vorhanden waren – auch wenn sie nur einen Teil der Definition prüfen (Audioqualität: getestet ist, ob Geräusche vorhanden sind, nicht Lautheit oder Pegel) | Gegenlesen des fertigen Masterplans | Neues Pflichtfeld „decken die Tests die ganze Definition?“ mit Begründung je Kriterium; vier Stände statt drei. Aus „11 vollständig belegt“ wurde „3 ganz, 8 zum Teil“ |
| 9 | Im Entwurf der Bestandsaufnahme standen zwei falsche Zählungen der Wortlisten (14 statt 12 Ausdrücke, 14 statt 11 Monster-Handlungen) | Nachzählen gegen den Code vor dem Einchecken der Dokumente | korrigiert; die Zahlen kommen jetzt aus `studio/geschichte.py` selbst |

---

## 9. Grenzen dessen, was gebaut wurde

1. **Nichts ist behoben.** Rennen auf der Stelle, zwei Monster auf einem Platz, überlesener Text: alles noch da. Neu ist, dass ein
   Lauf sie mit Ursache meldet und das Rendern sperrt.
2. **Die Lückenprüfung beweist kein Verständnis.** Sie findet, was übergangen wurde. Ein Wort gilt als belegt, sobald es irgendeine
   Entscheidung ausgelöst hat – „Mauer“ zählt für die Ortswahl „Gasse“, obwohl „auf die Mauer“ das Ziel einer Bewegung ist.
   Verben erkennt sie ohne Grammatik nicht sicher: „zog“, „grollte“, „bemerkte“ sind nur Hinweise.
3. **Die Schritte 13–19 fehlen in der Steuerung.** Ton mischen, Rendern, Videoanalyse, Endabnahme, Export kann nur die alte Kette.
4. **Schritt 6 ist nur eine Prüfung.** Eine Stellprobe gibt es nicht.
5. **Schwellen sind gesetzt, nicht kalibriert:** 50 % und 80 % beim Weg, 20 % beim Kameratempo, 50 % bei der Sichtbarkeit.
6. **Die Soll-Ist-Prüfung arbeitet an der Vermessung, nicht am Bild.** Was die Vermessung nicht erfasst (Verdeckung durch Kulisse,
   Wirkung von Licht), sieht sie nicht.
7. **Die Selbstkorrektur ist unverändert:** Sie korrigiert nur den Bildausschnitt. Die Ursache im Befund nutzt noch niemand.
8. **Fünf kurze Geschichten.** Für alles andere ist nichts bewiesen.
9. **Kein Bild, kein Ton, kein Mensch.** Dieser Auftrag hat nichts gerendert. Alle Aussagen über das Bild stammen aus der Geometrie
   der gebauten Szene.

---

## 10. Offene Aufgaben

- Deine Entscheidungen V21–V25 (neu) sowie V1–V11 und V14–V20 (unverändert offen); zu V12 und V13 deine Bestätigung.
- Arbeitspaket 2 (Geschichtenverständnis) – beginnt erst nach deiner Rückmeldung.
- Selbsttest für `qa/bildfolge_pruefen.py`, Negativtests für Lautheit und Spitzenpegel (eingeplant in den Arbeitspaketen 7 und 8).
- Die bekannten Fehler der Kette aus Auftrag 12 – sie werden in den Arbeitspaketen 2 bis 6 an ihrer Ursache behoben.
