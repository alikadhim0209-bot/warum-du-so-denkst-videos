# Produktionsbericht und Qualitaetsbericht – test_c_zwei_monster

Lauf vom 2026-11-29 23:07:53, Git-Stand b1a98e2, Steuerung: studio/kern/kette.py (Auftrag 14: 21 Schritte).

**Gesamturteil der Kette: unvollstaendig**

Dieses Urteil ist aus den Zustaenden der 21 Schritte BERECHNET. „Technisch bestanden“ heisst: alle Schritte sind gelaufen und kein Fehler ist offen. Es heisst nicht, dass der Film gut ist – das kann nur ein Mensch am fertigen Video beurteilen.

Menschliche Abnahme: Sichtpruefung ausstehend, Hoerpruefung ausstehend.

## Die 21 Schritte

| Nr. | Schritt | System | Zustand | Fehler | Hinweise | Sekunden | Grund / Modul |
|---|---|---|---|---|---|---|---|
| 1 | Geschichte eingeben | A | bestanden | 0 | 0 | 0.0 | PROJEKT/geschichte.txt |
| 2 | Geschichte analysieren | A | bestanden | 0 | 0 | 2.8 | studio/kern/verstehen.py: Grammatikmodell (spaCy), Rueckfall Wortlisten, Schnittstelle fuer eine externe Analyse |
| 3 | Ereignisse und Beziehungen verstehen | A | bestanden | 0 | 0 | 0.0 | Ereignisliste (wer, was, wo, Richtung, Bezug, Verneinung, Absicht, Zeitfolge); Lueckenpruefung studio/kern/abdeckung.py |
| 4 | Drehbuch erstellen | B | bestanden | 0 | 0 | 0.0 | Sprechtext mit Rollen, Stimme (werkzeuge/stimme_piper.py), Zeitplan aus der gemessenen Stimme |
| 5 | Szenen planen | B | bestanden | 0 | 0 | 0.0 | studio/kern/inszenierung.py: Szenen aus den Orten des Textes, Beats aus den Saetzen |
| 6 | Figuren auswaehlen | C | bestanden | 0 | 0 | 0.0 | Besetzung aus der Figurenbibliothek, Fingerabdruecke aus dem Manifest |
| 7 | Raeumliche Stellprobe | E | bestanden | 0 | 0 | 0.0 | Plaetze, Seiten, Wege um Hindernisse (studio/kern/buehne.py) – vor jeder Animation |
| 8 | Bewegungen planen | D | bestanden mit Hinweisen | 0 | 4 | 0.0 | je Ereignis eine Bewegung mit Bild, Ort und Tiefe; Reaktionen als Annahme gekennzeichnet |
| 9 | Kamera planen | F | bestanden | 0 | 0 | 0.0 | je Beat ein bis zwei Einstellungen nach dem Inhalt |
| 10 | Umgebung und Licht planen | G | bestanden | 0 | 0 | 0.0 | Umgebungsereignisse des Textes als Effekte mit Zeitpunkt; Lichtstimmung des Schauplatzes |
| 11 | Audio planen | H | bestanden | 0 | 0 | 0.0 | Geraeusche der Ereignisse, Atmo je Ort, Stille, Spannungskurve der Musik |
| 12 | Alle Plaene kontrollieren | Q | bestanden mit Hinweisen | 0 | 3 | 0.0 | studio/kern/modell.pruefe + studio/kern/planpruefung3.py |
| 13 | Szenen animieren | D | bestanden | 0 | 0 | 3.9 | skripte/31_bauen.py (studio/bau3.py), Vermessung, Soll-Ist (studio/kern/sollist3.py), Korrektur in Runden |
| 14 | Audio erstellen und synchronisieren | H | bestanden mit Hinweisen | 0 | 3 | 66.4 | werkzeuge/tonmischung.py; qa/tonsync.py, qa/verstaendlichkeit.py, Lautheit, Sprache gegen Musik |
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
| B0001 | 8 | geschichte.annahme | satz s01 | szenen[sz01].bewegungen[m01].art = gehen: der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter | – | – | – | offen |
| B0002 | 8 | geschichte.annahme | satz s02 | szenen[sz01].bewegungen[m02].art = auftritt: Auftritt von ausserhalb des Bildes | – | – | – | offen |
| B0003 | 8 | geschichte.annahme | satz s04 | szenen[sz01].bewegungen[m05].art = auftritt: Auftritt von ausserhalb des Bildes | – | – | – | offen |
| B0004 | 8 | geschichte.annahme | satz s04 | szenen[sz01].bewegungen[m06].art = drehen: Reaktion: die Hauptfigur dreht sich zu nachtkrapp um (der Text nennt keine Reaktion) | – | – | – | offen |
| B0005 | 12 | bewegung.tempo | szene sz01, figur kind | Bewegung m04 (rueckwaerts): 0.11 m/s, natuerlich waeren 0.27 m/s | {'m_pro_s': 0.11, 'natuerlich': 0.27} | 0,55- bis 1,6-fach | – | offen |
| B0006 | 12 | geschichte.inhalt_ungenutzt | satz s01, szene sz01 | ohne Wirkung: enge („Tom ging durch die enge Gasse.“) | {'woerter': ['enge']} | – | – | offen |
| B0007 | 12 | geschichte.zeitangabe | satz s04, szene sz01 | Zeit- oder Ursachenwort 'Da' nicht ausgewertet – gezeigt wird die Reihenfolge des Textes | {'woerter': ['Da']} | – | – | offen |
| B0008 | 14 | ton.sync | – | 1 Effekte heben sich nur schwach ab (3–6 dB): schritt_weich | {'anzahl': 1} | – | – | offen |
| B0009 | 14 | ton.verstaendlichkeit | – | die Spracherkennung versteht in der Mischung 82 % der Woerter (rohe Stimme: 85 %); Abweichungen: [{'soll': 'enge gasse', 'gehoert': 'innegasse'}, {'soll': 'wich', 'gehoert': 'ließ'}, {'soll': 'ihm', 'gehoert': 'in'}, {'soll': 'nachtkrapp', 'gehoert': 'nacht grab'}] | {'anteil_mischung': 0.818, 'anteil_stimme': 0.848} | >= 95 % | teils die Mischung | offen |
| B0010 | 14 | ton.hoerpruefung_fehlt | – | kein Mensch hat Stimme, Musik und Geraeusche gehoert – Lautheit, Einsatz und Verstaendlichkeit sind gemessen, der Klang ist ungeprueft | – | – | – | offen |

## Was die einzelnen Schritte ergeben haben

### Schritt 1 – Geschichte eingeben (bestanden)

- datei: projekte/test_c_zwei_monster/geschichte.txt
- zeichen: 183
- woerter: 33

### Schritt 2 – Geschichte analysieren (bestanden)

- verfahren: grammatik/1 (spaCy 3.8.18, de_core_news_md)
- saetze: 4
- wesen: {'krampus': 'Krampus', 'nachtkrapp': 'Nachtkrapp', 'kind': 'Tom'}
- ereignisse: 7
- orte: ['gasse_nacht']

### Schritt 3 – Ereignisse und Beziehungen verstehen (bestanden)

- nach_typ: {'bewegung': 4, 'geste': 1, 'geraeusch': 1, 'wahrnehmung': 1}
- verneint: []
- nur_beabsichtigt: []
- mit_richtung: []
- mit_bezug: ['e02', 'e06']
- zeitbeziehungen: []

### Schritt 4 – Drehbuch erstellen (bestanden)

- stimme: vorhandene Stimme wiederverwendet (Sprechtext unveraendert)
- dauer_s: 13.99
- saetze: 4
- woerter_pro_min: 166.4
- saetze_mit_rollenstimme: 0
- zeitplan: Satzanfaenge der gemessenen Stimme
- hinweis: die Stimme entsteht hier, weil ihre Satzlaengen den Zeitplan aller Bewegungen bestimmen; angehoert hat sie niemand

### Schritt 5 – Szenen planen (bestanden)

- szenen: [{'id': 'sz01', 'ort': 'gasse_nacht', 'bild': [1, 420], 'saetze': 4, 'sekunden': 14.0}]
- dauer_s: 13.99

### Schritt 6 – Figuren auswaehlen (bestanden)

- figuren: {'krampus': {'art': 'monster', 'figur': 'Krampus', 'outfit': None, 'variante': 'augenringe_deutlich', 'name_im_text': None}, 'nachtkrapp': {'art': 'monster', 'figur': 'Nachtkrapp', 'outfit': None, 'variante': None, 'name_im_text': None}, 'kind': {'art': 'hauptfigur', 'figur': 'Erzaehler', 'outfit': 'rotkapuze', 'variante': None, 'name_im_text': 'Tom'}}
- szenen: {'sz01': ['kind', 'krampus', 'nachtkrapp']}

### Schritt 7 – Raeumliche Stellprobe (bestanden)

- stellprobe: {'sz01': {'kind': {'x': -1.415, 'tiefe': 0.0, 'blick': 1, 'sichtbar_ab': 1}, 'krampus': {'x': 3.528, 'tiefe': 0.45, 'blick': -1, 'sichtbar_ab': 83, 'seite': 'rechts'}, 'nachtkrapp': {'x': -6.74, 'tiefe': 0.45, 'blick': 1, 'sichtbar_ab': 263, 'seite': 'links'}}}

### Schritt 8 – Bewegungen planen (bestanden mit Hinweisen)

- bewegungen: 6
- nach_art: {'gehen': 1, 'auftritt': 2, 'geste': 1, 'rueckwaerts': 1, 'drehen': 1}
- ausdruecke: 1
- blicke: 2
- hinweis: Bewegungen entstehen zusammen mit der Stellprobe (Schritt 7); hier ausgewertet

### Schritt 9 – Kamera planen (bestanden)

- einstellungen: 5
- groessen: {'halbnah': 1, 'halbtotale': 3, 'totale': 1}
- bewegungen: {'push_in': 2, 'statisch': 2, 'verfolgung': 1}
- ziele: {'beide': 3, 'kind': 1, 'krampus': 1}
- mittlere_dauer_s: 2.8

### Schritt 10 – Umgebung und Licht planen (bestanden)

- szenen: {'sz01': {'ort': 'gasse_nacht', 'licht': 'nacht', 'wetter': None, 'effekte': []}}

### Schritt 11 – Audio planen (bestanden)

- geplante_toene: {'atmo': 1, 'auftritt': 2, 'kette': 1}
- musik_spannung: [[0.0, 0.5], [0.05, 0.5], [2.33, 0.5], [2.93, 0.85], [5.77, 1.0], [8.33, 1.0], [8.93, 0.85], [13.99, 0.85]]
- hinweis: Schritt-Toene kommen erst im Bau dazu: sie liegen auf den gemessenen Fussaufsaetzen

### Schritt 12 – Alle Plaene kontrollieren (bestanden mit Hinweisen)

- entscheidungen: 39
- herkunft: {'text': 10, 'vorgabe': 0, 'annahme': 9, 'stil': 0, 'regel': 20, 'korrektur': 0}
- modell: projekte/test_c_zwei_monster/ausgabe/film/modell.json

### Schritt 13 – Szenen animieren (bestanden)

- runden: [{'runde': 1, 'fehler': 0, 'hinweise': 0, 'regeln': []}]
- korrekturen: {}
- toene_nach_dem_bau: {'atmo': 1, 'schritt_weich': 5, 'auftritt': 2, 'kette': 1, 'stampfen': 4, 'landen': 20}
- bauzeit_s: {'sz01': 3.2}
- pruefung: geometrisch an gemessenen Umrissen (jedes dritte Bild) – kein gerendertes Bild

### Schritt 14 – Audio erstellen und synchronisieren (bestanden mit Hinweisen)

- lautheit: {'lufs': -16.6, 'spitze_dbfs': -1.5, 'lra': 2.2}
- sprache_ueber_begleitung_db: 11.0
- tonsync: {'ereignisse': 32, 'ok': 18, 'schwach': 1, 'fehlt': 0, 'ueberlagert': 13, 'einsatz_median_s': -0.003, 'einsatz_max_s': 0.002}
- verstaendlichkeit: {'woerter': 33, 'in_der_mischung_erkannt': 27, 'in_der_rohen_stimme_erkannt': 28, 'anteil_mischung': 0.818, 'anteil_stimme': 0.848, 'verlust_durch_die_mischung': 0.03}
- runden: [{'runde': 1, 'fehler': 0, 'effekte_ohne_einsatz': [], 'effekt_db': {}}]
- tonplan: projekte/test_c_zwei_monster/ausgabe/film/tonplan.json
- datei: projekte/test_c_zwei_monster/ausgabe/film/ton.wav

### Schritt 21 – Produktionsbericht (bestanden)

- bericht: projekte/test_c_zwei_monster/ausgabe/film/produktionsbericht.md
- protokoll: projekte/test_c_zwei_monster/ausgabe/film/protokoll.json

## Entscheidungen nach Herkunft

text = steht in der Geschichte · regel = folgt aus dem Text oder der Buehne · annahme = der Text laesst es offen, die Regie hat zurueckhaltend entschieden · stil/vorgabe/korrektur wie benannt.

| Herkunft | Anzahl |
|---|---|
| annahme | 9 |
| korrektur | 0 |
| regel | 20 |
| stil | 0 |
| text | 10 |
| vorgabe | 0 |

### Annahmen im Einzelnen

| Pfad | Wert | Grund |
|---|---|---|
| figuren.kind.outfit | rotkapuze | der Text beschreibt keine Kleidung; Outfit nach dem ersten Schauplatz |
| szenen[sz01].bewegungen[m01].art | gehen | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |
| szenen[sz01].bewegungen[m01].richtung | rechts | der Text nennt keine Richtung; die Figur geht in Blickrichtung weiter |
| szenen[sz01].bewegungen[m02].art | auftritt | Auftritt von ausserhalb des Bildes |
| szenen[sz01].bewegungen[m02].richtung | links | Auftritt von ausserhalb des Bildes |
| szenen[sz01].bewegungen[m05].art | auftritt | Auftritt von ausserhalb des Bildes |
| szenen[sz01].bewegungen[m05].richtung | rechts | Auftritt von ausserhalb des Bildes |
| szenen[sz01].bewegungen[m06].art | drehen | Reaktion: die Hauptfigur dreht sich zu nachtkrapp um (der Text nennt keine Reaktion) |
| szenen[sz01].bewegungen[m06].richtung | links | Reaktion: die Hauptfigur dreht sich zu nachtkrapp um (der Text nennt keine Reaktion) |

## Abnahme

| Stufe | Stand |
|---|---|
| technisch (Datei, Bildfolge, Tonspur, Lautheit, Synchronitaet) | siehe Schritte 14–19 |
| geometrisch (gemessene Umrisse: Anschnitte, Ziel im Bild, Beruehrungen) | siehe Schritt 13 |
| visuell an gerenderten Bildern (Kontaktboegen aus dem fertigen Film) | Boegen liegen unter kontaktboegen/; gesichtet werden sie ausserhalb der Kette |
| menschlich (ansehen und anhoeren) | **ausstehend** – die Kette kann das nicht leisten und behauptet es nicht |

