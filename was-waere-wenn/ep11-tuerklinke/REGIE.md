# Folge 11 „Türklinke“: Drehplan

Verbindlich für alle vier Teile. Skript, Stimmen, Zeiten, Figuren und Regeln der Klinke (`plan.md`) sind fest. Pflicht vor dem ersten Shot: `TEAM.md` ganz (vor allem „Alles natürlich, logisch und hochwertig“, „Echte Physik“, „Leute länger halten“, „Wie ein Film am Stück“, „3D-Welten wie im Film“), `HUMOR.md`, `ENGINE.md` ab „Version 2“ bis Ende (beide „Version 4“-Abschnitte), `sets/E11.md`, Kopf von `cast.js`.
Alles hängt an Zeile oder Wort (`S([3, 'Wort'], …)`, `k.w('Wort')`), nie an einer Sekunde. Z5 = fünfte Zeile des Kapitels. 60 Bilder/s, `V2=1`, Dateien `ep11-tuerklinke/shots3d/NN_kapitel.js`.

## 1. Verteilung
| Teil | Kapitel | Sekunden |
|---|---|---|
| **A** (Leitung) | 01 wueste, 02 abgerissen, 03 bad, 04 kueche, 05 paris; dazu `_h.js`, Kulisse `e11_zahnarzt` | 273 |
| **B** | 06 baumarkt, 07 strand, 08 nachts, 09 antarktis, 10 retoure, 11 beliebt | 285 |
| **C** | 12 walz, 13 faust, 14 hut, 15 nachbarn, 16 leuchtturm, 17 farben | 291 |
| **D** | 18 nichts, 19 klopfen, 20 klo, 21 aufsetzen, 22 ortsschild, 23 offen | 262 |

Gemeinsam ist nur `_h.js` (gehört A). Eigene Helfer in `_teil_b.js`, `_teil_c.js`, `_teil_d.js`. Neue Fahrten in vorhandenen Kulissen: ans Ende der Fahrtdatei, Name mit Teil davor (`b_…`, `c_…`, `d_…`), nichts Vorhandenes ändern.

**Je Einstellung im Code eine Kommentarzeile davor:** Körper · Hände (was, wie gehalten) · Gesicht und Blick · was nach 3 s neu ist · Geräusche · 3D-Technik. Erst die Zeilen für ein ganzes Kapitel, dann bauen.

## 2. Durchläufer
**Kostüm DU** (`H.du`, Ärmelstreifen am eigenen rechten Ärmel = `L`, nicht gespiegelt):
| Kap. | Figur | Ärmel |
|---|---|---|
| 01 | `dus` (Schlafanzug, Jacke) | 0, erst nach der roten Tür 1 |
| 02 | Rückblick `duo` | – |
| 03 | `dun` im Bad, danach `duo` | – |
| 04 | `du`; Rückblick `du4` | 1 |
| 05, 06 | `du` | 1 |
| 07 | `du` | 1, nach der grünen Tür 2; Zahnarzt nass |
| 08 | `dun` | – |
| 09 | `duw` | 2, nach der gelben 3 |
| 10 bis 23 | `du` (11 mit Rucksack) | 3 |

**Wo steckt die Klinke?** Nur solange sie steckt, führt Nils' Tür dorthin.
- 01 steckt in der Hüttentür, bis DU die rote Tür sieht, dann abziehen und dort anstecken.
- 03 Montag: Bad, bleibt nie stecken; abziehen zeigen, wenn DU weitergeht.
- 06 steckt in der Ankunftstür hinter DU. Der Händler sieht sie dort. Nach Nils' Auftritt abziehen, an `weiter` anstecken.
- 07 steckt in der Kabine, während DU den Strand abläuft. Dann abziehen, durchs Wasser waten, anstecken.
- 09 steckt in der Stationstür. Die Prüfer gehen durch diese Tür. Danach zieht DU sie ab und steckt sie an die gelbe.
- 15 Kammer. 16 nach der Ankunft **abziehen und in die Jacke stecken** (sonst käme Nils sofort).
- 18 Z1 anstecken, sie bleibt dort bis 19 Z11.
- 23 Tür hinten links von innen nach außen, Ankunft Klo; abziehen, Tasche.

**Türen:** immer `k.tuer`. Farben `rot`, `gruen`, `gelb` (2 Flügel). **Nils' Zimmertür** überall gleich: `farbe: '#7a8f5f'`, ab 02 Z6 `schild: 'ANKLOPFEN'`, außen ohne Klinke nur das Vierkantloch (außer im Rückblick 02 vor dem Abreißen und solange DU sie ansteckt), innen immer mit Klinke. Andere Wohnungstüren in der Farbe, die `loch(…)` in der Kulisse nennt. In allen Innenkulissen `raum: true` an `k.tuer` (beide Seiten gleich hell). **Aufschlag:** Nils' Zimmertür geht ins Zimmer auf, Band auf der Seite des Bündels. Die Turmtür geht nach außen auf, Klinke rechts (von außen gesehen). Freistehende Türen haben hinten zwei Stützen und unten ein Holzkeil-Loch. Verbraucht = `ring: 1`, Klinke dreht leer. Der Ring erscheint nur mit `T.verbrauchen`, nie von selbst.
**`hinter`** (was man durch die offene Tür sieht):
| Ziel | Fahrt |
|---|---|
| Nils' Zimmer | `e11_nils_a_ueberdu` (19: `e11_nils_l_ueberdu`) |
| Klasse | `e11_schule_k_klasse` · Schulflur `e11_schule_s_schlange` |
| Wüste | `e11_wueste_t_links` · Strand `e11_strand_t_gegen` · Eis `e11_eis_t_gegen` · Leuchtturm `e11_leuchtturm_n_gegen` / `s_leer` |
| Paris | `e11_klein_paris_tot` · Umkleide in `badu` eingebaut · Zahnarzt `e11_zahnarzt_a_rein` |
| Flur | `e11_flur_a_kreis` |
Fehlt die Fahrt noch, Entwurf rechnen. Türen, die in einer Einstellung nur Hintergrund sind: Fahrt mit `E11_ZU=…` rechnen.

**Nils' Gesicht:** 02 zu sehen. 01 nur Beine unter der roten Tür (die Tür verdeckt alles darüber), 06 Klopapier vor dem Gesicht, 07 nur Spuren, 09 gar nicht. 13 im Schnitt von hinten oder die Faust. Erst 19 Z7 wieder offen, dann in Ruhe.
**Holzkeil** (`holzkeil`, Bleistiftdreieck immer sichtbar): 01 bleibt im Sand liegen und DU steckt ihn beiläufig ein (halb am Bildrand, ohne Betonung), 04 Rückblick groß und Tasche, 07, 09, 17 alle drei, 22 vierter, 23 fünfter.
**Paket:** `paket` mit gelbem Zettel oben. 01 unterm Arm, 04 unters Bett, 14 Blick darauf, 15/16 im Arm, 18 leer fort.
**Leitbilder (Bildaufbau gleich halten):**
- *Faust, zwei Zentimeter* (13 Z1, 18 Z12, 19 Z1): Faust kommt von links, Türblatt rechts, Lücke in der Bildmitte (960, 520), Faust 300 bis 340 px breit, DUs Auge unscharf links oben. 
- *Spalt* (04, 16 dunkel, 19, 23): warmer senkrechter Streifen #ffd27a, rechts der Mitte, Staub darin.
- *Rütteln* (01, 07, 09, 18): dieselbe Haltung, Kamera jedes Mal etwas näher, DUs Gesicht jedes Mal ernster.
**Humor im Hintergrund, nie erklärt:** In 01 läuft hinter DU unscharf eine rote Tür auf zwei Beinen in Hausschuhen durch die Dünen, der Paketbote sieht ihr höflich nach. In 06 bis 09 dürfen Leute und Tiere weiterleben.

## 3. Ton und Musik
Klangnamen: `audio/elevenlabs/klang11/klang.json`. In jeder ersten Einstellung eines Ortes `hall` und Raumklang (`k.sfx('raum', 0, vol, { was: 'wueste' })`, siehe Kopf von `engine/mix11.py`). Türgeräusche setzt `k.tuer` selbst. Schritte auf jeden sichtbaren Schritt.
| Kap. | Raum | Musik |
|---|---|---|
| 01 | wueste / Klasse `klasse_*` | `m_schleich`, ab Z10 aus, ab Z15 `m_spannung` |
| 02 | wohnung | `m_verspielt`, ab Z5 leiser werden, ab Z6 `keine` |
| 03 | wohnung, dusche | `m_ukulele` |
| 04 | flur, uhr | `m_warm`, Rückblick `m_klang`, Ende `keine` |
| 05 | stadt, dann Bad, Küche | `m_ukulele`, Z14/15 `m_schleich` |
| 06 | baumarkt | `m_verspielt2`, Z12 aus |
| 07 | meer | `m_ukulele`, Z6 bis Z7 aus |
| 08 | nacht | keine |
| 09 | eis, sturmwind | `m_verspielt`, ab Z7 `m_spannung`, Z10 bis Z11 **keine**, Z12 `m_verspielt2` |
| 10 | flur (Schule), regen | `m_verspielt2` |
| 11 | menge, dann nacht | `m_ukulele`, Z6/7 `m_warm`, Z9 keine |
| 12 | wohnung, uhr | keine bis Z10, danach `m_traurig` leise |
| 13 | flur, uhr | keine; Topfszene trocken |
| 14 | wohnung, flur (Treppenhaus) | `m_verspielt`, Z14 bis Z16 Stille |
| 15 | wohnung, treppenhaus | `m_schleich`, ab Z7 `m_abschied` leise |
| 16 | meer, ab Z5 sturm + brandung | `m_ukulele` bis Z4, ab Z7 keine, ab Z9 `m_teppich` |
| 17 | sturm gedämpft | `m_warm2`, Z4 darf aufgehen |
| 18 | sturm, brandung, `herz` ab Z5 | `m_spannung2`, ab Z7 keine, Z10 `m_teppich` |
| 19 | sturm, nach Z6 plötzlich drinnen still | **keine** bis Z6, dann `m_warm` ganz leise |
| 20 | wohnung | `m_warm2` leise, Pausen ohne |
| 21 | wohnung, uhr | `m_abschied` ab Z2 |
| 22 | garten (Abend) | `m_abschied`, Z5 bis Z7 keine, Z9 `m_verspielt` kurz |
| 23 | garten (Morgen) | `m_warm`, letzte Zeile ohne Musik |

## 4. Einstellungen
Nummer · Anker · Fahrt · Bild. Fahrten ohne Set gelten für die Kulisse der Überschrift. Das ist der Bauplan; bessere Bildideen sind willkommen, solange Anschluss, Klinke und Zeit stimmen. Eine Zeile über 4 s bekommt immer eine neue Handlung oder einen Schnitt.

### 01 wueste (`e11_wueste_`)
Technik: Dünen mit Rippeln, Sandflug über den Kämmen, Jacke und Schlafanzughose im Wind, Hitzeflimmern, lange Schatten.
1. Z1 · t_auftakt · **Bild 1: DUs Gesicht nah an der Klinke**, rüttelt mit beiden Händen. Kamera zieht weg, bis nur noch Wüste ist. Windrad dreht.
2. [2 'Dienstag'] · Rückblick `e11_klein_zimmera_tuer` · DU gähnt, Haare zerzaust, zieht die Jacke über den Schlafanzug, steckt die Klinke an, reibt sich die Arme. [2 'Warmes'] die Tür geht auf, warmes Licht und Sand kommen herein, Gesicht: oh.
3. Z3 · t_ruettel · DU steht barfuß in Hausschuhen im Sand, sieht an sich herunter.
4. Z4 · t_kreis (Anfang) · Tür, daneben DU. [4 'einziges'] nah auf den schwarzen Ring, Klinke dreht leer. 
5. Z5 · t_spur · DU verschwindet hinten um die Ecke, vorn geht die Hüttentür auf: rote Tür auf zwei Beinen in Hausschuhen, zieht nach rechts hinaus. Tür fällt zu.
6. [5 'Hinten'] · t_hinten · Rückwand mit Schild, DU liest es. [5 'rüttelst'] · t_ruettel · wieder vorn, rüttelt.
7. Z6 · t_kreis · Paketbote steht da, als wäre nichts, Paket, Klemmbrett, freundlich. DU dreht erst die Augen, dann den Kopf.
8. Z7 · t_links, [7 'rechts'] · t_rechts · DU im Vordergrund angeschnitten, sieht hin. Im rechten Bild ganz klein hinten die laufende rote Tür, DU sieht sie nicht (Dünenkamm).
9. Z8 · t_seite · DU fragt trocken. 10. Z9 · Bote hält Block hin, tippt auf die Zeile.
11. Z10 · DU schreibt (Paket unter dem anderen Arm), hinten Hausschuhe im Laufschritt zurück in die Hütte, klack. [10 'drehst'] · t_rot Schwenk.
12. Z11 · t_rot Ende · die rote Tür, ganz ruhig. Farbe tropft in den Sand. 0,4 s stehen.
13. Z12 · t_gegen · DU über die Schulter zum Boten. 14. Z13 „Ja.“ nah auf den Boten, sehr freundlich, 0,6 s. 15. Z14 · er winkt, geht pfeifend in die Dünen, DU sieht ihm nach.
16. Z15 · DU zieht die Klinke aus der Hütte, rennt (t_rot rückwärts), hebt nebenbei den Keil auf. t_rotnah: anstecken, Augen zu, aufmachen, durch, dabei streift der rechte Ärmel den Rahmen.
17. [15 'Eimer'] · `e11_schule_k_tot` · DU platzt mit Sand herein, der Sand läuft über den Boden.
18. Z16 · `k_brandt` · Brandt, ohne aufzusehen. 19. Z17 · `k_tuer` · DU dreht den Ärmel: rot, tropft. Hinten 28 Gesichter.

### 02 abgerissen (`e11_nils_a_`, `e11_flur_`)
Technik: Holzmaserung, Hobelspäne auf dem Boden, Staub im Lampenlicht, Tür mit echtem Gewicht.
1. Z1 · nah: Klinke in DUs offener Hand, Vierkantloch, Kratzer (Flur unscharf, `t_dutuer`). [1 'Bruder'] DU sieht den Flur hinunter zu Nils' Tür ohne Klinke. 
2. Z2 · Rückblick, wärmerer `tint` · flur `a_seite`: DU rennt den Flur entlang, Schulter gegen die Tür. [2 'Nils'] · nils `tot`: Nils singt mit Handy am Ohr, ein Pinsel als Mikrofon, Augen zu. DU steht in der Tür, er merkt es nicht.
3. Z3 · nils `tuer` · DU lacht, krümmt sich, hängt an der Klinke, die Tür schwingt mit. Nils erstarrt, der Pinsel tropft.
4. Z4 · nah · knacks, DU sitzt auf dem Boden, Klinke in der Hand. Beide sehen sie an. 0,4 s.
5. Z5 · `e11_schule_s_schlange` · Kinder singen im Takt (Münder still halten, sie schunkeln), DU dirigiert stolz. [5 'Dir'] hinten steht Nils mit DUs Turnbeutel. Sein Gesicht. DUs Hand sinkt.
6. Z6 · flur `t_ueber` · Schild ANKLOPFEN wird festgeschraubt, Tür zu. [6 'Fünf'] · `t_lang` · ein Flur, zwei Türen; Schnellfolge: DU und Nils kommen nacheinander heraus, warten, bis der andere weg ist.
7. Z7 · `t_dutuer` · DU zuckt mit den Schultern, sieht zu lange hin.

### 03 bad (`e11_klein_`)
Technik: nasse Fliesen spiegeln, Dampf, Tropfen am Hahn, Handtuch schwingt.
1. Z1 · `bad_tuer` · DU zieht, die Klinke fällt ab, klappert. [1 'Schublade'] Schublade, Nils' Klinke. [1 'steckst'] `bad_klinke` nah: anstecken. [1 'Mist'] Denkblase Turnbeutel.
2. Z2 · `badu_tuer` · Tür auf: Umkleide, Beutel im Licht. DU sieht über die Schulter ins Bad, wieder hin. Zahnbürste im Mund.
3. Z3 · drei schnelle Bilder: Hand steckt an / Augen zu / Tür auf (Umkleide, DU greift den Beutel, `umkleide_tuer`).
4. Z4 · flur `t_dutuer`/Küchentür · DU geht, riecht Brötchen, [4 'Zahnarzt'] Gesicht kippt, die Hand drückt schon.
5. Z5 · `e11_zahnarzt_a_rein` · Zahnarzt lächelt, Terminkarte in DUs Hand. Rückwärtsgang.
6. Z6 · nah: `T.verbrauchen` an der Badtür, dann an der Umkleidetür von der anderen Seite; Klinke dreht durch, `ruetteln`. [6 'einmal'] Totale Flur, mehrere Türen mit Ring.
7. Z7 · `moebel_hinein` · Schranktür auf, DU zwischen Mänteln, Ehepaar. 8. Z8 · `schrank_ueberdu` · Becker beugt sich vor. (Es ist Frau Beckers Stimme: Sie ist hier Kundin, mit dem Ehemann.)
9. Z9 · Kühlschrank auf: nur Käse. Katzenklappe: DUs Kopf steckt darin, Katze sitzt davor und wartet. [9 'abgeschlossen'] · `klo_besetzt` · DU rüttelt. 10. Z10 · Tür zu, DU weicht zurück.
11. Z11 · flur `a_lang` · DU zählt mit den Fingern: drei. [11 'Nils'] der Finger zeigt fast auf die Tür hinten links, knickt weg.

### 04 kueche (`e11_kueche_a_`, `e11_flur_a_`)
Technik: Dampf vom Teller, Lichtspalt mit Staub, Teppichflor, im Rückblick Leuchtsterne.
1. Z1 · `kueche_a_teller` → flur `a_teller` · Mama stellt den Teller ab, klopft nicht, streicht den Rock glatt. [1 'Tischler'] hinter der Tür sägt es, Späne kriechen unter der Tür heraus.
2. Z2 bis Z6 · flur `a_kreis`, dazwischen `a_seite` und je eine Naheinstellung · Mama: Hände in der Schürze, wartet auf eine Regung. DU sieht auf den Teller. Z6 trocken, Mama sieht zur Tür und wieder zu DU, 0,6 s.
3. Z7 · `a_spalt` · Licht unter der Tür. [7 'andersrum'] Rückblick `zimmerk_bett`: `du4`, Decke bis zur Nase, Nils (10) kniet im Spalt. [7 'Holzkeil'] · `zimmerk_keil` · Hand schiebt den Keil. 
4. Z8 · Nils (10) an der Werkbank des Opas, Zunge im Mundwinkel, zeichnet das Dreieck; `zimmerk_keil` nah: Dreieck. Kind schläft im Lichtstreifen.
5. Z9 · `zimmera_tot`, `zimmera_paket` · Paket unters Bett. [9 'Zettel'] DU liest fast, das Licht geht aus der Hand, egal.
6. Z10 · `zimmera_kreis` · DU sitzt, zieht den Keil aus der Tasche, Sand rieselt. Dreieck zu uns, DU sieht die andere Seite. 7. Z11 · legt ihn aufs Regal, trocken.
8. Z12 · `zimmera_tuer` · DU sieht durch die offene Tür den Flur hinunter: Licht hinten links. Zieht zu.

### 05 paris (`e11_klein_`)
Technik: nasses Pflaster spiegelt, Markise im Wind, Tauben, Morgennebel um den Turm, Dampf im Bad.
1. Z1 · Wohnungstür von innen auf (`flur_t_wtuer`, hinter Paris), DU hüpft hinaus. [1 'Paris'] · `paris_tot` · Schwenk Turm zur Bäckerei. `paris_tuer` DU kommt mit Tüte und Croissant heraus.
2. Z2 · DU schließt die Ladentür, steckt an, durch. [2 'Dusche'] · `duschezu_tot` · Vorhang geht auf, DU mit Tüte. Schwarzer Ring auf dem Vorhang.
3. Z3 · `dusche_becker` · Frau Becker, Zahnbürste, ohne Schreck. 4. Z4 · `duscher` · Croissant auf den Seifenhalter, sehr höflich. 5. Z5 · sie putzt weiter, DU schleicht hinaus.
6. Z6 bis Z10 · `kueche_t_kreis` (und `kueche_t_tot`) · Mama dreht die Tüte. Z8 DU treuherzig. Z10 Pointe nah.
7. Z11 · flur `t_teller` · Teller mit Croissant. 8. Z12 · Mama. 9. Z13 · `t_ueber` · DU hält ein Croissant mit beiden Händen fest.
10. Z14 · eine einzelne Tür auf dunklem Grund wäre leer: DU vor der eigenen Zimmertür, sie öffnet dreimal auf andere Orte (Strand, Dünen, Eis), DUs Gesicht wird gierig. 0,9 s offen lassen.
11. Z15 · dieselbe Tür fällt zu, Ring. DU sieht zu uns, dann an der Kamera vorbei. Kein eingeblendeter Text.

### 06 baumarkt (`e11_baumarkt_a_`)
Technik: 120 verschiedene Türen, polierter Boden spiegelt, flackernde Röhre, Leute und Gabelstapler hinten.
1. Z1 · `gang` · DU kommt aus `ankunft`, klein im riesigen Gang. [1 'hundertzwanzig'] `seite`, DU geht mit, strahlt, tippt an Türen.
2. Z2 · DU versucht, eine Tür anzuheben, sie kippt langsam, Gegenlehnen, zurück. [2 'Klingel'] DU hält eine Klingel, macht ding.
3. Z3 bis Z5 · `kreis` · Händler taucht auf, Zollstock hinterm Ohr. Z5 klopft auf Eiche, Buche, Kiefer (drei Klänge).
4. Z6 · `klinke` · sein Blick geht an DU vorbei auf die Klinke in der Tür. 5. Z7 bis Z9 · er zeigt an einer Ausstellungstür: Klinke drehen, Gegenklinke dreht mit; Schnittzeichnung mit dem Eisenstift (2 s, `P.reg`). Z9 wackelt: vorn, hinten.
6. Z10, Z11 · `kreis` weiter · DU sieht auf den Boden, 0,6 s.
7. Z12 · `klopapier` · die Tür geht auf, Nils (`nilsa`, Hausschuhe), Klopapier unterm Arm, eine Rolle vor dem Gesicht verdeckt ihn beim Umsehen; links, rechts, sieht 28 Bohrmaschinen. DU mit dem Rücken dazu.
8. Z13 · zu. DU dreht sich um: nichts. 9. Z14 · Händler ruft höflich der Tür nach, zeigt nach vorn (`gegen`, WC-Schild).
10. Rest: DU zieht die Klinke ab, `weiter` ansetzen, Meeresrauschen läuft schon (Anschluss 07).

### 07 strand (`e11_strand_t_`)
Technik: Wellen laufen aus, nasser Sand glänzt und spiegelt, Gischt, Möwen, Kabinenvorhänge und Wimpel im Wind, Fußspuren bleiben.
1. Z1 · `flug` ab der Hälfte · [1 'Zahnarzt'] Terminkarte in DUs Hand flattert. 2. Z2 · `ankunft` · DU breitet die Arme aus. klack. Arme bleiben oben, Augen gehen nach hinten.
3. Z3 · `ruettel`. 4. Z4 · `waerter` · über die Schulter des Bademeisters, er isst ein Eis am Stiel, DU rüttelt klein. 5. Z5 · nah, trocken.
6. Z6 · DU geht den Strand ab (Zeitraffer aus drei Bildern, Sonne wandert, Spuren hinter DU), hinten unscharf öffnet sich die Kabine nicht sichtbar; [6 'steht'] · `gegen` · die grüne Tür im Meer.
7. Z7 · `gruen` · flach übers Wasser. 8. Z8, Z9 · `kreis`. 9. Z10 · er reißt Zettel Nummer 47 ab, watet hin und klebt ihn an die Tür, sehr ordentlich.
10. Z11 · `spuren` · Hausschuhspuren mit Karomuster. 11. Z12, Z13 · `kreis` Ende.
12. Z14 · Keil im Sand, Dreieck, Hand hebt ihn auf. DU watet, steckt an, Ärmel streift die Farbe.
13. Z15 · `e11_zahnarzt_a_tot` · DU sitzt im Stuhl, pünktlich, triefend, Lache, ein Krebs auf der Lampe. Uhr 16:00.

### 08 nachts (`e11_flur_n_`)
Technik: Mondlicht, Lichtstreifen, die Farbe läuft zäh und bleibt in der Teppichkante hängen.
1. Z1 · `e11_klein_zimmern_kreis` · DU wach, starrt an die Decke, Säge, dann Hammer im Takt des Blinzelns. [1 'Tür'] flur `n_teller` · Gelb läuft heraus.
2. Z2 · `n_spalt` rückwärts · DU barfuß davor, beugt sich, nickt fachmännisch. 3. Z3 · Mama im Morgenmantel hinter DU, Arme verschränkt.
4. Z4 · DU. 5. Z5 · Mama, 0,6 s, dann sehen beide auf das Gelb. DU hebt den Fuß: gelbe Zehen.

### 09 antarktis (`e11_schule_f_`, `e11_eis_t_`)
Technik: verwehter Schnee mit Kanten, Schneetreiben in zwei Tiefen, Atemwölkchen bei jedem, Fahnen und Schals im Wind, Eisberge im Dunst.
1. Z1 · `f_reihe` · Regen am Fenster, Brandt mit Pfeife und Schirm. 2. Z2 · DU hebt langsam die Hand. 3. Z3 · `f_turnhalle` · anstecken, Tür auf: Weiß, Schnee weht in den Flur.
4. Z4 · `flug`/`tot` · 28 Kinder im Schnee. [4 'minus'] Thermometer. 5. Z5 · Brandt, unbeeindruckt.
6. Z6 · `reihe` · Schneeengel, Rutsche, Schneemann mit Brandts Mütze. [6 'Klo'] ein Kind hebt die Hand, Knie zusammen.
7. Z7 · Stationstür, Ring. [7 'gucken'] · `gegen` · 28 Gesichter drehen sich nacheinander.
8. Z8 · `ruettel` · Eiszapfen an der Pfeife wächst. [8 'pfeift'] nur Schnee.
9. Z9 · `runde` · alle im Kreis, Schneetreiben wird dicht. [9 'Hand'] DU hält die Hand vor die Augen, sie verschwindet.
10. Z10 · DU ganz nah, Reif an den Wimpern, Wind, Herz leise. **Musik aus.** 0,8 s.
11. Z11 · Schneetreiben reißt auf, `gelb` Fahrt hinüber, ein Umriss. 12. Z12 · Sonne trifft Gelb. 0,6 s. 13. Z13 · Breite: zwei Kinder messen mit ausgestreckten Armen.
14. Z14 · `pruefer` · Tür auf, zu, auf. 15. Z15 · Prüferin beugt sich. 16. Z16 · Keil nah, DU zieht ihn mit Schwung, steckt ein. 
17. Z17 · sie notiert, die drei gehen zur Station (Klinke steckt noch), Tür auf: warmes Licht, zu. Der Letzte putzt sich die Schuhe ab.
18. Z18 · DU. 19. Z19 · Brandt. DU holt die Klinke, steckt sie an Gelb, Zweierreihen gehen durch, jeder Ärmel streift den Rahmen.

### 10 retoure (`e11_schule_s_`)
1. Z1 · `besen` · Tür der Besenkammer, 28 Kinder, Besen fallen, gelbe Streifen, Brandt zählt mit dem Finger, Schneereste schmelzen.
2. Z2 · Tippen auf Mützen. 3. Z3 · Finger zeigt nach unten, bleibt stehen. 0,5 s nur Augen. 4. Z4 · Schwenk hinunter: Pinguin in der Reihe, mit gelbem Streifen an der Flosse. 
5. Z5 · `kreis` · Paketbote um die Ecke. 6. Z6 · er sieht den Pinguin an, ganz sachlich. 7. Z7 · Karton mit Luftlöchern, der Pinguin sieht vom Karton zu DU.

### 11 beliebt (`e11_schule_s_`, `e11_klein_oma_`)
Technik: Sonnenbahnen im Flur, 40 verschiedene Kinder, Abenddämmerung mit Glühwürmchen bei Oma.
1. Z1 · `schlange` lang, DU vorn wie am Schalter mit Klinke. [1 'Eiffelturm'] Kind mit Baskenmütze, [1 'Australien'] Kind mit Schnorchel, sieht auf die Uhr.
2. Z2 · Ende der Schlange, Brandt mit Handtuch, sieht weg. 3. Z3 · vorne, beugt sich leise vor.
4. Z4 · `klassetuer` · Ole, klein, Schuhe ordentlich. 5. Z5 · DU nimmt Anlauf, Ruck am Ärmel. 6. Z6 · nah Ole, sieht auf den grünen Streifen, dann hoch.
7. Z7 · Blick durch die offene Schultür auf Omas Haustür: `oma_klopf` · Ole klopft zweimal leise, DUs Gesicht daneben. [7 'Licht'] `omal_fenster` Überblendung, DU sieht das Licht an. 0,8 s. (Türen: die Schultür führt vor das Haus. Omas Haustür bleibt ihre eigene.)
8. Z8 · schnelle Folge winkender Hände, Türen, Orte, DU mittendrin, lächelt. 9. Z9 · flur `a_seite` · leer. DU geht an Nils' Tür vorbei, Licht darunter, der Schritt wird langsamer. 0,7 s.

### 12 walz (`e11_flur_ak_`)
1. Z1 · `ak_lang` → `ak_kluft` · Kartons, Kluft am Haken, Stoffschwere. DU hält ein Hosenbein auf und sieht hinein.
2. Z2 bis Z4 · `kluft` · Mama zupft Fusseln, Z3 Finger geht über die Knöpfe. 3. Z5, Z6 · `kreis`. 4. Z7 · Mama nah, sie sagt es zur Weste, nicht zu DU. 
5. Z8 · Buchzeichnung (Holzschnitt-Stil, `P.reg`): Wanderer mit Bündel und Stock, geht über Hügel, 5 s, Figuren bewegen sich. 
6. Z9 · DU. Z10 · Mama. 1,0 s **nur DUs Gesicht**, das Lächeln braucht, bis es weg ist. 7. Z11 bis Z14 · immer enger, Schnitt nur auf Gesichter; Z14 Mama legt DUs Handy sanft beiseite (kein Trost mit Worten).
8. Z15 · Kreis auf der Landkarte am Flurbrett, Mama zieht mit dem Finger. 9. Z16 · Mama sieht aus dem Fenster, Hände halten die Weste.
10. Z17 · DU, Klinke in der Hand; Spiegelung: Wüste, Paris, Eis blitzen als Bilder an der Fotowand auf. 11. Z18 · `ak_ueber` · Tür hinten links, Schild, DU klein. 0,8 s.

### 13 faust (`e11_flur_s_`)
Schnittbild: Wand in der Mitte, links Flur (im Bild rechts/links nach Kulisse), auf beiden Seiten eine Figur. **Beide heben gleichzeitig die Hand, keiner weiß es.**
1. Z1 · `s_tot` · DU vor der Tür. Leitbild Faust. 1,0 s. 2. Z2 · DU übt lautlos (Mund zu, nur Mimik und Hände). 3. Z3 · `s_zuihm` · Nils, von hinten halb, hebt die Hand. Beide zwei Zentimeter. 1,0 s.
4. Z4 · beide lassen sie sinken, im selben Moment. 5. Z5 · DU räuspert sich, Topf, noch zwei (Stapel aus der Küche, `topf`), echte Fallzeiten, kippeln aus. Drinnen Musik, Licht wackelt im Takt.
6. Z6 · DU sitzt an der Wand, Rücken an Rücken mit Nils (Schnitt), Handy, Chat nah. 7. Z7 · drei Punkte; Nils tippt, löscht, tippt; DU setzt sich auf. 8. Z8 „Was.“ DUs Gesicht. 9. Z9 „Nix.“, Handy sinkt, `s_tot`, beide Köpfe an derselben Wand. 0,8 s.

### 14 hut (`e11_kueche_t_`, `e11_flur_tk_`)
1. Z1 · `kluft` · Bürste, Staub in der Sonne. 2. Z2 bis Z6 · Mama bügelt/bürstet, DU isst Müsli; Z6 Pointe nah. 3. Z7 · DU atmet auf, schaukelt mit dem Stuhl, strahlt in die Schale. [7 'bleibt'] Faust unterm Tisch.
4. Z8 · Klingel, Löffel bleibt in der Luft. 5. Z9 · `tk_wtuer`, Bote in der Tür. 6. Z10 · DU schiebt sich hinaus, Tür zu im Rücken. `podest`. 7. Z11 bis Z13 · `podest`, Schnitt auf Gesichter.
8. Z14 · Bote sieht DU an. Freundlich. **1,0 s, beide atmen.** 9. Z15 · Block dreht sich, Unterschrift, Sand rieselt. 10. Z16 · `e11_klein_zimmer_paket` · Fahrt unters Bett. DUs Augen.
11. Z17 bis Z20 · DU mit dem Rücken an der Tür, Mamas Stimme dumpf; Bote spielt sofort mit. 12. Z21 · Postkarte mit Pinguin am Klemmbrett. Bote geht die Treppe hinunter.

### 15 nachbarn (`e11_flur_t_`, `e11_kueche_t_`)
1. Z1 · Küche `suchen` · Uhr drei. DU im Kühlschrank, Briefkasten (Hand kommt innen heraus), Waschmaschine, noch einmal Waschmaschine. 2. Z2 · Zimmer `paket`, DU geht pfeifend am Bett vorbei, der Fuß schiebt das Paket tiefer.
3. Z3 · Mama, Hände in den Hüften. DU sehr gerade. 4. Z4 · `opa` Tür zu. 5. Z5 · `becker`, sie mit Lockenwicklern. 6. Z6 · sie zeigt auf DU hinter Mama, DU ist schon halb weg.
7. Z7 · `zimmer_kreis` · DU auf dem Bett, Paket auf dem Schoß. Licht wandert. [7 'Drei'] DU sieht zur Wand, dahinter Nils' Werkzeug beim Einpacken (leise). 8. Z8 · Hände schließen sich fester um den Karton. Kein Trick im Gesicht, nur Angst.
9. Z9 · `kammer` · DU mit Paket, Blick zurück zur Tür hinten links, anstecken, Augen zu. Tür auf: Meer. Mamas Schritte kommen. Durch.

### 16 leuchtturm (`e11_leuchtturm_n_`, ab Z5 `s_`)
Technik: Wellen mit echter Höhe, Gischt an den Stufen, nasser Stein spiegelt, Sturmwolken in Schichten, Leuchtfeuer-Strahl im Dunst, Blitz mit Licht auf der Szene (Donner später).
1. Z1 · Beginn auf DUs Gesicht in der Tür, dann `n_flug`. [1 'Wal'] ein Wal bläst, taucht. 2. Z2 · Tür fällt zu, Ring. `n_kreis` · DU zieht die Klinke ab, steckt sie in die Jacke. [2 'Kein'] Handy ohne Balken.
3. Z3 · `n_seite` · zu einer Möwe. 4. Z4 · DU setzt sich, sieht erwartungsvoll neben sich ins Leere, rückt zur Seite, damit die Tür Platz hat.
5. Z5 · Zeit vergeht in drei Bildern: Wind (`n_seite` dunkler), [5 'Welle'] `s_treppe`, [5 'kalt'] `s_sitz` Knie am Kinn, Uhr. 
6. Z6 · Paket auf dem Schoß, Klebeband, Seidenpapier, Hut. [6 'rutscht'] Hut fällt auf die Nase. 7. Z7 · **Innenbild unter dem Hut: dunkel**, nur Atem, dann ein Auge. Kein Spalt. 0,9 s.
8. Z8 · Finger am gelben Zettel, das Papier flattert. 9. Z9 · Zettel nah, Handschrift, Stimme des Boten; Rückblende `e11_wueste_t_seite` kurz: Bote vor der roten Tür auf zwei Beinen. 10. Z10 · DU.
11. Z11 · Rückblende: eine Tür mit zwei Händen links und rechts, Hausschuhe, der Bote notiert. 1,0 s. 12. Z12 · Bote sieht über die Tür hinweg zu DU am anderen Ende, der rüttelt. Zurück auf DUs Gesicht unter der Krempe. **1,4 s**, erst Augen, dann Mund.

### 17 farben (`e11_leuchtturm_s_`)
1. Z1 · Ärmel nah, Finger fährt über jeden Streifen; je Farbe 1 s Rückblende (Rot Wüste, Grün Meer, Gelb Eis). 2. Z2 · `s_keile` · drei Keile hintereinander auf den Stein, alle Dreiecke in dieselbe Richtung. [2 'oben'] das Dreieck vom Kinderzimmer (04) überblendet. 1,0 s.
3. Z3 · DU nah, Wind. 4. Z4 · dreimal dieselbe Einstellung: Tür auf zwei Beinen durch Sand, Wasser, Schnee, Nils von hinten, schwer, schief, Hausschuhe. Musik geht auf. 1,0 s DUs Gesicht, Augen werden feucht (`traenen` höchstens .5).
5. Z5 · Hut in beiden Händen. 6. Z6 · Uhr 17:40, DU steht auf.

### 18 nichts (`e11_leuchtturm_s_`)
1. Z1 · `s_ruettel` · anstecken, leer drehen, rütteln, Hände rot. [1 'drehst'] · `s_dreht` · hoffnungsvolles Gesicht. 2. Z2 · `s_gegen`. 0,5 s.
3. Z3 · DU kneift die Augen zu, Finger zählen, dreht sich ganz herum. 4. Z4 · `s_leer`. 5. Z5 · Totale `s_tot`, der Ruf geht unter, Welle. 0,8 s, Herz.
6. Z6 · `s_treppe` · Welle holt den Karton (Hut in DUs Hand). 7. Z7 · DU mit Rücken an der Tür, rutscht herunter. Rückblende Spuren `e11_strand_t_spuren`. 8. Z8 · Rückblende Prüfer an der Station. DUs Augen beginnen zu arbeiten.
9. Z9 · Klinke im Schloss nah, Schnitt durch die Tür: Stift, zweite Klinke. 10. Z10 · Kamera fährt durch den Schnitt: dahinter Nils' Zimmer, warm, Nils auf dem Bett, sieht auf seine Klinke. 1,0 s. (Montage erlaubt: Wüste, Strand, Eis, jedes Mal dasselbe Zimmer hinter der Tür.)
11. Z11 · drei harte Schnitte. 12. Z12 · Leitbild Faust beginnt: DU sieht auf die eigene Hand. Wind fällt weg. 1,2 s.

### 19 klopfen (`e11_leuchtturm_s_`)
1. Z1 · `s_klopf` Leitbild. Nach „Zentimeter“ 1 s nichts, dann **drei Schläge** (`klopfen_anL`, `klopfen_turm`), nicht laut. Danach 0,8 s warten. 
2. Z2 · DU zuckt, Stimme durch die Tür (`stimme`, was: 'tuer'). 3. Z3 · DUs Mund geht auf, zu. 4. Z4 · kleinlaut. 5. Z5 · Gesicht an der Tür. **1,6 s**, nur Wind. 
6. Z6 · Riegel. Leitbild Spalt: Licht wandert über DUs Gesicht, Sturm draußen wird leise. 7. Z7 · `s_offen` · Nils, zum ersten Mal ganz: Weste, Knöpfe, Hausschuhe, Hände bunt (Blick nach unten, dann hoch).
8. Z8 bis Z10 · Schuss, Gegenschuss, sehr wenig. Z10 Mundwinkel. 0,8 s. 9. Z11 · DU zieht die Klinke ab, geht hinein, tropft. `e11_nils_m_kreis` Tür zu; auf: `l`, Flur mit Mamas Karton. Nils zieht die Braue hoch.

### 20 klo (`e11_nils_l_`)
Technik: goldene Sonnenbahn mit Staub, leere Regale mit hellen Stellen an der Wand, Farbkleckse, Späne.
Grundlage `kreis`, `ueberdu`, `uebernils`, `bank`, `werkzeug`, dazwischen Rückblenden aus Nils' Sicht (`e11_nils_a_tuer` mit `k.tuer` und dem Ort dahinter, je 1 bis 2,5 s).
1. Z1, Z2 · Schild ANKLOPFEN an der offenen Tür, Nils zeigt darauf. 2. Z3 · Klinke in der einen, Klinke an der Tür. 3. Z4 · DU nickt, versteht noch nicht alles.
4. Z5 · Rückblenden: Nils mit gekreuzten Beinen macht die Tür auf: Wüste; Baumarkt; Meer bis zum Knie, Hausschuh schwimmt weg. 5. Z6 · die Klinke an der Wand wackelt, er seufzt, holt Holz. 6. Z7 · DU leise.
7. Z8 · Nils zuckt mit den Schultern, sieht weg. **0,9 s DU.** 8. Z9, Z10 · trocken. 9. Z11 bis Z17 · Prüfer im Zimmer aufgereiht (Rückblende), Stempel; Z17 Nils stolz, schließt die Schranktür, sie klemmt.
10. Z18, Z19 · leeres Holzregal, ein Span. 11. Z20 · Nils sieht DU zum ersten Mal lange an. 12. Z21. 13. Z22 · klar. 14. Z23 · kleiner, er putzt sich einen Fleck von der Hand. 0,8 s.

### 21 aufsetzen (`e11_nils_l_`)
1. Z1 · Uhr 17:52, Hut hinter dem Rücken (`hut_ruecken`), im Spiegel oder Fenster sieht Nils ihn. 2. Z2 · DUs Finger am Hut, Krempe biegt sich. 1,0 s.
3. Z3 · Nils setzt sich auf die Bettkante, DU auf Zehenspitzen, beide Hände, langsam. Der Hut sitzt. 0,8 s Hände bleiben noch an der Krempe. 4. Z4 · Nils tippt an die Krempe.
5. Z5 bis Z9 · `kreis` langsam, Gesichter auf gleicher Höhe. Z7 DU sieht auf die Füße. 6. Z10 · Klinke in DUs Hand, seine bunte Hand schließt sie. 7. Z11. 8. Z12 · er steht auf, Knie zusammen, ab. DU lacht das erste Mal seit 12.

### 22 ortsschild (`e11_schild_a_`)
Technik: Abendsonne, lange Schatten, Gras und Kluft im Wind, Mücken im Gegenlicht, Dorf mit Rauch.
1. Z1 · `tot`, klettern; [1 'bleibt'] `oben`; [1 'Mama'] `blick`/`kreis`, je Name ein Gesicht: Mama hält sich an der Schürze, Becker winkt mit einem Croissant, Brandt nimmt die Mütze ab, DU.
2. Z2 · `sprung` echte Fallzeit (2,3 m = 0,69 s), Knie, Staub. Er richtet sich auf, Rücken zu uns. 0,8 s. 3. Z3 · `weg`, `fern` · Schritte exakt, Hut wird kleiner.
4. Z4 · DU geht einen Schritt vor bis zum Schild. Mund auf, zu. 5. Z5 · `klopf` · Knöchel am Blech, drei Schläge wie in 19. **1,8 s.**
6. Z6 · Tele: bleibt stehen, dreht sich nicht. Hand in die Tasche, etwas fällt, geht weiter. 7. Z7 · `keil` · fällt, kippelt, bleibt mit dem Dreieck nach oben liegen. 1,4 s, hinten klein DU.
8. Z8 · Mama, `kreis`. 9. Z9 · DU, Blick auf die Klinke, Mundwinkel. 0,9 s.

### 23 offen (`e11_wagen_m_`)
Technik: Bodennebel in zwei Schichten, Tau, Pfützen spiegeln, Atem, Rauch aus dem Schornstein.
1. Z1 · Postkarte nah am Kühlschrank (nur ein Ort, ohne Namen lesbar zu erzwingen), DUs Finger tippt darauf. 2. Z2 · Flur: DU an der Tür hinten links, **klopft kurz, obwohl keiner da ist**, geht durch; `klo`, DU kommt heraus, Tüte dampft.
3. Z3 · `schwenk`, `keil` · Spalt, Keil, Dreieck. 4. Z4 · `kreis`/`nah` · DU geht die Stufen hoch, bleibt stehen, hebt die Hand. Klopft. **2,0 s.** 5. Z5 · `nah` langsam heran, der Lichtspalt liegt auf DUs Gesicht, Lächeln. Ende auf dem Gesicht, höchstens 1 s nach „offen“. Kein Schwarz, kein Abspann.

## 5. Fallen
- Seitenfalle: `L`/`R` sind Bildseiten von vorn. Bunter Ärmel und Schreibhand = `L`.
- Klinke sitzt auf 0,92 m. Figur neben die Klinke stellen, Schwenkbereich 0,86 m frei. Türblatt verdeckt Nils nur, wenn die Kamera flach steht.
- Hut aufsetzen: Nils sitzt. Danach `sp: { hat: 'hut' }`.
- Rückblenden erkennt man am Schnitt, am wärmeren `tint` und am Ton, nie an Text.
- Weite Bögen (`*_kreis`): zuerst Entwurf, Lücken unter 1 %.
- Erst Vorschau (`sheet`), jede Berührung von Hand und Ding einzeln groß ansehen, dann Endfahrten, dann rendern.
- Nur rechnen, was gebraucht wird: höchstens 5 bis 7 Fahrten je Kapitel, mehrfach nutzen.

## 6. Fertig heißt
`check` ohne Fehler · Kapitel stumm gerendert (1920×1080, 60 Bilder/s) · mit 4 Bildern je Sekunde ganz angesehen, auch von jemandem, der es nicht gebaut hat · `engine/standbild.py` ohne Meldung · Datei nach `uebergabe/ep11/NN_kapitel.mp4` (unter 90 MB) und Geräusche `uebergabe/ep11/events_<teil>.json` · gepusht · eine kurze Meldung an die Leitung.

**Endfahrten:** Nach jeder `--final`-Fahrt die letzte Zeile `Luecken` ansehen. Über 0,15 % eine Stütze an der schlechtesten Stelle ergänzen und neu rechnen, sonst verschmiert der Bildrand. Kreisfahrten sind am heikelsten.

**Holzkeil überall gleich:** helles Holz, Bleistiftdreieck auf der Schräge, Spitze zum dicken Ende. Auf dem Boden `H.keil(k, [x, y, z], rot, { g })`, in der Hand die Requisite `holzkeil`. `H.traegt` malt jetzt dieselben sechs Felder je Flügel wie `k.tuer`.
