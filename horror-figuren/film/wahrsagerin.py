"""Drehbuch "Keine Zukunft": Ein Spoetter laesst sich auf dem Rummel aus der Hand lesen. Die Uhr im Bild laeuft in Echtzeit auf 22:17."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('tom', 0, .35), ('seherin', 0, .40), ('tom', 1, .35), ('LEGT', 0, .05), ('seherin', 1, .25), ('tom', 2, .30), ('seherin', 2, .35), ('tom', 3, .45), ('seherin', 3, .45), ('tom', 4, .40), ('seherin', 4, .30),
  ('tom', 5, .55), ('seherin', 5, .15), ('tom', 6, .55), ('KLACK', 0, .35), ('seherin', 7, .10), ('tom', 8, .75), ('seherin', 8, .45), ('tom', 9, .45), ('seherin', 9, .45), ('tom', 10, .30),
  ('seherin', 10, .65), ('tom', 11, .35), ('seherin', 11, .45), ('tom', 12, .65), ('seherin', 12, .55), ('tom', 13, .55), ('seherin', 13, .55), ('ZEIGT', 0, .05), ('tom', 14, .30), ('UHR', 0, .20), ('AUS', 0, .05), ('seherin', 14, .35), ('HAND', 0, .05), ('KNALL', 0, 0), ('RAD', 0, 0), ('BLICK', 0, 0), ('NAH', 0, 0), ('ENDE', 0, 0), ('STILL', 0, 0)]
EXTRA = {'LEGT': .8, 'KLACK': .6, 'ZEIGT': 1.6, 'UHR': 1.4, 'AUS': 1.9, 'HAND': 2.2, 'KNALL': 1.5, 'RAD': 2.3, 'BLICK': 1.5, 'NAH': 1.4, 'ENDE': .75, 'STILL': 3.9}
FILTER = {'tom': 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2', 'seherin': 'highpass=f=80,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3000:t=q:w=1:g=2'}
NACH = 3.9
PRAE = 'wahrsagerin-'
TEMPO = 1.08
LAUT = {'S5': 1.2, 'S6': .9, 'S13': .85, 'S14': .9, 'T14': .8, 'T12': .85, 'T13': .9}
