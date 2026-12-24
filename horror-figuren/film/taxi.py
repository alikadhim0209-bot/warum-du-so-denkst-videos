"""Drehbuch "Wie jede Nacht": Eine Frau steigt nachts ins Taxi. Der Fahrer kennt ihre Adresse, bevor sie sie nennt."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('lea', 0, .45), ('taxi', 0, .08), ('lea', 1, .40), ('taxi', 1, .50), ('GURT', 0, .10), ('lea', 2, .30), ('taxi', 2, .35), ('lea', 3, .40),
  ('FUNK', 0, .30), ('zentrale', 0, .05), ('taxi', 3, .60), ('lea', 4, .25), ('taxi', 4, .45), ('BLICK', 0, .15), ('lea', 5, .10), ('taxi', 5, .60), ('lea', 6, .50), ('taxi', 6, .85),
  ('ABBIEGEN', 0, .35), ('lea', 7, .05), ('taxi', 7, .30), ('lea', 8, .30), ('taxi', 8, .15), ('RUETTELN', 0, .10), ('lea', 9, .05), ('taxi', 9, .20), ('lea', 10, .60), ('taxi', 10, .75), ('lea', 11, .45), ('taxi', 11, .70),
  ('BRUECKE', 0, .50), ('lea', 12, .10), ('taxi', 12, .30), ('lea', 13, .75), ('LEER', 0, .55), ('taxi', 13, .30), ('WIEDER', 0, .60), ('echo', 0, .10)]
EXTRA = {'GURT': 2.3, 'FUNK': .45, 'BLICK': .9, 'ABBIEGEN': 4.0, 'RUETTELN': .9, 'BRUECKE': 1.3, 'LEER': 4.4, 'WIEDER': 3.4}
LEA = 'highpass=f=100,equalizer=f=3200:t=q:w=1:g=2'
FILTER = {'lea': LEA, 'taxi': 'highpass=f=65,equalizer=f=160:t=q:w=1:g=1.5,equalizer=f=2900:t=q:w=1:g=3', 'zentrale': 'highpass=f=120', 'echo': LEA}
NACH = 3.9
PRAE = 'taxi-'
TEMPO = 1.0
LAUT = {'L6': .8, 'L9': 1.4, 'T9': 1.4, 'T6': .9, 'L13': .85, 'T13': .85, 'T12': 1.2}
