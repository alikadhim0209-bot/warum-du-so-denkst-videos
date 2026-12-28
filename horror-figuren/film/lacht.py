"""Drehbuch "Wenn sie lacht, lach nicht mit" (buecher/kurz-d-lacht.md). Neu: Nicht das Hoeren holt dich, sondern dein eigenes Laecheln.
Was ist neu? Eine Frau mit zwei Muendern: oben singt sie, unten lacht sie. Was glauben alle falsch? Dass Kopfhoerer retten. Was laeuft ab? Die Nacht, Fenster fuer Fenster. Was ist der Beweis? Dein Spiegelbild laechelt, bevor du es willst."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('saengerin', 0, 0.35),   # Guten Abend, gut' Nacht. 
  ('erz', 0, 0.30),   # Wenn sie lacht, darfst du auf keinen Fall mitlachen.
  ('erz', 1, 0.35),   # Zwei Uhr nachts. Im Hof steht eine Frau und singt zu den Fen
  ('lach1', 0, .08),
  ('erz', 2, 0.30),   # Im ersten Stock geht Licht an. Herr Petri lacht mit. Und dan
  ('auge', 0, .08),
  ('erz', 3, 0.45),   # Dann lacht der zweite Stock. Dann der dritte. Fenster für Fe
  ('anruf', 0, .08),
  ('lene', 0, 0.25),   # Halt dir die Ohren zu! Wer lacht, der muss … 
  ('erz', 4, 0.30),   # Sie lacht. Und dabei laufen ihr die Tränen runter.
  ('erz', 5, 0.40),   # Einer nach dem anderen geht runter in den Hof. Barfuß. Lache
  ('chor', 0, .08),
  ('kopf', 0, .08),
  ('erz', 6, 0.10),   # Du setzt die Kopfhörer auf. Musik. Ganz laut. Du hörst nicht
  ('blick', 0, .08),
  ('erz', 7, 0.10),   # Da hört sie auf zu singen. Sie macht den Mund zu. Und lacht 
  ('zweit', 0, .08),
  ('leer', 0, .08),
  ('treppe', 0, .08),
  ('saengerin', 1, 0.25),   # Morgen früh, wenn Gott will.
  ('erz', 8, 0.45),   # Sie steht vor deiner Tür. Durch den Spion siehst du nur Zähn
  ('spion', 0, .08),
  ('saengerin', 2, 0.25),   # Wirst du wieder geweckt? 
  ('du', 0, 0.40),   # Ich lach nicht. Ich lach nicht. Ich lach nicht.
  ('weg', 0, .08),
  ('erz', 9, 0.10),   # Um sechs wird es still. Du hast es geschafft.
  ('erz', 10, 0.55),   # Du siehst in den Spiegel. Und lächelst.
  ('erz', 11, 0.45),   # Das war dein Fehler.
  ('du', 1, 0.25),   # (lacht und weint)
  ('linie', 0, .08),
  ('erz', 12, 0.10),   # Und du? Fass dir mal an den Mund.
  ('starr', 0, .08),
  ('saengerin', 3, 0.05),   # Erwischt.
  ('ende', 0, .04),
]
EXTRA = dict(lach1=1.7, auge=1.2, chor=2.1, spion=1.5, anruf=1.7, kopf=2.0, blick=2.3, zweit=2.2, leer=2.4, treppe=2.8, weg=3.0, linie=2.0, starr=1.5, ende=1.75)
TELEFON = {'L0'}
FILTER = {"saengerin": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "lene": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = .05
PRAE = 'lacht-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
