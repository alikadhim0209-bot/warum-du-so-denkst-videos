"""Drehbuch "Der vierte Rauchmelder" (buecher/kurz-b-rauchmelder.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Du hast drei Rauchmelder. Aber es piepen vier.
  ('erz', 1, 0.45),   # Alle drei liegen auf dem Tisch. Ohne Batterie. Und es piept 
  ('erz', 2, 0.45),   # Es kommt von oben. Aber über dir wohnt keiner. Über dir ist 
  ('hausmeister', 0, 0.45),   # Hausmeister. Ich komme wegen dem Piepen.
  ('du', 0, 0.45),   # Endlich. Ich dreh hier noch durch.
  ('erz', 3, 0.45),   # Er geht krumm, als wäre jede Decke zu niedrig.
  ('erz', 4, 0.45),   # Er fragt nicht, wo es piept. Er weiß es.
  ('hausmeister', 1, 0.45),   # Da ist nur die Batterie leer. Haben Sie eine?
  ('hausmeister', 2, 0.45),   # Danke. Gleich haben wir Ruhe.
  ('erz', 5, 0.45),   # Zwei Minuten später ist es still. Endlich schläfst du durch.
  ('lorenz', 0, 0.45),   # Mit wem haben Sie denn heute Nacht geredet?
  ('du', 1, 0.45),   # Mit dem Hausmeister. Wegen dem Piepen.
  ('lorenz', 1, 0.45),   # Wir haben seit Jahren keinen Hausmeister. Und welches Piepen
  ('erz', 6, 0.45),   # Du hast keinem davon erzählt. Das Piepen hast nur du gehört.
  ('erz', 7, 0.45),   # Über deinem Bett ist ein heller Kreis. Da hing mal der viert
  ('erz', 8, 0.45),   # Über dir wohnt doch einer. Durch die zwei Löcher sieht er di
  ('hausmeister', 3, 0.45),   # Danke für die Batterie. Jetzt können wir beide schlafen.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "hausmeister": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "lorenz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'rauchmelder-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
