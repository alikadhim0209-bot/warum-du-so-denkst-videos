# Orte, Modi und Figuren: Mary Celeste

Beat-Nummern aus dem Probelauf (0-basiert). Länge rund 11,9 Minuten, reine 3D-Szenen rund 53 %, mit 3D-Hintergründen 63 %. Export-Namen in `orte.js` = Feld `f` im Skript.

## Kernstück zuerst: ein Schiffsmodell für alles
`schiff.js`: Brigantine, 31 m lang, 7,8 m breit, 1 Einheit = 1 m. Holzrumpf dunkel, zwei Masten (vorn Rahen, hinten Gaffel), Bugspriet, Steuerrad achtern, niedriges Deckshaus, große Luke mittschiffs (immer ZU, das Boot stand darauf), vordere Luke und Heckluke (offen/zu schaltbar), zwei Handpumpen. Schalter: `boot` da/weg, `luken` offen/zu, `segel` heil/zerrissen/voll, `nass`. Teile mit gleichem Material zusammenfassen, Taue als wenige Linien oder InstancedMesh. Vorlage für die Takelung: Paasch-Tafel 81 (fotos_wunsch „riss“).
Das zweite Schiff (Dei Gratia) ist dasselbe Modell mit heilen Segeln und anderer Farbe.

## Orte und Modi

| Ort | Modus (Beats) | Was zu sehen ist | Kamera |
|---|---|---|---|
| **see** | treiben (0, 77, 78) | Schiff schwankt, zerrissene Segel, niemand an Deck | tief über dem Wasser, langsam um den Bug |
| | fern (4, 6, 74) | kleines Schiff vor weitem Himmel, ruhig für Text | Luftaufnahme, langsam weg |
| | nacht (12) | Schiff im Sturm bei Nacht, Lichtschein (Zeit der „Amazon“) | Froschperspektive |
| | sturm (21) | hoher Seegang am Tag, Gischt, Regen | seitlich mitfahrend |
| | dei (26) | Blick vom Deck der Dei Gratia, zwei Seeleute, vorn das fremde Schiff | über die Schulter |
| | seil (59) | Boot am langen Tau hinter dem Schiff, 10 Personen angedeutet | seitlich, dann vom Boot nach vorn |
| | riss (60) | Himmel wird dunkel, Tau spannt sich, reißt bei Marke z[0] | nah am Tau, dann hinterher |
| | boot (61) | Boot klein, Schiff fährt davon. Niemand ertrinkt im Bild | hoch hinauf |
| **deck** | steuer (1, 39) | leeres Steuerrad dreht sich von selbst, Kompasshaus | langsam auf das Rad zu |
| | entern (2) | zwei Männer kommen über die Reling | von innen, tief |
| | mannschaft (14) | vier Matrosen und ein Steuermann bei der Arbeit | seitlich mitlaufen |
| | tafel (22) | Hand und Mann mit Schiefertafel, Kreide, Insel am Horizont. Text: „25. Nov., 8 Uhr, Santa Maria 6 Meilen“ | nah, dann hoch zur Insel |
| | suche (27) | Deveau geht über das leere, nasse Deck | verfolgen |
| | davit (30) | leerer Platz auf der großen Luke, lose Leinen | Schwenk |
| | segeln (32) | drei Männer, volle Segel, einer am Rad | Umkreisen |
| | luke (35) | vordere Luke offen, Deckel daneben, Wasser schwappt | von oben hinein |
| | pumpe (36, 50) | zerlegte Pumpe, Peilstab mit Leine | nah, tief |
| | peilen (51) | Briggs kniet an der Pumpe, schaut auf, Land | nah aufs Gesicht, dann Insel |
| | flucht (57) | Rauch aus der Luke bei z[0], Menschen laufen (sprint.js), Frau trägt Kind | mitlaufen |
| **kajuete** | bett (3) | Koje mit Abdruck, Holzspielzeug, Bauklötze | langsame Fahrt |
| | familie (13) | Kapitän, Sarah am Tisch, Bauklötze | Umkreisen |
| | brief (16, 19) | Sarah schreibt, Öllampe schwankt | über die Schulter |
| | leer (29, 63) | Kleider am Haken, Pfeifen, Ölzeug, nass, kein Essen auf dem Tisch | Schwenk |
| | schwert (38, 47) | Schwert in der Scheide unter dem Bett, rötliche Flecken (Rost) | auf dem Boden entlang |
| | uhr (52) | Chronometer im Holzkasten, Seekarte, Hand | nah |
| **raum** | wasser (28) | Fässer in Reihen, Wasser gut 1 m hoch, Laterne, Deveau auf der Leiter | an den Fässern entlang |
| | dampf (55, 56) | leeres Fass tropft, feiner Dunst zieht zur Luke | tief zwischen den Fässern |
| **pier** | laden (10) | Holzpier, Fässer rollen, Kran, Masten im Dunst | seitlich mitlaufen |
| | ablegen (18) | Schiff löst sich, Leute winken | vom Pier, Froschperspektive |
| **gericht** | anklage (41) | Saal, Ankläger zeigt, Richter hinter Pult, Seeleute sitzen | langsam auf den Ankläger |
| | arzt (43) | Tisch, Messingmikroskop, Schwert, Arzt | nah, von der Seite |
| | akte (48) | Aktenbündel, Feder, Lampe | über den Tisch |
| | leer (44) | leerer Saal, ruhig für Text | langsam |
| **labor** | funke (5) | Schiffsmodell im Glaskasten, Funke, Schnitt vor dem Knall | nah, tief |
| | modell (67) | zwei Chemiker bauen am Modell (Länge 1,7 m) | Umkreisen |
| | kalt (68) | Reif, Funke, nichts | nah |
| | knall (69) | bei z[0] helle, kurze Flammenwelle aus den Luken | seitlich, halbe Zeitlupe |
| | danach (70) | Modell fast unversehrt, Rauchfahne, ruhig für Text | langsam |

Reihenfolge: schiff.js, see, deck, kajuete, raum, labor, gericht, pier.

## Figuren: 5 neue, Rest vorhanden
Neu in `mensch/figuren_maryceleste.mjs`, Gesichter frei, nicht nach den Fotos bauen:
1. **y1 Kapitän:** Mann, Ende 30, Vollbart, dunkle Jacke (suit_jacket, uniform_shirt_long, suit_trousers, combat_boots). Animationen: idle, walk, run, crouch, look_around, sit_idle, talk_gestures.
2. **y2 Steuermann (Deveau):** Mann um 40, Schnurrbart, Pullover (techwear_jacket gestrickt), tall_boots. idle, walk, crouch, look_around, ladder_up, ladder_down, open_door, pick_up.
3. **y3 Matrose jung:** 23, blond, bartlos, uniform_shirt_long, suit_trousers. idle, walk, run, push, pick_up, look_around, sit_idle.
4. **y4 Matrose älter:** 35, Bart, Weste oder Pullover. idle, walk, run, push, pick_up, look_around, sit_idle.
5. **y5 Chemiker heute:** Mann um 40, camp_shirt, Schutzbrille als eigenes Teil. idle, crouch, point, look_around, talk_gestures.
Vor dem Backen prüfen, ob die Kürzel y1 bis y5 noch frei sind (Stand heute: keine y-Datei in `mensch/`).

**Wiederverwenden:**
- Sarah: `v3` (Ripper, Bluse, langer Rock, Dutt; idle, walk, sit_idle, talk_gestures), Reserve `v1` mit Mantel.
- Weitere Seeleute: `f2`, `f3`, `f4` (kann laufen), `e4`.
- Ankläger: `v5` (Schnurrbart, Anzug, point, talk_gestures). Richter: `kh` oder `ha`, Hut ausblenden. Arzt: `km` (Vollbart, sit_idle).
- Zweiter Chemiker: `p3` oder `x4`.
- **Sophia (2 Jahre):** kein Kleinkind im Bestand. Nur andeuten: Spielzeug, Decke, kleine Gestalt von hinten auf dem Arm. Kein Gesicht.

## Aus anderen Filmen übernehmen (kopieren, nicht dort ändern)
- `earhart/wetter.js`: `meer`, `wog`, `dom`, `wolke`, `sterne` für alle See-Szenen. Das ist besser als das kleine Meer aus Flannan.
- `flannan/orte.js`: Schiefertafel, Öllampe und Betten aus `kueche`, Brieftisch aus `brief`, große Welle aus `west`.
- `hauser/orte.js`: Innenräume des 19. Jahrhunderts als Anregung für `gericht`.
- `ripper/orte.js`: Laternen, Hafen- und Straßenstimmung für `pier`.
- `earhart/orte.js`: Uhr aus `funk`, Aktentisch aus `archiv`.
- Aus Cooper passt nur der Verhörtisch (`buero`), sonst nichts.

## Karten (`karte_mc.py` nach dem Muster von `karte_e.py`, natürliche Farben, Meeresrelief)
- `k_nordsee`: [5.0, 52.8, 11.0, 56.0], Zoomstufe 8. Föhr und Amrum brauchen `ne_10m_minor_islands`.
- `k_atlantik`: [-86, 22, 22, 58], Zoomstufe 5 oder 6. New York und Genua müssen gleichzeitig im Bild sein.
- `k_azoren`: [-32, 33, -6, 42], Zoomstufe 7.
Punkte im Skript: Santa Maria 36,95 N 25,1 W, letzter Eintrag 37,02 N 25,05 W, Fundort 38,33 N 17,25 W (= 38°20′ N 17°15′ W). Den Kartenausschnitt (`von`/`bis`) beim ersten Bild prüfen.

## Fehler, die man leicht macht
- Hauptluke bleibt immer zu, nur die vordere und die Heckluke sind offen.
- Kein gedeckter Tisch, keine Teetasse.
- Nur ein Beiboot, und es fehlt ab dem Fund.
- Keine US-Flagge am Heck beim Fund. Mit Flagge in New York: 37 Sterne (nicht recherchiert, vor dem Bau prüfen).
- Name am Heck: „MARY CELESTE“, darunter „NEW YORK“. Nie „MARIE“.
- Keine Dampfschiffe direkt neben dem Schiff, kein elektrisches Licht 1872.
- Szenen „Theorie“ und „Vermutung“ immer mit der Einblendung aus dem Skript.

## Geräusche
Vorhanden: see, sturm, wind, raum, schritte_holz, tuer_knarrt, papier. Es fehlen (später, Hauptsitzung): knarrendes Holzschiff als Schleife, schlagendes Segel, Handpumpe, reißendes Tau (im Skript vorerst `swipe`).

## Shorts-Ideen (eigene Texte, später)
1. Das einzige Boot ist weg. Warum steigt ein Kapitän mit Kind ins Boot? 2. Die vier Deutschen an Bord. 3. Der warme Tee, den es nie gab. 4. Der Funke von 2026.
