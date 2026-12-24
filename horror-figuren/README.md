# Horror-Baukasten

20 Gruselfiguren, 20 Orte, 20 Zeichenstile. Alles frei mischbar, eigenes Design (Look: Tuschelinien, flächige Farben, harte Schatten).

| Ordner | Inhalt |
|---|---|
| `bilder/` | Übersichten und Einzelbilder (1080 × 1920) |
| `web/index.html` | Baukasten zum Selbermischen (Figur, Ort, Stil, Gesicht, Haltung) |
| `web/modelle/*.glb` | Die Figuren (20 plus Beamter, Mara, Entführer, Polizist für „Einmal Hawaii“ und Timo, Frau, Mann für „Säule vier“) mit Mixamo-Knochen und Gesichtsausdrücken (blinzeln, grinsen, schrei, angst, wut, traurig, zaehne, offen …) |
| `web/maschine.js` | Zeichnet die Tuschelinien und Stile |
| `web/mimik.js` | 37 Gefühle aus einzelnen Gesichtsmuskeln |
| `web/bewegung.js` | Bewegung: Gehen, Gesten, Blick, Atem, Lippen, Hände an Gegenständen |
| `web/griffe.js` | Fingerhaltung am Handy, berechnet von `film/griff.js` |
| `web/welten.js`, `web/bausteine.js` | Die Orte |
| `web/paare.js` | Stile, Posen, Kameras |
| `bau/` | Baut die Figuren neu: `bash hol_daten.sh /tmp/mhdata && python3 alle.py [namen]` |
| `einmal-hawaii.mp4` | Kurzfilm: Eine Entführte ruft den Notruf und bestellt eine Pizza, der Entführer steht hinter ihr |
| `saeule-vier.mp4` | Kurzfilm: Ein Tankwart sieht einen Mann im Auto einer Kundin und schließt sich mit ihr ein (Drehbuch: `film/saeule-vier.md`) |
| `film/` | Filmwerkstatt: `bash bau.sh <build-ordner> [hawaii\|saeule-vier]` (Zeitplan, Bilder, Ton, Schnitt). `kasse` ist ein früherer Entwurf im Supermarkt, nicht fertig gerendert |

**Vor jedem neuen Film `FILMREGELN.md` lesen** (feste Regeln aus dem Feedback).

Prüfen (jeweils `NODE_PATH=$(npm root -g) node film/<datei> <build-ordner>`, Film mit `FILM=<name>` davor wählen, je unter einer Minute): `pruefe.js` findet ruckartige Bewegungen und Hände im Kopf, `griffpruefe.js` findet Finger im Handy (Soll: 0 Bilder), `griff.js` berechnet den Griff neu.

Eigene Musik und Effekte: als WAV (48 kHz, stereo) in einen Ordner legen und `KLAENGE=<ordner>` vor den Aufruf setzen; Namen und Einsatzstellen stehen in `film/ton.py`. Ohne Ordner wird die Musik künstlich erzeugt.

Neuer Film: Stimmen nach `film/stimme/` legen, Reihenfolge in `film/<name>.py` (`FOLGE`), Einstellungen in `web/film-<name>.js` (`E_(…)`), Geräusche in `film/ton-<name>.py` (nur Hawaii: `film/ton.py`).

Grundkörper und Teile der Kleidung: MakeHuman/MPFB (CC0). Schrift: Montserrat (OFL). Stimmen: ElevenLabs. Geräusche: selbst erzeugt (`film/ton.py`). Musik und Schreckeffekte in `einmal-hawaii.mp4`: vom Auftraggeber gelieferte Dateien (nicht im Repository, Rechte dort prüfen).
