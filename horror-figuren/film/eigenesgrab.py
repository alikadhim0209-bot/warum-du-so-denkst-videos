"""Drehbuch "Du wachst auf deiner eigenen Beerdigung auf" (buecher/kurz-f-eigenesgrab.md)."""
D, M, BR, N, V = 'du', 'mutter', 'bruder', 'nichte', 'vater'
# (Sprecher, Zeile, Pause davor); kleine Woerter sind Bildstellen (EXTRA)
FOLGE = [
  ('auf', 0, 0), ('hang', 0, 0), ('sink', 0, 0), (D, 0, .0), ('kreis', 0, .1), (D, 1, .0),
  ('grab', 0, .1), (BR, 0, .0), (M, 0, .35), ('falten', 0, .1), (D, 2, .0), ('steckt', 0, .1),
  ('gasse', 0, .0), (N, 0, .0), ('legt', 0, .1), ('zuckt', 0, .0), (N, 1, .1), (M, 1, .3), ('deckel', 0, .1), ('schraube', 0, .0),   # SCHRECK 1 am Ende von "deckel"
  ('schnitt', 0, .0), ('rauscht', 0, .0), (M, 2, .0), ('luft', 0, .1), (M, 3, .0), (D, 3, .3), ('erde', 0, .1),
  ('finger', 0, .0), (D, 6, .0), (D, 7, .30), ('haemmert', 0, .10), (D, 4, .0), ('leer', 0, .1), ('nimmt', 0, .0), (M, 4, .1),                              # SCHRECK 2 in "nimmt"
  ('klopft', 0, .1), ('still', 0, .0), ('zurueck', 0, .0), (D, 5, .1), ('unten', 0, .1), ('dreht', 0, .0), ('bricht', 0, .0), (V, 0, .1), ('schluss', 0, .1)]   # SCHRECK 3 am Anfang von "bricht"
EXTRA = dict(auf=1.8, hang=2.1, sink=2.9, kreis=2.6, grab=2.2, falten=3.8, steckt=2.8, gasse=3.4, legt=3.4, zuckt=2.2, deckel=4.4, schraube=2.4,
  schnitt=5.6, rauscht=2.0, luft=1.6, erde=5.8, finger=3.2, haemmert=2.4, leer=3.1, nimmt=3.0, klopft=2.8, still=3.4, zurueck=2.4, unten=6.0, dreht=4.0, bricht=2.6, schluss=4.3)
_F = 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=2'
FILTER = {D: _F, M: _F, BR: _F, N: _F, V: 'highpass=f=60,equalizer=f=2600:t=q:w=1:g=3'}
TELEFON = {'M2', 'M3', 'M4'}
NACH = 0.0
PRAE = 'eigenesgrab-'
TEMPO = 1.0
FPS = 30
LAUT = {}
