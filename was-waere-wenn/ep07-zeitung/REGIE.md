# Folge 7: Regieplan

Verbindlich für alle vier Teile (A, B, C, D). Text, Stimmen und Zeitplan sind fest. Wo dieser Plan und `plan.md` sich widersprechen, gilt `plan.md`; Zahlen, Paare und Hinweise dort sind Fakten.
Engine: Version 2 (`ENGINE.md`), alle Shots in `ep07-zeitung/shots3d/NN_kapitel.js`, immer mit `V2=1`.

Inhalt: 1 Verteilung · 2 Regelbild und Durchläufer · 3 Kulissen und Fahrten · 4 Einstellungsplan · 5 Hinweise und Fallen · 6 Befehle

---

## 1. Verteilung

Gesamt 1045,7 s = 31 371 Bilder (30 fps). Schnittgrenze = Beginn der ersten Zeile des Kapitels minus 0,24 s (macht die Engine).

| Teil | Kapitel | von bis (s) | Sekunden | Bilder |
|---|---|---|---|---|
| **A** | 01 hook, 02 druckerei, 03 klappe, 04 leicht, 05 kohle | 0,0 bis 253,6 | 253,6 | 7608 |
| **B** | 06 eselsohr, 07 wanne, 08 broetchen, 09 opa, 10 butter, 11 stadt, 12 rede | 253,6 bis 503,4 | 249,8 | 7493 |
| **C** | 13 tapete, 14 fleck, 15 polizei, 16 altpapier, 17 voll, 18 rueckseite, 19 leise | 503,4 bis 771,6 | 268,2 | 8047 |
| **D** | 20 runde, 21 vierzig, 22 nicht, 23 bordstein, 24 epilog | 771,6 bis 1045,7 | 274,1 | 8223 |

| Kapitel | s | Bilder | | Kapitel | s | Bilder |
|---|---|---|---|---|---|---|
| 01 hook | 48,1 | 1442 | | 13 tapete | 39,4 | 1183 |
| 02 druckerei | 67,1 | 2014 | | 14 fleck | 33,2 | 994 |
| 03 klappe | 49,7 | 1490 | | 15 polizei | 26,4 | 792 |
| 04 leicht | 55,0 | 1649 | | 16 altpapier | 30,6 | 917 |
| 05 kohle | 33,8 | 1013 | | 17 voll | 37,2 | 1117 |
| 06 eselsohr | 28,9 | 867 | | 18 rueckseite | 60,2 | 1806 |
| 07 wanne | 39,2 | 1175 | | 19 leise | 41,3 | 1238 |
| 08 broetchen | 48,1 | 1444 | | 20 runde | 46,5 | 1396 |
| 09 opa | 36,4 | 1091 | | 21 vierzig | 46,9 | 1408 |
| 10 butter | 26,5 | 794 | | 22 nicht | 35,9 | 1078 |
| 11 stadt | 32,8 | 983 | | 23 bordstein | 84,5 | 2534 |
| 12 rede | 38,0 | 1139 | | 24 epilog | 60,2 | 1807 |

**Übergaben zwischen den Teilen** (letztes Bild / erstes Bild, damit es passt):
- A → B: Applaus auf der Straße am hellen Tag, Mama guckt trocken. Harter Schnitt ins Klassenzimmer, nah auf Jules schwarzes Ohr.
- B → C: DU allein vor dem Mikrofon, der Brunnen. Harter Schnitt: Druckhaus, vier Minuten vor acht, gleiche Schärpe, gleiche Menge, Himmel eine Stufe dunkler.
- C → D: Herr Blei an der stillen Maschine. Harter Schnitt auf die Straße, noch fast Nacht. DU trägt dieselbe Kleidung (`du14n`) und ab jetzt Jules Tasche.
- Bild 01 kehrt in 18 zurück: gleiche Matten, gleiches Fahrrad, gleiches Gähnen. Teil C baut 18 mit denselben Requisitennamen wie Teil A.

Geteilte Dateien, die **vor** den vier Teilen fertig sein müssen: `cast.js`, `shots3d/_h.js` (Kürzel), `shots3d/_e7.js` (alle Requisiten `e7_…`), Kulissen aus Abschnitt 3. Wer während des Bauens etwas ergänzt, ergänzt am Ende der Datei und ändert keine bestehende Zeichnung.

---

## 2. Regelbild und Durchläufer (verbindlich)

### 2.1 Der gelbe Zettel (`e7_zettel`)
Jeder Zeitungssatz erscheint genau so, in jedem Kapitel gleich.
- Papier **#ffd84a**, Rand **#d99a1c**, oben Lochkante eines Abreißblocks, zwei Reihen zu vier Kästchen **#fffbe8** mit Strich **#7a5a1a**. Schrift `Baloo`, Farbe **#2a2140**.
- Er kommt von unten ins Bild (0,25 s, federnd), steht schräg (−3 Grad), 1180 Punkte breit, Bildmitte x 960, y 560. Dahinter bleibt die Kulisse stehen, 35 % dunkler und weich (`k.schaerfe`). Nur bei fünf Sätzen (01, 07, 11, 13, 24 „Wir beide“) liegt er stattdessen als echter Zettel in einer Hand oder auf der Theke; Layout gleich.
- Die Wörter springen **auf ihre gesprochene Zeit** ins Kästchen (Zeiten aus `timeline.json`, Helfer `H.satz(k, zeile, von, bis)`), je 8 Bilder Überschwinger. Das achte Wort **rastet ein**: Kästchenrand wird Petrol **#1f9d8f**, der Zettel ruckt 10 Punkte.
- Ton: beim Erscheinen `zip` (0.18), je Wort `click` (0.22), beim achten dafür `click` (0.4) + `thud` (0.15). Sonst kein Ton.
- Das ist die einzige Stelle, an der gesprochener Text im Bild steht, denn hier ist der Zettel der Gegenstand der Geschichte. Sonst gilt: **nie gesprochene Sätze als Text.**
- Handschriften sind deutlich verschieden. DU: Druckbuchstaben, krumm. JULE: **Schönschrift**, Helfer `H.schrift` (es gibt nur die Schriften `Baloo` und `Lilita`: `Baloo` schmal gestaucht, 14 Grad schräg, mit Schwungbogen unter dem Wort und verbundenen Unterlängen; nicht je Teil selbst erfinden), Bleistiftgrau **#4a4658**. Opa: zittrig, groß. Wer in 02, 04, 05, 08 genau hinsieht, kann die Schrift wiedererkennen.

### 2.2 „Klapp“ und die Rasterwelle (`H.welle(k, t0)`)
Auf „Klapp“ läuft in 0,6 s ein 420 Punkte breites Band aus Druckpunkten (Kreise im 26-Punkte-Raster, **#2b3a67**, in der Bandmitte groß, an den Rändern klein) von **links nach rechts** durchs ganze Bild. Dahinter ist der Satz wahr.
Ton: `click` + `flap` (0.5) auf das Wort, dann `whoosh` (0.25).
Vorkommen: 04, 08, 11, 14, 21 (auf „Sechs“, da fällt die Zeitung), 24 (Montag, ohne Klapp, halbe Deckkraft). Nicht in 01 (der Satz war schon um sechs wahr) und nicht in 16 (es kommt kein Klapp).

### 2.3 Berichtigung (`e7_rueckseite`, `H.berichtigung(k, alt, neu)`)
Rückseite der Zeitung: Papier **#efe6cf**, graue Zeilen, unten ein leeres Feld „Berichtigung“ in Schönschrift. Ein Bleistift streicht das Wort durch (0,35 s, Strich #4a4658), das neue rutscht von rechts in die Lücke (0,25 s), dann läuft die Welle **rückwärts, rechts nach links**, Punkte Bleistiftgrau **#6f6a80**. Ton: `swish` (0.2), `plopp` (0.25), `whoosh2` (0.2).
Wortpaare: aus/leicht · Kohle/Applaus · spät/kurz · weg/auf · drauf/gelaunt · hinter/zu · wirklich/nicht · schlaf/komm · sucht/hat. Zu lesen ist immer nur das alte und das neue Wort, nie der ganze Satz.

### 2.4 Die Zeitung (`e7_zeitung`)
Titel „MORGENBLATT“ (`Lilita`, #2a2140), darunter ein Balken, eine große Spalte mit grauen Zeilen, auf der Vorderseite unten in einem gelben Kasten der Satz. Optionen `seite: 'v'|'h'`, `ecke: 0..1` (Eselsohr), `gefaltet`, `offen`, `satz`.
**Eselsohr immer an der Ecke unten rechts der Vorderseite** (Rückseite: unten links), Dreieck 11 cm, helle Unterseite #fff6dd, Schatten. Papa hält sie so, dass er die Rückseite liest und wir die Vorderseite sehen; DU ihm gegenüber umgekehrt. Papa bemerkt nie, dass die Schrift mit der Hand geschrieben ist: Er lobt sie und isst weiter.
| Zeitung | Ecke | |
|---|---|---|
| 1 (04, Dienstag) | glatt | noch keine Berichtigung |
| 2 bis 16 | geknickt | fünfzehn Knicke |
| 17 (14, Donnerstag) | glatt | Berichtigung da, aber kein Knick |
| DUs Zeitung (21, 22) | geknickt | DUs Daumen |

### 2.5 Der Briefkasten Nummer vierzig
Rot **#d8432f**, Dach dunkler #a8301f, Messingzahlen 40, Klappe **#f2b632** mit sichtbarer Feder darunter. Klappe ist eine 2D-Requisite (`e7_klappe`, Winkel 0 bis 75 Grad), damit sie zubeißen kann. Zu = 5 Bilder, dann zittert die Feder 0,5 s. Alle anderen Kästen der Straße sind graublau #7d93ad ohne Feder. Nahbild `e7_kastennah` (bildfüllend, Optionen `klappe`, `finger`, `zeitung`, `knick`, `hand2`) für 04, 08, 11, 14, 21.
Jules Anlauf ist immer gleich: linke Hand Zeitung, rechte Hand Zeitung, dann den Zeigefinger unter die Klappe, Kopf zwischen die Schultern, „Au.“ sehr trocken, sie guckt den Finger an, nicht die Kamera.

### 2.6 Der helle Fleck (`e7_fleck`)
Jules Umriss in Lebensgröße, Farbe des Hintergrunds, aber heller: **#fff6df**, Deckkraft .55, weicher Rand 6 Punkte, darin nichts. Auf dem Gehweg liegt er flach (Schatten, der hell ist), auf dem Stuhl und auf dem Klassenfoto steht er. In 21 füllt er sich **von unten nach oben**: Schuhe, Jacke, Jule (`fuell: 0..1`). Kein Glitzer, kein Leuchten, kein Zauber. Aufruf immer über `H.fleck`: flach auf dem Gehweg `H.fleck(k, [.1, 3.95, .14], { richtung: 180 })` vor Tasche und Rad, aufrecht `{ lage: 'steht' | 'sitzt', … }`. Er wirft nie einen Schatten.

### 2.7 Zahlen der Schläge (`e7_schlag`, nur 20 und 21)
`Lilita`, 420 Punkte, Weiß #fffdf4 mit Strich #2a2140 (14), oben rechts bei x 1560, y 330, 0,7 s, Einblendung 4 Bilder, leicht wackelnd. Ton je Schlag `bell` (0.55). Eins und zwei klein (300), bei jedem Schlag größer, sechs 560 in der Bildmitte. Sonst nichts Großes im Bild.

### 2.8 Turmuhr und Uhrzeit
Uhr: `e7_uhr` {h, m} auf der Turmuhr. Zeiten: 01 7:59 (Klassenuhr) · 04, 08, 11, 14, 16, 24 **5:58** · 12 19:30 · 13 19:56 · 17 19:50 · 19 4:30 · 20 5:10, dann 5:50, dann 5:58 · 23 6:01, dann 7:00. Nie eine Uhrzeit als Schrift einblenden, immer an einer Uhr zeigen.

### 2.9 Weitere Durchläufer
- **Zählen:** acht Finger, der Daumen ist jedes Mal eingeklappt und bleibt im Bild deutlich zu sehen (04, 08, 13). In 21 kommt genau dieser Daumen raus. Requisite `e7_zaehlhand` {n, daumen}.
- **Herr Kranz und Strolch:** Kranz guckt immer nach vorn, die Leine baumelt in seiner Hand, der Hund läuft **zwei Meter hinter ihm** und bleibt stehen, sobald er stehen bleibt. Das ist nie der Mittelpunkt des Bildes, außer in 24. Kurz im Hintergrund auch in 05 (klatscht mit) und 15 (geht über den Platz).
- **Pflaster:** 03, 01, 04 bis 07 eins · 08, 09 zwei · 10 bis 24 drei. Hautfarben #f2c79a mit hellem Kissen, an Zeige-, Mittel- und Ringfinger der rechten Hand. DUs Pflaster ab Ende 22 am linken Zeigefinger.
- **Augenringe Jule** (`ringe`): 03 .2 · 01 .4 · 04, 05 .5 · 06, 07 .7 · 08, 09 .8 · 10 bis 12 1 · 21 bis 23 .6 · 24 0. DU sagt nie etwas dazu und guckt auch nie hin.
- **Dein Blick:** In A und B guckt DU beim Reden mit Jule auf Zettel, Finger, Brot oder Zeitung, nie auf sie. Erster gerader Blick auf Jule: 21. Danach fast immer. Das ist die ganze Entwicklung, bitte nicht vorher verschenken.
- **Jule hat alles dabei:** Handtuch, Leiter, Kescher, Decken kommen aus oder hinter der viel zu kleinen Tasche, ohne Kommentar.
- **„Das geht von alleine weg.“** (04, 09, 15): DU winkt mit derselben kleinen Handbewegung ab (linke Hand, einmal, Ellbogen am Körper). In 24 macht Jule genau diese Bewegung.

### 2.10 Einblendungen (`k.text`, `Lilita`, weiß mit Strich #2a2140, höchstens zwei Wörter, höchstens 1,2 s)
Nur diese: 01 „2. STOCK“ · 05 „11“ · 11 „3000“ · 18 „15“, dann „16“ · 20 „17“. Alles andere erzählt das Bild. Keine Pfeile, keine Emojis, keine Ausrufe.

### 2.11 Licht, Tageszeit, Kleidung je Kapitel
Jahreszeit September: grüne Bäume, etwas Laub. `tint` multipliziert nur, deshalb nur auf dunklere Töne. Innenräume abends mit Lampe.

| Kap. | Tag, Zeit | Ansicht / `tint` | DU | JULE | Andere |
|---|---|---|---|---|---|
| 01 | Di 7:59 bis 8:05 | Tag, ohne | `du14` | `jule14z`, blauer Fussel am Ärmel | Brandt, ab Z12 `brandtlaub` |
| 02 | Mo 19:30 | DR a/b, Fenster blaue Stunde | `du14` | `jule14z` + Tasche | Blei, draußen Kranz |
| 03 | Mo 20:00 | ST c, TO c, Abendrot | `du14` | + Rad, Tasche | |
| 04 | Di Mittag; Mi 5:58; Mi 7:15; Mi 10:00 | Tag; TO b `#c9d0f2`; Küche; Klasse | `du14`, nachts `du14p` | `jule14z` | Papa, Mama |
| 05 | Do 18:30; Fr 17:00 | WO `#ffe3c2`; ST a | `du14` | (nur Fr im Hintergrund, klatscht nicht, gähnt) | Papa, Mama, Nachbarn |
| 06 | Fr 10:00 | Klasse Tag | `du14f` (Pulli falsch rum) | Druckerschwärze am Ohr | Brandt |
| 07 | Mo 7:58; Di 7:15; Di 9:45 | 2D-Wanne; Klasse; Küche; Pause in der Klasse | Schaum, dann `du14h` (Handtuch), dann `du14` | `jule14z` | Brandt, Papa, Mama |
| 08 | Fr 7:30; Sa 5:58; Sa 9:00 | BÄ Tag; TO b; Küche; BÄ | `du14`, `du14p` nur als Schemen | Kescher | Bäcker, Papa |
| 09 | So 6:00; 12:00; 18:30 bis 20:00 | WO; ST a; MA b, am Ende `#b9c0ea` | `du14`, früh `du14p` | Leiter, Decken | Opa stehend, Papa (früh `papap`) |
| 10 | Mo 7:15; 7:35 | Küche; TO a | `du14` | schläft im Stehen | Opa, Papa |
| 11 | Mi 5:58; 7:20; 9:00 | TO b; FL; ST a; Klasse | `du14` | drei Pflaster | Mama, Papa, Kranz, Hund, Stadt |
| 12 | Mi 19:30 | MA b | `du14s` (Schärpe #e9b949) | hinten in der Menge | Stadt |
| 13 | Mi 19:56; 21:30 | DH `#d8d4f4`; HS Nacht | `du14s`, `du14p` | nur Stimme und eine Hand | Papa `papap`, alle Schlafanzug |
| 14 | Do 5:58; 7:15; 7:40; 8:00 | TO b; Küche; TO a; Klasse | `du14` | **fehlt** | Papa, Mama |
| 15 | Do 14:00 | MA a | `du14` | fehlt | Polizist |
| 16 | Do 19:40; Fr 5:58; Fr 6:20 | DR b; KZ b; DR a `#dfe4ff` | `du14`, `du14p`, dann `du14n` | fehlt | Blei |
| 17 | Fr 19:50 | DH `#e6dcf2` | `du14` | nur Stimme | Blei am Fenster, Opa |
| 18 | Fr 23:30; Rückblenden nachts | KN; ST b, TO b, MA b mit `#8f9ad8` | `du14p` | Rückblenden, allein | Opa in der Decke |
| 19 | Sa 4:30 | DR a/b `#cdd3f5`, nur Lampe | `du14n` | fehlt | Blei, leise |
| 20 | Sa 5:10 bis 6:00 | ST b, `#aab4e6` bis `#dfe0fa` | `du14n` + Jules Tasche | nur Stimme | Kranz, Hund |
| 21 | Sa 6:00 | TO b `#dfe0fa`, ab Z10 ohne | `du14n` | erscheint, `jule14z` | |
| 22 | Sa 6:00 | TO b ohne | `du14n` | `jule14z` | |
| 23 | Sa 6:01; 7:00 | ST b ohne; BA golden | `du14n`, ein Pflaster | `jule14z`, Augenringe .6 | 16 Nachbarn, Jules Mutter |
| 24 | Sa 15:00; So 7:15; So 11:00; So 19:30; Mo 5:58 | MA c; Küche; ST a; DR a; TO b | `du14` | `jule14z` ohne Ringe | Opa, Kranz, Hund, Papa |

`du14n` = Petrol-Hoodie über der Schlafanzughose, offene Turnschuhe. Er bleibt so vom Druckereibesuch halb fünf bis zum Bäcker um sieben.

---

## 3. Kulissen und Fahrten

Schreibweise im Plan: `KÜRZEL.fahrt`. Im Code: Set `<datei>_<ansicht>`, Fahrt `<datei>_<fahrt>`; Beispiel `TO.d_nah` = `S(1, 'e7_tor_b', { fahrt: 'e7_tor_d_nah' }, k => …)`. Bei Straße, Tor und Markt sagt der Anfang des Fahrtnamens die Ansicht: `t_` = a (Tag), `d_` = b (Dämmerung), `a_` = Abend (c bei Straße und Tor, b beim Markt), `k_` = c beim Markt (Kegelbahn). Bei allen anderen steht die Ansicht in der Tabelle dahinter; Abschnitt 6 nennt sie zu jeder Fahrt.
Koordinaten in Metern (x rechts, y nach hinten, z hoch), „pos → ziel, Linse“. Zwei Stützen bis 1,5 m Weg. „steht“ = eine Stütze, im Shot `k.weg(.5)`.
**Alle Standorte sind geplant und an Entwürfen der alten Kulissen abgeglichen, in den neuen aber noch nicht mit Figuren geprüft.** Der Kulissenbauer prüft jeden Standort mit einer Testfigur und schreibt Abweichungen in den Kopf der Fahrten-Datei; **die Kopfzeilen dort gelten vor dieser Tabelle.**

### 3.1 Vorhandene Kulissen, unverändert nehmen

| Kürzel | Set | Fahrten (echte Namen) | Standorte | wer |
|---|---|---|---|---|
| **KL** | `klasse` b | `e2k1` beide am Doppelpult, von links · `e2k2` DU nah · `e2k3` schräg von rechts, Fenster und Wanduhr · `e2k4` Tischplatte von oben · `e2k5` Totale · `e2k6` Jule nah | DU sitzt (−.42, .62), JULE sitzt (.42, .62), blick −90, seat 150. Brandt vor dem Pult (−.2, −.75), blick 90. Hinten (∓1.55, 1.95) zwei Mitschüler | A, B, C |
| **KU** | `kueche` a | `e2k1` beide am Tisch · `e2k2` über DU auf Papa · `e2k3` über Papa auf DU · `e2k4` Papa nah · `e2k5` DU nah · `e2k7` ganze Küche · `e2k8` Tischplatte | DU sitzt (1.05, .6), blick 0; PAPA sitzt (2.85, .7), blick 180; MAMA steht (.12, 1.35), blick −40, am Tisch (1.95, 1.45); OPA sitzt (1.95, 1.4), blick −90 | A, B, C, D |
| **WO** | `wohnzimmer` a | `woh2` Totale von rechts mit Bücherregal, Sofa, Fenster · `woh4` halbnah am Fenster · `woh7` vom Sofa zurück · `woh8` lange Fahrt · `e2w1` Sofa | Regal links hinten bei (−2.5, 2.1), Oberkante etwa 2 m; Teppich (−.3, .8); Papa (.3, .75); Mama (−1.1, .4) | A, B |
| **KZ** | `kinderzimmer` b (Nacht) | `e2b4` Bett bei Nacht · `cs4` über DUs Rücken zu Fenster und Tür · `e2b1` Zimmer mit Tür · `e2b6` Wecker | Bett (−1.3, 1.5), Fenster (1.05, 2.4), DU am Fenster (.85, 1.75), blick 80 | A, B, C |
| **BÄ** | `baeckerei` b (außen, Tag) | `cb5` am Laden entlang (3 Stützen) · `cb6` von rechts, steht | Papa (−.6, .3), Bäcker in der Tür, Brötchen auf dem Gehweg y −1.2 bis 1 | B |
| | `baeckerei` a (innen) | `sc2` Theke von links · `cb2` über die Schulter des Bäckers zur Tür | Bäcker (1.62, 1.4), Kunde (−.4, .1) | B |

Nicht nehmen: `strasse_sd…/sn…/sl…/sf…/sp…` (Schneckenlinie, Laternenpullis), `klasse_e3b_…`, `kueche_st…` nur wenn Papa allein.

### 3.2 Neue Kulissen (Vorsatz `e7_`)

**DR `e7_druckerei` (Gruppe 1), innen, a = Blick nach hinten, b = Blick nach vorn zur Tür.** Raum x −3.2..3.2, y −3..2.9. Theke quer bei y .55 (x −2.2..1.2, Platte z .95) mit gelbem Block bei (−.72, .45). Messingkasten mit Schlitz auf der Theke bei (.95, .5). Rückwand: große leere Korkwand (−2.35, z 1.55) mit einem einzigen Zettelchen; Fenster als Loch x −1.6..−.1, z 1.0..2.15, ohne Sprossen, dahinter Gehweg bei y 5.4 (z .68) und blaue Stunde; Druckmaschine x .7..3.1, y 1.7..2.8, 2 m hoch, dunkelgrün mit Messing, große Walze, Ablage vorn für den Stapel (1.42, 1.56, z .86). Hocker mit rotem Kissen (2.35, .75, Sitz z .5). Verschnürtes Zeitungspaket hat Platz auf der Theke. Lampen warm.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tot` (a) | Totale schräg von links | (−2.3, −2.7, 1.6) → (.45, 1.3, 1.05), 26, bis (−1.6, −2.8, 1.55) |
| `zwischen` (a) | zwischen DU und JULE hindurch auf Blei | (−.45, −2.6, 1.72) → (−.45, 1.25, 1.12), 30, langsam 25 cm heran; dabei DU (−1.12, −.35), JULE (.22, −.35) |
| `blei` (a) | Blei halbnah, von rechts, Kunden nicht im Bild | (.35, −1.0, 1.4) → (−.5, 1.2, 1.15), 31 |
| `block` (a, steht) | Theke mit Block von oben | (−.72, −.6, 1.6) → (−.72, .5, .95), 32 |
| `fenster` (a) | Korkwand links, Fenster rechts daneben, in einem Bild | (−.9, −.6, 1.5) → (−1.35, 2.9, 1.55), 28 |
| `hocker` (a) | Maschine, davor der Hocker | (.85, −1.4, 1.5) → (2.0, 1.6, .95), 28 |
| `ueberblei` (b) | über Bleis Schulter auf beide | (.24, 2.62, 1.75) → (−.3, −.4, 1.12), 29; BLEI dabei (−1.05, 1.25, z .3) |
| `paar` (b) | DU und JULE zu zweit, halbnah | (−.45, 1.7, 1.45) → (−.45, −.4, 1.15), 27 |
| `nah` (b, steht) | DU oder JULE allein, nah | (−.2, 1.15, 1.42) → (−.75, −.4, 1.28), 33 |
Standorte: BLEI (−.5, 1.25, **z .3**, Tritt hinter der Theke), blick −90; bei `tot` DU (−.1, −.5), JULE (.85, −.3), sonst DU (−.9, −.35), JULE (0, −.35), blick 90; bei `nah` steht die Figur auf (−.75, −.4). Kranz draußen y 5.4, z .68, x −2.6 → .8, Hund (−1.8, 5.4, z .68). Die Wanduhr zeigt 7:32. Braucht: A, C, D.

**DH `e7_druckhaus` (Gruppe 1), außen, Abend, a = Blick auf die Fassade, b = von der Fassade auf die Straße.** Fassade y 2.2, Backstein #c96f4f mit hellem Rahmen, Schild DRUCKEREI, Tür x −1.72, leuchtendes Fenster x −1.0...12, z .95..2.08 (Loch, Blei steht dahinter auf (−.45, 3.0)), Schlitz mit Messingplatte (.55, z 1.2), Bank (2.3, 1.75, Sitz z .45), Laterne (3.75, .9). Gehweg y −1.2..2.2, Straße davor, bei b gegenüber eine Häuserzeile mit wenigen Fenstern an. Himmel violett bis orange.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tot` (a) | Totale mit Schlitz und Bank | (−2.2, −3.4, 1.5) → (.6, 2, 1.25), 27, bis (−1.5, −3.5, 1.5) |
| `schlitz` (a, steht) | Schlitz nah, Hand im Bild | (−.1, .3, 1.42) → (.28, 2.2, 1.24), 32, links das leuchtende Fenster mit Platz für Blei |
| `bank` (a) | Bank halbnah | (.9, −.8, 1.2) → (2.3, 1.75, .85), 30 |
| `volk` (b) | DU groß von vorn, dahinter alle | (.9, 3.0, 1.8) → (−.2, −3.5, 1.15), 26 (Fassade ausgeblendet) |
| `duvorn` (b) | DU nah von vorn, Menge unscharf | (.2, 3.0, 1.5) → (.55, 1.1, 1.38), 33 |
Standorte: DU am Schlitz (.3, 1.45), blick 90; Menge y −4.5..0; JULE-Hand hinten (−2.4, −4.4); OPA sitzt (2.1, 1.7), blick −100; DU vor der Bank (1.2, .9). Braucht: C.

**K7 `e7_klasse` (Gruppe 1), a = innen, Fenster offen, b = Schulfassade außen.** a: Umbau von `klasse` a nach dem Muster `e4c_klasse`: Rechnungen weg, dafür „3/4 + 1/8 = ?“, linkes vorderes Fenster (x −3.6, y .5) weit offen als Loch, Vorhang weht nach außen, Boden vor der Tafel frei. b: Fassade y 3 mit drei Fensterreihen, das offene Fenster x 0, z 6.7..8.1; davor Gebüsch (x −2..2, y 2, 1,2 m hoch), Wiese.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tafel` (a) | Brandt an der Tafel, offenes Fenster links im Bild | (1.55, −1.9, 1.5) → (−1.3, 2.4, 1.32), 26, 30 cm heran |
| `fenster` (a) | offenes Fenster halbnah, alles fällt hinaus | (.3, −1.2, 1.45) → (−3.5, .6, 1.4), 28 |
| `wanne` (a) | Platz für die Wanne vor der Tafel | (−1.9, −2.0, 1.45) → (.2, 1.0, .8), 28 |
| `fass` (b) | Fassade ganz, Gebüsch unten | (−5.5, −8.5, 1.6) → (0, 3, 4.3), 24 |
| `busch` (b) | Gebüsch und Matten halbnah | (−1.8, −3.4, 1.25) → (.1, 1.6, .7), 28, 40 cm nach rechts |
| `oben` (b) | in Fensterhöhe: Köpfe gucken heraus | (2.4, −1.9, 7.9) → (−.1, 3, 7.3), 30 |
Standorte a: BRANDT Tafel (−.5, 2.5), am Fenster (−2.55, .5), wenn viel hinausfliegt besser (−2.5, 1.3); Bücher fliegen von (0, 0, 1) nach (−4.4, .5, 1.6); Wanne (.3, .8). b: Matten y .4..1.4, x −1.6..1.6; zwölf Gesichter im Fenster (Loch x −1..1): vier je Reihe ab x −.75, y 3.2 / 3.65 / 4.1, Kinn z 6.75 / 6.97 / 7.19. Braucht: A, B.

**HS `e7_hausschnitt` (Gruppe 1), Nacht, a.** Puppenhaus-Schnitt: links Feld mit Mond (x < 0), bei x 0 die Außenwand, dann nach rechts euer Haus (x 0..7.2: DUs Zimmer 0..2.4, Elternzimmer, Gästezimmer) und Haus an Haus bis x 27.6, je zwei Stockwerke zu 2,5 m, 2,4 m breite Zimmer, jedes mit Bett, Lampe, eigener Tapete. Vorderwände fehlen. Kleine Vollmond-Kante an allen Dingen, Zimmerlampen aus bis auf wenige.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `du` | DUs Zimmer halbnah | (.4, −3.2, 1.45) → (1.0, .7, .85), 30 |
| `zug` (4 Stützen) | seitlich an allen Zimmern entlang nach rechts | (1.2, −4.6, 1.5) → (5.6, −6.9, 2.4) → (11, −6.9, 2.4) → (15.9, −4.3, 1.45), je geradeaus, 28: in der Mitte beide Stockwerke, am Ende nah bei Kranz und Hundekorb |
| `tot` | ganz draußen: Feld, Haus, Haus, Haus | (5.5, −13, 3.6) → (6.5, 1, 2.4), 25 |
| `wand` (steht) | DU nah am Kissen, Tapete | (.62, −1.3, 1.12) → (.42, .8, .74), 32, damit die Tapete an der Außenwand zu sehen ist |
Standorte: DU liegt im Bett (.55, .34, z .5; nur Kopf als Figur, der Körper ist als Decke gebaut), Kopf vorn, Gesicht zur Außenwand (blick 180); PAPA (1.75, .5), blick 180; in jedem Zimmer eine Person **neben** dem Bett, stehend, Augen zu, blick 180 (Plätze: `STEHER` und `OBENAUF` in `sets/fahrten/e7_hausschnitt.py`); KRANZ (15.95, .5), Hundekorb (16.62, .42), HUND steht (17.15, .4). Braucht: C.

**KN `e7_kueche` (Gruppe 1), Nacht, a.** Umbau von `kueche` a: Fenster dunkelblau, nur die rote Lampe über dem Tisch an, Obstschale weg, Tischplatte etwas größer (Halbmesser .62), Rest in Blau. Raster der siebzehn Zeitungen: `RASTER` in `sets/fahrten/e7_kueche.py` (vier Reihen 3 + 5 + 5 + 4, je .19 × .25 m, z .748).
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `tot` | Lichtinsel in dunkler Küche | (−.6, −2.6, 1.6) → (1.8, .7, .95), 28, 35 cm heran |
| `du` | DU nah, von rechts vorn | (2.05, −.85, 1.2) → (1.15, .62, 1.08), 29 |
| `tisch` (steht) | Tischplatte mit den siebzehn Zeitungen | (1.9, −.8, 1.65) → (1.95, .6, .76), 30 |
| `ueber` | über DUs Schulter auf den Tisch | (.35, −.35, 1.5) → (2.1, .72, .8), 30 |
Standort: DU sitzt (1.05, .6). Braucht: C.

**ST `e7_strasse` (Gruppe 2), a = Tag, b = Dämmerung, c = Abend.** Umbau von `strasse` a: Familienhaus bekommt die 40, Schild „Ahornweg“ bleibt, altes Rad, POST-Kasten und Laternenpullis weg. Roter Kasten Nr. 40 auf eigenem Pfosten vor dem Zaun links vom Tor (.55, 4.72; Klappenmitte z 1.16; Klappe selbst fehlt, kommt als 2D). Nach rechts (+x) auf eurer Seite 16 Reihenhäuser zu 3,2 m mit je einem graublauen Kasten bei x = 5,8 + 3,2·i (i 0..15), y 4.72, jede Tür zum Gehweg; das sind die Nummern 39 bis 24. Gegenüber Nummer 1 (Jules Haus, die weiße Fassade) mit Kasten (.4, −5.05), dann ebenfalls alle 3,2 m Kästen. Kirchturm (`e3c_turm`) am Ende der Straße (66, −1.5), Uhr (62.22, −1.5, 14.18), Halbmesser 1.43, schaut zu euch (bei (34, 14) hätten ihn die Reihenhäuser verdeckt). Garage mit Flachdach (z 2,5) links vom Haus bei x −5.2..−2.6. Zebrastreifen bei x 3..5 bekommt eine Fußgängerampel (3.0, 3.2). Tonnen grün (4.6, 4.42) und blau (5.2, 4.42), Deckel z 1.1. Gartentor steht offen, Torpfosten 1,0 m hoch.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_tot` / `a_tot` | Totale von oben auf eure Seite | (6.6, −8.4, 4.3) → (.1, .5, .95), 28, wie `strasse_sdw1` |
| `t_lang` / `d_lang` / `a_lang` | Gehweg entlang nach +x, Turm hinten | (−4.5, 3.9, 1.5) → (8, 3.9, 1.3), 28 |
| `t_rueck` / `d_rueck` | Gehweg zurück Richtung Nr. 40 | (12, 3.6, 1.45) → (0, 4.0, 1.15), 28 |
| `t_drueb` / `d_drueb` / `a_drueb` | hinüber zu Nummer 1 | (1.2, 3.9, 1.6) → (−.5, −5.2, 1.3), 28 |
| `t_tonne` | Mülltonne, Kohle, dahinter Fenster | (3.1, .9, 1.4) → (5.0, 4.5, .9), 29 |
| `t_ampel` | tief, Bordstein mit Ampel | (−.6, 1.1, .7) → (2.9, 3.0, 1.2), 26 |
| `t_haus` | an der Fassade hoch | (−1.3, −3.6, .95) → (.7, 7.5, 3.0), 25, wie `strasse_sdh8` |
| `t_garage` (steht) | Garage mit Flachdach | (−2.2, .2, 1.4) → (−3.9, 6.5, 2.4), 29 |
| `d_kasten` | halbnah an einem Nachbarkasten, Nummer als 2D | (7.8, 2.4, 1.4) → (9.0, 4.7, 1.12), 30 |
| `d_renn` (3 Stützen) | Kamera läuft neben den Kästen nach links | (17, .7, 1.3) → (16, 4.4, 1.05) bis (5, .7, 1.3) → (4, 4.4, 1.05), 28 |
| `d_reihe` | alle 16 Kästen in einer Flucht | (3.2, 2.3, 1.85) → (14, 4.5, 1.0), 27 |
| `d_turm` (steht) | Turmuhr nah | (38, 1.4, 2.2) → Uhr, 85 |
Braucht: A, B, C, D.

**TO `e7_tor` (Gruppe 2), dieselbe Welt wie ST, nur nah um Kasten und Gartentor.** Datei führt `e7_strasse.py` aus. b = Dämmerung (`d_`), a = Tag (`t_`), c = Abend (`a_`).
| Fahrt | Idee | pos → ziel, Linse | Ansichten |
|---|---|---|---|
| `tot` | Tor, Kasten, Haus, darüber DUs Fenster | (−.9, −1.6, 1.5) → (.5, 5, 1.9), 27, 50 cm nach rechts | t, d |
| `nah` (steht) | Kasten nah, Jule links davon, DU rechts | (.75, 2.3, 1.42) → (.38, 4.7, 1.12), 33 | t, d, a |
| `prof` | schräg von links, zwei Personen, Kasten dazwischen | (−1.05, 1.5, 1.42) → (.6, 4.2, 1.1), 30, 30 cm heran | t, d, a |
| `profr` | Gegenrichtung von rechts | (2.35, 1.5, 1.42) → (.5, 4.2, 1.1), 30 | d |
| `gegen` | aus dem Garten über den Kasten auf die Straße | (.95, 6.5, 1.82) → (.5, 4.1, 1.15), 27 | t, d, a |
| `boden` (steht) | Gehweg mit Tasche, Fleck, Rad | (.75, 2.6, 1.55) → (−.35, 4.3, .25), 31 | t, d |
| `hoch` | tief hinter Jule hoch zu DUs Fenster | (.9, 2.9, 1.0) → (−.4, 7.4, 4.1), 27 | d |
| `stube` | euer Wohnzimmerfenster vom Gehweg | (−.35, 3.75, 1.78) → (−1.1, 7.4, 1.35), 31 | d |
Standorte: am Kasten, links davon (−.2, 4.2), blick 15; zweite Person rechts davon am Tor (1.3, 4.15), blick 165; beides gilt auch für das Gespräch in `prof`, `profr`, `gegen` (auf (.35, 4.05) stünde man genau vor dem Kasten); Rad am Zaun (−1.45, 4.55); Tasche (.1, 4.35); Fleck aufrecht (−.45, 4.15), liegend Füße (.1, 3.95), Kopf Richtung Rad (`richtung: 180`); DUs Fenster (−1.1, 7.5, z 4.2), DU dahinter (−1.1, 7.95, 2.75); Wohnzimmerfenster (−1.1, 7.5, z 1.65), Boden dahinter z .3. Braucht: A, B, C, D.

**MA `e7_markt` (Gruppe 2), Umbau von `obernicken` a.** Turmtafel leer räumen. Brunnen mit steinernem Fisch (0, −2.6, r 1.3). a = Tag mit Schreibpult des Polizisten vor dem Rathaus (−7.2, −1.4, Platte z 1.0). b = Abend mit Bühne x −4..4, y 3.0..6.4, z .55 (Bretter biegsam gezeichnet: Mitte 8 cm tiefer), Mikrofon (0, 3.4), Lichterkette, Himmel blauorange. c = Tag mit Kegelbahn: Holzbahn 1,5 m breit, x 0, y −7..4.5, Rinnen, Kugelrücklauf, ein **frei stehender Türrahmen mit Schild KEGELBAHN** (−1.9, −7.4), keine Wände, kein Dach; Brunnen und Bühne fehlen hier.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `t_platz` (a) | Platz mit Rathaus | (−1.5, −6.0, 1.6) → (−7.5, −1.2, 1.6), 26 |
| `t_amt` (a) | Pult, beide im Profil | (−6.9, −5.0, 1.45) → (−7.1, −1.4, 1.15), 31 |
| `t_poli` (a) | über DU auf den Polizisten | (−4.7, −3.0, 1.65) → (−7.45, −1.2, 1.3), 31 |
| `t_du` (a) | Gegenrichtung auf DU | (−9.4, −3.0, 1.65) → (−6.7, −1.2, 1.25), 31 |
| `a_tot` (b) | über den Brunnen auf Bühne, Turm und Rathausdach | (7.2, −7.2, 2.8) → (−4.6, 2.4, 3.2), 25, 80 cm nach links |
| `a_rede` (b) | DU halbnah am Mikrofon | (−1.7, .9, 1.75) → (.1, 3.9, 1.8), 30 |
| `a_ueber` (b) | über DUs Schulter auf den leeren Platz | (.95, 5.9, 2.5) → (−.1, −2.6, .6), 27 |
| `a_hinten` (b) | ganz hinten am Rand der Menge | (−1.6, 4.1, 2.2) → (−3.6, 7.3, 1.6), 30 |
| `a_brunnen` (b) | am Brunnen vorbei zur Bühne | (1.9, −5.4, 1.4) → (0, 2.9, 1.5), 29 |
| `a_dach` (b) | Rathausdach mit Platz für zwei | (−11.0, −4.6, 9.0) → (−16.2, −1.5, 9.35), 30 |
| `k_tief` (c) | tief die Bahn entlang | (.5, −8.8, .5) → (0, 3, .6), 26 |
| `k_quer` (c) | quer, dahinter der ganze Platz | (5.2, −4.6, 1.5) → (0, −1.8, .9), 27 |
| `k_tuer` (c) | der Türrahmen ohne Haus, Tür zu (`k_tuerauf`: dasselbe, Tür offen) | (−4.7, −10.5, 1.45) → (−1.6, −6.8, 1.42), 24 |
Standorte: DU am Mikrofon (0, 3.8, .47), blick −90; Menge auf der Bühne y 4.5..6.0 (z .5) und dahinter auf dem Pflaster y 7.1..7.4; auf dem Dach (−16.2, −1.2, 8.62) und (−16.2, −2.2, 8.62); JULE ganz hinten (−3.5, 7.1); POLIZIST (−7.9, −1.4), blick 0; DU (−6.3, −1.4), blick 180. Braucht: B, C (nur `a_dach`, `t_…`), D (`k_…`).

**FL `e7_flur` (Gruppe 2), Tag, a.** Umbau von `flur` a: Standspiegel an der linken Wand (−2.7, .1), rechts die Haustür offen, dahinter Vorgarten bis zum Tor.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `spiegel` | aus dem Spiegel: DU groß, hinter DU alle | (−3.08, −.75, 1.55) → (.6, .75, 1.12), 25 |
| `reihe` (3 Stützen) | seitlich, eine Person nach der anderen | (−1.7, −2.5, 1.4) → (−1.4, .2, 1.1) bis (1.3, −2.5, 1.35) → (1.6, .2, .95), 28 |
| `zurueck` | von der Haustür auf alle Rücken | (2.8, −1.35, 1.6) → (−1.5, .1, 1.15), 28 |
Wer noch ansteht: (2.5, .1), (3.4, .1), (4.2, .05), (5.0, .15) bis vors Tor. Standorte: DU (−1.85, .1), blick 180; MAMA (−1.0, .15), PAPA (−.2, .1), KRANZ (.7, .1), HUND (1.6, .05), alle blick 180. Braucht: B.

**BA `e7_baeckerei` (Gruppe 2), außen, sieben Uhr früh, a.** Umbau von `baeckerei` b mit tiefer goldener Sonne von links und Bordstein bei y −1.4. Kamera auf der Straße.
| Fahrt | Idee | pos → ziel, Linse |
|---|---|---|
| `bord` | beide auf dem Bordstein, dahinter der Laden | (−1.9, −4.5, 1.05) → (.1, −1.2, .68), 30, 40 cm nach rechts |
| `bordr` | Gegenseite | (2.2, −4.1, 1.1) → (−.05, −1.2, .7), 30 |
| `du` (steht) | DU nah, Jules Schulter im Anschnitt | (.45, −3.0, .98) → (−.5, −1.15, .88), 32 |
| `jule` (steht) | JULE nah | (−.4, −3.0, .98) → (.6, −1.15, .84), 32 |
| `tuete` (steht) | über beide auf Hände und Tüte | (.1, −.2, 1.55) → (.05, −1.75, .45), 32 |
Standorte: zwei Brötchen (`e7_sofabroetchen`, 80 cm breit, 34 cm hoch) auf (−.55, −1.1) und (.65, −1.1), DU und JULE sitzen darauf, blick −90, seat 62. Braucht: D.

Ohne eigene Kulisse, bildfüllend als 2D (`k.screen`): Kastennahbild, Zeitungsseiten, Tüte vorn und hinten, Klassenfoto, Badewanne vor drei Kacheln (07), Formular (15), Zählhand.
Neue Setnamen stehen in `engine/fahrt.js` bei `BODEN` (beide Gruppen eingetragen): Innenräume wie `kueche`, Straße, Tor, Druckhaus, Bäckerei wie `strasse`, Markt wie `obernicken`, `e7_klasse` b mit `gras: .1`.

---

## 4. Einstellungsplan

**So liest man die Tabellen.** Spalte „ab“ = Beginn des Shots: `3` = Zeile 3 des Kapitels, `3.Fenster` = Wort „Fenster“ in Zeile 3, `3.der#2` = zweites „der“, `3+1.2` = 1,2 s nach Zeilenbeginn. Das ist direkt der erste Wert von `S(…)`: `S([3, 'Fenster'], …)`, `S(3, …, { off: 1.2 })`. „Halten“ = Bild steht, `noblink`, keine Kamerafahrt. `—` im Ton = nichts, bitte auch nichts dazutun.
Das Spiel ist trocken: neutrale Gesichter, kleine Bewegungen, die Pointe kommt durch das, was zu sehen ist. Wer am meisten abbekommt, reagiert am wenigsten.

### 01 hook (48,1 s, Teil A) · Stimmung `neugierig`, ab Z7 `froehlich`, Z13 aus
Witz: Mathe fällt wirklich. Und jemand hat vorher Matten hingelegt.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | DR.block | DUs Hand mit Stift über dem gelben Zettel, Kästchen noch leer, Maschinenlicht zittert | mood `neugierig`; `zip` leise |
| 1.wenn | DR.nah | DU nah, zählt mit acht Fingern, Daumen eingeklappt, grinst schief | — |
| 1.Zeitung | 2D Zeitung | Titelseite schiebt sich ins Bild, gelber Kasten unten noch leer | `paper` |
| 2 | 2D Zeitung | Zettel-Kästchen im gelben Feld, noch leer; Blick auf acht Kästchen | — |
| 2.Mathe | 2D Zeitung | **Zettelbild 2.1**: acht Wörter springen auf ihre Zeit hinein, das achte rastet ein | `click` ×8, `thud` |
| 3 | K7.fass | Schulfassade Totale, ruhiger Morgen, „2. STOCK“ kurz oben | — |
| 3.noch | KL.e2k3 | DU und Jule schräg am Pult, Wanduhr hinten springt auf 7:59 | `tick` |
| 3.Hausaufgaben | KL.e2k2 | DU nah, leeres Heft, legt die Hände hinter den Kopf | — |
| 4 | K7.fenster | Uhr tickt, dann schlägt der Fensterflügel von selbst auf, Vorhang nach außen | `tick`, `creak`, auf „Fenster“ `wind` |
| 5 | K7.fenster | Erstes Mathebuch rutscht vom Tisch und fliegt ganz sachlich hinaus. Halten 0,5 s auf leerem Rahmen | `whoosh` |
| 6 | K7.tafel | Von allen Tischen Bücher, eins nach dem anderen, wie im Gänsemarsch zum Fenster | `flap` ×3 |
| 6.Mathebücher | K7.fass | Außen: Bücher rieseln in das Gebüsch | `flap`, `thud` |
| 6.Dann | K7.fenster | Großes Holzgeodreieck, bleibt quer hängen, kippt, passt | `knock` |
| 6.Dann#2 | K7.fenster | **Brandt**, waagerecht, Kreide in der Hand, Gesicht völlig ruhig. Die Kappe folgt eine halbe Sekunde später | `slide_down` |
| 7 | K7.busch | Brandt landet auf blauen Matten, genau zwölf, sauber in zwei Reihen gelegt. Staub | `thud`, `bigthud` leise |
| 7.gibt | K7.busch | Brandt sitzt, tätschelt fachmännisch eine Matte | mood `froehlich` |
| 8 | K7.fass | Brandt klein unten, guckt nach links und rechts | — |
| 8.Wer | K7.busch | Brandt nah, ehrlich interessiert. Halten 0,4 s | — |
| 9 | K7.oben | Zwölf Köpfe im Fenster, alle gucken runter | — |
| 9.Keiner | K7.oben | Alle ziehen gleichzeitig den Kopf ein, bis auf DU und JULE | `whoosh` leise |
| 9.Neben | KL.e2k6 | **Jule nah**: gähnt riesig, reibt sich die Augen, am Türkisärmel klebt ein **blauer Fussel** | — |
| 10 | KL.e2k1 | DU redet zum Fenster hin, Jule neben ihm schon halb eingeschlafen | — |
| 11 | KL.e2k6 | Jule, ohne die Augen zu öffnen. **Halten 0,8 s** | — |
| 12 | K7.tafel | Tür auf, Brandt kommt herein, Laub im Haar, geht an allen vorbei zur Tafel | `door` |
| 12.Tafel | K7.tafel | Brandt an der Tafel, ein Blatt fällt aus der Kappe auf die Kreideablage | `plopp` leise |
| 13 | K7.tafel | Schreibt „1/2“, dreht sich um. Halten 0,6 s | `zip`; mood `pause` |
| 14 | K7.fenster | Das offene Fenster, Vorhang weht. Brandts Kreide rutscht langsam ins Bild und Richtung Fenster | `wind`; auf das Ende `squeak` |

### 02 druckerei (67,1 s, Teil A) · Stimmung `gemuetlich`, ab Z6 `neugierig`
Witz: Alle Regeln werden gesagt, aber der Lärm frisst die entscheidenden. Maschine die ganze Zeit an: `engine` leise durchgehend, Bild zittert 2 Punkte (`k.shake` .15), Papier läuft (`e7_papierbahn`).

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | DR.tot | Innen, warm, DU und Jule kommen herein | `bell` leise, `engine` |
| 1.Jule | DR.paar | Jule mit Zeitungstasche, Bleistift hinterm Ohr, nickt Blei zu wie einem Kollegen | — |
| 1.trägt | DR.hocker | Zeitungsstapel in der Ablage, Jule klopft im Vorbeigehen auf den Hocker mit Kissen (ihr Platz) | `paper` |
| 1.Straße | 2D Zeitung | Stapel, oben Zahl auf Pappschild: 40 | — |
| 2 | DR.blei | Blei brüllt, obwohl er einen Meter weg steht, Mütze rutscht | `engine` lauter |
| 2.Herr#2 | DR.zwischen | DU und Jule lehnen sich gleichzeitig zurück, Haare wehen leicht | — |
| 2.Theke | DR.block | Gelber Block, acht Kästchen, Bleis schwarze Fingerkuppe zeigt darauf | `click` |
| 3 | DR.blei | Blei, Arme breit | — |
| 3.Acht | DR.block | Bleis Finger tippt acht Kästchen durch, zu schnell | `click` ×4 |
| 3.Und | DR.ueberblei | Beide gucken Blei an. DU begeistert, Jule müde | — |
| 4 | DR.nah | DU | — |
| 5 | DR.zwischen | Blei zuckt mit den Schultern, klopft auf die Zeitung. Halten 0,4 s | `paper` |
| 6 | DR.fenster | Riesige leere Korkwand, ein einziges vergilbtes Zettelchen | mood `neugierig` |
| 6.sechs | 2D Aushang | Zettel nah: Fahndungsbild vom Hund Strolch, Ränder gelb, Abreißstreifen alle noch dran | — |
| 6.Kranz | DR.fenster | Zettel links, Fenster rechts noch leer | — |
| 7 | DR.fenster | Kranz geht draußen von links vorbei, Hand an der Stirn, Leine baumelt | `whistle` sehr leise |
| 7.Zwei | DR.fenster | Kamera bleibt stehen. Zwei Meter Lücke, dann der Hund, bleibt stehen, weil Kranz stehen bleibt. **Halten 0,6 s** | — |
| 8 | DR.blei | Blei zeigt auf den Messingschlitz | — |
| 8.Satz | DR.ueberblei | Jule hört genau zu, DU guckt auf den Block | — |
| 8.gilt | DR.blei | Blei beugt sich vor, das Wichtigste kommt, Mund weit auf | — |
| 9 | DR.hocker | Die Walze donnert, das ganze Bild zittert (`shake` .5) | `engine` laut, `rumble`, `tick` ×3 |
| 10 | DR.blei | Blei, Ende des Satzes, zufrieden | — |
| 11+0.1 | DR.nah | DU, Hand am Ohr | — |
| 12 | DR.zwischen | Blei nickt, sehr zufrieden. Halten 0,4 s | — |
| 13 | DR.paar | Jule beugt sich über die Theke, Ohr vor, ihr Pferdeschwanz flattert im Brüllwind | `wind` |
| 13.Bei | DR.nah | DU nah, zählt schon wieder an den Fingern, Blick auf die Hand | — |
| 14 | DR.hocker | Blei klein hinter der Maschine, macht Schreibbewegung mit der Hand | `engine` |
| 14.erst | DR.zwischen | Blei tippt auf einen Kalender, blättert **ein** Blatt weiter. Jule nickt, DU guckt woanders hin | `flap` |
| 15 | DR.paar | DU, ohne aufzusehen | — |
| 16 | DR.paar | Jule sieht ihn an, will es erklären, Finger hebt sich | — |
| 17 | DR.nah | DUs acht Finger, Jules Finger sinkt unscharf im Hintergrund. Halten 0,3 s | — |
| 18 | DR.block | Zwei Zettel: Jules Hand schreibt langsam in **Schönschrift** (Text nur Schwung, nicht lesbar) | `zip` leise |
| 18.Als | DR.paar | Jule setzt den letzten Punkt, guckt hoch | — |
| 18.steckt | DR.zwischen | DUs Zettel steckt schon im Messingschlitz, Blei schnippt ihn hinein | `plopp`, `metal` |
| 19 | DR.nah | Jule nah (steht auf dem Platz), Zettel in der Hand | — |
| 20 | DR.blei | Blei, ein Finger | — |
| 21 | DR.paar | Jule faltet den Zettel zweimal, streicht ihn glatt, schiebt ihn tief in die Tasche | `paper` |
| 21.Zeitungstasche | DR.tot | DU ist schon an der Tür. Jule guckt eine Sekunde auf den Schlitz, dann hinterher. Halten 0,5 s | `door` |

### 03 klappe (49,7 s, Teil A) · Stimmung `gemuetlich`, Z7 und Z10 bis 12 `ruhig`
Abendrot, Jule schiebt das Rad. DU guckt die ganze Zeit auf den gelben Block.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | ST.a_lang | Lange Straße im Abendrot, Jule schiebt ihr Rad, DU daneben mit Block | `wind` leise |
| 1.Zwanzig | ST.a_tot | Von oben: viele kleine graublaue Kästen, Jules Finger fährt eine lange Runde | `click` ×2 |
| 1.Nummer | ST.a_drueb | Nummer 1, Jules Haus, Jules Mutter winkt klein am Fenster | — |
| 1.Gegenüber | TO.a_nah | Der rote Kasten, die Messing-40, die Feder glänzt böse | `boing` leise |
| 2 | TO.a_prof | Jule stellt das Rad ab, ganz freundlich. DU schreibt | — |
| 3 | TO.a_gegen | DU guckt zum ersten Mal hoch, leicht beleidigt | — |
| 4 | TO.a_prof | Jule zeigt auf den Kasten, hält ihren Finger hoch | — |
| 5 | TO.a_nah | Klappe, Feder, dahinter ein Zettel „Keine Werbung“ mit Zahnabdrücken | `tick` |
| 5.Gegen | TO.a_nah | Ein Prospekt wird probeweise hineingeschoben und kommt in Streifen zurück | `flap`, `munch` |
| 5.Finger | TO.a_prof | Jules Finger mit **einem** Pflaster | — |
| 6 | TO.a_gegen | Jule macht es vor: zwei Hände halten die Zeitung, die Nase sucht die Klappe | mood `ruhig` |
| 6.Mir | TO.a_gegen | Sie guckt auf ihre zwei Hände, als müsste da noch eine sein | — |
| 7 | TO.a_prof | DU zählt nebenbei Wörter | — |
| 8 | TO.a_prof | Jule, hoffnungsvoll. Halten 0,3 s | — |
| 9 | TO.a_nah | Jule legt die Hand auf den Kasten, ihr Stapel in der Tasche, **die unterste Zeitung ist die 40** (Bleistiftzahl am Rand) | — |
| 10 | ST.a_lang | Kirchturm im Abendrot | `bell` fern ×1 |
| 10.Altpapier | TO.a_prof | Sie zieht ein Butterbrotpaket aus der Tasche | `paper` |
| 11 | TO.a_gegen | Nah: Butterbrot in alter Zeitung, DU nimmt endlich den Blick vom Block | — |
| 11.Vorne | 2D Zettel | **Zettelbild 2.1** auf zerknittertem Papier mit Fettfleck, acht Wörter | `click` ×8, `thud` |
| 11.Vanilleeis+0.3 | TO.a_gegen | DU liest den Fettfleck mit, sein Mund bewegt sich | — |
| 12 | TO.a_prof | Jule beißt ab, erzählt mit vollem Mund | `munch` |
| 12.Kam | TO.a_prof | DU grinst zum ersten Mal | — |
| 12.stand | ST.a_drueb | **Denkbild** mit weichem Rand: Blei im Schlafanzug auf der leeren Straße, Löffel, guckt in den blauen Himmel | — |
| 12.Mit | ST.a_drueb | Er hält eine Schüssel hoch. Nichts fällt. Halten 0,4 s | `wind` |
| 13 | TO.a_gegen | DU, sachlich, klappt den Block zu | — |
| 14 | TO.a_prof | Jule nickt, steigt nicht auf, schiebt weiter | — |
| 14.Man | TO.a_nah | Kasten vorn, Jule geht unscharf hinten über die Straße zu Nummer 1. Halten 0,5 s | `snore` sehr leise |

### 04 leicht (55,0 s, Teil A) · Stimmung `froehlich`, Z8 `schleich`, Z11 `gemuetlich`
Zeitraffer durch den Dienstag, dann das erste Klapp und die erste Rückseite.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | K7.fenster | Brandt fliegt hinaus, jetzt mit Kaffeetasse | mood `froehlich`, `whoosh` |
| 1.dreimal | K7.oben | Zweimal hintereinander, die Klasse winkt, ohne hinzusehen | `slide_down` |
| 1.Danach | K7.busch | Brandt steht im Gebüsch, hält eine kleine Tafel nach oben | — |
| 2 | K7.busch | Gebüsch voller Bücher wie Früchte, ein Vogel liest | `chirp` |
| 3 | K7.busch | Jule pflückt Bücher, Stapel bis zum Kinn. DU sitzt daneben auf der Wiese und isst einen Apfel | — |
| 4 | K7.busch | DU nah, winkt ab (Bewegung 2.9). Halten 0,4 s | `munch` |
| 5 | DR.block | Zettel fällt in den Schlitz | `plopp` |
| 5.Morgen | TO.d_nah | Zeitung fällt in den roten Kasten | `flap` |
| 6 | 2D Zählhand | Acht Finger vor hellem Grund, **beide Daumen eingeklappt** | — |
| 6.Zähl | 2D Zählhand | Finger klappen einzeln hoch, im Takt der Kästchen darunter | `click` ×8 |
| 6.schreib | KL.e2k2 | DU guckt in die Kamera, hält einen leeren gelben Zettel hin | `paper` |
| 7 | DR.blei | Blei brüllt ins Bild, neun Finger. Halten 0,3 s | `engine` kurz |
| 8 | KZ.e2b4 | DU schläft quer im Bett | mood `schleich`, `snore` |
| 8.Draußen | TO.d_tot | Halbdunkel, blauer Himmel, klein unten Jule mit Rad, oben dein dunkles Fenster | — |
| 8.letzte | TO.d_nah | Jule, zwei Hände an der Zeitung, der Finger unter der Klappe | `creak` |
| 9 | 2D Kastennah | **Klapp.** Klappe zu, Welle | `click`, `flap`, `whoosh` |
| 10 | TO.d_nah | Jule guckt ihren Finger an. **Halten 0,5 s** | — |
| 11 | KU.e2k1 | Frühstück: vor DUs Gesicht die Vorderseite, vor Papas Gesicht die Rückseite, dazwischen eine Tasse | mood `gemuetlich` |
| 11.Papa | KU.e2k2 | Über DU: Papa liest die Rückseite wie den Wetterbericht | `sip` |
| 12 | 2D Rückseite | **Berichtigung** aus → leicht, Welle rückwärts | `swish`, `plopp`, `whoosh2` |
| 13 | KU.e2k4 | Papa kaut, schüttelt den Kopf. Halten 0,3 s | — |
| 14 | KU.e2k8 | Zeitung auf dem Tisch, unten rechts das **Eselsohr** | — |
| 14.streichst | 2D Zeitung | DUs Daumen bügelt die Ecke glatt | `swish` |
| 14.Briefkasten | KU.e2k5 | DU pustet auf die Ecke, zufrieden, isst weiter | — |
| 15 | K7.tafel | Brandt an der Tafel, prüft misstrauisch das Fenster, es bleibt zu | — |
| 15.Gebüsch | K7.busch | Gebüsch leer, ordentlich gekämmt | `chirp` |
| 15.leicht | K7.tafel | DU schreibt vorn Brüche an, viel zu schnell, Kreide raucht | `zip` ×3 |
| 15.kannst | KL.e2k2 | DU am Platz, Heft voll, lehnt sich zurück | — |
| 16 | KL.e2k1 | DU. Jule daneben, Kopf auf der Hand, ein Pflaster | — |
| 17 | KL.e2k6 | Jule. Der Kopf rutscht von der Hand. Halten 0,5 s | `thud` leise |

### 05 kohle (33,8 s, Teil A) · Stimmung `gemuetlich`, Z9 `kapelle`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | DR.block | DU schreibt, zweiter, dritter Zettel, der Block wird dünner | mood `gemuetlich`, `zip` |
| 1.Papa | 2D Zettel | **Zettelbild 2.1**, acht Wörter | `click` ×8, `thud` |
| 2 | WO.woh2 | Papa kommt mit Aktentasche und einem riesigen Sack rückwärts herein | `door` |
| 2.stellt | WO.woh2 | Setzt ihn auf den rosa Teppich, streicht sich das Hemd glatt | `thud` |
| 3 | WO.woh8 | Fahrt an **elf Säcken** vorbei, Einblendung „11“, Kohlenstaub sinkt. Halten 0,3 s | `thud` ×2 |
| 4 | WO.woh4 | Mama mit Block und Stift, rechnet schon | — |
| 5 | WO.woh2 | Papa steht schwarz im Gesicht zwischen den Säcken, sehr stolz | — |
| 5.Fünf | WO.woh4 | Mama streicht im Kopf fünf durch, nickt anerkennend. Halten 0,4 s | `swish` |
| 6 | ST.t_tonne | Tag: elf Säcke sauber neben der Mülltonne gestapelt. Im Hintergrund lehnt Jule an ihrem Rad und gähnt | `chirp` |
| 7 | KU.e2k1 | Frühstück, Papa mit Rückseite, DU mit Vorderseite | `sip` |
| 7.nicht | 2D Rückseite | Kohle → Applaus, Welle rückwärts | `swish`, `plopp`, `whoosh2` |
| 8 | KU.e2k4 | Papa hält die Seite gegen das Licht | — |
| 8.sparen | KU.e2k5 | DU streicht wieder eine Ecke glatt, ohne hinzusehen | `swish` |
| 9 | ST.t_tonne | Papa öffnet den Deckel, wirft den Beutel hinein | `thud` |
| 9.ganze | ST.t_tot | Alle Türen auf, die ganze Straße klatscht, auch Herr Kranz; hinter ihm der Hund | mood `kapelle`, `applause` |
| 9.verbeugt | ST.t_tonne | Papa verbeugt sich tief, der Mülldeckel klappt mit | `applause` |
| 10 | ST.t_tonne | Mama steht mit dem Altpapier daneben. Eine Person klatscht, hört auf. **Halten 0,5 s** | — |

### 06 eselsohr (28,9 s, Teil B) · Stimmung `gemuetlich`, Z4 `ruhig`
DU trägt `du14f`: Pulli falsch rum, Kapuze unterm Kinn, Etikett vorn. **Im Bild ist das von Anfang an zu sehen, niemand sagt etwas.** Mitschüler hinten gucken hin und schnell weg.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KL.e2k6 | Jule nah: Druckerschwärze bis hinters Ohr, sie rechnet im Halbschlaf | mood `gemuetlich` |
| 1.Hinter | KL.e2k6 | Näher: der Bleistift klemmt hinterm Ohr, sie sucht ihn auf dem Tisch | — |
| 2 | KL.e2k1 | Ihr Zettel wandert langsam über die Tischmitte zu DU | `paper` |
| 2.Vorne | KL.e2k4 | Zettel von oben: „Radiergummi?“ in Schönschrift, daneben der Radiergummi, der schon daliegt | — |
| 2.Eselsohr | 2D Schulzettel | Ecke unten rechts, umgeknickt | — |
| 3 | KL.e2k3 | Brandt beugt sich über den Tisch, liest die Vorderseite | — |
| 3.legt | KL.e2k4 | Seine Hand legt einen **zweiten** Radiergummi daneben und **biegt das Eselsohr gerade**. Halten 0,3 s | `plopp` |
| 4 | KL.e2k1 | Brandt geht ab, DU und Jule warten, bis er weg ist | mood `ruhig` |
| 4.zweiten | 2D Kinderheft | Gemaltes Erinnerungsbild: zwei kleine Kinder, ein Heft, dieselbe Ecke | `chirp` leise |
| 4.Dreh | KL.e2k4 | Jules Finger knickt die Ecke wieder um | `swish` |
| 5 | KL.e2k2 | DU nimmt den Zettel, das Etikett steht ihm fast in den Mund, er dreht um | `swish` |
| 5.Pulli | 2D Schulzettel | Zettel gedreht, hinten ein Strichmännchen mit Kapuze vorn und ein Pfeil | `swish`, `plopp` |
| 6 | KL.e2k2 | DU guckt an sich herunter. **Halten 0,5 s** | — |
| 6.Vierhundert | KL.e2k5 | Totale: die ganze Klasse grinst höflich und guckt dann gleichzeitig aus dem Fenster | — |
| 6.Gesagt | KL.e2k6 | Jule rechnet weiter, ohne aufzusehen | — |
| 6.eine | KL.e2k1 | DU zieht die Kapuze über das Gesicht. Halten 0,5 s | — |

### 07 wanne (39,2 s, Teil B) · Stimmung `gemuetlich`, Z3 bis 5 aus, ab Z6 `froehlich`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KL.e2k1 | Papierwahlurne aus Schuhkarton auf dem Pult, DU rückt sie gerade | mood `gemuetlich` |
| 1.neun | KL.e2k5 | Klasse, Plakat mit DUs Gesicht, einer malt ihm einen Bart | `zip` |
| 1.Letztes | KL.e2k4 | Zwei Zettelchen auf dem Tisch, nebeneinander | `paper` ×2 |
| 1.Deine | KL.e2k6 | Jule steckt den Stift weg, nickt, war selbstverständlich | — |
| 1.pünktlich | KL.e2k3 | Wanduhr zehn nach acht, DU schleicht gebückt herein | `tick` |
| 2 | 2D Zettel | **Zettelbild 2.1** in DUs Hand | `click` ×8, `thud` |
| 3 | 2D Wanne | Wanne vor drei Kacheln, Schaum, nur DUs Gesicht und eine Gummiente | `bubbles` |
| 3.liegst | 2D Wanne | DU pustet eine Schaumflocke weg, Wecker am Rand 7:58 | `tick` |
| 3.Kinn | 2D Wanne | Langsam auf das Gesicht zu, sehr entspannt | `drip` |
| 4 | 2D Wanne | DU schließt die Augen, der Wecker springt auf acht. Halten 0,4 s | `tock` |
| 5 | K7.wanne | **Dieselbe Pose**, dieselbe Größe im Bild, dahinter jetzt die Tafel | `plopp` |
| 5.Klassenzimmer | KL.e2k5 | Totale mit Klasse, niemand lacht, einer rückt sein Heft vom Schaum weg | — |
| 6 | K7.tafel | Brandt wischt Schaum von der Kreide, hakt im Klassenbuch ab. Halten 0,3 s | `squeak`, mood `froehlich` |
| 7 | K7.wanne | Jule hält ein gefaltetes Handtuch hin, guckt zur Seite | `paper` |
| 8 | K7.wanne | DU bis zum Kinn im Schaum, streckt nur einen Arm heraus | `drip` |
| 9 | KL.e2k6 | Jule. Die winzige Tasche ist wieder zu. Halten 0,3 s | — |
| 10 | KU.e2k7 | Frühstück, alle am Tisch, Mama mit Pfanne | `chirp` |
| 11 | 2D Rückseite | spät → kurz, Welle rückwärts | `swish`, `plopp`, `whoosh2` |
| 11.Es | KU.e2k4 | Papa kaut nachdenklich | — |
| 12 | KU.e2k3 | DUs Teller bekommt einen Löffel Ei | `plopp` |
| 12.Mama | KU.e2k1 | Mama verteilt gerecht: DU, DU, DU | `plopp` ×3 |
| 12.Alles | KU.e2k8 | Rührei-Berg, Papas Teller mit einem einzigen Krümel | — |
| 13 | KL.e2k2 | Pause: DU beißt ins Brot, es steckt noch in der **Vanilleeis-Zeitung** | `munch` |
| 13.Jules | KL.e2k1 | Jule daneben, leere Hände, leere Dose | — |
| 14 | KL.e2k6 | Jule nah, freundlich. **Halten 0,6 s, Magen knurrt** | `rumble` leise |

### 08 broetchen (48,1 s, Teil B) · Stimmung `froehlich`, Z9 `spannung`, Z12 `gemuetlich`
Die Bitte ist zum zweiten Mal da, diesmal überhört.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | BÄ.sc2 | Bäcker sitzt wirklich **auf** einem Berg Brötchen hinter der Theke, liest | mood `froehlich` |
| 1.Also | DR.block | DU schreibt, zufrieden | `zip` |
| 1.gehen | 2D Zettel | **Zettelbild 2.1** (Wörter ab „Beim“ in rascher Folge nachziehen) | `click` ×8, `thud` |
| 2 | BÄ.sc2 | Brötchen bekommen zwei kleine Beine und springen im Takt vom Blech | `hop` ×3 |
| 2.Tür | BÄ.cb5 | Sie laufen in Zweierreihe aus der Tür | `hop`, `bell` |
| 2.Straße | ST.t_lang | Die Reihe wackelt den Gehweg hinunter | `hop` ×2 |
| 2.Ampel | ST.t_ampel | Rot. **Alle Brötchen warten ordentlich am Bordstein.** Halten 0,6 s | `tick` |
| 3 | BÄ.cb6 | Papa vor der leeren Theke, guckt nach unten | — |
| 3.langsamen | BÄ.cb5 | Vier letzte Brötchen trödeln, eins bindet sich den Schuh. Papa hält die Tüte auf | `plopp` |
| 4 | ST.t_lang | Jule rennt mit Kescher hinter der Reihe her | `whoosh` |
| 4.Kescher | ST.t_ampel | Grün. Brötchen los, Jule fängt eins, das andere trägt es weg | `swish`, `boing` |
| 4.Zwei | TO.t_prof | Jule bleibt vor DU stehen, außer Atem, **zwei** Pflaster an der Kescherhand | — |
| 5 | TO.t_prof | Jule, freundlich wie beim ersten Mal | — |
| 6 | TO.t_gegen | DU guckt auf seine Finger | — |
| 7 | 2D Zählhand | Sechs, sieben, acht, Daumen eingeklappt | `click` ×3 |
| 8 | TO.t_prof | Jule redet zu seinem Scheitel, ein Brötchen läuft zwischen ihnen durch | `hop` |
| 9 | TO.d_tot | Dämmerung, Jule mit der letzten Zeitung vor dem Kasten | mood `spannung` |
| 9.kurz | ST.d_turm | Turmuhr **5:58** | `tick` |
| 9.Jule | TO.d_hoch | Hinter Jule hoch zu DUs dunklem Fenster. Sie guckt | — |
| 9.Fenster | TO.d_hoch | Dasselbe Bild, stehend. Der Vorhang bewegt sich nicht | `snore` leise |
| 9.volle | TO.d_nah | Jule nah, sie atmet aus, stellt den Fuß an den Pfosten. Halten 0,7 s | — |
| 10 | 2D Kastennah | **Klapp**, Welle | `click`, `flap`, `whoosh` |
| 11 | TO.d_nah | Jule, Finger. Halten 0,5 s | — |
| 12 | KU.e2k1 | Beide Zeitungen, zwei Tassen | mood `gemuetlich`, `sip` |
| 13 | 2D Rückseite | weg → auf, Welle rückwärts | `swish`, `plopp`, `whoosh2` |
| 14 | KU.e2k4 | Papa hält die Seite auf Armlänge, wie ein Gemälde | — |
| 15 | BÄ.cb5 | Brötchen quillt aus der Ladentür, der Bäcker schiebt von hinten | `slide_up`, `pop` |
| 15.Sofakissen | BÄ.cb6 | Kundin trägt eins wie ein Sofakissen unterm Arm | — |
| 16 | BÄ.sc2 | Papa vor einem Brötchen, das größer ist als er selbst breit. Halten 0,5 s | — |

### 09 opa (36,4 s, Teil B) · Stimmung `gemuetlich`, Z6 `ruhig`, Z8 `traurig`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | WO.e2w1 | Opa auf dem Sofa, Kegelkugel auf dem Schoß, streichelt sie | mood `gemuetlich` |
| 1.Kegelbahn | WO.e2w1 | Er lässt sie los, sie rollt langsam aus dem Bild | `slide_down`, `thud` |
| 1.Also | DR.block | DU schreibt | `zip` |
| 1.ist | 2D Zettel | **Zettelbild 2.1** | `click` ×8, `thud` |
| 2 | WO.woh2 | Papa im Schlafanzug kommt herein, Opa sitzt **auf dem Regal** und strahlt, Papa streckt die Arme hoch | `creak` |
| 2.hebt | WO.woh4 | Nur Opas Hausschuhe wandern durchs Bild | `whoosh` leise |
| 3 | WO.woh2 | Opa steht auf Papas Schultern. **Halten 0,7 s**, Papa guckt geradeaus | `plopp` |
| 4 | ST.t_garage | Opa auf der Garage, winkt mit der Mütze | — |
| 4.Abends | MA.a_tot | Marktplatz in der Dämmerung, ein winziger Opa oben auf dem Rathaus | — |
| 4.Rathaus | MA.a_dach | Nah: Opa auf dem First, Hand über den Augen, glücklich | `wind` |
| 5 | MA.a_dach | Er zeigt in die Ferne | — |
| 5.Hat | MA.a_dach | Die Hand sinkt, das Strahlen bleibt. Halten 0,4 s | — |
| 6 | MA.a_tot | Die Laternen gehen an, Opa oben schlingt die Jacke zu | `wind`, `shiver`, mood `ruhig` |
| 7 | MA.a_brunnen | DU am Brunnen, winkt ab (Bewegung 2.9) | — |
| 8 | MA.a_tot | Jule kommt ins Bild | — |
| 8.Mit | MA.a_brunnen | Jule mit Leiter auf der Schulter und **zwei Decken** unterm Arm | mood `traurig` leise |
| 9 | MA.a_brunnen | DU guckt die Leiter an, nicht Jule | — |
| 10 | MA.a_brunnen | Jule rückt die viel zu kleine Tasche zurecht | — |
| 11 | MA.a_tot | DU geht rückwärts los | — |
| 12 | MA.a_brunnen | Jule | — |
| 12+0.9 | MA.a_tot | DU geht nach rechts ab. Links steigt Jule klein die Leiter hoch. **Halten 1 s** | `wind` |

### 10 butter (26,5 s, Teil B) · Stimmung `froehlich`, ab Z5 `ruhig`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KU.e2k7 | Opa am Tisch, lacht den Toast an | mood `froehlich` |
| 1.Tisch | KU.e2k1 | Er bietet der Butterdose den besten Platz an | `laugh` leise |
| 2 | KU.e2k8 | Butter von oben, Opas Gesicht als Spiegelung im Messer | — |
| 2.Die | KU.e2k1 | DU und Papa gucken die Butter an. Sie ist gelb. Halten 0,4 s | — |
| 3 | 2D Rückseite | drauf → gelaunt, Welle rückwärts | `swish`, `plopp`, `whoosh2` |
| 4 | KU.e2k4 | Papa vergleicht Vorder- und Rückseite, tippt anerkennend auf hinten | `paper` |
| 5 | TO.t_prof | Jule lehnt am Torpfosten und schläft, die Tasche rutscht | mood `ruhig`, `snore` |
| 5.Drei | TO.t_nah | Ihre Hand auf dem Kasten: **drei** Pflaster nebeneinander | — |
| 6 | TO.t_prof | DU kommt mit der Zeitung aus dem Tor, redet, ohne sie anzusehen | — |
| 6.jeden | 2D Zeitung | Er bügelt die Ecke im Reden glatt | `swish` |
| 7 | TO.t_gegen | Jules Augen gehen auf, ganz weit | — |
| 8 | TO.t_gegen | Jule, vorsichtig | — |
| 9 | TO.t_prof | DU nickt, klemmt die glatte Zeitung unter den Arm | — |
| 9.bisschen | TO.t_prof | **Halten 0,8 s**, beide im Bild, nichts passiert | — |
| 10 | TO.t_gegen | Jule nah, nickt langsam. Hinter ihr geht DU schon los | — |

### 11 stadt (32,8 s, Teil B) · Stimmung `schleich`, ab Z5 `kapelle`, Z10 aus
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KL.e2k5 | Wahlplakate, alle mit demselben Foto | mood `schleich` |
| 1.Diesmal | KL.e2k4 | Zwei Zettelchen, DU schiebt sie weg | `paper` |
| 2 | 2D Zettel | **Zettelbild 2.1** | `click` ×8, `thud` |
| 3 | 2D Kastennah | **Klapp**, Welle | `click`, `flap`, `whoosh` |
| 4 | TO.d_nah | Jule guckt nicht einmal mehr hin | — |
| 5 | FL.spiegel | DU kämmt sich, sehr zufrieden | mood `kapelle` leise |
| 5.Hinter | FL.reihe | Fahrt nach rechts: Mama steht hinter DU | `plopp` |
| 5.Papa | FL.reihe | Dieselbe Fahrt weiter (`k.weg` übernimmt den Endwert): Papa | `plopp` |
| 5.Herr | FL.reihe | Kranz, Leine in der Hand, guckt nach vorn | `plopp` |
| 6 | FL.reihe | Ende der Fahrt: **der Hund**. Halten 0,5 s | — |
| 7 | FL.zurueck | DU dreht sich um | `whoosh` |
| 7.Dreitausend | ST.t_haus | Riesiger Menschenstrom einmal ums Haus, „3000“ kurz | `rumble`, `whoosh2` |
| 7.rennen | ST.t_haus | Kranz als Letzter, der Hund als Allerletzter | `hop` |
| 8 | FL.spiegel | DU guckt wieder in den Spiegel. Hinter ihm: alle, außer Atem. Halten 0,3 s | — |
| 9 | KL.e2k5 | Klasse vollgestopft, alle Arme oben | `applause` |
| 9.Auch | KL.e2k3 | Bäcker, Polizist und Mama auf viel zu kleinen Stühlen, Arme oben | — |
| 10 | KL.e2k2 | DU nah, strahlt nach vorn, hinter ihm nur Bäuche und Jacken, Köpfe abgeschnitten | — |
| 10.kein | KL.e2k6 | Jules Stuhl: leer, sie steht auch hinten. Halten 0,5 s | — |

### 12 rede (38,0 s, Teil B) · Stimmung `gross` leise bis Z3, dann aus, Z11 `traurig`
Wendepunkt der ersten Hälfte. Hier wird nicht gezappelt.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | MA.a_tot | Abendplatz, Lichterkette, Bühne proppenvoll hinter DU | mood `gross` |
| 1.deine | MA.a_rede | DU am Mikrofon, Schärpe, hält einen Stapel Karteikarten | — |
| 1.leerer | MA.a_ueber | Über DUs Schulter: ein leerer Platz mit Brunnen | — |
| 2 | MA.a_brunnen | Bühne von vorn, Köpfe bis zum Turm | — |
| 2.Bühne | MA.a_tot | Die Bretter biegen sich in der Mitte, alle sinken 10 cm | `creak` |
| 3 | MA.a_rede | DU redet, Gesten, Kartenstapel wird kleiner | — |
| 3.Der | MA.a_brunnen | Der steinerne Fisch, spuckt höflich. Halten 0,4 s | `drip`, mood `pause` |
| 4 | MA.a_rede | DU, großzügig | — |
| 4.schreib | MA.a_ueber | Er breitet die Arme zum Brunnen aus | — |
| 5 | MA.a_hinten | Hinter der Menge geht eine Hand hoch | — |
| 5.Drei | MA.a_hinten | Näher: **drei Pflaster** | — |
| 6 | MA.a_hinten | Jule, freundlich, genau wie in 03 | — |
| 6+1.9 | MA.a_rede | DU erstarrt mit offenem Mund. Dreitausend halten den Atem an. **Halten 1 s, völlige Stille** | — |
| 7 | MA.a_rede | Einer hinter ihm prustet | `laugh` |
| 7.Dann | MA.a_tot | Die ganze Bühne lacht, sie federt im Takt | `laugh` ×3 |
| 8 | MA.a_hinten | Jule versucht es weiter, zeigt mit den Händen einen Kasten, hält den Finger hoch | `laugh` |
| 9 | MA.a_rede | DU grinst nach vorn. **Hinter ihm, klein, ihr Finger mit den Pflastern. Er sieht es nicht** | `laugh` |
| 10 | MA.a_tot | DU dreht sich um, die Menge läuft mit | `rumble` |
| 10.Vor | MA.a_ueber | Wieder nur der Brunnen. Halten 0,4 s | `drip` |
| 11 | MA.a_brunnen | Das Mikrofon groß, dahinter DU allein klein im Licht | mood `traurig` |
| 11.Man | MA.a_rede | DU schluckt. **Halten 0,8 s** | `sip` leise, hallend |

### 13 tapete (39,4 s, Teil C) · Stimmung `spannung` leise, Z5 aus, Z6 `schleich`, Z10 `traurig`
Der Fehler. DU ist nicht böse, nur beschämt und taub. Ruhiger schneiden als bisher.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | DH.tot | Druckhaus im letzten Abendlicht, DU mit Schärpe am Schlitz | mood `spannung` |
| 1.Hinter | DH.volk | DU groß, dahinter die Menge bis zur Straßenecke, ganz hinten eine türkise Jacke | — |
| 1.kommt | DH.volk | Jules Mund bewegt sich, das Gemurmel frisst alles | `rumble` leise |
| 2 | DH.duvorn | Unscharf hinten eine Hand mit drei Pflastern über den Köpfen, vorn scharf: DUs Gesicht geht zu. Halten 0,6 s | — |
| 3 | DH.schlitz | Der Stift setzt an, der Zettel liegt an der Wand | `zip` |
| 3.wirklich | 2D Zettel | **Zettelbild 2.1**, die ersten Wörter stehen schon, beim achten rastet es hart ein | `click` ×8, `thud` |
| 4 | DH.duvorn | Acht Finger, Daumen eingeklappt | — |
| 4.Dreitausend | DH.volk | Alle lesen mit. Alle gucken gleichzeitig auf ihre Schuhe | — |
| 4.keiner | DH.duvorn | DU wartet eine Sekunde, ob jemand etwas sagt. Halten 0,5 s | — |
| 5 | DH.schlitz | Der Zettel verschwindet. Die Hand bleibt noch kurz. Halten 0,6 s | `plopp`, dann Stille |
| 6 | KZ.e2b1 | DU im Schlafanzug vor dem Bett, Papa im Schlafanzug hinter ihm | mood `schleich` |
| 7 | KZ.e2b1 | Papa, höflich, flüstert; hinter ihm im Türrahmen gestapelte Gesichter mit Schlafmützen | `creak` |
| 7.Kranz | KZ.e2b1 | Kranz im Schlafanzug, **Hut auf, Leine in der Hand**, winkt dankbar | — |
| 8 | HS.du | Schnitt durchs Haus: DU im Bett an der Außenwand | — |
| 8.Feld | HS.tot | Ganz draußen: links Feld und Mond, rechts Haus an Haus | `wind` leise |
| 8.jeden | HS.zug | Fahrt nach rechts: in jedem Zimmer jemand, alle in deine Richtung | — |
| 9 | HS.zug | Weiter: alle **stehend** neben ihren Betten, Polizist mit Kappe, Brandt mit Pfeife im Mund | `snore` ×2, `whistle` leise im Atemtakt |
| 9.Neben | HS.zug | Ende der Fahrt: der Hund, stehend neben seinem Körbchen. Halten 0,4 s | — |
| 10 | HS.tot | Totale, sehr klein links DU | mood `traurig` |
| 10.guckst | HS.wand | DU von nah, offene Augen, Sternchentapete. **Halten 0,9 s** | — |

### 14 fleck (33,2 s, Teil C) · Stimmung aus bis Z4, Z4 `gemuetlich`, ab Z8 aus
Das leiseste Kapitel. Hier spielt das Fehlen.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TO.d_tot | Haus in der Dämmerung, Rad am Zaun, eine Figur mit Tasche am Kasten, von hinten, klein | `wind` leise |
| 2 | 2D Kastennah | **Klapp**, Welle | `click`, `flap`, `whoosh` |
| 2+1.0 | TO.d_nah | Der Kasten allein. Wo Jule stehen müsste, ist nichts. **Halten 0,8 s** | — |
| 3 | TO.d_nah | Dasselbe Bild. Niemand sagt Au | — |
| 3+0.9 | TO.d_tot | Totale, das Rad steht noch da. Halten 0,9 s | — |
| 4 | KU.e2k7 | Alle sitzen **vor** DU am Tisch, ganz normal. DU dreht sich zur Sicherheit einmal um: nur Wand | mood `gemuetlich`, `sip` |
| 5 | 2D Rückseite | hinter → zu, Welle rückwärts | `swish`, `plopp`, `whoosh2` |
| 5.Es#2 | KU.e2k4 | Papa stutzt, dreht das Blatt, sucht die Fortsetzung. Halten 0,3 s | `paper` |
| 7 | 2D Zeitung | Unten rechts: **glatt** | — |
| 7.Endlich | KU.e2k5 | DU nickt zufrieden. Der Daumen streicht trotzdem darüber, wo nichts ist | — |
| 8 | TO.t_boden | Die Zeitungstasche auf dem Gehweg, Riemen offen | mood `pause` |
| 8.Am | TO.t_prof | Jules Rad am Zaun, **zwei** Schlösser | — |
| 9 | TO.t_boden | Zwischen Tasche und Rad der helle Umriss (2.6), mit Pferdeschwanz. Kamera steht | — |
| 9.bleibt | TO.t_prof | DU steht davor, guckt auf das Pflaster | — |
| 9.abhängt | TO.t_boden | DUs Schuhspitze geht nicht hinein, sie zieht sich zurück. **Halten 0,7 s** | — |
| 10 | KL.e2k1 | Klasse: neben DU ein leerer Stuhl mit hellem Fleck | — |
| 10.Und | 2D Klassenfoto | Klassenfoto, ein heller Umriss neben DU | — |
| 10.gleich | 2D Klassenfoto | Langsam heran, bis nur DU und der Fleck im Bild sind. **Halten 0,8 s** | — |

### 15 polizei (26,4 s, Teil C) · Stimmung aus, `ruhig` ab Z7
Trocken. Der Polizist ist freundlich und völlig nutzlos.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | MA.t_du | DU rennt ans Pult, außer Atem | — |
| 2 | MA.t_platz | Marktplatz, ein kleines Pult vor dem großen Rathaus | — |
| 2.holt | MA.t_poli | Der Polizist zieht ein Formular hervor, legt es exakt gerade | `paper` |
| 3 | MA.t_poli | Stift bereit, Blick aufs Papier | — |
| 4 | MA.t_du | DU | — |
| 4.Also | MA.t_du | DU zeigt am eigenen Ärmel, wo sie aufhört | — |
| 5 | MA.t_poli | Polizist, nächstes Feld. Halten 0,4 s | `click` |
| 6 | 2D Formular | Das Kästchen „Wert“ ist so groß wie ein Fingernagel, DUs Finger liegt daneben und ist größer | — |
| 7 | 2D Formular | Daneben ein zweites Formular, andere Handschrift, dasselbe Kästchen leer | mood `ruhig` |
| 7.Da#3 | MA.t_du | DU guckt lange darauf. Halten 0,6 s | — |
| 8 | MA.t_amt | Polizist stellt sich ganz dicht neben DU, Schulter an Schulter (**er steht zu ihm**) | — |
| 8.Aber | MA.t_poli | Er hält DUs Zeitung hoch, liest | `paper` |
| 8.Bleiben#2 | MA.t_poli | Tippt auf das letzte Wort, bedauert | — |
| 8.Da | MA.t_amt | Er klappt das Pult zu. Hinten geht Kranz vorbei, der Hund zwei Meter dahinter | `metal` |
| 9 | MA.t_du | DU nimmt die Zeitung zurück | — |
| 9.Das | MA.t_du | DU winkt ab (Bewegung 2.9), aber die Hand bleibt auf halbem Weg stehen. Halten 0,8 s | — |

### 16 altpapier (30,6 s, Teil C) · Stimmung `spannung`, Z5 aus, Z9 `ruhig`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | DR.ueberblei | Abends, DU allein an der Theke, neben ihm Platz für eine Person | mood `spannung`, `engine` leise |
| 1.Diesmal | DR.nah | DU tippt sich an die Stirn | — |
| 2 | 2D Zettel | **Zettelbild 2.1**, „am Stück“ doppelt unterstrichen | `click` ×8, `thud` |
| 3 | KZ.e2b6 | Wecker 5:58 | `tick` |
| 3.wach | KZ.cs4 | DU am Fenster, Hände auf dem Fensterbrett | — |
| 3.wartest | TO.d_tot | Der Kasten von draußen, oben DU klein im Fenster | `tock` |
| 4 | ST.d_turm | Turmuhr springt auf sechs | `bell` ×2 |
| 4.Kein | TO.d_nah | Der Kasten. Nichts. Halten 0,4 s | — |
| 5 | KZ.cs4 | DU von hinten, dreht langsam den Kopf nach unten zum Zaun | mood `pause` |
| 5.wer | TO.d_tot | Das Rad mit zwei Schlössern unten am Zaun. Halten 0,6 s | — |
| 6 | DR.tot | DU platzt herein, Hoodie über Schlafanzughose | `door` |
| 6.noch | DR.zwischen | Vierzig Zeitungen auf der Theke, dicke Schnur | — |
| 7+0.2 | DR.nah | DU packt das Bündel | `paper` |
| 8 | DR.blei | Blei brüllt, zeigt auf die Uhr | `engine` |
| 8.Altpapier | DR.tot | DU mit dem Bündel in der Tür, das Bündel sackt ihm auf die Schuhe | `thud` |
| 9 | DR.hocker | Neben der Maschine ein leerer Hocker mit Kissen, eine Kuhle im Kissen | mood `ruhig` |
| 10 | DR.blei | Blei brüllt, aber sein Gesicht ist weich | — |
| 10.Halb | DR.hocker | DU legt die Hand auf die Kuhle, Kamera steht. **Halten 0,8 s** | — |

### 17 voll (37,2 s, Teil C) · Stimmung `schleich`, Z7 aus, Z8 `ruhig`, Z12 `traurig`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | DH.tot | Abend, DU rennt den Gehweg entlang, Zettel in der Hand, Jules Tasche um | mood `schleich` |
| 1.Derselbe | DH.schlitz | Der Zettel mit demselben Satz (gefaltet, nicht lesbar) | — |
| 1.Austragen | DH.tot | DU probiert die Tasche an, sie hängt ihm bis zum Knie | — |
| 2 | DH.schlitz | Er schiebt. Der Zettel verbiegt sich an der Messingklappe | `metal` |
| 3 | DH.schlitz | Blei brüllt durch das leuchtende Fenster daneben, das Glas beschlägt | `glass` leise |
| 3.Ist | DH.tot | DU lehnt die Stirn an die Wand. Halten 0,3 s | `thud` leise |
| 4 | DH.bank | Opa auf der Bank, hat die Kegelkugel dabei, strahlt | — |
| 5 | DH.bank | Opa zeigt acht krumme Finger | — |
| 5.Dreimal | DH.bank | Und noch einmal, und noch einmal. Halten 0,4 s | `click` ×3 |
| 6 | DH.bank | DU setzt sich, schafft ein Lächeln. Halten 0,5 s | — |
| 7 | DH.bank | DU faltet den eigenen Zettel | `paper`; mood `pause` |
| 7.steckst | 2D Tasche | Blick in die Tasche, die Hand sucht Platz | — |
| 8 | 2D Tasche | Ein anderer Zettel, weich, an den Kanten weiß | mood `ruhig` |
| 8.Schönschrift | DH.bank | DU faltet ihn vorsichtig auf | `paper` leise |
| 8.vielen | 2D Zettel | Der alte Zettel, viele Falten, Wörter noch unscharf | — |
| 9 | 2D Zettel | **Zettelbild 2.1** in Schönschrift, ohne Springen: Die Wörter werden scharf, wenn Jule sie sagt | nur `click` sehr leise |
| 9+2.4 | DH.bank | DU liest noch einmal. **Halten 1 s** | — |
| 10 | DH.bank | DU hebt den Kopf | — |
| 11 | DH.duvorn | DU nah, ganz leise. Halten 0,6 s | — |
| 12 | TO.a_prof | Erinnerung aus 03, gleiches Bild, etwas blasser: Jule zeigt auf den Kasten, DU schreibt | mood `traurig` |
| 12.ersten | DH.tot | Totale: DU und Opa auf der Bank, Opa legt ihm die Hand auf den Rücken. **Halten 1 s** | — |

### 18 rueckseite (60,2 s, Teil C) · Stimmung `ruhig`, Z6 `neugierig`, ab Z7 `traurig`, Z12 aus
Die Wendung. Jede Rückblende: Jule **allein**, Tint `#8f9ad8`; nur die Matten sind um sieben Uhr früh, erstes Licht, `#dfe0fa`, leere Straße.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | KN.tot | Dunkle Küche, eine Lampe, DU im Schlafanzug mit einem Stapel | mood `ruhig` |
| 1.siebzehn | KN.tisch | Siebzehn Zeitungen, in Reihen, alle Vorderseiten oben | `paper` ×3 |
| 1.Wegen | KN.du | DU, kleinlaut | — |
| 2 | KN.tisch | Unten rechts überall kleine Falten, „15“ kurz | `click` |
| 2.unten | 2D Zeitung | Eine Ecke nah, zigmal glatt gestrichen, der Knick ist noch da | — |
| 3 | 2D Schulzettel | Der Zettel aus 06, sein Eselsohr | — |
| 3.Dreh | KN.du | DU nah. **Halten 0,8 s** | — |
| 4 | KN.ueber | Über die Schulter: DU dreht die erste geknickte Zeitung um | `paper` |
| 4.Ganz | 2D Rückseite | Rückseite groß, Kamera wandert nach unten | — |
| 4.Berichtigung | 2D Rückseite | aus → leicht, diesmal ohne Welle: nur Bleistift auf Papier | `swish` leise |
| 4.leicht | KN.du | DUs Lippen lesen mit | — |
| 5 | 2D Schulzettel | Schulzettel und Zeitung übereinander: dieselbe Schrift. Halten 0,6 s | — |
| 6 | KN.tisch | Hände drehen Zeitung um Zeitung, der Reihe nach | `paper`; mood `neugierig` |
| 6.Spät | KN.ueber | Dieselbe Bewegung schneller | `paper` ×2 |
| 6.Weg | KN.tisch | Zwei Reihen liegen auf der Rückseite | `paper` ×2 |
| 6.Drauf | 2D Rückseite | gelaunt, in Schönschrift | `paper` |
| 6.Sechzehn | KN.tisch | Sechzehn Rückseiten, „16“ kurz. Halten 0,4 s | — |
| 7 | ST.d_lang | **Rückblende:** Jule auf dem Rad, zwölf blaue Matten schwanken hoch über ihr | mood `traurig`, `squeak` leise |
| 7.Zwölf | K7.busch | Jule legt die letzte Matte gerade, klopft sie glatt | `thud` leise |
| 7.Eine | KL.e2k6 | Das Bild aus 01: Jule gähnt, blauer Fussel am Ärmel | — |
| 7.gähnt | KL.e2k1 | Weiter gefasst als damals: DU daneben guckt aus dem Fenster | — |
| 8 | TO.d_stube | Nacht: Jule schiebt einen Kohlensack durchs Wohnzimmerfenster heraus | `creak` |
| 8.Wohnzimmerfenster | TO.d_stube | Zehn stehen schon draußen. Sie setzt sich kurz darauf, steht wieder auf | `thud` leise |
| 8.Zwei | MA.a_dach | Rathausdach, Sterne: Opa und Jule unter zwei Decken, ihr Kopf an seiner Schulter | `wind` |
| 9 | ST.d_lang | Jule auf dem Rad mit den Matten. Mitten in der Fahrt **bleibt das Bild stehen** (`k.freeze`) | — |
| 9+1.8 | KN.du | DU hört sich selbst zu. **Halten 1 s** | — |
| 10 | KN.tisch | Die letzte Zeitung, glatte Ecke | mood `pause` |
| 10.Vorne | 2D Zeitung | Vorderseite, gelber Kasten mit den acht Wörtern, das sechste steht in der Mitte des Bildes | — |
| 10.Du | KN.ueber | DU zögert, dreht um | `paper` |
| 11 | 2D Rückseite | Bleistift, Schönschrift: das neue Wort „zu“ | `swish` leise |
| 11.zu | KN.du | DU nah | — |
| 12 | DR.hocker | Rückblende: Jule nachts auf dem Hocker, vor sich vierzig Zeitungen | — |
| 12.Satz | DR.hocker | Sie liest die Vorderseite, dann nimmt sie den Bleistift und fängt trotzdem an | `zip` sehr leise |
| 12.Vierzigmal | KN.tot | Küche von weit, DU klein unter der Lampe. **Halten 1,2 s** | — |

### 19 leise (41,3 s, Teil C) · Stimmung aus bis Z2, dann `ruhig`, ab Z9 `spannung` leise
Zum ersten Mal ist die Maschine still. Alle Bewegungen klein.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | DR.tot | Druckerei, nur die Lampe, Maschine läuft aus | `engine` leise |
| 1.vierzig | DR.hocker | Die letzte Zeitung fällt auf den Stapel | `paper` |
| 1.macht | DR.blei | Blei legt den Hebel um. **Stille.** Er rückt die Mütze gerade | `click`, `engine` aus |
| 2 | DR.zwischen | Blei redet leise, DU allein vor der Theke | — |
| 2.Da#2 | DR.ueberblei | DU hört zum ersten Mal wirklich zu | — |
| 2.Hab | DR.blei | Blei, ohne Vorwurf | — |
| 3 | DR.nah | DU | mood `ruhig` |
| 4 | DR.blei | Blei, drei schwarze Finger | — |
| 5 | DR.nah | DU, ohne zu zählen | — |
| 6 | DR.block | Rückseite auf der Theke, Bleis Finger zeigt auf das leere Feld | `paper` |
| 6.alle | DR.zwischen | Daneben der Stapel | — |
| 6.Wort | DR.block | Finger streicht in der Luft ein Wort weg | `swish` leise |
| 6.Und | DR.blei | Blei guckt zur Tasche an DUs Schulter | — |
| 7 | DR.nah | DU | — |
| 8 | DR.blei | Blei blättert am Kalender **ein** Blatt weiter (wie in 02) | `flap` |
| 8.Vorher | DR.ueberblei | DU versteht. Halten 0,6 s | — |
| 9 | 2D Zeitung | Vorderseite, DUs Finger ohne Daumen wandern bis zum sechsten Wort | `click` ×6; mood `spannung` |
| 9.Welches | DR.nah | DU, sofort sicher. Das neue Wort **wird nicht gezeigt**, die Hand verdeckt es | — |
| 10 | DR.hocker | DU sitzt auf Jules Hocker und schreibt, der Stapel wandert | `zip` |
| 10.Ab | DR.hocker | DU schüttelt die Hand aus | — |
| 11 | DR.blei | Blei, leise, hält ihm eine Tasse hin | — |
| 11+0.9 | DR.hocker | DU nimmt den Bleistift in die andere Hand, schreibt krumm weiter. **Halten 0,6 s** | `zip` leise |

### 20 runde (46,5 s, Teil D) · Stimmung `spannung`, Z12 bis 13 aus, Z14 `gross` leise
DU trägt `du14n` und Jules Tasche. Es wird im Lauf des Kapitels langsam heller (Tint von `#aab4e6` nach `#dfe0fa`). Laufrichtung: erste Seite nach rechts, zweite Seite nach links.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | ST.d_drueb | Fast Nacht, DU mit Tasche vor Nummer 1 | mood `spannung` |
| 1.Zwei | ST.d_kasten | DU am Kasten, zwei Hände an der Zeitung, guckt sich nach einer dritten um | `paper` |
| 1.Du | ST.d_kasten | Das Kinn hält die Klappe; auf „Knie“ das Knie, er steht wie ein Storch | `flap`, `squeak` |
| 1.Ab | ST.d_kasten | Nummer 9: die Zähne. Halten 0,3 s | `metal` |
| 2 | ST.d_turm | Turmuhr springt auf zehn vor sechs | `tick` |
| 2.noch | ST.d_lang | DU überquert die Straße, Turm hinten, der Himmel wird hell | `tick` |
| 3 | ST.d_lang | Kranz kommt entgegen | — |
| 4 | ST.d_lang | Kranz ruft nach vorn, die Leine in der Hand. Hinter ihm der Hund | `bark` leise |
| 5 | ST.d_kasten | DU mit Zeitung zwischen den Zähnen, nimmt sie heraus, winkt ihn her | — |
| 6 | ST.d_kasten | Kranz **klappt den Mund zu**, hält zwei Finger davor, nickt verständnisvoll | `click` |
| 6.Und | ST.d_rueck | Er geht mit fest geschlossenem Mund aus dem Bild. **Der Hund dreht sich noch einmal um.** Halten 0,4 s | — |
| 7 | ST.d_kasten | DU ruft hinterher, hört sich selbst zu, Schultern sinken | — |
| 8 | ST.d_renn | Drei Kästen, drei Mal schnell, Nummern 21, 22, 23 | `flap` ×3 |
| 8.Dann | ST.d_kasten | Der Stapel rutscht aus der Tasche und fächert über den Gehweg | `slide_down`, `paper` ×3 |
| 9 | ST.d_kasten | Er kniet zwischen den Zeitungen, „17“ kurz | mood `pause` |
| 9.Noch#2 | ST.d_turm | Turmuhr 5:58 | `tick`, `tock` |
| 10 | ST.d_kasten | DU hält inne, Hand auf den Zeitungen | — |
| 11 | TO.a_prof | Erinnerung aus 03, blass, stehend: Jule am Kasten, der Stapel, unten die 40 | nur Hall der Stimme |
| 11.liegt | ST.d_kasten | DU nah am Boden, Blick wandert zum Stapel | — |
| 12 | ST.d_kasten | Halten | — |
| 13 | 2D Stapel | Der Stapel von der Seite, die unterste mit Bleistift „40“. Halten 0,5 s | — |
| 14 | 2D Stapel | Er zieht sie unten heraus, der Rest sackt zusammen | `swish`; mood `gross` |
| 14.Den | ST.d_rueck | DU richtet sich auf und rennt los, auf uns zu und vorbei | `whoosh` |
| 14.Vorbei | ST.d_renn | Neben DU her nach links, ein leerer Kasten nach dem anderen | `whoosh2` |
| 14.leeren | ST.d_renn | Zweite Hälfte der Fahrt, enger am Gesicht | — |
| 15 | ST.d_turm | Turmuhr sechs. **Zahl 1** | `bell` |

### 21 vierzig (46,9 s, Teil D) · Stimmung `gross` leise bis Z8, dann völlig aus; ab Z10 `ruhig`
Höhepunkt. Der Kasten ist groß, der Rest steht still. Schlag und Zahl immer auf das Zahlwort.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TO.d_prof | DU kommt von rechts angerutscht, Schuhe quietschen | `skid`, mood `gross` leise |
| 1.Euer#2 | TO.d_nah | Der Kasten, dahinter DU. **Zahl 2** | `bell` |
| 2 | 2D Kastennah | Finger unter die Klappe | `creak` |
| 2.beißt | 2D Kastennah | **Schnapp.** Feder zittert | `click`, `metal` |
| 3 | TO.d_nah | DU, genau Jules Au: guckt den Finger an, nicht die Kamera | — |
| 4 | TO.d_nah | **Zahl 3** | `bell` |
| 4.lässt | 2D Kastennah | Der Finger bleibt. Halten 0,4 s | — |
| 5 | 2D Kastennah | Die andere Hand schiebt die Zeitung hinein | `paper` |
| 5.klemmt | 2D Kastennah | Unten an der Ecke hakt sie. **Zahl 4** auf „Vier“ | `squeak`; `bell` |
| 6 | 2D Zählhand | Acht Finger, dann klappt zum ersten Mal **der Daumen** heraus | `click` |
| 6.Jetzt | 2D Kastennah | Der Daumen knickt die Ecke um: ein Eselsohr. **Zahl 5** auf „Fünf“ | `swish`; `bell` |
| 7 | 2D Kastennah | Die Zeitung rutscht durch und fällt. Halten 0,4 s | `flap` |
| 8 | TO.d_tot | **Zahl 6**, groß in der Mitte. Welle läuft durchs Bild | `bell` laut, `whoosh`; mood aus |
| 8+1.0 | TO.d_tot | Nachhall. Haus, Tor, DU am Kasten, sonst nichts. **Halten 0,9 s** | — |
| 9 | 2D Kastennah | Neben DUs Finger unter der Klappe: **drei Pflaster**. Kein Effekt, sie sind einfach da | — |
| 9.Mit | TO.d_nah | Etwas weiter: zwei Hände unter einer Klappe, der Rest der zweiten Person ist noch vom Kasten verdeckt. Halten 0,8 s | — |
| 10 | TO.d_boden | Zwei Schuhe auf dem hellen Fleck, er füllt sich nach oben | mood `ruhig` |
| 10.türkise | TO.d_nah | Kamera wandert hoch: türkise Jacke | — |
| 10.Jule | TO.d_prof | Jule und DU, beide mit einer Hand am Kasten. DU guckt sie an | — |
| 11 | TO.d_nah | Jule zieht den Kopf ein, Augen fest zu | — |
| 11.wartet | TO.d_nah | Halten 0,5 s | — |
| 12 | TO.d_nah | Ein Auge geht auf | — |
| 12.Sie | 2D Kastennah | Ihre Finger unter der Klappe, unversehrt | — |
| 12.Dann | 2D Kastennah | Daneben DUs Finger, eingeklemmt, etwas flach | `tick` |
| 13 | TO.d_prof | Jule guckt DU an, müde, sachlich, sehr froh | — |
| 13+1.5 | TO.d_prof | Beide halten die Klappe. Niemand bewegt sich. **Halten 1,2 s** | — |

### 22 nicht (35,9 s, Teil D) · Stimmung `gemuetlich` leise, Z6 und Z11 bis 13 aus
Fast nur zwei Personen, kleine Bilder. Erste Sonne streift den Zaun (ab hier kein Tint).

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | TO.d_profr | Jule guckt DU an: Hoodie, Schlafanzughose, offene Schuhe | mood `gemuetlich` leise |
| 2 | TO.d_prof | DU | — |
| 3 | TO.d_profr | Jule guckt auf den hellen Fleck unter ihren Schuhen, tritt zur Seite, er ist weg | — |
| 4 | TO.d_prof | DU | — |
| 5 | TO.d_profr | Jule zieht die Stirn kraus | — |
| 6 | TO.d_gegen | DU nah, guckt sie an. **Halten 1 s** | mood `pause` |
| 7 | TO.d_nah | Schlüssel, die Kastentür geht auf, der Finger kommt frei | `click`, `creak` |
| 7.hältst | TO.d_prof | DU hält ihr die Zeitung hin | `paper` |
| 7.Unten | 2D Zeitung | Unten rechts das **Eselsohr** | — |
| 8 | TO.d_profr | Jule guckt die Ecke an, dann DU, dann dreht sie um | `paper` |
| 9 | 2D Rückseite | wirklich → nicht in DUs krummen Druckbuchstaben, Welle rückwärts | `swish`, `plopp`, `whoosh2` |
| 9.nicht#2 | TO.d_gegen | DU wartet | — |
| 10 | TO.d_profr | Jule, Lehrerinnenblick. Halten 0,3 s | — |
| 11 | 2D Zählhand | Ihre Finger, mit drei Pflastern | — |
| 12 | 2D Zählhand | Ein Finger je Wort: eins bis fünf | `click` ×5 |
| 12+2.1 | TO.d_profr | Jule nah, der sechste Finger bleibt auf halbem Weg stehen, sie versteht. (Hände immer als ganze Zählhand zeigen, nie ein einzelner Mittelfinger.) **Halten 0,7 s** | — |
| 13 | TO.d_profr | Jule leise, die letzten Finger | `click` ×3 leise |
| 13+1.6 | TO.d_gegen | DU nah. **Halten 0,8 s** | — |
| 14 | 2D Zählhand | Acht Finger, Daumen eingeklappt | — |
| 15 | TO.d_prof | Jule wühlt in ihrer Tasche | mood `gemuetlich` |
| 15.Tasche | TO.d_nah | Sie klebt das Pflaster auf DUs Finger | `plopp` leise |
| 16 | TO.d_profr | Beide Hände nebeneinander auf dem Kastendach: vier Pflaster. Halten 0,6 s | — |

### 23 bordstein (84,5 s, Teil D) · Stimmung Z1 `spannung` leise bis „halten“, dann aus; ab Z5 `ruhig`; Z16 bis 19 aus; ab Z20 `gemuetlich`
Das Gespräch. Lange Einstellungen erlaubt (bis 4 s), aber die Gesichter bleiben klein im Spiel. DU guckt Jule an, Jule guckt meistens aufs Brötchen.

| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | ST.d_reihe | Eine Flucht grauer Kästen, nacheinander gehen Türen auf | `door` ×3; mood `spannung` leise |
| 1.fehlt | ST.d_kasten | Ein Nachbar im Schlafanzug guckt in den leeren Kasten, dann in die Kamera | `creak` |
| 1.Sechzehn#2 | ST.d_renn | Fahrt an ihnen vorbei: Lockenwickler, Zahnbürste, ein Kind, Brandt mit Pfeife | — |
| 1.stehen | ST.d_reihe | **Alle sechzehn heben gleichzeitig die Klappe an und schweigen.** | `flap` |
| 1+9.6 | ST.d_reihe | **1 Sekunde völlige Stille, nichts bewegt sich** | mood aus, — |
| 2 | TO.d_prof | DU und Jule gucken die Straße hoch | — |
| 3 | TO.d_profr | Jule, sachlich | — |
| 3.schmal | TO.d_tot | Probeweise stellen sich beide nebeneinander, einer steht auf der Straße. Halten 0,3 s | — |
| 4 | ST.d_drueb | Nummer 1: Jules Mutter im Morgenmantel, gleicher Pferdeschwanz, rennt über die Straße | — |
| 4.Sie | TO.d_gegen | Sie hält Jule, sehr fest. Jules Arme hängen erst, dann nicht mehr. **Halten 0,9 s** | — |
| 5 | BA.bord | Sieben Uhr, goldene Sonne, beide auf zwei Riesenbrötchen am Bordstein | mood `ruhig`, `chirp` |
| 5.jeder | BA.bord | Die Brötchen sinken langsam ein | `squeak` leise |
| 6 | BA.du | DU, vorsichtig | — |
| 6.Eine | BA.bordr | Beide. Halten 0,3 s | — |
| 7 | ST.t_lang | Was Jule sieht: die lange Straße hoch | — |
| 7.Und | ST.t_rueck | Und wieder runter. Halten 0,4 s | — |
| 8 | BA.jule | Jule, tief ausatmend. Halten 0,5 s | — |
| 9 | BA.du | DU | — |
| 9.trotzdem | BA.bordr | Jule zupft am Brötchen | — |
| 10 | BA.jule | Jule | — |
| 10.Ich | 2D Kastennah | Rückblende: ihr Finger an der Klappe von Donnerstag, dahinter das Rad | — |
| 10.zweimal | BA.jule | Jule, ernst | `click` ×2 |
| 11 | BA.bordr | Das Rad steht heil daneben, zwei Schlösser. Halten 0,4 s | — |
| 12 | BA.tuete | DUs Hand mit dem weichen Zettel | `paper` leise |
| 13 | BA.du | DU | — |
| 14 | BA.jule | Jule nimmt den Zettel, faltet ihn wieder, ganz automatisch | `paper` leise |
| 14.Deiner | BA.bordr | DU senkt den Kopf. Halten 0,6 s | — |
| 15 | BA.du | DU | — |
| 15.dachte | BA.bord | Er macht mit dem Finger die beißende Klappe nach | — |
| 16 | BA.jule | Jule | mood `pause` |
| 16.nervt | BA.bordr | Sie sagt seinen Satz, ohne Spitze. Halten 0,6 s | — |
| 17 | BA.jule | Jule nah | — |
| 18 | BA.jule | Weiter dieselbe Einstellung, Kamera steht | — |
| 19 | BA.jule | Jule guckt weg | — |
| 19+1.4 | BA.du | DU nah. **Halten 1,3 s, kein Ton** | — |
| 20 | BA.bord | DU zieht ihr den Bleistift vom Ohr | mood `gemuetlich` |
| 20.schreibst | BA.tuete | Die Brötchentüte, seine Hand schreibt | `zip` |
| 20.Kurz | 2D Tüte | Tüte vorn: „Kurz vor sechs schlaf ich.“ in Druckbuchstaben (Requisite, hier erlaubt) | — |
| 21 | BA.tuete | Der Daumen knickt die Ecke unten rechts | `swish` |
| 22 | BA.jule | Jule sieht die Ecke, dreht um | `paper` |
| 23 | 2D Tüte | Tüte hinten, seine Schrift: schlaf → komm, keine Welle | `swish`, `plopp` |
| 23.komm | BA.jule | Jule nah, liest es noch einmal. **Halten 0,8 s** | — |
| 24 | BA.bordr | Sie schüttelt die Tüte | `paper` |
| 25 | BA.tuete | DU bricht nicht ab, er gibt ihr das ganze. Halten 0,8 s | `munch` leise |

### 24 epilog (60,2 s, Teil D) · Stimmung `froehlich`, ab Z4 `gemuetlich`, ab Z8 `ruhig`, Z14 bis Schluss `ende`
| ab | Fahrt | Bild und Spiel | Ton |
|---|---|---|---|
| 1 | 2D Zeitung | Samstagszeitung, gelber Kasten in Opas zittriger Schrift | mood `froehlich`, `paper` |
| 1.Kegelbahn | 2D Zettel | **Zettelbild 2.1** in Opas Schrift (Wörter ab „Die“) | `click` ×8, `thud` |
| 1.offen | MA.k_tuer | Opa schließt feierlich eine Tür auf, die allein auf dem Platz steht | `door` |
| 2 | MA.k_quer | **Keine Wände, kein Dach**, Holzbahn mitten auf dem Marktplatz, Tauben laufen darüber. Halten 0,4 s | `chirp` |
| 3 | MA.k_quer | Jule hält Opa den Bleistift hin, er schüttelt den Kopf | — |
| 3.Also | MA.k_tief | Opa kegelt, die Kugel rollt aus der Bahn und quer über den Platz, er jubelt | `rumble` leise, `crash` fern |
| 3.hinten | 2D Rückseite | Das leere Feld auf der Rückseite, Jules Hand spitzt den Bleistift | `zip` leise |
| 4 | 2D Rückseite | sucht → hat, Welle rückwärts | `swish`, `plopp`, `whoosh2`; mood `gemuetlich` |
| 4.Es#2 | KU.e2k4 | Papa, zufrieden | `sip` |
| 5 | ST.t_lang | Kranz geht nach vorn, der Hund zwei Meter dahinter | — |
| 5.Er | ST.t_lang | Kranz bleibt stehen, dreht sich um. Zum ersten Mal sieht man sein Gesicht und den Hund zugleich | — |
| 5.Hund | ST.t_rueck | Der Hund setzt sich. Halten 0,3 s | `plopp` leise |
| 6 | ST.t_rueck | Kranz hockt vor ihm. **Der Hund guckt zur Seite** | — |
| 7 | ST.t_lang | Kranz fragt DU und Jule. Die Leine hängt aus seiner eigenen Hand. Beide gucken auf die Leine, dann zum Himmel. Halten 0,4 s | — |
| 8 | DR.zwischen | Abends in der Druckerei, DU schiebt den gelben Block zu Jule | mood `ruhig`, `paper` |
| 9 | DR.paar | DU, tritt einen Schritt zurück | — |
| 10 | DR.block | Schönschrift, langsam | `zip` leise |
| 10.Du | DR.paar | DU wartet wirklich, zählt nicht, Hände in den Taschen | — |
| 11 | 2D Zettel | **Zettelbild 2.1** in Jules Schrift | `click` ×8, `thud` |
| 12 | DR.ueberblei | DU, vorsichtig, Blei nickt heftig | — |
| 13 | DR.nah | Jule. Halten 0,4 s | — |
| 14 | TO.d_tot | Dasselbe Bild wie in 04 und 08, aber zwei Personen am Kasten, dein Fenster oben ist leer | mood `ende` |
| 14.hältst | TO.d_nah | DU hält die Klappe, Jule wirft ein, ganz bequem mit zwei Händen | `flap` leise |
| 15 | 2D Kastennah | Klappe sinkt langsam und lautlos. Welle halb durchsichtig | — |
| 15.Dafür | TO.d_nah | Petrol-Ärmel und Türkis-Ärmel kleben aneinander | `squeak` leise |
| 16 | TO.d_prof | Er zieht, sie zieht | `boing` leise |
| 16.Das | TO.d_prof | Der Kasten wackelt, die Ärmel nicht. Halten 0,3 s | — |
| 17 | TO.d_profr | DU guckt sie an | — |
| 18 | TO.d_prof | Jule nimmt den Bleistift vom Ohr | — |
| 18.Tasche | 2D Tasche | Er rutscht ganz nach unten, an Pflaster und Handtuch vorbei | `plopp` leise |
| 19 | TO.d_gegen | Jule winkt ab, genau DUs Bewegung (2.9), DUs Arm wird mitgezogen | — |
| 19+1.4 | TO.d_tot | Beide gehen durchs Morgenlicht die Straße hinunter, im Gleichschritt, Ärmel an Ärmel. Halten, dann `fade` am Bildende | `bell` fern |

---

## 5. Hinweise und Fallen (aus Folge 3 und 4)

**Kamera und Schnitt**
1. Der Plan hat rund 580 Einstellungen, Median etwa 1,75 s. Beim Bauen nicht weiter zerteilen; wo zwei Shots hintereinander dieselbe Fahrt haben, muss sich Größe (`k.cam` bis 1,2), Weganteil oder Person klar ändern, sonst zusammenlegen.
2. Höchstens ein Viertel frontal. Frontal sind hier nur gedacht: `FL.spiegel`, `DH.volk`, `DH.duvorn`, `HS.wand` und die bildfüllenden 2D-Bilder. Alles andere dreht sich um 20 bis 70 Grad weg (`blick` −60, −120 oder `zu` der anderen Person).
3. Etwa zwei Fünftel der Shots stehen (`k.weg(.5)`), in Pointen immer. Sonst `k.weg([u0, u1, 'lin'])`. Bei zwei Shots auf derselben Fahrt läuft der zweite dort weiter, wo der erste aufgehört hat.
4. Der erste Shot jedes Kapitels ist ein harter Schnitt und muss ohne das vorige Bild verständlich sein. `fade` nur am Ende von 24.
5. Kamera nie steiler als 35 Grad von oben, nie unter z .4. Außer mit `gegenwand()` in Innenräumen nicht nach −y schauen.
6. Shot-Anfang: Pose bei t 0 steht schon. Keine Figur springt in den ersten 6 Bildern in ihre Haltung, Bewegungen beginnen frühestens bei .15 s.
7. Wortsuche der Engine nimmt Wortanfänge: „Da“ trifft auch „Daneben“ und „Das“. Im Plan ist das mit `#2`/`#3` schon eingerechnet; im Code `[7, 'Da', 3]` oder genau `'=Da'`.

**Figuren**
8. Abstände: 2,0 bis 2,3 m = nah, 2,8 bis 3,2 m = halbnah (zwei Personen je .65 m neben der Mitte), 4 bis 5 m = ganz, ab 6 m Totale. Schulterblick: vordere Person 1,7 m entfernt und .95 m zur Seite, `weich: 3`.
9. Köpfe sind groß (fast halb so hoch wie der Körper) und rund .75 m breit. Zwei Figuren brauchen mindestens .9 m Abstand, sonst schneiden sich die Köpfe.
10. `arms: 'palm'` verdeckt im Profil das Gesicht. Für „bitte“, „zeigt“, „hält hin“ die eigene Haltung `H.BITTE` nehmen: `{L: [.45, .42, 'palm', 0, 'front', undefined, .75], R: …}`.
11. Arme und Beine mit mindestens .4 s zwischen zwei Haltungen, eine Pose mindestens 1 s, eine Vierteldrehung in .7 bis 1 s. Kein `cheer`, kein `shocked`. Augen zu und müde ist bei Jule der Normalfall, `emo: 'tired'` sparsam verstärken statt neue Gesichter erfinden.
12. `ruhig: true` für alle, `noblink: true` in jeder Halten-Pointe. Wer spricht, bewegt sich etwas mehr als alle anderen.
13. DU ist 1,70 m, Jule 1,56 m, Blei klein und rund (1,55 m), Kranz sehr lang (1,95 m), Hund 35 cm hoch. DU bleibt geschlechtsneutral; in Notizen „er“ steht nur für „DU“, nie so im Bild oder Text.
14. Sitzen: `legs: 'sit'` mit `seat` aus Abschnitt 3; nach jedem Setzen prüfen, ob die Oberschenkel auf der Fläche liegen. Hand am Gegenstand immer aus der Figurenrückgabe (`handL`/`handR`) nehmen, nicht schätzen.
15. Mengen (11, 12, 13): vorn 10 bis 14 echte Figuren `m1` bis `m24`, dahinter ein gemaltes Band `e7_menge`. Feste Verteilung (`H.leute` mit Startzahl), damit niemand zwischen zwei Shots den Platz wechselt.

**Licht und Requisiten**
16. `tint` multipliziert: Es kann nur dunkler machen. Weiß wird zur Tintfarbe. Tabelle 2.11 nehmen, nicht selbst mischen. Figuren bekommen denselben Tint von allein.
17. Requisiten in Weltkoordinaten (`k.prop(name, {welt, s, …})`), 400 Einheiten = 1 m. Klappe, Finger und Zeitung am Kasten im Nahbild nur als **ein** gemeinsames Bild `e7_kastennah`, nie als drei Teile in einer 3D-Fahrt.
18. Der rote Kasten hat im 3D-Modell keine Klappe. Wer `TO.…_nah` zeigt, muss `e7_klappe` setzen, sonst ist der Schlitz offen.
19. Die Leine von Kranz ist in jedem seiner Bilder zu sehen. Der Hund steht nie vor ihm und ist nie an der Leine.
20. Pflasterzahl, Augenringe, Eselsohr ja/nein je Shot gegen Abschnitt 2 prüfen. Das sind die Fehler, die Zuschauer finden.
21. Schrift im Bild vor der Abgabe laut lesen: nur „Zettel“ und „Rückseite“ dürfen gesprochene Wörter zeigen, dazu die Tüte in 23.

**Ton**
22. 0 bis 3 `k.sfx` je Shot, Lautstärke meist .2 bis .5, 1 bis 3 `k.mood` je Kapitel. Nur Namen aus `audio/sfx`. `mood('pause')` steht für „jetzt nichts“. In 14, 21 und 23 sind die Stillen Teil der Geschichte, dort kein Raumrauschen dazutun.
23. „Klapp“ und „Au“ immer gleich mischen; sie sind ein Ritual, und in 14 fehlt die zweite Hälfte.

---

## 6. Fahrten-Befehle

Entwurf (halbe Größe, je Aufruf unter 1 Minute): genau so. Fertig: `--final` anhängen, im Hintergrund starten, je Fahrt etwa 1,5 bis 2 Minuten. Auf einem geteilten Rechner jeden Aufruf mit `flock /tmp/ww-schwer1` oder `flock /tmp/ww-schwer2` davor. Aufrufe **nicht zusammenlegen**: Bei den alten Kulissen hängen Licht, Türen und Umbauten vom Anfang des Fahrtnamens ab (deshalb zum Beispiel `cs4` getrennt von `e2b…`).
Vorher: `mkdir -p build/ep07-zeitung && cp ep07-zeitung/timeline.json build/ep07-zeitung/`.

**Teil A**
```
python3 sets/e7_druckerei.py --view a --fahrt blei,block,fenster,hocker,tot
python3 sets/e7_druckerei.py --view a --fahrt zwischen
python3 sets/e7_druckerei.py --view b --fahrt nah,paar,ueberblei
python3 sets/e7_klasse.py --view a --fahrt fenster,tafel
python3 sets/e7_klasse.py --view b --fahrt busch,fass,oben
python3 sets/e7_strasse.py --view a --fahrt t_tonne,t_tot
python3 sets/e7_strasse.py --view c --fahrt a_drueb,a_lang,a_tot
python3 sets/e7_tor.py --view b --fahrt d_nah,d_tot
python3 sets/e7_tor.py --view c --fahrt a_gegen,a_nah,a_prof
python3 sets/kinderzimmer.py --view b --fahrt e2b4
python3 sets/klasse.py --view b --fahrt e2k1,e2k2,e2k3,e2k6
python3 sets/kueche.py --view a --fahrt e2k1,e2k2,e2k4,e2k5,e2k8
python3 sets/wohnzimmer.py --view a --fahrt woh2,woh4,woh8
```

**Teil B**
```
python3 sets/baeckerei.py --view a --fahrt sc2
python3 sets/baeckerei.py --view b --fahrt cb5,cb6
python3 sets/e7_druckerei.py --view a --fahrt block
python3 sets/e7_flur.py --view a --fahrt reihe,spiegel,zurueck
python3 sets/e7_klasse.py --view a --fahrt tafel,wanne
python3 sets/e7_markt.py --view b --fahrt a_brunnen,a_dach,a_hinten,a_rede,a_tot
python3 sets/e7_markt.py --view b --fahrt a_ueber
python3 sets/e7_strasse.py --view a --fahrt t_ampel,t_garage,t_haus,t_lang
python3 sets/e7_strasse.py --view b --fahrt d_turm
python3 sets/e7_tor.py --view a --fahrt t_gegen,t_nah,t_prof
python3 sets/e7_tor.py --view b --fahrt d_hoch,d_nah,d_tot
python3 sets/klasse.py --view b --fahrt e2k1,e2k2,e2k3,e2k4,e2k5
python3 sets/klasse.py --view b --fahrt e2k6
python3 sets/kueche.py --view a --fahrt e2k1,e2k3,e2k4,e2k7,e2k8
python3 sets/wohnzimmer.py --view a --fahrt e2w1
python3 sets/wohnzimmer.py --view a --fahrt woh2,woh4
```

**Teil C**
```
python3 sets/e7_druckerei.py --view a --fahrt blei,block,hocker,tot,zwischen
python3 sets/e7_druckerei.py --view b --fahrt nah,ueberblei
python3 sets/e7_druckhaus.py --view a --fahrt bank,schlitz,tot
python3 sets/e7_druckhaus.py --view b --fahrt duvorn,volk
python3 sets/e7_hausschnitt.py --view a --fahrt du,tot,wand,zug
python3 sets/e7_klasse.py --view b --fahrt busch
python3 sets/e7_kueche.py --view a --fahrt du,tisch,tot,ueber
python3 sets/e7_markt.py --view a --fahrt t_amt,t_du,t_platz,t_poli
python3 sets/e7_markt.py --view b --fahrt a_dach
python3 sets/e7_strasse.py --view b --fahrt d_lang,d_turm
python3 sets/e7_tor.py --view a --fahrt t_boden,t_prof
python3 sets/e7_tor.py --view b --fahrt d_nah,d_stube,d_tot
python3 sets/e7_tor.py --view c --fahrt a_prof
python3 sets/kinderzimmer.py --view b --fahrt cs4
python3 sets/kinderzimmer.py --view b --fahrt e2b1,e2b6
python3 sets/klasse.py --view b --fahrt e2k1,e2k6
python3 sets/kueche.py --view a --fahrt e2k4,e2k5,e2k7
```

**Teil D**
```
python3 sets/e7_baeckerei.py --view a --fahrt bord,bordr,du,jule,tuete
python3 sets/e7_druckerei.py --view a --fahrt block,zwischen
python3 sets/e7_druckerei.py --view b --fahrt nah,paar,ueberblei
python3 sets/e7_markt.py --view c --fahrt k_quer,k_tief,k_tuer
python3 sets/e7_strasse.py --view a --fahrt t_lang,t_rueck
python3 sets/e7_strasse.py --view b --fahrt d_drueb,d_kasten,d_lang,d_reihe,d_renn
python3 sets/e7_strasse.py --view b --fahrt d_rueck,d_turm
python3 sets/e7_tor.py --view b --fahrt d_boden,d_gegen,d_nah,d_prof,d_profr
python3 sets/e7_tor.py --view b --fahrt d_tot
python3 sets/e7_tor.py --view c --fahrt a_prof
python3 sets/kueche.py --view a --fahrt e2k4
```

**Danach je Kapitel** (Beispiel Kapitel 21)
```
V2=1 node engine/cli.js check ep07-zeitung vierzig
V2=1 node engine/cli.js sheet ep07-zeitung vierzig --n 3 --w 640 --out <zwischenablage>/vierzig.jpg
V2=1 node engine/render.js ep07-zeitung --ch vierzig --crf 20 --audio /ohne-ton.wav --out uebergabe/ep07/vierzig.mp4
```
Fertig ist ein Kapitel erst, wenn `check` ohne Fehler läuft, die Bildzahl mit Abschnitt 1 übereinstimmt und das Video mit 4 Bildern je Sekunde einmal ganz angesehen wurde.
