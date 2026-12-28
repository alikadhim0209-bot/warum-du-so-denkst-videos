# Folge 16 „Stufe“: Drehplan

Titel: **„Was wäre, wenn jede STUFE dich EIN JAHR ÄLTER macht?“** (Ali.clips, lang). Darum geht es: Im Treppenhaus wird man mit jeder Stufe hoch ein Jahr älter und mit jeder runter ein Jahr jünger. DU krabbelt als Baby auf eine letzte Stufe zu, und nur Oma kann helfen.

Fest sind Skript, Stimmen, `timeline.json` (mit Lautzeiten), Regel, Alterstabelle und Kostüme (`plan.md`). Alles hängt an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an einer Sekunde. Z5 = fünfte Zeile des Kapitels. 60 Bilder/s, `V2=1`, Dateien `ep16-stufen/shots3d/NN_kapitel.js`. Länge 9:01.

## Verteilung
| Teil | Kapitel | Sekunden |
|---|---|---|
| **F** | 01 achtzehn, 02 rente, 03 skischuhe, 04 schild, 05 schlauchboot, 06 ballon; dazu **zuerst** `cast.js` (alle Alter), `shots3d/_h.js` (Alterssprung, Schild, Ballon), Kulisse `e16_keller` | 275 |
| **G** | 07 elfte, 08 helfer, 09 knie, 10 unten, 11 hoch, 12 torte; dazu **zuerst** Kulisse `e16_haus` (Flur und Treppenhaus, F braucht sie für 01 und 02) | 266 |

Beide Basen früh pushen und sich gegenseitig direkt melden. Eigene Helfer in `_teil_f.js`, `_teil_g.js`.

## Eine Welt, ein Maß (gilt für beide Kulissen, in Metern)
- Flur Erdgeschoss = z 0. **Kellertür: Schwelle (0, 0, 0), Blick nach unten = +y.** Breite der Treppe 1,1 (x −0,55…0,55).
- **Kellertreppe: 10 Setzstufen je 0,22 hoch, 0,27 tief**, y 0…2,43. Stufe k liegt auf z = −0,22 · k. **Stufe 10 = der Kellerboden**, z −2,2. Kreidezahl k auf der Stirnseite direkt über Stufe k, von unten lesbar. Geländer beim Hinuntergehen links. Die Fünf ist die Stufe mit dem Schild (am Geländerpfosten oder an der Wand rechts, Augenhöhe eines Fünfjährigen).
- **Kellerraum:** x −2,8…2,8, y 1,2…7,43, Decke z −0,15 (über der Treppe offen). Boden helle Fliesen, **jede genau 1 m lang**, ab y 2,43. Die Kante zur Kohlenkammer ist bei **y 7,43, also genau fünf Fliesen**. Dahinter Stufe 11 (z −2,42), Kreidezahl 11, dunkel, kühler Nebel. Holztür halb offen.
- Im Keller: langer Tisch mit Tuch und Lampions darüber, Omas Plattenspieler (Truhe mit Trichter oder Koffergerät), Stuhl mit Ballon, Regal mit Marmelade links, Waschmaschine und Leine rechts, Skischuhe, Kellerfenster mit Regen, der warme und kalte Lichtfelder auf den Boden wirft. **Gerümpel-Zustand (03, 04)** und **Fest-Zustand (Ende 05 bis 11)**, nach und nach leerer in 05.
- **Von der Kellertür aus sieht man Treppe, Bodenstreifen und Tisch, nicht die Kohlenkammer.**
- **Haustreppe:** beginnt im Flur, 16 Stufen je Stock, **nach acht Stufen ein Absatz** mit Buntglasfenster: Der Absatz ist also genau „achtzehn“. Zweiter Lauf zum 1. Stock. Aufzuggitter mit Schild „Außer Betrieb“. 1. Stock: Fenster mit Vorhang. 2. Stock: Tür der Zwillinge. 3. Stock: Dachluke mit Leiter, 9 Sprossen. Wohnungstür der Familie im Flur neben der Kellertür. Fest-Zustand des Flurs für 12: Wimpel, Tisch mit Torte, Schlauchboot und Schlitten vom Freitag noch da.
- Vorhandenes umbauen: `e10_treppe`, `e11_haus.py`, `e11_schnitt.py` (Schnitt durch die Wand).

## Der Alterssprung (das Bildzeichen der Folge, `H.stufe`)
Immer gleich, in 9 Bildern: Fuß berührt die Stufe → Körper staucht sich (3 Bilder) → springt in das neue Alter mit einem kleinen Überschwung (4) → Haare schwingen nach (2). Kein Rauch, kein Blitz, kein Überblenden. Die Kreidezahl der Stufe leuchtet kurz auf. Ton: hoch `aelter`, runter `juenger`, dazu `stufe`. Auf schnellen Treppen wird der Ton je Stufe einen Halbton höher oder tiefer. Zwischenalter dürfen gemischt werden, das Gesicht bleibt erkennbar **DU** (Muttermal, Wirbel, Brauen).

**Übersicht für die Zuschauer:** In 01, 04, 07 und 11 gibt es je einmal den **Schnitt durch das Haus** von der Seite: ganze Treppe, oben der Flur, unten der Keller, rechts die elfte Stufe. Immer derselbe Bildausschnitt. Daran misst man, wer wo steht.

## Baby und Kinder
Freundlich, rund, lustig. Das Baby ist **immer** vom großen T-Shirt bedeckt: Nur Kopf, Hände und Fußspitzen schauen heraus. Es ist nie verletzt, weint nicht, friert nicht. Die elfte Stufe zeigt niemals, was passieren würde.

## Ton und Musik
Klänge aus `audio/elevenlabs/klang11/klang.json`. **Neu da:** `aelter`, `juenger`, `stufe`, `schallplatte` (Musik im Raum, laut, dumpf von oben), `platte_ende`, `baby_lacht`, `baby_brabbelt`, `krabbeln`, `waschmaschine_piept`, `r_keller`, `r_kohlenkammer`, `ballon`, `skischuhe`, `schlauchboot`, `glas_ab`, `familie_jubelt`. Fehlt etwas: der Leitung melden.
| Kap. | Raum | Musik |
|---|---|---|
| 01 | Flur, ab Z10 `r_keller` | `m_schleich`, Z9 aus, Z10, Z11 `m_spannung` leise |
| 02 | Treppenhaus | `m_ukulele`, Z12 aus |
| 03 | Keller und Flur | `m_verspielt`, Z14 bis Z16 aus |
| 04 | Keller | `m_warm`, Z6 aus, Z7 `m_schleich` |
| 05 | Keller | `m_verspielt2`, „Glaubt er.“ kurz aus |
| 06 | Keller, `schallplatte` im Raum | nur die Platte, ab Z7 `herz` leise darunter |
| 07 | Keller, ab Z2 `r_kohlenkammer` | Platte, fröhlich, **das ist das Unheimliche** |
| 08 | wie 07; oben ist die Platte dumpf | nur die Platte, `herz` steigt |
| 09 | Rückblick trocken, dann Treppe | keine; Platte weit weg, ab Z7 langsam lauter |
| 10 | Keller | Platte bis Z5, `platte_ende`, **Stille**, `baby_lacht`; ab Z10 nichts |
| 11 | Treppe | ab Z1 `m_warm2` ganz leise, wächst; Z14 aus |
| 12 | Flur, `r_menge` klein | `m_warm`, Z8 bis Z11 aus |

## Einstellungen
Bauplan; bessere Bildideen sind willkommen, solange Regel, Alter und Zeit stimmen. Je Einstellung eine Kommentarzeile: Körper · Hände · Gesicht und Blick · was nach 3 s neu ist · Geräusche · 3D-Technik. Keine Zeile über 4 s ohne neue Handlung oder Schnitt.

### 01 achtzehn
1. Z1 · **Bild 1: DU mitten im Rennen die Treppe hoch**, Kamera rückwärts vor DU her, immer gleiche Pose am gleichen Bildpunkt. Erst drei Stufen nah (11, 12, 13, T-Shirt lesbar), dann harte Schnitte im Schritt: 18, 26, 42, 58, zuletzt 67 außer Atem mit Blick in die Kamera. Die ganze Idee ohne Ton in vier Sekunden. 2. Z2 bis Z4 · Mama unten mit Wäschekorb; DUG lässig am Geländer, T-Shirt spannt, Hose zu kurz. Nach „Miete“ 0,5 s: das coole Gesicht fällt.
3. Z5 · DU rutscht am Geländer herunter, wird mit jeder Stufe kleiner, landet mit zehn. 4. Z6 · **Schnitt durch das Haus**: DU geht eine hoch, eine runter, die Kreidezahlen leuchten. 5. Z7 · Kamera fährt am Flur hinab in den Keller; alle drängen an der Kellertür (Becker mit Wäschekorb, Papa, Postbote), Oma sitzt als Einzige auf dem Stuhl und strickt. 6. Z8, Z9 · DU und Oma. „Knie.“ 0,8 s. Ihre Stricknadeln stehen kurz still.
7. Z10 · Vorschau: großer Keller, von hoch oben klein ein T-Shirt mit einem Babykopf. Z11 · die Kante, die Kreidezahl 11, darüber schwebt ein roter Ballon.

### 02 rente
1. Z1 · DUG unterschreibt auf dem Geländer (Schrift nur unter dem Stift), Note 5 rot darüber. 2. Z2 · Aufzuggitter, Schild. 3. Z3 · 26 mit Dreitagebart streicht über einen Vorhang, nickt anerkennend. 4. Z4, Z5 · 42 macht das Licht aus, Hand am Rücken. 5. Z6, Z7 · Zwillinge: 37, gleiche Schlafanzüge, Zahnbürsten, sehr ernst; die Tür geht zu, Licht unter der Tür aus. 6. Z8 · DU42 will etwas Schlaues sagen, Finger hoch, nichts kommt. Er hält sich das Kreuz. 7. Z9, Z10 · Leiter, Sprosse für Sprosse graue Haare; oben schaut 67 aus der Luke über die Dächer. 8. Z11 bis Z13 · Mann vom Amt mit Klemmbrett, zählt Stufen, auf der achten wird sein Haar weiß. „Ach.“ 0,7 s. Hausschuhe aus der Aktentasche, er setzt sich, Füße hoch. Er bleibt in **jeder** späteren Einstellung des Absatzes dort sitzen.

### 03 skischuhe
1. Z1, Z2 · Papa mit Zettelgesicht geht hinunter, mit jeder Stufe mehr Haare und weniger Plan. Unten steht er, dreht sich einmal, sieht an sich herab. 2. Z3 · Skischuhe. 3. Z4 bis Z7 · **dieselbe Kamera zweimal**, zweite Runde schneller, im Flur stehen danach zwei Paar Dinge. „Marmelade!“ Hand an der Stirn. 4. Z8 · Papa im Flur, ein Stapel Kellersachen, keine Marmelade. 5. Z9, Z10 · Becker dreimal hintereinander, Wäsche dampft schon. 6. Z11, Z12 · Oma an der Kellertür, eine Hand am Rahmen, **der Fuß genau vor der ersten Stufe**, sie sagt ihre Liste und Becker nimmt den Zettel mit. 7. Z13 bis Z16 · DU auf der ersten Stufe halb unten (neun), strahlt hoch. „Mein Knie.“ DU rechnet mit den Fingern. Oma sieht weg, zur fünften Stufe. 0,8 s, keine Musik.

### 04 schild
1. Z1 · DU am Küchentisch mit Kalender, dann Idee: Augen. „Zehn Jahre“: DU malt sie als Geschenk mit Schleife. 2. Z2 · Vorstellung als Kinderzeichnung: alle tanzen im Keller, DU sitzt auf der Treppe. 3. Z3 · **ein Fuß, eine Stufe, ein Alter**, jede Stufe eigenes Bild und eigene Kamera; auf der dritten fehlt der Zahn, auf der fünften rutscht die Hose. 4. Z4 · DUK, sehr ernst, Kinn hoch. 5. Z5 · er sieht runter, dann schnell wieder hoch. Schnitt durch das Haus: DU auf fünf. 6. Z6 · DU mit zehn malt im Flur das Schild (Schrift entsteht unter dem Pinsel: HIER STEHEN BLEIBEN), geht hinunter, hängt es mit fünf auf, **schief, und dreht den Kopf, als wäre es ein Bild**. 7. Z7 · Schild groß, daneben der stolze Fünfjährige, der es verkehrt ansieht. 0,8 s. (Nicht erklären.)

### 05 schlauchboot
1. Z1 bis Z3 · Papa mit Tisch unten, ratlos; DUK oben auf der Fünf dirigiert wie auf einer Baustelle. Papa stellt den Tisch auf den Stuhl. Er hält. 2. Z4 · Papa kommt immer wieder hoch: Schlitten, Stehlampe, Waschbär aus Plüsch. Er zieht den Schlitten aus der Kohlenkammer, tritt die Tür hinter sich zu; sie schwingt langsam wieder auf, man sieht die 11. „Glaubt er.“ 3. Z5 bis Z7 · der Flur voll, Papa hinter dem Schlauchboot eingeklemmt. „Dir.“ 0,6 s. 4. Z8 · Kamerafahrt durch den fertigen Keller: Lampions gehen nacheinander an, Plattenspieler, Wimpel mit @alis.clips_22, zuletzt der Ballon: Der Knoten ist eine einzige lose Schlaufe.

### 06 ballon
1. Z1 · Mama und Papa mit Schirm hinaus, Oma hinter einer Tür mit dem Kleid, Papa legt vorher die Nadel auf; der Tonarm läuft **von da an sichtbar weiter nach innen** (das ist die Uhr bis Kapitel 10). 2. Z2 · DU schleicht, fünf Stufen, fünfmal kleiner, setzt sich hin, Hose rutscht. 3. Z3 · die Schlaufe geht auf. 4. Z4 · Gesicht mit zehn (kurzer Blick zurück) gegen Gesicht mit fünf: „Ballon.“ 5. Z5, Z6 · Schild und Kind in einem Bild; er fährt mit dem Finger die roten Striche nach und sieht nett interessiert aus. 0,6 s. 6. Z7 bis Z11 · je Stufe ein Bild, die Kamera wird jedes Mal niedriger und der Ballon größer, die Stimme kürzer. Die Hose bleibt auf der Stufe liegen, dann die Schuhe. Auf „Zehnte“ fällt das T-Shirt in sich zusammen. 0,7 s nur Stoff.

### 07 elfte
1. Z1 · im T-Shirt regt sich etwas, ein Kopf kommt aus dem Halsausschnitt, staunt, lacht. T-Shirt-Schrift groß. 2. Z2 · Ballon zieht mit dem Luftzug über den Boden zur Tür; Tür halb offen, die Stufe, die 11, Nebel. 3. Z3 · **Schnitt durch das Haus**, die Stufen eins bis zehn leuchten nacheinander als Lebenslinie (Schultüte, Dreirad, Rassel nur als kleine Kreidezeichen), die elfte bleibt dunkel. 4. Z4 · Fliesen als Meter, das Baby krabbelt los, die Kamera liegt am Boden; hinten schleift das T-Shirt. 5. Z5 · Omas Stimme von weit oben; Gegenschnitt: ihr Schatten in der hellen Tür.

### 08 helfer
1. Z1 · Omas Blick die Treppe hinab: ein T-Shirt wandert. 2. Z2, Z3 · sie ruft, Trichter des Plattenspielers groß, man hört sie kaum. 3. Z4 bis Z6 · Becker rennt entschlossen, zehn Stufen, wird jünger und langsamer im Kopf; unten Blick nach links, unter dem Tisch rechts ein Stoffzipfel; Piep; Wäsche. 4. Z7, Z8 · oben fällt es ihr ein, Korb fällt. 5. Z9 · **Fliesen: drei** (gleiches Bodenbild wie Kap. 07, Z4, das bleibt der Zähler). 6. Z10 · Bäcker im Regenlicht, Papa dreht alle Taschen um; Schnitt: Skischuhe im Flur, der Zettel ragt heraus. 7. Z11, Z12 · Postbote schreibt auf die Hand KIND HOLEN (Schrift unter dem Stift), läuft, Jacke wird zu groß, Zahnspange, liest seine Hand, sieht sich um, zuckt mit den Schultern. Das Kind ist hinter dem Schlauch der Waschmaschine, der Zuschauer sieht es. 8. Z13 · zwei. 9. Z14, Z15 · Becker und Oma, nah. Oma sieht nicht zu Becker, sondern auf die fünfte Stufe. 0,9 s. Das ist die Wendung, **nichts bewegt sich**.

### 09 knie
1. Z1 · Rückblick, warmes Licht, weicher Rand: Oma (58) auf der Fünf, DU mit vier oben in der Tür im Schlafanzug, Arme hoch. 2. Z2 · ihr freundliches, fremdes Gesicht. Das ist das Schlimme: Sie lächelt. 0,8 s auf dem Kind. 3. Z3 · Kinderbett, Oma sitzt davor auf dem Boden bis es hell wird. 4. Z4 · heute, nah. 5. Z5 · eins (Zähler). 6. Z6 · Hand ans Geländer, Knöchel. **Der Fuß geht über die Kante, an der er in Kapitel 03 stand.** 7. Z7 bis Z15 · Oma von vorn, Kamera geht rückwärts die Treppe hinunter. Mit jeder Stufe schöner, aufrechter, und ihr Gesicht vergisst. Was sie vergisst, sieht man als Foto an der Treppenwand, das hinter ihr dunkel wird (Fahrrad, Schultüte, Dreirad, erstes Wort als Babyfoto). Der Satz wird kürzer. „Hoch?“ 1,0 s, sie sieht sich um. Kein Witz.

### 10 unten
1. Z1 bis Z3 · fremde, freundliche Frau, geht im Takt der Platte am Regal entlang, nimmt ein Glas (Etikett klein 22). Im Hintergrund unscharf bewegt sich das T-Shirt. 2. Z4 · sie dreht sich zur **Treppe**, Fuß auf der ersten Stufe nach oben. Zuschauer sieht hinter ihr das Kind an der Kante. 3. Z5 · Tonarm läuft in die Rille, klickt. **1,0 s Stille.** 4. Z6 · das Lachen; ihr Fuß bleibt in der Luft. 5. Z7 · Kante, von der Kammer aus gesehen: Gesicht, zwei Hände, Ballonschnur, eine Hand geht über die Kante. 6. Z8, Z9 · zweigeteiltes Bild aus zwei Schnitten durch das Haus: links damals (Kind oben, Oma auf fünf), rechts heute (beide unten). Danach ihr Gesicht: Erkennen fängt in den Augen an. Sie lässt das Glas auf dem Regal stehen, geht in die Knie (das Knie tut nicht weh), beide Arme. 7. Z10 · „Da bist du ja.“ Kind auf dem Arm, der Ballon steigt frei nach oben. 1,2 s.

### 11 hoch
1. Z1 · Totale, sie steht mit dem Kind, sieht zur Treppe. 2. Z2, Z3 · erste Stufe **von unten gezählt**; „Oma.“ sie sieht es an. 3. Z4 · je Stufe wächst das Kind auf ihrem Arm. 4. Z5 · die Fünf, dasselbe Bild wie der Rückblick; sie geht vorbei, das Foto an der Wand wird wieder hell. 5. Z6 bis Z8 · mit sechs fährt der Finger über das Schild, liest ernst. „Jetzt nicht.“ 6. Z9 · **Schnitt durch das Haus**, sie sind klein, Stufe um Stufe; dann nah: Arme, Hände, graue Strähne. Hose und Schuhe bleiben auf ihren Stufen liegen. 7. Z10 · oben: siebzig, zehnjähriges Riesenkind auf dem Arm, Beine hängen bis zu ihren Knien. 0,8 s. 8. Z11 bis Z14 · sie lässt nicht los. Letzter Satz ganz ruhig, kein Schnitt.

### 12 torte
1. Z1 · Flur voll, Lampions, Tisch zwischen Schlauchboot und Schlitten; Oma siebzig mit Papierkrone. Tortenschild mit @alis.clips_22 und 22. 2. Z2 · Papa hält das Marmeladenglas (Oma ist **noch einmal kurz mit DU** auf die Treppe gegangen: DU trägt das Glas herein) und ist tief beeindruckt. 3. Z3 bis Z5 · Mann vom Amt acht Stufen runter, wird jünger, Hausschuhe, erster Bissen, erschrickt, dreht um. 4. Z6 · neues Schild: gemalte Hand und ein durchgestrichener Ballon; ein Fünfjähriger davor nickt. 5. Z7 bis Z9 · alle sehen DU an. Acht Stufen, acht Töne, DUG am Geländer wie in Bild 1. 6. Z10 · Mama sieht hoffnungsvoll zu Oma. Oma sitzt schon, Torte in der Hand. 7. Z11 · „Knie.“ Sie wippt mit dem Bein im Takt der Musik. Ende hell, kein Schwarz, Bild steht nie still.

## Gegenprobe vor dem Rechnen
Wer steht auf welcher Stufe, wie alt ist er dort, was weiß er dort noch? · Fliesenzähler 4, 3, 2, 1 stimmt mit der Stimme · Tonarm steht in 06 außen, in 10 ganz innen · Fußstellung, Hose, Schuhe, Schild, Ballon an jedem Schnitt gleich · Mann vom Amt sitzt ab 02 immer auf dem Absatz.
