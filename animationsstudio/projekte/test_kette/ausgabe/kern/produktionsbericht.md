# Produktionsbericht – test_kette

Lauf vom 2026-11-29 20:23:12 auf dem Stand `d5cd5ff` · studio/kern (Auftrag 13, Arbeitspaket 1 – Entwicklungsbereich)

**Gesamturteil: nicht bestanden** – 1 Fehler, 12 Hinweise.

Das Urteil ist aus den Zustaenden der Schritte berechnet. Gerendert wurde nichts; Bild und Ton hat kein Mensch geprueft.

## Schritte

| Nr | Schritt | System | Stand des Moduls | Zustand in diesem Lauf | Fehler | Hinweise | s |
|---|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | A | vorhanden | **bestanden** | 0 | 0 | 0.0 |
| 2 | Geschichte analysieren | A | teilweise | **nicht bestanden** | 1 | 5 | 0.0 |
| 3 | Inhalt und Szenen strukturieren | A | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 4 | Drehbuch erstellen | B | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 5 | Figuren auswaehlen | C | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 6 | Figurenpositionen planen | E | fehlt | **nicht vorhanden** | 0 | 0 | 0.0 |
| 7 | Bewegungen planen | D | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 8 | Kamera planen | F | teilweise | **bestanden mit Hinweisen** | 0 | 1 | 0.0 |
| 9 | Umgebung und Licht planen | G | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 10 | Audio planen | H | teilweise | **bestanden** | 0 | 0 | 0.0 |
| 11 | Alle Szenen auf Fehler pruefen | Q | vorhanden | **bestanden** | 0 | 0 | 0.0 |
| 12 | Animation erstellen | D | teilweise | **bestanden mit Hinweisen** | 0 | 6 | 40.2 |
| 13 | Audio erstellen und synchronisieren | H | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 14 | Video rendern | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 15 | Video analysieren | I | vorhanden | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 16 | Fehler korrigieren | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 17 | Erneut pruefen | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 18 | Endabnahme | Q | teilweise | **nicht ausgefuehrt** – kann bisher nur die alte Kette (skripte/13_geschichte_zu_video.py); Anbindung an die Steuerung ist Arbeitspaket 6 | 0 | 0 | 0.0 |
| 19 | Export | I | vorhanden | **gesperrt** – Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers | 0 | 0 | 0.0 |
| 20 | Produktionsbericht | Q | vorhanden | **bestanden** | 0 | 0 | 0.0 |

## Befunde

### Fehler (1)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0002 | 2 | A Geschichte und Drehbuch | `geschichte.richtung` | sz01 · s02 | Richtungsangabe 'heran' hat keine Entscheidung ausgeloest („Da stampfte der Krampus heran und brüllte.“) – die Richtung von krampus:bewegen ist eine Annahme |  |

### Hinweise (12)

| Kennung | Schritt | System | Regel | Wo | Befund | Ursache |
|---|---|---|---|---|---|---|
| B0001 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz01 · s01 | ohne Wirkung: langsam, verschneiten („Mia ging langsam über den verschneiten Hof.“) |  |
| B0003 | 2 | A Geschichte und Drehbuch | `geschichte.zeitangabe` | sz01 · s02 | Zeit- oder Ursachenwort 'Da' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes |  |
| B0004 | 2 | A Geschichte und Drehbuch | `geschichte.zeitangabe` | sz02 · s03 | Zeit- oder Ursachenwort 'Später' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes |  |
| B0005 | 2 | A Geschichte und Drehbuch | `geschichte.inhalt_ungenutzt` | sz02 · s03 | ohne Wirkung: lag („Später lag Mia in ihrem Zimmer im Bett.“) |  |
| B0006 | 2 | A Geschichte und Drehbuch | `geschichte.satz_ohne_wirkung` | sz02 · s03 | der Satz loest ausser Sprechtext und Einstellung nichts aus: „Später lag Mia in ihrem Zimmer im Bett.“ |  |
| B0007 | 8 | F Kamera und Film | `kamera.umgebungssatz` | sz02 · s04 · E2 | Einstellung 2 (halbnah auf kind): der Satz „Etwas klopfte ans Fenster.“ loest fuer keine Figur etwas aus – beschreibt er die Umgebung, zeigt die Kamera sie nicht | studio/planung._groesse(): ohne Aktion gilt die Grundregel 'halbnah' |
| B0008 | 12 | F Kamera und Film | `bild.kopfumriss_auftritt` | sz01 · krampus · 4.43–4.53 s | kopfumriss_auftritt (bilder 3, teil Horn_L, ueberstand_px 20.3) |  |
| B0009 | 12 | D Animation | `bild.tempo` | sz01 · krampus · 4.6–4.67 s | tempo (bilder 2) |  |
| B0010 | 12 | F Kamera und Film | `bild.kopfumriss_auftritt` | sz01 · krampus · 6.77–7.27 s | kopfumriss_auftritt (bilder 15, teil Horn_R, ueberstand_px 13.0) |  |
| B0011 | 12 | D Animation | `bewegung.richtung` | sz01 · s01 · kind · 0.0–3.47 s | kind: gehen (Bewegung m01, 3.5 s): entschieden war 'rechts', gebaut wurde 'links' – die Richtung war eine Annahme; die Regie hat sie geaendert, ohne es zu protokollieren | studio/regie.baue_szene(): 'kein Platz Richtung Monster: andersherum gehen' |
| B0012 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Bildaufbau (Gesichter frei von Schrift): RG_Erzaehler: Fuesse bei 88 % der Bildhoehe (rund 105 Bilder, z. B. Bild 105) – in der Totale sollen sie ueber dem Untertitelband stehen (hoechstens 78 %) |  |
| B0013 | 12 | C Figuren und Monster | `szene.warnung` | sz01 | Bildaufbau (Gesichter frei von Schrift): RG_Krampus: Fuesse bei 97 % der Bildhoehe (rund 103 Bilder, z. B. Bild 119) – in der Totale sollen sie ueber dem Untertitelband stehen (hoechstens 78 %) |  |

## Entscheidungen

29 gueltige Entscheidungen: 10 text, 6 annahme, 4 stil, 8 regel, 1 korrektur.

**Annahmen** – das stand nicht im Text, das Studio hat einen Standard gewaehlt:

| Feld | Wert | Modul | Grund |
|---|---|---|---|
| `figuren.kind.outfit` | klassik | geschichte | Tabelle Outfit je Ort (erster Ort der Geschichte) |
| `figuren.krampus.variante` | augenringe_deutlich | geschichte | in studio/geschichte.py fest eingetragen |
| `szenen[sz01].umgebung.lebendig` | voll | produktion | Stufe der Umgebungsbewegung: Drehbuch (geschichte.py traegt immer 'voll' ein) |
| `szenen[sz01].bewegungen[m01].richtung` | rechts | geschichte | studio/geschichte.py liest keine Richtung aus dem Text: Gehen immer nach rechts, Rennen nach links, sobald ein Monster da ist, Monster bewegen sich immer nach links |
| `szenen[sz01].bewegungen[m03].richtung` | links | geschichte | studio/geschichte.py liest keine Richtung aus dem Text: Gehen immer nach rechts, Rennen nach links, sobald ein Monster da ist, Monster bewegen sich immer nach links |
| `szenen[sz02].umgebung.lebendig` | voll | produktion | Stufe der Umgebungsbewegung: Drehbuch (geschichte.py traegt immer 'voll' ein) |

## Textabdeckung

12 von 15 Inhaltswoertern haben eine Entscheidung ausgeloest (80%). Anteil der Inhaltswoerter, die irgendeine Entscheidung ausgeloest haben – eine Untergrenze fuer Auslassungen, kein Mass fuer Verstaendnis.

| Satz | Text | ohne Wirkung |
|---|---|---|
| s01 | Mia ging langsam über den verschneiten Hof. | langsam, verschneiten |
| s02 | Da stampfte der Krampus heran und brüllte. | – |
| s03 | Später lag Mia in ihrem Zimmer im Bett. | lag |
| s04 | Etwas klopfte ans Fenster. | – |

## Soll und Ist der Fortbewegungen

| Szene | Bewegung | Figur | Art | Richtung Soll | Richtung Ist | Weg gebaut | natuerlicher Weg | frei bis Buehnenrand |
|---|---|---|---|---|---|---|---|---|
| sz01 | m01 | kind | gehen | rechts | links | 1.09 m | 1.0859 m | 3.14 m |
| sz01 | m03 | krampus | bewegen | links | links | 1.00 m | 1.0 m | 2.60 m |

## Nicht geprueft

- Kein Bild wurde gerendert: alle Aussagen ueber das Bild stammen aus der Vermessung der gebauten Szene, nicht aus Bildpunkten.
- Der Ton wurde nicht gemischt; die Stimme hat niemand angehoert.
- Ob der Film die Geschichte verstaendlich erzaehlt und gut aussieht, kann nur ein Mensch am fertigen Video beurteilen (Sichtpruefung: ausstehend, Hoerpruefung: ausstehend).
