# Aufnahmeliste `dolmetscherin`

## ZUERST LESEN: Film geht NUR GANZ raus (Ali, 1.1.2027, alle Kanäle)
„Mach mal die langen Videos nicht mehr in kleinen Teilen und Shorts, die bekommen immer wenig Klicks“. Also keine drei Teile, keine Ausschnitte, keine Teil-Texte. Was in Buch und Texten zu Teilen steht, gilt nicht mehr.

## ZUERST LESEN: Neue erste Sätze (31.12.2026, vom Büro bestätigt)
Vor der Aufnahme eintragen in: Buch, diese Liste samt JSON, Untertitel. Zeichenzahl neu zählen. Sonst wird der alte Satz aufgenommen. Grund: Watchtime-Regel 29.
- Bild 2, Samira erzählt. Alt: „Zehn nach drei in der Nacht. Fünf Dolmetscher waren vor mir dran.“
- **Neu: „Fünf Dolmetscher haben ihn nicht verstanden. Ich habe auf seinen Mund gesehen.“** Etwas länger, an Bild 2 prüfen.

**Noch nichts aufgenommen, nichts erzeugt, keine Credits ausgegeben. Erst nach der ausdrücklichen Freigabe.** Maschinenlesbar in `dolmetscherin-aufnahme.json`.

## Stimmen (Vorschlag, nur nach der Beschreibung ausgesucht, noch nicht angehört)
Alle sechs Stimmen in der Tabelle kommen auf keinem der hier geladenen Film-Branches und nicht in `besetzung.json` vor.

| Rolle | Stimme | voice_id | Warum | Ersatz |
|---|---|---|---|---|
| Samira, auch Erzählung | **Annabell - Clear, warm female** | `NgJT2MH21QwkYX8nxGmP` | jung, klar, warm, ruhig, setzt gute Pausen | Clara West `p3PXBllUMbQE3CpehWbA` (reifer, wie im Dokumentarfilm) |
| Reuter | **Helmut - Distinctive and Authentic** | `5KvpaGteYkNayiswuX2h` | tief, rau, ehrlich, unverwechselbar | Alexander `A4Yn8VXRxdefW577r0SK` (jünger, glatter) |
| Martin | **Finn - Friendly Conversational Voice** | `1J0wWp4zPQIvsK7Xwh34` | warm, natürlich, klingt wie ein echter Mensch | Benni `phYFnUf42IOdIU4OIa1X` (lockerer) |

Zuerst die kostenlosen Hörproben anhören. **Helmut** ist als „alt“ eingeordnet: Klingt er älter als Mitte 50, Alexander nehmen. **Annabell** muss auch schreien können, das zeigt erst Stück 1.

## Reihenfolge, alles in einem Zug
Modell `eleven_v4`, ein neuer Flow `dolmetscherin`, jedes Stück **einmal** (`generations_count: 1`). Regieangaben in eckigen Klammern bleiben stehen. Zusammen **3590 Zeichen** Sprache, Grenze 3600.
1. **Samira in die Kamera** zuerst, dann **Martin schreit**. Klingt eins davon nicht echt: **anhalten und melden**.
2. Die übrigen 8 Stücke in dieser Reihenfolge. Die Leerzeilen zwischen den Zeilen lassen, dort wird geschnitten.
3. Geräusche: **keine neuen**, alles kommt aus der Sammlung.
4. Sofort herunterladen und sichern, Wort für Wort gegen das Buch prüfen, Lautzeiten messen, `film/stimme/dolmetscherin.json` schreiben. Klangdateien nie ins öffentliche Repo. Schnitt, Lippen und Untertitel richten sich danach. Teile danach neu messen, nichts strecken.

**Nicht aufnehmen:** die stummen Lippensätze und den Satz aus Bild 97. Den sagt niemand, er steht nur unten.

**Die fremde Stimme** wird aus den fertigen Aufnahmen von Martin (später Reuter) gebaut: rückwärts, tiefer, gedämpft, dazu leises Flüstern. Sie darf nach keiner echten Sprache klingen. Vor dem Mischen eine Probe von 5 Sekunden an den Horror-Chat.

## 1. Sprache

### `dolmetscherin-kamera` · Annabell - Clear, warm female · 11 Zeilen, 518 Zeichen
Samira redet direkt mit uns: nah, müde, trocken, in den letzten Zeilen echte Panik. Der Satz mit „neben mir“ in Bild 67 wird **nicht** betont. Das ist die wichtigste Aufnahme des Films.

| Zeile | Bild | Text |
|---|---|---|
| Z12 | 11 | [calm] Ich tippe das mit, für alle, die nicht hören. |
| Z13 | 11 | [clearly] Fehlt unten ein Satz, ist das Absicht. |
| Z59 | 67 | [quieter] Wer den Satz nachspricht, neben dem sitzt er. Such ihn nicht neben mir. |
| Z75 | 91 | [exhausted] Jeder Satz hier hat ihn näher geholt. Das war es mir wert. |
| Z76 | 92 | [urgent] Wenn du den Satz irgendwo siehst: Lies ihn nicht. |
| Z77 | 93 | [puzzled] Da fehlt ein Wort. |
| Z78 | 94 | [whispers] Das schreibe ich nicht. |
| Z79 | 95 | [breathless] Er hat geübt. |
| Z80 | 96 | [screaming] Schau nicht nach unten! |
| Z81 | 98 | [barely audible] Ich sehe ihn nicht mehr. |
| Z82 | 99 | [whispers] Siehst du ihn? |

### `dolmetscherin-martin-schreit` · Finn - Friendly Conversational Voice · 3 Zeilen, 140 Zeichen
Martin schreit und fleht. Bild 53 klingt später wie vom Aufnahmegerät, der Mensch muss trotzdem zu hören sein.

| Zeile | Bild | Text |
|---|---|---|
| Z46 | 53 | [screaming, on tape] Er sitzt neben mir! |
| Z57 | 64 | [horrified] Er darf nicht reden! |
| Z68 | 81 | [shouting] Übersetzen Sie das nicht! Sonst sitzt er neben Ihnen! |

### `dolmetscherin-erz` · Annabell - Clear, warm female · 11 Zeilen, 597 Zeichen
Samira erzählt, nah und ruhig. Kein Märchenton, keine Trailerstimme.

| Zeile | Bild | Text |
|---|---|---|
| Z1 | 2 | Zehn nach drei in der Nacht. Fünf Dolmetscher waren vor mir dran. |
| Z25 | 22 | Sein Mund war zu. Und es redete weiter. |
| Z28 | 25 | Dann sagte er mir etwas, ganz ohne Stimme. |
| Z31 | 29 | Das war gelogen. Ich hatte Angst, dass es mir zuhört. |
| Z33 | 31 | Er hatte mir einen Satz gesagt. Genau den habe ich weggelassen. |
| Z34 | 33 | Ein Mann spricht Deutsch, und alle hören eine fremde Sprache. Nur ich lese seine Lippen. |
| Z38 | 37 | Sehen kann ihn nur der, neben dem er sitzt. |
| Z49 | 55 | Solange er die Taste drückt, hört er uns nicht. |
| Z61 | 73 | Jetzt klang er genauso. |
| Z72 | 86 | Ich habe den Mund gehalten. Diesmal war es richtig. |
| Z74 | 89 | Und dann liest es jemand. Ich hatte geschwiegen. Also rede ich. |

### `dolmetscherin-samira-1` · Annabell - Clear, warm female · 12 Zeilen, 486 Zeichen
Dieselbe Stimme im Raum. Beim Mitlesen etwas gleichmäßiger, sonst ganz normal.

| Zeile | Bild | Text |
|---|---|---|
| Z3 | 4 | Ich dolmetsche für Gehörlose. Ich lese Lippen. |
| Z6 | 8 | [slowly] Das passt nicht. |
| Z8 | 8 | Der Ton. Sein Mund sagt etwas anderes. |
| Z9 | 9 | [certain] Herr Reuter, der Mann spricht Deutsch. |
| Z11 | 10 | Hören Sie nicht hin. Sehen Sie hin. |
| Z14 | 12 | [reading along] Ich habe seit drei Nächten nicht geschlafen. |
| Z16 | 12 | Er. Beim Dolmetschen sage ich „ich“ und meine ihn. |
| Z17 | 13 | [reading along] Ich schreie, weil er lauter ist. |
| Z22 | 17 | [quietly] Das war er nicht. |
| Z23 | 18 | Wer sitzt da, Herr Reuter? |
| Z27 | 24 | [shaken] Er hat gar nichts gesagt. |
| Z30 | 28 | [too fast] Er ist nur müde. |

### `dolmetscherin-samira-2` · Annabell - Clear, warm female · 13 Zeilen, 510 Zeichen
Dieselbe Stimme im Raum. Beim Mitlesen etwas gleichmäßiger, sonst ganz normal.

| Zeile | Bild | Text |
|---|---|---|
| Z35 | 35 | [whispers] Der ist warm. |
| Z36 | 36 | Da sitzt einer. Und er redet über Sie drüber. |
| Z37 | 37 | Ich sehe da niemanden. |
| Z39 | 45 | Jedes laute Wort holt ihn näher. |
| Z40 | 46 | [quietly] Und wenn er am Ohr ist? |
| Z41 | 47 | [barely] Dann redet nur noch er. |
| Z42 | 49 | [reading] Auf der Aufnahme hört man nur Sie. Ihn nicht. |
| Z43 | 50 | [horrified] Darum sollte er sie löschen! Wer Ihnen nachspricht, neben dem sitzt er. |
| Z44 | 51 | [shouting] Herr Reuter! Ausschalten! |
| Z48 | 55 | [shouting] Sagen Sie es nicht nach! |
| Z53 | 59 | Ich höre Sie. |
| Z54 | 60 | [slowly] Herr Reuter? |
| Z58 | 65 | [quietly] Das war mein Satz. Den ich nicht gesagt habe. |

### `dolmetscherin-samira-3` · Annabell - Clear, warm female · 6 Zeilen, 258 Zeichen
Dieselbe Stimme im Raum. Beim Mitlesen etwas gleichmäßiger, sonst ganz normal.

| Zeile | Bild | Text |
|---|---|---|
| Z60 | 68 | [loud, clear] Mund zu! Kein Wort! |
| Z62 | 74 | [urgent] Wie haben Sie ihn bekommen? |
| Z66 | 79 | Herr Reuter, ich lese Sie. Ich spreche für Sie. |
| Z67 | 80 | [reading along, softly] Ich habe zwei Töchter. |
| Z69 | 82 | [calm] Ich habe heute schon einen Satz weggelassen. |
| Z70 | 83 | [clear, steady] Er sitzt neben mir. |

### `dolmetscherin-reuter-1` · Helmut - Distinctive and Authentic · 14 Zeilen, 423 Zeichen
Tief, knapp, müde. Ab Bild 63 echte Angst. Bild 56 bekommt Sprechanlagen-Klang, Bild 53 Aufnahme-Klang.

| Zeile | Bild | Text |
|---|---|---|
| Z2 | 3 | [tired] Er redet so seit Mitternacht. Keiner kennt die Sprache. |
| Z4 | 4 | Sie sind die Letzte auf meiner Liste. |
| Z5 | 5 | Keine Papiere, kein Handy, kein Name. |
| Z7 | 8 | Was passt nicht? |
| Z10 | 10 | [annoyed] Das ist doch kein Deutsch! |
| Z15 | 12 | Sie? |
| Z18 | 13 | Wer, er? |
| Z19 | 14 | Schreiben? Nur Striche. |
| Z20 | 15 | Darauf zeigt er schon die ganze Nacht. |
| Z21 | 17 | [sharp] Füße still halten. |
| Z24 | 18 | Keiner. Das sehen Sie doch. |
| Z26 | 24 | [loud] Schluss jetzt! Was hat er gesagt? |
| Z29 | 28 | Und? |
| Z32 | 30 | Dann höre ich mir das jetzt selbst an. |

### `dolmetscherin-reuter-2` · Helmut - Distinctive and Authentic · 5 Zeilen, 262 Zeichen
Tief, knapp, müde. Ab Bild 63 echte Angst. Bild 56 bekommt Sprechanlagen-Klang, Bild 53 Aufnahme-Klang.

| Zeile | Bild | Text |
|---|---|---|
| Z45 | 53 | [on tape] War noch jemand bei Ihnen? |
| Z47 | 54 | [stunned] Frau Rahal, Sie hatten recht. Das ist Deutsch. |
| Z50 | 56 | [calm] Ich frage, ob noch jemand da war. Er sagt: Er sitzt neben mir. |
| Z55 | 63 | [whispering, terrified] Frau Rahal? Hier sitzt einer. |
| Z56 | 64 | [panicking] Wer sind Sie? Gehen Sie weg! |

### `dolmetscherin-reuter-3` · Helmut - Distinctive and Authentic · 2 Zeilen, 99 Zeichen
Tief, knapp, müde. Ab Bild 63 echte Angst. Bild 56 bekommt Sprechanlagen-Klang, Bild 53 Aufnahme-Klang.

| Zeile | Bild | Text |
|---|---|---|
| Z71 | 84 | [gasping] Ist er weg? |
| Z73 | 88 | [hoarse] Die Aufnahme ist schon beim Schreibdienst. Die tippen es gerade ab. |

### `dolmetscherin-martin` · Finn - Friendly Conversational Voice · 5 Zeilen, 297 Zeichen
Weich, heiser, erschöpft. Ein ganz normaler, netter Mensch.

| Zeile | Bild | Text |
|---|---|---|
| Z51 | 58 | [amazed] Er ist weg. |
| Z52 | 59 | [crying with relief] Ich heiße Martin Vogt. Ich fahre Bus. In Kassel. |
| Z63 | 74 | [low, fast] Eine Frau am Bahnsteig. Sie hielt mir ihr Handy hin. Da stand der Satz. |
| Z64 | 75 | [quietly] Ich habe ihn nur gelesen. Wer liest, sagt es im Kopf. |
| Z65 | 76 | Ich wollte das keinem antun. Darum habe ich geschrien. |

## 2. Geräusche aus der Sammlung, kostet nichts
Vor der Mischung nachsehen, ob jede Datei wirklich da ist. In welchem Bild was klingt, steht im Buch in der Tonspalte.

| Wofür | Name |
|---|---|
| Das Gerede (fremde Stimme) | fertige Aufnahmen von Martin und Reuter, rückwärts, tiefer, gedämpft, dazu ganz leise `fluestern_1` bis `_4` |
| Neonröhre, Licht aus und an | `neonroehre`, `stromausfall_1`, `lichtschalter_1` bis `_4` |
| Wanduhr | `wanduhr`, `uhr tickt` |
| Stuhl kratzt, schlägt an, rückt | `stuhl_1` bis `_4`, `stuhl_ruecken_1`, `platte schieben` |
| Polster knarrt | `Stuhl knarrt`, `Stuhl knarrt 2`, `Bürostuhl lehnt zurück` |
| Drehstuhl rollt | `stuhl rollt` |
| Tisch kracht | `faust_tuer_1` bis `_3` mit `Wuchtiger Schlag` |
| Türen, Klinken | `stahltuer_1` bis `_4`, `klinke_1` bis `_4`, `tuer_zu` |
| Schritte, Rennen auf Stein | `schritte_flur`, `schritt_stein_1` bis `_4` einzeln, `film/schritte.py` |
| Stift fällt, rollt | `ablegen weich`, `stift kullert` |
| Papier | `papier`, `papier leicht` |
| Gerät, Taste, Stecker, Sprechanlage | `taste_rekorder_1`, `kassettentaste_1` bis `_4`, `sprechanlage_1`, `funk_1` bis `_4` |
| Kaffeemaschine tropft, Tasse | `Wassertropfen`, `tasse ab` |
| Tippen, einzelne Anschläge | `tippen tastatur`, `taste klick` |
| Schläge gegen Glas | `hand nasses blech`, `faust_tuer_4` leise |
| Automat brummt, Dosen klappern | `kuehlschrank brummt`, `geschirr bebt`, `metal` |
| Körper prallt, rutscht | `koerper_faellt_1`, `_2`, `_4` |
| Schneeregen im Hof | `Regen draußen`, `regen_fenster` |
| Nasses Einatmen am Ohr | `einatmen_nass_1` |
| Zähne ticken, schnappen | `zaehneklappern` einzelne Schläge, `zaehne schnappen`, `maul_schnappen_1` |
| Knie krachen beim Aufstehen | `knochen_brechen_1` und `_2`, `kiefer krachen` |
| Atem, Erschrecken, Schluchzen | `atem_frau`, `atem_mann`, `keuchen_mann`, `einatmen schreck frau`, `Mann erschrickt`, `Mann Schluchzer` |
| Herz | `herzrasen_handy`, `herzschlag_handy` |
| Schreck | `schreck_schlag_1` und `_2`, `schrei_verzerrt_1` und `_2`, `geigen_reissen_1` und `_2` |
| Letzter Schrei | `mann_schreit_1` stark tiefer, `viele_muender_schrei_1`, `schrei_verzerrt_2` |
| Spannung | `spannung_teppich_1` und `_2`, `geigen_steigen_1` und `_2`, `drone_dunkel`, `Anstieg vor dem Schlag` |
