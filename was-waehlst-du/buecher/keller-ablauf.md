# „Zwei Gefesselte im Keller“: Weg zur Endfassung

Kennwort `keller`. Stand 02.01.2027: kleine Vorschau mit Gratis-Stimmen, Geräuschen und Schrecken, 1:45,8 lang. **Endfassung erst rechnen, wenn der Boss-Chat das Zeichen gibt.** Nichts einplanen, nichts hochladen. Stimmen, Geräusche, Körpernetze (`kl-*.glb`) und jede Fassung mit Ton gehören nie in dieses Repo. Es gilt die Fassung hier auf `claude/k1-horror`, die im Zweig `claude/wahl-keller` ist älter.

## Einmal einrichten
```
pip install -q numpy scipy pillow soundfile trimesh espeakng-loader
cd horror-figuren && python3 bau/hol_daten_paket.py /tmp/mhdata && (cd web && npm i three@0.170.0 --no-save --silent)
for n in du frau mann fremder; do MH_DATA=/tmp/mhdata python3 bau/keller.py $n & done; wait
```
Privates Repo `Claude-AI` anhängen (nur lesen): Zweig `claude/bold-cerf-z1u105` für Stimmen (`zentrale/sounds/stimmen/keller/`) und Geräusche (`zentrale/sounds/`), Zweig `claude/affectionate-gates-2uiy6z` für `klaenge/`.

## Rechnen
```
bash film/keller-fertig.sh vorschau <arbeitsordner> <klon> <klaenge>   # 540 x 960, 15 Bilder je Sekunde, rund 12 Minuten
bash film/keller-fertig.sh ende     <arbeitsordner> <klon> <klaenge>   # 1080 x 1920, 30 Bilder je Sekunde, vorbereitet, NOCH NIE gerechnet
```
Im Hintergrund starten. Nach einem Abbruch denselben Befehl noch einmal, er macht weiter. Am Schluss muss „bestanden“ stehen.

## Neue Aufnahmen
1. Gleiche Dateinamen (`mann0.mp3` …) samt `zeiten.json` nach `zentrale/sounds/stimmen/keller` legen, Klon holen.
2. `vorschau` rechnen. Neue Aufnahmen merkt das Programm selbst, misst die Wortzeiten nach (`film/keller-zeiten.py`) und verschiebt Schnitte, Mund, Untertitel, Schritte und Geräusche. Auffälliges steht in `<arbeitsordner>/stimmen.txt`. Liegt die Messung mehr als 0,35 s neben den mitgelieferten Zeiten, nimmt es die mitgelieferten und sagt es; diese Sätze im Bild ansehen.
3. In der Ton-Ausgabe muss jeder Satz mindestens 18 dB Abstand haben (ein `!` heißt zu wenig). Lautstärken stehen in `film/ton-keller.py`.
4. Einzelbilder ansehen, dann erst `ende`.
5. `keller-zeiten.json` und `keller-zeiten.stand` pushen.

## Schreckmomente
1. E10 Schlüssel im Schloss · 2. E21 drei Schatten · 3. E28 Gesicht im Licht (der stärkste). Vor jedem Stille. Messwerte stehen unten.

## Was anders ist als in `keller-ton.md`
- Der 2. Schreck ist ein echter Schlag auf das Schattenbild, nicht nur eine Pause. Der Satz „Drei Schatten?“ beginnt danach (1,3 s Vorlauf).
- Herzschlag einzeln aus `herzschlag_handy`, schneller bis zum Lichtschalter, unter Sätzen leise.
- Schritte liegen auf den Aufsetzpunkten der Füße (`film/keller-schritte.js`).
- Am Wort hängen jetzt auch: die drei Rucke in E8, der Kanister in E12, Zurücksinken in E15, Schritt des Fremden in E24 und E25, Nahaufnahmen bei A und B.
- `frau0` fällt `mann1` nur noch 0,12 s ins Wort (vorher 0,45 s), sonst war er nicht zu verstehen.

## Ersatz, weil nichts Passendes da ist
**Klänge:** Klick der Taschenlampe (`alltag-taste_klick`) · Scherbe am Seil und Finger auf Putz (`kratzen_1`) · Seil fällt auf Stein (`alltag-ablegen_weich`) · Kanister auf Dielen (`alltag-eimer_abstellen`) · Putz rieselt (`alltag-sand_schieben`) · Auto geht draußen aus (`effekt-motor_aus`, gedämpft).
**Kleidung:** Das rote Band am Kragen der FRAU (Hinweis H7) liegt bei der Ersatzbluse offen im Ausschnitt, zwei kurze Enden. Zwei Kleiderpakete sind von hier nicht ladbar. `bau/keller.py` baut dann Ersatz: FRAU Blazer, Hose, Bluse und Stiefel, FREMDER Anzug unter dem Mantel, DU Latzhose aus einem Overall. Sind die Originale da, werden sie von selbst genommen. Kleiner Rest: Saum der Anzugjacke beim FREMDEN in E12 leicht zackig.

## Messwerte der Vorschau vom 02.01.2027
1:45,8 lang, 540 x 960, 15 Bilder je Sekunde, 27 Sätze. Abstand Stimme zu Hintergrund 19 bis 35 dB (Ziel ab 18). Schrecke bei 39,8 / 75,3 / 100,8 s: 6,8 / 7,1 / 7,8 dB lauter als alles in den 10 s davor, der letzte ist der stärkste, `schreckton.py` „bestanden“. Gesamt -16,5 LUFS, Spitze -2,3 dB. Alle Einstellungen in Einzelbildern angesehen. **Niemand hat den Ton angehört**, die Lippen sind nur grob gemessen (kein Versatz, Übereinstimmung mit der Lautstärke nur 0,31), am Stück hat den Film niemand gesehen.

## Schwache Aufnahmen, bitte neu
Nur nach Messung, nicht nach Gehör: sehr leise geflüstert `du5`, `mann4`, `frau3`, `du3`, `mann8`, `frau6` (beim Anheben kommt Rauschen mit) · `frau3` fängt hart an (0,01 s) · `frau4` beginnt mit rund 0,4 s Zischen · `frau1` beginnt mit Schluchzen, „Bitte!“ kommt erst nach 0,9 s · bei `du7`, `frau1`, `frau4` passte die eigene Messung der Wortzeiten nicht, dort gelten die mitgelieferten · Text nicht sicher bestätigt bei `du1`, `du3`, `du4`, `du5`, `frau3`, `frau4`, `frau5`, `frau6`, `mann0` (die Prüfung ist bei kurzen oder geflüsterten Sätzen schwach): einmal anhören.
