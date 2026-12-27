"""Drehbuch "Vor einer Stunde" (buecher/kurz-c-hochsitz.md). Geruest: Reihenfolge stimmt, Pausen und Bildstellen (EXTRA) setzt der Film-Chat."""
# (Sprecher, Zeile, Pause davor)
FOLGE = [
  ('erz', 0, 0.45),   # Deine Wildkamera schickt dir ein Foto. Etwas klettert auf de
  ('erz', 1, 0.45),   # Zum Glück ist das eine Stunde her.
  ('erz', 2, 0.45),   # Zwölf Minuten vorher. Du zählst nachts Rehe für den Förster.
  ('frauke', 0, 0.45),   # Papa, hast du heute an die Uhren gedacht?
  ('du', 0, 0.45),   # Klar. Alles umgestellt. Auto, Backofen, Armbanduhr.
  ('erz', 3, 0.45),   # Gegenüber hängt deine Wildkamera. Sie schickt jede Bewegung 
  ('erz', 4, 0.45),   # Du denkst: schlechtes Netz. Die Fotos kommen eben später.
  ('erz', 5, 0.45),   # Zwanzig Uhr neun. Kein Fuchs.
  ('du', 1, 0.45),   # Frauke. Hier war vorhin einer.
  ('frauke', 1, 0.45),   # Ein Mensch?
  ('du', 2, 0.45),   # Nein.
  ('erz', 6, 0.45),   # Zwanzig Uhr vierzehn. Es klettert deine Leiter hoch.
  ('du', 3, 0.45),   # Vor einer Stunde. Da war ich noch gar nicht hier.
  ('erz', 7, 0.45),   # Dann ziehst du das Foto größer. Oben im Fenster brennt ein k
  ('erz', 8, 0.45),   # Es ist dein Handy. Aber vor einer Stunde war hier oben noch 
  ('frauke', 2, 0.45),   # Papa? Hast du auch die Kamera auf Sommerzeit gestellt?
  ('du', 4, 0.45),   # Nein.
  ('erz', 9, 0.45),   # Die Kamera geht eine Stunde nach. Die Fotos sind von jetzt.
  ('erz', 10, 0.45),   # Zwanzig Uhr fünfzehn. Die Leiter ist leer.
  ('erz', 11, 0.45),   # Und im Fenster sitzt ihr jetzt zu zweit.
]
EXTRA = {}
FILTER = {"erz": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2", "frauke": "highpass=f=300,lowpass=f=3400", "du": "highpass=f=80,equalizer=f=3000:t=q:w=1:g=2"}
NACH = 3.0
PRAE = 'hochsitz-'
TEMPO = 1.0
FPS = 30   # feste Regel seit 26.12.
LAUT = {}
