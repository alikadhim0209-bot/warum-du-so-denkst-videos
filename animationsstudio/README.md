# Animationsstudio

Ein dauerhaftes Blender-System für 9:16-Animationsvideos (YouTube Shorts, TikTok, Reels) im Stil deiner sechs Referenzen:
- einfache, gezeichnet wirkende Figuren mit großen runden Köpfen und Strichgliedern,
- reiche 3D-Welten,
- immer bewegte Kamera,
- 60-Sekunden-„Warum…?“-Geschichten.

**Stand 28.11.2026: Phase 0 abgeschlossen** (Analyse, Style-Bible, Architektur, erster lauffähiger Code mit Tests). Ein komplettes Video wurde bewusst noch **nicht** produziert.

## Dokumentation

| Datei | Inhalt |
|---|---|
| [docs/01_referenz-analyse.md](docs/01_referenz-analyse.md) | Alle 6 Referenzen einzeln (17 Punkte) und gemeinsam, gemessen/beobachtet/geschätzt, inkl. Grenzen |
| [docs/02_style-bible.md](docs/02_style-bible.md) | Gemeinsame visuelle Identität: Figuren, Gesichter, Animation, Umgebung, Kamera, Licht, Farbe, Ton, Schnitt |
| [docs/03_blender-architektur.md](docs/03_blender-architektur.md) | Datenfluss, Ordner, Namenssystem, die 10 Bibliotheken, Automatisierungs-Schnittstellen |
| [docs/04_technische-standards.md](docs/04_technische-standards.md) | 1080×1920, 30/60 fps, Farbmanagement, Codecs, Lautheit, gemessene Renderzeiten |
| [docs/05_qualitaetssicherung.md](docs/05_qualitaetssicherung.md) | Prüfungen je Stufe, deine 11 Fehlerarten → automatische Checks, Berichte |
| [docs/06_werkzeuge.md](docs/06_werkzeuge.md) | Programme (alle kostenlos), Quellen, Hardware, **Schritt-für-Schritt-Einrichtung auf dem PC** |
| [docs/07_umsetzungsplan.md](docs/07_umsetzungsplan.md) | Phasen 1–6 bis „Geschichte rein, Video raus“, offene Entscheidungen |

## Was schon funktioniert (getestet mit Blender 5.2.5 LTS)

| Baustein | Test | Ergebnis |
|---|---|---|
| Figuren aus Steckbrief (JSON) + Rig mit IK | `renders/tests/T01_figuren_lineup.png` | 4 eigene Figuren, je < 0,1 s Bauzeit |
| Gezeichnete Gesichter (16 Augen, 8 Brauen, 16 Münder, 4 Bärte) | `T02_ausdruecke.jpg` | per Keyframe umschaltbar |
| 7 Licht-Presets | `T03_licht_presets.jpg` | Mittag, Abendrot, Nacht, bewölkt (+ Innen, Büro, All) |
| Gehen ohne Rutschen | `T04_gehen_kontaktbogen.jpg` + `qa_gehen/` | QA: 0 Frames Rutschen, 0 cm Schweben |
| Gehen, Drehen mit Schritten, Winken, Sprechen mit Lip-Sync (Rhubarb, Deutsch), Gruppen-Kamera mit Push-in, Ton auf Ziel-Lautheit | `T05_animationstest.mp4` + `qa_animation/` | technischer 8-s-Test (keine Geschichte): Szenen-QA 0 Fehler, Video-QA 0 Fehler |
| Szenen-QA, Drehbuch-QA, Video-QA | `scripts/03_qa_scene.py`, `pipeline/*.py` | Berichte als JSON + Markdown |

## Schnellstart

1. **Einrichten:** Blender 5.2 LTS, ffmpeg, Python und Rhubarb installieren. Die genauen Klick-Schritte stehen in `docs/06_werkzeuge.md`, Abschnitt 5.
2. **Prüfen:**
   ```
   blender -b -P animationsstudio/scripts/00_check_setup.py
   ```
3. **Bibliothek bauen:** erzeugt `bibliothek/*.blend` für den Asset-Browser.
   ```
   blender -b -P animationsstudio/scripts/01_build_library.py
   ```
4. **Testbilder:**
   ```
   blender -b -P animationsstudio/scripts/02_test_scene.py -- --engine EEVEE --quality final --tests lineup,ausdruecke,licht,gehen
   ```
5. **Drehbuch prüfen:**
   ```
   python3 animationsstudio/pipeline/check_drehbuch.py animationsstudio/pipeline/beispiel_drehbuch.json
   ```

**Ohne Kommandozeile:** Blender öffnen, Reiter **Scripting**, dann **Öffnen**. Das Skript aus `animationsstudio/scripts/` wählen und auf **▶ (Run Script)** klicken.

## Eine neue Figur anlegen

1. Kopiere `bibliothek/figuren/ben.json` und benenne die Kopie um, z.B. `oma.json`.
2. Ändere `id`, `name`, Farben, Rumpfform, Haare, Hut und Standard-Gesicht.
3. Führe `01_build_library.py` aus. Fertig, die Figur ist überall gleich.

## Wichtigste Regeln (Kurzfassung der Style-Bible)

- Figuren nur über Steckbriefe ändern.
- Kamera bewegt sich immer.
- Bildwechsel alle 1,5–2,5 s.
- Untertitel 1–2 Wörter bei 71 % Höhe.
- Alles im Bild deutsch.
- Eigene Figuren und Orte, keine Kopien der Referenzen.
