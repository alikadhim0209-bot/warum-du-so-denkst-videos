"""Drehbuch "Dein Mann teilt seinen Standort" (buecher/kurz-b-standort.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Dein Mann ist seit fünf Tagen verschwunden. Gerade teilt er 
  ('erz', 1, 0.45),   # Ein blauer Punkt. Mitten im Waldsee.
  ('kommissarin', 0, 0.45),   # Sein Auto steht noch vor der Tür. Hat er sich gemeldet, Frau
  ('du', 0, 0.45),   # Nein. Kein Wort.
  ('erz', 2, 0.45),   # Du wartest, bis sie weg ist. Dann ziehst du die Stiefel an. 
  ('erz', 3, 0.45),   # Auf dem Waldweg bewegt sich der Punkt. Ganz langsam. Richtun
  ('du', 1, 0.45),   # Das geht nicht. Das geht doch gar nicht.
  ('erz', 4, 0.45),   # Am Steg liegt das Boot. Noch genau so, wie du es festgebunde
  ('erz', 5, 0.45),   # Das Wasser ist glatt. Da ist niemand. Zwölf Meter. Acht. Dre
  ('kommissarin', 1, 0.45),   # Bleiben Sie stehen, Frau Brandt. Ich fahre Ihnen seit fünf T
  ('kommissarin', 2, 0.45),   # Achtzehn Seen gibt es hier. Warum fahren Sie nachts genau an
  ('du', 2, 0.45),   # Wegen Holger! Sein Handy schickt mir das!
  ('kommissarin', 3, 0.45),   # Sein Handy ist seit fünf Tagen aus.
  ('du', 3, 0.45),   # Natürlich ist es aus! Es liegt doch mit ihm da unten!
  ('erz', 6, 0.45),   # Und jetzt weiß sie es: Du hast deinen Mann im See versenkt.
  ('erz', 7, 0.45),   # Dann vibriert das Handy. Null Meter.
  ('kommissarin', 4, 0.45),   # Drehen Sie sich nicht um.
  ('holger', 0, 0.45),   # Hier bin ich.
  ('erz', 8, 0.45),   # Er kam nicht zu dir. Er wollte nur gefunden werden.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "kommissarin": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "holger": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'standort-'
TEMPO = 1.0
LAUT = {}
