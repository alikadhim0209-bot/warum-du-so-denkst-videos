# Produktionsbericht und Qualitaetsbericht – test_a_rennen

Lauf vom 2026-11-29 23:03:00, Git-Stand b1a98e2, Steuerung: studio/kern/kette.py (Auftrag 14: 21 Schritte).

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
| 7 | Raeumliche Stellprobe | E | bestanden | 0 | 0 | 0.0 | Plaetze, Seiten, Wege um Hindernisse (studio/kern/buehne.py) – vor jeder Animation |
| 8 | Bewegungen planen | D | bestanden mit Hinweisen | 0 | 1 | 0.0 | je Ereignis eine Bewegung mit Bild, Ort und Tiefe; Reaktionen als Annahme gekennzeichnet |
| 9 | Kamera planen | F | bestanden | 0 | 0 | 0.0 | je Beat ein bis zwei Einstellungen nach dem Inhalt |
| 10 | Umgebung und Licht planen | G | bestanden | 0 | 0 | 0.0 | Umgebungsereignisse des Textes als Effekte mit Zeitpunkt; Lichtstimmung des Schauplatzes |
| 11 | Audio planen | H | bestanden | 0 | 0 | 0.0 | Geraeusche der Ereignisse, Atmo je Ort, Stille, Spannungskurve der Musik |
| 12 | Alle Plaene kontrollieren | Q | bestanden mit Hinweisen | 0 | 3 | 0.0 | studio/kern/modell.pruefe + studio/kern/planpruefung3.py |
| 13 | Szenen animieren | D | bestanden | 0 | 0 | 3.6 | skripte/31_bauen.py (studio/bau3.py), Vermessung, Soll-Ist (studio/kern/sollist3.py), Korrektur in Runden |
| 14 | Audio erstellen und synchronisieren | H | bestanden mit Hinweisen | 0 | 3 | 47.6 | werkzeuge/tonmischung.py; qa/tonsync.py, qa/verstaendlichkeit.py, Lautheit, Sprache gegen Musik |
| 15 | Szenen rendern | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 16 | Video zusammensetzen | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 17 | Bild und Ton kontrollieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 18 | Fehler korrigieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 19 | Erneut rendern, falls erforderlich | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 20 | Endprodukt exportieren | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 21 | Produktionsbericht | Q | bestanden | 0 | 0 | 0.0 | studio/kern/protokoll.py, studio/kern/unterlagen.py |

## Befunde: 0 Fehler, 7 Hinweise

### Fehler

keine

### Hinweise

| Nr. | Schritt | Regel | Wo | Befund | Messwert | Grenze | Ursache | Status |
|---|---|---|---|---|---|---|---|---|
| B0001 | 8 | geschichte.annahme | satz s01 | szenen[sz01].bewegungen[m01].art = gehen: der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter | – | – | – | offen |
| B0002 | 12 | geschichte.inhalt_ungenutzt | satz s01, szene sz01 | ohne Wirkung: abends, allein („Jonas ging abends allein die Dorfstraße entlang.“) | {'woerter': ['abends', 'allein']} | – | – | offen |
| B0003 | 12 | geschichte.zeitangabe | satz s02, szene sz01 | Zeit- oder Ursachenwort 'Plötzlich' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes | {'woerter': ['Plötzlich']} | – | – | offen |
| B0004 | 12 | geschichte.zeitangabe | satz s04, szene sz01 | Zeit- oder Ursachenwort 'Erst' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes | {'woerter': ['Erst']} | – | – | offen |
| B0005 | 14 | ton.sync | – | 1 Effekte heben sich nur schwach ab (3–6 dB): schritt_weich | {'anzahl': 1} | – | – | offen |
| B0006 | 14 | ton.verstaendlichkeit | – | die Spracherkennung versteht in der Mischung 93 % der Woerter (rohe Stimme: 96 %); Abweichungen: [{'soll': 'krampus', 'gehoert': 'krampoos'}, {'soll': 'laterne', 'gehoert': 'latene'}] | {'anteil_mischung': 0.929, 'anteil_stimme': 0.964} | >= 95 % | teils die Mischung | offen |
| B0007 | 14 | ton.hoerpruefung_fehlt | – | kein Mensch hat Stimme, Musik und Geraeusche gehoert – Lautheit, Einsatz und Verstaendlichkeit sind gemessen, der Klang ist ungeprueft | – | – | – | offen |

## Was die einzelnen Schritte ergeben haben

### Schritt 1 – Geschichte eingeben (bestanden)

- datei: projekte/test_a_rennen/geschichte.txt
- zeichen: 175
- woerter: 28

### Schritt 2 – Geschichte analysieren (bestanden)

- verfahren: grammatik/1 (spaCy 3.8.18, de_core_news_md)
- saetze: 4
- wesen: {'krampus': 'Krampus', 'kind': 'Jonas'}
- ereignisse: 6
- orte: ['dorfstrasse_nacht']

### Schritt 3 – Ereignisse und Beziehungen verstehen (bestanden)

- nach_typ: {'bewegung': 2, 'auftritt': 1, 'gefuehl': 2, 'haltung': 1}
- verneint: []
- nur_beabsichtigt: []
- mit_richtung: []
- mit_bezug: ['e04']
- zeitbeziehungen: []

### Schritt 4 – Drehbuch erstellen (bestanden)

- stimme: vorhandene Stimme wiederverwendet (Sprechtext unveraendert)
- dauer_s: 14.03
- saetze: 4
- woerter_pro_min: 140.7
- saetze_mit_rollenstimme: 0
- zeitplan: Satzanfaenge der gemessenen Stimme
- hinweis: die Stimme entsteht hier, weil ihre Satzlaengen den Zeitplan aller Bewegungen bestimmen; angehoert hat sie niemand

### Schritt 5 – Szenen planen (bestanden)

- szenen: [{'id': 'sz01', 'ort': 'dorfstrasse_nacht', 'bild': [1, 421], 'saetze': 4, 'sekunden': 14.03}]
- dauer_s: 14.03

### Schritt 6 – Figuren auswaehlen (bestanden)

- figuren: {'krampus': {'art': 'monster', 'figur': 'Krampus', 'outfit': None, 'variante': 'augenringe_deutlich', 'name_im_text': None}, 'kind': {'art': 'hauptfigur', 'figur': 'Erzaehler', 'outfit': 'klassik', 'variante': None, 'name_im_text': 'Jonas'}}
- szenen: {'sz01': ['kind', 'krampus']}

### Schritt 7 – Raeumliche Stellprobe (bestanden)

- stellprobe: {'sz01': {'kind': {'x': -0.064, 'tiefe': 0.0, 'blick': -1, 'sichtbar_ab': 1}, 'krampus': {'x': -5.65, 'tiefe': 0.45, 'blick': 1, 'sichtbar_ab': 123, 'seite': 'links'}}}

### Schritt 8 – Bewegungen planen (bestanden mit Hinweisen)

- bewegungen: 6
- nach_art: {'gehen': 1, 'auftritt': 1, 'geste': 2, 'drehen': 1, 'rennen': 1}
- ausdruecke: 2
- blicke: 1
- hinweis: Bewegungen entstehen zusammen mit der Stellprobe (Schritt 7); hier ausgewertet

### Schritt 9 – Kamera planen (bestanden)

- einstellungen: 4
- groessen: {'halbtotale': 2, 'nah': 1, 'totale': 1}
- bewegungen: {'statisch': 2, 'verfolgung': 2}
- ziele: {'beide': 1, 'kind': 3}
- mittlere_dauer_s: 3.51

### Schritt 10 – Umgebung und Licht planen (bestanden)

- szenen: {'sz01': {'ort': 'dorfstrasse_nacht', 'licht': 'nacht', 'wetter': None, 'effekte': []}}

### Schritt 11 – Audio planen (bestanden)

- geplante_toene: {'atmo': 1, 'auftritt': 1}
- musik_spannung: [[0.0, 0.5], [0.05, 0.5], [3.67, 0.5], [4.27, 0.85], [8.17, 0.85], [14.03, 0.85]]
- hinweis: Schritt-Toene kommen erst im Bau dazu: sie liegen auf den gemessenen Fussaufsaetzen

### Schritt 12 – Alle Plaene kontrollieren (bestanden mit Hinweisen)

- entscheidungen: 35
- herkunft: {'text': 11, 'vorgabe': 0, 'annahme': 3, 'stil': 0, 'regel': 21, 'korrektur': 0}
- modell: projekte/test_a_rennen/ausgabe/film/modell.json

### Schritt 13 – Szenen animieren (bestanden)

- runden: [{'runde': 1, 'fehler': 0, 'hinweise': 0, 'regeln': []}]
- korrekturen: {}
- toene_nach_dem_bau: {'atmo': 1, 'schritt_weich': 5, 'auftritt': 1, 'stampfen': 4, 'schritt_lauf': 6}
- bauzeit_s: {'sz01': 2.8}
- pruefung: geometrisch an gemessenen Umrissen (jedes dritte Bild) – kein gerendertes Bild

### Schritt 14 – Audio erstellen und synchronisieren (bestanden mit Hinweisen)

- lautheit: {'lufs': -16.6, 'spitze_dbfs': -1.5, 'lra': 1.1}
- sprache_ueber_begleitung_db: 12.4
- tonsync: {'ereignisse': 16, 'ok': 14, 'schwach': 1, 'fehlt': 0, 'ueberlagert': 1, 'einsatz_median_s': -0.002, 'einsatz_max_s': 0.005}
- verstaendlichkeit: {'woerter': 28, 'in_der_mischung_erkannt': 26, 'in_der_rohen_stimme_erkannt': 27, 'anteil_mischung': 0.929, 'anteil_stimme': 0.964, 'verlust_durch_die_mischung': 0.036}
- runden: [{'runde': 1, 'fehler': 0, 'effekte_ohne_einsatz': [], 'effekt_db': {}}]
- tonplan: projekte/test_a_rennen/ausgabe/film/tonplan.json
- datei: projekte/test_a_rennen/ausgabe/film/ton.wav

### Schritt 21 – Produktionsbericht (bestanden)

- bericht: projekte/test_a_rennen/ausgabe/film/produktionsbericht.md
- protokoll: projekte/test_a_rennen/ausgabe/film/protokoll.json

## Entscheidungen nach Herkunft

text = steht in der Geschichte · regel = folgt aus dem Text oder der Buehne · annahme = der Text laesst es offen, die Regie hat zurueckhaltend entschieden · stil/vorgabe/korrektur wie benannt.

| Herkunft | Anzahl |
|---|---|
| annahme | 3 |
| korrektur | 0 |
| regel | 21 |
| stil | 0 |
| text | 11 |
| vorgabe | 0 |

### Annahmen im Einzelnen

| Pfad | Wert | Grund |
|---|---|---|
| figuren.kind.outfit | klassik | der Text beschreibt keine Kleidung; Outfit nach dem ersten Schauplatz |
| szenen[sz01].bewegungen[m01].art | gehen | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |
| szenen[sz01].bewegungen[m01].richtung | links | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |

## Abnahme

| Stufe | Stand |
|---|---|
| technisch (Datei, Bildfolge, Tonspur, Lautheit, Synchronitaet) | siehe Schritte 14–19 |
| geometrisch (gemessene Umrisse: Anschnitte, Ziel im Bild, Beruehrungen) | siehe Schritt 13 |
| visuell an gerenderten Bildern (Kontaktboegen aus dem fertigen Film) | Boegen liegen unter kontaktboegen/; gesichtet werden sie ausserhalb der Kette |
| menschlich (ansehen und anhoeren) | **ausstehend** – die Kette kann das nicht leisten und behauptet es nicht |

