# Physik-Prüfung (Auftrag physikalt20, 27.12.2026)

Ali: „Die sollen das auch bitte umsetzen für die Videos, die noch nicht geplant sind.“ „Und die Videos, die geplant sind, aber noch nicht online sind.“

**So geht es:** nach `../PHYSIK.md` (sieben Punkte „Kurz prüfen“), geplante zuerst nach Termin, dann Entwürfe und „Ungeplant“, erst danach neue Filme von der Warteliste. Nur betroffene Szenen neu rechnen. Geplante bleiben im Plan: im selben Beitrag nur die Videodatei tauschen, Termin und Text bleiben, in den letzten 2 Stunden vor dem Termin nichts mehr. Online-Videos nicht anfassen. Stoppt die Sicherheitsprüfung einen Tausch: liegen lassen und Ali fragen.

**So wurde geschaut:** ein Bild je Sekunde über den ganzen Film, Stürze und Stöße zusätzlich als dichte Bildfolge. Kleinigkeiten zwischen den Bildern können dabei durchrutschen.

| Termin | Film | Geprüft | Ergebnis |
|---|---|---|---|
| 27.12. 10 Uhr | Sein Klopfen | ja | bleibt so. Wagen streift die Leitplanke mit Funken, das Wesen rutscht in Fahrtrichtung vom Dach, Milo wird mit schleifenden Füßen gezogen |
| 27.12. 16 Uhr | Nachtflug | ja | bleibt so. Der schwarze Balken bei Sek. 5 ist das gewollte Augenöffnen |
| 27.12. 22 Uhr bis 28.12. | Fenster (Teil 1 bis 3 und ganz) | ja | bleibt so. Tasse fällt, Tee läuft, Scherben bleiben liegen. Klein: der Mann steht nach dem Taser gut eine Sekunde, bevor er umfällt |
| 29.12. | Klassentreffen | ja | fünf Handstellen zurück an den Bau-Chat (1:10 Klinke, 1:36 Weinglas, 3:47 Kragen, 6:08 Schrank schieben, 7:29 Kellertür) und Herzrasen; neue Dateien bis 28.12. abends, dann tauschen |
| 30.12. | Sie schläft doch neben dir, Frisch geflochten | ja | Bild bleibt (sechs Finger sind gewollt). Herzschlag deutlicher gemacht mit `film/herz_dazu.py`, Dateien @7afbc895d40814a34d5ff710cbaee7a130a1adf9 am 27.12. im selben Beitrag getauscht (neue Nummern 488408717, 488408830) |
| 31.12./1.1. | Leuchtturm | ja | Bild bleibt, Herzschlag hörbar gemacht, getauscht |
| 1.1. | Drei Personen, Fotoautomat | ja | Bild bleibt, Herzschlag hörbar gemacht, getauscht |
| 2./3.1. | Station vier | ja | Bild bleibt, Herzschlag hörbar gemacht, getauscht |
| 3.1. | Grab zwölf, Die Besichtigung | ja | Bild bleibt, Herzschlag hörbar gemacht, getauscht |
| 5.1. | Er hat meine Schuhe, Das vierte Date | ja | Bild bleibt, Herzschlag hörbar gemacht, getauscht |
| 6.1. | Wenn der Regen verstummt, Der Schacht | ja | Bild bleibt, Herzschlag hörbar gemacht, getauscht |
| 7.1. | Raunacht | ja | Bild bleibt, Herzschlag hörbar gemacht, getauscht |
| 8./9.1. | Kamera neun | ja | Bild bleibt, Herzschlag hörbar gemacht, getauscht (alle fünf Beiträge) |
| ungeplant | Standort | ja | neue Fassung nach Alis Liste, wartet auf sein Urteil |
| ungeplant | Zähl nach | ja | Bild bleibt, Herzschlag hörbar, neue Datei @77795ddec0cb0dc86dac7888d591e38ec6b9a7ee (ton-neu/menge.mp4) |
| ungeplant | Entweder oder | im Umbau | Hanas Fuß rutscht bei 39,5 bis 39,9 s, wird im Umbau behoben |
| Entwurf 4./5.1. | Mama-Film, neue Fassung @1825b677ae0617e0b6f8b87790f05cff7478a39e (mama.mp4, mama-teil1 bis 3.mp4) | ja | in Ordnung. Sprung, Handy, Sprung aufs Autodach und Feuer angesehen, kein Standbild, Schwarz nur 0,1 s vor Schrecks. Wartet auf Alis Ja, dann die fünf Entwürfe tauschen (Vorschaubilder Teil 2 und 3 neu wählen) und auf geplant |

**Bei jedem Film mitprüfen (27.12.):** Ist das Herzrasen auf dem Handy zu hören? Alle Filme vor dem 27.12., 15 Uhr nutzen vermutlich die alten, zu tiefen Herzschläge. Wo ein Film ohnehin neue Szenen bekommt, gleich auf `herzrasen_handy` / `herzschlag_handy` umstellen.
Ebenfalls mitprüfen: im Auto angeschnallt, Seile richtig gebunden, Spiegelbilder gehen mit.

**Fertige Filme ohne neue Bilder:** `film/herz_dazu.py` legt auf die alten, tiefen Herzschläge die handytauglichen drauf (Rezept aus `ton-neu/rezepte/`), Bild bleibt gleich. Danach `herzpruefe.py`, `schreckton.py pruefe` und Mitschrift.

**Weiter am 27.12. abends (Bild je Sekunde und Handstellen groß angesehen, überall blieb das Bild, nur der Herzschlag ist jetzt auf dem Handy hörbar, Dateien in Metricool getauscht und Größe bestätigt):**
- Leuchtturm Teil 1 bis 3 und ganz (31.12., 1.1.)
- Drei Personen im Aufzug, Fotoautomat (1.1.)
- Zimmer 9 Teil 1 bis 3 und ganz (2.1., 3.1.). Teil 1 hatte gar keinen Herzschlag, dort und am laufenden Wasserhahn ist er neu dazugekommen.
- Grab zwölf (3.1.)
- Klassentreffen Teil 1 bis 3 und ganz (29.12., 30.12.): fünf Szenen neu gebaut (Klinke, Weinglas, Kragen, Schrank, Kellertür), Herzschlag neu, getauscht.
- Die Besichtigung, Er hat meine Schuhe, Das vierte Date, Wenn der Regen verstummt, Der Schacht, Raunacht
- Kamera neun Teil 1 bis 3 und ganz (8.1., 9.1.)
- Zähl nach (ungeplant)

**Runde abgeschlossen am 27.12. abends.** Offen bleiben nur Filme, die gerade umgebaut werden (Mama, Entweder oder, Kopfüber).

Bei gekürzten Filmen passen die Zeiten im Tonrezept nicht mehr, vorher per Tonvergleich umrechnen (Aufzug: 5,454 s früher, Grab zwölf: 1,498 s früher). In `film/herz_dazu.py`: `ZIEL=16 DECKEL=-17` für laute Stellen, achte Zahl im Rezept = 1 für eine neue Stelle ohne alten Schlag.
