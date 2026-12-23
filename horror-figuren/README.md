# Horror-Baukasten

20 Gruselfiguren, 20 Orte, 20 Zeichenstile. Alles frei mischbar, eigenes Design (Look: Tuschelinien, flächige Farben, harte Schatten).

| Ordner | Inhalt |
|---|---|
| `bilder/` | Übersichten und Einzelbilder (1080 × 1920) |
| `web/index.html` | Baukasten zum Selbermischen (Figur, Ort, Stil, Gesicht, Haltung) |
| `web/modelle/*.glb` | Die Figuren mit Mixamo-Knochen und Gesichtsausdrücken (blinzeln, grinsen, schrei, angst, wut, traurig, zaehne, offen …) |
| `web/maschine.js` | Zeichnet die Tuschelinien und Stile |
| `web/welten.js`, `web/bausteine.js` | Die Orte |
| `web/paare.js` | Stile, Posen, Kameras |
| `bau/` | Baut die Figuren neu: `bash hol_daten.sh /tmp/mhdata && python3 alle.py [namen]` |
| `film/` | Kurzfilm „Kasse 1“: `bash bau.sh <build-ordner>` (Zeitplan, Bilder, Ton, Schnitt) |
| `kasse-1.mp4` | Der fertige Film |

Neuer Film: Stimmen nach `film/stimme/` legen, Reihenfolge in `film/plan.py` (`FOLGE`) und Einstellungen in `web/film.js` (`E_(…)`) ändern.

Grundkörper und Teile der Kleidung: MakeHuman/MPFB (CC0). Schrift: Montserrat (OFL). Stimmen: ElevenLabs. Musik und Geräusche: selbst erzeugt (`film/ton.py`).
