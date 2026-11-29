# Animationsstudio

Ein dauerhaftes, wiederverwendbares Produktionssystem für animierte Hochkant-Videos (YouTube Shorts, TikTok, Instagram) in **Blender 5.2 LTS**, gesteuert mit Python.

Erster Stil: **Folklore-Horror im Papierpuppen-Look**, vermessen an drei Referenzvideos.

> **Stand 29.11.2026: Fundament.** Analyse, Style-Bible, Architektur, erste Bibliotheken und die Qualitätssicherung stehen und sind ausgeführt. Ein komplettes Video erzeugt dieses System noch nicht – siehe Stufenplan.

![Stilprobe](docs/bilder/B02_stilprobe_totale_und_nah.jpg)

*Stilprobe: aus den Bibliotheken gebaut und in Blender gerendert (links Totale, rechts nach dem Kamerasprung). Ein Funktionsnachweis, noch kein fertiges Bild.*

![Monster](docs/bilder/B05_monster_uebersicht.jpg)

*Die ersten drei Monster: Mittagsfrau, Krampus und Nachtkrapp – oben mit der Hauptfigur als Maßstab, unten in der Großaufnahme. Standfiguren, noch ohne Bewegung.*

## Dokumentation

| Datei | Inhalt |
|---|---|
| [docs/01_referenzanalyse.md](docs/01_referenzanalyse.md) | Analyse der drei Referenzen in 17 Punkten, gemessen und geschätzt getrennt |
| [docs/02_style_bible.md](docs/02_style_bible.md) | die verbindliche visuelle Identität |
| [docs/03_blender_architektur.md](docs/03_blender_architektur.md) | Bühne, zehn Bibliotheken, Ordner, Namen, Ablauf, Renderzeiten |
| [docs/04_qualitaetssicherung.md](docs/04_qualitaetssicherung.md) | Prüfungen für alle Fehlerklassen, Berichte je Stufe |
| [docs/05_programme_und_erweiterungen.md](docs/05_programme_und_erweiterungen.md) | was installiert sein muss, manuelle Schritte |
| [docs/06_implementierungsplan.md](docs/06_implementierungsplan.md) | Stufenplan und offene Entscheidungen |
| [docs/07_lueckenanalyse.md](docs/07_lueckenanalyse.md) | warum das bisherige Ergebnis nicht gereicht hat |

## Schnellstart

```bash
bash werkzeuge/blender_installieren.sh                                   # einmal je Rechner oder Cloud-Sitzung
B=/opt/blender/blender                                                   # auf dem eigenen PC: Pfad zu blender

$B -b --factory-startup -P skripte/00_umgebung_pruefen.py                # Rechner prüfen, Renderzeiten messen
$B -b --factory-startup -P skripte/01_bibliothek_bauen.py                # Bibliotheken neu aufbauen
$B -b --factory-startup -P skripte/02_figurenblatt.py                    # Figurenblatt rendern
$B -b --factory-startup -P skripte/03_stilprobe.py                       # Testszene bauen, prüfen, rendern
$B -b --factory-startup -P skripte/05_pruefung_selbsttest.py             # prüft die Prüfung (29 eingebaute Fehler)
$B -b projekte/_stilprobe/stilprobe.blend -P skripte/04_szene_pruefen.py -- --stufe Animation
$B -b --factory-startup -P skripte/06_kleiderschrank.py                  # alle Outfits der Hauptfigur
$B -b --factory-startup -P skripte/07_monsterblatt.py                    # Monster in Szene: Ganzkörper und Großaufnahme

python qa/videometrik.py  VIDEO.mp4 --out qa/berichte --tag name         # fertiges Video vermessen
python qa/audiometrik.py  VIDEO.mp4 --out qa/berichte --tag name
python qa/stilvergleich.py qa/berichte/name                              # Endabnahme gegen die Referenzen
```

Die Messwerkzeuge brauchen Python 3 mit `numpy`, `opencv-python-headless` und `scipy`.

## Was vorhanden ist

| Bereich | Stand |
|---|---|
| Paket `studio/` | 15 Module: Bühne, Papier-Material mit Szenenlicht, Figur mit Skelett, 7 Gesichtsausdrücken und 5 Outfits, 3 Monster, 5 Bewegungen, Kamera-Rig, Licht, Kulissen, Bibliothek, Render, Prüfung |
| Bibliotheken `bibliothek/` | Materialien, Hauptfigur mit Kleiderschrank, 3 Monster, 5 Bewegungen, 2 Gegenstände, 4 Kulissenteile, 2 Lampen, 6 Lichtstimmungen, 10 Kamerapresets – Fahrzeuge und Ton noch leer |
| Qualitätssicherung `qa/` | Szenenprüfung (10 Prüfungen, darunter die Augenregel der Monster), Selbsttest 29 von 29, Endabnahme gegen Referenzbereiche |
| Belege | [Kleiderschrank](docs/bilder/B04_kleiderschrank.png), [Monster](docs/bilder/B05_monster_uebersicht.jpg), [Figurenblatt](docs/bilder/B01_figurenblatt.png), [Bewegungstest](projekte/_stilprobe/bewegungstest.mp4), [Bildstreifen](docs/bilder/B03_bewegungstest_bildstreifen.jpg), [Farbskript](docs/bilder/A01_farbskript_referenzen_vs_bisher.png) |

## Verhältnis zum `/horror`-Befehl

Der vorhandene Befehl `/horror` (2D-System unter `.claude/skills/horror/`) bleibt unverändert benutzbar. Dieses Studio ist sein geplanter Nachfolger und übernimmt ab Stufe 7.

## Hinweis zu den Referenzen

Standbilder aus den Referenzvideos liegen bewusst nicht in diesem öffentlichen Repository. Hier stehen nur Messwerte und eigene Bilder.
