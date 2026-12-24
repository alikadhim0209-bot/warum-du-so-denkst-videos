"""Drehbuch "Ankunft in 47 Minuten" (DREHBUECHER-2.md). Grossgeschriebene Namen = stumme Bildstellen, Dauer in EXTRA."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.35),
  ('erz', 1, 0.35),
  ('erz', 2, 0.55),
  ('SCHUH', 0, 0),
  ('erz', 3, 0.1),
  ('TICK', 0, 0),
  ('GREIF', 0, 0),
  ('erz', 4, 0.05),
  ('KLICK', 0, 0.25),
  ('erz', 5, 0.05),
  ('REIHE', 0, 0.1),
  ('erz', 6, 0.1),
  ('GURT9', 0, 0),
  ('BLICK', 0, 0),
  ('erz', 7, 0),
  ('ZIEH', 0, 0),
  ('SCHRITTE', 0, 0),
  ('erz', 8, 0),
  ('STILLE', 0, 0),
  ('erz', 9, 0),
  ('ROT', 0, 0),
  ('GONG', 0, 0),
  ('stew', 0, 0),
  ('GURTE', 0, 0.1),
  ('erz', 10, 0),
  ('kind', 0, 0.55),
  ('kind', 1, 0.7),
  ('erz', 11, 0.55),
  ('kind', 2, 0.8),
  ('PAPA', 0, 0.1),
  ('stew', 1, 0.2),
  ('ENDE', 0, 0.25),
]
EXTRA = {'SCHUH': 1.9, 'TICK': 0.7, 'GREIF': 1.7, 'KLICK': 1.5, 'REIHE': 3.4, 'GURT9': 1.7, 'BLICK': 1.5, 'ZIEH': 1.1, 'SCHRITTE': 3.8, 'STILLE': 1.6, 'ROT': 2.0, 'GONG': 1.7, 'GURTE': 1.1, 'PAPA': 3.0, 'ENDE': 4.2}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "stew": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kind": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 2.8
PRAE = 'nachtflug-'
TEMPO = 1.0
LAUT = {}
