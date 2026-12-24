"""Drehbuch "Elternabend": Ein Vater holt spaet seine Tochter ab. Die Lehrerin hat nur drei kleine Fragen."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [('KLOPF', 0, .15), ('mann', 0, .05), ('lehrerin', 0, .45), ('mann', 1, .20), ('lehrerin', 1, .30), ('mann', 2, .35), ('SETZEN', 0, .05),
  ('BILD', 0, .0), ('lehrerin', 2, .0), ('mann', 3, .55), ('NOTIZ', 0, .15), ('lehrerin', 3, .10), ('mann', 4, .45), ('lehrerin', 4, .45), ('mann', 5, .30), ('STILLE', 0, .15), ('lehrerin', 5, .0),
  ('mann', 6, .50), ('AUFSTEHEN', 0, .0), ('mann', 7, .20), ('lehrerin', 6, .85), ('FLUR', 0, .30), ('KLINKE', 0, .0), ('mann', 8, .35), ('ZU', 0, .55), ('mann', 9, .30),
  ('lehrerin', 7, .95), ('ZEICHNUNG', 0, .15), ('mann', 10, .20), ('lehrerin', 8, .55), ('VATER', 0, .10), ('LICHT', 0, .35), ('kommissarin', 0, .45), ('kommissarin', 1, .85)]
EXTRA = {'KLOPF': 1.0, 'SETZEN': .75, 'BILD': 1.1, 'NOTIZ': 1.0, 'STILLE': 1.6, 'AUFSTEHEN': .75, 'FLUR': 4.6, 'KLINKE': 2.9, 'ZU': 1.1, 'ZEICHNUNG': 2.6, 'VATER': 2.2, 'LICHT': 1.7}
FILTER = {'lehrerin': 'highpass=f=100,equalizer=f=3200:t=q:w=1:g=2', 'mann': 'highpass=f=65,equalizer=f=2900:t=q:w=1:g=3', 'kommissarin': 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=3'}
NACH = 4.4
PRAE = 'elternabend-'
TEMPO = 1.0
LAUT = {'M6': 1.15, 'M7': 1.5, 'M8': .8, 'M9': 1.4, 'M10': .85, 'L5': .85}
