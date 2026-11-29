# Produktionsbericht und Qualitaetsbericht – test_b_wetter

Lauf vom 2026-11-29 23:12:57, Git-Stand b1a98e2, Steuerung: studio/kern/kette.py (Auftrag 14: 21 Schritte).

**Gesamturteil der Kette: unvollstaendig**

Dieses Urteil ist aus den Zustaenden der 21 Schritte BERECHNET. „Technisch bestanden“ heisst: alle Schritte sind gelaufen und kein Fehler ist offen. Es heisst nicht, dass der Film gut ist – das kann nur ein Mensch am fertigen Video beurteilen.

Menschliche Abnahme: Sichtpruefung ausstehend, Hoerpruefung ausstehend.

## Die 21 Schritte

| Nr. | Schritt | System | Zustand | Fehler | Hinweise | Sekunden | Grund / Modul |
|---|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | A | bestanden | 0 | 0 | 0.0 | PROJEKT/geschichte.txt |
| 2 | Geschichte analysieren | A | bestanden | 0 | 0 | 2.2 | studio/kern/verstehen.py: Grammatikmodell (spaCy), Rueckfall Wortlisten, Schnittstelle fuer eine externe Analyse |
| 3 | Ereignisse und Beziehungen verstehen | A | bestanden | 0 | 0 | 0.0 | Ereignisliste (wer, was, wo, Richtung, Bezug, Verneinung, Absicht, Zeitfolge); Lueckenpruefung studio/kern/abdeckung.py |
| 4 | Drehbuch erstellen | B | bestanden | 0 | 0 | 0.0 | Sprechtext mit Rollen, Stimme (werkzeuge/stimme_piper.py), Zeitplan aus der gemessenen Stimme |
| 5 | Szenen planen | B | bestanden | 0 | 0 | 0.0 | studio/kern/inszenierung.py: Szenen aus den Orten des Textes, Beats aus den Saetzen |
| 6 | Figuren auswaehlen | C | bestanden | 0 | 0 | 0.0 | Besetzung aus der Figurenbibliothek, Fingerabdruecke aus dem Manifest |
| 7 | Raeumliche Stellprobe | E | bestanden | 0 | 0 | 0.0 | Plaetze, Seiten, Wege um Hindernisse (studio/kern/buehne.py) – vor jeder Animation |
| 8 | Bewegungen planen | D | bestanden mit Hinweisen | 0 | 1 | 0.0 | je Ereignis eine Bewegung mit Bild, Ort und Tiefe; Reaktionen als Annahme gekennzeichnet |
| 9 | Kamera planen | F | bestanden | 0 | 0 | 0.0 | je Beat ein bis zwei Einstellungen nach dem Inhalt |
| 10 | Umgebung und Licht planen | G | bestanden | 0 | 0 | 0.0 | Umgebungsereignisse des Textes als Effekte mit Zeitpunkt; Lichtstimmung des Schauplatzes |
| 11 | Audio planen | H | bestanden | 0 | 0 | 0.0 | Geraeusche der Ereignisse, Atmo je Ort, Stille, Spannungskurve der Musik |
| 12 | Alle Plaene kontrollieren | Q | bestanden mit Hinweisen | 0 | 2 | 0.0 | studio/kern/modell.pruefe + studio/kern/planpruefung3.py |
| 13 | Szenen animieren | D | bestanden | 0 | 0 | 1.8 | skripte/31_bauen.py (studio/bau3.py), Vermessung, Soll-Ist (studio/kern/sollist3.py), Korrektur in Runden |
| 14 | Audio erstellen und synchronisieren | H | bestanden mit Hinweisen | 0 | 2 | 130.2 | werkzeuge/tonmischung.py; qa/tonsync.py, qa/verstaendlichkeit.py, Lautheit, Sprache gegen Musik |
| 15 | Szenen rendern | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 16 | Video zusammensetzen | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 17 | Bild und Ton kontrollieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 18 | Fehler korrigieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 19 | Erneut rendern, falls erforderlich | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 20 | Endprodukt exportieren | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 21 | Produktionsbericht | Q | bestanden | 0 | 0 | 0.0 | studio/kern/protokoll.py, studio/kern/unterlagen.py |

## Befunde: 0 Fehler, 5 Hinweise

### Fehler

keine

### Hinweise

| Nr. | Schritt | Regel | Wo | Befund | Messwert | Grenze | Ursache | Status |
|---|---|---|---|---|---|---|---|---|
| B0001 | 8 | geschichte.annahme | satz s03 | szenen[sz02].bewegungen[m01].art = gehen: der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter | – | – | – | offen |
| B0002 | 12 | geschichte.zeitangabe | satz s03, szene sz02 | Zeit- oder Ursachenwort 'Später' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes | {'woerter': ['Später']} | – | – | offen |
| B0003 | 12 | geschichte.inhalt_ungenutzt | satz s03, szene sz02 | ohne Wirkung: dunkle („Später ging Lena durch die dunkle Gasse.“) | {'woerter': ['dunkle']} | – | – | offen |
| B0004 | 14 | ton.verstaendlichkeit | – | die Spracherkennung versteht in der Mischung 92 % der Woerter (rohe Stimme: 86 %); Abweichungen: [{'soll': 'stall', 'gehoert': 'stahl'}, {'soll': 'dichter', 'gehoert': 'dicht der'}, {'soll': 'grollte', 'gehoert': 'kräute'}] | {'anteil_mischung': 0.919, 'anteil_stimme': 0.865} | >= 95 % | seltene Woerter oder Aussprache der Stimme – nicht die Mischung | offen |
| B0005 | 14 | ton.hoerpruefung_fehlt | – | kein Mensch hat Stimme, Musik und Geraeusche gehoert – Lautheit, Einsatz und Verstaendlichkeit sind gemessen, der Klang ist ungeprueft | – | – | – | offen |

## Was die einzelnen Schritte ergeben haben

### Schritt 1 – Geschichte eingeben (bestanden)

- datei: projekte/test_b_wetter/geschichte.txt
- zeichen: 215
- woerter: 37

### Schritt 2 – Geschichte analysieren (bestanden)

- verfahren: grammatik/1 (spaCy 3.8.18, de_core_news_md)
- saetze: 4
- wesen: {'kind': 'Lena'}
- ereignisse: 6
- orte: ['gasse_nacht', 'winterhof_nacht']

### Schritt 3 – Ereignisse und Beziehungen verstehen (bestanden)

- nach_typ: {'haltung': 1, 'umgebung': 4, 'bewegung': 1}
- verneint: []
- nur_beabsichtigt: []
- mit_richtung: []
- mit_bezug: []
- zeitbeziehungen: []

### Schritt 4 – Drehbuch erstellen (bestanden)

- stimme: vorhandene Stimme wiederverwendet (Sprechtext unveraendert)
- dauer_s: 16.236
- saetze: 4
- woerter_pro_min: 156.9
- saetze_mit_rollenstimme: 0
- zeitplan: Satzanfaenge der gemessenen Stimme
- hinweis: die Stimme entsteht hier, weil ihre Satzlaengen den Zeitplan aller Bewegungen bestimmen; angehoert hat sie niemand

### Schritt 5 – Szenen planen (bestanden)

- szenen: [{'id': 'sz01', 'ort': 'winterhof_nacht', 'bild': [1, 230], 'saetze': 2, 'sekunden': 7.67}, {'id': 'sz02', 'ort': 'gasse_nacht', 'bild': [231, 487], 'saetze': 2, 'sekunden': 8.57}]
- dauer_s: 16.236

### Schritt 6 – Figuren auswaehlen (bestanden)

- figuren: {'kind': {'art': 'hauptfigur', 'figur': 'Erzaehler', 'outfit': 'klassik', 'variante': None, 'name_im_text': 'Lena'}}
- szenen: {'sz01': ['kind'], 'sz02': ['kind']}

### Schritt 7 – Raeumliche Stellprobe (bestanden)

- stellprobe: {'sz01': {'kind': {'x': -3.2, 'tiefe': 0.0, 'blick': 1, 'sichtbar_ab': 1}}, 'sz02': {'kind': {'x': -1.407, 'tiefe': 0.0, 'blick': 1, 'sichtbar_ab': 231}}}

### Schritt 8 – Bewegungen planen (bestanden mit Hinweisen)

- bewegungen: 1
- nach_art: {'gehen': 1}
- ausdruecke: 0
- blicke: 0
- hinweis: Bewegungen entstehen zusammen mit der Stellprobe (Schritt 7); hier ausgewertet

### Schritt 9 – Kamera planen (bestanden)

- einstellungen: 4
- groessen: {'totale': 4}
- bewegungen: {'push_in': 3, 'verfolgung': 1}
- ziele: {'kind': 1, 'ort': 3}
- mittlere_dauer_s: 4.06

### Schritt 10 – Umgebung und Licht planen (bestanden)

- szenen: {'sz01': {'ort': 'winterhof_nacht', 'licht': 'nacht', 'wetter': None, 'effekte': [{'art': 'wind', 'ereignis': 'e02'}, {'art': 'wetter_staerker', 'ereignis': 'e03'}]}, 'sz02': {'ort': 'gasse_nacht', 'licht': 'nacht', 'wetter': None, 'effekte': [{'art': 'nebel', 'ereignis': 'e05'}, {'art': 'ferngewitter', 'ereignis': 'e06'}]}}

### Schritt 11 – Audio planen (bestanden)

- geplante_toene: {'atmo': 2, 'wind_heulen': 1, 'donner_fern': 1}
- musik_spannung: [[0.0, 0.5], [0.05, 0.5], [7.67, 0.45], [16.24, 0.6]]
- hinweis: Schritt-Toene kommen erst im Bau dazu: sie liegen auf den gemessenen Fussaufsaetzen

### Schritt 12 – Alle Plaene kontrollieren (bestanden mit Hinweisen)

- entscheidungen: 28
- herkunft: {'text': 8, 'vorgabe': 0, 'annahme': 3, 'stil': 0, 'regel': 17, 'korrektur': 0}
- modell: projekte/test_b_wetter/ausgabe/film/modell.json

### Schritt 13 – Szenen animieren (bestanden)

- runden: [{'runde': 1, 'fehler': 0, 'hinweise': 0, 'regeln': []}]
- korrekturen: {}
- toene_nach_dem_bau: {'atmo': 2, 'wind_heulen': 1, 'schritt_weich': 4, 'donner_fern': 1}
- bauzeit_s: {'sz01': 0.4, 'sz02': 0.7}
- pruefung: geometrisch an gemessenen Umrissen (jedes dritte Bild) – kein gerendertes Bild

### Schritt 14 – Audio erstellen und synchronisieren (bestanden mit Hinweisen)

- lautheit: {'lufs': -16.6, 'spitze_dbfs': -1.5, 'lra': 2.1}
- sprache_ueber_begleitung_db: 15.2
- tonsync: {'ereignisse': 6, 'ok': 6, 'schwach': 0, 'fehlt': 0, 'ueberlagert': 0, 'einsatz_median_s': -0.005, 'einsatz_max_s': 0.11}
- verstaendlichkeit: {'woerter': 37, 'in_der_mischung_erkannt': 34, 'in_der_rohen_stimme_erkannt': 32, 'anteil_mischung': 0.919, 'anteil_stimme': 0.865, 'verlust_durch_die_mischung': 0.0}
- runden: [{'runde': 1, 'fehler': 0, 'effekte_ohne_einsatz': [], 'effekt_db': {}}]
- tonplan: projekte/test_b_wetter/ausgabe/film/tonplan.json
- datei: projekte/test_b_wetter/ausgabe/film/ton.wav

### Schritt 21 – Produktionsbericht (bestanden)

- bericht: projekte/test_b_wetter/ausgabe/film/produktionsbericht.md
- protokoll: projekte/test_b_wetter/ausgabe/film/protokoll.json

## Entscheidungen nach Herkunft

text = steht in der Geschichte · regel = folgt aus dem Text oder der Buehne · annahme = der Text laesst es offen, die Regie hat zurueckhaltend entschieden · stil/vorgabe/korrektur wie benannt.

| Herkunft | Anzahl |
|---|---|
| annahme | 3 |
| korrektur | 0 |
| regel | 17 |
| stil | 0 |
| text | 8 |
| vorgabe | 0 |

### Annahmen im Einzelnen

| Pfad | Wert | Grund |
|---|---|---|
| figuren.kind.outfit | klassik | der Text beschreibt keine Kleidung; Outfit nach dem ersten Schauplatz |
| szenen[sz02].bewegungen[m01].art | gehen | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |
| szenen[sz02].bewegungen[m01].richtung | rechts | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |

## Abnahme

| Stufe | Stand |
|---|---|
| technisch (Datei, Bildfolge, Tonspur, Lautheit, Synchronitaet) | siehe Schritte 14–19 |
| geometrisch (gemessene Umrisse: Anschnitte, Ziel im Bild, Beruehrungen) | siehe Schritt 13 |
| visuell an gerenderten Bildern (Kontaktboegen aus dem fertigen Film) | Boegen liegen unter kontaktboegen/; gesichtet werden sie ausserhalb der Kette |
| menschlich (ansehen und anhoeren) | **ausstehend** – die Kette kann das nicht leisten und behauptet es nicht |

