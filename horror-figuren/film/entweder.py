"""Drehbuch "Entweder, oder" (buecher/kurz-d-entweder.md). Grossbuchstaben = Bildstelle ohne Text (Dauer in EXTRA). Einstellungen: entweder-einstellungen.md"""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  # 1 Kens Wohnzimmer, Mondlicht
  ('TOTALE', 0, 0),       # Kens Zimmer: er blutend im Sessel, sie davor mit Messer und Muenze
  ('ken', 4, 0),          # Wie bist du hier reingekommen?
  ('KNOECHEL', 0, 0),     # Muenze wandert ueber zwei Knoechel, dahinter unscharf ihr Gesicht
  ('hana', 0, 0),         # Entweder du stirbst.
  ('WURF', 0, .10),       # Daumen, Flug, Landung auf dem Handruecken, sie sieht nach: fast still
  ('hana', 1, .22),       # SCHRECK 1: Kopf kippt um. Oder du stirbst!
  ('ken', 0, .40),        # Hana. Bitte. Leg die Muenze weg.
  ('FERNSEHER', 0, .15),  # dunkle Scheibe: zwei lange Haende auf ihren Schultern
  ('ZWEITAGE', 0, 0),     # Schwarz: Zwei Tage vorher
  # 2 Hausflur, Treppe, Kueche nachts
  ('ANKUNFT', 0, 0),      # Haustuer faellt zu, Mila mit Rucksack, Erika
  ('erika', 0, 0),        # Sechs Pflegerinnen. Keine hat eine Nacht geschafft.
  ('mila', 0, .30),       # Dann bin ich die Erste.
  ('TREPPE', 0, .15),     # Hana sitzt oben im Halbdunkel, neben ihr das Bild
  ('links', 0, .10),      # Schmeiss sie raus. (im Bilderglas)
  ('rechts', 0, .15),     # Behalt sie! Behalt sie!
  ('hana', 2, .30),       # Entweder sie geht. Oder sie bleibt. ...
  ('hana', 3, .35),       # Licht an. Licht aus. Tuer auf. Tuer zu. Mama. Oder ich. ...
  ('STUHL', 0, 0),        # sie springt auf, der Stuhl kippt um, Haende auf den Ohren
  ('OHREN', 0, 0),        # sie presst die Haende auf die Ohren, die Stimmen draengen
  ('NIMMT', 0, 0),        # Mila kniet, nimmt ihre Haende von den Ohren
  ('mila', 1, .15),       # Hoer nicht auf die beiden. Hoer nur auf mich.
  ('mila', 5, .35),       # Bleib ruhig. Atme.
  ('SCHEIBE', 0, .15),    # echte Stille; in der Fensterscheibe ziehen sich die Haende zurueck
  ('hana', 4, .20),       # Du kannst sie sehen?
  ('erika', 3, .30),      # Wie haben Sie das gemacht?
  # 3 Abendessen, Haustuer, Treppe
  ('ESSEN', 0, .30),      # Abendessen: Hana laechelt, Mila sieht aufs Handy: 23 verpasste Anrufe von Ken
  ('erika', 2, 0),        # Mein Maedchen ist wieder da.
  ('hana', 5, .25),       # Sie hat nicht gefluestert.
  ('BAD', 0, .20),        # Badezimmer nachts: im Spiegel sitzen die beiden an ihr
  ('hana', 10, 0),        # Sie ist nett zu mir. Lasst sie!
  ('hana', 11, .30),      # Sie nimmt mir meinen Platz!
  ('FEGT', 0, .05),       # sie fegt den Zahnputzbecher vom Waschbecken
  ('HANDY', 0, 0),      # Milas Handy: Ken, 23 verpasste Anrufe; heller Streifen am Ringfinger
  ('KLINGELT', 0, 0),     # Tuerklingel. Milas Laecheln verschwindet
  ('ken', 5, .25),        # Du verlaesst mich? Fuer die Irre?
  ('mila', 6, .30),       # Ken. Geh. Sofort.
  ('ken', 1, .30),        # Entweder du kommst jetzt mit. Oder ...
  ('mila', 2, .45),       # Ich bleibe.
  ('ken', 2, .55),        # Falsche Antwort.
  ('MILCHGLAS', 0, .25),  # Flurwand: die Schatten von Ken und Mila, er sticht zu
  ('SPANGE', 0, 0),       # Milas Hand faellt auf die Schwelle, Spange und Messer bleiben
  ('hana', 6, .55),       # Sie ist tot. Sie ist nicht tot. ...
  ('HAENDE', 0, .25),     # SCHRECK 2: lange Haende, ohne Spiegel
  ('links', 1, .30),      # Er wohnt nur drei Haeuser weiter.
  ('rechts', 1, .20),     # Wirf! Wirf! Wirf!
  ('WEG', 0, .15),        # barfuss durch die Nacht, drei Haeuser
  ('KENTUER', 0, 0),      # seine Terrassentuer steht einen Spalt offen, sie schiebt sie auf
  ('STICH', 0, 0),        # nur Schatten: sie sticht nach dem schlafenden Ken
  # 4 Kens Wohnzimmer
  ('SEITEN', 0, 0),       # Muenze im Mondlicht: beide Seiten gleich
  ('ken', 3, .10),        # Da ist auf beiden Seiten dasselbe drauf!
  ('hana', 7, .45),       # Ich weiss.
  ('ken', 6, .25),        # Ich will nicht sterben!
  ('hana', 12, .25),      # Falsch.
  ('hana', 13, .45),      # schwarze Umrisse: Entweder du toetest ihn. (gefluestert)
  ('hana', 14, .25),      # Oder ich toete ihn! und sie lacht
  ('SCHATTEN', 0, 0),     # schwarze Umrisse vor der Streifenwand: Hana ersticht Ken, Blut an der Wand
  ('KREISELT', 0, 0),     # Muenze kreiselt auf dem Boden, liegt, Schwarz
  # 5 Kueche morgens
  ('ALLEIN', 0, 0),       # Kueche nachts: Hana blutig mit dem Messer am Tisch
  ('hana', 15, 0),        # Er hat gelebt. Jetzt ist er tot.
  ('MORGEN', 0, .35),       # Sonne, Obstschale, Spange im Haar, Sirenen fern
  ('erika', 4, 0),        # am Telefon: Milas Mann? Tot?
  ('erika', 1, .35),      # Hana? Wo warst du heute Nacht?
  ('KANNE', 0, .20),      # Kaffeekanne: drei stehen hinter ihr
  ('links', 2, 0),        # Jetzt Mama.
  ('rechts', 2, .15),     # Mama! Mama!
  ('hana', 16, .25),      # Nein. Nicht Mama.
  ('mila', 3, .35),       # Hoer nicht auf die beiden. Hoer nur auf mich.
  ('mila', 4, .70),       # Mama lassen wir leben. Nimm den, der zuguckt.
  ('DREHT', 0, .10),      # Augen auf, Kopf dreht sich langsam in die Kamera
  ('hana', 8, 0),         # Entweder du stirbst.
  ('FLIEGT', 0, .35),     # Pling. Die Muenze fliegt ins Bild, Gesicht oeffnet die Augen: SCHRECK 3
  ('hana', 9, .75),       # Oder?
]
EXTRA = dict(TOTALE=.25, STUHL=1.3, STICH=2.6, ALLEIN=.7, BAD=2.0, FEGT=1.5, KNOECHEL=.9, WURF=2.7, FERNSEHER=2.2, ZWEITAGE=1.3, ANKUNFT=2.8, TREPPE=2.0, OHREN=2.5, NIMMT=2.6, SCHEIBE=2.9, ESSEN=2.0, HANDY=2.4, KLINGELT=2.0,
  MILCHGLAS=3.8, SPANGE=2.9, HAENDE=1.7, WEG=4.6, KENTUER=2.7, SEITEN=2.5, SCHATTEN=3.95, KREISELT=2.8, MORGEN=.8, KANNE=1.9, DREHT=2.2, FLIEGT=2.0)
FILTER = {"hana": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "ken": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "erika": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "mila": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "links": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "rechts": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 2.2   # Frage ueber dem laufenden letzten Bild
PRAE = 'entweder3-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
