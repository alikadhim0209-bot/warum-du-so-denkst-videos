"""Drehbuch "Sie schläft doch neben dir" (DREHBUECHER-3.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Deine beste Freundin schläft neben dir. Und schickt dir gera
  ('erz', 1, 0.45),   # Drei Uhr siebzehn. Auf dem Bild liegt Jule in ihrem eigenen 
  ('nachricht', 0, 0.45),   # Ich bin längst zu Hause. Wer liegt da bei dir?
  ('erz', 2, 0.45),   # Du beugst dich über die Matratze. Jules Locken. Jules Leberf
  ('erz', 3, 0.45),   # Dabei war der Abend wie immer. Rotwein, alte Fotos. Sie hat 
  ('jule', 0, 0.45),   # Du, ich bin plötzlich total müde.
  ('nachricht', 1, 0.45),   # Das da unten bin ich nicht. Geh raus. Leise.
  ('erz', 4, 0.45),   # Du siehst dir das Selfie genauer an. Hinter Jule scheint die
  ('du', 0, 0.45),   # Beweis mir, dass du echt bist.
  ('nachricht', 2, 0.45),   # Erst du. Zeig mir deine Hand.
  ('erz', 5, 0.45),   # Du setzt dich auf. Das Bett knarrt. Und unten hört das Atmen
  ('erz', 6, 0.45),   # Du hebst die Hand. Du lächelst. Senden.
  ('erz', 7, 0.45),   # Und unter Jules Decke geht ein Licht an.
  ('du', 1, 0.45),   # Jule! Das warst die ganze Zeit du?
  ('erz', 8, 0.45),   # Ein altes Selfie. Ein blöder Scherz. Aber Jule lacht nicht. 
  ('jule', 1, 0.45),   # Ich hab dir fünf Nägel lackiert. Und dann war da noch ein Fi
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "nachricht": "highpass=f=300,lowpass=f=3400", "jule": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'selfie-'
TEMPO = 1.0
LAUT = {}
