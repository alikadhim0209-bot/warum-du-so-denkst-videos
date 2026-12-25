# 3D-Plan „Die Schwarze Dahlie“ (Stand 25.12.2026, passend zu skript.txt)

Kürzel und Namen müssen so in `orte.js` stehen. Nie eine Tote, kein Tuch, keine Umrisse zeigen: In `norton` sieht man nur Betty Bersingers Reaktion, die Kamera schaut nie dorthin, wo sie hinschaut.

## Orte und Modi (8 Orte, 27 Modi)
| Ort | Modi | Was man sieht | Wiederverwendbar |
|---|---|---|---|
| `lobby` | eintritt, allein, gehen, leer | Hotelhalle 1947: hohe bemalte Decke, Säulen, Lampen, Telefonnischen, Drehtür, Uhr. eintritt = Kamera folgt ihr durch die Tür; allein = Umkreisen, sie schaut zur Uhr; gehen = von hinten durch die Tür in die Nacht | `alca/gang`, `somerton/bahnhof` (Halle, Uhr) als Gerüst |
| `strasse` | leer, sonne, fahrt, ankunft | Downtown LA: Fassaden, Leuchtreklame, Palmen, nasser Asphalt. sonne = Tag, sie steigt mit Koffer aus einem Bus; fahrt = seitlich neben dem Wagen; ankunft = Froschperspektive vor dem Hotel | `zodiac/stadt` (Fassaden, Laternen); `auto()` aus bau.js ist zu modern, Wagen der 40er nötig |
| `heim` | brief | Küche in Medford, Winterfenster, Mutter liest den Brief am Tisch, Mädchen in der Tür | `ripper/o_innen` (Küche) |
| `kino` | schlaf | leerer Kinosaal, Sitzreihen, Projektorlicht mit Staub; Kassiererin mit Taschenlampe beugt sich zu ihr | neu, klein |
| `norton` | weg, stehen, polizei, leer | Gehweg, Gras und Unkraut, Strommasten, einzelne Häuser, Morgendunst. weg = seitlich mitlaufen; stehen = Umkreisen um ihr Gesicht; polizei = weit weg, Wagen und Männer mit Hut, Luftaufnahme; leer = Sonnenaufgang, wilde Blumen | `zodiac/land` (Gras, Himmel) |
| `redaktion` | leer, bildfunk, anruf, chef | Zeitungsbüro: Schreibtische, Schreibmaschinen, Telefone, Rauch, Jalousien. bildfunk = drehende Trommel, Lichtpunkt; anruf = Reporter von hinten; chef = Heranfahren an den Redakteur am Hörer | `cooper/buero` |
| `tisch` | umschlag, adressbuch, kiste, band, code13, abdruck | Nahaufnahmen: Umschlag mit Zeitungsschnipseln, Buch ohne lesbare Namen, leere Asservatenkiste, Tonbandgerät/Drahtrekorder, 13 Fantasiezeichen, Karte mit allgemeinen Abdrücken | `zodiac/tisch` (code13, brief), `somerton/tisch` (buch, labor) |
| `verhoer` | manley, flur, akten | Verhörraum mit Lampe und Lügendetektor (Papierstreifen), Flur mit Wartebank voller Männer, Aktenraum | `cooper/buero`, `alca/gang` |

Texte auf Requisiten: Auf dem Umschlag keinen lesbaren Zeitungsnamen zeigen (Empfänger in den Quellen uneinheitlich), nur einzelne ausgeschnittene Buchstaben. Auf Adressbuch und Abdruckkarte keine echten Namen.

## Neue Figuren (6, `mensch/figuren_dahlie.mjs`)
| Name | Wer | Zutaten | Animationen |
|---|---|---|---|
| `es1` | Elizabeth: schwarzes Kostüm, weiße Bluse, helle Handschuhe, dunkles Haar. Gesicht allgemein | F, silk_blouse weiß, suit_jacket schwarz, pencil_skirt_maxi schwarz, toigo_curled_under_bob, loafers schwarz | idle, walk, sit_idle, look_around, sleep, phone_call |
| `es2` | Robert Manley, 25: rötliches Haar, heller Anzug, Krawatte | M jung, suit_shirt_tie, suit_jacket | idle, walk, sit_idle, drive_car, talk_gestures |
| `es3` | Betty Bersinger: junge Mutter, Alltagskleid, Mantel | F jung, bob02, silk_blouse, overcoat, pencil_skirt_maxi | idle, walk, push, look_around, run |
| `es4` | Streifenpolizist: dunkle Uniform, Schirmmütze als Geometrie, Abzeichen | M, uniform_shirt_long, suit_trousers | idle, walk, look_around, point, crouch |
| `es5` | Kassiererin im Kino: Bluse, Rock, blondes Haar | F jung, bob01, silk_blouse | idle, walk, crouch, look_around |
| `es6` | Redakteur und Reporter: Hemd, Hosenträger als Geometrie, grauer Schläfenansatz | M mittel, uniform_shirt_long, short04 | sit_idle, phone_call, idle, talk_gestures |

## Vorhandene Figuren
- `hd`, `km`, `hs` (Mantel, Hut): Ermittler in norton, verhoer, tisch.
- `g1`, `g2`, `k1`, `k2` (Anzüge 40er): Hotelgäste, Männer auf der Wartebank.
- `g3`, `g5` (Bluse, langer Rock): Hotelgäste. `hf` (langer Rock, Dutt): Mutter in Medford.
- Kinderwagen und Kind: nur Geometrie, Kind unter dem Verdeck nicht sichtbar.
Speicher: je Ort höchstens 4 bis 5 Figuren gleichzeitig laden, sonst wird es schwer.

## Karten
- `k_kal` [-119.4,32.2,-116.2,34.7]: San Diego nach Los Angeles.
- `k_la` [-118.45,33.96,-118.18,34.13]: Biltmore (-118.2539, 34.0498) nach South Norton Avenue (-118.3328, 34.0162), Luftlinie rund 8 km. Straßennetz andeuten, sonst ist die Karte leer.

## Reihenfolge für den Bau
lobby, norton, tisch, strasse, redaktion, verhoer, heim, kino.

## Geräusche (alle vorhanden)
door, papier, telefon_alt, type, heart, riser, car; Dauergeräusche raum, nacht, wind, motor.
