"""Drehbuch "Keine Zukunft": Ein Spoetter laesst sich auf dem Rummel aus der Hand lesen. Die Uhr im Bild laeuft in Echtzeit auf 22:17."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('tom', 0, .35), ('seherin', 0, .40), ('tom', 1, .35), ('LEGT', 0, .05), ('seherin', 1, .25), ('tom', 2, .30), ('seherin', 2, .35), ('tom', 3, .45), ('seherin', 3, .45), ('tom', 4, .40), ('seherin', 4, .30),
  ('tom', 5, .55), ('seherin', 5, .15), ('tom', 6, .55), ('seherin', 6, .35), ('tom', 7, .45), ('KLACK', 0, .10), ('seherin', 7, .10), ('tom', 8, .75), ('seherin', 8, .45), ('tom', 9, .45), ('seherin', 9, .45), ('tom', 10, .30),
  ('seherin', 10, .65), ('tom', 11, .35), ('seherin', 11, .45), ('tom', 12, .65), ('seherin', 12, .55), ('tom', 13, .55), ('seherin', 13, .55), ('ZEIGT', 0, .05), ('tom', 14, .30), ('UHR', 0, .20), ('AUS', 0, .05), ('seherin', 14, .35), ('HAND', 0, .10), ('ENDE', 0, .05)]
EXTRA = {'LEGT': 1.0, 'KLACK': .6, 'ZEIGT': 1.9, 'UHR': 1.7, 'AUS': 2.3, 'HAND': 1.9, 'ENDE': 1.7}
FILTER = {'tom': 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2', 'seherin': 'highpass=f=80,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3000:t=q:w=1:g=2'}
NACH = 4.6
PRAE = 'wahrsagerin-'
TEMPO = 1.05
LAUT = {'S5': 1.2, 'S6': .9, 'S13': .85, 'S14': .9, 'T14': .8, 'T12': .85, 'T13': .9}
