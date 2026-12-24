"""Drehbuch "Zimmer 13": die Rezeption ruft an und lotst eine alte Dame durch ihr Hotelzimmer, waehrend draussen der Page klopft."""
# (Sprecher, Zeile, Pause davor)   rezeption = Stimme am Telefon, adele = Hotelgast, paul = Page
FOLGE = [('KLINGELN', 0, .0), ('adele', 0, .15), ('rezeption', 0, .30), ('adele', 1, .30), ('rezeption', 1, .45), ('adele', 2, .35), ('rezeption', 2, .55), ('rezeption', 3, .60), ('adele', 3, .50),
  ('rezeption', 4, .45), ('SCHRANK', 0, .10), ('adele', 4, .0), ('rezeption', 5, .40), ('adele', 5, .50), ('rezeption', 6, .55), ('BAD', 0, .15), ('adele', 6, .0),
  ('KLOPFEN', 0, .55), ('paul', 0, .15), ('rezeption', 7, .20), ('adele', 7, .35), ('rezeption', 8, .55), ('KAMERA', 0, .20), ('paul', 1, .0), ('rezeption', 9, .30), ('KLICK', 0, .20),
  ('adele', 8, .25), ('rezeption', 10, .45), ('rezeption', 11, .60), ('GEHEN', 0, .10), ('adele', 9, .0), ('rezeption', 12, .45), ('VORHANG', 0, .35), ('adele', 10, .0), ('adele', 11, .65), ('rezeption', 13, .75),
  ('KLOPFEN2', 0, .35), ('paul', 2, .10), ('rezeption', 14, .30), ('RUETTELN', 0, .35), ('adele', 12, .0), ('paul', 3, .25), ('paul', 4, .30), ('STILLE', 0, .10), ('adele', 13, .0), ('KABEL', 0, .35), ('rezeption', 15, .0)]
EXTRA = {'KLINGELN': 1.7, 'SCHRANK': 1.9, 'BAD': 1.9, 'KLOPFEN': .9, 'KAMERA': 2.2, 'KLICK': .7, 'GEHEN': 3.2, 'VORHANG': 1.5, 'KLOPFEN2': .9, 'RUETTELN': 1.3, 'STILLE': 2.4, 'KABEL': 4.6}
FILTER = {'adele': 'highpass=f=95,equalizer=f=3200:t=q:w=1:g=2', 'rezeption': 'highpass=f=65,equalizer=f=150:t=q:w=1:g=2,equalizer=f=3000:t=q:w=1:g=3', 'paul': 'highpass=f=100,equalizer=f=3000:t=q:w=1:g=2'}
NACH = 5.2
PRAE = 'zimmer13-'
TEMPO = 1.06
LAUT = {'A12': 1.5, 'P3': 1.35, 'P4': 1.45, 'A13': .95, 'R15': 1.1}
