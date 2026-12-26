"""Drehbuch "Gut geruht?" (buecher/kurz-a-sauerteig.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Drei Uhr nachts. Du bist allein in der Backstube. Aber etwas
  ('erz', 1, 0.45),   # An der Wand stehen drei Regeln. Kein heißes Wasser. Weg vom 
  ('meister', 0, 0.45),   # Na, Junge? Gut geruht?
  ('du', 0, 0.45),   # Wie ein Stein.
  ('meister', 1, 0.45),   # Schön. Immer schön kühl bleiben.
  ('erz', 2, 0.45),   # Das sagt er jede Nacht. Du knetest bis sechs. Was danach kom
  ('du', 1, 0.45),   # Meister? Wo wohne ich eigentlich?
  ('meister', 2, 0.45),   # Frag nicht so viel. Sonst fällst du mir noch zusammen.
  ('erz', 3, 0.45),   # Er geht nach vorn in den Laden. Da sagt unter dem Tuch jeman
  ('gesicht', 0, 0.45),   # Wie ein Stein.
  ('erz', 4, 0.45),   # Du ziehst es weg. Im Teig liegt ein Gesicht. Es ist deins. N
  ('gesicht', 1, 0.45),   # Ist es schon drei?
  ('erz', 5, 0.45),   # Du stolperst zurück. Deine Hand landet auf der Ofentür. Es z
  ('erz', 6, 0.45),   # Es tut nicht weh. Es riecht nach frischem Brot.
  ('du', 2, 0.45),   # Meister? Was bin ich?
  ('meister', 3, 0.45),   # Mein bester Teig. Und jede Nacht guckst du früher nach.
  ('erz', 7, 0.45),   # Um sechs ist deine Schicht vorbei. Dann wirst du gebacken. U
  ('meister', 4, 0.45),   # Ein Stück von dir behalte ich immer zurück. Daraus mache ich
  ('meister', 5, 0.45),   # Ruh dich aus, Junge.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "meister": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "gesicht": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'sauerteig-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
