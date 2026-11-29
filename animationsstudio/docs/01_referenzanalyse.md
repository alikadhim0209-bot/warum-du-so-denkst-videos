# 01 · Referenzanalyse

Stand: 29.11.2026 · Stilprofil: `folklore_horror` · Messwerkzeuge: `qa/videometrik.py`, `qa/audiometrik.py`

**Kennzeichnung in diesem Dokument**

- **(g)** = gemessen. Die Zahl stammt aus einem Skript; die Rohdaten liegen in `docs/messdaten/`.
- **(s)** = geschätzt oder per Auge beurteilt. Das Ergebnis ist plausibel, aber nicht nachgemessen.

---

## 1. Was vorlag und was nicht

| Punkt | Stand |
|---|---|
| Referenzvideos | **3** (Pocong, Hachishakusama, Teke Teke). Die Aufgabenstellung nennt sechs; in dieser Sitzung liegen nur diese drei vor. Alle Aussagen gelten für diese drei. |
| Dateien | 720×1280, 30 Bilder/s, H.264, 0,44–0,48 Mbit/s Bild, HE-AAC v2 64 kbit/s Ton (g). Das sind vermutlich Plattform-Downloads; die Originalauflösung ist unbekannt. |
| Bild | Jedes der 15 833 Bilder wurde verkleinert ausgewertet (Helligkeit, Bildwechsel). Schnittstellen, Kamerafahrten und Farben wurden zusätzlich in voller Auflösung vermessen. |
| Ton | Lautheit, Spektrum, Pausen und Tonhöhe sind gemessen. Für Musik und Effekte wurde die Stimme mit einem Trennmodell (Demucs) herausgerechnet. |

**Was ich nicht leisten konnte – bitte so einordnen**

1. **Ich kann den Ton nicht anhören.** Klangfarbe, Instrumente und die „Wirkung“ der Stimme sind aus Messwerten abgeleitet, nicht gehört.
2. **Art der Effekte** (Klopfen, Zug, Glocke …) ist aus Spektrum, Dauer und dem gleichzeitig gesprochenen Wort erschlossen (s), nicht gehört.
3. **Leise Effekte** können Reste der Stimme enthalten, weil die Trennung nicht perfekt ist. Belastbar sind die deutlichen Akzente (≥ 20 dB über dem Bett).
4. **Mimik** (Lippen, Blinzeln) wurde an vier Sprechpassagen von zusammen rund 13 s Bild für Bild geprüft, nicht im ganzen Video.
5. **Feines Korn und Papierstruktur** lassen sich bei 0,5 Mbit/s nicht sicher von Kompressionsresten trennen.
6. **Wie die Originale hergestellt wurden** (welches Programm) ist aus den Dateien nicht ablesbar.

---

## 2. Der wichtigste Befund vorweg

**Die drei Referenzen sind keine 3D-Animationen.** Es sind flache Papierpuppen-Animationen (Cutout-Stil, vergleichbar mit „South Park“): flächige Formen ohne Schattierung, starre Körperteile, die um Gelenke drehen.

Zwei Eigenschaften sind aber räumlich und sprechen dafür, den Stil auf einer echten 3D-Bühne nachzubauen:

- **Tiefenstaffelung:** Bei Schwenks bewegen sich ferne Ebenen nur 57–81 % so weit wie die Spielebene (g, Bildstreifen `A07`, `A08`).
- **Eine Bühne, eine Kamera:** Eine Szene ist ein durchgehender Schauplatz. Die Kamera wechselt den Ausschnitt per schnellem Sprung, statt dass geschnitten wird (g, Bildstreifen `A06`).

Daraus folgt die Grundsatzentscheidung des Studios (Begründung in `03_blender_architektur.md`): **flache Papierformen auf einer echten 3D-Bühne mit echter Kamera und echtem Licht.**

---

## 3. Die drei Videos im Vergleich

Alle Werte (g), gemessen mit `qa/videometrik.py` und `qa/audiometrik.py`.

| Merkmal | Ref 1 Pocong | Ref 2 Hachishakusama | Ref 3 Teke Teke |
|---|---|---|---|
| Länge | 175,2 s | 177,2 s | 175,4 s |
| Szenen (durch Abblende oder Schnitt getrennt) | 29 | 30 | 36 |
| davon Abblenden / harte Schnitte | 19 / 9 | 23 / 6 | 22 / 13 |
| Szenenlänge Median (längste) | 6,0 s (12,1 s) | 5,5 s (14,9 s) | 3,9 s (11,7 s) |
| Kamerasprünge innerhalb von Szenen | 18 | 7 | 14 |
| Dauer eines Sprungs (Median) | 14,5 Bilder | 35 Bilder | 13,5 Bilder |
| Kamera-Einstellungen gesamt | 46 | 36 | 47 |
| neue Einstellung im Schnitt alle | 3,8 s | 4,9 s | 3,7 s |
| Einstellungen mit Zoomfahrt | 57 % | 82 % | 40 % |
| Kamerawackler | 8 | 6 | 8 |
| mittlere Helligkeit (0–255) | 65 | 94 | 85 |
| Anteil dunkler Bilder | 66 % | 21 % | 50 % |
| Detaildichte (Anteil Kantenpixel) | 2,9 % | 5,0 % | 4,2 % |
| Wörter / Sätze | 412 / 41 | 413 / 45 | 409 / 51 |
| Sprechtempo | 143 Wörter/min | 142 | 143 |
| Lautheit | −16,6 LUFS | −17,2 | −15,4 |
| deutliche Effekt-Akzente | 17 | 24 | 20 |
| Tonzentrum des Musikbetts | d-Moll + Dis | G/A/D + Gis/Dis | e-Moll + F |

**Kurzprofile (s)**

- **Ref 1 Pocong** – am dunkelsten, längster Nachtblock (56–138 s). Legende als javanisches Schattenspiel vor warmem Gegenlicht. Monster hüpft; bei jeder Landung Aufprallringe und Staubwölkchen.
- **Ref 2 Hachishakusama** – am hellsten und am detailreichsten. Die Kamera ist fast immer in Bewegung, dafür wenige, lange Sprünge. Legende als Holzschnitt-Karten und Landkarte. Kleinbus von außen und als Innenraum in Zentralperspektive.
- **Ref 3 Teke Teke** – am schnellsten geschnitten. Schnee, Nacht, kaltes Blau. Legende als Tusche-Minimalismus mit rotem Stempel. Inserts: Kalender, Notizblatt mit schreibendem Bleistift.

---

## 4. Analyse in 17 Punkten

### 4.1 Charakterdesign und Körperproportionen

Die Hauptfigur ist in allen drei Videos dieselbe – sie ist das Markenzeichen.

| Maß (Anteil der Körperhöhe H ohne Bommel) | Wert | Beleg |
|---|---|---|
| Kopfdurchmesser | 0,41 H | (g) Farbprofil der Mittelspalte, Ref 2 bei 22,0 s, Figur 212 px hoch |
| Mütze bedeckt vom Kopf | obere 42 % | (g) |
| schwarzes Haarband unter der Mütze | 0,033 H | (g) |
| sichtbares Gesicht | untere Kopfhälfte | (g) |
| Schal | 0,06 H | (g) |
| Mantel Höhe / Breite | 0,28 H / 0,30 H | (g) / (s) |
| Beine mit Schuhen | 0,24 H | (g) |
| Bommel | 0,10 H | (g) |
| Kopfkontur | ca. 0,013 H, fast schwarz | (s) |

Gegenprobe in Ref 1 (141,9 s) und Ref 3 (27,0 s): Abweichung ≤ 0,02 H (s, per Bildausschnitt `A11`).
Eine erste automatische Messung lieferte teils 0,60 H für den Kopf. Das war ein Segmentierfehler und ist verworfen.

- **Nebenfiguren (s):** gleiche Bauweise. Erwachsene sind 1,05–1,12-mal so hoch wie das Kind, ihr Kopf misst 0,27–0,30 der eigenen Höhe. Unterschieden werden sie durch Kopfbedeckung, Hautton und Kleidung.
- **Monster (s):** bewusst der Gegenpol. Sie sind detailliert gezeichnet (Verläufe, einzelne Haarsträhnen, Iris mit Adern), überlang proportioniert und füllen in der Großaufnahme das ganze Bild (`A19`).

### 4.2 Gesichter, Augen, Münder, Mimik

- **Baukasten (s):** Punktaugen (kleine Ovale), Strichmund, bei Bedarf kurze schräge Brauen.
- **Feste Ausdrücke (s):** neutral · Sorge (Brauen innen hoch, Bogenmund) · Angst (Ringaugen mit Pupille, O-Mund, blauer Schweißtropfen) · Augen zu („> <“) · Lächeln · ernst.
- **Wechsel schlagartig (g):** In Ref 1 springt das Gesicht des Cousins zwischen 69,8 s und 69,9 s von Angst auf neutral – innerhalb von höchstens 3 Bildern, ohne Überblendung (`A21`).
- **Kein Lippen-Sync (g):** In vier Sprechpassagen bleibt der Mund unverändert, während die Figur „spricht“ (Opa Ref 2 94,6–97,5 s; Daichi Ref 3 61,6–64,4 s; Cousin Ref 1 69,4–73,3 s).
- **Kein Blinzeln (g)** in denselben Passagen.
- **Zitternder Mund (g):** In der Großaufnahme Ref 3 139–143 s schwankt die Mundgröße. Mit dem Stimmpegel hängt das nicht zusammen (Korrelation −0,3). Es ist ein Zittern zur Zeile „meine Stimme zitterte“, kein Sprechen (`A20`).
- **Blickrichtung (g):** Augen und Mund sitzen um 0,2 Kopfdurchmesser zur Laufrichtung verschoben; frontal sind sie mittig.
- **Monster (g):** neigt in der Großaufnahme den Kopf um rund 20 Grad in 12–13 Bildern (Ref 3 143,9 s und zurück bei 151,0 s).

### 4.3 Kleidung, Farben, Materialien

- **Flächig (s):** keine Texturen, kein Glanz. Details sind eigene Formen: Rippenbund der Mütze, Reißverschluss-Strich, Muster auf der Bluse, Rückennummer.
- **Hauptfigur (g, Tageslicht):** Mütze `#d3911b`–`#dba227`, Gesicht `#ede9df`, Mantel `#2b4b74`–`#2b4f8e`. Schal rot, Hose dunkelblau, Schuhe schwarz (s).
- **Die Szene färbt die Figur (g):** Das Gesicht ist am Tag `#ede9df`, in der Dämmerung `#8c90a4`, nachts `#4e5985`, im dunklen Innenraum `#494a51`. Figuren sind also nie „ausgeschnitten hell“.

### 4.4 Charakterbewegungen

- **Papierpuppen-Prinzip (s):** starre Teile drehen um Gelenke (Hüfte, Schulter, Hals). Knie und Ellbogen knicken nicht.
- **Weich und mit voller Bildrate (g):** unter 0,4 % identische Folgebilder; keine Animation „auf Zweiern“.
- **Nachschwingen (s):** Das Schalende pendelt, der Körper wippt.
- **Gesten (s):** zeigen, Arm heben, etwas halten oder überreichen, sich vorbeugen, sitzen, liegen.
- **Monster (s):** jede hat eine eigene Fortbewegung – hüpfen (mit Aufprallringen und Staub), über die Hecke gleiten, auf den Ellbogen kriechen.

### 4.5 Gehen, Laufen, Gestik

| Kennwert | Wert | Beleg |
|---|---|---|
| Schrittfrequenz Gehen | 1,33 Schritte/s | (g) Ref 2, 20,0–24,5 s |
| Wippen des Körpers | ±1,9 % der Körperhöhe | (g) |
| Beinausschlag | etwa ±27 Grad, Beine starr wie Pendel | (s) Bildstreifen `A12` |
| Rennen | größere Ausschläge, Körper vorgeneigt, Kamera fährt mit | (s) Ref 3, 127–131 s (`A09`) |

Die automatische Verfolgung der Figur war nur in einem von vier Clips verlässlich. Die Werte für Rennen sind deshalb geschätzt.

### 4.6 Interaktion und Kommunikation

- **Der Erzähler spricht alles (g):** Es gibt eine einzige Stimme. Figuren haben keine eigene Stimme; wörtliche Rede steckt im Erzähltext.
- **Figuren „sprechen“ über Körper (s):** zuwenden (Spiegelung), zeigen, am Arm packen (Ärmel überlappt die andere Figur), Gegenstand übergeben, Ausdruck wechseln.
- **Gruppen (s):** stehen in einer Reihe oder in zwei Tiefenreihen (Kleinbus).

### 4.7 Kamerawinkel und Kamerafahrten

| Kennwert | Ref 1 | Ref 2 | Ref 3 | Art |
|---|---|---|---|---|
| Sprünge je Video | 18 | 7 | 14 | (g) |
| Sprungdauer Median | 14,5 Bilder | 35 Bilder | 13,5 Bilder | (g) |
| Sprünge: hinein / heraus / seitlich | 7 / 3 / 8 | 4 / 1 / 2 | 3 / 2 / 9 | (g) |
| Zoomfaktor der Sprünge | 0,19–4,15 | 0,62–1,97 | 0,36–2,40 | (g) |
| Halte-Einstellungen: statisch | 24 % | 9 % | 47 % | (g) |
| mit Push-in | 45 % | 70 % | 33 % | (g) |
| mit Pull-out | 14 % | 12 % | 7 % | (g) |
| mit Schwenk | 48 % | 58 % | 35 % | (g) |
| Push-in-Tempo Median | 2,7 %/s | 3,1 %/s | 4,1 %/s | (g) |
| Schwenk-Tempo Median | 2,7 % der Bildbreite/s | 2,2 | 4,9 | (g) |
| Wackler: Ausschlag | 0,4–0,8 % der Bildbreite (ein Fall 15 %) | 0,3–1,5 % | 0,6–1,8 % | (g) |

- **Blick immer frontal (s):** Die Kamera steht auf Augenhöhe und schaut waagerecht.
- **Keine Kameradrehung (g):** In den Sprüngen unter 0,8 Grad. Zwei Messungen von 20 Grad in Ref 3 sind das Kopfneigen des Monsters (siehe 4.2).
- **Schwenk mit Parallaxe (g):** ferne Ebene verschiebt sich 57 % (Ref 1, 24,7 s) bzw. 81 % (Ref 2, 35,2 s) so weit wie die Spielebene.
- **Zoom ohne Parallaxe (g):** In sieben vermessenen Zoomfahrten (langsame Fahrten und Sprünge bis Faktor 1,6) wachsen alle Ebenen gleich (Abweichung unter 2 %). Bei den großen Sprüngen (Faktor 3–4) deutet die Messung auf Tiefenwirkung hin, sie stützt sich dort aber auf wenige Punkte (unsicher).

### 4.8 Zooms, Perspektiven, Bildkomposition

- **Einstellungsgrößen (s):** Totale (Figur 12–20 % der Bildhöhe) · Halbnah · Großaufnahme (Kopf 30–45 % der Bildhöhe) · Detail (Gegenstand bildfüllend).
- **Aufteilung (s):** Hauptmotiv in der Bildmitte. Der Horizont liegt bei 50–55 % der Höhe, die Füße bei 65–70 %.
- **Freiraum unten (g):** Die Untertitel stehen mittig bei 80,6 % der Höhe; das untere Viertel bleibt ruhig.
- **Perspektive (s):** fast immer flach von der Seite. Böden von Innenräumen haben Fluchtlinien; der Kleinbus-Innenraum ist in echter Zentralperspektive gezeichnet (`A16`).

### 4.9 Gebäude, Straßen, Räume, Landschaften (s)

- **Außen:** Dorfhaus mit Walmdach und Fensterläden, Reisterrassen, Vulkan, Palmen, Friedhof mit Mauer und Grabsteinen, Moschee; japanisches Bauernhaus mit Veranda, hohe Hecke, Strommasten, Steinlaterne; Schneestadt mit Reihenhäusern, Bahndamm, Zaun, Fabrik mit Schornsteinen, Hängebrücke, Bahnübergang.
- **Innen:** Wand mit Holzsockel, Wanduhr, Kalender, Bilderrahmen, Tür, Fenster, Hängelampe; japanisches Zimmer mit Schiebetüren und Regal; Kinderzimmer mit Bett, Vorhang und Fenster.
- **Bauweise:** Ebenen von hinten nach vorn – Himmel, Berge, Mittelgrund (Häuser, Bäume), Spielebene, Vordergrund (Gräser, Steine).

### 4.10 Fahrzeuge, Geräte, Gegenstände (s)

- **Fahrzeuge:** Kleinbus (Seitenansicht mit Insassen hinter Glas, dazu Innenraum), Zug (Seitenansicht mit Geschwindigkeitsstreifen und leuchtenden Fenstern), Polizei-Pickup, Motorroller (`A15`, `A16`).
- **Geräte:** Handy mit Anrufbildschirm, Taschenlampe, Straßenlaternen, Bahnsignal, Getränkeautomat.
- **Gegenstände:** Notizblatt mit Bleistift, Abreißkalender, Papieramulett, Salzschale, Gebetskette, Schnüre, Sense, Schirm.
- **Inserts:** Gegenstände erscheinen als eigene, bildfüllende Einstellung auf ruhigem Grund (`A17`).

### 4.11 Beleuchtung, Schatten, Reflexionen

- **Lichtstimmung als Farbmultiplikator (g):** bezogen auf Tageslicht = 1,00.

| Stimmung | Rot | Grün | Blau | Beleg |
|---|---|---|---|---|
| Dämmerung (blau) | 0,59 | 0,62 | 0,74 | Gesicht Ref 3, 63 s |
| Nacht außen | 0,34 | 0,38 | 0,60 | Gesicht Ref 3, 105 s |
| Innenraum dunkel | 0,31 | 0,32 | 0,36 | Gesicht Ref 1, 123 s |

- **Sichtbares Licht (s):** Schein als Kreisverlauf um Lampen und Fenster · Lichtkegel von Taschenlampe und Laterne, in dem Schnee und Blütenblätter heller sind · helle Randkontur auf der Lichtseite einer Figur · Nebelband am Boden (`A18`).
- **Schatten (s):** nur eine weiche Ellipse unter jeder Figur. Schlagschatten auf Wänden gibt es nicht.
- **Reflexionen (s):** keine beobachtet.

### 4.12 Farben, Filter, Color Grading

- **Farbdramaturgie (g):** klare Farbkapitel – warmer Tag, Legende in Pergamenttönen, Dämmerung, langer dunkler Nachtblock, Morgenrosa, Schlussbild in Nacht (Farbskript `bilder/A01`).
- **Paletten je Szenentyp (g):** siehe `02_style_bible.md` und `messdaten/paletten.json`.
- **Korn (g):** praktisch keins. Reststruktur 0,5 von 255 Stufen, statisch (Korrelation über 5 Bilder 0,94–0,98).
- **Randabdunklung (g/s):** In den Legenden sind die Ecken 28 % dunkler als die Seitenmitte, auf den Titelkarten rund 50 % (g). In Spielszenen ist sie nicht sauber messbar; optisch leicht vorhanden (s).

### 4.13 Hintergrundbewegungen und Umgebungsdetails

Gemessen mit Bewegungskarten: Bilder einer Einstellung werden deckungsgleich ausgerichtet, dann zeigt sich, was sich von allein bewegt (g, `A13`, `A14`).

| Szene | bewegt sich von allein |
|---|---|
| Dorf am Tag (Ref 1) | Palmwedel, Bananenblätter, Rauch am Vulkan, Grasbüschel im Vordergrund |
| Friedhof bei Nacht (Ref 1) | Glühwürmchen, Blüten, Blütenblätter im Lichtkegel |
| Veranda (Ref 2) | Wolke, Windspiel, Sonnenblumen, Stromleitung |
| Schneestadt (Ref 3) | Schornsteinrauch, flackernde Fenster, Lichterkette der Brücke, Schneeflocken, vorbeifahrender Zug, Himmel wechselt von Dämmerung zu Nacht |
| Bahnübergang (Ref 3) | blinkendes Signal, Schnee, Automat, Zug |
| Innenraum (Ref 2) | Lampenschein pulsiert, Uhrzeiger laufen |

**Jede Szene hat 3–6 solcher unabhängigen Bewegungen.** Das Helligkeitsleben ruhiger Einstellungen beträgt 0,16–0,22 (g, Maß aus `videometrik.py`).

### 4.14 Stimmen, Sprechgeschwindigkeit, Dialoge (g)

| Kennwert | Ref 1 | Ref 2 | Ref 3 |
|---|---|---|---|
| Stimmen | 1 männlicher Erzähler | 1 | 1 |
| Grundton (Median) | 106 Hz | 102 Hz | 107 Hz |
| Wörter | 412 | 413 | 409 |
| Tempo | 143 Wörter/min | 142 | 143 |
| Pause nach Satz / Komma | 0,79 s / 0,43 s | 0,86 s / 0,44 s | 0,80 s / 0,40 s |
| Stimme setzt ein bei | 0,48 s | 0,48 s | 0,50 s |
| Sprechanteil an der Laufzeit | 68 % | 69 % | 67 % |

Die Texte folgen der 8-Schritte-Formel aus der bestehenden Stil-Bibel (`.claude/skills/horror/reference/stil-bibel.md`); sie bleibt gültig.

### 4.15 Musik und Soundeffekte

Gemessen an der von der Stimme getrennten Spur (g), Deutung der Effektarten (s).

- **Musikbett:** rhythmuslose Fläche in Moll mit einem dissonanten Halbton. Kein Puls (Autokorrelation höchstens 0,23). Tiefster Ton 43–73 Hz; 56–80 % der Energie liegen unter 120 Hz.
- **Pegel:** insgesamt 10–11 dB unter der Stimme, in Sprechpausen 6–9,5 dB.
- **Verlauf:** In ruhigen Passagen fällt das Bett fast weg (Ref 2 bis −51 dB), im Höhepunkt kommt es bis auf 0–7 dB an die Stimme heran.
- **Effekte:** 17 / 24 / 20 deutliche Akzente je Video, also rund 1,0–1,4 pro 10 s, im Mittel alle 6,5–10 s. Mit den leiseren Ereignissen sind es 36 / 63 / 69 Gruppen.
- **Synchron zum Wort:** Die Akzente fallen auf die Stichwörter (Klopfen, Stampfen, Zug, Kratzen). Viele sind Dreierserien.
- **Stille-Löcher:** 0,2–0,9 s vor Schockzeilen (Ref 2: 14, Ref 3: 2, Ref 1: 0).
- **Stereo:** fast mono (Korrelation links/rechts 0,95–0,97).
- **Auftakt:** Einschlag zusammen mit dem ersten Wort bei 0,5 s.

### 4.16 Szenenwechsel und Schnittgeschwindigkeit (g)

- **Übergang im Schnitt alle 4,9–6,0 s**, neue Einstellung alle 3,7–4,9 s.
- **Abblende:** 4 Bilder dunkler, 4 Bilder heller, linear. Sie erreicht kein volles Schwarz, sondern rund 25 % der Szenenhelligkeit.
- **Anteil harter Schnitte:** 21–37 %.
- **Schluss:** letzte Einstellung fährt auf das Motiv zu und blendet in etwa 0,5 s auf Schwarz.

### 4.17 Technische Videoqualität und Animationseigenschaften

- **Datei (g):** siehe Abschnitt 1.
- **Kanten (s):** saubere, geglättete Vektorkanten; keine Treppchen, kein Flimmern (`A22`).
- **Bewegungsunschärfe (s):** keine echte. Tempo wird gezeichnet (Streifen am Zug).
- **Lautheit (g):** −15,4 bis −17,2 LUFS. Die Spitzen übersteuern teils (bis +2,8 dBTP) – das übernehmen wir nicht.

---

## 5. Was daraus für das Studio folgt

| Befund | Konsequenz |
|---|---|
| Eine Bühne je Szene, Kamera springt | Szenen sind breite Schauplätze; Einstellungen sind Kamera-Schlüsselbilder (`studio/kamera.py`) |
| Parallaxe bei Schwenks | echte Tiefenstaffelung in Metern (`studio/konfig.py`, `TIEFE`) |
| Szene färbt Figuren | ein zentrales Szenenlicht für alle Materialien (`NG_Szenenlicht`) |
| Feste Ausdrücke, schlagartig | Gesichtsbibliothek mit Sichtbarkeits-Umschaltung (`studio/figur.py`) |
| Kein Lippen-Sync | Prüfung „Lippen“ wird zu „Ausdruck und Geste sitzen am Stichwort“ |
| 3–6 Umgebungsbewegungen je Szene | jedes Kulissenteil bringt seine Eigenbewegung mit (Stufe 3) |
| Musikbett mit Verlauf, Effekte am Wort | Ton wird aus Skript-Marken gesetzt und an Wortzeiten ausgerichtet (Stufe 5) |

## 6. Belegbilder

Die Bildtafeln `A02`–`A22` enthalten Standbilder der fremden Referenzvideos. Weil dieses Repository öffentlich ist, liegen sie **nicht im Repository**, sondern lokal unter `docs/bilder_referenz/` (von Git ausgeschlossen). Im Repository liegen das Farbskript `bilder/A01` (nur Farbflächen) und die eigenen Bilder.
