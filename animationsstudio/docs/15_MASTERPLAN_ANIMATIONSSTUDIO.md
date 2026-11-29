# Masterplan Animationsstudio – Master-Auftrag 13

Stand: 29.11.2026 · Ordner `animationsstudio/` · Zweig `ccr-228fa3e2-1dl3xu`
Zugehörige Dokumente: `15_BESTANDSAUFNAHME_UND_ARCHITEKTUR.md` (was es gibt), `15_ENTWICKLUNGSFAHRPLAN.md` (in welcher Reihenfolge
gebaut wird), `15_UMSETZUNGSBERICHT.md` (was in diesem Auftrag gebaut und gemessen wurde), `15_GESAMTZUSAMMENFASSUNG_FUER_CHATGPT.md`.

---

## 1. Das Ziel

**Geschichte eingeben → fertiges, professionelles Horror-Animationsvideo.**

Das Studio soll eine Geschichte verstehen, sie in Szenen und Einstellungen übersetzen, Figuren auswählen und aufstellen, Bewegungen,
Kamera, Umgebung, Licht und Ton planen, alles bauen, rendern, prüfen, Fehler selbst beheben und einen Bericht schreiben, dem man
glauben kann. Es soll das für verschiedene Geschichten können, nicht für eine.

**Wo wir stehen:** Die Bausteine (Figuren, Monster, Kamera-Rig, Gang, Schauplätze, Messwerkzeuge) tragen. Das, was aus einer
Geschichte Entscheidungen macht, trägt noch nicht: Textverständnis über Wortlisten, Kamera nach Quote, feste Plätze. Seit diesem
Auftrag gibt es das Rückgrat, an dem alles Weitere hängt – ein gemeinsames Datenmodell, ein Register aller Entscheidungen, ein
einheitliches Befundformat und eine Steuerung, die nach jedem Schritt misst und ein Urteil berechnet statt es zu behaupten.

---

## 2. Leitlinien

1. **Die Geschichte ist geschützt.** Was im Text steht, darf kein Modul ändern. Kann es etwas nicht umsetzen, meldet es das.
2. **Jede Entscheidung ist nachvollziehbar.** Modul, Grund und Herkunft (aus dem Text, Vorgabe, Annahme, Stil, Regel, Korrektur).
3. **Ein Modell, ein Befundformat, ein Protokoll.** Kein Modul trifft eine Entscheidung, die das nächste nicht versteht.
4. **Qualität an jeder Übergabe.** Geprüft wird vor dem Bau, nach dem Bau und nach dem Rendern – nicht erst am Ende.
5. **Kein Urteil ohne Messung.** „Bestanden“ wird berechnet. „Fertig“ sagt ein Mensch nach Sicht- und Hörprüfung.
6. **Ursachen statt Symptome.** Ein Befund nennt seine Ursache; korrigiert wird dort, wo sie entstanden ist.
7. **Keine Sonderregeln für Testfälle.** Testgeschichten werden nie angepasst, um zu bestehen.
8. **Bestehendes bleibt, bis es ersetzt ist.** Neues entsteht im Entwicklungsbereich; ein Standard ändert sich nur mit deiner Freigabe.

---

## 3. Zielarchitektur

Neun Systeme und ein Fundament. Jedes System hat einen Abschnitt im gemeinsamen Modell `film/2`, eine klare Aufgabe und ein Tor.
Die Einzelheiten (Schnittstellen, heutiger Stand je Modul) stehen in `15_BESTANDSAUFNAHME_UND_ARCHITEKTUR.md`, Abschnitt 5.

| System | Aufgabe | Muss können (Zielzustand) | Heute |
|---|---|---|---|
| **A Geschichte und Drehbuch** | Die Geschichte verstehen | Figuren und Beziehungen; Orte und räumliche Beziehungen; Zeitfolge; Handlungen; Gefühle und Reaktionen; Dialog und Erzähltext; Bedrohung; Wetter und Umgebung; Rückblende, Perspektive; Verneinung, Absicht; Richtung; Ursache und Wirkung | Wortlisten für 5 Orte, 3 Monster, 11 Bewegungen, 12 Ausdrücke |
| **B Drehbuch und Regie** | Aus Ereignissen Szenen und Einstellungen machen | Szenen, Einstellungen, Abläufe, Übergänge, Zeitplan – jede Entscheidung begründet | eine Einstellung je Satz, sechs Regeln |
| **C Figuren und Monster** | Die richtigen Figuren bereitstellen | mehrere Menschen und Monster, Outfits, Mimik, Blick, Gesten; geprüfte Identität über den ganzen Film | 1 Hauptfigur (5 Outfits, 14 Ausdrücke), 3 Monster |
| **D Animation** | Bewegung mit Anfang, Hauptteil, Abschluss | Stehen, Gehen, schnelles Gehen, Rennen, Schleichen, Flucht, Verfolgung, Stampfen, Springen, Fallen, Aufstehen, Zurückweichen, Angreifen, Ausweichen, Drehen, Auftritt, Abgang, Reaktionen, Interaktion | 14 Aktionen; Gehen mit Anlauf und Schlussschritt |
| **E Raum** | Jede Figur am richtigen Platz | Position, Richtung, Tiefe, Größe, Körperbreite, ausladende Teile, Abstände, Hindernisse, Bewegungsraum, Kameraausschnitt | fehlt (feste Plätze je Schauplatz) |
| **F Kamera und Film** | Zeigen, was wichtig ist | Totale bis Detail; Push-in, Pull-out, Fahrt, Schwenk, Verfolgung, Sprung, Übergang; Komposition; Umgebung und Gegenstände als Ziel | Rig vollständig; Planung kennt 4 Größen, 3 Bewegungen, nur Figuren als Ziel |
| **G Umgebung und Licht** | Lebendige, passende Umgebung | Nebel, Rauch, Regen, Schnee, Wind, Wolken, Gewitter, Staub, Pflanzen; Lichtquellen, Fensterlicht, Scheinwerfer, Feuer, Laternen – passend zur Szene | 5 Schauplätze, 4 Wetterarten, Licht fest verbaut |
| **H Ton** | Sprache, Geräusche, Musik, Stille | Erzähler, Dialog; Schritte, Monster, Umgebung, Wetter, Bewegung; Musik; Synchronität am Ereignis; ausgewogene Mischung | eine Stimme, 16 berechnete Geräusche, Musikbett; Schritt-Töne am gemessenen Fußkontakt |
| **I Rendern und Export** | Das Video herstellen | 1080 × 1920, 30 Bilder/s, H.264, Stereo 48 kHz; vollständig, ohne fehlende oder schwarze Bilder; sparsam auf der CPU | vorhanden; 4,4–8,8 s je Bild |
| **Q Fundament** | Alles zusammenhalten | Modell, Entscheidungsregister, Befunde, Protokoll, Steuerung, Tore, Korrektur nach Ursache | Schritte 1–12 und 20 umgesetzt (dieser Auftrag) |

---

## 4. Die Pipeline: 20 Schritte

Umgesetzt in `studio/kern/steuerung.py`. Jeder Schritt hat einen **Zustand** aus einer festen Liste (bestanden · bestanden mit
Hinweisen · nicht bestanden · nicht ausgeführt · nicht vorhanden · gesperrt) und daneben den **Stand seines Moduls**.

| Nr. | Schritt | System | Stand des Moduls | Tor | In der neuen Steuerung | Vollständig nach |
|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | A | vorhanden | hart | ja | – |
| 2 | Geschichte analysieren | A | teilweise | weich | ja, mit Lückenprüfung | Arbeitspaket 2 |
| 3 | Inhalt und Szenen strukturieren | A | teilweise | hart | ja | Arbeitspaket 2 |
| 4 | Drehbuch erstellen | B | teilweise | hart | ja | Arbeitspakete 2, 5 |
| 5 | Figuren auswählen | C | teilweise | hart | ja | Arbeitspaket 9 |
| 6 | Figurenpositionen planen | E | **fehlt** | weich | nur die Prüfung | Arbeitspaket 3 |
| 7 | Bewegungen planen | D | teilweise | hart | ja | Arbeitspaket 4 |
| 8 | Kamera planen | F | teilweise | weich | ja | Arbeitspaket 5 |
| 9 | Umgebung und Licht planen | G | teilweise | weich | ja | Arbeitspaket 6 |
| 10 | Audio planen | H | teilweise | weich | ja | Arbeitspaket 7 |
| 11 | Alle Szenen auf Fehler prüfen | Q | vorhanden | weich | ja | – |
| 12 | Animation erstellen | D | teilweise | weich | ja: Bau, Vermessung, Bildanalyse, Soll-Ist, Figurenabstand | Arbeitspakete 3, 4 |
| 13 | Audio erstellen und synchronisieren | H | teilweise | weich | nein (alte Kette) | Arbeitspakete 7, 8 |
| 14 | Video rendern | I | vorhanden | hart | **gesperrt** | Arbeitspaket 8 |
| 15 | Video analysieren | I | vorhanden | weich | nein (alte Kette) | Arbeitspaket 8 |
| 16 | Fehler korrigieren | Q | teilweise | weich | nein (alte Kette) | Arbeitspaket 8 |
| 17 | Erneut prüfen | Q | teilweise | weich | nein (alte Kette) | Arbeitspaket 8 |
| 18 | Endabnahme | Q | teilweise | hart | nein (alte Kette) | Arbeitspaket 10 |
| 19 | Export | I | vorhanden | hart | **gesperrt** | Arbeitspaket 8 |
| 20 | Produktionsbericht | Q | vorhanden | – | ja | – |

**Tore.** Fällt ein *harter* Schritt durch, laufen die Schritte, die von ihm abhängen, nicht. Nach einem *weichen* Schritt läuft
die Kette weiter, damit ein Lauf alle Befunde sammelt. **Gerendert und exportiert wird nur, wenn kein Fehler offen ist** – und
unabhängig davon erst nach deiner Freigabe (Produktionssperre).

**Eine Abweichung von der Reihenfolge im Auftrag:** Die Stimme entsteht schon in Schritt 4, weil ihre gemessenen Satzlängen den
Zeitplan bestimmen (so seit Auftrag 11). Schritt 10 plant Geräusche, Atmo und Musik; Schritt 13 mischt.

**Gesamturteil** (berechnet): „nicht bestanden“, sobald ein Schritt nicht bestanden ist · sonst „unvollständig“, solange ein Schritt
nicht ausgeführt, nicht vorhanden oder gesperrt ist · sonst „technisch bestanden – menschliche Abnahme ausstehend“. Mehr kann ein
Programm nicht melden.

---

## 5. Qualität als Teil des Systems

**Drei Prüfzeitpunkte** – je früher ein Fehler gefunden wird, desto billiger:

| Zeitpunkt | Dauer | Was geprüft wird | Werkzeuge |
|---|---|---|---|
| vor dem Bau | Sekunden, ohne Blender | Ist die Geschichte vollständig verstanden? Sind alle Szenen da? Baubar? Plätze? Kamera zum Inhalt? Auftritte? Töne geplant? | `kern/abdeckung`, `drehbuch.pruefe`, `kern/modell.pruefe`, `kern/planpruefung` |
| nach dem Bau, vor dem Rendern | rund 1 Minute je Szene | Figuren unverändert? Bewegungen wie geplant, in der richtigen Richtung, mit genug Weg? Figuren getrennt? Kamera wie geplant, Ziel im Bild? Anschnitte, Füße, Ruck? Töne am Kontakt? | `pruefung.py`, `szene_vermessen`, `videoanalyse` (26 Regeln), `kern/sollist`, `figurenabstand` |
| nach dem Rendern | Minuten | Bildfolge, Kamera im Video, Lautheit, Spitzenpegel, Verständlichkeit, Übergänge, Stil | `bildfolge_pruefen`, `videometrik`, `audiometrik`, `tonsync`, `uebergaenge`, `stilvergleich` |
| **Mensch** | – | Wirkung von Bild und Ton | Sicht- und Hörprüfung mit Protokoll |

**Ein Befundformat** (`studio/kern/befund.py`): Regel, Stufe (Fehler oder Hinweis), System, Schritt, Ort (Szene, Satz, Einstellung,
Figur, Zeit), Text, Messwert, Grenze, **Ursache**, korrigierbar, Status. Alle 68 Regeln stehen in einem Verzeichnis;
eine unbekannte Regel wird selbst als Fehler gemeldet.

**Selbstkorrektur – Zielbild.** (1) Befund mit Ursache. (2) Das verursachende System schlägt eine begrenzte Änderung vor.
(3) Sie wird über `modell.aendere()` eingetragen – geschützte Entscheidungen sind nicht änderbar. (4) Neu bauen, neu messen.
(5) Vergleich mit dem Stand davor; eine Verschlechterung wird zurückgenommen. (6) Kein Stand zweimal, feste Obergrenze für
Versuche. (7) Was bleibt, steht als „nicht automatisch lösbar“ mit Grund im Bericht. Die Punkte 4–7 beherrscht
`studio/selbstkorrektur.py` heute für den Bildausschnitt; 1–3 sind neu angelegt und werden ab Arbeitspaket 3 genutzt.

---

## 6. Die verbindliche Qualitätsmatrix

Maschinenlesbar in `qa/qualitaetsmatrix.json`; `qa/qualitaetsmatrix_pruefen.py` kontrolliert bei jedem Testlauf, dass jeder
genannte Testfall im letzten Protokoll steht und bestanden ist. **Von 14 Kriterien haben 11 alle drei Testfälle; bei 3 davon decken sie die ganze Definition, bei 8 nur einen Teil. Bei 2 fehlen Testfälle, 1 hat keinen.**
Die ganze Definition decken die Tests bei: Drehbuchqualität, Figurenkontinuität, Selbstkorrektur. Unvollständig: Umgebungsqualität (positiver Test fehlt); Beleuchtung (Grenzfall fehlt); Renderqualität (alle drei Tests fehlen).
Ein vorhandener, bestandener Testfall heißt nicht, dass ein Film das Kriterium erfüllt.

| Kriterium | System | automatisch prüfbar | positiver Test | negativer Test | Grenzfall | Stand |
|---|---|---|---|---|---|---|
| Geschichtenverständnis | A | teilweise | bestanden | bestanden | bestanden | drei Tests, Teil der Definition |
| Drehbuchqualität | B | teilweise | bestanden | bestanden | bestanden | drei Tests, ganze Definition |
| Figurenkontinuität | C | ja | bestanden | bestanden | bestanden | drei Tests, ganze Definition |
| Bewegungsqualität | D | teilweise | bestanden | bestanden | bestanden | drei Tests, Teil der Definition |
| Räumliche Korrektheit | E | teilweise | bestanden | bestanden | bestanden | drei Tests, Teil der Definition |
| Kameraqualität | F | teilweise | bestanden | bestanden | bestanden | drei Tests, Teil der Definition |
| Bildkomposition | F | teilweise | bestanden | bestanden | bestanden | drei Tests, Teil der Definition |
| Umgebungsqualität | G | teilweise | fehlt | bestanden | bestanden | Tests unvollständig |
| Beleuchtung | G | teilweise | bestanden | bestanden | fehlt | Tests unvollständig |
| Audioqualität | H | teilweise | bestanden | bestanden | bestanden | drei Tests, Teil der Definition |
| Synchronisation | H | ja | bestanden | bestanden | bestanden | drei Tests, Teil der Definition |
| Renderqualität | I | teilweise | fehlt | fehlt | fehlt | kein Test |
| Selbstkorrektur | Q | ja | bestanden | bestanden | bestanden | drei Tests, ganze Definition |
| Gesamtfilmqualität | Q | teilweise | bestanden | bestanden | bestanden | drei Tests, Teil der Definition |

### Geschichtenverständnis (System A)

- **Definition:** Jede Angabe der Geschichte – wer, was, wo, wohin, wann, warum, Verneinung, Absicht – ist als Entscheidung mit Herkunft 'text' im Modell belegt oder ausdrücklich als nicht umsetzbar gemeldet. Nichts wird still übergangen, nichts ins Gegenteil verkehrt.
- **Messmethode:** studio/kern/abdeckung.py: je Satz die Wörter ohne Wirkung, geordnet nach Wortklasse; Kennzahl 'Anteil der Inhaltswörter mit Wirkung'. Zielzustand (Arbeitspaket 2): Vergleich der erkannten Ereignisse mit einer von Hand geschriebenen Ereignisliste je Testgeschichte.
- **Grenze:** Kein Fehler der Klassen Verneinung, Absicht, Reihenfolge, Richtung, Raumbezug, Hauptwort. Hinweise einzeln benannt. Ziel für Arbeitspaket 2: Übereinstimmung mit der Ereignisliste mindestens 90 % (vorläufig).
- **Positiver Test:** `kern: vollstaendig umgesetzter Text: keine Befunde, Abdeckung 100 %` – bestanden
- **Negativer Test:** `kern: 'rannte nicht davon' -> geschichte.verneinung (der Film liesse ihn rennen)` – bestanden
- **Grenzfall:** `kern: Grenzfall: 'wich zurück' ist als Ganzes belegt -> keine Richtungsmeldung` – bestanden
- **Nachweis:** `qa/berichte/kern_selbsttest.json`, `projekte/test_*/ausgabe/kern/produktionsbericht.md (Abschnitt Textabdeckung)`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Erzählt der Film die Geschichte verständlich und richtig?
- **Decken die Tests die Definition?** teil – Getestet ist die Lückenprüfung, nicht das Verständnis selbst.
- **Lücke:** Die Prüfung findet Auslassungen, sie beweist kein Verständnis. Verben sind ohne Grammatikanalyse nicht von Eigenschaftswörtern zu trennen; Ereignislisten zum Vergleich gibt es noch nicht.

### Drehbuchqualität (System B)

- **Definition:** Jeder Satz der Geschichte steht in genau einem Beat; Szenen, Beats und Einstellungen decken die Bildfolge lückenlos; alles Genannte ist baubar; jede Entscheidung hat Modul, Grund und Herkunft.
- **Messmethode:** studio/drehbuch.pruefe() gegen den Katalog; studio/kern/modell.pruefe() (Struktur, Verweise, Bildbereiche, Entscheidungsregister).
- **Grenze:** 0 Fehler. Keine stille Änderung, keine Entscheidung ohne Eintrag.
- **Positiver Test:** `kern: Modell aus einer Geschichte: keine Befunde` – bestanden
- **Negativer Test:** `kern: Satz der Geschichte in keinem Beat -> modell.satz_ohne_beat` – bestanden
- **Grenzfall:** `kern: Grenzfall: letzte Einstellung genau ein Bild lang -> keine Bildluecke` – bestanden
- **Nachweis:** `qa/berichte/kern_selbsttest.json`, `qa/berichte/automatik_selbsttest.json`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Dramaturgie: Spannungsbogen, Rhythmus, ob die Szenenaufteilung der Geschichte dient.
- **Decken die Tests die Definition?** ganz – Die drei Tests und die übrigen Tests des Modells decken alle Teile der Definition (Sätze, Bildbereiche, Baubarkeit, Register).
- **Lücke:** Geprüft wird die Form des Drehbuchs, nicht seine erzählerische Güte.

### Figurenkontinuität (System C)

- **Definition:** Jede gebaute Figur hat in jeder Szene den Fingerabdruck (Form und Material) ihres Eintrags in der Bibliothek; eine Figur ändert ihr Aussehen innerhalb eines Films nicht ungewollt.
- **Messmethode:** studio/pruefung.py (Fingerabdruck gegen bibliothek/manifest.json) an jeder gebauten Szene; skripte/09_figuren_und_mimik_pruefen.py.
- **Grenze:** Abweichung 0 (Prüfsumme gleich). Gewollte Varianten haben einen eigenen eingetragenen Fingerabdruck.
- **Positiver Test:** `09: Fingerabdruck Krampus (mit Mimik-Formschluesseln)` – bestanden
- **Negativer Test:** `05: Auge verschoben (Gesicht verändert)` – bestanden
- **Grenzfall:** `09: Krampus-Variante 'deutlich': eigener Fingerabdruck` – bestanden
- **Nachweis:** `qa/berichte/figuren_mimik_auftrag10.json`, `qa/berichte/selbsttest.md`, `qa/berichte/kern_lauf_test.json`
- **Automatisch prüfbar:** ja
- **Nur ein Mensch kann beurteilen:** Wirkt die Figur in jeder Einstellung wie dieselbe Figur (Beleuchtung, Größe, Perspektive)?
- **Decken die Tests die Definition?** ganz – Die Definition ist die Gleichheit des Fingerabdrucks; genau das prüfen die Tests.
- **Lücke:** Es gibt nur eine Hauptfigur; Kontinuität zwischen mehreren menschlichen Figuren und Outfit-Wechsel innerhalb eines Films sind nicht geprüft, weil es sie noch nicht gibt.

### Bewegungsqualität (System D)

- **Definition:** Füße rutschen nicht, tauchen nicht ein, schweben nicht; keine Pose springt; der zurückgelegte Weg passt zur Schrittfrequenz; Fortbewegung hat Anlauf und Abschluss; jede geplante Bewegung wird gebaut.
- **Messmethode:** qa/videoanalyse.py (rutschen, eintauchen, schweben, ruck, tempo) auf der Vermessung jedes Bildes; skripte/14_gang_pruefen.py (Grenzen je Gangart); studio/kern/sollist.py (bewegung.weg, bewegung.fehlt, bewegung.richtung).
- **Grenze:** Rutschen und Eintauchen nach den Schwellen der Videoanalyse (Bericht, Feld 'schwellen'); neue Gänge höchstens 0,3 cm Rutschen; gebauter Weg mindestens 80 % des natürlichen Wegs, unter 50 % Fehler (vorläufig).
- **Positiver Test:** `gang: kind_natur_anlauf_stopp_rechts: rutschen_cm <= 0.3` – bestanden
- **Negativer Test:** `pw: Fuss gleitet 5 cm am Boden -> FEHLER rutschen` – bestanden
- **Grenzfall:** `kern: Rennen: gebauter Weg 51% des natuerlichen Wegs -> bewegung.weg (hinweis)` – bestanden
- **Nachweis:** `qa/berichte/gang_auftrag11.json`, `qa/berichte/selbsttest_pruefwerkzeuge.json`, `qa/berichte/kern_selbsttest.json`, `qa/berichte/kern_lauf_test.json`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Wirkt die Bewegung natürlich, hat sie Gewicht, passt sie zur Figur und zum Gefühl der Szene?
- **Decken die Tests die Definition?** teil – Getestet sind Rutschen und Weg; Anlauf, Abschluss und Übergänge zwischen Bewegungen haben keine eigene Grenze.
- **Lücke:** Rennen hat weder Anlauf noch Schlussschritt; viele Bewegungen des Baukastens fehlen (Springen, Fallen, Aufstehen, Schleichen, Drehen, Angreifen, Ausweichen, Auftritte). Übergänge zwischen Gesten sind nicht gemessen.

### Räumliche Korrektheit (System E)

- **Definition:** Jede Figur hat einen eigenen Platz; Figuren stehen nicht ineinander; die Anordnung entspricht den räumlichen Angaben des Textes; für jede Fortbewegung ist genug Platz.
- **Messmethode:** studio/kern/planpruefung.py (raum.plaetze) vor dem Bau; qa/figurenabstand.py auf der Vermessung (Abstand der Mitten gegen den Körperkern, Überdeckung der Kästen); studio/kern/sollist.py (Platz bis zum Bühnenrand).
- **Grenze:** Fehler: Mitten näher als die halbe Summe der Kopfbreiten oder Köpfe über 20 % überdeckt, länger als 0,33 s. Hinweis: Körperkästen über 10 % überdeckt. Fehler: mehr Figuren als Plätze.
- **Positiver Test:** `abstand: Abstand: zwei Figuren 2 m auseinander -> bestanden, keine Deckung` – bestanden
- **Negativer Test:** `kern: zwei Monster in einer Szene -> raum.plaetze (FEHLER)` – bestanden
- **Grenzfall:** `abstand: Abstand: Figuren streifen sich (20 % der Breite) -> Hinweis, kein Fehler` – bestanden
- **Nachweis:** `qa/berichte/abstand_abgleich_selbsttest.json`, `qa/berichte/kern_selbsttest.json`, `qa/berichte/kern_lauf_test.json`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Ist die räumliche Beziehung der Figuren im Bild verständlich?
- **Decken die Tests die Definition?** teil – Getestet sind Plätze und Abstand; ob die Anordnung dem Text entspricht, prüft kein Test.
- **Lücke:** Es gibt keine Stellprobe (Schritt 6 fehlt): Plätze sind je Schauplatz fest. Raumbezüge aus dem Text (vor, hinter, neben) werden erkannt, aber nicht umgesetzt. Gemessen wird mit Kästen, nicht mit dem wirklichen Umriss; Hindernisse und Tiefe sind nicht Teil der Prüfung.

### Kameraqualität (System F)

- **Definition:** Die Einstellung zeigt, wovon der Satz handelt; die geplante Kamerabewegung ist gebaut und im fertigen Video messbar; die Anteile der Bewegungsarten entsprechen dem Stil.
- **Messmethode:** studio/kern/planpruefung.py (kamera.umgebungssatz, kamera.ziel_handelt_nicht); studio/kern/sollist.py (kamera.bewegung, kamera.ziel_unsichtbar, kamera.handlung_unsichtbar); qa/videometrik.py Verfahren a12 am gerenderten Video; qa/kamera_abgleich.py.
- **Grenze:** Art der Bewegung wie geplant; Tempo höchstens 20 % (mindestens 0,3 %/s) daneben; Zielfigur in mindestens der Hälfte der Einstellung im Bild; Stilkennzahlen im Referenzbereich (qa/referenzbereiche.json).
- **Positiver Test:** `kamera: push_in: push_in` – bestanden
- **Negativer Test:** `kern: Push-in geplant, statisch gebaut -> kamera.bewegung (FEHLER)` – bestanden
- **Grenzfall:** `kern: Grenzfall: Push-in 10 % zu schnell (Toleranz 20 %) -> kein Befund` – bestanden
- **Nachweis:** `qa/berichte/kameramessung_auftrag12.json`, `qa/berichte/kern_selbsttest.json`, `qa/berichte/kern_lauf_test.json`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Ist die Kamera filmisch: Blickführung, Spannung, Wechsel der Perspektive?
- **Decken die Tests die Definition?** teil – Getestet ist, ob die geplante Bewegung gebaut und gemessen wird; ob sie zum Inhalt passt, nur an zwei einfachen Regeln.
- **Lücke:** Die Kameraplanung kennt nur Figuren als Ziel – keine Umgebung, kein Gegenstand, kein Detail, keine Verfolgung, kein Pull-out. Bekannte Grenze der Messung: füllt eine bewegte Figur das Bild, wird ihr Gang als Kamerasprung gemessen (kamera: nah_krampus).

### Bildkomposition (System F)

- **Definition:** Kopf, Kopfbedeckung und Füße einer stehenden Figur sind nicht ungewollt angeschnitten; Gesichter sind frei von Schrift; Kopf und Körper haben Luft zum Bildrand.
- **Messmethode:** qa/videoanalyse.py auf der Vermessung (anschnitt, kopfumriss, kopffreiheit, randluft, silhouette, fuesse_angeschnitten, schrift_auge, schrift_kopf, gesicht_verdeckt); studio/pruefung.py (Bildaufbau).
- **Grenze:** Kopfumriss höchstens 2 Bildpunkte über dem Rand (stehende Figur: Fehler; Auftritt: Hinweis; Großaufnahme ab 45 % Kopfhöhe: gewollt). Schrift nie über einem Auge.
- **Positiver Test:** `kopfumriss: Muetze vollstaendig sichtbar: kein Befund` – bestanden
- **Negativer Test:** `kopfumriss: Bommel oben angeschnitten: FEHLER kopfumriss_stehend, Rand oben, Teil Bommel` – bestanden
- **Grenzfall:** `pw: A12 Grossaufnahme (Kopf 50 % der Bildhoehe), Muetze angeschnitten -> gewollt, kein Fehler` – bestanden
- **Nachweis:** `qa/berichte/kopfumriss_auftrag12.json`, `qa/berichte/selbsttest_pruefwerkzeuge.json`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Bildwirkung: Gewichtung, Tiefe, ob das Wichtige sofort zu sehen ist.
- **Decken die Tests die Definition?** teil – Die drei Tests betreffen den Kopfumriss; Schrift, Füße und Randluft haben eigene Tests im Inventar, Bildwirkung keinen.
- **Lücke:** Die Regie setzt in der Totale die Füße bei 87–97 % der Bildhöhe, die Szenenprüfung verlangt höchstens 78 % – ein Widerspruch zwischen zwei eigenen Regeln, den erst die einheitlichen Befunde sichtbar gemacht haben (Auftrag 13). Offen: nah auf ein Monster mit Hörnern.

### Umgebungsqualität (System G)

- **Definition:** Schauplatz, Wetter und Umgebungsereignisse entsprechen dem Text; die Umgebung bewegt sich innerhalb einer Einstellung sichtbar; Effekte sind glaubwürdig und nicht überladen.
- **Messmethode:** qa/umgebung_messen.py (Anteil der Bildfläche, der sich in 2 s um mehr als 10 Graustufen ändert); Fingerabdrücke der Schauplätze; studio/kern/abdeckung.py (Wetter- und Umgebungswörter ohne Wirkung).
- **Grenze:** In 2 s ändern sich mindestens 0,5 % des Bildes um mehr als 10 Graustufen, in jedem von vier Zeitfenstern. Kein Hauptwort der Umgebung ohne Wirkung.
- **Positiver Test:** fehlt
- **Negativer Test:** `kern: 'Dichter Nebel zog auf' -> geschichte.hauptwort_ungenutzt (Nebel)` – bestanden
- **Grenzfall:** `pw: Einzeltest: unbewegte Gruppe nicht sichtbar, Fleck sichtbar` – bestanden
- **Nachweis:** `qa/berichte/umgebung_auftrag12.md`, `qa/berichte/umgebung_unveraendert.json`, `qa/berichte/kern_selbsttest.json`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Stimmung und Glaubwürdigkeit; ob ein Effekt stört oder hilft.
- **Decken die Tests die Definition?** teil – Kein Test mit Sollwert für die sichtbare Bewegung.
- **Lücke:** Ein positiver Testfall fehlt: die Sichtbarkeit der Eigenbewegung steht in Messberichten (qa/berichte/umgebung_auftrag12.md), nicht in einem Test mit Sollwert. Wetter gibt es nur als vier feste Arten; Nebel, Rauch, Wind als eigene Ereignisse, Wetterwechsel innerhalb einer Szene und 'in der Ferne' fehlen. Die sichtbar bewegte Nebel-Probe (probe12) ist nicht freigegeben; im Standard 'voll' ist die Nebelbewegung mit 0,0 % nicht sichtbar.

### Beleuchtung (System G)

- **Definition:** Jede Szene hat genau eine Lichtstimmung und ein einheitliches Szenenlicht; Lichtquellen sind plausibel (Licht kommt von dort, wo die Quelle steht); Licht und Schatten passen zu Tageszeit und Ort des Textes.
- **Messmethode:** studio/pruefung.py (Licht: Stimmung gesetzt, eine Szenenlicht-Gruppe; Flimmergefahr gleicher Tiefe). Zielzustand: Lichtplan je Szene im Modell und Abgleich mit dem Bau.
- **Grenze:** 0 Fehler der Szenenprüfung 'Licht'. Für Plausibilität gibt es noch keine Grenze.
- **Positiver Test:** `05: fehlerfreie Ausgangsszene` – bestanden
- **Negativer Test:** `05: Keine Lichtstimmung gesetzt` – bestanden
- **Grenzfall:** fehlt
- **Nachweis:** `qa/berichte/selbsttest.md`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Wirkt das Licht stimmig und unheimlich; stimmt die Richtung von Licht und Schatten?
- **Decken die Tests die Definition?** teil – Getestet ist nur, ob eine Lichtstimmung gesetzt und einheitlich ist; Plausibilität hat keine Grenze.
- **Lücke:** Es gibt keine eigene Lichtplanung: das Licht ist fest im Schauplatz verbaut. Tageszeit aus dem Text ('abends') hat keine Wirkung. Ein Grenzfall-Test fehlt, weil es keine messbare Grenze für Plausibilität gibt.

### Audioqualität (System H)

- **Definition:** Stereo 48 kHz; Lautheit und Spitzenpegel im Zielbereich; die Stimme liegt deutlich über Musik und Geräuschen und ist verständlich; keine Stille und keine Überlagerung an falscher Stelle.
- **Messmethode:** qa/audiometrik.py (LUFS, dBTP, Lautheitsumfang, Stimme über Begleitung); qa/verstaendlichkeit.py (Spracherkennung auf der Endmischung); qa/tonsync.py (jedes Ereignis in der Effektspur vorhanden, nicht überlagert).
- **Grenze:** -16,4 LUFS im Referenzbereich, Spitze höchstens -1,5 dBTP, Stimme 6–10 dB über dem Bett (Messwerte der Referenzen, qa/referenzbereiche.json).
- **Positiver Test:** `pw: Klaenge an den Soll-Zeitpunkten -> bestanden` – bestanden
- **Negativer Test:** `pw: ein Klang fehlt -> genau dieses Ereignis FEHLT` – bestanden
- **Grenzfall:** `pw: leiser Klang (3–6 dB ueber Grund) -> schwach, nur Hinweis` – bestanden
- **Nachweis:** `qa/berichte/selbsttest_pruefwerkzeuge.json`, `qa/berichte/kette_test_kette_audio.json`, `docs/hoerpruefung/`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Hörprüfung: Klang der Stimme, Mischung, ob Geräusche glaubwürdig klingen. Bisher von niemandem durchgeführt.
- **Decken die Tests die Definition?** teil – Getestet ist, ob jedes Geräusch vorhanden ist; Lautheit, Spitzenpegel und Verständlichkeit haben keinen Testfall mit eingebautem Fehler.
- **Lücke:** Kein Mensch hat je einen Ton dieses Studios gehört. Lautheit und Pegel haben keine eigenen Testfälle mit eingebautem Fehler. Dialoge, mehrere Stimmen und fertige Musik gibt es nicht (ein errechnetes Musikbett).

### Synchronisation (System H)

- **Definition:** Jedes Schritt- und Stampfgeräusch liegt am gemessenen Fußkontakt seiner Figur; kein Kontakt hat zwei Töne, keiner mitten in einer Schrittfolge fehlt; Untertitel folgen den gemessenen Wortzeiten.
- **Messmethode:** qa/videoanalyse.py Regel kontakt_ton (Regelstand a12): jeder Ton wird genau einem Fußaufsatz zugeordnet; studio/kern/sollist.py (ton.geplant_fehlt, ton.schritte_fehlen); Untertitel aus werkzeuge/stimme_piper.py (Wortzeiten per Spracherkennung).
- **Grenze:** Synchron: bis 45 ms zu früh oder 125 ms zu spät. Hinweis darüber; Fehler ab 90 ms zu früh oder 185 ms zu spät. Doppelter Ton: Fehler.
- **Positiver Test:** `pw: A12 Kinderschritte links und rechts (schritt_weich) genau auf dem Aufsatz -> 5 geprueft, alle synchron, kein Befund` – bestanden
- **Negativer Test:** `pw: Ton 233 ms spaet -> FEHLER` – bestanden
- **Grenzfall:** `pw: A12 Geraeusch mit falschem Zeitpunkt: 3 Bilder (100 ms) zu spaet -> synchron` – bestanden
- **Nachweis:** `qa/berichte/selbsttest_pruefwerkzeuge.json`, `qa/berichte/kern_selbsttest.json`
- **Automatisch prüfbar:** ja
- **Nur ein Mensch kann beurteilen:** Wirkt der Ton im Zusammenhang synchron (Hörprüfung am Video)?
- **Decken die Tests die Definition?** teil – Getestet sind die Schritt-Töne; die Untertitel-Zeiten und Geräusche ohne Fußkontakt nicht.
- **Lücke:** Landegeräusche und Geräusche von Gesten (Kette, Flügel) werden nicht gegen die Bewegung geprüft, nur Fußkontakte. Lippen gibt es nicht (Erzähler aus dem Off).

### Renderqualität (System I)

- **Definition:** 1080 x 1920, 30 Bilder/s, H.264, Stereo 48 kHz; jede Szene vollständig; kein Bild fehlt, keines ist ungewollt schwarz; Länge von Bild und Ton stimmen.
- **Messmethode:** qa/bildfolge_pruefen.py (lückenlose Bildfolge, Schwarzbilder); qa/videometrik.py und qa/audiometrik.py (Format, Dauer); werkzeuge/zusammenbau.py.
- **Grenze:** Format genau wie gefordert; 0 fehlende Bilder; schwarze Bilder nur in geplanten Abblenden.
- **Positiver Test:** fehlt
- **Negativer Test:** fehlt
- **Grenzfall:** fehlt
- **Nachweis:** `qa/berichte/kette_test_kette_bildfolge.json`, `qa/berichte/kette_test_kette_metrik.json`, `projekte/test_kette/ausgabe/video_test.mp4`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Sichtprüfung auf Bildfehler (Flimmern, Kanten, Farbbänder) am Zielgerät.
- **Decken die Tests die Definition?** teil – Kein Testfall.
- **Lücke:** Es gibt KEINEN Testfall für dieses Kriterium: qa/bildfolge_pruefen.py hat keinen Selbsttest mit eingebautem Fehler (fehlendes Bild, ungewolltes Schwarzbild), und das Format wird nur an fertigen Videos gemessen, nicht gegen einen Sollwert getestet. Der Nachweis sind die gemessenen Testvideos. Gerendert wurden bisher zwei 30-s-Filme und Testsequenzen bis 15 s; kein Film in Ziellänge.

### Selbstkorrektur (System Q)

- **Definition:** Das System erkennt einen Fehler, bestimmt die Ursache, ändert begrenzt, misst erneut, vergleicht mit dem Stand davor, nimmt eine Verschlechterung zurück und meldet, was es nicht lösen kann. Keine Endlosschleife, kein zweiter Versuch desselben Stands, keine Erfolgsmeldung trotz offenem Fehler.
- **Messmethode:** qa/selbstkorrektur_selbsttest.py (künstliche Befunde und Fallen); Protokoll der Runden im Lauf; studio/kern/steuerung.py (Rendern gesperrt, solange ein Fehler offen ist).
- **Grenze:** Höchstens 3 Versuche je Einstellung, 5 Runden je Lauf; Ausschnitt höchstens 1,5-mal weiter, 35 % der Breite, 25 % der Höhe verschoben; kein Stand zweimal.
- **Positiver Test:** `korrektur: einfacher Anschnitt: geloest, am Ende kein Befund` – bestanden
- **Negativer Test:** `korrektur: unloesbar: gemeldet als 'nicht automatisch loesbar' mit Grund` – bestanden
- **Grenzfall:** `korrektur: Falle: kein Stand wird zweimal gebaut (kein Pendeln)` – bestanden
- **Nachweis:** `qa/berichte/selbstkorrektur_selbsttest.json`, `qa/berichte/kern_selbsttest.json`
- **Automatisch prüfbar:** ja
- **Nur ein Mensch kann beurteilen:** –
- **Decken die Tests die Definition?** ganz – Jeder Teil der Definition hat einen Testfall (lösen, zurücknehmen, nicht pendeln, Unlösbares melden, Sperre bei offenem Fehler).
- **Lücke:** Korrigiert wird nur der Bildausschnitt. Fehler der Bewegung, des Raums, des Tons und des Textverständnisses werden gemeldet, nicht behoben. Die Ursache steht erst seit Auftrag 13 im Befund (Feld 'ursache') und wird noch von keiner Korrektur benutzt.

### Gesamtfilmqualität (System Q)

- **Definition:** Alle 20 Schritte der Pipeline sind bestanden, kein Fehler ist offen, die Stilkennzahlen liegen im Referenzbereich, und ein Mensch hat Bild und Ton abgenommen. Erst dann gilt ein Film als fertig.
- **Messmethode:** studio/kern/protokoll.gesamturteil() (berechnet aus den Zuständen der Schritte); qa/stilvergleich.py (Endabnahme gegen qa/referenzbereiche.json); Abnahmeprotokoll eines Menschen (Sicht- und Hörprüfung, eigener Schritt).
- **Grenze:** Gesamturteil 'technisch bestanden' UND dokumentierte Sicht- und Hörprüfung. Ein Programm kann 'fertig' nicht melden.
- **Positiver Test:** `kern: alle Schritte bestanden, Freigabe erteilt -> 'technisch bestanden – menschliche Abnahme ausstehend'; das Protokoll kennt kein 'fertig' oder 'freigegeben'` – bestanden
- **Negativer Test:** `kern: Fehler in einem WEICHEN Schritt (2): Gesamturteil 'nicht bestanden', die Schritte 3–13 laufen weiter, Rendern (14) und Export (19) sind GESPERRT – trotz Freigabe` – bestanden
- **Grenzfall:** `kern: nur Hinweise -> Schritte 'bestanden mit Hinweisen', Gesamturteil nicht schlechter, Rendern nicht gesperrt` – bestanden
- **Nachweis:** `qa/berichte/kern_selbsttest.json`, `qa/berichte/kern_lauf_test.json`, `projekte/test_*/ausgabe/kern/protokoll.json`
- **Automatisch prüfbar:** teilweise
- **Nur ein Mensch kann beurteilen:** Die Endabnahme selbst: Wirkt das Video wie eine professionell produzierte Horror-Animation?
- **Decken die Tests die Definition?** teil – Getestet ist die Berechnung des Urteils; die menschliche Abnahme kann kein Test ersetzen, und kein Film hat alle Schritte durchlaufen.
- **Lücke:** Noch kein Film hat alle Schritte in der neuen Steuerung durchlaufen (13–19 sind nicht angebunden). Keine Sicht- oder Hörprüfung durch einen Menschen ist dokumentiert.

---

## 7. Testszenarien

**Vorhanden** (bleiben unverändert): A Rennen und Flucht · B Wetter und Umgebung · C zwei Monster · die Testsequenz aus Auftrag 11
· neu D: die beiden Beispielsätze aus diesem Auftrag (`projekte/test_d_beispielsatz`).

**Geplant** – je Arbeitspaket kommen die Szenarien dazu, die es braucht:

| Szenario | prüft vor allem | kommt mit |
|---|---|---|
| eine Figur verfolgt eine andere | Raum, zwei abgestimmte Bewegungen, mitlaufende Bühne | Arbeitspakete 3, 4 |
| mehrere Monster greifen gemeinsam an | Plätze, Angriff, Kamera auf Gruppen | Arbeitspakete 3, 4, 5 |
| eine Figur versteckt sich | Verdeckung, Tiefe, Blick | Arbeitspaket 3 |
| eine Figur betritt einen Raum | Auftritt, Wechsel außen – innen | Arbeitspakete 4, 6 |
| ein Monster erscheint aus dem Schatten | Auftritt, Licht | Arbeitspakete 4, 6 |
| eine Figur fällt und steht wieder auf | neue Bewegungen, Grenzen des Rigs | Arbeitspaket 4 |
| eine Szene wechselt von außen nach innen | Szenenstruktur, Übergang, Licht | Arbeitspakete 2, 6 |
| das Wetter ändert sich in der Szene | Umgebung als Ereignis mit Zeitpunkt | Arbeitspaket 6 |
| mehrere Figuren sprechen und reagieren gleichzeitig | Dialog, Stimmen, Schuss und Gegenschuss | Arbeitspakete 2, 5, 7 |
| Verneinung, Absicht, Rückblende („rannte nicht“, „wollte fliehen“, „Am Tag zuvor …“) | Textverständnis | Arbeitspaket 2 |

**Regeln für Testgeschichten:**
- Eine Testgeschichte wird nie geändert, um ein besseres Ergebnis zu bekommen.
- Zu jeder Geschichte gehört ab Arbeitspaket 2 eine **von Hand geschriebene Ereignisliste** (wer, was, wo, wohin, wann). Gemessen
  wird die Übereinstimmung des Studios damit.
- Zu jeder Geschichte gehören **zwei Umformulierungen** mit denselben Ereignissen in anderen Worten. So zeigt sich, ob das Studio
  die Geschichte versteht oder die Formulierung wiedererkennt.
- Ein Teil der Geschichten bleibt **zurückgehalten**: Sie werden erst am Ende eines Arbeitspakets zum ersten Mal ausgeführt.

---

## 8. Phasen

| Phase | Inhalt | Arbeitspakete | Stand |
|---|---|---|---|
| 1 Fundament | Architektur, Datenmodell, Modulverbindungen, Steuerung, Fehler- und Protokollsystem | 1 (und der Rest der Steuerung in 8) | **Arbeitspaket 1 umgesetzt** |
| 2 Geschichtenverarbeitung | Textverständnis, Raum- und Zeitbezüge, Szenenplanung, Regieentscheidungen | 2, Teil von 5 | offen – als Nächstes |
| 3 Figuren und Animation | Stellprobe, Bewegungsbaukasten, Übergänge, Mehrfiguren-Interaktion, Monster, Bibliothek | 3, 4, 9 | offen |
| 4 Kamera und Inszenierung | Kameraautomatik, Komposition, Umgebung, Licht, Kontinuität | 5, 6 | offen |
| 5 Ton | Sprache, Geräusche, Musik, Synchronität, Mischung | 7 | offen |
| 6 Vollständige Pipeline | Rendern, Prüfen, Korrektur nach Ursache, Export | 8 | offen |
| 7 Produktionsreife | viele Geschichten, komplexe Szenen, lange Filme, Regression, Endabnahme | 10 | offen |
| **8 Menschliche Abnahme** (ergänzt) | Sicht- und Hörprüfung als fester Schritt mit Protokoll, ab dem ersten Clip | begleitet 3–10 | offen – die Bestandsaufnahme zeigt, dass sie bisher ganz fehlt |

---

## 9. Produktionssperren

Alle Sperren aus dem Auftrag gelten und sind eingehalten (Nachweise in `15_UMSETZUNGSBERICHT.md`, Abschnitt 7):

- keine Veröffentlichung, keine automatische Produktionsfreigabe – das Protokoll kennt die Wörter „fertig“ und „freigegeben“ nicht;
- keine Änderung der Produktionsstandards – Regie-Standard `OPTIONEN_A10`, Stufe `voll`, Referenzbereiche unverändert;
- v1 und v2 unverändert (Prüfsummen gleich);
- Probe-Umgebungen nicht als Standard übernommen;
- Stilbibliothek unverändert;
- kein neuer Film „Drei Wesen“, kein vollständiger Film, **in diesem Auftrag kein einziges gerendertes Bild**.

Das Neue liegt in einem getrennten Bereich (`studio/kern/`, `skripte/20` und `21`, Ausgaben unter `ausgabe/kern/`).

---

## 10. Wann das Studio fertig ist

1. Zwölf und mehr verschiedene Geschichten – darunter zurückgehaltene – durchlaufen alle 20 Schritte ohne offenen Fehler.
2. Das Textverständnis stimmt je Geschichte zu mindestens 90 % mit der Ereignisliste überein, auch bei den Umformulierungen (vorläufige Grenze).
3. Alle 14 Kriterien der Qualitätsmatrix haben Testfälle, die ihre ganze Definition decken, und sind für jeden Film erfüllt.
4. Ein Film in Ziellänge ist gerendert, geprüft und von einem Menschen in Bild und Ton abgenommen.
5. Die alte Kette ist abgelöst; es gibt einen Produktionsweg.
