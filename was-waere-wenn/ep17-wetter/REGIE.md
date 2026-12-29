# Folge 17 „Wetter“: Drehplan

Titel: **„Was wäre, wenn deine LAUNE das WETTER macht?“** (Ali.clips, lang). Darum geht es: Über der Stadt ist immer das Wetter, das DU gerade fühlt. Damit es nie regnet, verschweigen alle DU den Tod des Hundes. DU weiß es längst.

Fest sind Skript, Regel, „Wer weiß was“, Kostüme (`plan.md`). **Die Stimmen in `timeline.json` sind Platzhalter**, die echten verschieben jede Zeile. Alles hängt deshalb an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an einer Sekunde. Zn = n-te Zeile des Kapitels. 60 Bilder/s, `V2=1`, Dateien `ep17-wetter/shots3d/NN_kapitel.js`. Länge echt rund 8:45.

## Das Bildzeichen der Folge: Gesicht → Himmel
Immer dieselbe Reihenfolge, zusammen unter 1,2 s: **DUs Gesicht ändert sich → 0,2 s nichts → Licht auf dem Gesicht ändert sich → Schnitt auf Himmel oder Stadt.** So versteht man die Regel ohne Ton. Helfer `H.laune(k, 'sonne' | 'nebel' | 'blitz' | 'wind' | 'regen', t, { staerke })` färbt Licht, Himmel und Teilchen aller Kulissen gleich.
- **Sonne:** warmes Seitenlicht, lange Schatten, Staub in der Luft. **Nebel:** Schichten, Umrisse verschwinden nach Tiefe. **Blitz:** Äste, ein Lichtstoß auf der ganzen Szene, Donner nach Entfernung, höchstens drei je Sekunde. **Wind:** eine Richtung, Böen, alles Lose zieht mit. **Regen:** schnelle Striche, Ringe in Pfützen, nasse Flächen spiegeln.
- **Die Wolke:** eigener Baustein `H.wolke(k, groesse)`, weich, plastisch, dunkelgrau, atmet langsam. Größen: Fuchs (03, nur angedeutet), Hund (05), Haus (06), halbe Stadt (07), ganze Stadt (09, 10). **Sie hängt immer genau über dem Apfelbaum.** Ihre Form erinnert ganz leicht an einen liegenden Hund, niemand spricht es aus.

**Übersicht:** Totale der Stadt von schräg oben mit Ortsschild, Bus, Freibad, Festwiese, zwei Gärten, Apfelbaum. Immer derselbe Ausschnitt (01, 02, 05, 07, 09, 11). An ihr misst man Wetter, Wolke und Feuer.

## Eine Welt, ein Maß (Meter; x rechts, y nach hinten, z hoch)
- **Haus** wie `e14_haus`, hier von der **Gartenseite**: Hauswand y 0, Garten y −9…0, x −6…6. Küchentür (0, 0), DUs Fenster im ersten Stock bei x −2,3, z 4,5…5,5, Blick auf den Apfelbaum. Wäscheleine x −4…1 bei y −4.
- **Zaun 1** zu Herrn Wieland bei x 6, Oberkante 1,1 m, ein Brett fehlt (dort kann DU durch). **Wielands Garten** x 6…18, y −9…0: Apfelbaum (12, −5), Krone 4,5 m hoch, Bank darunter, sieben Tonnen am Schuppen. **Zaun 2** bei y −9 über beide Gärten, dahinter die Wiese bis y −60, Festwiese mit Bühne ab y −35, **Stroh-100** bei (4, −48), 5 m hoch.
- **Das Feuer läuft von der Hundert nach +y auf Zaun 2 zu.** „Noch zwei Zäune“ (09): ein Weidezaun bei y −22 und Zaun 2. „Bis zum letzten Zaun“ (11) = Zaun 2. Es kommt nie in die Gärten.
- **Apfelbaum:** trägt in 04 kleine grüne Äpfel, in 06 kaum Blätter, in 12 wieder grün. Unter ihm auf der Hausseite eine Stelle mit weißen Steinen, ab 04 im Bild, nie kommentiert, nie groß gezeigt vor 10.
- **Küche:** Tisch, vier Stühle, **Körbchen** neben der Tür zum Garten, karierte Decke. Die karierte Decke fehlt ab 03 (sie ist bei Pommes). In 12 liegt eine andere, blaue Decke darin.
- **Freibad:** Becken 25 × 10 m, Sprungbrett, Kasse, **Tafel „TAGE OHNE REGEN“** mit Kreidezahl und @alis.clips_22 darunter.

## Verteilung
| Teil | Kapitel | zuerst bauen |
|---|---|---|
| **F** | 01 bis 06 | `cast.js` mit **Pommes** und allen Figuren, `shots3d/_h.js` (`laune`, `wolke`, `pommes`, Schirm, Postkarte), Küche, Freibad |
| **G** | 07 bis 12 | Kulisse `e17_garten` (Haus von hinten, beide Gärten, Wiese, Festwiese; Zustände `g` grün, `t` trocken, `f` Feuer, `r` Regen, `n` Nacht, `e` Ende), Stadt von oben `e17_stadt`, Feuer |

## Ton
Klänge zuerst aus `klang.json` (Liste im Bauauftrag). Musik sparsam, sie wechselt mit der Geschichte. Stimmen haben immer Vorrang.
| Kap. | Raum | Musik | Klang auf dem Bild |
|---|---|---|---|
| 01 | Kinderzimmer, Garten | `m_ukulele`, ab Z6 `m_spannung` leise | Donner, Schublade, Wäsche, Rute |
| 02 | Küche, Klasse, Platz | `m_verspielt` | Schiedsrichterpfeife, Bus, Klingel, Regen an/aus |
| 03 | Küche | `m_warm`, ab Z3 aus | Regen, Rute, **leeres Körbchen: Stille**, Gartentor |
| 04 | Freibad, Straße | `m_verspielt2` | Briefschlitz, Kreide, Platsch, Schirm auf |
| 05 | Wohnung, Kino, Garten | `m_schleich`, Z6 Ende bis Schluss aus | Karten, Schiffshorn, tiefer Ton der Wolke |
| 06 | trockener Garten, Zimmer nachts | `m_warm2` leise, ab Z10 aus | Entenfüße, leere Tonnen, Knurren |
| 07 | Festplatz, Menge | Blaskapelle, Z4 Ende aus, **ab Z6 Riser**, Z8 **Einschlag** | Mikrofon, Klatschen, Blitz (lautester Moment) |
| 08 | Wiese, Feuer | `m_spannung2` | Schlauch, Frosch, Böen |
| 09 | Menge, dann leer | `m_spannung2`, Z5 aus | Messer, Zwiebel, rennende Füße |
| 10 | Wind, ganz leise | keine | **Z2 bis Z3 nur Atem**, Riser vor Z11, dann Stille, **ein Tropfen auf dem Schirm** |
| 11 | Regen, warm | `m_abschied` ab Z4, sehr leise | Zisch, Tonnen, viele Schritte im Matsch |
| 12 | Garten, Küche | `m_ukulele` wie 01, aus bei Z10 | Schirm zu, Kreide, Tröpfeln |

## Einstellungen
Bauplan; bessere Bildideen sind willkommen, solange Regel, Ort und Zeit stimmen. **Je Einstellung eine Kommentarzeile:** Größe (weit, halb, nah, oben, tief) · eine Fahrt · Körper · Hände · Gesicht und Blick · was nach 3 s neu ist · Geräusch genau auf dem Bild · 3D-Technik. Zwei gleiche Größen folgen nie aufeinander. DU steht über den Schnitt möglichst am selben Bildpunkt.

### 01 socke
1. Z1 · **Bild 1: DUs Gesicht groß, wütend, eine Socke in der Faust**, hinter dem Fenster zuckt ein Blitz genau mit den Augenbrauen. DU lacht, Sonne; gähnt, Nebel; erschrickt, Wind reißt die Vorhänge hoch. Eine Kamera, ein Bildpunkt, vier Wetter in vier Sekunden. 2. Z2 · halb: DU wühlt, Uhr 7:40, eine Schublade fliegt; Donner, die Lampe wackelt. 3. Z3 · weit: Mama im Garten, Wäsche waagerecht im Sturm, ein Laken über dem Kopf. 4. Z4, Z5 · tief am Boden: Pommes schläft auf der Socke, eine Pfote darauf, die Rute schlägt einmal. DU lacht. Sonne klappt über das Zimmer; das Laken fällt trocken zurück auf die Leine. 0,4 s.
5. Z6 · Stadt von oben: Sonne, Blitz, Wind, Regen wandern mit vier kurzen Gesichtern. 6. Z7 · Vorschau: **zweitausend Leute auf gelber Wiese, alle Gesichter zu DU, flehende Hände, Eimer, Schirme**, tief hinter DU aufgenommen. 7. Z8 · nah: Pommes hebt den Kopf, ein Ohr steht, eines hängt, sieht in die Kamera. Er gähnt.

### 02 igel
1. Z1 bis Z4 · Küche: Herr Blank mit Karte und Klebesymbolen am Tisch, isst euer Brot, betrachtet DUs Gesicht wie ein Messgerät. Klebt Nebel auf. 2. Z5 · Klasse, Nebel bis zur Brust; der Lehrer tastet nach der Tafel, schreibt an die Tür. 3. Z6 · Fußball: Pfiff, Finger zum Punkt, Grollen, er sieht hoch, der Finger wandert langsam zum Einwurf. 4. Z7 · Ortsschild von der Seite: Regen wie mit dem Lineal abgeschnitten, der Bus steht genau darauf, vorne Wischer an, hinten ein Mann mit Sonnenbrille. 5. Z8 · nah: DU grinst künstlich in den Himmel. Nichts. Der Himmel wartet. 6. Z9 bis Z12 · Harms an der Haustür, Hut in der Hand, erzählt ernst; DUs Lippe zittert; Regen genau auf dem Gurkenfeld hinter ihm. Er hält ein Messglas hinaus, prüft zwanzig, nickt.

### 03 pommes
1. Z1 · Fotowand im Flur, seitliche Fahrt: DU als Baby neben Pommes, mit drei auf ihm schlafend, mit sieben Zahnlücke, er wird grauer. (Fotos bewegen sich leicht, kein Standbild.) 2. Z2 · DU sitzt draußen im Regen; Pommes an der Tür, eine Pfote hinaus, zurück, seufzt, **kommt trotzdem**, legt den Kopf auf den Schuh. Der Regen wird dünner. **Das ist das Bild der Folge, eine lange ruhige Fahrt.** 3. Z3 · leeres Körbchen, Morgenlicht, ohne karierte Decke. DU steht davor. Keine Musik. 4. Z4 · nah Mama, Mund offen; durchs Fenster Blasmusik, Freibad, Schlange; über dem Zaun ein Sonnenhut. 5. Z5, Z6 · Sommer flüstert, faltet die Hände. Mama. 6. Z7, Z8. 7. Z9, Z10 · DU sieht das Körbchen an, **1 s, Gesicht ganz ruhig**, Blick kurz zum Fenster (Apfelbaum), dann das Lachen. Die Sonne wandert über den Boden, spart nur einen Streifen am Zaun aus.

### 04 kur
1. Z1 bis Z3 · Postkarte fällt durch den Schlitz: **Hund am Buffet** (ungeschickt geklebtes Foto, Schnittkanten sichtbar, Pfotenabdruck als Unterschrift). DU hält sie Mama hin. 2. Z4 bis Z6 · fünf Leute auf der Straße, alle Köpfe klappen gleichzeitig hoch, ein einzelner Schönwetterfleck flackert. „Er hat verlängert.“ 3. Z7 · Karten an der Küchenwand: Berg mit Hut, Meer mit Schwimmring, dieselbe Hundepose. Metzger winkt. 4. Z8, Z9 · Freibad von oben, übervoll; Sommer schreibt **30** (Schrift nur unter der Kreide). 5. Z10 bis Z12 · Wieland in gelbem Mantel und Riesenschirm zwischen Badegästen, Schatten vom Schirm fällt auf ein dankbares Kind. 6. Z13 · alle lachen. DU auch, **einen Moment später als die anderen**. Wieland lacht freundlich mit und sieht nur DU an.

### 05 wolke
1. Z1, Z2 · Wohnzimmer: DU gewinnt; Papa legt vier Asse zurück unter den Stapel. Strichliste. 2. Z3 · Zahnarzt kniet mit Blumen vor dem Stuhl. 3. Z4 · Kino, Leinwandschiff fährt am Eisberg vorbei, Kapitän winkt, legt an; im Saal klatschen alle; nur ein alter Mann weint um die alte Fassung. 4. Z5 bis Z7 · Harms, Sommer springt aus der Hecke, hält einen Plüschigel hoch: gesund. 5. Z8 · Kamera steigt vom Zaun hoch: Apfelbaum, darüber die Wolke, Hundegröße. 6. Z9 · Blank vergleicht Karte und Himmel, hat kein Klebesymbol dafür. 7. Z10 · vier Abende aus demselben Bild: DUs Fenster, Licht aus, Wolke größer. Kein Ton außer einem tiefen Summen.

### 06 trocken
1. Z1 · Gurke zwischen Daumen und Finger, daneben Harms' riesiger Korb. 2. Z2 · Entenfamilie zu Fuß über den Zebrastreifen, sehr ordentlich. 3. Z3 · Tafel **70**; Sommer pfeift ab, als ein Kind ins knöcheltiefe Becken springen will. 4. Z4 bis Z6 · Wieland klopft auf eine Tonne, sie klingt hohl; fragt DU leise. „Super.“ Sonne. Hinter DU knurrt die Wolke, DU dreht sich **nicht** um. 5. Z7 bis Z9 · Zaun, Mama und Wieland, DU klein im Hintergrund am Fenster (sie sehen es nicht). 6. Z10 bis Z14 · Bettkante, Nachttischlampe; Mama holt Luft, DU ist schneller. Ihr „Ja.“ ist traurig. 7. Z15 · weit, Nacht: Haus, daneben Wolke gleich groß.

### 07 hundert
1. Z1 · Fahrt über die gelbe Wiese auf die Stroh-100 zu, Menge, Banner **@alis.clips_22**; dahinter hängt die Wolke halb über der Stadt, niemand sieht hin. 2. Z2 · Blank live, klebt drei Sonnen. 3. Z3 · Bühne, DU im Scheinwerfer, Karte groß wie eine Tür. 4. Z4 · Sommer liest strahlend. **DUs Gesicht, langsam heran.** 5. Z5 · Menge klatscht, Ton wird dumpf. 6. Z6 · nur DU, die Karte spiegelt sich in den Augen. 7. Z7 · Lächeln weg, Hand ballt sich, Haar hebt sich; das Licht kippt von warm zu kalt; Sonnenschirme klappen einer nach dem anderen zu. Riser. 8. Z8 · **0,25 s Stille, dann der Blitz** in die Hundert. Weit. Stroh platzt, die Kamera wackelt kurz und klingt aus. Aus der Hundert wird eine brennende Null.

### 08 wind
1. Z1 · tief am Boden: Funke, Halm, zehn Halme. 2. Z2, Z3 · Löschzug, Schlauch bläht sich, spuckt Staub, einen Tropfen, einen Frosch mit Badehandtuch-Blick. Die Feuerwehrfrau sieht in das Rohr. 3. Z4 · Stadt von oben: hinter dem Ortsschild blaue Lichter, weit weg; das Feuer viel näher. 4. Z5, Z6 · DUs Gesicht, Gras legt sich, Flamme neigt sich; **drei Umschnitte im Kreis, jeder schneller**: Augen, Wind, Feuer. 5. Z7, Z8 · Papa schreit gegen den Sturm, seine Mütze fliegt. DU sieht ihn nur an. 6. Z9 · Sommer auf Knien, Hut weg, zum ersten Mal ehrlich. 7. Z10 · Kreisfahrt um DU, zweitausend Gesichter. Bild aus 01, Z7, diesmal ganz.

### 09 zwiebeln
1. Z1 · sechs Hände schneiden Zwiebeln, **alle** weinen, Blank auch; nur der Himmel ist trocken. 2. Z2 · Lehrer mit rotem Stift, Sechs auf jedes Blatt, entschuldigt sich mit den Augen. 3. Z3, Z4 · Harms, verzweifelt. DUs Antwort ganz sachlich. 4. Z5 · DU klein, die Menge ein Wall aus Gesichtern. Einer hustet. 5. Z6 · Stadt von oben: Feuerlinie, erster Zaun fällt, die Wolke schwarz über dem Baum. Alle rennen nach links. 6. Z7 · Kamera fährt mit der Menge; **DU läuft ihr entgegen**, durch das Loch im Zaun. 7. Z8 · Mama streckt die Hand aus, DU ist schon durch.

### 10 apfelbaum
Ruhigstes Kapitel. Lange Einstellungen, kaum Schnitte, kein Witz. 1. Z1 · weit, tief: Wieland im Regenmantel auf der Bank, Schirm offen, dahinter roter Schein. Er rückt. DU setzt sich. 2. Z2, Z3 · Zweier von vorn. Er sieht geradeaus. „Ich weiß.“ **1,3 s, ein einziger langsamer Zug auf DU.** 3. Z4 · Nacht, von DUs Fenster hinab: Laterne, drei Rücken, Spaten in einer Hand, karierte Decke in Mamas Arm. Von außen: DUs Gesicht hinter Glas, beide Hände an der Scheibe. Danach in schnellen Rückblicken dieselben Szenen aus **DUs** Sicht: Körbchen (03), „Super.“ (06), Bettkante (06): jedes Mal sieht man jetzt, wie DU schluckt. 4. Z5, Z6 · Wieland schiebt die Kapuze zurück. 5. Z7 · Kamera steigt durch die Zweige in die Wolke; in ihr dunkles Glühen. 6. Z8 bis Z10 · nah, abwechselnd. Der Schirm steht schon über DU, Wieland sitzt draußen. Bei Z10 zittert DUs Kinn; DU sieht auf den eigenen Schuh. Dort lag immer der Kopf. 7. Z11 · **Eine Träne, ein Schnitt, ein Tropfen auf dem Schirm.** 1,4 s.

### 11 regen
1. Z1 · Totale der Stadt, der Regen kommt wie ein Vorhang, ohne Sturm. 2. Z2 · tief: Flammen am Zaun, Zisch, Dampf. 3. Z3 · Tonnen laufen über, eine nach der anderen; die mit der 22 zuletzt. 4. Z4 bis Z7 · Mama setzt sich in den Matsch, Kopf an Kopf, beide weinen. Sie legt ihre Hand auf DUs Schuh. 5. Z8 · **hinter den Regenschleiern Umrisse, erst zehn, dann alle**; wie Pommes: ein Fuß hinaus, zurück, seufzen, trotzdem. 6. Z9, Z10 · Sommer, Haare platt, setzt sich dazu. Harms hebt die Hand. 7. Z11 · DU lacht mitten im Weinen, Sonne bricht seitlich durch. 8. Z12 · Totale von schräg oben: Regenbogen über der ganzen Stadt, alle Köpfe sehen nach unten zu DU. Langsam zurück, niemand schaut hoch.

### 12 schirm
1. Z1 · Wieland klappt den Schirm zu, Wasser läuft aus den Ärmeln, er leert einen Stiefel. 2. Z2 · Sommer malt die **0**, malt ihr ein Gesicht; hinter ihr schwimmen die Enten im vollen Becken, mit Vorfahrt. 3. Z3 bis Z5 · Küche wie in 02. Blank nickt und klebt ein Fragezeichen. 4. Z6 · Zimmer wie in 01, gleiches Bild. DU ist nicht wütend. 5. Z7, Z8 · Hand unter die blaue Decke: Socken, jede mit Zahnlöchern, **genau elf** nebeneinander. DU zieht eine davon an. 6. Z9 · Garten: Sonne und Nieselregen zugleich, Apfelbaum grün, weiße Steine, ein Napf mit Wasser. 7. Z10, Z11 · Mama rennt zur Leine, DU sitzt auf der Stufe, zwei verschiedene Socken, Gesicht in den Regen. „Lass hängen.“ Mama lässt den Korb sinken und setzt sich dazu. Ende hell, Bild steht nie still.

## Gegenprobe vor dem Rechnen
Wetter = DUs Gesicht in jeder Einstellung? · Wolke genau über dem Apfelbaum und in der richtigen Größe? · Tafel 30, 70, 100, 0 · Decke kariert nur bis 02 und in 10, blau in 12 · Lachen in 03 und 04 beim zweiten Sehen als mutig lesbar? · Feuer immer hinter Zaun 2 · Enten, Tonnen, Banner am gleichen Platz.
