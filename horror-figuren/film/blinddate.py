"""Drehbuch "Das vierte Date" (DREHBUECHER.md, blinddate). Wortlaut unveraendert. Clara trifft Viktor; die Rechnung ist das verabredete Zeichen: Alle Gaeste sind Polizisten.
Grossbuchstaben = Bildstelle ohne Text."""
FOLGE = [
  ('LISTE', 0, 0),          # sein Handy: Nr. 1, Nr. 2, Nr. 3 seit Monaten nicht mehr online, Nr. 4 online
  ('viktor', 0, .15),       # Sie sind noch schoener als auf dem Foto.
  ('clara', 0, .45),        # Und Sie sind puenktlich. Das ist selten.
  ('viktor', 1, .40),       # Ich lasse eine Frau nie warten. Entschuldigen Sie mich kurz?
  ('GEHT', 0, 0),           # er steht auf und geht zum Telefonieren
  ('TELLER', 0, 0),         # volle Teller, niemand isst; ein Knopf im Ohr
  ('GIESST', 0, 0),         # die Kellnerin schenkt ein
  ('kellnerin', 0, .05),    # Gehen Sie. Sofort, durch die Kueche.
  ('clara', 1, .35),        # Wie bitte?
  ('kellnerin', 1, .35),    # Er war schon mit drei Frauen hier. Immer dieser Tisch. Keine kam je wieder.
  ('clara', 2, .75),        # Bringen Sie uns bitte die Rechnung.
  ('kellnerin', 2, .40),    # Haben Sie mich nicht verstanden?
  ('clara', 3, .45),        # Doch. Sehr gut sogar.
  ('NICKT', 0, .05),        # ein Gast fasst sich ans Ohr und nickt kaum merklich
  ('FOTO', 0, 0),           # Clara schiebt etwas in die Rechnungsmappe
  ('SETZT', 0, 0),          # Viktor kommt zurueck und setzt sich
  ('viktor', 2, .05),       # Alles in Ordnung?
  ('clara', 4, .35),        # Sie hat mir den Nachtisch empfohlen.
  ('viktor', 3, .50),       # Ich kenne einen schoeneren Ort. Mein Wagen steht hinten.
  ('MAPPE', 0, .15),        # sie dreht ihm die Mappe hin und klappt sie auf: das Foto
  ('clara', 5, .10),        # Haben Sie das der Dritten auch gesagt?
  ('STARR', 0, 0),          # sein Laecheln bleibt stehen
  ('viktor', 4, .10),       # Welcher Dritten?
  ('clara', 6, .45),        # Blonde Haare, gruener Mantel. Sie hiess Marie.
  ('LEER', 0, 0),           # der Blick wird leer
  ('viktor', 5, .10),       # Wer sind Sie?
  ('KLAPPT', 0, .10),       # sie klappt das gefaltete Foto auf: Marie und Clara Arm in Arm
  ('clara', 7, .15),        # Ihre Schwester.
  ('KIPPT', 0, .10),        # sein Gesicht kippt, er beugt sich vor
  ('ALLE', 0, 0),           # alle Gaeste stehen gleichzeitig auf
  ('MARKEN', 0, 0),         # Dienstmarken, gross
  ('viktor', 6, .10),       # Was wollen die alle?
  ('clara', 8, .50),        # Sie lassen eine Frau doch nie warten. Wir warten seit acht Monaten auf Sie.
  ('ENDE', 0, .20),         # das neue Ende: Nr. 1, 2 und 3 sind wieder online, die Nachricht, das runde Fenster der Kuechentuer
]
EXTRA = dict(LISTE=2.9, GEHT=4.7, TELLER=2.7, GIESST=3.1, NICKT=1.7, FOTO=2.9, SETZT=3.3, MAPPE=3.3, STARR=1.3, LEER=1.9, KLAPPT=2.1, KIPPT=3.6, ALLE=3.6, MARKEN=4.4, ENDE=12.0)
FILTER = {'viktor': 'highpass=f=70,equalizer=f=2900:t=q:w=1:g=2', 'clara': 'highpass=f=95,equalizer=f=3200:t=q:w=1:g=2', 'kellnerin': 'highpass=f=110,equalizer=f=3000:t=q:w=1:g=2.5'}
NACH = 2.5
PRAE = 'blinddate-'
TEMPO = 1.0
LAUT = {'K0': .9, 'K1': .9, 'V4': 1.05, 'V5': 1.05}
