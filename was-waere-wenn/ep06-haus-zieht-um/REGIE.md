# Regie Folge 6: Was wäre, wenn dein HAUS jede Nacht UMZIEHT?

Verbindlich für die Teile A, B, C und D. Skript, Zeitplan und Stimmen sind fest. Wo dieses Blatt und `plan.md` sich widersprechen, gilt für die Fakten `plan.md`, für das Bild dieses Blatt. Wer etwas Gemeinsames ändern will (Kulisse, Fahrt, Figur, Requisit, Helfer), fragt erst die Leitung.

Gesamt: 1070,82 s, 543 Einstellungen, Median 1,83 s (0,80 bis 3,96), 118 neue und 6 vorhandene Fahrten.

**Haltung der Folge:** Das Unmögliche steht still im Bild, und keiner wundert sich. Niemand reißt die Augen auf, niemand rudert mit den Armen. Der Witz ist das Bild neben dem Satz. Ab Kapitel 14 wird dieselbe Ruhe traurig, ab Kapitel 22 wird sie warm. Die Spielweise bleibt gleich.

## 1. Verteilung

| Teil | Kapitel | Sekunden | Bilder (30 fps) | Einstellungen |
|---|---|---|---|---|
| A | 1 bis 6: hook, schuhe, halbsechs, margherita, formular, acht | 260,23 | 7807 | 136 |
| B | 7 bis 13: stadion, drin, theorie, tasse, zahnweh, eis, strand | 260,81 | 7824 | 137 |
| C | 14 bis 20: gestern, baumarkt, bahnsteig, luecke, sechs, stehen, zentimeter | 287,85 | 8636 | 145 |
| D | 21 bis 24: dreirad, ausfahrt, lage, epilog | 261,93 | 7858 | 125 |

Zeiten je Kapitel (Beginn ist der Kapitelstart im Film, Bilder bei 30 fps):

| Kapitel | Beginn s | Länge s | erstes Bild | Bilder |
|---|---|---|---|---|
| 01 hook | 0,00 | 51,13 | 0 | 1534 |
| 02 schuhe | 51,13 | 46,49 | 1534 | 1395 |
| 03 halbsechs | 97,62 | 26,69 | 2929 | 800 |
| 04 margherita | 124,31 | 63,14 | 3729 | 1895 |
| 05 formular | 187,45 | 22,32 | 5624 | 669 |
| 06 acht | 209,77 | 50,46 | 6293 | 1514 |
| 07 stadion | 260,23 | 55,85 | 7807 | 1675 |
| 08 drin | 316,08 | 27,96 | 9482 | 839 |
| 09 theorie | 344,04 | 31,05 | 10321 | 932 |
| 10 tasse | 375,09 | 45,04 | 11253 | 1351 |
| 11 zahnweh | 420,13 | 25,68 | 12604 | 770 |
| 12 eis | 445,81 | 41,94 | 13374 | 1258 |
| 13 strand | 487,75 | 33,29 | 14632 | 999 |
| 14 gestern | 521,04 | 40,80 | 15631 | 1224 |
| 15 baumarkt | 561,84 | 18,40 | 16855 | 552 |
| 16 bahnsteig | 580,24 | 32,22 | 17407 | 967 |
| 17 luecke | 612,46 | 53,15 | 18374 | 1594 |
| 18 sechs | 665,61 | 45,06 | 19968 | 1352 |
| 19 stehen | 710,67 | 57,54 | 21320 | 1726 |
| 20 zentimeter | 768,21 | 40,68 | 23046 | 1221 |
| 21 dreirad | 808,89 | 59,44 | 24267 | 1783 |
| 22 ausfahrt | 868,33 | 73,40 | 26050 | 2202 |
| 23 lage | 941,73 | 84,36 | 28252 | 2531 |
| 24 epilog | 1026,09 | 44,73 | 30783 | 1342 |

Bauen darf jeder Teil sein Kapitel in beliebiger Reihenfolge. Dateien: `ep06-haus-zieht-um/shots3d/01_hook.js` bis `24_epilog.js`, gemeinsam `shots3d/_h.js` und `cast.js` (legt die Leitung an, Teile ergänzen dort nichts ohne Absprache). In `_h.js` stehen für alle gleich: die Kürzel der Fahrten, `H.vor`, `H.BITTE` (beide nach dem Vorbild von `_ob.js` der Folge 3), `H.sitz` (Folge 4) und neu `H.SCHNUR`, `H.KNAPP`, `H.SCHLAEFT`, `H.klack`, `H.rums`, `H.uhr`, `H.km` sowie alle Requisiten `e6_*`.

## 2. Regelbild und Durchläufer

### 2.1 Das Regelbild
**Dasselbe Haus, dieselbe Kamera, anderer Boden.** Die Kamera heißt überall `tot`, steht still und ist frontal: von (0,6; -14,5; 2,2) auf (0,6; 0; 3,9), Linse 28. Kein `k.cam` beim ersten Zeigen eines Ortes, kein Schwenk, keine Unschärfe. Das Haus sitzt dadurch an jedem Ort auf den Bildpunkt gleich. Geschnitten wird hart, nie geblendet. Die `tot`-Einstellung ist die einzige erlaubte Frontale und macht 8 % der Einstellungen aus, alles andere ist schräg.

**Haus:** Wand `#ffcf78`, Dach `#cf5638`, Tür `#d9482f`, Läden `#3f9f98`, Rahmen und Kanten `#fff0d8`. Haustür unten Mitte links, Küchenfenster unten rechts (geht auf), Mattis Fenster oben rechts, DUs Fenster oben links. Klingelschild „Standfest“, Messing `#e2ab3c`, rechts neben der Tür.

### 2.2 Zeichen der Regel, immer gleich
| Zeichen | Bild | Farbe und Zeit | Ton |
|---|---|---|---|
| **Klack** | Immer `e6_flur_a_schloss`. Riegel springt, Anzeige dreht von Grün auf Rot. Es dreht nie jemand, außer Papa in Kap. 2 und 23 | `#5fbf6a` zu `#e2453a`, Wechsel genau auf dem Wort | `click` 1, 0,1 s später `thud` .4 |
| **Uhrzeit** | Zahl oben Mitte (960; 150), Größe 110, `style:'pop'`, höchstens 1,5 s | `#ffe28a`, Rand `#2a1468`. Nur 21:59, 22:00, 5:30, 6:00 usw., nie ein Satz | `tick` leise |
| **Fenster nachts** | Zwischen 22 und 6 Uhr von innen eine glatte tiefschwarze Fläche: keine Sterne, keine Spiegelung | `#0b0a14` | Raumton weg |
| **Rums** | Bild wackelt .35 s (`k.shake`), Lampe schwingt nach, Tassen hüpfen eine Handbreit. Außen harter Schnitt vom leeren Boden auf das Regelbild, Staub an beiden Hausecken, .5 s | Staub `#e8d8bc`, auf Eis `#ffffff` | `bigthud` 1, dazu `rumble` .4 |
| **Sauberes Viereck** | Wo das Haus stand: Rechteck 8,4 mal 7 m, scharfe Kanten, völlig glatt | Lindenstraße `#c9a77c`, Stadion hellerer Rasen `#8fd06a` | `wind` .3 |
| **Fußmatte** | Liegt in der Lindenstraße vor der Lücke bei (0; -0,55), sonst nirgends. Vor der Haustür an fremden Orten liegt nie eine | `#8a5a34`, Kante `#5a3820` | |
| **Reifenabdruck** | Zwei tiefe Abdrücke bei x 1,6 und 3,6, je ,35 breit, **eine Handbreit (12 cm) vor der Hauswand**. Von dort laufen die Spuren vom Haus weg. Kreisverkehr, Stadion, Strand. Auf dem Eis stattdessen die Schiffsrinne, weit weg | Boden zwei Stufen dunkler | |
| **Kilometer** | Schild „SCHULE 31 km“, dann 212, 910, am Ende 0. Klappt von oben herein, bleibt höchstens 1,6 s | Schild `#3f9f98`, Schrift `#fff0d8` | `pop` .5 |

### 2.3 Wiederkehrende Gags
- **Schnur:** Faust neben dem Kopf, zweimal kurz nach unten ziehen. Gemeinsame Armhaltung `H.SCHNUR(t)` in `_h.js`, für Matti, DU und Papa gleich. Matti zieht ruhig, nie wild. In Kap. 14 macht die Klasse daraus Quatsch: nur dort beide Arme.
- **Knapp:** `H.KNAPP`: Daumen und Zeigefinger vor dem rechten Auge, Abstand etwa 5 cm, Gesicht ohne Ausdruck. Kap. 1, 7, 17, 18, 23 immer dieselbe Haltung. In Kap. 1 geht der Blick **nach unten zu den Reifenspuren**. Das Pferd steht daneben, damit man das Falsche glaubt. Niemand zeigt darauf.
- **Schläft-so-schön-Bild:** Mund ein wenig offen, linke Faust neben dem Ohr, `emo:'sleep'`. `H.SCHLAEFT` in Kap. 3, 12, 16, 18, 21, 22. Kap. 3 und Kap. 22 haben denselben Bildausschnitt (Kopf links der Mitte, Augen auf Höhe 430).
- **Ole:** kommt immer als kleines wackelndes Licht an, Pizza immer auf der flachen rechten Hand, dieselbe Haltung, derselbe Blick. Wird von Mal zu Mal wetterfester (Figurentabelle).
- **Mama verkauft:** eine offene Hand wie vor einem Exposé, Blick nicht zum Problem. Sie lächelt nie über ihren Satz.
- **Papas Hausschuhe:** Karo `#b5402f` und `#f4e3c4`. Kap. 2 an den Füßen, 4 und 6 im Flur unter dem Ladekabel, 23 auf dem Asphalt, 24 an den Füßen. Zwei Finger rücken sie gerade.
- **Schuhe:** Die Zahl im Regal stimmt immer: Kap. 2 vier plus Jules, ab Kap. 4 drei plus Hausschuhe daneben, Kap. 23 vier.
- **Pferd mit einem Ohr:** überall gleich gebaut, nie mit Pfeil, Zoom oder Text betonen.
- **Dreiundsiebzig Laster:** alle gleich. Kabine `#4f8fd0`, Aufbau `#f4ecd8`, Streifen `#ff9a2e`. Mattis Holzlaster hat dieselben Farben. Papas Laster hat kein Kennzeichen, an dem man ihn erkennt.
- **Hupen im Bild:** drei kurze gelbe Striche `#ffd23e` am Führerhaus, kein Wort. „Möp“ nie als Text.

### 2.4 Einblendungen
Erlaubt sind Uhrzeiten, Kilometer, Zähler (22, 51, 72), Ziffern auf Hausnummern, Akkustand 98/97/96/95 im Handy, Schilder und Formulare, die im Bild wirklich da sind (STANDFEST, NUR FÜR LIEFERANTEN, AB 5:30, WO?, KUNST). Höchstens zwei Wörter groß, höchstens 1,5 s. **Kein gesprochener Satz als Text.** Schrift wie in den Folgen 3 und 4.

### 2.5 Licht, Tageszeit, Kleidung
| Kap. | Zeit, Licht | DU | Matti | andere |
|---|---|---|---|---|
| 1 hook | Di 7:41, klarer Morgen, Himmel `#8fd0ff` | Hoodie, Skischuhe, Rucksack | grüner Schlafanzug, Gummistiefel | Mama Petrol, Schiri privat im roten Auto |
| 2 schuhe | So Abend, warm; Flur Lampenlicht `#ffd9a0` | Hoodie, Socken; Turnschuhe im Regal | Schlafanzug, Stiefel neben sich, dann an | Papa Karo, Weste, Hausschuhe; Jule |
| 3 halbsechs | Mo 5:30 blaugrau `#8fa0c8`, 6:00 hell | Schlafanzug | Schlafanzug, Stiefel | Mama Hausanzug ohne Blazer |
| 4 margherita | Mo 21:50 warm, Nacht `#23245a`, Di 6:00 Morgen | Hoodie, dann Schlafanzug | Schlafanzug, Stiefel | Ole 1 |
| 5 formular | Di 9:40, Schultag | Hoodie, Skischuhe, Haare vom Wind | nur die Faust | Stoll, Jule, Klasse |
| 6 acht | Di 19:50 bis 20:20, Himmel `#4a4f9a`, Scheinwerfer `#ffe9a8` | Hoodie, Skischuhe | Schlafanzug, Stiefel | Mama Petrol |
| 7 stadion | Do 6:00 kühl, 9:30 Tag, 20:30 Flutlicht `#f4f8ff` | Schlafanzug; Schule Hoodie mit Fanschal | wie immer | Schiri schwarz, Spieler rot und weiß |
| 8 drin | Do 21:59 Flutlicht, dann Fr früh | Hoodie, dann Schlafanzug | wie immer | Schiri schwarz mit Serviette, Ole 2 |
| 9 theorie | Fr Schule, Abend Lampe | Hoodie, dann Schlafanzug | Schlafanzug, Stiefel | Jule |
| 10 tasse | Sa 6:00, strahlend | Schlafanzug, Skischuhe | wie immer | Mann mit Schraubenzieher |
| 11 zahnweh | Mo 6:00 bis 8:20, nur Lampenlicht, Fenster schwarz; dann Weiß | Schlafanzug | dicke Backe, Schal | Mama Hausanzug |
| 12 eis | Mo 8:40 kalt-weiß `#eaf6ff`, 20:00 rosa Abend `#ffd0a8` | Schlafanzug, Skischuhe, Mütze | ab jetzt Zahnlücke, Schal | Mama Mantel über Petrol, Handtuch |
| 13 strand | Mi 6:00, dann Mittag | Taucherbrille; Dach: T-Shirt, Skischuhe | Schlafanzug, Stiefel | Klasse barfuß, Stoll |
| 14 gestern | Mi Nachmittag, Sonne tief `#ffcf8a`, lange Schatten; Abend Zimmer | T-Shirt, Skischuhe | wie immer | Klasse |
| 15 baumarkt | Do Morgen, Nachmittag im Garten | Hoodie, Skischuhe | | Jule Festkleid |
| 16 bahnsteig | Do 21:58, eine kalte Lampe `#cfe0ff`, sonst dunkel | Hoodie, Skischuhe, Kuchen | Schlafanzug unter der Decke | |
| 17 luecke | Do 22:40, Laternen `#ffd98a` | Hoodie, Skischuhe | | Becker; Papa auf der Postkarte |
| 18 sechs | Fr 0:00 bis 6:00, vier Stufen dunkler, dann Sonnenaufgang `#ffc890` | Hoodie, Turnschuhe, Decke | Schlafanzug, Stiefel | Becker |
| 19 stehen | Fr 20:00, Zimmer Lampe; Raststätte Dämmerung `#6a5a9a` | Hoodie, Socken | Schlafanzug | Mama Petrol, Papa Weste |
| 20 zentimeter | Fr 21:58, Nacht, Laternen | Hoodie, **Socken** bis Kap. 23 | Rucksack, Stiefel, Karte | Mama |
| 21 dreirad | Fr 22:05, dann Regen `#3a4a78`, Laderaum rot-warm `#ff9a5a` | Hoodie, Socken | Rucksack | Ole 3 |
| 22 ausfahrt | Sa 5:29, trocken, Dämmerung `#7f86c0`, am Horizont ein heller Streifen, der mit jeder Minute wächst | Hoodie, Socken | Rucksack | Ole 3, Papa Weste und Socken |
| 23 lage | Sa 5:45, Sonnenaufgang genau auf Rums, dann Vormittag; Abend Flur wie Kap. 2 | Hoodie, Socken; abends Turnschuhe im Regal | wie immer, abends barfuß | Mama Mantel; Papa Hausschuhe; Ole 3, dann mit Warnweste |
| 24 epilog | So Morgen, Mo 8:00, So 11:00 strahlend | Hoodie, eigene Turnschuhe | Schlafanzug, Stiefel | Papa Schlafanzug, Hausschuhe |

Ab Rums in Kap. 18 liegt nach jeder Landung in der Lindenstraße Frau Beckers Wäsche auf dem Dach, und unter der Stufe schaut ein Deckenzipfel hervor (Decke `#c9b0e0`). In den Lücken der Kap. 20 und 21 liegt dort die plattgedrückte Decke. Nur im Bild, keiner erwähnt es.

## 3. Kulissen, Fahrten, Ankerpunkte

**Weltmaß:** 1 = 1 Meter, z nach oben, y in die Tiefe. Alle Außenorte haben denselben Nullpunkt: **Türschwelle = (0; 0; 0), Hausfront in der Ebene y = 0, der Vorplatz liegt bei negativem y.** Das Haus geht von x -3,62 bis 4,78 und von y 0 bis 7, First 8,75 hoch.

**Fahrtname** = `<Datei>_<Ansicht>_<Kamera>`, zum Beispiel `e6_kreisel_t_tot`. Beim Rechnen: `--view t --fahrt t_tot`. „Steht“ heißt ein Bild, sonst zwei Stützbilder über den angegebenen Weg. In `BODEN` (engine/fahrt.js) bekommt jede neue Kulisse einen Eintrag, das macht die Leitung.

**Hausanker (überall gleich):**
`tuer` (0; -0,45; 0,30) auf der Stufe, `vortuer` (0,1; -1,35; 0), `klingler` (0,75; -1,15; 0), `flurtief` (-0,1; 0,8; 0,30) hinter der offenen Tür, `kueche` (2,88; 0,35; 0,30) hinter dem Küchenfenster, `mattifenster` (2,88; 0,30; 3,10) auf dem Hocker, `dufenster` (-2,12; 0,30; 2,75), `stufe1` bis `stufe5` (-1,3 / -0,65 / 0 / 0,65 / 1,3; -0,35; Sitzhöhe 0,30), `dach1` bis `dach14` (x von -3,2 in Schritten von 0,6; y 1,2; z 6,95), `dach15` bis `dach28` (ebenso; y 2,6; z 8,05).

### Haus als Bauteil

**Datei:** `sets/e6_haus_bau.py` (wird von allen Außenkulissen eingelesen, rechnet selbst nichts). Baut das Haus mit Tür zu/offen, Küchenfenster zu/offen, Fenster Tag/Licht/schwarz, dazu Reifenabdrücke, Staubflächen, sauberes Viereck, Papas Laster. Enthält die gemeinsamen Kameras `tot`, `halb`, `tuer`, `tuern`, `kfen`, `mfen`, `raus` und die Hausanker. **Zahlen nur dort ändern**, nie in einer einzelnen Kulisse.

Podest vor der Tür: x -1,4 bis 1,4, y -0,78 bis 0, z 0,30, davor eine Stufe bis y -1,08, z 0,15. Türöffnung x -0,47 bis 0,47, z 0,30 bis 2,32. Hinter der Tür liegt ein Flur (leere Schuhbank, Schuhe sind Requisiten), hinter Küchen-, Matti- und DU-Fenster je ein Zimmer, Figuren dort stehen echt hinter der Wand. Brüstungen: Küche 0,95, oben 3,50.

**Tür zu und auf:** In allen Ansichten mit Haus steht die Tür offen, nur in Linde `t` ist sie zu. Wo eine Einstellung mit geschlossener Tür anfängt (Stadion `a_tuer`: Schiri klingelt, Linde `m_tuern`: DUs Nase vor der roten Tür), gibt es dieselbe Fahrt mit angehängtem `z` für „zu“: `a_tuerz`, `m_tuerz`, `m_tuernz`, dazu `a_kfenz` und `t_kfenz` mit geschlossenem Küchenfenster. Gleiche Kamera, gleiches Licht, deshalb harter Schnitt möglich. Sie werden nur gerechnet, wenn sie genannt sind, zum Beispiel `--fahrt a_tuer,a_tuerz`.

### Kreisverkehr

**Datei:** `sets/e6_kreisel.py` mit `sets/fahrten/e6_kreisel.py`. **Ansichten:** `t` Tag, `n` Abend mit Licht im Haus, `o` Abend **ohne Haus**: an derselben Stelle steht Papas Laster, Front zur Kamera, Räder bei x 1,6 und 3,6.

**Anker:** `pferd` (7,1; 0,6; 1,9) Kopf bei (5,2; 0,2; 3,9), `muell` (-2,3; -0,7; 0), `rand` (0; -5,2; 0) Beetkante, `ringmitte` (0,6; 10; 0): die Spuren sind Kreise um diesen Punkt, innen Radius 16,5, außen 19,5, die y-Werte gelten genau vor dem Haus, `spurinnen` y -6,5, `spuraussen` y -9,5 (Autos fahren von links nach rechts), `drueben` (0; -13; 0), `fahrerhaus` (3,05; 0,9; 1,75) Fahrersitz, nur mit `H.sitzt(k, 'papaf', 'fahrerhaus', -110, { arms: H.LENKER })`.

**Gebraucht von:** Teil A (hook, margherita, acht); Teil C (luecke); Teil D (epilog)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tot` | t n o | (0,6; -14,5; 2,2) | (0,6; 0; 3,9) | 28 | steht | REGELBILD, Totale, ganzes Haus | hook, margherita, acht, luecke, epilog |
| `halb` | t n | (-5,2; -8,2; 1,5) | (0,8; 0; 1,9) | 28 | 0,8 m nach rechts | Halbtotale schräg von links, Front und Vorplatz | hook, acht, epilog |
| `tuer` | t | (-1,9; -3,9; 1,35) | (0,2; 0; 1,2) | 30 | 0,5 m | Halbnah Haustür, Stufe, Klingel | hook, epilog |
| `kfen` | t | (1,2; -3,6; 1,5) | (2,9; 0; 1,75) | 32 | 0,4 m | Mama im Küchenfenster | hook, epilog |
| `mfen` | t | (1,5; -3,2; 3,6) | (3,7; 0,2; 3,95) | 30 | steht | Mattis Fenster oben rechts | hook, luecke, epilog |
| `raus` | t | (-1,2; -0,6; 1,5) | (1,5; -9; 1,1) | 28 | 0,3 m | Gegenrichtung: über die Schulter aus der Tür | hook, epilog |
| `quer` | t | (-2,6; -14,2; 1,3) | (0,6; -6; 1,0) | 30 | 0,6 m | Von der äußeren Spur: Autofenster vorn, Haus dahinter | hook, epilog |
| `boden` | t | (1,2; -10,8; 0,45) | (-0,6; -9,0; 0,25) | 35 | steht | Tief auf der Fahrbahn: Skischuhe | hook |
| `spur` | t | (2,6; -3,4; 2,6) | (2,6; -0,2; 0,1) | 32 | steht | Aufsicht auf Reifenabdruck und Hauswand, ohne Figur | hook, luecke |
| `nah` | o | (0,1; -2,9; 2,4) | (3,0; 0,9; 2,75) | 28 | 0,3 m | Führerhaus schräg, Papa hinter der Scheibe (Lenkrad ist Requisit), rechts daneben der Pferdekopf | luecke |

### Lindenstraße

**Datei:** `sets/e6_linde.py` mit `sets/fahrten/e6_linde.py`. **Ansichten:** `t` Sonntagabend mit Haus, `n` Nacht mit Haus und offener Tür, `l` Nacht, Lücke, `w` Nacht, Lücke mit Wäscheleine, `m` Morgen mit Haus, Wäsche auf dem Dach, Deckenzipfel.

**Anker:** `matte` (0; -0,55; 0), `turnschuhe` (0,45; -0,6; 0), `tor` (0,58; -2,5; 0), `gehweg` (0,3; -3,6; 0,14), `dreirad` (1,8; -5,6; 0), `briefkasten` (1,75; -2,35; 1,1), `becker` (1,5; 1,2; 0), `leine` y 1,8 von x -3 bis 4,2, z 1,9, `decke2` (0,6; 3,2; 0), `laterneletzte` (34; -3,6; 0), `laster` (-7,5; -5,85; 0), Stoßstange bei x -3,1, in Ansicht `t` fest gebaut, `nr5` (-6; 0,55; 2,44) und `nr9` (7,45; 0,55; 2,44) Leuchtnummern der Nachbarn. Steht das Haus da, liegt die Fußmatte an derselben Stelle auf dem Podest. Zaunfelder zwischen x -2,2 und 1,8 weglassen, sonst stehen sie im Bild.

**Gebraucht von:** Teil A (hook, schuhe, margherita); Teil C (luecke, sechs, zentimeter); Teil D (dreirad, epilog)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tot` | t l n w m | (0,6; -14,5; 2,2) | (0,6; 0; 3,9) | 28 | steht | REGELBILD, Totale, ganzes Haus | schuhe, margherita, luecke, sechs, zentimeter, epilog |
| `halb` | l m | (-5,2; -8,2; 1,5) | (0,8; 0; 1,9) | 28 | 0,8 m nach rechts | Halbtotale schräg von links, Front und Vorplatz | margherita, dreirad, epilog |
| `tuer` | n m | (-1,9; -3,9; 1,35) | (0,2; 0; 1,2) | 30 | 0,5 m | Halbnah Haustür, Stufe, Klingel | sechs, zentimeter |
| `tuern` | m | (0,9; -2,3; 1,25) | (-0,1; 0; 1,25) | 32 | 0,3 m | Nah Haustür, Gegenseite | sechs, epilog |
| `klingel` | t | (1,35; -1,3; 1,5) | (0,85; 0; 1,4) | 45 | steht | Klingelschild Standfest | schuhe |
| `ole` | l | (-1,0; -0,6; 1,4) | (0,5; -3,7; 1,3) | 30 | 0,3 m | Gegenrichtung: aus der Lücke auf Ole und Dreirad | margherita, dreirad |
| `matte` | l w | (0,7; -2,4; 1,15) | (0; -0,2; 0,2) | 32 | 0,3 m | Fußmatte vor dem sauberen Viereck | hook, margherita, luecke, sechs, zentimeter |
| `weit` | l n | (0,4; -3,5; 1,7) | (14; -3,65; 1,2) | 35 | steht | Die Straße entlang bis zur letzten Laterne | margherita, zentimeter, dreirad |
| `fern` | n | (9,0; -3,5; 1,45) | (34; -3,6; 0,95) | 85 | steht | Tele auf die letzte Laterne: Matti mit Karte lesbar, etwa 230 Bildpunkte hoch | zentimeter |
| `nah` | w | (1,1; -1,9; 0,9) | (-0,1; -0,5; 0,75) | 35 | 0,3 m | DU sitzend nah, Platz für Karten vorn | luecke, sechs |
| `becker` | w | (-1,8; -2,2; 1,45) | (1,6; 1,6; 1,3) | 30 | 0,4 m | Frau Becker an der Wäscheleine | luecke, sechs |

### Stadion

**Datei:** `sets/e6_stadion.py` mit `sets/fahrten/e6_stadion.py`. **Ansichten:** `m` Morgen leer, `a` Abend voll mit Flutlicht, `o` Abend voll **ohne Haus**, sauberes Viereck. Licht aus: `tint` nach `#0b0a14`, nur das Küchenfenster bleibt.

**Anker:** `lieferschein` (3,4; -1,1; 0), `mattikniet` (2,4; -0,9; 0), `schiri` (0,75; -1,15; 0), `schuss` (-3,5; -9; 0), `spieler1` bis `spieler8` im Halbkreis Radius 6 um (0,6; -2), `ole` (0,3; -3,2; 0), `tafel` (-22; 42; 20) mit 16 mal 7 m Fläche, zur Kamera `tafel` gedreht, Ecken `tafel_ol`, `tafel_or`, `tafel_ur`, `tafel_ul`.

**Gebraucht von:** Teil A (hook); Teil B (stadion, drin, theorie)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tot` | m a o | (0,6; -14,5; 2,2) | (0,6; 0; 3,9) | 28 | steht | REGELBILD, Totale, ganzes Haus | hook, stadion, drin |
| `halb` | m a | (-5,2; -8,2; 1,5) | (0,8; 0; 1,9) | 28 | 0,8 m nach rechts | Halbtotale schräg von links, Front und Vorplatz | stadion, drin |
| `tuer` | a | (-1,9; -3,9; 1,35) | (0,2; 0; 1,2) | 30 | 0,5 m | Halbnah Haustür, Stufe, Klingel | stadion |
| `kfen` | a | (1,2; -3,6; 1,5) | (2,9; 0; 1,75) | 32 | 0,4 m | Mama im Küchenfenster | stadion, drin |
| `weit` | m a o | (18; -46; 19) | (0,6; 2; 1,5) | 28 | steht | Oberste Reihe: Haus winzig | stadion, drin, theorie |
| `spur` | m | (4,4; -3,6; 0,85) | (2,6; -0,5; 0,35) | 30 | 0,3 m | Tief: Lieferschein, Reifenabdruck, Matti kniet | stadion |
| `tafel` | a | (-3,5; -16; 3,2) | (-22; 42; 20) | 95 | steht | Anzeigetafel formatfüllend | stadion |

### Eisscholle

**Datei:** `sets/e6_eis.py` mit `sets/fahrten/e6_eis.py`. **Ansichten:** `t` Tag. Abend nur über `tint` `#ffd0a8`.

**Anker:** `robbe` (6,2; -7,8; 0) sitzt ab der ersten Einstellung da, `mama` (-2,2; -5,6; 0), `rinne` y -9 bis -18 über die ganze Breite, `matti` (-0,9; -7,8; 0), `laptop` = `tuer`, `robbenah` (1,1; -0,9; 0).

**Gebraucht von:** Teil A (hook); Teil B (eis)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tot` | t | (0,6; -14,5; 2,2) | (0,6; 0; 3,9) | 28 | steht | REGELBILD, Totale, ganzes Haus | hook, eis |
| `halb` | t | (-5,2; -8,2; 1,5) | (0,8; 0; 1,9) | 28 | 0,8 m nach rechts | Halbtotale schräg von links, Front und Vorplatz | eis |
| `tuer` | t | (-1,9; -3,9; 1,35) | (0,2; 0; 1,2) | 30 | 0,5 m | Halbnah Haustür, Stufe, Klingel | eis |
| `rinne` | t | (-3,2; -5,2; 1,35) | (0,8; -10,5; 0,7) | 28 | 0,5 m | Schräg von hinten: Matti vor der Schiffsrinne | eis |

### Strand

**Datei:** `sets/e6_strand.py` mit `sets/fahrten/e6_strand.py`. **Ansichten:** `t` Tag. Nachmittag und lange Schatten in Kap. 14 über `tint` `#ffcf8a`.

**Anker:** `wasserlinie` y -9 (das Meer liegt vorn), `matti` (4,3; -7,9; z aus der Böschung, steht in `fahrt.json`) **neben** den Spuren, `sandm` (2,3; -6,2; 0) und `sandd` (2,95; -6,3; 0) zwischen den Spuren, `spurl` (1,6; -6,2; 0) und `spurr` (3,6; -6,2; 0) die beiden Reifenspuren, `spuranfang` (2,6; -0,12; 0), 40 Strandkörbe in Folie fest gebaut, ab x -7 nach links und ab x 9 nach rechts, `stoll` (-3,4; -4,2; 0), `ziegel` (-1,2; -1,0; 0), `bus` (-13; -3,6; 0).

**Gebraucht von:** Teil A (hook); Teil B (strand); Teil C (gestern)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tot` | t | (0,6; -14,5; 2,2) | (0,6; 0; 3,9) | 28 | steht | REGELBILD, Totale, ganzes Haus | hook, strand, gestern |
| `halb` | t | (-5,2; -8,2; 1,5) | (0,8; 0; 1,9) | 28 | 0,8 m nach rechts | Halbtotale schräg von links, Front und Vorplatz | strand |
| `kfen` | t | (1,2; -3,6; 1,5) | (2,9; 0; 1,75) | 32 | 0,4 m | Mama im Küchenfenster | strand |
| `dach` | t | (0,4; 6,4; 12,2) | (3,6; -6,0; 0,6) | 30 | steht | Über die Rücken auf dem Dach hinunter zu Matti | gestern |
| `dachv` | t | (2,2; -2,6; 8,3) | (0,6; 1,6; 7,7) | 28 | 0,6 m | Klasse auf dem Dach von vorn, schräg | strand, gestern |
| `wasser` | t | (7,2; -11,0; 1,15) | (3,6; -6,2; 1,0) | 30 | 0,3 m | Vom Wasser zurück: Matti, Spuren, Haus | gestern |
| `sand` | t | (0,4; -9,0; 0,75) | (2,6; -6,0; 0,5) | 30 | 0,3 m | Beide sitzen zwischen den Spuren | gestern |
| `sandg` | t | (4,9; -7,6; 0,7) | (2,5; -6,1; 0,5) | 35 | steht | Matti im Halbprofil, nah | gestern |

### Raststätte

**Datei:** `sets/e6_rast.py` mit `sets/fahrten/e6_rast.py`. **Ansichten:** `p` Morgen von Platz 73 mit Haus, `s` heller Morgen an der Schranke ohne Haus (Kap. 10), `d` Dämmerung, 73 Laster in Schlange, ohne Haus (Kap. 19 und 22, 23 Anfang), `h` Sonnenaufgang, Haus zwischen Papas Stoßstange und Schranke.

**Anker:** Fahrbahn y 0,8 bis 6, Bordkante y -0,35 bis 0, Fahrtrichtung nach rechts. `schranke` (5,6; -0,3; 0), `mann` (5,4; -0,9; 0), `matti` (-0,1; -0,9; 0), `du` (0,5; -1,1; 0), `sitzm` (-0,1; -0,2; 0,12) und `sitzd` (0,45; -0,2; 0,12), `papa` (-0,9; -0,9; 0), `mama` (3,9; -1,5; 0), `laster1` (4,9; 2,1; 0) Stoßstange bei x 4,9, `spur` (0; 2,1; 0) und `spurfern` (0; 4,7; 0) Mitte der beiden Fahrspuren, der Laster Papas hält mit der Stoßstange bei **x -3,72** (`papalaster` am Boden, `stoss` in Stoßstangenhöhe), `platz73` (0,75; -3,4; 0), `schild` (7,35; -0,75; 1,9) AB 5:30, `kasse` (17,6; 23,3; 11,2) Fenster in der Tasse, `tasse` (15; 26) oben bei z 18, `uhr` Mitte (15; 21,9; 11,5) Radius 1,5, `hinten` Schild (-18; -4; 2,1), `schranke2` (-17,95; -3,55; 0) zweite Schranke, `dreirad` (-15,6; -6,6; 0) auf der Hintereinfahrt, `ole` (-16,6; -5,2; 0). Uhrzeiger (Anker `uhr`) und beide Schrankenarme sind Requisiten, nicht gebaut.

**Laster:** Die Schlange ist gebaut, der vorderste Platz hinter der Schranke ist in `s` und `d` **leer**. Was dort vorbeizieht oder hält, ist das Requisit `e6_laster` auf `spur` (vorn an `laster1`). In `h` liegt dort, wo sonst der Bordstein ist, das Podest der Haustür: Füße auf Asphalt dann auf `vortuer` oder y -1,35 und weniger, Sitzen auf `stufe1` bis `stufe5`, nicht auf `matti`, `papa`, `sitzm`, `sitzd`. Papas Laster steht gebaut nur in `d_weit`, `d_papa` und in allen Fahrten von `h`. In `p` stehen 72 Laster in den Buchten, das Haus auf Platz 73.

**Gebraucht von:** Teil B (tasse); Teil C (stehen); Teil D (ausfahrt, lage)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tot` | p h | (0,6; -14,5; 2,2) | (0,6; 0; 3,9) | 28 | steht | REGELBILD, Totale, ganzes Haus | tasse, lage |
| `tuer` | h | (-1,9; -3,9; 1,35) | (0,2; 0; 1,2) | 30 | 0,5 m | Halbnah Haustür, Stufe, Klingel | lage |
| `tuern` | h | (0,9; -2,3; 1,25) | (-0,1; 0; 1,25) | 32 | 0,3 m | Nah Haustür, Gegenseite | lage |
| `halb` | h | (-6,6; -7,4; 1,7) | (0,8; 0; 1,9) | 27 | 0,6 m | Stoßstange, Haus, Schranke in einem Bild | lage |
| `weit` | p d | (24; -20; 12) | (-2; 14; 2,4) | 28 | 0,8 m | Von oben: Laster an Laster | tasse, ausfahrt, lage |
| `schranke` | s d | (3,0; -3,4; 1,3) | (5,6; 0,4; 1,1) | 30 | steht | Schranke mit Mann und Schraubenzieher | tasse, ausfahrt |
| `bord` | s d | (-2,6; -4,4; 1,15) | (0,6; 0,5; 1,25) | 28 | 0,5 m | Von hinten: Kind am Bordstein, Laster ziehen vorbei | tasse, ausfahrt, lage |
| `reihe` | s d | (3,2; -1,6; 1,0) | (-0,3; -1; 0,9) | 30 | steht | Am Bordstein entlang, Lasterfront kommt an | tasse, ausfahrt |
| `gesicht` | s d | (0,9; 1,6; 0,95) | (-0,1; -0,7; 0,8) | 32 | 0,2 m | Von der Fahrbahn her: Gesicht | tasse, ausfahrt |
| `uhr` | d | (6; -6; 2) | (15; 21,9; 11,5) | 70 | steht | Uhr in der Tasse formatfüllend | stehen, ausfahrt, lage |
| `profil` | d | (-2,0; -1,5; 0,95) | (0,2; -0,5; 0,75) | 35 | 0,2 m | Halbprofil am Bordstein, zu zweit | ausfahrt, lage |
| `papa` | d | (-0,9; -4,3; 1,05) | (-0,55; 0; 1,3) | 27 | 0,4 m | Papa vor dem Laster (links), Tasse rechts im Hintergrund | stehen, ausfahrt, lage |
| `liefer` | d h | (-14,2; -8,6; 1,4) | (-18; -4; 1,4) | 30 | steht | Hintereinfahrt mit kleinem Schild | ausfahrt, lage |
| `stoss` | h | (-5,4; -3,6; 1,3) | (-3,5; 0,6; 1,2) | 32 | 0,2 m | Lücke zwischen Stoßstange und Hauswand | lage |
| `stufe` | h | (-1,45; -4,5; 1,0) | (0,05; -0,6; 0,72) | 30 | 0,3 m | Fünf auf der Stufe | lage |
| `boden` | h | (0,95; -2,95; 0,5) | (0,12; -1,35; 0,12) | 38 | steht | Hausschuhe auf Asphalt | lage |

### Flur

**Datei:** `sets/e6_flur.py` mit `sets/fahrten/e6_flur.py`. **Ansichten:** `a` Abend, Türfenster dunkel, `o` Tür offen zur nächtlichen Straße.

**Anker:** von `sets/treppe.py`: `unten` (-1,25; -0,35; 0), `links` (-2,6; -0,4; 0), `vorne` (0,6; -0,75; 0), `stufe3` für Matti; neu: `schuhregal` (-1,72; 0,98; 0,13) Brett innen, `paar1` bis `paar5` von links nach rechts darauf (x -2,3 bis -1,14), `regalbrett` (-1,72; 0,98; 0,475) oben, `hausschuhe` (-1,9; 0,62; 0) davor am Boden, `steckdose` (-1,75; 1,14; 0,62), `schloss` (-2,82; 1,03; 1,05), `schwelle` (-3,1; 0,85; 0), `haken` (-1,3; 1,05; 1,68), `draussen` (-3,15; 3,4; -0,27) in Ansicht `o`. Regal ist leer gebaut, Schloss mit leerem Anzeigefenster.

**Gebraucht von:** Teil A (schuhe, margherita, acht); Teil B (drin); Teil C (bahnsteig, zentimeter); Teil D (lage)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tot` | a | (0,35; -2,3; 1,35) | (-1,7; 0,7; 1,1) | 28 | 0,3 m | Ganzer Flur mit Haustür (wie treppe n3) | schuhe, margherita, lage |
| `treppe` | a | (-2,75; -1,55; 1,2) | (-0,45; 0,75; 0,85) | 28 | 0,3 m | Treppe mit Matti (wie treppe n2) | schuhe, zentimeter, lage |
| `schloss` | a | (-2,5; 0,1; 1,15) | (-2,82; 1,1; 1,05) | 50 | steht | KLACK-Einstellung | schuhe, margherita, drin, bahnsteig, zentimeter, lage |
| `schuhe` | a | (-1,82; -0,95; 0,8) | (-1,78; 1,0; 0,36) | 35 | steht | Schuhregal, Hausschuhe, darüber Steckdose mit Ladekabel | schuhe, margherita, acht, lage |
| `tuer` | a o | (-1,9; -1,5; 1,4) | (-2,9; 1,0; 1,2) | 30 | 0,3 m | Haustür von innen | schuhe, margherita, zentimeter, lage |

### Kinderzimmer

**Datei:** `sets/e6_zimmer.py` mit `sets/fahrten/e6_zimmer.py`. **Ansichten:** `m5` Matti, 5:30, `m6` Matti, 6:00, Blick auf die leere Straße, `ma` Matti am Abend, Vorhang zu, `da` DU am Abend, Vorhang zu.

**Anker:** von `sets/kinderzimmer.py`: `bett` (-1,35; 1,1), `bettsitz` (-1,3; 1,45; 0,6), `tuer` (0,46; 1,75), `mitte` (0; 0,1); neu: `karte` Mitte (-1,2; 2,38; 1,6) 1,3 mal 0,9 m, `wecker` (-0,36; 2,14; 0,5), `fenster` (1,7; 1,9; 0), Fensterbrett z 0,78 (bei DU steht dort der Schreibtisch, `fenster` (1,75; 1,35; 0)), `rechteck` (4,75; 13,1; -1,27) trockene Stelle auf der Straße, `boden1` (-0,5; 0,3) und `boden2` (0,2; 0,15) für DU und Mama.

**Gebraucht von:** Teil A (halbsechs, acht); Teil B (theorie, tasse, zahnweh, strand); Teil C (gestern, bahnsteig, sechs, stehen, zentimeter); Teil D (dreirad, epilog)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tuer` | m5 m6 ma da | (-1,55; -1,6; 1,25) | (0,45; 1,6; 1,0) | 28 | 0,3 m | Zimmertür, Bett links angeschnitten | halbsechs, acht, theorie, gestern, stehen, dreirad |
| `bett` | m5 ma da | (0,15; -0,55; 1,0) | (-1,3; 1,5; 0,78) | 32 | 0,2 m | Bett nah (wie kinderzimmer sz2) | halbsechs, acht, theorie, tasse, zahnweh, strand, gestern, bahnsteig, sechs, stehen, zentimeter, epilog |
| `fen` | m6 | (1,0; -0,5; 1,25) | (1,7; 2,3; 1,15) | 30 | steht | Matti von hinten am Fenster, Straße leer | halbsechs, dreirad |
| `karte` | ma | (-0,55; 0,5; 1,5) | (-1,2; 2,38; 1,6) | 35 | steht | Europakarte über dem Bett mit Tapete rundherum | acht, sechs, stehen, zentimeter, epilog |
| `gegen` | ma | (-1,9; 1,9; 1,3) | (-0,3; 0,2; 0,9) | 28 | 0,2 m | Gegenrichtung vom Kopfende: DU und Mama | stehen |

### Küche

**Datei:** `sets/e6_kueche.py` mit `sets/fahrten/e6_kueche.py`. **Ansichten:** nach dem Blick aus dem Fenster: `sw` tiefschwarz (auch für alle Abendszenen am Tisch), `tg` Morgenlicht am Tisch, `kr` Kreisverkehr, `kn` Kreisverkehr abends, `st` Stadion leer, `sf` Stadion Flutlicht, `ta` nur Gelb, `ei` weiß, `me` Meer, `bm` Baumarkt.

**Anker:** `tisch` (1,95; 0,7; 0), `tischplatte` z 0,745, `stuhll` (1,1; 0,7), `stuhlr` (2,8; 0,7), `stuhlh` (1,95; 1,5), `schemel` (1,95; -0,1) vierter Platz vorn ohne Lehne, `fenster` (0,1; 1,45; 0) davor stehen, `hocker` (0,45; 1,62; 0,25) gebauter Tritt, `herd` (-1,62; 1,45; 0), `topf` (-1,6; 2,12; 0,925), `arbeit` (-0,98; 2,1; 0,92) Arbeitsplatte rechts vom Herd, `vorhang` (0,1; 2,32; 1,69) 1,5 mal 1,1 m als Requisit (offen hängt er genau vor den schmalen gebauten Vorhängen), `lampe` (1,95; 0,7; 2,1). In `kr` und `kn`: `spurinnen` (0,1; 9,25; -0,16), `spuraussen` (0,1; 12,2; -0,16); `ei`: `eisberg` (0,1; 7,5; 0,3); `bm`: `palette` (-0,35; 6,5; 0).

**Gebraucht von:** Teil A (halbsechs, margherita, acht); Teil B (stadion, drin, tasse, zahnweh, eis, strand); Teil C (baumarkt)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `fen` | sw kr kn st ta ei me bm | (0,55; -0,9; 1,45) | (0; 2,3; 1,35) | 30 | steht | Über die Schulter zum Fenster | margherita, acht, stadion, tasse, zahnweh, eis, strand, baumarkt |
| `tisch` | sw tg | (0,55; -1,95; 1,4) | (1,9; 0,7; 0,95) | 29 | 0,35 m | Esstisch (wie kueche st2) | halbsechs, margherita, acht, drin, zahnweh, eis, baumarkt |
| `tischg` | sw tg | (3,1; -0,9; 1,3) | (1,3; 1,0; 1,0) | 28 | 0,2 m | Esstisch, Gegenrichtung | halbsechs, margherita, acht, drin, tasse, zahnweh, eis, baumarkt |
| `herd` | sf | (1,3; -0,9; 1,35) | (-0,75; 2,1; 1,05) | 28 | 0,3 m | Herd mit Topf, Fenster rechts im Bild | stadion, drin |

### Klassenzimmer mit offener Tür

**Datei:** `sets/e6_klasse.py` mit `sets/fahrten/e6_klasse.py`. **Ansichten:** `a`.

**Anker:** `tuer` (3,4; 0,7; 0), `strom` von (4,3; 2,4) nach (4,3; -1,6), `du` (1,9; 0,1; 0), `jule` (1,3; 0,55; 0). Wand bei x 3,8 bis 4,0, Türöffnung y 0,05 bis 1,35, Höhe 2,14. Der Flur ist von x 4,0 bis 6,7 und y -7 bis 8 gebaut. In der Datei heißt der Strom `strom1` (Anfang) und `strom2` (Ende).

**Gebraucht von:** Teil A (formular)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tuer` | a | (0,6; -0,9; 1,2) | (3,4; 0,7; 1,05) | 28 | 0,3 m | Offene Tür, Schulflur voller Kinder | formular |
| `du` | a | (3,0; 0,9; 1,25) | (1,6; 0,1; 1,15) | 28 | steht | Gegenrichtung: DU und Jule, nah | formular |

### Bahnsteig bei Nacht

**Datei:** `sets/e6_bahnhof.py` mit `sets/fahrten/e6_bahnhof.py`. **Ansichten:** `n`.

**Anker:** `bank` (0; 0,1; Sitzhöhe 0,45), `kuchen` (0,45; 0,1; 0,45), `uhr` (1,9; 0,6; 2,9), `lampe` (0,3; -0,2; 3,2).

**Gebraucht von:** Teil C (bahnsteig)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tot` | n | (-6,5; -5,5; 1,8) | (0,5; 0,6; 1,3) | 26 | steht | Leerer Bahnsteig, eine Lampe | bahnsteig |
| `nah` | n | (1,5; -2,2; 1,15) | (-0,1; 0,1; 0,95) | 32 | 0,2 m | DU auf der Bank | bahnsteig |
| `prof` | n | (-2,2; -0,3; 1,05) | (0; 0,1; 0,9) | 35 | steht | DU im Profil, Gleis hinter ihm | bahnsteig |

### Dreirad innen

**Datei:** `sets/e6_dreirad.py` mit `sets/fahrten/e6_dreirad.py`. **Ansichten:** `n`.

**Anker:** Kasten 2,0 mal 2,4 mal 1,7 m, hinten offen bei y -1,2. `matti` (-0,33; 0,44; Sitz 0,28), `du` (0,33; 0,48; Sitz 0,28), `luke` (0; 1,24; 1,1) mit Oles Rücken, `fahrer` (0; 1,85; -0,1), `lampe` (0; 0,1; 1,6) Aufhängung am Dach, die Lampe selbst ist das Requisit `e6_lampe`, `pizza` (0; -0,05; 0) Boden zwischen den beiden, `mitte` (0; -0,2; 0), `hinten` (0; -1,1; 0).

**Gebraucht von:** Teil D (dreirad)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `zwei` | n | (0,34; -2,6; 1,05) | (0; 0,4; 0,7) | 28 | 0,2 m | Laderaum von hinten, beide | dreirad |
| `nah` | n | (0,42; -1,2; 0,92) | (-0,04; 0,45; 0,74) | 32 | 0,1 m | DU und Matti nah | dreirad |

### Landstraße

**Datei:** `sets/e6_land.py` mit `sets/fahrten/e6_land.py`. **Ansichten:** `n`.

**Anker:** `fahrt` (0; 1,9; 0) Mitte, `links` (-9; 1,9; 0) und `rechts` (9; 1,9; 0) Anfang und Ende des Dreirads auf der Linie, `vorne` (0; -2; 0).

**Gebraucht von:** Teil D (dreirad)

| Kamera | Ansichten | Kamera von | Blick auf | Linse | Weg | Idee | Kapitel |
|---|---|---|---|---|---|---|---|
| `tot` | n | (0; -16; 2,6) | (0; 2; 1,2) | 30 | 0,6 m seitlich | Nasse Landstraße, Dreirad quert | dreirad |

### Vorhandene Kulissen, unverändert

| Fahrt | Ansicht | Was | Kapitel |
|---|---|---|---|
| `klasse_n1` | a | DU vor Frau Stolls Pult, Tafel | formular, stadion, theorie, epilog |
| `klasse_e2t2` | a | Frau Stoll nah | formular, stadion, eis, epilog |
| `klasse_n3` | b | ganze Klasse schräg, DU vorn | formular, stadion, theorie |
| `garten_f1` | a | Festgarten im Ganzen | baumarkt |
| `garten_p2` | a | Geburtstagstisch | baumarkt |
| `garten_p4` | a | Rasen mit Schaukel, DU und Jule | baumarkt |

Frau Stoll steht am Pult (1,95; 2,35), DU davor (0,9; 1,1). In `klasse_n3` ist DUs Platz (0; 0,5). Statt der Rechnungen an der Tafel nichts Neues schreiben.

**Sparsam:** Zielwert sind 5 bis 6 Fahrten je Kapitel. Mehr als neun haben nur Kapitel, die selbst Zeitsprünge oder Ortsreihen sind (hook 13, margherita 15, stadion 15, drin 10, tasse 10, sechs 10, lage 18, epilog 14). Sie leben von Fahrten, die ein anderes Kapitel ohnehin braucht. Keine weitere Fahrt ohne Rücksprache. Eine Nahaufnahme aus einer vorhandenen Fahrt holt ihr mit `k.cam([x, y, 1.2])`; mehr als 1,2 wird weich. „cam 1.2“ im Plan meint diesen Ausschnitt, die Mitte liegt auf dem genannten Ding.

## 4. Einstellungsplan

**Lesart:** `ab` ist die Zeile im Kapitel, dahinter das Wort, auf dem geschnitten wird (`[Zeile,'Wort',n]`; `'=Wort'` heißt genau dieses Wort). `s` ist die Dauer aus dem Zeitplan. Zahlen beim Ton sind Lautstärken für `k.sfx`. „Halten“ heißt: letzte Sekundenbruchteile ohne jede Bewegung. Steht dieselbe Fahrt zweimal hintereinander, ändert sich der Ausschnitt um mindestens 15 %, sonst wirkt es wie ein Sprung. Weicht das Spiel ab, muss die Pointe trotzdem im selben Bild sitzen.

Alle Zeiten, Wörter, Geräusche und Stimmungen in dieser Tabelle sind gegen `timeline.json` und `audio/sfx/` geprüft.

### Teil A

#### 01 hook (51,13 s, 29 Einstellungen, 13 Fahrten)

Dienstag, 7:41 Uhr. Kreisverkehr, klarer Morgen.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 1,16 | e6_eis_t_tot | Regelbild auf Eis. DU steht klein in der Haustür, Schulrucksack auf. Nichts bewegt sich | `mood neugierig`, wind .3 |
| 1 'dein' | 0,83 | e6_strand_t_tot | Dieselbe Kamera, dasselbe Haus, dieselbe Haltung von DU. Nur der Boden ist Strand | whoosh .3 |
| 1 'Nacht' | 0,95 | e6_stadion_m_tot | Dieselbe Kamera, Stadionrasen. DU hat inzwischen den Kopf gedreht, mehr nicht | whoosh .3 |
| 2 | 1,37 | e6_kreisel_t_tot | Dieselbe Kamera, Kreisverkehr. Autos fahren vorn von links nach rechts durchs Bild | engine .5 |
| 2 'Kreisverkehr' | 0,85 | e6_kreisel_t_halb | DU auf der Stufe schaut den Autos nach, Kopf links nach rechts, noch mal links nach rechts |  |
| 3 | 2,00 | e6_kreisel_t_tuer | DU guckt auf die Uhr am Arm. Hinter ihm im Flur trägt Mama eine Rührschüssel vorbei | tick .5 |
| 3 'einunddreißig' | 1,81 | e6_kreisel_t_halb | Zähler-Schild SCHULE 31 km klappt groß auf. DU liest es und liest es noch mal | pop .5 |
| 3 'Vor' | 3,10 | e6_kreisel_t_raus | Über DUs Schulter: Auto, Auto, Auto, dicht an dicht. DU beugt sich vor und gleich wieder zurück | engine .6 |
| 3 'keins' | 1,13 | e6_kreisel_t_quer | Von drüben: DU winkt höflich, ein Fahrer winkt zurück und fährt weiter. Halten .4 | honk .4 |
| 4 | 1,88 | e6_kreisel_t_kfen | Küchenfenster auf, Mama lehnt mit der Rührschüssel heraus, sieht nur die Autos an, nicht das Problem | creak .4 |
| 5 | 1,64 | e6_kreisel_t_kfen | Mama nah (cam 1.15). Ruft im Ton einer Nachbarin über den Zaun, Rührbesen in der Hand |  |
| 5 'vielleicht' | 1,10 | e6_kreisel_t_halb | Das rote Auto zieht vorbei, der Kopf des Schiedsrichters dreht sich nach Mama um | engine .5 |
| 6 | 2,26 | e6_kreisel_t_quer | Rotes Auto fährt rechts aus dem Bild. Mama zeigt ihm mit dem Besen klein hinterher |  |
| 6 'Nach' | 1,82 | e6_kreisel_t_tot | Andere Autos. Mama steht unverändert im Fenster. Von links kommt das rote Auto wieder | engine .4 |
| 7 | 1,57 | e6_kreisel_t_quer | Schiedsrichter im Seitenfenster, Halbprofil, amtlich ernst, fährt dabei weiter. Halten .3 |  |
| 8 | 1,08 | e6_kreisel_t_kfen | Mama rührt weiter und schaut dem Auto nach, bis es hinterm Haus ist. Kein Ausdruck |  |
| 9 | 0,84 | e6_kreisel_t_halb | Auto kommt von links, Mama ruft ihm in die Schüssel hinein die Größe zu | engine .5 |
| 10 | 1,91 | e6_kreisel_t_quer | Rotes Auto bremst vor der Kamera, nickt nach vorn | brake .7 |
| 10 'Sechzig' | 1,66 | e6_kreisel_t_tot | Alle Autos stehen, eins nach dem anderen nickt. Völlige Ruhe. Mama wischt den Besen ab | brake .5, skid .3 |
| 10 'Das' | 1,32 | e6_kreisel_t_kfen | Ei fliegt im Bogen herein, Mama hält die Schüssel hin, ohne hinzusehen | swish .5, plopp .5 |
| 10 'und' | 1,70 | e6_kreisel_t_quer | DU geht quer zwischen den stehenden Autos zur Kamera, hebt dankend eine Hand |  |
| 10 'In' | 1,19 | e6_kreisel_t_boden | Skischuhe auf Asphalt, steif, zwei Schritte. Halten .4 | thud .5, thud .5 |
| 11 | 2,77 | e6_linde_l_matte | Leere Lücke in der Lindenstraße: Fußmatte, darauf ordentlich DUs orange Turnschuhe | `mood schleich` |
| 11 'Die' | 1,56 | e6_kreisel_t_tuer | Haustür im Kreisverkehr, davor kein Abtreter, keine Schuhe. DU sieht kurz auf seine Füße. Halten .3 |  |
| 12 | 2,90 | e6_kreisel_t_mfen | Matti am offenen Fenster, Kinn auf den Armen, rechts die Pferdenase mit dem einen Ohr |  |
| 12 'Unten' | 3,96 | e6_kreisel_t_spur | Zwei tiefe Reifenabdrücke eine Handbreit vor der Hauswand, von dort laufen breite Spuren durchs Beet zur Straße |  |
| 12 'Zwischen' | 2,91 | e6_kreisel_t_mfen | Pferdenase und Hauswand, dazwischen eine Handbreit. Das Pferd guckt ins Fenster | squeak .3 |
| 12 'Matti' 2 | 2,31 | e6_kreisel_t_mfen | Matti nah (cam 1.2), Daumen und Zeigefinger vor dem Auge, Blick NACH UNTEN zu den Spuren, nicht zum Pferd |  |
| 13 | 1,56 | e6_kreisel_t_mfen | Matti nimmt die Finger nicht runter. Halten .6, noblink |  |

#### 02 schuhe (46,49 s, 24 Einstellungen, 7 Fahrten)

Sonntag, Abend. Lindenstraße, warmes Licht.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,38 | e6_linde_t_tot | Regelbild Lindenstraße, Papas Laster parkt links am Bordstein. Eine Taube, sonst nichts | `mood gemuetlich`, chirp .4 |
| 1 'Auf' | 2,38 | e6_linde_t_klingel | Klingelschild Standfest, Messing. Papas Daumen poliert es | squeak .3 |
| 2 | 1,71 | e6_linde_t_tot | Papa steht vor dem Laster und klopft ihm auf die Haube wie einem Pferd | metal .3 |
| 2 'findet' | 1,28 | e6_flur_a_tot | Einblendung Europakarte: Linie läuft schnurgerade durch acht Städte | zip .5 |
| 2 'Nur' | 1,52 | e6_flur_a_tot | Karte weiter: Die Linie kommt an einen Kreisverkehr und dreht Runde um Runde um Runde. Halten .4 | slide_down .3 |
| 3 | 3,49 | e6_flur_a_tuer | Papas Reisetasche an der Haustür, Weste am Haken. Papa packt eine Zahnbürste ein | zip .4 |
| 3 'quer' | 1,10 | e6_flur_a_treppe | Matti hört auf der Treppe zu, Holzlaster auf dem Knie, er fährt ihn eine Stufe weiter |  |
| 4 | 3,09 | e6_flur_a_tot | Große 22:00. Papa in karierten Hausschuhen, Hände auf dem Rücken wie ein Kontrolleur | tick .5 |
| 4 'zählt' | 3,51 | e6_flur_a_schuhe | Papas Finger tippt vier Paar im Regal an: seine, Mamas, DUs, rote Gummistiefel. Darüber das Ladekabel | tock .4, tock .4 |
| 4 'Fünf' | 2,08 | e6_flur_a_schuhe | Finger bleibt bei einem fünften Paar stehen, weiß, Jules | tock .5 |
| 4 'Jule' | 1,50 | e6_flur_a_tuer | Jule steht schon in Strümpfen hinter ihm, nimmt ihre Schuhe aus seiner Hand und geht | door .4 |
| 5 | 1,47 | e6_flur_a_tuer | Papa dreht den Schlüssel, halb von hinten |  |
| 5 'Klack' | 0,98 | e6_flur_a_schloss | KLACK-Einstellung: Riegel springt, Anzeige grün zu rot | click 1, thud .4 |
| 6 'sitzt' | 2,19 | e6_flur_a_treppe | Über Papas Schulter: Matti auf der dritten Stufe, Stiefel nebeneinander | `mood ruhig` |
| 6 'redet' | 1,32 | e6_flur_a_treppe | Matti nah (cam 1.15) sagt nichts. Er sagt weiter nichts |  |
| 6 'hebt' | 3,28 | e6_flur_a_tot | Matti hebt die Faust und zieht zweimal an der Schnur, die es nicht gibt. DU lehnt am Geländer |  |
| 6 '=Und' | 1,84 | e6_flur_a_tuer | Papa richtet sich auf und holt Luft |  |
| 7 | 0,80 | e6_flur_a_tuer | Papa hupt mit dem Mund, tief und trocken, Augen geradeaus wie am Steuer |  |
| 8 | 2,66 | e6_flur_a_treppe | Matti nickt einmal. Abgemacht |  |
| 9 | 1,82 | e6_flur_a_tuer | Papa hockt sich vor DU und zeigt mit dem Daumen auf Matti |  |
| 10 | 0,80 | e6_flur_a_treppe | DU neben Matti, zu hoch, fast eine Frage. Matti schließt kurz die Augen |  |
| 11 | 1,01 | e6_flur_a_tuer | Papa schüttelt fachmännisch den Kopf |  |
| 12 | 1,89 | e6_flur_a_treppe | Matti schaut zu DU hoch, die Faust noch halb oben |  |
| 13 | 1,37 | e6_flur_a_tot | DU ist schon auf der Treppe nach oben, sagt es im Weggehen, ohne sich umzudrehen. Matti sieht ihm nach. Halten .4 |  |

#### 03 halbsechs (26,69 s, 12 Einstellungen, 6 Fahrten)

Montag, 5:30 und 6:00 Uhr. Mattis Zimmer blaugrau, dann hell.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,41 | e6_zimmer_m5_tuer | Große 5:30. Dunkles Zimmer, Lichtstreifen eines Lasters wandert über die Wand | `mood ruhig`, engine .5 |
| 1 'Du' | 2,00 | e6_zimmer_m5_tuer | DU steht in der Tür, Hand noch an der Klinke, will gerade etwas sagen |  |
| 1 'schläft' | 2,83 | e6_zimmer_m5_bett | SCHLÄFT-SO-SCHÖN-BILD: Matti in Stiefeln, Mund ein wenig offen, Faust neben dem Ohr. Halten |  |
| 1 'Faust' | 1,30 | e6_zimmer_m5_bett | Dasselbe Bild näher (cam 1.2): Faust, Ohr |  |
| 2 | 2,27 | e6_zimmer_m5_tuer | DU lächelt klein, geht rückwärts, Tür zieht zu, der Lichtspalt wird schmal. Nett, nicht traurig | creak .3 |
| 3 | 1,86 | e6_zimmer_m6_fen | Große 6:00. Matti von hinten am Fenster, auf Zehenspitzen in Stiefeln. Draußen leere Straße | `mood gemuetlich` |
| 4 | 1,98 | e6_zimmer_m6_fen | Matti dreht nur den Kopf zur Tür |  |
| 5 | 2,11 | e6_zimmer_m6_tuer | DU mit Zahnbürste in der Tür, stolz auf seine gute Tat. Halten .3 |  |
| 6 | 2,64 | e6_zimmer_m6_fen | Durchs Fenster: Straße, Laterne, das helle Rechteck, wo der Laster stand |  |
| 6 'Dann' | 3,01 | e6_kueche_tg_tisch | DU schiebt Matti die Schale hin und kippt die Schokoladen-Cornflakes hinein | munch .3 |
| 7 | 1,53 | e6_kueche_tg_tischg | Mama mit Kaffee, Stift in der Frisur, liest es von der Packung ab wie eine Vertragsklausel | sip .3 |
| 8 | 1,75 | e6_kueche_tg_tisch | DU kippt nach. Matti isst einen einzigen Cornflake. Halten .5 | munch .4 |

#### 04 margherita (63,14 s, 34 Einstellungen, 15 Fahrten)

Montag, 21:50 Uhr bis Dienstag, 6:00 Uhr.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,69 | e6_kueche_sw_tisch | Große 21:50. Mama am Telefon geht durch die Küche und zeigt dem Hörer die Räume | `mood gemuetlich` |
| 1 'bestellt' | 1,13 | e6_kueche_sw_tischg | Mama streicht über die Arbeitsplatte, als läge ein Exposé darauf. DU und Matti warten mit Besteck |  |
| 2 | 2,35 | e6_kueche_sw_tisch | Mama, Verkaufsstimme, freie Hand auf dem Herzen |  |
| 2 'Ruhige' | 0,91 | e6_kueche_sw_tischg | DU guckt zu Matti, Matti guckt zu DU |  |
| 2 'Da' | 1,66 | e6_kueche_sw_tisch | Mama legt auf, völlig zufrieden. Alles steht still. Halten .5 | tick .3 |
| 3 | 1,49 | e6_flur_a_tot | Große 22:00. Leerer Flur, niemand an der Tür | `mood schleich`, tick .5 |
| 3 'Klack' | 0,83 | e6_flur_a_schloss | KLACK-Einstellung. Diesmal dreht keiner, der Riegel springt allein | click 1, thud .4 |
| 3 'Dabei' | 1,44 | e6_flur_a_schuhe | Im Regal drei Paar, daneben Papas Hausschuhe. Mama und DU beugen sich ins Bild und schauen zur Tür |  |
| 4 | 2,34 | e6_linde_l_weit | Große 22:05. Lindenstraße nachts, ganz hinten ein einzelnes wackelndes Licht | engine .4 |
| 4 'auf' | 1,96 | e6_linde_l_halb | Dreirad rollt ins Bild und hält genau vor dem Gartentor | engine .5, squeak .5 |
| 4 'Am' | 2,83 | e6_linde_l_ole | Ole am Lenker, Helm, senfgelbe Jacke, Pizzakarton auf den Knien |  |
| 4 'Er' | 2,15 | e6_linde_l_ole | Ole steigt ab, rückt den Helm zurecht, geht los wie zu einer Ehrung |  |
| 4 'Immer' | 1,83 | e6_linde_l_ole | Ole vergleicht Uhr und Zettel und nickt: fünf Minuten, alles normal | tick .4 |
| 5 | 2,58 | e6_linde_l_tot | Regelbild ohne Haus. Links leuchtet die 5, dann rechts die 9 auf, dazwischen Mond | ding .3, ding .3 |
| 5 'Dazwischen' | 2,02 | e6_linde_l_matte | Sauberes Viereck, Fußmatte, darauf DUs Turnschuhe. Halten .3 |  |
| 6 | 2,13 | e6_linde_l_ole | Ole liest den Zettel. Liest ihn noch mal. Dreht ihn um | paper .4 |
| 6 'Dann' | 2,66 | e6_linde_l_ole | Ole stellt sich vor die Matte, streift die Schuhe ab und drückt rechts neben der Tür in die Luft | ding .7 |
| 7 | 1,86 | e6_linde_l_tot | Ole winzig vor der Lücke, Pizza auf der flachen Hand. Halten .6, noblink |  |
| 8 | 2,61 | e6_kueche_sw_fen | Küche, Fenster tiefschwarz. DU legt die Hände an die Scheibe | `mood schleich` |
| 8 'Keine' | 1,89 | e6_flur_a_tuer | Auch das Fensterchen der Haustür ist schwarz. Matti leuchtet mit der Taschenlampe dagegen, nichts |  |
| 8 'Bis' | 1,07 | e6_kueche_sw_fen | Vorhang zu. Mama trinkt im Stehen Kaffee, DU schläft im Stehen mit der Stirn am Schrank | sip .3 |
| 9 | 1,05 | e6_kueche_sw_fen | RUMS: Bild wackelt .35 s, Lampe schwingt, Tassen hüpfen, Mamas Kaffee bleibt in der Tasse | bigthud 1, rumble .4 |
| 9 'Mama' | 1,42 | e6_kueche_kr_fen | Vorhang auf: Autos fahren im Kreis vorbei, dazwischen ein Pferdebein aus Bronze | swish .4, engine .4 |
| 10 | 1,60 | e6_kueche_kr_fen | Mama, Halbprofil, nickt anerkennend, als hätte sie schlimmere Lagen verkauft. Halten .6 |  |
| 11 | 2,08 | e6_kreisel_t_tot | Regelbild Kreisverkehr, sechzig Autos | `mood neugierig` |
| 11 'Um' | 1,21 | e6_linde_n_tot | Regelbild Lindenstraße mit Haus, große 22:00 | tick .5 |
| 11 'verschwindet' | 1,43 | e6_linde_l_tot | Hart: dieselbe Kamera, Haus weg, sauberes Viereck | plopp .7, click .6 |
| 11 '=um' | 1,81 | e6_kreisel_t_tot | Hart: große 6:00, Haus steht im Kreisverkehr, Staub | bigthud .8 |
| 11 'Was' | 1,85 | e6_flur_a_tot | Drin: Mama, Matti, vier Mäntel, ein Regenschirm rutscht zu Ende um | thud .3 |
| 11 'draußen' | 1,77 | e6_linde_l_matte | Draußen: Fußmatte, Turnschuhe. Ein Blatt weht vorbei | wind .3 |
| 11 '=Das' | 1,33 | e6_flur_a_tuer | DU steht zwischen drinnen und Tür und macht einen Schritt nach drinnen |  |
| 12 | 2,35 | e6_linde_l_ole | Ole vor der Lücke zieht einen Stift hinter dem Ohr vor | `mood froehlich` |
| 12 'Schreib' | 2,04 | e6_linde_l_ole | Einblendung Pizzakarton von oben: leeres Adressfeld mit großem WO und Fragezeichen. Stift wartet | paper .4 |
| 12 'Ole' | 1,76 | e6_linde_l_tot | Totale: Ole klingelt zur Probe in die Luft, wartet, sieht dann zu uns. Halten .5 | ding .6 |

#### 05 formular (22,32 s, 12 Einstellungen, 5 Fahrten)

Dienstag, 9:40 Uhr. Schule.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 2,07 | klasse_n1 | Große 9:40. DU steht vor Frau Stolls Pult, Skischuhe, Helmabdruck vom Wind. Klasse guckt | `mood gemuetlich`, thud .4 |
| 1 'Frau' | 2,06 | klasse_e2t2 | Frau Stoll zieht aus dem Klemmbrett ein Formular, darunter liegt noch eins, darunter noch eins | paper .5 |
| 2 | 1,37 | klasse_e2t2 | Frau Stoll, Kugelschreiber im Anschlag, schaut nicht auf | click .5 |
| 3 | 1,75 | klasse_n3 | DU sagt es wie eine Busverspätung. Jule hinter ihm dreht den Kopf |  |
| 4 | 1,64 | klasse_e2t2 | Stift wandert die Spalten hinunter, wieder hinauf, hinunter | paper .3 |
| 5 | 1,52 | klasse_n1 | Frau Stoll hebt zum ersten Mal den Kopf. Halten .5, DU überlegt wirklich |  |
| 6 | 3,37 | e6_klasse_a_tuer | Offene Klassentür, im Flur ein Strom von Ranzen und Köpfen von links nach rechts. DU und Jule vorn mit Pausenbrot | laugh .3, bell .5 |
| 6 'Von' | 2,11 | e6_klasse_a_tuer | Näher (cam 1.2): Zwischen den Ranzen ragt eine kleine grüne Schlafanzugfaust heraus |  |
| 6 'zieht' | 1,02 | e6_klasse_a_du | DU sieht sie, hört auf zu kauen | munch .3 |
| 7 | 0,85 | e6_klasse_a_du | DU, Mund kaum offen, Blick zur Seite, damit es keiner merkt |  |
| 8 | 2,99 | e6_klasse_a_tuer | Die Faust geht zufrieden runter und schwimmt mit dem Strom davon |  |
| 8 'hören' | 1,57 | e6_klasse_a_du | Jule sieht DU von der Seite an. DU beißt ins Brot. Halten .5 | munch .4 |

#### 06 acht (50,46 s, 25 Einstellungen, 9 Fahrten)

Dienstag, 19:50 bis 20:20 Uhr. Kreisverkehr am Abend.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 1,35 | e6_kreisel_n_tot | Regelbild am Abend, Lichter im Kreis. Mama geht mit der Kabeltrommel los, Autos bremsen für sie | `mood gemuetlich`, engine .4 |
| 1 'Kabeltrommel' | 1,79 | e6_kreisel_n_halb | Kabel läuft aus der Haustür nach rechts aus dem Bild und ruckt | swish .3 |
| 2 | 1,91 | e6_kreisel_n_halb | Mama ist nur zu hören. DU hält das Hausende des Kabels und wartet mit dem Stecker |  |
| 2 'Hätten' | 1,41 | e6_kreisel_n_halb | DU steckt ein. Im Haus gehen alle Lampen an. DU nickt nach rechts | click .6 |
| 3 | 3,62 | e6_kueche_sw_tisch | Große 20:00. Handy auf dem Tisch, leuchtet, wandert brummend auf die Butter zu | ding .5 |
| 3 'Das' | 1,80 | e6_flur_a_schuhe | EIN Bild: Ladekabel in der Steckdose, darunter Papas Hausschuhe. Das Kabel pendelt |  |
| 4 | 1,54 | e6_kueche_sw_tischg | Drei Köpfe über dem Handy, auf dem Papas Foto leuchtet. Batteriebalken 98 | `mood ruhig` |
| 4 'Zuletzt' | 1,73 | e6_kueche_sw_tisch | Matti hält den Holzlaster neben das Handy |  |
| 5 | 1,59 | e6_kueche_sw_tischg | Mamas Lächeln bleibt stehen, die Augen gehen zum Fenster |  |
| 6 | 3,00 | e6_kueche_kn_fen | Fenster: Scheinwerfer, Rücklichter, Bronzepferd, wieder Scheinwerfer | engine .4 |
| 7 | 0,90 | e6_kueche_kn_fen | Mama vor dem Fenster, Halbprofil. Halten .4, noblink |  |
| 8 | 1,91 | e6_kueche_sw_tisch | Mama legt die Hand übers Handy wie einen Topfdeckel | plopp .3 |
| 9 | 1,54 | e6_kueche_sw_tischg | DU flüstert über den Tisch |  |
| 10 | 2,40 | e6_kueche_sw_tisch | Zweier: Mama flüstert zurück, DU hebt bei seinem Und die Schultern. Zwei Sätze, eine Einstellung |  |
| 12 | 1,36 | e6_kueche_kn_fen | Mama zeigt mit dem Kopf zum Fenster, das Rückenlicht eines Busses streicht über ihr Gesicht. Halten .5 |  |
| 13 | 2,54 | e6_kueche_kn_fen | Matti auf dem Hocker am Fenster, guckt raus, dann zu Mama |  |
| 14 | 1,29 | e6_kueche_sw_tisch | Matti legt die Hand auf Mamas Hand auf dem Handy. Halten .3 |  |
| 15 | 3,54 | e6_zimmer_ma_bett | Handy auf dem Kissen, Matti daneben, Decke bis zur Nase |  |
| 15 'Du' | 1,81 | e6_zimmer_ma_tuer | DU am Türspalt, ein Ohr im Licht | creak .2 |
| 16 | 2,44 | e6_zimmer_ma_tuer | DU versteht nur Pferd und zieht die Stirn kraus |  |
| 16 'Dass' | 1,78 | e6_zimmer_ma_bett | Matti flüstert ins Handy, die Augen fallen zu, Faust neben dem Ohr |  |
| 17 | 2,33 | e6_zimmer_ma_karte | Europakarte über dem Bett, Deutschland liegt noch im Schatten |  |
| 17 'Darauf' | 2,31 | e6_zimmer_ma_karte | Näher (cam 1.2): Der Holzlaster steht neben einem kleinen gemalten Stadion. Niemand zeigt darauf | tock .3 |
| 18 | 2,13 | e6_flur_a_schuhe | Papas Hausschuhe, einer steht schief |  |
| 18 'Mama' | 2,44 | e6_flur_a_schuhe | Mama kommt ins Bild, schiebt ihn mit zwei Fingern gerade, geht weiter. Halten .5 auf den Schuhen |  |

### Teil B

#### 07 stadion (55,85 s, 32 Einstellungen, 16 Fahrten)

Donnerstag, 6:00 Uhr, 9:30 Uhr, 20:30 Uhr.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 1,84 | e6_kueche_st_fen | Große 6:00. Vorhang zu, DU mit Zahnbürste davor, Matti sitzt schon da | `mood neugierig` |
| 1 'Rums' | 0,91 | e6_kueche_st_fen | RUMS: Wackeln, DU putzt im Takt weiter | bigthud 1, rumble .4 |
| 1 'gehst' | 2,08 | e6_kueche_st_fen | Vorhang auf, über DUs Schulter: Rasen und Sitze bis zum Himmel | swish .4 |
| 1 'Davor' | 2,36 | e6_stadion_m_weit | Von der obersten Reihe: riesiges leeres Stadion, in der Mitte das Haus, winzig. Halten .4 | wind .3 |
| 2 | 1,76 | e6_stadion_m_halb | Mama am Küchenfenster breitet eine Hand über die Ränge aus |  |
| 2 'Mit' | 1,60 | e6_stadion_m_tot | Regelbild Stadion. Mama klein am Fenster, nickt den Sitzen zu. Halten .4 |  |
| 3 | 3,05 | e6_stadion_m_spur | Rasen nah: Lieferschein an einer Rollrasennaht, dahinter zwei Reifenabdrücke eine Handbreit vor der Hauswand | paper .3 |
| 3 'Daneben' | 2,03 | e6_stadion_m_spur | Matti kniet mit Holzlaster in der Hand, misst Hauswand gegen Reifenspur |  |
| 4 | 1,09 | e6_stadion_m_spur | Matti nah (cam 1.2), Finger als Maß. Halten .5, noblink |  |
| 5 | 2,52 | e6_stadion_m_halb | Zähler-Schild SCHULE 212 km klappt auf | pop .5 |
| 5 'Der' | 1,50 | e6_stadion_m_halb | Mannschaftsbus. DU mit Rucksack und Matti steigen zwischen lauter Trikots ein | engine .5 |
| 6 | 1,40 | klasse_e2t2 | Frau Stoll, dieselbe Haltung wie gestern, neues Formular | `mood gemuetlich`, click .5 |
| 7 | 1,38 | klasse_n3 | DU mit Fanschal und Grasfleck. Halten .4 |  |
| 8 | 0,90 | klasse_n1 | Frau Stoll blättert um | paper .4 |
| 9 | 1,88 | klasse_n3 | DU fragt höflich zurück |  |
| 10 | 1,73 | klasse_e2t2 | Kugelschreiber sorgfältig in die Federtasche | click .4 |
| 10 'nimmt' | 1,50 | klasse_e2t2 | Bleistift heraus, angespitzt, Radiergummi daneben. Halten .4 | tick .3 |
| 11 | 2,99 | e6_stadion_a_tot | Regelbild am Abend, Flutlicht, volle Ränge. Spieler laufen um das Haus | `mood froehlich`, applause .5 |
| 11 'Der' | 1,28 | e6_stadion_a_tuerz | Schiedsrichter in Schwarz klingelt und streicht das Trikot glatt | ding .6 |
| 11 'Von' | 1,12 | e6_stadion_a_tuer | Mama macht auf, erkennt ihn, hebt grüßend den Rührbesen | door .4 |
| 12 | 1,51 | e6_stadion_a_tuer | Schiedsrichter hält die Münze bereit |  |
| 13 | 0,94 | e6_stadion_a_tuer | Mama im Türrahmen, als wäre es eine Fangfrage |  |
| 14 | 0,87 | e6_stadion_a_tuer | Mama zeigt auf die Uhr. Schiedsrichter schreibt es auf die gelbe Karte. Halten .3 |  |
| 15 | 1,89 | e6_stadion_a_halb | Spieler dribbelt an der Haustür vorbei, streift sich die Schuhe ab, dribbelt weiter | kick .5 |
| 15 'Auf' | 2,62 | e6_stadion_a_tafel | Anzeigetafel füllt sich mit dem Klingelschild, Standfest, Messing | pop .6 |
| 15 'sechzigtausend' | 2,53 | e6_stadion_a_weit | Volle Ränge, das kleine Haus in der Mitte | gasp .4 |
| 16 | 2,36 | e6_stadion_a_weit | Drei Wellen durch die Ränge, bei jedem Standfest eine | applause .4, drum .6, drum .6 |
| 16 'Standfest' 3 | 1,23 | e6_stadion_a_tafel | Tafel bebt beim dritten Mal | drum .7 |
| 17 'macht' | 1,22 | e6_stadion_a_kfen | Fenster geht auf, Mama mit Geschirrtuch | creak .5 |
| 18 | 1,25 | e6_stadion_a_kfen | Sechzigtausend sind still. Mama wartet auf eine Antwort. Halten .5, noblink |  |
| 19 | 2,03 | e6_kueche_sf_herd | Mama steckt den Wasserkocher ein, drückt den Schalter. Im Fenster Flutlicht | click .7 |
| 20 | 2,49 | e6_stadion_a_weit | Ein Mast nach dem anderen dunkel, dann alles schwarz bis auf das Küchenfenster. Halten .5 | bass_drop .6 |

#### 08 drin (27,96 s, 16 Einstellungen, 10 Fahrten)

Donnerstag, 21:59 Uhr, dann Freitag früh.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,42 | e6_stadion_a_tot | Große 21:59. Licht springt an, alle blinzeln | `mood spannung`, tick .6 |
| 1 'Weitschuss' | 0,83 | e6_stadion_a_halb | Spieler zieht ab, Ball steigt | kick 1 |
| 1 'Der' | 1,96 | e6_stadion_a_kfen | Ball fliegt durchs offene Küchenfenster, die Gardine weht hinterher | swish .7 |
| 1 'landet' | 1,01 | e6_kueche_sf_herd | Ball sitzt im Topf, Suppe tropft von der Lampe, DU hält noch den Löffel hoch | splash .9 |
| 2 | 1,52 | e6_kueche_sf_herd | Schiedsrichter tritt sich die Schuhe ab, kommt zum Topf | door .4 |
| 2 'guckt' | 1,00 | e6_kueche_sf_herd | Schiedsrichter beugt sich über den Topf (cam 1.15), Mama hält ihm den Deckel hin | drip .4 |
| 3 | 1,24 | e6_kueche_sw_tisch | Schiedsrichter sieht DU an, DU sieht Matti an. Halten .4, noblink |  |
| 4 | 1,13 | e6_flur_a_schloss | KLACK-Einstellung, große 22:00 | click 1, thud .4 |
| 5 | 1,16 | e6_stadion_o_tot | Regelbild ohne Haus: sauberes Viereck im Rasen, Spieler stehen wie eben, einer noch auf einem Bein | `mood schleich` |
| 5 'sechzigtausend' | 3,29 | e6_stadion_o_weit | Volle Ränge, in der Mitte ein leeres Viereck. Halten .4 | gasp .4 |
| 6 | 2,80 | e6_stadion_o_weit | Große 22:05. Winziges Dreirad rollt quer über den Rasen | engine .3 |
| 6 'bis' | 1,22 | e6_stadion_o_tot | Dreirad hält am Viereck. Ole steigt ab, Regenhut jetzt über dem Helm | squeak .5 |
| 7 | 1,68 | e6_stadion_o_tot | Ole vor sechzigtausend Leuten, Pizza auf der Hand. Halten .6, noblink |  |
| 8 | 3,38 | e6_kueche_tg_tisch | Frühstück: Schiedsrichter in Schwarz mit Serviette im Kragen, Ball neben dem Toast | `mood gemuetlich`, munch .3 |
| 9 | 1,03 | e6_kueche_tg_tischg | Mama stellt ihm einen Eierbecher hin. Halten .3 | tock .4 |
| 10 | 1,29 | e6_kueche_tg_tisch | Schiedsrichter prüft das Ei von beiden Seiten und nickt. Halten .4 |  |

#### 09 theorie (31,05 s, 17 Einstellungen, 5 Fahrten)

Freitag, Schule, dann 21:40 Uhr.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 1,81 | klasse_n1 | DU zeichnet Jule im Heft einen Kopf mit Strichen zum Haus | `mood neugierig` |
| 2 | 0,93 | klasse_n3 | DU erklärt, Jule kaut am Stift |  |
| 2 'Bett' | 1,31 | e6_zimmer_da_bett | Rückblick: DU im Bett mit Tablet, grüner Fußballschein im Gesicht | applause .2 |
| 2 'Am' 2 | 1,89 | e6_stadion_m_weit | Rückblick: das Haus im leeren Stadion |  |
| 2 'Das' | 2,48 | klasse_n3 | DU tippt sich an die Schläfe, ganz Fachmann | tick .4 |
| 3 | 3,58 | klasse_n1 | Jule denkt nach, dann praktisch. DU schreibt es auf. Halten .4 | paper .3 |
| 4 | 3,59 | e6_zimmer_da_bett | DU auf dem Rücken, Fäuste geballt, Augen zugekniffen | `mood schleich` |
| 4 'Schulhof' | 0,98 | e6_zimmer_da_bett | Denkblase mit Schulhof zittert, erster Versuch | squeak .2 |
| 4 'Schulhof' 2 | 0,91 | e6_zimmer_da_bett | Näher (cam 1.15), Blase größer, DU wird rot | squeak .3 |
| 4 'Schulhof' 3 | 0,87 | e6_zimmer_da_bett | Noch näher (cam 1.2), Blase platzt fast | balloon .4 |
| 5 'In' | 2,57 | e6_zimmer_da_tuer | Matti steht in der offenen Tür, grüner Schlafanzug mit Lastwagen | creak .3 |
| 5 'Gummistiefeln' | 0,93 | e6_zimmer_da_tuer | Tiefer (cam auf die Füße): rote Gummistiefel, sauber nebeneinander |  |
| 6 | 2,02 | e6_zimmer_da_bett | DU öffnet ein Auge |  |
| 7 | 1,22 | e6_zimmer_da_tuer | Matti, als wäre das eine vollständige Antwort. Halten .5, noblink |  |
| 8 | 1,82 | e6_zimmer_da_tuer | Matti hat die Klinke noch in der Hand |  |
| 9 | 2,11 | e6_zimmer_da_bett | DU winkt ab, ohne die Augen aufzumachen |  |
| 9 'Und' | 2,03 | e6_zimmer_da_bett | Finger auf den Lippen, dann beide Zeigefinger an die Schläfen. Tür geht leise zu | creak .3 |

#### 10 tasse (45,04 s, 20 Einstellungen, 10 Fahrten)

Samstag, 6:00 Uhr. Raststätte, heller Morgen.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 2,48 | e6_zimmer_da_bett | DU schläft mit den Fingern an den Schläfen. Durch die Wand klingelt es | `mood neugierig`, bell .4 |
| 1 'Den' | 1,74 | e6_zimmer_ma_bett | Matti sitzt schon aufrecht in Stiefeln und stellt den Wecker aus | click .5 |
| 1 'Dann' | 1,36 | e6_zimmer_da_bett | RUMS: DU hüpft eine Handbreit hoch und bleibt liegen | bigthud 1, rumble .4 |
| 2 | 3,75 | e6_kueche_ta_fen | Vorhang auf: Das ganze Fenster ist gelb. DU sucht den Schulhof | swish .4 |
| 2 'höher' | 3,17 | e6_rast_p_tot | Regelbild Raststätte: Riesentasse mit Dampf rechts über dem Dach |  |
| 2 'vorne' | 1,52 | e6_rast_p_tot | Näher (cam 1.2) auf die Uhr in der Tasse, zwei nach sechs | tick .5 |
| 3 | 1,52 | e6_kueche_ta_fen | Mama mit leerem Becher in der Hand. Halten .4 |  |
| 4 | 2,28 | e6_kueche_tg_tischg | DU sagt es wie ein Ingenieur nach dem Fehlstart. Halten .4 |  |
| 5 | 2,92 | e6_rast_p_weit | Von oben: Laster in Reihen, alle gleich |  |
| 5 'Auf' | 1,47 | e6_rast_p_tot | Auf dem letzten Platz das Haus, davor am Boden die 73 | pop .4 |
| 6 | 3,10 | e6_rast_s_schranke | Schranke zu, Schild AB 5:30 groß. Mama geht mit dampfendem Becher vorbei | sip .3 |
| 6 'Daneben' | 2,38 | e6_rast_s_schranke | Näher (cam 1.2): Der Mann kniet am Kasten und dreht an einer Schraube, die sich mitdreht | squeak .3 |
| 6 'Nach' | 1,86 | e6_rast_s_schranke | Eine Feder springt dem Mann über die Schulter. Er sieht ihr nach | boing .5 |
| 7 | 1,48 | e6_rast_s_schranke | Mann steht auf, die Schranke geht hoch | creak .5 |
| 7 'Matti' | 3,70 | e6_rast_s_bord | Matti in Stiefeln am Bordstein, hebt die Faust und zieht | `mood froehlich` |
| 7 'Der' | 2,30 | e6_rast_s_reihe | Laster von vorn, der erste, der zweite, jeder hupt | horn .8, horn .7 |
| 7 'Zweiundsiebzig' | 2,07 | e6_rast_s_bord | Laster ziehen hinter Matti vorbei, Zähler läuft bis 72. Bei jedem zieht der Arm | horn .5, engine .6 |
| 7 '=zweiundsiebzig' | 1,34 | e6_rast_s_reihe | DU und Mama halten sich die Ohren zu, Mama nippt trotzdem | horn .6 |
| 8 | 2,83 | e6_rast_s_gesicht | Mattis Gesicht von der Fahrbahn her. Die Lippen zählen mit | `mood schleich` |
| 9 | 1,78 | e6_rast_s_gesicht | Letzter Laster ist weg. Matti sieht zur leeren Einfahrt. Halten .6, noblink | wind .2 |

#### 11 zahnweh (25,68 s, 13 Einstellungen, 6 Fahrten)

Montag, 6:00 bis 8:20 Uhr.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 1,90 | e6_zimmer_ma_bett | Große 6:00. Mattis Bett ist leer, die Decke zurückgeschlagen | `mood schleich`, tick .4 |
| 1 'Nebenan' | 2,41 | e6_zimmer_ma_bett | Näher (cam 1.2): Drei Wecker tanzen auf dem Nachttisch, einer fällt | bell .6 |
| 1 'Dann' | 1,13 | e6_kueche_sw_fen | DU und Mama halten sich am Tisch fest, bereit für den Rums |  |
| 1 'Kein' | 1,06 | e6_kueche_sw_fen | Es kommt keiner. Sie halten sich weiter fest. Halten .4 | tick .3 |
| 2 | 3,86 | e6_kueche_sw_tisch | Matti mit Schal um die dicke Backe vor einem Kakao |  |
| 2 'Er' | 1,96 | e6_kueche_sw_tisch | Matti nah (cam 1.2), Augenringe, stocksteif wach |  |
| 3 | 3,14 | e6_kueche_sw_fen | Große 7:30. Fenster tiefschwarz. DU klopft an die Scheibe | knock .4 |
| 4 | 1,85 | e6_kueche_sw_tischg | Mama guckt auf die Armbanduhr wie an der Haltestelle. Halten .4 | tick .4 |
| 5 | 2,10 | e6_kueche_sw_tisch | Große 8:20. Mattis Kopf sinkt, die Faust liegt schon neben dem Ohr | `mood ruhig` |
| 5 'Kakao' | 0,86 | e6_kueche_sw_tischg | DU schiebt den Kakao gerade noch zur Seite |  |
| 6 | 1,18 | e6_kueche_sw_tisch | RUMS sofort: Tassen hüpfen, Matti schläft weiter | bigthud 1, rumble .4 |
| 7 | 1,68 | e6_kueche_ei_fen | Fenster reinweiß, Mama kneift die Augen zusammen | swish .3 |
| 7 'Und' | 2,55 | e6_kueche_tg_tischg | Kakaotasse groß im Bild, darin schwimmt ein Zahn, dreht sich langsam. Halten .5 | plopp .4 |

#### 12 eis (41,94 s, 21 Einstellungen, 8 Fahrten)

Montag, 8:40 bis 20:00 Uhr. Eisscholle.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 2,20 | e6_eis_t_halb | Mama mit Handtuch um den Kopf in der Haustür, Atemwolke. Halten .3 | `mood neugierig`, wind .5 |
| 2 | 1,70 | e6_eis_t_tot | Regelbild Eis. Weiß bis zum Horizont, Robbe sitzt schon klein am Rand | wind .4 |
| 2 'Neunhundertzehn' | 2,01 | e6_eis_t_tot | Zähler-Schild SCHULE 910 km klappt auf, ein Eiszapfen hängt daran | pop .5 |
| 3 | 2,17 | e6_eis_t_tuer | DU auf der Stufe in Schlafanzug und Skischuhen, sachlich. Halten .4 |  |
| 4 | 2,64 | e6_eis_t_halb | Mama mit dem Stecker auf dem Eis, das Kabel hinter sich, sucht eine Tankstelle | snow .5 |
| 4 'dreht' | 2,04 | e6_eis_t_tot | Totale: Mama dreht sich einmal um sich selbst. Der Stecker auch. Halten .5 | snow .4 |
| 5 | 2,04 | e6_eis_t_tuer | DU hält das Laptop hoch, ein Balken. Einen Schritt weiter links wieder keiner | tick .3 |
| 5 'Also' | 1,69 | e6_eis_t_tuer | DU sitzt mit dem Laptop auf der Stufe, Mütze auf | click .4 |
| 5 'Hinter' | 3,16 | e6_eis_t_tuer | Näher (cam 1.2), Videobild mit Rahmen: DU im Vordergrund, von rechts rutscht die Robbe hinein und hebt die Flosse | bark .5 |
| 6 | 2,36 | klasse_e2t2 | Frau Stoll schaut in ihr Laptop und trägt etwas ein. Halten .4 | paper .4 |
| 7 | 3,66 | e6_eis_t_rinne | Breite dunkle Rinne quer durchs Eis, Ränder frisch gebrochen |  |
| 7 'Matti' | 2,19 | e6_eis_t_rinne | Matti hält Daumen und Zeigefinger davor |  |
| 7 'Dann' | 1,08 | e6_eis_t_rinne | Matti nimmt beide Arme, so weit es geht. Es reicht nicht |  |
| 8 | 1,37 | e6_eis_t_rinne | Matti lässt die Arme so stehen (cam 1.15). Halten .5 |  |
| 9 | 1,04 | e6_kueche_sw_tisch | Große 20:00. Handy auf dem Tisch leuchtet | ding .5 |
| 10 | 1,71 | e6_kueche_sw_tischg | Drei mit Schals und Handschuhen um das Handy, Balken 97 | `mood gemuetlich` |
| 10 'Steht' | 0,98 | e6_kueche_ei_fen | Mama mit dem Handy am Fenster, davor ein Eisberg links |  |
| 11 | 2,10 | e6_kueche_ei_fen | Der Eisberg zieht im Fenster von links nach rechts vorbei. Mama rührt sich nicht | creak .4 |
| 12 | 0,90 | e6_kueche_ei_fen | Eisberg ist rechts draußen. Halten .4, noblink |  |
| 13 | 3,27 | e6_kueche_sw_tisch | Alle drei erstarren, Löffel in der Luft |  |
| 14 | 1,63 | e6_kueche_sw_tischg | Matti legt den Finger an die Lippen, DU nickt. Halten .5 |  |

#### 13 strand (33,29 s, 18 Einstellungen, 6 Fahrten)

Mittwoch, 6:00 Uhr und mittags. Strand.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,19 | e6_zimmer_da_bett | Dienstagabend, DU im Bett, Fäuste, Denkblase mit Palme | `mood gemuetlich` |
| 1 'Zur' | 1,53 | e6_zimmer_da_bett | Näher (cam 1.2): DU zieht die Taucherbrille über die geschlossenen Augen | squeak .5 |
| 2 | 0,95 | e6_kueche_me_fen | Große 6:00, Vorhang zu | tick .4 |
| 2 'Rums' | 0,83 | e6_kueche_me_fen | RUMS, eine Muschel fällt vom Regal | bigthud 1, rumble .4 |
| 2 'Meer' | 1,02 | e6_kueche_me_fen | Vorhang auf: Meer, sonst nichts. DU klopft sich selbst auf die Schulter | swish .4 |
| 2 'holt' | 0,85 | e6_strand_t_kfen | Von draußen: Mama beugt sich vor und holt Luft für den großen Satz | gasp .3 |
| 3 | 1,44 | e6_strand_t_kfen | Matti taucht neben ihr auf und ist schneller. Halten .3 | pop .3 |
| 4 | 1,47 | e6_strand_t_kfen | Mama macht den Mund wieder zu. Beide schauen aufs Meer. Halten .4 |  |
| 5 | 1,37 | e6_strand_t_tot | Regelbild Strand. Bus am Rand, Klasse stapft heran, Frau Stoll mit Klemmbrett voran | `mood froehlich`, engine .4 |
| 5 'Auf' | 3,61 | e6_strand_t_halb | Einblendung Wandertag-Zettel: beim Treffpunkt nur ein langer Strich und viel Radiergummi | paper .4 |
| 6 | 3,67 | e6_strand_t_halb | Reihen von Strandkörben, alle eingeschweißt, Folie knistert | paper .3 |
| 6 'Die' | 2,87 | e6_strand_t_tot | Alle achtundzwanzig sitzen nebeneinander auf dem Dach |  |
| 6 'Mitte' | 1,36 | e6_strand_t_dachv | In der Mitte DU, ganz Kapitän, Jule daneben |  |
| 6 '=In' | 0,95 | e6_strand_t_dachv | Tiefer (cam auf die Füße): eine Reihe nackter Füße, in der Mitte Skischuhe. Halten .3 | thud .3 |
| 7 | 1,73 | e6_strand_t_dachv | Jule beugt sich vor |  |
| 8 | 2,40 | e6_strand_t_dachv | DU schaut aufs Meer, nicht zu ihr, tippt an die Schläfe. Halten .4 |  |
| 9 | 1,54 | e6_strand_t_tot | Jubel, die ganze Reihe reißt die Arme hoch | applause .6 |
| 9 'dass' | 2,52 | e6_strand_t_halb | Zwei Ziegel rutschen, fallen in den Sand. Frau Stoll sieht hin und macht zwei Striche. Halten .5 | crack .5, thud .4, thud .4 |

### Teil C

#### 14 gestern (40,80 s, 20 Einstellungen, 8 Fahrten)

Mittwoch, Nachmittag bis Abend. Strand, Sonne wird tief.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 2,86 | e6_strand_t_dach | Vom Dach hinunter, über DUs Schulter: Matti allein, klein, am Wasser | `mood froehlich`, wind .2 |
| 1 'neben' | 2,21 | e6_strand_t_wasser | Matti steht am Wasser, schaut aber auf zwei breite Reifenspuren. Sie beginnen eine Handbreit vor der Hauswand |  |
| 1 'Er' 2 | 1,86 | e6_strand_t_wasser | Matti hebt die Faust und zieht. Blick jetzt hoch zu DU |  |
| 1 'Dann' | 1,43 | e6_strand_t_dach | Er zieht noch mal, geduldig |  |
| 1 'Alle' | 1,64 | e6_strand_t_dachv | Siebenundzwanzig Köpfe drehen sich zu DU. DU merkt es |  |
| 2 | 1,27 | e6_strand_t_dachv | DU hupt groß, mit Blick in die Runde |  |
| 3 | 2,30 | e6_strand_t_dachv | DU zieht mit beiden Armen, verbeugt sich halb |  |
| 3 '=Die' | 1,86 | e6_strand_t_dachv | Alle lachen und ziehen an Schnüren, die es nicht gibt | laugh .6 |
| 4 | 1,62 | e6_strand_t_tot | Totale: ein Dach voller hupender Kinder | laugh .5 |
| 4 'Achtundzwanzig' 2 | 1,99 | e6_strand_t_dach | Über die lachenden Rücken hinweg: ganz klein Matti, der Arm noch oben. Halten .5 |  |
| 5 | 2,33 | e6_strand_t_wasser | Matti nimmt den Arm runter. Langsam, sonst nichts. Halten .8, noblink | `mood traurig` |
| 6 | 1,25 | e6_strand_t_tot | Bus fährt weg, lange Schatten | engine .3 |
| 6 'sitzt' | 3,40 | e6_strand_t_sand | Matti im Sand, links und rechts je eine Reifenspur, das Haus dahinter | wind .2 |
| 6 'Du' | 1,15 | e6_strand_t_sand | DU setzt sich daneben, die Skischuhe stehen steif nach oben |  |
| 7 | 2,59 | e6_strand_t_sandg | Matti im Halbprofil, legt die Hand flach in die Spur. Halten .9 |  |
| 8 | 1,70 | e6_strand_t_sandg | DU redet lieb und hat es nicht verstanden |  |
| 9 | 2,19 | e6_strand_t_sand | Matti sieht DU an, dann aufs Meer. Halten 1.1, noblink |  |
| 10 | 3,06 | e6_zimmer_ma_bett | Matti zieht im Bett die Wecker auf, einen nach dem anderen | `mood ruhig`, tick .4, tick .4 |
| 11 | 1,34 | e6_zimmer_ma_tuer | DU in der Tür, will es wiedergutmachen |  |
| 12 | 2,75 | e6_zimmer_ma_bett | Matti schaut nicht hoch, stellt den dritten Wecker neben die Faust. Halten .7 | tick .3 |

#### 15 baumarkt (18,40 s, 8 Einstellungen, 6 Fahrten)

Donnerstag, morgens und 19:40 Uhr.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,65 | e6_kueche_bm_fen | Vorhang auf: Baumarkt, Paletten voller roter Dachziegel | `mood neugierig`, swish .4 |
| 1 'Im' | 1,59 | e6_kueche_tg_tischg | Von oben fallen zwei Sonnenstrahlen genau in zwei Tassen |  |
| 2 | 1,00 | e6_kueche_bm_fen | Mama hält das Loch-Maß neben die Ziegelpalette im Fenster. Halten .3 |  |
| 3 | 2,79 | e6_kueche_tg_tisch | DU mit Notizheft, streicht Freizeitpark durch. Halten .4 | paper .3 |
| 4 | 2,66 | garten_f1 | Jules Geburtstag, Girlande, Gäste, Ballons | `mood froehlich`, laugh .3 |
| 4 '=Der' | 3,42 | garten_p4 | DU sieht aufs Handy, Einblendung 19:52 | tick .5 |
| 5 | 1,69 | garten_p2 | Jule mit zwei Tellern Kuchen, zieht die Brauen hoch. Halten .4 |  |
| 6 | 1,60 | garten_p4 | DU steckt das Handy weg und nimmt den Kuchen. Genau der Ton von Kapitel 2. Halten .5 | tick .4 |

#### 16 bahnsteig (32,22 s, 19 Einstellungen, 5 Fahrten)

Donnerstag, 21:58 Uhr. Bahnsteig bei Nacht.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 2,37 | e6_bahnhof_n_tot | Große 21:58. Leerer Bahnsteig, eine Lampe, DU winzig auf der Bank | `mood traurig`, wind .3 |
| 1 '=ein' | 1,66 | e6_bahnhof_n_tot | Näher (cam 1.2): die Bahnhofsuhr, darunter DU | tick .4 |
| 1 'Seit' | 3,62 | e6_bahnhof_n_nah | DU mit einem Stück Kuchen in der Serviette, Anzeigetafel leer |  |
| 1 'Angerufen' | 1,51 | e6_bahnhof_n_prof | DU hält das Handy, Daumen über dem Namen Mama, drückt nicht |  |
| 1 '=Du' | 2,02 | e6_bahnhof_n_prof | Näher (cam 1.2): DU sieht das Gleis hinunter |  |
| 2 | 1,40 | e6_bahnhof_n_nah | Handy leuchtet auf, Licht im Gesicht | ding .6 |
| 2 'Matti' | 1,76 | e6_zimmer_ma_bett | Matti unter der Decke mit Mamas Handy, Stiefel gucken unten heraus |  |
| 3 | 1,13 | e6_zimmer_ma_bett | Matti flüstert |  |
| 4 | 0,98 | e6_bahnhof_n_nah | DU richtet sich auf |  |
| 5 | 1,17 | e6_zimmer_ma_bett | Matti hofft kurz |  |
| 6 | 1,19 | e6_bahnhof_n_prof | DU, Profil. Halten .5 |  |
| 7 | 0,94 | e6_zimmer_ma_bett | Matti näher (cam 1.2), Daumen und Zeigefinger am Handy, obwohl es keiner sieht |  |
| 8 | 1,40 | e6_bahnhof_n_nah | DU schüttelt den Kopf. Halten .6 |  |
| 9 | 1,39 | e6_zimmer_ma_bett | Matti sucht eine Lösung |  |
| 10 | 1,61 | e6_bahnhof_n_prof | DU lügt schlecht und merkt es selbst |  |
| 11 | 2,01 | e6_zimmer_ma_bett | Matti, ruhig, einfach richtig. Halten .4 |  |
| 12 | 1,40 | e6_bahnhof_n_nah | DU, kaum Stimme. Halten .5, noblink | `mood keine` |
| 13 | 1,01 | e6_flur_a_schloss | KLACK-Einstellung, große 22:00. Kein Raumton sonst | click 1, thud .4 |
| 14 | 3,65 | e6_bahnhof_n_tot | Dieselbe Totale wie am Anfang, DU mit dem Handy am Ohr. Zweimal flackert die Lampe. Halten .7 | tock .3, tock .3, tock .3 |

#### 17 luecke (53,15 s, 25 Einstellungen, 9 Fahrten)

Donnerstag, 22:40 Uhr. Lücke in der Lindenstraße, Laternen an.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,74 | e6_linde_w_tot | Regelbild ohne Haus, quer durch die Lücke Frau Beckers Wäsche, ein Riesenschlüpfer weht | `mood ruhig`, flap .3 |
| 2 | 1,62 | e6_linde_w_becker | Frau Becker im Fliederbademantel mit Wäschekorb, als ginge es um einen Nachbarn im Urlaub |  |
| 3 | 0,90 | e6_linde_w_matte | DU steht vor der Matte, Kuchen noch in der Hand |  |
| 4 | 2,09 | e6_linde_w_becker | Frau Becker, Wäscheklammer im Mundwinkel, hilfsbereit. Halten .4 |  |
| 5 | 1,44 | e6_linde_w_matte | DU |  |
| 5 'Falls' | 1,07 | e6_linde_w_matte | DU merkt, von wem er das Wort hat. Halten .4 |  |
| 6 | 3,30 | e6_linde_w_matte | DU setzt sich auf die Fußmatte, stellt die Skischuhe neben die Turnschuhe | thud .3 |
| 6 'Im' | 3,96 | e6_linde_w_nah | Briefkasten quillt über, DU zieht den Strafzettel mit Kreisverkehr-Zeichen heraus | paper .4 |
| 6 'fünf' | 1,69 | e6_linde_w_nah | Fünf Postkarten als Fächer | paper .4 |
| 7 | 0,96 | e6_linde_w_nah | DU liest, Postkarte mit Kreisverkehr vorn im Bild | `mood neugierig` |
| 7 'Ein' | 1,47 | e6_kreisel_o_tot | Regelbild Kreisverkehr, aber wo das Haus stand, steht Papas Laster, Abendlicht. Genau dieselbe Kamera | engine .3 |
| 7 'Seit' | 3,47 | e6_kreisel_o_nah | Papa am Steuer, dreht müde das Lenkrad, dreht, dreht. Der Himmel hinter ihm wird dunkel | engine .3 |
| 7 '=Ich' | 3,26 | e6_kreisel_o_nah | Papa schläft an der Scheibe, neben ihm schaut das Pferd mit einem Ohr herein. Halten .4 | snore .4 |
| 8 | 1,92 | e6_linde_w_nah | Karte 2: Stadion mit frischem Rollrasen | paper .4 |
| 8 'eine' | 1,23 | e6_linde_w_nah | Karte 3: gelbe Tasse | paper .4 |
| 8 '=ein' | 1,28 | e6_linde_w_nah | Karte 4: Schiff in einer Rinne im Eis | paper .4 |
| 8 'vierzig' | 1,85 | e6_linde_w_nah | Karte 5: vierzig Strandkörbe in Folie | paper .4 |
| 8 'Und' | 2,90 | e6_linde_w_nah | Alle fünf untereinander, unten auf jeder dieselbe gekritzelte 5:30 eingekringelt | tick .4 |
| 9 | 2,09 | e6_linde_w_matte | DU hört auf zu blättern. Halten .7, noblink | `mood spannung` |
| 10 | 2,05 | e6_linde_w_nah | Große 5:30 links, große 6:00 rechts, DU dazwischen | tick .4, tock .4 |
| 11 | 2,32 | e6_kreisel_t_tot | Rückblick Dienstag: genau das Regelbild aus dem Hook |  |
| 11 'Er' | 1,47 | e6_kreisel_t_mfen | Matti misst. Das Pferd ist unscharf |  |
| 11 'Er' 2 | 1,99 | e6_kreisel_t_spur | Sein Blick wird zur Kamera: eine Handbreit zwischen Hauswand und Reifenabdruck. Halten .6 |  |
| 12 | 3,10 | e6_linde_w_matte | DU hält Daumen und Zeigefinger zwischen die Karte vom Kreisverkehr und die Karte vom Stadion |  |
| 13 | 1,96 | e6_linde_w_nah | DU, Mattis Haltung, zum ersten Mal begriffen. Halten .9, noblink | `mood gross` |

#### 18 sechs (45,06 s, 22 Einstellungen, 11 Fahrten)

Freitag, 0:00 bis 6:00 Uhr. Lücke, Nacht wird Morgen.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 2,82 | e6_zimmer_ma_bett | Rückblick: Matti im Bett, Handy auf dem Kissen | `mood ruhig` |
| 1 'Papa' | 1,96 | e6_zimmer_ma_karte | Der Holzlaster fährt von Kreisverkehr zu Stadion zu Tasse zu Schiff zu Strand | tick .3 |
| 1 '=Matti' | 0,99 | e6_zimmer_ma_bett | Augen fallen zu, Faust neben dem Ohr |  |
| 2 | 2,90 | e6_zimmer_da_bett | Rückblick: DU nebenan, Taucherbrille, Schläfen, volle Konzentration |  |
| 2 'lenkst' | 1,19 | e6_zimmer_da_bett | Näher (cam 1.2). DU lenkt. Nichts hängt daran. Halten .6 |  |
| 3 | 2,14 | e6_linde_w_tot | DU auf der Matte in der Lücke, ringsum schlafende Häuser | `mood schleich` |
| 3 'Du' | 1,37 | e6_linde_w_matte | DU zieht den Kragen hoch und bleibt | wind .3 |
| 4 | 2,30 | e6_linde_w_tot | Große 2:00, Laternen gehen aus, dunkler (tint) | click .4 |
| 4 'Um' 2 | 2,19 | e6_linde_w_becker | Große 4:00, Frau Becker legt DU eine Decke um |  |
| 4 'Dem' | 1,99 | e6_linde_w_tot | Sie legt eine zweite, ordentlich gefaltet, in die Mitte der Lücke und streicht sie glatt |  |
| 5 | 2,59 | e6_linde_w_nah | Große 6:00. DU mit dicken Backen, Augen zu. Halten .6 | tick .5 |
| 6 | 1,48 | e6_linde_m_tot | RUMS, Regelbild mit Haus in Morgensonne, Staub. Die Wäsche hängt auf dem Dach, unter der Stufe ein Deckenzipfel | bigthud 1, rumble .4 |
| 7 | 2,71 | e6_linde_m_tuernz | DUs Nase, dann sehr dicht die rote Haustür |  |
| 7 'Matti' | 1,96 | e6_linde_m_tuer | Tür geht auf, Matti im Schlafanzug, Zahnlücke, hält zwei Finger zwischen Tür und Nase | door .5 |
| 8 | 1,22 | e6_linde_m_tuer | Matti. Halten .4, noblink |  |
| 9 | 1,35 | e6_linde_m_tuern | DU über Mattis Kopf hinweg in den Flur, da sind wirklich alle |  |
| 10 | 2,31 | e6_linde_m_tuer | Matti sagt es wie eine Adresse. Halten .8 | `mood gross` |
| 11 | 2,66 | e6_linde_m_tuern | DU hebt die Faust und zieht zweimal an der Schnur |  |
| 11 'Er' | 1,70 | e6_linde_m_tuer | Matti verschränkt die Arme und lässt ihn warten. Halten .6 |  |
| 12 | 1,27 | e6_linde_m_tuer | Matti, tief, endlich so tief wie Papa. Halten .3 |  |
| 13 | 3,02 | e6_linde_m_tuern | Beide sitzen auf der Stufe, Schulter an Schulter | `mood ruhig` |
| 14 | 2,94 | e6_linde_m_tuer | Matti schaut die leere Straße entlang, dreht den Holzlaster in den Händen. Halten .8 |  |

#### 19 stehen (57,54 s, 30 Einstellungen, 6 Fahrten)

Freitag, 20:00 Uhr. Mattis Zimmer, Papa an der Raststätte.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,43 | e6_zimmer_ma_bett | Große 20:00. Handy auf dem Kissen, alle drei drumherum wie um einen Kuchen | `mood spannung`, ding .5 |
| 2 | 1,53 | e6_rast_d_papa | Papa, orange Weste, lehnt am Laster, hinter ihm die gelbe Tasse in der Abenddämmerung |  |
| 2 'Na' | 1,34 | e6_rast_d_papa | Papa näher (cam 1.15), gemütlich |  |
| 3 | 1,17 | e6_zimmer_ma_gegen | Mama zieht die Schultern hoch, wahr ist es ja. Halten .3 |  |
| 4 | 1,94 | e6_rast_d_papa | Papa zeigt mit dem Daumen auf die Tasse |  |
| 4 'Halb' | 2,60 | e6_zimmer_ma_gegen | DU und Mama rechnen mit den Fingern | tick .3 |
| 4 '=Der' | 1,92 | e6_rast_d_papa | Papa kratzt sich am Bart, sagt den schweren Teil leichthin |  |
| 4 'Hinter' | 2,34 | e6_zimmer_ma_bett | Mattis Hand hört auf, den Holzlaster zu schieben |  |
| 5 | 3,58 | e6_zimmer_ma_karte | Mattis Finger fährt über die Karte, übers Meer, über den Rand, auf die Tapete | paper .3 |
| 6 | 2,19 | e6_zimmer_ma_bett | Matti, Finger noch in der Luft. Halten .5 |  |
| 7 | 1,81 | e6_zimmer_ma_gegen | DU beugt sich über das Handy |  |
| 8 | 1,38 | e6_rast_d_papa | Papa steht. Er sieht an sich herunter: steht. Halten .3 |  |
| 9 | 1,75 | e6_zimmer_ma_gegen | DU mit beiden Händen, wird laut |  |
| 9 'Da' | 1,69 | e6_zimmer_ma_bett | Matti nickt heftig zum Handy |  |
| 10 | 1,30 | e6_rast_d_papa | Papas Gesicht wird weich | `mood traurig` |
| 11 | 1,58 | e6_rast_d_papa | Papa schaut weg, reibt mit dem Ärmel die Scheibe am Handy. Halten .6 |  |
| 12 | 2,05 | e6_zimmer_ma_bett | Handy-Anzeige: Balken 95, dann schwarz. Halten .6 | slide_down .3 |
| 13 | 2,80 | e6_zimmer_ma_gegen | DU wählt, wählt, wählt, Wählfinger wird langsamer | click .4, click .4 |
| 13 '=Bei' | 2,28 | e6_rast_d_uhr | Uhr in der Tasse, daneben ein dunkles Kassenfenster | tick .4 |
| 14 | 1,80 | e6_zimmer_ma_gegen | DU hat eine Idee, zeigt auf die Karte | `mood spannung` |
| 15 | 1,33 | e6_zimmer_ma_bett | Matti, sofort |  |
| 16 | 1,54 | e6_zimmer_ma_gegen | Mama, genauso sofort. Halten .3 |  |
| 17 | 1,89 | e6_zimmer_ma_gegen | DU zeigt weiter nach oben |  |
| 18 | 1,53 | e6_zimmer_ma_karte | Mattis Finger tippt auf eine Tapetenblume. Halten .3 | tock .4 |
| 19 | 1,43 | e6_zimmer_ma_gegen | DU, letzter Versuch |  |
| 20 | 2,23 | e6_zimmer_ma_bett | Matti legt die Hand auf die Karte. Halten .5, noblink |  |
| 21 | 2,40 | e6_zimmer_ma_tuer | DU mit Fahrplan, streicht den Zug durch | paper .3 |
| 21 'Beim' | 1,54 | e6_zimmer_ma_gegen | Mama hält das Handy vom Ohr weg, es lacht heraus | laugh .4 |
| 21 'Ein' | 1,25 | e6_zimmer_ma_tuer | DU sieht in die Runde |  |
| 21 '=Ihr' | 1,92 | e6_zimmer_ma_karte | Der kleine Holzlaster auf der Karte. Halten .5 |  |

#### 20 zentimeter (40,68 s, 21 Einstellungen, 10 Fahrten)

Freitag, 21:58 Uhr. Haustür, Lindenstraße.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 2,67 | e6_zimmer_ma_bett | Große 21:58. Bett leer, Decke zurück | `mood spannung`, tick .5 |
| 1 'Die' | 2,26 | e6_zimmer_ma_karte | Wo die Karte hing, ist ein sauberes Viereck auf der Tapete, vier Nadeln |  |
| 1 'und' | 1,39 | e6_flur_o_tuer | Haustür steht offen, draußen Laternenlicht | creak .5 |
| 2 | 2,43 | e6_linde_n_weit | Von der Tür die Straße entlang, Laterne hinter Laterne, die letzte sehr klein |  |
| 2 'läuft' | 2,19 | e6_linde_n_weit | Etwas Kleines in roten Stiefeln läuft durch den letzten Lichtkreis | hop .3 |
| 3 | 0,89 | e6_linde_n_tuer | DU in Socken in der Tür, ruft |  |
| 3 'Das' | 2,23 | e6_linde_n_fern | Matti bleibt stehen, dreht sich um |  |
| 4 | 1,47 | e6_linde_n_fern | Er hält die Karte hoch, sie ist größer als er | paper .4 |
| 4 'Und' | 1,59 | e6_linde_n_fern | Dazu Daumen und Zeigefinger |  |
| 5 | 2,87 | e6_linde_n_fern | Matti ruft, vollkommen überzeugt. Halten .5 |  |
| 6 | 2,32 | e6_linde_n_tuer | Große 21:59 | tick .7 |
| 6 'Bis' | 2,04 | e6_linde_n_weit | DUs Blick den Weg hinunter, Matti wartet unter der Laterne | tick .5 |
| 6 'Und' | 1,53 | e6_flur_a_schloss | Schloss, Anzeige noch grün, zittert | tick .7 |
| 7 | 2,13 | e6_linde_n_tuer | Tiefer (cam auf die Füße): Socken auf der Schwelle, die Zehen schon draußen |  |
| 7 '=Auf' | 2,34 | e6_flur_a_treppe | Mama auf der Treppe, eine Hand am Geländer, holt Luft und sagt nichts |  |
| 7 'Seit' | 2,30 | e6_linde_n_tuer | DU schaut zu ihr zurück, dann zur letzten Laterne |  |
| 7 'rechtzeitig' | 2,16 | e6_flur_a_treppe | Mama nickt, ganz klein. Halten .7, noblink | `mood gross` |
| 8 | 1,82 | e6_linde_n_tuer | DU geht einen Schritt nach draußen. Nur einen. Halten .8 |  |
| 9 | 1,45 | e6_flur_a_schloss | KLACK-Einstellung, große 22:00. Danach .8 s Stille | click 1, thud .4 |
| 10 | 1,10 | e6_linde_l_tot | Regelbild ohne Haus, DU in Socken klein davor, hinten Matti mit der Karte | `mood keine`, wind .3 |
| 10 'Fußmatte' | 1,50 | e6_linde_l_matte | Nur die Fußmatte, dahinter DUs Fersen in Socken. Die Turnschuhe sind diesmal drin geblieben. Halten .5 |  |

### Teil D

#### 21 dreirad (59,44 s, 27 Einstellungen, 8 Fahrten)

Freitag, 22:05 Uhr bis nachts. Lindenstraße, Landstraße, Regen.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,29 | e6_linde_l_weit | Große 22:05. Wackelndes Licht biegt in die Straße | `mood schleich`, engine .4 |
| 1 'Ole' | 1,36 | e6_linde_l_ole | Ole im Regenponcho, Südwester über dem Helm, Pizza in der Hand | squeak .4 |
| 1 'Dann' | 1,15 | e6_linde_l_halb | DU und Matti in Socken und Stiefeln vor der Lücke. Ole guckt, kein Muskel. Halten .4 |  |
| 2 | 2,28 | e6_linde_l_ole | Ole freut sich ehrlich. Halten .4 |  |
| 3 | 2,65 | e6_linde_l_halb | Matti hält die Karte hoch, misst neun Zentimeter ab. Ole beugt sich vor | paper .3 |
| 4 | 3,50 | e6_linde_l_ole | Ole rechnet mit geschlossenen Augen, Finger am Lenker |  |
| 5 | 1,81 | e6_linde_l_halb | Matti, sachlich wie ein Kunde |  |
| 6 | 1,58 | e6_linde_l_ole | Ole ist nicht beleidigt, es ist eine Zahl. Halten .4 | tick .3 |
| 7 | 2,11 | e6_land_n_tot | Nasse Landstraße, winziges Dreirad mit einem Licht quert die ganze Breite | `mood ruhig`, engine .4, drip .4 |
| 7 'Ihr' | 2,01 | e6_dreirad_n_zwei | Laderaum: DU und Matti zwischen roten Warmhaltetaschen, kleine Lampe schaukelt |  |
| 8 | 2,60 | e6_dreirad_n_nah | DU redet leise, Matti schaut geradeaus |  |
| 9 | 3,36 | e6_dreirad_n_nah | Matti näher (cam 1.15). Kein Vorwurf, eine Feststellung. Halten 1.0, noblink | `mood traurig` |
| 10 | 3,38 | e6_zimmer_m5_tuer | Rückblick, genau die Einstellung aus Kapitel 3: 5:30, DU in der Tür |  |
| 10 'und' | 2,25 | e6_zimmer_m5_tuer | Der Lichtspalt wird schmal. Diesmal bleibt die Kamera im dunklen Zimmer. Halten .5 | creak .3 |
| 11 | 1,82 | e6_zimmer_m6_fen | Rückblick 6:00: Matti am Fenster, leere Straße |  |
| 11 'Eine' | 2,19 | e6_zimmer_m6_fen | Näher (cam 1.2) auf die Straße: das helle Rechteck, wo der Laster stand. Halten .6 |  |
| 12 | 2,00 | e6_dreirad_n_zwei | Große 5:30 links, große 6:00 rechts, dazwischen eine Handbreit und DU | tick .4 |
| 12 'fehlt' | 2,41 | e6_dreirad_n_nah | DU begreift es. Matti schaut weiter geradeaus. Halten 1.0, noblink |  |
| 13 | 1,84 | e6_dreirad_n_nah | DU sieht Matti an. Halten .5 | `mood gross` |
| 14 | 2,58 | e6_dreirad_n_zwei | Matti holt drei Wecker aus dem Rucksack, klick, klick | click .5, click .5 |
| 14 'Den' | 2,29 | e6_dreirad_n_nah | Er stellt den dritten, sehr genau | tick .4 |
| 15 | 1,27 | e6_dreirad_n_nah | Matti. Halten .4 |  |
| 16 | 1,50 | e6_dreirad_n_zwei | Matti legt sich zurecht, Karte als Decke | paper .3 |
| 17 | 2,36 | e6_dreirad_n_nah | DU zeigt es auf der Karte, vier kleine Finger, dann die Tasse | `mood ruhig` |
| 18 | 1,58 | e6_land_n_tot | Dreirad legt sich in die dritte Kurve | engine .3, drip .3 |
| 18 'auf' | 1,06 | e6_dreirad_n_nah | Matti schläft auf DUs Arm, Mund offen, Faust neben dem Ohr |  |
| 18 'Den' | 3,22 | e6_dreirad_n_zwei | DU will sich an der Nase kratzen und lässt es. Halten .5 | drip .3 |

#### 22 ausfahrt (73,40 s, 33 Einstellungen, 9 Fahrten)

Samstag, 5:29 bis 5:36 Uhr. Raststätte, Morgendämmerung, trocken.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 1,94 | e6_rast_d_liefer | Große 5:29. Dreirad knattert an die Hintereinfahrt, Pförtnerfenster dunkel | `mood spannung`, engine .4 |
| 1 'An' | 3,17 | e6_rast_d_liefer | Näher (cam 1.2): Schild NUR FÜR LIEFERANTEN, Schranke davor | squeak .4 |
| 1 'Ole' | 1,45 | e6_rast_d_liefer | Ole hält die Pizza hoch wie einen Dienstausweis |  |
| 2 | 1,07 | e6_rast_d_liefer | Ole näher (cam 1.15). Halten .4. Schranke geht auf |  |
| 3 | 2,31 | e6_rast_d_bord | DU setzt sich mit dem schlafenden Matti auf den Bordstein |  |
| 3 'Vor' | 2,83 | e6_rast_d_weit | Von oben: dreiundsiebzig gleiche Laster in Schlange, die Tasse leuchtet | rumble .3 |
| 3 'Einer' | 1,71 | e6_rast_d_reihe | Laster von vorn, dahinter noch einer, dahinter noch einer |  |
| 4 | 1,20 | e6_rast_d_uhr | Uhr in der Tasse, große 5:30 | tick .6 |
| 4 'Heute' | 1,86 | e6_rast_d_schranke | Schranke geht hoch, ohne zu zögern. Der Mann mit dem Schraubenzieher guckt fast enttäuscht | creak .5 |
| 5 | 3,38 | e6_rast_d_gesicht | SCHLÄFT-SO-SCHÖN-BILD, genau wie Kapitel 3: Mund ein wenig offen, Faust neben dem Ohr | `mood ruhig` |
| 5 'Faust' | 1,81 | e6_rast_d_gesicht | Dasselbe Bild näher (cam 1.2), dieselbe Stelle |  |
| 5 'Er' | 2,65 | e6_rast_d_profil | DU hat die Hand schon halb an Mattis Schulter und schaut ihn an. Halten 1.2, noblink | engine .3 |
| 6 | 1,83 | e6_rast_d_profil | DU weckt ihn. Ganz sanft. Halten .5 |  |
| 7 | 1,79 | e6_rast_d_gesicht | DU, nah an Mattis Ohr. Matti macht die Augen auf. Halten .8 | `mood spannung` |
| 8 | 1,94 | e6_rast_d_uhr | Mattis Blick: Uhr in der Tasse | tick .5 |
| 9 | 1,79 | e6_rast_d_gesicht | Matti begreift, dass er rechtzeitig wach ist. Halten .5 |  |
| 10 | 3,57 | e6_rast_d_bord | Matti steht in Stiefeln am Bordstein, Faust hoch, zieht |  |
| 10 'Der' | 1,47 | e6_rast_d_reihe | Erster Laster kommt und hupt | horn .8 |
| 10 'Der' 2 | 1,55 | e6_rast_d_bord | Zweiter hupt, Zähler links oben 2 | horn .7 |
| 10 'Zehn' | 0,83 | e6_rast_d_reihe | Zähler 10, Laster um Laster im Schritttempo | horn .5 |
| 10 'Zwanzig' | 1,17 | e6_rast_d_bord | Zähler 20, der Arm geht langsamer hoch | horn .5 |
| 10 'Keiner' | 3,02 | e6_rast_d_gesicht | Matti sucht jedes Führerhaus ab, der Arm sinkt |  |
| 10 'Du' | 2,39 | e6_rast_d_profil | DU stellt sich neben ihn und zieht mit | horn .4 |
| 11 | 1,66 | e6_rast_d_reihe | Zähler 21. Er hupt und fährt vorbei. Halten .6 | horn .7 |
| 12 | 3,00 | e6_rast_d_bord | Der nächste kommt. Zähler 22. Nichts. Beide Arme sind oben. Halten .9 | `mood keine`, engine .4 |
| 13 | 3,59 | e6_rast_d_reihe | Der Laster wird langsamer, noch langsamer, steht. Halten 1.0 | brake .7, hiss .6 |
| 14 | 3,04 | e6_rast_d_papa | Fahrertür offen, Papa auf dem Asphalt, orange Weste, Socken | door .4 |
| 14 'Wie' | 1,07 | e6_rast_d_papa | Tiefer (cam auf die Füße): Papas Socken, gegenüber DUs Socken. Halten .5 |  |
| 15 | 2,31 | e6_rast_d_profil | Matti zieht noch einmal. Langsam. Halten .6 |  |
| 16 | 3,32 | e6_rast_d_papa | Papa geht in die Hocke, bis die Köpfe gleich hoch sind | `mood gross` |
| 17 | 2,14 | e6_rast_d_papa | Papa, leise, dann hält er Matti fest. Halten 1.4, noblink |  |
| 18 | 2,74 | e6_rast_d_profil | Es klingelt im Rucksack | bell .5 |
| 18 'Er' | 3,80 | e6_rast_d_papa | Matti greift mit einer Hand nach hinten und stellt ihn aus, die andere bleibt an Papas Weste. DU steht dabei, Papa zieht ihn dazu | click .4 |

#### 23 lage (84,36 s, 44 Einstellungen, 18 Fahrten)

Samstag, 5:45 Uhr bis 22:00 Uhr. Raststätte, Sonnenaufgang.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 3,00 | e6_rast_d_weit | Papas Laster steht, dahinter hupt die ganze Schlange | `mood froehlich`, horn .7, horn .5 |
| 1 'Matti' | 1,87 | e6_rast_d_bord | Matti antwortet jedem, Faust runter, nächster | horn .4 |
| 2 | 1,71 | e6_rast_d_profil | Zähler 51. Matti schüttelt den Arm aus. Halten .3 |  |
| 3 | 1,14 | e6_rast_d_papa | Papa sieht sich um, zählt: eins, zwei. Es fehlt jemand |  |
| 4 | 2,94 | e6_rast_d_uhr | Uhr in der Tasse, große 5:59 | tick .6 |
| 5 | 1,44 | e6_rast_d_papa | Matti nimmt Papa an der Hand und zieht ihn zwei Schritte zurück. Halten .4 | tick .5 |
| 6 | 1,38 | e6_rast_h_tot | RUMS, erste Sonne: Das Haus steht genau vor dem Laster. Staub. Halten .5 | bigthud 1, rumble .5 |
| 7 | 3,37 | e6_rast_h_halb | Von links Papas Stoßstange, dann Hauswand, rechts die Schranke, alles auf Lücke |  |
| 8 | 1,22 | e6_rast_h_stoss | Matti misst zwischen Stoßstange und Hauswand. Halten .4 |  |
| 9 | 1,74 | e6_rast_h_stoss | Papa schaut am Haus hoch, Hände in den Hüften. Halten .3 |  |
| 10 | 3,44 | e6_rast_h_tuern | Tür fliegt auf, Mama im Mantel, Stift schief im Haar | door .8 |
| 10 'Seit' | 1,36 | e6_rast_h_tuer | Mama steht einen Moment auf der Schwelle |  |
| 10 'Sie' | 2,08 | e6_rast_h_tuer | Sie packt DU, sie packt Matti, alle in einen Arm | `mood gross` |
| 10 'und' | 1,91 | e6_rast_h_tuern | Über ihre Schulter: Papa in Socken. Halten .6 |  |
| 11 | 1,37 | e6_rast_h_tuer | Mama dreht um und geht ins Haus. Papa bleibt stehen, Arme halb offen. Halten .3 |  |
| 12 | 1,48 | e6_flur_a_schuhe | Mamas Hand nimmt die karierten Hausschuhe aus dem Flur |  |
| 12 'stellt' | 1,66 | e6_rast_h_tuer | Sie stellt sie ihm auf den Asphalt | tock .4 |
| 12 'rückt' | 1,82 | e6_rast_h_boden | Nah: Hausschuhe auf Asphalt, zwei Finger rücken sie gerade, Papas Socken davor. Halten .8 |  |
| 13 | 3,68 | e6_rast_h_tuern | Ole steht neben der offenen Tür und drückt trotzdem die Klingel | `mood froehlich`, ding .7 |
| 14 | 1,56 | e6_rast_h_tuern | Ole im Regenponcho in der Sonne, Pizza auf der Hand. Halten .4, noblink |  |
| 15 | 1,15 | e6_rast_h_tuer | Mama prüft den Karton mit dem Handrücken |  |
| 16 | 1,13 | e6_rast_h_tuern | Ole zeigt mit dem Daumen auf einen Motorblock hinter ihm. Halten .4 | hiss .3 |
| 17 | 2,15 | e6_rast_h_stufe | Fünf auf der Stufe, jeder ein Stück, Papa in Hausschuhen in der Mitte | munch .4 |
| 18 | 3,37 | e6_rast_h_stufe | Papa, zur Pizza gesagt, nicht zu den anderen. Halten .7 | `mood ruhig` |
| 19 | 1,81 | e6_rast_h_stufe | Matti rückt ein Stück an Papa heran |  |
| 19 'Mit' | 2,34 | e6_rast_h_stufe | Näher (cam 1.2): Daumen und Zeigefinger, fast zu. Halten .7, noblink |  |
| 20 | 3,83 | e6_rast_h_halb | Uhr neun. Papa mit Mamas Handy, geht vor dem Laster auf und ab | `mood gemuetlich` |
| 21 | 2,75 | e6_rast_h_stoss | Papa klopft beim Reden an die Hauswand, die Lücke ist zu | knock .4 |
| 22 | 1,40 | e6_rast_h_stoss | Papa hört sich selbst zu. Halten .7 |  |
| 23 | 1,71 | e6_rast_h_stoss | Papa, jetzt richtig verhandelnd. Halten .3 |  |
| 24 | 1,28 | e6_rast_h_stufe | Papa legt auf und nimmt sich noch ein Stück | click .3 |
| 24 'An' | 3,03 | e6_rast_h_liefer | Ole mit Warnweste und Kelle winkt Laster unter dem kleinen Schild hinaus | engine .5 |
| 25 | 1,63 | e6_rast_h_liefer | Ole fragt den Fahrer streng. Halten .3 |  |
| 26 | 1,41 | e6_rast_h_liefer | Nächster, derselbe Zettel, dieselbe Frage | engine .4 |
| 26 'Nur' | 1,40 | e6_rast_h_stufe | Papa auf der Stufe hält seinen Ausweis schon bereit. Keiner fragt ihn. Halten .4 |  |
| 27 | 1,11 | e6_rast_h_stufe | Papa, beiläufig, Blick auf die Schranke |  |
| 28 | 0,88 | e6_rast_h_tuern | Mama in der Tür |  |
| 29 | 1,79 | e6_rast_h_stufe | Papa stellt die Hausschuhe nebeneinander. Halten .4 |  |
| 30 | 2,35 | e6_flur_a_tot | Große 21:59. Papa zählt mit den Händen auf dem Rücken, wie in Kapitel 2 | `mood ruhig`, tick .4 |
| 30 'Vier' | 0,83 | e6_flur_a_schuhe | Vier Paar, Finger tippt sie an | tock .4, tock .4 |
| 30 'Sogar' | 1,77 | e6_flur_a_schuhe | Rote Gummistiefel. Daneben Mattis nackte Füße. Halten .3 | tock .4 |
| 31 | 1,57 | e6_flur_a_tuer | Papa mit der Hand am Schlüssel |  |
| 32 | 1,84 | e6_flur_a_treppe | Mama auf der Treppe, zieht den Stift aus dem Haar. Halten .6, noblink |  |
| 33 | 1,67 | e6_flur_a_schloss | KLACK-Einstellung, große 22:00, Papas Hand am Schlüssel. Halten .7 | click 1, thud .4 |

#### 24 epilog (44,73 s, 21 Einstellungen, 14 Fahrten)

Sonntag, Montag, der Sonntag darauf. Sonnig.

| ab | s | Fahrt | Bild, Spiel, Pointe | Ton |
|---|---|---|---|---|
| 1 | 2,74 | e6_linde_m_tot | Regelbild Lindenstraße, Wäsche auf dem Dach, Deckenzipfel. Papa sucht mit der Hand über den Augen seinen Laster | `mood froehlich`, chirp .4 |
| 1 'Papa' | 1,38 | e6_linde_m_halb | Papa guckt hinter die Mülltonne. Frau Becker nickt ihrer Decke zu |  |
| 2 | 1,81 | e6_linde_m_tuern | Mama aus der Tür, mit Kaffee. Halten .3 | sip .3 |
| 3 | 2,46 | klasse_n1 | Große 8:00. Zähler-Schild SCHULE 0 km. DU sitzt kerzengerade, allein, die anderen fehlen noch | `mood gemuetlich`, tick .4 |
| 4 | 1,76 | klasse_e2t2 | Frau Stoll, Formular, die Hand zittert ein bisschen. Halten .4 | click .5 |
| 5 | 3,62 | e6_linde_m_halb | Papas kleiner Kieslaster fährt links raus und kommt rechts wieder rein | engine .4 |
| 5 'Matti' | 1,96 | e6_zimmer_ma_bett | Matti im Bett denkt so fest an sein Bett, dass eine Denkblase mit Bett darüber hängt |  |
| 5 'Meistens' | 1,02 | e6_zimmer_ma_karte | Der Holzlaster steht auf dem Kreisverkehr. Halten .3 |  |
| 6 | 2,57 | e6_kreisel_t_tot | Regelbild Kreisverkehr. Neben dem Beet eure alte Mülltonne mit Schild KUNST und Scheinwerfer | `mood froehlich`, bigthud .5 |
| 6 'Matti' | 2,14 | e6_kreisel_t_mfen | Matti zeigt von oben mit dem ganzen Arm die Ausfahrt. Das Pferd zeigt mit |  |
| 7 | 1,66 | e6_kreisel_t_halb | Das rote Auto kommt von links | engine .5 |
| 8 | 2,49 | e6_kreisel_t_quer | Schiedsrichter im Seitenfenster, fährt weiter |  |
| 9 | 1,07 | e6_kreisel_t_kfen | Mama wartet mit dem Ball unter dem Arm, eine Suppennudel klebt daran |  |
| 10 | 1,58 | e6_kreisel_t_kfen | Mama ruft genau in seinem Ton von damals. Halten .5 |  |
| 11 | 3,34 | e6_kreisel_t_tuer | Papa verschlafen in der Tür, Schlafanzug, Hausschuhe, Haare auf einer Seite platt | door .4 |
| 11 'Hausschuhen' | 0,89 | e6_kreisel_t_raus | Über Papas Schulter: Autos fahren vorbei, er winkt einem Lastwagen fachmännisch zu | horn .4 |
| 11 'Er' | 2,13 | e6_kreisel_t_tuer | Papa gähnt lange. Hinter ihm im Flur vier Paar Schuhe |  |
| 12 | 2,16 | e6_kreisel_t_tuer | Papa, zerknautscht. Halten .3 |  |
| 13 | 3,64 | e6_kreisel_t_tuer | Matti kommt ihm mit Schale und Packung entgegen, DU schaut vom Küchenfenster zu | munch .3 |
| 14 | 1,11 | e6_kreisel_t_tuer | Näher (cam 1.2): Matti sieht zu Papa hoch, nett gemeint. Papa sieht zu DU. DU sieht in die Schüssel. Halten 1.0, noblink | `mood ende` |
| 14 'geschlafen' | 3,19 | e6_kreisel_t_tot | Regelbild, die Autos fahren. Auf der Stufe zwei Kleine und ein Großer mit einer Schale. Halten bis zum Schluss | engine .3 |

## 5. Hinweise und Fallen (aus den Folgen 3 und 4)

**Abstände und Bildaufbau**
- Person von 1,7 m: nah 2,0 bis 2,3 m Kameraabstand, halbnah 2,8 bis 3,2 (zwei Leute je 0,65 neben der Mitte), ganz 4 bis 5, Totale ab 6. Der Kopf ist fast halb so hoch wie der Körper, also Luft nach oben lassen.
- Matti ist 1,16 m groß: Kamera auf 0,9 bis 1,0 m, sonst sieht man nur Haare. Neben Papa entweder Hocke oder tiefe Kamera.
- Über die Schulter: vordere Figur 1,7 m vor der Kamera und 0,95 zur Seite, hintere 2,4 m und 0,4 zur anderen Seite. `H.vor(k, abstand, rechts, u)` stellt relativ zur Kamera, wenn kein Anker passt.
- Figuren sind flache Tafeln: Kamera höchstens etwa 35 Grad von oben. In `t_dach` am Strand ist das ausgereizt, in `t_spur` steht deshalb niemand.
- Höchstens ein Viertel der Einstellungen zeigt ein Gesicht frontal. Regel: Blickwinkel 20 bis 60 Grad neben der Kamera, frontal nur beim Regelbild und bei einer Pointe.

**Kamera**
- Rund zwei Fünftel der Einstellungen stehen: `k.weg(.5)`. Der Rest läuft gleichmäßig `'lin'` über den Schnitt hinaus, nie im Bild anhalten.
- Pointe: Kamera steht, `noblink`, Haltezeit wie im Plan.
- Der erste Schuss eines Kapitels beginnt am Kapitelstart, nicht am Wort. Harter Schnitt, Blende nur zum Rückblick.
- Zwei Einstellungen müssen mehr als 0,2 s auseinanderliegen, sonst bricht `check` ab. Ein Wort wird nur in der genannten Zeile gesucht, ohne Rücksicht auf Groß und Klein, und nach Wortanfang: `'Ein'` trifft auch „einmal“. Dann `'=Ein'`.

**Figuren**
- `arms:'palm'` verdeckt im Profil das eigene Gesicht, dafür `H.BITTE` nehmen. Dasselbe gilt für `phone` in der Halbseite: Handy tiefer halten.
- Hände mit Gegenstand fest auf L oder R legen (`hold`), sonst springt er beim Wenden.
- Armschlüssel mindestens 0,4 s auseinander, eine Haltung mindestens 1 s. `ruhig:true` ist Standard.
- `zu` bekommt einen Weltpunkt, keine andere Figur.
- Sitzen immer mit `H.sitzt(k, name, 'anker', blick)`: Auf `stufe1` bis `stufe5` vor der Haustür setzt es die Tafel vor die Podestkante (Füße auf dem Boden), auf `dach1` bis `dach28` die Füße auf die Schräge. Nicht mit `A` und dem Anker nachbauen, sonst stecken die Beine im Stein oder die Figur fehlt.
- `t_dach` am Strand: nur die hintere Reihe `dach15` bis `dach28` ist zu sehen, und sie verdeckt Matti am Wasser. Dort `dach23` bis `dach25` frei lassen, DU auf `dach22`: Matti steht dann in der Lücke neben DU.
- `kueche`, `mattifenster`, `dufenster` immer als Ankername übergeben, nicht als Zahlen: Nur dann blitzen die Sohlen nicht durch die Hauswand.
- Sitzen: `legs:'sit'` und die Sitzhöhe aus den Ankern über `H.sitz()`. Füße in Skischuhen stehen beim Sitzen nach oben.
- Sprecher im Bild: `voice` in `cast.js` muss dem Namen im Zeitplan gleichen (DU, MATTI, MAMA, PAPA, OLE, JULE, STOLL, SCHIRI, BECKER). Zwei Figuren mit derselben `voice` dürfen nicht gleichzeitig im Bild sein, sonst reden beide. Wer schweigen soll, obwohl seine Stimme gerade läuft (Rückblick, Handy), bekommt `talk:false`.
- Papa spricht in Kap. 6, 12 und 16 bis 19 oft aus dem Handy: Er ist dann nicht zu sehen, das Handy leuchtet im Takt.

**Ton**
- Null bis drei Geräusche je Einstellung, ein bis drei Stimmungen je Kapitel. Hupen in Kap. 10 und 22 nicht durchgehend, sondern auf die Laster legen. Nach Klack in Kap. 16 und 20 ist nichts zu hören.
- Kein Geräusch, das der Sprecher gerade sagt, wenn beides gleichzeitig läge. Bei Klack und Rums kommt es genau auf das Wort.

**Rechnen**
- Fahrten einer Zeile im Befehl zusammen lassen: Licht, Türen und Fensterblick hängen von der Gruppe ab.
- Nacht über Licht der Ansicht und `tint`, nicht über eine schwarze Fläche darüber.
- Kästen mit offenen Fenstern brauchen einen dunkel-warmen Raum dahinter, sonst sieht man durch das Haus.

**Fakten, die im Bild stimmen müssen**
1. Kap. 1, 7, 14: Reifenabdruck eine Handbreit vor der Wand, Spuren führen weg.
2. Kap. 6: Ladekabel und Hausschuhe in **einem** Bild. Papas Satz über das Pferd bleibt ohne Bild vom Pferd.
3. Kap. 10: Der Mann kniet schon an der Schranke, als Mama vorbeigeht. Es fahren genau 72 Laster, Platz 73 ist euer Haus.
4. Kap. 11: Das Fenster bleibt schwarz, bis Matti schläft. Rums kommt erst danach.
5. Kap. 12: Die Robbe sitzt von Anfang an da. Kein Reifenabdruck auf dem Eis.
6. Kap. 13: Strandkörbe in Folie, keiner benutzt sie.
7. Kap. 9 bis 15: DU glaubt an seine Lenkung. Ihn nie als Angeber zeigen, er meint es ernst.
8. Kap. 17: Karte und Hook zeigen dieselbe Kamera, einmal Laster, einmal Haus.
9. Kap. 21: Der Rückblick benutzt die Einstellungen aus Kap. 3, unverändert.
10. Kap. 22: 21 Laster hupen, der 22. nicht. Kein Regen mehr, die Kinder bleiben auf dem Bordstein. Kap. 23: 51 Laster dahinter, zusammen 73.
11. Kap. 23: Nur Papa bekommt von Ole keine Frage. Papas Laster bleibt beim Abendklack an der Raststätte, deshalb sucht er ihn in Kap. 24.
12. Kap. 24: Ball mit Suppennudel, alte Mülltonne mit Scheinwerfer und Schild KUNST. Der letzte Satz gehört Papas Gesicht und DUs Blick in die Schüssel, kein Lachen.

## 6. Fahrten-Befehle je Teil

Alles aus `was-waere-wenn/` starten. Was unter `build/fahrten/` schon liegt, nicht neu rechnen, also vorher nachsehen, ob ein anderer Teil dieselbe Zeile schon gerechnet hat. Die zwei Sperren `ww-schwer1` und `ww-schwer2` gelten für alle. Lange Zeilen im Hintergrund laufen lassen.

### Entwurf

**Teil A**

```
flock /tmp/ww-schwer1 python3 sets/e6_eis.py --view t --fahrt t_tot
flock /tmp/ww-schwer1 python3 sets/e6_flur.py --view a --fahrt a_schloss,a_schuhe,a_tot,a_treppe,a_tuer
flock /tmp/ww-schwer1 python3 sets/e6_klasse.py --view a --fahrt a_du,a_tuer
flock /tmp/ww-schwer1 python3 sets/e6_kreisel.py --view n --fahrt n_halb,n_tot
flock /tmp/ww-schwer1 python3 sets/e6_kreisel.py --view t --fahrt t_boden,t_halb,t_kfen,t_kfenz,t_mfen,t_quer,t_raus,t_spur,t_tot,t_tuer
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view kn --fahrt kn_fen
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view kr --fahrt kr_fen
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view sw --fahrt sw_fen,sw_tisch,sw_tischg
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view tg --fahrt tg_tisch,tg_tischg
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view l --fahrt l_halb,l_matte,l_ole,l_tot,l_weit
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view n --fahrt n_tot
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view t --fahrt t_klingel,t_tot
flock /tmp/ww-schwer1 python3 sets/e6_stadion.py --view m --fahrt m_tot
flock /tmp/ww-schwer1 python3 sets/e6_strand.py --view t --fahrt t_tot
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view m5 --fahrt m5_bett,m5_tuer
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view m6 --fahrt m6_fen,m6_tuer
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view ma --fahrt ma_bett,ma_karte,ma_tuer
flock /tmp/ww-schwer1 python3 sets/klasse.py --view a --fahrt e2t2,n1
flock /tmp/ww-schwer1 python3 sets/klasse.py --view b --fahrt n3
```

**Teil B**

```
flock /tmp/ww-schwer2 python3 sets/e6_eis.py --view t --fahrt t_halb,t_rinne,t_tot,t_tuer
flock /tmp/ww-schwer2 python3 sets/e6_flur.py --view a --fahrt a_schloss
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view ei --fahrt ei_fen
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view me --fahrt me_fen
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view sf --fahrt sf_herd
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view st --fahrt st_fen
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view sw --fahrt sw_fen,sw_tisch,sw_tischg
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view ta --fahrt ta_fen
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view tg --fahrt tg_tisch,tg_tischg
flock /tmp/ww-schwer2 python3 sets/e6_rast.py --view p --fahrt p_tot,p_weit
flock /tmp/ww-schwer2 python3 sets/e6_rast.py --view s --fahrt s_bord,s_gesicht,s_reihe,s_schranke
flock /tmp/ww-schwer2 python3 sets/e6_stadion.py --view a --fahrt a_halb,a_kfen,a_kfenz,a_tafel,a_tot,a_tuer,a_tuerz,a_weit
flock /tmp/ww-schwer2 python3 sets/e6_stadion.py --view m --fahrt m_halb,m_spur,m_tot,m_weit
flock /tmp/ww-schwer2 python3 sets/e6_stadion.py --view o --fahrt o_tot,o_weit
flock /tmp/ww-schwer2 python3 sets/e6_strand.py --view t --fahrt t_dachv,t_halb,t_kfen,t_tot
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view da --fahrt da_bett,da_tuer
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view ma --fahrt ma_bett
flock /tmp/ww-schwer2 python3 sets/klasse.py --view a --fahrt e2t2,n1
flock /tmp/ww-schwer2 python3 sets/klasse.py --view b --fahrt n3
```

**Teil C**

```
flock /tmp/ww-schwer1 python3 sets/e6_bahnhof.py --view n --fahrt n_nah,n_prof,n_tot
flock /tmp/ww-schwer1 python3 sets/e6_flur.py --view a --fahrt a_schloss,a_treppe
flock /tmp/ww-schwer1 python3 sets/e6_flur.py --view o --fahrt o_tuer
flock /tmp/ww-schwer1 python3 sets/e6_kreisel.py --view o --fahrt o_nah,o_tot
flock /tmp/ww-schwer1 python3 sets/e6_kreisel.py --view t --fahrt t_mfen,t_spur,t_tot
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view bm --fahrt bm_fen
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view tg --fahrt tg_tisch,tg_tischg
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view l --fahrt l_matte,l_tot
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view m --fahrt m_tot,m_tuer,m_tuerz,m_tuern,m_tuernz
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view n --fahrt n_tuer,n_weit,n_fern
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view w --fahrt w_becker,w_matte,w_nah,w_tot
flock /tmp/ww-schwer1 python3 sets/e6_rast.py --view d --fahrt d_papa,d_uhr
flock /tmp/ww-schwer1 python3 sets/e6_strand.py --view t --fahrt t_dach,t_dachv,t_sand,t_sandg,t_tot,t_wasser
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view da --fahrt da_bett
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view ma --fahrt ma_bett,ma_gegen,ma_karte,ma_tuer
flock /tmp/ww-schwer1 python3 sets/garten.py --view a --fahrt f1,p2,p4
```

**Teil D**

```
flock /tmp/ww-schwer2 python3 sets/e6_dreirad.py --view n --fahrt n_nah,n_zwei
flock /tmp/ww-schwer2 python3 sets/e6_flur.py --view a --fahrt a_schloss,a_schuhe,a_tot,a_treppe,a_tuer
flock /tmp/ww-schwer2 python3 sets/e6_kreisel.py --view t --fahrt t_halb,t_kfen,t_mfen,t_quer,t_raus,t_tot,t_tuer
flock /tmp/ww-schwer2 python3 sets/e6_land.py --view n --fahrt n_tot
flock /tmp/ww-schwer2 python3 sets/e6_linde.py --view l --fahrt l_halb,l_ole,l_weit
flock /tmp/ww-schwer2 python3 sets/e6_linde.py --view m --fahrt m_halb,m_tot,m_tuern
flock /tmp/ww-schwer2 python3 sets/e6_rast.py --view d --fahrt d_bord,d_gesicht,d_liefer,d_papa,d_profil,d_reihe,d_schranke,d_uhr,d_weit
flock /tmp/ww-schwer2 python3 sets/e6_rast.py --view h --fahrt h_boden,h_halb,h_liefer,h_stoss,h_stufe,h_tot,h_tuer,h_tuern
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view m5 --fahrt m5_tuer
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view m6 --fahrt m6_fen
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view ma --fahrt ma_bett,ma_karte
flock /tmp/ww-schwer2 python3 sets/klasse.py --view a --fahrt e2t2,n1
```

### Endgültig (`--final`)

Erst wenn die Leitung die Entwürfe freigegeben hat.

**Teil A**

```
flock /tmp/ww-schwer1 python3 sets/e6_eis.py --view t --fahrt t_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_flur.py --view a --fahrt a_schloss,a_schuhe,a_tot,a_treppe,a_tuer --final
flock /tmp/ww-schwer1 python3 sets/e6_klasse.py --view a --fahrt a_du,a_tuer --final
flock /tmp/ww-schwer1 python3 sets/e6_kreisel.py --view n --fahrt n_halb,n_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_kreisel.py --view t --fahrt t_boden,t_halb,t_kfen,t_kfenz,t_mfen,t_quer,t_raus,t_spur,t_tot,t_tuer --final
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view kn --fahrt kn_fen --final
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view kr --fahrt kr_fen --final
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view sw --fahrt sw_fen,sw_tisch,sw_tischg --final
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view tg --fahrt tg_tisch,tg_tischg --final
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view l --fahrt l_halb,l_matte,l_ole,l_tot,l_weit --final
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view n --fahrt n_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view t --fahrt t_klingel,t_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_stadion.py --view m --fahrt m_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_strand.py --view t --fahrt t_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view m5 --fahrt m5_bett,m5_tuer --final
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view m6 --fahrt m6_fen,m6_tuer --final
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view ma --fahrt ma_bett,ma_karte,ma_tuer --final
flock /tmp/ww-schwer1 python3 sets/klasse.py --view a --fahrt e2t2,n1 --final
flock /tmp/ww-schwer1 python3 sets/klasse.py --view b --fahrt n3 --final
```

**Teil B**

```
flock /tmp/ww-schwer2 python3 sets/e6_eis.py --view t --fahrt t_halb,t_rinne,t_tot,t_tuer --final
flock /tmp/ww-schwer2 python3 sets/e6_flur.py --view a --fahrt a_schloss --final
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view ei --fahrt ei_fen --final
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view me --fahrt me_fen --final
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view sf --fahrt sf_herd --final
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view st --fahrt st_fen --final
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view sw --fahrt sw_fen,sw_tisch,sw_tischg --final
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view ta --fahrt ta_fen --final
flock /tmp/ww-schwer2 python3 sets/e6_kueche.py --view tg --fahrt tg_tisch,tg_tischg --final
flock /tmp/ww-schwer2 python3 sets/e6_rast.py --view p --fahrt p_tot,p_weit --final
flock /tmp/ww-schwer2 python3 sets/e6_rast.py --view s --fahrt s_bord,s_gesicht,s_reihe,s_schranke --final
flock /tmp/ww-schwer2 python3 sets/e6_stadion.py --view a --fahrt a_halb,a_kfen,a_kfenz,a_tafel,a_tot,a_tuer,a_tuerz,a_weit --final
flock /tmp/ww-schwer2 python3 sets/e6_stadion.py --view m --fahrt m_halb,m_spur,m_tot,m_weit --final
flock /tmp/ww-schwer2 python3 sets/e6_stadion.py --view o --fahrt o_tot,o_weit --final
flock /tmp/ww-schwer2 python3 sets/e6_strand.py --view t --fahrt t_dachv,t_halb,t_kfen,t_tot --final
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view da --fahrt da_bett,da_tuer --final
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view ma --fahrt ma_bett --final
flock /tmp/ww-schwer2 python3 sets/klasse.py --view a --fahrt e2t2,n1 --final
flock /tmp/ww-schwer2 python3 sets/klasse.py --view b --fahrt n3 --final
```

**Teil C**

```
flock /tmp/ww-schwer1 python3 sets/e6_bahnhof.py --view n --fahrt n_nah,n_prof,n_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_flur.py --view a --fahrt a_schloss,a_treppe --final
flock /tmp/ww-schwer1 python3 sets/e6_flur.py --view o --fahrt o_tuer --final
flock /tmp/ww-schwer1 python3 sets/e6_kreisel.py --view o --fahrt o_nah,o_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_kreisel.py --view t --fahrt t_mfen,t_spur,t_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view bm --fahrt bm_fen --final
flock /tmp/ww-schwer1 python3 sets/e6_kueche.py --view tg --fahrt tg_tisch,tg_tischg --final
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view l --fahrt l_matte,l_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view m --fahrt m_tot,m_tuer,m_tuerz,m_tuern,m_tuernz --final
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view n --fahrt n_tuer,n_weit,n_fern --final
flock /tmp/ww-schwer1 python3 sets/e6_linde.py --view w --fahrt w_becker,w_matte,w_nah,w_tot --final
flock /tmp/ww-schwer1 python3 sets/e6_rast.py --view d --fahrt d_papa,d_uhr --final
flock /tmp/ww-schwer1 python3 sets/e6_strand.py --view t --fahrt t_dach,t_dachv,t_sand,t_sandg,t_tot,t_wasser --final
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view da --fahrt da_bett --final
flock /tmp/ww-schwer1 python3 sets/e6_zimmer.py --view ma --fahrt ma_bett,ma_gegen,ma_karte,ma_tuer --final
flock /tmp/ww-schwer1 python3 sets/garten.py --view a --fahrt f1,p2,p4 --final
```

**Teil D**

```
flock /tmp/ww-schwer2 python3 sets/e6_dreirad.py --view n --fahrt n_nah,n_zwei --final
flock /tmp/ww-schwer2 python3 sets/e6_flur.py --view a --fahrt a_schloss,a_schuhe,a_tot,a_treppe,a_tuer --final
flock /tmp/ww-schwer2 python3 sets/e6_kreisel.py --view t --fahrt t_halb,t_kfen,t_mfen,t_quer,t_raus,t_tot,t_tuer --final
flock /tmp/ww-schwer2 python3 sets/e6_land.py --view n --fahrt n_tot --final
flock /tmp/ww-schwer2 python3 sets/e6_linde.py --view l --fahrt l_halb,l_ole,l_weit --final
flock /tmp/ww-schwer2 python3 sets/e6_linde.py --view m --fahrt m_halb,m_tot,m_tuern --final
flock /tmp/ww-schwer2 python3 sets/e6_rast.py --view d --fahrt d_bord,d_gesicht,d_liefer,d_papa,d_profil,d_reihe,d_schranke,d_uhr,d_weit --final
flock /tmp/ww-schwer2 python3 sets/e6_rast.py --view h --fahrt h_boden,h_halb,h_liefer,h_stoss,h_stufe,h_tot,h_tuer,h_tuern --final
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view m5 --fahrt m5_tuer --final
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view m6 --fahrt m6_fen --final
flock /tmp/ww-schwer2 python3 sets/e6_zimmer.py --view ma --fahrt ma_bett,ma_karte --final
flock /tmp/ww-schwer2 python3 sets/klasse.py --view a --fahrt e2t2,n1 --final
```

### Danach je Kapitel

```
mkdir -p build/ep06-haus-zieht-um && cp ep06-haus-zieht-um/timeline.json build/ep06-haus-zieht-um/
V2=1 node engine/cli.js check ep06-haus-zieht-um <kapitel>
V2=1 flock /tmp/ww-schwer1 node engine/cli.js sheet ep06-haus-zieht-um <kapitel>
```

Den Bogen ganz ansehen: Köpfe im Bild, Füße auf dem Boden, Regelbild deckungsgleich, Uhrzeiten richtig, Schuhe an den richtigen Füßen.
