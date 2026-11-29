# Produktionsbericht und Qualitaetsbericht – test_d_beispielsatz

Lauf vom 2026-11-29 23:09:07, Git-Stand b1a98e2, Steuerung: studio/kern/kette.py (Auftrag 14: 21 Schritte).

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
| 7 | Raeumliche Stellprobe | E | bestanden mit Hinweisen | 0 | 1 | 0.0 | Plaetze, Seiten, Wege um Hindernisse (studio/kern/buehne.py) – vor jeder Animation |
| 8 | Bewegungen planen | D | bestanden | 0 | 0 | 0.0 | je Ereignis eine Bewegung mit Bild, Ort und Tiefe; Reaktionen als Annahme gekennzeichnet |
| 9 | Kamera planen | F | bestanden | 0 | 0 | 0.0 | je Beat ein bis zwei Einstellungen nach dem Inhalt |
| 10 | Umgebung und Licht planen | G | bestanden | 0 | 0 | 0.0 | Umgebungsereignisse des Textes als Effekte mit Zeitpunkt; Lichtstimmung des Schauplatzes |
| 11 | Audio planen | H | bestanden | 0 | 0 | 0.0 | Geraeusche der Ereignisse, Atmo je Ort, Stille, Spannungskurve der Musik |
| 12 | Alle Plaene kontrollieren | Q | bestanden | 0 | 0 | 0.0 | studio/kern/modell.pruefe + studio/kern/planpruefung3.py |
| 13 | Szenen animieren | D | bestanden | 0 | 0 | 2.3 | skripte/31_bauen.py (studio/bau3.py), Vermessung, Soll-Ist (studio/kern/sollist3.py), Korrektur in Runden |
| 14 | Audio erstellen und synchronisieren | H | bestanden mit Hinweisen | 0 | 1 | 21.2 | werkzeuge/tonmischung.py; qa/tonsync.py, qa/verstaendlichkeit.py, Lautheit, Sprache gegen Musik |
| 15 | Szenen rendern | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 16 | Video zusammensetzen | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 17 | Bild und Ton kontrollieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 18 | Fehler korrigieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 19 | Erneut rendern, falls erforderlich | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 20 | Endprodukt exportieren | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 21 | Produktionsbericht | Q | bestanden | 0 | 0 | 0.0 | studio/kern/protokoll.py, studio/kern/unterlagen.py |

## Befunde: 0 Fehler, 2 Hinweise

### Fehler

keine

### Hinweise

| Nr. | Schritt | Regel | Wo | Befund | Messwert | Grenze | Ursache | Status |
|---|---|---|---|---|---|---|---|---|
| B0001 | 7 | raum.planhinweis | szene sz01 | krampus: der Weg in e01 ist in der Zeit des Satzes nicht ganz zu schaffen – er endet bei x = 0.25, Tiefe 3.45; das Ziel bleibt vorgemerkt | – | – | – | offen |
| B0002 | 14 | ton.hoerpruefung_fehlt | – | kein Mensch hat Stimme, Musik und Geraeusche gehoert – Lautheit, Einsatz und Verstaendlichkeit sind gemessen, der Klang ist ungeprueft | – | – | – | offen |

## Was die einzelnen Schritte ergeben haben

### Schritt 1 – Geschichte eingeben (bestanden)

- datei: projekte/test_d_beispielsatz/geschichte.txt
- zeichen: 99
- woerter: 17

### Schritt 2 – Geschichte analysieren (bestanden)

- verfahren: grammatik/1 (spaCy 3.8.18, de_core_news_md)
- saetze: 2
- wesen: {'krampus': 'Krampus', 'kind': 'Kind'}
- ereignisse: 4
- orte: ['dorfstrasse_nacht']

### Schritt 3 – Ereignisse und Beziehungen verstehen (bestanden)

- nach_typ: {'auftritt': 1, 'wahrnehmung': 1, 'gefuehl': 1, 'bewegung': 1}
- verneint: []
- nur_beabsichtigt: []
- mit_richtung: ['e04']
- mit_bezug: ['e04']
- zeitbeziehungen: []

### Schritt 4 – Drehbuch erstellen (bestanden)

- stimme: vorhandene Stimme wiederverwendet (Sprechtext unveraendert)
- dauer_s: 8.628
- saetze: 2
- woerter_pro_min: 156.0
- saetze_mit_rollenstimme: 0
- zeitplan: Satzanfaenge der gemessenen Stimme
- hinweis: die Stimme entsteht hier, weil ihre Satzlaengen den Zeitplan aller Bewegungen bestimmen; angehoert hat sie niemand

### Schritt 5 – Szenen planen (bestanden)

- szenen: [{'id': 'sz01', 'ort': 'dorfstrasse_nacht', 'bild': [1, 259], 'saetze': 2, 'sekunden': 8.63}]
- dauer_s: 8.628

### Schritt 6 – Figuren auswaehlen (bestanden)

- figuren: {'krampus': {'art': 'monster', 'figur': 'Krampus', 'outfit': None, 'variante': 'augenringe_deutlich', 'name_im_text': None}, 'kind': {'art': 'hauptfigur', 'figur': 'Erzaehler', 'outfit': 'klassik', 'variante': None, 'name_im_text': 'Kind'}}
- szenen: {'sz01': ['kind', 'krampus']}

### Schritt 7 – Raeumliche Stellprobe (bestanden mit Hinweisen)

- stellprobe: {'sz01': {'kind': {'x': -0.6, 'tiefe': 0.0, 'blick': 1, 'sichtbar_ab': 1}, 'krampus': {'x': 2.6, 'tiefe': 3.45, 'blick': -1, 'sichtbar_ab': 1, 'verborgen_hinter': 'haus', 'seite': 'rechts'}}}

### Schritt 8 – Bewegungen planen (bestanden)

- bewegungen: 4
- nach_art: {'auftritt': 1, 'geste': 1, 'drehen': 1, 'rennen': 1}
- ausdruecke: 1
- blicke: 2
- hinweis: Bewegungen entstehen zusammen mit der Stellprobe (Schritt 7); hier ausgewertet

### Schritt 9 – Kamera planen (bestanden)

- einstellungen: 2
- groessen: {'halbtotale': 2}
- bewegungen: {'push_in': 1, 'verfolgung': 1}
- ziele: {'kind': 1, 'krampus': 1}
- mittlere_dauer_s: 4.32

### Schritt 10 – Umgebung und Licht planen (bestanden)

- szenen: {'sz01': {'ort': 'dorfstrasse_nacht', 'licht': 'nacht', 'wetter': None, 'effekte': []}}

### Schritt 11 – Audio planen (bestanden)

- geplante_toene: {'atmo': 1, 'auftritt': 1}
- musik_spannung: [[0.0, 0.5], [0.05, 0.5], [0.1, 0.5], [0.2, 0.85], [5.23, 0.85], [8.63, 0.85]]
- hinweis: Schritt-Toene kommen erst im Bau dazu: sie liegen auf den gemessenen Fussaufsaetzen

### Schritt 12 – Alle Plaene kontrollieren (bestanden)

- entscheidungen: 24
- herkunft: {'text': 9, 'vorgabe': 0, 'annahme': 1, 'stil': 0, 'regel': 14, 'korrektur': 0}
- modell: projekte/test_d_beispielsatz/ausgabe/film/modell.json

### Schritt 13 – Szenen animieren (bestanden)

- runden: [{'runde': 1, 'fehler': 0, 'hinweise': 0, 'regeln': []}]
- korrekturen: {}
- toene_nach_dem_bau: {'atmo': 1, 'auftritt': 1, 'stampfen': 6, 'schritt_lauf': 10}
- bauzeit_s: {'sz01': 1.6}
- pruefung: geometrisch an gemessenen Umrissen (jedes dritte Bild) – kein gerendertes Bild

### Schritt 14 – Audio erstellen und synchronisieren (bestanden mit Hinweisen)

- lautheit: {'lufs': -16.6, 'spitze_dbfs': -1.5, 'lra': 1.6}
- sprache_ueber_begleitung_db: 10.6
- tonsync: {'ereignisse': 17, 'ok': 17, 'schwach': 0, 'fehlt': 0, 'ueberlagert': 0, 'einsatz_median_s': -0.002, 'einsatz_max_s': 0.003}
- verstaendlichkeit: {'woerter': 17, 'in_der_mischung_erkannt': 17, 'in_der_rohen_stimme_erkannt': 17, 'anteil_mischung': 1.0, 'anteil_stimme': 1.0, 'verlust_durch_die_mischung': 0.0}
- runden: [{'runde': 1, 'fehler': 0, 'effekte_ohne_einsatz': [], 'effekt_db': {}}]
- tonplan: projekte/test_d_beispielsatz/ausgabe/film/tonplan.json
- datei: projekte/test_d_beispielsatz/ausgabe/film/ton.wav

### Schritt 21 – Produktionsbericht (bestanden)

- bericht: projekte/test_d_beispielsatz/ausgabe/film/produktionsbericht.md
- protokoll: projekte/test_d_beispielsatz/ausgabe/film/protokoll.json

## Entscheidungen nach Herkunft

text = steht in der Geschichte · regel = folgt aus dem Text oder der Buehne · annahme = der Text laesst es offen, die Regie hat zurueckhaltend entschieden · stil/vorgabe/korrektur wie benannt.

| Herkunft | Anzahl |
|---|---|
| annahme | 1 |
| korrektur | 0 |
| regel | 14 |
| stil | 0 |
| text | 9 |
| vorgabe | 0 |

### Annahmen im Einzelnen

| Pfad | Wert | Grund |
|---|---|---|
| figuren.kind.outfit | klassik | der Text beschreibt keine Kleidung; Outfit nach dem ersten Schauplatz |

## Abnahme

| Stufe | Stand |
|---|---|
| technisch (Datei, Bildfolge, Tonspur, Lautheit, Synchronitaet) | siehe Schritte 14–19 |
| geometrisch (gemessene Umrisse: Anschnitte, Ziel im Bild, Beruehrungen) | siehe Schritt 13 |
| visuell an gerenderten Bildern (Kontaktboegen aus dem fertigen Film) | Boegen liegen unter kontaktboegen/; gesichtet werden sie ausserhalb der Kette |
| menschlich (ansehen und anhoeren) | **ausstehend** – die Kette kann das nicht leisten und behauptet es nicht |

