"""Drehbuch "Wenn sie lacht, lach nicht mit" (buecher/kurz-d-lacht.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('saengerin', 0, 0.45),   # Guten Abend, gut' Nacht. 
  ('erz', 0, 0.45),   # Wenn sie lacht, darfst du auf keinen Fall mitlachen.
  ('erz', 1, 0.45),   # Zwei Uhr nachts. Im Hof steht eine Frau und singt zu den Fen
  ('erz', 2, 0.45),   # Im ersten Stock geht Licht an. Herr Petri lacht mit. Und dan
  ('erz', 3, 0.45),   # Dann lacht der zweite Stock. Dann der dritte. Fenster für Fe
  ('lene', 0, 0.45),   # Halt dir die Ohren zu! Wer lacht, der muss … 
  ('erz', 4, 0.45),   # Sie lacht. Und dabei laufen ihr die Tränen runter.
  ('erz', 5, 0.45),   # Einer nach dem anderen geht runter in den Hof. Barfuß. Lache
  ('erz', 6, 0.45),   # Du setzt die Kopfhörer auf. Musik. Ganz laut. Du hörst nicht
  ('erz', 7, 0.45),   # Da hört sie auf zu singen. Sie macht den Mund zu. Und lacht 
  ('saengerin', 1, 0.45),   # Morgen früh, wenn Gott will.
  ('erz', 8, 0.45),   # Sie steht vor deiner Tür. Durch den Spion siehst du nur Zähn
  ('saengerin', 2, 0.45),   # Wirst du wieder geweckt? 
  ('du', 0, 0.45),   # Ich lach nicht. Ich lach nicht. Ich lach nicht.
  ('erz', 9, 0.45),   # Um sechs wird es still. Du hast es geschafft.
  ('erz', 10, 0.45),   # Du siehst in den Spiegel. Und lächelst.
  ('erz', 11, 0.45),   # Das war dein Fehler.
  ('du', 1, 0.45),   # (lacht und weint)
  ('erz', 12, 0.45),   # Und du? Fass dir mal an den Mund.
  ('saengerin', 3, 0.45),   # Erwischt.
]
EXTRA = {}
FILTER = {"saengerin": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "lene": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'lacht-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
