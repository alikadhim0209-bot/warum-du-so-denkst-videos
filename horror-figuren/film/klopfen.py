"""Drehbuch "Sein Klopfen" (DREHBUECHER-2.md). EXTRA = Bildstellen ohne Stimme."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.5),   # Deine Hand will die Autotür öffnen. Aber du bewegst sie nich
  ('erz', 1, 1.0),   # Du packst dein eigenes Handgelenk. Der Wagen bricht aus. Und
  ('SCHLEUD', 0, 0.1),
  ('erz', 2, 0.5),   # Vor einem Jahr ist Milo auf dieser Straße verschwunden. Dein
  ('erz', 3, 0.9),   # Dann geht der Motor aus.
  ('STILLE', 0, 0.1),
  ('erz', 4, 0.3),   # Zwei im Rückspiegel. Zwei im Scheinwerferlicht. Zu groß. Zu 
  ('erz', 5, 0.8),   # Sie rennen nicht. Sie legen die Hände an deine Scheiben. Und
  ('KLOPF1', 0, 0.2),
  ('erz', 6, 0.2),   # Zweimal kurz, einmal lang. So hat nur einer geklopft. An dei
  ('milo', 0, 0.8),   # Mach auf. Ich bin’s. Milo.
  ('erz', 7, 0.55),   # Vier Münder. Eine Stimme.
  ('erz', 8, 0.9),   # Dann kommt der Fünfte. Er kriecht auf die Motorhaube. Er heb
  ('erz', 9, 0.7),   # Und packt sein eigenes Handgelenk. Genau wie du.
  ('milo', 1, 1.1),   # Nicht aufmachen.
  ('erz', 10, 0.9),   # Die anderen hören auf zu klopfen. Sie drehen sich zu ihm um.
  ('LEER', 0, 0.1),
  ('erz', 11, 0.3),   # Wenn das Milo ist, hat er dich gerade gerettet. Ein Klopfen,
  ('WAHL', 0, 0.1),
  ('erz', 12, 0.3),   # Du bleibst still. Ganz still.
  ('NACHT', 0, 0.1),
  ('KLOPF2', 0, 0.1),
  ('erz', 13, 0.2),   # Und dann siehst du nach unten.
  ('erz', 14, 1.0),   # Deine Hand hat schon geklopft.
  ('HAND', 0, 0.1),
]
EXTRA = {'SCHLEUD': 2.4, 'STILLE': 1.7, 'KLOPF1': 2.7, 'LEER': 1.6, 'WAHL': 3.0, 'NACHT': 1.8, 'KLOPF2': 2.4, 'HAND': 1.2}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "milo": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'klopfen-'
TEMPO = 1.0
LAUT = {}
