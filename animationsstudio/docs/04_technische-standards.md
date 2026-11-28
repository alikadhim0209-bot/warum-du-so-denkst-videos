# 04 · Technische Standards

**Herkunft der Werte**
- Werte mit [REF] stammen aus der Referenzmessung (`01_referenz-analyse.md`).
- Alle anderen sind **Produktionsziele**. Die Referenzen selbst liegen nur in 720×1280 vor.
- Im Code stehen alle Werte in `studio/config.py`.

## 1. Bild

| Punkt | Standard |
|---|---|
| Format | 9:16 hochkant, **1080 × 1920** |
| Bildrate | **30 fps** (Standard), **60 fps** optional (doppelte Renderzeit). Immer konstant, `fps_base = 1` |
| Länge | 55–65 s [REF 56–65 s] |
| Einheiten | Metrisch, 1 Blender-Einheit = 1 m, Figur 1,70–1,86 m |
| Farbmanagement | View Transform **Khronos PBR Neutral** (Ersatz: AgX), Look „None“, Display sRGB |
| Engine (Produktion) | **EEVEE** (Blender 5.2) mit Raytracing, 64 Samples, Schatten an |
| Engine (Notlösung) | **Cycles**: 96 Samples final / 12–24 Vorschau, Entrauschen (OIDN) an, adaptives Sampling. In CPU-Vorschauen ohne Dunst-Volumen (sehr teuer) |
| Bewegungsunschärfe | an, Verschluss 0,5 (180°) [REF: Reißschwenks stark verwischt] |
| Tiefenschärfe | an, Blende aus der Einstellungsgröße (f/2 bis f/8) |
| Look (Compositor) | Bloom 0,25 ab Helligkeit 0,9 · Sättigung ×1,06 · Kontrast +4 · Vignette 0,22 |
| Sicherheitsränder | oben 8 %, unten 20 %, rechts 12 % frei von Text und Gesichtern |
| Untertitelzone | 66–76 % der Bildhöhe, Mittelpunkt bei 71 % [REF] |

## 2. Ausgabe

| Punkt | Standard |
|---|---|
| Zwischenformat | PNG-Einzelbilder, 8 Bit RGB (`render_setup.output_frames`) |
| Endformat | MP4 · H.264 High · CRF 16–18 · yuv420p · `+faststart` · GOP = 1 s |
| Ton | AAC 192 kbit/s, 48 kHz, Stereo |
| Lautheit | **−14 LUFS** integriert (±1,5) [REF EN −14,0] · True Peak ≤ **−1 dBTP** |
| Musikbett | ≈ 21 dB unter der Stimme [REF EN] |
| Sprechtempo DE | 160–205 Wörter/Min. [REF 159–206] |
| Untertitel | eingebrannt, 1–2 Wörter, 0,35–0,65 s, weiß/fett/schwarze Kontur 5 px/Schatten 3 px, ≈ 58 px bei 1920 px Höhe [REF] |

## 3. Modelle und Bibliothek

| Punkt | Standard |
|---|---|
| Figur | aus JSON-Steckbrief, Maßstab 1, keine Skalierung am Rig (QA prüft) |
| Proportionen | Kopf 25 %, Beine 41 %, Rumpfbreite 24 %, Glied-Ø 1,2 %, Kontur 0,6 % der Höhe |
| Polygone | Figur ≤ 30 000 Dreiecke · Requisite ≤ 10 000 · Set ≤ 1 Mio. |
| Texturen | prozedural bevorzugt. Bildtexturen max. 2K (Hintergrund 1K), PNG/JPG, CC0-Lizenz |
| Gesichts-Atlanten | PNG mit Alpha, Kacheln 768–1024 px (scharf bis zur Großaufnahme in 1080p) |
| Kontur | Inverted Hull (Solidify-Modifier, Material „MAT_Kontur“), keine Freestyle-Abhängigkeit |
| Rig | 2-Knochen-IK für Arme und Beine, Steuerknochen zeigen nach +Y, Euler XYZ |
| Gesichtszustände | ganze Zahlen, konstante Interpolation |

## 4. Programmversionen

| Programm | Version | Hinweis |
|---|---|---|
| Blender | **5.2 LTS** (getestet: 5.2.5) | Support bis 2028. Ab 5.0 neue Action-API (Slots) und Compositor als Node-Group: Der Code nutzt bereits beides |
| Python | in Blender enthalten (inkl. numpy 2.3) | keine Zusatzpakete in Blender nötig |
| ffmpeg | ≥ 6 | für Zusammensetzen und Video-QA |
| Rhubarb Lip Sync | 1.13 | Lip-Sync, Erkenner „phonetic“ für Deutsch |

## 5. Gemessene Renderzeiten

Alle Werte in **dieser Cloud-Sitzung**: 4 CPU-Kerne, keine GPU.

| Test | Engine | Auflösung | Samples | Zeit pro Bild |
|---|---|---|---|---|
| 4 Figuren + Set (T01) | Cycles CPU | 540×960 | 16 | ≈ 12–14 s |
| Nahaufnahme Innenraum (T02) | Cycles CPU | 540×960 | 16 | ≈ 18 s |
| Gehen (T04) | Cycles CPU | 540×960 | 16 | ≈ 7 s |
| Animationstest, 2 Figuren + Set + Bäume (T05), ohne Dunst | Cycles CPU | 540×960 | 12 | ≈ 6 s |
| Einfache Szene | EEVEE (Software-OpenGL, xvfb) | 540×960 | 64 | ≈ 40 s (inkl. Shader-Kompilierung) |

**Hochrechnung für ein 60-s-Video** (1800 Bilder, 1080×1920)

| Rechner | Engine | Zeit |
|---|---|---|
| Cloud-CPU | Cycles, 4× Pixel, mehr Samples | ≈ 1–2 min pro Bild = **30–60 h** → nur für Tests geeignet |
| PC mit Mittelklasse-GPU (z.B. RTX 3060/4060) | EEVEE | ≈ 0,5–2 s pro Bild = **15–60 min** [S, Erfahrungswert, hier nicht messbar] |

**Folgerung:** Produziert wird auf einem PC mit Grafikkarte oder auf einer gemieteten GPU. Die Cloud-Sitzung eignet sich für Code, Tests, QA und kurze Vorschauen.

## 6. Zeitraster

- Alle Zeiten intern in Frames. Umrechnung über `scene.render.fps`, nie hart „30“ einsetzen.
- Bei 60 fps verdoppeln sich alle Frame-Angaben automatisch, wenn Funktionen Sekunden bekommen.
  - Sekunden nutzen: `wave`, `auto_blink`, `idle`, `talk`.
  - **Noch fest in Frames:** einige Gesten (6–18 Frames). Das wird in Phase 3 auf Sekunden umgestellt.
