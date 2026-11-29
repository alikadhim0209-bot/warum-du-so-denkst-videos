# 03 · Blender-Produktionsarchitektur

Ziel: **ein** dauerhaftes System für beliebig viele Geschichten.
- Die Geschichte kommt als Drehbuch (JSON) hinein.
- Python baut daraus Szenen aus Bibliotheksbausteinen.
- Blender rendert, ffmpeg mischt Ton und Untertitel.
- Die QA prüft jede Stufe.

## 1. Datenfluss

```
 Drehbuch (JSON)                              pipeline/beispiel_drehbuch.json
   │  QA Stufe 1–2: check_drehbuch.py         Länge, Haken, Rhythmus, Figuren, Presets
   ▼
 Stimme (TTS) ──► Wortzeiten (Whisper)        Phase 4: ElevenLabs/Edge + align
   │                 │
   │                 ▼
   │          Schnittplan: Frames je Einstellung (aus Wortzeiten)
   ▼                 ▼
 Szenenbau in Blender (Python)                studio.character / environment / props / vehicles
   │   Figuren aus Steckbriefen, Set, Licht-Preset, Kamera-Preset + Bewegung, Aktionen, Ausdrücke
   │   Lip-Sync (Rhubarb) auf Mund-Zustände
   │  QA Stufe 3–4: studio.qa (Boden, Rutschen, Durchdringung, Kamera, Lip-Sync, Steckbriefe)
   ▼
 Rendern (EEVEE auf PC-GPU, Cycles als CPU-Notlösung) → PNG-Einzelbilder
   │  QA Stufe 5: Technik, Schatten, Flackern
   ▼
 Ton-Mix (Stimme + Musikbett + Geräusche, Ducking, −14 LUFS) + Untertitel (ASS)
   ▼
 ffmpeg: Bilder + Ton + Untertitel → MP4 (H.264/AAC)
   │  QA Stufe 6–7: pipeline/qa_video.py
   ▼
 Fertiges Video + QA-Berichte
```

**Stand heute:**
- Fertig und getestet: alle Bausteine im mittleren Block (Szenenbau, Lip-Sync, QA in Blender), Drehbuch-Prüfung, Video-QA.
- Noch nicht gebaut: „Drehbuch → Szene“-Automatik, Ton-Mix, Untertitel-Generator.
- Plan dafür: `07_umsetzungsplan.md`.

## 2. Ordnerstruktur

```
animationsstudio/
├── README.md                   Einstieg + Schnellstart
├── docs/                       01 Analyse · 02 Style-Bible · 03 Architektur · 04 Technik
│                               05 QA · 06 Werkzeuge · 07 Umsetzungsplan
├── studio/                     Python-Paket (läuft in Blender)
│   ├── config.py               ALLE Standards (Auflösung, fps, Proportionen, Untertitel, Ton, Präfixe)
│   ├── util.py                 Farben, Collections, Namen, Keyframes (Blender-5-Action-API)
│   ├── materials.py            Materialbibliothek (Toon + PBR, prozedural)
│   ├── face.py                 Gesichtsbibliothek (Atlas-Zeichner + Gesichts-Shader)
│   ├── character.py            Charakterbibliothek (Steckbrief → Figur + Rig)
│   ├── motion.py               Bewegungsbibliothek (Gehen, Stehen, Sprechen, Gesten …)
│   ├── camera.py               Kamerapresets (Einstellungsgrößen, Winkel, Fahrten)
│   ├── lighting.py             Beleuchtungspresets (7 Stimmungen)
│   ├── environment.py          Umgebungsbibliothek (Boden, Straße, Raum, Gebäude, Bäume)
│   ├── props.py                Objektbibliothek (Handy, Tisch, Stuhl, Tür, Uhr, Lampe …)
│   ├── vehicles.py             Fahrzeugbibliothek (Limousine, SUV, Sportwagen + Fahren)
│   ├── lipsync.py              Ton → Mundformen (Rhubarb / Lautstärke)
│   ├── render_setup.py         Render-/Ausgabe-Presets, Compositing-Look
│   └── qa.py                   Szenen-Qualitätsprüfung
├── scripts/                    Startbare Skripte (blender -b -P …)
│   ├── 00_check_setup.py       Installation prüfen
│   ├── 01_build_library.py     Bibliothek als .blend (Asset-Browser) bauen
│   ├── 02_test_scene.py        Testszenen + Testrenders
│   └── 03_qa_scene.py          QA-Bericht für eine .blend
├── pipeline/                   Ohne Blender lauffähig (Python 3 + ffmpeg)
│   ├── beispiel_drehbuch.json  Drehbuch-Format (Beispiel)
│   ├── check_drehbuch.py       QA Stufe 1–2
│   └── qa_video.py             QA Stufe 6–7 (fertiges Video)
├── bibliothek/                 Daten der Bibliotheken
│   ├── figuren/<id>.json       Figuren-Steckbriefe (Quelle der Wahrheit)
│   ├── figuren/<id>.blend      gebaut von 01_build_library.py
│   ├── gesichter/IMG_Gesicht_*.png   Gesichts-Atlanten
│   ├── sets/                   fertige Sets und CC0-Asset-Pakete (Phase 2)
│   ├── sound/                  Geräusche, Musik (Phase 4, siehe sound/README.md)
│   └── STUDIO_Bibliothek.blend Alles zusammen, als Assets markiert
├── analyse/                    Messdaten und Bilder der Referenzanalyse + Analyse-Werkzeuge
├── renders/tests/              Testrenders und Test-QA-Berichte
└── tools/                      Zusatzprogramme (z.B. tools/rhubarb/), nicht im Git
```

**Produktionen** (ab Phase 5) bekommen einen eigenen Ordner außerhalb der Bibliothek:

```
produktionen/
└── F001_ankereffekt/
    ├── drehbuch.json
    ├── ton/          stimme.wav, musik.wav, mix.wav
    ├── szenen/       F001_E01.blend … (eine Datei pro Einstellung oder pro Set)
    ├── frames/       nicht im Git
    ├── qa/           Berichte jeder Stufe
    └── F001_ankereffekt_v01.mp4
```

## 3. Namenssystem

**Objekt-Präfixe** (definiert in `config.PREFIX`, geprüft von `qa.check_namen`)

| Präfix | Bedeutung | Beispiel |
|---|---|---|
| `CHR_` | Figur (Steckbrief-ID) | `CHR_ben` |
| `RIG_` | Rig einer Figur | `RIG_ben` |
| `GEO_` | Geometrie (Teil einer Figur/eines Assets) | `GEO_ben_Kopf`, `GEO_ben_Glieder` |
| `OUT_` | separate Kontur-Objekte (falls nötig) | – |
| `MAT_` | Material | `MAT_Toon_ben_Oberteil`, `MAT_Holz_Dunkel` |
| `NG_` | Node-Group | `NG_Studio_Toon`, `NG_Studio_Gesicht` |
| `IMG_` | Bild/Textur | `IMG_Gesicht_mund` |
| `CAM_` | Kamera | `CAM_Haupt`, `CAM_E03` |
| `LGT_` | Licht | `LGT_Sonne`, `LGT_Kante` |
| `WLD_` | Welt | `WLD_Studio` |
| `SET_` | Set-Teil | `SET_Boden`, `SET_Raum_Wand_Links` |
| `PRP_` | Requisite | `PRP_Handy`, `PRP_Tisch` |
| `VEH_` | Fahrzeug | `VEH_Limousine` |
| `ACT_` | Action (gespeicherte Bewegung) | `ACT_ben_gehen` |
| `COL_` | Collection | `COL_Figuren`, `COL_CHR_ben`, `COL_Set`, `COL_Licht` |
| `CTRL_` | Steuerobjekte (Empties) | `CTRL_Ziel_Kamera` |

**Dateien**
- Figur: `bibliothek/figuren/<id>.json` und `<id>.blend` (ID klein, ohne Umlaute: `ben`, `kaya`, `willi`).
- Produktion: `F<Nr>_<thema>` wie `F001_ankereffekt`.
  - Einstellung: `F001_E03`.
  - Version: `_v01`, `_v02` … (nie überschreiben, was schon abgenommen ist).
- Renders: `F001_E03_####.png` (Frame vierstellig), fertiges Video `F001_<thema>_v01.mp4`.

**Rig-Knochen** (englisch, kurz, Seiten `.L` und `.R`)

| Knochen | Bedeutung |
|---|---|
| `root` | Position und Blickrichtung |
| `body` | Wippen und Neigen |
| `head` | Nicken und Drehen |
| `arm_up.L`, `arm_lo.L` | Arm (Ober- und Unterarm) |
| `leg_up.L`, `leg_lo.L` | Bein (Ober- und Unterschenkel) |
| `hand_ik.L` | Hand-Steuerung |
| `foot_ik.L` | Fuß-Steuerung |
| `ellbogen_pol.L`, `knie_pol.L` | Pol-Ziele: Beugerichtung von Ellbogen und Knie |

**Eigenschaften am Rig**
- Gesicht: `augen`, `brauen`, `mund`, `bart` (Index, siehe `face.*_STATES`).
- Studio-Metadaten: `studio_char_id`, `studio_spec_hash`, `studio_typ`, `studio_hoehe_m`.
- Weitere Tags an Objekten: `studio_steht` (muss auf dem Boden stehen), `studio_ohne_schatten`.

**Zeitmarker in der Szene** (für die QA): `reissschwenk…`, `dutch…`, `sprung…` erlauben bewusst schnelle Kameradrehung, Rollen oder Luftsprünge.

## 4. Die zehn Bibliotheken

| Bibliothek | Ort | Stand | Inhalt heute | Erweiterung (Phase) |
|---|---|---|---|---|
| **Figuren** | `studio/character.py`, `bibliothek/figuren/*.json` | ✅ getestet | Steckbrief → Kopf, Rumpf (5 Formen), Haare (4 Typen), Hüte (6 Typen), Details (Knöpfe, Gürtel, Krawatte), Strichglieder, Hände, Füße, Kontur, Rig mit IK. 4 eigene Figuren | Kleidungsdetails als Textur, Brillen, Accessoires, Kinder/Tiere, 10+ Stammfiguren (2) |
| **Gesichtsanimation** | `studio/face.py` | ✅ getestet | 4 Ebenen (16 Augen, 8 Brauen, 16 Münder, 4 Bärte), scharf gezeichnet, per Rig animierbar, Rhubarb-Mapping | Comic-Symbole (Schweiß, Dampf, Z), Wangenröte, Augen-Glanz, eigene Zeichnungen aus Krita (2) |
| **Bewegung** | `studio/motion.py` | ✅ getestet (Gehen und Drehen, QA: 0 mm Rutschen) | Stehen/Atmen, Blinzeln, Gehen (Füße fest), Drehen mit Schritten, Ausrichten auf Punkte, Sprechen, Winken, Zeigen, Arme hoch, Schulterzucken, Nicken, Kopfschütteln, Sprung, Umfallen, Blickrichtung, Ausdruckswechsel | Rennen, Sitzen, Hinlegen, Tragen, Schweben, Fahren, Reaktions-Sets; als Actions speichern (3) |
| **Objekte** | `studio/props.py` | ✅ | Handy, Tisch, Stuhl, Tür, Wanduhr mit Zeigern, Hängelampe (Licht nach unten), Kiste, Schild mit Text | Bildschirme mit Inhalt, Geld, Werkzeuge, Lebensmittel; CC0-Pakete importieren (2) |
| **Fahrzeuge** | `studio/vehicles.py` | ✅ | Limousine, SUV, Sportwagen; `drive()` mit passender Raddrehung | Innenraum für Fahrer-POV, Bus/Zug/Rakete, CC0-Modelle (2) |
| **Umgebung** | `studio/environment.py` | ✅ (Grundbausteine) | Boden, Straße mit Gehwegen und Markierung, Raum mit Fenster/Tür, Gebäude mit Fensterraster (Nacht: beleuchtete Fenster), Bäume, Streuen | Fertige Sets (Westernstadt, Büro, Wohnung, Labor, Weltraum, Markt) aus CC0-Assets; Tag- und Nacht-Varianten (2) |
| **Materialien** | `studio/materials.py` | ✅ | Toon-System mit globaler Licht-Steuerung, Kontur, Linie; 19 prozedurale Umgebungsmaterialien | Bildtexturen aus Poly Haven/ambientCG (CC0) (2) |
| **Kamera** | `studio/camera.py` | ✅ | 7 Einstellungsgrößen, 5 Winkel, automatische Platzierung im 9:16-Bild (eine Figur oder Gruppe), Push-in, Pull-out, Bogenfahrt, Kran, Schwenk, Neigung, Rollen, Reißschwenk, Crash-Zoom, Wackeln, Tiefenschärfe | Übergänge über Schnitte hinweg (Match-Cut, Fahrt durch Objekt), POV-Rig, Dashcam-Look (3) |
| **Beleuchtung** | `studio/lighting.py` | ✅ | 7 Presets (Sonne, Abendrot, Nacht, Innen warm, Büro, Weltraum, bewölkt) inkl. Himmel, Dunst-Volumen, Toon-Reaktion | Regen, Gewitter, Feuer, Polizeilicht, Unterwasser (3) |
| **Sound** | `bibliothek/sound/` | ⏳ Struktur | Ordner und Namensregeln | Geräusche (CC0), Musikbetten, synthetische Effekte, automatischer Mix (4) |

**Blenders Asset-Browser.** `01_build_library.py` markiert Figuren, Materialien, Requisiten, Fahrzeuge und Sets als Assets. Wird der Ordner `bibliothek` als Asset-Bibliothek eingetragen, kann man sie per Drag & Drop in jede Szene ziehen. Die Schritte stehen in der README.

## 5. Schnittstellen für die Automatisierung

Jede Bibliotheksfunktion ist **deterministisch**: gleiche Eingabe, gleiches Ergebnis. Sie wird über Daten gesteuert, nicht über Handarbeit. Die spätere Automatik übersetzt nur Drehbuch-Felder in Funktionsaufrufe:

| Drehbuch-Feld | Funktion |
|---|---|
| `besetzung` | `character.build(id)` |
| `sets.<name>.licht` | `lighting.apply(scene, preset)` |
| `kamera.groesse/winkel` | `camera.frame_character(cam, figur, groesse, winkel)` bzw. `camera.frame_group(cam, [figuren])` |
| `kamera.bewegung` | `camera.push_in / pull_out / orbit / crash_zoom …` |
| `figuren[].aktion` | `motion.walk / turn_to / talk / wave / point / arms_up …` (spätere Aktionen ersetzen frühere im selben Zeitraum) |
| `figuren[].ausdruck` | `motion.expression(figur, frame, augen=…, mund=…)` |
| Sprecherzeile + Ton | `lipsync.from_audio(figur, wav, frame)` |
| `uebergang` | Kamerafahrt/Schnitt im Schnittplan (Phase 5) |
| `sfx` | Geräusch-Platzierung im Mix (Phase 4) |

## 6. Rendern und Ausgabe

- **Einzelbilder (PNG)** statt Direkt-MP4. Ein Absturz kostet so nur ein Bild, nicht das ganze Video. Einzelne Bilder lassen sich neu rendern.
- **Engine:** EEVEE auf dem PC mit GPU (schnell). Cycles als Notlösung ohne GPU. Die Cloud-Sitzung hier hat keine GPU, deshalb liefen alle Tests mit Cycles auf der CPU (siehe 04).
- **Zusammensetzen:** ffmpeg setzt Bilder + Ton + Untertitel (ASS) zu H.264/AAC zusammen.

## 7. Versionierung

- **Git** speichert Code, Steckbriefe, Drehbücher, Dokumentation, kleine Bilder und QA-Berichte.
- **Nicht ins Git:** große .blend-Dateien von Produktionen, Einzelbilder, Zwischen-Ton. Sie sind aus Code + Drehbuch reproduzierbar.
- Fertige Videos nach Wunsch (bisherige Praxis im Repo).
- Bibliotheks-.blend-Dateien sind klein (< 5 MB) und dürfen ins Git.
