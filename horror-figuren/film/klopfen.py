"""Drehbuch "Sein Klopfen" (DREHBUECHER-2.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Deine Hand will die Autotür öffnen. Aber du bewegst sie nich
  ('erz', 1, 0.45),   # Du packst dein eigenes Handgelenk. Der Wagen bricht aus. Und
  ('erz', 2, 0.45),   # Vor einem Jahr ist Milo auf dieser Straße verschwunden. Dein
  ('erz', 3, 0.45),   # Dann geht der Motor aus.
  ('erz', 4, 0.45),   # Zwei im Rückspiegel. Zwei im Scheinwerferlicht. Zu groß. Zu 
  ('erz', 5, 0.45),   # Sie rennen nicht. Sie legen die Hände an deine Scheiben. Und
  ('erz', 6, 0.45),   # Zweimal kurz, einmal lang. So hat nur einer geklopft. An dei
  ('milo', 0, 0.45),   # Mach auf. Ich bin’s. Milo.
  ('erz', 7, 0.45),   # Vier Münder. Eine Stimme.
  ('erz', 8, 0.45),   # Dann kommt der Fünfte. Er kriecht auf die Motorhaube. Er heb
  ('erz', 9, 0.45),   # Und packt sein eigenes Handgelenk. Genau wie du.
  ('milo', 1, 0.45),   # Nicht aufmachen.
  ('erz', 10, 0.45),   # Die anderen hören auf zu klopfen. Sie drehen sich zu ihm um.
  ('erz', 11, 0.45),   # Wenn das Milo ist, hat er dich gerade gerettet. Ein Klopfen,
  ('erz', 12, 0.45),   # Du bleibst still. Ganz still.
  ('erz', 13, 0.45),   # Und dann siehst du nach unten.
  ('erz', 14, 0.45),   # Deine Hand hat schon geklopft.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "milo": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'klopfen-'
TEMPO = 1.0
LAUT = {}
