# „Die 110 ruft an“: Weg zur Endfassung

Kennwort `anruf110`, hochkant 1080 x 1920, 30 Bilder je Sekunde. Mit den Aufnahmen vom 01.01.2027 ist der Film 1:20,7 lang. Stimmen, Geräusche, fertige Bilder und Videos kommen **nie** in dieses Repo.

## 1. Einrichten (einmal je Chat, rund 3 Minuten)
```
# im Hauptordner des Repos: unveränderte Dateien des Films aus ihrem Zweig dazuholen (nur lesen, dort nichts ändern, nicht mit einchecken)
git fetch origin claude/wahl-anruf110 && git checkout FETCH_HEAD -- horror-figuren/bau/anruf110.py horror-figuren/film/anruf110-{bilder,film,probe}.js was-waehlst-du/buecher/anruf110-{ton,texte}.md && git reset -q
cd horror-figuren
pip install -q numpy scipy pillow soundfile trimesh
python3 bau/hol_daten_paket.py /tmp/mhdata; (cd web && npm i three@0.170.0 --no-save --silent)
export MH_DATA=/tmp/mhdata NODE_PATH=$(npm root -g)
python3 bau/anruf110.py; bash film/laute-einrichten.sh
```
Aus dem privaten Repo (nur lesen): Stimmen `zentrale/sounds/stimmen/anruf110/`, Geräusche `zentrale/sounds/` (Zweig `claude/bold-cerf-z1u105`) und `klaenge/` (Zweig `claude/affectionate-gates-2uiy6z`).

**Achtung:** Zeitplan (`anruf110_plan.py`, `anruf110.md`), `web/film-anruf110.js` und `web/ort-hausflur.js` gelten in der Fassung hier auf `claude/k1-horror`. Die im Zweig `claude/wahl-anruf110` sind älter und passen nicht zu den echten Stimmen.

## 2. Ein Befehl für alles
```
bash film/anruf110-endfassung.sh <stimmen> <zentrale/sounds> <klaenge> <build>            # groß, 30 Bilder
bash film/anruf110-endfassung.sh <stimmen> <zentrale/sounds> <klaenge> <build> .5 15      # kleine Vorschau
```
**Neue Aufnahmen:** gleiche Dateinamen, am Ende `1 30 neu` (oder `.5 15 neu`) anhängen. Dann werden die Wortzeiten frisch gemessen (`anruf110-zeiten.json`), und Zeitplan, Lippen, Untertitel, Bewegungen, Geräusche und Schrecke rücken von selbst mit. Immer zuerst die kleine Vorschau ansehen. Getestet mit dem Neuschnitt der Zentrale vom 01.01.: alles bestanden, Film dann rund 1:21.

Die Zeiten hier gehören zum **ersten** Schnitt (Vorschau vom 01.01.). Im privaten Repo liegt inzwischen der Neuschnitt, darum beim nächsten Mal auf jeden Fall `neu` anhängen.

**Dauer:** kleine Vorschau rund 10 Minuten, große Fassung rund 35 bis 50 Minuten (gemessen 1,2 Bilder je Sekunde, 2.421 Bilder, 4 Kerne), am besten im Hintergrund laufen lassen.

Bricht das Rechnen ab, denselben Befehl ohne `neu` noch einmal: fertige Bilder bleiben. Ergebnis: `<build>/anruf110.mp4`, Stimmenprüfung in `<build>/stimmen.txt`.

## 3. Was „bestanden“ heißt
- Lippen (`lippenpruefe`), Geräusche (`tonpruefe`), Schrecke (`schreckton`, am fertigen Video): alle müssen „bestanden“ sagen.
- `laufpruefe` meldet 8 bis 9 Stellen „gegen Hindernis“: Umschnitte innerhalb einer Einstellung (rund 5,8 / 9,4 / 35,4 s) und der gewollte Lauf gegen die Tür (rund 75,1 / 79 s). Kommt etwas Neues dazu, ansehen.

## 4. Vor der großen Rechnung entscheiden
- Die Stimmen werden mit dem bezahlten Konto neu aufgenommen, darauf warten. Im ersten Schnitt war `stimme2` beschädigt: Der Anfang fehlt („Sie“ ist praktisch weg, „sehen“ angeschnitten). Weniger schlimm, aber hart angeschnitten: `du3`, `notruf3`, `du9`, `notruf1` („Von“ fast verschluckt).
- Die Stimmen stammen aus einem kostenlosen Zugang. Vor einer Veröffentlichung muss Ali das entscheiden.
- Zusammen mit den neuen Stimmen beheben (Zeiten der Vorschau vom 01.01.): Mützenschirme der zwei stecken bei 57,2 s ineinander (E14), innere Arme und Schultern berühren sich bei 58,7 s (E14) und 66,7 s (E16): Figuren etwas auseinanderrücken.
- Ebenfalls dann: E13 rotes Dreieck am Mann weg, innerer Mundrand glatter; E3 Zeigefinger deutlicher gestreckt.
