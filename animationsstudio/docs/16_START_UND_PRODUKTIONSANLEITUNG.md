# Start- und Produktionsanleitung – aus einer Geschichte ein Video machen

Stand: Master-Auftrag 14. Diese Anleitung beschreibt die Produktionskette `skripte/30_film.py` (21 Schritte). Die ältere Kette
`skripte/13_geschichte_zu_video.py` und die Zwischenstufe `skripte/20_steuerung.py` sind nur noch Vergleichsstände für Tests.

## 1. Was gebraucht wird (Startanleitung)

| Baustein | Wofür | Prüfen |
|---|---|---|
| Blender 5.x ohne Bildschirm (`/opt/blender/blender`, anderer Ort über die Umgebungsvariable `BLENDER`) | Szenen bauen, vermessen, rendern | `blender -b --version` |
| Python 3.11+ mit `numpy`, `scipy`, `opencv-python-headless` | Planung, Prüfungen, Tonmischung | `python -c "import numpy, scipy, cv2"` |
| `spacy` mit dem Modell `de_core_news_md` | Textverständnis (Grammatik) | `python -m spacy validate` |
| `piper-tts` und die Stimme `de_DE-thorsten-medium` unter `~/.piper-voices` | Erzählstimme | `python -m piper --help` |
| `faster-whisper` | Wortzeiten für Untertitel, Verständlichkeitsprüfung | `python -c "import faster_whisper"` |
| `ffmpeg`, `ffprobe` | Ton, Zusammenbau, Messungen | `ffmpeg -version` |

Einrichten (einmalig):

```
pip install numpy scipy opencv-python-headless spacy piper-tts faster-whisper
python -m spacy download de_core_news_md
```

Fehlt das Grammatikmodell, läuft die Kette trotzdem: Sie versteht den Text dann nur mit Wortlisten (Rückfall) und meldet das im Bericht
als Hinweis `geschichte.verstehen_rueckfall`. Richtungen, Raumbezüge, Verneinungen und Zeitfolgen werden in diesem Fall nur grob erfasst.

Ohne Grafikkarte rendert Blender ein Bild in voller Auflösung in rund 5 bis 9 Sekunden (gemessen auf 4 Prozessorkernen). Ein Film von
40 Sekunden braucht mit drei parallelen Prozessen etwa anderthalb Stunden.

## 2. Ein neues Video in vier Handgriffen (Produktionsanleitung)

1. Ordner anlegen: `projekte/<name>/`
2. Geschichte hineinschreiben: `projekte/<name>/geschichte.txt` (einfacher Text, siehe Abschnitt 3)
3. Erst planen und prüfen, ohne zu rendern (dauert ein bis drei Minuten):

   ```
   python skripte/30_film.py projekte/<name> --bis 14
   ```

   Danach `projekte/<name>/ausgabe/film/produktionsbericht.md` lesen: Was wurde verstanden, was ist Annahme, welche Hinweise gibt es.
4. Rendern und exportieren:

   ```
   python skripte/30_film.py projekte/<name> --freigabe
   ```

   Ohne `--freigabe` bleiben Rendern (Schritt 15) und Export (Schritt 20) gesperrt – das ist Absicht: Ein ganzer Film kostet Rechenzeit.

Ergebnis in `projekte/<name>/ausgabe/film/`:

| Datei | Inhalt |
|---|---|
| `<name>_film.mp4` | der fertige Film, 1080 × 1920, 30 Bilder/s, mit Ton und Untertiteln |
| `produktionsbericht.md` | Zustand aller 21 Schritte, alle Befunde, alle Annahmen, Abnahme |
| `protokoll.json` | dasselbe maschinenlesbar, mit Prüfsummen |
| `modell.json` | der ganze Plan (Format `film/3`) mit Entscheidungsregister |
| `produktionsmaterial/` | Drehbuch, Szenenplan, Figurenplan, Animationsplan, Kameraplan, Audioübersicht |
| `kontaktboegen/` | Bilder aus dem fertigen Film (alle 0,5 s) zum Durchsehen |
| `stimme.wav`, `sprechzeiten.json` | Erzählstimme und Wortzeiten |

Die Kette setzt nach einem Abbruch dort wieder auf, wo sie war: Die Stimme wird nur neu gesprochen, wenn sich der Text ändert, und schon
gerenderte Bilder bleiben gültig, solange sich weder der Plan noch die Bauprogramme geändert haben (Prüfsumme in `bilder/stand.json`).

### Schalter

| Schalter | Wirkung |
|---|---|
| `--bis N` | nur bis Schritt N (13 = bauen und vermessen, 14 = mit Ton) |
| `--freigabe` | Rendern und Export erlauben |
| `--prozesse 3` | so viele Blender-Prozesse rendern gleichzeitig |
| `--qualitaet sendung` | `sendung` (Standard, 8 Abtastungen), `final` (16), `entwurf` (halbe Auflösung – nur zum Ansehen, besteht die Abnahme nicht) |
| `--stil STYLE_002` | Stilprofil (Kameratempo, Pausen, Lautheit, Untertitel) |
| `--verfahren auto` | Textverständnis: `auto`/`grammatik` (spaCy), `woerter` (nur Wortlisten), `extern` (siehe Abschnitt 5) |

## 3. Wie man eine Geschichte schreibt, die das Studio versteht

Das Studio versteht einfache Erzählsätze im Präteritum. Jeder Satz wird ein „Beat“ des Films; seine Länge bestimmt die gesprochene Stimme.

**Orte.** Ein Ortswort beginnt eine neue Szene. Es gibt fünf Schauplätze:

| Schauplatz | Wörter, die ihn auslösen (Auswahl) |
|---|---|
| Dorfstraße bei Nacht | Dorf, Dorfstraße, Straße, Weg, Heimweg, Platz |
| Winterhof bei Nacht | Hof, Bauernhof, Stall, Scheune; verschneit, Schnee, Winter |
| Gasse bei Nacht | Gasse, Altstadt, Hinterhof; Mauer, Pflaster |
| Kornfeld am Mittag | Kornfeld, Feld, Acker, Wiese; Mittag, Ähren |
| Kinderzimmer bei Nacht | Zimmer, Kammer, Bett; Fenster, Decke, Kissen |

Nennt der Text keinen Ort, wird die Dorfstraße angenommen – als Annahme im Bericht gekennzeichnet.

**Figuren.** Ein Eigenname (Jonas, Mia) oder „das Kind“ wird die Hauptfigur. Monster: Krampus, Mittagsfrau, Nachtkrapp (auch „Rabe“,
„Teufel“, „Kornfrau“ …). „Die Gestalt“, „das Wesen“, „etwas“ meinen das zuletzt genannte Monster; nennt der Text keines, wählt das Studio
das Monster, das zum Ort passt (Annahme). Die Bibliothek hat **eine** menschliche Figur – weitere Menschen bekommen dieselbe Figur in
anderer Kleidung.

**Was verstanden wird** (234 Verben im Lexikon, dazu unregelmäßige Formen):

| Art | Beispiele |
|---|---|
| Fortbewegung | gehen, laufen, rennen, fliehen, eilen, schleichen, stampfen, schweben, folgen, zurückweichen, näher kommen |
| Auftritt und Abgang | hervortreten, auftauchen, erscheinen, „kam von links“, „trat hinter dem Haus hervor“, verschwinden |
| Haltung | stehen bleiben, sich umdrehen, stolpern, fallen, aufstehen, springen, sich ducken, liegen, warten |
| Gefühl | erschrecken, zittern, keuchen, sich fürchten, staunen |
| Geste und Angriff | drohen, die Rute heben, mit der Kette rasseln, zeigen, winken, schlagen, greifen |
| Wahrnehmung | sehen, bemerken, hören, lauschen, sich umsehen |
| Sprechen | sagen, rufen, flüstern, denken – mit wörtlicher Rede in „…“ |
| Geräusch | klopfen, knacken, rasseln, heulen, „Schritte“ |
| Umgebung | Nebel zieht / wird dichter, die Laterne flackert / erlischt, Wind heult, es schneit / regnet, Gewitter grollt in der Ferne |

**Raum und Richtung.** „nach links / rechts“ (wohin), „von links / rechts“ (woher), „hinter dem Haus hervor“, „vor ihm“, „hinter ihr“,
„an der Laterne“, „ans Fenster“, „davon“, „heran“, „näher“, „zurück“, „an ihm vorbei“. Dinge, die es auf den Bühnen gibt: Haus, Tür,
Laterne, Baum, Zaun (Dorfstraße); Haus/Stall (Hof); Bett, Fenster (Zimmer).

**Verneinung und Absicht.** „Der Krampus kam nicht.“, „Niemand antwortete.“, „Er wollte weglaufen.“ werden verstanden und **nicht**
gezeigt. „Er kam nicht von links, sondern hinter dem Haus hervor“ verneint nur den Satzteil.

**Zeitfolge.** „während“, „als“, „bis“, „bevor“, „nachdem“ werden als Beziehung zwischen zwei Ereignissen erkannt. Gezeigt wird in der
Reihenfolge des Textes innerhalb eines Satzes; „bevor/nachdem“ ordnet um.

**Was man vermeiden sollte.** Lange Schachtelsätze, Abkürzungen mit Punkt („z. B.“ trennt den Satz), Handlungen, die nur in einem
Nebensatz angedeutet sind, mehr als zwei Monster in einer Szene, Menschen ohne Namen neben einer namenlosen Hauptfigur.

**Was nicht verstanden wurde, steht im Bericht.** Ein unbekanntes Verb erscheint als Hinweis `geschichte.offen`, ein Ereignis ohne Wirkung
im Film als `geschichte.ereignis_offen`. Nichts wird stillschweigend erfunden: Was der Text offen lässt (Seite eines Auftritts, eine
Reaktion der Hauptfigur, die Kleidung), entscheidet die Regie zurückhaltend und trägt es mit Herkunft **annahme** ins Register ein – die
Liste aller Annahmen steht am Ende des Produktionsberichts.

## 4. Den Bericht lesen

* **Gesamturteil.** `nicht bestanden` (ein Schritt hat einen Fehler), `unvollständig` (ein Schritt lief nicht, z. B. ohne Freigabe) oder
  `technisch bestanden – menschliche Abnahme ausstehend`. „Fertig“ oder „freigegeben“ meldet die Kette nie: Ansehen und Anhören kann nur
  ein Mensch.
* **Fehler** sperren das Rendern. **Hinweise** sperren nichts; sie sagen, wo man hinsehen sollte.
* **Herkunft** jeder Entscheidung: `text` (steht in der Geschichte), `regel` (folgt aus Text oder Bühne), `annahme` (Text lässt es offen),
  `stil`, `korrektur`.
* **Vier Abnahmestufen**, getrennt ausgewiesen: technisch (Datei, Bildfolge, Ton), geometrisch (gemessene Umrisse: Anschnitte, Ziel im
  Bild, Berührungen), visuell (Kontaktbögen aus dem fertigen Film), menschlich (ausstehend, bis jemand den Film ansieht und anhört).

## 5. Schnittstelle für eine Analyse von außen

Wer das Textverständnis von einem Sprachmodell erledigen lassen möchte, legt dessen Ergebnis als
`projekte/<name>/verstaendnis_extern.json` ab und startet mit `--verfahren extern`. Das Schema ist dasselbe, das
`ausgabe/film/verstaendnis.json` zeigt: `saetze`, `wesen`, `ereignisse` (Pflichtfelder `id`, `satz`, `typ`, `art`, `wer`, `belege`).
Jedes Ereignis muss Fundstellen in seinem Satz nennen (`belege`: Zeichenbereiche). Die Analyse wird geprüft
(`studio/kern/verstehen.pruefe_extern`); ein Ereignis ohne Beleg, mit unbekannter Figur oder zu einem anderen Text führt zur Ablehnung –
dann gilt automatisch der Rückfall (Grammatikmodell bzw. Wortlisten), und der Bericht vermerkt es. Das Studio selbst ruft kein Sprachmodell
im Netz auf.

## 6. Wenn etwas nicht klappt

| Meldung | Ursache | Abhilfe |
|---|---|---|
| Schritt 15 „gesperrt … Freigabe“ | ohne `--freigabe` gestartet | mit `--freigabe` starten |
| Schritt 15 „gesperrt … offene Fehler“ | ein Schritt davor hat einen Fehler gemeldet | Befund im Bericht lesen; meist hilft ein klarerer Satz in der Geschichte |
| `geschichte.ereignis_offen` (Fehler in Schritt 3) | keine einzige Handlung verstanden | Sätze mit bekannten Verben schreiben (Abschnitt 3) |
| `raum.ueberschneidung`, `raum.durch_ding` | die Stellprobe fand keinen freien Platz oder Weg | Richtungen im Text nennen („von links“, „nach rechts“) |
| `kamera.anschnitt` nach drei Runden | der Ausschnitt lässt sich nicht weiter vergrößern | Handlung im Text auf zwei Sätze verteilen |
| `render.abbruch` | ein Renderprozess ist abgebrochen | Kette erneut starten: vorhandene Bilder werden übernommen |
| `ton.sync` | ein Geräusch setzt nicht hörbar ein | die Kette hebt den Effekt in bis zu drei Runden selbst an; bleibt es, Bericht lesen |

## 7. Tests

```
python qa/kern2_selbsttest.py                                         # Verstehen, Planung, Prüfungen, Kette (ohne Blender, 1 Minute)
blender -b --factory-startup -P skripte/32_bewegung2_pruefen.py       # neue Bewegungen an der gebauten Figur
python qa/film_abnahme.py projekte/film_heimweg                       # technische Abnahme eines fertigen Films
python qa/alle_tests.py                                               # alles, auch die Regressionstests der älteren Stände
```
