# Orte, Modi und Figuren: Die Isdal-Frau

Beat-Nummern aus dem Probelauf (0-basiert, 72 Beats). Länge rund 11,6 Minuten, 3D-Anteil 63 % (mit 3D-Hintergründen). Export-Namen in `orte.js` = Feld `f` im Skript. Nummern mit * = Hintergrund hinter Schrift, ruhig halten.

## Regeln für diesen Film
- **Niemand kennt ihr Gesicht.** Die Frau darum nur von hinten, von der Seite im Schatten, angeschnitten durch Hut, Haar oder Spiegelung. Nie frontal nah.
- **Keine Tote im Bild**, kein Feuer, kein Rauch am Fundort. Nur Tal, Nebel, Absperrung, Rücken der Polizisten.
- **Die Töchter (27) nicht als Kinderfiguren zeigen.** Nur der Mann von hinten, ein zweites Paar Schritte im Ton genügt.
- Die zwei Männer (41) und der Mitfahrer (39) nur als Umrisse in Mänteln, ohne erkennbare Merkmale.
- Keine Marken, keine echten Hotelschilder. Ausstattung um 1970.

## Orte und Modi

| Ort | Modus (Beats) | Was zu sehen ist | Kamera |
|---|---|---|---|
| **tal** | nebel (0, 45*) | enges Geröllhalden-Tal, Nebel, nasse Felsen, niemand | tief über den Steinen, langsam vor |
| | weit (5*, 42*, 68, 70*, 71*) | Tal von oben, Stadtlichter und See in der Ferne | Luftaufnahme, langsam weg |
| | wanderer (27) | Mann in Regenjacke geht den Pfad hinauf, bleibt stehen | verfolgen, dann Halt auf seinem Rücken |
| | polizei (28) | zwei Polizisten im Mantel, Absperrleine, Regenschirm und Stiefel im Kies | Froschperspektive, Gegenstände vorn |
| | zeuge (41) | Hangweg, Frau in leichtem Mantel kommt entgegen, zwei Umrisse dahinter im Dunst | aus Sicht des Wanderers, seitlich vorbei |
| **hotel** | flur (3*, 11*, 12) | langer Flur, Teppich, Lampen. In 12 geht sie mit Tasche von Tür zu Tür | seitlich mitlaufen, bei * leer und still |
| | speise (9, 10*) | Speisesaal, sie von hinten am Tisch, nebenan zwei Männer in Marineuniform, Kellnerin mit Tablett | Umkreisen, Kellnerin im Vordergrund |
| | schein (18) | Meldeschein, Füller, Hand. Vier Scheine nacheinander: Claudia, Alexia, Vera, Fenella | nah über dem Tisch |
| | rezeption (21) | Tresen, Schlüsselbrett, Geldscheine, zwei Koffer | über ihre Schulter |
| | fenster (13*, 54) | sie als Umriss am Fenster, Regen, Lichter der Stadt | langsam auf sie zu |
| **bahnhof** | koffer (2) | Gepäckregal, zwei Koffer im Licht | tief, langsam vor |
| | leer (24*) | leere Halle bei Nacht | langsame Fahrt |
| **stadt** | taxi (22) | nasse Straße, Taxi fährt ab, sie hinten nur als Schatten | verfolgen, dann stehen bleiben |
| | mann (39) | Taxi hält, ein Umriss im Mantel steigt dazu | Froschperspektive, Rücklichter |
| | leer (52*) | leere nasse Straße | ruhig |
| **tisch** | etikett (1, 38) | Kleidungsstück, abgetrennter Faden, Schere, Lupe | nah |
| | labor (4, 57) | Isotopen-Labor 2017, Forscher von der Seite, Proben, Bildschirm ohne echte Daten | Umkreisen |
| | koffer (29, 30*) | offener Koffer: Perücke, Brille, Münzen, Block | von oben hinein, dann Sonnenbrille |
| | code (31, 32*) | Blockseite, nachgebaute Zeile „N 9 N 18 S“ | nah, Buchstaben leuchten nacheinander |
| | schrift (60) | zwei Meldescheine nebeneinander, Lupe wandert | Schwenk |
| | dna (63, 64*) | DNA-Modell und Probenröhrchen, sachlich | langsam herum |
| **laden** | stiefel (20) | Schuhladen, Verkäufer reicht blaue Gummistiefel | seitlich, zwischen den Regalen |
| | tuete (33) | derselbe Laden, Polizist zeigt die Tüte, Verkäufer nickt | über die Schulter |
| **hafen** | weit (47*) | Fjord, graues Wasser, Schnellboot weit draußen | tief über dem Wasser |
| | fischer (49) | Fischer im Boot schaut zum Ufer, dort eine kleine Gestalt | seitlich, Schärfe zum Ufer |
| **amt** | fernschreiber (34) | Fernschreiber, Papierstreifen, Beamter von hinten | nah am Gerät, dann hoch |
| | presse (37) | Tisch mit Mikrofonen, Polizeichef sitzt, Reporter von hinten | aus den Reihen nach vorn |
| | akte (50) | Aktenordner, Stempel, Hand zieht ihn aus dem Schrank | nah, tief |
| | zeitung (62) | Zeitung, Lampe. Keine lesbare echte Schlagzeile, kein Name | über den Tisch |
| **friedhof** | blumen (67) | heller Sarg mit Tulpen und Nelken, Männer in Mänteln, Priester, alle von hinten | langsam seitlich, dann hoch zu den Bäumen |

Neun Orte, 30 Modi. Reihenfolge nach Wirkung: tal, hotel, tisch, stadt, amt, bahnhof, laden, hafen, friedhof (friedhof kann das Gelände von `tal` mitnutzen).

## Was wiederverwendet werden kann
- **bahnhof** aus `somerton/orte.js` (Modi `koffer`, `leer`). Schalter und Schrift auf Norwegen 1970 ändern, zwei Koffer statt einem.
- **tisch** aus `somerton/orte.js`: offener Koffer (Gruppe C), Labor (Gruppe B), Zettel (Gruppe A). Rote Hausschuhe, „Tamám Shud“ und „NICHTS GEFUNDEN“ müssen raus. Code-Zeile nach `zodiac/orte.js` `tisch` (Gruppen B bis D).
- **stadt** aus `zodiac/orte.js` mit Auto und Modus `taxi`. Taxi umfärben, amerikanische Details entfernen, Regen dazu.
- **hafen** aus `somerton/orte.js` `strand` und `zodiac/orte.js` `see`.
- **hotel/rezeption** und **laden** aus `cooper/orte.js` `halle` (Tresen). **amt** aus `cooper/orte.js` `buero` und `earhart/orte.js` `archiv`.
- Neu zu bauen: **tal**, **hotel** (Flur, Speisesaal, Fenster), **friedhof**. Die übrigen sind Umbauten.

## Figuren: 5 neue, Rest vorhanden
Neu in `mensch/figuren_isdal.mjs`, die Kürzel i1 bis i5 sind frei. Gesichter frei erfunden, nicht nach den Zeichnungen.

| Kürzel | Rolle | Beats | Animationen |
|---|---|---|---|
| **i1** | die Frau, etwa 40, dunkelbraunes Haar, Mantel, Tasche | 9, 12, 21, 22, 41, 54 | idle, walk, sit_idle, look_around |
| **i2** | dieselbe Frau mit heller Perücke, Brille, anderem Mantel | 20, 39, 49 | idle, walk, sit_idle |
| **i3** | junge Kellnerin, 1970, Schürze | 9, 10* | idle, walk, look_around |
| **i4** | Verkäufer, Mann um 50, Weste | 20, 33 | idle, talk_gestures, walk |
| **i5** | norwegischer Polizist 1970, langer dunkler Mantel, Mütze | 28, 33, 67 | idle, walk, crouch, look_around |

Vorhanden: `g4` Wanderer (27, 41). `hd`, `hs`, `km` Männer in Mantel und Hut (39, 41, 67). `c5` Polizeichef (37). `a4`, `d1` Reporter und Beamte (34, 37). `f1` bis `f4` Fischer (49) und Trauernde (67). `p3`, `x4` Labor (4, 57). `c4` Taxifahrer am Steuer (22). Zwei Marineleute (9): `a4` nur von hinten in dunkler Jacke, kein Abzeichen.

## Karten (`karte_is.py`, nach dem Muster von `karte_e.py` und `karte_s.py`)
| Name | Beat | Ausschnitt [West, Süd, Ost, Nord] | Inhalt |
|---|---|---|---|
| `k_reise` | 16 | [-4, 47, 20, 65.5] | Paris, Stavanger, Bergen, Trondheim |
| `k_herkunft` | 58 | [2, 46.5, 14, 52.5] | Nürnberg, Grenzgebiet Deutschland/Frankreich/Luxemburg/Belgien |

In `orte.js`: `export const KARTEN={k_reise:[-4,47,20,65.5],k_herkunft:[2,46.5,14,52.5]};` Heutige Grenzen, darum im Bild kein Jahr außer dem der Analyse.

## Geräusche
Vorhanden und benutzt: wind, raum, see, motor, schritte_holz, schritte_kies, papier, tuer_knarrt. `regen` liegt in Alis Sammlung und passt zu 13, 22, 39, 54, ist aber in ton.py noch nicht angebunden und steht darum nicht im Skript. Neu wäre höchstens: Fernschreiber (34), Bahnhofshalle (2, 24).

## Vor dem Rendern prüfen
- Frau in jedem Bild ohne erkennbares Gesicht, auch in Spiegelungen.
- Waage in 46 und DNA in 63 stehen über 17 Sekunden: Kamera muss sich sichtbar bewegen. Bei 54 (16,6 s) und 9 (16,7 s) ebenso.
- „REKONSTRUKTION/nachgestellt“ kommt aus dem Feld `o` im Skript, bei den Zeugen-Szenen steht dort „nicht bewiesen“.
