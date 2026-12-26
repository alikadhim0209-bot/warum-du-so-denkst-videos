"""Drehbuch "Der Clown im Flur" (buecher/kurz-d-clown.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Im Flur sitzt ein Clown. Nur eine Figur. Und gerade hat sie 
  ('erz', 1, 0.45),   # Du passt übers Wochenende auf ein fremdes Haus auf. Zweihund
  ('du', 0, 0.45),   # Frau Behrens? Darf ich ein Tuch über Ihren Clown hängen? Der
  ('behrens', 0, 0.45),   # Welchen Clown?
  ('du', 1, 0.45),   # Na, den im Flur. Auf dem Stuhl.
  ('behrens', 1, 0.45),   # Wir haben keinen Clown. Wo sind seine Hände?
  ('du', 2, 0.45),   # Auf den Knien.
  ('behrens', 2, 0.45),   # Dann haben Sie noch Zeit. Sehen Sie nicht weg. Er bewegt sic
  ('erz', 2, 0.45),   # Du gehst rückwärts. Schritt für Schritt. Nicht blinzeln.
  ('erz', 3, 0.45),   # Du blinzelst. Seine Hände sind nicht mehr auf den Knien.
  ('erz', 4, 0.45),   # Du blinzelst. Er steht.
  ('clown', 0, 0.45),   # Kuckuck.
  ('behrens', 3, 0.45),   # Laufen Sie! Zur Haustür!
  ('du', 3, 0.45),   # Die Tür geht nicht auf!
  ('behrens', 4, 0.45),   # Ich weiß.
  ('behrens', 5, 0.45),   # Er spielt so ungern allein.
  ('clown', 1, 0.45),   # Halt still. Gleich lachst du auch.
  ('erz', 5, 0.45),   # Am nächsten Wochenende kommt eine Neue. Zweihundert Euro. Bl
  ('erz', 6, 0.45),   # Im Flur sitzen zwei Clowns. Der kleinere trägt deine Schuhe.
  ('neue', 0, 0.45),   # Frau Behrens? Darf ich ein Tuch über Ihre zwei Clowns hängen
  ('behrens', 6, 0.45),   # Welche Clowns?
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "behrens": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "clown": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "neue": "highpass=f=300,lowpass=f=3400"}
NACH = 3.0
PRAE = 'clown-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
TELEFON = ['B0', 'B1', 'B2', 'B3']   # diese Zeilen klingen durch Telefon, Radio oder Lautsprecher
