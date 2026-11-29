# Gesamtzusammenfassung Master-Auftrag 13 – zum Prüfen durch eine andere KI

**Projekt:** Animationsstudio für kurze Grusel-Videos im Papierpuppen-Stil (Blender 5.2, ohne Grafikkarte, Python-Werkzeuge).
Repository `alikadhim0209-bot/warum-du-so-denkst-videos`, Ordner `animationsstudio/`, Zweig `ccr-228fa3e2-1dl3xu`.
**Master-Auftrag 13:** das ganze Studio planen (Ziel: Geschichte eingeben → fertiges Horror-Animationsvideo), den Bestand ehrlich
aufnehmen, einen Fahrplan aufstellen und mit dem ersten zusammenhängenden Arbeitspaket beginnen – innerhalb der Produktionssperren.
**Stand:** 29.11.2026. Ausführlich: `docs/15_MASTERPLAN_ANIMATIONSSTUDIO.md`, `docs/15_BESTANDSAUFNAHME_UND_ARCHITEKTUR.md`,
`docs/15_ENTWICKLUNGSFAHRPLAN.md`, `docs/15_UMSETZUNGSBERICHT.md`.

**Bitte beim Prüfen beachten:** Alle Zahlen stammen aus Testprotokollen und Läufen im Repository. **In diesem Auftrag wurde kein
einziges Bild gerendert.** Alle Aussagen über das Bild stammen aus der Vermessung der gebauten Szene (Geometrie), nicht aus
Bildpunkten. Kein Mensch hat etwas angesehen oder angehört; Ton kann ich (die KI, die gearbeitet hat) nicht hören.

---

## 1. Auf einen Blick

| Verlangt (Abschnitt 12 des Auftrags) | Ergebnis |
|---|---|
| 1. Repository und Stand prüfen | Code der Kette Zeile für Zeile gelesen; alle Tests vor jeder Änderung ausgeführt: 371 von 372 Testfällen bestanden (wie Ende Auftrag 12) |
| 2. Vollständige Zielarchitektur | neun Systeme A–I und ein Fundament Q um ein gemeinsames Datenmodell; Abschnitt 3 |
| 3. Bestandsaufnahme aller Module | 30 Zeilen in sechs Spalten; Abschnitt 4 |
| 4. Fehlende Funktionen und Abhängigkeiten | Abschnitte 4 und 7 |
| 5. Entwicklungsfahrplan | zehn Arbeitspakete in sieben Phasen (eine achte ergänzt); Abschnitt 7 |
| 6. Erstes Arbeitspaket bestimmen | **Fundament** (Phase 1): Datenmodell, Entscheidungsregister, Befunde, Protokoll, Steuerung |
| 7. Mit der Umsetzung beginnen | umgesetzt: 2 473 Zeilen in einem getrennten Entwicklungsbereich; Abschnitt 5 |
| 8. Tests ausführen | **511 von 512 Testfällen bestanden, in 16 Testschritten**; davon 140 neue, alle bestanden; Abschnitt 6 |
| 9. Fortschritt und Offenes dokumentieren | Abschnitte 8–11 |

**Das Wichtigste in fünf Sätzen.** Das Studio ist an den Rändern stark (Figuren, Kamera-Rig, Gang, Messwerkzeuge) und in der Mitte
schwach: Drei kleine Module mit zusammen 613 Zeilen machen aus der Geschichte alle Entscheidungen – über Wortlisten, eine
Kamera-Quote und feste Plätze. Zwischen den Modulen stand bisher nirgends, was entschieden wurde und ob es aus der Geschichte
stammt; deshalb konnte ein Modul das andere still überschreiben, und die alte Kette meldete „ok“ und „fertig“, während die Prüfung
durchfiel. Dieser Auftrag hat das Rückgrat gebaut, das das verhindert: ein Modell, ein Register aller Entscheidungen mit Herkunft,
ein Befundformat, ein berechnetes Urteil. **Behoben ist damit noch keiner der Fehler aus Auftrag 12** – sie werden jetzt aber vor
dem Rendern mit ihrer Ursache gemeldet, und das Rendern ist gesperrt, solange einer offen ist. Bis zu einem Studio, das
verschiedene Geschichten zuverlässig verfilmt, schätze ich 19 bis 26 weitere Arbeitsaufträge dieser Größe; die Schätzung ist unsicher.

---

## 2. Tatsächlicher Projektstand

- **Umfang Ende Auftrag 12:** rund 14 900 Zeilen Python; 5 Schauplätze, 1 Hauptfigur (5 Outfits, 14 Gesichtsausdrücke), 3 Monster,
  14 Bewegungen der Hauptfigur, 25 Monster-Gesten, 16 berechnete Geräusche, 1 Erzählstimme.
- **Gerendert bisher:** zwei 30-s-Filme (v1, v2) und Testsequenzen bis 15 s. Kein Film in Ziellänge.
- **Was trägt:** Figuren und Monster mit geprüfter Identität (Fingerabdrücke), Kamera-Rig (gebautes Push-in-Tempo auf 0,1 %/s
  genau wie geplant), Gehen mit Anlauf und Schlussschritt (Rutschen ≤ 0,3 cm), Vermessung jedes Bildes, 26 Regeln der Bildanalyse,
  Schritt-Töne am gemessenen Fußkontakt, Selbstkorrektur des Bildausschnitts ohne Pendeln.
- **Was nicht trägt** (im Code nachgelesen, in fünf Läufen gemessen):

| Stelle | Befund |
|---|---|
| Textanalyse `studio/geschichte.py` | Wortlisten. Liest keine Richtung, keinen Raumbezug, keine Zeitfolge, keine Verneinung, keine Absicht. Kennt eine Hauptfigur. In fünf Geschichten haben 43–94 % der Inhaltswörter eine Wirkung. **Jede** Bewegungsrichtung ist eine Annahme |
| Kameraplanung `studio/planung.py` | Die Kamerabewegung wird nach einer Quote verteilt, nicht nach dem Inhalt des Satzes. Ziel ist immer eine Figur |
| Regie `studio/regie.py` | Stellt jedes Monster auf denselben Platz. Dreht Gehrichtungen um, wenn kein Platz ist – ohne Vermerk (in 3 von 5 Läufen). Kürzt Wege am Bühnenrand, die Beine laufen weiter |
| Alte Kette `skripte/13` | Protokolliert jeden Schritt als „ok“, endet mit „fertig“, verwirft die Hinweise der Szenenprüfung (12 in fünf Läufen) |
| Menschliche Abnahme | fehlt ganz. Kein Bild und kein Ton wurde je von einem Menschen abgenommen |

- **Neu gefunden in diesem Auftrag:** (N1) „ok“ und „fertig“ unabhängig vom Ergebnis. (N2) verworfene Hinweise der Szenenprüfung.
  (N3) Regie und Szenenprüfung widersprechen sich: Füße in der Totale bei 87–97 % der Bildhöhe, die eigene Regel erlaubt 78 %.
  (N4) Flimmergefahr: Teile zweier Monster und Nebel/Regen in gleicher Tiefe. (N5) still umgedrehte Gehrichtung. (N6) messbare
  Ursache des Rennens auf der Stelle (Start 0,34 m vor dem Bühnenrand). (N7) `qa/bildfolge_pruefen.py` hat keinen Selbsttest;
  Lautheit und Pegel haben keinen Negativtest. (N8) kein Werkzeug zur Grammatikanalyse installiert. (N9) die Beispielsätze des
  Auftrags werden zur Hälfte verstanden.

---

## 3. Vollständige Zielarchitektur

**Grundsätze:** (1) Ein Modell für den ganzen Film. (2) Jede Entscheidung hat Modul, Grund und Herkunft; was aus dem Text stammt,
ist geschützt. (3) Jede Übergabe zwischen Modulen wird gemessen. (4) Das Urteil wird berechnet; „fertig“ sagt ein Mensch.
(5) Entscheiden und Ausführen sind getrennt. (6) Bestehendes bleibt, bis es ersetzt ist.

```
                 ┌──────────── Q Fundament: Modell film/2 · Entscheidungsregister · Befunde · Protokoll · Steuerung · Tore ────────────┐
 Geschichte ─► A Verständnis ─► B Drehbuch/Regie ─► C Figuren ─► E Raum ─► D Animation ─► F Kamera ─► G Umgebung/Licht ─► H Ton ─► I Render ─► Video
                 └──────── nach jedem Schritt ein Tor; Befunde gehen mit Ursache an das verursachende System zurück ─────────────────┘
```

| System | Aufgabe | Abschnitt im Modell | Stand heute |
|---|---|---|---|
| A Geschichte | verstehen: wer, was, wo, wohin, wann, warum; Verneinung, Absicht, Dialog, Wetter | `quelle`, `verstaendnis` | Wortlisten |
| B Drehbuch und Regie | Szenen, Einstellungen, Abläufe, Übergänge | `szenen`, `beats`, `einstellungen` | eine Einstellung je Satz, sechs Regeln |
| C Figuren und Monster | Figuren mit geprüfter Identität | `figuren` | 1 Hauptfigur, 3 Monster – zuverlässig, Umfang klein |
| D Animation | Bewegung mit Anfang, Hauptteil, Abschluss, Übergang | `bewegungen` | Gehen gut; Rennen fehlerhaft; vieles fehlt |
| E Raum | Position, Tiefe, Blickrichtung jeder Figur über die Zeit | `stellprobe` | **fehlt** |
| F Kamera und Film | zeigen, was wichtig ist | `einstellungen` | Rig vollständig, Planung einfach |
| G Umgebung und Licht | Wetter und Effekte als Ereignisse, Lichtplan | `umgebung`, `licht` | Bausteine gut, Planung fehlt |
| H Ton | Sprache, Geräusche, Musik, Stille; synchron am Ereignis | `ton` | Schritt-Töne gut; sonst einfach; nie gehört |
| I Rendern und Export | 1080 × 1920, 30 Bilder/s, H.264, Stereo 48 kHz | Ausgabe | vorhanden; 4,4–8,8 s je Bild |
| Q Fundament | Modell, Register, Befunde, Protokoll, Steuerung, Korrektur nach Ursache | `entscheidungen`, `ist`, `befunde` | **Schritte 1–12 und 20 umgesetzt** |

**Pipeline:** die 20 Schritte aus dem Auftrag, als Tabelle in `studio/kern/steuerung.py`. Jeder Schritt hat einen Zustand aus
einer festen Liste (bestanden · bestanden mit Hinweisen · nicht bestanden · nicht ausgeführt · nicht vorhanden · gesperrt) und
daneben den Stand seines Moduls. Harte Tore halten abhängige Schritte an; nach weichen läuft die Kette weiter, um alle Befunde zu
sammeln. **Rendern und Export sind gesperrt, solange ein Fehler offen ist** – und unabhängig davon bis zu deiner Freigabe.
Gesamturteil, berechnet: „nicht bestanden“ · „unvollständig“ · „technisch bestanden – menschliche Abnahme ausstehend“. Mehr kann
ein Programm nicht melden.

**Qualität an drei Zeitpunkten:** vor dem Bau (Sekunden, ohne Blender) · nach dem Bau, vor dem Rendern (rund eine Minute je Szene)
· nach dem Rendern. Dazu die Sicht- und Hörprüfung durch einen Menschen als eigener Schritt.

**Qualitätsmatrix:** 14 Kriterien, je mit Definition, Messmethode, Grenze, positivem, negativem und Grenzfall-Test und Nachweis –
maschinenlesbar in `qa/qualitaetsmatrix.json`. Ein Skript prüft bei jedem Testlauf, dass jeder genannte Testfall existiert und
besteht. Von 14 Kriterien haben 11 alle drei Testfälle; bei 3 davon decken sie die ganze Definition, bei 8 nur einen Teil. Bei 2 fehlen Testfälle, 1 hat keinen. Die ganze Definition decken die Tests bei: Drehbuchqualität, Figurenkontinuität, Selbstkorrektur.
Unvollständig: Umgebungsqualität (positiver Test fehlt); Beleuchtung (Grenzfall fehlt); Renderqualität (alle drei Tests fehlen). Ein vorhandener, bestandener Testfall heißt nicht, dass ein Film das Kriterium erfüllt.

---

## 4. Vorhandene und fehlende Module

| Kategorie | Module |
|---|---|
| **zuverlässig** (getestet, hält seine Grenzen) | Figur und Outfits · Monster und Mimik · Kamera-Rig · Kulissen-, Material- und Bewegungsbausteine der Umgebung · Szenenprüfung · Vermessung und Bildanalyse · Selbstkorrektur des Bildausschnitts · Figurenabstand (Messwerkzeug) · Kameramessung am Video (mit einer bekannten Grenze) · Drehbuchprüfung auf Baubarkeit · Prüfung der Schritt-Töne · Rendern kurzer Filme · neu: Fundament `studio/kern` und Lückenprüfung |
| **teilweise** | Textanalyse (für das Ziel ungenügend) · Kameraplanung · Bewegungen der Hauptfigur (Gehen gut, Rennen fehlerhaft) · Monsterbewegungen (keine Auftritte) · Schauplätze und Wetter · Lichtstimmungen (keine Planung) · Erzählstimme · Tonmischung · Tonmessungen · Bildfolgeprüfung (ohne Selbsttest) · Endabnahme · alte Kette |
| **fehlerhaft** | Regie bei mehreren Figuren und wenig Platz |
| **fehlt** | Ereignismodell der Geschichte · Raumplanung (Stellprobe) · Interaktion zwischen Figuren · Auftritte und Abgänge · viele Bewegungen (Springen, Fallen, Aufstehen, Schleichen, Drehen, Angreifen, Ausweichen) · Licht- und Wetterplanung · Dialog und Rollenstimmen · Korrektur nach Ursache · Rendern mit Wiederaufsetzen · die Schritte 13–19 in der neuen Steuerung |
| **braucht einen Menschen** | Sichtprüfung · Hörprüfung · Endabnahme – bisher nie erfolgt |

Die vollständige Tabelle (Modul · aktueller Zustand · fehlende Funktionen · Qualitätsprobleme · Zielzustand · Kategorie) steht in
`docs/15_BESTANDSAUFNAHME_UND_ARCHITEKTUR.md`, Abschnitt 3.

---

## 5. Bereits umgesetzte Änderungen (Arbeitspaket 1 – Fundament)

**Neu, alles im getrennten Entwicklungsbereich:**

| Datei | Aufgabe |
|---|---|
| `studio/kern/modell.py` | Datenmodell `film/2`; Entscheidungsregister mit Herkunft (Text, Vorgabe, Annahme, Stil, Regel, Korrektur); Änderungen an Entscheidungen aus Text oder Vorgabe werden abgelehnt; stille Änderungen werden gefunden |
| `studio/kern/befund.py` | ein Befundformat mit Ursache; Verzeichnis von 68 Regeln; berechnetes Urteil; Umsetzer aus den vier alten Formaten |
| `studio/kern/protokoll.py` | sechs feste Zustände, Prüfsummen, Gesamturteil |
| `studio/kern/steuerung.py` | 20 Schritte, Abhängigkeiten, harte und weiche Tore, Sperre für Rendern und Export |
| `studio/kern/altformat.py` | verlustfreier Adapter zu `drehbuch/1` und `plan/1`, damit die unveränderte Regie baut |
| `studio/kern/abdeckung.py` | Prüfung „Ist die Geschichte vollständig verstanden?“: meldet Verneinung, Absicht, Reihenfolge, Richtung, Raumbezug, Hauptwort (Fehler) und Ortsangabe, Zeit, übrige Wörter (Hinweis), die nichts ausgelöst haben |
| `studio/kern/planpruefung.py` | vor dem Bau: Plätze, Auftritte, Kamera zum Inhalt |
| `studio/kern/sollist.py` | nach dem Bau: gebauter Weg, Richtung, Kamera, Sichtbarkeit, Ton gegen den Plan |
| `studio/kern/lauf.py`, `bericht.py` | verbindet die vorhandenen Module mit den Schritten 1–12 und 20; Bericht |
| `skripte/20_steuerung.py`, `skripte/21_bauen_und_messen.py` | Aufruf; Bau und Vermessung in Blender mit der unveränderten Regie, ohne Rendern |
| `qa/kern_selbsttest.py`, `qa/kern_lauf_test.py` | 115 + 25 Testfälle |
| `qa/qualitaetsmatrix.json`, `qa/qualitaetsmatrix_pruefen.py` | Qualitätsmatrix und Kontrolle ihrer Verweise |
| `projekte/test_d_beispielsatz/` | die zwei Beispielsätze aus dem Auftrag als Testgeschichte |

**An bestehenden Dateien geändert:** `qa/testinventar.py`, `qa/alle_tests.py`, `qa/reproduzierbarkeit.py` (neue Tests aufgenommen),
`README.md`, `.gitignore`.
Keine Datei unter `studio/` außerhalb von `studio/kern/`, keine Bibliothek, kein Stil, kein Skript der alten Kette.

**Ergebnis an fünf Geschichten** (`python skripte/20_steuerung.py projekte/<name>`, Schritte 1–12 und 20, ohne Rendern):

| Geschichte | Gesamturteil | Fehler | Hinweise | davon Bildanalyse (alte Regeln) | Bildanalyse = alte Kette? | Schritte nicht bestanden |
|---|---|---|---|---|---|---|
| A – Rennen | **nicht bestanden** | 5 | 15 | 3 Fehler, 6 Hinweise | ja (eingecheckte Datei) | 2, 12 |
| B – Wetter und Umgebung | **nicht bestanden** | 1 | 13 | 0 Fehler, 0 Hinweise | ja (eingecheckte Datei) | 2 |
| C – Zwei Monster | **nicht bestanden** | 4 | 24 | 0 Fehler, 14 Hinweise | ja (eingecheckte Datei) | 2, 6 |
| Testsequenz aus Auftrag 11 | **nicht bestanden** | 1 | 12 | 0 Fehler, 3 Hinweise | ja (alte Kette heute auf einer Kopie) | 2 |
| D – Beispielsätze des Auftrags | **nicht bestanden** | 15 | 15 | 10 Fehler, 8 Hinweise | – (neue Geschichte) | 2, 12 |

Was die neuen Prüfungen melden, was bisher nur ein Mensch am Clip sah:

- **Geschichte A (Rennen):** Fehler `bewegung.weg` – gebauter Weg 0,34 m von 2,80 m natürlichem Weg (12 %), Ursache: Start
  0,34 m vor dem Bühnenrand. Hinweis `bewegung.richtung` – Gehen geplant nach rechts, gebaut nach links. Beides hängt zusammen:
  Die Regie drehte die Gehrichtung wegen des Platzes des Krampus um, der noch gar nicht im Bild war; dadurch stand die Figur am
  Rand, als sie rennen sollte. Fehler `geschichte.richtung` – „davon“ wird nicht gelesen.
- **Geschichte B (Wetter):** Fehler `geschichte.hauptwort_ungenutzt` – „Nebel“ kommt im Film nicht vor. Hinweise: zwei Sätze über
  die Umgebung bekommen eine halbnahe Einstellung auf die Figur; „in der Ferne“, „über das Pflaster“ ohne Wirkung.
- **Geschichte C (zwei Monster):** Fehler `raum.plaetze` schon vor dem Bau – zwei Monster, ein Platz. Fehler
  `geschichte.raumbezug` – „Vor ihm“, „hinter ihm“. Hinweise `raum.beruehrung` für beide Figurenpaare.
- **Beispielsätze des Auftrags:** von zehn Inhaltswörtern haben fünf eine Wirkung. „hervor“, „links“, „davon“, „Kind“ als Fehler
  gemeldet. Die Figur rennt nach links – aus Zufall: Die Analyse lässt jede Figur nach links rennen, sobald ein Monster da ist.

**Baut die neue Steuerung dasselbe wie die alte Kette?** Ja: (1) Der Adapter ist für alle sechs vorhandenen Projekte verlustfrei.
(2) Für A, B und C ist die Bildanalyse der gebauten Szenen gleich der eingecheckten der alten Kette, Fund für Fund. (3) Die alte
Kette, heute auf Kopien zweier Projekte ausgeführt, liefert Byte für Byte dieselbe Bildanalyse-Datei.

---

## 6. Testresultate

`python qa/alle_tests.py`, vollständig ausgeführt vor jeder Änderung (Basis: 371 von 372 Testfällen bestanden) und dreimal nach dem Abschluss.
Die Tabelle zeigt den letzten Lauf:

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

- **511 von 512 Testfällen bestanden, in 16 Testschritten.** Das Testinventar zählt 513 Fälle (512 bestanden), 259 verschiedene geprüfte Regeln oder Mechanismen, 108 verschiedene Fehlerarten (Ende Auftrag 12: 373).
- **Nicht bestanden: 1 Testfall** – unverändert der bekannte, absichtlich gebaute Grenzfall `nah_krampus` der Kameramessung aus
  Auftrag 12 (ein gehendes Monster füllt das Bild und wird als Kamerasprung gemessen).
- **Neu: 140 Testfälle, alle bestanden.** `qa/kern_selbsttest.py` (115, ohne Blender): je Regel ein Fall, in dem
  sie melden muss, einer, in dem sie schweigen muss, und – wo es eine Schwelle gibt – einer an der Schwelle. `qa/kern_lauf_test.py`
  (25, mit echtem Bau in Blender): gleichwertig zur alten Kette, bekannte Fehler als Befunde, Sperren greifen, nichts
  gerendert, Projektordner und Fingerabdrücke unverändert, zwei Läufe mit denselben Befunden und Byte für Byte derselben Vermessung.
- Zwei Tests prüfen die Tests: Jede Regel, die der Kern melden kann, steht im Verzeichnis; jede eigene Regel wurde im Testlauf
  mindestens einmal wirklich ausgelöst.
- **Wiederholbarkeit:** Nach dem Abschluss habe ich alle Tests dreimal vollständig ausgeführt, jedes Mal mit 511 von 512. Lauf 3 lief auf dem eingecheckten Stand `f2e88a6`. Lauf 2 und Lauf 3 liefern für jeden der 513 Testfälle dasselbe Ergebnis, und 16 von 16 Protokolldateien sind Byte für Byte gleich (`qa/berichte/reproduzierbarkeit.md`). Während Lauf 2 habe ich die Auswertung der Qualitätsmatrix strenger gemacht – kein Test, kein geprüfter Code. Deshalb unterscheidet sich zwischen Lauf 1 und Lauf 2 die Auswertungszeile der Matrix; die 513 Testfälle und die 16 Protokolldateien waren auch dort gleich.

**Was die Zahl nicht sagt:** Die neuen Tests belegen, dass das Fundament tut, was es soll. Sie belegen nicht, dass ein Film gut
ist. Die Soll-Ist-Prüfung ist mit künstlicher Vermessung und an zwei echten Geschichten getestet, nicht an Bildern.

---

## 7. Geplante Entwicklungsphasen und Arbeitspakete

| Phase | Arbeitspaket | Inhalt | hängt ab von | Aufwand (Schätzung) |
|---|---|---|---|---|
| 1 Fundament | **AP 1** | Modell, Register, Befunde, Protokoll, Steuerung 1–12 | – | **erledigt** |
| 2 Geschichtenverarbeitung | AP 2 | Ereignismodell: Satzbau, Bezüge, Raum, Richtung, Zeit, Ursache, Verneinung, Absicht, Wetter, Dialog, mehrere Menschen | AP 1 | 2–3 |
| 3 Figuren und Animation | AP 3 | Raum und Stellprobe: Platz je Figur über die Zeit, Körperbreite, Auftrittsorte, mitlaufende Bühne | AP 1, 2 | 2 |
| | AP 4 | Bewegungsbaukasten: Rennen mit Anlauf und Schluss, Auftritte, Drehen, Schleichen, Fallen, Aufstehen, Verfolgen/Fliehen, Übergangsgraph | AP 1 (Interaktion: AP 3) | 3–4 |
| | AP 9 | Figurenbibliothek: weitere Menschen und Monster | AP 4 | 2–4 |
| 4 Kamera und Inszenierung | AP 5 | Regie und Kamera aus Ereignissen: Ziel Figur/Umgebung/Gegenstand, Bewegung aus der Bedeutung, Kontinuität | AP 2, 3, 4 | 2–3 |
| | AP 6 | Umgebung und Licht: Wetter als Ereignisse, Lichtplan, weitere Schauplätze | AP 2 | 2 |
| 5 Ton | AP 7 | Tonereignisse aus dem Ereignismodell, Dialog, Musik, Mischung, Hörprüfung als Schritt | AP 2, 4 | 2–3 |
| 6 Vollständige Pipeline | AP 8 | Schritte 13–19 in die Steuerung, Korrektur nach Ursache, Rendern mit Wiederaufsetzen, Ablösung der alten Kette | AP 3–7 | 2 |
| 7 Produktionsreife | AP 10 | zwölf und mehr Geschichten, lange Filme, Regression, Kalibrierung, Endabnahme | AP 8, 9 | 2–3 |
| 8 Menschliche Abnahme (ergänzt) | begleitet AP 3–10 | Sicht- und Hörprüfung mit Protokoll, ab dem ersten Clip | – | deine Zeit |

**Nächstes zusammenhängendes Arbeitspaket: AP 2 – Geschichtenverständnis.** Alles Weitere liest, was dort verstanden wurde.
Erster Schritt: drei Verfahren (eigene Regeln, Satzbau-Modell, großes Sprachmodell) an denselben zwölf Geschichten mit von Hand
geschriebenen Ereignislisten vergleichen und dir Trefferquote, Kosten und Wiederholbarkeit vorlegen. Maßstab sind unter anderem
die zwei Beispielsätze aus dem Auftrag. **Ich beginne damit nicht vor deiner Rückmeldung.**

Danach AP 3 und AP 4: Sie beheben an der Ursache die drei großen Fehler aus Auftrag 12 (Rennen auf der Stelle, zwei Monster auf
einem Platz, umgedrehte Richtung).

---

## 8. Geschätzter Entwicklungsaufwand – mit Unsicherheiten

**Einheit:** ein Durchgang = ein Arbeitsauftrag in der Größe der Aufträge 11 bis 13.

| | Schätzung |
|---|---|
| AP 2–10 zusammen | **19–26 Durchgänge** |
| bis zu den ersten überzeugenden Probeclips (AP 2, 3, 4) | 7–9 Durchgänge |
| Rechenzeit für einen Film von 175 s | 6,5–13 Stunden je Rendering (aus gemessenen 4,4–8,8 s je Bild hochgerechnet) |

**Das alles sind Schätzungen, keine Messungen.** Was sie am stärksten verschieben kann:

1. **Das Verfahren für das Textverständnis.** Für AP 2 allein reicht die Spanne von 2 bis 5 Durchgängen.
2. **Die Sichtprüfung.** Bisher hat niemand ein Bild beurteilt. Überzeugt ein Clip nicht, obwohl alle Messwerte stimmen, kommen
   Schleifen dazu, die sich heute nicht beziffern lassen.
3. **Die Hörprüfung.** Fällt sie schlecht aus, braucht der Ton andere Klangquellen.
4. **Die Grenzen der Papierpuppe** (nur Seitenansicht): Fallen, Aufstehen, Drehen können eine Erweiterung der Figuren verlangen.
5. **Der Umfang der Figurenbibliothek** – eine Frage der Wünsche.
6. **Die Rechenzeit ohne Grafikkarte.**

---

## 9. Erkannte technische Risiken

| Nr. | Risiko | Bedeutung |
|---|---|---|
| R1 | Textverständnis ohne Grammatikwerkzeug: Wortlisten reichen nachweislich nicht; in dieser Umgebung ist kein Werkzeug installiert; ein großes Sprachmodell wäre nicht Wort für Wort wiederholbar | hoch – alles Weitere hängt davon ab |
| R2 | Rendern ohne Grafikkarte; die Arbeitsumgebung wird nach Untätigkeit zurückgesetzt | hoch für lange Filme |
| R3 | Kein Mensch in der Schleife: Messwerte belegen Fehlerfreiheit, nicht Wirkung | hoch |
| R4 | Papierpuppe nur in Seitenansicht | mittel – begrenzt den Bewegungsbaukasten |
| R5 | Bühne von ±2,3 m im Hochformat: Flucht und Verfolgung passen nicht hinein | hoch für Geschichte A |
| R6 | Widersprüchliche eigene Regeln (N3); Referenzbereiche vom alten Messverfahren | mittel |
| R7 | Zwei Ketten nebeneinander (alt und neu) könnten auseinanderlaufen – ein Test vergleicht sie bei jedem Testlauf | mittel |
| R8 | Ton aus Formeln, eine Stimme | mittel |
| R9 | Fünf kurze Testgeschichten: Verallgemeinerung unbewiesen | hoch |
| R10 | Schwellen der neuen Prüfungen sind gesetzt, nicht kalibriert | niedrig |

---

## 10. Offene Probleme

**Unverändert aus Auftrag 12, nicht behoben:**
1. Rennen ohne Anlauf und Schlussschritt; auf der Stelle, wenn kein Platz ist.
2. Umgedrehte Gehrichtung.
3. Zwei Monster am selben Platz; Abstandsregel ohne Figurenbreite; Figuren berühren sich.
4. Textanalyse überliest Wetterwörter, Richtungen und Raumbezüge.
5. Kameraplanung unterscheidet nicht zwischen Figur und Umgebung.
6. Kameramessung: bildfüllende bewegte Figur wird als Kamerasprung gemessen.
7. Referenzbereiche stammen vom alten Messverfahren.
8. Ton nie von einem Menschen gehört; v1 und v2 behalten ihre Mängel.

**Neu in diesem Auftrag:**
9. Die Schritte 13–19 fehlen in der neuen Steuerung; für ein Video braucht es weiter die alte Kette.
10. Die Lückenprüfung findet Auslassungen, sie beweist kein Verständnis. Ohne Grammatik erkennt sie Verben nicht sicher („zog“,
    „grollte“, „bemerkte“ sind nur Hinweise) und kein Hauptwort am Satzanfang. Ein Wort gilt als belegt, sobald es irgendeine
    Entscheidung ausgelöst hat.
11. Widerspruch zwischen Regie und Szenenprüfung bei den Füßen in der Totale (N3).
12. Flimmergefahr bei Teilen in gleicher Tiefe (N4).
13. Kein Selbsttest für die Bildfolgeprüfung; keine Negativtests für Lautheit und Pegel.
14. Die Schwellen der Soll-Ist-Prüfung (50 %, 80 %, 20 %) sind vorläufig.
15. Die Selbstkorrektur korrigiert weiter nur den Bildausschnitt; die Ursache im Befund nutzt noch kein Modul.
16. Eine der neuen Regeln (Hauptwort ohne Wirkung) entstand, nachdem ich das Ergebnis von Geschichte B gesehen hatte. Sie ist
    allgemein formuliert und an anderen Sätzen getestet, aber nicht unabhängig von diesem Fall entstanden.

**Freigaben, die ausstehen:** unverändert V1–V11 und V14–V20. V12 und V13 (strengere Prüfregeln) sind seit Auftrag 12 Standard –
deine Bestätigung dazu steht aus. Neu: **V21** Widerspruch N3 auflösen · **V22** Verfahren für das Textverständnis · **V23** neue
Steuerung als Standardweg (frühestens nach AP 8) · **V24** Regie-Option „Positionen aus dem Modell“ (Standard bleibt aus) ·
**V25** Erweiterung der Figurenbibliothek.

---

## 11. Bestätigung: Die Produktionssperren sind eingehalten

| Sperre | Nachweis |
|---|---|
| keine Veröffentlichung, keine automatische Freigabe | Rendern und Export stehen in jedem Protokoll auf „gesperrt“; das Protokoll kennt die Wörter „fertig“ und „freigegeben“ nicht (getestet) |
| keine Änderung der Produktionsstandards | Regie-Standard `OPTIONEN_A10`, Stufe `voll`, `qa/referenzbereiche.json` unverändert; die Demo aus Auftrag 10 entsteht unverändert (17 von 17) |
| keine Änderung von v1 und v2 | MD5 `862bd57113518069f8f925c18beeab17`, `f411208ea484db369a940815b56b57d9` – wie zuvor |
| Probe-Umgebungen nicht als Standard | die Stufe `probe12` ist weder in der alten Kette noch in der neuen Steuerung wählbar; 15 Fingerabdrücke der Schauplätze gleich den festen Vergleichswerten |
| keine unkontrollierte Änderung der Stilbibliothek | Stil-Tests bestanden (18 von 18, 3 von 3); keine Stildatei geändert |
| keine Änderung der Regiestandards | keine Datei unter `studio/` außerhalb von `studio/kern/` geändert (`git diff`) |
| kein neuer Film „Drei Wesen“, kein vollständiger Film | **kein einziges Bild gerendert** |
| Figuren und Bibliotheken | Fingerabdruck-Tests bestanden (26 von 26); in den echten Läufen keine Abweichung |

Das Neue liegt getrennt: `studio/kern/`, `skripte/20` und `21`, Ausgaben unter `projekte/<name>/ausgabe/kern/`. Die neue Steuerung
schreibt nichts außerhalb dieses Ordners (ein Test vergleicht die Prüfsummen aller anderen Dateien vor und nach dem Lauf).

---

## 12. Ehrliche Bewertung (eigene Schätzung, 1–10)

| Bereich | Note | Begründung |
|---|---|---|
| Bestandsaufnahme | 8 | Am Code und an Läufen belegt, neun neue Funde. Abzug: Ton und Bild habe ich nicht beurteilen können; ältere Module (Material, Kulisse) nur überflogen |
| Zielarchitektur und Fahrplan | 7 | Vollständig und an den gemessenen Ursachen ausgerichtet. Abzug: ein Plan ist kein Beweis; die Aufwandsschätzung ist unsicher; das wichtigste Verfahren (Textverständnis) ist noch nicht gewählt |
| Fundament (Arbeitspaket 1) | 8 | Gebaut, 140 Tests, gleichwertig zur alten Kette nachgewiesen, findet die bekannten Fehler mit Ursache. Abzug: Schritte 13–19 fehlen; Schwellen vorläufig; Lückenprüfung ohne Grammatik |
| Qualitätsmatrix | 6 | 14 Kriterien mit geprüften Verweisen auf Testfälle. Abzug: Nur bei 3 Kriterien decken die Tests die ganze Definition; unvollständig: Umgebungsqualität (positiver Test fehlt); Beleuchtung (Grenzfall fehlt); Renderqualität (alle drei Tests fehlen); mehrere Grenzen sind vorläufig |
| Zustand des Studios, gemessen am Ziel | 3 | Es kann eine Geschichte nicht verstehen, Figuren nicht aufstellen und ist nie von einem Menschen abgenommen worden. Das ist jetzt belegt und geplant, nicht behoben |
| **Master-Auftrag 13 insgesamt** | **7** | Was verlangt war – planen, aufnehmen, das erste Paket bauen und testen – ist getan und geprüft. Der Weg bis zum Ziel ist lang, und kein Bild ist dadurch besser geworden |

---

## 13. Zum Nachprüfen

```bash
cd animationsstudio
python qa/alle_tests.py                                         # alle Tests (rund 20 Minuten, braucht Blender)
python qa/kern_selbsttest.py                                    # Fundament, ohne Blender, Sekunden
python qa/kern_lauf_test.py                                     # neue Steuerung mit echtem Bau, rund 5 Minuten
python skripte/20_steuerung.py projekte/test_a_rennen           # ein Lauf; Bericht in projekte/test_a_rennen/ausgabe/kern/produktionsbericht.md
python skripte/20_steuerung.py projekte/test_d_beispielsatz     # die zwei Beispielsätze aus dem Auftrag
python qa/qualitaetsmatrix_pruefen.py                           # Qualitätsmatrix gegen das Testinventar
md5sum projekte/drei_wesen/video.mp4 projekte/drei_wesen/video_v2.mp4
git diff d5cd5ff --stat -- studio ':!studio/kern'               # muss leer sein
```

Fragen, die eine prüfende KI stellen sollte: Ist die Herkunft „Annahme“ für jede Richtung wirklich aus dem Code belegt
(`studio/geschichte.py`, Zeilen 199 und 212)? Ist die Regel „Hauptwort ohne Wirkung“ allgemein genug oder auf Geschichte B
zugeschnitten? Sind 50 % und 80 % als Schwellen für den gebauten Weg vernünftig? Reicht es, die Gleichwertigkeit zur alten Kette
an der Bildanalyse zu zeigen? Ist es richtig, das Textverständnis vor Raum und Bewegung zu bauen? Und: Hat ein Mensch je ein Bild
oder einen Ton dieses Studios abgenommen? – Nein.
