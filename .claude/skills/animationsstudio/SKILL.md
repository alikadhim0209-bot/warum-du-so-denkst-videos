---
name: animationsstudio
description: Arbeitet mit dem Blender-Animationsstudio des Nutzers (animationsstudio/) – 9:16-Shorts im Stil der sechs Referenzen (gezeichnet wirkende Figuren mit runden Köpfen und Strichgliedern in reichen 3D-Welten, immer bewegte Kamera, 60-s-„Warum…?“-Geschichten). Verwenden für neue Figuren, Sets, Bewegungen, Kamera-/Licht-Presets, Drehbücher, Testrenders, QA-Berichte, den Ausbau der Phasen 1–6 oder die Produktion eines Videos mit diesem System.
argument-hint: "[Aufgabe, z.B. 'neue Figur Oma' | 'Drehbuch prüfen' | 'Phase 2']"
---

# /animationsstudio – Blender-Studio für 3D-Shorts

Antworte auf Deutsch, kurz, ohne Fachchinesisch. Der Nutzer arbeitet oft vom Handy: Ergebnisse (Bilder, Videos, Berichte) mit `SendUserFile` schicken.

## 0. Zuerst lesen (Pflicht)
1. `animationsstudio/README.md`: Überblick, Stand, Schnellstart
2. `animationsstudio/docs/02_style-bible.md`: verbindlicher Look (Werte stehen auch in `studio/config.py`)
3. `animationsstudio/docs/03_blender-architektur.md`: Ordner, Namen, Bibliotheken, Schnittstellen
4. `animationsstudio/docs/07_umsetzungsplan.md`: aktuelle Phase und offene Entscheidungen
5. Bei Bedarf:
   - `01_referenz-analyse.md`: Messwerte der Referenzen
   - `04_technische-standards.md`
   - `05_qualitaetssicherung.md`
   - `06_werkzeuge.md`

## 1. Umgebung
- **Blender 5.2 LTS.** In der Cloud ggf. installieren:
  ```bash
  curl -L -o /tmp/b.tar.xz https://download.blender.org/release/Blender5.2/blender-5.2.5-linux-x64.tar.xz
  tar -xf /tmp/b.tar.xz -C /opt
  ```
- **Starten:**
  ```bash
  /opt/blender-5.2.5-linux-x64/blender -b --factory-startup -P animationsstudio/scripts/<skript>.py -- <args>
  ```
- **Keine GPU in der Cloud:**
  - `--engine CYCLES --quality preview` (12–16 Samples, ≈ 5–18 s/Bild bei 540×960).
  - Dunst-Volumen in CPU-Vorschauen aus (`with_haze=False`).
  - Compositor läuft auf der CPU (`compositor_device = "CPU"`). Mit GPU-Compositor bricht Blender ohne EGL ab.
- **EEVEE:** nur mit `xvfb-run` (Software-OpenGL, langsam). Für Produktion rendert der Nutzer auf dem PC mit GPU.
- **Rhubarb (Lip-Sync):** Umgebungsvariable `RHUBARB=/pfad/rhubarb`.
  - Download: GitHub-Release 1.13 Linux.
  - Für Deutsch `-r phonetic`.
- **Edge-TTS (Test-Stimme):** `certifi.where` auf `/root/.ccr/ca-bundle.crt` patchen.
- **ElevenLabs:** kostet Credits. Nie ohne Bestätigung und nie doppelt erzeugen.

## 2. Arbeitsregeln
- **Figuren** nur über Steckbriefe `animationsstudio/bibliothek/figuren/<id>.json` ändern. Danach `01_build_library.py` laufen lassen.
- **Eigene Figuren, Orte und Geschichten.** Nichts aus den Referenzen nachbauen. Alles im Bild ist deutsch.
- **Bibliotheksfunktionen bleiben deterministisch und datengesteuert.** Neue Fähigkeiten kommen als Funktion in das passende `studio/`-Modul, nie als Einmal-Code in eine Szene.
- **Blender-5.x-API:**
  - Actions mit Slots: F-Curves über `util.fcurves_of`.
  - Compositor über `scene.compositing_node_group`.
  - Tonspuren über `sequence_editor.strips`.
  - Mix-Node-Sockets nach Typ wählen (`materials._in/_o`).
  - Kein Welt-Volumen (schluckt in Cycles Sonne und Himmel) → `lighting.haze()`.
- **Bewegungen:** Spätere Aktionen ersetzen frühere im selben Zeitraum (`motion.clear_keys`). Drehen nur über `motion.turn`/`turn_to` (mit Schritten), sonst rutschen die Füße. Für Dialoge `camera.frame_group` statt `frame_character` nutzen.
- **Erst prüfen, dann rendern:** `02_test_scene.py … --nur-qa` baut die Animation und prüft sie in Sekunden. Rendern erst bei 0 FEHLER. Vorschau-Renders mit `qa.run(..., preview=True)` prüfen.
- **Nach jeder Änderung testen:**
  1. passender Test in `02_test_scene.py`
  2. QA (`studio.qa`, `pipeline/check_drehbuch.py`, `pipeline/qa_video.py`)
  3. Testbild selbst ansehen
- **Neue Erkenntnisse und Feedback** des Nutzers sofort in Style-Bible, `config.py` und diesen Skill eintragen.

## 3. Wichtige Befehle

**Installation prüfen**
```bash
blender -b -P animationsstudio/scripts/00_check_setup.py
```

**Bibliothek bauen** (Atlanten, Figuren-.blend, Gesamtbibliothek)
```bash
blender -b -P animationsstudio/scripts/01_build_library.py
```

**Testszenen** (Tests: `lineup`, `ausdruecke`, `licht`, `gehen`, `animation`)
```bash
blender -b -P animationsstudio/scripts/02_test_scene.py -- --engine CYCLES --tests lineup,ausdruecke,licht,gehen
blender -b -P animationsstudio/scripts/02_test_scene.py -- --engine CYCLES --tests animation --audio stimme.wav --text "…"
```

**QA**
```bash
blender -b szene.blend -P animationsstudio/scripts/03_qa_scene.py -- --stage Animation --out qa/
python3 animationsstudio/pipeline/check_drehbuch.py drehbuch.json
python3 animationsstudio/pipeline/qa_video.py video.mp4 --out qa/
```

## 4. Abgabe
1. Ergebnisse nach `animationsstudio/renders/` oder `produktionen/<F###_thema>/`.
2. QA-Berichte beilegen.
3. Commit + Push auf den Arbeits-Branch.
4. Dem Nutzer schicken.
5. Kurz sagen, was getestet ist und was Platzhalter ist (z.B. Stimme).
