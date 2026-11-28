# 06 · Programme, Erweiterungen, Quellen

**Grundsatz:** kostenlos und quelloffen, wo es geht. Nichts davon ist Pflicht-Abo. Die einzige Kostenstelle ist optional eine bessere Stimme (ElevenLabs).

## 1. Benötigt

| Programm | Zweck | Kosten/Lizenz | In der Cloud-Sitzung | Auf deinem PC |
|---|---|---|---|---|
| **Blender 5.2 LTS** | 3D, Animation, Rendern, Python | kostenlos (GPL) | ✅ 5.2.5 installiert und getestet | installieren (Schritte unten) |
| **ffmpeg** | Bilder + Ton → MP4, Video-QA | kostenlos (LGPL/GPL) | ✅ | installieren |
| **Python 3.11+** mit numpy | Pipeline-Skripte außerhalb von Blender (Drehbuch- und Video-QA) | kostenlos | ✅ | installieren |
| **Rhubarb Lip Sync 1.13** | Ton → Mundformen | kostenlos (MIT) | ✅ (in /opt, nicht im Repo) | herunterladen nach `animationsstudio/tools/rhubarb/` |
| **Git / GitHub Desktop** | Projekt auf den PC holen und synchron halten | kostenlos | ✅ | installieren |

**Blender-Erweiterungen:** keine nötig. Das Studio braucht nur Blender selbst und das mitgelieferte numpy. Optional nützlich ist „Node Wrangler“: Er ist schon in Blender enthalten und wird unter Einstellungen → Add-ons eingeschaltet. Bezahl-Add-ons (z.B. Auto-Rig Pro) sind **nicht** nötig: Das Rig wird per Python gebaut.

## 2. Empfohlen und optional

| Programm/Dienst | Zweck | Kosten |
|---|---|---|
| **ElevenLabs** | hochwertige deutsche Stimmen, mehrere Figurenstimmen | Abo/Credits. In diesem Chat als Connector verbunden. Jede Erzeugung kostet Credits, vorher immer bestätigen |
| Edge-TTS (`edge-tts`) | Platzhalter-Stimme für Tests | kostenlos. Inoffizielle Nutzung eines Microsoft-Dienstes, **nur für Tests** |
| Eigene Aufnahme + **Audacity** | eigene Stimme, Ton schneiden | kostenlos |
| **faster-whisper** | Wortzeiten für Untertitel und Schnittplan | kostenlos (MIT), Modell ≈ 0,5 GB |
| **Krita** oder **Inkscape** | eigene Gesichtszeichnungen/Comic-Symbole als PNG | kostenlos |
| DaVinci Resolve (Gratis-Version) | manueller Feinschnitt, falls gewünscht | kostenlos |
| Demucs, OpenCV, PySceneDetect, librosa | Analyse neuer Referenzvideos (`analyse/werkzeuge/`) | kostenlos |

## 3. Quellen für Assets, Sounds und Schrift

Immer die Lizenz prüfen und in `bibliothek/QUELLEN.md` notieren (ab Phase 2).

| Quelle | Inhalt | Lizenz |
|---|---|---|
| Poly Haven (polyhaven.com) | HDRI-Himmel, Texturen, Modelle | CC0, ohne Anmeldung |
| ambientCG (ambientcg.com) | Materialien/Texturen | CC0 |
| Kenney (kenney.nl) | Stadt-, Möbel-, Fahrzeug-Baukästen | CC0 |
| Quaternius (quaternius.com) | stilisierte Low-Poly-Modelle (Autos, Häuser, Natur) | CC0 |
| BlenderKit | sehr viele Modelle direkt in Blender | Gratis-Konto; Lizenzen je Modell (nur „Royalty Free“/CC0 nehmen) |
| Freesound (freesound.org) | Geräusche | Filter „CC0“ benutzen |
| Sonniss GDC Bundles | große Geräusch-Pakete | lizenzfrei, kostenlos |
| YouTube Audio Library | Musikbetten | kostenlos für YouTube, Namensnennung je Titel prüfen |
| Montserrat (Google Fonts) | Untertitel-Schrift | SIL OFL |

## 4. Hardware

| | Minimum (Tests) | Empfehlung (Produktion) |
|---|---|---|
| Grafikkarte | keine (Cycles auf CPU, sehr langsam) | NVIDIA RTX mit ≥ 8 GB VRAM (z.B. 3060, 4060 oder besser) |
| Arbeitsspeicher | 16 GB | 32 GB |
| Speicher | 20 GB frei | SSD mit 100 GB frei (Einzelbilder!) |
| System | Windows 10/11, macOS, Linux | Windows 11 |

**Ehrlicher Stand:** Diese Cloud-Sitzung hat **keine GPU**. Hier liefen alle Tests mit Cycles auf 4 CPU-Kernen (7–18 s pro Vorschaubild in halber Auflösung). Ein ganzes 60-s-Video in voller Qualität braucht hier 30–60 Stunden, auf einem PC mit GPU etwa 15–60 Minuten (Schätzung). Deshalb: **Code, Tests und QA hier, das Rendern auf dem PC.**

## 5. Schritt für Schritt: Einrichtung auf dem PC (Windows)

1. **Blender installieren.**
   - Öffne `https://www.blender.org/download/lts/5-2/`.
   - Wähle „Windows – Installer“, lade die Datei herunter, doppelklicke sie und klicke immer auf „Weiter“.
2. **GitHub Desktop installieren.**
   - Öffne `https://desktop.github.com`, installiere und melde dich mit deinem GitHub-Konto an.
   - Wähle „File → Clone repository → warum-du-so-denkst-videos“ und merke dir den Zielordner (z.B. `C:\Projekte\warum-du-so-denkst-videos`).
3. **ffmpeg installieren.**
   - Öffne die Windows-Eingabeaufforderung: Starttaste → „cmd“ eintippen → Enter.
   - Gib ein: `winget install Gyan.FFmpeg` und bestätige mit „Y“.
   - Danach das Fenster schließen und neu öffnen.
4. **Python installieren** (nur für die Pipeline-Prüfungen).
   - Öffne `https://www.python.org/downloads/` und lade die neueste 3.x-Version herunter.
   - **Wichtig:** Beim Installieren das Häkchen **„Add python.exe to PATH“** setzen.
   - Danach in der Eingabeaufforderung: `pip install numpy`.
5. **Rhubarb Lip Sync.**
   - Öffne `https://github.com/DanielSWolf/rhubarb-lip-sync/releases` und lade `Rhubarb-Lip-Sync-1.13.0-Windows.zip` herunter.
   - Entpacke den **Inhalt** des Ordners nach `…\warum-du-so-denkst-videos\animationsstudio\tools\rhubarb\`. Danach liegt dort `rhubarb.exe` neben dem Ordner `res`.
6. **Prüfen.** In der Eingabeaufforderung:
   ```
   cd C:\Projekte\warum-du-so-denkst-videos
   "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P animationsstudio\scripts\00_check_setup.py
   ```
   Am Ende muss **„ALLES BEREIT“** stehen. Bei „GPU“ sollte jetzt „gefunden“ stehen.
7. **Bibliothek in Blender sichtbar machen.**
   - Starte Blender und öffne „Bearbeiten → Einstellungen → Dateipfade → Asset-Bibliotheken“.
   - Klicke auf **„+“** und wähle den Ordner `animationsstudio\bibliothek`.
   - Danach findest du im Asset-Browser Figuren, Materialien, Requisiten und Autos zum Hineinziehen.
8. **Testrender auf dem PC.**
   ```
   "C:\Program Files\Blender Foundation\Blender 5.2\blender.exe" -b -P animationsstudio\scripts\02_test_scene.py -- --engine EEVEE --quality final --tests lineup,ausdruecke
   ```
   Die Bilder liegen danach in `animationsstudio\renders\tests\`.
