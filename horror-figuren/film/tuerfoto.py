"""Drehbuch "Sein Rücken auf der Türkamera" (buecher/kurz-b-tuerfoto.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Jede Nacht um vier geht ein Mann aus deiner Haustür. Du wohn
  ('erz', 1, 0.45),   # Die Türkamera macht nachts nur Fotos. Sechs Nächte, sechs Fo
  ('erz', 2, 0.45),   # Du tauschst das Schloss. Du suchst im Keller, unterm Dach, i
  ('bruder', 0, 0.45),   # Dann wohnt er bei dir. Wo bist du gerade?
  ('du', 0, 0.45),   # Im Flur. Mit dem Rücken zur Wand.
  ('bruder', 1, 0.45),   # Geh da raus. Jetzt!
  ('erz', 3, 0.45),   # Du wartest gegenüber im Bushäuschen. Es ist eiskalt. Nur dei
  ('erz', 4, 0.45),   # Vier Uhr. Diesmal schaltest du auf live.
  ('du', 1, 0.45),   # Da ist er. Er läuft rückwärts.
  ('bruder', 2, 0.45),   # Rückwärts? Wohin?
  ('du', 2, 0.45),   # Zu mir rein.
  ('erz', 5, 0.45),   # An der Tür dreht er sich zur Seite. Und ist flach wie Pappe.
  ('du', 3, 0.45),   # Er stellt sich an die Wand. Jetzt ist er weg.
  ('erz', 6, 0.45),   # Er ist nie rausgegangen. Sechs Nächte. Sechs Mal kam einer r
  ('erz', 7, 0.45),   # Und alle sind noch da. Flach an der Wand, gemustert wie dein
  ('bruder', 3, 0.45),   # An welcher Wand hast du vorhin gelehnt?
  ('erz', 8, 0.45),   # Von eben gibt es noch ein Foto. Da rennst du aus dem Haus.
  ('erz', 9, 0.45),   # Heute ist zum ersten Mal wirklich einer rausgegangen. Auf de
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "bruder": "highpass=f=300,lowpass=f=3400", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'tuerfoto-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
