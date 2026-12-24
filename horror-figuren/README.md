# Horror-Baukasten

20 Gruselfiguren, 20 Orte, 20 Zeichenstile. Alles frei mischbar, eigenes Design (Look: Tuschelinien, flächige Farben, harte Schatten).

| Ordner | Inhalt |
|---|---|
| `bilder/` | Übersichten und Einzelbilder (1080 × 1920) |
| `web/index.html` | Baukasten zum Selbermischen (Figur, Ort, Stil, Gesicht, Haltung) |
| `web/modelle/*.glb` | Die Figuren (20 plus Beamter, Mara, Entführer, Polizist für „Hawaii“; Adele, Paul, Rezeption für „Zimmer 13“) mit Mixamo-Knochen und Gesichtsausdrücken (blinzeln, grinsen, schrei, angst, wut, traurig, zaehne, offen …) |
| `web/maschine.js` | Zeichnet die Tuschelinien und Stile |
| `web/mimik.js` | 37 Gefühle aus einzelnen Gesichtsmuskeln |
| `web/bewegung.js` | Bewegung: Gehen, Gesten, Blick, Atem, Lippen, Hände an Gegenständen |
| `web/griffe.js` | Fingerhaltung am Handy, berechnet von `film/griff.js` |
| `web/welten.js`, `web/bausteine.js` | Die Orte |
| `web/paare.js` | Stile, Posen, Kameras |
| `bau/` | Baut die Figuren neu: `bash hol_daten.sh /tmp/mhdata && python3 alle.py [namen]` |
| `einmal-hawaii.mp4` | Kurzfilm: Eine Entführte ruft den Notruf und bestellt eine Pizza, der Entführer steht hinter ihr |
| `schaffner.mp4` | Kurzfilm „Der letzte Schaffner“: Im Nachtzug bittet ein Fremder eine junge Frau, so zu tun, als kenne sie ihn |
| `zimmer13.mp4` | Kurzfilm: Die „Rezeption“ ruft nachts eine alte Dame im Hotelzimmer an und warnt sie vor dem Pagen |
| `web/hoerer.js` | Telefonhörer mit Spiralkabel: Form, Lage am Kopf, Griff (`griffe-zimmer13.js`, berechnet von `film/griff-zimmer13.js`) |
| `film/` | Filmwerkstatt: `bash bau.sh <build-ordner> [hawaii\|schaffner\|zimmer13]` (Zeitplan, Bilder, Ton, Schnitt). `kasse` ist ein früherer Entwurf im Supermarkt, nicht fertig gerendert |

**Vor jedem neuen Film `FILMREGELN.md` lesen** (feste Regeln aus dem Feedback).

Prüfen (jeweils `NODE_PATH=$(npm root -g) node film/<datei> <build-ordner>`, je rund 3 Sekunden): `pruefe.js` findet ruckartige Bewegungen und Hände im Kopf, `griffpruefe.js` findet Finger im Handy (Soll: 0 Bilder), `griff.js` berechnet den Griff neu. Für einen anderen Film `FILM=schaffner` davorsetzen (Griff zusätzlich `FAELLE='[["a","Right",1856]]'` = Figur, Hand, Bildnummer).

Eigene Musik und Effekte: als WAV (48 kHz, stereo) in einen Ordner legen und `KLAENGE=<ordner>` vor den Aufruf setzen; Namen und Einsatzstellen stehen in `film/ton.py`. Ohne Ordner wird die Musik künstlich erzeugt.

Neuer Film: Stimmen nach `film/stimme/` legen, Reihenfolge in `film/<name>.py` (`FOLGE`), Einstellungen in `web/film-<name>.js` (`E_(…)`), Geräusche in `film/ton.py` (eigene Datei je Film: `film/ton-<name>.py`; bei „Der letzte Schaffner“ ist alles selbst erzeugt, auch die Musik).

Grundkörper und Teile der Kleidung: MakeHuman/MPFB (CC0). Schrift: Montserrat (OFL). Stimmen: ElevenLabs. Geräusche: selbst erzeugt (`film/ton.py`). Musik und Schreckeffekte in `einmal-hawaii.mp4`: vom Auftraggeber gelieferte Dateien (nicht im Repository, Rechte dort prüfen).
