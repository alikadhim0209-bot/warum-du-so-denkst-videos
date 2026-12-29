# Bauauftrag für neue Folgen auf Vorrat (ab Folge 18)

Ein Chat je Folge ist die **Regie**. Er schreibt das Drehbuch, plant und baut die Folge als Entwurf mit Probestimmen, bis kurz vor die Aufnahme. Die **Leitung** gibt an drei Stellen frei. Ziel: so gut wie `ep17-wetter`, aber eine ganz andere Geschichte.

## Pflichtlektüre, in dieser Reihenfolge
`HUMOR.md` · `FORMAT-BIBEL.md` · `ENGINE.md` · `SITZUNG.md` · `TEAM.md` · `BAUAUFTRAG_16.md` · `BAUAUFTRAG_17.md` · als Vorbild für Qualität `ep17-wetter/` (`script.txt`, `plan.md`, `REGIE.md`) und `ep16-stufen/script.txt`.

## Schritt 1: Drehbuch (`script.txt`, `plan.md`), dann warten
- 11 bis 12 Kapitel, 1.050 bis 1.200 Wörter, **höchstens 6.600 Zeichen** gesprochener Text. Format wie Folge 17, `python3 engine/skript_check.py <ep>` ohne Fehler.
- **Erster Satz:** der Titel. Danach sofort Handlung mit genauer Zahl, Uhrzeit oder Ort. In den ersten 30 Sekunden steht eine Vorschau auf den schlimmsten Moment, ohne die Wendung zu verraten.
- **Eine Regel, ein Satz.** Ein Kind muss sie sofort erklären können. Eine Grenze, die später weh tut. Keine zweite Regel nachschieben.
- Haken, Frage, zweiter Haken, Frage, Antwort, Schluss. Alle 15 bis 20 Sekunden ein neues Bild, alle 30 bis 40 ein Witz, der aus der Regel kommt.
- **Es wird Kapitel für Kapitel schlimmer oder größer.** Mitte der Folge: ein Gewinn kippt.
- Eine Figur wirkt lächerlich und hat recht. Drei faire Spuren vorher, beim zweiten Ansehen sieht man sie.
- Wendung in Bild und kurzem Satz, nie erklärt. Danach ein leiser Schluss, letzter Satz höchstens vier Wörter.
- Sprache: kurze gesprochene Sätze, trocken, konkret. Keine Moral, keine Sprüche, keine Aufzählung von Gefühlen, kein „nicht nur, sondern auch“. Dialoge knapp und unfertig wie bei echten Menschen. Jeden Satz laut lesen.
- `plan.md` wie in Folge 17: vier Sätze (Neues, Gegenteil, Uhr, Beweis), Regel, wer weiß was wann, Spuren, Zeit, Figuren, Orte, Wiederkehrer, Wasserzeichen, drei Ideen fürs Vorschaubild, dazu `Vorbild | Muster | neu`.
- Selbst dreimal überarbeiten, dann **einmal** unabhängig gegenlesen lassen. Dann an die Leitung melden und auf Freigabe warten.

## Schritt 2: Regie und Basis
`REGIE.md` (Einstellungen je Kapitel), Probestimmen mit `engine/platzhalter.py` (kostenlos, lokal; `pip install piper-tts`, siehe unten), danach `engine/tts.py` und `engine/laute.py`. Figuren, Helfer `_h.js`, Kulissen: **zuerst Vorhandenes umbauen**, höchstens drei neue Kulissen. Bogen mit Figuren und Orten an die Leitung, warten nicht nötig.

## Schritt 3: Kapitel als Entwurf
Regeln, Kamera, Geräusche und häufige Fehler wie in `BAUAUFTRAG_17.md`. Wer es schafft, lässt Kapitel von Unteragenten parallel bauen, prüft aber jede Einstellung selbst groß. Je Kapitel ein Bogen mit zwei Bildern je Einstellung an die Leitung.

**Aus Folge 17 gelernt, von Anfang an so:**
- DUs Lider offen. Halb zugefallen heißt müde oder misstrauisch, nicht traurig. Traurig: Augen offen und feucht, innere Brauen hoch.
- Niemand in der Menge sieht DU ähnlich (Haare, Hemd). Dieselbe Person nie zweimal im Bild. Menge in zwei bis drei Tiefen.
- Wer sitzt, sitzt erkennbar: Knie vorn, Füße am Boden oder baumelnd. Niemand schwebt.
- Keine Einstellung über 4 s ohne neue Handlung. Kein Bild ohne Figur länger als 1,2 s. Keine Hinterköpfe vor kleinen Dingen: das Ding bildfüllend.
- Der wichtigste Gegenstand wird mindestens einmal riesig gezeigt.
- Nacht und Sturm: Himmel dunkel, Gesichter hell. Seitliches Licht.
- Gegenstände, die zählen, vor dem Rechnen durchzählen.
- Entwürfe mit 30 Bildern je Sekunde brauchen `LEBEN=1`, sonst fehlen Tränen und Handgriffe.

## Grenzen
- Kein ElevenLabs, kein vidIQ, kein Metricool, nichts hochladen, kein Pull Request. Fehlende Klänge nur als Liste in `plan.md`.
- Das Repository ist öffentlich und fast voll: keine Videos hinein, Bögen unter 400 KB, nichts Privates. Nie `git fetch origin` ohne Branchnamen (24 GB).
- Unteragenten immer mit Modell `opus`.
- Fragen und Meldungen an die Leitung, kurz, ganzer Filmtitel zuerst. Nie an den Kanalbetreiber.

## Probestimmen einrichten
Ordner außerhalb des Repositorys, je Modell ein Unterordner. Nur diese drei laden, andere gibt es dort nicht:
```
B=https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE
for v in thorsten_emotional/medium/de_DE-thorsten_emotional-medium kerstin/low/de_DE-kerstin-low karlsson/low/de_DE-karlsson-low; do
  n=$(basename $v); mkdir -p $n; curl -sSL -o $n/$n.onnx $B/$v.onnx; curl -sSL -o $n/$n.onnx.json $B/$v.onnx.json; done
```
Neue Rollen in `<ep>/stimmen_platzhalter.json` auf `N`, `MAMA` oder `PAPA` legen (Muster: `ep17-wetter/`). Diese Stimmen sind nur zum Planen und kommen nie in einen fertigen Film.
