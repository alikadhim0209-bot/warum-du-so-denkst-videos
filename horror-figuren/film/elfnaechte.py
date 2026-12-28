"""Drehbuch "Er liegt seit elf Nächten neben dir" (buecher/kurz-d-elfnaechte.md)."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, .45), ('erz', 1, .40),            # Bett von oben, Seite, Fussende
  ('erz', 2, .45), ('beug', 0, .10),           # er beugt sich ueber dich, SCHRECK 1
  ('erz', 3, .30), ('boden', 0, .10),          # Haus, Luke, Dachboden
  ('erz', 4, .20), ('schnarch', 0, .0),
  ('erz', 5, .20), ('bad', 0, 0),              # hinlegen, Bad am Morgen
  ('erz', 6, .25), ('anruf', 0, .0),           # unter der Decke, Notruf
  ('leitstelle', 0, .10), ('tipp1', 0, .0), ('leitstelle', 1, .15), ('tipp2', 0, 0), ('leitstelle', 2, .15), ('still', 0, .10),   # SCHRECK 2
  ('fremder', 0, 0), ('erz', 7, .80), ('elfmal', 0, .05),
  ('haus2', 0, .0), ('erz', 8, .55), ('mund', 0, 0),
  ('leitstelle', 3, .25), ('tipp3', 0, 0), ('leitstelle', 4, .25), ('stille2', 0, .10), ('luke', 0, 0),
  ('erz', 9, .10), ('kommt', 0, 0),            # Dachboden, SCHRECK 3
  ('erz', 10, .25), ('strich', 0, .05),
  ('leitstelle', 5, .30), ('decke', 0, .15),   # SCHRECK 4, der staerkste
]
EXTRA = dict(beug=2.9, boden=2.4, schnarch=2.4, bad=.9, anruf=1.9, tipp1=1.1, tipp2=1.9, still=3.4, elfmal=3.9, haus2=1.5, mund=1.5, tipp3=1.3, stille2=2.4, luke=5.2, kommt=3.7, strich=2.8, decke=5.4)
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "leitstelle": "highpass=f=80", "fremder": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
TELEFON = {'L0', 'L1', 'L2', 'L3'}       # durch den Kopfhoerer; L4 nur bis "Dann" und L5 nah im Raum: macht ton-elfnaechte.py
NACH = 0.05
PRAE = 'elfnaechte-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
