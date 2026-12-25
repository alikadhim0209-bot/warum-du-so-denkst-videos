# Folge 9: Regieplan

Verbindlich für alle vier Teile (A, B, C, D). Skript ist fest. Wo dieser Plan und `plan.md` sich widersprechen, gilt `plan.md`; Schattentabelle, Paare und Hinweise dort sind Fakten.
Engine: Version 2 (`ENGINE.md`), alle Shots in `ep09-schatten/shots3d/NN_kapitel.js`, immer mit `V2=1`.

**Die Zeiten sind noch vorläufig (Platzhalterstimmen).** Später kommen echte Stimmen, alle Zeiten ändern sich um etwa 5 bis 15 Prozent. Deshalb:
- Jeder Shot, jede Geste, jede Pointe, jedes Geräusch hängt an **Zeile oder Wort** (`S([3, 'Fenster'], …)`, `k.l(3)` = Anfang und `k.le(3)` = Ende von Zeile 3, `k.w('Fenster')`). Nie an Sekunden der Folge, nie an Bildnummern.
- Haltezeiten sind Mindestwerte vor dem nächsten Anker, keine festen Längen. Wird die Zeile kürzer, darf das Halten bis auf 0,3 s schrumpfen, der Anker bleibt.
- Fahrten haben rund **25 Prozent Längenreserve**: `k.weg([0, .75 …])` im Entwurf, letzte Stütze weiter weg als nötig. Bewegungen von Figuren enden 0,2 s vor dem Shot-Ende oder laufen am Ort aus.
- Sekunden in Abschnitt 1 und in den Überschriften von Abschnitt 4 sind nur zur Orientierung.

Inhalt: 1 Verteilung · 2 Regelbild und Durchläufer · 3 Kulissen und Fahrten · 4 Einstellungsplan · 5 Hinweise und Fallen · 6 Befehle

---

## 1. Verteilung

Gesamt (Platzhalter) 1034,7 s. Schnittgrenze = Beginn der ersten Zeile des Kapitels minus 0,24 s (macht die Engine).

| Teil | Kapitel | von bis (s) | Sekunden |
|---|---|---|---|
| **A** | 01 hook, 02 frueh, 03 armlehne, 04 kissen, 05 popcorn, 06 foto | 0,0 bis 254,7 | 254,7 |
| **B** | 07 regnet, 08 statue, 09 monika, 10 werbung, 11 prinz, 12 wurst | 254,7 bis 499,3 | 244,6 |
| **C** | 13 hell, 14 repariert, 15 zwei, 16 sonne, 17 umkleide, 18 fensterplatz, 19 waffeln, 20 sack | 499,3 bis 773,1 | 273,8 |
| **D** | 21 drei, 22 wolke, 23 baer, 24 epilog | 773,1 bis 1034,7 | 261,6 |

| Kapitel | s | | Kapitel | s | | Kapitel | s |
|---|---|---|---|---|---|---|---|
| 01 hook | 42,7 | | 09 monika | 52,5 | | 17 umkleide | 47,1 |
| 02 frueh | 49,5 | | 10 werbung | 39,1 | | 18 fensterplatz | 19,9 |
| 03 armlehne | 50,5 | | 11 prinz | 32,8 | | 19 waffeln | 31,3 |
| 04 kissen | 33,8 | | 12 wurst | 44,3 | | 20 sack | 39,0 |
| 05 popcorn | 44,9 | | 13 hell | 31,5 | | 21 drei | 100,6 |
| 06 foto | 33,4 | | 14 repariert | 33,4 | | 22 wolke | 94,5 |
| 07 regnet | 35,6 | | 15 zwei | 50,0 | | 23 baer | 25,7 |
| 08 statue | 40,2 | | 16 sonne | 21,6 | | 24 epilog | 40,9 |

**Übergaben zwischen den Teilen** (letztes Bild / erstes Bild):
- A → B: das fertige Klassenfoto mit Ofenhandschuh. Harter Schnitt auf den Schulhofboden, derselbe Tag, DU trägt wieder nichts an den Händen, die Haare sind wieder normal.
- B → C: der Ball in Wiebkes Tor, sie guckt zu DU. Harter Schnitt: Fahrradständer, Flutlicht aus, gleiche Kleidung (`wiebketor`, DU mit Wurstpappe in der Hand).
- C → D: der leere Sack im Gras, Uhr zeigt 14:58. Harter Schnitt: DU rennt schon. Standorte von Häuschen, Seil, Monika und Publikum genau wie in 20.
- Drei Bilder kommen zurück und werden deshalb **mit derselben Datei, derselben Fahrt und denselben Standorten** gebaut: Schulhofbank 01 ↔ 14 ↔ 24 (A, C, D) · Bushaltestelle 07 ↔ 14 ↔ 22 (B, C, D) · Fernseher 10 ↔ 22 (B, D). Die Standorte stehen in Abschnitt 3 und als `H.PL.…` in `_h.js`; niemand legt eigene an.

Geteilte Dateien, die **vor** den vier Teilen fertig sein müssen: `cast.js`, `shots3d/_h.js` (Kürzel, Plätze, Schattenhelfer), `shots3d/_e9.js` (alle Requisiten `e9_…`), die Engine-Ergänzung aus 2.1, Kulissen aus Abschnitt 3. Wer während des Bauens etwas ergänzt, ergänzt am Ende der Datei und ändert keine bestehende Zeichnung.

---

## 2. Regelbild und Durchläufer (verbindlich)

### 2.1 DUs Schatten (`H.schatten`), der wichtigste Baustein der Folge
Der Schatten ist eine **eigene Figur, von der man nur den Umriss sieht**. Er hängt an DUs Füßen, liegt flach auf Boden, Stufe oder Wand und tut, was DU in sechzig Minuten tut.

**Aussehen (überall gleich):**
| | DUs Schatten | Schatten aller anderen |
|---|---|---|
| Farbe | dunkelblau **`rgb(22, 40, 122)`** = #16287a | wie die Kulisse (`BODEN` in `engine/fahrt.js`) |
| Deckkraft | **.62** draußen, .55 mit Lampe, .42 je Schatten bei vier Flutlichtern | wie die Kulisse (.46 bis .6) |
| Rand | scharf: Unschärfe 1,2 px im Schattenriss | weich: 3,2 px |
| Haltung | eigene Pose (Zukunft) | Pose der Figur |
| Bewegung | eigene, etwas knapper und schneller als DU | – |

Daneben steht klein **die Uhrzeit, für die er gilt** („9:12“): Schrift `Lilita`, 46 px, Farbe **#2b46c8**, Rand weiß 8 px, an einem Weltpunkt neben dem Schattenkopf (`k.p3`), aufrecht zum Betrachter, Einblendung 5 Bilder, höchstens 1,4 s, einmal je Szene.

**Wann ist er zu sehen?** Draußen in der Sonne und unter einer Lampe immer, außer die Tabelle in `plan.md` sagt „weg“. Steht dort nichts, tut er etwas Alltägliches, das nicht zu DU passt (gehen, sitzen, lesen, Zähne putzen), ruhig, ohne Label, nie als zweiter Witz neben der Pointe. In Räumen bei Tag ohne direkte Sonne oder Lampe (KU, KS außer `wand`, FL ohne Lampe) wird er weggelassen. In 24 fällt er ganz ruhig auf Wiebke und die Bank. Von 14:00 bis 16:00 am Samstag gibt es ihn nirgends.

**Bauart (Engine-Hilfe, klein und rein ergänzend).** `schatten()` in `engine/fahrt.js` prüft heute schon für jeden Kulissenpunkt per Strahl zur Sonne, ob ihn eine Figur verdeckt; dadurch knickt ein Schatten von selbst an Stufe und Wand um. Es fehlen nur Stellschrauben. Neu ist ein Objekt `o.umriss`, das `k.actor` und `k.prop` nur durchreichen; ohne `umriss` rechnet alles Bit für Bit wie bisher (Vorher-nachher-Vergleich an drei alten Shots gehört zur Abgabe):
| Feld | Bedeutung |
|---|---|
| `rgb`, `kraft` | Farbe und Stärke statt `BODEN` |
| `kante` | Unschärfe des Schattenrisses in px (Standard 3,2) |
| `sonne: [x, y, z]` | Lichtrichtung (Weg des Lichts, z negativ) statt `fahrt.json`, für Lampen und Flutlichter; auch Liste für mehrere |
| `karte: false` | Sonnenkarte nicht beachten (Innenraum, Lampe). Draußen bleibt sie an: im Kulissenschatten ist auch DUs Schatten nicht zu sehen |
| `weit` | Reichweite in m statt 4,5 (nötig: Klassenwand 6, Abendsonne 23 bis 6) |
| `nur: true` | die Figur selbst wird nicht gezeichnet und verdeckt nichts, nur ihr Schatten |
| `kontakt: 0` | kein Kontaktfleck |

**Aufruf für die Teile (`shots3d/_h.js`), so und nicht anders:**
```js
const du = H.du(k, [0, 0, 0], 20, { emo: 'neutral' });                // DU: von Haus aus schlag: 0, also nie ein normaler Koerperschatten
H.schatten(k, du, { uhr: '9:12', legs: 'run', arms: 'run', ente: 1 }); // eigene Haltung; VOR der Figur DU und vor allen anderen aufrufen ist erlaubt, der Helfer malt ihn auf den Boden
H.schatten(k, [0, 0, 0], { an: H.wackel(k.w('Wackelkontakt')), ... }); // geht auch nur mit dem Fusspunkt
```
| Option | |
|---|---|
| `emo, arms, legs, kopf, lean, rot, hold, seat …` | wie bei `k.actor`, Keyframes erlaubt. `dreh` ist die Ansicht **von der Sonne aus**: fast immer 70 bis 90 oder −70 bis −90 (Profil), damit der Umriss lesbar ist |
| `ente, helm, sack, brot, frikadelle, eis, chips, handschuh, kissen` | Zubehör, das mit im Umriss steht |
| `an` | 0..1 oder Keyframes. `H.wackel(t0, { weg: s })` = Flackern (1, 0, 1, 0, .6, 0 in 0,45 s), dann weg; mit `weg` nach s Sekunden Bildzeit wieder da, ebenfalls flackernd |
| `hoch` | Fußpunkt über dem Boden (Getränkekiste .33): der Schatten steht dann „viel zu hoch“ |
| `sonne`, `weit`, `lampe` | `lampe: [x, y, z]` rechnet die Richtung vom Lampenort zum Fuß aus. Steht DU näher als etwa 1 m an der Lampe, wird er riesig: dann `sonne` von Hand setzen |
| `uhr` | Beschriftung |

**Was der Helfer selbst sicherstellt (und die Prüfung einzeln ansieht):**
1. Fußpunkt des Schattens = Fußpunkt von DU, auf 1 cm; läuft DU, läuft er mit. Hüpft oder springt der *Schatten*, bleiben die Füße trotzdem am selben Punkt hängen, nur der Umriss hebt ab.
2. Auf Gras wird er wie jeder Schatten auf die Halme gelegt (kein Aufkleber). Halme vor den Schuhen bleiben vor den Schuhen.
3. Auf der Wand steht er aufrecht, am Knick Boden/Wand ohne Lücke.
4. Er liegt unter allen Figuren und Requisiten und wird nie von einem zweiten Schatten doppelt dunkler: wo schon ein anderer Schatten liegt, zählt der dunklere.
5. Er zeigt nur DU und was DU trägt. **Nie** Stuhl, Kiste, Wiebke, Ball.
6. **DU hat nirgends einen normalen Körperschatten.** Erlaubt ist nur ein ganz schmaler Kontaktfleck direkt unter den Sohlen (`breit: .14`, Stärke .3), in jedem Shot gleich, auch wenn der Schatten fehlt. Deshalb nie `k.actor('du', …)` direkt, immer `H.du`. Requisiten in DUs Hand ebenfalls mit `schatten: 0`.
7. Steht jemand vor DU (01, 07, 10, 13, 21, 24): kein Schatten von DU, und DU selbst wird von `H.du(…, { imschatten: 1 })` einen Ton kühler und dunkler (Multiplikation mit #b9c4ea, Stärke .55).

**Prüfstrecke des Helfers** (vor den Kapiteln, Bogen zeigen): (a) `sportplatz_n2` Rasen, Pose Rennen mit Ente · (b) `e7_flur_reihe` Boden und Wand, Pose beide Arme hoch · (c) `klasse_e2k5` flache Sonne auf die Wand rechts, `hoch: .33` · (d) vier Richtungen gleichzeitig auf Rasen · (e) Flackern als Bilderreihe · (f) DU geht 2 m, Schatten bleibt an den Füßen. Je Fall ein Bild mit und eins ohne Schatten.

### 2.2 Einrasten (`H.einrasten(k, du, t)`)
Trifft ein, was der Schatten vor einer Stunde gezeigt hat, legt sich **sein Umriss als dünne Linie auf DUs Körper**: Farbe **#4fa8ff**, 7 px, außen 3 px Weiß mit .5. Er kommt vom Boden hoch (0,2 s, von 1,12-facher Größe auf 1), steht 0,35 s, verblasst in 0,3 s. DU hat in diesem Moment genau die Pose des Schattens (dieselben Posenwerte benutzen: `H.POSE.rennEnte`, `.nase`, `.verbeugt`, `.helm`, `.biss`, `.jubel`, `.kartoffel`, `.kratz`, `.kiste` …).
Ton: `click` (.45) + `tock` (.3), trocken. **Kein Klingeln**, das gehört der Eieruhr.
Vorkommen: 01 (rennt), 02 (niest), 04 (fällt), 05 (schreibt), 06 (Nase), 08 (dritte Verbeugung), 09 (Kopf ein), 10 (Chips), 11 (beißt ab), 12 (jubelt), 20 (hüpft), 21 (Bücken, Umdrehen: zweimal, leise), 23 (kratzt), 24 (Ellenbogen). Nicht in 14: das Bild zeigt nur, dass DU nichts merkt.

### 2.3 „Wackelkontakt“
Der Schatten flackert wie eine Lampe und ist weg (`H.wackel`). Ton: `spark` (.10) beim Flackern, dazu **ganz leise** `creak` (.08), das Aufziehen der Eieruhr. Irgendwo am Rand sieht man kurz **Wiebkes Hand in der Jackentasche** (Requisite `e9_tasche`, mintgrüner Stoff #8fd6b4, 0,7 s, Anschnitt unten rechts, nie mittig, nie benannt). Vorkommen: 01 (ohne Hand, wir kennen sie noch nicht), 07, 10. In 15 flackert er auch, dann bleibt er weg; kein Knarren (Wiebke ist zu weit weg).

### 2.4 Die Stelle ohne Schatten
Von 15 („Und er ist weg.“) bis 21 ist neben DU **nur sonniges Gras**. Jule, Ente, Papa, Pfosten: alle haben Schatten im selben Bild. Mindestens ein Shot je Kapitel (15 bis 20) zeigt das nebeneinander, ohne dass jemand darauf zeigt. Kein leerer Umriss, kein Leuchten, kein Pfeil.

### 2.5 Eieruhr und die große Uhr
- **Eieruhr** `e9_eieruhr`: eiförmig, weiß #fffdf4 mit rotem Drehring #e2483d, 60 Striche, abgewetzte Stelle am Griff. Aufziehen = `creak` leise, Ticken = `tick` (.12, alle .5 s), Klingeln = `ding` ×3 in 0,4 s (.35). Immer dieselbe Mischung; in 10 nur .10 unter der Filmmusik.
- **Große Uhr** `H.uhr(k, '14:00')` ab 15 bis 21: Kreis mit sechzig Strichen, Durchmesser 190 px, Mitte x 1770, y 150, Ring #fffdf4, Striche #2a2140, verbrauchte Striche verschwinden (Deckkraft .15), der nächste Strich rot #e2483d. **Keine Ziffern.** Voll um 14:00, leer genau beim Klingeln (21, Z18). Einblendung am Kapitelanfang 0,3 s, bleibt dann bis Kapitelende stehen, in Nahbildern mit Kopf im Eck darf sie weg. Stand je Kapitel: 15 ab Z9 voll, Ende 59 übrig · 16 56 · 17 48, ab Z10 34 · 18 24 · 19 15 · 20 3, Ende 2 · 21 1 bis 0 (läuft sichtbar, an Papas Zahlen gekoppelt).

### 2.6 Wiebkes Jacke
Jeansjacke Mintgrün **#8fd6b4**, Nähte #5fa888. Flecken nur dazu, nie weg, immer an derselben Stelle (Werte `flecken: n` in `cast.js`, rückwärtig gezeichnet, von hinten sichtbar):
| ab | Fleck | Farbe |
|---|---|---|
| 01 Z14 | nasser runder Ballabdruck mit Fünfeckmuster, Rückenmitte rechts | nass #5b9a84, danach trocken #9fb79a |
| 07 Z11 | braune Spritzer untere Hälfte | #8a6238 |
| 09 | grüner Streifen linker Ärmel | #6f9a4a |
| 12 | (Torwarttrikot, Jacke hängt am Pfosten) | |
| 15 bis 21 | Teig, zwei helle Kleckse vorn | #f4dfae |
| 21 Z19 bis 23 | ganzer Rücken nass, Umriss heller Rand | #5b9a84 |
| 24 | **frische Jacke, kein Fleck** | |

### 2.7 „Du stehst mir im Licht!“ „Ich weiß.“ (01, 07, 10, 21, 24)
Immer dieselbe Einstellung im Profil: Licht von links bzw. von dort, wo Wiebke steht, Wiebke links groß, DU rechts klein, DU guckt auf den Boden **zwischen** beide, nie zu ihr hoch. „Ich weiß.“ sagt Wiebke mit halb geschlossenen Lidern über DU hinweg, danach **0,5 s halten**. In 13 bleibt das „Ich weiß.“ aus. In 21 guckt DU zum ersten Mal hoch. In 24 sind die Plätze getauscht. DU guckt vorher **kein einziges Mal** gerade in Wiebkes Gesicht; wer das verschenkt, verschenkt das Finale.

### 2.8 Ellenbogen auf dem Kopf (`H.ellenbogen(k, wiebke, du)`)
Wiebke steht schräg hinter DU, Unterarm waagerecht, Ellenbogen genau auf dem Scheitel, Hand hängt locker oder hält etwas. DUs Kopf sinkt 3 cm ein (`dy`, weich in .25 s). 03 mit Joghurtlöffel · 09 auf dem Helm (`knock` leise) · 13 bleibt auf halber Höhe stehen · 19 DUs eigene Hand, da ist nichts · 21 statt einer Rede · 24 DU auf der Kiste auf Wiebkes Kopf.

### 2.9 „Kratz mich mal am Rücken.“
Wiebkes Zeichen: eine Schulter hoch, Hand über die Schulter, kommt nicht hin (`arms: 'scratch'`, ein Versuch, dann hängen lassen). 03, 07 (reibt am Schild), 12 (mit Handschuhen), 21 (Wasserstrahl), 23.

### 2.10 Weitere Durchläufer
- **DU guckt nach unten.** Ruheblick `look: [x, .55]`, Kopf `pitch` .25. Bis 21 Z21 guckt DU nur in Gesichter von Jule, Papa, Brandt, und auch da nur kurz.
- **Ente** (`e9_ente`, 34 cm, weiß #fffaf0, Schnabel #ffb02e, orange Füße): stumm, ernst, normale Schatten. „Quak“ nur als Geräusch `quack` (.2), höchstens zweimal je Kapitel, nie auf einer Pointe.
- **Frau Beckers Brille** steckt in jedem Bild oben in den Locken (08, 09, 12, 19, 24).
- **Papa und die Augen** (09, 21, 22): „aus Respekt“ zu, Hand auf dem Herzen, Kinn hoch. In 21 exakt dieselbe Haltung. In 22 ein Auge auf.
- **Getränkekiste** `e9_kiste` gelb #ffc52e, 33 cm hoch, 24 Fächer: 06, 24, leer im Hintergrund auch 12.
- **Wiebke hinter der Fahnenstange** in 18, 19, 20: ganz hinten, scharf erst in 22. Ruhig, Hände in den Taschen, links und rechts guckt fast alles von ihr raus. Kein Zoom, kein Ton, kein Blick der anderen dorthin. In 16 ist die Stange groß und **leer**.
- **Regenbogen** nur bei Monikas Strahl (09, 21): fünf weiche Streifen, Deckkraft .35, immer auf der sonnenabgewandten Seite im Sprühnebel.

### 2.11 Einblendungen (`k.text`, `Lilita`, weiß mit Strich #2a2140, höchstens zwei Wörter, höchstens 1,2 s)
Nur diese: 04 „14“ (auf „Vierzehn“) · 12 „2 : 2“, dann „2 : 3“ (als Anzeigetafel) · 15 „60“ (auf „sechzig“). Dazu die kleinen Uhrzeiten neben dem Schatten (2.1). **Nie gesprochene Sätze als Text.** Keine Pfeile, keine Emojis. Uhrzeiten sonst immer an einer Uhr zeigen (Klassenuhr, Kirchturm, Küchenuhr; Requisite `e9_zeiger` {h, m} auf leerem Zifferblatt).
Schilder dürfen lesbar sein: „Pommes“, „Waffeln“, „H“, „Umkleide“. Preisschild am Rückenkratzer: „3 €“.

### 2.12 Licht, Tageszeit, Kleidung je Kapitel
Ende September: grüne Wiesen, etwas Laub. `tint` multipliziert nur, macht also nur dunkler. Lange Schatten kommen aus der Sonne der Kulisse, nicht aus dem Tint.

| Kap. | Tag, Zeit, Sonne | Kulisse / `tint` | DU | WIEBKE | Andere |
|---|---|---|---|---|---|
| 01 | Di 8:12 (Rückblick, 9°), 9:11 bis 9:12 (18°) | HO `f_`, dann `t_`; KS | `du` | `wiebke`, erst ohne, ab Z14 Ballfleck nass | Brandt, Klasse, Ente |
| 02 | früher; Garten- und Küchenlicht warm, Foto vergilbt | WO; KU; KZ; HO; FL | `du1`, `du6`, `du` | `wiebke5` nur auf dem Foto von hinten | Mama |
| 03 | Di abends 19:20, Regen draußen | KN, nur Lampe über dem Tisch | `du` | `wiebke` Fleck 1 | Papa, Ente |
| 04 | Mi 16:05, 17:05, Flurlampe an | FL | `du` | – (ihre Jacke hängt nicht dort) | Mama |
| 05 | Do 7:55 (6°), 8:15, 8:55 | HO `f_`; KS | `du` | – | Jule, Brandt, Klasse, Hausmeister |
| 06 | Fr 10:00, 10:55, 11:00 (31°) | HO `t_` | `dufoto` (gekämmt) + Ofenhandschuhe | – | Jule, Brandt, Klasse gekämmt |
| 07 | Fr 15:10 (32°), 16:10 (26°) | HO `t_boden`; BU | `du` | Fleck 1, ab Z11 + 2 | wartende Frau |
| 08 | Sa 11:00 bis 12:15 (31 bis 36°) | MB | `du` | Fleck 2 | Jule, Becker, Leute |
| 09 | So 15:50 bis 16:00 (27°) | GA | `duhelm` | Fleck 2 + Ärmel | Papa, Becker |
| 10 | Mo 20:15 Lampe; 21:15 nur Fernseher | WZ `l_`, `f_` | `dup` (Schlafhose, Hoodie) | `wiebke` | Papa |
| 11 | Di 18:20, 19:20 | AU `v_`, `b_` | `duprinz` (Papierkrone, Umhang #e2557a) | – | `juledrache`, Brandt, Saal |
| 12 | Mi 19:20 bis 20:20, Nacht, vier Flutlichter | SN `s_` | `du` + Schal Petrol | `wiebketor` (Trikot #ff8f3a, Handschuhe) | Becker, Fans |
| 13 | Mi 20:50, eine Lampe | SN `r_` | `du` | `wiebketor` + Jacke über der Schulter | – |
| 14 | Do 10:00 (22°), 16:05 (26°), abends; Fr früh | HO; BU; FL; KU | `du`, ab Z3 Ballfleck, ab Bushalt Spritzer | nur Fr am Tisch, Weste statt Jacke | Papa im Hintergrund |
| 15 | Sa 13:00 bis 14:02 (37°) | FW a | `du` | weit hinten am Stand, Schürze | Papa `papafw`, Jule, Leute |
| 16 | Sa 14:04 | FW a | `du` | nicht im Bild | Jule, Papa |
| 17 | Sa 14:12 bis 14:26 | UM; FW a | `du` | nicht im Bild (nur Ticken, Z7) | Brandt, Ente |
| 18 | Sa 14:36 (34°) | FW a | `du` | winzig hinter der Stange | Jule |
| 19 | Sa 14:45 | FW a | `duaermel` (Ärmel hoch) | winzig hinter der Stange | Becker mit Schürze |
| 20 | Sa 14:57 (33°), Wölkchen über dem Schuldach | FW a | `du`, dann im Sack | winzig hinter der Stange | Jule, Papa |
| 21 | Sa 14:59 bis 15:02 (33°); ab Z30 Wolke | FW a, dann b | `du` + Ente | `wiebke` Teig, dann nasser Rücken | Papa, Jule, 300 Leute |
| 22 | Sa ab 15:03, Wolke, weiches Licht | FW b; Rückblicke HO, BU, WZ, Foto | `du` + Papas Jacke | nass, Papas Jacke halb | Papa, Ente |
| 23 | Sa 16:00 (27°), 17:00 (19°), 18:00 | FW c | `du` | nass, dann trocken mit allen Flecken | Leute, Ente |
| 24 | Mo 8:50; 9:50 (23°) | KS; HO `t_` | `du` | `wiebkefrisch` | Jule Sonnenbrille, Brandt, Becker am Zaun |

---

## 3. Kulissen und Fahrten

Schreibweise im Plan: `KÜRZEL.fahrt`. Im Code: Set `<datei>_<ansicht>`, Fahrt `<datei>_<fahrt>`; Beispiel `HO.t_bank` = `S(1, 'e9_schulhof_a', { fahrt: 'e9_schulhof_t_bank' }, k => …)`.
Koordinaten in Metern (x rechts, y nach hinten, z hoch), „pos → ziel, Linse“. „steht“ = eine Stütze, im Shot `k.weg(.5)`; sonst zwei Stützen mit 0,4 bis 1,2 m Weg. Blick 0 = +x, 90 = nach hinten, −90 = nach vorn.
**In den neuen Kulissen sind alle Standorte geplant, aber noch nicht mit Figuren geprüft.** Der Kulissenbauer prüft jeden Standort mit Testpuppen (DU 1,48 m, Wiebke 1,87 m) und schreibt Abweichungen in den Kopf der Fahrten-Datei; **die Kopfzeilen dort gelten vor dieser Tabelle.** Sonnenrichtung = Weg des Lichts, steht als `sonne` in jeder `fahrt.json`.

### 3.1 Vorhandene Kulissen, unverändert nehmen (alle hier genannten Fahrten als Entwurf angesehen)

| Kürzel | Set | Fahrten (echte Namen) | Standorte | wer |
|---|---|---|---|---|
| **KN** | `e7_kueche` a (Abend, nur die rote Lampe über dem Tisch) | `tot` Küche schräg, Fenster links, Tisch rechts, 35 cm heran · `du` DU nah von rechts, Fenster dahinter · `ueber` über DUs Schulter auf den Tisch · `tisch` Platte von oben, steht | DU sitzt (1.05, .6) blick 0; WIEBKE steht zwischen Lampe und Tisch (1.72, 1.32), am Regal (.0, 1.75); PAPA am Fenster (−.55, 1.5) blick 100; Entenbett am Boden (.35, −.35). Lampe (1.98, .62, 2.0) | A |
| **KU** | `kueche` a (Tag) | `e2k5` Herd und Fenster, DU nah · `e2k7` ganze Küche · `e2k3` über den Tisch zur Spüle · `e2k8` Tischplatte nah · `e2k4` Tisch mit Tür · `e2k1` Tisch von links | DU sitzt (1.05, .6) blick 0; WIEBKE sitzt (2.85, .7) blick 180; MAMA (.12, 1.35); Ofen links im Bild von `e2k5` | A, C |
| **WO** | `wohnzimmer` a (Tag) | `woh4` halbnah am Fenster mit Stehlampe · `woh2` Totale mit Sofa und Teppich · `e2w1` Sofa | Wiege (.95, 1.1), Mama (.2, 1.3) | A |
| **KZ** | `kinderzimmer` b (Nacht) | `e2b4` Bett mit Nachttisch · `e2b1` Zimmer mit offener Tür | Bett (−1.3, 1.5), Nachttisch rechts davon | A |
| **FL** | `e7_flur` a (Flur, Tag, Lampe) | `zurueck` den Läufer entlang, 3-D-Tiefe für die Kissen · `reihe` seitlich am Läufer entlang, 3 m (Garderobe) · `spiegel` von links zur Haustür | Läufer x −1.85..2.6, y .1. DU läuft von (2.4, .1) nach links; Garderobenhaken bei x −1.1..−.2, y 1.55, z 1.55; Foto-Platz an der Rückwand rechts neben dem Durchgang (1.75, 1.62, z 1.45) | A, C |
| | `flur` a | `n1` Garderobe, Durchgang, Lampe · `n2` Gegenseite | wie oben | A |

Hinweise dazu: Die Flurlampe hängt bei etwa (.4, .2, 2.4), Schatten fällt in `reihe` und `n1` nach hinten auf Boden und Wand. **Lesbarer Wandschatten in `FL.reihe` (04 Z1): DU (.75, .55), `sonne: [-.8, 1, -.2]`**, dann steht er auf der freien Wand links vom Durchgang; mit `lampe:` direkt neben DU wird er riesig und unlesbar, vor der Garderobe verschwindet er in den Jacken. In `e7_flur` stehen keine Namen am Türrahmen, in `flur` schon: `flur_cs1`, `flur_cs2` **nicht** nehmen. In `flur_n1` und `e2k…` sind sie zu klein zum Lesen.
Nicht nehmen: `e5_schulhof` (Schnee), `sportplatz_…` für den Feuerwehrtag (Bäume, Werbebanden, Sonne falsch), `garten_gt…`/`p…` (Baum, Grill, Geburtstag).

### 3.2 Neue Kulissen (Vorsatz `e9_`)

Gruppe 1: `e9_monika.py` (nur Modell), `e9_festwiese.py`, `e9_garten.py`, `e9_bushalt.py`, `e9_wohnzimmer.py`.
Gruppe 2: `e9_schulhof.py`, `e9_klasse.py`, `e9_umkleide.py`, `e9_sportnacht.py`, `e9_aula.py`, `e9_markt.py`.
Jede Kulisse bekommt einen Eintrag in `BODEN` (`engine/fahrt.js`, nur neue Zeilen): Gras `rgb: [6, 32, 34], schlag: .58, kontakt: .8, gras: .09`; Pflaster `[40, 24, 58], .52, .74`; innen `[58, 22, 34], .5, .72`; Nacht `[14, 16, 48], .5, .74`.

**Monika `e9_monika.py` (Gruppe 1), Modell ohne Ansicht**, Funktion `monika(x, y, z, rot, neig)`: rote Löschkanone **#d8322a** auf zwei Speichenrädern (.5 m Halbmesser), langes Messingrohr (Mündung 1,15 m hoch, 1,5 m vor der Achse, zeigt im Ursprung nach +y), runder Wassertank mit Messingreifen, kleines Namensschild „Monika“, Handrad ohne Stopp-Hebel. Länge 2,6 m, Höhe 1,35 m. Kein Gesicht, aber freundlich rund. Weltpunkt der Mündung in den Kopf der Datei schreiben (Strahl ist 2D, beginnt genau dort).

**FW `e9_festwiese` (Gruppe 1), a = Sonne, b = Wolke, c = spätere Sonne.** Welt: Rasen auf z .4, nur vor dem Häuschen eine **Böschung**: Kante y −.62, Fuß y −.45, darunter z 0. Alles liegt auf **einer Achse (x 0)**: Sonne (kommt von −y) → Monika (0, −9.4, .4, Rohr nach +y) → Wiebke (0, −.68, .4) → DU (0, −.3, 0) → Bretterwand y 0.
- **Häuschen**: x −1.6..1.6, y 0..1.8, Dach flach, 2,4 m hoch, nur aus **elf alten Türen** (vorn fünf nebeneinander je .64, je zwei an den Seiten, zwei hinten), jede andere Farbe (Pastell: #e8a08c, #8fc3d8, #f0d58a, #a9cf9a, #d8b0d8, abgeblättert), jede mit Klinke und **Schlüsselloch**. Die mittlere vordere Tür (Mitte x 0) ist beweglich: als eigenes Objekt, je Fahrt `tuer: 0..70` Grad. Von der Wand aus gesehen ist die Front eine geschlossene helle Fläche, damit Schatten und trockener Fleck lesbar sind.
- **Gasse** x −3..3, y −9..−.8, links und rechts ein **Seil** an Pfosten (x ∓3.1), dahinter Publikum (x ∓3.6..∓6.8, y −8..−1.8), Boden frei.
- **Waffelstand**: offener Tisch 2,2 m (−5.4, 6.2), z .4, Schild „Waffeln“ an zwei kurzen Stäben **neben** dem Tisch. Kein Dach, kein Schirm.
- **Fahnenstange** (12, 5.2), 9 cm dick, 8 m hoch, weiß, kleine Feuerwehrfahne; frei, nichts darum herum.
- **Umkleide** (flacher Bau, Putz #f2dcae, Tür #3f8f88, Schild „Umkleide“) x −18.5..−13, y 11..14.5, Tür (−15.6, 11). Davor **Zaun** y 8.4, x −17..−11, weiß, für die Luftballons.
- **Schule** mit rotem Dach bei (18, −26), **Kirchturm** mit leerem Zifferblatt bei (16, 30, z bis 15). Ringsum Wiesenhügel und Häuser weit weg.
- **Kein Baum, kein Schirm, kein Zelt, keine Hecke über 40 cm**, auch nicht am Horizont.
- Sonne a: Höhe **33°**, Licht nach (+.12, +.99): Schatten fallen nach hinten (+y), wer nach +x schaut, sieht sie nach links. Schärfe Sonnenwinkel .3°. b: keine Sonne, weiches helles Grau-Blau, Gras eine Stufe kühler, **keine Schlagschatten** (`sonne` weglassen); Häuschen nur bei `b_haus`, `b_wand` noch da, sonst liegen elf Türen flach nach hinten weg wie ein Kartenhaus (y .1..4.5). c: Sonne **19°**, Farbe #ffd9a0, sonst wie b, Türen liegen.
| Fahrt | Idee | pos → ziel, Linse | |
|---|---|---|---|
| `zaun` (a) | DU am Zaun, ganz hinten rechts der Stand | (−17.2, 4.9, 1.95) → (−12.6, 7.5, 1.25), 28, 60 cm heran | 15 |
| `zaunnah` (a) | Gegenseite, DU und Jule halbnah | (−12.0, 4.4, 1.8) → (−14.4, 6.8, 1.35), 31 | 15 |
| `rasen` (a, steht) | Boden vor DUs Füßen, Schatten groß | (−16.4, 5.4, 2.15) → (−14.0, 7.3, .5), 31 | 15 |
| `kabine` (a) | Umkleidetür von außen | (−17.8, 6.2, 1.85) → (−15.6, 11, 1.6), 29, 50 cm nach rechts | 15, 17 |
| `kirche` (a, steht) | Kirchturm mit Zifferblatt | (−10, 4, 2.0) → (16, 30, 10.5), 45 | 15 |
| `wiese` (a) | **Hauptbild der Stunde:** zwei Figuren, dazwischen ganz hinten die Stange, rechts das Häuschen | (−10.4, 2.3, 2.0) → (−6.6, 3.2, 1.5), 28, 50 cm heran | 16, 18, 20, 22 |
| `wiesenah` (a) | dito näher, eine Person | (−9.0, 2.6, 1.8) → (−6.9, 3.5, 1.55), 32 | 16, 18, 20 |
| `gegenwiese` (a) | Gegenrichtung, Zaun und Umkleide hinten | (−4.0, 1.9, 1.85) → (−7.0, 3.4, 1.5), 30, 40 cm nach links | 16, 18, 20 |
| `stange` (a, steht) | Fahnenstange groß, frei | (7.6, 1.2, 1.5) → (12, 5.2, 2.6), 27 | 16, 22 |
| `stand` (a) | Waffelstand, dahinter Stange | (−9.6, 4.2, 1.95) → (−5.6, 6.0, 1.5), 28, 60 cm heran | 19 |
| `standnah` (a) | über den Tisch auf Becker und DU | (−7.9, 4.4, 1.75) → (−5.8, 6.0, 1.5), 31 | 19 |
| `haus` (a) | Totale Gasse, Häuschen, Böschung, Seil | (−2.7, −8.3, 2.25) → (.5, .4, 1.1), 26, 80 cm heran (in der Gasse, sonst steht Publikum vor der Linse) | 17, 20, 21 |
| `tuer` (a, zwei Zustände `tuer`, `tuerauf`) | an der mittleren Tür; `tuerauf`: sie steht 74° nach **innen** offen, Stroh, Lichtfinger | (−2.1, −3.2, 1.75) → (.1, −.1, .95), 30 | 17, 21 |
| `monika` (a) | Papa und Monika, Schulgegend hinten | (−2.5, −5.9, 1.8) → (.1, −9.6, 1.4), 29, 40 cm nach rechts | 16, 20, 21 |
| `volk` (a) | Publikum hinter dem Seil, von der Gasse aus | (.9, −7.4, 1.95) → (−5.0, −4.4, 1.5), 26, 50 cm nach rechts | 15, 21 |
| `lauf` (a, 3 Stützen) | Kamera läuft neben DU die Gasse entlang zum Häuschen | (−2.6, −8.2, 1.7) → (−2.4, −4.6, 1.6) → (−2.3, −2.9, 1.5), Ziel je 2,5 m voraus auf x .2, 28 | 21 |
| `gegen` (a, steht, Häuschen ausgeblendet) | über DUs Kopf auf Monika, genau über ihr die **Sonne** im Bild | (.35, 1.75, 1.78) → (0, −9, 3.97), 20 (DUs Scheitel unten im Bild, darüber Monika, darüber die Sonne) | 21 |
| `wand` (a) | Bretterwand halbnah, für Schatten und Fleck | (−1.7, −3.1, 1.7) → (.1, 0, 1.05), 31, 25 cm heran | 21 |
| `wandnah` (a, steht) | obere Wandhälfte, DUs Scheitel am unteren Rand | (−.75, −1.75, 1.75) → (.05, 0, 1.68), 33 | 21 |
| `prof` (a) | **Finalbild im Profil:** rechts Wand, DU, dahinter oben Wiebke, von links das Wasser | (3.5, −1.1, 1.35) → (0, −.5, 1.1), 30, 40 cm heran | 21 |
| `profnah` (a, steht) | Köpfe und Ellenbogen | (2.0, −1.0, 1.75) → (0, −.5, 1.6), 33 | 21 |
| `vorn` (a, Häuschen ausgeblendet) | von der Wand aus: DU groß, Wiebke dahinter, Gegenlicht | (.9, 1.55, 1.45) → (−.05, −.6, 1.4), 30, 20 cm heran | 21 |
| `fuss` (a, steht) | Schuhe an der Kante, Matsch | (1.5, −1.7, .95) → (0, −.55, .3), 33 | 21 |
| `dach` (a, steht) | Schuldach und Himmel, Platz für das Wölkchen | (−6.5, 2.6, 2.0) → (18, −26, 7.5), 38 | 20 |
| `b_haus`, `b_wand` (b) | wie `haus`, `wand`, Wolke, Häuschen steht | | 21 |
| `b_fall` (b, steht) | wie `haus` näher, **ohne** Häuschen (die fallenden Türen kommen als 2D) | (−3.2, −5.2, 1.9) → (.2, .6, 1.2), 28 | 21 |
| `b_papa` (b) | wie `monika` | | 22 |
| `b_zwei` (b) | beide sitzen auf der Böschungskante, von schräg vorn | (−1.4, 2.3, 1.35) → (0, −.55, .95), 30, 40 cm nach rechts | 22, 23 |
| `b_du` (b) | über Wiebke auf DU | (1.45, .95, 1.4) → (−.5, −.55, 1.1), 32, 20 cm heran | 22, 23 |
| `b_wiebke` (b) | über DU auf Wiebke, von unten | (−1.55, .85, 1.15) → (.5, −.55, 1.3), 32, 20 cm heran | 22, 23 |
| `b_seite` (b) | seitlich (Blick nach +x), Türenhaufen **links**, leere Wiese rechts | (−4.6, −1.5, 1.7) → (.4, −.3, .7), 27, 70 cm heran | 22 |
| `b_ente` (b, steht) | Ente und Eieruhr im Gras vor ihren Schuhen | (.35, 1.6, .85) → (0, −.2, .3), 33 | 22 |
| `c_an` (c) | weite Wiese, alle Schatten | (−9, −1.0, 2.6) → (2, 1.5, .4), 25, 90 cm heran | 23 |
| `c_zwei` (c) | wie `b_zwei`, Schatten fallen auf uns zu | | 23 |
| `c_schatten` (c) | **Hauptbild von 23:** von schräg oben, DU und Wiebke in der Mitte, beide Schatten lang und lesbar nach hinten links ins freie Gras | (−8.0, −6.0, 3.4) → (−4.7, −.4, .8), 30, 40 cm heran | 23 |
| `c_paar` (c) | beide im Profil nah, hinten Kirche und die liegenden Türen | (−4.9, −4.7, 1.9) → (−4.15, −1.6, 1.6), 31, 25 cm nach rechts | 23 |
| `c_gegen` (c) | Gegenseite, Gegenlicht für die Ohren. DU hält den Kratzer hier nach links: `kratzer: { rot: -78 }` | (−3.0, 1.5, 1.75) → (−4.15, −1.6, 1.6), 31, 20 cm heran | 23 |
| `c_ente` (c, steht) | wie `b_ente`, aber im Abendlicht; Eieruhr bei (.32, −.2, 0), sonst liegt eine Tür davor | (.35, 1.6, .85) → (0, −.2, .3), 33 | 23 |
| `c_kratz`, `c_kratznah` (c) | nicht mehr benutzen: der Schatten fällt auf den Türenhaufen oder wird zum Strich | | — |
Standorte: 15 DU (−14.4, 6.6), JULE (−13.2, 6.2), Stand-WIEBKE (−5.2, 6.9). 16, 18, 20 DU (−7.0, 3.7), JULE (−7.0, 2.35), dazwischen Blick auf die Stange; PAPA an Monika (−1.25, −9.3) blick 70. WIEBKE hinter der Stange (12.25, 5.25) blick 200. 19 DU (−6.4, 5.0) blick 60, BECKER (−5.2, 6.95) blick −100. 21 Tür: DU (0, −.75 → −.3). PAPA (−1.25, −9.3), JULE (−2.0, −8.9). 22 DU sitzt auf der Kante (−.5, −.55), WIEBKE sitzt (.5, −.55), Sitzhöhe .4, blick 90, ENTE (0, −.05, 0). 23 Kratzen: DU (−4.6, −1.6) blick 0, WIEBKE (−3.65, −1.6) blick 0, also **quer zur Sonne nebeneinander**. Nie hintereinander in der Sonnenlinie, sonst stünde DU in Wiebkes Schatten und dürfte keinen eigenen haben (Schattenregel 5). Der Schatten bekommt dort `blick: 0`. Braucht: C, D.

**GA `e9_garten` (Gruppe 1), a, Sonntag 15:50, Sonne 27° von links** (Licht nach (+.97, +.24)). Umbau von `e5_garten` a oder `garten` c, ohne Schnee, Grill und Baum über dem Platz: Rasen, hinten Hecke, rechts Zaun (x 4.6) zu Frau Beckers Blumenbeet (x 5..9) mit Dahlien. **Monika** links (−4.2, 1.4), Rohr nach +x. Gartenklo (altes Holzhäuschen mit Herz, #8fae7a) bei (3.0, 1.6) **fehlt** in der Kulisse als 3D: Es fliegt, also 2D (`e9_gartenklo`). Rest der Bodenplatte bleibt.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tot` | Garten von vorn links bis zum Beet | (−6.3, −5.2, 1.95) → (.1, 2.0, 1.0), 26, 70 cm nach rechts (Monika links ganz im Bild) |
| `monika` | Papa poliert, Rohr nach rechts | (−2.2, −1.9, 1.45) → (−4.2, 1.5, 1.0), 30, 30 cm heran |
| `du` | DU und Ente halbnah, Hecke | (−1.0, −1.4, 1.4) → (.9, 1.0, 1.05), 31, 20 cm heran |
| `sonne` (steht) | Sonne genau über dem Tank, Gegenlicht | (.45, 2.65, .8) → (−4.6, 1.4, 2.0), 26 |
| `strahl` | hinter Papa am Rohr entlang, Regenbogen rechts | (−6.6, −.9, 1.85) → (1.0, 1.7, 1.2), 25, 40 cm heran |
| `beet` | Frau Beckers Seite, Klo im Beet | (4.0, −2.6, 1.6) → (6.8, 1.8, 1.0), 28, 40 cm nach rechts |
Standorte: DU (.9, .85) blick 200, dicht neben der Strahlachse (Strahl y 1.4, geht 30 cm am Helm vorbei); PAPA (−4.9, .7) blick 30; WIEBKE am Ende (.55, 1.25); Klo vorher (3.0, 1.6), nachher (6.8, 1.9); BECKER (6.0, 1.2) blick 40. Nur in `sonne`: PAPA (−3.95, .55), DU (−.9, 3.0) groß rechts vorn. Braucht: B.

**BU `e9_bushalt` (Gruppe 1), b, Sonne 26°** (Licht nach (−.5, +.75), von der Straße her). Umbau von `bushalt` b: Wartehäuschen nach rechts gerückt (x ab 2.4), damit der Platz am Schild frei in der Sonne liegt; Haltestellenmast mit Schild „H“ und Fahrplan bei (−.9, .35); **Pfütze** auf der Fahrbahn am Bordstein (x −.8..1.2, y −1.9..−1.3); undichter **Hydrant** (−2.3, −.75), rot, Tropfspur zur Pfütze; keine Bäume auf dem Gehweg.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tot` | Straße, Schild, Wartehäuschen | (−4.4, −4.2, 1.7) → (.4, .5, 1.1), 26, 60 cm nach rechts |
| `mast` | Wiebke am Schild, wartende Frau | (−2.3, −2.6, 1.5) → (−.75, .32, 1.5), 30, 20 cm heran. Zwilling `mastfrei`: Mast ohne Schilder, falls H und Fahrplan als 2D schaukeln sollen (Mitte H (−.9, .27, 2.59), Linie (−.9, .3, 2.07), Fahrplan (−.9, .27, 1.46), .4 × .62 m) |
| `prof` | **Rücken an Straße:** rechts die Straße, Wiebke, DU, links das Haus | (−2.7, −.55, 1.45) → (.6, 0, 1.1), 29, 30 cm heran (Mast steht links neben DU, nicht davor) |
| `hinten` | von der Straße: Pfütze vorn, dahinter Wiebkes Rücken | (1.5, −4.0, .85) → (.15, −.3, 1.15), 29, steht |
| `boden` (steht) | Gehweg mit trockenem Umriss | (−1.4, −1.0, 1.8) → (.2, .5, .1), 31 |
Standorte: DU (.2, .35) blick −90, WIEBKE beim Davorstellen (.2, −.35) blick 90, vorher am Mast (−.5, .3) blick 0, Rücken zum Mast; FRAU (−1.55, .75) blick 0; Laster fährt auf y −2.6 von +x nach −x. Braucht: B, C, D.

**WZ `e9_wohnzimmer` (Gruppe 1), a: `l_` = Stehlampe an, `f_` = nur Fernseher.** Umbau von `e5_wohnzimmer` a (Zustand Abend), ohne Schnee draußen, ohne Wäscheständer, Bügelbrett, Korb. **Fernseher** auf der Kommode vor der vorderen Wand (.0, −3.6), Bild nach +y, Sofa bleibt hinten (−.9, 2.0); dazwischen Teppich. `l_`: Lampe (.95, 1.9), Schatten fällt auf die **linke Wand** (x −3.5, Platz zwischen Tür und Regal frei: Bilder dort abhängen). `f_`: Raum dunkelblau #1b2250, einziges Licht das Bild (Fläche 1,1 × .65 m, kaltes Weiß-Blau, flackernd als 2D-Überzug), Fensterläden zu.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `l_tot` | Zimmer mit Lampe und Schattenwand | (2.7, −2.9, 1.65) → (−1.4, .9, 1.05), 26, 50 cm heran |
| `l_wand` (steht) | die Wand mit dem Schatten, Lampe am rechten Rand | (.6, −.9, 1.45) → (−3.4, .7, 1.2), 28 |
| `l_papa` | Papa und DU am Lampenfuß | (1.9, −1.2, 1.45) → (.1, 1.3, 1.15), 31, 20 cm heran (DU links, Papa im Sessel, Lampe rechts) |
| `f_sofa` | von vorn, DU auf dem Sofa im Bildschirmlicht | (.7, −1.6, 1.2) → (−.8, 1.9, .95), 30, 40 cm heran |
| `f_tv` | hinter DU auf den Fernseher | (−.45, 3.2, 1.5) → (0, −3.5, .95), 34, 30 cm nach rechts (Rückwand für die Kamera offen) |
| `f_film` | nur der Fernseher, groß, für `e9_film` | (−.95, −1.15, 1.2) → (−.02, −3.57, .98), 34, 20 cm heran |
| `f_prof` | Profil: links Fernseher, Wiebke, DU auf dem Sofa | (3.25, −.6, 1.35) → (−.6, −.9, 1.0), 22, 30 cm nach rechts |
Standorte: DU steht (−.4, .5), sitzt auf dem Sofa (−.9, 1.3) blick −90 (weiter hinten schneidet das Polster die Beine ab); PAPA **sitzt im Sessel** (.42, 1.36), Sitz .44, blick 235, aufgestanden (.2, .95); WIEBKE vor dem Fernseher (−.55, −.6) blick 90, in `f_tv` (−.3, −.6), dann deckt sie das ganze Bild. Bildfläche des Fernsehers: Mitte (0, −3.57, .98), Ecken als Anker `tv_lu`, `tv_ru`, `tv_ro`, `tv_lo`. Lampe (.95, 1.9), Schirm z 1.62. Schatten der Figur an der Wand: x −3.48, Mitte y .75 (Anker `schattenwand`), Wand frei von y .2 bis 2.4. Braucht: B, D.

**HO `e9_schulhof` (Gruppe 2), a: `f_` = früh (Sonne 10°), `t_` = Vormittag (Sonne 21°).** Licht nach (+.98, +.2): Sonne **von links**, Schatten nach rechts. Pflasterhof #e3cda6, hinten die Schule (Front y 9, Putz #ffd58a, Rahmen #f2a65a, Dach #cf5638), breite Treppe mit fünf Stufen (x −7..−3, y 7.4..9), Bank **quer zur Kamera** (Sitz (1.15, .55), .45 hoch, 1,5 m lang in y, Lehne auf der +x-Seite), Papierkorb (2.6, 2.1), Hüpfkästchen aufgemalt, ein Zaun rechts (x 9) zur Straße; die Hofuhr (leeres Zifferblatt) steht auf einem eigenen Mast (1.9, 8.2), Anker `uhr`, r .42 (in `tot`, `bank`, `seite` zu sehen). Zwei Kastanien nur ganz außen (x ±14), ihr Schatten berührt den Platz nicht.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `f_tot`, `t_tot` | Hof weit, Schule hinten, Schatten quer | (−5.2, −6.4, 2.3) → (.8, 2.4, .8), 26, 90 cm nach rechts |
| `f_boden`, `t_boden` (stehen) | Pflaster mit Schatten, schräg von oben | (−.6, −3.2, 2.2) → (1.2, .4, .15), 30 |
| `t_bank` (**Bild für 01, 14, 24**) | Bank im Profil, Platz links davon | (.35, −3.4, 1.35) → (.45, .55, 1.0), 30, 25 cm heran |
| `t_banknah` (steht) | Köpfe | (.3, −2.2, 1.5) → (.45, .5, 1.4), 33 |
| `t_ruecken` | von links hinter Wiebke: ihr Rücken groß | (−2.3, −1.0, 1.5) → (.1, .4, 1.25), 31, 30 cm heran |
| `f_treppe` | Treppe mit der lernenden Klasse | (−2.4, 2.4, 1.6) → (−5.0, 8.0, .9), 27, 70 cm nach links |
| `t_foto` | Klasse auf der Treppe, frontal leicht von rechts | (−4.2, 2.3, 1.55) → (−5.0, 8.0, 1.15), 27, 30 cm heran |
| `t_fotonah` (steht) | Kiste, DU und Nachbarn | (−4.0, 4.6, 1.5) → (−5.0, 7.0, 1.3), 31 |
| `t_seite` | Reihe von der Seite, Brandt mit Kamera rechts | (−8.0, 4.6, 1.5) → (−4.2, 6.6, 1.15), 29, 30 cm heran |
Standorte: 01, 14 DU (.75, .5) blick 180, WIEBKE (.0, .5) blick 0 (Rücken zur Sonne und zum Ball). 24 WIEBKE sitzt (1.05, .5) blick 180, Kiste (.4, .5), DU darauf (z .33) blick 0. Ball kommt immer von links auf z 1.25. 06 Klasse in drei Reihen y 6.9 / 7.7 / 8.3, DU auf der Kiste (−4.6, 6.6) blick −90, JULE (−3.75, 6.7), BRANDT mit Kamera (−4.6, 3.6) blick 90. 05 DU (.7, .4), JULE (1.65, .75). Braucht: A, B, C, D.

**KS `e9_klasse` (Gruppe 2), a = Tafel und Tür, b = Pult mit Rückwand.** Umbau von `klasse` a/b (Dateien unverändert): Wanduhren mit leerem Zifferblatt; in a rechts neben der Tafel statt Karte und Regal eine **Tür** (Mitte x 2.95, 2,05 m hoch, je Fahrt zu oder offen); in b rechte Wand (x 3.7) **frei**: das ist die Schattenwand. Fenster sind links, die Sonne kommt also von links und der Schatten fällt nach rechts (in plan.md steht es seitenverkehrt, die Kulisse gilt). Sonne tief: **14°** (8:50 bis 8:55), 18° für 01. Sitzplätze wie `klasse_e2k…`.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tafel` (a) | Brandt an der Tafel | (−.75, −2.2, 1.6) → (.4, 2.7, 1.3), 29, 40 cm heran |
| `tuer` (a, zu; `tuerauf` offen) | Klassentür, unten Platz für die Ente | (.5, −1.0, 1.15) → (2.9, 3.4, .85), 29, steht |
| `beide` (b) | DU und Jule am Pult, von links | (−1.75, −1.95, 1.4) → (−.05, .6, .95), 28, 70 cm nach rechts |
| `du` (b, steht) | DU nah | (−.85, −.75, 1.12) → (−.4, .65, 1.05), 27 |
| `jule` (b, steht) | Jule nah | (.95, −.7, 1.12) → (.42, .65, 1.04), 27 |
| `fenster` (b) | Fenster groß, Pult im Anschnitt, Uhr | (1.5, −1.3, 1.4) → (−3.4, 1.3, 1.35), 27, 30 cm heran; vorderer Flügel steht offen, **`fensterzu`** = gleiche Kamera, Flügel zu (für 01 Z6 „zu“) |
| `klasse` (b) | ganze Klasse | (2.7, −2.75, 1.95) → (−.6, 1.3, .85), 24, 40 cm heran |
| `wand` (b) | DU vorn links, rechts die Schattenwand | (−2.5, −1.9, 1.5) → (2.2, 1.3, 1.3), 25, 30 cm heran; helles Sonnenfeld auf der Wand x 3.8, y −.8..3.2, z .15..2.1 (Sonne nur hier 7°) |
Zwei Wanduhren, nie im selben Bild (in `beide`, `du` hängt links ein Bild statt der Uhr): Anker `uhr` (−2.1, 3.4, 2.32) für `fenster`, `klasse`, `jule`; Anker `uhr2` (2.95, 3.4, 2.3) für `beide`, `du`, `wand`; in a Anker `uhr` über der Tür. Lehrerpult in a links von der Tür (.7, 2.1), rechte Tafelhälfte frei für den Igel (Mitte (.45, 3.38, 1.7)).
Standorte: DU sitzt (−.42, .62), JULE (.42, .62), blick −90, seat 150; in 24 sitzt JULE am Fensterplatz (−2.3, 1.5); BRANDT Tafel (−.5, 2.5), vor dem Pult (−.2, −.75) blick 90; Mitschüler an den Nebentischen. Braucht: A, D.

**UM `e9_umkleide` (Gruppe 2), a: `h_` = Licht an, `d_` = dunkel.** Schmaler Raum x −2.6..2.6, y −3..1.6: hinten Kachelwand hell #dfeee6 mit Haken und Bank, rechts drei Besen und ein Medizinball #a8643a, links die Tür nach draußen (Mitte y −.4, Öffnung y −.85..0.05; in `d_ballons` offen). Kleiner Bewegungsmelder an der Rückwand (Anker `melder` (.95, 1.5, 2.2)), im Bild von `tot` und `ballons`; mit rotem Lämpchen in `d_`. `d_` ist dunkelblau, aber Umrisse und Augen erkennbar (nicht schwarz).
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `h_tot`, `d_tot` | Raum ganz, genau gleiche Kamera in beiden Zuständen | (−1.7, −2.6, 1.55) → (.3, 1.2, .95), 27, steht |
| `h_du`, `d_du` | DU nah auf der Bank | (−.9, −1.1, 1.25) → (.35, 1.0, 1.0), 31, steht |
| `h_ente`, `d_ente` | Ente auf der Bank, Wandfläche daneben | (.2, −1.0, 1.05) → (1.25, 1.2, .65), 31, steht |
| `d_ballons` | Papa im Dunkeln zwischen Ballons, Tür links offen | (1.6, −2.2, 1.5) → (−.8, .8, 1.1), 27, 30 cm heran |
| `h_tuer` | Tür von innen, Brandt | (1.4, −.6, 1.4) → (−2.4, −.6, 1.15), 28, 20 cm heran |
Standorte: DU sitzt (.35, 1.05) blick −90, ENTE auf der Bank (1.25, 1.1, z .45), BRANDT (−2.0, −.6) blick 0, PAPA (−.7, .7). Schatten der Ente auf der Kachelwand (Lampe von vorn oben: `lampe: [.6, −1.2, 2.3]`). Braucht: C.

**SN `e9_sportnacht` (Gruppe 2), a: `s_` = Spiel (vier Flutlichter), `r_` = Radständer (Flutlicht aus, eine Lampe).** Nacht, Himmel #232a5e bis #4a4f93, Rasen kräftig grün im Licht, um den Platz vier Masten ((∓16, −2) und (∓16, 26)), Tor (Linie y 6, x −2.5..2.5, wir schauen von hinten durchs Netz), Tribünenband mit Zuschauern (hinten, y 30), **Bratwurststand** (offene Bude mit Licht, Schild „Bratwurst“, daneben „Pommes“) bei (9, 4), Anzeigetafel ohne Zahlen hinten, **Fahnenstange** am Rand (12, 14) deutlich zu sehen, unkommentiert. `r_`: Fahrradständer an der Mauer der Umkleide bei (−9, 2), eine Lampe am Mast (−9.9, .4, 3.0), rundum dunkelblau.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `s_tot` | Platz mit vier Masten, DU klein am Rand | (−4.5, −6.5, 2.6) → (−.2, 9, 1.6), 24, 90 cm nach rechts |
| `s_boden` (steht) | DU mit vier Schatten auf dem Rasen | (−1.2, −1.6, 2.3) → (.2, 2.0, .2), 28 |
| `s_tor` | hinter dem Tor, Wiebke im Kasten, DU am Netz, Anzeigetafel links oben | (−3.2, 2.9, 1.5) → (.2, 6.3, 1.2), 29, 25 cm nach rechts |
| `s_tornah` | durchs Netz auf Wiebkes Rücken und DU | (1.9, 2.9, 1.55) → (−.2, 5.6, 1.35), 31, 20 cm heran |
| `s_stand` | Schlange am Bratwurststand | (4.6, .9, 1.6) → (8.6, 3.9, 1.15), 28, 50 cm nach rechts |
| `s_wurst` (steht) | DU nah an der Theke, dahinter das Spielfeld | (9.5, 1.5, 1.4) → (7.9, 4.7, 1.15), 30 |
| `r_tot` | Radständer in der Lichtinsel | (−5.6, −3.6, 1.7) → (−9.0, 1.9, 1.1), 27, 50 cm heran; **`r_tot1`** = gleiche Kamera, nur noch DUs rotes Rad (für 13 Z8 „hell“) |
| `r_prof` | Profil: links Lampe, Wiebke, DU | (−8.4, −2.0, 1.45) → (−8.7, 1.4, 1.15), 30, 20 cm heran |
| `r_du` (steht) | DU nah, Licht von links | (−7.3, −.6, 1.3) → (−8.2, 1.3, 1.15), 33 |
Standorte: DU am Rasenrand (.2, 1.6); DU hinter dem Tor (−.7, 4.7) blick 70; WIEBKE im Tor (.3, 6.9) blick 90, dreht sich um auf blick −100; Schlange x 6..8.6, y 3.4; DU vorn (8.0, 3.4), BECKER hinter der Theke (9.4, 4.6, z .04) blick 190. Anker: `uhr` (Standuhr, r .19), `rost`, `tafel` und `tafel_ol/or/ul/ur` (Anzeigetafel). Das Netz ist echte Geometrie und verdeckt richtig. `r_`: Lampe links, WIEBKE (−9.15, 1.4) blick 0, DU (−8.25, 1.4) blick 180, Fahrräder y 2.4 (grünes von Wiebke x −9.85, rotes von DU x −7.55). Licht der vier Masten für `H.schatten`: Liste `H.FLUT` in `_h.js`. Braucht: B, C.

**AU `e9_aula` (Gruppe 2), a: `v_` = Vorstellung, `b_` = Buffet.** Umbau von `klasse` a: Tische weg, Tafel durch Vorhang ersetzt, davor ein aufgespanntes **Bettlaken** (x −1.9..1.9, z .45..2.45, y 1.4), dahinter eine Lampe (0, 3.2, 1.2), warmweiß; davor Stuhlreihen (Rückenlehnen), Saal dunkelrotbraun. `b_`: Saallicht an, langer Tisch mit Tischtuch rechts (1.6, .6), Schüsseln, Frikadellenberg am rechten Tischende (2.12, .5).
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `v_laken` (steht) | Laken groß, Köpfe des Publikums unten | (0, −2.9, 1.55) → (0, 1.4, 1.4), 30 |
| `v_saal` | schräg über das Publikum auf das leuchtende Laken | (2.3, −3.0, 1.7) → (−.6, 1.4, 1.3), 25, 40 cm heran |
| `v_hinten` | hinter dem Laken: DU, Jule, Lampe | (−2.4, 3.0, 1.5) → (.5, 2.1, 1.1), 28, 20 cm nach rechts |
| `b_tisch` | Buffet, DU davor | (−.5, −1.9, 1.45) → (1.6, .5, 1.0), 30, 30 cm heran |
| `b_saal` | über DU auf den ganzen Saal | (2.6, 1.7, 1.7) → (−.4, −2.4, 1.1), 25, 30 cm heran |
Standorte: hinter dem Laken DU (−.75, 2.1) blick 0, JULE (.9, 2.5) blick 180 (sonst verdeckt DU sie); BRANDT (−2.5, 2.0) mit Textheft; Saal: Stühle y −2.4 / −1.4 / −.4; Buffet: DU (1.0, −.05) blick −140. Die Schatten auf dem Laken malt `H.laken(k, [...])` in das Viereck des Lakens (Ecken im Fahrtenkopf angeben). Braucht: B.

**MB `e9_markt` (Gruppe 2), a, Samstag, Sonne 34°** (Licht nach (+.6, +.6)). Lädt `e7_markt` a (Datei unverändert): Schreibpult weg, Zifferblatt am Turm leer, sonst gleich. Brunnen Mitte (0, −2.6), Halbmesser 1,3, Rand z .55.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `brunnen` | DU am Brunnen, Turm hinten | (−2.6, −8.0, 1.7) → (.6, −1.0, 1.7), 26, 60 cm nach rechts |
| `nah` | DU halbnah am Beckenrand | (−.2, −6.9, 1.4) → (1.4, −4.2, 1.15), 31, 20 cm heran |
| `boden` (steht) | Pflaster mit Schatten | (−.4, −7.4, 2.1) → (2.0, −3.9, .2), 30 |
| `turm` (steht) | Turm mit Zifferblatt | (1.8, −4.8, 1.3) → (.3, 8, 6.2), 30 |
| `volk` | Halbkreis der Leute, von DU aus | (1.9, −2.6, 1.8) → (.9, −9.0, 1.2), 25, 30 cm heran |
Standorte: DU (1.3, −4.3) blick −70, ENTE (.6, −4.4); JULE (2.4, −4.9) blick 160; Leute im Halbkreis y −6.6..−9, x −3..5; WIEBKE hinten in der Mitte (.6, −8.6), einen Kopf größer als alle; BECKER (2.6, −5.9) blick 130. Braucht: B.

### 3.3 Bilder ohne Kulisse (`H.bild`)
02 altes Foto im Flur ganz groß (`e9_foto`) · 05 Igel an der Tafel (Kreide, `e9_igel`) · 10 Tür bei Nacht mit Lichtstreifen (`e9_tuerstreif`) · 22 Kinderwagen im Fotostil (`e9_foto` mit Optionen `wiebke`, `uhr`, `schatten`, `mama`), Farben vergilbt #f2dcae bis #c98f5a, weißer gezackter Rand. Mehr nicht.

---

## 4. Einstellungsplan

**So liest man die Tabellen.** Spalte „ab“ = Beginn des Shots: `3` = Zeile 3 des Kapitels, `3.Fenster` = Wort „Fenster“ in Zeile 3, `3.der#2` = zweites „der“ (gezählt wie die Engine: Wortanfänge zählen mit, „der“ trifft auch „deren“), `3.=da` = genau das Wort, `3+1.2` = 1,2 s nach Zeilenbeginn (nur, wo es kein Wort gibt). Das ist direkt der erste Wert von `S(…)`. „Halten“ = Bild steht, `noblink`, keine Kamerafahrt. „Schatten:“ = `H.schatten`. `—` im Ton = nichts, bitte auch nichts dazutun.
Das Spiel ist trocken, aber die Gesichter leben: kleine, wechselnde Regungen (Braue, Mundwinkel, Blick), die Pointe kommt durch das, was zu sehen ist. Wer am meisten abbekommt, reagiert am wenigsten.

### 01 hook (42,7 s, Teil A) · Stimmung `neugierig`, ab Z10 `froehlich`, ab Z11 aus
Witz: Das Gegenmittel (Fenster zu) sperrt die Ente ein. Der Schatten hatte recht, und Wiebke steht im Weg.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | HO.f_boden | Pflaster, lange Morgensonne. DUs Turnschuhe stehen still, daran hängt der blaue Schatten, steht auch noch still. Schatten hebt den Kopf, guckt zur Seite, als hätte er etwas vergessen. Label „9:12“ | mood `neugierig` |
| 1.Stunde | HO.f_tot | Totale: DU klein, der Schatten sehr lang über den halben Hof | — |
| 2 | HO.f_tot | Der Schatten rennt auf der Stelle los, DU steht daneben mit Schulbrot (`curious`) | `swish` |
| 2.Mit | HO.f_boden | Schattenarm klemmt etwas Rundes mit Schnabel ein. Schnabel geht auf und zu | — |
| 3 | HO.f_tot | DU guckt vom Brot auf den Schatten, kaut weiter. **Halten 0,5 s** | — |
| 4 | HO.f_boden | Schatten flackert, weg. Nur Pflaster und Schuhe | `spark` leise, `creak` sehr leise |
| 4.Fünf | HO.f_tot | DU hebt einen Fuß und guckt darunter | — |
| 4.Wackelkontakt | HO.f_boden | Schatten flackert wieder an, rennt weiter, als wäre nichts | `spark` leise |
| 5 | KS.beide | Mathe. DU sitzt, Hände flach auf dem Tisch, Blick auf den Boden, Jule rechnet | `tick` |
| 5.Ente | KS.du | DU guckt links unter den Tisch, rechts unter den Tisch (`worried`, dann zufrieden) | — |
| 5.Noch | KS.fenster | Wanduhr springt auf 9:11, darunter steht ein Fenster offen | `tock` |
| 6 | KS.fenster | DU geht hin, drückt den Flügel zu, prüft den Griff zweimal · enger, `k.cam` 1,15 | `click` |
| 6.=zu | KS.fensterzu | DU klopft sich die Hände ab (`smug`) | — |
| 7 | KS.wand | Neben DUs Stuhl sitzt die Ente und guckt nach vorn wie alle. **Halten 0,6 s** | `quack` leise |
| 8 | KS.tafel | Brandt, Kreide in der Hand, zeigt auf die Ente. Kein Zorn, eine Feststellung in Lautstärke zehn | — |
| 9 | KS.du | Von rechts ragt Brandts ausgestreckter Arm ins Bild, die Trillerpfeife schwingt. DU und Ente gucken sich an. Beide gucken weg | `whistle` kurz |
| 10 | HO.t_tot | DU rennt von rechts hinten über den Hof, Ente unterm Arm, Pose `rennEnte`. Schatten liegt am Boden und zeigt ruhig 10:12, es ist genau 9:12, **Einrasten** auf „Ente“ (nur DU trägt den Umriss) | mood `froehlich`; `flap`; auf „Ente“ `click` + `tock` |
| 10.Mit | HO.t_seite | DU rennt am Bild vorbei, die Ente guckt nach hinten, sehr ruhig | `hop` |
| 10.mitten | HO.t_tot | Mitten auf dem hellen Hof steht Wiebke, Hände in den Taschen, langer normaler Schatten nach rechts | — |
| 10.deine | HO.t_ruecken | Hinter Wiebkes grünem Rücken bremst DU, winzig. Ihr Kopf ist oben aus dem Bild | `skid` leise |
| 10.genau | HO.t_bank | Lichtbild 2.7: Wiebke links, DU rechts in ihrem Schatten, Kinn auf ihrer Brusthöhe | — |
| 11 | HO.t_bank | DU brüllt den Boden an, Ente zuckt mit dem Kopf | mood `keine` |
| 12 | HO.t_banknah | **Pock.** Wiebke zuckt zwei Zentimeter nach vorn. Sonst nichts. Unten links rollt etwas Rundes aus dem Bild | `punch` leise + `plopp` |
| 13 | HO.t_banknah | „Ich weiß.“ über DU hinweg. **Halten 0,6 s** | — |
| 14 | HO.t_bank | Sie dreht sich um und geht nach links aus dem Bild, sofort steht DU in voller Sonne und blinzelt | — |
| 14.Auf | HO.t_ruecken | Ihr Rücken nah: runder nasser Fleck | — |
| 14.Mit | HO.t_ruecken | Fünfecke im Fleck, ein Tropfen läuft runter. Halten 0,5 s | `drip` |

### 02 frueh (49,5 s, Teil A) · Stimmung `gemuetlich`, Z4 bis 5 `neugierig`, ab Z8 `ruhig`
Witz: Der Schatten ist immer pünktlich, die Familie nimmt es praktisch.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | WO.woh4 | Leere Wiege am Fenster, frisch bezogen, Mama steht mit Kliniktasche in der Tür | mood `gemuetlich` |
| 1.Dein | WO.woh4 | In der leeren Wiege liegt schon ein winziger blauer Schatten auf dem Kissen und strampelt · enger, `k.cam` 1,15 | `plopp` leise |
| 1.Stunde | WO.woh4 | Mama legt das Baby genau darauf. Passt | `boing` sehr leise |
| 2 | KU.e2k1 | `du1` im Hochstuhl, Partyhut, leerer Tisch. An der Wand der Schatten mit Hut | — |
| 2.pustet | KU.e2k1 | Schatten holt Luft, pustet. Ein Papierfähnchen bewegt sich nicht | `whoosh` leise |
| 2.Da | KU.e2k5 | Ofen mit Licht, darin der flüssige Kuchen, der noch blubbert | `bubbles` leise |
| 3 | KU.e2k7 | Mama mit Handschuhen guckt den Schatten an, dann den Ofen (`smile`) | — |
| 3.wird | KU.e2k7 | Sie stellt die Eieruhr weg und setzt sich. Halten 0,3 s | — |
| 4 | HO.t_tot | DU von heute auf dem Hof, der Schatten daneben geht, während DU steht | mood `neugierig` |
| 4.sechzig | HO.t_boden | Label „10:50“; der Schatten setzt sich hin, auf nichts | `tock` |
| 4.Nur | HO.t_boden | Schatten hält etwas Rundes hoch: Apfel? Ball? DU legt den Kopf schief | — |
| 4.Nicht#2 | HO.t_tot | Schatten duckt sich plötzlich vor irgendwas. DU guckt in den leeren Himmel | — |
| 5 | HO.t_boden | Schatten hebt den Finger wie ein Lehrer | — |
| 5.ersten | KU.e2k3 | `du6` mit Schultüte am Tisch, Lampe an, Schatten an der Wand. Schatten niest so, dass ihm der Ranzen über den Kopf rutscht | `whoosh` |
| 5.Neunundfünfzig | KU.e2k8 | Küchenuhr 7:59. `du6` greift mit zwei Fingern den Pfefferstreuer | `tick` |
| 5.Pfeffer | KU.e2k4 | trägt ihn wie eine Bombe zum Regal (`determined`) | — |
| 6 | KU.e2k8 | Deckel fällt ab, graue Wolke steigt ganz langsam auf. **Halten 0,5 s**, dann **Einrasten** auf das Niesen | `plopp`, `click` + `tock` |
| 7 | KZ.e2b1 | Zimmer, Nachtlicht an, DU liest im Bett, Schatten an der Wand | — |
| 7.neun | KZ.e2b4 | DU (Augen hellwach) Hand am Schalter | `click` leise |
| 7.acht | KZ.e2b1 | Wecker 8:00: Der Schatten gähnt, dreht sich um und ist weg. DU liest allein weiter | `snore` sehr leise |
| 8 | HO.t_tot | Zwei Leute gehen aufrecht über den Hof, gucken geradeaus | mood `ruhig` |
| 8.Du | HO.t_seite | DU geht dazwischen, Kinn auf der Brust, Blick auf den Boden | — |
| 8.unten | HO.t_bank | DU bleibt genau vor der Bank stehen, ohne hochzugucken, und geht drumherum | — |
| 9 | FL.n1 | Flur, der gerahmte Platz neben dem Durchgang, Lampe | — |
| 9.Kinderwagen | H.bild | **Foto ganz groß:** Mädchen (fünf) von hinten, vor einem Kinderwagen, von dem man nur ein Rad und den Griff sieht | — |
| 9.Ohren | H.bild | Ohren im Gegenlicht rot. In ihrer Hand etwas Rundes (Eieruhr, angeschnitten, unkommentiert) | — |
| 10 | FL.n1 | Mama mit Wäschekorb, tippt im Vorbeigehen aufs Glas | — |
| 10.dahinter | H.bild | Ihr Finger zeigt auf die Stelle hinter dem Mädchen. **Halten 0,6 s** | — |

### 03 armlehne (50,5 s, Teil A) · Stimmung `gemuetlich`, Z11 bis 16 `schleich`, Z17 `neugierig`
Witz: Wiebke steht immer im Licht, und Papas Wetter endet mit der Minute.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KN.tot | Dunkle Küche, in der Tür Wiebke: Kopf und Ohren stoßen fast an den Rahmen | mood `gemuetlich` |
| 1.einen | KN.tot | Sie zieht den Kopf ein, geht durch, richtet sich auf. Dauert | `creak` leise |
| 1.Verein | SN.s_tor | Kurz: Wiebke im Tor, breitbeinig, füllt es fast aus | `kick` |
| 1.Hause | KN.tot | Wiebke steht mitten in der Küche. Papa geht links, dann rechts, dann drumherum | — |
| 2 | KN.ueber | Tisch von hinten über DU: nur die Hälfte ist hell, ein großer Wiebkeschatten liegt darauf | — |
| 2.Vor | KN.tot | Lampe, davor Wiebke, dahinter DU im Dunkeln | — |
| 2.Dunkeln | KN.du | DU tastet mit der Gabel über den Teller, trifft den Tisch, dann das Glas | `metal` leise |
| 2.Ente | KN.tisch | Ein Schnabel kommt ins Licht, nimmt die Kartoffel, geht wieder | `munch` |
| 3 | KN.tot | Papa, Zeigefinger streng (`determined`) | — |
| 4 | KN.tot | Im Bild daneben: Karton mit Kissen, Decke, kleinem Wecker und einem Schild mit Entenfuß. Ente sitzt schon drin. Halten 0,5 s | — |
| 5 | KN.du | Ellenbogen kommt von oben, landet auf DUs Kopf, Kopf sinkt 3 cm | `knock` leise |
| 5.isst | KN.du | Darüber löffelt sie Joghurt, ein Tropfen fällt neben DUs Teller · enger, `k.cam` 1,15 | `plopp` leise |
| 6 | KN.du | DU spricht zum Teller | — |
| 7 | KN.tot | Wiebke, Löffel im Mund, guckt in die Ferne | — |
| 8 | KN.tot | Sie nimmt vom obersten Regal eine Dose, ohne sich zu strecken · enger, `k.cam` 1,15 | — |
| 8.eine | KN.tot | Greift über die Schulter, dann von unten, kommt nicht hin. Dreht sich halb im Kreis wie ein Hund | — |
| 9 | KN.ueber | Wiebke dreht DU den Rücken hin, der Rückenstoff mit trockenem Ballfleck füllt das Bild | — |
| 10 | KN.du | DU isst weiter, sieht nicht hin. Halten 0,3 s | — |
| 11 | KN.tot | Papa am Fenster, Hände auf dem Rücken, draußen trocken und dämmrig | mood `schleich` |
| 11.guckt | KN.tot | Papas Armbanduhr nah (`e9_uhr`), Sekundenzeiger läuft auf die Zwölf · enger, `k.cam` 1,15 | `tick` ×3 |
| 12 | KN.tot | Papa hebt den Finger | — |
| 12.Regen | KN.tot | Der Finger geht runter · enger, `k.cam` 1,15 | — |
| 13 | KN.tot | Auf die Sekunde prasselt es ans Fenster. Papa nickt dem Regen zu. **Halten 0,5 s** | `snow` als Rauschen .25, `drip` |
| 14 | KN.du | DU guckt zum ersten Mal vom Teller auf (zu Papa) | mood `pause` |
| 15 | KN.tot | Papa dreht sich um, als hätte ihn das noch nie jemand gefragt (`confused`) | — |
| 16 | KN.tot | Schaut auf die Uhr. Schaut aus dem Fenster. Schaut auf die Uhr. Halten 0,4 s | — |
| 17 | KN.ueber | Wiebkes Jackentasche wackelt im Takt, DU und Ente gucken hin | mood `neugierig`; `tick` |
| 17.holt | KN.ueber | Eieruhr ganz groß in ihrer Hand: rot-weiß, sechzig Striche | `tick` |
| 17.steckt | KN.tot | weg damit | — |
| 18 | KN.du | DU, ehrlich interessiert. Leerer Herd im Hintergrund | — |
| 19 | KN.tot | Wiebke kratzt den Joghurtbecher aus. Halten 0,6 s, `tick` läuft weiter | `tick` |

### 04 kissen (33,8 s, Teil A) · Stimmung `froehlich`, Z4 bis 5 `ruhig`, Z7 aus
Witz: Dreizehn Kissen gegen den Sturz, das vierzehnte ist der Sturz.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FL.reihe | Flur, DU steht, Schatten knickt am Boden um und steht an der Wand. Label „17:05“ | mood `froehlich` |
| 1.streckt | FL.reihe | Wandschatten reißt beide Arme hoch, DU hat die Hände in der Tasche | `swish` |
| 1.fällt | FL.n1 | Schatten kippt aus der Wand auf den Boden, flach auf die Nase, Arme noch vorn | `thud` leise |
| 2 | FL.n2 | DU halbnah, verschränkt die Arme (`determined`) | — |
| 3 | FL.spiegel | DU kommt mit einem Turm Kissen, der größer ist als DU, man sieht nur Beine | — |
| 3.polsterst | FL.zurueck | Zeitraffer: Kissen für Kissen in einer Reihe auf den Läufer, die Ente legt sich auf eins und wird mitgeschoben | `plopp` ×4 |
| 3.Vierzehn | FL.zurueck | Reihe fertig, sauber wie Bahnschwellen. „**14**“ kurz | `tock` |
| 4 | FL.n2 | DU guckt zum ersten Mal in die Kamera, tritt nah heran | mood `ruhig` |
| 4.Wink | FL.n2 | DU winkt, der eigene Schatten an der Wand winkt **nicht**, er bindet sich die Schuhe · enger, `k.cam` 1,15 | — |
| 5 | FL.n2 | DU zeigt nach unten (Kommentare), der Schatten zeigt nach oben | `click` leise |
| 5.stattdessen | FL.reihe | Ente an der Wand mit ganz normalem Schatten, sie nickt, er nickt. Halten 0,3 s | — |
| 6 | FL.zurueck | Garderobenuhr 17:05. DU am Anfang der Kissenreihe, geht los | mood `froehlich`; `tick` |
| 6.erste | FL.reihe | großer, hoher Schritt über Kissen eins | — |
| 6.zweite | FL.reihe | Schritt über zwei, die Kamera geht mit, Schritte werden schneller | `hop` ×2 |
| 6.dreizehnten | FL.n1 | letzter Schritt, DU steht, dreht sich um und zählt mit dem Finger zurück | — |
| 6.Arme | FL.n1 | Beide Arme hoch (Pose `jubelfall`), breit grinsend. **Einrasten** · enger, `k.cam` 1,15 | `click` + `tock`; `tada` ganz leise |
| 7 | FL.n1 | Der Fuß geht rückwärts, trifft Nummer vierzehn, DU verschwindet nach unten aus dem Bild. Arme zuletzt | mood `keine`; `bigthud` |
| 7+0.7 | FL.zurueck | DU liegt flach, Gesicht auf dem Boden, ein Kissen **neben** dem Kopf. Halten 0,4 s | — |
| 8 | FL.reihe | Mama steigt mit Wäschekorb über DU, ohne hinzugucken | — |
| 8.räumst | FL.zurueck | Mama hebt ein Kissen auf, das unter der Ente liegt; die Ente bleibt sitzen, wo sie war. Halten 0,5 s | — |

### 05 popcorn (44,9 s, Teil A) · Stimmung `spannung` leise, Z4 `froehlich`, Z6 bis 7 aus, Z9 `schleich`
Witz: Weil alle für die Arbeit lernen, gibt es die Arbeit.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | HO.f_tot | Kalter langer Morgen. DU und JULE stehen nebeneinander und gucken beide auf den Boden | mood `spannung` leise |
| 1.Jule | HO.f_boden | Der Schatten sitzt auf nichts. Label „8:55“ | — |
| 1.schneller | HO.f_tot | Jule beugt sich vor, Augen eng, ihr Finger wandert mit wie beim Lesen | — |
| 2 | HO.f_boden | Schatten krumm, die Hand kritzelt auf nichts. Die Schattenzunge guckt raus | — |
| 2.Wir | HO.f_tot | Jule richtet sich auf, Hand am Mund, ruft über den Hof | — |
| 3 | HO.f_treppe | Die ganze Klasse sitzt auf der Treppe, Hefte vor der Nase, alle murmeln | `paper` ×2 |
| 3.Auf#2 | KS.tuer | Klotürschild, darunter vier Paar Füße und eine Buchecke | `paper` |
| 3.Hausmeister | HO.f_treppe | Hausmeister, Besen im Arm, liest das Mathebuch über Kopf (`worried`). Er blättert um, die Ente liest von unten mit. Halten 0,3 s | `flap` leise |
| 4 | KS.tuerauf | Schulglocke, Brandt kommt herein: links Filmrolle, rechts Eimer Popcorn | mood `froehlich`; `bell`; `door` |
| 4.Popcorn | KS.tafel | Er stellt den Eimer aufs Pult, ein Popcorn fällt daneben | `plopp` |
| 5 | KS.tafel | Brandt brüllt gemütlich, reibt sich die Hände · enger, `k.cam` 1,15 | — |
| 5.Wie | KS.tafel | malt mit einem Strich einen Igel an die Tafel, `e9_igel`, dreht sich um | `zip` |
| 6 | KS.klasse | Alle Hände gehen gleichzeitig hoch, wie Gras im Wind, auch zwei von derselben Person | mood `keine`; `whoosh` |
| 6.hoch | KS.tafel | Brandt guckt auf den Wald aus Händen. In seinem Gesicht wird es hell (`smug`). Halten 0,4 s | — |
| 7 | KS.tafel | Hand auf den Eimer, Eimer langsam nach unten, unters Pult. Er lässt die Klasse dabei nicht aus den Augen · enger, `k.cam` 1,15 | `creak` leise |
| 8 | KS.tafel | Blätterstapel knallt auf den Tisch | `paper`, `thud` |
| 8.schade | KS.klasse | Alle Hände gehen gleichzeitig wieder runter | `slide_down` leise |
| 9 | KS.beide | Wanduhr 8:55. DU sitzt krumm, schreibt, Zunge raus: Pose `schreibt`, **Einrasten** | mood `schleich`; `click` + `tock` |
| 10 | KS.du | DU flüstert schreiend zu Jule, ohne den Kopf zu heben | — |
| 10.weil | KS.beide | Jule schreibt weiter | — |
| 11 | KS.jule | Jule guckt auf die Schattenwand, dann auf DU. Halten 0,4 s | — |
| 12 | KS.wand | Beide drehen gleichzeitig den Kopf nach rechts zur Wand | — |
| 12.Der | KS.wand | An der Wand schlendert der Schatten auf der Stelle, Pausenbrot in der Hand, beißt ab. Label „9:55“. **Halten 0,8 s** | `munch` leise |

### 06 foto (33,4 s, Teil A) · Stimmung `froehlich`, Z5 `schleich`, ab Z6 aus
Witz: Der Ofenhandschuh gegen den Finger in der Nase schickt den Finger in die Nase.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | HO.t_seite | Reihe gekämmter Köpfe von der Seite, alle glänzen, Scheitel wie mit dem Lineal | mood `froehlich` |
| 1.gekämmte | HO.t_seite | Jules Kamm fährt durch den letzten Wirbel | `zip` leise |
| 1.Du | HO.t_foto | DU mitten darin, gekämmt, Arme leicht abgespreizt: riesige Ofenhandschuhe mit Kirschen | — |
| 2 | HO.t_fotonah | Jule prüft Handschuh gegen Nasenloch, nickt fachlich | — |
| 3 | HO.t_boden | Rückblick: der Schatten von zehn Uhr, **eine Hand auffällig dick**, Finger in der Nase. Label „11:00“ | `swish` |
| 3.Nase | HO.t_boden | Der Schatten bohrt gründlich | — |
| 4 | HO.t_foto | Von DU sieht man zwischen zwei Rücken nur die Haarspitze | — |
| 4.Also | HO.t_seite | Brandt trägt DU an den Schultern wie eine Vase und stellt DU auf die gelbe Kiste | `knock` |
| 4.Getränkekiste | HO.t_fotonah | Die Kiste, dann DUs Gesicht, jetzt am höchsten von allen | — |
| 4.sieht | HO.t_foto | Reihe komplett, DU überragt alle, Handschuhe an der Hosennaht | — |
| 5 | HO.t_seite | Hofuhr springt auf 11:00, Brandt hinter der Kamera auf dem Stativ | `tick`; mood `schleich` |
| 5.schüttelt | HO.t_fotonah | Ente zu Füßen schüttelt sich | `flap` |
| 5.Feder | HO.t_foto | Eine Feder steigt, schwebt über alle Köpfe, alle Augen gehen mit | — |
| 5.Nase | HO.t_fotonah | landet auf DUs Nasenspitze. DU schielt | `plopp` leise |
| 5.tapfer | HO.t_fotonah | DU hält aus: Lippe zittert, ein Auge kneift, eine Träne kommt · enger, `k.cam` 1,15 | `streng` leise |
| 5.Dann | HO.t_fotonah | Der große Handschuh nähert sich in Zeitlupe | — |
| 6 | HO.t_seite | Von der Seite: der dicke Daumen rutscht ab und ist weg. Keiner atmet | mood `keine`; `slide_down` kurz |
| 7 | HO.t_seite | Brandt, ein Auge hinter der Kamera, bester Laune | — |
| 8 | HO.t_foto | **Klick:** Blitzbild friert ein: alle lächeln, DU mit Daumen in der Nase, Pose `nase`, **Einrasten** in der Bildmitte | `shutter`; `tock` |
| 9 | HO.t_foto | Das Standbild bekommt einen weißen Fotorand. Daneben Jules Daumen hoch. Halten 0,6 s | — |

### 07 regnet (35,6 s, Teil B) · Stimmung `gemuetlich`, Z8 bis 10 aus, ab Z11 `ruhig`
Witz: Bei strahlender Sonne ist Wiebke tropfnass und sagt das Wetter an. DU sieht alles, nur nicht das.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | HO.t_boden | Mittagspflaster, DUs Schuhe, der Schatten steht wartend da, Label „16:10“ | mood `gemuetlich` |
| 1.flackert | HO.t_boden | Flackert, weg. Unten rechts kurz `e9_tasche`: Hand dreht in der grünen Jackentasche | `spark` leise, `creak` sehr leise |
| 1.Nach#2 | HO.t_tot | DU geht einmal um die leere Stelle herum, zählt an den Fingern | — |
| 1.wieder | HO.t_boden | Schatten flackert an, guckt auf den Boden, sucht auch etwas | `spark` leise |
| 2 | HO.t_banknah | DU klopft mit der Schuhspitze auf den Boden wie auf ein altes Radio | `knock` leise |
| 3 | BU.tot | Bushaltestelle, wolkenloser Himmel, Hydrant tropft, Pfütze glänzt auf der Fahrbahn | `drip` ×2 |
| 3.Wiebke | BU.mast | Wiebke schubbert den Rücken am Mast, das ganze Schild wackelt, Augen zu (`calm`) | `creak`, `squeak` leise |
| 3.=wie | BU.mast | tiefer in die Knie, das Schild dreht sich halb · enger, `k.cam` 1,15 | `creak` |
| 3.Eine | BU.mast | Frau mit Lesebrille beugt sich zum Fahrplan, er schaukelt links rechts, ihr Kopf schaukelt mit | — |
| 3.Fahrplan | BU.tot | Sie hält ihn fest, dadurch schaukelt sie mit. Halten 0,3 s | — |
| 4 | BU.mast | Wiebke, ein Auge auf, zeigt mit dem Daumen über die Schulter. DU am rechten Bildrand winkt ab, Blick auf den Boden | — |
| 6 | BU.mast | Klingeln in der Jacke, Wiebke hört auf. Die Frau atmet auf | `ding` ×3 |
| 7 | BU.prof | DU, ohne hochzugucken | — |
| 8 | BU.prof | Wiebke seufzt mit den Schultern. Ein Schritt, sie steht zwischen Straße und DU, ihr Schatten deckt DU zu · enger, `k.cam` 1,15 | mood `keine`; `thud` leise |
| 9 | BU.prof | Lichtbild 2.7, DU brüllt den Gehweg an | — |
| 10 | BU.prof | „Ich weiß.“ Halten 0,5 s · enger, `k.cam` 1,15 | — |
| 11 | BU.hinten | Von der Straße: Laster rauscht von rechts durchs Bild, Pfütze steht als braune Wand auf | mood `ruhig`; `engine`, `horn` kurz |
| 11.Pfütze | BU.prof | Welle trifft Wiebkes Rücken, Zopf klappt nach vorn, links und rechts von ihr fliegt Wasser vorbei. Gesicht unverändert | `splash` |
| 11.suchst | BU.boden | DU bückt sich und sucht hinter dem eigenen Schuh den Schatten | — |
| 12 | BU.prof | DU guckt auf Wiebkes tropfenden Ärmel, nicht ins Gesicht | `drip` |
| 12.nass | BU.boden | Gehweg klatschnass, darin trocken DUs Umriss neben ihren Fußspuren. Keiner sieht hin | `drip` leise |
| 13 | BU.prof | Wiebke, Tropfen an der Nase, dahinter knallblauer Himmel. **Halten 0,8 s** | `drip` |

### 08 statue (40,2 s, Teil B) · Stimmung `neugierig`, Z3 `gemuetlich`, Z6 `kapelle` kurz, ab Z8 `froehlich`
Witz: Nichtstun ist genau das, wofür man klatscht.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | MB.boden | Pflaster, der Schatten verbeugt sich tief, Label „12:00“. Noch zweimal, jedes Mal tiefer | mood `neugierig`; `swish` leise ×2 |
| 1.Vor | MB.nah | Jule guckt hinter DU, über DU, unter DU: niemand da | — |
| 2 | MB.nah | DU zuckt mit den Schultern · enger, `k.cam` 1,15 | — |
| 2.gar | MB.nah | DU lässt die Arme hängen und hört mit allem auf (`deadpan`) | — |
| 3 | MB.turm | Turmuhr 11:00 | `bell` ein Schlag |
| 3.stellst | MB.brunnen | DU steht am Brunnen, steif, ein Arm vergessen in der Luft | mood `gemuetlich` |
| 3.Eine | MB.brunnen | Zeitraffer: Schatten der Häuser wandern, Leute huschen, DU steht | `whoosh` leise |
| 3.Ente | MB.nah | Ente daneben, gleiche Haltung, ein Flügel in der Luft. Halten 0,3 s | — |
| 4 | MB.boden | Der Schatten leckt an einem Eis, Kugel für Kugel, Label „12:15“ | — |
| 4.Als | MB.nah | Frau Becker bleibt stehen, Einkaufsnetz, **Brille oben in den Locken**, kneift die Augen zusammen | — |
| 4.Ihre | MB.nah | Sie tastet an der Nase nach der Brille, findet keine · enger, `k.cam` 1,15 | — |
| 5 | MB.nah | Sie klopft an DUs Schulter wie an Stein (`knock`), DU blinzelt nicht | `knock` leise |
| 5.Schatten | MB.boden | Ihr Stock zeigt auf den eisessenden Schatten, dann auf ihren eigenen, der brav steht | — |
| 5.zurückstellen | MB.nah | Sie dreht an DUs Ohr wie an einer Uhr, nickt, geht | `click` ×2 |
| 6 | MB.turm | Turmuhr 12:00 | `bell` ×3 |
| 6.vierzig | MB.volk | Halbkreis, alle klatschen. **Hinten in der Mitte Wiebke, einen Kopf größer als alle**, klatscht einmal | mood `kapelle`; `applause` |
| 6.klatschen | MB.nah | Auf DUs Kopf sitzt inzwischen eine Taube | — |
| 7 | MB.nah | DU wird von unten nach oben rot, erst dann bewegt sich etwas: die Augen | — |
| 7.verbeugst | MB.brunnen | Erste Verbeugung, Taube bleibt sitzen, kippt mit | — |
| 7.Dreimal | MB.brunnen | Zweite, dritte, Pose `verbeugt`, **Einrasten** bei der dritten, Taube flattert los | `flap`; `click` + `tock` |
| 8 | MB.nah | Jule zählt Münzen aus einem Hut, DU isst Eis | mood `froehlich`; `kasse` leise |
| 9 | MB.volk | Leerer Platz, nur Wiebke steht noch da, Hände in den Taschen. **Halten 0,7 s** | — |

### 09 monika (52,5 s, Teil B) · Stimmung `gemuetlich`, Z8 aus, Z10 `gross` kurz, Z13 `schleich`
Witz: Alle erwarten, dass Monika den Helm trifft. Es ist der Ellenbogen.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | GA.du | DU mitten im Garten, viel zu großer Feuerwehrhelm, sonst Sonntag. Ente daneben | mood `gemuetlich` |
| 1.trägst | GA.du | Helm rutscht über die Augen, DU schiebt ihn hoch | `knock` leise |
| 2 | HO.t_boden | Rückblick: Schatten mit Helm, Label „16:00“ | — |
| 2.eingezogen | HO.t_boden | Kopf verschwindet zwischen den Schultern | `slide_down` leise |
| 3 | GA.monika | Papa poliert das Messingrohr, haucht, poliert. Schild „Monika“, eine kleine Schleife daran. Papa streicht sie glatt | `squeak` |
| 3.Dreitausend | GA.tot | Der Tank ist größer als das Gartenhaus nebenan | `metal` leise |
| 4 | GA.du | DU hebt den Finger, Helm rutscht | — |
| 5 | GA.monika | Papa ist ein wenig gekränkt. Er legt ihr die Hand aufs Rohr | — |
| 6 | GA.tot | Papa schiebt sie hin und her, guckt in den Himmel, noch zwei Zentimeter | `creak` ×2 |
| 6.genau | GA.sonne | Sonne genau über dem Tank, Papa davor mit Strahlenkranz | — |
| 7 | GA.monika | Papa zeigt: Sonne, Rohr, Garten, in einer Linie | — |
| 7.Regenbogen | GA.du | DU malt mit dem Finger einen Bogen nach, nickt ungefähr | — |
| 8 | GA.monika | Papa nah: Hand aufs Herz, Kinn hoch, Augen zu | mood `keine` |
| 9 | GA.monika | „Aus Respekt.“ Halten 0,4 s, sein Fuß tritt auf den Hebel | `click` |
| 10 | GA.strahl | **Strahl** schießt waagerecht los, Regenbogen, Papas Haare nach hinten, er strahlt blind | mood `gross`; `hiss`, `splash` |
| 10.steht | GA.du | Der Strahl geht dreißig Zentimeter an DUs Helm vorbei, DU und Ente folgen ihm mit dem Blick | `hiss` |
| 10.Gartenklo | GA.beet | Das Gartenklo gleitet durch die Luft herein, dreht sich halb, landet aufrecht zwischen den Dahlien. Die Tür geht zu | `whistle` leise, `bigthud` |
| 11 | GA.beet | Frau Becker, Harke in der Hand, Brille in den Locken, klopft an die Klotür und wartet. **Halten 0,6 s** | `knock` ×3 |
| 12 | GA.strahl | Papa macht die Augen auf, sieht den tropfenden leeren Fleck, ist begeistert | mood `gemuetlich`; `drip` |
| 12.Samstag | GA.monika | Papa zählt an den Fingern | — |
| 12.spritzt | GA.tot | Papa zeichnet ein Häuschen in die Luft. Und hält eine alte Tür hoch, die er gerade gefunden hat | `creak` |
| 13 | GA.du | DU knotet der Ente eine Schleife, Papa redet unscharf im Hintergrund weiter | — |
| 13.Punkt | GA.du | DUs Armbanduhr 16:00, DU merkt es | mood `schleich`; `tick` |
| 13.ziehst | GA.sonne | DU in Pose `helm`, Kopf ganz im Kragen, Blick auf Monika. Ein letzter Tropfen fällt aus dem Rohr | `drip` |
| 14 | GA.du | **Ein Ellenbogen landet auf dem Helm**, **Einrasten** | `knock`; `click` + `tock` |
| 15 | GA.du | Wiebke lehnt darauf, klopft auf den Helm, ist zufrieden wie mit einem neuen Möbel. **Halten 0,8 s** | — |

### 10 werbung (39,1 s, Teil B) · Stimmung `gemuetlich`, Z6 aus, Z8 `spannung`, Z9 aus, Z15 `ruhig`
Witz: Hinter der Tür steht Wiebke. Also, davor.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | WZ.l_tot | Abend, Stehlampe, Papa mit Zeitung, DU in Schlafhose | mood `gemuetlich` |
| 2 | WZ.l_papa | DU, sehr sachlich, wie vor Gericht | — |
| 3 | WZ.l_papa | Papa hinter der Zeitung, eine Hand | — |
| 4 | WZ.l_tot | DU zeigt langsam auf die linke Wand | — |
| 4.sitzt | WZ.l_wand | An der Wand der Schatten, sitzt auf nichts, Hand in einer Tüte, kaut. Label „21:15“ | `munch` |
| 5 | WZ.l_papa | Papa lässt die Zeitung sinken. Halten 0,4 s | — |
| 6 | WZ.l_wand | Schatten flackert, weg; Tüte zuletzt | mood `keine`; `spark`, `creak` sehr leise |
| 6.Papa | WZ.l_papa | Rand unten rechts: `e9_tasche`, die Hand dreht. Papa steht auf, schlägt mit der flachen Hand auf die Lampe | `thud` |
| 6.acht | WZ.l_papa | Papa klopft noch einmal, sanfter, horcht am Schirm | `knock` leise |
| 6.wieder | WZ.l_wand | Schatten flackert an und isst weiter | `spark` leise |
| 7 | WZ.l_papa | Papa bläst über seinen Zeigefinger wie über einen Colt | — |
| 8 | WZ.f_sofa | Raum dunkelblau, DU auf dem Sofa, Knie angezogen, Chipstüte, Gesicht nur vom Bild beleuchtet. Pose `chips`, **Einrasten** | mood `spannung`; `click` + `tock` |
| 8.Sonst | WZ.f_tv | Dunkles Zimmer, einziges Licht der Fernseher. Im Bild eine Tür, geht einen Fingerbreit auf (`e9_film`) | `creak` |
| 8.langsam | WZ.f_sofa | DU schiebt sich immer tiefer, ein Chip bleibt in der Luft stehen | — |
| 8.hinter | WZ.f_film | Spalt größer, eine Hand am Rahmen, Musik steigt. Darunter ganz leise eine Klingel | `suspense_hit` leise, `ding` .10 |
| 9 | WZ.f_tv | Wiebke steht vor dem ganzen Bildschirm: schwarzer Umriss, **Ohren leuchten rot** | mood `keine` |
| 10 | WZ.f_prof | Profil: Fernseher, Wiebke davor, DU dahinter im Dunkeln. Halten 0,3 s | — |
| 11 | WZ.f_prof | Lichtbild 2.7, DU brüllt, Chips fliegen · enger, `k.cam` 1,15 | `gasp` leise |
| 12 | WZ.f_prof | „Ich weiß.“ Halten 0,5 s, hinter ihr blitzt es weiß, jemand schreit im Film | `glass` leise |
| 13 | WZ.f_sofa | Sie geht aus dem Bild, sofort Blaulicht auf DU, der sich vorbeugt | — |
| 14 | WZ.f_tv | Im Bild tanzt eine Waschmittelflasche. Wiebkes Gesicht nur von hinten, die Ohren noch rot. Halten 0,6 s | `ding` leise |
| 15 | H.bild | Dunkler Gang, unter Wiebkes Tür ein breiter Lichtstreifen, zwei Fußschatten darin, die nicht schlafen | mood `ruhig` |
| 15.Bei | KZ.e2b4 | DU schläft fest, Chipskrümel auf dem Kinn, Ente auch. Halten 0,5 s | `snore` leise |

### 11 prinz (32,8 s, Teil B) · Stimmung `gross` leise, Z4 `froehlich`, Z7 `gemuetlich`, Z8 aus
Witz: Der Prinz kämpft mit einer Frikadelle.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | AU.v_saal | Dunkler Saal, leuchtendes Laken, Hinterköpfe | mood `gross` leise |
| 1.Lampe | AU.v_hinten | Brandt schaltet die Lampe an, hält die Hand davor, macht einen Hund. Ist stolz | `click` |
| 1.Schattentheater | AU.v_laken | Laken: Brandts Hund, dann seine ganze Kappe | — |
| 2 | AU.v_hinten | DU mit Papierkrone und Pappschwert, guckt auf den eigenen Schatten | — |
| 3 | AU.v_hinten | Jule als Drache, Zacken aus Eierkarton, schnaubt sich warm · enger, `k.cam` 1,15 | — |
| 3.Prinz | AU.v_hinten | DU hebt das Schwert, tapfer, Kinn hoch | `swish` |
| 4 | AU.v_laken | **Auf dem Laken hebt der Prinz eine Frikadelle an der Gabel.** Label „19:20“. Halten 0,6 s | mood `froehlich`; `plopp` |
| 5 | AU.v_laken | Drachenschatten bäumt sich auf · enger, `k.cam` 1,15 | `rumble` |
| 5.Prinz | AU.v_laken | Prinz beißt ab | `munch` |
| 5.Feuer | AU.v_saal | Drache spuckt Feuer aus gezacktem Papier, bis an die Krone | `whoosh2` |
| 5.Prinz#2 | AU.v_laken | Prinz kaut. Ausführlich. Halten 0,5 s | `munch` ×2 |
| 6 | AU.v_hinten | Jule, Drachenkopf hochgeklappt, Arm müde | — |
| 7 | AU.b_tisch | Buffet, Saallicht, DU noch mit Krone. Saaluhr 19:20 (kein Label) | mood `gemuetlich` |
| 7.drückt | AU.b_tisch | Von rechts eine Hand mit einer Gabel, daran eine Frikadelle, direkt in DUs Hand · enger, `k.cam` 1,15 | — |
| 7.hebst | AU.b_tisch | DU hebt sie genau wie das Schwert, Pose `biss`, **Einrasten** | `click` + `tock` |
| 7.beißt | AU.b_tisch | beißt ab, merkt es, hört auf zu kauen · enger, `k.cam` 1,15 | `munch` |
| 8 | AU.b_saal | Der ganze Saal mit Tellern in der Hand steht still und guckt | mood `keine` |
| 8.Und | AU.b_saal | Alle setzen sich gleichzeitig wieder hin, Teller auf den Knien · enger, `k.cam` 1,15 | `creak`, `thud` leise |
| 9 | AU.b_saal | Brandt reißt die Arme hoch. Halten 0,5 s auf DU, der schluckt | `applause` kurz |

### 12 wurst (44,3 s, Teil B) · Stimmung `spannung`, Z4 `froehlich`, Z9 `spannung`, ab Z11 aus
Witz: Vier Schatten jubeln, aber über eine Bratwurst. Öffentliches Missverständnis, der erste Riss.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SN.s_tot | Nacht, grüner Rasen, volle Ränge, am Rand steht unkommentiert die Fahnenstange. Mast für Mast geht an | mood `spannung`; `applause` leise; `click` ×4 |
| 1.Also | SN.s_boden | DU auf dem Rasen, **vier blaue Schatten** wie ein Kreuz | — |
| 2 | SN.s_boden | Label „20:20“. Alle vier stehen noch still · enger, `k.cam` 1,15 | — |
| 2.reißen | SN.s_boden | Alle vier reißen gleichzeitig die Arme hoch und hüpfen, DU steht dazwischen mit offenem Mund | `whoosh` |
| 3 | SN.s_tot | DU rennt außen herum | — |
| 4 | SN.s_tor | DU am Netz, vier Finger. Wiebke von hinten, dreht nur den Kopf | mood `froehlich` |
| 5 | SN.s_tor | sie stellt sich gerade hin, als wäre Feierabend | — |
| 6 | SN.s_tornah | Rücken ans Netz gedrückt, Nummer 1, direkt vor DUs Gesicht | `creak` leise |
| 7 | SN.s_tornah | dicker Handschuh über der Schulter, kommt nicht hin | — |
| 7.Torwarthandschuhen | SN.s_tor | sie zeigt den Handschuh: Finger wie Würste | `squeak` leise |
| 8 | SN.s_tornah | DU guckt schon zum Bratwurststand. Wiebkes Rücken bleibt noch einen Moment am Netz | — |
| 9 | SN.s_tot | Anzeigetafel „**2 : 2**“ | mood `spannung` |
| 9.Vierhundert | SN.s_tot | alle Zuschauer mit dicken Backen, ein ganzes Stadion hält die Luft an | `gasp` |
| 9.Becker | SN.s_stand | Frau Becker, Brille in den Locken, auf dem Rost eine einzige Wurst | `hiss` leise |
| 9.Vor | SN.s_stand | DU am Ende einer Schlange, stellt sich auf Zehen · enger, `k.cam` 1,15 | — |
| 9.Alle | SN.s_stand | Neun Leute bekommen neun Tüten Pommes, einer nach dem anderen gehen sie weg; die Wurst liegt immer noch da | `kasse` ×3 |
| 10 | SN.s_wurst | Uhr am Stand 20:20, Beckers Zange, Wurst auf der Pappe, DU bekommt sie wie einen Pokal | `tick` |
| 10.reißt | SN.s_boden | DU jubelt (Pose `jubel`), **Einrasten**. Die vier Schatten jubeln **nicht** mit, sie zeigen schon 21:20: stehen da und lassen den Kopf hängen, bis Kapitelende | `click` + `tock` |
| 11 | SN.s_tot | Totenstilles Stadion, nur DU mit Wurst in der Luft. **Halten 0,8 s** | mood `keine` |
| 12 | SN.s_wurst | DUs Arme bleiben oben, der Kopf dreht sich langsam | — |
| 12.Der | SN.s_tor | Der Ball rollt im Netz aus, Tafel „**2 : 3**“ | `plopp` leise |
| 12.Wiebke | SN.s_tornah | Wiebke steht im Tor und guckt nicht zum Ball, sie guckt zu DU. **Halten 0,8 s** | — |

### 13 hell (31,5 s, Teil C) · Stimmung `ruhig`, ab Z5 aus
Witz: keiner mehr. Zum ersten Mal kommt kein „Ich weiß.“ DU hat endlich Licht und es blendet.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | SN.r_tot | Dunkler Platz, ein Flutlicht nach dem anderen geht aus | mood `ruhig`; `click` ×2 |
| 1.Fahrradständer | SN.r_tot | Lichtinsel, zwei Räder. Kein Schatten von DU, im Bild nicht betonen | — |
| 1.Wiebke | SN.r_prof | Wiebke zwischen Lampe und DU, DU sucht im Dunkeln das Schlüsselloch | `metal` leise |
| 2 | SN.r_prof | Wiebke redet zu ihrem Lenker | — |
| 3 | SN.r_du | DU, Wurstpappe in der Hand, Senf am Kinn, `awkward` | — |
| 4 | SN.r_du | DUs Schlüssel rutscht ab | `metal` |
| 4.Kannst | SN.r_prof | DU laut, zum Schloss, nicht zu ihr | — |
| 4.woanders | SN.r_du | DU, sofort ein bisschen zu laut gewesen. Mund bleibt offen | — |
| 5 | SN.r_prof | Wiebke holt Luft, Schultern gehen hoch, der Mund formt schon „Ich“ | mood `keine` |
| 5+0.6 | SN.r_du | DU wartet schon auf den Satz, nickt ihn innerlich ab | — |
| 6 | SN.r_prof | „Doch.“ Ganz ruhig. **Halten 0,8 s** | — |
| 7 | SN.r_prof | Ellenbogen kommt hoch, wie immer | — |
| 7.halber | SN.r_du | bleibt auf halber Höhe stehen, eine Handbreit über DUs Scheitel. **Halten 0,5 s**. Bei „runter“ geht er wieder runter, sie steckt die Hand in die Tasche | — |
| 7.Schritt | SN.r_prof | Ein Schritt zur Seite, aus dem Licht | `thud` leise |
| 8 | SN.r_du | Licht fällt DU voll ins Gesicht, Augen zu Schlitzen, Hand vor die Stirn | — |
| 8.hell | SN.r_tot1 | Nur noch ein Rad, das andere ist eben weggefahren. DU allein in der Lichtinsel. Halten 0,6 s | `click` leise |

### 14 repariert (33,4 s, Teil C) · Stimmung `gemuetlich`, Z3 aus, ab Z6 `ruhig`
Witz: DU hält alles für repariert und bekommt Ball und Pfütze selbst ab. Schuld ist das Waschmittel.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | HO.t_boden | Pflaster, Schatten tadellos, macht einen Satz nach vorn. Label „10:00“ | mood `gemuetlich` |
| 1.Wackelkontakt | HO.t_banknah | DU tätschelt sich zufrieden auf die Schulter, deutet den Satz als Hüpfer und hüpft einmal nach | `hop` |
| 2 | HO.t_banknah | DU, Meister vor vollendetem Werk | — |
| 3 | HO.t_bank | **Genau das Bild von 01, ohne Wiebke.** DU steht in der Sonne, links leerer Platz | mood `keine` |
| 3.Ball | HO.t_bank | Schulterblick auf den leeren Platz, etwas kommt näher. Ball trifft DUs Rücken, DU macht den Satz nach vorn. Umriss passt, DU merkt es nicht | `whoosh` leise; `punch` + `plopp` |
| 3.Bushaltestelle | BU.prof | **Genau das Bild von 07, ohne Wiebke.** Laster von rechts | `engine` |
| 3.Neben | BU.hinten | Welle steht auf, dahinter DU, sehr klein | `splash` |
| 3.viel | BU.prof | DU tropft, schüttelt sich wie die Ente, die es besser kann. Halten 0,5 s | `drip`, `flap` |
| 4 | FL.reihe | Garderobe: DUs Pulli (Petrol) kommt an den Haken neben Wiebkes grüne Jacke | `click` leise |
| 4.runder | FL.reihe | Beide Rücken nah nebeneinander: runder Fleck mit Fünfecken · enger, `k.cam` 1,15 | — |
| 4.Auf | FL.reihe | Darunter braune Spritzer, auf beiden, gleiche Stelle, gleiche Größe. Halten 0,5 s | — |
| 5 | FL.n1 | DU riecht daran, `confused` | — |
| 6 | KU.e2k8 | Rückenkratzer aus Holz auf dem Tisch, Schleife dran, Preisschild „3 €“ | mood `ruhig` |
| 6.Drei | KU.e2k1 | DU schiebt ihn auf Wiebkes Platz, rückt ihn gerade. DU macht es kurz vor, in der Luft, sehr zufrieden mit der Lösung | — |
| 7 | KU.e2k7 | Morgen, Wiebke am Tisch, der Kratzer liegt unberührt neben dem Teller. Die Küchenuhr tickt, daneben steht die Eieruhr still | `tick` |
| 7.guckt | KU.e2k3 | Sie guckt auf den Boden neben DUs Stuhl. Dort liegt DUs Schatten, ganz ruhig, ohne einen Wackler | — |
| 7.bis | KU.e2k8 | Butter auf dem Toast wird fest, der Dampf hört auf. DUs Hand greift daran vorbei zur Marmelade. **Halten 0,6 s** | — |

### 15 zwei (50,0 s, Teil C) · Stimmung `froehlich`, ab Z5 `neugierig`, ab Z10 aus
Witz: Der Schatten verrät den Sack, den Lauf, das Umdrehen, und dann nichts mehr. Ab hier läuft die Stunde.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FW.volk | Feuerwehrtag: Wiese, Leute hinter dem Seil, Fähnchen am Rohr von Monika | mood `froehlich`; `applause` leise |
| 1.Umkleide | UM.d_ballons | Dunkler Raum, Ballons kommen einzeln zur hellen Tür hinaus | `balloon` ×2 |
| 1.Dunkeln | UM.d_ballons | Nur Papas Augen, Backen wie ein Trompeter, tastet nach dem nächsten Ballon, erwischt den Medizinball · enger, `k.cam` 1,15 | `streng` leise |
| 2 | UM.d_ballons | Er pustet den Medizinball auf (`proud`) | — |
| 3 | FW.kabine | Tür, Berg aus Luftballons, darunter zwei Schuhe | — |
| 3.knotest | FW.zaunnah | Zwischen den Ballons zwei Hände, die knoten, dann DUs Augen | `squeak` ×2 |
| 3.Vor | FW.rasen | Blick nach unten: Ballons, Ballons, Ballons. Kein Boden | — |
| 4 | FW.zaun | Zaun voller Ballons, DU knotet den letzten fest. Kirchturm 13:58 | `squeak` |
| 4.Ganz | FW.zaun | Schärfe nach hinten: ganz weit weg am Tisch rührt Wiebke, einen Kopf größer als der Stand, und guckt herüber | — |
| 5 | FW.rasen | Jetzt ist der Boden frei: der Schatten **hüpft**, unten rund wie ein Sack. Label „14:58“ | mood `neugierig`; `hop` ×2 |
| 5.keine | FW.zaunnah | DU guckt auf die eigenen Beine. Beide da | — |
| 6 | FW.zaunnah | Jule liest ihn vor wie eine Schlagzeile | — |
| 7 | FW.rasen | Ruck, der Schatten rennt. Label „14:59“ | `swish` |
| 7.bückt | FW.rasen | bückt sich nach etwas · enger, `k.cam` 1,15 | — |
| 7.Ente | FW.rasen | Ente unterm Arm, Schnabel geht auf | — |
| 8 | FW.zaunnah | DU guckt müde zur Ente. Die Ente guckt weg | — |
| 9 | FW.rasen | Er bleibt stehen | — |
| 9.dreht | FW.rasen | dreht sich langsam um, steht, wartet | — |
| 9.Kirchturmuhr | FW.kirche | Zifferblatt springt auf 14:00 | `bell` ×2; **Große Uhr** erscheint voll |
| 10 | FW.rasen | Flackert zweimal, weg. Gras. **Halten 0,5 s** | mood `keine`; `spark` leise |
| 11 | FW.zaunnah | DU tippt mit dem Fuß auf den Boden | `knock` leise |
| 12 | FW.zaun | DU steht und wartet, Jule guckt auf die Uhr | `tick` leise |
| 12.zählst | FW.zaunnah | DUs Lippen zählen, das Lächeln wird kleiner. „**60**“ kurz, der erste Strich der großen Uhr geht aus | `tick` ×3 |
| 13 | FW.volk | Reihen von Leuten, jeder mit klarem Schatten nach hinten | — |
| 13.Sogar | FW.rasen | Ente mit gestochen scharfem Schatten | `quack` leise |
| 14 | FW.rasen | Daneben DUs Schuhe. Nur Rasen. **Halten 0,8 s** | — |

### 16 sonne (21,6 s, Teil C) · Stimmung `spannung` leise, Z5 `gross` kurz, ab Z6 aus
Witz: Die gute Nachricht (Sonne) ist die schlechte.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FW.wiese | DU und Jule, große Uhr läuft. Jules Schatten im Gras, bei DU keiner | mood `spannung` leise |
| 2 | FW.wiesenah | DU, sachlich, ohne den Blick vom Gras zu nehmen | — |
| 3 | FW.gegenwiese | Jule hat eine neue Idee, beide Zeigefinger (`happy`) | — |
| 3.Wie | FW.gegenwiese | Jule macht das Licht mit der Hand aus: Klick in der Luft | `click` leise |
| 4 | FW.wiese | DU ruft über die ganze Wiese | — |
| 5 | FW.monika | Papa bei Monika, Feuerwehrjacke, Finger in den Himmel, strahlt | mood `gross` |
| 5.scharf | FW.monika | Papa schneidet mit zwei Fingern seinen eigenen scharfen Schatten im Gras aus | `zip` |
| 6 | FW.haus | Weite leere Wiese in alle Richtungen, kein Baum | mood `keine`; `wind` leise |
| 6.Fahnenstange | FW.stange | **Fahnenstange groß und frei.** Dünn wie ein Bleistift. Niemand dahinter. Halten 0,4 s | `flap` leise |
| 7 | FW.gegenwiese | DU hält die Hand in die Sonne, sie leuchtet, am Boden davon nichts. Jules Lächeln bleibt noch stehen, die Augen nicht mehr | — |
| 8 | FW.wiese | DU und die leere Stelle. **Halten 0,8 s** | — |

### 17 umkleide (47,1 s, Teil C) · Stimmung `schleich`, Z5 aus, Z8 `neugierig`, Z10 bis 11 aus
Witz: Die Ente ist ein Bewegungsmelder. Und „sicher“ ist genau der Ort, an dem sie nicht sicher ist.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FW.kabine | DU rennt mit der Ente hinterher auf die Umkleide zu. Kirchturm 14:12 | mood `schleich`; `tick` |
| 1.freiwillig | UM.d_tot | Tür auf, DU schlüpft ins Dunkle, setzt sich, sehr zufrieden | `door` |
| 1.Lampe | UM.d_du | DU lehnt sich zurück, nur Augen | — |
| 2 | UM.h_tuer | Licht an. Brandt mit Schraubenzieher in der Tür, strahlt | `click`; mood `keine`, bei Z3 wieder `schleich` |
| 3 | UM.h_tot | Alles taghell: drei Besen, ein Ball, DU. An der Wand **nur der Schatten der Ente**, neben DU leere Kacheln | — |
| 3.rührst | UM.h_du | DU friert ein, hält die Luft an | — |
| 3.Dunkel | UM.d_du | Dunkel. Zwei Augen, die lächeln | `click` |
| 4 | UM.d_ente | Im Dunkeln wackelt etwas, | — |
| 4.Hell | UM.h_ente | Hell. Die Ente sitzt genauso da wie vorher | `click` |
| 5 | UM.d_ente | Dunkel | mood `keine`; `click` |
| 6 | UM.d_du | Man hört etwas Luft holen, DUs Augen gehen langsam nach rechts | — |
| 6.Hell | UM.h_ente | Hell. Eine Feder schwebt. **Halten 0,5 s** | `click`, `whoosh` leise |
| 7 | UM.h_du | DU, Entscheidung gefallen (`determined`) | — |
| 7.Ohne | UM.h_tot | DU stellt die Ente vor die Tür, setzt sich. Die Ente sitzt wieder daneben | `door` |
| 7.Sie | UM.h_tuer | DU guckt auf die Tür. Draußen wandert ganz leise ein Ticken von links nach rechts vorbei | `tick` ×5, wandernd, sehr leise |
| 8 | FW.haus | Totale: ganz hinten das Häuschen aus elf bunten Türen, davor die kleine Böschung | mood `neugierig` |
| 8.elf | FW.tuerauf | Tür offen: innen Sonnenfinger aus lauter Schlüssellöchern, kreuz und quer | — |
| 8.Dir | FW.tuerauf | DU hält die Nase hinein, blinzelt, schüttelt den Kopf · enger, `k.cam` 1,15 | — |
| 8.Ente | FW.tuerauf | Die Ente geht hinein, dreht sich zweimal, setzt sich in einen Lichtpunkt | `flap` leise |
| 9 | FW.tuer | DU spricht durchs Schlüsselloch | — |
| 10 | FW.tuer | DU schließt die Tür sorgfältig, rüttelt daran | `door`, `click` |
| 10.Drüben | FW.kabine | Brandt dreht den Schlüssel um | `click` |
| 10.Schule | FW.kabine | hält einen zweiten, größeren Schlüssel hoch, Schulschlüsselbund · enger, `k.cam` 1,15 | `metal` |
| 11 | FW.kabine | Brandt, Kappe gerade, bester Laune. Davor zwei Kinder, die gerade hineinwollten. Halten 0,5 s | — |

### 18 fensterplatz (19,9 s, Teil C) · Stimmung `ruhig`, ab Z6 aus
Witz: Jule verschenkt ihn zurück, weil sie verstanden hat. In jedem Bild ganz hinten: Wiebke.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FW.wiese | DU mit einem Zettelchen, hakt etwas ab. Zwischen beiden **weit hinten die Fahnenstange, links und rechts guckt Wiebke raus** | mood `ruhig` |
| 1.regelst | FW.wiesenah | DU räuspert sich, steht gerade | — |
| 2 | FW.wiesenah | DU, geschäftlich | — |
| 2.Ab | FW.gegenwiese | Jules Augen werden groß | — |
| 3 | FW.gegenwiese | Jule hüpft einmal, handelt sofort weiter | `hop` leise |
| 4 | FW.wiesenah | DU, großzügig. Hinten die Stange | — |
| 5 | FW.wiese | Jule freut sich mit beiden Fäusten | — |
| 5.neben | FW.gegenwiese | Ihr Blick rutscht nach unten: ihr Schatten, der Zettelschatten nicht, daneben Gras | — |
| 6 | FW.gegenwiese | Das Lächeln geht aus wie eine Lampe. Halten 0,6 s | mood `keine` |
| 7 | FW.wiese | Jule guckt weg, spricht zum Zaun | — |
| 8 | FW.wiese | „Da blendet's.“ DU nickt. **Halten 0,8 s**, hinten steht Wiebke | — |

### 19 waffeln (31,3 s, Teil C) · Stimmung `ruhig`, Z4 bis 6 `neugierig`, ab Z7 aus
Witz: Man hält DU wieder für eine Figur. Diesmal steht DU aus einem anderen Grund still.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FW.stand | DU kommt über die Wiese auf den Stand zu, Kirchturm 14:45 ist zu hören | mood `ruhig`; `bell` leise |
| 1.krempelst | FW.standnah | Ärmel hoch, einer, dann der andere, wie vor einer Operation | `swish` |
| 2 | FW.standnah | DU lässt die Finger spielen | — |
| 3 | FW.stand | Hinter dem Tisch nur Frau Becker mit Schürze. **Hinten an der Stange Wiebke, winzig** | — |
| 3.schwarze | FW.standnah | Die Waffel, kohlschwarz, raucht wie ein kleiner Vulkan | `hiss` leise |
| 4 | FW.standnah | Frau Becker, Kochlöffel zeigt in alle Richtungen | — |
| 4.Seit | FW.stand | Unter dem Tisch liegt Wiebkes Schürze, daneben Teig im Gras, Schüssel mit stehendem Löffel | — |
| 4.Mitten | FW.standnah | Der Löffel kippt langsam um | `plopp` |
| 5 | FW.stand | DU bleibt stehen, Arme noch vorn, Finger noch bereit | — |
| 5.Frau | FW.standnah | Frau Becker wischt sich die Hände, sieht genauer hin, Brille in den Locken | — |
| 5.Euro | FW.stand | legt einen Euro ins Gras vor DUs Schuhe | `kasse` leise |
| 6 | FW.standnah | Becker, gerührt vor Kunst | — |
| 6.Schatten | FW.stand | Sie sucht um DU herum nach dem Schatten. Ihrer geht mit | — |
| 7 | FW.standnah | DU legt sich die Hand flach auf den Kopf, genau dahin, wo der Ellenbogen war | mood `keine` |
| 7.nichts | FW.standnah | drückt ein bisschen. Halten 0,5 s | — |
| 8 | FW.stand | DU guckt nach unten: der Euro hat einen Schatten | — |
| 8.auch | FW.stand | sonst nichts. **Halten 0,8 s**, hinten die Stange | — |

### 20 sack (39,0 s, Teil C) · Stimmung `neugierig`, Z7 bis 8 aus, Z9 `gross` leise, ab Z10 aus
Witz: „Keine Beine.“ „Kartoffel.“ Danach die Entscheidung ohne ein Wort: der Sack liegt im Gras.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FW.wiese | Jule rennt mit einem Kartoffelsack heran. Hinten Stange mit Wiebke. Große Uhr: noch drei Striche | mood `neugierig`; `tick` |
| 1.Sack | FW.dach | Kurz: Schuldach, darüber **ein erstes Wölkchen**, allein am blauen Himmel | `wind` sehr leise |
| 2 | FW.wiesenah | Jule atemlos, hält den Sack hoch wie ein Gerichtsurteil | — |
| 2.Im | FW.gegenwiese | sie klopft darauf | `flap` |
| 3 | FW.wiesenah | DU guckt sie an, wirklich an, fragt ernst | — |
| 4 | FW.gegenwiese | Jule, sofort und ehrlich | — |
| 5 | FW.gegenwiese | und hält den Sack auf | — |
| 6 | FW.wiesenah | DU steigt hinein, zieht hoch | `zip` |
| 6.hüpfst | FW.wiese | ein Hüpfer, Pose `kartoffel`, der dritte Strich der großen Uhr geht aus, **Einrasten**. Jules Schatten hüpft mit, bei DU ist nur Gras | `hop`; `click` + `tock` |
| 7 | FW.wiesenah | DU guckt an sich runter | mood `keine` |
| 8 | FW.gegenwiese | Jule. Halten 0,5 s | — |
| 9 | FW.monika | Papa mit Megafon (Lautsprecherknacken), eine Hand auf Monika | mood `gross` leise; `metal` leise |
| 9.Es | FW.haus | Das Häuschen, still und bunt in der Sonne | — |
| 9.selber | FW.monika | Papa klopft sich an die Brust, Notizblock mit Haken | `click` leise |
| 10 | FW.gegenwiese | Beide drehen den Kopf ganz langsam zum Häuschen | mood `keine` |
| 10.Ente | FW.tuer | In einem Schlüsselloch taucht ein Auge auf. Blinzelt. **Halten 0,5 s** | `quack` sehr leise |
| 11 | FW.wiesenah | DU im Sack, ganz ruhig, guckt auf das leere Gras | — |
| 11.Rennen | FW.rasen | Erinnerung: der Schatten von zwei Uhr rennt | — |
| 11.Umdrehen | FW.rasen | dreht sich um · enger, `k.cam` 1,15 | — |
| 11.nichts | FW.rasen | weg. Nur Gras. Halten 0,4 s | — |
| 12 | FW.wiesenah | DUs Finger schließen sich fest um den Sackrand | — |
| 13 | FW.wiese | Der Sack liegt zusammengefallen im Gras. Jule steht noch da, DU nicht. **Halten 0,8 s** | — |

### 21 drei (100,6 s, Teil D) · Stimmung `gross` bis Z9, Z11 `spannung` leise, Z15 bis 23 aus, Z24 `gemuetlich` leise, ab Z30 aus, Z33 aus
Witz: Papa hält jeden Warnruf für Begeisterung. Dann der Höhepunkt ohne ein erklärendes Wort: Ohren, Eieruhr, Ellenbogen. Papas Zahlen und die große Uhr laufen zusammen: Der letzte Strich geht bei Z18 aus. **Wasser** immer weich und hell, niemand fällt, niemand hat Schmerzen.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FW.haus | Feuerwehrtag, alle hinter dem Seil. DU schießt links ins Bild | mood `gross`; `slide_up` + `slide_down` als Sirene leise |
| 1.Du | FW.lauf | Kamera rennt neben DU die Gasse entlang, Pose `renn`; neben Seilpfosten mit Schatten rennt DU ohne | `hop` ×3 |
| 1.Jule | FW.monika | Jule rennt von rechts auf Papa zu | — |
| 2 | FW.lauf | DU ruft im Laufen, Arme hoch | — |
| 3 | FW.monika | Papa in genau der Haltung aus 09: Hand aufs Herz, Kinn hoch, Augen zu | — |
| 3.Jule | FW.monika | Jule zieht am Ärmel, Papa wippt mit · enger, `k.cam` 1,15 | — |
| 4 | FW.monika | Papa strahlt mit geschlossenen Augen, tätschelt Jules Hand | — |
| 5 | FW.volk | Alle hinter dem Seil, Hände als Trichter. Kein Text einblenden | `applause` als Rufen leise |
| 6 | FW.monika | Papa, ergriffen, sein Zeigefinger geht hoch wie beim Dirigieren | — |
| 6.Zehn | FW.haus | DU springt die Böschung hinunter, Hand schon an der Klinke | `thud` leise |
| 7 | FW.tuerauf | Tür auf, Licht fällt hinein | `door` |
| 7.Ente | FW.tuerauf | Die Ente sitzt im Lichtpunkt und guckt vorwurfsvoll auf. DU nah: `annoyed` und erleichtert in einem Gesicht. Halten 0,3 s | `quack` leise |
| 8 | FW.monika | Papa, zwei Finger weniger, jede Zahl glücklicher | — |
| 9 | FW.tuerauf | DU bückt sich, Pose `bueck`, **Einrasten** leise | `click` leise |
| 9.Ente | FW.tuer | Ente unterm Arm | `flap` |
| 9.Hinter | FW.tuer | Tür fällt hinter ihnen langsam zu, Wand geschlossen | `door` leise, `click` |
| 10 | FW.monika | Papa, drei Finger; Jule hängt mit ganzem Gewicht an der anderen Hand | — |
| 11 | FW.tuer | DU dreht sich zur Gasse und bleibt stehen | mood `spannung` leise |
| 11.Vor | FW.gegen | **Über DUs Kopf: Monika, genau über ihr die Sonne.** Die Gasse leer und sehr lang | — |
| 11.Sonne | FW.gegen | DU guckt nach links, nach rechts: überall Weg, nirgends genug | — |
| 11.Zum | FW.vorn | DU von vorn, rechnet kurz. Schultern gehen runter. Kein Schreck, eine Entscheidung | — |
| 12 | FW.monika | Papas Fuß tastet nach dem Hebel | — |
| 13 | FW.tuer | DU dreht sich mit dem Rücken zu Monika, Pose `dreh`, **Einrasten** leise | `click` leise |
| 13.Ente | FW.vorn | Ente nach innen, Arme drumherum, Kinn darauf: **genau so steht Wiebke sonst vor DU** | — |
| 13.Sonne | FW.wand | Die Bretterwand liegt voll in der Sonne. DU steht davor. Auf der Wand ist nichts | — |
| 13.gar | FW.wandnah | leere helle Bretter, unten DUs Scheitel. Halten 0,3 s | — |
| 14 | FW.monika | Papa, ein Finger. Dann keiner | mood `keine` |
| 15 | FW.wandnah | Von unten wächst ein Schatten die Bretter hoch. Farbe wie alle anderen, nicht blau | — |
| 16 | FW.wand | DU, Kopf gesenkt, sieht ihn aus dem Augenwinkel | — |
| 17 | FW.wandnah | Er wächst über DUs Kopf hinaus, weiter, noch weiter | — |
| 17.Ohren | FW.wandnah | oben gehen links und rechts **zwei Ohren** auf. **Halten 0,5 s** | — |
| 18 | FW.vorn | DU nah, Augen gehen auf, Blick noch auf der Wand. Letzter Strich der großen Uhr geht aus, Uhr verschwindet | `ding` ×3 |
| 19 | FW.prof | **Finalbild:** Der Strahl kommt von links, trifft Wiebkes Rücken, teilt sich, Regenbogen | `hiss`, `splash` |
| 19.Links | FW.vorn | Von vorn: links an ihnen vorbei Wasser in der Sonne | `hiss` leise weiter bis Z30 |
| 19.Rechts | FW.vorn | rechts genauso, dazwischen ein trockener Streifen Welt · enger, `k.cam` 1,15 | — |
| 19.trocken | FW.vorn | DU hebt eine Hand aus dem Pulli: kein Tropfen | — |
| 20 | FW.profnah | **Ein Ellenbogen landet auf DUs Kopf.** Kopf sinkt 3 cm. Halten 0,4 s | `knock` leise |
| 21 | FW.profnah | DU guckt auf die Schuhe, aus Gewohnheit · enger, `k.cam` 1,15 | — |
| 21.hoch | FW.profnah | Der Kopf geht langsam hoch, zum ersten Mal in der ganzen Folge, bis zu ihrem Gesicht | — |
| 22 | FW.vorn | DU, fast geflüstert, beide im Bild | — |
| 23 | FW.profnah | Wiebke, leiser als sonst, guckt diesmal nach unten zu DU. **Halten 0,8 s** | — |
| 24 | FW.prof | Der Strahl hört nicht auf | mood `gemuetlich` leise |
| 24.rutscht | FW.fuss | Schuhe an der Kante, rutschen eine Handbreit im Matsch. Noch eine | `squeak` leise; `squeak` leise |
| 25 | FW.prof | DU stopft die Ente in die Bauchtasche, nur der Kopf guckt raus | `plopp` |
| 25.Fuß | FW.fuss | DUs Schuh stemmt sich an die Bretter | `creak` leise |
| 25.hältst | FW.prof | DU hält Wiebke mit beiden Armen um die Mitte, klein hält groß. Halten 0,3 s | `streng` leise |
| 26 | FW.profnah | Wiebke, Augen zu. DU, Gesicht in der nassen Jacke. Wiebke, ein halbes Auge | — |
| 29 | FW.prof | Der Strahl wandert auf die eine Stelle zwischen den Schulterblättern. Wiebke wird fünf Zentimeter länger (`love`, sehr klein). **Halten 0,6 s** | — |
| 30 | FW.monika | Der Strahl wird dünn, tropft, ein letzter Rülpser. Papa hat die Augen noch zu | mood `keine`; `drip`, `plopp` |
| 30.Wolke | FW.haus | Eine Schattenkante läuft über die ganze Wiese auf sie zu | `wind` leise |
| 30.alle | FW.b_haus | alle Schatten aus, weiches graues Licht. Erst **danach** bewegen sich die beiden | — |
| 31 | FW.b_haus | Ein Schritt nach vorn, gleichzeitig | — |
| 31.Häuschen | FW.b_wand | Die Front dunkel vor Nässe, Tropfen von allen Klinken | `drip` ×2 |
| 31.Mitte | FW.b_wand | In der Mitte ein trockenes, helles Stück · enger, `k.cam` 1,15 | — |
| 31.Ohren | FW.b_wand | Wiebkes Umriss, mit Ohren. **Halten 0,5 s** | — |
| 32 | FW.b_wand | DU sucht sich darin, Kopf schief. Ente auch · enger, `k.cam` 1,15 | — |
| 33 | FW.b_fall | Die Türen kippen langsam nach hinten um, von ihnen weg, eine nach der anderen wie ein müdes Kartenhaus. Eine Klinke rollt. Halten 0,5 s | `creak`, `thud` ×3, `bigthud` leise |

### 22 wolke (94,5 s, Teil D) · Stimmung aus bis Z5, ab Z7 `ruhig`, Z21 bis 25 `gemuetlich` sehr leise, Z26 bis 28 aus, ab Z32 `ruhig`, Z34 aus
Witz: Sie zählt es auf wie einen Einkauf. Das Gewicht liegt in „Woanders.“, „Du nicht.“ und „Dann darf ich wieder.“ Lange Szene: Die beiden sitzen auf der Böschung, die Kamera ruht, Leben kommt aus Blicken, Ente, Jacke, Rückblicken. DU guckt Wiebke jetzt an.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FW.b_papa | Papa macht erst das eine, dann das andere Auge auf | mood `keine` |
| 1.Als | FW.b_papa | und guckt nach oben, sofort beleidigt · enger, `k.cam` 1,15 | — |
| 2 | FW.b_papa | Papa rechtfertigt sich vor dem Himmel, zeigt seine Uhr vor | — |
| 3 | FW.b_seite | Er dreht sich um: zwei nasse Leute, ein Haufen Türen, eine Ente in einem Pulli. Papas Mund geht zu | — |
| 4 | FW.b_zwei | Beide sitzen auf der Kante, Papa legt eine Feuerwehrjacke um beide; sie reicht Wiebke nur bis zum Ellenbogen | `flap` leise |
| 5 | FW.b_zwei | Papa, Hand auf DUs Kopf, geht aus dem Bild | — |
| 5.Auge | FW.b_papa | Papa auf dem Weg zu Monika, ein Auge zu, eins auf, übt schon | — |
| 6 | FW.b_du | DU, zum Gras. **Wiebke stellt die Eieruhr ins Gras** | mood `ruhig` |
| 6.um | FW.b_ente | Eieruhr im Gras neben der Ente, steht auf null | `click` leise |
| 7 | FW.b_wiebke | Wiebke wringt ihren Zopf aus | `drip` |
| 8 | FW.b_wiebke | ohne hinzugucken. Halten 0,4 s | — |
| 9 | FW.b_du | DU, denkt es zum ersten Mal zu Ende | — |
| 10 | FW.b_wiebke | Wiebke, ein Finger, zwei Finger, Finger zeigt nach oben | — |
| 11 | FW.b_du | DU | — |
| 11.Mit | HO.t_ruecken | **Rückblick, von hinter Wiebke:** Ball kommt, trifft auf ihr „Ball.“ (Z12) genau ihren Rücken, dahinter winzig DU | `punch` leise |
| 13 | BU.hinten | **Rückblick:** Laster, dann trifft die Pfütze auf ihr „Pfütze.“ (Z14) Wiebke, hinter ihr trocken DU, sucht auf dem Boden | `splash` leise |
| 15 | WZ.f_prof | **Rückblick, Blick über ihre Schulter in den Fernseher:** nur weißes Flackern, Wiebkes Gesicht zum ersten Mal von vorn, Augen riesig (`scared`) | `suspense_hit` sehr leise |
| 16.nicht | FW.b_wiebke | Wiebke heute, exakt wieder gelangweilt. Halten 0,4 s | — |
| 17 | FW.b_zwei | DU dreht sich ganz zu ihr | — |
| 18 | FW.b_wiebke | Wiebke hebt die Eieruhr kurz an | `tick` leise |
| 19 | FW.b_du | DU sucht den Haken an der Sache | — |
| 20 | FW.b_wiebke | Wiebke, `deadpan` | — |
| 20.Baum | H.bild | Kurz im Fotostil: ein Baum, daneben Wiebke, gleiche Haltung, beide gucken in die Kamera | — |
| 21 | FW.b_zwei | DU zeichnet mit dem Finger einen Kreis in die Luft | mood `gemuetlich` sehr leise |
| 21.kamst#2 | FW.b_zwei | und wieder zurück. Der Finger bleibt stehen | — |
| 21.Wer | FW.b_ente | Die Ente dreht sehr langsam den Kopf weg | — |
| 22 | FW.b_wiebke | „Mama.“ Halten 0,4 s | — |
| 23 | H.bild | **Das Foto aus 02, diesmal in Bewegung:** Kinderwagen in der Sonne, am Boden ein winziger blauer Schatten. Flackert, weg | `spark` sehr leise |
| 23.fünf | H.bild | Wiebke, fünf, Ohren, guckt auf die leere Stelle | — |
| 23.suchen | FW.b_wiebke | Wiebke heute, zuckt mit einer Schulter | — |
| 24 | H.bild | Die kleine Wiebke setzt sich neben den Wagen ins Gras, Eieruhr im Schoß, Beine gerade, wartet | `tick` leise |
| 24.geklingelt | H.bild | sie steht auf · enger, `k.cam` 1,15 | `ding` leise |
| 24.Stell | H.bild | Mamas Arm kommt von rechts ins Bild, schiebt sie vor den Wagen | — |
| 24.Sonne | H.bild | Klick: Das ist das Foto. Mädchen von hinten, große Ohren, dahinter DU · enger, `k.cam` 1,15 | `shutter` |
| 25 | FW.b_wiebke | Wiebke, sachlich wie eine Zahlungserinnerung | — |
| 25.weggehen | FW.b_du | DU guckt sie an. Halten 0,4 s | — |
| 26 | FW.b_du | DU, klein · enger, `k.cam` 1,15 | mood `keine` |
| 27 | FW.b_du | DU zupft am Jackenärmel | — |
| 28 | FW.b_wiebke | „Woanders.“ Wie eine Adresse. Halten 0,5 s | — |
| 29 | FW.b_zwei | Wiebke zeigt mit dem Daumen hinter sich | — |
| 29.Fahnenstange | FW.stange | Rückblick, Sonne: **Wiebke hinter der Fahnenstange, links und rechts guckt fast alles raus.** Hände in den Taschen | `flap` leise |
| 30 | FW.wiese | **Die Einstellung aus 18:** DU und Jule vorn unscharf, die Schärfe geht nach hinten auf Wiebke | — |
| 31 | FW.b_wiebke | „Du nicht.“ Ganz ohne Vorwurf. **Halten 0,7 s** | — |
| 32 | KU.e2k3 | Rückblick Freitag: Wiebke, kalter Toast, DUs ruhiger Schatten am Boden | mood `ruhig` |
| 32.Schatten | FW.b_wiebke | Wiebke dreht am leeren Ring der Uhr | `creak` leise |
| 32.gewackelt | FW.b_du | DU hört auf zu zupfen | — |
| 33 | FW.standnah | Rückblick 14:00: Wiebke am Stand, Löffel in der Luft, guckt über alle Köpfe. Der Löffel fällt in den Teig | `plopp` |
| 33.endlich | FW.b_wiebke | Ein Mundwinkel, zwei Millimeter | — |
| 34 | FW.stange | Wiebke hinter der Stange, zieht die Eieruhr auf, kann kaum stillstehen: wippt einmal auf den Zehen | mood `keine`; `creak` leise |
| 34.Dann | FW.b_wiebke | Wiebke stockt, guckt zur Uhr. **Halten 0,9 s** | — |
| 35 | FW.b_zwei | Wiebke wechselt das Thema. Vorher schüttelt sich die Ente und trifft beide | `flap` |
| 36 | FW.b_du | DU | — |
| 37 | FW.b_ente | Die Ente in der Eieruhr gespiegelt, putzt sich | — |
| 38 | FW.b_zwei | DU, würdevoll. Die Jacke rutscht. DU rückt ein Stück näher, unter den Ellenbogen. **Halten 0,8 s** | — |

### 23 baer (25,7 s, Teil D) · Stimmung `spannung` sehr leise, ab Z3 `gemuetlich`, Z11 `froehlich` leise
Witz: DU traut sich nicht zu gucken und kämpft in der Zukunft mit einem Bären. Der Bär ist Wiebkes Rücken.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | FW.c_an | Die Wolke zieht ab. Von links nach rechts gehen die Schatten der ganzen Wiese an wie Lampen: Zaun, Pfosten, Leute, Ente | mood `spannung` sehr leise; `tock` ×4 |
| 1.hältst | FW.c_zwei | DU hält sich beide Hände vor die Augen | — |
| 2 | FW.c_zwei | DU, durch die Hände · enger, `k.cam` 1,15 | — |
| 3 | FW.c_schatten | Beide sind aufgestanden (Plätze 23), DU noch mit den Händen vor den Augen. **Als Letzter geht DUs Schatten an.** Wiebke guckt hin, wartet einen Moment zu lang mit der Antwort | `tock`; mood `gemuetlich` |
| 4 | FW.c_schatten | Enger, `k.cam` 1,15, DU links außen: Schatten hebt die Hände, krallt in die Luft. Label „17:00“ | `swish` |
| 5 | FW.c_paar | DU guckt durch zwei Finger, Augen groß | — |
| 6 | FW.c_gegen | Wiebke hebt eine Braue | — |
| 7 | FW.c_ente | Hand dreht die Eieruhr auf, stellt sie der Ente vor die Füße | `creak`, `tick` |
| 8 | FW.c_paar | Abendlicht, Wiebke steht, DU auf Zehen dahinter, Ärmel hoch, kratzt. Pose `kratz`, **Einrasten** | `click` + `tock` |
| 9 | FW.c_gegen | Wiebke, Augen zu, dirigiert mit einem Finger. „Da.“ Schultern sinken zehn Zentimeter | `swish` leise ×2 |
| 11 | FW.c_gegen | Sie brummt, die Ohren glühen rot im Gegenlicht | mood `froehlich` leise; `rumble` leise |
| 12 | FW.c_schatten | Neben ihnen im Gras der lange blaue Schatten, kratzt mit. Label „18:00“ | — |
| 12.Genau | FW.c_schatten | Beide im selben Takt. **Zum ersten Mal tut er dasselbe wie DU.** Halten 0,6 s | — |
| 13 | FW.c_paar | DU, erschöpft, hört nicht auf | — |
| 14 | FW.c_gegen | Wiebke. Halten 0,8 s | — |

### 24 epilog (40,9 s, Teil D) · Stimmung `froehlich`, Z6 bis 7 `neugierig`, ab Z8 `ruhig`, Z12 aus, nach Z13 `ende`
Witz: Alles wie am Anfang, nur mit getauschten Rollen. Bilder 9 bis 13 in genau den Fahrten von 01.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KS.tuer | Klassentür, geschlossen, alle Köpfe drehen sich hin | mood `froehlich` |
| 1.Ganz | KS.tuer | Es klopft sehr weit unten | `knock` ×2 |
| 2 | KS.tuerauf | Tür auf, da steht die Ente. Brandt zeigt auf sie, dann auf einen Stuhl | `door` |
| 3 | KS.klasse | Die Ente geht durch die ganze Reihe und setzt sich auf einen Stuhl. Halten 0,3 s | `hop` leise |
| 4 | KS.fenster | Jule am Fensterplatz mitten in der Sonne, sehr dunkle Sonnenbrille, schreibt | — |
| 5 | KS.fenster | Jule, ohne sich umzudrehen | — |
| 6 | KS.wand | Wanduhr 8:50, tiefe Sonne, rechte Wand | mood `neugierig`; `tick` |
| 6.steht | KS.wand | Der Schatten steht einen halben Meter über dem Boden in der Luft, Ellenbogen auf nichts, sehr lässig. Label „9:50“ · enger, `k.cam` 1,15 | — |
| 6.schubst | KS.wand | Er macht einen Ruck nach vorn und richtet sich wieder auf, Ellenbogen bleibt | `plopp` leise |
| 7 | KS.du | DU guckt hin, überlegt nicht lange | — |
| 7.wann | KS.du | DU zieht unter der Bank eine Eieruhr auf, ein kleines Lächeln. Halten 0,3 s | `creak`, `tick` |
| 8 | HO.t_tot | Pause, volle Sonne, Hofuhr 9:50 | mood `ruhig` |
| 8.Wiebke | HO.t_bank | Wiebke auf der Bank, **frische Jacke ohne Fleck**, Augen zu, Brot, genießt das Licht. Ganz hinten am Zaun Frau Becker mit einer schwarzen Waffel | `munch` leise |
| 8.klingelt | HO.t_tot | DU kommt über den Hof, der Bauch klingelt | `ding` ×3 |
| 9 | HO.t_bank | Von links schiebt sich die gelbe Kiste ins Bild, dann DU | `knock` |
| 9.steigst | HO.t_bank | DU steigt drauf, jetzt größer als sie, ihr Gesicht liegt in DUs Schatten | — |
| 10 | HO.t_banknah | Ellenbogen landet auf Wiebkes Kopf, Pose `kiste`, **Einrasten**. Ihr Kopf sinkt 3 cm | `knock` leise; `click` + `tock` |
| 11 | HO.t_banknah | Wiebke, Augen noch zu, Brot vor dem Mund · enger, `k.cam` 1,15 | mood `keine` |
| 12 | HO.t_banknah | **Pock.** DU ruckt zwei Zentimeter nach vorn. Diesmal sieht man den Ball, er kommt von links und fällt nach unten weg | `punch` leise + `plopp` |
| 13 | HO.t_banknah | „Ich weiß.“ in Wiebkes Tonfall, Blick über sie hinweg. **Halten 0,8 s** · enger, `k.cam` 1,15 | — |
| 13+0.9 | HO.t_ruecken | Von links: DUs Rücken, runder nasser Fleck mit Fünfecken, dahinter kaut Wiebke weiter. Ausklang, `fade` | mood `ende` |

---

## 5. Hinweise und Fallen (aus den Folgen 5 bis 7 und BAUAUFTRAG.md)

**Schatten**
1. DU immer über `H.du`, nie `k.actor` direkt. Vor der Abgabe jeden Shot einmal nur daraufhin ansehen: Hat DU irgendwo einen dunklen normalen Schatten? Hat DU zwischen 14:00 und 16:00 überhaupt einen? Beides ist ein Fehler, den Zuschauer finden.
2. Der Schatten braucht Platz im Bild: Kamera auf z 1,8 bis 2,3 und leicht nach unten, DU nicht in der Bildmitte, sondern auf der Sonnenseite. In Nahbildern ohne Boden den Schatten weglassen statt ihn anzuschneiden.
3. Die Pose des Schattens steht im Profil zur Sonne (`dreh` ±70 bis 90). Von vorn oder hinten ist ein Umriss nicht lesbar.
4. Schatten immer zuerst aufrufen, dann Requisiten am Boden, dann Figuren. Zwei Dinge auf derselben Fläche vertragen sich nur, wenn der dunklere gewinnt (2.1 Punkt 4).
5. Wechselt der Schatten die Pose, Abstand wie bei Figuren mindestens .4 s. „Weg“ nie weich ausblenden, immer flackern. Ausnahme 21 Z30: alle Schatten der Wiese gehen mit der Wolkenkante aus.

**Kamera und Schnitt**
6. Der Plan hat rund 570 Einstellungen, Median etwa 1,7 s (0,8 bis 4). Beim Bauen nicht weiter zerteilen; wo zwei Shots hintereinander dieselbe Fahrt haben, muss sich Größe (`k.cam` bis 1,2; Aufruf immer mit Bildmitte: `k.cam([960, 540, 1.15])` oder Option `cam: [960, 540, 1.15]`), Weganteil oder Person klar ändern, sonst zusammenlegen. Wird ein Shot mit den echten Stimmen kürzer als 0,7 s, mit dem Nachbarn zusammenlegen.
7. Höchstens ein Viertel frontal. Frontal gedacht sind nur: `AU.v_laken`, `HO.t_foto`, `FW.vorn`, `FW.gegen`, `FL.n2` in 04 Z4 bis 5, die Fotos. Alles andere 20 bis 70 Grad weggedreht oder Profil.
8. Etwa zwei Fünftel der Shots stehen (`k.weg(.5)`), in Pointen immer. Sonst `k.weg([u0, u1, 'lin'])` und Reserve lassen. Zweiter Shot auf derselben Fahrt fährt dort weiter, wo der erste aufgehört hat.
9. Der erste Shot jedes Kapitels ist ein harter Schnitt und muss ohne das vorige Bild verständlich sein. `fade` nur am Ende von 24.
10. Kamera nie steiler als 35 Grad von oben, nie unter z .4 über dem Boden. In Räumen nicht nach −y schauen, wenn die Tabelle es nicht vorsieht.
11. Shot-Anfang: Pose bei t 0 steht schon, Bewegungen beginnen frühestens bei .15 s.
12. Wortsuche nimmt Wortanfänge („Da“ trifft „Dann“ und „Das“). Im Plan ist das mit `#2` schon eingerechnet; genau: `'=Da'`. Zwei Shots brauchen mindestens .2 s Abstand.

**Figuren**
13. Abstände: 2,0 bis 2,3 m = nah, 2,8 bis 3,2 m = halbnah (zwei Personen je .65 m neben der Mitte), 4 bis 5 m = ganz, ab 6 m Totale. Schulterblick: vordere Person 1,7 m entfernt, .95 m zur Seite, `weich: 3`.
14. Köpfe sind rund .75 m breit, zwei Figuren nebeneinander brauchen .9 m. Beim Davorstellen und beim Ellenbogen stehen sie **hintereinander** (Tiefe .4 bis .7 m): dort `tiefe` prüfen, damit Wiebkes Arm über DUs Kopf liegt und nicht dahinter verschwindet.
15. **Größen sind der Witz:** DU 1,48 m, Jule 1,56 m, Wiebke 1,87 m, Papa 1,82 m, Brandt 1,86 m, Becker 1,6 m, Ente .34 m. Wiebkes Kopf darf in Nahbildern von DU aus dem Bild ragen. In 05 bis 06 ist DU am kleinsten der Klasse.
16. `arms: 'palm'` verdeckt im Profil das Gesicht: `H.BITTE`. Posen mindestens 1 s, Armwechsel ≥ .4 s, Vierteldrehung in .7 bis 1 s. Kein `cheer`, `shocked` nur in 22 Z16. `noblink: true` in jeder Halten-Pointe.
17. `pitch` höchstens etwa .5, den Rest macht `look`. DUs Blick nach unten: `pitch .25, look [x, .55]`, sonst sieht man nur Haare.
18. Wer schweigt, bekommt `talk: false`; dieselbe `voice` nie doppelt im Bild (Rückblicke mit Wiebke in 22!). `zu` ist ein Weltpunkt.
19. DU bleibt geschlechtsneutral; „er“ steht im Plan nur für den Schatten. Sitzen mit berechneter Sitzhöhe (`H.sitz`), Hand am Gegenstand aus `handL`/`handR`.
20. Mengen (08, 11, 12, 15, 21): vorn 10 bis 14 echte Figuren `m1` bis `m24`, dahinter das gemalte Band `e9_menge`. Feste Verteilung (`H.leute` mit Startzahl), niemand wechselt zwischen zwei Shots den Platz. In 21 und 22 dieselben Leute wie in 15.

**Licht, Wasser, Ton**
21. `tint` macht nur dunkler; Nachtkulissen (`KN`, `WZ.f_`, `SN`, `UM.d_`, `KZ`) nicht noch einmal abdunkeln. Figuren im Dunkeln brauchen einen schmalen hellen Rand (`licht`), damit man sie erkennt.
22. Wasser nur über `H.strahl(k, von, nach, { teilt: [x, y, z], breite })` in Weltkoordinaten: weich, hell #e9fbff bis #9fdcf5, feiner Nebel, Regenbogen 2.10. Es trifft nie ein Gesicht. Der Strahl kennt keine Tiefe: **vor** den Figuren aufrufen, die näher an der Kamera stehen (in `GA.strahl` also vor DU).
23. Nasse Wand und trockener Fleck (`H.fleckwand`) = Wiebkes Umriss mit Ohren aus derselben Schattenrechnung wie Z15 bis 17, nicht neu gemalt. Er liegt an derselben Stelle.
24. 0 bis 3 `k.sfx` je Shot, meist .2 bis .5, 1 bis 3 `k.mood` je Kapitel. Nur Namen aus `audio/sfx`; `bling` gibt es nicht. `mood('keine')` heißt Stille, dort nichts dazutun, vor allem in 13, 16, 18, 21 Z15 bis 23 und 22.
25. „Pock“ (01, 14, 22, 24) immer gleich mischen: `punch` .25 + `plopp` .2. Die Eieruhr klingelt immer mit `ding`, Kirche und Schule mit `bell`.

**Technik**
26. Fahrten einer Befehlszeile zusammenlassen und nicht mit anderen Zeilen mischen: Licht und Umbau hängen am Anfang des Fahrtnamens.
27. Speicherplatz: Entwürfe bleiben, Probebilder nach dem Ansehen löschen, `--final` erst nach Freigabe der Entwürfe und erst mit den echten Stimmen.
28. Wenn die echten Stimmen da sind: `timeline.json` in beide Ordner, `check` für alle Kapitel, dann nur Shots ansehen, die unter .7 s oder über 4,5 s liegen. Haltezeiten vor dem nächsten Anker prüfen.

---

## 6. Fahrten-Befehle

Entwurf (halbe Größe): genau so. Fertig: dieselbe Zeile mit `--final`, im Hintergrund. Jeder Aufruf über eine der beiden Sperren, damit höchstens zwei schwere Rechnungen laufen. Aufrufe nicht zusammenlegen.
Vorher: `mkdir -p build/ep09-schatten && cp ep09-schatten/timeline.json build/ep09-schatten/`.
Wer eine Fahrt braucht, die ein anderer Teil schon gerechnet hat (gleicher Rechner, gleicher Ordner `build/fahrten/`), rechnet sie nicht noch einmal.

**Teil A**
```
flock /tmp/ww-schwer1 python3 sets/e7_flur.py --view a --fahrt reihe,spiegel,zurueck
flock /tmp/ww-schwer1 python3 sets/e7_kueche.py --view a --fahrt du,tisch,tot,ueber
flock /tmp/ww-schwer1 python3 sets/e9_klasse.py --view a --fahrt tafel,tuer
flock /tmp/ww-schwer1 python3 sets/e9_klasse.py --view a --fahrt tuerauf
flock /tmp/ww-schwer1 python3 sets/e9_klasse.py --view b --fahrt beide,du,fenster,jule,klasse
flock /tmp/ww-schwer1 python3 sets/e9_klasse.py --view b --fahrt fensterzu
flock /tmp/ww-schwer1 python3 sets/e9_klasse.py --view b --fahrt wand
flock /tmp/ww-schwer1 python3 sets/e9_schulhof.py --view a --fahrt f_boden,f_tot,f_treppe
flock /tmp/ww-schwer1 python3 sets/e9_schulhof.py --view a --fahrt t_bank,t_banknah,t_boden,t_foto,t_fotonah
flock /tmp/ww-schwer1 python3 sets/e9_schulhof.py --view a --fahrt t_ruecken,t_seite,t_tot
flock /tmp/ww-schwer1 python3 sets/e9_sportnacht.py --view a --fahrt s_tor
flock /tmp/ww-schwer1 python3 sets/flur.py --view a --fahrt n1,n2
flock /tmp/ww-schwer1 python3 sets/kinderzimmer.py --view b --fahrt e2b1,e2b4
flock /tmp/ww-schwer1 python3 sets/kueche.py --view a --fahrt e2k1,e2k3,e2k4,e2k5,e2k7
flock /tmp/ww-schwer1 python3 sets/kueche.py --view a --fahrt e2k8
flock /tmp/ww-schwer1 python3 sets/wohnzimmer.py --view a --fahrt woh4
```

Fertig: `--final` an dieselben Zeilen, zum Beispiel `flock /tmp/ww-schwer1 python3 sets/wohnzimmer.py --view a --fahrt woh4 --final`.

**Teil B**
```
flock /tmp/ww-schwer2 python3 sets/e9_aula.py --view a --fahrt b_saal,b_tisch
flock /tmp/ww-schwer2 python3 sets/e9_aula.py --view a --fahrt v_hinten,v_laken,v_saal
flock /tmp/ww-schwer2 python3 sets/e9_bushalt.py --view b --fahrt boden,hinten,mast,prof,tot
flock /tmp/ww-schwer2 python3 sets/e9_garten.py --view a --fahrt beet,du,monika,sonne,strahl
flock /tmp/ww-schwer2 python3 sets/e9_garten.py --view a --fahrt tot
flock /tmp/ww-schwer2 python3 sets/e9_markt.py --view a --fahrt boden,brunnen,nah,turm,volk
flock /tmp/ww-schwer2 python3 sets/e9_schulhof.py --view a --fahrt t_banknah,t_boden,t_tot
flock /tmp/ww-schwer2 python3 sets/e9_sportnacht.py --view a --fahrt s_boden,s_stand,s_tor,s_tornah,s_tot
flock /tmp/ww-schwer2 python3 sets/e9_sportnacht.py --view a --fahrt s_wurst
flock /tmp/ww-schwer2 python3 sets/e9_wohnzimmer.py --view a --fahrt f_film,f_prof,f_sofa,f_tv
flock /tmp/ww-schwer2 python3 sets/e9_wohnzimmer.py --view a --fahrt l_papa,l_tot,l_wand
flock /tmp/ww-schwer2 python3 sets/kinderzimmer.py --view b --fahrt e2b4
```

Fertig: `--final` an dieselben Zeilen, zum Beispiel `flock /tmp/ww-schwer2 python3 sets/kinderzimmer.py --view b --fahrt e2b4 --final`.

**Teil C**
```
flock /tmp/ww-schwer1 python3 sets/e7_flur.py --view a --fahrt reihe
flock /tmp/ww-schwer1 python3 sets/e9_bushalt.py --view b --fahrt hinten,prof
flock /tmp/ww-schwer1 python3 sets/e9_festwiese.py --view a --fahrt dach,gegenwiese,haus,kabine,kirche
flock /tmp/ww-schwer1 python3 sets/e9_festwiese.py --view a --fahrt monika,rasen,stand,standnah,stange
flock /tmp/ww-schwer1 python3 sets/e9_festwiese.py --view a --fahrt tuer,volk,wiese,wiesenah,zaun
flock /tmp/ww-schwer1 python3 sets/e9_festwiese.py --view a --fahrt zaunnah
flock /tmp/ww-schwer1 python3 sets/e9_festwiese.py --view a --fahrt tuerauf
flock /tmp/ww-schwer1 python3 sets/e9_schulhof.py --view a --fahrt t_bank,t_banknah,t_boden
flock /tmp/ww-schwer1 python3 sets/e9_sportnacht.py --view a --fahrt r_du,r_prof,r_tot
flock /tmp/ww-schwer1 python3 sets/e9_sportnacht.py --view a --fahrt r_tot1
flock /tmp/ww-schwer1 python3 sets/e9_umkleide.py --view a --fahrt d_ballons,d_du,d_ente,d_tot
flock /tmp/ww-schwer1 python3 sets/e9_umkleide.py --view a --fahrt h_du,h_ente,h_tot,h_tuer
flock /tmp/ww-schwer1 python3 sets/flur.py --view a --fahrt n1
flock /tmp/ww-schwer1 python3 sets/kueche.py --view a --fahrt e2k1,e2k3,e2k7,e2k8
```

Fertig: `--final` an dieselben Zeilen, zum Beispiel `flock /tmp/ww-schwer1 python3 sets/kueche.py --view a --fahrt e2k1,e2k3,e2k7,e2k8 --final`.

**Teil D**
```
flock /tmp/ww-schwer2 python3 sets/e9_bushalt.py --view b --fahrt hinten
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view a --fahrt fuss,haus,lauf,monika,prof
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view a --fahrt profnah,standnah,stange,tuer,volk
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view a --fahrt wand,wandnah,wiese
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view a --fahrt tuerauf
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view a --fahrt gegen,vorn
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view b --fahrt b_du,b_ente,b_papa,b_seite,b_wiebke
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view b --fahrt b_zwei
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view b --fahrt b_fall
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view b --fahrt b_haus,b_wand
flock /tmp/ww-schwer2 python3 sets/e9_festwiese.py --view c --fahrt c_an,c_ente,c_gegen,c_paar,c_schatten,c_zwei
flock /tmp/ww-schwer2 python3 sets/e9_klasse.py --view a --fahrt tuer
flock /tmp/ww-schwer2 python3 sets/e9_klasse.py --view a --fahrt tuerauf
flock /tmp/ww-schwer2 python3 sets/e9_klasse.py --view b --fahrt du,fenster,klasse,wand
flock /tmp/ww-schwer2 python3 sets/e9_schulhof.py --view a --fahrt t_bank,t_banknah,t_ruecken,t_tot
flock /tmp/ww-schwer2 python3 sets/e9_wohnzimmer.py --view a --fahrt f_prof
flock /tmp/ww-schwer2 python3 sets/kueche.py --view a --fahrt e2k3
```

Fertig: `--final` an dieselben Zeilen, zum Beispiel `flock /tmp/ww-schwer2 python3 sets/kueche.py --view a --fahrt e2k3 --final`.

**Danach je Kapitel** (Beispiel Kapitel 21)
```
V2=1 node engine/cli.js check ep09-schatten drei
V2=1 flock /tmp/ww-schwer1 node engine/cli.js sheet ep09-schatten drei --n 3 --w 640 --out <zwischenablage>/drei.jpg
V2=1 flock /tmp/ww-schwer1 node engine/render.js ep09-schatten --ch drei --crf 20 --audio /ohne-ton.wav --out uebergabe/ep09/drei.mp4
```
Fertig ist ein Kapitel erst, wenn `check` ohne Fehler läuft, die Schattenregel (Fallen 1) Shot für Shot geprüft ist und das Video mit 4 Bildern je Sekunde einmal ganz angesehen wurde.
