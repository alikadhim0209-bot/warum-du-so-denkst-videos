"""Drehbuch "Grab zwoelf" (DREHBUECHER.md). EXTRA = Bildstellen ohne Stimme."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('LAEUTEN', 0, 0),      # die Schnur ruckt, die Glocke laeutet
  ('anton', 0, .10),      # Uwe, hoerst du das? Da laeutet eine Glocke.
  ('uwe', 0, .45),        # Welche Glocke?
  ('anton', 1, .45),      # Die alte, an Grab zwoelf. ... Falls sie noch lebten.
  ('uwe', 1, .55),        # Das ist der Wind. Geh nach Hause.
  ('WINDSTILL', 0, .10),  # Kerze steht still, die Glocke laeutet
  ('anton', 2, .10),      # Hier weht kein Wind.
  ('ROHR', 0, .15),
  ('stimme', 0, .10),     # Hilfe. Ich bekomme keine Luft.
  ('anton', 3, .30),      # Da ist jemand drin! Ich grabe.
  ('uwe', 2, .30),        # Nein! Anton, hoer mir zu. Nicht graben.
  ('GRAB1', 0, .10),
  ('anton', 4, .10),      # Da erstickt ein Mensch!
  ('uwe', 3, .45),        # In Grab zwoelf liegt niemand. Noch nicht.
  ('GRAB2', 0, .80),
  ('stimme', 1, .10),     # Schneller. Bitte.
  ('GRAB3', 0, .10),
  ('HOLZ', 0, 0),
  ('DECKEL', 0, .10),
  ('LEER', 0, 0),
  ('anton', 5, .10),      # Leer. Uwe, der Sarg ist leer.
  ('OBEN', 0, .10),      # oben laeutet die Glocke, die Schnur wird von oben gezogen
  ('uwe', 4, .60),        # Lies mir den Stein vor.
  ('STEIN', 0, .10),
  ('anton', 6, .10),      # Da ist Moos drauf. Warte.
  ('MOOS', 0, .10),
  ('anton', 7, .10),      # Anton ...
  ('NAME', 0, .10),
  ('anton', 8, .10),      # Das ist mein Name.
  ('uwe', 5, .60),        # Und das Datum?
  ('DATUM', 0, .10),
  ('HEUTE', 0, 0),        # Anzeige am Funkgeraet: dasselbe Datum
  ('anton', 9, .15),      # Heute.
  ('STILLE', 0, .10),
  ('HINTER', 0, 0),       # die Glocke laeutet direkt hinter ihm
  ('DREHT', 0, 0),
  ('stimme', 2, .15),     # Danke fuers Graben.
  ('HAND', 0, .60),
  ('SCHWARZ', 0, 0),
  ('NACHHER', 0, 0),
]
EXTRA = {'LAEUTEN': 2.7, 'WINDSTILL': 1.7, 'ROHR': .7, 'GRAB1': 3.2, 'GRAB2': 6.0, 'GRAB3': 1.8, 'HOLZ': 1.4, 'DECKEL': 5.6, 'LEER': 2.2, 'OBEN': 2.4, 'STEIN': 1.4, 'MOOS': 2.6, 'NAME': 2.6, 'DATUM': 2.8, 'HEUTE': 2.4, 'STILLE': 1.5, 'HINTER': 2.2, 'DREHT': 2.0, 'HAND': 3.4, 'SCHWARZ': 1.4, 'NACHHER': 4.0}
FILTER = {'anton': 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2', 'uwe': 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2', 'stimme': 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2'}
NACH = .2
PRAE = 'glocke-'
TEMPO = 1.0
LAUT = {}
