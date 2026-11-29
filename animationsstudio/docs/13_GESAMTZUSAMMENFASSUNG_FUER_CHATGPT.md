# 13 · Gesamtzusammenfassung bis einschließlich Auftrag 11 (zur Kontrolle durch eine andere KI)

Stand: 29.11.2026 · Repository `alikadhim0209-bot/warum-du-so-denkst-videos` (öffentlich) · Branch `ccr-228fa3e2-1dl3xu` · Ordner `animationsstudio/`
Commits von Auftrag 11: `2a06d6e`, `18aab3c`, `2491cfd` und der Abschluss-Commit, der diese Datei enthält.

Verfasser: Claude (KI-Assistent) in einer Claude-Code-Sitzung in der Cloud. Ausführlich steht alles in `docs/13_PRODUKTIONSINTEGRATION_UND_AUTOMATISIERUNG.md`. Die Zeit bis Auftrag 10 fasst `docs/12_GESAMTZUSAMMENFASSUNG.md` zusammen. Bei Widersprüchen gelten die Rohdaten in `qa/berichte/`.

**Kennzeichnung**
- **(g)** = mit einem Skript aus dem Repository gemessen. **(s)** = an gerenderten Einzelbildern selbst angesehen.
- **getestet** = ein Test oder ein echter Lauf hat die Funktion ausgeführt und ein Ergebnis geliefert. **nur implementiert** = Code vorhanden, aber von keinem Test oder Lauf bestätigt.
- Ich kann **keinen Ton hören**. Alle Tonangaben sind Messwerte. Videos kann ich nur als Einzelbilder ansehen.
- Arbeitsumgebung: Linux-Container, 4 CPU-Kerne, keine Grafikkarte, Blender 5.2.5 LTS im Hintergrundmodus.

---

## 1. Auf einen Blick

1. **Ziel des Nutzers:** ein dauerhaftes, möglichst automatisches Animationsstudio für Horror-Shorts im Stil von drei Referenzvideos: **GESCHICHTE EINGEBEN → FERTIGES VIDEO**.
2. **Bis Auftrag 10:** Papierpuppen-Figuren auf einer 3D-Bühne in Blender, drei Monster, fünf Schauplätze, kostenlose Stimme, ein 30-s-Film „Drei Wesen“ (v1, v2), strenge Prüfwerkzeuge und eine Kette Geschichte → Storyboard (ohne Video).
3. **Auftrag 11 – Ergebnis:**
   - **Neuer Gang mit Anlauf und Schlussschritt** und ein Krampus-Stampfen mit Abrollen. Keine springenden, schwebenden oder eintauchenden Füße mehr (g). Die alten Gänge sind Bild für Bild unverändert (g).
   - **Die Kette läuft jetzt bis zum fertigen MP4:** alle 14 Schritte, aus vorhandenen Modulen verbunden. Getestet mit **einer** kurzen Testgeschichte (13,7 s). Ein Film länger als 15 s ist ohne deine Freigabe gesperrt.
   - **Selbstkorrektur ohne Pendeln**, mit festen Grenzen und Meldung, wenn etwas nicht lösbar ist.
   - **Neue Umgebungsstufe `deutlich`** mit einem strengeren Maßstab für „sichtbar“. Sie ist nicht Standard.
   - **Testinventar:** Die Unstimmigkeit 124/150 ist geklärt.
   - **Hörpaket** für eine menschliche Hörprüfung. Angehört hat es niemand.
4. **Kein Film produziert.** Es entstanden nur technische Tests, Probeclips ohne Handlung und zwei 13,7-s-Testsequenzen derselben Testgeschichte.
5. **Ehrlich:** Messungen, echte Läufe und eine Code-Durchsicht haben **neun Fehler in meiner eigenen Arbeit** aufgedeckt (Abschnitt 7). Sieben sind behoben. Zwei sind offen:
   - ein Fehlalarm der Endabnahme: Sie misst 0 % Zoomfahrten, obwohl Zoomfahrten im Bild sind;
   - eine Lücke der Kontakt-Ton-Regel: Sie prüft die Schritte des Kindes nicht.
   
   Außerdem bleibt der Nebel auch in der neuen Stufe innerhalb einer Einstellung unsichtbar.

---

## 2. Vorgeschichte (Aufträge bis 10, kurz)

| Auftrag | Ergebnis |
|---|---|
| 1–4 (28.11.) | 2D-Befehl `/horror`, zwei Mittagsfrau-Videos mit ElevenLabs-Stimme. Der Nutzer war nicht zufrieden; ElevenLabs wird seitdem nicht benutzt |
| 5 | Animationsstudio in Blender: Referenzanalyse in 17 Punkten, Style-Bible, Architektur, Qualitätsprüfung |
| 6–8 | Hauptfigur mit 5 Outfits, 3 Monster (Mittagsfrau, Krampus, Nachtkrapp), Augenregel: riesige, offene Augen mit kleiner Pupille |
| 9 (alt) | Monster beweglich, Film „Drei Wesen“ v1 (30 s, Piper-Stimme „Thorsten“, CC0) |
| Auftrag 09 | Unabhängige Prüfung: v1 hatte übersehene Fehler. Fassung v2, neue Prüfwerkzeuge, drei Style-Bibles |
| Auftrag 10 | Mimik, Gesten, Gang mit Abrollen, lebendige Umgebungen, Kette Geschichte → Storyboard, kalibrierte Prüfungen, Stilbibliothek. Kein neues Video |

Grundsatz: Die Referenzen sind **keine 3D-Animationen**, sondern flache Papierpuppen. Gebaut werden deshalb flache Papierformen auf einer echten 3D-Bühne. Die Frage „Papier oder plastisches 3D?“ ist weiter **unbeantwortet**.

---

## 3. Was wurde verbessert?

### 3.1 Animation (Auftrag-Punkt 1)

**Warum `laufe()` weiterhin den alten Gang verwendet:** Der Standardwert ist seit Auftrag 06 `aktion="AN_Gehen"` (Pendelgang). Die besseren Gänge kamen nur auf ausdrücklichen Wunsch dazu. Selbsttest 05 und die Stilprobe verlassen sich auf den Standard. Ihn umzustellen ändert den Produktionsstandard (Vorschlag V1, nicht freigegeben).

**Sichere Integration** (`studio/bewegung.py`, alte Aufrufe unverändert):
- `laufe(..., anfang="anlauf", ende="stopp")`: Gang mit weichem Anlauf aus dem Stand und Schlussschritt in den Stand. Ohne diese Angaben arbeitet `laufe()` wie bisher.
- `gehe()` = `AN_Gehen_Natur` mit Anlauf und Schlussschritt.
- `natuerlicher_weg()` = Strecke im Takt der Referenz (1,33 Schritte/s).
- `regie.OPTIONEN_A11` nutzt das alles; der Regie-Standard bleibt `OPTIONEN_A10`.

**Schlussschritt:** Er beginnt im Fersenaufsatz eines Fußes. Dieser Fuß bleibt stehen, die Hüfte bremst gleichmäßig auf null und zieht über ihn. Der andere Fuß schwingt nach vorn und setzt mit Geschwindigkeit null auf. Oberkörper, Arme und Kopf gleiten in genau die Werte des Stehstreifens. Der Anlauf ist das Spiegelbild.

**Krampus:** `bewege(..., bodenkontakt="natur")`: Abrollen über die tiefste Hufecke, schwerer Schritt (Huf hebt langsam, fällt schnell), Aufprall mit Einsacken, Kopfnicken und Glockenschlag, Anlauf und Schlussschritt.

**Messwerte** (g, `skripte/14_gang_pruefen.py`, cm):

| Gang | Eintauchen | Rutschen je Bild | Gleiten | Ruck (Plopp) | Schweben danach |
|---|---|---|---|---|---|
| Grenzen | ≤ 0,3 | ≤ 0,3 | ≤ 0,5 | ≤ 5 | ≤ 0,5 |
| **Kind neu** (Anlauf + Schlussschritt) | 0,06 | 0,25 | 0,32 | 1,13 | 0 |
| **Krampus neu** | 0,02 | 0,05 | 0,22 | 3,26 ¹ | 0 |
| alt: Regie A10, Kind | 0,03 | 0,20 | 0,32 | **15,65** | 0 |
| alt: v2, Kind | **3,66** | 6,47 | 8,07 | 14,43 | 1,81 |
| alt: Regie A10, Krampus | 1,80 | 0,21 | 0,21 | 11,02 | **10,2** |
| alt: v2, Krampus | **3,06** | 0,35 | 0,42 | 11,56 | 0 |

¹ gewollter Aufprall beim Stampfen. Ein Plopp hatte 11–16 cm.

**Alte Gänge unverändert:** 7 von 7 alten Aufrufen sind Bild für Bild gleich, größte Abweichung 0,0 mm. Verglichen wurde mit einer Basis, die mit dem Code **vor** Auftrag 11 gemessen wurde (g).

### 3.2 Automatische Videoproduktion (Auftrag-Punkt 2)

`skripte/13_geschichte_zu_video.py` verbindet die vorhandenen Module. Neu sind nur die Verbindungsstücke (`studio/produktion.py`) und das Stufenprotokoll `ausgabe/produktion.json`. Die Stimme kommt vor der Planung, weil erst die gemessene Satzdauer den Zeitplan festlegt.

| # (Auftrag) | Schritt | Status |
|---|---|---|
| 1 | Geschichte analysieren (`studio/geschichte.py`) | getestet; nur Schlüsselwörter, keine Grammatik |
| 2 | Drehbuch-JSON (`studio/drehbuch.py`) | getestet |
| 3 | Szenen planen: Satzdauern aus der gemessenen Stimme (`studio/planung.py`) | getestet, Abweichung zur Stimme 0,007 s |
| 4 | Charaktere auswählen | getestet (aus dem Drehbuch) |
| 5 | Storyboard | getestet |
| 6 | Animationen planen (`studio/regie.py`, `OPTIONEN_A11`) | getestet in einer Geschichte |
| 7 | Kamera und Beleuchtung | Kamera getestet; **eine eigene Lichtplanung gibt es nicht** (Licht kommt aus dem Schauplatz) |
| 8 | Stimme (`werkzeuge/stimme_piper.py`, Wortzeiten gemessen) | getestet |
| 9 | Sounddesign: Schritte auf gemessenen Fußaufsätzen, Atmo je Ort, Mischung | getestet (gemessen, **nicht gehört**) |
| 10 | Untertitel aus Wortzeiten | getestet |
| 11 | Video rendern, Sperre 15 s ohne Freigabe | getestet; der Freigabe-Weg nur im Selbsttest |
| 12 | Qualitätskontrolle: Bildfolge, Video-/Tonmetrik, Endabnahme alt + kalibriert + Einzelstil, Ton-Bild, Übergänge, Verständlichkeit | getestet |
| 13 | Fehler erkennen und korrigieren (`studio/selbstkorrektur.py`) | getestet; korrigiert nur den Bildausschnitt, Bewegung und Ton werden gemeldet |
| 14 | Export `ausgabe/video_test.mp4` | getestet |

**Testgeschichte** (`projekte/test_kette/geschichte.txt`, eigens geschrieben, kein Film): „Mia ging langsam über den verschneiten Hof. Da stampfte der Krampus heran und brüllte. Später lag Mia in ihrem Zimmer im Bett. Etwas klopfte ans Fenster.“

**Läufe mit der Testgeschichte** (Belege in `projekte/test_kette/` und `projekte/test_kette_deutlich/`):

| Lauf | Auflösung, Stufe | Ergebnis |
|---|---|---|
| 1 | halb, `voll` | ganz durchgelaufen. Fand: Selbstkorrektur probierte 3× dieselbe Variante, Krampus stampfte in das Kind, falsche Sperr-Meldung, Renderzeit beim falschen Schritt, Zoom-Fehlalarm |
| 2 | voll, gewollt `deutlich`, tatsächlich `voll` | Selbstkorrektur bestätigt (1 Versuch). Angehalten, weil die Szenen noch ohne Abstandsregel gebaut waren |
| 3 | voll, gewollt `deutlich`, tatsächlich `voll` | **ganz durchgelaufen**, 411 Bilder, 58,6 min Rendern. Ergebnis unten |
| 4 | voll, `deutlich` (nach der Korrektur) | **ganz durchgelaufen**, Stufe kommt laut Protokoll an. Bildfolge bestanden (0/0), also kein Flackern durch die stärkere Umgebung. Endabnahme alt mit einem zusätzlichen Fehler: Detaildichte 0,0154 statt 0,0164. Sichtbar anders als Lauf 3 sind vor allem die Ast-Schatten im Zimmer. Den Scheinwerfer sieht man in der Testsequenz nicht, weil seine Durchgänge nicht in die Zimmer-Totale fallen. Vergleichsclip: `docs/clips/13_testsequenz_voll_deutlich.mp4` |

**Lauf 3 (Standardstufe `voll`) – Ergebnisse (g):**
- Planung: 4 Einstellungen, 13,7 s, Abweichung zur Stimme 0,007 s.
- Selbstkorrektur: Runde 1 fand 1 Fehler (Kopf des Kindes oben angeschnitten). Korrektur „höher“ (+0,228 m), in Runde 2 gelöst: 0 Fehler, 1 Hinweis. Fingerabdrücke unverändert.
- Kleinster Abstand Kind–Krampus in allen 221 Bildern der ersten Szene: 1,14 m (Lauf 1: Überschneidung).
- Bildfolge bestanden (0/0). Übergänge bestanden (0/0). Bildanalyse: 0 Fehler, 1 Hinweis (Tempo einer Hornspitze).
- Ton: −16,6 LUFS, Spitze −1,5 dBTP, Stimme 9,9 dB über der Begleitung. Ton-Bild-Prüfung: 10 von 11 Klängen deutlich, der erste Kinderschritt schwach (3,4 dB). Die 5 Stampfer liegen genau auf dem Hufaufsatz (0 ms).
- Verständlichkeit: 23 von 26 Wörtern („verschneiten Hof“ → „Verschneidenhof“, „im“ → „in“).
- Endabnahme alt: durchgefallen. 1 Fehler, und der ist ein Fehlalarm (0 % Zoomfahrten). Kalibriert und Einzelstil: ebenfalls durchgefallen, unter anderem Korn, Lautheitsumfang, Pause nach Satzende, Anteil dunkler Bilder. Bei 13,7 s sind diese Stilmerkmale kaum aussagekräftig.
- Export: `projekte/test_kette/ausgabe/video_test.mp4`, 13,7 s, 1080 × 1920, MD5 `64bedcae63e55a510082a388b5903154`.

**Eigene Sichtprüfung von Lauf 3 (s):**
- Das Kind geht und steht mit beiden Füßen. Bei 5,0 s ist nur der Krampus im Bild, ohne Überschneidung.
- **Neuer Befund:** In der letzten Einstellung schneidet der obere Bildrand ab etwa 12 s den Bommel der Mütze an. Die Prüfung meldet das nicht, weil sie nur die Kopfform vermisst.

**Lücke in der Prüfung, gefunden in Lauf 3:** Die Kontakt-Ton-Regel prüft die Schritte des Kindes (`schritt_weich`) nicht, nur `stampfen`, `schritt` und `tritt`. Einmalig nachgemessen liegen alle 5 Kinderschritte genau auf dem Fußaufsatz (0 ms). Die Regel selbst habe ich nicht geändert (Vorschlag V12).

**Selbst gefundener Fehler in der Kette:** `--lebendig deutlich` war wirkungslos, weil der Wert „voll“ aus dem Drehbuch Vorrang hatte. Lauf 2 und 3 liefen deshalb in `voll`. Behoben, mit 4 neuen Tests und einem Probelauf ohne Rendern geprüft.

### 3.3 Automatische Fehlerkorrektur (Auftrag-Punkt 3)

`studio/selbstkorrektur.py` (ohne Blender testbar) ersetzt in der neuen Kette die Logik aus Auftrag 10. Regeln:

1. **Nur messbare Verbesserung bleibt.** Sonst wird zurückgenommen, der beste gemessene Stand bleibt.
2. **Keine neuen Anschnitte.** Ein Versuch mit neuem Anschnitt von Kopf, Füßen oder Silhouette wird zurückgenommen, auch wenn die Punktzahl sinkt.
3. **Eine Änderung je Einstellung und Runde**, benachbarte Einstellungen nie in derselben Runde. Die nächste Einstellung wird mitbewertet (Kamerasprung).
4. **Kein Stand zweimal** (Tabu-Liste); feste Reihe von Varianten je Befund.
5. **Feste Grenzen:** Ausschnitt höchstens 1,5-mal weiter, höchstens 35 % der Bildbreite seitlich und 25 % der Höhe senkrecht, höchstens 3 Versuche je Einstellung. Danach Meldung „nicht automatisch lösbar“ mit Grund.
6. **Nur Kamerawerte.** Figuren, Kleidung und Gesichter werden nie angefasst. Die Fingerabdrücke werden in jeder Runde geprüft.

Selbsttest: **23 von 23** (g), mit Fallen für Pendeln, gegenläufige Befunde, Nachbarn, Grenzen und unlösbare Fälle. Ehrlich: In der einfachen Falle pendelt auch die alte Logik nicht. Der Test zeigt dort nur, dass die neue eine Runde schneller ist.

### 3.4 Umgebungen (Auftrag-Punkt 4)

Neue Stufe `lebendig="deutlich"`, alles aus `voll`, nur stärker:
- **Kornfeld:** Wolkenschatten dunkler und schneller, Böen stärker, mehr Krähen und Spreu.
- **Kinderzimmer:** Scheinwerfer eines vorbeifahrenden Autos (Lichtbewegung), stärkere Ast-Schatten und ein zweiter Ast, Wolken dimmen das Mondlicht stärker, Vorhänge.
- **Regen hinter dem Fenster:** dichter, heller, längere Striche, dazu Tropfen außen an der Scheibe.
- **Nebel** in Dorf, Hof und Gasse: Schwaden dichter und schneller.

**Alte Stufen unverändert:** 10 von 10 Schauplatz-Fingerabdrücken gleich, Gegenprobe 5 von 5 (g).

**Neuer, strengerer Maßstab:** Eine Bewegung muss **innerhalb von 2 Sekunden** mindestens 0,5 % des Bildes um mehr als 10 Graustufen verändern. Geprüft in 4 Zeitfenstern; in mindestens 2 Fenstern = „deutlich“, in 1 Fenster = „zeitweise deutlich“, sonst „schwach“. Der alte Maßstab aus Auftrag 10 bewies nur, dass sich überhaupt etwas bewegt.

**Ergebnis mit dem strengen Maßstab** (g, Probeclips ohne Figuren, `qa/berichte/umgebung_auftrag11.md`). Gezählt sind verschiedene Bewegungen, die deutlich bzw. zeitweise deutlich sichtbar sind ¹:

| Schauplatz | `voll` (Standard) | `deutlich` (neu) | Was in `deutlich` sichtbar dazukommt |
|---|---|---|---|
| Kornfeld | 1 + 0 | 2 + 0 | Wolkenschatten (11–21 % des Bildes in 2 s) |
| Kinderzimmer mit Regen | 0 + 2 | 5 + 2 | Mondlicht, Wolkenschatten, Ast-Schatten, **Regen hinter dem Fenster** (0,6–0,9 %), **Tropfen an der Scheibe**; zeitweise der **Scheinwerfer** (11,6 % in einem Fenster) |
| Winterhof | 1 + 0 | 1 + 0 | nichts. Schnee war schon sichtbar, **Nebel bleibt schwach** |
| Dorfstraße | 0 + 0 | 0 + 0 | nichts; **alles bleibt schwach**, auch der Nebel |
| Gasse | 1 + 0 | 1 + 0 | nichts. Wolken waren schon sichtbar, **Nebel bleibt schwach** |

¹ Wirken zwei Gruppen auf dieselben Objekte (Korn/Böen, Schnee/Schneetreiben, Gras/Böen), kann das Messwerkzeug sie nicht trennen. Sie zählen hier als eine Bewegung.

**Erreicht:** Licht (Mondlicht, Scheinwerfer zeitweise), Schatten (Ast, Wolken), Regen hinter dem Fenster und Kornfeld (Wolkenschatten). Das zeigen die Messung und meine Sichtprüfung der Vergleichsclips (s).

**Nicht erreicht:**
- **Nebel:** In allen drei Schauplätzen ändert sich in 2 s praktisch nichts. Über 45 s verändern die Schwaden mehr Fläche als in `voll`: Hof 2,8 → 4,9 %, Dorf 11,6 → 13,1 %, Gasse 17,9 → 23,7 %. Für eine Einstellung ist das zu langsam. An den Bildern sieht man einen Dunstschleier, dessen Bewegung in 4 s kaum zu erkennen ist (s).
- In `deutlich` messen die **Vorhänge** schwächer als in `voll`.
- Krähen, Spreu, Staub, Sterne, Fledermäuse, Laternen und der zweite Ast-Schatten bleiben schwach.
- Die **Dorfstraße** ist in beiden Stufen ohne eine einzige deutlich sichtbare Bewegung.

**Kritik aus der Sichtprüfung:** Der Scheinwerfer ist ein runder Lichtfleck, der auch über Scheibe und Mond wandert. Physikalisch überzeugend ist das nicht. In der Testsequenz aus Lauf 4 ist der Unterschied zu `voll` gering, sichtbar vor allem an den Ast-Schatten.

**Vergleichsclips** (links `voll`, rechts `deutlich`), alle in `docs/clips/`:
- `13_umgebung_kornfeld_voll_deutlich.mp4`
- `13_umgebung_kinderzimmer_regen_voll_deutlich.mp4`
- `13_umgebung_winterhof_nebel_voll_deutlich.mp4`
- `13_umgebung_dorfstrasse_nebel_voll_deutlich.mp4`
- `13_umgebung_gasse_nebel_voll_deutlich.mp4`
- `13_testsequenz_voll_deutlich.mp4`

### 3.5 Qualitätskontrolle (Auftrag-Punkt 5)

**Unstimmigkeit 124 / 150 geklärt:**
- „124“ = Selbsttests 05 (30) + Prüfwerkzeuge (49) + Stile (18) + Automatik (27), **ohne** Skript 09.
- „150“ = dieselben **mit** Skript 09 (26).
- Beide Zahlen stimmen für ihre Abgrenzung, die Abgrenzung stand aber nirgends.
- Nie mitgezählt wurden: die fehlerfreie Ausgangsszene von Skript 05 (also 31 Prüfungen) und die 3 Profilprüfungen.

**Neues Testinventar** (`qa/testinventar.py`, zählt aus den letzten Protokollen, g):
- **Testfälle insgesamt: 243**, davon bestanden 243 (je Skript: pw 49, gang 33, 05 31, automatik 27, 09 26, korrektur 23, kette 18, stile 18, umgebung 15, profile 3).
- Je Art: erkennt_fehler 76, funktion 54, logik 53, unveraendert 29, kein_fehlalarm 24, daten 7.
- Bis Auftrag 10 (fünf Skripte): 151 Fälle, ohne die fehlerfreie Ausgangsszene 150.
- **Verschiedene geprüfte Regeln oder Mechanismen: 147.**
- Tests, in denen ein Werkzeug einen eingebauten Fehler finden muss: 76.
- **Verschiedene Fehlerarten, deren Erkennung getestet ist: 56.**
- **Überschneidungen:** 33 Regeln werden mehrfach geprüft (Grenzwerte, Varianten, je Stil, je Outfit). 9 Fehlerarten werden von mehreren Regeln oder Werkzeugen erkannt, gewollt auf verschiedenen Stufen (z. B. „Kopf unter dem Untertitel“ in der Szenenprüfung und in der Bildanalyse). Die vollständigen Listen stehen in `qa/berichte/testinventar.md`.
- Nicht eingeordnet: 0; im Protokoll nicht gefunden: 0.

**Kalibrierte Toleranzen laufen parallel:** Die Kette schreibt für jede Testsequenz drei Endabnahmen: alte Regeln (entscheiden), kalibrierte Regeln (laufen nur mit) und Einzelstil. Der Produktionsstandard ist **nicht** geändert.

### 3.6 Audio (Auftrag-Punkt 6)

- **Liste aller 14 Audiospuren** des Horror-Projekts mit gemessener Länge, Lautheit und Spitze (`docs/hoerpruefung/audiospuren.json`). Alle lassen sich bereitstellen: 7 liegen im Repository, 7 nur lokal (lassen sich neu erzeugen).
- **Hörpaket:** 9 MP3-Dateien, rund 4 MB:
  - Drei Wesen v2 als Mischung sowie getrennt Stimme, Musik und Atmo, Effekte
  - Drei Wesen v1 zum Vergleich
  - die Testsequenz als Mischung und in drei Einzelspuren
- **Hörprotokoll** (`docs/hoerpruefung/HOERPROTOKOLL.md`): allgemeine Fragen je Mischung, eine Zeile je Klang mit Zeitpunkt zum Ankreuzen, Messhinweise (z. B. „erster Kinderschritt schwach“).
- **Ich habe nichts davon angehört und behaupte nicht, dass es gut klingt.**

---

## 4. Welche Funktionen sind jetzt integriert?

| Funktion | Wo | Standard? | Status |
|---|---|---|---|
| Gang mit Anlauf und Schlussschritt | `bewegung.laufe(anfang, ende)`, `gehe()`, Regie A11, Kette | nein (V1) | getestet (Gangtest, Testsequenzen) |
| Krampus-Stampfen mit Abrollen | `monsterbewegung.bewege(bodenkontakt="natur")`, Regie A11 | nein | getestet (Gangtest, Testsequenzen) |
| Natürliches Tempo Gehen | `natuerlicher_weg()`, Regie A11 | nein | getestet |
| Natürliches Tempo Rennen | `natuerlicher_weg(..., "AN_Rennen")`, Regie A11 | nein | getestet nur im Gangtest (Takt 3 Schritte/s); **in keiner Geschichte** |
| Mindestabstand 0,9 m zwischen Figuren | Regie A11 | nein | getestet in einer Geschichte |
| Schritt-Töne auf gemessenen Fußaufsätzen | Regie A11, Tonmischung | nein | getestet (Ton-Bild-Prüfung) |
| Kette Geschichte → Video, 14 Schritte | `skripte/13` | neuer Weg neben `skripte/12` (V6) | getestet mit einer Testgeschichte |
| Sperre 15 s ohne Freigabe | `produktion.render_grenze` | ja | getestet |
| Selbstkorrektur ohne Pendeln | `studio/selbstkorrektur.py`, nur in `skripte/13` | in der neuen Kette | getestet (Selbsttest, echte Läufe) |
| Umgebungsstufe `deutlich` | `studio/schauplatz.py`, `--lebendig deutlich` | nein (V4) | getestet (Fingerabdrücke, Messung, Sichtprüfung, Lauf 4); Nebel nicht erreicht |
| Strenger Sichtbarkeitsmaßstab | `qa/umgebung_messen.py`, `skripte/10 --fenster` | Messwerkzeug | getestet |
| Endabnahme kalibriert parallel | `skripte/13`, Schritt 12 | nein (V3) | getestet (läuft mit, entscheidet nichts) |
| Testinventar | `qa/testinventar.py` | – | getestet |
| Alle Tests mit einem Befehl | `qa/alle_tests.py` | – | getestet |
| Hörpaket und Hörprotokoll | `werkzeuge/hoerpruefung.py` → `docs/hoerpruefung/` | – | erstellt; **Hörprüfung durch einen Menschen: offen** |

**Nicht integriert oder nicht vorhanden:** Lichtplanung je Einstellung, Rennen mit Anlauf und Stopp, Knöchelgelenk, Textanalyse mit Grammatik, neu gebaute Bibliothek der Bewegungen (V8).

---

## 5. Welche Tests wurden ausgeführt?

Ausgeführt mit `python qa/alle_tests.py` am 2026-11-29 15:23:25 (Code-Stand gleich Commit `2491cfd`; danach wurde kein Code mehr geändert). Protokoll: `qa/berichte/alle_tests.md`.

| Test | Ergebnis | Rückgabe | Dauer |
|---|---|---|---|
| 05 Szenenpruefung, 30 eingebaute Fehler | 30 von 30 | 0 | 26.4 s |
| 09 Figuren, Mimik, Gesten, Fingerabdruecke | 26 von 26 | 0 | 10.3 s |
| 14 Gangarten (alt unveraendert, neu mit Grenzen) | 33 von 33 | 0 | 3.2 s |
| 15 Schauplatz-Fingerabdruecke (neuer Code) | 15 Fingerabdruecke geschrieben | 0 | 4.4 s |
| Umgebung unveraendert (alt gegen neu) | 15 von 15 | 0 | 0.0 s |
| Pruefwerkzeuge | 49 von 49 | 0 | 4.4 s |
| Stilbibliothek | 18 von 18 | 0 | 0.5 s |
| Automatik (Geschichte -> Plan) | 27 von 27 | 0 | 0.0 s |
| Selbstkorrektur | 23 von 23 | 0 | 0.0 s |
| Produktionskette (Bausteine) | 18 von 18 | 0 | 0.2 s |
| Stilprofile = Messdaten | 3 von 3 | 0 | 0.2 s |
| Testinventar | TESTINVENTAR 243 Faelle, 147 Regeln, 56 Fehlerarten; nicht eingeordnet 0, nicht gefunden 0 | 0 | 0.2 s |

**Echte Läufe zusätzlich zu den Testskripten:**
- Kette Lauf 1–4 mit der Testgeschichte (Abschnitt 3.2).
- Kette ohne Rendern mit `--lebendig deutlich` in einer Kopie: Die Stufe kommt in beiden Szenen an.
- **Wiederholung des Demo-Laufs aus Auftrag 10** (`skripte/12`) in einer Kopie:
  - Vermessung, Korrekturen, alle 4 Videoanalysen, Untertitel und Tonpläne sind Byte für Byte gleich.
  - Die 12 Storyboard-Bilder sind Pixel für Pixel gleich.
  - Abweichend sind nur Projektname und Pfad (`qa/berichte/a10_demo_wiederholung.md`).
- Umgebungsmessung mit Probeclips `voll` und `deutlich` für 5 Schauplätze, dazu eigene Sichtprüfung.
- Gangbilder und Gangclips, selbst angesehen.

---

## 6. Welche Ergebnisse wurden erzielt?

| Bereich | Vorher | Jetzt | Beleg |
|---|---|---|---|
| Plopp am Gangende (Kind) | 15,65 cm/Bild² (Regie A10) | 1,13 | Gangtest (g) |
| Eintauchen der Füße | 3,66 cm (v2) | 0,06 cm | Gangtest (g) |
| Eintauchen der Hufe | 3,06 cm (v2) | 0,02 cm | Gangtest (g) |
| Schwebender Huf nach dem Gehen | 10,2 cm (Regie A10) | 0 cm | Gangtest (g) |
| Tempo des Kindes | 3,5 Schritte/s (Regie A10) | 1,30 Schritte/s (Referenz 1,33) | Gangtest (g) |
| Alte Gänge | – | 7 von 7 unverändert (0,0 mm) | Gangtest (g) |
| Abstand Kind–Krampus | 0,02 m ohne Abstandsregel (Überschneidung in Lauf 1) | 1,14 m | Lauf 3 (g) |
| Selbstkorrektur | dieselbe Variante 3× probiert, ungelöst | nach 1 Versuch gelöst | Lauf 1 → Lauf 3 (g) |
| Kette | endete beim Storyboard | endet beim fertigen MP4, alle Prüfungen laufen mit | Lauf 3 (g) |
| Sichtbare Umgebungsbewegung (streng) | siehe Tabelle 3.4 | siehe Tabelle 3.4 | Probeclips (g, s) |
| Testfälle | 150 bzw. 124 (unklar abgegrenzt) | 243, alle bestanden, 56 Fehlerarten | Testinventar (g) |
| Audio | nie für Menschen aufbereitet | Hörpaket und Protokoll | `docs/hoerpruefung/` |

---

## 7. Welche Fehler bestehen weiterhin?

**Eigene Fehler, die Auftrag 11 aufgedeckt hat**

| # | Fehler | Gefunden durch | Stand |
|---|---|---|---|
| 1 | `docs/11` behauptete, nach dem Gehen bleibe „die letzte Gangpose stehen“. Gemessen sprangen die Füße in einem Bild 13,7 cm | Gangmessung | behoben (Schlussschritt), Beschreibung korrigiert |
| 2 | Selbstkorrektur probierte dreimal dieselbe Variante (rechnete mit der Messung eines verworfenen Versuchs) | Kettenlauf 1 | behoben, Tests ergänzt; in Lauf 2–4 nach einem Versuch gelöst |
| 3 | Der Krampus stampfte in das Kind hinein (5,0 s) | Sichtprüfung Lauf 1 | behoben: Mindestabstand 0,9 m, Abstand jetzt 1,14 m statt 0,02 m |
| 4 | Protokoll meldete „Film vollständig (Freigabe)“ für eine Testsequenz | Lauf 1 | behoben |
| 5 | Renderzeit stand beim falschen Schritt | Lauf 1 | behoben |
| 6 | `--lebendig deutlich` war in der Kette wirkungslos: Das Drehbuch trägt immer „voll“ ein und hatte Vorrang | Auswertung Lauf 3 | behoben, 4 Tests, Lauf 4 |
| 7 | `natuerlicher_weg()` rechnete Rennen mit der Schrittweite des Gehens (27° statt 42°) | Code-Durchsicht | behoben, im Gangtest geprüft, in keiner Geschichte |
| 8 | Endabnahme misst 0 % Zoomfahrten, obwohl die Push-ins da sind (+9,2 % / +6,4 %, unabhängig gemessen) | Lauf 1 | **offen**, Ursache ungeklärt |
| 9 | Die Kontakt-Ton-Regel (Auftrag 10) prüft die Kinderschritte `schritt_weich` nicht, obwohl die Berichte 11 und 12 es so beschreiben | Auswertung Lauf 3 | **offen** (V12); einmalig nachgemessen: 0 ms Versatz |

**Weiter bestehende Mängel und Grenzen**

1. **Ton:** nie von einem Menschen gehört.
2. **Nebel:** auch in `deutlich` innerhalb von 2 s nicht sichtbar (Abschnitt 3.4). Die Vorhänge im Kinderzimmer messen in `deutlich` schwächer als in `voll`. Der Scheinwerfer wirkt als runder Fleck auch über der Fensterscheibe, das ist physikalisch nicht überzeugend (s).
3. **Bommel der Mütze angeschnitten** in der letzten Einstellung der Testsequenz. Die Prüfung vermisst nur die Kopfform und meldet es nicht.
4. **Kontakt-Ton-Regel** prüft die Schritte des Kindes nicht (V12).
5. **Zoom-Fehlalarm** in `qa/videometrik.py`, Ursache offen.
6. **Rennen** ohne Anlauf und Stopp: Die Pose springt beim Wechsel. Es gibt kein Knöchelgelenk.
7. **Textanalyse nur über Schlüsselwörter.** Verneinung, Rückblende und „wer ist sie“ werden nicht sicher erkannt.
8. **Keine Lichtplanung je Einstellung.** Es gibt nur eine Stimme (Piper „Thorsten“).
9. **Die Abstandsregel gilt nur in `OPTIONEN_A11`.** Die alte Regie lässt Figuren weiter ineinanderlaufen.
10. **v1 und v2** behalten ihre Mängel aus Auftrag 10 (Eintauchen, wenig Korn, Krampus-Augenringe). Neu rendern wäre eine Videoproduktion und braucht deine Freigabe.
11. **Die Textanalyse wählt für den Krampus immer die Variante mit deutlichen Augenringen.** Der Standard der Bibliothek bleibt „dunkel“. Das stand bisher in keinem Bericht.
12. **Kaum erprobt:** Die Kette ist an **einer** Testgeschichte erprobt (2 Szenen, 4 Sätze, ein Monster). Grenzen und Toleranzen beruhen auf wenigen Fällen.
13. `bewege(..., bodenkontakt=True)` überschreibt bei einem zweiten Aufruf die Aktion des ersten. Das ist alter Code und unverändert; die neue Variante hat das Problem nicht.

---

## 8. Welche Dateien wurden verändert?

Ausführliche Liste: `docs/13_PRODUKTIONSINTEGRATION_UND_AUTOMATISIERUNG.md`, Abschnitt 10. Alles liegt im Ordner `animationsstudio/`.

- **Geändert:** `studio/bewegung.py`, `studio/monsterbewegung.py`, `studio/regie.py`, `studio/schauplatz.py`, `studio/leben.py`, `studio/drehbuch.py`, `skripte/10_umgebung_pruefen.py`, `qa/umgebung_messen.py`, `README.md`, `.gitignore`. Alte Aufrufe verhalten sich nachweislich gleich.
- **Neu – Code:** `skripte/13_geschichte_zu_video.py`, `skripte/14_gang_pruefen.py`, `skripte/15_umgebung_fingerabdruck.py`, `studio/produktion.py`, `studio/selbstkorrektur.py`, `werkzeuge/hoerpruefung.py`, `qa/alle_tests.py`, `qa/testinventar.py`, `qa/kette_selbsttest.py`, `qa/selbstkorrektur_selbsttest.py`, `qa/umgebung_unveraendert.py`, Vergleichsdaten in `qa/referenz/`.
- **Neu – Ergebnisse:** `projekte/test_kette/`, `projekte/test_kette_deutlich/`, `docs/hoerpruefung/`, Gang- und Umgebungsclips in `docs/clips/`, Gangbilder in `docs/bilder/`, Prüfberichte in `qa/berichte/`.
- **Nicht verändert:** die Filme v1 und v2, die Demo aus Auftrag 10, `skripte/12`, die Bibliothek, `qa/videoanalyse.py`, `qa/stilvergleich.py`, alle Figuren und Monster.

---

## 9. Wie weit ist die automatische Videoproduktion?

**Technisch:** Aus einer Geschichte entsteht ohne Handeingriff ein geprüftes MP4. Alle 14 Schritte sind verbunden, jeder Schritt steht mit Status und Messwerten im Protokoll.

**Erprobt ist das mit einer einzigen Testgeschichte von 13,7 s** (2 Szenen, ein Kind, ein Monster). Ein Film über 15 s ist gesperrt, bis du ihn freigibst.

**Renderzeit eines ganzen Films ohne Grafikkarte**
- Lauf 3: 8,3–8,8 s je Bild, gemessen neben anderen Prozessen.
- Allein auf dem Rechner (Auftrag 10, „Drei Wesen“): 4,4–4,8 s je Bild.
- Für 175 s also grob 6,5 bis 13 Stunden (Schätzung).

| Teil | Stand |
|---|---|
| Geschichte → Drehbuch | funktioniert für einfache Sätze; nur Schlüsselwörter, keine Grammatik |
| Drehbuch → Plan, Szenen, Kamera | funktioniert; Licht nur aus dem Schauplatz |
| Animation | Gehen und Stampfen mit weichen Übergängen; Rennen noch ohne |
| Stimme, Untertitel, Ton | funktioniert technisch; **nicht gehört** |
| Prüfung und Selbstkorrektur | funktioniert; korrigiert nur den Bildausschnitt, meldet den Rest; zwei Prüflücken (Mütze, Kinderschritte) und ein Fehlalarm (Zoom) bekannt |
| Ganzer Film | möglich, aber gesperrt und ungetestet |

**Meine Einschätzung:** Die Kette ist ein funktionierendes Gerüst. Sie ist noch kein zuverlässiges Produktionssystem. Dafür fehlen ein Film mit einer echten Geschichte, ein menschliches Urteil über Bild und Ton und mehr als eine Testgeschichte.

---

## 10. Empfehlung für den nächsten Schritt

1. **Du siehst und hörst dir die Testsequenzen an** und füllst das Hörprotokoll aus:
   - `projekte/test_kette/ausgabe/video_test.mp4` (Stufe `voll`, Standard)
   - `projekte/test_kette_deutlich/ausgabe/video_test.mp4` (Stufe `deutlich`)
   - `docs/hoerpruefung/HOERPROTOKOLL.md`

   Erst ein menschliches Urteil zeigt, ob das, was die Messungen „bestanden“ nennen, gut aussieht und gut klingt.
2. **Danach, mit deiner Freigabe (V10):** ein echter kurzer Film (etwa 30 s) durch die Kette, vollständig abgenommen. Erst das prüft die Kette an einer richtigen Geschichte.
3. **Parallel, ohne Freigabe möglich, weil sich dabei kein Standard ändert:**
   - den Zoom-Fehlalarm in `qa/videometrik.py` klären;
   - Rennen mit Anlauf und Stopp;
   - in der Stufe `deutlich` Nebel, der sichtbar zieht, und den Scheinwerfer als Fensterlicht statt rundem Fleck – als Probeclips, über die du entscheidest;
   - eine zweite und dritte Testgeschichte (Rennen, Wetter, zwei Monster).

---

## 11. Offene Freigaben (nichts davon umgesetzt)

| Nr. | Vorschlag |
|---|---|
| V1 | `laufe()` ohne Angabe = `AN_Gehen_Natur` mit Anlauf und Schlussschritt |
| V2 | Fußgelenk als eigener Knochen (ändert die Fingerabdrücke) |
| V3 | kalibrierte Toleranzen als Standard, dazu Filmkorn im Zusammenbau |
| V4 | `lebendig="deutlich"` als Standard |
| V5 | Krampus mit deutlichen Augenringen als Standard |
| V6 | Kette `skripte/13` als Standardweg |
| V7 | Zeiten in Sekunden statt Bildnummern (Voraussetzung für 60 fps) |
| V8 | Bibliothek neu aufbauen |
| V9 | Gesichtsdetails und Kontakt-Ton fest in die Endabnahme |
| **V10 (neu)** | Freigabe für einen ersten vollständigen Film durch die Kette |
| **V11 (neu)** | Regie-Standard auf `OPTIONEN_A11` umstellen (`skripte/12` würde sich dann ändern) |
| **V12 (neu)** | Die Kontakt-Ton-Regel prüft auch `schritt_weich`, die Schritte des Kindes. Das ändert Prüfergebnisse, auch für v1 und v2 |
| **V13 (neu)** | Die Kopfvermessung der Bildanalyse bezieht Kopfbedeckungen (Mütze, Bommel) ein. Das ändert Prüfergebnisse |

**Ältere Grundsatzfragen** (weiter offen): Papier oder plastisches 3D? Weiter in der Cloud ohne Grafikkarte rendern oder auf einem eigenen PC? Die drei fehlenden Referenzvideos hochladen? Stimme Piper (kostenlos) oder ElevenLabs (kostenpflichtig)?

---

## 12. Bewertung (eigene Schätzung, 1–10, bitte unabhängig prüfen)

Die Spalten „bis A09“ und „nach A10“ stammen aus `docs/12`.

| Kriterium | bis A09 | nach A10 | nach A11 | Begründung für A11 |
|---|---|---|---|---|
| Charakterdesign | 7 | 7,5 | 7,5 | unverändert |
| Animation | 5 | 5,5 | 6 | Anlauf und Schlussschritt ohne Springen und Eintauchen, Krampus mit Abrollen; Rennen ohne Übergang, kein Knöchel |
| Kameraarbeit | 6 | 6 | 6 | Selbstkorrektur besser; Bommel-Anschnitt unbemerkt |
| Beleuchtung | 6 | 6,5 | 6,5 | Scheinwerfer und stärkere Mondabdunklung nur in `deutlich`; keine Lichtplanung |
| Umgebungen | 7 | 7 | 7 | `deutlich` macht Schatten, Regen und Licht sichtbar, nicht aber den Nebel; nicht Standard |
| Materialien | 6 | 6 | 6 | unverändert (Korn) |
| Sounddesign | 5 | 5 | 5 | Kinderschritte auf den Fußaufsätzen; nicht gehört |
| Schnitt | 6 | 6 | 6 | unverändert |
| Technische Qualität | 8 | 8 | 8 | Bildfolge der Testsequenz ohne Befund |
| Wiederverwendbarkeit | 7 | 7,5 | 7,5 | Kette aus bestehenden Modulen |
| Automatisierungsgrad | 3 | 5 | 6,5 | bis zum MP4 automatisch, aber nur an einer Testgeschichte erprobt |
| Zuverlässigkeit der QA | 5 | 6 | 6 | Testinventar und Selbstkorrektur besser; dafür zwei neu entdeckte Prüflücken und ein Fehlalarm |
| **Gesamt** | **5,8** | **6,3** | **6,5** | Mittelwert, Schätzung |

---

## 13. Zum Nachprüfen

**Voraussetzungen:** Blender 5.2 LTS; Python 3 mit `numpy`, `scipy`, `opencv-python-headless`, `faster-whisper`, `piper-tts`.

**Befehle** (aus `animationsstudio/`, `B=blender`):

```bash
python qa/alle_tests.py                       # alle Testskripte (rund 1 Minute), Protokoll qa/berichte/alle_tests.md
$B -b --factory-startup -P skripte/14_gang_pruefen.py -- --bilder               # Gangtest mit Bildern und Clips
$B -b --factory-startup -P skripte/13_geschichte_zu_video.py -- projekte/test_kette --stil STYLE_002 --qualitaet sendung
$B -b --factory-startup -P skripte/13_geschichte_zu_video.py -- projekte/test_kette_deutlich --stil STYLE_002 --qualitaet sendung --lebendig deutlich
$B -b --factory-startup -P skripte/10_umgebung_pruefen.py -- --ziel ORDNER --orte kornfeld,kinderzimmer --stufen voll,deutlich --wetter kinderzimmer:regen --fenster --clip 4 --clip-prozent 50
python qa/umgebung_messen.py ORDNER --paar voll deutlich
python werkzeuge/hoerpruefung.py              # Hörpaket neu erzeugen
```

Jeder Kettenlauf braucht ohne Grafikkarte rund eine Stunde. Er überschreibt `ausgabe/` des Projekts und die Berichte `qa/berichte/kette_<projekt>_*`.

**Prüfsummen:**
- `projekte/drei_wesen/video.mp4` (v1): MD5 `862bd57113518069f8f925c18beeab17`, unverändert
- `projekte/drei_wesen/video_v2.mp4` (v2): MD5 `f411208ea484db369a940815b56b57d9`, unverändert
- `projekte/test_kette/ausgabe/video_test.mp4` (Lauf 3): MD5 `64bedcae63e55a510082a388b5903154`
- `projekte/test_kette_deutlich/ausgabe/video_test.mp4` (Lauf 4): MD5 `cbeda87abb8403f5a5aea0b28db34fa6`

**Was eine prüfende KI besonders kontrollieren sollte**
1. Misst der strenge Sichtbarkeitsmaßstab, was er behauptet (`qa/umgebung_messen.py`, Fenster und Einzeltest)? Die Einzeltests trennen Korn und Böen nicht.
2. Ist die Selbstkorrektur wirklich frei von Pendeln, auch außerhalb der künstlichen Testwelt (`qa/selbstkorrektur_selbsttest.py`)?
3. Sind die alten Gänge wirklich unverändert? `qa/referenz/gang_basis_a10.json` wurde mit dem Code vor Auftrag 11 erzeugt.
4. Stimmen die Testzahlen? `qa/testinventar.py` zählt aus den Protokollen; jeder Fall muss eingeordnet sein.
5. Sind die Testsequenzen gut? Das kann nur ein Mensch beurteilen, Bild und Ton.
