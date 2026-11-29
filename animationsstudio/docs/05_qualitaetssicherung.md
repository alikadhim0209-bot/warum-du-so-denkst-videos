# 05 · Qualitätssicherung

Jede Produktionsstufe hat eine Prüfung. Automatische Prüfungen schreiben einen Bericht (`.json` für Maschinen, `.md` zum Lesen) mit **OK / WARNUNG / FEHLER**.
- **FEHLER** stoppt die Stufe (Rückgabecode 1).
- **WARNUNG** muss ein Mensch ansehen und bewusst freigeben.

## 1. Deine elf Fehlerarten

| Fehler | Prüfung | Wie | Stand |
|---|---|---|---|
| Veränderte Gesichter | `figuren.gesicht`, `figuren.steckbrief` | Gesichter kommen nur aus den Atlanten. Fehlt ein Atlas → FEHLER. Steckbrief-Hash am Rig gegen die Datei: Wurde die Figur nach dem Bau geändert → WARNUNG | ✅ automatisch |
| Inkonsistente Kleidung | `figuren.farbe` | Materialfarbe (`studio_farbe`) gegen den Steckbrief (Oberteil, Haare) | ✅ automatisch |
| Falsche Proportionen | `figuren.skalierung`, `figuren.kopfgroesse` | Rig-Skalierung muss 1 sein. Kopfradius gegen Steckbrief (Toleranz 1 %) | ✅ automatisch |
| Fehlerhafte Bewegungen | `animation.pop` | Sprünge in den Bahnen von Kopf, Händen und Körper (Beschleunigung über 27 Figurhöhen/s², Hände 72 – unabhängig von 30/60 fps) | ✅ automatisch |
| Schwebende Objekte | `boden.schweben`, `objekte.schwebt` | Fußsohle gegen Boden per Strahl nach unten (> 2 cm länger als 4 Frames). Requisiten mit Tag `studio_steht`. Marker `sprung` erlaubt Luft | ✅ automatisch |
| Unnatürliche Animation | `boden.fuesse_rutschen`, `boden.einsinken` | Standfuß darf sich nicht verschieben (> 4 mm/Frame). Fuß nicht im Boden. Dazu Sichtprüfung im Kontaktbogen | ✅ automatisch + Sichtprüfung |
| Fehlerhafte Kamerabewegung | `kamera.tempo`, `kamera.rollen` | Drehung > 6°/Frame nur an Marker `reissschwenk`. Rollen > 3° nur an Marker `dutch` | ✅ automatisch |
| Flackernde Materialien | `bild.flackern` (Video), Sichtprüfung | Ein-Frame-Helligkeitssprünge im fertigen Video. Renderrauschen: genug Samples, Entrauschen an | ✅ Video-QA · ⏳ Pixel-genau pro Objekt (Phase 5) |
| Fehlende Schatten | `schatten.licht`, `schatten.objekt` | Lichter ohne Schatten, Objekte ohne Schattenwurf (Ausnahme: Tag `studio_ohne_schatten`), Szene ohne Licht | ✅ automatisch |
| Unsynchrone Lippen | `lipsync.offen_bei_stimme`, `lipsync.zu_in_pausen` | Tonspur je Frame: Bei Stimme ≥ 55 % der Frames offener Mund, in Pausen ≥ 75 % geschlossen | ✅ automatisch |
| Fehlende/falsche Sounds | `ton.*` (Video) + Drehbuch-SFX | Lautheit, Spitzen, Stille, Tonspur vorhanden. Abgleich „jede `sfx`-Angabe im Drehbuch hat ein Geräusch im Mix“ | ✅ Pegel · ⏳ SFX-Abgleich (Phase 4) |

**Zusätzlich**
- `durchdringung.kopf`: Köpfe, die in Objekten stecken.
- `technik.*`: Auflösung, fps, Farbmanagement, Bewegungsunschärfe, Kamera.
- `objekte.material`, `objekte.bilddatei`: fehlende Materialien und Bilder.
- `namen`: Studio-Präfixe.

## 2. Stufen und Prüfungen

| Stufe | Was wird geprüft | Werkzeug | Freigabe durch |
|---|---|---|---|
| **1 Geschichte/Skript** | Länge (Wörter → Sekunden), Haken ≤ 14 Wörter, Rollen Haken/Auflösung/Pointe, englische Wörter in Bildtexten | `pipeline/check_drehbuch.py` | du (Inhalt) |
| **2 Storyboard/Shotliste** | jede Zeile hat eine Einstellung, Rhythmus (Bildwechsel ≤ 2,5–4 s), Abwechslung der Einstellungsgrößen, bekannte Figuren, Sets, Licht, Kamera, Übergänge, Aktionen | `pipeline/check_drehbuch.py` | automatisch + Blick auf Kontaktbogen |
| **3 Assets** | Steckbrief-Treue, Proportionen, Farben, Gesichts-Atlanten, Materialien, Namen | `studio.qa` (`03_qa_scene.py`) | automatisch |
| **4 Animation/Layout** | Schweben, Rutschen, Einsinken, Pops, Durchdringung, Kamera-Tempo und Rollen, Lip-Sync | `studio.qa` | automatisch + Kontaktbogen (1 Bild/s) |
| **5 Licht/Render** | Technik-Einstellungen, Schatten, Farbmanagement. Testbild je Einstellung (Helligkeit, Untertitelzone frei) | `studio.qa` + Testbilder | Sichtprüfung |
| **6 Ton** | −14 LUFS, ≤ −1 dBTP, Stille, Musik ≈ 21 dB unter der Stimme, SFX vollständig | `pipeline/qa_video.py` (Pegel) | automatisch + Anhören |
| **7 Schnitt/Export** | 1080×1920, 30/60 fps, H.264/yuv420p, AAC 48 kHz, Länge, Schwarzbilder, Standbilder, Flackern, Ton = Bildlänge | `pipeline/qa_video.py` | automatisch, dann Endabnahme |

## 3. Bedienung

```bash
# Stufe 1–2 (ohne Blender)
python3 animationsstudio/pipeline/check_drehbuch.py produktionen/F001/drehbuch.json

# Stufe 3–5 (in Blender, für eine gespeicherte Szene)
blender -b produktionen/F001/szenen/F001_E03.blend -P animationsstudio/scripts/03_qa_scene.py -- \
        --stage Animation --out produktionen/F001/qa/E03 --audio produktionen/F001/ton/stimme_E03.wav --rig RIG_ben

# Stufe 6–7 (fertiges Video)
python3 animationsstudio/pipeline/qa_video.py produktionen/F001/F001_ankereffekt_v01.mp4 --out produktionen/F001/qa
# Vorschau-Videos (halbe Auflösung): zusätzlich --vorschau
```

**Beispielbericht** aus dem Gang-Test (`renders/tests/qa_gehen/qa_szene.md`):
- Rutschen: 0 Frames.
- Schweben: 0 cm.
- Pops: keine.
- Kopfgröße: korrekt.
- Gemeldet wird nur, dass die **Vorschau** mit 50 % Auflösung und ohne Bewegungsunschärfe gerendert wurde. Das ist richtig erkannt: Für das fertige Video wäre beides ein Fehler.

Die Video-QA am Referenzvideo R6 findet genau die messbaren Schwächen der Vorlage:
- 720×1280 statt 1080×1920
- Spitze −0,7 dBTP statt ≤ −1

## 4. Toleranzen

Alle Toleranzen stehen in `studio/qa.py` → `TOL` bzw. `pipeline/qa_video.py` → `ZIEL`.

| Wert | Toleranz |
|---|---|
| Luft unter den Füßen | 2 cm (4 Frames) |
| Standfuß-Rutschen | 4 mm/Frame |
| Kameradrehung | 6°/Frame |
| Rollen | 3° |
| Pop (Beschleunigung) | Kopf/Körper 27, Hände 72 Figurhöhen/s² |
| Lip-Sync | 55 % offen bei Stimme / 75 % zu in Pausen |
| Lautheit | −14 ± 1,5 LUFS |
| Spitze | ≤ −1 dBTP |
| Stille | > 1,2 s = Warnung |
| Flackern | Ein-Frame-Sprung > 6 % Helligkeit |

## 5. Grenzen (ehrlich)

- **Gesichter und Kleidung** werden über Daten geprüft (Atlas, Steckbrief, Materialfarbe), nicht über Bilderkennung. Das reicht, solange alles aus der Bibliothek kommt. Erst wenn Figuren von Hand geändert würden, wäre eine Bildvergleichsprüfung nötig. Geplant für Phase 5: Objekt-Index-Masken und Farbvergleich pro Einstellung.
- **„Unnatürlich“** ist nur teilweise messbar (Rutschen, Pops, Einsinken). Timing und Ausdruck brauchen weiter einen menschlichen Blick. Dafür gibt es Kontaktbögen.
- **Lip-Sync-Güte:** Gemessen wird Mund offen/zu gegen Stimme/Stille, nicht die genaue Mundform. Rhubarb ist für Englisch optimiert. Im Deutsch-Test erzeugte der sprachunabhängige Erkenner 32 Mundwechsel in 5,8 s, also ≈ 5,5 pro Sekunde, wie in den Referenzen.

## 6. QA-Bericht dieser Stufe (Phase 0 – Fundament)

| Prüfgegenstand | Ergebnis | Befund und Korrektur |
|---|---|---|
| Referenzmaterial | 8/8 Dateien analysiert (6 Geschichten) | Dunkle_Akte-Video nur eingeschränkt: kein Download möglich, Ton nicht analysierbar |
| Code-Qualität | 14 Module laden fehlerfrei (`00_check_setup`: „ALLES BEREIT“), Linter ohne Befund | – |
| T01 Figuren | 4/4 Figuren korrekt gebaut | 1. Lauf: Köpfe lagen am Boden (veraltete Matrizen beim Anhängen an Knochen) → `view_layer.update()` vor dem Anhängen |
| T02 Gesichter | 8/8 Ausdrücke korrekt | Ausdrücke wechseln nur über Keyframes (wie in echter Animation) → `motion.expression()` setzt immer Keyframes |
| T03 Licht | 4/4 Presets korrekt | 1. Lauf: 2 von 4 Presets schwarz. Ursache: Welt-Volumen schluckt in Cycles das ferne Sonnen- und Himmelslicht → begrenzter Dunst-Würfel `lighting.haze()`. Hautton etwas heller abgestimmt |
| T04 Gehen | QA: 0 Frames Rutschen, 0 cm Schweben, keine Pops, Kopfgröße korrekt | 1. QA-Lauf mit 2 Fehlalarmen (Kopf mit Kontur gemessen, Bodenstrahl traf das eigene Bein) → QA misst ohne Modifier und nutzt eigene Boden-BVHs |
| T05 Animationstest | 1. Lauf: 2 Fehler + 4 Warnungen. Nach Korrektur: 0 Fehler | Füße rutschten beim Drehen (16 Frames, bis 2,9 cm/Frame) → `motion.turn` mit echten Schritten. Hand sprang (Winken überlagerte Armschwung) → `clear_keys`: spätere Gesten ersetzen frühere. Ben halb aus dem Bild → `camera.frame_group`. Ton −19,8 LUFS/44,1 kHz → gemessen und exakt verstärkt (loudnorm war bei kurzen Clips mit Stille ungenau), 48 kHz Stereo. Endstand: Szenen-QA 0 Fehler, Video-QA 0 Fehler (−15,0 LUFS innerhalb ±1,5; Warnungen nur für Vorschau-Auflösung, Testlänge, gewollte Stille). Lip-Sync: 84 % offen beim Sprechen, 100 % zu in Pausen |
| Render-Technik | Cycles-CPU in der Cloud stabil | GPU-Compositor bricht ohne Grafiktreiber ab → Compositor auf CPU gestellt. Dunst in CPU-Vorschauen aus (≈ 40 s → 6 s pro Bild) |
| Video-QA | erkennt am Referenzvideo R6 Auflösung 720×1280 und Spitze −0,7 dBTP korrekt | – |
| Drehbuch-QA | Beispiel-Drehbuch: 0 Fehler, 7 Warnungen | Warnungen zu Recht: Zu wenige Einstellungen für den Referenz-Rhythmus. Die Automatik in Phase 5 fügt Inserts ein |
