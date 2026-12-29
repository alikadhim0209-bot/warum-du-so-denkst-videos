# Stickman (neu): Bauanleitung (Stand 29.12.2026)

Weiße Strichmännchen mit großem Kopf und dicker schwarzer Linie in einer großen, bunten 3D-Welt.
Alles liegt in `strichwelt-3d/folgen/` auf dem Zweig `claude/gallant-cray-98u9z0`. Diese Seite ist der Einstieg, die Einzelheiten stehen in den genannten Dateien.

**Muster zum Abschauen:** `filme/stuhl.de.mp4` und `filme/fleck.de.mp4` (Shorts, neuester Stand), `filme/freund_kurz.de.mp4` (lang, Querformat). Die Quellen dazu liegen in `stand/stuhl`, `stand/fleck`, `stand/freund`.

**Neues Vorbild ab dem nächsten Video (Ali, 29.12.2026):** Animation, Kamerafahrten und Geräusche so ähnlich wie bei @segmentzerostories. Eigene Geschichten, nichts nachbauen. Anleitung: Claude-AI, Zweig `claude/bold-cerf-z1u105`, `zentrale/vorbild/stickman-kino.md`. Fertige Filme werden deswegen nicht neu gebaut.

## 1. In dieser Reihenfolge bauen
1. **Text** `src/KURZ.text.json` (Muster: `stand/freund/src/freund.text.json`). Vier Fragen vorher beantworten: Was ist neu? Was glauben alle falsch? Was läuft ab? Was ist der Beweis?
2. `werkzeug/neue_folge.sh KURZ` legt den Arbeitsplatz `arbeit/KURZ` an.
3. **Stimme** von ElevenLabs mit Gefühl aufnehmen, dann `werkzeug/neue_folge.sh KURZ enno AUFNAHME.mp3 SEKUNDEN`. Das macht Wortzeiten und Untertitel, auch für andere ElevenLabs-Stimmen.
4. **Kameraplan** `arbeit/KURZ/KAMERAPLAN.md` schreiben: Szene, Zeit, Kamera, was man Besonderes sieht.
5. **Szenen** bauen (`KURZ_1.js`, `KURZ_2.js` …), Testbilder mit `werkzeug/neue_folge.sh KURZ bild 0:6:0.5`, jeden Bogen ansehen.
6. **Ton** `src/KURZ.ton.json`, dann `werkzeug/neue_folge.sh KURZ ton`.
7. `werkzeug/neue_folge.sh KURZ ablegen`, danach `werkzeug/render_folge.sh KURZ vorschau de` und zuletzt `fertig de`.

Etwa 1,6 Bilder pro Sekunde mit 4 Browsern gleichzeitig (mehr bringt nichts): 1 Minute Film dauert rund 20 Minuten, 7 Minuten Film rund 2,5 Stunden, geteiltes Bild dreimal so lang.

## 2. Querformat 1920×1080
- In `KURZ.text.json` das Feld `"quer": 1` setzen, dann rechnet `render_folge.sh` von selbst in 1920×1080.
- Von Hand: `Q="lang=de&quer=1" W=1920 node render.js KURZ ausgabe 0 30`
- Die Kamera kennt das Format (`globalThis.BILDFORMAT`), Untertitel sitzen unten in der Mitte.
- Danach Hochformat daraus: `KURZ_hoch.js` mit Ausschnitten je Szene (Muster `stand/freund/src/freund_hoch.js`) und `werkzeug/hochclips.sh KURZ de`.

## 3. Drei Fassungen nebeneinander („Wer gewinnt?“)
Neu seit 28.12.2026, Datei `src/dreifach.js`, Beispiel `src/dreifach_probe.js`, so sieht es aus: `strichwelt/drei-fassungen.jpg`.

```js
import { dreifach, balken } from './dreifach.js';
const B = balken({
  namen: ['STRENG', 'ALLES ERLAUBT', 'RUHIG'], was: 'SELBSTVERTRAUEN',
  marke: [[0, 'ALTER 12'], [plan.an('achtzehn'), 'ALTER 18']],
  stand: [[0, [50, 50, 50]], [plan.an('Test'), [50, 50, 50]], [plan.an('Test') + 0.8, [38, 72, 55]]],   // Werte 0 bis 100
});
folge(R, plan, [dreifach({ id: 'test', ab: 0, balken: B, fassungen: [bauStreng, bauErlaubt, bauRuhig] }), /* weitere Szenen */]);
```
- Jede Fassung ist eine normale Szene (`bau(R, plan, S)`). Sichtbar ist das mittlere Drittel der Breite: Figur und Handlung mittig vor die Kamera stellen.
- Alle drei bekommen dieselbe Kamerafahrt, sonst wirkt es unruhig. Unterschied nur durch Verhalten, Licht und Dinge im Raum.
- Balken bewegt sich genau auf dem Wort, dazu ein Geräusch. Der Führende bekommt automatisch die Krone.
- Denselben `balken` in jeder geteilten Szene übergeben, dann läuft der Stand über das ganze Video weiter. In Vollbild-Szenen gibt es keine Balken. Eigene Zeichnungen über dem Bild gehen mit `ueber(ctx, t, breite, hoehe)` an der Szene.
- Geteiltes Bild und Vollbild abwechseln: geteilt für den Vergleich, Vollbild für das Gefühl und lange Kamerafahrten. Das spart auch Rechenzeit.
- Im Hochformat liegen die drei untereinander. Kamera dort weiter weg und Kopf in die untere Hälfte des Streifens, sonst verdeckt der Balken das Gesicht.
- Getestet sind Einzelbilder in beiden Formaten. Übergänge zwischen zwei geteilten Szenen sind noch nicht getestet, dort zuerst ein paar Bilder rechnen.

## 4. Figur
`doc_figur.md`. Kurz: `new Figur(LOOKS.dale, { groesse: 1, licht: 'tag' })`, dann in jedem Bild erst die Kamera, dann `figur.zeige({...}, cam, t)`.
- Dieselbe Person in drei Altern: gleiche Haare und Farben, andere `groesse` (Kind etwa 0,7) und Kleidung, eigene Einträge unter `held.besetzung`.
- **Hände:** Bei allem, was gehalten wird, die Hand mit `hand` auf den Gegenstand legen, nie hindurch. Jeden Griff einmal groß ansehen.
- **Mund:** `sprechen: redet(plan, t, von, bis)`, nur solange die Figur wirklich spricht.
- **Füße:** Weg bestimmt die Schritte: `laufphase: weg / SCHRITT.geht`.
- Haare glitzern nicht, Ohren sehen normal aus. Gesichter zeigen immer ein Gefühl.
- Keine Hinterköpfe in wichtigen Momenten: `nach` und `blick` statt `schaut`, wenn die Figur sich zur Kamera drehen soll.

## 5. Welt
`doc_aussen.md` (Vorstadt, Stadt, Autobahn), `doc_innen.md` (Räume), `doc_natur.md`, `doc_auto.md`, `doc_welt.md`.
Immer drei Schichten: Ort (`vorstadt`, `stadt` …), `fernwelt` bis zum Horizont, `leben` mit Leuten im Hintergrund, die auch reagieren.
Schilder groß und deutsch, nie vor einem Gesicht (Preisschilder ab 2,2 m Höhe). Vor dem Bauen je Szene die Welt-Techniken aus Regel 11 aussuchen und in den Kameraplan schreiben.

## 6. Kamera
`KAMERA.md`, Werkzeuge in `src/fahrten.js` (`fliege`, `umkreise`, `kran`, `anAuto`).
- Eine lange Fahrt je Satz oder Satzpaar, 3 bis 9 Sekunden, wenige harte Schnitte (höchstens 9 je Minute).
- **Ausnahme Kurzvideos im Hochformat (seit 29.12.2026):** Die Grenze von 9 Schnitten fällt weg. Etwa 17 bis 21 Einstellungen je Minute, jede mit genau einer weichen Bewegung und jedes Mal anderer Größe (weit, nah, oben, tief am Boden).
- Kopf 10 bis 15 % der Bildhöhe, Welt sichtbar, keine flache Wand als ganzer Hintergrund.
- Nah ran nur für die Pointe oder das Gefühl. Eine ruhige Szene nah beginnen und dann aufziehen.
- Prüfen ohne Rechnen: `werkzeug/neue_folge.sh KURZ kamera`.

## 7. Licht
Stimmung je Ort: `tag`, `morgen`, `nachmittag`, `sonnenuntergang`, `nacht`, `regen`. Tageszeit im Lauf der Geschichte wechseln, Figur mit passendem `licht`.
Nachts nie zu hell ausleuchten: ein warmes Hauptlicht (Laterne, Fenster), der Rest bleibt blau. Gesichter müssen trotzdem lesbar sein.

## 8. Bewegung und Physik
`BEWEGUNG.md` und `PHYSIK.md` zuerst lesen, sie gehen allem Älteren vor. Kein Standbild, jedes Bild gerechnet, 30 Bilder pro Sekunde, alle 3 Sekunden etwas Neues, Dinge fallen und wiegen wie in echt.

## 9. Ton
Nur ElevenLabs. Geräusche zuerst in der gemeinsamen Sammlung suchen, `ton/sammlung.py` zeigt, was es gibt. Jeder sichtbare Vorgang bekommt sein Geräusch auf dem Bild genau, dazu ein leises Bett je Ort und Musik. Ergebnis −14 LUFS, Geräusche rund 15 dB unter der Stimme (`doc_wirk.md`).

## 10. Damit die Leute bis zum Ende schauen
- Sekunde 0 bis 3: Figur mit Gesicht mitten in der stärksten Handlung. Bis Sekunde 10 klar, was auf dem Spiel steht.
- Nach dem Haken keine Erklärung. Forschung in einem Halbsatz, während etwas passiert, höchstens 6 Sekunden am Stück.
- Szenen, die nur einen Witz wiederholen, weglassen. Jede Szene macht es schlimmer.
- Schluss höchstens 1 Sekunde nach dem letzten Wort, keine Schlusskarte, kein Schwarz.
- Nachträglich kürzen ohne neue Stimme: `werkzeug/uebergang.sh` rechnet den neuen Übergang, `werkzeug/kuerzen.py` baut Bild und Ton neu zusammen (ganze Sätze, kein Sprung in der Musik). Beispiele stehen in der Datei.

## 11. Fehlerliste vom 28.12.2026: gilt für jedes neue Video
- Untertitel verdecken nie Hände, Zahlen, Schilder, Handys oder das, worum es gerade geht. Höhe je Eintrag in `KURZ.de.untertitel.json`: Feld `"y"` in Bildpunkten (ohne Angabe 1376 im Hochformat, 978 im Querformat). 1580 bis 1600 liegt meist frei auf dem Boden.
- Zahl im Bild = gesprochene Zahl, zur selben Zeit. „Zehn Bilder“ sind zehn, „hundert“ sind hundert.
- Was gezeichnet oder geschrieben wird, entsteht unter der Stiftspitze. Handlung genau beim Wort.
- Schilder und Köpfe nicht am Rand anschneiden, Hände nicht durch Gegenstände.
- Sitzt eine Figur hinter einem Tisch, verschwinden ihre Hände unter der Platte. Lösung: dieselbe Figur ein zweites Mal nur mit Armen zeichnen (Pose-Feld `nurArme: 'lr'`, Muster `AmTisch` in `stand/malgeld/src/malgeld_hilfe.js`).
- Tische und andere Möbel nicht mit `clone()` verdoppeln, sonst scheinen Linien durch. Neu bauen.
- Bemalte Flächen in jedem Bild neu setzen, auch wenn sich nichts ändert. Sonst sind sie schwarz, wenn das Rechnen mitten in der Szene beginnt.
- Einzelne Stellen neu rechnen: `werkzeug/stueck.sh FOLGE ZIELORDNER [quer] -- VON:BIS`, danach den Film neu zusammensetzen.
- Tonspitze höchstens −1 dBTP, Geräusche nur aus `ton/sammlung.py` (ElevenLabs).

## 11b. Welt bei Nacht und Regen (Tipp vom 28.12.2026, nur neue Videos)
Nur, wo es zum Stil passt; die Strichmännchen bleiben, wie sie sind. Genaue Anleitung: Claude-AI `zentrale/welt3d.md`, Nr. 13 bis 16 und „Rezept Stadt bei Nacht“.
- Häuser mit Details statt glatter Kästen, nachts immer ein paar Fenster und Schilder an.
- Nebel mit Lichtkegeln unter Laternen, Regen als Streifen mit Spiegelung in Pfützen.
- Feste Zufallszahl, damit nichts flackert. Höchstens drei Blitze in einer Sekunde.

## 12. Vor dem Abgeben prüfen
1. `werkzeug/standbild_pruefen.sh FILM.mp4` meldet nichts, `python3 werkzeug/film_pruefen.py arbeit/…/bilder` ebenso.
2. Bögen vom fertigen Film ansehen (alle 0,4 Sekunden ein Bild): Hände, Gesichter, Schilder, Untertitel.
3. Lautstärke, Länge, Größe unter 100 MB (sonst nimmt GitHub die Datei nicht).
4. Titel, Beschreibung und erster Kommentar in `filme/TEXTE.md`. Nichts selbst einplanen.
