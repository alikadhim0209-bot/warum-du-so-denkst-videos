# 02 · Style-Bible

Gemeinsame visuelle Identität aus den sechs Referenzen (Analyse: `01_referenz-analyse.md`).
Die Werte sind verbindlich für alle Produktionen. Im Code stehen sie in `studio/config.py`.

## Die Idee in einem Satz

> **Einfache, gezeichnet wirkende Comic-Figuren** mit großen runden Köpfen und Strichgliedern **in reichen, filmisch beleuchteten 3D-Welten**, erzählt in 60 Sekunden mit **ständig bewegter Kamera**.

Der Wiedererkennungswert entsteht aus genau diesem Kontrast: einfache Figuren, aufwendige Welt.

**Eigene Identität (Pflicht)**
- Wir übernehmen die Machart, **nicht** die Figuren, Orte oder Geschichten der Referenzen.
- Die Besetzung ist eigen: Ben, Dr. Kaya, Opa Willi, Wachtmeister Ralf (`bibliothek/figuren/*.json`).
- Alles im Bild ist **deutsch**: Schilder, Handy, Zeitungen, Einheiten (km/h).

---

## 1. Charakterstil

| Maß (Anteil der Figurhöhe) | Wert | Quelle |
|---|---|---|
| Kopfdurchmesser | **25 %** | [REF 24–27 %] |
| Beinlänge | **41 %** (Spanne 38–46 %) | [REF] |
| Rumpfhöhe | ca. 35 % (ergibt sich) | [REF 30–36 %] |
| Rumpfbreite | 24 % (20–30 %) | – |
| Armlänge | 36 % | – |
| Strich-Glied (Durchmesser) | 1,2 % | [REF ≈ 1 %] |
| Handpunkt (Durchmesser) | 2,4 % | – |
| Kontur | 0,6 % (≈ 1,1 cm bei 1,80 m) | [REF] |

- **Kopf:** eine perfekte Kugel ohne Hals, die den Rumpf leicht überlappt. Hautton cremeweiß **#F1E4CB** (Varianten #EFE0C4, #F3E9D6).
- **Rumpf:** Bohne (Standard), Kapsel, Birne, Robe (bis zum Boden), breit. Der Rumpf *ist* die Kleidung.
- **Glieder:** Linienfarbe **#17171F**, keine sichtbaren Gelenke, weich gebogen. Hände sind Punkte, Füße kleine Ovale.
- **Erkennbarkeit:** Jede Figur muss allein an **Silhouette (Hut/Frisur) + Oberteilfarbe** erkennbar sein. Hüte und Frisuren sind die Markenzeichen.
- **Kontur** um Kopf, Haare, Hut, Rumpf und Details, in Linienfarbe.
- **Steckbrief-Pflicht:** Jede Figur existiert als JSON-Steckbrief. Änderungen werden nur dort gemacht, nie direkt in Blender. Die QA prüft Größe, Kopf und Farben gegen den Steckbrief.
- **Im Bild:** höchstens 3 Hauptfiguren gleichzeitig vorne, Statisten weiter hinten.

![Besetzung](../renders/tests/T01_figuren_lineup.png)

## 2. Gesichter und Mimik

- **Aufbau:** 2D-Linien auf der Kugel.
  - Linienstärke ≈ 3 % des Kopfdurchmessers.
  - Augen bei ±29 % / +10 % des Kopfradius, Mund bei −36 %.
- **Zustände** (in `studio/face.py`, als Index am Rig):

| Ebene | Anzahl | Zustände |
|---|---|---|
| Augen | 16 | punkte, punkte_links/rechts/oben, rund, rund_links/rechts/oben, schock, halb, zu_froh, zu, boese, traurig, kreuz, zwinkern |
| Brauen | 8 | keine, neutral, hoch, boese, traurig, skeptisch, dick, besorgt |
| Mund | 16 | 9 Sprechformen (ruhe, mbp, zaehne_klein, offen, weit, rund_mittel, rund_klein, fv, l) + laecheln, grinsen_offen, traurig, zaehne, schrei, schief, wellig |
| Bart | 4 | kein, schnauzer, schnauzer_lang, kinnbart |

- **Regeln**
  - Ausdrücke **springen** (konstante Interpolation), sie werden nie überblendet.
  - Die Hauptfigur wechselt mindestens 1× pro Satz den Ausdruck.
  - Zuhörer reagieren sichtbar (Schock, Skepsis, Grinsen). [REF]
- **Lippensynchronisation**
  - Die Mundform wechselt ≈ 5–6× pro Sekunde [REF: alle 0,1–0,2 s].
  - In Pausen über 0,3 s ist der Mund zu.
- **Comic-Symbole** [REF]: Schweißtropfen, Dampfwolken, „Z Z“, Rotwerden. Sie kommen in Phase 2 als 2D-Karten dazu.

![Ausdrücke](../renders/tests/T02_ausdruecke.jpg)

## 3. Modellierungsstil

- **Figuren**
  - glatte Grundkörper (Kugel, gedrehte Profile)
  - keine Texturen nötig
  - Kontur per „Inverted Hull“ (vergrößerte, nach innen gedrehte Hülle)
- **Umgebung**
  - stilisiert-realistisch, abgerundete Kanten (Fase 1–3 cm)
  - klare, gut lesbare Formen
  - viele Details im Hintergrund, aber ruhige Flächen direkt hinter den Köpfen
- **Requisiten und Fahrzeuge**
  - etwas realistischer und glänzender als die Figuren [REF]
  - Haupt-Requisiten bekommen eine Kontur
- **Polygon-Budget**

| Element | Höchstwert |
|---|---|
| Figur | 30 000 Dreiecke |
| Requisite | 10 000 Dreiecke |
| Set | 1 Mio. Dreiecke (EEVEE-tauglich) |

## 4. Animationsstil

- **Grundhaltung:** Klare Posen, übertriebene Reaktionen (Arme hoch, steif umfallen, rot/lila anlaufen), schnelle Wechsel. Keine realistische Feinmotorik nötig.
- **Timing:** Bewegungen 6–18 Frames, Gesten 0,5–1 s.
- **Gehen**

| Wert | Einstellung |
|---|---|
| Schrittlänge | 0,26 × Figurhöhe |
| Wippen | 1,2 % der Höhe |
| Armschwung | gegengleich zu den Beinen |
| Füße | stehen fest (QA-Ziel: 0 mm Rutschen) |

- **Drehen:** auf der Stelle mit zwei kleinen Schritten, die Füße bleiben stehen.
- **Stehen:** Atmen (0,4 % der Höhe), Kopf wandert ±3°, Blinzeln alle 2–5 s.
- **Sprechen:** Kopf nickt oder kippt bis ±5°, eine Geste etwa alle 1–2 Sätze.
- **Grundregel [REF]:** Es steht **nie alles still**. Bewegt sich die Figur nicht, bewegt sich die Kamera.

![Gehen](../renders/tests/T04_gehen_kontaktbogen.jpg)

## 5. Umgebungsstil

- **Tiefe in drei Ebenen:** Vordergrund-Objekt (unscharf), Figuren im Mittelgrund, detailreicher Hintergrund mit Dunst.
- **Sets:** Jedes Set hat eine **Tag- und eine Nacht-Variante**. Die Tageszeit wechselt mit der Erzählung (Wendepunkt = Abend oder Nacht). [REF: jede Geschichte wechselt Tageszeiten]
- **Orte:** pro Geschichte neue Orte (Westernstadt, Raumschiff, Canyon, Palast, Büro, Vorstadt). Der Stil bleibt gleich: stilisierte Formen, satte Materialien.
- **Beschriftungen:** Schilder und Plakate deutsch, große klare Schrift.

## 6. Objektstil

- Wichtige Objekte erscheinen **groß im Bild als Detail-Einstellung** (Makro mit Tiefenschärfe). [REF: Holster, Schienenlücke, Drachenmaul, Toilettenschlauch]
- **Materialien:** leicht glänzend (Rauheit 0,3–0,5). Gold, Bronze und Autolack sind Akzente.
- **Effekte als Erzählmittel:** Geld-Explosion, Eiskristalle, Staub, Dampf, Glühen.

## 7. Fahrzeugstil

- **Lesbarkeit:** Silhouette, Lackglanz (Klarlack), leuchtende Scheinwerfer und Rücklichter, dunkle Scheiben.
- **Bewegung:** Räder drehen sich passend zur Strecke (`vehicles.drive`).
- **Kamera** [REF Dashcam]:
  - Fahrer-Sicht
  - seitlich mitfahrend
  - Blick durch die Windschutzscheibe
  - Dashcam-Look mit **deutscher** Einblendung (km/h, Datum TT.MM.JJJJ)

## 8. Kamerastil

**Einstellungsgrößen** (`studio/camera.py`, für 9:16 berechnet):

| Größe | Sichtbare Höhe | Brennweite | Blende | Einsatz |
|---|---|---|---|---|
| TOTALE | 3,2 × Figur | 24 mm | f/8 | Ort zeigen, Menge |
| HALBTOTALE | 1,45 × | 28 mm | f/5,6 | ganze Figur, zwei Figuren |
| AMERIKANISCH | 0,95 × | 35 mm | f/4 | Dialog |
| HALBNAH | 0,66 × | 40 mm | f/2,8 | Reaktion mit Gestik |
| NAH | 0,46 × | 50 mm | f/2,2 | Gesicht und Oberkörper |
| GROSS | 0,30 × | 70 mm | f/2 | Ausdruck, Pointe |
| DETAIL | 0,12 × | 85 mm | f/2 | Objekte, Inserts |

- **Winkel:** Augenhöhe, Froschperspektive (Held, Bedrohung), leicht von unten (Standard für Dialog), Vogelperspektive, Draufsicht.
- **Bewegung** [REF: die Kamera steht fast nie still]:
  - **Standard:** Push-in um 15–30 % pro Einstellung.
  - **Pull-out** für Enthüllungen, **Bogenfahrt** 15–30°.
  - **Reißschwenk als Übergang:** 6 Frames, 60–90°, mit Bewegungsunschärfe.
  - **Leichtes Wackeln** 0,3–0,6°.
  - **Rollen** bis 15° für Dramatik, **Crash-Zoom** ×2 für Pointen.
- **Komposition 9:16**
  - Augen bei 30–40 % von oben.
  - **Untertitelzone 66–76 % der Höhe freihalten.**
  - Rechts 12 % und unten 20 % frei lassen (Plattform-Buttons).
- **Rhythmus:** Jede Einstellung bewegt sich. Höchstens 2 gleiche Einstellungsgrößen hintereinander.

## 9. Lichtstil

**Presets** (`studio/lighting.py`): SONNE_MITTAG, GOLDENE_STUNDE, NACHT_BLAU, INNEN_WARM, BUERO_TAG, WELTRAUM, BEWOELKT.

![Licht-Presets](../renders/tests/T03_licht_presets.jpg)

- **Lichtquellen:** Jedes Licht hat eine sichtbare oder logische Quelle (Sonne, Lampe, Bildschirm, Fackel).
- **Trennung:** Kanten- oder Gegenlicht trennt Figuren vom Hintergrund.
- **Nacht:** blau, mit warmen Lichtinseln (Fenster, Lampen, Lichterketten). [REF]
- **Glühen:** helle Quellen glühen (Bloom).
- **Schatten** sind immer an. Lampen leuchten nach unten, und kein Schild bildet einen „Rahmen“ um eine Lampe (Lektion aus Dunkle_Akte).
- **Figuren reagieren gedämpft auf Licht:** 65–75 % Flachfarbe, 25–35 % echte Beleuchtung, nachts mit Blaustich. So bleiben die Farben markentreu.

## 10. Materialstil

- **Figuren:** Toon-Material (Node-Group `NG_Studio_Toon`). Die Flachfarbe wird global pro Szene gesteuert: Anteil, Farbstich, Abdunkeln, Aufhellen.
- **Umgebung:** prozedurale, stilisierte PBR-Materialien (`materials.LIBRARY`): Sand, Asphalt, Gras, Putz, Holz, Fliesen, Ziegel, Pflaster, Gold, Stahl, Lack, Glas, Licht.
- **Leuchtende Flächen:** Bildschirme, Fenster und Lampen sind Emissionsmaterialien, die das Glühen auslösen.

## 11. Farbpalette

**Figuren (Markenfarben)**

| Farbe | Hex |
|---|---|
| Senfgelb | #F2B632 |
| Signalrot | #C8312B |
| Lila | #6A4FA3 |
| Uniformblau | #2E4E8F |
| Braun | #7B5434 |
| Türkis | #2BB5A0 |
| Grün | #4E8B2F |
| Haut | #F1E4CB |
| Linie | #17171F |

**Stimmungs-Paletten** (aus den Referenzen gemessen, gerundet)

| Stimmung | Farben |
|---|---|
| Wüste/Western Tag | #CFA984 · #C18559 · #8B5041 · #394373 · #3A96F4 |
| Abendrot | #EDB385 · #B4825E · #8B5638 · #544348 · #35427E |
| Nacht | #0B1430 · #1A1B2D · #35427E · #FFCF7A (Licht) |
| Büro/Tag kühl | #769B85 · #173BAF · #E8E5E7 · #A1AECB · #A49B47 |
| Weltraum | #030219 · #1A1B2D · #2F3248 · #AEAEB2 · #E5E9ED |
| Regen/Stadt | #151522 · #413D3E · #7E8793 · #9DABC4 · #2C7CD8 |

**Zielwerte für das fertige Bild** [REF gemessen]

| Wert | Ziel |
|---|---|
| Sättigung (Mittel) | 0,42–0,53 |
| Helligkeit (Mittel) | 0,39–0,51 (Nacht/All 0,24–0,30) |
| Kontrast | Komplementär Orange gegen Blau |

## 12. Sounddesign

- **Sprecher**
  - Deutsch, ein Haupterzähler, 180–205 Wörter/Min. (Referenz-DE 159–206)
  - kurze Pausen bis 0,3 s, lebendige Betonung (EN-Original: 13–14 Halbtöne Tonhöhen-Spanne)
  - wörtliche Rede optional mit eigener Figurenstimme
- **Musik** – ein durchgehendes Bett ≈ **21 dB unter der Stimme** [REF EN]
  - Moll, 95–110 BPM, ohne Gesang, wenig oder kein Schlagzeug
  - Wechsel oder kurzer Stopp am Wendepunkt
  - Hinweis: Die deutschen Referenzfassungen haben bis auf R6 keine Musik. **Empfehlung: Musik verwenden**, weil das EN-Original dadurch voller wirkt.
- **Geräusche:** zu jeder sichtbaren Aktion, etwa alle 2–3 s ein Effekt.
  - Schritte, Tür, Whoosh beim Reißschwenk, „Pop“ beim Ausdruckswechsel
  - Aufprall, Geld-Rascheln, Riser vor der Pointe
- **Pegel:** −14 LUFS integriert, Spitzen ≤ −1 dBTP. Die Stimme hat immer Vorrang (Ducking).

## 13. Schnittstil

- **Länge:** 55–65 s, kein Intro, kein Outro.
  - Satz 1 = Haken.
  - Letzter Satz = Pointe, danach 0,5–1 s Nachklang.
- **Bildwechsel** alle **1,5–2,5 s**, in den ersten 5 s eher alle 1–1,5 s. Schnitte liegen auf Satz- oder Wortgrenzen.
- **Übergänge** [REF]:

| Übergang | Dauer |
|---|---|
| harter Schnitt | – |
| Reißschwenk | 6 Frames |
| Match-Cut über Formen (Auge → Bullauge) | – |
| Fahrt durch ein Objekt oder einen Bildschirm | – |
| kurze Überblendung | 6–8 Frames |
| Partikel-Wischer (Geld, Staub) | – |

- **Untertitel** [REF gemessen]:
  - 1–2 Wörter, Anzeigedauer 0,35–0,65 s
  - weiß, fett, serifenlos, schwarze Kontur, leichter Schatten
  - Mittelpunkt bei **71 % der Bildhöhe**, Groß-/Kleinschreibung normal
  - Freie Ersatzschrift: **Montserrat ExtraBold** (OFL-Lizenz)

## 14. Erzählformel (60 s)

| Zeit | Teil | Inhalt |
|---|---|---|
| 0–3 s | Haken | absurde Regel oder Handlung („Er sägte Lücken in jede Schiene.“) |
| 3–15 s | Aufbau | Figur, Ort, Ziel, Gegenspieler |
| 15–35 s | Eskalation | Spott, Fehlschlag, Rätsel wird größer |
| 35–50 s | Auflösung | echte Erklärung (Wissen) |
| 50–60 s | Pointe | Nachklang |

- **Umfang:** 160–200 deutsche Wörter. Kurze Sätze, wörtliche Rede, Du-Ansprache, wo es passt.
- **Themen:** „Warum…?“-Phänomene aus Physik, Psychologie, Geschichte, Wirtschaft und Alltag.

## 15. Do und Don't

| Do | Don't |
|---|---|
| Figuren aus Steckbriefen bauen | Figuren in Blender von Hand verändern |
| Kamera immer leicht bewegen | statische Einstellung länger als 2 s |
| Ausdrücke springen lassen | Mundformen oder Augen überblenden |
| Deutsche Beschriftung | englische Schilder oder Einheiten |
| Untertitelzone frei halten | Gesichter oder Handlung bei 66–76 % Höhe |
| Musikbett ≈ 21 dB unter der Stimme | Musik so laut wie die Stimme |
| Eigene Figuren und Orte | Figuren oder Szenen der Referenzen nachbauen |
