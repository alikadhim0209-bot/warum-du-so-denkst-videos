# Aufnahmeliste `zahnarzt`

## ZUERST LESEN: Film geht NUR GANZ raus (Ali, 1.1.2027, alle Kanäle)
„Mach mal die langen Videos nicht mehr in kleinen Teilen und Shorts, die bekommen immer wenig Klicks“. Also keine drei Teile, keine Ausschnitte, keine Teil-Texte. Was in Buch und Texten zu Teilen steht, gilt nicht mehr.

## ZUERST LESEN: Neue erste Sätze (31.12.2026, vom Büro bestätigt)
Vor der Aufnahme eintragen in: Buch, diese Liste samt JSON, Untertitel. Zeichenzahl neu zählen. Sonst wird der alte Satz aufgenommen. Grund: Watchtime-Regel 29.
- Bild 3, Jonas erzählt. Alt: „Sonntag, acht Minuten vor Mitternacht.“ **Neu: „Ein Mensch hat zweiunddreißig Zähne.“**
- Bild 4, Jonas erzählt. Alt: „Ein Mensch hat zweiunddreißig Zähne. Bei mir ist da noch einer.“ **Neu: „Bei mir ist da noch einer. Aber die Zahl sagt er nicht.“**

**Noch nichts aufgenommen, nichts erzeugt, keine Credits ausgegeben. Erst nach der ausdrücklichen Freigabe.** Maschinenlesbar in `zahnarzt-aufnahme.json`.

## Stimmen (Vorschlag, nur nach der Beschreibung ausgesucht, noch nicht angehört)
Keine davon steht in `besetzung.json`, keine ist für `plakat` vorgesehen.

| Rolle | Stimme | voice_id | Warum | Ersatz |
|---|---|---|---|---|
| Jonas, Erzählung und Zählen | **Paul - Friendly but Confident** | `95KdOEhYVFqJAU4IIlRK` | jung, warm, spontan, klingt wie ein echter Mensch und nicht wie ein Sprecher | Jakob `1DwTnatVV6DjV1wDcwUd` (klarer, gut für Spannung) |
| Der falsche Zahnarzt, das Ding | **Lucian – Velvet Voice** | `UHf453EvLVOvTUulToi3` | mittleres Alter, weich, eher tief, kann Figuren und feine Wechsel | Timothy Twilight `fNQuGwgi0iD0nacRyExh` (noch sanfter) |
| Dr. Ilmrath am Telefon | **Irene wise and confident** | `6BJSwM3QRbAChpMT6OLF` | ältere Frau, ruhig, klare Autorität | Kathy Calm `9VojQrRhoFFUbqyNRsxF` |

Zuerst die kostenlosen Hörproben anhören. Paul spricht laut Beschreibung eher schnell: Klingt das Zählen gehetzt, Jakob nehmen.

## Reihenfolge, alles in einem Zug
Modell `eleven_v4`, ein neuer Flow `zahnarzt`, jedes Stück **einmal** (`generations_count: 1`). Regieangaben in eckigen Klammern bleiben stehen. Zusammen rund **3468 Zeichen** Sprache.
1. **Korrektur** zuerst, dann **Zählen**. Klingt eins davon nicht echt: **anhalten und melden**.
2. Die übrigen 9 Sprechstücke in dieser Reihenfolge. Die Leerzeilen zwischen den Zeilen lassen, dort wird geschnitten.
3. Die 8 Geräusche. Alles andere kommt aus der Sammlung. Die Schreie am Ende kommen ebenfalls aus der Sammlung.
4. Sofort herunterladen und sichern, Wort für Wort gegen das Buch prüfen, Lautzeiten messen, `film/stimme/zahnarzt.json` schreiben. Schnitt, Lippen und Untertitel richten sich danach. Teile danach neu messen, nichts strecken.

## 1. Sprache

### `zahnarzt-arzt-korrektur` · Lucian – Velvet Voice · 3 Zeilen, 69 Zeichen
Nur beim Verbessern: scharf und blitzschnell, er kann nicht anders. Bild 23, 77 und 89.

| Zeile | Bild | Text |
|---|---|---|
| Z23 | 23 | [instantly] Dreißig. |
| Z66 | 77 | [instantly] Zwölf. |
| Z78 | 89 | [instantly] Dreiunddreißig. |

### `zahnarzt-jonas-zaehlt` · Paul - Friendly but Confident · 13 Zeilen, 470 Zeichen
Das Zählen: leer, freundlich, ohne Gefühl, gleichmäßig wie eine Uhr. Zwischen zwei Zahlen eine kleine Pause zum Schneiden. Das ist die wichtigste Aufnahme des Films.

| Zeile | Bild | Text |
|---|---|---|
| Z59 | 72 | [flat] Vier. |
| Z61 | 74 | [flat] Fünf. Sechs. Sieben. |
| Z62 | 75 | [flat] Acht. Neun. |
| Z64 | 76 | [flat] Zehn. Elf. |
| Z65 | 77 | [flat] Dreizehn. |
| Z68 | 79 | [flat] Dreizehn. Vierzehn. Fünfzehn. |
| Z70 | 80 | [flat] Sechzehn. Siebzehn. |
| Z71 | 81 | [flat] Achtzehn. Neunzehn. Zwanzig. |
| Z73 | 83 | [flat] Einundzwanzig. Zweiundzwanzig. Dreiundzwanzig. |
| Z74 | 85 | [flat, faster] Vierundzwanzig. Fünfundzwanzig. Sechsundzwanzig. |
| Z75 | 86 | [flat, faster] Siebenundzwanzig. Achtundzwanzig. Neunundzwanzig. |
| Z76 | 87 | [flat, fast] Dreißig. Einunddreißig. Zweiunddreißig. |
| Z77 | 88 | [straining] Vierunddreißig. |

### `zahnarzt-erz` · Paul - Friendly but Confident · 15 Zeilen, 866 Zeichen
Jonas erzählt, nah und ruhig, kurz nach der Nacht. Kein Märchenton, keine Trailerstimme.

| Zeile | Bild | Text |
|---|---|---|
| Z2 | 3 | Sonntag, acht Minuten vor Mitternacht. |
| Z3 | 4 | Ein Mensch hat zweiunddreißig Zähne. Bei mir ist da noch einer. |
| Z8 | 8 | Ich hatte Zahnschmerzen, und nur hier brannte noch Licht. |
| Z20 | 21 | Falls du mitzählst: bitte leise. |
| Z33 | 38 | Er ist kein Arzt. Und in meinem Kiefer sitzt ein Zahn, der nicht mir gehört. |
| Z38 | 45 | Der Kittel ist geliehen. Er putzt hier. |
| Z39 | 48 | Der nächste Zettel hat dieselbe Nummer wie meiner. |
| Z40 | 50 | Durch die Tür hat er nach meiner Nummer gefragt. Ich habe sie laut gesagt. |
| Z60 | 73 | Wer die Zahl dreimal sagt, ist verloren. Zweimal habe ich sie gesagt. Und jetzt zählt mein Mund von allein. |
| Z63 | 76 | Ich rufe die Polizei. Aber aus meinem Mund kommen nur Zahlen. |
| Z67 | 78 | Aufhören kann ich nicht. Aber verzählen kann ich mich. |
| Z80 | 96 | Bei mir ist wieder alles vollzählig. Gezählt habe ich nur im Kopf. |
| Z82 | 102 | Er ist durch. Jetzt hat er einen eigenen Mund. Und der sucht den Nächsten, der laut zählt. |
| Z84 | 104 | Ich habe nichts gesagt. |
| Z85 | 105 | Aber du. |

### `zahnarzt-jonas-1` · Paul - Friendly but Confident · 13 Zeilen, 416 Zeichen
Dieselbe Stimme im Moment: erst höflich, dann wach, dann Angst.

| Zeile | Bild | Text |
|---|---|---|
| Z4 | 5 | [uneasy] Was ist? Warum hören Sie auf? |
| Z6 | 7 | Warum schließen Sie ab? |
| Z9 | 9 | Komisch. Seit ich hier liege, tut nichts mehr weh. |
| Z11 | 11 | Wie bitte? |
| Z13 | 13 | [shocked] Der hat sich bewegt! |
| Z16 | 17 | Und wem gehört der? |
| Z18 | 18 | Sagen Sie mir doch einfach, wie viele. |
| Z21 | 21 | [hesitant] Eins. Zwei. Drei. |
| Z22 | 23 | Achtundzwanzig. Neunundzwanzig. Einunddreißig. |
| Z25 | 25 | Dreißig. Einunddreißig. Zweiunddreißig. |
| Z26 | 26 | [hesitant] Dreiunddreißig. |
| Z28 | 30 | [scared] Zweimal was? |
| Z31 | 36 | [whispers] Wer sind Sie? |

### `zahnarzt-jonas-2` · Paul - Friendly but Confident · 8 Zeilen, 245 Zeichen
Dieselbe Stimme im Moment: erst höflich, dann wach, dann Angst.

| Zeile | Bild | Text |
|---|---|---|
| Z37 | 44 | [shouting] Hallo! Ist da jemand? |
| Z41 | 51 | [whispers] Und dann hatte ich ihn. |
| Z43 | 60 | [whispers] Was ist das für ein Zahn? |
| Z47 | 63 | Und warum ich? |
| Z51 | 66 | [angry] Und jetzt soll ich das machen? |
| Z54 | 68 | [firmly] Ich sage die Zahl nie wieder. |
| Z56 | 70 | [flat] Eins. |
| Z58 | 71 | [muffled, flat] Zwei. Drei. |

### `zahnarzt-jonas-3` · Paul - Friendly but Confident · 1 Zeilen, 26 Zeichen
Dieselbe Stimme im Moment: erst höflich, dann wach, dann Angst.

| Zeile | Bild | Text |
|---|---|---|
| Z79 | 90 | [quietly] Das war dreimal. |

### `zahnarzt-arzt-1` · Lucian – Velvet Voice · 13 Zeilen, 459 Zeichen
Weich, leise, höflich, erschöpft. Nie böse, nie laut.

| Zeile | Bild | Text |
|---|---|---|
| Z1 | 2 | Einunddreißig. Zweiunddreißig. |
| Z5 | 6 | [softly] Da ist einer zu viel. |
| Z7 | 7 | [friendly] Damit uns keiner stört. |
| Z10 | 10 | [amazed] Mir auch nicht. |
| Z12 | 11 | Fühlen Sie mal ganz hinten. Mit der Zunge. |
| Z14 | 13 | [relieved] Dann ist er es. |
| Z15 | 14 | Zweiunddreißig gehören Ihnen. Der da nicht. |
| Z17 | 18 | Zählen Sie selbst nach. Laut. |
| Z19 | 19 | [evasive] Das sage ich nicht gern. |
| Z24 | 24 | [embarrassed] Verzeihung. Ich höre jeden Fehler. |
| Z27 | 28 | [relieved] Das war zweimal. |
| Z29 | 30 | [gently] Einmal fehlt noch. |
| Z32 | 36 | [friendly] Zählen Sie noch einmal. Bitte. |

### `zahnarzt-arzt-2` · Lucian – Velvet Voice · 14 Zeilen, 700 Zeichen
Weich, leise, höflich, erschöpft. Nie böse, nie laut.

| Zeile | Bild | Text |
|---|---|---|
| Z34 | 39 | [pleading] Nur noch einmal. Dann dürfen Sie gehen. |
| Z35 | 41 | Den Schlüssel habe ich. |
| Z36 | 42 | [calling] Da geht es nur ins Wartezimmer. |
| Z42 | 59 | [soothing] Keine Angst. Er probiert nur, ob er schon durchpasst. |
| Z44 | 60 | [quietly] Der erste. Von jemand anderem. |
| Z45 | 61 | Wer neben ihm die Zahl sagt, zu dem kommt er. |
| Z46 | 62 | [slowly] Einmal, und er kommt. Zweimal, und er zählt mit. Dreimal, und er ist durch. |
| Z48 | 63 | Sie haben geklingelt. |
| Z49 | 64 | [tired] Neunzehn Jahre hatte ich ihn. Zweimal habe ich die Zahl gesagt. |
| Z50 | 65 | [exhausted] Jede Nacht zählt er. Und vor der letzten Zahl halte ich mir den Mund zu. |
| Z52 | 66 | [softly] Nein. Sie bringen es zu Ende. |
| Z53 | 67 | Solange er nicht durch ist, kann er zu mir zurück. |
| Z55 | 68 | [sadly] Das habe ich auch gedacht. |
| Z57 | 70 | [whispers] Jetzt fängt er an. |

### `zahnarzt-arzt-3` · Lucian – Velvet Voice · 2 Zeilen, 62 Zeichen
Weich, leise, höflich, erschöpft. Nie böse, nie laut.

| Zeile | Bild | Text |
|---|---|---|
| Z69 | 80 | [gently] Hände weg vom Mund. |
| Z72 | 82 | [whispers] Gleich ist es vorbei. |

### `zahnarzt-ding` · Lucian – Velvet Voice · 2 Zeilen, 75 Zeichen
Dieselbe Stimme wie der Arzt, langsam und leer. Wird in der Mischung viel tiefer und nasser gelegt.

| Zeile | Bild | Text |
|---|---|---|
| Z81 | 97 | [deep, slow] Eins. Zwei. Drei. |
| Z83 | 103 | [deep, slow] Einunddreißig. Zweiunddreißig. |

### `zahnarzt-telefon` · Irene wise and confident · 1 Zeilen, 80 Zeichen
Sachlich, ruhig. Bekommt Telefonklang.

| Zeile | Bild | Text |
|---|---|---|
| Z30 | 33 | [calm] Hier ist Doktor Ilmrath. Sie hatten angerufen? Meine Praxis ist heute zu. |

## 2. Neue Geräusche (`eleven_text_to_sound_v3`, je einmal)
| Datei | Wo | s | Eingabe |
|---|---|---|---|
| `zahn_klack` | Bild 12, 16, 20, 22, 27, 54, 57, 62, 69, 77, 81 bis 84, 86, 90, 91, 97, 98, 101 | 1 | `One single dry hard click of a tooth hitting a tooth, extremely close, as if inside the listener's own skull, bone conduction, very short, no reverb, no music, no voices` |
| `zaehne_schnappen` | Bild 53, 106 | 1.2 | `Jaws full of teeth snapping shut once, brutal hard bite, wet and bony, extremely loud and close, sharp attack, no music, no voices` |
| `zahn_naehmaschine` | Bild 91 | 3 | `Teeth chattering faster and faster like a sewing machine, dry and mechanical, very close, stops abruptly, no music, no voices` |
| `kiefer_haut` | Bild 53, 62, 92, 106 | 3 | `Jaw joint cracking twice, then tight wet skin stretching slowly from the inside, disgusting, very close, no music, no voices` |
| `stuhl_motor` | Bild 37 | 2.5 | `Electric dental chair motor whining up suddenly and very loud, then a hard metal clunk at the end stop, close, no music, no voices` |
| `ablage_scheppert` | Bild 40, 73 | 2.5 | `Steel instrument tray and a metal bucket crashing onto a hard floor, instruments scattering, small room, sharp attack, no music, no voices` |
| `aquarium` | Bild 22, 46, 51, 52, 59, 68 | 8 | `Quiet aquarium filter bubbling steadily in an empty waiting room at night, close, calm loop, no music, no voices` |
| `gummischuhe` | Bild 34, 55, 58, 100 | 5 | `Slow footsteps in rubber clogs on wet linoleum in an empty hallway, soft squeak on every step, a key ring swinging, no music, no voices` |

## 3. Aus der Sammlung, kostet nichts
Vor der Mischung nachsehen, ob jede Datei wirklich da ist.

| Was | Name | Bild |
|---|---|---|
| Regen am Fenster | `regen_fenster` | 3, 8, 16, 26, 35, 43, 44, 63, 65, 84, 99 bis 103 |
| Wanduhr | `wanduhr` | 3, 4, 10, 17, 26, 34, 78, 83 |
| Lampe summt | `neonroehre` | 2, 19, 39 |
| Lampenschalter | `lichtschalter_2, _4` | 1, 100 |
| Schlüssel, Bund | `schluessel_dreht, schluesselbund_1 bis _4` | 7, 41, 55, 93 bis 95, 98, 99 |
| Klinke | `klinke_ruettelt, klinke_1 bis _4` | 40, 43, 95 |
| Schläge gegen Glas | `faust_tuer_1 bis _4` | 44 |
| Papier | `papier` | 48, 49 |
| Stoff | `stoff` | 24, 30, 72 |
| Stuhl | `stuhl_1 bis _4` | 54, 61, 67 |
| Handy | `handy_vibriert, telefon_klingelt` | 31, 32 |
| Tropfen | `wassertropfen_1, _2` | 22, 29, 45, 96 |
| Atem Mann | `atem_mann` | 1, 25, 72, 94, 96, 101 |
| Herzschlag, Herzrasen | `herzschlag_handy, herzrasen_handy` | 13, 28 bis 30, 38, 50, 54, 55, 57, 66, 71, 80, 94, 98, 99 |
| Körper fällt | `koerper_faellt_1, _2, _4` | 93 |
| Flur, leer | `klinikflur_1 bis _4` | 22, 97 |
| Schrecksekunden | `schreck_schlag, schrei_verzerrt, geigen_reissen, knochen_brechen` | 1, 27, 37, 53, 72, 92, 106 |
| Spannung | `spannung_steigt, drone_dunkel, schlag_tief` | 6, 32, 36, 47, 60, 70, 85, 86, 102, 106 |
