"""Drehbuch "Die Kassette": Zwei Geschwister finden auf Omas Dachboden ein Tonband von 1989. Oma antwortet ihnen darauf."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('jule', 0, .60), ('tom', 0, .30), ('jule', 1, .35), ('tom', 1, .30), ('EIN', 0, .10), ('oma', 0, .10), ('tom', 2, .45), ('oma', 1, .45), ('jule', 2, .60), ('tom', 3, .35), ('oma', 2, .55), ('jule', 3, .85), ('oma', 3, .80),
  ('KNARZ', 0, .35), ('tom', 4, .10), ('SUCH', 0, .05), ('tom', 5, .05), ('oma', 4, .65), ('jule', 4, .85), ('oma', 5, .55), ('jule', 5, .45), ('oma', 6, .40),
  ('TRITT1', 0, .35), ('jule', 6, .15), ('TRITT2', 0, .35), ('tom', 6, .15), ('TRITT3', 0, .55), ('jule', 7, .25), ('tom', 7, .50), ('oma', 7, .90), ('AUS', 0, .15)]
EXTRA = {'EIN': 4.4, 'KNARZ': 3.6, 'SUCH': 1.9, 'TRITT1': 2.2, 'TRITT2': 2.5, 'TRITT3': 5.6, 'AUS': 3.0}
FILTER = {'jule': 'highpass=f=100,equalizer=f=3200:t=q:w=1:g=2', 'tom': 'highpass=f=70,equalizer=f=2900:t=q:w=1:g=2.5', 'oma': 'highpass=f=90,equalizer=f=2600:t=q:w=1:g=2'}
NACH = 4.0
PRAE = 'kassette-'
TEMPO = 1.0
LAUT = {'J2': .85, 'J7': .85, 'O7': .9, 'T4': 1.1}
