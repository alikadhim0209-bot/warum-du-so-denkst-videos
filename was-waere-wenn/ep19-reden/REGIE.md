# Folge 19 „Reden“: Drehplan

Titel: **„Was wäre, wenn man dich nur SIEHT, solange du REDEST?“** (Ali.clips, lang). Darum geht es: Wer still ist, ist weg. Neben DU sitzt seit drei Jahren ein Junge, der stottert und deshalb nichts mehr sagt. Zwei Leute sagen jedem, dass er da ist. Keiner hört zu.

Fest sind Skript, Regel, „Wer weiß was“, Figuren (`plan.md`). **Die Stimmen in `timeline.json` sind Platzhalter.** Alles hängt an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an einer Sekunde. Zn = n-te Zeile des Kapitels. `V2=1`, Entwurf mit `LEBEN=1`, Dateien `ep19-reden/shots3d/NN_kapitel.js`. Länge rund 8:15.

## Das Bildzeichen der Folge: Mund zu → weg
Immer gleich: **Mund geht zu → 0,4 s nichts → die Figur löst sich in 0,3 s vom Rand nach innen auf → was sie nicht hielt, steht noch da** (Stuhl wackelt, Mulde bleibt). Zurück: 0,1 s, mit dem ersten Laut. Helfer `H.da(k, name, welt, { …, redet: [[an, aus], …] })`, von Hand oder aus den Zeilen des Sprechers. Kleidung und Gehaltenes gehen mit.
- **Aufflackern** (Niesen, Lachen, Schluckauf, Schluchzen, ein Laut beim Stottern): 0,2 bis 0,4 s ganz da, dann weg. Kein Blitz, kein Geisterglitzern, kein Rauschen wie am Fernseher.
- **Kreidelinie nur für DU** (`H.kreide`): zuerst am Ende von 05. Dick, weiß, dunkler Rand, Augen immer offen. Niemand im Bild reagiert je darauf. **Benno bekommt nur dort Linie, wo er DU berührt**, warm gelb (`mit`).
- **Wer im Bild ist, redet.** Jede sichtbare Figur bewegt den Mund (`talk: H.redet(k, i)`), auch hinten. Hören tut man nur den Teppich und die Zeile. Prüffrage in jedem Bild: Hat hier jemand den Mund zu und ist trotzdem zu sehen? Dann ist es falsch. Ausnahme: 0,4 s Atempause.
- **Unsichtbare hinterlassen Spuren**, immer drei Sorten: etwas gibt nach (Polster, Kissen, Gras), etwas bewegt sich (Stuhl, Gabel, Tür an der Klinke), etwas bleibt (Kreide, Krümel, Hauch).

## Leere Räume sind nie leer
In 07, 08, 09 und 11 keine Einstellung über 3 s ohne sichtbare Bewegung. Kein Bild ohne Figur oder Kreidelinie länger als 1,2 s, **außer** der Totale in 11 Z13 (2,5 s, mit Knarren, Staub, wandernden Polstern) und dem letzten Bild.

## Eine Welt, ein Maß (Meter; x rechts, y nach hinten, z hoch)
| Ort | Kulisse | Fest |
|---|---|---|
| Bad | `e4d_bad`, Morgenlicht | Spiegel ist ein Loch in y 0, gespiegelte Figur mit `flip` (Regel im Kopf der Datei) |
| Kreuzung, Fußgängerzone, Hochzeitstreppe | `e15_stadt`, `e9_markt` | kurz, je eine Fahrt |
| Bus | `e14_bus` | 03, 07, 10: gleicher Platz am Fenster |
| Klasse | `e14_klasse` | **DU in der Mitte. Von vorn gesehen rechts Anton, links der leere Stuhl.** Tafel vorn, Garderobe im Flur, Haken 7 = BENNO |
| Küche DU und Küche Voss | `e17_kueche`, für Voss gespiegelt, grüne Fliesen | **Beide Fenster liegen sich gegenüber.** DU sieht von der eigenen Küche den Tisch bei Vossens. Dritter Stuhl steht zum Fenster |
| Schulhof | `e9_schulhof` | Bank Sitzmitte (1,15, 0,55), Blick −x. Anton steht bei (4,5, 3,5). Kreidefläche vor der Bank x −1,5…0,5, y −0,5…1,5 |
| Kino | `e17_kino` | Reihe 1 |
| Turnhalle | `e19_halle` | 300 Stühle. **Vossens r1p11 und r1p13, Bennos Stuhl r1p12**, Mama r2p9, Papa r2p10, Anton r1p10, Frau Probst links an der Bühne |
| Spielplatz | `e19_spielplatz` | DU links, Benno rechts |
| Lehrerzimmer | neu, klein: Umbau von `e9_wohnzimmer` | Sofa für vier, elf Sitzplätze, Tisch mit Kuchen |

**Anschlüsse:** Bennos Jacke hängt in 04 am Haken, ist am Freitagmorgen dort, in 10 Z8 weg, in 11 an ihm. · Kreide an der Hand 08, Kreidebilder ab 03 auf dem Hof (Pinguin mit Knien, Käse). · Radio auf dem Nachttisch: 05 an, 12 aus. · DU trägt immer das gelbe T-Shirt.

## Verteilung
| Teil | Kapitel | zuerst |
|---|---|---|
| **A** | 01 bis 05 | `H.da`, Bad, Bus, Klasse |
| **B** | 06 bis 09 | Lehrerzimmer, Kreideschrift `H.kreideschrift` (Strich für Strich, zwei Farben: DU gelb, Benno weiß), Hof am Nachmittag |
| **C** | 10 bis 12 | Küche Voss, Halle voll (`H.reihen`: 300 Leute, die reihenweise ausgehen), Spielplatz |

## Ton
| Kap. | Raum | Musik | Klang auf dem Bild |
|---|---|---|---|
| 01 | Wohnung, ab Z9 Menge | `m_ukulele`, aus bei Z9 | Zähne, Wasserhahn, Gurgeln; bei „Fast leer“ Stille |
| 02 | Stadt | `m_verspielt` | Pfeife, Bremsen ohne Knall, Klatsch, Schluckauf |
| 03 | Bus, Klasse | `m_verspielt2` | Bustür, Tasche fällt, Stift |
| 04 | Wohnung | `m_schleich` | Besteck, Pfeffermühle, **leises Niesen vor Z6**, Gardine |
| 05 | Klasse, Nacht, Bad | `m_ukulele`, aus bei Z10 | Radio, dann **der Teppich reißt ab** |
| 06 | Kino, Flur | `m_verspielt` | Projektor, Teller, Federn vom Sofa |
| 07 | Bus, Küche, Hof | `m_warm2` leise, ab Z6 aus | Klopfen, Teller, Stempel |
| 08 | Hof, wird dumpf | keine | Z4: **alles weg, nur Atem** |
| 09 | Hof leer, Wind | `m_warm` ab Z10, sehr leise | Kreide, jeder Strich |
| 10 | Klasse, Flur | `m_spannung` Z7 bis Z8, sonst keine | Stuhl, Schritte, Tür, Klingel |
| 11 | Menge, dann nichts | keine | Riser vor Z12, **Stille**, Knarren, Atem; Z20 Applaus im leeren Saal (lautester Moment) |
| 12 | Klasse, Spielplatz | `m_ukulele`, aus bei Z6 | Schaukel, im Takt |

## Einstellungen
Bauplan, bessere Bildideen sind willkommen. **Je Einstellung eine Kommentarzeile:** Größe · eine Fahrt · Körper · Hände · Gesicht und Blick · was nach 3 s neu ist · Geräusch · 3D-Technik. Nie zwei gleiche Größen hintereinander.

### 01 zaehne
1. Z1 · nah: **DUs Gesicht im Spiegel, Schaum am Mund, redet und putzt.** Beim Wort „sieht“ blinzelt DU, „redest“: DU zeigt mit der Bürste auf sich. 2. Z2, Z3 · halb: Uhr 7:10, DU erklärt dem Spiegel seine Zähne. 3. Z4 · dieselbe Kamera: Schluck, Backen dick, **ganz weg, ohne Linie.** Der Hahn läuft weiter, ein Wasserstrahl kommt aus der Luft ins Becken. 0,8 s. 4. Z5 · DU ist wieder da, Zahnbürste oben. 5. Z6 · Flur: Papa redet beim Schuhebinden, hört auf: weg, samt Schuhen, nur die Fußmatte ist eingedrückt. 6. Z7 · Papa steht auf und läuft in etwas Unsichtbares, Einkaufstüte fällt aus der Luft, Äpfel rollen. 7. Z8 · Küche, tief über dem Tisch: Mama tastet mit beiden Händen über leere Stühle, DU taucht mit vollem Mund auf. 8. Z9 · Halle voll, von der Bühne: Reihe für Reihe geht aus wie Lichter. 9. Z10 · leere Halle, die Kamera fährt langsam auf die erste Reihe zu, **ein Polster gibt nach.**

### 02 pantomime
1. Z1 · Fußgängerzone von schräg oben, alle Münder gehen. 2. Z2, Z3 · Polizist auf dem Podest, Arme im Takt; holt Luft: Podest leer, **vier Autos stehen Nase an Nase**, eine Hupe. 3. Z4 · Hochzeitstreppe, Fotograf, Blitz; Foto groß: Gäste jubeln, in der Mitte nichts. 4. Z5 · nachts am Gartenzaun: *hicks*, Einbrecher mit Fernseher, weg, *hicks*, näher am Tor; zwei Polizisten warten höflich auf den nächsten. 5. Z6 · Fußgängerzone, leerer Fleck, davor ein **leerer Hut**; die Kamera wartet genau so lange wie bei einer Nummer. 6. Z7 · Paar auf der Bank, beide reden gleichzeitig; eine Person schließt den Mund, ist weg, die andere merkt nichts. 7. Z8 · Steg am See, Klappstuhl, die Angel liegt nicht da (er hält sie). Frau und Polizist suchen mit Taschenlampe. Neben ihnen gibt der Klappstuhl nach.

### 03 stuhl
1. Z1 bis Z3 · Bus: Anton fragt, setzt sich, unter ihm erscheint ein Mann mit Zeitung. 2. Z4 · Mitfahrt neben Anton und DU, DU redet, Anton redet. 3. Z5, Z6 · Klasse, langsam heran an DU; **beim Wort „Radio“ sehen DUs Augen einen Moment ernst aus.** Anton wischt am falschen Ohr. 4. Z7 · Kamera wandert an DU vorbei zum leeren Stuhl; Garderobe, Haken BENNO. 5. Z8, Z9 · tief am Tisch: Bleistift spitz, Späne ringeln sich noch; Antons Tasche rutscht und fällt. 6. Z10, Z11 · DU winkt dem Stuhl. **Der Stuhl rückt einen Zentimeter näher.** DU sieht nicht hin. 7. Z12 · Frau Probst, Klassenbuch; Kreuz bei FEHLT, eins neben dem anderen, seit immer.

### 04 pfeffer
1. Z1, Z2 · Blick durch beide Fenster: Vossens, drei Teller. 2. Z3, Z4 · halb: Frau Voss gießt Soße genau dorthin, wo jemand säße. 3. Z5 · nah: Mühle, Braten, Salat, Pudding verschwinden unter Pfeffer. 4. Z5 Ende, Z6 · **beide Rücken verdecken den Stuhl**, etwas zuckt dahinter, leises Niesen. Herr Voss, sehr sanft. 5. Z7 · Laden, grüne Jacke; Garderobe, drei Größen überblendet am selben Haken. 6. Z8 bis Z10 · Fenster zu Fenster, Mama ruft hinüber. Frau Voss legt die Hand auf den Tisch neben den dritten Teller. 7. Z11 · Gardine zu. **Im letzten Spalt fehlt auf dem dritten Teller ein Bissen.**

### 05 ansage
1. Z1 bis Z3 · Klasse, Plakat; DU redet schon, Frau Probst sieht auf die Uhr. 2. Z4 · DU strahlt, Bühne im Kopf nicht zeigen, nur ein Lichtfleck im Klassenraum trifft DU. 3. Z5 bis Z7 · drei schnelle Orte, dieselbe Pose: Tisch, Klotür, Bett. Papa im Türrahmen, Haare wirr. Neben DU läuft das Radio. 4. Z8 · Dienstag im Zeitraffer, Sonne wandert, DU steht. Stimme wird rau. 5. Z9, Z10 · Bad wie in 01, gleiches Bild. **Mitten im Wort ist DU weg.** 6. Z11 · leerer Spiegel. Die Kamera fährt einen Schritt zurück: **davor steht DU als Kreidelinie** und sieht hinein.

### 06 kuchen
1. Z1, Z2 · Kreide-DU sieht die eigenen Hände an, dreht sich, grinst. 2. Z3 · Kino, Reihe 1, Mulde im Sessel, Popcorntüte eines Nachbarn wird leerer. 3. Z4 · Direktor, sehr nah, redet mit einer Topfpflanze; Kreide-DU Nase an Nase. 4. Z5 · Lehrerzimmer: leere Sofas, elf Mulden (**beim ersten Sehen fallen sie nicht auf**). Kuchenstück verschwindet in der Hand. DU setzt sich. 5. Z6 · Frau Probst erscheint für ein Wort, DU auf ihrem Schoß. Weg. 0,8 s. 6. Z7 · langsam zurück: **elf Mulden, elf Abdrücke im Teppich**, ein zufriedener Seufzer lässt drei Lehrer kurz aufflackern.

### 07 teller
1. Z1 · Bus, Mann mit Rucksack telefoniert, Kreide-DU platt darunter. 2. Z2 bis Z4 · Küche: zwei Teller, DU sitzt am eigenen Platz ohne Teller, klopft. Mama ruft zur Tür. 3. Z5 · DUs Hand über Mamas Hand, einen Finger breit. Sie nimmt den Topf und geht. Der Vorhang bewegt sich. 4. Z6 · Blick hinüber: **drei Teller, warmes Licht.** Heran, 1 s. 5. Z7, Z8 · Klasse, beide Arme oben, Frau Probst sieht genau durch DU hindurch, macht ein Kreuz. Der leere Stuhl neben DU dreht sich ein Stück zu DU. 6. Z9 bis Z11 · Hof: Anton nah, Kreide-DU steht daneben. Bei „Und nie ist was drin“ bleibt die Kamera auf DU. Schultern fallen langsam.

### 08 hand
Kaum Schnitte, kein Witz. 1. Z1, Z2 · weit, dann langsam heran an die Bank; Kinder laufen vorbei, ein Ball rollt durch DUs Füße. 2. Z3 · Gesicht, eine Träne aus Kreide fällt und wird auf dem Pflaster ein **nasser Fleck**, den man wirklich sieht. 3. Z4 · Ton weg. Hand, die gelbe Hand legt sich darauf (Probebild). 1,6 s. 4. Z5 · DU sieht hin, neben DU ist die Bank leer. 5. Z6 · nah: Kreidestaub bleibt auf DUs Fingern, bunt. Es klingelt, alle laufen, die beiden bleiben.

### 09 kreide
Von oben und tief am Boden im Wechsel. Schrift nur unter der Spitze, die Kreide selbst sieht man nicht. 1. Z1, Z2 · Strich, B, E… 2. Z3 · eine kleine gemalte Tante, durchgestrichen. 3. Z4 · DU kniet, schreibt gelb. 4. Z5 · **Bennos Erinnerung als Kreidezeichnung auf dem Boden**, bewegt sich: Kinder, ein kleiner Junge, da, weg, da, weg. Kein echtes Bild von ihm, kein lachendes Gesicht nah. 5. Z6 · Kreide wartet über dem Boden: ein Punkt, noch ein Punkt. 6. Z7, Z8 · in der Zeichnung steht eine Figur mit Locken auf und zeigt auf ihn: DU, freundlich. DUs Kreidelinie sinkt zusammen. 7. Z9 · nah, die Schrift braucht Zeit, DU wartet. 8. Z10 bis Z13 · Pfeffermühle gemalt, Nase, drei Köpfe; „Dann tu ich so.“ **sehr klein geschrieben, die Kamera muss heran.** 9. Z14, Z15 · neben DUs Schuh. DU rührt sich nicht. Zwei Mulden im Gras, Schulter an Schulter.

### 10 kalt
1. Z1 bis Z3 · Bad wie in 01, DU springt; Bus; Klasse in einer Bewegung. 2. Z4 · DU steht auf dem Stuhl, zeigt. 3. Z5 bis Z7 · Kamera auf Höhe des leeren Stuhls, **aus seiner Sicht**: alle Gesichter kommen näher, alle Münder gehen. Freundlich, und viel zu viel. 4. Z8 · Stuhl, Schritte im Kreidestaub, Tür an der Klinke, Garderobe: **leerer Haken**, der noch schwingt. 5. Z9, Z10 · es wird still, also ist DU fast weg: Kreidelinie, Hand auf dem Sitz. 6. Z11 bis Z13 · Tür, Frau Voss. **1 s nur ihr Gesicht.** 7. Z14 bis Z16 · dritter Teller; DU redet zum Stuhl, Vossens reden leise weiter. Herr Voss, sachlich.

### 11 halle
1. Z1, Z2 · voll, Uhr 18:00, Banner @alis.clips_22, DU am Mikrofon. 2. Z3 · Vossens, Lücke. 3. Z4 bis Z6 · DU sieht vom Zettel auf, faltet ihn. 4. Z7 · **Anton groß**, er hat zugehört, nickt einmal, Mund zu, weg. 5. Z8 · Mama, Papa einzeln und groß, dann reihenweise von vorn nach hinten. 6. Z9, Z10 · DU redet weiter und bedankt sich bei leeren Reihen; Echo. 7. Z11, Z12 · **DUs Gesicht, sehr langsam heran. Mund zu.** Farbe geht, Linie bleibt. 1,8 s. 8. Z13 · Totale (Probebild): Knarren, Staub, Polster, die sich heben und senken wie Atem. 9. Z14 bis Z16 · tief vor Reihe 1, Stuhl zwischen Vossens: Ärmel und Hände; weg; Brust und Kinn; weg. Kamera steht fast. 10. Z17 · DU: Mund geht auf, Hand am Mikrofon. Mund zu. Hand weg. 11. Z18 · **Benno ganz, von vorn, Augen in die Kamera.** Zum ersten Mal sein Gesicht. 12. Z19 · er sieht zu Frau Probst, die nicht da ist. Weg. 13. Z20 · Totale: Applaus, Staub springt im Takt von den Dielen, Wimpel zittern. 14. Z21 · Frau Voss erscheint, beide Hände in der Luft, genau auf Schulterhöhe eines Kindes. 15. Z22 · Herr Voss flackert, im selben Takt flackert neben ihm noch jemand.

### 12 schaukel
1. Z1, Z2 · Klasse; Frau Probst wartet mit dem Stift; am Fenster flackert ein Mädchen, hinten ein Junge. Sie macht aus einem Kreuz einen Haken. 2. Z3 · Hut, ein Euro fällt hinein, eine unsichtbare Verbeugung wirft den Hut um. 3. Z4 · beide Küchen durch beide Fenster, drei Teller hier, drei dort. 4. Z5 · Nacht, DUs Hand am Radio, DU ist im Dunkeln weg, **keine Linie mehr**. 5. Z6 · Schaukeln, langsam heran. 6. Z7, Z8 · Anton. **Benno erscheint für das eine Wort**, im Schwung, grinst, weg. Die Schaukeln schwingen weiter, Anton bleibt stehen und wartet. Ende im Schwung, hell.

## Gegenprobe vor dem Rechnen
Mund zu und trotzdem sichtbar? · Schwebt irgendwo ein Gegenstand, den jemand hält? · Umriss von Benno vor 08? Gesicht vor 11? · Leerer Stuhl immer auf derselben Seite von DU? · Uhr 7:10 dreimal gleich? · Teller 3 · 2 · 3 · 3 und 3? · Jacke am Haken: 04 ja, 10 nein? · Lacht jemand über das Stottern im Bild? Dann raus.
