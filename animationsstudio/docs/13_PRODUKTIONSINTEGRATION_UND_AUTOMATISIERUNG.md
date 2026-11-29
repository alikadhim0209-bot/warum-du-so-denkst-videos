# 13 – Produktionsintegration und Automatisierung (Auftrag 11)

Stand: 29.11.2026 · Branch `ccr-228fa3e2-1dl3xu` · Blender 5.2.5 LTS, ohne Grafikkarte (4 CPU-Kerne)

Dieser Bericht ist für die unabhängige Kontrolle geschrieben.

- **(g)** = mit einem Skript aus dem Repository gemessen.
- **(s)** = an gerenderten Einzelbildern selbst angesehen.
- **getestet** = ein Test oder ein echter Lauf hat die Funktion ausgeführt und ein Ergebnis geliefert.
- **nur implementiert** = Code vorhanden, aber nicht von einem Test oder Lauf bestätigt.

Ich kann **keinen Ton hören**: Alle Tonangaben sind Messwerte. Videos kann ich nur als Einzelbilder ansehen.

Arbeitsregel 7 wurde eingehalten: **Kein Film wurde produziert.**
- Erzeugt wurden nur technische Tests, Probeclips ohne Handlung und zwei 13,7 s lange Testsequenzen derselben eigens geschriebenen Testgeschichte (Stufe `voll` und `deutlich`).
- v1 und v2 von „Drei Wesen“ sind unverändert.

---

## 0. Kurzfassung

| Teil | Ergebnis | Status | Beleg |
|---|---|---|---|
| 1 Animation | Gang mit **Anlauf und Schlussschritt** (`laufe(..., anfang="anlauf", ende="stopp")`, `gehe()`). Krampus-Stampfen mit Abrollen, Aufprall und Stopp. Alte Gänge Bild für Bild unverändert (7 von 7, Abweichung 0,0 mm) | getestet (33/33) | `skripte/14_gang_pruefen.py`, `qa/berichte/gang_auftrag11.md`, `docs/bilder/13_gang_*.jpg`, `docs/clips/13_gang_*.mp4` |
| 2 Kette Geschichte → Video | Alle 14 Schritte verbunden, aus vorhandenen Modulen. Sperre: ohne Freigabe höchstens 15 s | getestet mit einer Testgeschichte (13,7 s): Lauf 1 (halbe Auflösung), Lauf 3 (`voll`) und Lauf 4 (`deutlich`) ganz durchgelaufen, Lauf 2 nach der Selbstkorrektur angehalten | `skripte/13_geschichte_zu_video.py`, `projekte/test_kette/ausgabe/`, `projekte/test_kette_deutlich/ausgabe/` |
| 3 Selbstkorrektur | Nur gemessene Verbesserungen bleiben, keine neuen Anschnitte, kein Stand doppelt, Nachbar-Einstellung mitbewertet, feste Grenzen | getestet (23/23 + echter Lauf) | `studio/selbstkorrektur.py`, `qa/selbstkorrektur_selbsttest.py` |
| 4 Umgebungen | Neue Stufe `lebendig="deutlich"` und strengerer Maßstab (in 2 s mindestens 0,5 % des Bildes, mehr als 10 Graustufen). Sichtbar besser: Schatten, Licht, Regen hinter dem Fenster, Wolkenschatten im Kornfeld. **Nebel nicht erreicht.** Alte Stufen Bit für Bit unverändert (15/15) | getestet | `qa/berichte/umgebung_auftrag11.md`, `docs/clips/13_umgebung_*_voll_deutlich.mp4`, `skripte/15_umgebung_fingerabdruck.py` |
| 5 Qualitätskontrolle | Testinventar: Unstimmigkeit 124/150 geklärt. Kalibrierte Toleranzen laufen in der Kette parallel, Standard bleibt „alt“ | getestet | `qa/testinventar.py`, `qa/berichte/testinventar.md` |
| 6 Audio | Liste aller Audiospuren, Hörpaket (MP3), Hörprotokoll zum Ausfüllen | erstellt; **angehört hat niemand** | `docs/hoerpruefung/` |

**Die wichtigsten ehrlichen Befunde**

1. **Meine eigene Beschreibung in `docs/11` war falsch.** Dort stand, nach dem Gehen bleibe „die letzte Gangpose stehen“. Gemessen springen die Füße in einem Bild in die Stehhaltung: Der Kontaktpunkt springt 13,7 cm (g).
2. **Die Regie aus Auftrag 10 ließ das Kind 3,5 Schritte/s gehen.** Sie setzte 1 m/s an; die Referenz liegt bei 1,33 Schritten/s (g).
3. **Ein Huf des Krampus blieb nach dem Gehen 10,2 cm in der Luft** (Regie aus Auftrag 10, g).
4. **Der erste echte Lauf der Kette deckte einen Fehler in meiner neuen Selbstkorrektur auf.** Sie versuchte dreimal dieselbe Variante. Behoben; in den späteren Läufen war dieselbe Stelle jeweils nach einem Versuch gelöst.
5. **Im ersten Lauf stampfte der Krampus in das Kind hinein** (Bild bei 5,0 s, s). Die Regie kannte keinen Abstand zwischen Figuren. Neu in `OPTIONEN_A11`: 0,9 m Mindestabstand; reicht der Platz nicht, geht das Kind in die andere Richtung. Kleinster Abstand Kind–Krampus vorher 0,02 m, jetzt 1,14 m (g).
6. **Die Endabnahme misst in der Testsequenz 0 % Zoomfahrten.** Eine unabhängige Messung zeigt die geplanten Push-ins (+9,2 % und +6,4 %, g). Das ist ein Fehlalarm von `qa/videometrik.py`, die Ursache ist offen.
7. **Der Schalter `--lebendig deutlich` der Kette war wirkungslos.** Lauf 2 und 3 liefen deshalb in der Standardstufe `voll`, obwohl ich sie mit `deutlich` gestartet hatte. Das habe ich erst beim Auswerten bemerkt. Behoben und getestet (Abschnitt 2).
8. **Der Nebel bleibt auch in der neuen Stufe innerhalb einer Einstellung unsichtbar** (Winterhof, Dorfstraße, Gasse; g und s). Ziel für diesen Punkt nicht erreicht.
9. **Zwei Lücken in der Prüfung, gefunden an Lauf 3:**
   - Die Kontakt-Ton-Regel prüft die Schritte des Kindes nicht. Nachgemessen liegen sie genau auf dem Fußaufsatz.
   - Die Kopfvermessung kennt keine Mütze: Der angeschnittene Bommel in der letzten Einstellung bleibt unbemerkt.
   - Beide Lücken stammen aus Auftrag 10. Ändern würde die Prüfergebnisse, deshalb sind sie Vorschläge (V12, V13).

---

## 1. Neue Animation integrieren

### 1.1 Warum `laufe()` weiterhin den alten Gang verwendet

`laufe(rig, x0, x1, bild0, bild1, aktion="AN_Gehen", ...)` hat seit Auftrag 06 den Pendelgang `AN_Gehen` als Standardwert. Die besseren Gänge kamen später dazu, jeweils nur auf ausdrücklichen Wunsch:

- `AN_Gehen_Bodenkontakt` (Auftrag 09),
- `AN_Gehen_Natur` mit Abrollen (Auftrag 10).

Den Standard habe ich bewusst nicht geändert. Diese Aufrufe verlassen sich auf ihn:

- `skripte/05_pruefung_selbsttest.py`,
- `skripte/03_stilprobe.py`.

Die beiden Filmfassungen nennen ihren Gang ausdrücklich (v1 `AN_Gehen`, v2 `AN_Gehen_Bodenkontakt`). Die Regie aus Auftrag 10 nannte ausdrücklich `AN_Gehen_Natur`. Den Standard umzustellen wäre eine Änderung des Produktionsstandards (Vorschlag V1, nicht freigegeben).

### 1.2 Sichere Integration

| Baustein | Was er tut | Standard |
|---|---|---|
| `bewegung.laufe(..., anfang="anlauf", ende="stopp")` | Gang mit weichem Anlauf aus dem Stand und Schlussschritt in den Stand. Ohne diese Angaben ist `laufe()` unverändert | nur auf Wunsch |
| `bewegung.gehe(rig, x0, x1, bild0, bild1)` | der Produktionsgang: `AN_Gehen_Natur` mit Anlauf und Schlussschritt | – |
| `bewegung.natuerlicher_weg(rig, sekunden)` | Strecke bei 1,33 Schritten/s (Referenz). Anlauf und Schlussschritt dauern je einen Schritt, legen aber nur einen halben zurück | – |
| `regie.OPTIONEN_A11` | Regie mit `gehe()`, Krampus „natur“, natürlichem Tempo, Schritt-Tönen der Hauptfigur | die neue Kette benutzt sie. Standard der Regie bleibt `OPTIONEN_A10`, damit `skripte/12` gleich bleibt |

**Alte Versionen bleiben erhalten.** `skripte/14_gang_pruefen.py` vergleicht sieben alte Aufrufe Bild für Bild mit einer Basis, die mit dem Code **vor** Auftrag 11 (Commit `d8ff23a`) gemessen wurde (`qa/referenz/gang_basis_a10.json`):

- v1-Gang, v2-Gang,
- Selbsttest 05, Prüfung 09,
- Regie aus Auftrag 10 für Kind und Krampus,
- v2-Krampus.

Ergebnis: **7 von 7 unverändert, größte Abweichung 0,0 mm (g).**

### 1.3 Weicher Übergang vom Gehen zum Stehen

**Bisher:** Nach dem letzten Gangstreifen übernahm die Stehhaltung in einem einzigen Bild. Beide Füße sprangen (Kontaktpunkt 13,7 cm, zweite Differenz 15,7 cm/Bild², g).

**Jetzt: Schlussschritt** (`baue_uebergang(..., "stopp")`)
- Er beginnt genau im Fersenaufsatz eines Fußes.
- Dieser Fuß bleibt stehen. Die Hüfte bremst gleichmäßig vom Gangtempo auf null ab und zieht über ihn: ein halber Schritt.
- Der andere Fuß schwingt angehoben nach vorn und setzt mit Geschwindigkeit null auf.
- Die Hüfte folgt dem tiefsten Punkt beider Füße (Abrollen).
- Oberkörper, Arme, Kopf und Schal gleiten in genau die Werte, die der Stehstreifen in diesem Bild hat. Dafür werden die Werte aus dem laufenden Streifen gelesen, deshalb gibt es keinen Sprung.

**Anlauf:** das Spiegelbild des Schlussschritts.

**Natürliche Schrittzahl:** Der Anlauf kann mit beiden Füßen beginnen. Damit passt jede Schrittzahl, das Kind geht im natürlichen Takt.

**Kennzahlen** (`skripte/14`, g). Rutschen wird an den Sohlenpunkten gemessen, die in zwei Bildern hintereinander den Boden berühren. Ein Fuß, der über die Zehe abrollt, rutscht nicht.

| Gang | Eintauchen | Rutschen je Bild | Gleiten | Ruck (Plopp) | Schweben danach |
|---|---|---|---|---|---|
| Grenzen (neu) | ≤ 0,3 cm | ≤ 0,3 cm | ≤ 0,5 cm | ≤ 5 cm/Bild² | ≤ 0,5 cm |
| **Kind, Anlauf + Schlussschritt** (rechts und links) | 0,06 | 0,25 | 0,32 | 1,13 | 0,0 |
| **Kind, nur Schlussschritt** (bewertet ab Bild 70) | 0,01 | 0,11 | 0,32 | 1,38 | 0,0 |
| alt: Regie A10 (`AN_Gehen_Natur`, Ende ohne Übergang) | 0,03 | 0,20 | 0,32 | **15,65** | 0,0 |
| alt: v2 (`AN_Gehen_Bodenkontakt`) | **3,66** | 6,47 | 8,07 | 14,43 | 1,81 |

Das Kind macht im neuen Gang 4 Schritte in 3 s; im Gangteil sind das 1,30 Schritte/s.

**Sichtprüfung (s).** Die Fußausschnitte liegen untereinander in `docs/bilder/13_gang_kind_natur_anlauf_stopp_rechts.jpg`.
- Der Standfuß steht in allen Bildern auf derselben Höhe wie im Stand.
- Ab Bild 100 stehen beide Schuhe nebeneinander.
- Eine rote Bodenlinie, die ich zuerst eingezeichnet hatte, lag in allen Bildern um denselben Betrag zu hoch. Das war ein Fehler meiner Linienberechnung; die Linie ist entfernt.
- Clips: `docs/clips/13_gang_*.mp4`.

### 1.4 Krampus-Stampfen

**Bisher** (`bodenkontakt=True`, Auftrag 09):
- Die flache Hufsohle kippte mit dem Bein. Die Ecke tauchte bis 3,06 cm in den Boden (v2-Aufruf, g).
- In der Regie aus Auftrag 10 blieb nach dem Gehen ein Huf 10,2 cm in der Luft (g).

**Jetzt: `bewege(..., bodenkontakt="natur")` mit eigener Aktion je Aufruf** (`AN_Krampus_Stampfen_Natur_<Rig>_<Bild>`)
- **Abrollen:** Die Hüfte folgt der tiefsten Hufecke.
- **Schwerer Schritt:** Der Huf hebt langsam ab, steht spät am höchsten und fällt schnell (Hubprofil „stampf“).
- **Aufprall:** Der Körper sackt kurz nach jedem Aufprall ein, der Kopf nickt, die Glocken schlagen aus.
- **Tempo:** Ziel 1,5 Schritte/s. Gemessen im Gangtest 1,67 Schritte/s, weil die Schrittzahl auf ganze Schritte gerundet wird (5 Schritte in 3 s).
- **Übergänge:** Anlauf und Schlussschritt; danach stehen beide Hufe.

Kennzahlen (g):

| Gang | Eintauchen | Rutschen | Gleiten | Ruck | Schweben |
|---|---|---|---|---|---|
| **Krampus natur** (links und rechts) | 0,02 | 0,05 | 0,22 | 3,26 | 0,0 |
| alt: Regie A10 | 1,80 | 0,21 | 0,21 | 11,02 | **10,2** |
| alt: v2 | **3,06** | 0,35 | 0,42 | 11,56 | 0,0 |

Die 3,26 cm „Ruck“ sind der gewollte Aufprall. Ein Plopp hatte 11 bis 16 cm.

**Nebenbefund:** `bewege(..., bodenkontakt=True)` baut seine Aktion unter immer demselben Namen. Ruft man es zweimal für denselben Krampus auf, löscht der zweite Aufruf die Aktion des ersten. Die neue Variante benutzt eigene Namen; die alte ist unverändert und dokumentiert.

**Sichtprüfung (s):** `docs/bilder/13_gang_krampus_natur_links.jpg`. Die Hufe wechseln sich ab, ab Bild 100 stehen beide am Boden.

### 1.5 Was im Gang noch fehlt

- Ein Knöchelgelenk (Vorschlag V2).
- Rennen hat noch keinen Anlauf und keinen Stopp. Beim Wechsel Stehen ↔ Rennen springt die Pose wie bisher.
- **Selbst gefundener Fehler:** `natuerlicher_weg()` rechnete für Rennen mit der Schrittweite des Gehens (27° statt 42°). Die Regie `OPTIONEN_A11` hätte das Kind mit 2,0 statt 3,0 Schritten/s rennen lassen. Korrigiert und in `skripte/14` geprüft; in einer Geschichte mit Rennen ist es noch nicht gelaufen.
- `bibliothek/bewegungen.blend` ist nicht neu gebaut (V8).

---

## 2. Produktionskette GESCHICHTE → VIDEO

`skripte/13_geschichte_zu_video.py` verbindet die vorhandenen Module. Neu sind nur:
- die Verbindungsstücke `studio/produktion.py` (Sprechtext, Zeitplan aus der Stimme, Tonplan, `film.json`, Sperre),
- das Stufenprotokoll `ausgabe/produktion.json`.

| # | Schritt | Modul | Status in Lauf 3 |
|---|---|---|---|
| 1 | Geschichte analysieren | `studio/geschichte.py` | getestet |
| 2 | Drehbuch-JSON | `studio/drehbuch.py` + Katalog | getestet |
| 3 | Szenen planen | Satzdauern aus der **gemessenen Stimme** → `studio/planung.py` (bildgenau, Abweichung 0,007 s) | getestet |
| 4 | Charaktere auswählen | aus dem Drehbuch: Hauptfigur, Outfit je Ort, Monster und Variante | getestet (nur Schlüsselwörter, siehe 9) |
| 5 | Storyboard | ein Bild je Einstellung + `werkzeuge/storyboard_bogen.py` | getestet |
| 6 | Animationen planen | `studio/regie.py` mit `OPTIONEN_A11` | getestet |
| 7 | Kamera und Beleuchtung | Kamera: Plan + Ausschnitt; Licht und Umgebungsstufe aus dem Schauplatz | Kamera getestet; **eigene Lichtplanung gibt es nicht**. Die Umgebungsstufe kam bis Lauf 3 nicht aus dem Aufruf (Fehler, siehe unten) |
| 8 | Stimme erzeugen | `werkzeuge/stimme_piper.py` (Wortzeiten gemessen) | getestet |
| 9 | Sounddesign | Schritte auf gemessenen Fußaufsätzen, Atmo je Ort, Tonplan → `werkzeuge/tonmischung.py` | getestet (gemessen, **nicht gehört**) |
| 10 | Untertitel | `werkzeuge/zusammenbau.py` aus Wortzeiten, Akzentfarbe des Stils | getestet |
| 11 | Video rendern | in der Kontrollrunde, Sperre 15 s ohne Freigabe | getestet |
| 12 | Qualitätskontrolle | Bildfolge, Video-/Tonmetrik, Endabnahme alt + kalibriert + Einzelstil, Ton-Bild, Übergänge, Verständlichkeit | getestet |
| 13 | Fehler erkennen und korrigieren | `studio/selbstkorrektur.py` (Bildausschnitt); Bewegung und Ton nur gemeldet | getestet |
| 14 | Export | `ausgabe/video_test.mp4` | getestet |

Die Stimme kommt vor der Planung, weil erst die gemessene Satzdauer den Zeitplan festlegt.

**Testgeschichte** (`projekte/test_kette/geschichte.txt`, eigens für den Test, kein Film):

> „Mia ging langsam über den verschneiten Hof. Da stampfte der Krampus heran und brüllte. Später lag Mia in ihrem Zimmer im Bett. Etwas klopfte ans Fenster.“

**Vier Läufe** mit derselben Geschichte und derselben Stimme:

| Lauf | Auflösung | Umgebung | Ergebnis | Belege |
|---|---|---|---|---|
| 1 | halb („entwurf“) | `voll` | ganz durchgelaufen, deckte mehrere Fehler auf (unten) | `projekte/test_kette/lauf1_belege/` |
| 2 | voll („sendung“) | `voll` – gewollt war `deutlich`, siehe Fehler unten | Selbstkorrektur bestätigt. Beim Rendern angehalten, weil die Szenen noch ohne Abstandsregel gebaut waren | `projekte/test_kette/lauf2_belege/` |
| 3 | voll („sendung“) | `voll` – gewollt war `deutlich`, siehe Fehler unten | alle Schritte durchgelaufen, Selbstkorrektur in 1 Versuch, Bildfolge bestanden, Endabnahme durchgefallen (Fehlalarm Zoom und Merkmale, die für eine kurze Testsequenz kaum aussagekräftig sind) | `projekte/test_kette/ausgabe/` |
| 4 | voll („sendung“) | `deutlich` (nach der Korrektur) | ganz durchgelaufen, Stufe kommt an; Bildfolge bestanden | `projekte/test_kette_deutlich/ausgabe/` |

**Lauf 1 deckte auf:**

- **Selbstkorrektur:** Die Kette lief durch, aber der oben angeschnittene Kopf des Kindes im Zimmer blieb „nicht automatisch lösbar“. Ursache war ein Fehler in meiner Selbstkorrektur, siehe 3.
- **Überschneidung:** Bei 5,0 s stampfte der Krampus in das Kind hinein (s). Das Kind ging nach rechts, genau dorthin, wo der Krampus auftaucht. Behoben durch die Abstandsregel (Befund 5).
- **Bildfolgeprüfung:** Sie meldete alle 411 Bilder als Fehler, nur wegen der Auflösung. Der erste Lauf hatte in halber Auflösung gerendert („entwurf“), die Prüfung erwartet 1080×1920.
- **Protokoll:** Es schrieb fälschlich „Film vollständig (Freigabe)“. Die Testsequenz lag einfach unter der Sperre. Der Text ist korrigiert.
- **Renderzeit:** Sie stand im Protokoll beim Schritt Storyboard. Jetzt gibt es ein eigenes Feld `render_sekunden`.

**Fehler in der Kette: `--lebendig deutlich` war wirkungslos** (selbst gefunden beim Auswerten von Lauf 3)

- Lauf 2 und 3 habe ich mit `--lebendig deutlich` gestartet. Das Protokoll zeigt in Schritt 7 trotzdem `voll`.
- Ursache: `sp["lebendig"] = szene.get("lebendig") or aufruf`. Die Textanalyse (`studio/geschichte.py`) trägt in jede Szene `"voll"` ein, also gewann immer das Drehbuch. Umgekehrt hätte der Aufruf ein `false` im Drehbuch überschrieben.
- Außerdem lehnte die Drehbuchprüfung den Wert „deutlich“ als Fehler ab.
- **Behoben:** `produktion.lebendig_je_szene()`. Ein ausdrücklich angegebenes `--lebendig` gilt für alle Szenen, sonst der Wert im Drehbuch. Die Quelle steht im Protokoll. Die Drehbuchprüfung kennt „deutlich“.
- **Getestet:**
  - 4 neue Fälle in `qa/kette_selbsttest.py` (18 von 18).
  - Ein Probelauf der Kette ohne Rendern: beide Szenen `deutlich`, Quelle „Aufruf“, Szenenprüfung und Selbstkorrektur bestanden, Fingerabdrücke unverändert.
  - Lauf 4, gerendert: Die Stufe `deutlich` kommt in beiden Szenen an (Protokoll und Sichtprüfung).
- **Folge:** Die Testsequenz aus Lauf 3 zeigt die Standardstufe `voll`. Die Stufe `deutlich` zeigt Lauf 4 (unten).

**Lauf 3 im Einzelnen**

Aufruf: `skripte/13_geschichte_zu_video.py -- projekte/test_kette --stil STYLE_002 --qualitaet sendung --lebendig deutlich` (wegen des Fehlers oben tatsächlich in `voll`). Die Schritte 1 (Analyse) und 3 (Stimme) liefen in Lauf 1. Lauf 3 hat ihr Drehbuch und ihre Stimme unverändert übernommen; das Protokoll vermerkt sie als „übersprungen“, nichts wurde überschrieben.

| Schritt | Ergebnis (g, `projekte/test_kette/ausgabe/produktion.json`) |
|---|---|
| Stimme (aus Lauf 1) | 13,69 s, 26 Wörter, 134 Wörter/min; die Erkennung bestätigt 25 von 26 Wörtern |
| Planung | 4 Einstellungen, 13,7 s, Abweichung zur Stimme 0,007 s. Kameraanteile statisch 0,25 / Push-in 0,50 / Schwenk 0,25 (Stil 0,24 / 0,41 / 0,35) |
| Figuren | Kind „Mia“ (Outfit `klassik`), Krampus (Variante mit deutlichen Augenringen ¹) |
| Animation | Kind geht mit Anlauf und Schlussschritt, Krampus erscheint, stampft (natur) und brüllt. Kleinster Abstand Kind–Krampus in allen 221 Bildern der ersten Szene: 1,14 m |
| Prüfen und korrigieren | Runde 1: 1 Fehler (Kopf des Kindes oben angeschnitten, Zimmer, Einstellung 2), 2 Hinweise → Korrektur „höher“ (Kamera +0,228 m). Runde 2: 0 Fehler, 1 Hinweis. In beiden Runden alle Fingerabdrücke unverändert |
| Storyboard | `ausgabe/storyboard.png` (4 Bilder) |
| Sounddesign | −16,6 LUFS, Spitze −1,5 dBTP, Lautheitsumfang 2,5 LU, Stimme 9,9 dB über der Begleitung. Effekte: 5 weiche Schritte, 5 Stampfer, 1 Klopfen. **Nicht angehört** |
| Untertitel | 11 Blöcke aus den gemessenen Wortzeiten, Akzentfarbe `#ffd05a` |
| Rendern | 411 von 411 Bildern in 1080 × 1920. 8,8 bzw. 8,3 s je Bild, gerendert, während zwei bis drei andere Blender-Prozesse liefen. Gesamt 58,6 min |
| Bildfolge | bestanden, 0 Fehler, 0 Hinweise |
| Bildanalyse (Kontrolle) | bestanden mit 1 Hinweis: Tempo, Hornspitze des Krampus bei 4,6 s (5,2 % der Bildbreite je Bild) |
| Ton-Bild-Prüfung | 10 von 11 Klängen deutlich am richtigen Bild. Der erste Schritt des Kindes (0,73 s) ist schwach (3,4 dB Anstieg) |
| Kontakt-Ton | 5 Stampfer des Krampus genau auf dem gemessenen Hufaufsatz (0 ms). **Die 5 Schritte des Kindes prüft die Regel nicht**, siehe unten |
| Übergänge | bestanden, 0 Fehler, 0 Hinweise |
| Verständlichkeit | 23 von 26 Wörtern erkannt („verschneiten Hof“ → „Verschneidenhof“, „im“ → „in“) |
| Endabnahme alt (entscheidet) | durchgefallen: 1 Fehler = 0 % Zoomfahrten (Fehlalarm, siehe Befund 6); Hinweise: Szenenlänge 6,85 s (Referenzen 3,9–6,0 s), Detaildichte 0,016 (Referenzen 0,029–0,050) |
| Endabnahme kalibriert (läuft nur mit) | durchgefallen: Korn 0,35 (Referenzen 0,49–0,52), Lautheitsumfang 2,5 LU (3,7–4,2), Pause nach Satzende 0,99 s (0,79–0,86); Hinweise: Zoomfahrten, Sprechtempo |
| Endabnahme Einzelstil STYLE_002 | durchgefallen: Zoomfahrten (Fehlalarm), Anteil dunkler Bilder 0,29 (Pocong 0,66), Spitzenpegel −1,5 dBTP (Pocong übersteuert bis +2,8 dBTP; unser Ziel ist höchstens −1 dBTP) |
| Export | `ausgabe/video_test.mp4`, 13,7 s, 1080 × 1920, MD5 `64bedcae63e55a510082a388b5903154` |

¹ Die Textanalyse wählt seit Auftrag 10 für den Krampus immer die Variante mit deutlichen Augenringen und schreibt das ins Drehbuch. Der Standard der Bibliothek, mit dem v1 und v2 gebaut sind, bleibt „dunkel“ (V5). Das stand bisher in keinem Bericht.

Dass alle drei Endabnahmen durchfallen, war bei einer 13,7-s-Testsequenz zu erwarten. Die Stilmerkmale sind für Filme von rund 175 s gemessen. Zählwerte wie Szenenlänge und Anteil dunkler Bilder sind bei 4 Einstellungen kaum aussagekräftig.

**Eigene Sichtprüfung (s)** an Bildern bei 1,0 / 3,3 / 5,0 / 6,5 / 8,7 / 12,7 s:
- Das Kind geht und steht bei 3,3 s mit beiden Füßen auf dem Boden.
- Bei 5,0 s ist nur der Krampus im Bild. Die Überschneidung aus Lauf 1 ist weg.
- Untertitel und Akzentwort sitzen im unteren Bilddrittel.
- **Neuer Befund:** In der letzten Einstellung (Kind im Bett, Push-in) schneidet der obere Bildrand ab etwa 12 s den Bommel der Mütze an. Die Bildanalyse meldet das nicht. Sie vermisst nur die Kopfform (Teile, deren Name auf `.Kopf` endet), nicht die Mütze (im Code nachgesehen).

**Lücke in der Prüfung: Kontakt-Ton für die Schritte des Kindes.**
- Die Regel `kontakt_ton` in `qa/videoanalyse.py` prüft nur die Klangarten `stampfen`, `schritt` und `tritt`.
- Die Regie legt für das Kind aber `schritt_weich` an, seit Auftrag 10. Diese Schritte wurden also nie gegen den Fußaufsatz geprüft, obwohl `docs/11` und `docs/12` das so beschreiben.
- Gesondert nachgemessen mit derselben Regel, einmalig um `schritt_weich` erweitert: alle 5 Schritte des Kindes genau auf dem gemessenen Fußaufsatz, 0 ms (g, `qa/berichte/kette_test_kette_kontakt_ton_schritt_weich.json`).
- Die Regel selbst habe ich **nicht** geändert, weil sich damit die Prüfergebnisse auch für v1 und v2 ändern könnten (beide enthalten `schritt_weich`). Vorschlag V12.

**Lauf 4** prüft die Korrektur an einem echten, gerenderten Lauf: `projekte/test_kette_deutlich/`. Er verwendet dieselbe Geschichte, dasselbe Drehbuch und dieselbe Stimme, Aufruf mit `--lebendig deutlich`.

| Prüfung | Lauf 3 (`voll`) | Lauf 4 (`deutlich`) |
|---|---|---|
| Umgebungsstufe laut Protokoll (Schritt 7) | `voll` (Fehler) | `deutlich`, Quelle „Aufruf --lebendig“ |
| Selbstkorrektur | 1 Fehler → „höher“ → gelöst, Fingerabdrücke unverändert | gleich |
| Rendern | 411 Bilder, 58,6 min | 411 Bilder, 56,7 min |
| Bildfolge (Flackern, Sprünge) | bestanden, 0/0 | bestanden, 0/0 |
| Bildanalyse | 0 Fehler, 1 Hinweis | gleich |
| Ton, Ton-Bild, Verständlichkeit | −16,6 LUFS; 10 von 11; 23 von 26 | gleich |
| Endabnahme alt | 1 Fehler (Zoom-Fehlalarm), 2 Hinweise | **2 Fehler**: Zoom-Fehlalarm und Detaildichte 0,0154 (Referenzen 0,029–0,050; in Lauf 3 noch Hinweis bei 0,0164); 1 Hinweis |
| Endabnahme kalibriert | 3 Fehler, 2 Hinweise | 3 Fehler, 2 Hinweise (Korn 0,377 statt 0,351) |
| Endabnahme Einzelstil | 3 Fehler, 4 Hinweise | 4 Fehler, 3 Hinweise (zusätzlich Detaildichte) |
| Video | MD5 `64bedcae…` | `projekte/test_kette_deutlich/ausgabe/video_test.mp4`, MD5 `cbeda87abb8403f5a5aea0b28db34fa6` |

**Eigene Sichtprüfung (s)** am Vergleichsclip `docs/clips/13_testsequenz_voll_deutlich.mp4` (links Lauf 3, rechts Lauf 4):
- **Winterhof:** kaum ein Unterschied, den Nebel erkennt man nicht.
- **Kinderzimmer:** In Lauf 4 sind Ast-Schatten an Wand und Fenster deutlich zu sehen, in Lauf 3 kaum.
- **Scheinwerfer:** In der Testsequenz nicht zu sehen. Er fährt alle 11,6 s vorbei. Nach seinem Zeitplan liegt der erste Durchgang vor dem Beginn der Zimmerszene, der zweite in der Nahaufnahme des Kindes, deren Ausschnitt die Wand kaum zeigt.
- Insgesamt ist der Unterschied zwischen den beiden Testsequenzen gering.

**Sperre** (Selbsttest `qa/kette_selbsttest.py`, g):
- Ein 48-s-Film ohne Freigabe → nur 450 Bilder (15 s).
- Mit `--vollfilm-freigegeben` → ganzer Film.
- Die Freigabe wurde **nie** benutzt.

---

## 3. Automatische Fehlerkorrektur

`studio/selbstkorrektur.py` (ohne Blender) ersetzt in der neuen Kette die Logik aus `skripte/12`. `skripte/12` selbst bleibt unverändert.

**Regeln**

1. **Nur messbare Verbesserung bleibt.** Punkte: FEHLER 10, Hinweis 1, nur Regeln des Bildausschnitts. Sonst wird zurückgenommen, der beste gemessene Stand bleibt.
2. **Keine neuen Anschnitte.** Bringt ein Versuch einen neuen Anschnitt von Kopf, Füßen oder Silhouette, wird er zurückgenommen, auch wenn die Punktzahl sinkt.
3. **Eine Änderung je Einstellung und Runde.** Der schwerste Befund entscheidet.
4. **Kein Stand zweimal (Tabu-Liste).**
   - Je Befund gibt es eine feste Reihe von Varianten.
   - **Neu für „Kopf oben angeschnitten“:** zuerst „höher“.
   - Vorschläge entstehen aus der Messung des **besten** Stands.
5. **Feste Grenzen.**
   - Ausschnitt höchstens 1,5-mal weiter.
   - Höchstens 35 % der Bildbreite seitlich, 25 % der Höhe senkrecht.
   - Höchstens 3 Versuche je Einstellung, danach „nicht automatisch lösbar“ mit Grund.
6. **Nur Kamerawerte** (dx, dz, faktor). Figuren, Kleidung und Gesichter werden nie angefasst. Die Szenenprüfung kontrolliert in jeder Runde die Fingerabdrücke; in allen Runden von Lauf 2 und Lauf 3 waren alle unverändert.
7. **Nachbarn.** Eine Korrektur verändert auch den Kamerasprung in die nächste Einstellung. Deshalb wird die nächste Einstellung mitbewertet, und benachbarte Einstellungen werden nie in derselben Runde verändert.

**Bewegungs- und Tonbefunde** (Rutschen, Eintauchen, Kontakt-Ton, Tempo) werden nur gemeldet.

**Selbsttest** (`qa/selbstkorrektur_selbsttest.py`, künstliche Kamerawelt mit denselben Befunden wie `qa/videoanalyse.py`): **23 von 23 (g).** Darin:

- **Nebenfigur-Falle:** Der Versuch, der die Nebenfigur anschneidet, wird zurückgenommen; danach gibt es keinen Anschnitt mehr.
- **Gegenläufige Befunde** (Schrift über dem Kopf des Kindes gegen Kopffreiheit des großen Monsters):
  - Die alte Logik aus Auftrag 10 erzeugt in späteren Runden neue Befunde und endet mit einem Anschnitt-Fehler. Am Anfang gab es nur zwei Hinweise.
  - Die neue Logik behält die eine Verbesserung und endet ohne Befund.
- **Nachbar:** Ein Versuch, der den Sprung in die nächste Einstellung verschlechtert, wird zurückgenommen.
- **Unlösbar:** Nach höchstens 3 Versuchen wird gemeldet, der Befund bleibt im Bericht sichtbar.
- **Grenze:** Kein Stand jenseits der Grenzen.
- **Determinismus:** gleiche Eingabe, gleiches Ergebnis.

**Ehrlich:** In der ersten Falle („Nebenfigur“) pendelt auch die alte Logik **nicht**. Sie braucht nur eine Runde mehr. Den Vergleichstest habe ich entsprechend korrigiert, statt etwas zu behaupten, das der Test nicht zeigt.

**Fehler, die erst der echte Lauf zeigte (Lauf 1):**
- Für den oben angeschnittenen Kopf versuchte die Korrektur dreimal dieselbe Variante.
- Ursache: Nach einer Rücknahme rechnete sie mit der Messung des **verworfenen** Versuchs. Jedes Mal entstand ein leicht anderer Wert, und die Tabu-Liste griff nicht.
- Es fehlte außerdem eine Variante „höher“.

Beides ist behoben und mit eigenen Tests abgesichert. **Lauf 2 und Lauf 3:** Dieselbe Stelle war jeweils nach einem Versuch gelöst (Runde 1: 1 Fehler, 2 Hinweise → Runde 2: 0 Fehler, 1 Hinweis, g).

**Nebenbefund:** Die Regel aus Auftrag 10 schob eine angeschnittene Nebenfigur ins Bild hinein, obwohl der Kommentar „hinausschieben“ sagt (Vorzeichen). In `skripte/12` ist das unverändert; die neue Logik hat beide Varianten getrennt und richtig.

---

## 4. Umgebungen

**Neue Stufe `lebendig="deutlich"`** (alles aus „voll“, nur stärker; `studio/schauplatz.py`, `studio/leben.wandere`)

| Ort | Bewegungen |
|---|---|
| Kornfeld | Böen stärker und häufiger · Wolkenschatten dunkler (0,24 → 0,40) und schneller (0,45 → 0,85 m/s) · drei Krähen öfter und näher · mehr Spreu |
| Kinderzimmer | **Scheinwerfer** eines vorbeifahrenden Autos wandert alle 11,6 s über die Wand (Lichtbewegung) · Ast-Schatten dunkler (0,30 → 0,50), länger, stärker im Wind, dazu ein zweiter Ast · Wolken dimmen das Mondlicht stärker (0,55 → 0,80) · Vorhänge im Luftzug |
| Regen hinter dem Fenster | dichter, heller, längere Striche · **Tropfen laufen außen an der Scheibe herunter**. Sie liegen hinter der Wand und sind deshalb nur in der Fensteröffnung zu sehen |
| Dorfstraße, Winterhof, Gasse | Nebelschwaden dichter und schneller (Stärke 1,6) |

**Alte Stufen unverändert.** `skripte/15_umgebung_fingerabdruck.py` erfasst jeden Schauplatz vollständig: alle Objekte, Formen, Materialwerte, Schlüsselbilder mit Modifikatoren und die Bewegungsliste. Gebaut wurde einmal mit dem Code vor Auftrag 11, einmal mit dem neuen. Ergebnis:

- **10 von 10** Fingerabdrücken (5 Orte × `True`/`voll`) gleich.
- Gegenprobe: Die Stufe `deutlich` baut in allen 5 Orten etwas anderes. **15/15 (g).**

**Strengerer Maßstab für „sichtbar“.**
- **Bisher (Auftrag 10):** mindestens 20 von 57 600 Bildpunkten ändern sich irgendwann in 45 s um mehr als 3 Graustufen. Das beweist nur, dass sich etwas bewegt.
- **Jetzt:** Eine Bewegung muss **innerhalb von 2 Sekunden** mindestens 0,5 % des Bildes um mehr als 10 Graustufen verändern. Geprüft wird in 4 Zeitfenstern ab 0, 5, 15 und 30 s, im Einzeltest: Nur diese Bewegung läuft.
  - in mindestens 2 Fenstern: **deutlich sichtbar**,
  - in 1 Fenster: *zeitweise deutlich*,
  - sonst: *schwach*.
- Begründung: Eine Einstellung dauert in den Referenzen 2 bis 4 s.

**Ergebnis mit dem strengen Maßstab** (g, `qa/umgebung_messen.py --paar voll deutlich`, Bericht `qa/berichte/umgebung_auftrag11.md`)

Gemessen an Probeclips ohne Figuren. Angegeben ist der Anteil des Bildes, der sich in den vier 2-Sekunden-Fenstern um mehr als 10 Graustufen ändert (kleinster bis größter Wert).

*Kornfeld*

| Bewegung | `voll` (Standard) | `deutlich` (neu) |
|---|---|---|
| Korn wogt, Böen ¹ | deutlich (6,1–7,8 %) | deutlich (7,6–10,1 %) |
| **Wolkenschatten** | schwach (0–0,03 %) | **deutlich (11,3–20,9 %)** |
| Wolken am Himmel | schwach (0 %) | schwach (0–0,12 %) |
| Krähen | schwach (0–0,12 %) | schwach (0–0,15 %) |
| Spreu im Wind | schwach (0 %) | schwach (0,08–0,14 %) |
| Staub | schwach | schwach |
| Helligkeitsleben | 0,006 | 0,009 |

¹ Korn und Böen bewegen dieselben acht Halmgruppen. Der Einzeltest trennt nach Objekten und kann sie deshalb nicht unterscheiden: Beide Zeilen haben dieselben Werte. Sie zählen hier als **eine** Bewegung. Das ist eine Grenze des Messwerkzeugs.

*Kinderzimmer mit Regen hinter dem Fenster*

| Bewegung | `voll` (Standard) | `deutlich` (neu) |
|---|---|---|
| Vorhänge | zeitweise deutlich (0,39–0,59 %) | **schwächer:** schwach (0,31–0,44 %) ² |
| Wolken vor dem Mond | zeitweise deutlich (0,02–0,56 %) | zeitweise deutlich (0,15–0,66 %) |
| **Mondlicht** (Wolken dimmen es) | schwach (0 %) | **deutlich (0–6,7 %)** |
| **Wolkenschatten** im Zimmer | schwach (0 %) | **deutlich (0–14,1 %)** |
| **Ast-Schatten** | schwach (0,16–0,27 %) | **deutlich (0,33–0,74 %)** |
| zweiter Ast-Schatten (neu) | – | schwach (0,01–0,02 %) |
| **Scheinwerfer** (neu) | – | zeitweise deutlich: 11,6 % im Fenster 0–2 s, sonst 0 ³ |
| **Regen hinter dem Fenster** | schwach (0,16–0,24 %) | **deutlich (0,61–0,94 %)** |
| **Tropfen an der Scheibe** (neu) | – | **deutlich (0,55–0,58 %)** |
| Gartenbäume, Staub, Sterne | schwach | schwach |
| Helligkeitsleben | 0,018 | 0,064 |

² Gemessen, Ursache nicht geprüft. Vermutung: Im Einzeltest ist das Zimmer in `deutlich` dunkler, die Vorhänge heben sich weniger ab.

³ Der Scheinwerfer fährt ab 0,8 s alle 11,6 s für 2,6 s vorbei (0,8–3,4 s, 12,4–15,0 s, …). Nur das erste Fenster trifft ihn. Der alte Maßstab aus Auftrag 10 vergleicht Stichbilder bei 0; 0,5; 5; 15; 30 und 45 s. In keinem davon leuchtet der Scheinwerfer, deshalb meldet er „nicht sichtbar“.

**Zusammengefasst** (zeitweise deutlich zählt halb):

| Schauplatz | `voll`: deutlich + zeitweise | `deutlich`: deutlich + zeitweise |
|---|---|---|
| Kornfeld | 1 + 0 | 2 + 0 |
| Kinderzimmer mit Regen | 0 + 2 | 5 + 2 |
| Winterhof | 1 + 0 | 1 + 0 |
| Dorfstraße | 0 + 0 | 0 + 0 |
| Gasse | 1 + 0 | 1 + 0 |

*Nebel: Winterhof, Dorfstraße, Gasse*

| Schauplatz | Nebelschwaden `voll` | Nebelschwaden `deutlich` | übrige Bewegungen (beide Stufen gleich) |
|---|---|---|---|
| Winterhof | schwach: in 45 s ändern sich 2,8 % des Bildes, in 2 s nichts | schwach: 4,9 % in 45 s, in 2 s nichts | Schnee deutlich (2,3–2,4 %) ⁴; Feuerschein, Rauch, Sterne schwach; Nebelband nicht sichtbar |
| Dorfstraße | schwach: 11,6 % in 45 s, in 2 s nichts | schwach: 13,1 % in 45 s, in 2 s höchstens 0,37 % | **alles schwach**: Gras und Böen ⁴, Baum, Fenster, Staub, Wolken, Fledermäuse; Nebelband, Laterne und Sterne nicht einmal im alten Maßstab sichtbar |
| Gasse | schwach: 17,9 % in 45 s, in 2 s nichts | schwach: 23,7 % in 45 s, in 2 s höchstens 0,02 % | Wolken deutlich (1,5–2,4 %); Wolkenschatten, Fenster, Wandlaterne, ferne Lichter, Fledermäuse, Blätter schwach |

⁴ Wie bei Korn und Böen: Schnee und Schneetreiben bewegen dieselben Flocken, Gras und Böen dieselben Halme. Das Messwerkzeug zeigt dann für beide dieselben Werte. Sie zählen als eine Bewegung.

**Ergebnis Nebel: nicht erreicht.**
- Die Verstärkung (Stärke 1,6: dichter und schneller) vergrößert zwar die Fläche, die sich über 45 s verändert.
- Innerhalb von 2 Sekunden ändert sich aber in keinem der drei Schauplätze genug: Der Nebel bleibt nach dem strengen Maßstab schwach.
- An den Einzelbildern der Vergleichsclips sieht man den Nebel als Dunstschleier. In 4 Sekunden ist seine Bewegung kaum zu erkennen (s).
- Ein Nebel, der sich innerhalb einer Einstellung sichtbar bewegt, müsste deutlich schneller ziehen oder stärkere Helligkeitsunterschiede haben. Das kann leicht wie Rauch wirken. Ich schlage deshalb vor, Varianten als Probeclips zu bauen und dich entscheiden zu lassen (Abschnitt 12).
- Clips: `docs/clips/13_umgebung_winterhof_nebel_voll_deutlich.mp4`, `docs/clips/13_umgebung_dorfstrasse_nebel_voll_deutlich.mp4`, `docs/clips/13_umgebung_gasse_nebel_voll_deutlich.mp4`.

Die Bewegungskarten aller zehn Probeclips liegen in `docs/bilder/13_umgebung_voll_deutlich.jpg`, die Rohwerte in `qa/berichte/umgebung_auftrag11.json`.

**Eigene Sichtprüfung (s)** an Einzelbildern der Vergleichsclips (links `voll`, rechts `deutlich`):

- **Kornfeld** (`docs/clips/13_umgebung_kornfeld_voll_deutlich.mp4`): Rechts zieht ein dunkler Wolkenschatten sichtbar über das Feld. Links ist in 2 Sekunden kaum ein Unterschied zu sehen, außer dem Wogen der Halme.
- **Kinderzimmer** (`docs/clips/13_umgebung_kinderzimmer_regen_voll_deutlich.mp4`):
  - Rechts sind die Regenstriche im Fenster deutlich, links kaum.
  - Rechts sind die Tropfen auf der Scheibe als helle Punkte zu sehen, die Ast-Schatten als dunkle Linien an Wand und Fenster.
  - Der Scheinwerfer erscheint zwischen 0,8 und 3,4 s als warmer, runder Lichtfleck. Er wandert von links nach rechts über Wand und Fenster.
  - **Kritik:** Der Fleck liegt auch über der Scheibe und dem Mond. Ein echter Autoscheinwerfer würfe eher ein helles Fensterviereck an Wand oder Decke. Ob das stört, muss ein Mensch am Clip beurteilen.
- Ob die Stufe `deutlich` in einem fertigen Film ablenkt oder flackert, kann ich an Einzelbildern nicht beurteilen.

**Nicht erreicht:** Krähen, Spreu, Staub, Sterne, Gartenbäume und der zweite Ast-Schatten bleiben auch in `deutlich` schwach. Sie sind zu klein oder zu langsam für den strengen Maßstab.

---

## 5. Qualitätskontrolle: Testinventar

**Die Unstimmigkeit 124 / 150.** In `docs/12` stand an zwei Stellen etwas anderes:

- „124 Testfälle in den Selbsttests“ = 30 (05) + 49 (Prüfwerkzeuge) + 18 (Stile) + 27 (Automatik). Ohne Skript 09.
- In der Testtabelle stand Skript 09 mit 26 Fällen. Alle fünf Skripte zusammen ergeben 30 + 26 + 49 + 18 + 27 = **150**.

Beide Zahlen stimmen für ihre Abgrenzung, aber die Abgrenzung stand nirgends. Dazu kommen zwei Prüfungen, die in keiner Zahl auftauchten:

- Skript 05 prüft zusätzlich eine **fehlerfreie Ausgangsszene**, die sein Protokoll nicht mitzählt (also 31 Prüfungen).
- `stilprofile_erzeugen.py --pruefen` prüft 3 Profile.

**Jetzt zählt `qa/testinventar.py` alles aus den letzten Protokollen.** Jeder Testfall wird eingeordnet (Art, geprüfte Regel, Fehlerart). Ein nicht eingeordneter Fall lässt das Skript fehlschlagen.

- **Testfälle insgesamt: 243**, davon bestanden 243 (je Skript: pw 49, gang 33, 05 31, automatik 27, 09 26, korrektur 23, kette 18, stile 18, umgebung 15, profile 3).
- Je Art: erkennt_fehler 76, funktion 54, logik 53, unveraendert 29, kein_fehlalarm 24, daten 7.
- Bis Auftrag 10 (fünf Skripte): 151 Fälle, ohne die fehlerfreie Ausgangsszene 150.
- **Verschiedene geprüfte Regeln oder Mechanismen: 147.**
- Tests, in denen ein Werkzeug einen eingebauten Fehler finden muss: 76.
- **Verschiedene Fehlerarten, deren Erkennung getestet ist: 56.**
- **Überschneidungen:** 33 Regeln werden mehrfach geprüft (Grenzwerte, Varianten, je Stil, je Outfit). 9 Fehlerarten werden von mehreren Regeln oder Werkzeugen erkannt, gewollt auf verschiedenen Stufen (z. B. „Kopf unter dem Untertitel“ in der Szenenprüfung und in der Bildanalyse). Die vollständigen Listen stehen in `qa/berichte/testinventar.md`.
- Nicht eingeordnet: 0; im Protokoll nicht gefunden: 0.

**Kalibrierte Toleranzen parallel.** Die Kette schreibt für jede Testsequenz drei Endabnahmen: alte Regeln (entscheidet), kalibrierte Regeln (läuft parallel, entscheidet nichts) und Einzelstil. Der Produktionsstandard ist nicht geändert.

---

## 6. Audio: Hörprüfung vorbereitet

`werkzeuge/hoerpruefung.py` → `docs/hoerpruefung/` (Liste `audiospuren.json`, MP3-Dateien, `HOERPROTOKOLL.md`).

**Alle Audiospuren des Horror-Projekts** (Messwerte mit ffmpeg, kein Hörurteil):

| Datei | Rolle | Länge | Lautheit | Spitze | im Repository | bereitstellbar |
|---|---|---|---|---|---|---|
| `animationsstudio/projekte/drei_wesen/stimme.wav` | Erzaehlstimme Drei Wesen (v1 und v2) | 25.09 s | -19.0 LUFS | -0.9 dBTP | ja | ja |
| `animationsstudio/projekte/drei_wesen/ton.wav` | Mischung Drei Wesen v1 | 30.0 s | -16.4 LUFS | -1.5 dBTP | nein | ja (nur lokal, nicht im Repository: laesst sich neu erzeugen) |
| `animationsstudio/projekte/drei_wesen/ton_v2.wav` | Mischung Drei Wesen v2 | 30.0 s | -16.4 LUFS | -1.5 dBTP | nein | ja (nur lokal, nicht im Repository: laesst sich neu erzeugen) |
| `animationsstudio/projekte/drei_wesen/video.mp4` | Tonspur im Video v1 (AAC) | 30.0 s | -16.4 LUFS | -1.5 dBTP | ja | ja |
| `animationsstudio/projekte/drei_wesen/video_v2.mp4` | Tonspur im Video v2 (AAC) | 30.0 s | -16.4 LUFS | -1.5 dBTP | ja | ja |
| `animationsstudio/projekte/test_kette/ausgabe/produktion/stimme.wav` | Erzaehlstimme Testsequenz (Auftrag 11) | 13.69 s | -18.2 LUFS | -0.9 dBTP | ja | ja |
| `animationsstudio/projekte/test_kette/ausgabe/produktion/ton.wav` | Mischung Testsequenz | 13.69 s | -16.6 LUFS | -1.5 dBTP | nein | ja (nur lokal, nicht im Repository: laesst sich neu erzeugen) |
| `animationsstudio/projekte/test_kette/ausgabe/video_test.mp4` | Tonspur im Testvideo (AAC) | 13.7 s | -16.6 LUFS | -1.5 dBTP | ja | ja |
| `horror-mittagsfrau-10s/voice.mp3` | Stimme Mittagsfrau-Demo (Stufe 1) | 8.67 s | -21.3 LUFS | -3.6 dBTP | ja | ja |
| `horror-mittagsfrau-10s/voice_paced.wav` | Stimme Mittagsfrau-Demo, getaktet (Stufe 1) | 9.34 s | -21.3 LUFS | -6.6 dBTP | nein | ja (nur lokal, nicht im Repository: laesst sich neu erzeugen) |
| `horror-mittagsfrau-10s/mix.wav` | Mischung Mittagsfrau-Demo (Stufe 1) | 10.6 s | -16.0 LUFS | -1.5 dBTP | nein | ja (nur lokal, nicht im Repository: laesst sich neu erzeugen) |
| `horror-mittagsfrau-10s/video.mp4` | Tonspur Mittagsfrau-Demo (Stufe 1) | 10.6 s | -16.0 LUFS | -1.5 dBTP | ja | ja |
| `horror-mittagsfrau/mix.wav` | Mischung Mittagsfrau lang, ohne Stimme (Stufe 1) | 176.32 s | -16.3 LUFS | -1.4 dBTP | nein | ja (nur lokal, nicht im Repository: laesst sich neu erzeugen) |
| `horror-mittagsfrau/video.mp4` | Tonspur Mittagsfrau lang (Stufe 1) | 176.32 s | -16.4 LUFS | -0.9 dBTP | ja | ja |

**Hörpaket** (`docs/hoerpruefung/`, MP3 mit 160 kbit/s):

| Datei | Inhalt | Länge | Lautheit | Größe |
|---|---|---|---|---|
| `01_drei_wesen_v2_mischung.mp3` | Drei Wesen v2 – fertige Tonspur genau wie im Video | 30.05 s | -16.9 LUFS | 587 KB |
| `02_drei_wesen_v2_stimme.mp3` | Drei Wesen v2 – nur Stimme (vor der Endbearbeitung) | 30.04 s | -17.7 LUFS | 587 KB |
| `03_drei_wesen_v2_musik_atmo.mp3` | Drei Wesen v2 – nur Musikbett und Atmo | 30.04 s | -31.0 LUFS | 587 KB |
| `04_drei_wesen_v2_effekte.mp3` | Drei Wesen v2 – nur Effekte | 30.04 s | -28.0 LUFS | 587 KB |
| `05_drei_wesen_v1_mischung.mp3` | Drei Wesen v1 – fertige Tonspur (zum Vergleich mit v2) | 30.05 s | -16.9 LUFS | 587 KB |
| `06_testsequenz_mischung.mp3` | Testsequenz Auftrag 11 – fertige Tonspur | 13.73 s | -17.0 LUFS | 269 KB |
| `07_testsequenz_stimme.mp3` | Testsequenz – nur Stimme | 13.74 s | -17.6 LUFS | 269 KB |
| `08_testsequenz_musik_atmo.mp3` | Testsequenz – nur Musik und Atmo | 13.74 s | -29.4 LUFS | 269 KB |
| `09_testsequenz_effekte.mp3` | Testsequenz – nur Effekte | 13.74 s | -31.6 LUFS | 269 KB |

**Zur Bereitstellung:** Alle 14 Spuren lassen sich bereitstellen. Sieben liegen im Repository, die übrigen nur lokal und lassen sich mit `werkzeuge/tonmischung.py` neu erzeugen. Das Hörpaket (9 MP3-Dateien, rund 4 MB) liegt im Repository. Es enthält Drei Wesen v2 als Mischung und in drei Einzelspuren, v1 zum Vergleich, sowie die Testsequenz als Mischung und in drei Einzelspuren. `HOERPROTOKOLL.md` enthält allgemeine Fragen je Mischung und eine Zeile je Klang mit Zeitpunkt, zum Ankreuzen. Die Hinweise zur Testsequenz liest das Werkzeug aus den Prüfberichten des letzten Laufs.

**Ehrlich:** Ich behaupte nicht, dass der Ton gut klingt. Gemessen sind Länge, Lautheit, Spitzen und Abstand der Stimme zur Begleitung. Ob es gut klingt, entscheidet erst ein Mensch mit dem Hörprotokoll.

---

## 7. Arbeitsregeln – wie eingehalten

| Regel | Umsetzung |
|---|---|
| Keine vollständige Videoproduktion | Sperre in der Kette (15 s). Erzeugt wurden nur zwei Testsequenzen (je 13,7 s) derselben 4-Satz-Testgeschichte, Probeclips der Umgebungen ohne Handlung und Gangclips |
| Alte Versionen erhalten | Gänge: 7/7 Bild für Bild gleich. Schauplätze: 10/10 Fingerabdrücke gleich. Regie: Standard `OPTIONEN_A10`. `skripte/12` unverändert. **Wiederholung des Demo-Laufs aus Auftrag 10 in einer Kopie:** Vermessung, Korrekturen, alle 4 Videoanalysen, Untertitel und Tonpläne Byte für Byte gleich, die 12 Storyboard-Bilder Pixel für Pixel gleich. Abweichend sind nur Projektname und Pfad (g, `qa/berichte/a10_demo_wiederholung.md`) |
| Keine Dateien ungefragt überschreiben | Neue Berichte unter neuen Namen. Die Kette überschreibt ein vorhandenes Drehbuch nicht. Die Wiederholung des A10-Demo-Laufs und der Probelauf liefen in Kopien. Die Belege von Lauf 1 und 2 sind gesichert. Einzelspuren für die Hörprüfung entstehen in einem eigenen Ordner. Die Testprotokolle der Skripte 05, 09 und 14 werden bei jedem Lauf neu geschrieben; bei 05 und 09 ändert sich dabei nur der Zeitpunkt |
| Jede Änderung testen | siehe 8 und `qa/berichte/alle_tests.md` |
| Keine erfundenen Testergebnisse | Alle Zahlen stammen aus benannten Läufen. Fehlversuche und eigene Fehler sind genannt (1.3, 2, 3, 4) |
| Größere Architekturentscheidungen vorschlagen | Abschnitt 12, nichts davon umgesetzt |

---

## 8. Getestet oder nur implementiert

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

**Echte Läufe** (zusätzlich zu den Testskripten):

| Lauf | Ergebnis |
|---|---|
| Kette Lauf 1, 2, 3 (Testgeschichte, Abschnitt 2) | durchgelaufen; Fehler gefunden und behoben |
| Kette Lauf 4 (`deutlich`, Abschnitt 2) | ganz durchgelaufen; Stufe `deutlich` kommt an; Bildfolge bestanden; Endabnahme alt mit einem zusätzlichen Fehler (Detaildichte) |
| Kette ohne Rendern mit `--lebendig deutlich` (Probelauf in einer Kopie) | Stufe kommt in beiden Szenen an, Quelle „Aufruf“ |
| Wiederholung des Demo-Laufs aus Auftrag 10 (`skripte/12`, Kopie) | Byte für Byte bzw. Pixel für Pixel gleich bis auf Projektname und Pfad |
| Umgebungen: Probeclips `voll` und `deutlich` (Kornfeld, Kinderzimmer mit Regen, Winterhof, Dorfstraße, Gasse) | Abschnitt 4 |
| Gangbilder und -clips (`skripte/14 --bilder`) | Abschnitt 1 |

**Getestet oder nur implementiert – je Funktion**

| Funktion | Status |
|---|---|
| Gang mit Anlauf und Schlussschritt (Kind) | **getestet**: Gangtest (Grenzen), Testsequenz, Sichtprüfung |
| Krampus-Stampfen mit Abrollen | **getestet**: Gangtest, Testsequenz (Kontakt-Ton 0 ms) |
| Rennen: natürlicher Weg | **getestet nur im Gangtest** (Takt 3,0 Schritte/s). In keiner Geschichte gelaufen |
| Rennen mit Anlauf und Stopp | **nicht vorhanden** |
| Regie `OPTIONEN_A11` (Abstand, Richtung, Schritt-Töne) | **getestet** in einer Geschichte (ein Kind, ein Monster) |
| Regie `OPTIONEN_A10` unverändert | **getestet**: Gangtest 7/7, Demo-Wiederholung |
| Kette mit 14 Schritten | **getestet** mit einer Testgeschichte; mehrere Monster, Rennen, Wetter und lange Filme **ungetestet** |
| Sperre ohne Freigabe | **getestet** (Selbsttest und echte Läufe); der Weg mit Freigabe nur im Selbsttest |
| Selbstkorrektur | **getestet**: 23 Fälle und echte Läufe. Sie korrigiert nur den Bildausschnitt |
| Stufe `deutlich` und strenger Maßstab | **getestet**: Fingerabdrücke, Messung, Sichtprüfung, Lauf 4 |
| `--lebendig` in der Kette | **getestet**: 4 Fälle, Probelauf, Lauf 4 |
| Kalibrierte Endabnahme parallel | **getestet**: läuft in jedem Kettenlauf mit, entscheidet nichts |
| Hörpaket | **erstellt**. Die Hörprüfung durch einen Menschen steht aus |
| Lichtplanung je Einstellung, Textanalyse mit Grammatik, Knöchelgelenk | **nicht vorhanden** |
| Ganzer Film durch die Kette | **technisch möglich, nicht getestet** (gesperrt bis zur Freigabe) |

---

## 9. Fehler und Grenzen, die weiterbestehen

1. **v1 und v2** behalten ihre Mängel aus Auftrag 10 (Eintauchen, Korn, Krampus-Ringe). Neu rendern wäre eine Videoproduktion und braucht die Freigabe.
2. **Rennen** hat keinen Anlauf und keinen Stopp, die Pose springt beim Wechsel. Es gibt kein Knöchelgelenk.
3. **Textanalyse nur über Schlüsselwörter.** Verneinung, Rückblende und „wer ist sie“ werden nicht sicher erkannt; ein Satz über einen Gegenstand zeigt die Figur.
4. **Licht wird nicht je Einstellung geplant**, es kommt aus dem Schauplatz. Die Stimme ist fest (Piper „Thorsten“).
5. **Fehlalarm der Endabnahme:** `qa/videometrik.py` misst in der Testsequenz 0 % Zoomfahrten, obwohl die Push-ins da sind (+9,2 % / +6,4 %, unabhängig gemessen). Ursache nicht geklärt.
6. **Ton:** nie von einem Menschen gehört. In Lauf 3 ist der erste Schritt des Kindes in der Effektspur nur schwach messbar (3,4 dB). Die Schritte des Kindes prüft die Kontakt-Ton-Regel nicht (Lücke, V12); einmalig nachgemessen liegen sie genau auf dem Fußaufsatz.
7. **Die Umgebungsstufe `deutlich`** ist nicht Standard (V4). Ob sie im fertigen Film ablenkt oder flackert, kann nur ein Mensch am Video beurteilen. Lauf 4 zeigt sie in der Testsequenz: Der Unterschied ist gering, sichtbar vor allem an den Ast-Schatten im Zimmer.
   - Die Vorhänge messen in `deutlich` schwächer als in `voll`. Krähen, Spreu, Staub, Sterne, Gartenbäume und der zweite Ast-Schatten bleiben schwach.
   - Der Scheinwerfer im Kinderzimmer liegt als runder Lichtfleck auch über Scheibe und Mond. Physikalisch überzeugend ist das nicht (s).
   - Das Messwerkzeug kann Korn und Böen nicht trennen, weil beide dieselben Halme bewegen.
8. **`bewege(..., bodenkontakt=True)`** überschreibt bei einem zweiten Aufruf die Aktion des ersten (alter Code, unverändert).
9. **Grenzen und Toleranzen** beruhen auf wenigen Fällen (drei Referenzen, wenige Gesichter, eine Testgeschichte).
10. **Die Abstandsregel gilt nur in `OPTIONEN_A11`.** Die alte Regie (Standard, `skripte/12`) lässt Figuren weiter ineinanderlaufen.
11. **Die Kette ist an einer einzigen Testgeschichte erprobt** (2 Szenen, 4 Sätze, ein Monster). Mehrere Monster, Rennen, Wetter, Rückblenden und ein Film mit 175 s sind ungetestet.

---

## 10. Geänderte und neue Dateien

Alles im Ordner `animationsstudio/`, verglichen mit dem Stand vor Auftrag 11 (Commit `d8ff23a`).

**Geänderte Dateien** (alte Aufrufe verhalten sich gleich, nachgewiesen in Abschnitt 1, 4 und 7)

| Datei | Änderung |
|---|---|
| `studio/bewegung.py` | `laufe(..., anfang, ende)`, `gehe()`, `gehe_weich()`, `baue_uebergang()`, `natuerlicher_weg()` (mit Korrektur für Rennen), Hubprofil „stampf“ |
| `studio/monsterbewegung.py` | `baue_stampfen_natur()`, `bewege(..., bodenkontakt="natur")` |
| `studio/regie.py` | `OPTIONEN_A10` (Standard, unverändertes Verhalten) und `OPTIONEN_A11`: neuer Gang, natürliches Tempo, Abstandsregel, Schritt-Töne |
| `studio/schauplatz.py` | Stufe `deutlich` (Kornfeld, Kinderzimmer, Regen am Fenster, Nebel). `True` und `voll` sind unverändert |
| `studio/leben.py` | `wandere()` für den Scheinwerfer |
| `studio/drehbuch.py` | Die Drehbuchprüfung akzeptiert `"deutlich"` |
| `skripte/10_umgebung_pruefen.py` | Stufe `deutlich`, `--fenster` (2-s-Fenster), `--clip` |
| `qa/umgebung_messen.py` | strenger Maßstab, `--paar` für den Vergleich zweier Stufen |
| `README.md`, `.gitignore` | Zeilen für die Berichte 12 und 13, Befehle aus Auftrag 11, Ausnahmen für Bilder und Spuren der Kette |
| `qa/berichte/selbsttest.md`, `qa/berichte/auftrag10_testszene.*` | bei jedem Testlauf neu geschrieben; nur der Zeitpunkt ist anders, die Ergebnisse sind gleich |

**Neue Dateien**

| Datei | Inhalt |
|---|---|
| `skripte/13_geschichte_zu_video.py` | die Kette GESCHICHTE → VIDEO |
| `studio/produktion.py` | Bausteine der Kette (Sprechtext, Zeitplan, Tonplan, film.json, Sperre, Umgebungsstufe je Szene) |
| `studio/selbstkorrektur.py` | Selbstkorrektur ohne Pendeln |
| `skripte/14_gang_pruefen.py` | Gangtest (alte Gänge gleich, neue Gänge mit Grenzen, Takt Rennen) |
| `skripte/15_umgebung_fingerabdruck.py`, `qa/umgebung_unveraendert.py` | Fingerabdrücke der Schauplätze, alt gegen neu |
| `qa/selbstkorrektur_selbsttest.py`, `qa/kette_selbsttest.py` | Selbsttests (23 und 18 Fälle) |
| `qa/testinventar.py`, `qa/alle_tests.py` | Testinventar; alle Tests mit einem Befehl |
| `qa/referenz/gang_basis_a10.json`, `qa/referenz/umgebung_fingerabdruck_a10.json`, `qa/referenz/umgebung_fingerabdruck_a11.json` | Vergleichsdaten: mit dem Code **vor** Auftrag 11 gemessen bzw. mit dem neuen Code |
| `werkzeuge/hoerpruefung.py` | Liste der Audiospuren, Hörpaket, Hörprotokoll |
| `projekte/test_kette/` | Testgeschichte, Drehbuch, Stimme, Lauf 3 (`ausgabe/`), Belege von Lauf 1 und 2 |
| `projekte/test_kette_deutlich/` | dieselbe Testgeschichte in der Stufe `deutlich` (Lauf 4) |
| `docs/13_PRODUKTIONSINTEGRATION_UND_AUTOMATISIERUNG.md`, `docs/13_GESAMTZUSAMMENFASSUNG_FUER_CHATGPT.md` | die beiden Berichte |
| `docs/hoerpruefung/` | 9 MP3-Dateien, `audiospuren.json`, `HOERPROTOKOLL.md` |
| `docs/bilder/13_gang_*.jpg`, `docs/clips/13_gang_*.mp4` | Fußausschnitte und Clips der neuen Gänge |
| `docs/clips/13_umgebung_*_voll_deutlich.mp4` | Vergleichsclips der Umgebungsstufen |
| `qa/berichte/` | `gang_auftrag11.*`, `testinventar.*`, `alle_tests.*`, `umgebung_auftrag11.*`, `kette_test_kette_*`, `kette_test_kette_deutlich_*`, `a10_demo_wiederholung.md`, `kette_test_kette_kontakt_ton_schritt_weich.json`, Selbsttest-Protokolle |

**Nicht verändert:** `projekte/drei_wesen/` (v1, v2), `projekte/demo_automatik/`, `skripte/12_geschichte_zu_storyboard.py`, `bibliothek/`, `qa/videoanalyse.py`, `qa/stilvergleich.py` und alle Figuren und Monster (Fingerabdrücke geprüft).

---

## 11. Wie weit ist die automatische Videoproduktion?

**Alle 14 Schritte sind verbunden.** Lauf 1 hat alle 14 ausgeführt. Lauf 3 und 4 haben Drehbuch und Stimme aus Lauf 1 übernommen und alle übrigen Schritte ausgeführt. Aus einer Geschichte entsteht ohne Handeingriff ein geprüftes MP4: Drehbuch, gemessene Stimme, Plan, Szenen, Selbstkorrektur, Storyboard, Ton, Untertitel, Rendern, Prüfung, Export.

Getestet ist das mit **einer** kurzen Testgeschichte (2 Szenen, 4 Sätze, 13,7 s).

Ein vollständiger Film ist technisch möglich, aber gesperrt, bis du ihn freigibst. Schätzung der Renderzeit ohne Grafikkarte bei voller Auflösung: Lauf 3 brauchte 8,3–8,8 s je Bild in voller Auflösung, gemessen, während zwei bis drei weitere Blender-Prozesse liefen. Allein auf dem Rechner waren es für „Drei Wesen“ 4,4–4,8 s je Bild (66–72 min für 30 s, Auftrag 10). Ein Film von 175 s (5250 Bilder) bräuchte also grob **6,5 bis 13 Stunden** (Schätzung).

**Für einen guten Film fehlen noch:**
- eine Textanalyse mit Grammatik,
- eine Lichtplanung je Einstellung,
- Rennen mit Übergängen,
- die Behebung des Zoom-Fehlalarms in der Endabnahme,
- die Schließung zweier Prüflücken: Kopfbedeckung (V13) und Kinderschritte (V12),
- ein Nebel, der sich innerhalb einer Einstellung sichtbar bewegt,
- mehr als eine Testgeschichte, darunter eine mit Rennen, Wetter und zwei Monstern,
- vor allem: **ein Mensch, der Bild und Ton beurteilt.**

---

## 12. Empfohlener nächster Schritt und Freigaben

**Empfehlung:**

1. **Ansehen und anhören.** Bitte die beiden Testsequenzen vergleichen und das Hörprotokoll ausfüllen:
   - `projekte/test_kette/ausgabe/video_test.mp4` (Stufe `voll`, Standard)
   - `projekte/test_kette_deutlich/ausgabe/video_test.mp4` (Stufe `deutlich`)
   - `docs/hoerpruefung/HOERPROTOKOLL.md`

   Erst ein menschliches Urteil zeigt, ob das, was die Messungen „bestanden“ nennen, auch gut aussieht und gut klingt. Davon hängen V4 (`deutlich` als Standard) und V10 ab.
2. **Danach, mit deiner Freigabe (V10):** einen echten kurzen Film (etwa 30 s) durch die Kette produzieren und vollständig abnehmen. Erst das prüft die Kette an einer richtigen Geschichte.
3. **Parallel, ohne Freigabe möglich, weil nichts am Standard ändert:**
   - den Zoom-Fehlalarm in `qa/videometrik.py` klären;
   - Rennen mit Anlauf und Stopp;
   - in der Stufe `deutlich` einen Nebel bauen, der sich sichtbar bewegt, und den Scheinwerfer als Fensterlicht. Beides als Probeclips zum Ansehen;
   - zwei weitere Testgeschichten (Rennen, Wetter, zwei Monster).

**Offene Freigaben** (nichts davon umgesetzt):

| Nr. | Vorschlag |
|---|---|
| V1 | `laufe()` ohne Angabe = `AN_Gehen_Natur` mit Anlauf und Schlussschritt (heute nur `gehe()` und die Kette) |
| V2 | Fußgelenk |
| V3 | kalibrierte Toleranzen als Standard |
| V4 | `lebendig="deutlich"` als Standard |
| V5 | Krampus „deutlich“ |
| V6 | Kette als Standardweg |
| V7 | Zeiten in Sekunden |
| V8 | Bibliothek neu bauen |
| V9 | Gesichtsdetails und Kontakt-Ton fest in der Endabnahme |
| **V10 (neu)** | Freigabe für einen ersten vollständigen Film durch die Kette |
| **V11 (neu)** | Regie-Standard auf `OPTIONEN_A11` umstellen. `skripte/12` würde sich dann ändern |
| **V12 (neu)** | Die Kontakt-Ton-Regel prüft auch `schritt_weich`, die Schritte des Kindes. Das ändert Prüfergebnisse, auch für v1 und v2 |
| **V13 (neu)** | Die Kopfvermessung der Bildanalyse bezieht Kopfbedeckungen (Mütze, Bommel) ein. Das ändert Prüfergebnisse |
