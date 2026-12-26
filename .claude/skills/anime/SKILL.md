---
name: anime
description: Baut Anime-Videos für Alis Kanal Ani.Verse im „Stil 3 Tusche Plus“ (flache 2D-Figuren aus Code mit Skelett, One-Piece-Besetzung, Three.js, 1080×1920) – vom Skript über Bauplan, Figuren, Orte, Szenen, Stimme und Ton bis zum fertigen Film, den drei Kurzteilen, dem Upload und dem YouTube-Thumbnail. Immer verwenden, wenn der Nutzer /anime sagt oder ein Anime-Video, ein Ani.Verse-Video, eine Lebensgeschichte einer Figur („Ruffys/Aces Leben der Reihe nach“), „Wärst du als … geboren“, „Du hast die Kräfte von …“, eine neue Figur oder einen neuen Ort im Tusche-Plus-Stil, ein Figurenblatt oder das Schneiden und Hochladen eines solchen Films möchte – auch wenn er nur einen Figurennamen nennt („mach Ace“, „als Nächstes Zoro“).
argument-hint: "[Figur oder Thema] [leben | geboren | kraefte | figur | ort | teile | upload]"
---

# /anime – Ani.Verse-Videos im „Stil 3 Tusche Plus“

Ali betreibt den Kanal **Ani.Verse**. Vorbild-Film ist **ruffyleben01** („Ruffys Leben der Reihe nach“, 204 Sätze, 13:15 min). Dieser Skill führt den Stil weiter: gleiche Figuren, gleicher Look, gleiche Regeln.

Mit Ali: Deutsch, kurze einfache Sätze, Stichpunkte, kein Fachchinesisch. Er arbeitet oft vom Handy und diktiert. Ergebnisse (Bild, Clip, Skript) als Datei schicken (`SendUserFile`), nicht nur beschreiben.

## 0. Zuerst: Liegt das Code-Paket da?

Der Stil ist Code. Ohne das Paket `anime_tusche_plus` lässt sich nichts rendern.

1. Im Repository suchen: `anime_tusche_plus/` (darin `code/`, `doku/`, `beispiel_ruffyleben01/`, `bilder/`). Seit dem 25.12.2026 liegt es im Repository `warum-du-so-denkst-videos` (Branch `claude/kind-gauss-m0vvxt`, ohne die PDFs). Auch in den anderen Branches nachsehen.
2. Liegt es da: `code/LIESMICH.md` folgen (installieren, Schnelltest, ein Figurenbild und ein Filmbild rendern). In der Cloud: `cd anime_tusche_plus/code && npm install && export RENDER_NO_SANDBOX=1`, dann rendert es mit dem vorhandenen Chrome. Gemessen am 25.12.2026 (4 Kerne): ein Einzelbild 5 bis 20 s, volle Qualität 0,34 Bilder/s je Prozess, vier Prozesse zugleich zusammen ca. 1,1 Bilder/s. Ein Film von 6 Minuten braucht so rund 3 Stunden reines Rendern; auf mehrere Chats verteilt geht es schneller.
3. Liegt es nicht da: Es liegt in Alis Google Drive im Ordner **„Anime_Stil_Paket“** als `anime_tusche_plus_v2.zip` (ca. 109 MB). Der Drive-Zugriff lädt nur Dateien bis 10 MB. Ali nicht bitten, etwas am PC zu tun (`references/alis-zusatzregeln.md`, Abschnitt 5). Weg ohne PC: die Umgebung für `drive.google.com` und `drive.usercontent.google.com` freigeben lassen, Ali fragen, ob die ZIP für „jeder mit dem Link“ lesbar sein darf, dann direkt laden, entpacken und den Code (ohne Videos) ins Repository legen, damit er in jeder späteren Sitzung da ist.
4. **Den Zeichner, die Figuren oder den Film-Motor nicht aus dem Gedächtnis oder aus den Heften nachbauen.** Das ergäbe einen zweiten, abweichenden Stil neben Alis echten Filmen. Bis das Paket da ist, nur die Schritte machen, die keinen Code brauchen: Skript, Bauplan, Stimmen-Blöcke, Geräuschliste, Titel, Thumbnail-Idee.

## 1. Nachschlagen (nur lesen, was die Aufgabe braucht)

| Datei | Wann lesen |
|---|---|
| `references/START_HIER.md` | immer zuerst: die 15 wichtigsten Regeln, was in der Cloud fehlt |
| `references/alis-zusatzregeln.md` | immer: Alis Ansagen aus dem Chat (Bewegung, Teile, Upload, Thumbnail). Sie gehen den Heften vor. |
| `references/01_stil_handbuch.txt` | neue Figur, Probe-Blatt, Stilfragen: Zeichner mit Zahlen, Farben, Skelett, Gesicht, Hände, Kleidung, häufige Fehler, Prüfliste |
| `references/02_figuren_und_orte_katalog.txt` | vor jeder Figur und jedem Ort: Was gibt es schon? Datei, Aufruf, Optionen, Szenen. Groß, darum mit Grep suchen (z. B. `erstelleAce`, `O31 Marineford`). |
| `references/03_film_bauen.txt` | Film: Ablauf Skript → Bauplan → Szenen → Stimme → Ton → Rendern → Loop, Szenen-Aufbau, Kamera, Übergänge, Untertitel, Messmodus, Prüfliste |

Die Hefte mit Bildern liegen als PDF im Drive-Ordner „Anime_Stil_Paket“ und im Paket unter `doku/`. Maßgeblich ist immer der Code.

## 2. Der Stil in Kürze

- **Flach 2D, alles aus Code.** Three.js, Kamera ohne Perspektive, 1080 × 1920, 30 Bilder je Sekunde. Kein Blender. Nie ein Bild einbinden oder abpausen.
- **Look:** dicke schwarze Tuschekontur mit lebendiger Breite (zum Licht dünn, im Schatten dick), flache kräftige Farben, harte Schattenkante mit Schraffur und hellem Rand, Licht immer von links oben.
- **Jedes Material hat fünf Töne** (Grundton, Schatten, Rücklicht, Innenlinie, Glanz). Innenlinien nie schwarz.
- **Bekannte Figuren originalgetreu** (Kleidung, Farben, Frisur, Merkmale laut Wiki), aber als eigene Code-Zeichnung. Links und rechts beachten: „linkes Auge“ der Figur ist im Bild rechts.
- **Wiederverwenden.** Rund 60 Figuren, Tiere, Schiffe, Dinge und über 60 Orte sind fertig. Erst im Katalog suchen, nichts doppelt bauen. Vorhandene Dateien nie ändern, neue Fassung = neue Datei (`_v2`).
- **Rücksicht:** nie ein verletztes Kind zeigen, Licht nie überstrahlt. **Blut wird gezeigt**, wenn jemand erschossen, erstochen oder schwer getroffen wird (Alis Regel vom 26.12.2026, `references/alis-zusatzregeln.md` Abschnitt 10).

## 3. Die drei Formate

| Format | Kern |
|---|---|
| **Lebensgeschichte** („…s Leben der Reihe nach“) | Leben einer Figur streng der Reihe nach, Du-Form („Du bist sieben Jahre alt …“), Einstieg mit der seltsamsten Tat, offene Fäden mit „Merk dir das.“, Schluss: Botschaft in einem Satz, dann Loop-Satz zurück zum Anfang |
| **„Wärst du als … geboren“** | Aufbau A–H nach `code/vorlagen/HAUPTSKRIPT_geboren_zoro.md`, mit „Kurze Pause“ und Endfrage |
| **„Du hast die Kräfte von …“** (Kurzvideo) | Alltagsszenen mit den Kräften, flacher Hintergrund, Banner oben. Das Skript liefert Ali. |

Für alle: Titel als Frage, die das Ende nicht verrät. Loop immer. Endfrage und Abo-Knopf nur nach Alis Ja (Ausnahme: „Wärst du als … geboren“).

**Länge:** Der Film wird in drei Teile von je höchstens 3 Minuten geschnitten (siehe Zusatzregeln). Darum das Skript von Anfang an in drei Akte von je höchstens ca. 2:50 min planen (zusammen höchstens ca. 8:30 min, rund 130 Sätze). Jeder Akt endet mit einem Satz, der neugierig auf den nächsten macht.

## 4. Ablauf: erst Plan, dann bauen, dann zeigen

1. **Skript** mit Satznummern (`skript_v1.md`): Kopf mit Titelvorschlag, Botschaft in einem Satz, Umfang, Sprechern, offenen Fäden. Figurensätze beginnen mit `[Name]`. Rund 3,3 Wörter je Sekunde. → **Ali zeigen, auf „passt“ warten.**
2. **Bauplan** (`BAUPLAN.md`): je Szene Ort, Figuren, je Satz Wort → Bild, Kamera, Übergang, Untertitel-Lage, Geräusche. Im Katalog nachsehen, was schon da ist, und klar auflisten, was neu gebaut werden muss.
3. **Neue Figuren und Orte** nach Heft 01, Abschnitt 14: Skelett-Test bis `OK`, Blatt rendern (Ganzkörper und Kopf nah, neben Ruffy), **Ali zeigen, auf „passt“ warten**, erst dann in Szenen einbauen.
4. **Platzhalter-Stimme** für das Timing → `daten/zeiten.json`. Jede Handlung hängt an einem Wort (`wort(n, '…')`), nie an festen Sekunden.
5. **Szenen bauen**, je Abschnitt eine Datei. Danach je Abschnitt ein frischer, unabhängiger Prüfer: Vorschau, Kontaktblatt, Messmodus. Höchstens zwei Korrekturrunden.
6. **Echte Stimme** erst, wenn der Wortlaut fest ist: Blöcke von 3–6 Sätzen, jeder Satz mit Gefühls-Tag, je Block eine Aufnahme, nie stauchen oder dehnen. Vorher das Guthaben prüfen. Dann Wortzeiten messen und `zeiten.json` tauschen.
7. **Geräuschliste, Musikplan, Mischung:** Stimme immer vorn, −14 LUFS, jedes sichtbare Ding, das klingt, hat sein Geräusch.
8. **Rendern in Stücken** von ca. 600 Bildern. Rendern darf parallel laufen: Jeder Chat kann alleine rendern (Alis Ansage vom 25.12.2026, geht der Regel „nie zwei Renders gleichzeitig“ aus den Heften vor). Nach Änderungen nur die betroffenen Stücke neu.
9. **Loop prüfen:** erstes und letztes Bild nebeneinander.
10. **Teile schneiden, hochladen, Thumbnail:** nach `references/alis-zusatzregeln.md`.

Die Pflichtregeln für das Bild (Heft 03, Abschnitt 13) in einem Satz: Hauptfiguren 45–65 % der Bildhöhe, alle 2–3 s etwas Neues, nur harte Schnitte beim Zoom, kein Stillstand, Hintergrund lebt (mindestens 3 bewegte Dinge), nichts bewegt sich ohne Hand, Untertitel nie auf Gesichtern, messen statt schätzen.

## 4a. Arbeit verteilen, damit es schneller geht

Ali hat beim Ace-Film (25.12.2026) Ja dazu gesagt, die Arbeit auf mehrere Helfer zu verteilen. So geht es ohne Durcheinander:

- **Schon ohne Code-Paket, gleichzeitig:** Steckbriefe für neue Figuren, Steckbriefe für neue Orte, Sprecher-Blöcke, Tonliste, Upload-Texte mit Thumbnail-Ideen, Gegenprüfung von Skript und Bauplan gegen Hefte und Katalog.
- **Mit Code-Paket, gleichzeitig:** je neue Figur ein Helfer, je neuer Ort ein Helfer. Sobald Ali die Blätter abgenommen hat: je Abschnitt des Bauplans (A, B, C …) ein Helfer für die Szenen-Datei.
- **Jeder Helfer schreibt nur seine eigenen Dateien.** Gemeinsame Dateien (`szene.js`, `daten/zeiten.json`, Zeichner, Baukästen) ändert nur der Hauptchat.
- **Jede Arbeit prüft ein zweiter, frischer Helfer,** der sie nicht selbst gebaut hat.
- **Rendern mit verteilen:** Jeder Chat rendert seine eigenen Stücke selbst, zum Beispiel je Teil oder je Abschnitt. Am Ende setzt der Hauptchat die Stücke zusammen.
- **Nacheinander bleibt:** Alis „passt“ zu Skript und Figurenblättern und die echte Stimme.

## 5. Bewegung: natürlich, nicht verdreht (Alis Ansage)

Ali hat an den bisherigen Filmen zwei Dinge bemängelt. Beide bei jeder Szene beachten und am Einzelbild in voller Größe prüfen. Einzelheiten und Prüfpunkte stehen in `references/alis-zusatzregeln.md`.

- **Arme:** natürlich, nicht überkreuzt. Jede Hand bleibt auf ihrer Körperseite, außer die Handlung verlangt es. Große Bewegungen über die Gelenkwinkel mischen, nicht über den Handpunkt.
- **Hinlegen und Liegen:** Die Beine liegen natürlich in Körperrichtung, nicht schräg oder verdreht. Der Körper liegt flach auf dem Boden.

## 6. Am Ende immer sagen

Was fertig ist, wo es liegt (Datei schicken), was offen ist und was Ali noch entscheiden muss. Nichts als fertig melden, was nicht gerendert und angesehen wurde.
