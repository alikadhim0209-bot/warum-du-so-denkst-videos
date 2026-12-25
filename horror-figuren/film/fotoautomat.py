"""Drehbuch "Der Fotoautomat" (DREHBUECHER.md)."""
# (Sprecher, Zeile, Pause davor); Grossgeschriebenes sind stumme Stellen mit fester Dauer (EXTRA)
FOLGE = [
  ('VORSCHAU', 0, 0), ('jana', 0, .05), ('pia', 0, .3),
  ('BLITZE1', 0, .25),                       # vier Blitze
  ('FALL1', 0, .1), ('jana', 1, .15), ('STREIFEN1', 0, .1), ('pia', 1, .15), ('jana', 2, .25), ('NAH1', 0, .1),
  ('pia', 2, .1), ('BLITZE2', 0, .3), ('FALL2', 0, .1),
  ('STREIFEN2', 0, .05), ('pia', 3, .1), ('jana', 3, .45), ('pia', 4, .35), ('WAND', 0, .1), ('jana', 4, .1),
  ('ANLAUF', 0, .4), ('BLITZE3', 0, 0), ('pia', 5, .35), ('jana', 5, .3), ('FALL3', 0, .3),
  ('pia', 6, .2), ('jana', 6, .4), ('pia', 7, .35), ('jana', 7, .9), ('pia', 8, .25), ('DRAUSSEN', 0, .1), ('jana', 8, .1), ('HAND3', 0, .15),
  ('pia', 9, .1), ('jana', 9, .2), ('HAND', 0, .1), ('RISS', 0, 0),
]
EXTRA = dict(VORSCHAU=1.0, BLITZE1=3.6, FALL1=1.1, STREIFEN1=4.2, NAH1=2.4, BLITZE2=3.6, FALL2=1.0, STREIFEN2=4.6, WAND=1.4, ANLAUF=1.2, BLITZE3=2.4, FALL3=1.4, DRAUSSEN=2.2, HAND3=3.2, HAND=2.4, RISS=1.2)
FILTER = {"jana": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "pia": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.4      # Schwarz und Schlusstafel
PRAE = 'fotoautomat-'
TEMPO = 1.0
LAUT = {}
