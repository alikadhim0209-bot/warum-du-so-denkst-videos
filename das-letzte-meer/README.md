# Das letzte Meer

Eigener Anime in einer selbst gebauten 3D-Welt (Blender + Three.js). Figur, Kleidung, Waffe, Ungeheuer, Welt und Himmel sind eigene Arbeit; keine KI-Videogeneratoren. Stimmen und Geräusche kommen von ElevenLabs (`stimme/`, `geraeusche/`).

- `alt/` – abgelegt, nicht mehr verwenden: erster Teaser mit dem alten Helden (`das-letzte-meer-teaser.mp4`) und sein Titelbild (`poster.jpg`)
- `web/` – drehbare 3D-Welt für den Browser (Three.js)
- `src/` – alle Skripte

## Fest entschieden

- Waffe: **„Ebbe & Glut“** (seit 27.12.2026). Zwei runde Sichelhälften mit Kette und schwebendem Sonnenkern: rechts die Mondklinge, links die Sonnenklinge (`waffe_held.py`, Klasse `MondSonne`; Bild: `auswahl5/1_waffe_mond_und_sonne.jpg`)
- Held: Figur 81, dunkellila Augen, kurzer Vollbart, Haare flach nach hinten gegelt, Narben aus `narben_wahl.json`

## Neuer Held (Auswahl, abgeschlossen)

- `held2/1_gesichter_1_bis_10.jpg` – 10 Gesichter zur Auswahl
- `held2/2_held_mit_schwert.jpg`, `held2/3_held_muskeln.jpg` – neuer, muskulöser Held (hier mit Gesicht 1)
- `held2/4_schwert_letzte_flut.jpg` – neues Schwert „Letzte Flut“: In der Klinge schwappt das letzte Meer

Zweite Runde (Gesichtsform von Nummer 6, etwas weniger Muskeln, Doppelwaffen):

- `auswahl2/1_gesichter_A_bis_J.jpg` – 10 Versionen mit der Gesichtsform von Nummer 6 (in `figuren.py` Nummer 61 bis 70)
- `auswahl2/2_waffen_1_bis_10.jpg`, `auswahl2/3_waffen_11_bis_20.jpg` – 20 Doppelwaffen (`waffen.py`, Bilder mit `waffen.sh "1 2 3" gross`)
- `auswahl2/4_muskeln_vorher_jetzt.jpg` – Vergleich der Muskeln (Werte `KRAFT`, `EXTRA`, `ARM` in `held2.py`)
- Tafeln: `tafel2.py gesichter | waffen1 | waffen2 | muskeln VORHER JETZT`

Dritte Runde (Held festgelegt: lila Augen, schwarze Haare nach hinten gegelt, Vollbart, helle Haut; Waffe aus Nunchaku, Riesenschwert und Sense):

- `auswahl3/1_held_A_bis_D.jpg` – vier Bart- und Haarlängen (in `figuren.py` Nummer 71 bis 74)
- `auswahl3/2_waffen_1_bis_10.jpg`, `auswahl3/3_waffen_11_bis_20.jpg` – 20 Kombi-Waffen (`waffen2.py`, Bilder mit `P=waffen2.py L=s waffen.sh "1 2 3" gross`)
- `auswahl3/4_held_in_der_welt.jpg` – neuer Held in der Szene (noch mit dem alten Schwert)

Vierte Runde (kurzer Vollbart mit dichten Wangen, weniger Haare; Waffe „Sonnenfresser“: zwei Riesenschwerter, die sich innen als Sichel um eine Sonne schließen, mit Kette):

- `auswahl4/1_held_mit_sonnenfresser.jpg` – Held in der Szene, eine Hälfte in jeder Hand (`t_sonne.py S1 gross`, `waffe_held.py`)
- `auswahl4/2_held_bart_und_haare.jpg` – A flach gegelt, B Seiten kurz (`figuren.py` Nummer 81 und 82)
- `auswahl4/3_sonnenfresser_1_bis_10.jpg`, `auswahl4/4_sonnenfresser_11_bis_20.jpg` – 20 Arten (`waffen3.py`, Bilder mit `P=waffen3.py L=x waffen.sh "1 2 3" gross`)

Fünfte Runde (alte runde Form, etwas größer; Klingen = Mond, Kern = Sonne, Farben bleiben):

- `auswahl5/1_waffe_mond_und_sonne.jpg` – A „Mond + Sonne“, B „Zwei Monde“ (`waffen4.py`, `waffe_held.py`)
- `auswahl5/2_so_kaempft_man.jpg` – Kampfprinzip in sechs Bildern (`t_kampf.py`, `tafel2.py kampf`)

## Runde 6: Narben und dunkle Augen

Haare „A“ (flach gegelt) stehen fest, die Augen sind dunkellila, fast schwarz.

- `auswahl6/1_…` und `2_…` – 20 Gesichtsnarben, `3_…` und `4_…` – 20 Körpernarben
- Gemalt in `narben2.py` (fünf Arten: tief, scharf, Tusche, Sonne, Mond), auf den Helden gelegt mit `narben_an.py`, Bilder mit `t_narben.py`, Tafeln mit `tafel_narben.py`

## Lebendiges Gesicht

- `lippen.py` – misst an der fertigen Stimme, wann welcher Laut gesprochen wird → `lippen.json`
- `mimik.py` – Mundformen je Laut, Blinzeln, Blicksprünge, Brauen
- `gesicht_nach.py` – rendert nur den Ausschnitt um das Gesicht (oder das Maul des Monsters) neu, `post.py` setzt ihn ein

## Kampf „Oboro Issen“ (neu, eine einzige Kamerafahrt)

`kampf-oboro-issen.mp4` – 26,4 Sekunden, 9:16, 30 Bilder pro Sekunde, kein einziger Schnitt. Zweite Fassung vom 27.12.2026 („bis zum Ende gucken“): Der ruhige Überschlag in der Luft ist gestrafft (`RAFFEN` in `k2_tanz.py`), Bremsen, Brüllen, Strahl und die Spannung vor der letzten Technik sind lauter. Ersetzt den ersten Kampf „Mond und Sonne“. Dritte Fassung vom 28.12.2026 (Fehlerliste Nummer 27): Die Namen der Techniken stehen auf einer dunklen Tuschefläche, die deutsche Zeile ist größer und bleibt länger stehen; Schriftzeichen und Schlagbilder haben glatte Kanten; die schnellen Bilder sind mit doppelter Abtastung neu gerechnet.

Die Techniken heißen wie in echten Anime (eigene Namen):

- 朧一閃 **Oboro Issen** – Nebelmond-Blitzhieb: ein Strich quer durch das Ungeheuer, der Schnitt öffnet sich erst danach
- 灼熱輪舞 **Shakunetsu Rinbu** – Reigen der Glut: er wird zum Feuerrad, zerteilt den Strahl und fräst über den Schädel
- 奥義・黒陽両断 **Ōgi: Kokuyō Ryōdan** – Geheimtechnik „Schwarze Sonne, entzwei“: Sturz aus dem Himmel, das Ungeheuer wird gespalten

Aufbau:

1. `k2_kern.py` – Bewegungskern: Schritte, Sprünge, Drehungen, Hiebe aus Hüfte, Brust und Arm, Federn für Gewicht und Nachschwingen
2. `k2_tanz.py` – der ganze Ablauf als eine Bewegung, dazu die Kamera und das Zeitgefühl (Zeitlupe, Schlag)
3. `k2_wirkung.py`, `k2_himmel.py` – Hiebspuren, Feuer, Tiefenstrahl, Staub, Trümmer, Spaltung, Sonnenfinsternis
4. `k2_film.py sim | plan | test | fein | render vor|rueck 28` – Stoff und Kette rechnen, dann die Bilder; `k2_post.py alle 0 1` – Bildlook
5. `k2_lippen.py` – Mund passend zu jedem Ruf; `k2_ton.py` – Ton, jeder Schritt und Hieb kommt aus der Bewegung selbst
6. `k2_schrift.py`, `k2_schnitt.py teil 0 1 | film` – Pinsel-Schriftzeichen, Untertitel, fertiger Film

Schrift: Yuji Boku (SIL Open Font License). Stimmen, Geräusche und Musik: ElevenLabs.

## Kampf „Mond und Sonne“

`kampf-mond-und-sonne.mp4` – Held gegen das Ungeheuer, 28 Sekunden, 9:16, 30 Bilder pro Sekunde. Endet direkt nach dem letzten Satz, ohne schwarzes Bild (`ENDE` in `kampf_schnitt.py`). Mond-Angriffe: dunkel mit Silberrand. Sonnen-Angriffe: Gelb bis Rot.

1. `kf.sh sim "F1 F2 … F11"` – Kleidung und Kette berechnen
2. `kf.sh test "F1:0,20 F4:41" bogen` – kleine Probebilder als Bogen
3. `kampf_alles.sh` – alle Bilder rendern und den Look rechnen; `kampf_rest.sh` holt nur fehlende Bilder nach
4. `nach_alle.sh` – Gesicht und Narben in ältere Bilder einsetzen (nur nötig, wenn sich die Narben-Wahl ändert), `post_alle.sh` – Farben und Effekte
5. `ton_kampf.py`, dann `schluss.sh` – Untertitel, Film und Prüfung (Bildzahl, Standbilder, Lautstärke); `t_fertig.py` zeigt Ausschnitte fertiger Bilder

`kampf_lib.py` enthält Bewegungen, Monster und Effekte, `kampf_film.py` die elf Einstellungen, `kampf_post.py` den Bildlook. Die Stimmen kommen von ElevenLabs, alles andere ist selbst gebaut.

Der Teaser und `web/` zeigen noch den ersten Helden. Skripte: `figuren.py` (Merkmale der 10 Gesichter), `kopf.py`, `gesicht.py`, `anime_kopf.py`, `frisur.py`, `koerper2.py`, `held2.py`, `schwert.py`; Bilder mit `alle.sh "1 2 3" gross`, `t_ganz.py 1 schal`, `t_pose.py gross`, `tafel.py`.

## Regeln für die nächsten Filme

Vor dem Bauen prüfen:

- Die Geschichte passt in einen Satz: Wer will was, und was steht im Weg?
- Das erste Bild zeigt ein Gesicht mitten in der Handlung. Nach 3 Sekunden ist klar, wer gegen wen kämpft und warum.
- Zwischen zwei Szenen passt „deshalb“ oder „aber“, nie nur „und dann“.
- Alles spielt an einem Ort, den man wiedererkennt. Jeder Schlag hat eine sichtbare Folge im nächsten Bild.
- Bewegungen gehen über den Schnitt weiter: gleiche Richtung, gleiche Hand, gleiche Kleidung, gleiche Uhrzeit.
- Hinten lebt die Welt weiter: Wetter, Trümmer, Tiere, Schiffe.
- Zwei Dinge tauchen früh nebenbei auf und werden später wichtig.
- Alle 10 bis 15 Sekunden eine Steigerung.
- Raumklang und Musik laufen über die Schnitte weiter.
- Schluss direkt nach dem letzten starken Moment, kein schwarzes Bild, kein Nachwort.

## Neu bauen

Blender 4.5 als Python-Modul (`bpy`), dazu numpy, opencv, scipy, Pillow, OpenEXR-Unterstützung über Blender und die Erweiterung MPFB2 (Körper-Grundform, CC0).

1. `skygen.py tag 1.0` (ebenso `tot`, `rot`, `gold`) und `groundtex.py` – Himmel und Boden malen
2. `figur_bauen.py nur` – Held bauen → `blend/hero_raw.blend`
3. `shots.py sim S3 S4 S5 S6 S7 S8 S10` – Mantel und Schal berechnen
4. `shots.py render 0 1 S1 S2 S3 S4 S5 S6 S7 S8 S10` – 3D-Bilder rendern
5. `fx.py alle 0 1 S1 S2 S3 S4 S5 S6 S7 S8 S10` – Tuschelinien, Himmel, Nebel, Licht
6. `ton.py`, dann `schnitt.py teil 0 1` und `schnitt.py film`

`web_export.py` schreibt Figur und Welt für `web/`.

Schriften: Anton und Cinzel (SIL Open Font License).

## Narben-Wahl und Ton (Runde 7)

- Endgültig: Gesicht 21 (ein Strich über die ganze Stirn, einer über das linke Auge), Körper 24 (langer Strich quer über die Brust genäht, alle anderen Kratzer schwarz ohne Naht, nichts mehr unter der Brust). Eingestellt in `narben_wahl.json`.
- `src/lebendig.py` setzt Lippen, Blinzeln, Blick und Kiefer schon beim Rendern. `src/gesicht_nach.py` rechnet bei älteren Bildern nur den Ausschnitt um Kopf und Narben nach (`src/nach_alle.sh` für alle Einstellungen).
- `src/klang.py` legt die ElevenLabs-Geräusche aus `geraeusche/` auf den Kampf, `src/ton_kampf.py` mischt sie mit den Stimmen auf −14 LUFS. Die Musik ist ein ElevenLabs-Streicherpuls (180 Schläge pro Minute, Funktion `musik`), der an jedem Schnitt neu auf den Hauptschlag gesetzt ist; jeder Satz wird auf mindestens 9 dB Abstand zum Rest angeglichen. Errechnete Musik ist aus (`MUSIK=1` schaltet sie zum Vergleich ein).
