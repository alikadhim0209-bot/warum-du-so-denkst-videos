"""Drehbuch "Der Clown im Flur" (buecher/kurz-d-clown.md). Eigene Woerter ohne Stimme sind Bildstellen, Laenge in EXTRA."""
FOLGE = [
  ('erz', 0, .30), ('erz', 1, .30), ('du', 0, .35), ('behrens', 0, .25), ('still', 0, .05),
  ('du', 1, .05), ('behrens', 1, .35), ('du', 2, .55), ('behrens', 2, .40), ('erz', 2, .35),
  ('auge', 0, .05), ('erz', 3, .05), ('erz', 4, .95), ('dunkel', 0, .05), ('clown', 0, .10), ('schrei', 0, .02),
  ('behrens', 3, .05), ('lauf', 0, .05), ('ruettelt', 0, .02), ('du', 3, .10), ('schluessel', 0, .05),
  ('behrens', 4, .15), ('behrens', 5, .55), ('finger', 0, .10), ('clown', 1, .15), ('farbe', 0, .05),
  ('erz', 5, .30), ('erz', 6, .35), ('traene', 0, .05), ('neue', 0, .15), ('behrens', 6, .50),
  ('hand', 0, .30), ('dritter', 0, .02),
]
EXTRA = dict(still=2.0, auge=1.35, dunkel=4.6, schrei=1.0, lauf=3.0, ruettelt=1.4, schluessel=2.0, finger=5.0, farbe=1.7, traene=1.8, hand=3.4, dritter=4.8)
_k = "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"
FILTER = {"erz": _k, "du": _k, "behrens": _k, "clown": _k, "neue": _k}
NACH = .10
PRAE = 'clown-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
TELEFON = ['B0', 'B1', 'B2', 'B3']   # Frau Behrens am Telefon; B4 und B5 kommen durch die Haustuer (dumpf im Ton), B6 im Auto
