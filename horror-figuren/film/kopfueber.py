"""Drehbuch "Er tanzt in deinem Vorgarten" (buecher/kurz-d-kopfueber.md)."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('auf', 0, 0), ('notruf', 0, .30),          # von oben: der Tanz im Vorgarten, zwei Schatten
  ('dreh', 0, 0), ('mann', 0, .10),           # Wohnzimmer, Lorenz am Fenster
  ('notruf', 1, .30),                         # Haus von aussen
  ('mann', 1, .40),                           # Tritte, dann Garten auf Augenhoehe
  ('notruf', 2, .30), ('strasse', 0, .10),    # Leitstelle, Streifenwagen aus der Luft
  ('mann', 2, .25),                           # aufgeschnittenes Haus von oben
  ('stopp', 0, .10), ('mann', 3, .0),         # Tanz haelt an, Bruecke, Handstand: eine Einstellung
  ('notruf', 3, .45), ('mann', 4, .30), ('grins', 0, .05),
  ('notruf', 4, .30), ('glas', 0, .10),       # Glas abstellen
  ('flur', 0, 0), ('mann', 5, 0), ('flur2', 0, .05), ('riegel', 0, 0), ('mann', 6, .15), ('zu', 0, .15), ('leer', 0, 0),
  ('klatsch', 0, 0), ('mann', 7, 0),          # SCHRECK 1
  ('notruf', 5, .30), ('schuettel', 0, .10), ('mann', 8, .0),
  ('notruf', 6, .40), ('mann', 9, .40), ('ecke', 0, 0), ('finger', 0, 0), ('mann', 10, .10), ('tropf', 0, .15), ('mann', 11, .25),
  ('haende', 0, .10), ('aus', 0, 0),          # SCHRECK 2
  ('notruf', 7, .10), ('rausch', 0, .10), ('mann', 12, 0), ('notruf', 8, .45), ('fahrt', 0, .10),
  ('polizist', 0, .15), ('notruf', 9, .40), ('polizist', 1, .30), ('beugen', 0, .10), ('flack', 0, 0), ('schluss', 0, 0),   # SCHRECK 3
]
EXTRA = dict(auf=2.4, dreh=3.0, strasse=2.6, stopp=5.6, grins=1.1, glas=1.7, flur=1.4, flur2=1.6, riegel=2.0, zu=1.6, leer=1.8, klatsch=1.7, schuettel=1.6, ecke=1.2, finger=2.0, tropf=2.4, haende=2.6, aus=1.9, rausch=1.4, fahrt=2.2, beugen=3.4, flack=1.2, schluss=3.6)
TELEFON = {'M12'}   # nach dem Schrei kommt seine Stimme nur noch aus dem Kopfhoerer
FILTER = {"notruf": "highpass=f=300,lowpass=f=3400", "mann": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "polizist": "highpass=f=300,lowpass=f=3400"}
NACH = .05
PRAE = 'kopfueber-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
