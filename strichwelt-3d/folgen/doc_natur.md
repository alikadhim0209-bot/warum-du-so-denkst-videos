# Aussenwelten naeher am Original: was sich geaendert hat
## Zu kopieren (alle zusammen, sie gehoeren zueinander)
`src/aussen_natur.js`, `src/aussen_basis.js`, `src/aussen_bau.js`, `src/aussen_autobahn.js`, `src/aussen_landstrasse.js`, `src/aussen_vorstadt.js`, `src/world.js`
Exportierte Namen und Parameter sind unveraendert, die Folgen brauchen keine Anpassung. Vertraegt sich mit `fernwelt.js` und `leben.js`.

## Aenderungen
- **Baeume**: bauschige Kronen aus vielen Ballen und Blattbuescheln, dunkle Kehlen, gelbgruene Sonnenkanten, Licht durchs Laub. Drei Entfernungsstufen (bis ca. 46 m, bis 125 m, fern); die nahe Stufe enthaelt die Bueschel der mittleren.
- **Laubwaende** mit Unterholz: Autobahn beidseits, Rand der Vorstadt, Landstrasse.
- **Autobahn**: Reihe aus 8 Haeusern nah an der Leitplanke, gelbgruene Boeschung mit gelben Rispen.
- **Asphalt**: groeberes Korn im Vordergrund; Abend pflaumenviolett, Nacht dunkler.
- **Wolken**: neu, helle Kuppe und schattige Unterseite, mehrere Groessen.
- **Himmel** Tag und Abend nach Messwerten des Originals heller; Laub bei Nacht und Regen dunkler.

## Beim Kopieren beachten
- Die Autobahn hat eine andere Vorgabe fuer die Sonne (vorn rechts, `S_AB`): Schatten fallen anders. Wer `sonne` selbst setzt, merkt nichts.
- In der Autobahn stehen jetzt Haeuser direkt hinter der Leitplanke; `haeuser: false` laesst sie wie bisher weg.
- Neu und freiwillig: Stimmung in `MOODS` kann `asphalt` (Farbe) haben, `Wald` kennt `mitte` (Grenze der mittleren Stufe).
- Der Aufbau eines Ortes dauert einmalig ca. 1 s laenger. Je Bild (1080x1920, geteilter Rechner, daher grob): Autobahn ca. -5 %, Vorstadt ca. +7 %, Landstrasse Regen ca. +10 %.

## Bekannte Grenzen
- Kamera naeher als ca. 3 m an einer Krone: die Blaetter werden gross und flaechig.
- Kamera unter 0,5 m ueber trockenem Asphalt: das Korn wirkt wie Kiesel.
- Nachtlaub ist noch gruener als die fast schwarzen Umrisse im Original.
