"""Drehbuch "Einmal Hawaii": eine Entfuehrte bestellt beim Notruf eine Pizza."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('entfuehrer', 0, .35), ('wache', 0, .60), ('mara', 0, .20), ('wache', 1, .22), ('mara', 1, .12), ('wache', 2, .40), ('mara', 2, .18), ('wache', 3, .22), ('mara', 3, .20),
  ('entfuehrer', 1, .25), ('mara', 4, .15), ('entfuehrer', 2, .20), ('wache', 4, .30), ('wache', 5, .35), ('mara', 5, .25), ('wache', 6, .30), ('mara', 6, .25), ('entfuehrer', 3, .10), ('mara', 7, .15),
  ('wache', 7, .20), ('mara', 8, .30), ('entfuehrer', 4, .30), ('wache', 8, .55), ('entfuehrer', 5, .35), ('wache', 9, .15), ('wache', 10, .45), ('polizist', 0, .20),
  ('entfuehrer', 6, .55), ('mara', 9, .20), ('entfuehrer', 7, .45), ('KLINGEL', 0, .10), ('wache', 11, .0), ('wache', 12, .45), ('entfuehrer', 8, 1.0),
  ('polizist', 1, .35), ('wache', 13, .30), ('mara', 10, .30), ('wache', 14, .25), ('entfuehrer', 9, .65), ('KLOPFEN', 0, .30), ('polizist', 2, .05), ('entfuehrer', 10, .35), ('DUNKEL', 0, .30), ('mara', 11, .0), ('TUER', 0, .05), ('polizist', 3, .0),
  ('wache', 15, .60), ('polizist', 4, .30), ('wache', 16, .25), ('polizist', 5, .45), ('SPAETER', 0, .90), ('wache', 17, .20), ('KARTON', 0, .20), ('wache', 18, .20), ('entfuehrer', 11, .75)]
EXTRA = {'KLINGEL': 1.0, 'KLOPFEN': .9, 'DUNKEL': 1.1, 'TUER': .55, 'SPAETER': 1.9, 'KARTON': 1.7}
FILTER = {'mara': 'highpass=f=95,equalizer=f=3200:t=q:w=1:g=2', 'polizist': 'highpass=f=100,equalizer=f=3000:t=q:w=1:g=2', 'entfuehrer': 'highpass=f=60,equalizer=f=150:t=q:w=1:g=3,equalizer=f=2800:t=q:w=1:g=3', 'wache': 'highpass=f=85,equalizer=f=3000:t=q:w=1:g=2'}
NACH = 4.6
PRAE = 'hawaii-'
TEMPO = 1.14
LAUT = {'M11': 1.7, 'P3': 1.45, 'E3': 1.35, 'E4': 1.25, 'W11': 1.3, 'W12': 1.2, 'M7': .8, 'W14': .85, 'E9': 1.1}   # Schreie lauter, Gefluester leiser
