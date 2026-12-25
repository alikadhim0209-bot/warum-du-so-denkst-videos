# Anime-Stil „Stil 3 Tusche Plus“ – Code-Paket für die Cloud

Dieses Paket läuft allein. Es braucht keinen Zugriff auf Alis PC.
Getestet auf Windows (aus diesem Ordner heraus). Für Linux vorbereitet, dort aber noch nicht gelaufen (siehe Abschnitt 9).

- Flache 2D-Figuren (One-Piece-Besetzung), jedes Bild neu gezeichnet, mit Skelett.
- Three.js, orthografische Kamera, 1080 × 1920, 30 Bilder/s. Intern 2× gerechnet, dann scharf verkleinert.
- Film-Motor mit dem ganzen Film „ruffyleben01“ als Beispiel (204 Sätze, ca. 13 Minuten, alle Szenen und Orte).
- Regeln, Stil und Bilder stehen in `../doku` (`01_STIL_HANDBUCH`, `02_FIGUREN_UND_ORTE_KATALOG`, `03_FILM_BAUEN`, je als PDF und `.md`) und `../bilder`. Dort zuerst lesen.

---

## 1. Installation in der Cloud (Linux), Schritt für Schritt

```bash
# 1. Node 22 oder neuer (der Renderer nutzt das eingebaute WebSocket)
node -v            # muss v22 oder höher zeigen

# 2. In den Paket-Ordner gehen und three + Ersatzschriften laden
cd code
npm install        # lädt three 0.187.0, @fontsource/archivo-black, @fontsource/gelasio

# 3. Browser und ffmpeg (Debian/Ubuntu, als root oder mit sudo)
apt-get update && apt-get install -y chromium ffmpeg fonts-liberation fonts-dejavu-core
#    Ubuntu ohne chromium-Paket (dort nur als snap): Chrome direkt laden
#    npx --yes @puppeteer/browsers install chrome@stable --path ./chrome
#    export CHROME_PFAD=$(ls -d $PWD/chrome/chrome/*/chrome-linux64/chrome | tail -1)
#    Fehlen Bibliotheken: apt-get install -y libnss3 libatk-bridge2.0-0 libgbm1 libasound2 libxkbcommon0 libgtk-3-0

# 4. In Containern läuft der Browser meist nur ohne Sandbox
export RENDER_NO_SANDBOX=1      # als root passiert das automatisch

# 5. Schnelltest (ohne Rendern, 2 Sekunden)
npm run pruefe                  # „OK: Skelett, Gelenkgrenzen, Füße, Bewegung und Formen in Ordnung“

# 6. Erstes Bild einer Figur und erstes Filmbild
npm run muster-bild             # ausgabe/muster.png
npm run film-bild               # ausgabe/film_00300.png (Bild 300 des Films)
```

Nur für die Python-Helfer (Kontrollblätter, PDF): `pip install pillow markdown`.

**Ohne Grafikkarte** rechnet der Browser mit SwiftShader (Software). Das Bild ist gleich, nur langsamer.
Richtwert vom PC mit Grafikkarte: 3–4 Bilder/s. In der Cloud ohne Grafikkarte deutlich weniger. Zuerst messen (siehe 4.).

---

## 2. Ordner

| Ordner | Inhalt |
|---|---|
| `render/render.mjs` | Renderer: startet Chromium ohne Fenster, zeichnet Bild für Bild, ffmpeg macht das MP4 |
| `flach2d/` | Zeichner und alle Figuren. `tusche_plus.js`, `tusche2d.js`, `form2d.js`, `stile.js` = Zeichner. `figur_*_plus.js` = Figuren. `wesen_plus.js` = Tiere und Wesen. `schiffe_plus.js`, `dinge_plus.js`, `menge_plus.js` = Schiffe, Dinge, Menschenmengen. `figur_muster.js` + `welt_hafen.js` = Lehrbeispiel |
| `film/ruffyleben01/` | Der ganze Film als Beispiel. `szene.js` = Zeitleiste. `motor/` = Bühne, Bewegung, Kamera-Helfer, Untertitel, Übergänge, Effekte. `szenen/abschnitt_A…P.js` = alle Szenen. `orte/` = 63 Orte und 10 Baukästen. `daten/zeiten.json` = Satz- und Wortzeiten der Stimme. `figuren/` + `flach2d/` = alte Besetzung für kleine Hintergrundleute |
| `muster/` | Muster-Figur mit Testfilm (`film.js`), Probebild (`probe.js`), Skelett-Prüfung (`pruef_skelett.mjs`), Kontrollblatt (`blatt.py`) |
| `blaetter/<name>_plus/` | Probe-Bühnen je Figur oder Gruppe (Ruffy, Zoro, Nami, Crew, Wesen …). Damit entstehen die Besetzungsblätter |
| `kern/` | Gemeinsamer Three.js-Kern für 3D-Produktionen. Der Anime-Stil braucht ihn nicht, die Seiten erwarten nur den Pfad `/kern/` |
| `anime_studio/` | Python-Planer (Bewegung mit festen Fußpunkten, Regie, Geschichte) + Tests |
| `vorlagen/` | Text der Code-Anleitung, Bau-Skript für das PDF, Muster eines Hauptskripts |

Nicht im Paket: Ton, Stimmen, Musik, fertige Videos, andere Filme. `node_modules/` entsteht erst durch `npm install`.

---

## 3. So hängt es zusammen

- `render.mjs` startet einen kleinen Webserver: `/prod/` = die Produktion, `/flach2d/` = Figuren, `/three/` = three, `/kern/`, `/schrift/`.
- Jede Produktion hat `index.html` (lädt `szene.js` oder `probe.js`). Die Seite stellt bereit: `window.bereit = true`, `window.bildInfo`, `window.zeichneBild(n)`.
- Alles hängt nur an der Zeit `t = n / 30`. Kein Zufall ohne Seed, kein Zähler. Bild n allein ist dasselbe wie im Durchlauf.
- Figuren immer so laden: `import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';` (nicht kopieren).

---

## 4. Befehle (immer aus `code/`)

```bash
W=film/ruffyleben01

# Einzelbild in voller Qualität (Bild n = Sekunde × 30)
node render/render.mjs $W --bild 300 --aus ausgabe/b300.png

# Einzelbild schnell (intern 1× statt 2×)
node render/render.mjs $W --bild 300 --param "o=q:PREVIEW" --aus ausgabe/b300_schnell.png

# Nur einen Abschnitt laden (viel schneller bereit), ohne Untertitel
node render/render.mjs $W --bild 900 --param "o=nur:C;ohneut:1" --aus ausgabe/c900.png

# Vorschau-Clip: halbe Größe, ab Bild 900, 12 Sekunden
node render/render.mjs $W --von 900 --sekunden 12 --vorschau --param "o=nur:C" --aus ausgabe/c.mp4

# Film in voller Qualität, in Stücken (je 600 Bilder = 20 s), mit Ton
node render/render.mjs $W --von 0   --sekunden 20 --ton ton/film.wav --aus ausgabe/teil_000.mp4
node render/render.mjs $W --von 600 --sekunden 20 --ton ton/film.wav --aus ausgabe/teil_001.mp4
# … danach zusammenfügen:
printf "file 'teil_000.mp4'\nfile 'teil_001.mp4'\n" > ausgabe/liste.txt
ffmpeg -f concat -safe 0 -i ausgabe/liste.txt -c copy ausgabe/film.mp4

# Kontaktblatt aus einem Clip (6 Bilder/s)
ffmpeg -y -i ausgabe/c.mp4 -vf "fps=6,scale=216:-1,tile=10x8" -frames:v 1 ausgabe/blatt.png

# Figur: Probebild und Kontrollblatt
node render/render.mjs blaetter/ruffy_plus --bild 0 --param "o=stehen,grinsen,ganz" --aus ausgabe/ruffy.png
python blaetter/ruffy_plus/blatt.py test_v1 "stehen,grinsen,ganz/stehen,wut,kopf/stehen,lachen,mitte"

# Muster-Film (4 s) und Skelett-Prüfung
node render/render.mjs muster --sekunden 4 --param o=film --aus ausgabe/muster_film.mp4
node muster/pruef_skelett.mjs

# Im normalen Browser ansehen
node render/render.mjs $W --server
```

Schalter von `render.mjs`: `--bild n`, `--von n`, `--sekunden s`, `--vorschau`, `--ton datei`, `--aus datei`, `--pngs`, `--param name=wert`, `--bericht datei` (nur mit `--bild`, für den Messmodus), `--server`, `--no-sandbox`.
Parameter des Films (`--param "o=…"`, mit `;` getrennt): `q:PREVIEW`, `nur:C` (auch `nur:C,D`), `ohneut:1`, `test:1`, `test:<name>` (lädt `szenen/_<name>.js`), `mess:von-bis-schritt` (Messmodus: Figurgröße je Bild als Bericht, siehe `../doku/03_FILM_BAUEN`, Abschnitt 8.2).

**Umgebungsvariablen**

| Name | Wirkung |
|---|---|
| `CHROME_PFAD` | Pfad zum Browser. Sonst sucht der Renderer: `/usr/bin/chromium`, `chromium-browser`, `google-chrome`, snap, Puppeteer- und Playwright-Ordner, PATH |
| `RENDER_NO_SANDBOX=1` | Browser mit `--no-sandbox` (Container). Als root automatisch |
| `RENDER_GPU` | `auto` (Standard: Linux = SwiftShader, Windows = Grafikkarte), `swiftshader` (Software erzwingen), `gpu` (Grafikkarte unter Linux versuchen) |
| `RENDER_WARTE_S` | Wartezeit in Sekunden, bis die Seite bereit ist (Standard 180). Der ganze Film lädt alle Abschnitte, das dauert |
| `THREE_PFAD`, `FLACH2D_PFAD` | andere Ordner für three bzw. die Figuren |
| `ANIME_AUSGABE` | Ziel der Python-Helfer (Standard `code/ausgabe`) |

**Regeln beim Rendern**
- Nie zwei Renders gleichzeitig. In der Cloud gibt es keine Warteschlange.
- Nie den ganzen Film neu rendern. Nur geänderte Stücke neu, dann zusammenfügen.
- Lange Renders in Stücken von ca. 600 Bildern. `--pngs`-Bilder danach löschen.
- Erst Bilder/s messen (10-Sekunden-Vorschau), dann die Zeit hochrechnen.

---

## 5. Neue Figur bauen (kurz)

Genau erklärt in `../doku/01_STIL_HANDBUCH` (alle Maße und Regeln) und in `vorlagen/code_anleitung_text.md` (Abschnitt 13 „Neue Figur in 8 Schritten“).

1. Merkmale aufschreiben: Alter, Kopfform, Nase, Haare, Kleidung, mindestens 3 Besonderheiten.
2. Eine nahe Figur kopieren, z. B. `flach2d/figur_ruffy_plus.js` → `flach2d/figur_<neu>_plus.js` (Lehrbeispiel: `figur_muster.js`).
3. Farben ändern: je Material 5 Töne (Grundton, Schatten, Rücklicht, Linie, Glanz).
4. Kopfumriss, Haare, Ohren, Gesichter ändern. Nicht nur die Frisur.
5. Körperbau (Schulterbreite, Gliedlängen, Dicken) und Kleidung ändern.
6. Probe-Bühne kopieren: `blaetter/ruffy_plus/` → `blaetter/<neu>_plus/`, in `probe.js` den Import ändern.
7. Prüfen ohne Rendern: `node blaetter/<neu>_plus/pruef_skelett.mjs`. Dann Kontrollblatt mit `blatt.py`.
8. Bilder groß ansehen (Hände, Gesicht, Gelenke), Fehler beheben.

Pflicht: gleiches Skelett und gleiche Bedienung wie die anderen (`pose`, `gesicht`, `zustand`, `aktualisiere`, `knochen`, `punkte`). Dann laufen alle Bewegungen aus `motor/bewegung_plus.js` sofort.

## 6. Neuen Ort bauen (kurz)

1. Vorbild lesen: `film/ruffyleben01/orte/fuschia.js`. Helfer: `orte/bau_ort.js`, `orte/bau_ort2.js`.
2. Neue Datei `orte/<neu>.js` mit `export function baue(b, opt)`. Sie gibt den Ort zurück (`ort.boden`, `ort.anker`, `ort.zeichne(t)`).
3. Schichten von hinten nach vorn: Himmel, Ferne, Mitte, Boden, Vordergrund. Mindestens 3 bewegte Dinge (Wolken, Vögel, Wasser, Rauch, Leute).
4. Kopfkommentar schreiben: Optionen, Bodenhöhe, Anker.
5. Prüfstand: `szenen/_ort_<x>.js` (Vorbild `szenen/_ort_o1.js`), dann
   `node render/render.mjs film/ruffyleben01 --bild 0 --param "o=test:ort_<x>" --aus ausgabe/ort.png`

## 7. Neue Szene und neuen Film bauen (kurz)

Einzige Grundlage: `film/ruffyleben01/motor/LIESMICH_PLUS.md` (alle Funktionen, Gerüst, Fallen). Muster zum Abschreiben: `szenen/_test_plus.js`.

- Eine Szene: `{ id, von, bis, ut, stark, ein, baue(b) → { zeichne(t) } }`. `von`/`bis` sind Satznummern.
- In `baue(b)`: Ort (`legeOrt`) und Figuren (`figur`) anlegen.
- In `zeichne(t)`, immer in dieser Reihenfolge: Grundhaltung (`ruhe` / `gehen` / `rennen`) → Haltungen → Zusätze (`gefuehl`, `sprechen`, `schauZu` …) → `kamera(…)` → `fertig(fig)`.
- Nie feste Sekunden. Immer `satz(n).start` und `wort(n, 'Text')` aus `motor/zeit.js`.
- Szenen lückenlos: `bis + 1` = `von` der nächsten Szene.

Neuer Film:
1. `film/ruffyleben01` kopieren nach `film/<neu>`. `szenen/abschnitt_*.js` und die Abschnitts-Helfer mit Großbuchstaben (`szenen/hilf_A.js`, `hilf_CD.js` …) löschen. Behalten: `motor/`, `orte/`, `figuren/`, `flach2d/`, `szenen/hilf_plus.js`, `szenen/hilf_faeden.js`, `index.html`, `szene.js`. In `daten/` nur die neue `zeiten.json` lassen.
2. `daten/zeiten.json` neu: `{ dauer, saetze: [{ nr, abschnitt, text, start, ende, woerter: [{ w, s, e }] }] }`. Die Zeiten kommen aus der fertigen Stimme (Whisper). Ohne Stimme: statt `zeiten.json` eine `daten/skript.json` mit `{ "saetze": [{ "nr": 1, "abschnitt": "A", "text": "…" }] }`, dann schätzt der Motor 2,4 s je Satz.
3. Je Abschnitt eine Datei `szenen/abschnitt_A.js` … (`szene.js` lädt A bis P, fehlende werden übersprungen; die Meldung „fehlt noch – übersprungen“ ist dann kein Fehler).
4. Erst am Plan prüfen (Regeln in `../doku`), dann rendern.

---

## 8. Was anders ist als auf Alis PC

| Auf dem PC | Im Paket |
|---|---|
| feste Windows-Pfade | alles relativ zu `code/` oder per Umgebungsvariable |
| Render nur über die Warteschlange | direkt `node render/render.mjs …`, selbst darauf achten: nur ein Render zur Zeit |
| Edge + Grafikkarte (D3D11) | Chromium/Chrome, unter Linux SwiftShader als sicherer Rückfall |
| three aus einem festen Ordner | `npm install` (three 0.187.0, gleiche Version) |
| Schrift Arial Black (Untertitel) und Georgia (Markenzeichen) | fehlen sie, springen die freien Schriften Archivo Black und Gelasio ein (über `npm install`, in `index.html` des Films eingebunden) |
| Figuren in `skills/stickman-story/threejs/flach2d` | `flach2d/` |
| Film in `skills/anime/threejs/ruffyleben01` | `film/ruffyleben01/` |
| Probe-Bühnen in `skills/anime/threejs/<name>_plus` | `blaetter/<name>_plus/` |

Nur in den Kopien geändert: `render/render.mjs`, `film/ruffyleben01/index.html`, 3 Zeilen für die Ersatzschrift (`szene.js`, `motor/buehne2d.js`, `motor/markenzeichen2d.js`), Pfade in `blatt.py`, `bild.sh`, `pruef_skelett.mjs`, `smoke.mjs`, `baue_anleitung.py` und in den Anleitungen. Zeichner, Figuren, Szenen und Orte sind unverändert.

---

## 9. Stand der Tests

- Unter Windows aus diesem Ordner gerendert und mit dem Original verglichen: Figur-Einzelbild (Ruffy), Filmbild 300 und 12000. Ergebnis: Pixel für Pixel gleich.
- Filmbild 300 mit SwiftShader (Software, `RENDER_GPU=swiftshader`): sieht gleich aus, nur feine Kanten weichen minimal ab (0,14 % der Pixel).
- Ersatzschrift Archivo Black unter Windows erzwungen: lädt, Untertitel sehen fast gleich aus (Buchstaben eine Spur schmaler).
- Ohne Rendern: `muster/pruef_skelett.mjs`, `blaetter/ruffy_plus/pruef_skelett.mjs`, `blaetter/wesen_plus/smoke.mjs`, Tests in `anime_studio/tests`.
- Probe am 25.12.2026 als „neuer Chat“ (Windows, Ordner kopiert, nur nach dieser Anleitung): `npm install`, `npm run pruefe`, Ruffy-Einzelbild, Filmbild 300, ein neuer Mini-Film nach Abschnitt 7 (zwei Figuren am Hafen, Winken, Untertitel) als Einzelbild und als 1-Sekunden-Vorschau (MP4 über ffmpeg), Messmodus mit `--bericht`, Kontrollblatt mit `blaetter/ruffy_plus/blatt.py`. Alles lief beim ersten Versuch.
- **Noch nicht unter Linux gelaufen:** Browser-Suche, `--no-sandbox`, SwiftShader unter Linux, die Ersatzschriften im Bild (Zeilenbreite der Untertitel kann leicht abweichen), ffmpeg-Ausgabe, `--ton`, `blatt.py`/`bild.sh`. Beim ersten Lauf in der Cloud ein Bild mit Untertiteln ansehen und mit `../bilder` vergleichen.
- `szenen/_test.js` (altes Muster, `o=test:alt`) verweist auf eine alte Figur, die es so nicht mehr gibt. Nicht benutzen. Nehmen: `o=test:1`.
