# Aufnahmeliste `plakat`

## ZUERST LESEN: Film geht NUR GANZ raus (Ali, 1.1.2027, alle Kanäle)
„Mach mal die langen Videos nicht mehr in kleinen Teilen und Shorts, die bekommen immer wenig Klicks“. Also keine drei Teile, keine Ausschnitte, keine Teil-Texte. Was in Buch und Texten zu Teilen steht, gilt nicht mehr.

## ZUERST LESEN: Neue erste Sätze (31.12.2026, vom Büro bestätigt)
Vor der Aufnahme eintragen in: Buch, diese Liste samt JSON, Untertitel. Zeichenzahl neu zählen. Sonst wird der alte Satz aufgenommen. Grund: Watchtime-Regel 29.
- Bild 2, Lea erzählt. Alt: „Null Uhr vierzig. Eine Frau sucht ihr Kind. Auf dem Plakat bin ich.“
- **Neu: „Eine Frau sucht nachts ihr Kind. Auf dem Plakat bin ich.“** Bild 2 wird dafür rund 1 s kürzer.

**Noch nichts aufgenommen, nichts erzeugt, keine Credits ausgegeben. Erst nach der ausdrücklichen Freigabe.** Maschinenlesbar in `plakat-aufnahme.json`.

## Stimmen (Vorschlag, nur nach der Beschreibung ausgesucht, noch nicht angehört)
Keine davon spricht im Fundbüro (Louisa v2, Thomas Schendel, Ramona), und keine steht in `besetzung.json`.

| Rolle | Stimme | voice_id | Warum | Ersatz |
|---|---|---|---|---|
| Lea, Erzählung, die zwei mit Leas Stimme, Lachen, Schrei | **Emily - Natural & Likable** | `I592VybgtSQDGgm2P1db` | junge Frau, natürlich wie im Gespräch, feine Gefühle. Eine Stimme für alles, sonst stimmt die Verwandlung nicht | Emily E. `jT8mmBPqq9y1EwCWYWKS` (gefühlvoller, falls der Schrei nicht trägt) |
| Die Frau | **Nadine Narrative – Warm & Expressive** | `mlDV16PgT63p9bCPQh7X` | mittleres Alter, warm, ausdrucksstark, kann mütterlich klingen | Selara `f4CMmiqpUwTRQGKON03I` |
| Der Fahrer | **Achim – Deep, Expressive German Narrator** | `1AE3v0DPQUkbdMdUf6T8` | reif, tief, beruhigend, trotzdem ausdrucksstark | Simon Sanftmuth `zB5CEofFjQtvMGt3j7o7` |

Zuerst die kostenlosen Hörproben anhören. Klingen Frau und Lea zu ähnlich, die Frau tauschen.

## Reihenfolge, alles in einem Zug
Modell `eleven_v4`, ein neuer Flow `plakat`, jedes Stück **einmal** (`generations_count: 1`). Regieangaben in eckigen Klammern bleiben stehen. Zusammen rund **4281 Zeichen** Sprache.
1. **Schrei** zuerst, dann **Lachen**. Klingt eins davon nicht echt oder nicht nach Lea: **anhalten und melden**.
2. Die 11 Sprechstücke in dieser Reihenfolge. Die Leerzeilen zwischen den Zeilen lassen, dort wird geschnitten.
3. Die 8 Geräusche. Alles andere kommt aus der Sammlung.
4. Sofort herunterladen und sichern, Wort für Wort gegen das Buch prüfen, Lautzeiten messen, `film/stimme/plakat.json` schreiben. Schnitt, Lippen und Untertitel richten sich danach. Teil 3 danach neu messen, nichts strecken.

## 1. Schrei und Lachen

### `plakat-schrei` · Emily - Natural & Likable · Bild 98, Zeile Z97, 1,5 bis 2 s
```
[screams at the top of her lungs, desperate] Maaaaaamaaaa!
```
Beginnt ohne Anlauf, volle Kraft vom ersten Laut an. Licht und Schrei kommen im selben Moment. Wird in der Mischung doppelt gelegt, eine Spur minimal versetzt und tiefer. Die Länge des letzten Bildes richtet sich nach diesem Schrei.

### `plakat-lachen` · Emily - Natural & Likable · Bild 50 (Zeile Z57), 59 und 74, 4 bis 5 s
```
[forced short laugh] Haha.

[laughs brightly, girlish, short] Hahaha!

[laughs hard, faster and faster, breathless] Hahahahaha!
```
Drei Lacher hintereinander, dazwischen Pause. 1: gezwungen und kurz, Bild 50. 2: hell und echt, kommt in Bild 59 zweimal genau gleich aus dem Wald, erst links, dann rechts. 3: Bild 74, doppelt gelegt, bricht genau zugleich ab.

## 2. Sprache

### `plakat-erz` · Emily - Natural & Likable · 18 Zeilen, 1125 Zeichen
Lea erzählt, nah und ruhig, kurz nach der Nacht. Kein Märchenton, keine Trailerstimme.

| Zeile | Bild | Text |
|---|---|---|
| Z1 | 2 | Null Uhr vierzig. Eine Frau sucht ihr Kind. Auf dem Plakat bin ich. |
| Z14 | 11 | Der letzte Bus kommt in elf Minuten. Netz gibt es hier keins. |
| Z20 | 19 | Darunter klebt ein anderes Mädchen. Und darunter noch eins. |
| Z34 | 31 | Einer von den beiden ist gefährlich, denke ich. |
| Z37 | 36 | Eine Fremde klebt Plakate mit meinem Gesicht. Der Mann im Auto wollte mich vor ihr retten. |
| Z54 | 48 | Meinen Namen habe ich nie gesagt. |
| Z58 | 50 | Ich lache nur, damit sie nicht merken, dass ich nachdenke. |
| Z65 | 57 | Sie haben meinen Leberfleck und meine Augen. Und sie wissen, was ich weiß. |
| Z66 | 58 | Noch vier Minuten. Zur Straße komme ich nur an ihnen vorbei. |
| Z67 | 63 | Da steht nirgends vermisst. |
| Z69 | 65 | Ein einziges Mal Mama, und beide haben alles vergessen. Das will ich noch mal sehen. |
| Z71 | 68 | Diese zwei haben mich als Tochter ausgesucht. In drei Minuten kommt mein Bus. |
| Z85 | 79 | Jeder will mir ähnlicher sein. So sehr, dass sie jetzt selbst neunzehn sind. |
| Z89 | 83 | Jetzt haben beide eine Tochter. Nur bin es nicht ich. |
| Z91 | 89 | Im Bus habe ich wieder Netz. Die Polizei fährt zur Haltestelle. |
| Z92 | 90 | Kurz nach halb zwei bin ich zu Hause. |
| Z94 | 94 | Sie wissen, was ich weiß. Auch, wo mein Schlüssel liegt. |
| Z95 | 97 | Ich habe aus ihnen Töchter gemacht. Und Töchter brauchen eine Mutter. |

### `plakat-lea-1` · Emily - Natural & Likable · 13 Zeilen, 436 Zeichen
Dieselbe Stimme wie im Erzählen, aber im Moment: erst verwirrt, dann ängstlich, ab Bild 65 wach und fest.

| Zeile | Bild | Text |
|---|---|---|
| Z3 | 4 | [confused] Das … das bin ja ich. |
| Z5 | 6 | [firmly] Ich kenne Sie nicht. |
| Z7 | 7 | [unsure] Ist Ihre Tochter weggelaufen? |
| Z9 | 8 | [tense] Das Foto ist von gestern. Da saß ich genau hier. |
| Z12 | 10 | [lying] Ja. Ganz viele. |
| Z16 | 14 | [wary] Und Sie nicht? |
| Z17 | 15 | [tense] Woher wissen Sie das? |
| Z21 | 20 | [whispers] Alle neunzehn. Wo sind die? |
| Z23 | 21 | [whispers] Und keiner sucht sie? |
| Z26 | 24 | [scared] Bleiben Sie weg von mir! |
| Z28 | 26 | [breathless] Fahren Sie mich weg? |
| Z32 | 30 | [exhales] Danke. |
| Z35 | 32 | [uneasy] Wonach riecht das hier? |

### `plakat-lea-2` · Emily - Natural & Likable · 9 Zeilen, 367 Zeichen
Dieselbe Stimme wie im Erzählen, aber im Moment: erst verwirrt, dann ängstlich, ab Bild 65 wach und fest.

| Zeile | Bild | Text |
|---|---|---|
| Z40 | 38 | [shocked] Sie gehören zusammen. |
| Z42 | 40 | [scared] Lassen Sie mich raus. |
| Z44 | 41 | [whispers] Was sieht man nicht? |
| Z47 | 44 | [whispers] Das sind jedes Mal andere Eltern. |
| Z49 | 45 | [quietly] Und wo sind die Mädchen jetzt? |
| Z51 | 46 | [trembling] Ich werde im März zwanzig. |
| Z59 | 51 | [weakly] Mama? Mir ist schlecht. |
| Z68 | 64 | [whispers] Sie hat kein Kind verloren. Sie sucht sich eins aus. |
| Z70 | 66 | [calling, clear] Mama? Papa? Ich bin hier. |

### `plakat-lea-3` · Emily - Natural & Likable · 6 Zeilen, 277 Zeichen
Dieselbe Stimme wie im Erzählen, aber im Moment: erst verwirrt, dann ängstlich, ab Bild 65 wach und fest.

| Zeile | Bild | Text |
|---|---|---|
| Z73 | 69 | [steady] Erst will ich was wissen. Wem sehe ich ähnlicher? |
| Z76 | 71 | [thoughtful] Mama hat meine Augen. Aber Papa hat mein Kinn. |
| Z81 | 75 | [calm] Stimmt. Papa? Mehr hast du nicht von mir? |
| Z86 | 80 | [quietly] Fertig. Und jetzt guckt euch mal an. |
| Z90 | 86 | [softly] Ihr habt sie doch gefunden. |
| Z93 | 91 | [whispers] Kleister. |

### `plakat-frau-1` · Nadine Narrative – Warm & Expressive · 9 Zeilen, 328 Zeichen
Mütterlich, weich, zu nah. Nie böse, nie laut, außer beim Rufen in 55 und 56.

| Zeile | Bild | Text |
|---|---|---|
| Z2 | 4 | [softly] Hast du meine Tochter gesehen? |
| Z4 | 5 | [warmly] Ja. Das sieht man sofort. |
| Z6 | 6 | [friendly] Noch nicht. |
| Z8 | 7 | [wistful] Das tun sie alle. Am Anfang. |
| Z10 | 9 | [admiring] So ein hübsches Muttermal. Genau unterm Auge. |
| Z11 | 10 | [gently] Wartet zu Hause jemand auf dich? |
| Z13 | 10 | [softly] Nein. |
| Z25 | 23 | [tenderly] Frierst du, mein Schatz? |
| Z27 | 24 | [worried] Du erkältest dich noch. |

### `plakat-frau-2` · Nadine Narrative – Warm & Expressive · 11 Zeilen, 397 Zeichen
Mütterlich, weich, zu nah. Nie böse, nie laut, außer beim Rufen in 55 und 56.

| Zeile | Bild | Text |
|---|---|---|
| Z38 | 37 | [sighs] War sie brav? |
| Z41 | 38 | [happily] Sechsundzwanzig Jahre. |
| Z45 | 41 | [lovingly] Dass du unsere bist. |
| Z46 | 42 | [proud] Guck mal. Das waren wir. |
| Z50 | 45 | [lightly] Die sind zwanzig geworden. |
| Z52 | 46 | [tenderly] Dann haben wir ja noch bis März. |
| Z53 | 47 | [sweetly] Lach mal für uns, Lea. |
| Z56 | 49 | [lovingly] Das ist jetzt vorbei. |
| Z60 | 52 | [moved, whispers] Sie hat Mama gesagt. |
| Z62 | 55 | [calling, singsong] Lea! Es wird kalt! |
| Z64 | 56 | [calling, tender] Wir sind dir nicht böse! |

### `plakat-frau-3` · Nadine Narrative – Warm & Expressive · 4 Zeilen, 124 Zeichen
Mütterlich, weich, zu nah. Nie böse, nie laut, außer beim Rufen in 55 und 56.

| Zeile | Bild | Text |
|---|---|---|
| Z72 | 69 | [tenderly] Kommst du jetzt nach Hause? |
| Z74 | 70 | [instantly] Mir. |
| Z78 | 73 | [sharp] Ein Kinn? Sie hat meine Haare! |
| Z80 | 74 | [laughing louder] Wie ich! |

### `plakat-fahrer-1` · Achim – Deep, Expressive German Narrator · 10 Zeilen, 541 Zeichen
Freundlich, tief, geduldig. In Teil 1 muss man ihm glauben.

| Zeile | Bild | Text |
|---|---|---|
| Z15 | 14 | [urgent, low] Steig ein. Die Frau ist gefährlich. |
| Z18 | 15 | [heavily] Ich sehe ihr seit Jahren dabei zu. |
| Z19 | 16 | [calmly] Kluges Mädchen. Dann guck nach, was unter deinem Plakat klebt. |
| Z22 | 20 | [quietly, from the car] Weg. Jede, die sie aussucht, ist danach weg. |
| Z24 | 21 | [quietly] Nein. Die vermisst ja keiner. |
| Z29 | 26 | [gently] Nein. Der Motor bleibt aus. Du wartest nur hier drin auf deinen Bus. |
| Z30 | 27 | [friendly] Hinten ist offen. Schöne grüne Augen hast du. |
| Z31 | 29 | [kindly] Schnall dich bitte an. Falls sie kommt, fahre ich doch. |
| Z33 | 30 | [warmly] Dafür sind wir doch da. |
| Z36 | 34 | [softly] Nach Kleister. |

### `plakat-fahrer-2` · Achim – Deep, Expressive German Narrator · 6 Zeilen, 222 Zeichen
Freundlich, tief, geduldig. In Teil 1 muss man ihm glauben.

| Zeile | Bild | Text |
|---|---|---|
| Z39 | 37 | [warmly] Ganz lieb. |
| Z43 | 40 | [kindly] Gleich. Man sieht es noch nicht genug. |
| Z48 | 44 | [amused] Nein. Das sind immer wir. |
| Z55 | 49 | [gently] Du wohnst allein. Dritter Stock. |
| Z61 | 52 | [alarmed] Nicht ins Auto! Mach ihr auf! |
| Z63 | 55 | [calling, warm] Komm nach Hause! |

### `plakat-fahrer-3` · Achim – Deep, Expressive German Narrator · 4 Zeilen, 105 Zeichen
Freundlich, tief, geduldig. In Teil 1 muss man ihm glauben.

| Zeile | Bild | Text |
|---|---|---|
| Z75 | 70 | [instantly] Mir. |
| Z77 | 72 | [proud] Siehst du? |
| Z79 | 74 | [laughing] So lacht sie! Wie ich! |
| Z82 | 76 | [strained] Die Nase! Die Locken! |

### `plakat-zwei` · Emily - Natural & Likable · 5 Zeilen, 174 Zeichen
Leas Stimme, etwas heller und kindlicher. Wird in der Mischung doppelt gelegt. In Bild 82 kommt die erste Zeile von links, die zweite von rechts.

| Zeile | Bild | Text |
|---|---|---|
| Z83 | 76 | [strained] Und die Stimme! |
| Z84 | 78 | [hissing] Ich habe sie zuerst ausgesucht! |
| Z87 | 82 | [moved] Da bist du ja, mein Kind. |
| Z88 | 82 | [whispers] Ich lasse dich nie wieder los. |
| Z96 | 97 | [softly, childlike] Mama? |

## 3. Neue Geräusche (`eleven_text_to_sound_v3`, je einmal)
| Datei | Wo | s | Eingabe |
|---|---|---|---|
| `kleister_nass` | Bild 5, 9, 10, 22, 38, 47, 73, 83, 86 | 3 | `Thick wet wallpaper paste slowly pulling apart in long sticky strings, then a wet smack, extremely close, dry room, no music, no voices` |
| `kleister_klatscher` | Bild 1, 35 | 1.2 | `One heavy wet slap of a paste-soaked paper sheet hitting a wooden board right next to the ear, sharp attack, short sticky tail, no music, no voices` |
| `buerste_eimer` | Bild 4, 6, 7, 12, 15 | 3 | `Wide paste brush stirring thick glue in a metal bucket, dripping, then two slow wet strokes across rough wood, close, quiet night, no music, no voices` |
| `papier_reisst_nass` | Bild 17, 18 | 3 | `Damp layered poster paper being peeled and torn off a wooden wall in three separate slow rips, each one deeper, close, no music, no voices` |
| `hupe_reifen` | Bild 13 | 2.5 | `Old station wagon car horn blasting once suddenly and very loud, tires skidding on gravel right after it, night forest, no music, no voices` |
| `laub_schritte` | Bild 54, 56, 58, 61 | 5 | `Slow heavy footsteps in deep dry autumn leaves in a silent forest at night, two people, one step at a time, no music, no voices` |
| `bus_haelt` | Bild 79, 84, 87, 88 | 8 | `City bus arriving on a quiet country road at night, brakes squeal softly, air brake hiss, pneumatic folding door opens, closes, bus drives away into the distance, no music, no voices` |
| `haut_knochen` | Bild 39, 67, 72, 76, 77, 83 | 4 | `Close cracking of neck vertebrae twice, then tight wet skin stretching and a jaw joint popping, dry and disgusting, very close, no music, no voices` |

## 4. Aus der Sammlung, kostet nichts
Vor der Mischung nachsehen, ob jede Datei wirklich da ist.

| Was | Name | Bild |
|---|---|---|
| Atem, Schnuppern | `atem_frau` | 1, 26, 32, 54, 57, 61, 65, 77, 85, 88, 89, 91, 96 |
| Herzschlag, Herzrasen | `herzschlag` | 8, 23 bis 25, 34, 46, 48, 53, 56, 57, 61, 68, 79, 86, 93, 94, 96 |
| Schritte auf Kies | `schritt_kies_1 bis _4` | 11, 24, 25, 54, 61, 66, 68, 80, 84 |
| Schritte im Treppenhaus | `schritt_stein_1 bis _4` | 90 |
| Autotür | `autotuer_1 bis _4` | 28, 37, 53 |
| Gurt | `gurt_1 bis _4` | 29, 32, 37, 52 |
| Motor | `motor_start_1 bis _4, auto_innen` | 13 bis 16 |
| Verriegelung | `riegel_1 bis _4` | 34, viermal |
| Wind, Wald | `wind` | 19, 45, 66, 69 |
| Trafo der Lampe | `neonroehre` | 2, 10, 81 |
| Uhr im Auto | `wanduhr` | 31, 49 |
| Papier | `papier` | 21, 42, 43, 62 |
| Anzeige, Zeitschalter | `lichtschalter_2, _4` | 11, 75, 90, 91, 95 |
| Klinke, Tür | `klinke_1 bis _4, tuer_knarrt` | 35, 97 |
| Tropfen | `wassertropfen_1, _2` | 3, 21, 33, 92 |
| Stoff | `stoff` | 83, 85 |
| Schrecksekunden | `schreck_schlag, schrei_verzerrt, geigen_reissen, knochen_brechen` | 1, 13, 22, 35, 60, 67, 85, 98 |
| Spannung | `spannung_steigt, drone_dunkel, schlag_tief` | 6, 33, 34, 39, 41, 44, 64, 71, 75 |
