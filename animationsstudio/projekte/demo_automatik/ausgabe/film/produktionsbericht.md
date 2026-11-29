# Produktionsbericht und Qualitaetsbericht – demo_automatik

Lauf vom 2026-11-29 23:09:33, Git-Stand b1a98e2, Steuerung: studio/kern/kette.py (Auftrag 14: 21 Schritte).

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
| 8 | Bewegungen planen | D | bestanden mit Hinweisen | 0 | 2 | 0.0 | je Ereignis eine Bewegung mit Bild, Ort und Tiefe; Reaktionen als Annahme gekennzeichnet |
| 9 | Kamera planen | F | bestanden | 0 | 0 | 0.0 | je Beat ein bis zwei Einstellungen nach dem Inhalt |
| 10 | Umgebung und Licht planen | G | bestanden | 0 | 0 | 0.0 | Umgebungsereignisse des Textes als Effekte mit Zeitpunkt; Lichtstimmung des Schauplatzes |
| 11 | Audio planen | H | bestanden | 0 | 0 | 0.0 | Geraeusche der Ereignisse, Atmo je Ort, Stille, Spannungskurve der Musik |
| 12 | Alle Plaene kontrollieren | Q | bestanden mit Hinweisen | 0 | 7 | 0.0 | studio/kern/modell.pruefe + studio/kern/planpruefung3.py |
| 13 | Szenen animieren | D | bestanden | 0 | 0 | 6.5 | skripte/31_bauen.py (studio/bau3.py), Vermessung, Soll-Ist (studio/kern/sollist3.py), Korrektur in Runden |
| 14 | Audio erstellen und synchronisieren | H | bestanden mit Hinweisen | 0 | 3 | 63.2 | werkzeuge/tonmischung.py; qa/tonsync.py, qa/verstaendlichkeit.py, Lautheit, Sprache gegen Musik |
| 15 | Szenen rendern | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 16 | Video zusammensetzen | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 17 | Bild und Ton kontrollieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 18 | Fehler korrigieren | Q | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 19 | Erneut rendern, falls erforderlich | I | nicht ausgefuehrt | 0 | 0 | 0.0 | dieser Lauf endet nach Schritt 14 |
| 20 | Endprodukt exportieren | I | gesperrt | 0 | 0 | 0.0 | Produktionssperre: Rendern und Export brauchen die Freigabe des Nutzers |
| 21 | Produktionsbericht | Q | bestanden | 0 | 0 | 0.0 | studio/kern/protokoll.py, studio/kern/unterlagen.py |

## Befunde: 0 Fehler, 14 Hinweise

### Fehler

keine

### Hinweise

| Nr. | Schritt | Regel | Wo | Befund | Messwert | Grenze | Ursache | Status |
|---|---|---|---|---|---|---|---|---|
| B0001 | 7 | geschichte.annahme | satz s02 | szenen[sz01].stellprobe.mittagsfrau.seite = rechts: der Text nennt keine Seite; das Monster kommt von rechts (dorthin blickt die Hauptfigur) | – | – | – | offen |
| B0002 | 7 | geschichte.annahme | satz s11 | szenen[sz03].stellprobe.nachtkrapp.seite = rechts: der Text nennt keine Seite; das Monster kommt von rechts (dorthin blickt die Hauptfigur) | – | – | – | offen |
| B0003 | 8 | geschichte.annahme | satz s01 | szenen[sz01].bewegungen[m01].art = gehen: der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter | – | – | – | offen |
| B0004 | 8 | geschichte.annahme | satz s07 | szenen[sz02].bewegungen[m01].art = auftritt: Auftritt von ausserhalb des Bildes | – | – | – | offen |
| B0005 | 12 | geschichte.inhalt_ungenutzt | satz s01, szene sz01 | ohne Wirkung: heißer, allein („Es war ein heißer Mittag, und Mia lief allein durch das Kornfeld.“) | {'woerter': ['heißer', 'allein']} | – | – | offen |
| B0006 | 12 | geschichte.ortsangabe | satz s02, szene sz01 | Ortsangabe „in Weiß“ hat keine Entscheidung ausgeloest („Plötzlich stand eine Frau in Weiß zwischen den Ähren – die Mittagsfrau.“) | {'woerter': ['in Weiß']} | – | – | offen |
| B0007 | 12 | geschichte.zeitangabe | satz s02, szene sz01 | Zeit- oder Ursachenwort 'Plötzlich' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes | {'woerter': ['Plötzlich']} | – | – | offen |
| B0008 | 12 | geschichte.ortsangabe | satz s05, szene sz02 | Ortsangabe „In der Nacht“ hat keine Entscheidung ausgeloest („In der Nacht schneite es auf dem Hof.“) | {'woerter': ['In der Nacht']} | – | – | offen |
| B0009 | 12 | geschichte.ortsangabe | satz s06, szene sz02 | Ortsangabe „im Dunkeln“ hat keine Entscheidung ausgeloest („Ketten rasselten im Dunkeln.“) | {'woerter': ['im Dunkeln']} | – | – | offen |
| B0010 | 12 | geschichte.zeitangabe | satz s09, szene sz03 | Zeit- oder Ursachenwort 'Später' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes | {'woerter': ['Später']} | – | – | offen |
| B0011 | 12 | geschichte.inhalt_ungenutzt | satz s11, szene sz03 | ohne Wirkung: riesiger („Ein riesiger Rabe sah herein – der Nachtkrapp.“) | {'woerter': ['riesiger']} | – | – | offen |
| B0012 | 14 | ton.sync | – | 2 Effekte heben sich nur schwach ab (3–6 dB): schritt_weich | {'anzahl': 2} | – | – | offen |
| B0013 | 14 | ton.verstaendlichkeit | – | die Spracherkennung versteht in der Mischung 89 % der Woerter (rohe Stimme: 91 %); Abweichungen: [{'soll': 'ähren', 'gehoert': 'ehren'}, {'soll': 'schneite', 'gehoert': 'schneide'}, {'soll': 'rasselten', 'gehoert': 'raffelten'}, {'soll': 'krampus', 'gehoert': 'krampoß'}] | {'anteil_mischung': 0.89, 'anteil_stimme': 0.912} | >= 95 % | seltene Woerter oder Aussprache der Stimme – nicht die Mischung | offen |
| B0014 | 14 | ton.hoerpruefung_fehlt | – | kein Mensch hat Stimme, Musik und Geraeusche gehoert – Lautheit, Einsatz und Verstaendlichkeit sind gemessen, der Klang ist ungeprueft | – | – | – | offen |

## Was die einzelnen Schritte ergeben haben

### Schritt 1 – Geschichte eingeben (bestanden)

- datei: projekte/demo_automatik/geschichte.txt
- zeichen: 530
- woerter: 93

### Schritt 2 – Geschichte analysieren (bestanden)

- verfahren: grammatik/1 (spaCy 3.8.18, de_core_news_md)
- saetze: 12
- wesen: {'mittagsfrau': 'Mittagsfrau', 'krampus': 'Krampus', 'nachtkrapp': 'Nachtkrapp', 'kind': 'Mia'}
- ereignisse: 20
- orte: ['dorfstrasse_nacht', 'kinderzimmer_nacht', 'kornfeld_mittag', 'winterhof_nacht']

### Schritt 3 – Ereignisse und Beziehungen verstehen (bestanden)

- nach_typ: {'zustand': 1, 'bewegung': 4, 'haltung': 5, 'geste': 1, 'gefuehl': 3, 'umgebung': 1, 'geraeusch': 3, 'sprechen': 1, 'wahrnehmung': 1}
- verneint: []
- nur_beabsichtigt: []
- mit_richtung: []
- mit_bezug: ['e07']
- zeitbeziehungen: []

### Schritt 4 – Drehbuch erstellen (bestanden)

- stimme: vorhandene Stimme wiederverwendet (Sprechtext unveraendert)
- dauer_s: 41.026
- saetze: 12
- woerter_pro_min: 140.2
- saetze_mit_rollenstimme: 0
- zeitplan: Satzanfaenge der gemessenen Stimme
- hinweis: die Stimme entsteht hier, weil ihre Satzlaengen den Zeitplan aller Bewegungen bestimmen; angehoert hat sie niemand

### Schritt 5 – Szenen planen (bestanden)

- szenen: [{'id': 'sz01', 'ort': 'kornfeld_mittag', 'bild': [1, 466], 'saetze': 4, 'sekunden': 15.53}, {'id': 'sz02', 'ort': 'winterhof_nacht', 'bild': [467, 854], 'saetze': 4, 'sekunden': 12.93}, {'id': 'sz03', 'ort': 'kinderzimmer_nacht', 'bild': [855, 1231], 'saetze': 4, 'sekunden': 12.57}]
- dauer_s: 41.026

### Schritt 6 – Figuren auswaehlen (bestanden)

- figuren: {'mittagsfrau': {'art': 'monster', 'figur': 'Mittagsfrau', 'outfit': None, 'variante': None, 'name_im_text': None}, 'krampus': {'art': 'monster', 'figur': 'Krampus', 'outfit': None, 'variante': 'augenringe_deutlich', 'name_im_text': None}, 'nachtkrapp': {'art': 'monster', 'figur': 'Nachtkrapp', 'outfit': None, 'variante': None, 'name_im_text': None}, 'kind': {'art': 'hauptfigur', 'figur': 'Erzaehler', 'outfit': 'kappe', 'variante': None, 'name_im_text': 'Mia'}}
- szenen: {'sz01': ['kind', 'mittagsfrau'], 'sz02': ['kind', 'krampus'], 'sz03': ['kind', 'nachtkrapp']}

### Schritt 7 – Raeumliche Stellprobe (bestanden mit Hinweisen)

- stellprobe: {'sz01': {'kind': {'x': -2.229, 'tiefe': 0.0, 'blick': 1, 'sichtbar_ab': 1}, 'mittagsfrau': {'x': 1.7, 'tiefe': 0.8, 'blick': -1, 'sichtbar_ab': 155, 'seite': 'rechts'}}, 'sz02': {'kind': {'x': -0.84, 'tiefe': 0.0, 'blick': 1, 'sichtbar_ab': 467}, 'krampus': {'x': 3.21, 'tiefe': 0.45, 'blick': -1, 'sichtbar_ab': 618, 'seite': 'rechts'}}, 'sz03': {'kind': {'x': -0.81, 'tiefe': 0.0, 'blick': 1, 'z': 0.2, 'sichtbar_ab': 855, 'haltung': 'im_bett'}, 'nachtkrapp': {'x': 2.1, 'tiefe': 1.6, 'blick': -1, 'sichtbar_ab': 1017, 'verborgen_hinter': 'wand', 'seite': 'rechts'}}}

### Schritt 8 – Bewegungen planen (bestanden mit Hinweisen)

- bewegungen: 13
- nach_art: {'gehen': 1, 'auftritt': 3, 'geste': 6, 'drehen': 1, 'rennen': 1, 'rueckwaerts': 1}
- ausdruecke: 7
- blicke: 5
- hinweis: Bewegungen entstehen zusammen mit der Stellprobe (Schritt 7); hier ausgewertet

### Schritt 9 – Kamera planen (bestanden)

- einstellungen: 13
- groessen: {'halbnah': 4, 'halbtotale': 4, 'nah': 2, 'totale': 3}
- bewegungen: {'push_in': 7, 'statisch': 4, 'verfolgung': 2}
- ziele: {'beide': 2, 'kind': 4, 'krampus': 1, 'mittagsfrau': 2, 'ort': 4}
- mittlere_dauer_s: 3.16

### Schritt 10 – Umgebung und Licht planen (bestanden)

- szenen: {'sz01': {'ort': 'kornfeld_mittag', 'licht': 'tag', 'wetter': None, 'effekte': []}, 'sz02': {'ort': 'winterhof_nacht', 'licht': 'nacht', 'wetter': None, 'effekte': []}, 'sz03': {'ort': 'kinderzimmer_nacht', 'licht': 'innen_dunkel', 'wetter': None, 'effekte': []}}

### Schritt 11 – Audio planen (bestanden)

- geplante_toene: {'atmo': 3, 'auftritt': 3, 'kette': 1, 'bruellen': 1, 'stille': 1, 'klopfen': 1}
- musik_spannung: [[0.0, 0.5], [0.05, 0.5], [4.73, 0.5], [5.33, 0.85], [9.77, 1.0], [10.8, 1.0], [13.3, 1.0], [15.53, 0.45], [20.17, 0.45], [20.77, 0.85], [23.13, 1.0], [28.47, 0.45], [31.4, 0.3], [33.47, 0.45], [34.07, 0.85], [41.03, 0.6]]
- hinweis: Schritt-Toene kommen erst im Bau dazu: sie liegen auf den gemessenen Fussaufsaetzen

### Schritt 12 – Alle Plaene kontrollieren (bestanden mit Hinweisen)

- entscheidungen: 93
- herkunft: {'text': 25, 'vorgabe': 0, 'annahme': 9, 'stil': 0, 'regel': 59, 'korrektur': 0}
- modell: projekte/demo_automatik/ausgabe/film/modell.json

### Schritt 13 – Szenen animieren (bestanden)

- runden: [{'runde': 1, 'fehler': 0, 'hinweise': 0, 'regeln': []}]
- korrekturen: {}
- toene_nach_dem_bau: {'atmo': 3, 'schritt_weich': 12, 'auftritt': 3, 'schritt_lauf': 6, 'kette': 1, 'stampfen': 4, 'bruellen': 1, 'stille': 1, 'klopfen': 1}
- bauzeit_s: {'sz01': 3.2, 'sz02': 1.4, 'sz03': 1.2}
- pruefung: geometrisch an gemessenen Umrissen (jedes dritte Bild) – kein gerendertes Bild

### Schritt 14 – Audio erstellen und synchronisieren (bestanden mit Hinweisen)

- lautheit: {'lufs': -16.6, 'spitze_dbfs': -1.5, 'lra': 2.1}
- sprache_ueber_begleitung_db: 13.6
- tonsync: {'ereignisse': 28, 'ok': 24, 'schwach': 2, 'fehlt': 0, 'ueberlagert': 2, 'einsatz_median_s': -0.002, 'einsatz_max_s': 0.065}
- verstaendlichkeit: {'woerter': 91, 'in_der_mischung_erkannt': 81, 'in_der_rohen_stimme_erkannt': 83, 'anteil_mischung': 0.89, 'anteil_stimme': 0.912, 'verlust_durch_die_mischung': 0.022}
- runden: [{'runde': 1, 'fehler': 0, 'effekte_ohne_einsatz': [], 'effekt_db': {}}]
- tonplan: projekte/demo_automatik/ausgabe/film/tonplan.json
- datei: projekte/demo_automatik/ausgabe/film/ton.wav

### Schritt 21 – Produktionsbericht (bestanden)

- bericht: projekte/demo_automatik/ausgabe/film/produktionsbericht.md
- protokoll: projekte/demo_automatik/ausgabe/film/protokoll.json

## Entscheidungen nach Herkunft

text = steht in der Geschichte · regel = folgt aus dem Text oder der Buehne · annahme = der Text laesst es offen, die Regie hat zurueckhaltend entschieden · stil/vorgabe/korrektur wie benannt.

| Herkunft | Anzahl |
|---|---|
| annahme | 9 |
| korrektur | 0 |
| regel | 59 |
| stil | 0 |
| text | 25 |
| vorgabe | 0 |

### Annahmen im Einzelnen

| Pfad | Wert | Grund |
|---|---|---|
| figuren.kind.outfit | kappe | der Text beschreibt keine Kleidung; Outfit nach dem ersten Schauplatz |
| szenen[sz01].bewegungen[m01].art | gehen | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |
| szenen[sz01].bewegungen[m01].richtung | rechts | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |
| szenen[sz01].stellprobe.mittagsfrau.seite | rechts | der Text nennt keine Seite; das Monster kommt von rechts (dorthin blickt die Hauptfigur) |
| szenen[sz02].bewegungen[m01].art | auftritt | Auftritt von ausserhalb des Bildes |
| szenen[sz02].bewegungen[m01].richtung | links | Auftritt von ausserhalb des Bildes |
| szenen[sz02].ausdruecke[a04].ausdruck | angst | Reaktion der Hauptfigur auf das Geraeusch (kette) – der Text nennt keine |
| szenen[sz03].stellprobe.nachtkrapp.seite | rechts | der Text nennt keine Seite; das Monster kommt von rechts (dorthin blickt die Hauptfigur) |
| szenen[sz03].ausdruecke[a01].ausdruck | angst | Reaktion der Hauptfigur auf das Geraeusch (klopfen) – der Text nennt keine |

## Abnahme

| Stufe | Stand |
|---|---|
| technisch (Datei, Bildfolge, Tonspur, Lautheit, Synchronitaet) | siehe Schritte 14–19 |
| geometrisch (gemessene Umrisse: Anschnitte, Ziel im Bild, Beruehrungen) | siehe Schritt 13 |
| visuell an gerenderten Bildern (Kontaktboegen aus dem fertigen Film) | Boegen liegen unter kontaktboegen/; gesichtet werden sie ausserhalb der Kette |
| menschlich (ansehen und anhoeren) | **ausstehend** – die Kette kann das nicht leisten und behauptet es nicht |

