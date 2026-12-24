"""Drehbuch "Säule vier": ein Tankwart schliesst sich mit einer Kundin ein, weil in ihrem Auto ein Mann sitzt."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('timo', 0, .55), ('REIN', 0, 1.15), ('frau', 0, .05), ('frau', 1, .40), ('timo', 1, .40), ('frau', 2, .30), ('timo', 2, .35), ('frau', 3, .35), ('timo', 3, .60), ('frau', 4, .55), ('timo', 4, .25), ('DRUCK', 0, .10), ('timo', 5, 1.55),
  ('BON', 0, .25), ('frau', 5, .30), ('timo', 6, .30), ('SCHLUSS', 0, .20), ('frau', 6, .20), ('timo', 7, .25), ('timo', 8, .65), ('notruf', 0, .30), ('timo', 9, .25), ('notruf', 1, .30),
  ('frau', 7, .70), ('timo', 10, .40), ('KOMMT', 0, .0), ('HAMMER', 0, .0), ('mann', 0, .0), ('timo', 11, .20), ('frau', 8, .25), ('mann', 1, .30), ('timo', 12, .40), ('frau', 9, .50), ('timo', 13, .70), ('KAMERA', 0, .20), ('timo', 14, .15),
  ('mann', 2, .40), ('timo', 15, .80), ('KLACK', 0, .50), ('frau', 10, .30), ('frau', 11, .70)]
EXTRA = {'REIN': 2.0, 'DRUCK': 2.9, 'BON': 2.6, 'SCHLUSS': 1.7, 'KOMMT': 1.5, 'HAMMER': 1.0, 'KAMERA': 2.5, 'KLACK': 3.5}
FILTER = {'timo': 'highpass=f=95,equalizer=f=3000:t=q:w=1:g=2', 'frau': 'highpass=f=95,equalizer=f=3200:t=q:w=1:g=2', 'mann': 'highpass=f=70,equalizer=f=2600:t=q:w=1:g=2', 'notruf': 'highpass=f=100,equalizer=f=3000:t=q:w=1:g=2'}
NACH = 4.2
PRAE = 'saeule-vier-'
TEMPO = 1.0
LAUT = {'T0': .9, 'T3': .85, 'T6': .85, 'T11': 1.35, 'M0': 1.2, 'M1': 1.2, 'M2': 1.45, 'F10': .9, 'F11': 1.0, 'T14': .85, 'T15': .85}   # Schreie lauter, Gefluester leiser
