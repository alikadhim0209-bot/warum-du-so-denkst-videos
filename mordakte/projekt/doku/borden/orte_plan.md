# 3D-Orte, Modi und Figuren: Borden

Stand: skript.txt mit 83 Beats, 43 reine 3D-Szenen. Zahlen in Klammern = Beat-Nummer. Hintergrund-Modi (`bg`) brauchen keine Figuren.

## Orte

| Ort | Modi | nur Hintergrund | Vorlage |
|---|---|---|---|
| `haus` (Straße, Seitenhof, Scheune, Birnbaum, Sommertag) | ruf (0), luft (2), strasse (6), heim (9), abschied (22), fenster (24), nachbarin (29), menge (33), eiswagen (43), fremder (64) | strasse, luft, nacht | neu; Fassade/Gehweg aus `ripper/viertel.js`, Aufbau wie `hof` in `hk/orte.js`, Wagen aus `ripper/pferd.js` |
| `flur` (Haustür mit Riegeln, Treppe, Absatz) | halb (1), schloss (25), oben (26), maggie (28), bridget (67) | leer | neu, Treppe wichtig |
| `stube` (Wohnzimmer mit Sofa, Esstisch, Küchenherd) | ring (11), abby (12), bridget (14), tisch (15), streit (16), sofa (27), kleid (39), herd (47), fernseher (74), ende (79) | | `hk` stube, `ripper/o_innen.js` kueche |
| `gast` (Gästezimmer, großes Bett) | bett (23) | leer | neu, klein |
| `scheune` (Dachboden, Heu, Lichtstrahlen, Staub) | suche (41), staub (42) | | `hk` boden/schuppen |
| `keller` (Kiste, Asche, Beile) | kiste (45), beil (46) | beil | neu, klein, ohne Figuren möglich |
| `amt` (Schreibtisch, Salon, Zelle) | brief (5, 69 mit `v:1`), freundin (18), verhoer (35), morphium (37), zettel (40), erbe (48), haft (51), zeitung (52), lupe (70) | | `ripper/o_innen.js` buero/wache, `hk` amt |
| `saal` (Gericht, Bänke, Geschworene) | ohnmacht (57), robinson (59), urteil (60) | leer | neu, Menge aus `ripper/menge` |

**Reihenfolge nach Nutzen:** haus (103 s), stube (113 s), amt (112 s), flur (41 s), saal (26 s), keller (19 s), scheune (17 s), gast (6 s).

## Neue Figuren (5, eine optional)

| Kürzel | Wer | Aussehen (frei erfunden) | Bewegungen |
|---|---|---|---|
| b1 | Lizzie, 32 | hochgestecktes Haar, helle Bluse, langer Rock | idle, walk, sit_idle, talk_gestures, crouch |
| b2 | Bridget, Mitte 20 | dunkles Kleid, weiße Schürze, Haube | walk, idle, sit_idle, open_door |
| b3 | Abby, 64 | kräftig, graues Haar im Dutt, dunkles Kleid | walk, idle, sit_idle |
| b4 | Andrew, 69 | groß, schlank, weißer Bart, schwarzer Anzug | walk, idle, sit_idle, liegen |
| b5 | Robinson/Anwalt, Ende 50 | Gehrock, grauer Bart | talk_gestures, idle |
| b6 (optional) | US-Polizist | sonst v4 mit anderer Farbe, ohne britischen Helm | crouch, idle |

## Wiederverwenden

- `v2`/`v3`/`hf`: Adelaide Churchill, Alice Russell, Emma. `v5`: John Morse, Dr. Draper, Knowlton. `v6`: Eisverkäufer. `hs`/`hn`: der blasse Fremde.
- `ripper/menge/l1` bis `l6`: Schaulustige (33) und Saal. **Die Geschworenen waren nur Männer**, also weibliche Mengenfiguren dort weglassen.
- `ripper/kleid.js`: haube, rock, tuch, hut, melone, zylinder.

## Regeln für diese Szenen

- Opfer nie tot zeigen: `halb` und `nachbarin` enden vor dem Blick ins Zimmer, `sofa` endet beim Hinlegen, `bett` beim Glattstreichen.
- Lizzie nie zusammen mit einem Beil im Bild. `kiste` und `beil` ohne sie.
- `brief` und `zettel`: Schrift unleserlich, weil Original und Bild nicht vorliegen.
- `fernseher`: kein Netflix-Logo, keine Serienbilder. `luft` mit Himmel und Dächern, ohne Menschen von oben.
- `fremder` nur von hinten oder weit weg, Gesicht im Schatten.
- `k_borden.jpg` als eigene Karte erzeugen, Grenzen [-71.55, 41.35, -70.45, 42.00].
