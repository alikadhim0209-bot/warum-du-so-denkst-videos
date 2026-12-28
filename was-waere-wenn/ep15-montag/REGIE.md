# Folge 15 „Montag“: Drehplan

Fest sind Skript, Stimmen, `timeline.json` (mit Lautzeiten), Regel, Wasserstände und Kostüme (`plan.md`). Alles hängt an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an einer Sekunde. 60 Bilder/s, `V2=1`, Dateien `ep15-montag/shots3d/NN_kapitel.js`. Länge 8:28.

## Verteilung
| Teil | Kapitel | Sekunden |
|---|---|---|
| **D** | 01 zahnarzt, 02 losung, 03 zettel, 04 opa, 05 feuerwehr; dazu **zuerst die Basis**: `cast.js`, `shots3d/_h.js` (Los, Helm mit Serviette, Regen in Stufen, blauer Strich), Kulissen `e15_stadt` und `e15_wache` | 234 |
| **E** | 06 alarm, 07 klappe, 08 rad, 09 alle, 10 auf, 11 montag; dazu Kulisse `e15_damm` (außen, Fluss, Stadt, Wiese) und `e15_klappe` (innen, Rad, Wand) | 268 |

D pusht die Basis so früh wie möglich und meldet sie E. E baut bis dahin `e15_damm` und `e15_klappe`. Eigene Helfer in `_teil_d.js`, `_teil_e.js`.

## Kulissen
- **`e15_stadt`** (D): Ladenstraße nach `e10_strasse` und Wohnstraße nach `strasse`, Regen, Pfützen spiegeln, an allen Häusern der blaue Strich auf 2,70 m. Brücke mit Messstab (Striche 1, 2, 3 weiß, 4 rot). Zustände Mo, Di, Mi, Do mit steigendem Wasser im Rinnstein.
- **`e15_wache`** (D, E nutzt sie in 06): Fahrzeughalle mit Löschfahrzeug, Stange durch die Decke, Tafel mit vier Lampen (**1 bis 3 grün, 4 rot, ab 05 schon im Hintergrund rot**), Haken mit Helmen.
- **`e15_damm`** (E): Damm von oben, links die Stadt tief, rechts der Fluss **sichtbar höher**; das Klappenhaus; die große Wiese mit Minigolfbahn. **`e15_klappe`** (E): kleiner Raum, Stuhl, Fenster zur Stadt, Fenster zum Fluss mit rotem Strich, großes Eisenrad mit Achse und Bolzenloch, altes Telefon, Ziegelwand, aus der das Wasser kommt.
- Vorhanden, nur umbauen: `e11_zahnarzt`, `friseur`, `e5_klasse` t, `e11_flur` (Haustür mit Briefschlitz), `krankenhaus`, `baeckerei`. Fahrten neu mit `d_`/`e_` am Dateiende.

## Ton und Musik
Klänge zuerst aus `audio/elevenlabs/klang11/klang.json`. Fehlt etwas, sofort der Leitung melden (Name, Länge, wozu). Schon bestellt: `bohrer`, `briefschlitz`, `r_regen_stark`, `r_regen_dach`, `r_wache`, `sirene`, `alarmglocke`, `stange_rutschen`, `katze`, `leiter`, `schere`, `kinderchor_nein` (nicht nötig), `rad_quietscht`, `rad_bricht`, `wasser_strahl`, `wasser_rauscht`, `schweissen`, `teig`, `flugzeug_vorbei`, `klack_gross`, `flut_ab`, `telefon_alt`, `r_klassenzimmer_leise`.
| Kap. | Raum | Musik |
|---|---|---|
| 01 | Praxis, dann Regen | `m_schleich`, Bohrer: aus, ab Z8 `m_spannung` leise |
| 02 | Regen, Klasse | `m_ukulele`, letzte Zeile `m_schleich` |
| 03 | Flur, dann Regen | `m_warm`, Z3 aus, ab Z5 `m_schleich` |
| 04 | Friseur, Schere, Regen am Fenster | `m_verspielt`, ab Z6 leiser |
| 05 | wechselnd | `m_verspielt2`, ab Z17 `m_spannung` leise, letzte Zeile aus |
| 06 | Wache, Glocke | `m_ukulele` bis Z2, Z3 aus, **Stille bei Z6**, ab Z8 `herz`, Z11 `m_spannung2` |
| 07 | Regen auf dem Dach, Fluss dumpf | `m_spannung2`, ab Z4 aus, ab Z7 `m_teppich`, Z8 bis Z10 **keine** |
| 08 | dazu Wasserstrahl | `m_spannung`, bei „Ganz ab“ aus |
| 09 | alles lauter | `m_verspielt2` treibend, ab Z10 aus, `herz` |
| 10 | Wasser sehr laut, nach „Klack“ alles weg | ab Z6 `m_warm`, ab Z8 `m_abschied` leise |
| 11 | Morgen, Vögel | `m_warm2`, ab Z6 keine |

## Einstellungen
Bauplan; bessere Bildideen sind willkommen, solange Regel, Wasserstand und Zeit stimmen. Je Einstellung im Code eine Kommentarzeile: Körper · Hände · Gesicht und Blick · was nach 3 s neu ist · Geräusche · 3D-Technik. Keine Zeile über 4 s ohne neue Handlung oder Schnitt. Z5 = fünfte Zeile des Kapitels.

### 01 zahnarzt
1. Z1 · **Bild 1: DUs Gesicht im Behandlungsstuhl**, Lampe blendet auf, zwei Hände in Handschuhen kommen von oben und drücken alle Knöpfe: Der Stuhl fährt hoch, runter, dreht sich. 2. Z2 · Totale, über dem Kittel die Busfahrermütze, an der Wand das Schild mit durchgestrichenem Namen. 3. Z3 · er schnallt DU einen Gurt um. Z4, Z5 · Blick nach oben, freundlich, professionell. 4. Z6 · **aus dem Mund gefilmt**: Zähne als Rahmen, sein Auge. Knopf: Licht, Wasser, Radio, dann der Bohrer. Er freut sich. 5. Z7 · Bohrer näher. 6. Z8 · leerer Stuhl, schaukelt, Tür pendelt, Lätzchen segelt zu Boden. 0,5 s.
7. Z9 · DU im Regen, noch mit Gurt. Hinten Hauswand mit blauem Strich. 8. Z10 · Tasche nah, Ecke vom Los. [10 'Wasser'] Vorstellung, 1 s: dieselbe Straße, Wasser bis zum blauen Strich, ein Bett schwimmt vorbei. 9. Z11 · die Rückseite schimmert durch die nasse Tasche. DU merkt nichts.

### 02 losung
1. Z1 · Straße von oben, 7:00, an allen Türen fällt zugleich ein Los. Hände drehen, Gesichter. 2. Z2 · drei Kurzbilder: Pilot mit Teig auf den Schultern, Bäcker hängt im Fahrstuhlschacht, Friseur im Cockpit liest die Anleitung. 0,4 s. 3. Z3 · Klasse, Kamera an der zweiten Reihe entlang: Kind, Kind, Frau Becker, Kind. An ihrer Tasche ein Aufnäher mit Schweißflamme. Tafel: 7 × 8 = ? 4. Z4 bis Z7 · Schuss, Gegenschuss, Becker kippelt. Z7 · **Blick aus dem Fenster aufs Krankenhaus**, dort winkt einer im OP-Kittel. 0,6 s. 5. Z8 · DU fragt Leute (stumm), alle zeigen sofort in den Himmel. Einer hält die Hand vor den blauen Strich.

### 03 zettel
1. Z1 · Kuchen mit zehn Kerzen, DU pustet, Regen fängt am Fenster an. 2. Z2 · Zimmer voller Feuerwehr; DU sitzt um 6:59 im Helm aus einer Salatschüssel vor dem Briefschlitz. Klapp. 3. Z3 · Los nah, vorn: „KLAPPE 4. Hinsetzen und gucken.“ Schüssel rutscht über die Augen. 0,7 s. 4. Z4 · DU steckt es weg. **Kamera bleibt eine Spur zu lang an der Tasche.** 5. Z5 · Serviette, Filzstift: DU schreibt F E U E R W E R (Buchstaben nur unter dem Stift). Kein Hinweis auf das fehlende h. 6. Z6 bis Z9 · Quast am Tor, hält die Serviette gegen das Licht, dreht sie, leckt daran. Z9 sehr erleichtert. 7. Z10 · Helm, die Serviette mit Klebeband, DU strahlt. Oben an der Wand hinter ihnen der blaue Strich.

### 04 opa
1. Z1 · Reihe von Leuten vor dem Laden, alle mit derselben Frisur. Drinnen fliegen Haare. 2. Z2 bis Z6 · Spiegelbild: Opa hinter DU, die Schere ruht bei „die Vier“. Regen am Fenster, er sieht hin. 3. Z7 · Umhang ab, Spiegel: DU, dahinter drei Wartende, gleich. 0,5 s. 4. Z8 · DU sieht weg, Hand auf der Tasche. 5. Z9 · Kamera fährt am Besen hinunter zu den Gummistiefeln; Rückblick: Opa im Bett, Stiefel ragen heraus, alle frühstücken daneben.

### 05 feuerwehr
1. Z1 · Leiter, Baum, Katze. Z2 · die Katze klopft mit der Pfote auf den richtigen Ast, schaut auf die Uhr. 2. Z3 bis Z6 · Leiter schwenkt ans Haus, Spitze genau am Strich; Kamera fährt zurück: die ganze Straße, überall der Strich. Z6 · Quast sehr sicher, 0,6 s. 3. Z7 · Stange: Schnellfolge, Zähler 35, 36, 37 (Zahl springt mit), jedes Mal andere Haltung. Hinten Tafel, Lampe vier rot, keiner sieht hin. 4. Z8 bis Z11 · Tür auf, Richter mit Pizzatasche, langer Blick auf die Serviette. „Schuldig.“ DU erstarrt. 0,5 s. „Elf Euro.“ Z11 · Kamera am Boten hinunter: nass bis zum Knie. 5. Z12 · Kino, Tierarzt klopft dem Projektor auf die Seite, Halskrause um die Filmrolle. Z13 · Weihnachtsmann mit Klemmbrett, Schlange mit Armen und Beinen.
6. Z14 · **Messstab**, jeden Morgen ein Strich, Wasser, Himmel und Regen wechseln: 1, 2, 3; Schwenk hinauf zum roten. 7. Z15 · Friseurstuhl, Umhang, immer andere Köpfe schütteln sich; Opa am Fenster. DU sieht auf die eigenen Schuhe. 8. Z16 bis Z20 · Rathaus, langer Tisch, Mama mit Amtskette; Quast hebt beide Hände. Alle blättern, sehen hoch, sehen sich an. Regen. 0,5 s.

### 06 alarm
1. Z1 · Alarmglocke, Helm, Stange, 38. Straße draußen steht unter Wasser, Schlauchboot statt Löschwagen. 2. Z2 · Tafel, Lampe für Lampe, Kamera fährt mit; Z3 · Stopp vor der Vier. 0,5 s. 3. Z4 · Quast mit einer Kiste kaputter Birnen. Z5 fragt in die Runde. Z6 · fünf Gesichter, dann DU, Wasser tropft vom Helm. 4. Z7 · Los aus der Tasche, weich wie Stoff; **DU dreht es um** (Leitbewegung, kehrt in 11 wieder). Z8 · die kleine Schrift, Kamera Wort für Wort. DUs Augen. 0,8 s. 5. Z9, Z10 · DU zu Quast, Quast freundlich. Z11 · sein Blick geht zur Seite: DU ist weg, der Helmhaken schaukelt.

### 07 klappe
1. Z1 · DU den Damm hoch, Sturm; Haus, Tür, Stuhl mit Staub. Z2 · **Schnittbild**: links tief die Stadt mit Lichtern, rechts hoch der Fluss. Langsam. 0,6 s. 2. Z3 · Rad, DU hängt daran, Füße in der Luft, Rad steht. 3. Z4 · Stimme von hinten, DU friert ein. Z5 · Opa, Kamera fährt an die nassen Stiefel. Z6 · sein Blick auf die Serviette, Regenwasser läuft durch die Schrift. 0,5 s. **Hier merkt er es, wir merken es fast.**
4. Z7, Z8 · Opa legt beide Hände auf das Rad wie auf ein altes Pferd. Z9 · leiser. 0,8 s. 5. Z10 · Fenster, Finger, Straße; der blaue Strich an jedem Haus. Z11 · dieselbe Straße, für zwei Sekunden die Nacht damals: Wasser bis genau dorthin. 0,9 s **ohne alles**. 6. Z12 · Opa sieht DU an.

### 08 rad
1. Z1 · beide drehen, Rücken an Rücken; ruckt; Rad in vier Händen. 0,6 s. Z2, Z3 trocken. 2. Z4 · Fenster zum Fluss, Wasser fünf Finger unter Rot; Ziegel, ein Strahl, zwei, drei. DU hält einen zu, da kommt der nächste. 3. Z5, Z6 · Telefon: in der leeren Wache klingelt es, Quast draußen mit Taschenlampe ruft nach der Vier. Zurück zu DU: „dich“. 0,6 s. 4. Z7 · Hand dreht die Wählscheibe, Stadtplan, ein Licht nach dem anderen geht an. 5. Z8 · DU mit Hörer am Ohr zur Kamera, während Opa hinten einen Strahl mit dem Stiefel stopft.

### 09 alle
1. Z1 bis Z4 · Tür auf, Becker im Regen, Schulranzen, Schutzbrille ploppt. 0,4 s nach „Nein“. 2. Z5 · Schweißfunken als Licht im Raum, Opa hält den Schirm davor. Rad sitzt schief. 3. Z6, Z7 · Brandt schleppt Teig, stopft, der Teig hält wie Beton. 4. Z8 · Fenster, Scheinwerfer, Flugzeug ganz tief, Friseur winkt mit dem Kamm. 5. Z9 · Menschenkette am Rad: Mama, Quast, Brandt, Becker, Richter, Opa, DU. Kamera **in das Bolzenloch hinein**, ganz hinten Rost. Z10 · Gesichter, einer nach dem anderen sieht DU an, DU sieht den Zahn mit der Zunge nach. 0,7 s. 6. Z11 · Tür, Gegenlicht, Silhouette. Z12 · Kittel, Mütze, Bohrer wie ein Revolver. 0,8 s.

### 10 auf
1. Z1 · Finger auf den Knopf, ohne hinzusehen. 2. Z2 · Fluss auf Rot, schwappt über den Damm, erstes Rinnsal zur Stadt. 3. Z3, Z4 · Mama mit Stempel, alle Hände am Rad. Z5 · Fahrer mit Bohrer im Loch, alle lehnen sich wie im Bus in die Kurve. 4. Z6 · „Klack.“ Bild ruhig, Wasser hält an. 0,8 s. 5. Z7 · Luftbild: Der Fluss biegt ab, um die Stadt herum in die Wiese; eine Windmühle vom Minigolf dreht sich im Wasser. Ein Ball rollt ins Loch. 6. Z8 · Messstab, der Strich an der Hauswand, trocken. Regen hört auf. 7. Z9 · alle am Boden, Teig in Haaren; Opa zieht den ersten Stiefel aus, kippt Wasser aus, Ringelsocke. 0,8 s. 8. Z10 bis Z13 · DU und Opa allein auf der Stufe, Abendlicht. DU nimmt den Helm ab. Opa zieht vorsichtig die Serviette ab. **Jetzt** sieht der Zuschauer: kein h.

### 11 montag
1. Z1 · 7:00, Klapp, Hand dreht das Los sofort um (wie in 06). Z2 · Rückseite, klein. Z3 · Vorderseite. 0,6 s. 2. Z4 · DU auf dem Stuhl, sauber geputztes Haus, Fluss ganz unten, Fernglas verkehrt herum; dann richtig. 3. Z5, Z6 · Telefon, Sprung, Helm auf. 4. Z7 · Hörer nah. 0,4 s. Z8 · geteiltes Bild: Opa hinter einem aufgestellten Schulheft, Schleife, Gummistiefel ordentlich neben dem Pult, Socken. 0,8 s. 5. Z9 · Totale Klasse: Opa in der zweiten Reihe, Knie höher als der Tisch. 6. Z10 · DU sofort. 7. Z11 · Brandt schießt hoch, Kreide fliegt; Opa rutscht unter den Tisch. Schnitt genau nach dem Satz, kein Nachbild, kein Schwarz.
