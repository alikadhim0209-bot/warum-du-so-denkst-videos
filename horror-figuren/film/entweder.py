"""Drehbuch "Entweder, oder" (buecher/kurz-d-entweder.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('hana', 0, 0.45),   # Entweder du stirbst.
  ('hana', 1, 0.45),   # Oder du stirbst!
  ('ken', 0, 0.45),   # Hana. Bitte. Leg die Münze weg.
  ('erika', 0, 0.45),   # Sechs Pflegerinnen. Keine hat eine Nacht geschafft.
  ('mila', 0, 0.45),   # Dann bin ich die Erste.
  ('links', 0, 0.45),   # Schmeiß sie raus.
  ('rechts', 0, 0.45),   # Behalt sie! Behalt sie!
  ('hana', 2, 0.45),   # Entweder sie geht. Oder sie bleibt. Geht. Bleibt. Geht. Blei
  ('hana', 3, 0.45),   # Licht an. Licht aus. Tür auf. Tür zu. Mama. Oder ich. Mama. 
  ('mila', 1, 0.45),   # Hör nicht auf die beiden. Hör nur auf mich.
  ('hana', 4, 0.45),   # Du kannst sie sehen?
  ('hana', 5, 0.45),   # Sie hat nicht geflüstert.
  ('ken', 1, 0.45),   # Entweder du kommst jetzt mit. Oder du gehst nirgendwo mehr h
  ('mila', 2, 0.45),   # Ich bleibe.
  ('ken', 2, 0.45),   # Falsche Antwort.
  ('hana', 6, 0.45),   # Sie ist tot. Sie ist nicht tot. Sie ist tot. Sie ist nicht t
  ('links', 1, 0.45),   # Er wohnt nur drei Häuser weiter.
  ('rechts', 1, 0.45),   # Wirf! Wirf! Wirf!
  ('ken', 3, 0.45),   # Da ist auf beiden Seiten dasselbe drauf!
  ('hana', 7, 0.45),   # Ich weiß.
  ('erika', 1, 0.45),   # Hana? Wo warst du heute Nacht?
  ('links', 2, 0.45),   # Jetzt Mama.
  ('rechts', 2, 0.45),   # Mama! Mama!
  ('mila', 3, 0.45),   # Hör nicht auf die beiden. Hör nur auf mich.
  ('mila', 4, 0.45),   # Mama lassen wir leben. Nimm den, der zuguckt.
  ('hana', 8, 0.45),   # Entweder du stirbst.
  ('hana', 9, 0.45),   # Oder?
]
EXTRA = {}
FILTER = {"hana": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "ken": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "erika": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "mila": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "links": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "rechts": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'entweder-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
