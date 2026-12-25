# Three.js-Kern (zweites Renderverfahren neben Blender)

## Zweck
- Gemeinsamer, getesteter Kern für Videos mit Three.js statt Blender.
- Gilt nur, wenn Ali vor der Produktion **Three.js** wählt (sonst Blender wie bisher).
- Alles per Code (A4), Bild für Bild deterministisch: Bild n → t = n/30. Gleiches Bild = gleiches Ergebnis (geprüft per Prüfsumme).
- Kein Blender, keine 2-Blender-Sperre nötig. Rendert über die Grafikkarte (Windows: Edge/ANGLE D3D11) oder in der Cloud ohne Grafikkarte über SwiftShader (Software).

## Aufbau
- `kern/zeit.js`: FPS 30, `bildZuZeit`, Zufall mit Seed, Easing, `streckenAnteil` (Anlauf/Auslauf).
- `kern/buehne.js`: Renderer 1080×1920 (Vorschau 540×960), sRGB, ACES, Schatten, Kamera 9:16; `registriere(fn)` → `window.zeichneBild(n)`.
- `kern/licht.js`: `sonne`, `mond` (sichtbare Scheibe + Himmelslicht + Schatten, `folge()` zentriert Schatten), `lampe` (Birne, Schirm, Kabel/Fuß).
- `kern/kamera.js`: `Kamerafahrt` (Keyframes, Catmull-Rom, Easing), `pushIn` (A2 Standbild-Regel), `mitfahren`.
- `kern/figur.js`: Figur mit echtem Skelett (THREE.Bone): Becken → Wirbel → Brust → Hals → Kopf; Schulter → Oberarm → Unterarm → Hand → 4 Finger × 2 Glieder + Daumen × 2; Oberschenkel → Unterschenkel → Fuß → Zehen. Teile hängen fest an Knochen. `setze(name,{x,y,z})` klemmt auf echte Gelenkgrenzen (Knie nur nach hinten, Ellbogen nur nach vorn). Gesicht: Lider, Mund, Pupillen, Brauen. Links der Figur = +X, Blick = +Z.
- `kern/bewegung.js`: `Gehen` (Bein-IK, Fuß steht fest an Weltpunkt, Abrollen Ferse→Ballen, Arme gegengleich, Becken wippt, Anlauf/Auslauf, endet mit beiden Füßen am Boden), `stehen` (Atmen, Gewicht verlagern), `blinzelPlan`/`blinzeln`, `mundOffen` (Lippen aus Wortzeiten), `schaueZu`, `gesicht`.
- `kern/welt.js`: `boden` (gras/asphalt/erde/fliesen), `himmel` (+ Nebel), `wolken`, `baum` (wiegt im Wind), `laterne`, `stein`.
- `render/render.mjs`: Chromium/Chrome/Edge headless + DevTools-Protokoll + ffmpeg. Einziges Pflicht-Paket: three (`npm install`).
- `beispiel/`: Testszene (Figur geht 3 s, Kamera fährt mit, Sonne mit Schatten, Blinzeln). `test_ausgabe.mp4`, `figur_vorn.png`.
- three r187 kommt per `npm install` nach `node_modules/three` im Paket-Ordner (anderer Pfad: Umgebungsvariable `THREE_PFAD`).

## Produktion anlegen
1. Ordner `film/<produktion>/` im Paket anlegen.
2. `index.html` und `szene.js` aus `beispiel/` kopieren (Import-Map bleibt gleich: `three`, `three/addons/`, `kern/`).
3. In `szene.js` nur Kern-Module importieren (`import { erstelleFigur } from 'kern/figur.js'`), Welt bauen, pro Bild in `b.registriere((t, n) => { ... })` alles aus `t` setzen. Nie `Date.now()`, `Math.random()` oder Aufsummieren über Bilder.
4. Neue Figuren/Orte als eigenes Modul im Produktionsordner; Wiederverwendbares nach A8 in `figuren\` sichern.
5. Vorher A4-Liste in jeden Agenten-Auftrag (Skelett, Fußkontakt, Hände, Licht, Perspektive …).

## Rendern
- Einzelbild prüfen: `node render/render.mjs <ordner> --bild 45 [--vorschau] [--param ansicht=vorn]`
- Vorschau (540×960): `node render/render.mjs <ordner> --sekunden 35 --vorschau` → `<ordner>/ausgabe/vorschau.mp4`
- Voll (1080×1920, 30 fps, H.264, yuv420p, CRF 17): `node render/render.mjs <ordner> --sekunden 35` → `ausgabe/final.mp4`
- Optionen: `--aus datei.mp4`, `--von <bild>`, `--pngs` (Einzelbilder), `--ton ton.wav`, `--server` (im Browser ansehen).
- Gemessen (Beispiel, RTX 5070): Vorschau ca. 31 Bilder/s, voll ca. 12 Bilder/s inkl. PNG + x264.
- Erst Vorschau ansehen und reparieren, dann voll rendern (A1).

## Ton (ffmpeg)
- Stimmen: ElevenLabs (A3), Geräusche/Musik nur Pixabay (A3). Wortzeiten aus ElevenLabs-Zeitstempeln oder faster-whisper → `mundOffen(t, wortzeiten)`.
- Mischen, Beispiel (Stimme vorn, Musik geduckt, Geräusch bei 1,2 s):
  ```
  ffmpeg -i stimme.wav -i musik.mp3 -i schritt.wav -filter_complex
   "[1]volume=0.25[m];[m][0]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=300[md];
    [2]adelay=1200|1200,volume=0.6[s];[0][md][s]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]"
   -map "[a]" -t 35 ton.wav
  ```
- Anlegen: `node render/render.mjs <ordner> --sekunden 35 --ton ton.wav` (AAC 192k, auf Videolänge geschnitten).
- Danach Alis Vor-Versand-Check (A1).

## Visual Quality Engine (opt-in, 12.12.2026)
- **Aus ist Standard.** Ohne `qualitaet` wird `kern/visual_quality.js` nicht geladen; jedes Bild bleibt pixelgleich wie vorher (Slenderman-Bild 400 und 1500 per Prüfsumme geprüft).
- **Einschalten:** `--param qualitaet=HIGH` (mehrere Parameter mit `&`: `--param "ort=bad&qualitaet=HIGH"`) oder im Code `erstelleBuehne({ qualitaet: 'HIGH' })`. Profile: `PREVIEW` (schnell, ohne AO/Bloom), `STANDARD`, `HIGH`, `CINEMATIC` (2× Supersampling). Werte: `kern/visual_quality.json` (eine Quelle für JS, Blender und QA).
- **Was sie macht:** AgX-Tonemapping, weiche Schatten (größere Karten, Punktlicht-Schatten), GTAO-Kontaktschatten (deterministisch), Spiegelungen per Würfelaufnahme je Raum (Spiegel, Glas, Fliesen, Lack, Metall, Schnee, Nässe; nach Rauheit unscharf, innen boxprojiziert), indirektes Licht (Lichtsonde aus der Aufnahme), Licht-Rig je Umgebung, Lichter an leuchtenden Objekten (`licht_*`, `blaulicht*`), Nebel/Lichtkegel, dezente Nachbearbeitung (Bloom nur über HDR-Schwelle, Korn, Vignette, Farbsaum, Schärfe, Farbstimmung).
- **Comic-Stil bleibt:** Figuren behalten Toon-Material und schwarze Kontur; Figuren (Bone/SkinnedMesh oder `userData.vqFigur`) werden nicht umgebaut.
- **Umgebungen:** schlafzimmer, kinderzimmer, bad, esszimmer, wohnzimmer, flur, innenhof, winterhof, gasse, dorfstrasse, kornfeld (+ innen/aussen_allgemein). Erkannt aus (1) GLB-Szenen-Extras `umgebung_zonen` (Boxen), (2) `umgebung`, (3) Objektnamen (+ Raumgrenzen per Strahl). Zwischen Räumen wird nach Kameraposition weich überblendet. Erzwingen: `vq.umgebung('bad')`.
- **In der Produktion (szene.js):**
  ```js
  const b = erstelleBuehne();
  const vq = await b.qualitaetLaden();      // null, wenn aus
  vq?.welt(glb.scene);                      // VOR stilisiere(): Rauheit/Metall aus dem GLB merken
  stilisiere(glb.scene);                    // wie bisher
  vq?.fokus([x, y, z]);                     // optional Tiefenschärfe (HIGH/CINEMATIC)
  b.registriere((t, n) => { ... });         // Rest unverändert
  ```
  Eigener EffectComposer der Produktion: Licht, Material und AgX wirken automatisch; AO/Bloom/Nachbearbeitung mit `vq.erweitereComposer(composer, renderPass)` anhängen.
- **Prüfen:** `node render/render.mjs <ordner> --bild 30 --param qualitaet=HIGH --bericht bericht.json` (Szenenbericht: Lichter, Schatten, Materialien, Zonen, Belichtung) und `node render/visual_qa.mjs <bild|ordner|video.mp4> [--fps 2] [--szene bericht.json] [--json qa.json]` → ERROR / WARNING / INFO / PASS (Über-/Unterbelichtung, Schwarz-/Weißbild, flaches Licht, Lichthof, Rauschen, Unschärfe, Farbstich, schwarze Ränder). Exit-Code 2 bei ERROR.
- **Teile zum Testen abschalten:** `--param "qualitaet=HIGH&vqaus=ao,bloom,post,gi,himmel,praktisch,reflexion,verlauf,kegel"`.
- **Blender-Seite:** `visual_quality_engine/blender/vqe_material.py` (nicht im Paket, nur für 3D-Produktionen) (nur bauen, nie rendern): `pbr_alle()` (Materialklassen, Rauheit/Metall/Klarlack), `bevel_alle()`, `setze_umgebung(name, zonen=[zone(...)])`, `exportiere_vq(pfad)`. Beispiel `vq_test_glb.py`, Start nur über die Sperre `blender/bl.py` (höchstens 2 Blender).
- **Gemessen (RTX 5070, 1080×1920, Winterhof mit Figur):** ohne Engine 9,4 B/s · PREVIEW 9,1 · STANDARD 3,8 · HIGH 4,1 · CINEMATIC 3,5 B/s (Vorschau 540×960: 16,5 / 10,1 / 9,8 / 8,3). 35 s HIGH voll ≈ 4,5 min.
- **Upgrade v2 (14.12.2026, opt-in je Modul):** `vq2=licht,grading,material,dekor|alle` (URL) bzw. `erstelleBuehne({ qualitaet, vq2 })` → `kern/visual_quality_v2.js`, Werte `visual_quality.json` → `v2`. Figuren bleiben bitgleich. Die Anleitung dazu liegt nur auf Alis PC (nicht im Paket).
- **Grenzen:** Figuren erscheinen nicht in Spiegeln/Spiegelungen (Aufnahme nur Welt, einmal je Szene, statisch); kein Bewegungsunschärfe; Normal-/Bump-Maps aus Blender werden nicht gebacken; Lichtkegel sind einfache Kegel, kein echtes Volumenlicht.

## Grenzen
- Figur ist eine Segment-Figur (feste Teile an Knochen), kein verformtes Haut-Mesh: an Gelenken leichte Kugel-Übergänge.
- Gehen nur geradeaus zwischen zwei Punkten; Start/Ende in Schrittstellung (hintere Ferse leicht angehoben), kein „Füße beisetzen“. Kurven, Rennen, Treppen, Sitzen, Greifen mit Arm-IK fehlen noch.
- Lippen-Sync nur Auf/Zu aus Wortzeiten (keine Mundformen/Viseme).
- Haare/Kleidung bewegen sich nicht physikalisch; nur einfache Requisiten, keine Fahrzeuge/Innenräume im Kern.
- Kein Bewegungsunschärfe/Raytracing; Bildqualität unter Blender Cycles, dafür viel schneller.
- Kamera-Schatten nur im Bereich `schattenBereich` um den mit `folge()` gesetzten Punkt.

## Markenzeichen (Ali 13.12.)
- `kern/markenzeichen.js`: `aufShirt(brustKnochen)` (rechts auf der Brust), `wandRahmen(szene,{pos,blick})`, `aufGegenstand(objekt,{pos,normale})`. Pflicht in jedem Horror-Video und auf Dunkle.Akte/Eng.AliClips (CLAUDE.md Teil B). Testbild: `beispiel/markenzeichen_test.png`.
