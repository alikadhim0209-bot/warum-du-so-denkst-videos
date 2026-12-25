# Auftrag: 10-Minuten-Horrorfilm

Deutscher Film von rund 10 Minuten (9:30 bis 10:30) genau in der Machart von `einmal-hawaii.mp4`, `schaffner.mp4`, `zimmer13.mp4`: gleiche Figuren-Machart, 9:16, 1080 × 1920, 24 Bilder/s, Stimmen, Musik, Geräusche, Untertitel. `FILMREGELN.md` gilt vollständig (Gegenstände sind fest, Hände greifen richtig, nichts geht hindurch). `FILMAUFTRAG.md` gilt für Dateien, Prüfungen und Abgabe, soweit hier nichts anderes steht.

> **Neu und verbindlich (Nutzer, 24.12.):** Jede Figur einzigartig in Kopf, Gesicht und Körper und nie in zwei Filmen, Monster extrem verstörend, Zähne als festes Gebiss, alles Erzählte ist zu sehen. Einzelheiten und Pflichtprüfungen stehen in `FILMREGELN.md`, Abschnitt „Figuren“ (`bau/koepfe.py`, `bau/monster.py`, `film/vergleich.py`, `film/mundtest.py`).

> **Neu und verbindlich (Nutzer, 25.12.):** Rennen flüssig, mit freiem Weg und nie auf der Stelle; jeder Schritt und jede Handlung hat genau im selben Bild ihr Geräusch. `film/laufpruefe.js` vor dem Rendern und `film/tonpruefe.py` vor der Abgabe müssen bestanden sein. Einzelheiten in `FILMREGELN.md`, Abschnitt „Rennen und Schrittgeräusche“.

## Zwei Abschnitte
**Abschnitt 1, sofort:** Drehbuch und Plan. Danach anhalten.
**Abschnitt 2, freigegeben am 24.12. vom Nutzer („Die sollen jetzt gebaut werden“):** Figuren, Orte, Requisiten, Ton, Rendern. Stimmen sind fertig (`film/stimme/`, Zweig `claude/affectionate-gates-2uiy6z` oder eigener Zweig). Das Claude-Wochenlimit ist bis So 27.12., 17:00 Uhr fast aufgebraucht: sparsam arbeiten, keine Agenten, nach jedem fertigen Stück committen und pushen, damit bei einer Unterbrechung nichts verloren geht und sofort weitergemacht werden kann.

## Abschnitt 1
1. `film/<name>.md`: vollständiges Drehbuch mit jeder gesprochenen Zeile, Figur, Ort, sichtbarer Handlung und Geräusch. Gesprochener Text höchstens 7.000 Zeichen einschließlich Regieanweisungen; der Rest der Zeit lebt von Bild, Stille und Geräusch.
2. Aufbau für 10 Minuten: Aufhänger in den ersten 5 Sekunden, alle 30 bis 45 Sekunden etwas Neues (Hinweis, Gefahr, Verrat, Ortswechsel), eine falsche Fährte, eine Wendung in der Mitte, die große Wendung am Schluss. Faire Hinweise, die man beim zweiten Ansehen entdeckt. Kein Füllstoff, keine Wiederholungen.
3. Kritisch gegenlesen: Logik, Motive, natürliche Sprache, Schluss. Schwaches streichen.
4. Am Ende der Datei: Liste der Figuren (Aussehen, Stimme, klar verschieden), Orte, Requisiten mit heiklen Griffen und die Zeichenzahl des gesprochenen Textes.
5. Committen, auf den eigenen Branch pushen. Dem Nutzer die Geschichte in 5 bis 8 einfachen Sätzen erzählen und Titelvorschlag nennen, dann `@parent` kurz Bescheid geben.

## Abschnitt 2 (Vorgaben)
- In Teilen von 60 bis 90 Sekunden bauen, prüfen und rendern, jeden Teil sofort committen, damit bei einer Unterbrechung nichts verloren geht. Langes Rendern im Hintergrund, 4 Prozesse.
- **Drei Chats je Film (Wunsch des Nutzers, 24.12.: so schnell wie möglich).** Jeder pusht nur auf seinen eigenen Zweig und ändert nur seine eigenen Dateien; Stände werden mit `git fetch` und `git merge` geholt.
  - **Haupt-Chat** (`claude/langfilm-<name>`): Figuren, Zeitplan, Kamera, Bewegung, Mimik, Griffe, Zusammenbau, Abnahme, Abgabe.
  - **Chat Orte** (`claude/langfilm-<name>-orte`): alle Orte mit Möbeln und Licht in `web/welten-<name>.js`, exportiert als `WELTEN_<NAME>` in derselben Form wie `WELTEN` in `web/welten.js` (1 Einheit = 1 Meter, Boden y = 0). Bewegliches (Türen, Lampen, Klappen) als benannte Griffe an der Welt (`w.teile.<name>`) mit Drehpunkt an der richtigen Stelle. Je Ort oben als Kommentar: Maße, Standplätze der Figuren, bewegliche Teile.
  - **Chat Ton und Requisiten** (`claude/langfilm-<name>-ton`): alle Gegenstände, die in die Hand genommen werden oder groß im Bild sind, in `web/requisiten-<name>.js` (je Gegenstand eine Funktion, die eine `THREE.Group` liefert; Ursprung am Greifpunkt; Maße und Greifpunkt als Kommentar), dazu Musik, Geräusche und Mischung in `film/ton-<name>.py`.
  - **Rendern zu dritt:** Meldet der Haupt-Chat „bereit zum Rendern“ mit Commit und Bildbereich, rendert jeder ein Drittel vom selben Commit und legt sein Stück ohne Ton als Videodatei (unter 90 MB) auf seinen Zweig. Der Haupt-Chat fügt zusammen, legt den Ton darunter und prüft den ganzen Film.
- Stimmen: je Figur wenige Aufnahmen, nie wiederholen, vorher Guthaben prüfen. Reicht es nicht für den ganzen Film, mit Platzhalter-Stimme fertig bauen und auf das Nachfüllen durch den Nutzer warten; so nie hochladen.
- Fertige Datei unter 95 MB ins Repo (Grenze von GitHub: 100 MB), Bildqualität dabei ansehen.
- Nichts hochladen oder einplanen ohne Ja des Nutzers.

## Die drei Geschichten
Kern behalten, frei ausarbeiten.

| Name | Titel | Orte | Kern und Wendung |
|---|---|---|---|
| `station4` | Station vier | Krankenhaus bei Nacht: Flur, Schwesternzimmer, Zimmer 9, Aufzug | Erste Nachtschicht für eine Pflegerin. Eine freundliche Kollegin übergibt ihr einen Zettel mit Regeln: Zimmer 9 nie öffnen, egal was er sagt. Der Mann hinter der Tür fleht, weiß Dinge über sie, kennt die Station genau. Eine Regel nach der anderen ergibt keinen Sinn mehr. **Mitte:** Die Kollegin steht in keinem Dienstplan. **Schluss:** Die Regeln hat nicht das Krankenhaus geschrieben. Eingesperrt ist der echte Nachtpfleger, und die Patientin aus Zimmer 9 trägt seit drei Nächten seine Dienstkleidung und verteilt die Zettel. Letztes Bild: Die Neue hält den nächsten Zettel schon in der Hand, in ihrer eigenen Schrift. |
| `klassentreffen` | Klassentreffen | Alte Schule: Aula, Flur, Klassenzimmer, Keller | Sechs Freunde treffen sich 20 Jahre nach dem Abitur nachts in ihrer alten Schule. Jeder glaubt, ein anderer habe eingeladen. Auf dem Klassenfoto stehen sieben, an den siebten erinnert sich angeblich niemand. Türen sind zu, die Tafel stellt Fragen. **Mitte:** Sie haben damals einen Mitschüler (19) nach einem Streich im Keller vergessen und geschworen, nie darüber zu reden. **Schluss:** Es saßen von Anfang an sieben am Tisch (sieben Gläser, sieben Stühle, immer im Bild). Der Siebte hat die ganze Zeit mitgeredet, nur hat ihm nie jemand geantwortet. |
| `leuchtturm` | Das Logbuch | Leuchtturm: Treppe, Stube, Lampenraum, Steg | Eine Wärterin löst nachts ihren Vorgänger ab, der sofort verschwindet. Im Logbuch stehen Einträge für die nächsten Stunden, in ihrer Handschrift, und alles trifft ein. Der letzte Eintrag lautet: „04:00. Ich habe ihm geöffnet.“ Sie versucht alles, um es zu verhindern. **Mitte:** Das Klopfen an der Tür kommt von innen. **Schluss:** Der Klopfende ist der Nächste, den sie warnen will. Mit ihrer Warnung schreibt sie genau die Einträge, die ihn hereinlocken, und geht so, wie ihr Vorgänger gegangen ist. |

Keine blutigen Bilder, keine Anleitung zu Gewalt, Geschichte nie als echten Fall ausgeben, keine geschützten Figuren. Persönliche Daten nie an externe Dienste.
