# 02 · Style-Bible „Folklore-Horror im Papierpuppen-Stil“

Stand: 29.11.2026 · maschinenlesbare Fassung: `studio/stile/folklore_horror.json`

Diese Style-Bible legt die visuelle Identität fest. Geschichten dürfen wechseln, diese Regeln nicht.
Jede Regel nennt ihre Herkunft: **(g)** aus den Referenzen gemessen, **(s)** aus den Referenzen per Auge abgeleitet, **(Ziel)** eigene Produktionsvorgabe.

Die Regeln für Text und Erzählformel stehen weiterhin in `.claude/skills/horror/reference/stil-bibel.md` (8-Schritte-Aufbau, Wortzahl, Satzlängen, Titelkarte, Untertitel). Dieses Dokument ersetzt deren Abschnitte zu Bild, Kamera, Schnitt und Ton.

> **Hinweis (Auftrag 09, 29.11.2026):** Dieses Dokument ist eine *gemeinsame* Style-Bible aus allen drei Referenzen (so im ursprünglichen Auftrag, Teil 2, verlangt). Einige Tabellen kombinieren Werte aus verschiedenen Referenzen – z. B. stammen in der Palette „Tag außen“ Himmel und Boden aus Referenz 1 (20 s), die Wandfarbe aus Referenz 2 (28 s). Eigenständige Beschreibungen je Referenz, ohne Vermischung: `docs/stile/STYLE_001_TekeTeke.md`, `STYLE_002_Pocong.md`, `STYLE_003_Hachishakusama.md`.

---

## Die Identität in sieben Sätzen

1. **Papierpuppen auf einer Bühne:** flache Formen ohne Schattierung, in echter Tiefe gestaffelt.
2. **Niedlich gegen unheimlich:** Menschen sind schlichte Rundköpfe, Monster sind detailliert und überlang.
3. **Die Szene färbt alles:** Tag, Dämmerung und Nacht sind je eine Farbstimmung, die auch Figuren einfärbt.
4. **Licht ist sichtbar:** Schein, Lichtkegel, Nebelband – aber keine Schlagschatten und kein Glanz.
5. **Die Kamera erzählt:** ruhige Fahrten, dazwischen schnelle Sprünge auf neue Ausschnitte; sie kippt nie.
6. **Alles lebt ein wenig:** In jeder Szene bewegen sich 3–6 Dinge von allein.
7. **Der Ton führt:** eine tiefe Erzählstimme, ein dunkles Moll-Bett mit Verlauf, Effekte genau auf dem Stichwort.

---

## 1. Charakterstil

### Hauptfigur (Markenzeichen, in jedem Video gleich)

| Teil | Maß (Anteil der Körperhöhe H) | Farbe | Herkunft |
|---|---|---|---|
| Körperhöhe | 1,30 m auf der Bühne | – | (Ziel) |
| Kopf | Kreis, Durchmesser 0,41 H | `#f1eee6` | (g) |
| Kopfkontur | 0,013 H | `#151515` | (s) |
| Mütze | bedeckt die oberen 42 % des Kopfes, Rippenbund | `#dba227`, Bund `#c58f1f` | (g) |
| Bommel | Durchmesser 0,10 H | `#efe9dc` | (g) |
| Haarband | 0,033 H, unter dem Mützenbund | `#151515` | (g) |
| Schal | 0,06 H, ein Ende hängt schräg nach hinten | `#d13b2e` | (g) |
| Mantel | 0,28 H hoch, 0,30 H breit, runde Ecken, heller Reißverschluss | `#2b4f8e` | (g) |
| Ärmel und Hände | Ärmel etwas dunkler, Hand als heller Kreis | `#26457f`, `#f1eee6` | (s) |
| Beine und Schuhe | zusammen 0,24 H | `#1f2638`, `#101010` | (g) |
| Bodenschatten | weiche Ellipse | Schwarz, 35 % | (s) |

**Kleidung – Vorgabe vom 29.11.2026:** Die Tabelle oben beschreibt Maße und das Outfit der Referenzen. Körper, Kopf und Gesicht bleiben für immer so. Die **Kleidung** der eigenen Hauptfigur ist eine andere und kommt aus dem Kleiderschrank (`studio/figur.py`, `KLEIDUNG`; Übersicht `bilder/B04_kleiderschrank.png`):

| Kürzel | Outfit | Stand |
|---|---|---|
| `rotkapuze` | roter Kapuzenpulli, dunkles Wuschelhaar, dunkle Hose, helle Turnschuhe | **Standard** |
| `regen` | petrolfarbene Regenjacke mit Kapuze, gelbe Gummistiefel | wählbar |
| `ringel` | Ringelpulli mit Latzhose, rotes Haar | wählbar |
| `kappe` | grüne Weste über grauem Kapuzenpulli, orange Schirmmütze | wählbar |
| `klassik` | Bommelmütze, Schal, Mantel wie in den Referenzen | nur zum Vergleich |

Innerhalb eines Videos wechselt die Kleidung nicht; die Szenenprüfung vergleicht jedes Outfit mit seinem Fingerabdruck.

### Nebenfiguren

- Gleicher Baukasten, andere Kopfbedeckung, Hautfarbe und Kleidung. (s)
- Erwachsene: 1,05–1,12-mal so hoch wie das Kind, Kopf 0,27–0,30 der eigenen Höhe. (s)
- Hauttöne: `#e8c9a8`, `#b9814f`, `#8a5a34`. (s)

### Monster

- Detailliert statt schlicht: Verläufe, einzelne Haarsträhnen, Augen mit Iris und Adern. (s)
- Überlang: 8–9 Köpfe hoch, lange dünne Arme und Finger. (s)
- Eigene Fortbewegung je Monster (hüpfen, gleiten, kriechen). (s) Umgesetzt: Die Mittagsfrau gleitet und pendelt wie an einem Faden, der Krampus stampft, der Nachtkrapp hüpft und ruckt mit dem Kopf (`studio/monsterbewegung.py`).
- Monster blinzeln nie. Ihr Blick springt ruckartig – erst zum Kind, dann zur Kamera.
- In der Großaufnahme bildfüllend, mit Staubpartikeln und Lichtschein. (s)
- **Augen immer riesig und weit aufgerissen, Pupille klein (Vorgabe vom 29.11.2026, Vorbild Mittagsfrau):** Der Augapfel ist rund um die Iris sichtbar, mit roten Adern. Keine Schlitzaugen, keine halb geschlossenen Lider, keine leeren Augenhöhlen, nichts hängt über dem Auge.
- **Gesichtszüge immer ausgearbeitet (Vorgabe vom 29.11.2026):** Augenringe mit Tränensäcken, Stirn- und Zornesfalten, Falten von der Nase zum Mund, Fältchen am Augenwinkel. Dazu je Monster mindestens ein eigenes Merkmal – Narbe, Warzen, Risse, Zähne. Ein glattes Monstergesicht gilt als unfertig.
- **Vorhandene Monster** (`studio/monster.py`, Übersicht `bilder/B05_monster_uebersicht.jpg`): Mittagsfrau, Krampus, Nachtkrapp.

Beide Vorgaben sind Zahlen im Stilprofil (`studio/stile/folklore_horror.json`, Abschnitt `monster`) und werden bei jeder Szene nachgemessen (Prüfung „Monster“, siehe `04_qualitaetssicherung.md`):

| Merkmal | Richtwert | Fehler, wenn | Mittagsfrau | Krampus | Nachtkrapp |
|---|---|---|---|---|---|
| Augenradius, bezogen auf die halbe Gesichtsbreite | 0,26–0,30 | unter 0,24 | 0,26 | 0,29 | 0,24 |
| Pupille, bezogen auf den Irisradius | 0,17–0,25 | über 0,27 oder nicht rund | 0,24 | 0,19 | 0,17 |
| Auge offen (Höhe zu Breite) | 0,93 | unter 0,85 | 0,93 | 0,93 | 0,93 |
| Iris, bezogen auf den Augapfel | 0,56 | über 0,70 | 0,56 | 0,56 | 0,56 |
| Augapfel verdeckt durch andere Teile | 0 % | über 12 % | 7 % | 0 % | 0 % |
| Faltenlinien im Gesicht | 30 und mehr | unter 16 | 33 | 36 | 30 |

Gemessen wird am Teil, das als Gesicht gekennzeichnet ist. Beim Nachtkrapp zählt der zerzauste Federrand mit, deshalb liegt er trotz der größten Augen am unteren Rand. Bei der Mittagsfrau fällt eine lose Haarsträhne über das linke Auge – das sind die 7 %.

## 2. Modellierungsstil

- **Nur flache Formen.** Jedes Teil ist ein Umriss in einer Ebene. Keine gewölbten Körper, keine Kantenrundung. (g aus der Analyse: kein Glanz, keine Schattierung)
- **Lagen statt Tiefe:** Teile einer Figur liegen 1 cm hintereinander (Reihenfolge fest: Beine, Mantel, Arme, Schal, Kopf, Gesicht, Mütze). (Ziel)
- **Konturen nur dort, wo die Referenz sie hat:** Kopf der Menschen; Monster mit feinen Linien. (s)
- **Details sind eigene Formen,** keine Texturen: Rippen, Sprossen, Dachziegel, Latten. (s)
- **Maßstab:** 1 Einheit = 1 Meter. Alles steht mit der Unterkante auf dem Boden. (Ziel)

## 3. Animationsstil

| Regel | Wert | Herkunft |
|---|---|---|
| Bildrate der Animation | volle 30 Bilder/s, weich interpoliert | (g) |
| Gelenke | Hüfte, Schulter, Hals, Schalende – starr, kein Knie, kein Ellbogen | (s) |
| Gehen | 1,33 Schritte/s, Beine ±27 Grad, Wippen ±1,9 % H | (g)/(s) |
| Rennen | etwa 3 Schritte/s, Beine ±42 Grad, Körper 8 Grad vorgeneigt, Schal weht | (s) |
| Ausdruckswechsel | schlagartig, kein Überblenden | (g) |
| Lippen | kein Lippen-Sync; höchstens Zittern als Gefühlsausdruck | (g) |
| Blinzeln | keines | (g) |
| Gesten | zeigen, greifen, halten, vorbeugen, zusammenzucken – immer am Stichwort | (s) |
| Monster | langsamer und gleichmäßiger als Menschen; Kopfneigen 20 Grad in 12 Bildern | (g)/(s) |

## 4. Umgebungsstil

- **Ebenen von hinten nach vorn:** Himmel · ferne Berge · Hintergrund (Hügel, Baumreihen) · Mittelgrund (Häuser, Hecken) · Spielebene · Vordergrund (Gräser, Pfosten). (g Parallaxe)
- **Je ferner, desto dunstiger:** ferne Ebenen nähern sich der Himmelsfarbe. (s)
- **Jede Szene hat 3–6 Eigenbewegungen:** Wedeln, Flackern, Rauch, Partikel, Uhrzeiger, blinkende Signale. (g)
- **Ortstypisch und konkret:** echte Details des Schauplatzes (Dachform, Pflanzen, Schilder) statt Allerweltskulisse. (s)
- **Legenden-Segment:** eigener Kunststil der Kultur (Schattenspiel, Holzschnitt, Tusche) auf Papiergrund. (s)

## 5. Objektstil

- Gegenstände sind auf das Wesentliche reduziert, aber sofort erkennbar. (s)
- Wichtige Gegenstände bekommen ein **Insert:** bildfüllend auf ruhigem Grund, leicht schräg gelegt, mit weichem Lichtfleck. (s)
- Schrift auf Gegenständen: Großbuchstaben, gut lesbar, höchstens vier Zeilen. (s)
- Veränderung als Beweis: Ein Gegenstand wechselt sichtbar den Zustand (Salz wird schwarz, Amulett verfärbt sich). (s)

## 6. Fahrzeugstil

- **Seitenansicht** als Papierkulisse, Räder als Kreise mit Nabe. (s)
- **Insassen sichtbar** hinter den Scheiben. (s)
- **Tempo wird gezeichnet:** Streifen und leuchtende Fensterbänder statt Bewegungsunschärfe. (s)
- **Innenraum** als eigene Kulisse in Zentralperspektive mit Sitzreihen und Fenstern. (s)

## 7. Kamerastil

| Regel | Wert | Herkunft |
|---|---|---|
| Blick | frontal, waagerecht, nie gekippt oder gedreht | (g) |
| Schwenk | Kamera fährt seitlich; ferne Ebenen 57–81 % langsamer | (g) |
| Zoom | über Brennweite; alle Ebenen wachsen gleich | (g) |
| Halte-Einstellung | 2,7–3,5 s (Median), fast immer mit leichter Fahrt | (g) |
| Push-in | Standard 3 %/s, Spannung 6–8 %/s | (g) |
| Schwenk-Tempo | Standard 2,7 % der Bildbreite/s, Verfolgung bis 12 %/s | (g) |
| Sprung | 14 Bilder (0,47 s), weich an- und abgebremst | (g) |
| Sprünge je Video | 7–18 | (g) |
| Zoomfaktor eines Sprungs | bis 4-fach hinein, bis 0,2-fach heraus | (g) |
| Wackler | 6–8 je Video, 0,3–1,8 % der Bildbreite, 5–24 Bilder | (g) |
| Bildaufbau | Motiv mittig; Horizont 50–55 %, Füße 65–70 %; unteres Viertel frei für Untertitel. Faustregel für die Totale: Kameramitte = ein Viertel der Bildhöhe über dem Boden. Kein Gesicht im Untertitelband – das prüft die Szenenprüfung „Bildaufbau“ | (s)/(g) |

Presets dazu: `bibliothek/kamera/kamerapresets.json`.

## 8. Lichtstil

| Stimmung | Multiplikator (R, G, B) | Dunstfarbe | Herkunft |
|---|---|---|---|
| Tag | 1,00 · 1,00 · 1,00 | `#a2c6d9` | (g) |
| Dämmerung blau | 0,59 · 0,62 · 0,74 | `#555d7a` | (g) |
| Dämmerung rosa | 0,72 · 0,60 · 0,62 | `#895b57` | (s) |
| Nacht | 0,34 · 0,38 · 0,60 | `#11212f` | (g) |
| Innen warm | 0,78 · 0,60 · 0,44 | – | (s) |
| Innen dunkel | 0,31 · 0,32 · 0,36 | – | (g) |

- **Lampen** hellen Flächen weich auf und haben einen sichtbaren Schein. (s)
- **Lichtkegel** für Taschenlampe und Laterne; Partikel im Kegel sind heller. (s)
- **Schatten:** nur die Bodenellipse unter Figuren. (s)
- **Verboten:** Schlagschatten, Glanzlichter, Spiegelungen. (s)

## 9. Materialstil

- **Ein Material für fast alles: Papier.** Matte Eigenfarbe, multipliziert mit der Lichtstimmung. (Ziel, aus g abgeleitet)
- **Leuchtflächen** für Fenster, Mond, Bildschirme, Lampengläser – unabhängig von der Stimmung. (s)
- **Schein und Kegel** addieren Licht, **Schatten** multipliziert Dunkelheit. (Ziel)
- **Kein Korn.** In den Referenzen sind 0,5 von 255 Stufen messbar und unbewegt. (g)

## 10. Farbpalette

Gemessen an typischen Standbildern (`docs/messdaten/paletten.json`).

| Szenentyp | Leitfarben |
|---|---|
| Tag außen | Himmel `#a2c6d9` → `#7ca1b4` · Boden `#786f55` · Grün `#5a8746` · Dach `#7f442a` · Wand `#e1c39d` |
| Dämmerung | Himmel `#895b57` → `#61494d` · Boden `#3f363f` · Silhouetten `#2a272c` · Fenster `#e8a85a` |
| Nacht außen | Himmel `#11212f` → `#070f23` · Boden `#232c34` · Silhouetten `#0d161e` · Lampenlicht `#c0cad5` |
| Innen warm | Wand `#7d4e35` · Schatten `#5a3f2b` · Boden `#34291b` · Lampe `#dcbc75` |
| Innen Nacht | Wand `#2f2e3a` · dunkel `#222228` · Akzent `#895b44` |
| Legende | Papier `#ded4be` · Tusche `#241f1a` · Gold `#bf984c` · Rot `#b43c2e` |
| Titelkarte | Grund dunkel in der Stimmungsfarbe, eine Akzentfarbe (Gold, Rot oder Koralle) |

**Farbdramaturgie (g):** warmer Anfang, Legende auf Papier, dann ein langer dunkler Block, kurz Morgenlicht, Schluss in Nacht. Ein Video mit durchgehend ähnlicher Helligkeit ist ein Stilfehler.

Zielwerte: mittlere Helligkeit 65–94 von 255, Anteil dunkler Bilder 21–66 %. (g)

## 11. Sounddesign

| Element | Regel | Herkunft |
|---|---|---|
| Stimme | ein Erzähler, tief (Grundton 102–107 Hz), 142–143 Wörter/min (Englisch) | (g) |
| Pausen | 0,8 s nach Satz, 0,4 s nach Komma | (g) |
| Musikbett | Moll-Fläche ohne Rhythmus, ein dissonanter Halbton, Sub-Bass 43–73 Hz | (g) |
| Pegel Bett | rund 10 dB unter der Stimme, in Pausen 6–9,5 dB | (g) |
| Verlauf | in ruhigen Passagen fast weg, im Höhepunkt bis nah an die Stimme | (g) |
| Effekte | 17–24 deutliche Akzente je Video, genau auf dem Stichwort, oft als Dreierserie | (g) |
| Stille | 0,2–0,9 s vor Schockzeilen | (g) |
| Auftakt | Einschlag mit dem ersten Wort bei 0,5 s | (g) |
| Stereo | fast mono (Korrelation ≥ 0,95) | (g) |
| Lautheit | −16 LUFS, Spitzen höchstens −1 dBTP | (g)/(Ziel) |

## 12. Schnittstil

| Regel | Wert | Herkunft |
|---|---|---|
| Szenen je Video | 29–36 | (g) |
| Szenenlänge | Median 3,9–6,0 s, höchstens rund 15 s | (g) |
| Übergänge | 63–79 % Abblenden, 21–37 % harte Schnitte | (g) |
| Abblende | 4 Bilder ab, 4 Bilder auf, bis auf 25 % Resthelligkeit | (g) |
| Schluss | Fahrt auf das Motiv, dann 0,5 s Abblende | (g) |
| Untertitel | laufen durchgehend, auch über Abblenden | (s) |

## 13. Technische Standards (Ziel)

| Merkmal | Standard |
|---|---|
| Format | 9:16 hochkant, 1080 × 1920 |
| Bildrate | 30 Bilder/s (60 optional) |
| Länge | 172–178 s (unter 3 Minuten) |
| Farbe | sRGB, Ansicht „Standard“ ohne Filmkurve – Palettenfarben erscheinen unverändert |
| Bildformat intern | PNG-Einzelbilder je Szene |
| Auslieferung | MP4, H.264, yuv420p, AAC 48 kHz |
| Lautheit | −16 LUFS integriert, Spitzen ≤ −1 dBTP |

Die Referenzdateien selbst sind 720 × 1280 mit sehr niedriger Datenrate. Das sind Eigenschaften der Vorlage, nicht unser Ziel.
