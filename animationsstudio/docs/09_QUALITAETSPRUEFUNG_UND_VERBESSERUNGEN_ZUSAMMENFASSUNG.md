# 09 · Qualitätsprüfung und Verbesserungen – Zusammenfassung

Stand: 29.11.2026 · Repository `alikadhim0209-bot/warum-du-so-denkst-videos`, Ordner `animationsstudio/`, Branch `ccr-228fa3e2-1dl3xu`
Bezug: geprüftes Video aus Commit `c437f43`, Arbeitsbericht `docs/08_arbeitsbericht.md` (Commit `7d0c9f7`). Diese Datei ist ohne die anderen Dokumente verständlich.

**Kennzeichnung**

- **(g)** gemessen – mit einem Skript aus diesem Repository; Befehl und Ergebnisdatei stehen dabei.
- **(s)** gesehen – ich habe das gerenderte Einzelbild bzw. den Bildvergleich angesehen.
- **(Schätzung)** – ausdrücklich so markiert.
- **Ton:** Ich kann die Audiospur **nicht hören**. Alle Aussagen zum Ton sind technische Messungen (Pegel, Spektrum, Zeitpunkte, Spracherkennung). Sie ersetzen keine Hörprüfung. Subjektive Höreindrücke gebe ich keine an.

---

## Kurzfassung

1. **Das gelieferte Video (v1) hat sichtbare Animationsfehler, die die bisherige Qualitätskontrolle nicht gefunden hat:** Die Füße des Kindes rutschen bei jedem Schritt (Standfuß 5–6 cm, Schwungfuß schleift 20–24 cm über den Boden), die Hufe des Krampus gleiten bis 45 cm, und bei jedem Schritt- und Stampfgeräusch hängt der Fuß 3,5–4,5 cm in der Luft (g). Dazu kommen ruckartige Kopfbewegungen des Nachtkrapp (g) und angeschnittene Silhouetten: der Ährenkranz der Mittagsfrau bei 7,4–7,8 s, die Hörner des Krampus bei 12,1–12,6 s (g).
2. **Ton:** 27 von 29 einzeln prüfbaren Effekten setzen auf ±0,09 s genau an ihrem Bild ein (g). Der Windstoß bei 3,3 s fehlte technisch: Eine Schnittregel der Tonmischung hat ihn abgeschnitten (g, Fehler im Code gefunden und behoben).
3. **Verbesserte Fassung v2** (`projekte/drei_wesen/video_v2.mp4`, eigene Dateien, v1 bleibt unverändert): neue Gangart mit festem Standfuß (Rutschweg ≤ 0,3 cm statt bis 45 cm), weiche Kopfbewegungen, ruhigere Kamera an den drei angeschnittenen Stellen, warmes Gesichtslicht für den Krampus (+29 % Faltenkontrast), behobene Tonmischung. Ergebnisse (g):
   - Bildanalyse v2: **0 Fehler** statt 14
   - Endabnahme v2: **bestanden ohne Hinweis**, 12 statt 9 von 22 Stilmerkmalen im Referenzbereich
4. **Qualitätskontrolle:** Die Toleranzregel ist erklärt und mit den Referenzen selbst nachgerechnet. Die Grenzwerte wurden nachweislich **nicht** nachträglich verändert (Git-Verlauf). Neu sind drei Prüfwerkzeuge (Bildanalyse mit Rutschen, Anschnitt, Randluft, Silhouette, Schrift; Ton-Bild-Synchronität; Gesichtsdetails). Sie sind mit 24 Testfällen abgesichert, alle bestanden (g).
5. **Style-Bibles:** Bisher gab es nur eine gemeinsame Style-Bible, und sie mischt Werte verschiedener Referenzen. Neu: je eine eigenständige Style-Bible für STYLE_001 TekeTeke, STYLE_002 Pocong und STYLE_003 Hachishakusama, nur aus vorhandenen Messdaten und Übersichtsbögen.
6. **Offen und freigabepflichtig:** Augenringe des Krampus bleiben kaum sichtbar (Kontrast 4–5 von 255). Eine Farbänderung würde seinen Fingerabdruck ändern; der Vorschlag mit Bild liegt bei. Ebenfalls zur Freigabe: Zeiten in Sekunden statt in Bildern (Voraussetzung für 60 fps) und Knöchelgelenke.
7. **Gesamtbewertung des Studios: 5,8 von 10** (eigene Einschätzung, Begründung in Abschnitt 12).

---

## 1. Ausgangslage

**Auftrag 09** verlangte eine unabhängige Qualitätskontrolle des gelieferten Videos „video (9).mp4“ und des ganzen Produktionssystems:

- Videoanalyse mit chronologischer Fehlerliste
- Prüfung und gezielte Verbesserung der drei Monster
- konkrete Videofehler: Anschnitt, Untertitel, Mittagsfrau 6–9 s, Krampus-Gesicht, Nachtkrapp-Kopf, Gleiten
- eigenständige Style-Bibles je Referenz
- Prüfung des QA-Systems einschließlich Toleranzregel und der elf Fehlerklassen
- Audioprüfung, Entwicklungs-Roadmap für die 21 Schritte von der Geschichte zum Video
- Produktionsstandards, visueller Testplan, Bewertung, diese Zusammenfassung

Regeln:

- keine bestehenden Dateien ungefragt überschreiben, Versionen erhalten
- Änderungen dokumentieren und testen, Fingerabdrücke erhalten
- keine neue Videoproduktion, größere Architekturänderungen erst nach Freigabe

**Geprüftes Video (v1):** `projekte/drei_wesen/video.mp4` – identisch mit „video (9).mp4“: Commit `c437f43`, MD5 `862bd57113518069f8f925c18beeab17`, 13 012 856 Byte. 1080 × 1920, 30 Bilder/s, 30,0 s, H.264/yuv420p, AAC. Kurzfilm „Drei Wesen“ in fünf Szenen: Kind auf der Dorfstraße, Mittagsfrau im Kornfeld, Krampus im Winterhof, Nachtkrapp in der Gasse, Nachtkrapp am Fenster des Kinderzimmers. Erzählstimme Piper „Thorsten“ (CC0).

**Wie geprüft wurde**

- **Szenenvermessung Bild für Bild** (`qa/szene_vermessen.py`, neu): Aus den Blender-Szenendateien, mit denen das Video gerendert wurde, wird je Bild gemessen:
  - Kameraausschnitt, Kopf- und Körperkasten jeder Figur, Augen der Monster, Mittelpunkte aller Teile
  - Kontaktpunkt jedes Fußes in Metern

  Das ist genauer als eine Bilderkennung im fertigen Video. Es misst aber die Szene, nicht die Pixel: Verdeckungen durch Kulissen erkennt es nicht.
- **Gerenderte Bilder angesehen (s):** Vergleichsbilder an Kontaktmomenten des Gangs, Gesichtsausschnitte des Krampus, Übersichtsbögen.
- **Bestehende Messwerkzeuge:** `qa/videometrik.py`, `qa/audiometrik.py`, `qa/stilvergleich.py`, `qa/verstaendlichkeit.py`, `qa/bildfolge_pruefen.py`, Szenenprüfung `studio/pruefung.py`.
- **Neue Werkzeuge:** `qa/videoanalyse.py`, `qa/tonsync.py`, `qa/gesichtsdetails.py` (Abschnitt 5).

**Grundsatz der Änderungen:** v1 bleibt vollständig erhalten: `video.mp4`, `ton.wav`, `szenen/`, `bilder_sendung/`, alle v1-Berichte. Verbesserungen entstehen als **Fassung v2** in eigenen Dateien:

- Bauskript mit `--fassung v2`
- Ordner `szenen_v2/` und `bilder_v2_sendung/`
- `ton_v2.wav` und `video_v2.mp4`

Geschichte, Text, Stimme, Figuren und Szenen sind dieselben. Gerendert wurden nur die Bilder, die sich ändern: 712 von 900. Die übrigen 188 wurden aus v1 übernommen; an Stichproben wurde geprüft, dass sie bitgleich sind. Ich werte das als Korrektur des vorhandenen Films, nicht als neue Produktion. Wenn das zu weit ging, lässt sich v2 ohne Folgen für v1 verwerfen.

---

## 2. Videoanalyse

### 2.1 Methode

- **Bild:** Szenenvermessung aller 900 Bilder für v1 und v2, ausgewertet mit `qa/videoanalyse.py`. Regeln und Schwellen stehen in Abschnitt 5.6.
  - Berichte: `qa/berichte/drei_wesen_videoanalyse.json` (v1), `qa/berichte/drei_wesen_v2_videoanalyse.json` (v2)
  - Ergebnis v1: **durchgefallen**, 14 Fehler, 45 Hinweise
  - Ergebnis v2: **bestanden mit Hinweisen**, 0 Fehler, 26 Hinweise (g)
- **Rutschen:** Je Fuß der Kontaktpunkt unter dem Hüftgelenk in Metern auf der Bühne. „Rutschen“ heißt: Der Fuß steht höchstens 1 cm über dem Boden, mindestens 3 Bilder lang, und wandert dabei waagerecht mehr als 2 cm.
- **Ton gegen Bild:**
  - Effektspur einzeln ausgespielt (`werkzeuge/tonmischung.py --spuren … --nur-spuren`) und gegen die Soll-Zeitpunkte des Bauskripts gemessen (`qa/tonsync.py`)
  - Untertitel-Wortzeiten gegen eine unabhängige Spracherkennung (faster-whisper „small“, Wortzeitstempel)
- **Gesichter:** Helligkeit und Kontrast von Falten und Augenringen im gerenderten Bild, mit den exakten Umrissen aus der Szene (`qa/gesichtsdetails.py`).

### 2.2 Chronologische Fehlerliste (v1)

Zeiten im fertigen Video (Bild 1 = 0,00 s).

| Art | Bedeutung |
|---|---|
| **S** | tatsächlich sichtbarer Fehler |
| **V** | subjektiver Verbesserungsvorschlag |
| **T** | technisches Problem |
| **N** | nicht überprüfbar |

| Zeit | Szene | Befund | Messwert / Beleg | Art | in v2 |
|---|---|---|---|---|---|
| 0,00–3,50 s | Dorfstraße | **Füße des Kindes rutschen.** Der Standfuß gleitet bei jedem Schritt zurück; der Schwungfuß schleift in der Passage am Boden entlang. Ursache: Pendelgang mit Sinus-Beinwinkel bei gleichmäßiger Vorwärtsfahrt – die Schrittlänge stimmt nur im Mittel. | Standfuß 5,0–6,0 cm, Schwungfuß 20,7–23,5 cm je Schritt (g); Bildvergleich `docs/bilder/09_gang_kind_v1_v2.jpg` (s) | S | behoben: ≤ 0,3 cm (g) |
| 0,40 · 1,23 · 2,07 · 2,90 s | Dorfstraße | **Schrittgeräusch ohne Bodenkontakt:** Im Moment des Geräuschs schwebt auch der tiefere Fuß. Beim Pendelgang liegt der tiefste Punkt der Füße in der Passage, nicht beim Aufsetzen. | tiefster Kontaktpunkt 3,5 cm über dem Boden (g) | S | behoben: 0,0–0,1 cm (g) |
| 3,33 s | Übergang Kornfeld | **Windstoß fehlt.** Er ist um 0,3 s vorgezogen, und die Regel „Geräusche enden mit ihrer Szene“ hat vom vorgezogenen Zeitpunkt aus gesucht. Er wurde deshalb schon 0,17 s nach Beginn am Schnitt abgeschnitten. | Anstieg in der Effektspur 1,7 dB (Schwelle 6 dB) (g); Ursache im Code `werkzeuge/tonmischung.py`, `setze()` | T | Mischung `ton_v2.wav`: vorhanden, aber nur 4,2 dB über dem Ausklang davor – hörbar? **N** |
| 4,80–5,30 s | Kornfeld | Mittagsfrau gleitet von rechts ins Bild, Kopf zeitweise nur 5 % sichtbar | gewollter Auftritt (Hinweis) (g) | – | unverändert |
| 7,17–7,40 s | Kornfeld | Sichelheben sehr schnell | Hand 8 % der Bildbreite je Bild (g) | V | unverändert (gewollte schnelle Geste) |
| 7,43–7,83 s | Kornfeld | **Ährenkranz der Mittagsfrau ragt oben aus dem Bild; Kopf berührt den oberen Rand** (Auftrag: 6–9 s prüfen). Push-in 3 %/s bis Bildhöhe 3,30 m ist zu eng. | Silhouette 1,5 % über dem Rand, Kopf 0,8 % Luft (g) | S | behoben: Push-in 1,8 %/s bis 3,47 m; Kranz 4,0 %, Kopf 6,1 % Luft (g) |
| 8,00 s | Kamerasprung | Kopf des Kindes 1 Bild lang im Untertitelband | 22 % der Kopfhöhe (g) | V | unverändert (während des Sprungs) |
| 8,23 s | Kornfeld | „Knacken“ hebt sich kaum vom Ausklang des Einschlags ab | 4,2 dB (g) | N | unverändert |
| 8,30–9,13 s | Kornfeld | Großaufnahme Mittagsfrau: Kopf 39 % der Bildhöhe, ganz im Bild, Augen frei | kein Fund (g) | – | – |
| 9,13–12,57 s | Winterhof | **Hufe des Krampus gleiten** (Sinus-Stampfen bei gleichmäßiger Fahrt) | im Bild ab 10,7 s: 11,3 cm (Standhuf) und 44,8 cm (Schwunghuf) je Schritt (g); `docs/bilder/09_gang_krampus_v1_v2.jpg` (s) | S | behoben: 0,0 cm (g) |
| 9,57 · 10,43 · 11,30 s | Winterhof | **Stampfgeräusch, während beide Hufe in der Luft hängen** | tiefster Huf 4,5 cm über dem Boden (g); Bild 340 im Vergleichsbild (s) | S | behoben: 0,1 cm (g) |
| 12,07–12,57 s | Winterhof | **Hörner des Krampus oben abgeschnitten** | 1,4 % über dem Rand (g) | S | behoben: 4,2 % Luft (g) |
| 13,03–14,07 s | Winterhof | **Krampus-Gesicht dunkel, Augenringe kaum sichtbar** (Auftrag: Gesichtslicht prüfen) | Gesichtshelligkeit 60/255, Faltenkontrast 28, Augenringkontrast 5,5 (g) | S | teilweise: Helligkeit 71, Falten 36; Augenringe weiter 4,2 → Vorschlag 3.4 |
| 14,63–16,70 s | Gasse | Schwingen werden sehr schnell ausgebreitet | Flügelkanten 9,3 % der Bildbreite je Bild (g) | V | unverändert |
| 17,77–18,47 s | Gasse | **Kopfruck des Nachtkrapp ruckartig:** Der Schopf springt ohne Anlauf | 4 Ruck-Funde, 3,2–3,4 % Bildbreite Geschwindigkeitswechsel je Bild (g) | S | behoben: weicher Kopfruck (5 Bilder An- und Auslauf), kein Fund (g) |
| 25,17–26,17 s | Kinderzimmer | **Kopf des Kindes klebt am linken Bildrand** (Push-in) | 0,0 % Luft über 30 Bilder (g) | S | behoben: feste Einstellung, 3,5 % Luft (g) |
| 27,50–28,47 s | Kinderzimmer | **Kopfzucken des Nachtkrapp in der Großaufnahme:** Der Schopf springt um 5,5–6,1 % der Bildbreite je Bild | 8 Funde (g) | S | behoben: langsames Kopfneigen 6–7°, kein Fund (g) |
| 28,40 s | Kinderzimmer | **Bildmessung zählt einen harten Schnitt, der keiner ist:** Das Kopfzucken in der Großaufnahme verändert das Bild so stark wie ein Schnitt (Bild 852). Daher 10 statt der 9 geplanten Einstellungen; die Endabnahme gab dafür ihren einzigen Hinweis (Referenzdichte 6,1–8,0 je 30 s). | `qa/berichte/drei_wesen_metrik.json`, Übergang `cut` bei Bild 852 (g) | S/T | behoben: in v2 kein Schnitt mehr gemessen, 9 Einstellungen „in Toleranz“ (g) |
| ganzer Film | – | „Helligkeitsleben“ ruhiger Einstellungen nur halb so hoch wie in den Referenzen: Das Bild wirkt ruhiger | 0,087 gegen 0,164–0,222; Grenze der Toleranz 0,084 (g) | V | nicht geändert |
| ganzer Film | – | Musikbett in Sprechpausen näher an der Stimme als in den Referenzen; Stereo etwas schmaler; Lautheitsumfang kleiner | 5,2 dB (Ref 6,1–9,5), 0,977 (Ref 0,953–0,972), 3,0 LU (Ref 3,7–4,2) – alle „in Toleranz“ (g) | T | unverändert |
| 0,5–24,6 s | Stimme | Spracherkennung versteht 54 von 56 Wörtern: „im Dezember“ → „in Dezember“, „Nachtkrapp“ → „Nachtgrab“ | (g) `qa/berichte/drei_wesen_verstaendlichkeit.json`. Ob Aussprache oder Erkennung schuld ist: **N** (nicht hörbar für mich) | N | unverändert (gleiche Stimme) |

### 2.3 Ohne Befund (geprüft, in Ordnung)

- **Kein angeschnittener Kopf einer stehenden Figur** in v1 und v2 (g).
- **Kein Monsterauge unter Untertitel oder Namenstafel** in v1 und v2 (g). Zweimal liegt der Kopf des Kindes kurz unter der Schrift (1 bzw. 2 Bilder während Kamerasprüngen) – nur Hinweis.
- **Nachtkrapp:** Krallen stehen in allen Landephasen fest (0,0–0,2 cm). Alle vier bzw. fünf Landungen sitzen bildgenau auf dem Landegeräusch, das dreimalige Klopfen ebenfalls (g).
- **Untertitel gegen Stimme:** 54 Wörter verglichen, Median der Abweichung −0,002 s, im Mittel 0,041 s (g).
  - Drei Ausreißer: erstes Wort −0,50 s und zweimal „mit“ −0,32/−0,35 s.
  - Wahrscheinlich ungenaue Zeitstempel der Spracherkennung, nicht der Untertitel (Schätzung). Hörend nicht überprüft.
- **Effekte gegen Bild:** 27 von 29 einzeln prüfbaren Effekten setzen −0,05…+0,09 s um ihren Soll-Zeitpunkt ein, Median −0,002 s (g). Sechs weitere folgen weniger als 0,3 s auf einen anderen Klang und sind einzeln nicht messbar.
- **Technik:**
  - 1080 × 1920, 30 Bilder/s, 30,0 s, H.264, yuv420p
  - −16,4 LUFS, Spitze −1,5 dBTP
  - 900 Bilder vollständig, keine schwarzen oder doppelten Bilder (g)

### 2.4 Nicht überprüfbar

- Klang, Natürlichkeit und Ausdruck der Stimme, Aussprache einzelner Wörter
- Wirkung von Musik und Atmo, ob Effekte „passen“ und ob Übergänge „weich klingen“
- Hörbarkeit leiser Effekte (Windstoß, Knacken)
- Subjektive Gruseligkeit und Spannung
- Wie ein Mensch auf einem Telefon die Untertitelgröße empfindet

---

## 3. Charaktere

### 3.1 Gemessene Gesichtsdetails im Film (v1)

`qa/gesichtsdetails.py`, Luma 0–255. Kontrast = Unterschied zwischen Detail und Haut direkt daneben.

| Monster | Bild (Zeit) | Gesichtshelligkeit | Faltenkontrast | Augenringkontrast | Einschätzung |
|---|---|---|---|---|---|
| Mittagsfrau | 255 (8,5 s, nah) | 187 | 65 | 27 | Falten und Ringe deutlich (g) |
| Krampus | 400 (13,3 s, nah) | 60 | 28 | **5,5** | Gesicht dunkel, Ringe praktisch unsichtbar (g, s) |
| Krampus v2 | 400 (13,3 s, nah) | 71 | 36 | 4,2 | heller, Falten deutlicher, Ringe weiter unsichtbar (g) |
| Nachtkrapp | 520 (17,3 s, Gasse) | 54 | 11 | 7,6 | klein im Bild, Details schwach (g) |
| Nachtkrapp | 870 (29,0 s, nah) | 51 | 41 | 13,7 | in der Großaufnahme erkennbar (g) |

### 3.2 Eigenschaften

- **Augen:** Die Augen- und Faltenregeln der Style-Bible prüft `studio/pruefung.py` in jeder Szene (Prüfung „Monster“). Alle zehn Szenenberichte v1 und v2 sind bestanden (g). Die Augen bleiben bewusst ohne Blinzeln.
- **Augenringe und Tränensäcke:** Teilart „augenring“, bei allen drei vorhanden – ihre Fläche im Bild ist gemessen (g). Beim Krampus liegen sie in der dunklen Augenhöhle und heben sich kaum ab (Messung oben).
- **Falten:** Mittagsfrau und Nachtkrapp (nah) deutlich, Krampus mit Gesichtslicht deutlicher.
- **Silhouetten:** Ährenkranz und Sichel, Hörner und Rute, Schnabel und Schwingen sind die Erkennungszeichen. In v1 waren Kranz und Hörner je kurz oben angeschnitten; in v2 nicht mehr (g).
- **Materialien und Farben:** Flach, ohne Glanz – geprüft durch die Szenenprüfung „Materialien“ (g). Die Fingerabdrücke aus Form und Farbe sind unverändert (nächster Punkt).

### 3.3 Was verändert wurde – und was nicht

- **Aussehen: nicht verändert.** Fingerabdrücke vor und nach dem Neuaufbau der Bibliothek identisch: Mittagsfrau `c895b601190dc040`, Krampus `99de10a87e141bac`, Nachtkrapp `190a171200484e48` (`bibliothek/manifest.json`, g).
- **Bewegung, nur in v2 eingesetzt:**
  - `AN_Krampus_Stampfen_Bodenkontakt` (Standhuf fest, Schwunghuf hebt 10 % der Beinlänge ab)
  - `AN_Nachtkrapp_Kopfruck_weich`, `AN_Nachtkrapp_Kopfneigen`
- **Ruhehaltung des Krampus** (`AN_Krampus_Stehen`) setzt jetzt Beine und Hüfte ausdrücklich auf null. So bleibt nach dem neuen Gang kein Huf angehoben.
  - Für v1 ändert das nichts: Die Bilder 361, 362 und 400 sind nach dem Umbau bitgleich (g).

### 3.4 Vorschlag zur Freigabe: Augenringe des Krampus

Das Gesichtslicht hilft den Falten, nicht den Ringen: Die Ringe liegen in der dunklen Augenhöhle. Sichtbar würden sie nur über eine andere Ringfarbe – und **das ändert den Fingerabdruck des Krampus**. Deshalb nicht umgesetzt, sondern als Vorschlag mit Bild: `docs/bilder/09_krampus_augenringe_varianten.jpg`.

| Variante | Ringfarbe | Leuchten | Augenringkontrast (g) |
|---|---|---|---|
| heute | unverändert | – | 5,5 |
| A | `#5c1f2e` | 0,6 | 7,0 |
| B | `#7a2c3c` | 0,9 | 8,8 |

Ehrliche Einordnung: Auch Variante B bleibt deutlich unter Mittagsfrau (27) und Nachtkrapp nah (13,7). Für eine klar sichtbare Wirkung müsste eine hellere oder rötere Variante getestet werden. **Bitte entscheiden:** (a) so lassen, (b) Variante B, (c) stärkere Varianten testen.

---

## 4. Style-Bibles

**Befund (Mangel):** Bis heute gab es nur die gemeinsame Style-Bible `docs/02_style_bible.md`.

- Der ursprüngliche Auftrag verlangte in Teil 2 wörtlich eine „gemeinsame Style-Bible“ aus allen Referenzen; so ist sie entstanden.
- Auftrag 09 nennt als Vorgabe die unabhängige Analyse je Referenz. Diese Einzelbeschreibungen fehlten.
- Die Referenzanalyse `docs/01_referenzanalyse.md` enthält zwar viele Werte je Referenz, ist aber nach Themen gegliedert.
- Die gemeinsame Bibel **mischt** in einigen Tabellen Werte verschiedener Referenzen. Beispiel Palette „Tag außen“: Himmel und Boden aus Referenz 1 (20 s), Wandfarbe aus Referenz 2 (28 s).
- Der Film „Drei Wesen“ folgt der gemeinsamen Bibel und damit keinem einzelnen Stil. Zum Beispiel ist die Akzentfarbe der Untertitel gold wie bei Pocong, während TekeTeke und Hachishakusama Rot verwenden (s).

**Neu (Auftrag 09):** `docs/stile/` mit `LIES_MICH.md` und drei eigenständigen Style-Bibles. Jede hat 13 Abschnitte, deckt alle zehn verlangten Themen ab und kennzeichnet jede Aussage mit (g) oder (s) samt Quelle. Am Ende steht jeweils, was nicht untersucht ist. Quellen sind nur:

- die vorhandenen Messdateien je Referenz (`qa/berichte/ref*_metrik.json`, `ref*_audio.json`, `docs/messdaten/*`)
- die lokalen Übersichtsbögen `A03`–`A05`. Diese bleiben wegen des öffentlichen Repositorys lokal.

| Stil | Referenz | Kennzeichen (g = gemessen) |
|---|---|---|
| `STYLE_001_TekeTeke.md` | Ref 3 | schnellster Schnitt (36 Szenen, Median 3,9 s, 13 harte Schnitte), 47 % statische Einstellungen, schnellste Fahrten, kalte Schneenacht, lautester Ton (−15,4 LUFS), Bett nur 6,1 dB unter der Stimme (g); rote Untertitel, Tusche-Legende (s) |
| `STYLE_002_Pocong.md` | Ref 1 | dunkelster Stil (Helligkeit 65, 66 % dunkle Bilder), meiste Kamerasprünge (18, Zoom bis Faktor 4,15), längste Szenen, keine Stille-Löcher, +2,8 dBTP übersteuert (g); goldene Untertitel, Schattenspiel-Legende, hüpfendes Monster (s) |
| `STYLE_003_Hachishakusama.md` | Ref 2 | hellster und detailreichster Stil, Kamera fast immer in Fahrt (82 % Zoom, 9 % statisch), wenige langsame Sprünge (35 Bilder), 14 Stille-Löcher, stärkster Bass (g); Holzschnitt-Legende, gleitendes Monster (s) |

Neue Messungen der Referenzvideos habe ich nicht gemacht; was in den Daten fehlt, steht als „nicht untersucht“ in der jeweiligen Datei.

---

## 5. Qualitätskontrolle

### 5.1 Prüfstufen im Überblick

| Stufe | Werkzeug | prüft | Stand |
|---|---|---|---|
| Szene (in Blender) | `studio/pruefung.py` | 11 Fehlerklassen am Modell | unverändert; Selbsttest erneut ausgeführt: 30 von 30 eingebauten Fehlern erkannt (g) |
| Bildfolge | `qa/bildfolge_pruefen.py` | fehlende, schwarze, doppelte Bilder | unverändert |
| Endabnahme | `qa/videometrik.py`, `qa/audiometrik.py`, `qa/stilvergleich.py` | 22 Stilmerkmale gegen Referenzbereiche + Technik | Bericht zählt jetzt streng (5.2), Urteil unverändert |
| Verständlichkeit | `qa/verstaendlichkeit.py` | Spracherkennung in der Mischung | unverändert (+ `--name`) |
| **Bildanalyse** (neu) | `qa/szene_vermessen.py` + `qa/videoanalyse.py` | Rutschen, Anschnitt, Randluft, Silhouette, Kopffreiheit, Schrift über Kopf/Auge, Tempo, Ruck, Einstellungen | neu, 15 Testfälle |
| **Ton-Bild** (neu) | `qa/tonsync.py` | jedes Effekt-Ereignis klingt an seinem Bild | neu, 5 Testfälle |
| **Gesichtsdetails** (neu) | `qa/gesichtsdetails.py` | Helligkeit, Falten- und Augenringkontrast der Monster | neu, misst nur (ohne Grenzwert) |

### 5.2 Toleranzregel und der Fall Stereo 0,977

**Regel** (`qa/stilvergleich.py`, Funktion `bewerte`; Werte je Merkmal in `qa/referenzbereiche.json`):

- Referenzbereich [lo, hi] = kleinster bis größter Wert der drei Referenzvideos.
- Toleranz `tol = max(min_tol, toleranz × (hi − lo))`.
- Wert in [lo, hi] → *im Referenzbereich*.
- Bis ±tol außerhalb → *in Toleranz*. **Gilt als bestanden.**
- Bis ±2·tol außerhalb → *Hinweis* (Urteil „bestanden mit Hinweisen“).
- Weiter außerhalb → *FEHLER* (Urteil „durchgefallen“).
- Zählwerte (Szenen, Schnitte, Sprünge, Einstellungen, Wackler) werden bei Kurzfilmen auf die Filmlänge umgerechnet (Faktor 30/175,9).

**Stereo-Korrelation:** Bereich 0,953–0,972, also 0,019 breit; `toleranz` 3,0, `min_tol` 0,05. Daraus folgt tol = max(0,05; 0,057) = 0,057. Der Messwert 0,977 liegt 0,005 über der Obergrenze, also innerhalb von ±0,057, und damit *in Toleranz*. Deshalb steht er als bestanden im Bericht.

**Ist die Toleranz angemessen?** Ich habe das mit den Referenzen selbst nachgerechnet (Kreuzprüfung). Der Bereich wird jeweils aus zwei Referenzen gebildet, die dritte wird geprüft. Ergebnis über 22 Merkmale × 3 Referenzen (g):

- 23 im Bereich, 24 in Toleranz, 11 Hinweise, 8 Fehler.
- Das heißt: Selbst echte Referenzvideos desselben Stils würden die Regel in 12 % der Fälle nicht bestehen. Bei nur drei Referenzen sind die Bereiche eher zu eng als zu weit.
- Für die Stereo-Korrelation beträgt die größte Abweichung einer Referenz von den anderen beiden 0,017. Die Toleranz von 0,057 ist 3,4-mal so groß, also großzügig.
- 0,977 läge aber auch bei einer an den Referenzen geeichten Toleranz (0,972 + 0,017 = 0,989) noch innerhalb. Das Urteil ist in diesem Fall also nicht durch die Toleranz geschönt.

Großzügig (Toleranz ≥ 3-mal so groß wie die Streuung zwischen den Referenzen) sind:

| Merkmal | Toleranz / Streuung |
|---|---|
| Korn | 18,4 |
| Sprechtempo | 5,0 |
| Abblendendauer | 4,0 |
| Lautheitsumfang | 3,8 |
| Stereo | 3,4 |
| Satzpause | 3,3 |

Diese Prüfungen können praktisch nicht durchfallen. Streng (Faktor < 0,5) sind Zoomanteil, Anteil dunkler Bilder, Szenenlänge und die Lautheitsspitze.

**Strenge Zählung für v1** (neu im Bericht, g): **9 von 22** Stilmerkmalen liegen im Referenzbereich, **12 nur in Toleranz**, 1 Hinweis (Einstellungen), 0 Fehler; nachgezählt mit `qa/berichte/drei_wesen_endabnahme.json`. Bericht 08 hat die Werte in einer Tabelle mit teils zusammengefassten Zeilen gezeigt, aber nicht gezählt. Das Urteil „bestanden mit 1 Hinweis“ beruht also zu mehr als der Hälfte auf der Toleranz.

Nur in Toleranz liegen:

- Szenen, harte Schnitte, Abblendendauer, Kamerasprünge, Einstellungsdauer, Wackler
- Korn, Helligkeitsleben
- Lautheitsumfang, Stereo, Bettabstand, Sprechtempo

**v2** (g): 12 von 22 im Referenzbereich, 10 nur in Toleranz, 0 Hinweise. Szenen, harte Schnitte und Einstellungsdauer liegen jetzt im Bereich, vor allem weil der Scheinschnitt bei 28,4 s wegfällt.

### 5.3 Werden Fehler durch nachträgliche Grenzwerte verdeckt?

**Git-Verlauf (g):** `qa/referenzbereiche.json` wurde nach dem ersten Commit `f5e0e56` (03:22 Uhr) nur einmal geändert, in `806207e` (05:38 Uhr):

- hinzugekommen sind die Kennzeichen `zaehlwert` und `referenzdauer_s` für die Umrechnung auf Kurzfilme
- kein Bereich, keine Toleranz und kein `min_tol` wurde verändert
- laut Commit-Text wurden die Bilder des Films zu diesem Zeitpunkt noch gerendert; die Änderung lag also vor der ersten Messung des Films

`qa/stilvergleich.py` wurde in denselben zwei Commits geändert (Umrechnung, `--soll-dauer`). **Eine Verdeckung durch nachträgliche Grenzwerte liegt nicht vor.**

Es gibt aber **drei eingebaute Wege, auf denen ein schlechter Wert nicht durchfällt**. Sie sind jetzt im Bericht dokumentiert, aber nicht verändert:

1. **`vorlaeufig`** (nur „Helligkeitsleben“): Ein FEHLER wird zum Hinweis herabgestuft. v1 liegt mit 0,087 knapp innerhalb der Toleranzgrenze 0,084 – ohne diese Stufe wäre es noch knapp „in Toleranz“.
2. **Fehlender Messwert** → nur Hinweis, kein Fehler.
3. **Lautheitsspitze** (höchstens −1 dBTP) ist eine eigene Technik-Norm, kein Referenzwert. Die drei Referenzen selbst überschreiten sie (+2,8 / −0,1 / +1,0 dBTP); ihre eigenen Endabnahmen lauten deshalb „durchgefallen“. Das ist gewollt: Wir halten die Norm ein, die Referenzen nicht.

### 5.4 Die elf Fehlerklassen

| Nr. | Klasse | Bewertung nach Auftrag 09 | Änderung |
|---|---|---|---|
| 1 | Veränderte Charaktergesichter | zuverlässig: Fingerabdruck über Form und Farbe; Selbsttest erkennt eingebaute Fehler | keine |
| 2 | Inkonsistente Kleidung | zuverlässig (gleicher Fingerabdruck) | keine |
| 3 | Falsche Körperproportionen | zuverlässig für die Figur; Monster über Fingerabdruck | keine |
| 4 | Fehlerhafte Bewegungen | Gelenkgrenzen und „Fortbewegung ohne Beinbewegung“ geprüft – **Rutschen der Füße wurde nicht erkannt** | neu: Prüfung „rutschen“ in `qa/videoanalyse.py` (FEHLER ab 2 cm) |
| 5 | Schwebende Objekte | prüft stehende Objekte gegen den Boden – Füße beim Gehen (2–4 cm Schweben beim Aufsetzen) fielen nicht darunter | über „rutschen“ und Kontaktpunkte jetzt messbar; Schweben selbst ist noch keine eigene Regel (offen) |
| 6 | Unnatürliche Animationen | war „teilweise“; die Annahme „Füße rutschen nicht, weil die Schrittfrequenz passt“ war **falsch** (nur im Mittel richtig) | neu: Tempo und Ruck je Teil (Hinweise), Rutschen (Fehler); Docstring von `bewegung.laufe()` berichtigt |
| 7 | Fehlerhafte Kamerabewegungen | Bildaufbau prüfte nur „Gesicht im Untertitelband“ – **Anschnitt am Rand, Silhouette oben und Randluft fehlten** | neu: Anschnitt (Fehler bei stehenden Figuren), Kopffreiheit, Randluft, Silhouette (Hinweise); Wackler werden nicht mehr als Sprünge gezählt |
| 8 | Flackernde Materialien | in Ordnung; Video-Grenzwert ist weiter „vorläufig“ (5.3) | keine |
| 9 | Fehlende Schatten | zuverlässig | keine |
| 10 | Lippen-Sync | Stil hat keinen Lippen-Sync; Ersatzprüfung „Ausdruck am Stichwort“ **weiter offen** | keine |
| 11 | Fehlende oder falsche Sounds | war „teilweise“; der Marken-Abgleich war offen – **der fehlende Windstoß wurde nicht erkannt** | neu: `qa/tonsync.py` (jedes Effekt-Ereignis gegen die Effektspur) |

### 5.5 Übersehene Fehler und Fehlalarme

- **Übersehen:** v1 bestand alle fünf Szenenprüfungen, die Bildfolgeprüfung und die Endabnahme, und hatte trotzdem diese Fehler:
  - rutschende Füße und Hufe
  - Geräusche ohne Bodenkontakt
  - angeschnittene Silhouetten
  - ruckartige Köpfe
  - einen technisch fehlenden Effekt

  Grund: Die Prüfungen maßen Statistik (Einstellungen, Pegel) und Einzelzustände, aber keine Verläufe über die Zeit und keine Kontakte.
- **Fehlalarme:**
  - Die alte Bildanalyse wertete Kamerawackler als Kamerasprünge und zerlegte dadurch die Einstellungsliste; behoben.
  - Tempo- und Ruck-Hinweise melden auch gewollt schnelle Gesten (Sichel, Schwingen, Zusammenzucken) – deshalb nur Hinweise, keine Fehler.
  - Rutschen außerhalb des Bildes ist nur ein Hinweis.
  - Effekte, die weniger als 0,3 s nach einem anderen kommen, werden als „überlagert“ geführt statt fälschlich als „ok“.
- **Grenzen der neuen Prüfungen:**
  - Die Bildanalyse misst die Szene, nicht die Pixel: Verdeckung durch Kulissen sieht sie nicht.
  - `tonsync` misst Pegelanstiege und erkennt nicht, ob der richtige Klang spielt.
  - `gesichtsdetails` hat noch keine Grenzwerte.

### 5.6 Neue und geänderte Prüfregeln – mit Testfällen

Alle Regeln stehen im Kopf der jeweiligen Datei. Die Testfälle stehen in `qa/selbsttest_pruefwerkzeuge.py` (ohne Blender, Sekunden), das letzte Protokoll in `qa/berichte/selbsttest_pruefwerkzeuge.txt`: **24 von 24 bestanden** (g). Jeder Test baut künstliche Eingaben mit genau einem eingebauten Fehler oder ohne Fehler (Fehlalarm-Probe).

| Regel | Urteil | Testfälle |
|---|---|---|
| rutschen: Kontaktpunkt ≤ 1 cm über Boden, ≥ 3 Bilder, > 2 cm waagerecht, im Bild | FEHLER (außerhalb des Bildes: Hinweis) | 5 cm → Fehler · 1,4 cm → nichts · Fuß in der Luft → nichts · außerhalb des Bildes → Hinweis |
| anschnitt: Kopf 2–98 % sichtbar | stehende Figur: FEHLER; Auftritt: Hinweis; Großaufnahme (Kopf > 45 % der Bildhöhe): gewollt | je ein Fall |
| randluft: Kopf < 1 % vom linken/rechten Rand | HINWEIS | 1 Fall |
| silhouette: Monster ragt oben aus dem Bild (außer Großaufnahme) | HINWEIS | 1 Fall |
| schrift: > 10 % von Auge/Kopf im Schriftband, während Schrift steht | Auge: FEHLER; Kopf: Hinweis | Auge → Fehler · Auge ohne Schrift → nichts · Kopf → Hinweis |
| Sprung/Wackler: > 25 %/s; Sprung nur bei > 5 % neuem Ausschnitt; schnelle Bilder mit ≤ 3 Bildern Abstand = ein Ereignis | – | Wackler zerlegt Einstellung nicht · Sprung teilt Einstellung |
| tonsync: Anstieg ≥ 6 dB → ok; 3–6 dB → schwach (Hinweis); < 3 dB → FEHLT; < 0,3 s nach anderem Effekt → überlagert | FEHLT = FEHLER | richtig → bestanden · ganze Spur 0,25 s später → durchgefallen · ein Klang fehlt → genau dieser · leiser Klang → schwach · Überlagerung erkannt |
| stilvergleich: strenge Zählung im Bericht; Urteilsregel unverändert | – | Referenzen gegen ihre eigenen Bereiche (nur dokumentierte Ausnahmen) · Zählung vollständig |

Zwei Testfälle schlugen beim ersten Lauf wegen Fehlern **in den Tests** fehl und wurden berichtigt:

- „Rutschen außerhalb“: Der Fuß stand zuvor im Bild.
- „leiser Klang“: `tonsync` liest mit 16 kHz, dadurch fällt Rauschen über 8 kHz weg.

Ein Fall zeigte einen echten Fehler **im Werkzeug**: Ein Wackler wurde doppelt gezählt; behoben durch das Zusammenfassen naher schneller Bilder. Danach bestanden alle Testfälle; das gilt auch für die zwei später hinzugekommenen Regeln (Randluft, Silhouette).

**Vorschläge, nicht umgesetzt:**

- Grenzwerte für Gesichtsdetails: Augenringkontrast ≥ 10, Faltenkontrast ≥ 20 in Großaufnahmen (Schätzung aus den Messwerten oben); würde heute den Krampus durchfallen lassen.
- Vergleich gegen einen einzelnen Stil (`stilvergleich.py --stil STYLE_001`).
- Neu-Eichung der großzügigen Toleranzen auf die Streuung zwischen den Referenzen.
- Alle Prüfungen in einem Befehl als Tor vor der Abgabe (Abschnitt 11).

---

## 6. Testergebnisse

### 6.1 Ausgeführte Tests

| Test | Befehl | Ergebnis |
|---|---|---|
| Selbsttest der neuen Prüfwerkzeuge | `python qa/selbsttest_pruefwerkzeuge.py` | **24 von 24 bestanden** |
| Selbsttest der Szenenprüfung (nach allen Änderungen) | `blender -b --factory-startup -P skripte/05_pruefung_selbsttest.py` | **30 von 30** eingebauten Fehlern erkannt |
| Szenenprüfung v2, alle fünf Szenen | `bauen.py -- --fassung v2` | **5 von 5 bestanden** (`qa/berichte/drei_wesen_v2_sz0*.md`) |
| Bildanalyse v1 / v2 | `python qa/videoanalyse.py …` | v1 **durchgefallen** (14 Fehler, 45 Hinweise) · v2 **bestanden mit Hinweisen** (0 Fehler, 26 Hinweise) |
| Rutschweg der Kontaktpunkte | Szenenvermessung | Kind v1 6,0 / 23,5 cm → v2 ≤ 0,3 cm · Krampus v1 11,3 / 44,8 cm → v2 0,0 cm |
| Ton-Bild v1 / v2 | `python qa/tonsync.py …` | v1 **durchgefallen** (Windstoß fehlt) · v2 **bestanden mit Hinweisen** (Windstoß und Knacken schwach) |
| Untertitel gegen Stimme | Spracherkennung mit Wortzeitstempeln | Median −0,002 s, Mittel 0,041 s, 3 Ausreißer (2.3) |
| Unveränderte Bilder | Neurendern und Pixelvergleich | Bilder 361, 362, 400 nach dem Gang-Umbau bitgleich; Stichproben der übernommenen v1-Bilder bitgleich |
| Fingerabdrücke | Bibliothek neu gebaut | alle drei Monster unverändert |
| ton.wav unangetastet | MD5 vor/nach der Spur- und v2-Mischung | gleich (`6891c5e7…`) |
| 60 Bilder/s | `blender -b --factory-startup -P skripte/08_bildrate_test.py` | **nicht tauglich:** Geste 1,467 s → 0,733 s, Kamerasprung 0,467 s → 0,233 s |
| Endabnahme v2 | `stilvergleich.py qa/berichte/drei_wesen_v2 --soll-dauer 29.5 30.5` | **bestanden**, 0 Fehler, 0 Hinweise; streng 12 von 22 im Referenzbereich, 10 nur in Toleranz (`qa/berichte/drei_wesen_v2_endabnahme.md`) |
| Verständlichkeit v2 | `verstaendlichkeit.py projekte/drei_wesen --ton video_v2.mp4 --name drei_wesen_v2` | 54 von 56 Wörtern (dieselben zwei wie v1). Am Ende erfindet die Erkennung „SWR 2020“; die Mischung enthält nur den Sprechtext, sonst synthetische Musik und Effekte – eine bekannte Halluzination der Erkennung auf Musik. Untertitel-Abgleich (0–25,5 s): Median −0,002 s, Mittel 0,037 s |
| Bildfolge v2 | `bildfolge_pruefen.py projekte/drei_wesen --bilder bilder_v2_sendung --name drei_wesen_v2` | **bestanden**, 900 Bilder, 0 Fehler, 0 Hinweise |
| Zusammenbau v2 ohne Folgen für v1 | MD5 von `video.mp4` vor/nach, `cmp` von `untertitel.ass` und `wortzeiten_messung.json` | `video.mp4` unverändert (`862bd571…`), Untertitel und Wortzeiten unverändert; `video_v2.mp4`: 1080 × 1920, 30 Bilder/s, 30,0 s, H.264/yuv420p + AAC, 12 889 764 Byte, MD5 `f411208ea484db369a940815b56b57d9` |

### 6.2 Visueller Testplan

| Test | Stand | Beleg |
|---|---|---|
| Hauptfigur mit verschiedenen Outfits | **durchgeführt** (Standbilder, 5 Outfits) – in Bewegung nur Outfit „rotkapuze“ | `docs/bilder/B04_kleiderschrank.png`, Film |
| Monster einzeln in Nahaufnahme | **durchgeführt** | `docs/bilder/M_*_nah.png`, Großaufnahmen im Film, Gesichtsmessung 3.1 |
| Monster in Ganzkörperansicht | **durchgeführt** | `docs/bilder/M_*_ganz.png` |
| Monster in Bewegung | **durchgeführt und gemessen** (Rutschen, Ruck, Tempo); Krampus-Gang neu getestet | 2.2, `docs/bilder/09_gang_*` |
| Monster mit unterschiedlichen Gesichtsausdrücken | **nicht möglich – nicht implementiert:** Monster haben Blick, Kopfneigen und Zunge, aber keine Ausdrucksbibliothek | – |
| Innenräume | **teilweise:** nur Kinderzimmer | Szene 5 |
| Außenumgebungen | **durchgeführt:** Dorfstraße, Kornfeld, Winterhof, Gasse | Szenen 1–4 |
| Unterschiedliche Beleuchtung | **teilweise:** Mittag, Nacht außen, Winternacht, Innen Nacht; Dämmerung **nicht getestet** | Film |
| Unterschiedliche Kameraperspektiven | **teilweise:** Totale, Halbnah, Großaufnahme, Sprung, Schwenk; Insert-Einstellung (Gegenstand bildfüllend) **nicht implementiert** | Film |
| Szenenübergänge | **durchgeführt und gemessen:** Abblende 4+4 Bilder, harter Schnitt, Kamerasprung | Endabnahme |
| Untertitel | **durchgeführt und gemessen:** Lage, Überdeckung, Zeitversatz zur Stimme | 2.3 |
| Audio und Soundeffekte | **gemessen**, nicht gehört: Lautheit, Spektrum, Effekt-Zeitpunkte, Verständlichkeit. **Hörtest fehlt** – kann nur ein Mensch machen | 2.2, 2.3 |
| Titelkarte mit Gefahrenleiste, Legenden-Segment | **nicht implementiert** im Blender-Studio (im Film stehen nur Namenstafeln) | – |

### 6.3 Nicht ausgeführt

- Hörprüfung jeder Art
- Prüfung auf echten Telefonen
- Render in „final“-Qualität (Cycles)
- 60 fps in einem echten Film (der Test zeigt, dass es ohne Umbau falsch wäre)
- Endabnahme gegen einen einzelnen Stil (Werkzeug fehlt)

---

## 7. Änderungen: erstellte und veränderte Dateien

Alle Pfade relativ zu `animationsstudio/`.

**Neu erstellt**

| Datei | Zweck |
|---|---|
| `qa/szene_vermessen.py` | Blender: misst jede Szene Bild für Bild (Kamera, Köpfe, Augen, Körper, Teile, Fußkontakte), optional Gesichtsumrisse |
| `qa/videoanalyse.py` | Fundliste mit Zeitstempeln und Urteil: Rutschen, Anschnitt, Randluft, Silhouette, Kopffreiheit, Schrift, Tempo, Ruck, Einstellungen |
| `qa/gesichtsdetails.py` | Helligkeit, Falten- und Augenringkontrast der Monster im gerenderten Bild |
| `qa/tonsync.py` | Effekt-Ereignisse gegen die Effektspur |
| `qa/selbsttest_pruefwerkzeuge.py` | 24 Testfälle für die neuen Regeln |
| `skripte/08_bildrate_test.py` | Test 30 gegen 60 Bilder/s |
| `docs/stile/LIES_MICH.md`, `STYLE_001_TekeTeke.md`, `STYLE_002_Pocong.md`, `STYLE_003_Hachishakusama.md` | eigenständige Style-Bibles |
| `docs/09_QUALITAETSPRUEFUNG_UND_VERBESSERUNGEN_ZUSAMMENFASSUNG.md` | diese Datei |
| `docs/bilder/09_gang_kind_v1_v2.jpg`, `09_gang_krampus_v1_v2.jpg`, `09_krampus_augenringe_varianten.jpg`, `09_v1_v2_vergleich.jpg` | Belegbilder (eigene Renderings) |
| `projekte/drei_wesen/sprechzeiten_bild.json` | Bild-Zeitplan von v1: Mit ihm baut `bauen.py` die Bilder wieder genau wie geliefert, obwohl die Stimme später getauscht wurde |
| `projekte/drei_wesen/szenen_v2/*_ton.json`, `ton_v2_bericht.json`, `video_v2.mp4` | Fassung v2 |
| `qa/berichte/drei_wesen_v2_*`, `drei_wesen_videoanalyse.json`, `drei_wesen_tonsync.json`, `selbsttest_pruefwerkzeuge.txt` | Berichte |

**Verändert**

| Datei | Änderung |
|---|---|
| `studio/bewegung.py` | neu: `beinlaenge()`, `standbein_winkel()`, `gang_mit_bodenkontakt()`, Aktion `AN_Gehen_Bodenkontakt`; `laufe()` nutzt gemessene Schrittlänge, Docstring berichtigt. `AN_Gehen` unverändert. |
| `studio/monsterbewegung.py` | neu: `AN_Nachtkrapp_Kopfruck_weich`, `AN_Nachtkrapp_Kopfneigen`, `baue_stampfen_bodenkontakt()`, `bewege(..., bodenkontakt=True)`; `AN_Krampus_Stehen` setzt Beine/Hüfte auf null. Alte Aktionen unverändert. |
| `projekte/drei_wesen/bauen.py` | liest den Bild-Zeitplan; `--fassung v2` mit eigenen Ausgabeordnern und den v2-Änderungen; v1-Zweig unverändert |
| `werkzeuge/tonmischung.py` | **Fehlerbehebung** Schnittregel (Ende der Szene vom Bildzeitpunkt aus); Optionen `--spuren`, `--nur-spuren`, `--szenen`, `--aus` |
| `werkzeuge/zusammenbau.py` | Option `--ton` |
| `werkzeuge/stimme_piper.py` | `--zeitplan` legt den Bild-Zeitplan an |
| `qa/verstaendlichkeit.py` | Option `--name` |
| `qa/stilvergleich.py` | strenge Zählung und Regeltext im Bericht; Urteilsregel unverändert (geprüft: gleiche Zeilen, gleiches Urteil) |
| `docs/02_style_bible.md` | Hinweis auf die Mischung und auf `docs/stile/` (nur ergänzt) |
| `bibliothek/manifest.json`, `bewegungen.blend`, `figuren.blend`, `monster.blend` | Bibliothek neu gebaut: 3 neue Aktionen (`AN_Gehen_Bodenkontakt`, `AN_Nachtkrapp_Kopfruck_weich`, `AN_Nachtkrapp_Kopfneigen`), Fingerabdrücke unverändert. Das Krampus-Stampfen mit Bodenkontakt wird bei Bedarf passend zur Strecke gebaut und liegt daher nicht in der Bibliothek. Die vier anderen .blend-Dateien waren nur byteweise verändert und wurden zurückgesetzt. |
| `projekte/drei_wesen/LIES_MICH.md` | Abschnitt Fassung v2 |
| `qa/berichte/selbsttest.md` | Zeitstempel des erneuten Selbsttests |
| `.gitignore` | Zwischenstände weiterer Fassungen (`szenen_*/*.blend`, `ton_*.wav`, `standbilder_*`) |

**Unverändert erhalten:** `projekte/drei_wesen/video.mp4` (v1), `ton.wav`, `ton_bericht.json`, `szenen/`, `bilder_sendung/`, alle v1-Berichte.

**Nicht im Repository** (jederzeit neu erzeugbar):

- `szenen_v2/*.blend`
- `bilder_v2_sendung/` (900 Bilder)
- `ton_v2.wav`
- Messdateien der Szenenvermessung im Arbeitsordner

---

## 8. Verbesserungen (v1 → v2, gemessen)

Bildvergleich an sechs Stellen (oben v1, unten v2): `docs/bilder/09_v1_v2_vergleich.jpg` (s). Sichtbar sind:

- Ährenkranz bei 7,7 s und Hörner bei 12,5 s jetzt ganz im Bild
- helleres Krampus-Gesicht bei 13,5 s
- Kopf des Kindes bei 25,5 s nicht mehr am Rand
- geneigter Rabenkopf bei 28,0 s

| Was | v1 | v2 |
|---|---|---|
| Rutschweg Kind (Standfuß / Schwungfuß je Schritt) | 6,0 / 23,5 cm | ≤ 0,3 cm |
| Rutschweg Krampus (im Bild) | 11,3 / 44,8 cm | 0,0 cm |
| tiefster Fuß bzw. Huf beim Schritt- und Stampfgeräusch | 3,5 cm / 4,5 cm über dem Boden | 0,0–0,1 cm |
| Mittagsfrau 6,0–7,8 s: Luft über Kranz / Kopf | −1,5 % / 0,8 % | 4,0 % / 6,1 % |
| Krampus 11,0–12,6 s: Luft über den Hörnern | −1,4 % | 4,2 % |
| Kind 21,3–26,2 s: Luft am linken Rand | 0,0 % | 3,5 % |
| Krampus-Gesicht (Helligkeit / Faltenkontrast) | 60 / 28 | 71 / 36 |
| Nachtkrapp-Kopf (Schopf): Ruck- und Tempo-Funde | 12 | 0 |
| Windstoß bei 3,3 s in der Effektspur | 1,7 dB (praktisch weg) | 4,2 dB (vorhanden, schwach) |
| Bildanalyse | 14 Fehler, 45 Hinweise | 0 Fehler, 26 Hinweise |
| Endabnahme (Stil) | bestanden mit 1 Hinweis; 9 von 22 im Referenzbereich | **bestanden ohne Hinweis**; 12 von 22 im Referenzbereich (Szenen, harte Schnitte und Einstellungsdauer jetzt im Bereich) |
| gemessene Einstellungen / harte Schnitte | 10 / 3 (davon 1 Scheinschnitt) | 9 / 2 (= Plan) |

**Für spätere Filme:**

- wiederverwendbare Gangart ohne Rutschen für jede Figur mit Standardskelett
- Stampfen mit festem Huf für den Krampus
- Bildanalyse, Ton-Bild-Prüfung und Gesichtsmessung als Werkzeuge
- korrigierte Tonmischung
- getrennte Style-Bibles

**Die neue Gangart ist kein Standard:** `laufe()` nutzt weiter `AN_Gehen`, damit v1 reproduzierbar bleibt. Die Umstellung des Standards ist Abschnitt 13, Schritt 1.

---

## 9. Offene Aufgaben

1. **Freigabe nötig:** Augenringe des Krampus (3.4).
2. **Freigabe nötig:** Neue Gangart als Standard für alle künftigen Filme (betrifft das Aussehen jeder gehenden Figur).
3. **Freigabe nötig (Architektur):** Zeiten in Sekunden statt in Bildern (Aktionen, Gesten, Kamerasprünge, Blicke) – Voraussetzung für 60 fps.
4. **Freigabe nötig (Architektur):** Knöchelgelenk im Standardskelett. Ohne Knöchel kippt der starre Fuß um den Kontaktpunkt, und Ferse bzw. Spitze tauchen bis 3,7 cm (Kind) bzw. 3,1 cm (Krampus) unter die Standhöhe (g).
5. Hörprüfung von v1 und v2 durch einen Menschen: Windstoß 3,3 s, Knacken 8,2 s, „im Dezember“, „Nachtkrapp“.
6. Ausdrucksbibliothek für Monster (Testplan-Punkt fehlt).
7. Insert-Einstellungen, Titelkarte mit Gefahrenleiste, Legenden-Segment im Blender-Studio.
8. Fehlerklasse 10 (Ausdruck und Geste am Stichwort) und eine eigene Regel „Schweben“.
9. Grenzwerte für Gesichtsdetails, Vergleich gegen einen einzelnen Stil, Neu-Eichung der großzügigen Toleranzen.
10. „Helligkeitsleben“ des Films erhöhen (v2: 0,091 gegen 0,164–0,222 der Referenzen) – mehr Eigenbewegung in den Kulissen.
11. `AN_Rennen` hat dasselbe Rutschproblem wie `AN_Gehen` (Sinus-Pendel) – nicht behoben, weil im Film nicht benutzt.

---

## 10. Probleme und Einschränkungen

- **Ich kann nicht hören.** Alle Tonaussagen sind Messungen; eine Hörprüfung steht aus.
- **Rendern ohne Grafikkarte:** rund 4,8 s je Bild in Sendequalität, 30 s Film ≈ 72 min. Jede Korrektur am Bild kostet viel Zeit.
- **Starre Papierpuppen-Füße:** Ohne Knöchel ist ein perfekter Bodenkontakt nicht möglich. Der Kontaktpunkt steht jetzt fest, Ferse und Spitze kippen.
- **Gesichtsmessung** gibt es nur für Monster mit getaggten Gesichtsteilen. Für die Hauptfigur fehlt sie.
- **Szenenvermessung statt Bilderkennung:** Sehr genau, aber blind für Verdeckungen durch Kulissen und für Renderfehler.
- **Nur drei Referenzvideos:** Die Referenzbereiche sind schmal; die Kreuzprüfung zeigt, dass schon die Referenzen untereinander in 12 % der Fälle „durchfallen“ würden.
- **Ein Testfall** (Tonsync, leiser Klang) hängt von der 16-kHz-Auswertung ab; das ist im Test vermerkt.
- **Untertitel-Ausreißer** (erstes Wort, „mit“) sind wahrscheinlich Fehler der Spracherkennung. Bewiesen ist das nicht.

---

## 11. Automatisierung: Stand der 21 Schritte und Roadmap

| Nr. | Schritt | Stand | Womit |
|---|---|---|---|
| 1 | Geschichte analysieren | fehlt (von Hand; Formel in `.claude/skills/horror/reference/stil-bibel.md`) | – |
| 2 | Drehbuch erstellen | von Hand (`projekte/<film>/bauen.py` ist das Drehbuch als Code) | – |
| 3 | Storyboard | fehlt (`--standbilder` erzeugt Kontrollbilder erst nach dem Bau) | – |
| 4 | Szenen aufteilen | teilweise: Schnittzeiten werden aus den Satzzeiten der Stimme berechnet | `bauen.py` |
| 5 | Charaktere auswählen | von Hand | – |
| 6 | Charaktere und Outfits | vorhanden (parametrisch): 1 Hauptfigur mit 5 Outfits, 3 Monster; neue Figuren brauchen Code | `studio/figur.py`, `studio/monster.py` |
| 7 | Umgebungen | vorhanden: 5 Schauplätze; neue brauchen Code | `studio/schauplatz.py`, `studio/kulisse.py` |
| 8 | Objekte | teilweise (Kulissen-Bausteine) | `studio/kulisse.py`, `bibliothek/objekte` |
| 9 | Animationen | Bibliothek vorhanden (21 Aktionen); Einsatz von Hand | `studio/bewegung.py`, `studio/monsterbewegung.py` |
| 10 | Kameraführung | Bausteine mit Referenzwerten (halten, sprung, wackle); Planung von Hand | `studio/kamera.py` |
| 11 | Beleuchtung | je Schauplatz voreingestellt; Zusatzlichter von Hand | `studio/licht.py`, `studio/schauplatz.py` |
| 12 | Sprecherstimme | **automatisch** aus `sprechtext.json`, mit Wortzeiten | `werkzeuge/stimme_piper.py` |
| 13 | Soundeffekte | **automatisch** aus den Ereignissen des Bauskripts (synthetische Klänge) | `werkzeuge/tonmischung.py` |
| 14 | Hintergrundmusik | **automatisch:** Moll-Fläche nach Tonplan (synthetisch, keine Komposition) | `werkzeuge/tonmischung.py` |
| 15 | Untertitel | **automatisch** (Karaoke aus Wortzeiten) | `werkzeuge/zusammenbau.py` |
| 16 | Szenen zusammenfügen | **automatisch** (Abblenden, Schnitte, Namenstafeln) | `werkzeuge/zusammenbau.py` |
| 17 | Video rendern | **automatisch**, aber langsam (CPU) | `bauen.py --render` |
| 18 | Qualitätskontrolle | Werkzeuge vorhanden, Aufruf noch einzeln von Hand | `studio/pruefung.py`, `qa/*` |
| 19 | Fehler automatisch erkennen | teilweise (siehe Abschnitt 5) | `qa/*` |
| 20 | Fehler korrigieren | **fehlt** (jede Korrektur von Hand) | – |
| 21 | Video exportieren | vorhanden (MP4 1080 × 1920) | `werkzeuge/zusammenbau.py` |

**Bilanz:** 7 Schritte laufen automatisch (12–17, 21). 9 sind teilweise vorhanden oder als Bausteine da (4, 6–11, 18, 19). 5 fehlen oder laufen ganz von Hand (1–3, 5, 20).

**Roadmap** (Reihenfolge = Priorität; Aufwand als Schätzung)

*A · Grundlagen*

1. **Ein Befehl je Film:** `produziere.py projekte/<film>` führt Stimme → Bau → Szenenprüfung → Render → Bildfolge → Ton → Zusammenbau → alle QA-Stufen aus. Er bricht bei FEHLER ab, setzt an der richtigen Stelle wieder an und kennt Fassungen (v1, v2 …). Schätzung: 1 Arbeitstag.
2. **Drehbuch als Datei statt als Code:** Szenenplan in JSON mit Schauplatz, Figuren, Aktionen an Stichwörtern und Einstellungen; `bauen.py` wird allgemein. Brücke zu jeder Automatisierung. Schätzung: 2–3 Tage. Architektur – **Freigabe**.
3. **Zeiten in Sekunden** (siehe 9.3), danach 60 fps optional. Schätzung: 1 Tag. **Freigabe**.
4. **Stilwahl je Film** (STYLE_001/002/003) mit Endabnahme gegen genau diesen Stil. Schätzung: ½ Tag.

*B · Automatisierung*

5. Geschichte → Sprechtext (8-Schritte-Formel) und Szenenplan, mit Freigabe durch dich.
6. Automatische Einstellungsplanung aus dem Szenenplan nach der Statistik des gewählten Stils.
7. Storyboard: Schlüsselbilder je Einstellung als Freigabe vor dem großen Rendern.
8. Einfache Selbstkorrekturen: Kamera bei Anschnitt verschieben, Effekt bei „schwach“ anheben, Rutschen durch Gang mit Bodenkontakt vermeiden.

*C · Qualität*

9. Knöchelgelenk (**Freigabe**), Ausdrucksbibliothek für Monster, Augenringe Krampus (**Freigabe**).
10. Echte Klänge (CC0-Aufnahmen) statt Synthese, abwechslungsreicheres Musikbett, regelmäßiger Hörtest durch dich.
11. Mehr Schauplätze und Figuren je Stil, Insert-Einstellungen, Titelkarte und Legenden-Segment.
12. Rendern mit Grafikkarte oder auf mehreren Rechnern.

*D · Optional*

13. 60 fps nach Punkt 3.
14. Plattform-Varianten (Vorschaubild, Kapitel) – Veröffentlichung nur mit ausdrücklicher Freigabe.

---

## 12. Bewertung

Skala 1–10, eigene Einschätzung. Status: **getestet** = mit Messung oder Test belegt · **teilweise** · **nicht getestet** · **nicht implementiert**.

| Kriterium | Note | Status | Begründung |
|---|---|---|---|
| Charakterdesign | 7 | getestet | Fingerabdrücke stabil, Augenregel erfüllt, Monster detailliert; Krampus-Augenringe kaum sichtbar, keine Monster-Mimik |
| Animation | 5 | teilweise | v1 mit Rutschen und Rucken; v2 misst sauber, aber Füße ohne Knöchel, Gesten teils sehr schnell, keine Ausdrucksbibliothek |
| Kameraarbeit | 6 | getestet | folgt der Referenzstatistik; v1 mit drei Anschnitt-Stellen und einem Scheinschnitt (v2 behoben); 9 Einstellungen je 30 s liegen noch über den Referenzen (6–8, in Toleranz) |
| Beleuchtung | 6 | teilweise | Szenenlicht färbt Figuren wie in den Referenzen; Krampus-Gesicht in v2 besser, Dämmerung ungetestet, Bild wirkt ruhiger als Referenzen |
| Umgebungen | 6 | teilweise | 5 Schauplätze mit Eigenbewegung; Detaildichte im Referenzbereich; Helligkeitsleben zu niedrig; nur ein Innenraum |
| Materialien | 6 | getestet | flach, ohne Glanz, kein Flimmern; weniger Korn als die Referenzen (0,42 gegen 0,49–0,52) |
| Sounddesign | 5 | teilweise (nicht gehört) | alle Tonmesswerte im Bereich oder in Toleranz, Effekte bildgenau; synthetische Klänge, ein Effekt war technisch weg; Hörprüfung fehlt |
| Schnitt | 6 | getestet | Abblenden und Sprünge nach Referenz; in v2 Szenen und harte Schnitte im Referenzbereich; Abblenden 8 statt 6–7 Bilder |
| Technische Qualität | 8 | getestet | Format, Bildrate, Codec, Lautheit, Spitze, vollständige Bildfolge; Rendern langsam |
| Wiederverwendbarkeit | 7 | teilweise | Module für Figuren, Monster, Bewegung, Kamera, Licht, Ton; Bibliothek neu gebaut; Drehbuch noch Projekt-Code |
| Automatisierungsgrad | 3 | teilweise | 7 von 21 Schritten automatisch; Geschichte, Drehbuch, Storyboard und Korrektur fehlen |
| Zuverlässigkeit der QA | 5 | getestet | hat v1 durchgelassen (Rutschen, Effekt, Anschnitt); jetzt erweitert und mit 24 + 30 Testfällen abgesichert, aber Toleranzen teils sehr großzügig, Gesichtsgrenzwerte fehlen |

**Gesamt: 5,8 von 10** (Mittel der zwölf Noten, Schätzung). Gute technische Basis und Messbarkeit; der Abstand zu „professionell“ liegt bei Animation, Ton (ungehört) und vor allem bei der Automatisierung.

---

## 13. Nächste Schritte

Bitte entscheiden; nichts davon ist ohne deine Freigabe umgesetzt.

1. **Neue Gangart als Standard?** `laufe()` nutzt dann `AN_Gehen_Bodenkontakt`. v1 bleibt über den alten Commit reproduzierbar.
2. **Augenringe des Krampus:** so lassen, Variante B oder stärkere Varianten testen (3.4, Bild `docs/bilder/09_krampus_augenringe_varianten.jpg`).
3. **v2 ansehen und anhören:** `projekte/drei_wesen/video_v2.mp4`. Bitte besonders achten auf den Windstoß bei 3,3 s und das Knacken bei 8,2 s.
4. **Architektur-Freigaben:**
   - Zeiten in Sekunden (für 60 fps)
   - Knöchelgelenk
   - Drehbuch als JSON
5. **Danach als Nächstes bauen:** `produziere.py` (ein Befehl je Film) und die Stilwahl je Film – die zwei Schritte, die Automatisierung und Prüfbarkeit am meisten voranbringen.
