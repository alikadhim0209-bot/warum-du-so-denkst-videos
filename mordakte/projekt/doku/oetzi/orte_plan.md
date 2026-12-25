# Orte, Modi und Figuren: Ötzi

Beat-Nummern aus dem Probelauf (0-basiert). Länge rund 11,7 Minuten, reine 3D-Szenen rund 43 %, mit 3D-Hintergründen 53 %. Export-Namen in `orte.js` = Feld `f` im Skript.

**Feste Regel:** Der Tote wird nie gezeigt, weder als Foto noch als 3D-Körper. Beim Fund (1991) liegt die Kamera im Eis und schaut zu den Menschen hinauf, oder eine Plane bzw. ein Rücken verdeckt die Stelle. Im Labor sieht man nur Leuchtkasten, Beil und Messwerte.

## Orte und Modi

| Ort | Modus (Beats) | Was zu sehen ist | Kamera |
|---|---|---|---|
| **joch** (Felsmulde und Schneefeld am Pass, vor 5.300 Jahren) | rast (0) | Ötzi sitzt am Fels, isst, Atem in der Kälte, Beil lehnt neben ihm | weit weg, langsam heran |
| | schuetze (1, Hintergrund 46) | Schütze nur als dunkler Umriss von hinten, spannt den Bogen; Ötzi klein, rund 30 m entfernt. Schütze etwas HÖHER am Hang (Studie 2025) | über die Schulter des Schützen |
| | pfeil (2) | Pfeil fliegt an der Kamera vorbei (Marke z[0]), Vögel fliegen auf, KEIN Treffer im Bild | Pfeil verfolgen, dann Schwenk zum Himmel |
| | nacht (Hintergrund 5, 37, 49, 68, 69) | leerer Pass, Sterne, Schneetreiben | langsam zurück, ruhig für Text |
| | leer (65, Hintergrund 4, 61) | leerer Pass am Tag, nur eine Fußspur im Schnee | Luftaufnahme |
| | essen (21) | Ötzi isst Fleisch und Getreide, schaut sich einmal um | Umkreisen, halbnah |
| | schaft (34) | Hand im Fellärmel hält einen Pfeilschaft ohne Spitze, geht aus dem Bild. Kein Körper, kein Blut | Froschperspektive |
| | zug (50) | 4 Gestalten tragen eine verhüllte Trage bergauf, als „umstrittene These“ | seitlich mitlaufen |
| | arm (58) | Ötzi sitzt am Fels, linker Arm fest über die Brust gepresst, Atem ruhig | langsam aufs Gesicht |
| **dorf** (Tal, drei Holzhütten, Feuer, Getreide) | gehen (9) | Ötzi geht zwischen den Hütten hindurch, zwei Leute im Hintergrund | verfolgen |
| | gesicht (10) | Gesicht frei erfunden: dunklere Haut, braune Augen, fast kahl, Bart | Umkreisen, nah |
| | schmerz (12) | setzt sich ans Feuer, hält Rücken und Knie | halbnah, tief |
| | messer (16, Hintergrund 42) | Nacht, zwei Silhouetten, eine Klinge blitzt, Ötzi reißt die rechte Hand hoch. Nur angedeutet | Handkamera, kurz |
| **berg** (Aufstieg) | wald (17) | lichter Wald an der Baumgrenze, Ötzi geht, Hand verbunden | seitlich mitlaufen |
| | aufstieg (19) | steiler Hang, Schneefelder, Tal weit unten | von oben, dann hinterher |
| | verletzt (59) | wie aufstieg, aber langsamer, Arm vor der Brust | verfolgen, tief |
| **mulde** (derselbe Pass 1991, Schmelzwasser, Gletscherrest) | wanderer (25) | Paar in bunten Jacken bleibt stehen, Mann zeigt nach unten | aus dem Eis hinauf |
| | meissel (27) | Gendarm mit Pressluftgerät von hinten, Eissplitter, Wetter zieht zu | tief, seitlich |
| | bergung (29) | vier Männer um eine Plane, Hubschrauber im Hintergrund, Kameramann | Umkreisen |
| | nacht (53) | Mulde bei Sturm, Taschenlampe geht aus | langsam zurück |
| **labor** | roentgen (3) | dunkler Raum, Arzt tritt vor einen Leuchtkasten. Bild erfunden: heller, dreieckiger Fleck in einer Schulter, ohne Gesicht | über die Schulter |
| | beil (30) | Tisch, Lampe, Beil auf Papier, Mann beugt sich darüber | nah, tief |
| | schirm (32, Hintergrund 60) | Leuchtkasten groß, Finger zeigt auf den Fleck | langsam heran |
| | modell (57) | Bildschirm: Linie von oben nach unten durch einen neutralen Drahtkörper, zwei Forscher | von hinten auf den Schirm |
| | brot (62) | heller Labortisch, runder Brotlaib, Petrischalen | Umkreisen |
| **buero** | profiler (43) | Ermittler am Schreibtisch, Karte vom Pass, Fotos von Bogen und Beil | Umkreisen |

Reihenfolge beim Bauen: 1. joch (trägt Anfang, Schluss und alle Texttafeln), 2. mulde (gleiches Gelände, anderes Licht), 3. dorf, 4. berg, 5. labor, 6. buero.

## Übernehmen statt neu bauen (kopieren nach `oetzi/`, Originale nicht ändern)
- `djatlow/orte.js` → `hang`: Schneehang, Himmel für Tag/Abend/Nacht, Schneetreiben (`flocken`, `falle`), Fußspuren (`abdruck`) für **joch**, **mulde**, **berg**.
- `djatlow/orte.js` → `schlucht`: Rinne für die Felsmulde (3 × 7 m, 2 bis 3 m tief). Felswände grauer und kantiger, weniger Schnee.
- `djatlow/orte.js` → `tal` mit `baum`, `wald`, `feuer`, `feuerB`: Wald an der Baumgrenze und Dorffeuer.
- `djatlow/orte.js` → `buero`: Schreibtisch mit Lampe für **buero**, umgebaut auch für **labor** (Leuchtkasten statt Akten).
- Die Berge dürfen nicht nach Ural aussehen: spitze Gipfel und Fels statt runder Kuppen. Vorbild sind die Fotos `similaun` und `weg`.

## Figuren (5 neue, `mensch/figuren_oetzi.mjs`)
Die Kürzel o1 bis o5 waren beim Prüfen frei.

| Kürzel | Wer | Rezept |
|---|---|---|
| o1 | Ötzi | Mann, Mitte 40, 1,60 m, schlank, dunklere Haut, `hair none` oder sehr kurz, Bart, braune Augen. Kleidung aus vorhandenen Teilen in Brauntönen; Streifenjacke, Fellmütze, Grasmatte und Köcher als eigene Geometrie in `orte.js`. Aktionen: idle, walk, sit_idle, look_around, crouch |
| o2 | Schütze und Talbewohner | Mann, nur von hinten oder als Umriss, dunkler Fellumhang. Aktionen: idle, walk, point, look_around |
| o3 | Wanderin 1991 | Frau, um 50, bunte Windjacke der frühen 90er. Gesicht allgemein, NICHT Erika Simon nachbauen |
| o4 | Wanderer 1991 | Mann, um 50, Windjacke, Rucksack. NICHT Helmut Simon nachbauen |
| o5 | Arzt | Mann, um 50, weißer Kittel, kurze Haare. NICHT Paul Gostner nachbauen |

Wiederverwenden: Bergung und Träger e1 bis e4 (djatlow); Gendarm c7 oder v4; Forscherin p5 oder q5, Forscher p3; Ermittler c4 oder p1; zwei Leute im Dorf aus o2 (andere Farbe) und einer vorhandenen Frau mit Umhang.

Den Griff zum Bogen gibt es nicht als fertige Bewegung: Arme über `pose.js` stellen und nur von hinten zeigen. Gerannt wird im Film nicht.

## Karten (`karte_o.py`, nach Muster `karte_e.py`)
- **k_europa** (11): Länge 5 bis 40, Breite 34 bis 50. Ohne heutige Grenzen, nur Land, Meer, Gebirge. Weg von Anatolien zum Eisacktal = ungefähre Wanderung der Vorfahren über viele Jahrhunderte, nicht Ötzis Reise.
- **k_joch** (31): Länge 10,70 bis 11,00, Breite 46,68 bis 46,90, hohe Auflösung mit Relief, heutige Staatsgrenze als Linie. Fundstelle 46,7794 N / 10,8405 E (Wikipedia). Vent 46,858/10,913 und Vernagt 46,731/10,849 sind ungefähr: beim Bau prüfen. Die Fundstelle muss sichtbar knapp südlich der Grenze liegen (92,56 m).

## Fehler, die man leicht macht
- Die Pfeilspitze im Foto (45) stammt aus Ötzis eigenem Köcher, nicht aus der Schulter.
- Handwunde: RECHTE Hand. Pfeil: LINKE Schulter, von hinten. Beim Arm über der Brust: LINKER Arm.
- Bogen ohne Sehne und unfertig, 1,80 m lang, größer als er selbst. 14 Pfeile, 2 davon mit Spitze.
- Kein Schwert, kein Helm, kein Metall außer der Beilklinge (kupferrot, 9,5 cm).
- Ob er am Fundort getroffen wurde, ist offen. Deshalb steht in Szene 2 „Ablauf umstritten“.
- 1991 kein Handy, keine Digitalkamera, keine LED-Lampen. 2001 noch Leuchtkasten oder Röhrenbildschirm.
- Jahreszeit beim Tod: Frühling oder früher Sommer, oben Schnee, unten im Tal grün.
- 62 (Brot): Raumton freundlich halten, ist der einzige leichte Moment.

## Geräusche
Alles aus der Sammlung: riser, heart, whoosh, swipe, fire, papier, schritte_kies, schritte_schnee; Umgebung wind, nacht, sturm, raum. Neu wünschenswert, aber nicht nötig: Bogensehne spannen (Beat 1), Schafsglocken (55), Pressluftgerät gedämpft (27).

## Thumbnail-Idee (nur echte Fotos)
Hintergrund `fundort` oder `similaun`, vorn `beil_echt` mit rauem Rand und Büroklammer, roter Kreis um das Beil. Text: „ÖTZI“ (rot), „ERSCHOSSEN“ (weiß), „WARUM BLIEB DAS BEIL?“ (gelb).
Titel: „Mord an Ötzi: Warum ließ der Täter das WERTVOLLSTE liegen?“

## Shorts-Ideen (eigene Texte, je 35 bis 45 s)
1. **Das Röntgenbild:** Zehn Jahre lang untersuchen Forscher einen Toten, und keiner sieht den Pfeil. Offen: Wer schoss?
2. **Das Beil:** Das Wertvollste lag noch da. Offen: Warum nahm es der Täter nicht mit?
3. **Die letzten 33 Stunden:** Blütenstaub verrät seinen Weg: hoch, runter, wieder hoch. Offen: Lief er vor jemandem weg?
4. **Der falsche Tatort:** Neue Studien: Er lebte vielleicht noch Stunden. Offen: Wo wurde er wirklich getroffen?
