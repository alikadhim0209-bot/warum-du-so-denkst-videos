# Kulisse Folge 17: e17_freibad
Freibad an der Kleinstadt. Meter: x rechts, y nach hinten, z hoch, Beckenrand z 0. Blick immer nach +y (hinter y −6 steht nichts). **Keine Menschen oder Tiere in der Kulisse.**

**Zustände:** `v` voll, heißer Sommer · `k` Tag 70: 8 cm Wasser, Schlickinseln, Kalkränder, Rasen gelb, Schirme schlaff · `n` nach dem Regen: voll, grün, feuchte Platten, weiches Licht.

| Teil | Maße |
|---|---|
| **Tafel** | Mitte (−3.2, .6), Holz x −3.95…−2.45, z .75…2.25, Front nach −y. „TAGE OHNE REGEN“ ist fest aufgemalt |
| **Freie Kreidefläche** | `o: [-3.85, .565, 1.76], r: [1.3, 0, 0], u: [0, 0, -.95]` (gleiches Seitenverhältnis wie `H.TAFEL`) |
| Schreiber | (−2.2, 0) |
| Becken | x −12.5…12.5, y 2…12, Grund z −1.7. Wasser `v` `n` z −.12, `k` z −1.62 |
| Figuren im Wasser | Die Wasserfläche verdeckt wie fester Boden: Grund z −1.7 (Erwachsene schauen bis zur Brust heraus), schwimmend z etwa −1.1 (Kinder −.9) |
| Rand, Rinne | heller Stein y 1.7…2.03 (z .015), Rinnenrost y 1.45…1.69 |
| Platten vorn | x −20…20, y −6…2, z 0 (± 4 mm). Frei für Figuren: x −5…8, y −5…1.4 |
| Platten seitlich, hinten | bis x ±17, bis y 15; hinten Bänke und Kübel bei y 14…14.6 |
| Sprungbrett | rechts, y 7: Brett x 10.9…15.35, vorn Oberkante z 1.0, Leiter bei x 16 |
| Startblöcke | links, x −13.2, y 3.25 / 5.75 / 8.25 / 10.75 |
| Leitern | x ±8.6, vorn und hinten |
| Bademeisterstuhl | (−5.4, 13.6), Sitz z 1.62 |
| Kasse, Kiosk | (−12.5, 19.5) und (9.5, 19.5), Schlange davor bei y 17.5 |
| Wiese | ab y 15, Höhe `H_(x, y)` 0…0.35; Hecke y 33.4 und x ±28.6 |

**Anker:** tafel schreiber sommer wieland streit2 streit3 kindrand pfiff becken brett stuhl kasse kiosk.

**Fahrten** (`e17_freibad_<name>`, je rund 25 % Reserve)

| Name | Bild | geprüfte Standorte |
|---|---|---|
| v_oben | schräg von oben über das Becken hinab zur Tafel (4 Stützen, höchstens 27° steil) | (−2.2, 0), (3, .2), Badegäste im Becken |
| v_tafel | halbnah an die Tafel | (−2.2, 0). Links der Tafel nur in der ersten Hälfte Platz, am Ende angeschnitten |
| v_sommer | halbnah, hinten Becken und Stuhl | (−2, −.2) |
| v_wieland | vom Boden hoch zu Wieland mit Schirm (Oberkante 2.3) | (3, .2); Gäste (4.5, .5), (1, .4), Kind (2.2, −.6) |
| v_streit | Kreis, rund 50° | (3, .2), (1.6, −.1), (.6, −.4) |
| v_lachen | seitlich an Gesichtern entlang, Kamera 1.35 | y −.3, x −1…4, Abstand rund .83 |
| k_tafel | Tafel, dahinter das fast leere Becken | (−2.2, 0) |
| k_becken | knapp über dem Rand, Becken und Sprungbrett | Kind (5, 1.8), nach letzter Kameraänderung nur gerechnet (steht im rechten Drittel) |
| k_pfiff | halbnah, Luft nach rechts | (3.4, .6), Blick 0 |
| n_tafel | Tafel und volles Becken | (−2.2, 0) |
| n_becken | tief über das volle Becken | Enten z −.12, etwa x 0…7, y 4…9 |

**Lücken:** Im Entwurf zeigt die Lückenzahl 2 bis 27 % (halbe Bildgröße). In voller Größe gemessen: v_oben höchstens .31 % (am Anfang, nach 6 Flicken), v_tafel .08 %. `--final` flickt bis zu 9 Mal.
**Schatten:** Sonne von vorn links, Schatten fallen nach hinten rechts. In `BODEN` (`engine/fahrt.js`) fehlt der Eintrag noch, Vorschlag: `e17_freibad: { rgb: [44, 26, 58], schlag: .54, kontakt: .74 }`, für `e17_freibad_n` schlag .36.
**Probe mit Testfiguren:** `E11_PROBE=<ordner> python3 sets/e17_freibad.py --view v --fahrt alle`. Je Aufruf nur ein Zustand.
