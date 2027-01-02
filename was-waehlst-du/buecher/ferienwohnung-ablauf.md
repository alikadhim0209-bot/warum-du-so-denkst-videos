# „Ferienwohnung, 2:10 Uhr: Jemand schließt dich ein“: Weg zur Endfassung

Kennwort `ferienwohnung`, hochkant. Mit den Gratis-Aufnahmen ist der Film 1:15,9 lang. Stimmen, Geräusche, Körpernetze (`*.glb`) und Videos mit Ton kommen **nie** in dieses Repo.

## 1. Einrichten (einmal je Chat)
```
cd horror-figuren
pip install -q numpy scipy pillow soundfile trimesh
python3 bau/hol_daten_paket.py /tmp/mhdata; (cd web && npm i three@0.170.0 --no-save --silent)
export MH_DATA=/tmp/mhdata NODE_PATH=$(npm root -g)
python3 bau/ferienwohnung.py; bash film/laute-einrichten.sh
```
Aus dem privaten Repo (nur lesen): `zentrale/sounds` mit `stimmen/ferienwohnung` und der Ordner `klaenge`. `<klon>` ist der Ordner, in dem `zentrale/sounds` liegt.

## 2. Ein Befehl für alles
```
bash film/ferienwohnung-fertig.sh vorschau <arbeitsordner> <klon> <klaenge>      # 540 x 960, 15 Bilder/s
bash film/ferienwohnung-fertig.sh ende     <arbeitsordner> <klon> <klaenge>      # 1080 x 1920, 30 Bilder/s, NOCH NIE GELAUFEN
bash film/ferienwohnung-fertig.sh vorschau <arbeitsordner> <klon> <klaenge> ton  # nur Plan, Ton und Prüfung, rund 30 Sekunden
```
**Neue Aufnahmen:** gleiche Dateinamen, derselbe Befehl. Er merkt an der Prüfsumme, dass sich etwas geändert hat, bereitet die Aufnahmen neu vor und misst die Wortzeiten (`ferienwohnung-zeiten.py`, mit MFA in `/tmp/mfa` doppelt, sonst nur `stimmpruefe.py`). Zeitplan, Lippen, Untertitel, Umschnitte, Geräusche und Schrecke rücken mit. Nach einem Abbruch denselben Befehl noch einmal: fertige Bilder bleiben.

**Vorbereiten heißt:** Die Gratis-Aufnahmen `du8` und `du9` sind falsch geschnitten, „Zwei.“ steckt am Anfang von `du9`. Das Programm setzt es an die richtige Stelle, aber nur bei genau diesen zwei Dateien. Außerdem fügt es Luft zwischen „Eins.“ und „Zwei.“ (`du8`) und nach „Da kommt er.“ (`du14`) ein, falls sie fehlt.

**Danach immer:** Vorschau in Einzelbildern ansehen, Zeile „Abstand Stimme“ (jeder Satz ab 18) und „bestanden“ lesen. Liegt ein Satz zu nah am Hintergrund, nimmt `ton-ferienwohnung.py` die Geräusche genau dort von selbst zurück (Zeilen „Hintergrund … dB zurueck“).

## 3. Ersatzklänge (fehlen in der Sammlung)
| Gesucht | Genommen |
|---|---|
| Geländer schlägt zu, nasses Zuklappen (stärkster Schreck) | `stahltuer_1`, `stahltuer_3`, `effekt-gitter`, darüber `maul_schnappen_1`, `effekt-kiefer_krachen`, `knochen_brechen_1`, dann `schluck_tief_1/2` |
| Koffer splittert | `effekt-holzkiste_zerfaellt` |
| Fliesen klappern wie Dominosteine | `alltag-wuerfel_setzen_1` bis `_3`, immer schneller |
| Eisenstäbe schießen aus dem Boden | `effekt-eisenriegel_1/2`, `eisenstange_asphalt_1`, `effekt-saebel` |
| Ein einzelner Rollkoffer, auf Teppich und auf Fliesen | `alltag-rad_rollt_allein`, auf Fliesen dazu kleine Klacks an jeder Fuge |
| Plastikflasche fällt und rollt | `alltag-zitrone_stufe`, `alltag-zitrone_rollt`, `effekt-plopp`, `alltag-flaeschchen` |
| Glastür in der Schiene | `alltag-waggontuer_schiebt`, gegen Stein `alltag-ziegel_faellt` |
| Klappstuhl springt auf | `alltag-messbrett_klack`, `alltag-holzklotz` |
| Zähler klickt | `alltag-stoppuhr_klick`, `alltag-muenze` |
| Bett rutscht, Boden kippt | `klassentreffen_schrank_schrammt`, `effekt-steinboden_bricht`, `alltag-stein_knirscht` |
| Schritte im Sand | `schritt_kies_1`, leiser und dumpfer |

## 4. Schwache Aufnahmen, bei der Neuaufnahme beachten
- **`du6`** („Egal. Dann geh ich über den Balkon.“) ist die schwächste: Eine Spracherkennung versteht den zweiten Satz nicht.
- **`du8`/`du9`** sind falsch geschnitten (siehe oben). Neu aufnehmen und getrennt lassen.
- **`du3`** („Das schreibt mein Vermieter?“): Der Anfang ist undeutlich.
- **Sehr leise:** `du15` (−34), `du8` (−34), `du11` (−34), `du9` (−32), `du4` (−31), `du1` (−30), `du12` (−30), `du3` (−29 LUFS). Im Film angehoben, das hebt auch Rauschen.
- Die Stimmen sind Gratis-Aufnahmen und nicht zum Veröffentlichen gedacht.

## 5. Gewollt so, und was geändert wurde
- In E17 (`du14`, die Wahl) wechselt das Bild **innerhalb** der Aufnahme, immer in der Pause nach einem Satz, einmal am Komma: So steht es im Drehbuch, A und B haben ihr eigenes Bild. Alle anderen Umschnitte innerhalb einer Einstellung liegen in Satzpausen.
- Vor und nach einigen Sätzen ist etwas mehr Luft (E1, E9, E14, E15), damit Schlag und Satz sich nicht überdecken; E21 ist kürzer.
- Jacke fällt gerade statt eng in der Taille. E18 und E20 näher dran, E17 Schrift nicht mehr auf dem Haar, E22 gleicht im Ausschnitt dem ersten Bild.
- **Nicht umgesetzt:** der Zwischenschnitt auf Hemd und Balkon bei „zwei Gäste verschwunden“, er läge mitten im Satz.

## 6. Messwerte der Vorschau vom 02.01.
Länge 75,86 s, 1.137 Bilder in 247 s gerechnet (4 Kerne). Schrecke bei 29,24 / 53,79 / 70,13 s, der letzte ist der stärkste, `schreckton.py` am fertigen Video: bestanden. Leisester Abstand Stimme zu Hintergrund 20 dB, gemessen in der Mischung vor dem Begrenzer. Gesamt −16,3 LUFS, Spitze −1,9 dB. Eine Spracherkennung auf diesem Rechner versteht in der fertigen Mischung alle Sätze bis auf `du6`. Von 103 Wortanfängen stimmen 91 in beiden Messungen überein, 12 kommen nur vom Lautprogramm. Bilderbogen: `was-waehlst-du/testbilder/ferienwohnung/vorschau-bogen.jpg`.

**Noch offen:** Niemand hat die Vorschau angehört. Angesehen sind Einzelbilder (zwei je Sekunde, der Schreck Bild für Bild), nicht der laufende Film. In E5 steht ihr Mund beim Zuhören ein wenig offen. `ende` ist nie gelaufen. Die acht alten Testbilder liegen nur im Zweig `claude/wahl-ferienwohnung`.
