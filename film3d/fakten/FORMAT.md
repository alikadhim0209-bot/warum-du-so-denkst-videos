# Fakten-Shorts (30 s, 3D, aufgeschnitten)

Vorbild ist die Machart der größten 3D-Fakten-Shorts, nicht deren Inhalt: eigene Texte, eigene Bilder, eigene Modelle.
Was dort funktioniert (6 Videos mit 88 bis 256 Mio. Aufrufen Bild für Bild ausgewertet):

- **28 bis 38 Sekunden**, etwa 72 bis 90 deutsche Wörter, eine einzige Frage, eine einzige Erklärung.
- **Sekunde 0-2:** ein Bild, das jeder aus dem Alltag kennt, mit einer Handlung (etwas sticht, reißt, verschwindet) und ein Satz, der bei "du" anfängt. Keine Begrüßung, keine Frage "Wusstest du".
- **Sofort hinein:** ab Sekunde 2-4 wird das Ding aufgeschnitten; die Kamera ist im Inneren (Querschnitt, Makro). Man sieht genau das, was der Sprecher in diesem Moment sagt, nie ein Symbolbild.
- **10 bis 15 Einstellungen**, harte Schnitte auf ein Wort, jede mit einer sichtbaren Bewegung im Bild UND einer leichten Kamerabewegung. Wechsel: außen / innen / ganz nah / Mensch reagiert.
- **Klarer hellblauer Studio-Hintergrund** bei Körper und Technik, sonst ein einfacher heller Ort. Kräftige, saubere Farben: Haut warm, Gewebe rot, Warnung rot, Luft hellblau, Druckpfeile weiß.
- **Echte 3D-Menschen** mit übertriebener Reaktion (Augen auf, Schulterzucken, Grinsen), ein kleiner trockener Witz im letzten Satz oder letzten Bild. Letztes Bild passt wieder an das erste (Schleife).
- Untertitel 1-4 Wörter, weiß, fett, unteres Drittel. Leichte Musik, dazu satte Geräusche zu jeder Bewegung.
- Keine Wunden-Schocker, kein Blutbad, keine Heilversprechen, keine Marken.

## Datei `fakten/<slug>/skript.json`
```json
{"slug": "", "title": "YouTube-Titel, höchstens 60 Zeichen, wahr", "question": "", "description": "1-2 Sätze",
 "hashtags": ["#..."], "tags": ["..."], "first_comment": "eine Frage an die Zuschauer", "cover_text": "2-4 Wörter", "musik": "verspielt|spannung|warm|dunkel|entschlossen",
 "nachfrage": [{"title": "", "views": 0, "url": ""}],
 "quellen": [{"aussage": "", "url": "", "zitat": "kurzer Beleg aus der Quelle"}],
 "shots": [{"id": "s1", "text": "gesprochener Text dieser Einstellung", "ort": "studio|<einfacher ort>", "bild": "genau was man sieht, Größen, Farben, Schnittebene",
            "bewegung": "was sich wann bewegt, auf welches Wort", "kamera": "Ausschnitt und Bewegung", "sfx": [{"name": "kurz_name", "wort": 0, "sekunden": 1.0, "prompt": "English sound description"}]}],
 "modelle": ["welche 3D-Teile gebaut werden müssen, mit echten Maßen"]}
```
Alle `text` hintereinander ergeben den gesprochenen Text (Zahlen und Einheiten ausgeschrieben, keine Klammern, keine Ziffern). Eine Einstellung hat 3 bis 12 Wörter; bei Bedarf darf eine lange Erklärung über zwei Einstellungen laufen.
Höchstens zwei Menschen pro Bild (Besetzung: lena, karim, ruth, jonas, viktor, emil). Menschen können stehen, sitzen, schauen, zeigen, etwas halten, Gesicht verziehen; nicht rennen, nicht kämpfen.

## Neu wirken (ab 27.12., für neue Drehbücher; fertige Filme und fertige Stimmen bleiben)
Nie mit dem Thema anfangen, sondern mit dem Teil, den kaum einer kennt. Vier Schritte, jeder mit einem neuen Bild:
1. **Neues:** Der erste Satz sagt etwas, das man noch nicht gehört hat. Er verspricht nur, was der Film zeigt.
2. **Gegenteil:** erst, was alle glauben, dann, was stimmt. Beides ist im Bild zu sehen.
3. **Uhr:** Etwas läuft ab oder wird schlimmer. Keine erfundenen Fristen.
4. **Beweis:** Am Ende steht ein genauer, geprüfter Beleg.

Trading.Goat: Schritt 2 ist ein Irrtum über Geld, Schritt 3 verlorenes Geld; keine Gewinnversprechen. Alles Neue muss wahr sein, Zahlen an einer guten Quelle prüfen. „Du denkst …, aber …“ nie in zwei Filmen hintereinander.

Vor dem Bauen vier Sätze in `skript.json` unter `"neu"` notieren: Was ist neu? Was glauben alle falsch? Was läuft ab? Was ist der Beweis?
