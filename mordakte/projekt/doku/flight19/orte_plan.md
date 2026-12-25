# Orte, Modi und Figuren: Flight 19

Beat-Nummern aus dem Probelauf (0-basiert). Länge rund 12 Minuten, reine 3D-Szenen rund 43 %, mit 3D-Hintergründen 55 %. Export-Namen in `orte.js` = Feld `f` im Skript.

## Kernstück zuerst: zwei Flugzeugmodelle
- `avenger.js`: einmotoriger Torpedobomber, 1 Einheit = 1 m, Spannweite 16,5 m, Länge rund 12,5 m. Dicker Rumpf, Mitteldecker, lange Glaskanzel, hinten die Kugel mit dem Schützen, großer Dreiblatt-Propeller, Spornrad. Dunkelblau mit weißem Stern und Balken. Aufschrift „FT 28“, „FT 36“, „FT 3“, „FT 117“, „FT 81“. Genaue Lage und Farbe der Nummern ist nicht belegt: klein halten. Schalter: Fahrwerk ein/aus, Lichter, Propeller-Unschärfe. Fünfmal zeigen, Material teilen.
- `mariner.js`: zweimotoriges Flugboot PBM-5, Spannweite 36 m, Knickflügel, Doppelleitwerk schräg nach innen, Bootsrumpf. Vorlage: Fotos `mariner` und `flugboote`.
- Grundlage für Aufbau, Propeller und Lichter: `earhart/electra.js` (kopieren).

## Orte und Modi

| Ort | Modus (Beats) | Was zu sehen ist | Kamera |
|---|---|---|---|
| **luft** | staffel (1) | fünf Avenger in Formation über leerem Meer, Spätnachmittag | seitlich mitfliegen |
| | fern (5, 60, 72, 75, 76) | fünf kleine Punkte vor großem Himmel, ruhig für Text | langsam zurück |
| | start (19) | Startbahn, Palmen, die Maschinen heben nacheinander ab | Froschperspektive |
| | tief (20) | tiefer Anflug über flachem, türkisem Wasser, eine Übungsbombe, kleine Fontäne | verfolgen |
| | abend (27) | Sonne kurz über dem Wasser, stärkere Wellen, die Gruppe dreht | Umkreisen |
| | nacht (31, 45) | fast schwarz, nur Positionslichter, hohe See | dicht daneben |
| | leer (36) | dunkles Meer ohne Flugzeuge, ruhig für Text | langsam darüber |
| | suche (37) | Suchflugzeuge und Schiffe weit verteilt, Tag | Luftaufnahme |
| | inseln (48) | Kette flacher Inseln, helles Wasser, Avenger darüber | Luftaufnahme von oben |
| | sumpf (55, 56) | Everglades in der Dämmerung, Gras und Wasser, nur Andeutung eines Leitwerks | Fahrt knapp über dem Gras |
| **cockpit** | kompass (0, 40, 53) | Blick aufs Instrumentenbrett, Kompass pendelt, Hand klopft dagegen | nah |
| | taylor (22) | Pilot von vorn, Haube, Kopfhörer, Blick nach unten | halbnah |
| | cox (21, 24) | anderer Pilot in anderer Maschine, Sonne, spricht ins Mikrofon | seitlich |
| | schueler (28) | junger Pilot schaut zur Sonne links voraus, spricht | nah aufs Gesicht |
| | uhrloch (41) | leeres, rundes Loch im Brett, wo die Uhr war | langsam heran |
| **funk** | lauscht (2), ruf (25), warten (30), uhr (32) | Funkraum am Flugplatz, Mann mit Kopfhörern, Wanduhr | wie in Earhart |
| | frequenz (43) | Hand dreht am Regler, Skala 4805 und 3000 | nah |
| | telefon (44) | Mann in Khaki am Telefon, schüttelt den Kopf | halbnah |
| **platz** | gruppe (12) | vier junge Piloten gehen zu den Maschinen | seitlich mitlaufen |
| | leersitz (14) | leerer Platz in der Kanzel, Gurte liegen lose | langsam heran |
| | einweisung (16) | Raum mit Tafel und Karte, Taylor kommt durch die Tür | über die Schulter |
| **mariner** | nacht (3) | Flugboot mit Lichtern vor dunklen Wolken | verfolgen, dann vorbeiziehen lassen |
| | schein (34) | vom Schiffsdeck: heller Schein am Horizont, zwei Seeleute von hinten. Kein Flugzeug, keine Menschen im Feuer | über die Schulter |
| **tiefe** | taucher (4, 67) | zwei Taucher mit Lampen, im Sand eine große Fläche mit eckigen Kacheln. In Beat 4 nur dunkler Umriss, nichts verraten | hinterher schwimmen |
| | fuenf (65, 66) | mehrere bewachsene Avenger am dunklen Grund, Scheinwerfer | langsame Fahrt |
| | leer (70) | leerer Sandboden, Lichtstrahl verliert sich | Rückwärtsfahrt |
| **zimmer** | mutter (62) | ältere Frau von hinten am Schreibtisch, Briefstapel, Lampe | über die Schulter |
| **archiv** | blatt (63) | Akte auf dem Tisch, ruhig für Text | von oben |

Reihenfolge: avenger.js, luft, cockpit, funk, platz, mariner, tiefe, zimmer, archiv.

## Aus anderen Filmen übernehmen (kopieren, nicht dort ändern)
- `earhart/wetter.js`: Meer, Himmel, Wolken, Sterne für alle Luftszenen.
- `earhart/orte.js`, `luft`: `staffel`, `seite`, `verfolger`, `fern`, `leer`, `nacht` als Kamerafahrten. Nur das Modell tauschen, beim nächtlichen Licht alles dunkler.
- `earhart/orte.js`, `cockpit`: `sie` für den Piloten. Ein Sitz statt zwei, Brett neu.
- `earhart/orte.js`, `funk`: `lauscht`, `ruf`, `uhr`, `warten` fast unverändert. Schiffsschwanken (`R`) auf 0, Bullauge durch Fenster mit Flugplatz ersetzen. Uhr über `u` stellen: Beat 32 auf 19:04, Beat 30 auf 17:50.
- `earhart/orte.js`, `riff` (`atoll`, `suche`) für `luft/inseln`; `tiefe` (`tiefsee`, `boot`) für `fuenf` und `taucher`; `archiv/blatt` für `archiv`; `lae/rollen` und `lae/abheben` für `luft/start`.
- `mh370/orte.js`: `schiff/abend` für `mariner/schein`, `grund/leer` und `grund/drohne` für `tiefe`, `radar/telefon` für `funk/telefon`.
- `cooper/orte.js`: `buero` für `platz/einweisung`.

Ganz neu sind nur: avenger.js, mariner.js, luft/sumpf, platz, zimmer.

## Figuren: 4 neue, Rest vorhanden
Neu in `mensch/figuren_flight19.mjs`. Gesichter frei erfunden, Taylor nicht nach dem Foto bauen.
1. **o1 Fluglehrer:** Mann, Ende 20, dunkles Haar, Fliegeranzug in Khaki, Stiefel. sit_idle, drive_car, idle, walk, look_around, talk_gestures.
2. **o2 Flugschüler:** Mann, Anfang 20, blond, gleicher Anzug. sit_idle, drive_car, idle, walk, look_around, talk.
3. **o3 zweiter Pilot (auch Cox):** Mann um 25, braunes Haar, gleicher Anzug. wie o2, dazu open_door.
4. **o4 Offizier:** Mann um 45, Khakihemd, Krawatte. idle, walk, phone_call, talk_gestures, point, sit_idle.

Fliegerhaube, Kopfhörer, Schwimmweste und Taucherflaschen sind eigene kleine Teile in `orte.js`, im Bestand gibt es nur Hüte. Kürzel o1 bis o4 waren bei der Suche in `mensch/*.mjs` frei, vor dem Backen noch einmal prüfen.

**Wiederverwenden:** Funker `x3`. Seeleute `x4`, `f3`. Taucher `t1` (Schwimmbewegungen). Mutter `hf` von hinten, graues Haar einfärben. Weitere Flieger im Hintergrund: o2 und o3 mit anderer Haarfarbe.

## Karte (`karte_f19.py` nach dem Muster von `karte_e.py`)
- `k_florida`: [-84, 23, -74.5, 31], Zoomstufe 8, mit `ne_10m_minor_islands` (Keys und Abaco brauchen das). Beats 18, 29, 50.
- Punkte: Fort Lauderdale 26,07 N 80,15 W. Bombenübung 26,05 N 79,11 W. Wende 26,03 N 77,87 W und 27,21 N 78,20 W. Peilung 29,25 N 79,0 W. Keys 24,7 N 81,0 W. Abaco 26,5 N 77,2 W.
- Wendepunkte aus Kurs und Strecke selbst berechnet, mit der Originalkarte vergleichen.
- Beat 29: Um die Peilung einen großen, weichen Kreis mit 185 km Radius, falls die Kartenszene das kann. Sonst reicht „sehr ungenau“ im Bild.
- Beat 50: Der Weg ist vereinfacht. Einblendung „VERMUTLICHER WEG“ muss bleiben.
- `von` und `bis` beim ersten Bild prüfen, das ist nur geschätzt.

## Fehler, die man leicht macht
- Keine Uhr im Cockpit der fünf Avenger. Auch keine im Hintergrund.
- Im Avenger sitzt der Pilot vorn allein, kein Copilot daneben.
- Fünf Maschinen, vierzehn Mann: In einer fehlt einer.
- Bei Kurs Nord am Nachmittag steht die Sonne links, bei Kurs Ost hinten.
- Sonnenuntergang gegen 17:29. Beat 31 und 32 sind Nacht.
- Funkraum steht an Land und schwankt nicht.
- Kein Absturz und kein Ertrinken zeigen. Beat 34 nur Schein am Horizont.
- 1945 keine Strahlflugzeuge, keine modernen Schiffe. Taucher 2022 dagegen mit moderner Ausrüstung.
- Challenger-Teil: nur Kacheln im Sand, keine Schrift, kein Bezug auf die Besatzung.
- Beat 65: Diese Avenger gehören NICHT zu Flight 19, darum keine FT-Nummern.
- Szene 56 nur mit „Vermutung, nicht bewiesen“.

## Geräusche
Vorhanden: motor (Auto innen, klingt vermutlich nicht nach Flugzeug), wind, see, raum, nacht, papier, schritte_kies, telefon_alt. Es fehlen für die Hauptsitzung: Sternmotor außen als Schleife, Cockpit innen, Funkrauschen, Atem und Blasen unter Wasser.

## Shorts-Ideen (eigene Texte, später)
1. „Flieg nach Westen!“ Warum hört niemand auf die Stimme? 2. Erst fünf Flugzeuge, dann das Suchflugzeug. 3. Taucher suchen ein Flugboot und finden die Challenger. 4. Der Mann, der an dem Tag nicht mitfliegen wollte.
