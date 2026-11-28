# 07 · Umsetzungsplan

**Ziel:** Du gibst eine Geschichte ein, das Studio liefert das fertige 9:16-Video mit QA-Bericht. Der Weg dahin hat sieben Phasen. Jede Phase endet mit etwas Sichtbarem, das du abnimmst.

## Phase 0 – Fundament ✅ (heute erledigt)

| Ergebnis | Ort |
|---|---|
| Analyse der 6 Referenzen (+ Dunkle_Akte-Video, eingeschränkt) | `docs/01_referenz-analyse.md`, `analyse/` |
| Style-Bible | `docs/02_style-bible.md` |
| Architektur, Namen, 10 Bibliotheken | `docs/03_blender-architektur.md` |
| Technische Standards, QA-System, Werkzeuge | `docs/04`–`06` |
| Lauffähiger Blender-Python-Code: 14 Module, 4 Skripte, Pipeline-Prüfungen | `studio/`, `scripts/`, `pipeline/` |
| 4 eigene Figuren, Gesichtsatlanten, Bibliotheks-.blend | `bibliothek/` |
| Testrenders + QA-Berichte | `renders/tests/` |

## Phase 1 – Einrichtung und Look-Abnahme

| | |
|---|---|
| **Aufwand** | 1–2 Tage, davon für dich ca. 1 Stunde |
| **Du** | PC einrichten (`06_werkzeuge.md` → Abschnitt 5). Testbilder ansehen und Feedback geben: Gefallen dir Figuren, Gesichter und Licht? Was soll anders werden (Kopfgröße, Linienstärke, Farben, Hautton)? |
| **Ich** | Feedback in `config.py`, Steckbriefe und `face.py` einarbeiten. Testrender auf deinem PC mit EEVEE auswerten (Zeiten, Optik), ggf. EEVEE-spezifische Feinheiten (Toon-Shader mit Shader-to-RGB als Option) |
| **Abnahme** | „Der Look stimmt“ an 5 Testbildern |

## Phase 2 – Bibliotheken füllen

| | |
|---|---|
| **Aufwand** | ≈ 1–2 Wochen |
| **Figuren** | 10–12 Stammfiguren (Hauptfigur, Expertin, Skeptiker, Kind, Chef, Polizei, Oma, Tiere …). Brillen, Taschen, Kleidungsdetails als Textur. Comic-Symbole (Schweiß, Dampf, Z, Fragezeichen) |
| **Sets** | 6 Grund-Sets mit Tag-/Nacht-Variante: Stadtstraße, Büro, Wohnung/Küche, Labor/Studio, Landschaft/Markt, Weltraum. Aus CC0-Paketen (Kenney, Quaternius, Poly Haven) plus eigenen Bausteinen, Lizenzen in `bibliothek/QUELLEN.md` |
| **Objekte** | 30 häufige Requisiten (Handy mit deutschem UI, Geld, Werkzeug, Essen, Bildschirme). Fahrzeuge: Innenraum für Fahrer-Sicht, Bus, Zug |
| **Abnahme** | Kontaktbogen „alle Figuren“ und „alle Sets“ |

## Phase 3 – Bewegung und Kamera erweitern

| | |
|---|---|
| **Aufwand** | ≈ 1 Woche |
| **Bewegung** | Rennen, Sitzen/Aufstehen, Tragen, Hinfallen/Aufstehen, Schweben, Reaktions-Sets (Erschrecken, Jubeln, Wut mit Dampf). Alle Zeiten in Sekunden (60-fps-fest). Als wiederverwendbare Actions speichern |
| **Kamera** | Übergänge als Werkzeuge: Reißschwenk zwischen zwei Einstellungen, Match-Cut, Fahrt durch Objekt/Bildschirm. POV-Rig und Dashcam-Look mit deutschen Einblendungen |
| **Abnahme** | 15-s-Bewegungstest (ein technischer Test, noch keine Geschichte) |

## Phase 4 – Ton

| | |
|---|---|
| **Aufwand** | ≈ 1 Woche |
| **Stimme** | Festlegen: ElevenLabs-Stimme (Kosten) oder eigene Aufnahme. Wortzeiten per Whisper/Align |
| **Mix** | Geräusch-Bibliothek (CC0 + synthetisch), 3–5 Musikbetten. Automatischer Mix: Ducking, −14 LUFS, ≤ −1 dBTP. SFX-Abgleich gegen das Drehbuch |
| **Untertitel** | Generator im Referenzstil (1–2 Wörter, 71 %, ASS-Datei) |
| **Abnahme** | Hörprobe 30 s |

## Phase 5 – Automatisierung „Drehbuch → Video“

| | |
|---|---|
| **Aufwand** | ≈ 1–2 Wochen |
| **Schnittplan** | Wortzeiten → Frames pro Einstellung. Automatisch Inserts (Detail-Einstellungen) einfügen, bis der Rhythmus 1,5–2,5 s erreicht. Die Drehbuch-Prüfung meldet das heute schon als Warnung |
| **Szenenbau** | Jede Einstellung wird automatisch gebaut, gerendert und mit QA geprüft |
| **Bildvergleich** | Objekt-Masken für die QA |
| **Ein Befehl** | `python3 pipeline/produziere.py produktionen/F001/drehbuch.json` |
| **Abnahme** | Erstes vollständiges 60-s-Testvideo (Vorschlag: `beispiel_drehbuch.json`, „Ankereffekt“) |

## Phase 6 – Serienbetrieb

| | |
|---|---|
| **Aufwand** | fortlaufend |
| **Vorlagen** | Drehbuch-Vorlagen und eine Themenliste |
| **Rendern** | Stapel-Rendern über Nacht, Thumbnails |
| **Pflege** | Jede neue Erkenntnis kommt in Style-Bible und Code (wie bei `/dunkle-akte`). Optional ein Slash-Befehl `/studio`, damit neue Chats sofort das ganze System kennen |

## Offene Entscheidungen

Ich brauche sie spätestens zu der genannten Phase.

| Frage | Bis | Warum |
|---|---|---|
| Wie gefallen dir die Testfiguren und -bilder? | Phase 1 | Look-Abnahme vor dem Ausbau |
| Welche Grafikkarte hat dein PC? | Phase 1 | EEVEE- oder Cycles-Einstellungen, Renderzeiten |
| Kanal und Name (Ali.Clips? neuer Kanal?) | Phase 2 | Intro-freies Branding, Thumbnails |
| Stimme: ElevenLabs (welche?) oder eigene | Phase 4 | Kosten, Wiedererkennung |
| Musik ja/nein? (EN-Original ja, DE-Fassungen meist nein) | Phase 4 | Klangbild |
| Rolle des Dunkle_Akte-Videos | jetzt/Phase 2 | Ich habe es als **zweites Format** (POV-Horror) eingeordnet, nicht als Teil der gemeinsamen Optik |
