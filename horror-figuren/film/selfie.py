"""Drehbuch "Sie schläft doch neben dir" (DREHBUECHER-3.md)."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45), ('erz', 1, 0.30),
  ('VIB1', 0, 0.10),                       # Wandlicht, Vibration, Nachricht
  ('nachricht', 0, 0.0), ('erz', 2, 0.55), ('erz', 3, 0.50),
  ('PINSEL', 0, 0.05),                     # Pinsel stockt, Tropfen, Jules Hand verdeckt die Stelle
  ('jule', 0, 0.45), ('LAECHELN', 0, 0.05),
  ('VIB2', 0, 0.0), ('nachricht', 1, 0.0), ('erz', 4, 0.55),
  ('du', 0, 0.75), ('GELESEN', 0, 0.0), ('TIPPT', 0, 0.0),
  ('nachricht', 2, 0.05), ('erz', 5, 0.60), ('KNARZ', 0, 0.0),
  ('erz', 6, 0.35), ('NICHTS', 0, 0.35), ('erz', 7, 0.0),
  ('du', 1, 0.90), ('SCHNITTE', 0, 0.10), ('erz', 8, 0.0),
  # Schluss: eigene Aufnahme von Jule (selfie-schluss), ersetzt ihre zweite Zeile
  ('DREHT', 0, 0.0), ('schluss', 0, 0.55), ('schluss', 1, 0.50), ('GESICHT', 0, 0.10), ('schluss', 2, 0.10),
  ('BODEN', 0, 0.55),                      # die echte Hand unter deinem Bett, darueber die Schlusstafel
]
EXTRA = dict(VIB1=1.5, PINSEL=1.2, LAECHELN=1.0, VIB2=1.0, GELESEN=1.5, TIPPT=1.9, KNARZ=1.0, NICHTS=1.1, SCHNITTE=2.1, DREHT=.7, GESICHT=1.25, BODEN=3.6)
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "nachricht": "highpass=f=300,lowpass=f=3400", "jule": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "schluss": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = .8
PRAE = 'selfie-'
TEMPO = 1.0
LAUT = {}
