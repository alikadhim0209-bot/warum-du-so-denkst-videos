# Produktionsbericht und Qualitaetsbericht – test_kette

Lauf vom 2026-11-29 23:10:45, Git-Stand b1a98e2, Steuerung: studio/kern/kette.py (Auftrag 14: 21 Schritte).

**Gesamturteil der Kette: unvollstaendig**

Dieses Urteil ist aus den Zustaenden der 21 Schritte BERECHNET. „Technisch bestanden“ heisst: alle Schritte sind gelaufen und kein Fehler ist offen. Es heisst nicht, dass der Film gut ist – das kann nur ein Mensch am fertigen Video beurteilen.

Menschliche Abnahme: Sichtpruefung ausstehend, Hoerpruefung ausstehend.

## Die 21 Schritte

| Nr. | Schritt | System | Zustand | Fehler | Hinweise | Sekunden | Grund / Modul |
|---|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | A | bestanden | 0 | 0 | 0.0 | PROJEKT/geschichte.txt |
| 2 | Geschichte analysieren | A | bestanden | 0 | 0 | 2.1 | studio/kern/verstehen.py: Grammatikmodell (spaCy), Rueckfall Wortlisten, Schnittstelle fuer eine externe Analyse |
| 3 | Ereignisse und Beziehungen verstehen | A | bestanden | 0 | 0 | 0.0 | Ereignisliste (wer, was, wo, Richtung, Bezug, Verneinung, Absicht, Zeitfolge); Lueckenpruefung studio/kern/abdeckung.py |
| 4 | Drehbuch erstellen | B | bestanden | 0 | 0 | 0.0 | Sprechtext mit Rollen, Stimme (werkzeuge/stimme_piper.py), Zeitplan aus der gemessenen Stimme |
| 5 | Szenen planen | B | bestanden | 0 | 0 | 0.0 | studio/kern/inszenierung.py: Szenen aus den Orten des Textes, Beats aus den Saetzen |
| 6 | Figuren auswaehlen | C | bestanden | 0 | 0 | 0.0 | Besetzung aus der Figurenbibliothek, Fingerabdruecke aus dem Manifest |
| 7 | Raeumliche Stellprobe | E | bestanden mit Hinweisen | 0 | 2 | 0.0 | Plaetze, Seiten, Wege um Hindernisse (studio/kern/buehne.py) – vor jeder Animation |
| 8 | Bewegungen planen | D | bestanden mit Hinweisen | 0 | 3 | 0.0 | je Ereignis eine Bewegung mit Bild, Ort und Tiefe; Reaktionen als Annahme gekennzeichnet |
| 9 | Kamera planen | F | bestanden | 0 | 0 | 0.0 | je Beat ein bis zwei Einstellungen nach dem Inhalt |
| 10 | Umgebung und Licht planen | G | bestanden | 0 | 0 | 0.0 | Umgebungsereignisse des Textes als Effekte mit Zeitpunkt; Lichtstimmung des Schauplatzes |
| 11 | Audio planen | H | bestanden | 0 | 0 | 0.0 | Geraeusche der Ereignisse, Atmo je Ort, Stille, Spannungskurve der Musik |
| 12 | Alle Plaene kontrollieren | Q | bestanden mit Hinweisen | 0 | 2 | 0.0 | studio/kern/modell.pruefe + studio/kern/planpruefung3.py |
| 13 | Szenen animieren | D | bestanden | 0 | 0 | 2.9 | skripte/31_bauen.py (studio/bau3.py), Vermessung, Soll-Ist (studio/kern/sollist3.py), Korrektur in Runden |
| 14 | Audio erstellen und synchronisieren | H | bestanden mit Hinweisen | 0 | 3 | 100.1 | werkzeuge/tonmischung.py; qa/tonsync.py, qa/verstaendlichkeit.py, Lautheit, Sprache gegen Musik |
| 15 | Szenen rendern | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 16 | Video zusammensetzen | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 17 | Bild und Ton kontrollieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 18 | Fehler korrigieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 19 | Erneut rendern, falls erforderlich | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 20 | Endprodukt exportieren | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 21 | Produktionsbericht | Q | bestanden | 0 | 0 | 0.0 | studio/kern/protokoll.py, studio/kern/unterlagen.py |

## Befunde: 0 Fehler, 10 Hinweise

### Fehler

keine

### Hinweise

| Nr. | Schritt | Regel | Wo | Befund | Messwert | Grenze | Ursache | Status |
|---|---|---|---|---|---|---|---|---|
| B0001 | 7 | geschichte.annahme | satz s02 | szenen[sz01].stellprobe.krampus.seite = rechts: der Text nennt keine Seite; das Monster kommt von rechts (dorthin blickt die Hauptfigur) | – | – | – | offen |
| B0002 | 7 | geschichte.annahme | satz s04 | szenen[sz02].stellprobe.krampus.seite = rechts: der Text sagt nur 'etwas' (e06); als Schemen draussen am Fenster wird das Wesen der Geschichte gezeigt | – | – | – | offen |
| B0003 | 8 | geschichte.annahme | satz s01 | szenen[sz01].bewegungen[m01].art = gehen: der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter | – | – | – | offen |
| B0004 | 8 | geschichte.annahme | satz s02 | szenen[sz01].bewegungen[m02].art = auftritt: Auftritt von ausserhalb des Bildes | – | – | – | offen |
| B0005 | 8 | geschichte.annahme | satz s04 | szenen[sz02].bewegungen[m01].art = auftritt: Schemen tritt draussen vor das Fenster (der Text nennt nur 'etwas') | – | – | – | offen |
| B0006 | 12 | geschichte.zeitangabe | satz s02, szene sz01 | Zeit- oder Ursachenwort 'Da' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes | {'woerter': ['Da']} | – | – | offen |
| B0007 | 12 | geschichte.zeitangabe | satz s03, szene sz02 | Zeit- oder Ursachenwort 'Später' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes | {'woerter': ['Später']} | – | – | offen |
| B0008 | 14 | ton.sync | – | 1 Effekte heben sich nur schwach ab (3–6 dB): schritt_weich | {'anzahl': 1} | – | – | offen |
| B0009 | 14 | ton.verstaendlichkeit | – | die Spracherkennung versteht in der Mischung 92 % der Woerter (rohe Stimme: 88 %); Abweichungen: [{'soll': 'verschneiten hof', 'gehoert': 'verschneidenhof'}] | {'anteil_mischung': 0.923, 'anteil_stimme': 0.885} | >= 95 % | seltene Woerter oder Aussprache der Stimme – nicht die Mischung | offen |
| B0010 | 14 | ton.hoerpruefung_fehlt | – | kein Mensch hat Stimme, Musik und Geraeusche gehoert – Lautheit, Einsatz und Verstaendlichkeit sind gemessen, der Klang ist ungeprueft | – | – | – | offen |

## Was die einzelnen Schritte ergeben haben

### Schritt 1 – Geschichte eingeben (bestanden)

- datei: projekte/test_kette/geschichte.txt
- zeichen: 154
- woerter: 26

### Schritt 2 – Geschichte analysieren (bestanden)

- verfahren: grammatik/1 (spaCy 3.8.18, de_core_news_md)
- saetze: 4
- wesen: {'krampus': 'Krampus', 'kind': 'Mia'}
- ereignisse: 6
- orte: ['kinderzimmer_nacht', 'winterhof_nacht']

### Schritt 3 – Ereignisse und Beziehungen verstehen (bestanden)

- nach_typ: {'bewegung': 2, 'sprechen': 1, 'geraeusch': 2, 'haltung': 1}
- verneint: []
- nur_beabsichtigt: []
- mit_richtung: []
- mit_bezug: ['e02']
- zeitbeziehungen: []

### Schritt 4 – Drehbuch erstellen (bestanden)

- stimme: vorhandene Stimme wiederverwendet (Sprechtext unveraendert)
- dauer_s: 13.745
- saetze: 4
- woerter_pro_min: 133.8
- saetze_mit_rollenstimme: 0
- zeitplan: Satzanfaenge der gemessenen Stimme
- hinweis: die Stimme entsteht hier, weil ihre Satzlaengen den Zeitplan aller Bewegungen bestimmen; angehoert hat sie niemand

### Schritt 5 – Szenen planen (bestanden)

- szenen: [{'id': 'sz01', 'ort': 'winterhof_nacht', 'bild': [1, 224], 'saetze': 2, 'sekunden': 7.47}, {'id': 'sz02', 'ort': 'kinderzimmer_nacht', 'bild': [225, 412], 'saetze': 2, 'sekunden': 6.27}]
- dauer_s: 13.745

### Schritt 6 – Figuren auswaehlen (bestanden)

- figuren: {'krampus': {'art': 'monster', 'figur': 'Krampus', 'outfit': None, 'variante': 'augenringe_deutlich', 'name_im_text': None}, 'kind': {'art': 'hauptfigur', 'figur': 'Erzaehler', 'outfit': 'klassik', 'variante': None, 'name_im_text': 'Mia'}}
- szenen: {'sz01': ['kind', 'krampus'], 'sz02': ['kind', 'krampus']}

### Schritt 7 – Raeumliche Stellprobe (bestanden mit Hinweisen)

- stellprobe: {'sz01': {'kind': {'x': -1.686, 'tiefe': 0.0, 'blick': 1, 'sichtbar_ab': 1}, 'krampus': {'x': 3.303, 'tiefe': 0.45, 'blick': -1, 'sichtbar_ab': 105, 'seite': 'rechts'}}, 'sz02': {'kind': {'x': -0.81, 'tiefe': 0.0, 'blick': 1, 'z': 0.2, 'sichtbar_ab': 225, 'haltung': 'im_bett'}, 'krampus': {'x': 2.1, 'tiefe': 1.6, 'blick': -1, 'sichtbar_ab': 318, 'verborgen_hinter': 'wand', 'seite': 'rechts', 'schemen': True}}}

### Schritt 8 – Bewegungen planen (bestanden mit Hinweisen)

- bewegungen: 4
- nach_art: {'gehen': 1, 'auftritt': 2, 'geste': 1}
- ausdruecke: 2
- blicke: 2
- hinweis: Bewegungen entstehen zusammen mit der Stellprobe (Schritt 7); hier ausgewertet

### Schritt 9 – Kamera planen (bestanden)

- einstellungen: 5
- groessen: {'halbnah': 2, 'halbtotale': 1, 'totale': 2}
- bewegungen: {'push_in': 3, 'statisch': 1, 'verfolgung': 1}
- ziele: {'beide': 1, 'kind': 1, 'krampus': 1, 'ort': 2}
- mittlere_dauer_s: 2.75

### Schritt 10 – Umgebung und Licht planen (bestanden)

- szenen: {'sz01': {'ort': 'winterhof_nacht', 'licht': 'nacht', 'wetter': None, 'effekte': []}, 'sz02': {'ort': 'kinderzimmer_nacht', 'licht': 'innen_dunkel', 'wetter': None, 'effekte': []}}

### Schritt 11 – Audio planen (bestanden)

- geplante_toene: {'atmo': 2, 'auftritt': 1, 'bruellen': 1, 'stille': 1, 'klopfen': 1}
- musik_spannung: [[0.0, 0.5], [0.05, 0.5], [3.07, 0.5], [3.67, 0.85], [6.2, 1.0], [7.47, 0.45], [10.23, 0.45], [10.83, 0.85], [11.57, 0.3], [13.74, 0.6]]
- hinweis: Schritt-Toene kommen erst im Bau dazu: sie liegen auf den gemessenen Fussaufsaetzen

### Schritt 12 – Alle Plaene kontrollieren (bestanden mit Hinweisen)

- entscheidungen: 39
- herkunft: {'text': 7, 'vorgabe': 0, 'annahme': 10, 'stil': 0, 'regel': 22, 'korrektur': 0}
- modell: projekte/test_kette/ausgabe/film/modell.json

### Schritt 13 – Szenen animieren (bestanden)

- runden: [{'runde': 1, 'fehler': 0, 'hinweise': 0, 'regeln': []}]
- korrekturen: {}
- toene_nach_dem_bau: {'atmo': 2, 'schritt_weich': 4, 'auftritt': 1, 'stampfen': 4, 'bruellen': 1, 'stille': 1, 'klopfen': 1}
- bauzeit_s: {'sz01': 1.4, 'sz02': 0.8}
- pruefung: geometrisch an gemessenen Umrissen (jedes dritte Bild) – kein gerendertes Bild

### Schritt 14 – Audio erstellen und synchronisieren (bestanden mit Hinweisen)

- lautheit: {'lufs': -16.6, 'spitze_dbfs': -1.5, 'lra': 2.8}
- sprache_ueber_begleitung_db: 13.1
- tonsync: {'ereignisse': 11, 'ok': 8, 'schwach': 1, 'fehlt': 0, 'ueberlagert': 2, 'einsatz_median_s': -0.0025, 'einsatz_max_s': 0.002}
- verstaendlichkeit: {'woerter': 26, 'in_der_mischung_erkannt': 24, 'in_der_rohen_stimme_erkannt': 23, 'anteil_mischung': 0.923, 'anteil_stimme': 0.885, 'verlust_durch_die_mischung': 0.0}
- runden: [{'runde': 1, 'fehler': 0, 'effekte_ohne_einsatz': [], 'effekt_db': {}}]
- tonplan: projekte/test_kette/ausgabe/film/tonplan.json
- datei: projekte/test_kette/ausgabe/film/ton.wav

### Schritt 21 – Produktionsbericht (bestanden)

- bericht: projekte/test_kette/ausgabe/film/produktionsbericht.md
- protokoll: projekte/test_kette/ausgabe/film/protokoll.json

## Entscheidungen nach Herkunft

text = steht in der Geschichte · regel = folgt aus dem Text oder der Buehne · annahme = der Text laesst es offen, die Regie hat zurueckhaltend entschieden · stil/vorgabe/korrektur wie benannt.

| Herkunft | Anzahl |
|---|---|
| annahme | 10 |
| korrektur | 0 |
| regel | 22 |
| stil | 0 |
| text | 7 |
| vorgabe | 0 |

### Annahmen im Einzelnen

| Pfad | Wert | Grund |
|---|---|---|
| figuren.kind.outfit | klassik | der Text beschreibt keine Kleidung; Outfit nach dem ersten Schauplatz |
| szenen[sz01].bewegungen[m01].art | gehen | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |
| szenen[sz01].bewegungen[m01].richtung | rechts | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |
| szenen[sz01].stellprobe.krampus.seite | rechts | der Text nennt keine Seite; das Monster kommt von rechts (dorthin blickt die Hauptfigur) |
| szenen[sz01].bewegungen[m02].art | auftritt | Auftritt von ausserhalb des Bildes |
| szenen[sz01].bewegungen[m02].richtung | links | Auftritt von ausserhalb des Bildes |
| szenen[sz02].ausdruecke[a01].ausdruck | entsetzt | Reaktion der Hauptfigur auf das Geraeusch (klopfen) – der Text nennt keine |
| szenen[sz02].stellprobe.krampus.seite | rechts | der Text sagt nur 'etwas' (e06); als Schemen draussen am Fenster wird das Wesen der Geschichte gezeigt |
| szenen[sz02].bewegungen[m01].art | auftritt | Schemen tritt draussen vor das Fenster (der Text nennt nur 'etwas') |
| szenen[sz02].bewegungen[m01].richtung | links | Schemen tritt draussen vor das Fenster (der Text nennt nur 'etwas') |

## Abnahme

| Stufe | Stand |
|---|---|
| technisch (Datei, Bildfolge, Tonspur, Lautheit, Synchronitaet) | siehe Schritte 14–19 |
| geometrisch (gemessene Umrisse: Anschnitte, Ziel im Bild, Beruehrungen) | siehe Schritt 13 |
| visuell an gerenderten Bildern (Kontaktboegen aus dem fertigen Film) | Boegen liegen unter kontaktboegen/; gesichtet werden sie ausserhalb der Kette |
| menschlich (ansehen und anhoeren) | **ausstehend** – die Kette kann das nicht leisten und behauptet es nicht |

