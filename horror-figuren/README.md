# Horror-Baukasten

20 Gruselfiguren, 20 Orte, 20 Zeichenstile. Alles frei mischbar, eigenes Design (Look: Tuschelinien, flächige Farben, harte Schatten).

| Ordner | Inhalt |
|---|---|
| `bilder/` | Übersichten und Einzelbilder (1080 × 1920) |
| `web/index.html` | Baukasten zum Selbermischen (Figur, Ort, Stil, Gesicht, Haltung) |
| `web/modelle/*.glb` | Die Figuren (20 plus Beamter, Mara, Entführer, Polizist für den Film) mit Mixamo-Knochen und Gesichtsausdrücken (blinzeln, grinsen, schrei, angst, wut, traurig, zaehne, offen …) |
| `web/maschine.js` | Zeichnet die Tuschelinien und Stile |
| `web/welten.js`, `web/bausteine.js` | Die Orte |
| `web/paare.js` | Stile, Posen, Kameras |
| `bau/` | Baut die Figuren neu: `bash hol_daten.sh /tmp/mhdata && python3 alle.py [namen]` |
| `einmal-hawaii.mp4` | Kurzfilm: Eine Entführte ruft den Notruf und bestellt eine Pizza, der Entführer steht hinter ihr |
| `film/` | Filmwerkstatt: `bash bau.sh <build-ordner> [hawaii]` (Zeitplan, Bilder, Ton, Schnitt). `kasse` ist ein früherer Entwurf im Supermarkt, nicht fertig gerendert |

Neuer Film: Stimmen nach `film/stimme/` legen, Reihenfolge in `film/<name>.py` (`FOLGE`), Einstellungen in `web/film-<name>.js` (`E_(…)`), Geräusche in `film/ton.py`.

Grundkörper und Teile der Kleidung: MakeHuman/MPFB (CC0). Schrift: Montserrat (OFL). Stimmen: ElevenLabs. Musik und Geräusche: selbst erzeugt (`film/ton.py`).
