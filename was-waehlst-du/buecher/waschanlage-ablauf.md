# „Waschanlage: Der Handabdruck geht nicht ab“: Weg zur Endfassung

Kennwort `waschanlage`, hochkant. Mit den Gratis-Aufnahmen vom 01.01.2027 ist der Film 1:29,4 lang. Stimmen, Geräusche, Körpernetze (`*.glb`) und Videos mit Ton kommen **nie** in dieses Repo.

## 1. Einrichten (einmal je Chat)
```
cd horror-figuren
pip install -q numpy scipy pillow soundfile trimesh
python3 bau/hol_daten_paket.py /tmp/mhdata; (cd web && npm i three@0.170.0 --no-save --silent)
export MH_DATA=/tmp/mhdata NODE_PATH=$(npm root -g)
python3 bau/waschanlage.py; bash film/laute-einrichten.sh
```
Aus dem privaten Repo (nur lesen): `zentrale/sounds` mit `stimmen/waschanlage` (Zweig `claude/bold-cerf-z1u105`) und `klaenge` (Zweig `claude/affectionate-gates-2uiy6z`). `<klon>` ist der Ordner, in dem `zentrale/sounds` liegt.

## 2. Ein Befehl für alles
```
bash film/waschanlage-fertig.sh vorschau <arbeitsordner> <klon> <klaenge>      # 540 x 960, 15 Bilder/s
bash film/waschanlage-fertig.sh ende     <arbeitsordner> <klon> <klaenge>      # 1080 x 1920, 30 Bilder/s, NOCH NIE GELAUFEN
bash film/waschanlage-fertig.sh vorschau <arbeitsordner> <klon> <klaenge> ton  # nur Plan, Ton und Prüfung, rund 20 Sekunden
```
**Neue Aufnahmen:** gleiche Dateinamen, derselbe Befehl. Er merkt an der Prüfsumme (`waschanlage-zeiten.stand`), dass sich etwas geändert hat, und misst die Wortzeiten neu (`waschanlage-zeiten.py`). Zeitplan, Lippen, Untertitel, Umschnitte, Geräusche und Schrecke rücken mit. Liegt ein zweites Messprogramm (MFA) in `/tmp/mfa`, wird es mitbenutzt, sonst zählt nur `stimmpruefe.py`. Nach einem Abbruch denselben Befehl noch einmal: fertige Bilder bleiben.

**Dauer:** Vorschau rund 6 Minuten (1.340 Bilder in 313 s, 4 Kerne).

**Danach immer:** Vorschau in Einzelbildern ansehen, Zeile „Abstand Stimme“ (jeder Satz ab 18) und „bestanden“ lesen.

## 3. Ersatzklänge (fehlen in der Sammlung)
| Gesucht | Genommen |
|---|---|
| Nasse Hand auf Glas (Leitgeräusch) | `effekt-klaps_stoff` + `alltag-teig_klatscht` + kurz `effekt-squeak`, beim Schluss dazu `effekt-splat`; drei Tonhöhen im Wechsel |
| Bürsten von innen | `alltag-handtuch_klatsch` im Takt der Drehung, darunter `alltag-waschmaschine` |
| Schaum fällt aufs Dach | `alltag-schaum`, `alltag-handtuch_klatsch` langsam, `effekt-splat` |
| Raumklang im Auto | `raum-keller_waschmaschine`, sehr leise, dazu `taxi_wassertropfen` |
| Düsen spucken | `eigene-gift-spritzer`, `effekt-luftbremse`, `station4_wasser_schiesst`, davor `effekt-fluessig_gurgelt` |
| Stoff reißt lang | `alltag-naht_reissen` in drei Tonhöhen, `alltag-papier_zerreissen`, `alltag-waesche_flattert` |

## 4. Schwache Aufnahmen, bei der Neuaufnahme beachten
- **`du0`** (−27,8 LUFS) ist sehr leise geflüstert, und es ist der allererste Satz. Auch `du2`, `du4`, `du11` sind leise (−25 bis −26). Im Film sind sie angehoben, das hebt auch Rauschen.
- **`du1`** („Die ist innen.“) und **`du9`** („Es trocknet. Es hört auf!“): Das Messprogramm erkennt den Text nicht sicher. Anhören, ob alle Wörter klar sind.
- Die Stimmen sind Gratis-Aufnahmen und nicht zum Veröffentlichen gedacht.

## 5. Gewollt so
- E19 wechselt das Bild **innerhalb** von `du13` („Mach ich A … Oder B … Schreib es“): So steht es im Drehbuch, jede Antwort hat ihr eigenes Bild. Alle anderen Umschnitte liegen in der Pause zwischen zwei Sätzen.
- E17 ohne Schaumflocken auf der Scheibe: Eine lief über ihren Hals und sah aus wie eine Wunde.
- Erledigt aus der Merkliste: Blinzeln nach unten, E9-Untertitel neben dem Wasserzeichen, E16 Gesicht ganz im Bild.

## 6. Messwerte der Vorschau vom 02.01.
Schrecke bei 4,58 / 39,10 / 54,88 / 86,55 s, der letzte ist der stärkste, `schreckton.py` am fertigen Video: bestanden. Leisester Abstand Stimme zu Hintergrund 18 dB (`anlage2`), gemessen in der Mischung vor dem Begrenzer. Gesamt −16,3 LUFS, Spitze −1,4 dB. Bilderbogen: `was-waehlst-du/testbilder/waschanlage/vorschau-bogen.jpg`.

**Noch offen:** Niemand hat die Vorschau angehört. In E9 (33,1 und 33,3 s) blinzelt sie zweimal kurz hintereinander, beim großen Rechnen ein Blinzeln wegnehmen.
