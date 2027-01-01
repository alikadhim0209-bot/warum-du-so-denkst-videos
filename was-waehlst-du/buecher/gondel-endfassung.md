# Endfassung „40 Meter hoch: Der Retter klopft“ rechnen

Stand 01.01.2027: Vorschau mit echten Stimmen und Geräuschen ist geprüft. **Endfassung erst rechnen, wenn der Boss-Chat das Zeichen gibt.** Nichts einplanen, nichts hochladen. Stimmen, Geräusche und jede Fassung mit Ton gehören nie in ein öffentliches Repo.

## Einmal einrichten (rund 3 Minuten)
```
pip install -q numpy scipy pillow soundfile trimesh espeakng-loader
cd horror-figuren && python3 bau/hol_daten_paket.py /tmp/mhdata && (cd web && npm i three@0.170.0 --no-save --silent)
for n in lea jonas retter frau; do MH_DATA=/tmp/mhdata python3 bau/gondel.py $n & done; wait
```
Privates Repo `Claude-AI` anhängen und flach klonen (Zweig `claude/bold-cerf-z1u105`), dazu die Horror-Klänge:
```
cd <klon> && git fetch --depth 1 origin claude/affectionate-gates-2uiy6z && git archive FETCH_HEAD klaenge | tar x -C /home/user
```

## Rechnen
```
bash film/gondel-fertig.sh vorschau <arbeitsordner> <klon> /home/user/klaenge    # 540 x 960, 15 Bilder je Sekunde, rund 7 Minuten
bash film/gondel-fertig.sh ende     <arbeitsordner> <klon> /home/user/klaenge    # 1080 x 1920, 30 Bilder je Sekunde, rund 1 Stunde auf 4 Kernen
```
Im Hintergrund starten. Nach einem Abbruch denselben Befehl noch einmal, er macht beim nächsten Bild weiter. Ergebnis: `<arbeitsordner>/gondel-ende.mp4`. Am Schluss muss „bestanden“ stehen.

## Neue Aufnahmen
1. Neue Dateien gleich benannt (`retter0.mp3` …) samt `zeiten.json` nach `zentrale/sounds/stimmen/gondel` legen, Klon holen.
2. Zuerst `vorschau` rechnen. Das Programm merkt neue Aufnahmen selbst, misst die Wortzeiten nach, schreibt `gondel-zeiten.json` und verschiebt Schnitte, Mund, Untertitel und Geräusche. In `<arbeitsordner>/stimmen.txt` steht je Satz, was auffällt.
3. In der Ton-Ausgabe muss der Abstand je Satz mindestens 18 dB sein (ein `!` heißt zu wenig). Lautstärken stehen in `film/ton-gondel.py`.
4. Einzelbilder ansehen, dann `ende`.
5. `gondel-zeiten.json` und `gondel-zeiten.stand` pushen, sonst nichts.

## Was anders ist als in `gondel-ton.md`
- Die mitgelieferten Wortzeiten werden nicht benutzt: 12 von 21 letzten Wörtern enden dort 0,2 bis 0,6 s nach dem Ton. Alle Zeiten sind aus den Aufnahmen nachgemessen (`film/stimmpruefe.py`).
- Nachklopfen in E1, Blick in E8 und E16, Kameraflug in E11 („Wegen ihr.“ bei der FRAU) und der Schnitt zurück zu DU in E20 („Schreib es“) hängen jetzt am Wort.
- Nach „Das geht nur von innen.“ 0,4 s mehr Ruhe, damit vor den Fäusten (3. Schreck) Stille ist.
- Zusätzliche Klänge aus der Sammlung: `stahltuer_1` und `alltag-gluehbirnen_klirren` (2. Schreck), `faust_tuer_1`, `klassentreffen_faeuste_stahl`, `alltag-gluehbirnen_klirren` (3.), `knochen_brechen_1` (4.), `schreck_schlag_2` und `faust_tuer_1` (1.), `herzschlag_handy` (E16).

## Nur Ersatz, kein eigener Klang in der Sammlung
Knöchel auf dickem Kabinenglas (Ersatz `klopfen`, klingt nach Holz) · Klemme rutscht auf Stahlseil (Ersatz `effekt-schnur_sirrt`) · Eis wächst auf Glas (Ersatz `holz_frost_1`).
