# props

Modules: `lib/props.py` (objects, entry point), `lib/props_gfx.py` (screens and documents), `lib/props_insert.py` (finished stills), `lib/props_hand.py` (real hand). Test: `test_props.py`. Assets and licences: `assets/props/`.

```python
import props
png = props.graphic('chat', messages=[('sie', 'Wo bist du?', '14:30'), ('ich', 'Bin gleich da!', '14:31')], name='Lena')
ob  = props.make('handy', screen=png)                      # origin = grip point, front faces -Y, up +Z, metres
props.insert('bon', 'tag', 'out/bon.png', 720, 1280, 24, items=[('Milch', 1.19), ('!Bauernbrot', 3.49)])
```
CLI: `python3 lib/props.py <kind> <tag|abend> <out.png> 720 1280 24 '{"json": "data"}'`

`insert()` RESETS the open Blender scene. Run it as its own process or before you build a scene.
A leading `!` in a text (or `markiert=index`) draws the yellow marker and sets that line larger; the camera aims at the first marked line.

## insert(kind, variant='tag'|'abend', out, w=720, h=1280, spp=24, **data)

Options for every kind: `ort` holz | nuss | schreibtisch | kueche | kasse | cafe | wand, `zoom` (1.2 = closer), `winkel` (camera pitch in degrees, 90 = from above), `dreh` (camera yaw), `unschaerfe` (background blur as a fraction of the frame width, about .1-.25), `belichtung` (stops), `korn` (grain, 0 = none), `sonne` (True/False), `wandfarbe`, `hand` 'frau' | 'mann' | 'oma' (only phone kinds, bon, geld, klingel).

| kind (alias) | data |
|---|---|
| handy | `screen`=png, or `bild`=graphic kind plus its data |
| anruf | name, zeit, status, uhr, eingehend=True, foto, farbe, nummer |
| chat | messages=[(who, text, time)], who 'ich' = right side; name, status, uhr, foto, farbe, groesse, tippt |
| nachricht (sperrbildschirm) | uhr, datum, nachrichten=[(name, text)], img |
| handyfoto (foto) | img, uhr, titel |
| app_depot (depot) | gain, date, wert, prozent, name, seed, uhr, positionen |
| app_bank | titel, betrag, an, saldo, uhr, ok, zeile |
| bon (quittung) | items=[(name, price[, 'n x'])], total, laden, datum, markiert, gegeben, rueck, fuss, titel, nr |
| rechnung | firma, an, nr, datum, posten=[(text, price)], total, markiert (index or 'total'), titel, hinweis, stempel |
| kontoauszug | rows=[(date, text, amount)], saldo, name, bank, monat, markiert (index or 'saldo') |
| brief | text, handschrift, auf=0..1 (unfolding, 1 = flat), size, font hand/kalam/alt/brief/eilig, farbe, papier, liniert, betreff, absender, format a4/quer/a5 |
| zettel | text, farbe gelb/rosa/blau/gruen/weiss, an='tisch'/'monitor', font, size, tinte |
| vertrag | titel, absaetze (paragraphs with § are headings), unterschrift, name, datum, size, fokus='unterschrift' |
| schulheft (heft) | text, korrektur, note, lineatur liniert/kariert, size, font, tinte |
| geld | betrag 5..200, scheine, muenzen |
| schluessel | anhaenger, n |
| paket | an, strasse, ort, w, h, d, hinweis, beschaedigt |
| papiertuete | aufdruck, farbe, w, h, d |
| monitor / laptop (folie) | `screen`=png, or `bild`='monitor_depot' / 'folie' plus its data: gain, name, wert, date / title, lines, name, diagramm, farbe |
| kalender | monat, jahr, markiert, eintraege={day: text}, durchgestrichen, bild, farbe, ganz=True (whole sheet) |
| uhr | zeit, stil modern/roemisch/striche, rahmen, text |
| kuckucksuhr | zeit, kuckuck, pendel |
| klingel | namen, handschrift=[indices of handwritten plates], fokus / gedrueckt (index from 0), leuchtet |
| teller_steak (steak) | haar=True (camera moves closer), beilage pommes/kartoffeln |
| teller_salat (salat) | haar=True |
| tassen / tasse | anzahl, drink, farbe |
| keksdose | farbe, offen, kekse, text |
| bilderrahmen | img, w, h, holz, steht |
| preisschild | text, preis, alt, sale, stoff (cloth colour) |
| schild (pappschild) | text, font, farbe, pappe |
| ausweis | name, felder, titel, foto, nr |
| umschlag | text, farbe, offen |
| ordner | text, farbe |

For `paket`, `ort` is the town on the label unless it is one of the room names.

## make(kind, **data)

handy(screen, strength=1.5, case), laptop(screen, winkel), monitor(screen), papier(img, size a4/brief/bon/zettel/karte, fold, curl, wave, crumple, corner, roll, seed), umschlag, bon(img), zettel(img), tasse(farbe, drink, untertasse), glas(drink), tablett(belegt), geld(betrag, scheine, faecher), schluessel, paket, papiertuete, ordner, stift(farbe, offen), kalender(img), schild(img), teller_steak(haar), teller_salat(haar), keksdose, bilderrahmen(img), uhr, kuckucksuhr, klingel(namen, hand, leuchtet, gedrueckt), ausweis(img), preisschild(img), schulheft(img, img_links), buch, pflanze(seed, h), ware(farbe, w, h, d).

Custom properties: `prop` = kind, `mitte` = centre of the front relative to the origin. Grip points: cup = handle, plate = left rim, bag = handles, paper = lower edge, phone = lower half.

## graphic(kind, **data)

anruf, chat, sperrbildschirm, foto, app_depot, app_bank, bon, rechnung, kontoauszug, brief, zettel, vertrag, kalenderblatt, folie, monitor_depot, geldschein, schulheft, preisschild, schild, ausweis, klingelschild, etikett, zifferblatt. Cached by content in `cache/gfx`. `props_gfx.foto_datei('platz'|'meer'|'abend'|'bruecke')` = built-in photos.

## Limits

- Time, 4 free cores, 720x1280, 24 spp: phone 39 s, letter 41 s, receipt 43 s, steak plate 68 s (over the 60 s target; use spp=16-20). First use of each hand type adds about a minute for the skin, later about 15 s.
- Text size: 1/14 of the frame width counts from ascender to descender and holds for the MARKED line or headline. Plain lines are smaller. Long marked texts are shrunk to one line: keep them to about 12 characters (statement) or 18 (receipt), or use `zoom`.
- Hands exist only for phone kinds, bon, geld, klingel. No hand holds a letter, key or cup.
- `make('mantel')` = old green coat folded over a forearm (`lib/props_mantel.py`, baked cloth); hold it with `hand` L or R, the arm bends by itself. Lying or hanging coats: `props_dinge.ding('mantel_offen' | 'mantel_haengend')`.
- A letter unfolds as separate stills with `auf=`, not as an animated object.
- Notes are an invented design marked "FILMGELD - KEIN ZAHLUNGSMITTEL"; the ID card has no coat of arms.

## Inserts aus den Drehbüchern (`episodes/_inserts.json`)
Mit `surface=` geht `props.insert(kind, variant, out, w, h, spp, surface=, img=, **data)` an `lib/props_regie.py`. Unbekannte Schlüssel werden ignoriert.
- `surface`: holztisch, cafetisch, kassenband, kueche, schreibtisch, wand, hand. `variant='abend'` = Abendlicht, alles andere Tag.
- Rezept je Einstellung: `R['slug/shot']` (Dekorator `@rez`). `_id='slug/shot'` wählt es direkt, sonst sucht `finde()` es über den Inhalt. Ohne Rezept baut `KINDER[kind]` das Bild.
- Wessen Hand: `WERS` (nach slug oder slug/shot) oder `wer='lena'|'ruth'|'viktor'|'karim'|'jonas'|'emil'`.
- Hände: `greifen`, `flach`, `zeigen`, `schreiben`, `_stifthand`, `gehalten` (Blatt in der Hand).

`python3 inserts.py <slug|all> [shot ..] [spp=28] [w=720] [out=ordner] [force=1] [teil=0/2]` rendert nach `inserts/<slug>/<shot>.jpg`; vorhandene Bilder bleiben ohne `force=1` stehen.
`film.py` nimmt diese JPG zuerst. Ändert sich ein Text im Drehbuch, das passende Bild mit `force=1` neu rendern.

Weitere Dateien: `props_texte.py` (Grafiken im Wortlaut der Drehbücher), `props_dinge.py` (Zusatz-Requisiten, auch über `props.make(name)`), `props_fotos.py` (kleine Fotos in `assets/props/fotos/`).

## Moving close-ups (`lib/props_bewegt.py`)
`python3 inserts.py <slug> <shot> film=1 [spp=14] [w=720] [nur=0,12,24] [out=dir]` writes `inserts/<slug>/<shot>/NNNN.jpg` (number = frame at 24 fps); `edit.py` plays them and holds the last one. The still `<shot>.jpg` stays.
- The scene is the one of the still (recipe in `props_regie.py`). `@bew('slug/shot') fn(S, d, rec)` returns `(frames, setter(frame), border)`: the setter moves things by matrix (`fest`, `setze`, `um`, `dreh`) or swaps a graphic (`bild`). `rec` = everything the recipe built, `gruppe(rec, 'handy', 'hand')` picks from it.
- Setter returns a key -> pictures with the same key are rendered once and copied (buzzing phone, message that pops up).
- Fast hands and anything that changes from one frame to the next (digits, letters, new message) need a picture for every frame there: optical flow smears it otherwise. `*weg(a)` in `schritte(...)` = frames for a hand that leaves from frame a on.
- `einsatz(id, i)` = frame at which the i-th spoken line of the shot starts.
- `nur=` renders single frames and leaves the others in place; without it the old pictures are deleted first.
